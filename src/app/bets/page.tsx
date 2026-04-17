import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';
import { redirect } from 'next/navigation';
import BetHistory from '@/components/BetHistory';

export default async function BetsPage() {
  const session = await getSessionUser();
  if (!session) redirect('/login');

  const bets = await prisma.bet.findMany({
    where: { userId: session.sub },
    include: { match: true },
    orderBy: { createdAt: 'desc' },
  });

  const totalBet = bets.reduce((s, b) => s + b.amount, 0);
  const totalWon = bets.reduce((s, b) => s + (b.payout ?? 0), 0);
  const pendingCount = bets.filter(b => !b.settled).length;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">My Bets</h1>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { label: 'Total Wagered', value: `$${totalBet.toFixed(2)}` },
          { label: 'Total Won', value: `$${totalWon.toFixed(2)}`, gold: true },
          { label: 'Pending', value: pendingCount },
        ].map(({ label, value, gold }) => (
          <div
            key={label}
            className="rounded-xl p-4 text-center"
            style={{ background: '#0A0A0A', border: '1px solid #222222' }}
          >
            <p className="text-xs text-gray-500 mb-1">{label}</p>
            <p className={`font-bold text-lg ${gold ? '' : ''}`} style={gold ? { color: '#FFD700' } : {}}>
              {value}
            </p>
          </div>
        ))}
      </div>

      <BetHistory bets={bets} />
    </div>
  );
}
