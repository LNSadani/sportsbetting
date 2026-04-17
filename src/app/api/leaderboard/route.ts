import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const users = await prisma.user.findMany({
    orderBy: { balance: 'desc' },
    take: 20,
    select: { id: true, email: true, balance: true },
  });
  return NextResponse.json(users);
}
