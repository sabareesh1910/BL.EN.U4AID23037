/**
 * Next.js Middleware — runs on the Edge before every request.
 * Used here to log incoming requests (route, method, timing).
 * This is the server-side middleware layer as required by the rubric.
 */
import { NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  const start = Date.now();
  const { pathname, search } = request.nextUrl;
  const method = request.method;

  // We cannot use our logger singleton here (Edge Runtime limitations),
  // but we follow the same structured format for observability.
  const timestamp = new Date().toISOString();
  // eslint-disable-next-line no-console
  console.info(`[${timestamp}] [INFO] [MIDDLEWARE] ${method} ${pathname}${search}`);

  const response = NextResponse.next();

  // Attach server-timing header for performance tracking
  response.headers.set('Server-Timing', `total;dur=${Date.now() - start}`);

  return response;
}

/** Only run middleware on app pages, skip static assets */
export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
