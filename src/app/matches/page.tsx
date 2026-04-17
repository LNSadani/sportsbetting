import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import MatchCard from '@/components/MatchCard';

type Tab = 'upcoming' | 'live' | 'recent';

export default async function MatchesPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const session = await getSessionUser();
  if (!session) redirect('/login');

  const { tab = 'upcoming' } = await searchParams;
  const validTab = (['upcoming', 'live', 'recent'] as Tab[]).includes(tab as Tab)
    ? (tab as Tab)
    : 'upcoming';

  const statusMap: Record<Tab, string> = {
    upcoming: 'UPCOMING',
    live: 'LIVE',
    recent: 'COMPLETED',
  };

  const [matches, userBets] = await Promise.all([
    prisma.match.findMany({
      where: { status: statusMap[validTab] },
      orderBy: { scheduledAt: validTab === 'recent' ? 'desc' : 'asc' },
      take: 30,
    }),
    prisma.bet.findMany({ where: { userId: session.sub } }),
  ]);

  const betByMatch = new Map(userBets.map(b => [b.matchId, b]));

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Matches</h1>
        <span className="text-xs text-gray-500">Auto-refreshes every 15 min</span>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6" style={{ borderBottom: '1px solid #222222', paddingBottom: '1rem' }}>
        {(['upcoming', 'live', 'recent'] as Tab[]).map(t => (
          <Link
            key={t}
            href={`/matches?tab=${t}`}
            className="px-4 py-2 rounded-lg text-sm capitalize font-medium transition-colors"
            style={{
              background: validTab === t ? '#FF6B00' : 'transparent',
              color: validTab === t ? '#ffffff' : '#888888',
            }}
          >
            {t}
            {t === 'live' && (
              <span className="ml-1.5 inline-block w-1.5 h-1.5 rounded-full bg-green-400 align-middle" />
            )}
          </Link>
        ))}
      </div>

      {/* Match Grid */}
      {matches.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {matches.map(match => (
            <MatchCard
              key={match.id}
              match={match}
              existingBet={betByMatch.get(match.id) ?? null}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <p className="text-gray-500 text-lg mb-2">No {validTab} matches</p>
          {validTab === 'upcoming' && (
            <p className="text-gray-600 text-sm">
              Add your CRICAPI_KEY to .env.local and restart to fetch live IPL data
            </p>
          )}
        </div>
      )}
    </div>
  );
}
