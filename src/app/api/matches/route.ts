import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const tab = new URL(req.url).searchParams.get('tab') ?? 'upcoming';
  const statusMap: Record<string, string> = {
    upcoming: 'UPCOMING',
    live: 'LIVE',
    recent: 'COMPLETED',
  };
  const status = statusMap[tab] ?? 'UPCOMING';

  const matches = await prisma.match.findMany({
    where: { status },
    orderBy: { scheduledAt: tab === 'recent' ? 'desc' : 'asc' },
    take: 30,
  });

  return NextResponse.json(matches);
}
