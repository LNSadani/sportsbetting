import { getSessionUser } from '@/lib/auth';
import { redirect } from 'next/navigation';
import Link from 'next/link';

export default async function HomePage() {
  const session = await getSessionUser();
  if (session) redirect('/matches');

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center gap-8 px-4">
      <div>
        <h1 className="text-5xl font-extrabold mb-4 leading-tight">
          <span style={{ color: '#FF6B00' }}>IPL 2026</span>
          <br />
          Fantasy Betting
        </h1>
        <p className="text-gray-400 text-lg max-w-md mx-auto">
          Start with <span style={{ color: '#FFD700' }}>$100</span> paper money.
          Predict match winners. Climb the leaderboard.
        </p>
      </div>

      <div
        className="rounded-2xl p-6 max-w-sm w-full text-left"
        style={{ background: '#0A0A0A', border: '1px solid #222222' }}
      >
        <div className="space-y-3 text-sm">
          {[
            ['🏏', 'Live IPL 2026 fixtures auto-fetched'],
            ['💰', 'Bet on match winners'],
            ['🎯', '5× payout for correct predictions'],
            ['🏆', 'Compete on the leaderboard'],
          ].map(([icon, text]) => (
            <div key={text as string} className="flex items-center gap-3 text-gray-300">
              <span>{icon}</span>
              <span>{text}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex gap-4">
        <Link
          href="/register"
          className="px-8 py-3 rounded-xl font-bold text-lg text-white transition-colors"
          style={{ background: '#FF6B00' }}
        >
          Get Started
        </Link>
        <Link
          href="/login"
          className="px-8 py-3 rounded-xl font-semibold text-lg transition-colors"
          style={{ border: '1px solid #333333', color: '#cccccc' }}
        >
          Sign In
        </Link>
      </div>

      <p className="text-xs text-gray-600">
        Demo users: alice@demo.com / bob@demo.com — password: demo123
      </p>
    </div>
  );
}
