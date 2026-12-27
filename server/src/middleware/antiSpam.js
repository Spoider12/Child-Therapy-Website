import { asyncHandler } from './errorHandler.js';
import { badRequest } from './validation.js';

export function verifyForm(action) {
  return asyncHandler(async (req, res, next) => {
    if (req.body?.website) throw badRequest('Invalid submission.');
    const secret = process.env.TURNSTILE_SECRET_KEY;
    if (!secret) return next();
    const token = req.body?.turnstileToken;
    if (typeof token !== 'string' || !token || token.length > 2048) throw badRequest('Please complete the verification check.');
    let result;
    try {
      const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST',
        body: new URLSearchParams({ secret, response: token }),
        signal: AbortSignal.timeout(5000),
      });
      if (!response.ok) throw new Error('Verification unavailable');
      result = await response.json();
    } catch {
      return res.status(503).json({ message: 'Verification is temporarily unavailable. Please try again.' });
    }
    const expected = (process.env.TURNSTILE_HOSTNAMES || '').split(',').map(s => s.trim()).filter(Boolean);
    if (!result.success || result.action !== action || (expected.length && !expected.includes(result.hostname))) throw badRequest('Verification failed. Please try again.');
    next();
  });
}
