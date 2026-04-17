import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';
import { redirect } from 'next/navigation';
import Leaderboard from '@/components/Leaderboard';

export default async function LeaderboardPage() {
  const session = await getSessionUser();
  if (!session) redirect('/login');

  const users = await prisma.user.findMany({
    orderBy: { balance: 'desc' },
    take: 20,
    select: { id: true, email: true, balance: true },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Leaderboard</h1>
        <span className="text-sm font-medium" style={{ color: '#FFD700' }}>
          🏆 Top Players
        </span>
      </div>
      <Leaderboard users={users} currentUserId={session.sub} />
    </div>
  );
}
