import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const { pw } = await req.json();
  if (!process.env.BASIC_PASSWORD) return NextResponse.json({ ok: true });
  if (pw === process.env.BASIC_PASSWORD) {
    const res = NextResponse.json({ ok: true });
    res.cookies.set('pw', pw, { httpOnly: true, path: '/', sameSite: 'lax', maxAge: 60 * 60 * 24 * 7 });
    return res;
  }
  return new NextResponse('Unauthorized', { status: 401 });
}
