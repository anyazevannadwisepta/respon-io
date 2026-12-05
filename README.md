# respond.io WhatsApp Desk

Panel inbox WhatsApp bergaya aplikasi chat, dibangun dengan Next.js dan `@respond-io/typescript-sdk`.

## Fitur yang tersedia

- Inbox interaktif dengan pencarian, filter belum dibaca, percakapan, quick replies, dan composer.
- API server untuk daftar channel (`GET /api/channels`) dan mengirim teks (`POST /api/messages`).
- Endpoint webhook masuk (`POST /api/webhooks/whatsapp`) dengan pemeriksaan shared secret opsional.
- Mode demo UI saat token provider belum dikonfigurasi.

> **Batasan saat ini:** percakapan di layar masih data demo sisi browser. Webhook menerima dan mengakui event, tetapi belum menyimpan/mengubah pesan inbox. Token yang dimasukkan melalui modal hanya untuk demonstrasi dan tidak dipakai oleh API; jangan masukkan token sungguhan di sana. Untuk menjalankan integrasi, gunakan environment server di bawah. Pesan keluar hanya mendukung teks. Lampiran, template WhatsApp sungguhan, status delivery/read, autentikasi pengguna, penyimpanan durable, dan validasi tanda tangan webhook khusus provider belum diimplementasikan.

## Deploy ke Vercel

### Opsi 1: Vercel CLI

Pastikan Node.js dan npm sudah terpasang, lalu jalankan dari root proyek:

```bash
npm install
npx vercel
```

Ikuti prompt untuk masuk ke akun Vercel dan menghubungkan proyek. Untuk deploy produksi:

```bash
npx vercel --prod
```

### Opsi 2: Vercel Dashboard

1. Impor repo `anyazevannadwisepta/respon-io` dari [Vercel New Project](https://vercel.com/new).
2. Framework akan terdeteksi sebagai **Next.js**. Biarkan Build Command `npm run build` dan Install Command default (`npm install`).
3. Tambahkan environment variables di **Project Settings → Environment Variables**:
   - `RESPONDIO_API_TOKEN` — Developer API access token dari workspace respond.io.
   - `RESPONDIO_CHANNEL_ID` — ID channel WhatsApp yang digunakan untuk mengirim.
   - `WEBHOOK_SECRET` (opsional) — shared secret untuk header `x-webhook-secret`.
4. Deploy proyek, lalu tambahkan/atur domain jika diperlukan.

Environment variables perlu ditetapkan untuk environment yang digunakan (Production, Preview, atau Development). Setelah mengubahnya, lakukan redeploy agar nilai baru diterapkan. Jangan menaruh token di `NEXT_PUBLIC_*`, karena nilai tersebut dapat terekspos ke browser.

### Verifikasi lokal sebelum deploy

```bash
npm install
cp .env.example .env.local
# Isi RESPONDIO_API_TOKEN, RESPONDIO_CHANNEL_ID, dan WEBHOOK_SECRET (opsional)
npm run dev
```

Buka http://localhost:3000.

## Konfigurasi server

- `RESPONDIO_API_TOKEN`: Developer API access token dari workspace respond.io.
- `RESPONDIO_CHANNEL_ID`: ID channel WhatsApp yang digunakan untuk mengirim.
- `WEBHOOK_SECRET` (opsional): shared secret; pengirim webhook harus menyertakan header `x-webhook-secret` dengan nilai yang sama.

Daftarkan `https://<domain>/api/webhooks/whatsapp` sebagai URL webhook pada sistem yang mengirim event. Endpoint saat ini hanya mengakui event dan menuliskan payload terbatas ke log server. Integrasi produksi perlu menormalisasi format event respond.io, memverifikasi signature sesuai dokumentasi webhook respond.io, menyimpan event secara durable (mis. PostgreSQL), serta mem-push pembaruan inbox lewat polling/SSE/WebSocket.

## Endpoint API

- `GET /api/channels` — daftar channel melalui respond.io API.
- `POST /api/messages` — body JSON `{ "recipient": "+628123456789", "text": "Halo", "channelId": 123 }`; channel ID juga dapat diatur di environment.
- `POST /api/webhooks/whatsapp` — endpoint penerimaan webhook; respons 202 setelah payload valid.

Jangan pernah commit `.env.local` atau mengirim API token ke client. Untuk penggunaan nyata tambahkan autentikasi panel, pembatasan laju, secret manager, dan storage yang tahan restart/serverless. Vercel Functions bersifat stateless; webhook saat ini belum menyimpan pesan secara durable, jadi siapkan database/queue sebelum mengandalkannya untuk menerima dan menampilkan pesan produksi.
