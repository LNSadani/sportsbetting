'use client';
import { useState } from 'react';
import type { Match, Bet } from '@/generated/prisma/client';
import BetModal from './BetModal';

interface Props {
  match: Match;
  existingBet?: Bet | null;
}

function StatusPill({ status, winner }: { status: string; winner?: string | null }) {
  if (status === 'LIVE') {
    return (
      <span className="flex items-center gap-1 text-xs font-bold" style={{ color: '#22c55e' }}>
        <span className="inline-block w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
        LIVE
      </span>
    );
  }
  if (status === 'COMPLETED') {
    return (
      <span className="text-xs text-gray-500">
        {winner ? `✓ ${winner}` : 'Completed'}
      </span>
    );
  }
  return <span className="text-xs" style={{ color: '#60a5fa' }}>Upcoming</span>;
}

export default function MatchCard({ match, existingBet }: Props) {
  const [showModal, setShowModal] = useState(false);
  const canBet = match.status === 'UPCOMING' && !existingBet;

  return (
    <div
      className="rounded-xl p-5 flex flex-col gap-4 hover:border-gray-700 transition-colors"
      style={{ background: '#0A0A0A', border: '1px solid #222222' }}
    >
      {/* Teams */}
      <div className="flex items-center justify-between gap-2">
        <TeamBadge name={match.team1} color={match.team1Color} />
        <span className="text-xs font-bold text-gray-600">VS</span>
        <TeamBadge name={match.team2} color={match.team2Color} />
      </div>

      {/* Time & Status */}
      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-500">
          {new Date(match.scheduledAt).toLocaleString(undefined, {
            month: 'short', day: 'numeric',
            hour: '2-digit', minute: '2-digit',
          })}
        </span>
        <StatusPill status={match.status} winner={match.winner} />
      </div>

      {/* Bet area */}
      {existingBet ? (
        <div
          className="text-xs rounded-lg px-3 py-2.5"
          style={{
            background: '#1A1A0A',
            border: '1px solid #FFD70033',
            color: '#FFD700',
          }}
        >
          Bet on <strong>{existingBet.teamChosen}</strong> — ${existingBet.amount.toFixed(2)}
          {existingBet.settled && (
            <span className={`ml-2 ${existingBet.payout && existingBet.payout > 0 ? 'text-green-400' : 'text-red-400'}`}>
              {existingBet.payout && existingBet.payout > 0
                ? `+$${existingBet.payout.toFixed(2)}`
                : '✗ Lost'}
            </span>
          )}
        </div>
      ) : (
        <button
          onClick={() => canBet && setShowModal(true)}
          disabled={!canBet}
          className="w-full py-2.5 rounded-lg text-sm font-semibold text-white transition-colors disabled:cursor-not-allowed"
          style={{ background: canBet ? '#FF6B00' : '#1A1A1A', color: canBet ? 'white' : '#555555' }}
        >
          {match.status === 'UPCOMING' ? 'Place Bet' : 'Betting Closed'}
        </button>
      )}

      {showModal && <BetModal match={match} onClose={() => setShowModal(false)} />}
    </div>
  );
}

function TeamBadge({ name, color }: { name: string; color: string }) {
  return (
    <div className="flex flex-col items-center gap-1.5 flex-1 min-w-0">
      <div
        className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold"
        style={{ background: `${color}33`, border: `2px solid ${color}`, color }}
      >
        {name.slice(0, 3).toUpperCase()}
      </div>
      <span className="text-xs font-medium text-center text-gray-200 leading-tight truncate w-full text-center">
        {name}
      </span>
    </div>
  );
}
