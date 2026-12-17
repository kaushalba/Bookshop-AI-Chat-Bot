const visitorHits = new Map<string, { count: number; resetAt: number }>();
let dailyCount = { count: 0, dayKey: new Date().toISOString().slice(0, 10) };

const MAX_PER_MINUTE = 15;
const MAX_PER_DAY = 1000;

export function checkChatRateLimit(request: Request): {
    allowed: boolean;
    reason?: string;
} {
    const today = new Date().toISOString().slice(0, 10);
    if (dailyCount.dayKey !== today) {
        dailyCount = { count: 0, dayKey: today };
    }
    if (dailyCount.count >= MAX_PER_DAY) {
        return { allowed: false, reason: 'Daily AI usage limit reached. Please try again tomorrow.' };
    }

    const forwarded = request.headers.get('x-forwarded-for');
    const ip = forwarded?.split(',')[0]?.trim() || 'local-visitor';
    const now = Date.now();
    const windowMs = 60_000;

    const entry = visitorHits.get(ip);
    if (!entry || now > entry.resetAt) {
        visitorHits.set(ip, { count: 1, resetAt: now + windowMs });
        dailyCount.count += 1;
        return { allowed: true };
    }

    if (entry.count >= MAX_PER_MINUTE) {
        return { allowed: false, reason: 'Too many messages. Please wait a minute before trying again.' };
    }

    entry.count += 1;
    dailyCount.count += 1;
    return { allowed: true };
}