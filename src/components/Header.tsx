import { getSessionUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { Coins, Trophy, ClipboardList } from 'lucide-react';

export default async function Header() {
  const session = await getSessionUser();
  let balance: number | null = null;

  if (session) {
    const user = await prisma.user.findUnique({
      where: { id: session.sub },
      select: { balance: true },
    });
    balance = user?.balance ?? null;
  }

  return (
    <header style={{ borderBottom: '1px solid #222222', background: '#0A0A0A' }}>
      <nav className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold" style={{ color: '#FF6B00' }}>
          IPL Bet 2026
        </Link>

        {session ? (
          <div className="flex items-center gap-5">
            <span className="flex items-center gap-1.5 font-bold text-sm" style={{ color: '#FFD700' }}>
              <Coins size={15} />
              ${balance !== null ? balance.toFixed(2) : '—'}
            </span>
            <Link href="/matches" className="text-sm text-gray-300 hover:text-white transition-colors">
              Matches
            </Link>
            <Link href="/bets" className="flex items-center gap-1 text-sm text-gray-300 hover:text-white transition-colors">
              <ClipboardList size={14} /> Bets
            </Link>
            <Link href="/leaderboard" className="flex items-center gap-1 text-sm text-gray-300 hover:text-white transition-colors">
              <Trophy size={14} /> Leaderboard
            </Link>
            <form action="/api/auth/logout" method="POST">
              <button
                type="submit"
                className="text-sm text-gray-500 hover:text-red-400 transition-colors cursor-pointer"
              >
                Logout
              </button>
            </form>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm text-gray-300 hover:text-white transition-colors">
              Login
            </Link>
            <Link
              href="/register"
              className="text-sm font-semibold text-white px-4 py-1.5 rounded-lg transition-colors"
              style={{ background: '#FF6B00' }}
            >
              Sign Up
            </Link>
          </div>
        )}
      </nav>
    </header>
  );
}
