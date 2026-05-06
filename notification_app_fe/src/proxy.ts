/**
 * Next.js Proxy — runs on the Edge before every request.
 * Used here to log incoming requests through the shared assignment logger.
 */
import { NextRequest, NextResponse } from 'next/server';

export function proxy(request: NextRequest) {
  const start = Date.now();
  const { pathname, search } = request.nextUrl;
  const method = request.method;

  const response = NextResponse.next();

  response.headers.set('Server-Timing', `total;dur=${Date.now() - start}`);

  void fetch(new URL('/api/logs', request.url), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      stack: 'frontend',
      level: 'info',
      package: 'middleware',
      message: `Incoming request ${method} ${pathname}${search}`,
    }),
  }).catch(() => undefined);

  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
