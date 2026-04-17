import { prisma } from './prisma';

const WINNING_MULTIPLIER = 5;

export async function settleCompletedMatches(): Promise<{
  matchesSettled: number;
  betsSettled: number;
}> {
  const completedMatches = await prisma.match.findMany({
    where: {
      status: 'COMPLETED',
      winner: { not: null },
      bets: { some: { settled: false } },
    },
    include: { bets: { where: { settled: false } } },
  });

  let matchesSettled = 0;
  let betsSettled = 0;

  for (const match of completedMatches) {
    await prisma.$transaction(async (tx) => {
      for (const bet of match.bets) {
        const won = bet.teamChosen === match.winner;
        const payout = won ? bet.amount * WINNING_MULTIPLIER : 0;

        await tx.bet.update({
          where: { id: bet.id },
          data: { settled: true, payout },
        });

        if (won) {
          await tx.user.update({
            where: { id: bet.userId },
            data: { balance: { increment: payout } },
          });
        }
      }
    });

    matchesSettled++;
    betsSettled += match.bets.length;
  }

  return { matchesSettled, betsSettled };
}
