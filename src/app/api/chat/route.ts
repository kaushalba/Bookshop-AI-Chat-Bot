import { NextResponse } from 'next/server';
import { type Content } from '@google/genai';
import { z } from 'zod';
import { GEMINI_MODEL, getGeminiClient } from '@/lib/ai/client';
import { BOOKSHOP_SYSTEM_PROMPT } from '@/lib/ai/prompt';
import { bookshopToolDeclarations, executeBookshopTool } from '@/lib/ai/tools';

import { checkChatRateLimit } from '@/lib/security/rate-limit';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';


const chatRequestSchema = z.object({
    message: z.string().trim().min(1, 'Message cannot be empty').max(500, 'Message is too long (max 500 characters)'),
    history: z
        .array(
            z.object({
                role: z.enum(['user', 'assistant']),
                text: z.string().max(2000),
            })
        )
        .max(8)
        .optional()
        .default([]),
});

export async function POST(request: Request) {
    try {

        //ai part
        const limit = checkChatRateLimit(request);
        if (!limit.allowed) {
            return NextResponse.json({ error: limit.reason }, { status: 429 });
        }

        const body = await request.json();
        const parsed = chatRequestSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json(
                { error: parsed.error.issues[0]?.message ?? 'Invalid message' },
                { status: 400 }
            );
        }

        const contents: Content[] = [
            ...parsed.data.history.map((m) => ({
                role: m.role === 'assistant' ? 'model' : 'user',
                parts: [{ text: m.text }],
            })),
            { role: 'user', parts: [{ text: parsed.data.message }] },
        ];

        const ai = getGeminiClient();

        for (let round = 0; round < 4; round++) {
            const response = await ai.models.generateContent({
                model: GEMINI_MODEL,
                contents,
                config: {
                    systemInstruction: BOOKSHOP_SYSTEM_PROMPT,
                    temperature: 0.2,
                    tools: [{ functionDeclarations: bookshopToolDeclarations }],
                },
            });

            const functionCalls = response.functionCalls;
            if (!functionCalls || functionCalls.length === 0) {
                const reply = response.text?.trim() || 'Sorry, I could not generate a response right now.';
                await logChatSafe(parsed.data.message, reply);
                return NextResponse.json({ reply });
            }

            // Preserve the exact model content (including thoughtSignature for Gemini 3.5)
            const modelContent = response.candidates?.[0]?.content;
            if (modelContent) {
                contents.push(modelContent);
            } else {
                contents.push({
                    role: 'model',
                    parts: functionCalls.map((fc) => ({ functionCall: fc })),
                });
            }

            // Execute each requested tool safely on the server
            const toolParts = await Promise.all(
                functionCalls.map(async (fc) => {
                    try {
                        const result = await executeBookshopTool(
                            fc.name ?? '',
                            (fc.args ?? {}) as Record<string, unknown>
                        );
                        return {
                            functionResponse: {
                                name: fc.name ?? 'unknown',
                                response: { result },
                            },
                        };
                    } catch (err) {
                        return {
                            functionResponse: {
                                name: fc.name ?? 'unknown',
                                response: { error: err instanceof Error ? err.message : 'Tool failed' },
                            },
                        };
                    }
                })
            );

            contents.push({ role: 'user', parts: toolParts });
        }

        return NextResponse.json({
            reply: 'I needed too many steps to answer that. Please try a simpler question.',
        });
    } catch (error) {
        console.error('Chat API error:', error);
        return NextResponse.json(
            {
                error: 'The AI assistant is temporarily unavailable. Please use the Books search or contact a branch.',
            },
            { status: 503 }
        );
    }
}

async function logChatSafe(userQuery: string, botReply: string) {
  try {
    const admin = createAdminSupabaseClient();
    await admin.from('chat_logs').insert({
      user_query: userQuery,
      bot_reply: botReply,
    });
  } catch (err) {
    console.error('Chat log error:', err);
  }
}