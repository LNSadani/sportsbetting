'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      setError(data.error ?? 'Registration failed');
      setLoading(false);
      return;
    }

    router.push('/matches');
    router.refresh();
  }

  return (
    <div className="flex items-center justify-center min-h-[70vh] px-4">
      <div
        className="w-full max-w-sm rounded-2xl p-8"
        style={{ background: '#0A0A0A', border: '1px solid #222222' }}
      >
        <h1 className="text-2xl font-bold mb-2">Create Account</h1>
        <p className="text-sm text-gray-500 mb-6">
          Start with <span style={{ color: '#FFD700' }}>$100</span> paper money
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1.5">Email</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              className="w-full px-3 py-2.5 rounded-lg text-sm text-white outline-none focus:ring-1"
              style={{ background: '#111111', border: '1px solid #333333' }}
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1.5">Password <span className="text-gray-600">(min 6 chars)</span></label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              minLength={6}
              className="w-full px-3 py-2.5 rounded-lg text-sm text-white outline-none focus:ring-1"
              style={{ background: '#111111', border: '1px solid #333333' }}
              placeholder="••••••••"
            />
          </div>

          {error && <p className="text-red-400 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl font-bold text-white transition-colors disabled:cursor-not-allowed"
            style={{ background: loading ? '#333333' : '#FF6B00' }}
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-6">
          Have an account?{' '}
          <Link href="/login" className="hover:text-white transition-colors" style={{ color: '#FF6B00' }}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
