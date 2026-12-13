import { createHmac, timingSafeEqual } from 'node:crypto';

// RFC 6238, 160-bit Base32 secret, six digits, 30-second period.
export function verifyCode(key, code, now = Date.now()) {
  if (typeof key !== 'string' || !/^[A-Z2-7]{32}$/.test(key) ||
      typeof code !== 'string' || !/^\d{6}$/.test(code)) return null;
  const bits = [...key].map(c => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(c)
    .toString(2).padStart(5, '0')).join('');
  const secret = Buffer.from(bits.match(/.{8}/g).map(b => parseInt(b, 2)));
  const current = Math.floor(now / 30000);
  for (const step of [current, current - 1, current + 1]) {
    const counter = Buffer.alloc(8);
    counter.writeBigUInt64BE(BigInt(step));
    const digest = createHmac('sha1', secret).update(counter).digest();
    const number = digest.readUInt32BE(digest[19] & 15) & 0x7fffffff;
    const expected = String(number % 1000000).padStart(6, '0');
    if (timingSafeEqual(Buffer.from(expected), Buffer.from(code))) return step;
  }
  return null;
}
