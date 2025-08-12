import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const runtime = 'nodejs';

async function postToTeams(webhookUrl: string, title: string, text: string) {
  const payload = {
    '@type': 'MessageCard',
    '@context': 'http://schema.org/extensions',
    'summary': title,
    'themeColor': '0076D7',
    'title': title,
    'text': text
  };
  await fetch(webhookUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
}

export async function GET(req: NextRequest) {
  const webhook = process.env.TEAMS_WEBHOOK_URL;
  if (!webhook) return NextResponse.json({ ok: true, reason: 'TEAMS_WEBHOOK_URL not set' });

  const minutes = Number(process.env.ALERT_MINUTES || '120');
  const cutoff = new Date(Date.now() - minutes * 60 * 1000);

  // Hot inbound leads with no activity since creation & status still New
  const leads = await prisma.lead.findMany({
    where: {
      sourceType: 'Inbound',
      scoreBand: 'Hot',
      status: 'New',
      firstSeenAt: { lt: cutoff }
    },
    include: { activities: { where: { createdAt: { gte: cutoff } }, take: 1 } }
  });

  const overdue = leads.filter(l => !l.activities || l.activities.length === 0);
  if (overdue.length === 0) return NextResponse.json({ ok: true, found: 0 });

  const lines = overdue.map(l => `• **${l.firstName ?? ''} ${l.lastName ?? ''}** ${l.email ?? ''} — ${l.company ?? ''} — score ${l.leadScore} — first seen ${l.firstSeenAt.toISOString()}`);
  const title = `🚨 Hot inbound leads with no touch (${overdue.length})`;
  const text = lines.join('\n');

  await postToTeams(webhook, title, text);
  return NextResponse.json({ ok: true, notified: overdue.length });
}
