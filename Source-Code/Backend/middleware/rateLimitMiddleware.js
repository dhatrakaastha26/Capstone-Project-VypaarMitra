// Zero-dependency in-memory sliding-window rate limiter.
// Suitable for single-instance development/capstone deployments.
// Note: counts reset on process restart and are not shared across multiple server instances.

const parsePositiveInt = (raw, fallback) => {
    const parsed = Number.parseInt(raw || "", 10);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
};

export const createRateLimiter = ({
    windowMs = 15 * 60 * 1000,
    max = 20,
    message = "Too many requests. Please try again later.",
    keyGenerator = (req) => `${req.user?.id || req.ip || "unknown"}:${req.baseUrl}${req.path}`
} = {}) => {
    const hits = new Map();
    const MAX_KEYS = 5000;

    const sweepExpired = (now) => {
        for (const [key, entry] of hits.entries()) {
            if (entry.resetAt <= now) {
                hits.delete(key);
            }
        }
    };

    const middleware = (req, res, next) => {
        const now = Date.now();
        const key = keyGenerator(req);

        // Opportunistic bounded sweep avoids background timer keeping Node alive
        if (hits.size > MAX_KEYS) {
            sweepExpired(now);
        }

        let entry = hits.get(key);
        if (!entry || entry.resetAt <= now) {
            entry = { count: 0, resetAt: now + windowMs };
            hits.set(key, entry);
        }

        entry.count += 1;

        const remaining = Math.max(0, max - entry.count);
        res.setHeader("X-RateLimit-Limit", String(max));
        res.setHeader("X-RateLimit-Remaining", String(remaining));

        if (entry.count > max) {
            const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
            res.setHeader("Retry-After", String(retryAfterSec));
            return res.status(429).json({
                success: false,
                message
            });
        }

        next();
    };

    // Helper for tests
    middleware.reset = () => hits.clear();
    return middleware;
};

const windowMs = parsePositiveInt(process.env.RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000);

export const authRateLimiter = createRateLimiter({
    windowMs,
    max: parsePositiveInt(process.env.RATE_LIMIT_AUTH_MAX, 20),
    message: "Too many authentication attempts. Please try again later."
});

export const passwordResetRateLimiter = createRateLimiter({
    windowMs,
    max: parsePositiveInt(process.env.RATE_LIMIT_RESET_MAX, 5),
    message: "Too many password reset requests. Please try again later."
});

export const aiRateLimiter = createRateLimiter({
    windowMs,
    max: parsePositiveInt(process.env.RATE_LIMIT_AI_MAX, 15),
    message: "AI request limit reached. Please wait before trying again."
});
