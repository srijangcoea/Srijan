export async function verifyChallenge(req, res, next) {
  const secret = process.env.TURNSTILE_SECRET;
  const hostname = process.env.TURNSTILE_HOSTNAME;
  const token = req.get('X-Registration-Challenge');
  const unavailable = () => res.status(503).json({ success: false, message: 'Verification unavailable.' });
  const retry = () => res.status(403).json({ success: false, message: 'Complete the verification and retry.' });
  if (!secret || !hostname) return unavailable();
  if (!token || token.length > 2048) return retry();
  try {
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST', signal: AbortSignal.timeout(5000),
      body: new URLSearchParams({ secret, response: token }),
    });
    if (!response.ok) return unavailable();
    const result = await response.json();
    if (result.success !== true || result.hostname !== hostname || result.action !== 'registration') return retry();
  } catch { return unavailable(); }
  next();
}
