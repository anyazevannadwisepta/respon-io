import { RespondIO } from '@respond-io/typescript-sdk';
import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  const apiToken = process.env.RESPONDIO_API_TOKEN;
  if (!apiToken) return NextResponse.json({ configured: false, error: 'RESPONDIO_API_TOKEN belum diatur; mode demo aktif.' }, { status: 503 });

  const payload = await request.json().catch(() => null) as { recipient?: string; text?: string; channelId?: string | number } | null;
  const recipient = payload?.recipient?.trim();
  const text = payload?.text?.trim();
  if (!recipient || !text) return NextResponse.json({ error: 'Nomor penerima dan pesan wajib diisi.' }, { status: 400 });
  const channelId = payload?.channelId ?? process.env.RESPONDIO_CHANNEL_ID;
  if (!channelId || !/^\+?[\d\s()-]{7,20}$/.test(recipient)) return NextResponse.json({ configured: true, error: 'Channel ID atau format nomor penerima belum valid.' }, { status: 400 });

  try {
    const client = new RespondIO({ apiToken });
    const result = await client.messaging.send(`phone:${recipient.replace(/[\s()-]/g, '')}`, {
      channelId: Number(channelId),
      message: { type: 'text', text },
    });
    return NextResponse.json({ sent: true, result });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Provider gagal mengirim pesan.';
    return NextResponse.json({ configured: true, error: message }, { status: 502 });
  }
}
