import { NextResponse } from 'next/server';
import { z } from 'zod';
import { GEMINI_MODEL, getGeminiClient } from '@/lib/ai/client';
import { BOOKSHOP_SYSTEM_PROMPT } from '@/lib/ai/prompt';

const chatRequestSchema = z.object({
    message: z.string().trim().min(1, 'Message cannot be empty').max(500, 'Message is too long (max 500 characters)'),
});

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const parsed = chatRequestSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json(
                { error: parsed.error.issues[0]?.message ?? 'Invalid message' },
                { status: 400 }
            );
        }

        const ai = getGeminiClient();
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: parsed.data.message,
            config: {
                systemInstruction: BOOKSHOP_SYSTEM_PROMPT,
                temperature: 0.3,
            },
        });

        const reply = response.text?.trim() || 'Sorry, I could not generate a response right now.';
        return NextResponse.json({ reply });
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