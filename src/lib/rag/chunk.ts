export function chunkText(text: string, maxChars = 500, overlap = 80): string[] {
    const cleaned = text.replace(/\r\n/g, '\n').trim();
    if (!cleaned) return [];

    const chunks: string[] = [];
    let start = 0;

    while (start < cleaned.length) {
        let end = Math.min(start + maxChars, cleaned.length);
        if (end < cleaned.length) {
            const lastSpace = cleaned.lastIndexOf(' ', end);
            if (lastSpace > start + 100) {
                end = lastSpace;
            }
        }
        const piece = cleaned.slice(start, end).trim();
        if (piece) chunks.push(piece);
        if (end >= cleaned.length) break;
        start = Math.max(0, end - overlap);
    }

    return chunks;
}