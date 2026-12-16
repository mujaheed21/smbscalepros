import { z } from 'zod';
import { interests, markets } from './fields.mjs';

const short = (max) => z.string().trim().min(1).max(max).regex(/^[^\r\n\x00-\x1f\x7f]+$/u);
export const leadSchema = z.object({
  name: short(100),
  email: z.string().trim().max(254).email().transform(value => value.toLowerCase()),
  business: short(150),
  market: z.enum(markets),
  interest: z.enum(interests),
  website: z.string().trim().max(400).transform((value, ctx) => {
    if (!value) return null;
    try {
      const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(value) ? value : 'https://' + value);
      if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || !url.hostname.includes('.') || /\s/.test(value)) throw Error();
      url.hash = '';
      return url.href;
    } catch {
      ctx.addIssue({ code:'custom', message:'Enter a valid website address.' });
      return z.NEVER;
    }
  }),
  challenge: z.string().trim().min(10).max(2000).refine(x => !/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(x)),
  requestId: z.uuid(),
  fax: z.string().max(100).optional(),
}).strict();

export async function readJson(request, maxBytes = 12288) {
  const statedLength = Number(request.headers.get('content-length') || 0);
  if (statedLength > maxBytes) throw new RangeError('Body too large');
  const reader = request.body?.getReader();
  if (!reader) throw new SyntaxError('Missing body');
  const decoded = new TextDecoder('utf-8', {fatal:true});
  let text = '', bytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > maxBytes) { await reader.cancel(); throw new RangeError('Body too large'); }
      text += decoded.decode(value, {stream:true});
    }
    return JSON.parse(text + decoded.decode());
  } finally { reader.releaseLock(); }
}
