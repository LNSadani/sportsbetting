import { prisma } from './prisma';
import { fetchUpcomingMatches, fetchCurrentMatches, parseMatchStatus, parseWinner } from './cricapi';
import { getTeamColor } from './teamColors';

export async function refreshMatches(): Promise<{ upserted: number; error?: string }> {
  try {
    const [upcoming, current] = await Promise.all([
      fetchUpcomingMatches(),
      fetchCurrentMatches(),
    ]);

    const allMap = new Map([...upcoming, ...current].map(m => [m.id, m]));
    const all = Array.from(allMap.values());

    let upserted = 0;
    for (const m of all) {
      const status = parseMatchStatus(m);
      const winner = parseWinner(m);
      const [team1, team2] = m.teams.length >= 2 ? m.teams : ['TBD', 'TBD'];

      await prisma.match.upsert({
        where: { externalId: m.id },
        update: { status, winner, fetchedAt: new Date(), team1, team2 },
        create: {
          externalId: m.id,
          team1,
          team2,
          team1Color: getTeamColor(team1),
          team2Color: getTeamColor(team2),
          scheduledAt: new Date(m.dateTimeGMT),
          status,
          winner,
        },
      });
      upserted++;
    }

    return { upserted };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[refresh] Failed:', msg);
    return { upserted: 0, error: msg };
  }
}
