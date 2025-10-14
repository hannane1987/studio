
import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const token = request.cookies.get("firebase-token")?.value;
  const headers = new Headers(request.headers);
  headers.set('x-authorization', token || '');

  return NextResponse.next({
    request: {
      headers,
    },
  });
}

export const config = {
  matcher: '/:path*',
}
