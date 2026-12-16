import { createHmac } from 'node:crypto';
import { isIP } from 'node:net';
import { secretIsSet, siteOrigins } from './config.mjs';
import { leadSchema, readJson } from './validation.mjs';

const json = (status, data, headers = {}) => Response.json(data, {
  status, headers:{ 'Cache-Control':'no-store', ...headers },
});
const error = (status, message, headers) => json(status, {ok:false, message}, headers);
const offline = () => error(503,'The enquiry form is temporarily unavailable. Please try again later.');

export function buildBuckets(lead, request, timestamp, env) {
  const hour = Math.floor(timestamp / 3600000);
  const expiresAt = new Date((hour + 1) * 3600000).toISOString();
  const make = (label, value, limit) => ({
    key: createHmac('sha256', env.LEAD_RATE_SECRET).update(`v1:${hour}:${label}:${value}`).digest('hex'),
    expiresAt, limit,
  });
  const list = [make('email', lead.email, 4)];
  if (env.VERCEL === '1') {
    const ip = request.headers.get('x-vercel-forwarded-for')?.split(',')[0].trim();
    if (ip && isIP(ip)) list.push(make('ip', ip, 15));
  }
  return list;
}

export function makeEnquiryHandler({save, notify = async () => {}, env = process.env, now = Date.now}) {
  return async function handle(request) {
    if (!secretIsSet(env.LEAD_RATE_SECRET)) return offline();
    const origins = siteOrigins(env);
    if (!origins.length && env.NODE_ENV !== 'production') origins.push(new URL(request.url).origin);
    if (!origins.includes(request.headers.get('origin'))) return error(403,'Submit the form from the Borough Growth website.');
    if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') return error(415,'Use the enquiry form to send your details.');
    let input;
    try { input = await readJson(request); }
    catch (err) { return error(err instanceof RangeError ? 413 : 400,'Your enquiry could not be read.'); }
    // A filled hidden field is treated as automated traffic.
    if (typeof input?.fax === 'string' && input.fax.trim()) return json(200,{ok:true});
    const parsed = leadSchema.safeParse(input);
    if (!parsed.success) return error(400,'Check your contact details, website address and message, then try again.');
    const lead = parsed.data;
    let outcome;
    try { outcome = await save(lead, buildBuckets(lead,request,now(),env)); }
    catch { console.error('Enquiry storage failed'); return offline(); }
    if (outcome === 'limited') return error(429,'Too many enquiries in a short time. Please try again later.', {'Retry-After':'3600'});
    if (outcome !== 'saved' && outcome !== 'duplicate') return offline();
    if (outcome === 'saved') await notify(lead.requestId);
    return json(outcome === 'saved' ? 201 : 200,{ok:true});
  };
}
