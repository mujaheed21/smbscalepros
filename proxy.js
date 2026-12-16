import { NextResponse } from 'next/server';
import { authorized } from './lib/access.mjs';
import { secretIsSet } from './lib/config.mjs';

export function proxy(request) {
  const headers = { 'Cache-Control':'private, no-store', 'X-Robots-Tag':'noindex, nofollow', 'Referrer-Policy':'no-referrer' };
  const secret = process.env.LEAD_INBOX_SECRET;
  if (!secretIsSet(secret)) return new NextResponse('Not found', {status:404, headers});
  if (!authorized(request.headers.get('authorization'), secret)) {
    return new NextResponse('Team sign-in required.', {
      status:401, headers:{...headers, 'WWW-Authenticate':'Basic realm="Borough Growth team", charset="UTF-8"'},
    });
  }
  const response = NextResponse.next();
  for (const [key,value] of Object.entries(headers)) response.headers.set(key,value);
  return response;
}

export const config = { matcher:'/team/leads/:path*' };
