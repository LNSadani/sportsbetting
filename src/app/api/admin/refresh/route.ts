import { NextResponse } from 'next/server';
import { refreshMatches } from '@/lib/refresh';
import { settleCompletedMatches } from '@/lib/settle';

export async function POST() {
  const refreshResult = await refreshMatches();
  const settleResult = await settleCompletedMatches();
  return NextResponse.json({ ...refreshResult, ...settleResult });
}
