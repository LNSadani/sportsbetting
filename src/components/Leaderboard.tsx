interface UserEntry {
  id: string;
  email: string;
  balance: number;
}

const RANK_COLORS = ['#FFD700', '#C0C0C0', '#CD7F32'];

export default function Leaderboard({ users, currentUserId }: { users: UserEntry[]; currentUserId?: string }) {
  if (users.length === 0) {
    return <p className="text-center py-12 text-gray-500">No users yet</p>;
  }

  return (
    <div className="space-y-2">
      {users.map((user, i) => (
        <div
          key={user.id}
          className="rounded-xl px-5 py-4 flex items-center gap-4"
          style={{
            background: user.id === currentUserId ? '#0A1A0A' : i === 0 ? '#1A1400' : '#0A0A0A',
            border: `1px solid ${user.id === currentUserId ? '#22c55e44' : i === 0 ? '#FFD70044' : '#222222'}`,
          }}
        >
          <span
            className="text-lg font-bold w-8 shrink-0 text-center"
            style={{ color: RANK_COLORS[i] ?? '#555555' }}
          >
            #{i + 1}
          </span>
          <span className="flex-1 text-sm text-gray-200 truncate">{user.email}</span>
          <span className="font-bold text-sm shrink-0" style={{ color: '#FFD700' }}>
            ${user.balance.toFixed(2)}
          </span>
        </div>
      ))}
    </div>
  );
}
