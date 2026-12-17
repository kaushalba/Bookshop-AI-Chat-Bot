import { getGeminiClient } from '@/lib/ai/client';

export const EMBEDDING_MODEL = 'gemini-embedding-001';

export async function embedText(text: string): Promise<number[]> {
    const ai = getGeminiClient();
    const res = await ai.models.embedContent({
        model: EMBEDDING_MODEL,
        contents: text,
        config: {
            outputDimensionality: 768,
        },
    });

    const values = res.embeddings?.[0]?.values;
    if (!values || values.length === 0) {
        throw new Error('Failed to generate embedding.');
    }
    return values;
}