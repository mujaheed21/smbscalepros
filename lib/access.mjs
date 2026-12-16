import { createHash, timingSafeEqual } from 'node:crypto';
import { secretIsSet } from './config.mjs';

export function authorized(header, secret) {
  if (!secretIsSet(secret) || typeof header !== 'string' || header.length > 512) return false;
  const expected = 'Basic ' + Buffer.from('team:' + secret, 'utf8').toString('base64');
  const digest = (x) => createHash('sha256').update(x).digest();
  return timingSafeEqual(digest(expected), digest(header));
}
