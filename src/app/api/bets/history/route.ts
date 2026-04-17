import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';

export async function GET() {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const bets = await prisma.bet.findMany({
    where: { userId: session.sub },
    include: { match: true },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json(bets);
}
