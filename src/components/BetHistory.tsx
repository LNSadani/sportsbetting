'use client';
import type { Bet, Match } from '@/generated/prisma/client';

type BetWithMatch = Bet & { match: Match };

export default function BetHistory({ bets }: { bets: BetWithMatch[] }) {
  if (bets.length === 0) {
    return (
      <div className="text-center py-16 text-gray-500">
        <p className="text-lg mb-2">No bets yet</p>
        <p className="text-sm">Head to Matches to place your first bet</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {bets.map(bet => {
        const won = bet.settled && bet.payout != null && bet.payout > 0;
        const lost = bet.settled && (!bet.payout || bet.payout === 0);

        return (
          <div
            key={bet.id}
            className="rounded-xl px-5 py-4 flex items-center justify-between gap-4"
            style={{ background: '#0A0A0A', border: '1px solid #222222' }}
          >
            <div className="min-w-0">
              <p className="font-semibold text-sm truncate">
                {bet.match.team1} vs {bet.match.team2}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">
                <span className="text-gray-300">{bet.teamChosen}</span>
                {' · '}
                ${bet.amount.toFixed(2)}
                {' · '}
                {new Date(bet.createdAt).toLocaleDateString()}
              </p>
            </div>
            <div className="text-right shrink-0">
              {won && (
                <span className="font-bold text-sm" style={{ color: '#4ade80' }}>
                  +${bet.payout!.toFixed(2)}
                </span>
              )}
              {lost && (
                <span className="font-bold text-sm text-red-400">Lost</span>
              )}
              {!bet.settled && (
                <span className="text-xs" style={{ color: '#FFD700' }}>Pending</span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
