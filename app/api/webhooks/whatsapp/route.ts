import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

// Register this URL as the inbound messaging webhook in the connected provider.
// Events are acknowledged here; durable event storage and provider-specific signature
// verification should be enabled before exposing this endpoint in production.
export async function POST(request: NextRequest) {
  const expectedSecret = process.env.WEBHOOK_SECRET;
  if (expectedSecret && request.headers.get('x-webhook-secret') !== expectedSecret) {
    return NextResponse.json({ error: 'Webhook tidak terautentikasi.' }, { status: 401 });
  }
  const event = await request.json().catch(() => null);
  if (!event || typeof event !== 'object') return NextResponse.json({ error: 'Payload webhook tidak valid.' }, { status: 400 });
  console.info('[inbound-webhook] event received', JSON.stringify(event).slice(0, 1500));
  return NextResponse.json({ received: true, note: 'Webhook diterima. Konfigurasikan storage/event handler untuk menampilkan pesan masuk di inbox.' }, { status: 202 });
}
