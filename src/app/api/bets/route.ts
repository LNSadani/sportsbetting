import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const { matchId, teamChosen, amount } = body as {
    matchId?: string;
    teamChosen?: string;
    amount?: number;
  };

  if (!matchId || !teamChosen || typeof amount !== 'number' || amount <= 0) {
    return NextResponse.json({ error: 'Invalid bet parameters' }, { status: 400 });
  }

  const match = await prisma.match.findUnique({ where: { id: matchId } });
  if (!match) return NextResponse.json({ error: 'Match not found' }, { status: 404 });
  if (match.status !== 'UPCOMING') {
    return NextResponse.json({ error: 'Betting is closed for this match' }, { status: 400 });
  }
  if (match.team1 !== teamChosen && match.team2 !== teamChosen) {
    return NextResponse.json({ error: 'Invalid team selection' }, { status: 400 });
  }

  try {
    const bet = await prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({ where: { id: session.sub } });
      if (!user) throw new Error('USER_NOT_FOUND');
      if (user.balance < amount) throw new Error('INSUFFICIENT_BALANCE');

      const existing = await tx.bet.findFirst({ where: { userId: session.sub, matchId } });
      if (existing) throw new Error('ALREADY_BET');

      await tx.user.update({
        where: { id: session.sub },
        data: { balance: { decrement: amount } },
      });

      return tx.bet.create({
        data: { userId: session.sub, matchId, teamChosen, amount },
      });
    });

    return NextResponse.json(bet, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'UNKNOWN';
    if (msg === 'INSUFFICIENT_BALANCE') {
      return NextResponse.json({ error: 'Insufficient balance' }, { status: 400 });
    }
    if (msg === 'ALREADY_BET') {
      return NextResponse.json({ error: 'You have already bet on this match' }, { status: 409 });
    }
    console.error('[bets/POST] Error:', err);
    return NextResponse.json({ error: 'Failed to place bet' }, { status: 500 });
  }
}
