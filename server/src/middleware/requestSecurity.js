import rateLimit from 'express-rate-limit';

export const allowedOrigins = (env = process.env) => {
  const values = (env.CLIENT_URL || '').split(',').map(v => v.trim()).filter(Boolean);
  if (env.NODE_ENV !== 'production') values.push('http://localhost:5173', 'http://localhost:5174');
  return [...new Set(values)];
};

// Explicit origin validation for browser writes, including requests carrying
// cookies. Client-side CORS is not authorization or CSRF protection.
export function protectBrowserWrites(origins) {
  return (req, res, next) => {
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
    const origin = req.get('Origin');
    if (origin && !origins.includes(origin)) return res.status(403).json({ message: 'Request origin not allowed.' });
    if (!origin && req.cookies?.adminToken) return res.status(403).json({ message: 'Request origin required.' });
    next();
  };
}

const limiter = (max, minutes, message) => rateLimit({
  windowMs: minutes * 60 * 1000, max, standardHeaders: true, legacyHeaders: false,
  message: { message },
});
export const loginLimiter = limiter(8, 15, 'Too many login attempts. Please try again later.');
export const formLimiter = limiter(10, 15, 'Too many submissions. Please try again later.');
