import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { signToken, makeSessionCookie } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const { email, password } = body as { email?: string; password?: string };

  const user = await prisma.user.findUnique({ where: { email: email ?? '' } });
  const valid = user ? await bcrypt.compare(password ?? '', user.passwordHash) : false;

  if (!user || !valid) {
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  }

  const token = await signToken({ sub: user.id, email: user.email });
  const response = NextResponse.json({ id: user.id, email: user.email, balance: user.balance });
  response.cookies.set(makeSessionCookie(token));
  return response;
}
