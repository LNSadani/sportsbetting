import { NextResponse } from 'next/server';
import { settleCompletedMatches } from '@/lib/settle';

export async function POST() {
  const result = await settleCompletedMatches();
  return NextResponse.json(result);
}
