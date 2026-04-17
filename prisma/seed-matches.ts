import { PrismaLibSql } from '@prisma/adapter-libsql';
import { PrismaClient } from '../src/generated/prisma/client';
import { getTeamColor } from '../src/lib/teamColors';

const DB_URL = process.env.DATABASE_URL ?? 'file:./dev.db';
const adapter = new PrismaLibSql({ url: DB_URL });
const prisma = new PrismaClient({ adapter });

const SAMPLE_MATCHES = [
  { team1: 'CSK', team2: 'MI', hoursFromNow: 2 },
  { team1: 'RCB', team2: 'KKR', hoursFromNow: 26 },
  { team1: 'SRH', team2: 'DC', hoursFromNow: 50 },
  { team1: 'RR', team2: 'LSG', hoursFromNow: 74 },
  { team1: 'GT', team2: 'PBKS', hoursFromNow: 98 },
  { team1: 'MI', team2: 'RCB', hoursFromNow: -24, status: 'COMPLETED', winner: 'MI' },
  { team1: 'CSK', team2: 'KKR', hoursFromNow: -48, status: 'COMPLETED', winner: 'KKR' },
];

async function main() {
  for (const m of SAMPLE_MATCHES) {
    const scheduledAt = new Date(Date.now() + m.hoursFromNow * 3600 * 1000);
    const status = m.status ?? 'UPCOMING';
    const externalId = `demo-${m.team1}-${m.team2}-${scheduledAt.getTime()}`;

    await prisma.match.upsert({
      where: { externalId },
      update: {},
      create: {
        externalId,
        team1: m.team1,
        team2: m.team2,
        team1Color: getTeamColor(m.team1),
        team2Color: getTeamColor(m.team2),
        scheduledAt,
        status,
        winner: m.winner ?? null,
      },
    });
  }
  console.log(`Seeded ${SAMPLE_MATCHES.length} sample matches`);
}

main().catch(console.error).finally(() => prisma.$disconnect());
