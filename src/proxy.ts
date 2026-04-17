import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';

const PROTECTED = ['/matches', '/bets', '/leaderboard'];
const AUTH_ONLY = ['/login', '/register'];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('sb_token')?.value;
  const user = token ? await verifyToken(token) : null;

  const isProtected = PROTECTED.some(p => pathname.startsWith(p));
  const isAuthOnly = AUTH_ONLY.some(p => pathname.startsWith(p));

  if (isProtected && !user) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  if (isAuthOnly && user) {
    return NextResponse.redirect(new URL('/matches', request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/matches/:path*', '/bets/:path*', '/leaderboard/:path*', '/login', '/register'],
};
