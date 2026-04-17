import { PrismaLibSql } from '@prisma/adapter-libsql';
import { PrismaClient } from '../src/generated/prisma/client';
import bcrypt from 'bcryptjs';

const DB_URL = process.env.DATABASE_URL ?? 'file:./dev.db';
const adapter = new PrismaLibSql({ url: DB_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  const passwordHash = await bcrypt.hash('demo123', 12);

  const demoUsers = [
    { email: 'alice@demo.com', passwordHash, balance: 100.0 },
    { email: 'bob@demo.com', passwordHash, balance: 100.0 },
    { email: 'carol@demo.com', passwordHash, balance: 100.0 },
  ];

  for (const user of demoUsers) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {},
      create: user,
    });
  }

  console.log('Seed complete: alice@demo.com, bob@demo.com, carol@demo.com — password: demo123');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
