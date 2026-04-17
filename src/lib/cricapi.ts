const BASE_URL = 'https://api.cricapi.com/v1';

export interface CricMatch {
  id: string;
  name: string;
  matchType: string;
  status: string;
  venue: string;
  date: string;
  dateTimeGMT: string;
  teams: string[];
  score?: Array<{ r: number; w: number; o: number; inning: string }>;
  matchWinner?: string;
  matchStarted: boolean;
  matchEnded: boolean;
  series_id?: string;
}

interface CricApiResponse {
  status: string;
  data: CricMatch[];
}

function isIPLMatch(match: CricMatch): boolean {
  const combined = `${match.name} ${match.series_id ?? ''}`.toLowerCase();
  return (
    combined.includes('ipl') ||
    combined.includes('indian premier league') ||
    (match.matchType === 't20' && match.teams.length >= 2 &&
      (combined.includes('india') || isIPLTeam(match.teams[0]) || isIPLTeam(match.teams[1])))
  );
}

const IPL_TEAM_KEYWORDS = ['csk','mi','rcb','kkr','srh','pbks','dc','rr','lsg','gt',
  'chennai','mumbai','bangalore','kolkata','hyderabad','punjab','delhi','rajasthan','lucknow','gujarat'];

function isIPLTeam(name: string): boolean {
  const lower = name.toLowerCase();
  return IPL_TEAM_KEYWORDS.some(k => lower.includes(k));
}

export function parseMatchStatus(m: CricMatch): 'UPCOMING' | 'LIVE' | 'COMPLETED' {
  if (m.matchEnded) return 'COMPLETED';
  if (m.matchStarted) return 'LIVE';
  return 'UPCOMING';
}

export function parseWinner(m: CricMatch): string | null {
  if (!m.matchEnded) return null;
  if (m.matchWinner) return m.matchWinner;
  // Fallback: parse team name from status string "CSK won by 7 wickets"
  for (const team of m.teams) {
    if (m.status.toLowerCase().startsWith(team.toLowerCase())) return team;
  }
  return null;
}

async function fetchWithRetry(url: string): Promise<CricApiResponse> {
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`CricAPI HTTP ${res.status}`);
  const data = await res.json();
  if (data.status !== 'success') throw new Error(`CricAPI error: ${data.status}`);
  return data as CricApiResponse;
}

export async function fetchUpcomingMatches(): Promise<CricMatch[]> {
  const key = process.env.CRICAPI_KEY;
  if (!key || key === 'your_cricapi_key_here') return [];
  const data = await fetchWithRetry(`${BASE_URL}/matches?apikey=${key}&offset=0`);
  return (data.data ?? []).filter(isIPLMatch);
}

export async function fetchCurrentMatches(): Promise<CricMatch[]> {
  const key = process.env.CRICAPI_KEY;
  if (!key || key === 'your_cricapi_key_here') return [];
  const data = await fetchWithRetry(`${BASE_URL}/currentMatches?apikey=${key}&offset=0`);
  return (data.data ?? []).filter(isIPLMatch);
}
