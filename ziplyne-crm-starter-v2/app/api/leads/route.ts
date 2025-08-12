import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get('q') || '';
  const band = searchParams.get('band') || undefined;
  const status = searchParams.get('status') || undefined;

  const where: any = {};
  if (q) {
    where.OR = [
      { firstName: { contains: q, mode: 'insensitive' } },
      { lastName: { contains: q, mode: 'insensitive' } },
      { email: { contains: q, mode: 'insensitive' } },
      { company: { contains: q, mode: 'insensitive' } }
    ];
  }
  if (band && band !== 'All') where.scoreBand = band;
  if (status && status !== 'All') where.status = status;

  const leads = await prisma.lead.findMany({
    where,
    orderBy: [{ leadScore: 'desc' }, { lastSeenAt: 'desc' }],
    take: 200
  });
  return NextResponse.json({ leads });
}

export async function PATCH(req: NextRequest) {
  const formData = await req.formData();
  const id = String(formData.get('id'));
  const owner = formData.get('owner') ? String(formData.get('owner')) : undefined;
  const status = formData.get('status') ? String(formData.get('status')) : undefined;

  const updated = await prisma.lead.update({
    where: { id },
    data: { owner, status }
  });
  return NextResponse.json({ ok: true, lead: updated });
}
