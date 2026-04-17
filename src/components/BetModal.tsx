'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { X } from 'lucide-react';
import type { Match } from '@/generated/prisma/client';

const QUICK_AMOUNTS = [5, 10, 25, 50];

interface Props {
  match: Match;
  onClose: () => void;
}

export default function BetModal({ match, onClose }: Props) {
  const router = useRouter();
  const [teamChosen, setTeamChosen] = useState<string | null>(null);
  const [amount, setAmount] = useState(10);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    if (!teamChosen || amount <= 0) return;
    setLoading(true);
    setError(null);

    const res = await fetch('/api/bets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ matchId: match.id, teamChosen, amount }),
    });

    const data = await res.json();

    if (!res.ok) {
      setError(data.error ?? 'Failed to place bet');
      setLoading(false);
      return;
    }

    router.refresh();
    onClose();
  }

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-50 p-4"
      style={{ background: 'rgba(0,0,0,0.75)' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="w-full max-w-sm rounded-2xl p-6 shadow-2xl"
        style={{ background: '#111111', border: '1px solid #333333' }}
      >
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-lg font-bold">Place Your Bet</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        <p className="text-sm text-gray-400 mb-5">
          {match.team1} <span className="text-gray-600">vs</span> {match.team2}
        </p>

        {/* Team Selection */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          {[{ name: match.team1, color: match.team1Color }, { name: match.team2, color: match.team2Color }].map(({ name, color }) => (
            <button
              key={name}
              onClick={() => setTeamChosen(name)}
              className="py-3 px-2 rounded-xl text-sm font-semibold transition-all"
              style={{
                border: teamChosen === name ? `2px solid ${color}` : '2px solid #333333',
                background: teamChosen === name ? `${color}22` : 'transparent',
                color: teamChosen === name ? '#ffffff' : '#aaaaaa',
              }}
            >
              <span
                className="inline-block w-3 h-3 rounded-full mr-2"
                style={{ background: color }}
              />
              {name}
            </button>
          ))}
        </div>

        {/* Quick Amounts */}
        <div className="flex gap-2 mb-3">
          {QUICK_AMOUNTS.map(a => (
            <button
              key={a}
              onClick={() => setAmount(a)}
              className="flex-1 py-1.5 rounded-lg text-xs font-medium transition-colors"
              style={{
                border: amount === a ? '1px solid #FFD700' : '1px solid #333333',
                color: amount === a ? '#FFD700' : '#888888',
                background: 'transparent',
              }}
            >
              ${a}
            </button>
          ))}
        </div>

        {/* Custom Amount */}
        <input
          type="number"
          min={1}
          step={1}
          value={amount}
          onChange={e => setAmount(Math.max(1, Number(e.target.value)))}
          className="w-full px-3 py-2 rounded-lg text-white text-sm mb-1 outline-none focus:ring-1"
          style={{
            background: '#0A0A0A',
            border: '1px solid #333333',
          }}
          placeholder="Custom amount"
        />
        <p className="text-xs text-gray-500 mb-4">
          Win: <span style={{ color: '#FFD700' }}>${(amount * 5).toFixed(2)}</span> (5× payout)
        </p>

        {error && <p className="text-red-400 text-sm mb-3">{error}</p>}

        <button
          onClick={handleSubmit}
          disabled={!teamChosen || loading}
          className="w-full py-3 rounded-xl font-bold text-sm text-white transition-colors disabled:cursor-not-allowed"
          style={{
            background: !teamChosen || loading ? '#333333' : '#FF6B00',
          }}
        >
          {loading ? 'Placing...' : teamChosen ? `Bet $${amount} on ${teamChosen}` : 'Select a team'}
        </button>
      </div>
    </div>
  );
}
