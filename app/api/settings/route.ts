import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';
let sessionToken: string | null = null;
let sessionName = 'WhatsApp Business';

export async function GET() {
  return NextResponse.json({ configured: Boolean(process.env.RESPONDIO_API_TOKEN), channelName: sessionName });
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null) as { apiToken?: string; channelName?: string } | null;
  if (!body?.apiToken?.trim()) return NextResponse.json({ error: 'API token wajib diisi.' }, { status: 400 });
  // In-memory settings are intentionally session-only; production secrets belong in server environment/secrets manager.
  sessionToken = body.apiToken.trim();
  sessionName = body.channelName?.trim() || 'WhatsApp Business';
  void sessionToken;
  return NextResponse.json({ saved: true, channelName: sessionName, note: 'Sesi server saat ini. Atur secret di environment untuk persistensi.' });
}
