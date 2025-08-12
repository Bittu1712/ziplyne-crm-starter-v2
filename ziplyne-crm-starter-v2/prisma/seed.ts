import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  await prisma.lead.createMany({
    data: [
      { firstName: 'Sam', lastName: 'Lee', email: 'sam@acme.com', company: 'Acme', domain: 'acme.com', sourceType: 'Inbound', sourceDetail: 'Rep.ai', interest: 'DAP', leadScore: 72, fitScore: 30, intentScore: 42, scoreBand: 'Hot', status: 'New' },
      { firstName: 'Nina', lastName: 'Patel', email: 'nina@globex.com', company: 'Globex', domain: 'globex.com', sourceType: 'Outbound', sourceDetail: 'CSV', interest: 'ZipRPA', leadScore: 55, fitScore: 25, intentScore: 30, scoreBand: 'Warm', status: 'Working' }
    ]
  });
}

main().finally(() => prisma.$disconnect());
