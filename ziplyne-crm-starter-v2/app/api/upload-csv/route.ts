import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { parse } from 'csv-parse/sync';

export const runtime = 'nodejs'; // needed for Buffer in edge

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const file = formData.get('file') as File | null;
  if (!file) return NextResponse.json({ error: 'No file' }, { status: 400 });

  const buf = Buffer.from(await file.arrayBuffer());
  let records: any[] = [];
  try {
    records = parse(buf.toString('utf-8'), {
      columns: true,
      skip_empty_lines: true
    });
  } catch (e) {
    return NextResponse.json({ error: 'CSV parse error' }, { status: 400 });
  }

  let upserts = 0, skipped = 0;
  for (const r of records) {
    const firstName = r.firstName || r.firstname || r.FirstName || null;
    const lastName = r.lastName || r.lastname || r.LastName || null;
    const email = r.email || r.Email || null;
    const company = r.company || r.Company || null;
    const domain = r.domain || r.Domain || (email ? String(email).split('@')[1] : null);
    const interest = r.interest || r.Interest || null;
    const owner = r.owner || r.Owner || null;
    const notes = r.notes || r.Notes || null;
    const sourceDetail = r.sourceDetail || r.SourceDetail || 'CSV';

    if (!email && !company) { skipped++; continue; }

    const existing = await prisma.lead.findFirst({
      where: email ? { email } : { AND: [{ company: company || undefined }, { domain: domain || undefined }, { firstName: firstName || undefined }] }
    });

    const data = {
      firstName, lastName, email, company, domain,
      sourceType: 'Outbound', sourceDetail,
      interest, owner, notes
    };

    if (existing) {
      await prisma.lead.update({ where: { id: existing.id }, data });
    } else {
      await prisma.lead.create({ data });
    }
    upserts++;
  }

  return NextResponse.json({ ok: true, upserts, skipped });
}
