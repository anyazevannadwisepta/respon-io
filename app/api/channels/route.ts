import { RespondIO } from '@respond-io/typescript-sdk';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function GET() {
  const apiToken = process.env.RESPONDIO_API_TOKEN;
  if (!apiToken) return NextResponse.json({ configured: false, channels: [] });
  try {
    const client = new RespondIO({ apiToken });
    const result = await client.space.listChannels();
    return NextResponse.json({ configured: true, channels: result.items ?? [] });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Gagal mengambil daftar channel.';
    return NextResponse.json({ configured: true, error: message }, { status: 502 });
  }
}
