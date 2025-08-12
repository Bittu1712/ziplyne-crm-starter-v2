import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { computeScores } from '@/lib/scoring';
import { routeOwner } from '@/lib/routing';

export async function POST(req: NextRequest) {
  if (process.env.REPAI_WEBHOOK_SECRET) {
    const secret = req.headers.get('x-repai-secret');
    if (secret !== process.env.REPAI_WEBHOOK_SECRET) {
      return new NextResponse('Unauthorized', { status: 401 });
    }
  }

  const body = await req.json();
  const event = body.event as string | undefined;
  const visitor = body.visitor ?? {};
  const behavior = body.behavior ?? {};
  const context = body.context ?? {};
  const chat = body.chat ?? {};
  const domain = visitor.domain || (visitor.email?.split('@')[1] ?? null);

  const { fitScore, intentScore, leadScore, band } = computeScores({
    employeeRange: null,
    industry: null,
    abm: false,
    pagesViewed: behavior.pages_viewed,
    intentScore: behavior.intent_score,
    highValuePageHit: String(behavior.last_page || '').includes('/pricing') || String(behavior.last_page || '').includes('/demo')
  });

  const owner = routeOwner({
    domain,
    country: null,
    landingPage: context.landing_page,
    abmOwner: null
  });

  const email = visitor.email || null;
  const nameParts = String(visitor.name || '').split(' ');
  const firstName = nameParts[0] || null;
  const lastName = nameParts.slice(1).join(' ') || null;

  const existing = await prisma.lead.findFirst({
    where: email ? { email } : { AND: [{ company: visitor.company || undefined }, { domain: domain || undefined }, { firstName: firstName || undefined }] }
  });

  const data = {
    firstName, lastName, email,
    company: visitor.company || null,
    domain,
    sourceType: 'Inbound',
    sourceDetail: 'Rep.ai',
    campaign: context.campaign || null,
    utmSource: context.utm?.source || null,
    utmMedium: context.utm?.medium || null,
    utmCampaign: context.utm?.campaign || null,
    referrerUrl: context.referrer || null,
    landingPage: context.landing_page || null,
    pagesViewed: behavior.pages_viewed || 0,
    repaiIntent: behavior.intent_score || null,
    interest: String(context.landing_page || '').includes('/workday') ? 'DAP' : null,
    owner,
    fitScore,
    intentScore,
    leadScore,
    scoreBand: band,
  };

  const lead = existing
    ? await prisma.lead.update({ where: { id: existing.id }, data })
    : await prisma.lead.create({ data });

  await prisma.touchpoint.create({
    data: {
      leadId: lead.id,
      sessionId: body.session_id || null,
      event: event || null,
      summary: chat.summary || null,
      transcriptId: chat.transcript_id || null,
      data: body,
    }
  });

  if (chat?.summary) {
    await prisma.activity.create({
      data: {
        leadId: lead.id,
        type: 'chat',
        subject: 'Rep.ai chat',
        body: chat.summary,
        actor: 'rep.ai'
      }
    });
  }

  return NextResponse.json({ ok: true, leadId: lead.id });
}
