export const TEAM_COLORS: Record<string, string> = {
  CSK: '#FFD700',
  MI: '#004BA0',
  RCB: '#EC1C24',
  KKR: '#3A225D',
  SRH: '#FF822A',
  PBKS: '#ED1B24',
  DC: '#17479E',
  RR: '#FF69B4',
  LSG: '#A0EBFF',
  GT: '#1C2951',
};

export function getTeamColor(teamName: string): string {
  const upper = teamName.toUpperCase();
  for (const [abbr, color] of Object.entries(TEAM_COLORS)) {
    if (upper.includes(abbr)) return color;
  }
  return '#888888';
}
