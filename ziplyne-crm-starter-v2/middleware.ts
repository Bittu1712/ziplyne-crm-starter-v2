import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname.startsWith('/api') || pathname.startsWith('/login')) {
    return NextResponse.next();
  }
  const needed = process.env.BASIC_PASSWORD;
  if (!needed) return NextResponse.next();

  const cookie = req.cookies.get('pw')?.value;
  if (cookie === needed) return NextResponse.next();

  const url = req.nextUrl.clone();
  url.pathname = '/login';
  return NextResponse.redirect(url);
}
