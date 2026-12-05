'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Activity, Archive, Bell, Check, CheckCheck, ChevronDown, CircleHelp, Filter, Headphones, ImagePlus, Inbox, Link2, Menu, MessageCircle, MoreHorizontal, Paperclip, Plus, Search, Send, Settings2, Smile, Sparkles, Users, X } from 'lucide-react';

type Message = { id: string; text: string; direction: 'in' | 'out'; time: string; status?: string };
type Thread = { id: string; name: string; phone: string; avatar: string; color: string; preview: string; time: string; unread: number; online?: boolean; messages: Message[] };

const initialThreads: Thread[] = [
  { id: '1', name: 'Nadia Putri', phone: '+62 812-3456-7890', avatar: 'NP', color: '#f4c7a8', preview: 'Boleh dibantu cek status pesanan saya?', time: '10:42', unread: 2, online: true, messages: [
    { id: 'm1', text: 'Halo, saya mau tanya soal pesanan yang kemarin ya 😊', direction: 'in', time: '10:37' },
    { id: 'm2', text: 'Tentu, Kak Nadia! Dengan senang hati kami bantu. Boleh info nomor pesanannya?', direction: 'out', time: '10:39', status: 'read' },
    { id: 'm3', text: 'ORD-28491. Kira-kira sudah dikirim belum?', direction: 'in', time: '10:40' },
    { id: 'm4', text: 'Boleh dibantu cek status pesanan saya?', direction: 'in', time: '10:42' },
  ] },
  { id: '2', name: 'Dimas Saputra', phone: '+62 857-9021-4455', avatar: 'DS', color: '#b7d8c0', preview: 'Sip, terima kasih banyak!', time: '09:58', unread: 0, messages: [
    { id: 'm5', text: 'Apakah ada pilihan warna navy?', direction: 'in', time: '09:51' },
    { id: 'm6', text: 'Ada, Kak. Navy tersedia untuk semua ukuran.', direction: 'out', time: '09:54', status: 'read' },
    { id: 'm7', text: 'Sip, terima kasih banyak!', direction: 'in', time: '09:58' },
  ] },
  { id: '3', name: 'Rani Wulandari', phone: '+62 878-1102-6677', avatar: 'RW', color: '#d8c3ea', preview: 'Terima kasih, ditunggu ya 🙏', time: 'Kemarin', unread: 0, messages: [
    { id: 'm8', text: 'Saya sudah kirim bukti pembayarannya.', direction: 'in', time: 'Kemarin' },
    { id: 'm9', text: 'Terima kasih, ditunggu ya 🙏', direction: 'in', time: 'Kemarin' },
  ] },
  { id: '4', name: 'Budi Santoso', phone: '+62 813-7700-1234', avatar: 'BS', color: '#e8d39c', preview: 'Bisa dikirim hari ini?', time: 'Kemarin', unread: 0, messages: [
    { id: 'm10', text: 'Bisa dikirim hari ini?', direction: 'in', time: 'Kemarin' },
  ] },
  { id: '5', name: 'Maya Kitchen', phone: '+62 821-4500-8812', avatar: 'MK', color: '#eab9bd', preview: 'Menu paket untuk 20 orang apa saja?', time: 'Senin', unread: 0, messages: [
    { id: 'm11', text: 'Menu paket untuk 20 orang apa saja?', direction: 'in', time: 'Senin' },
  ] },
];

const quickReplies = ['Halo! Ada yang bisa kami bantu? 😊', 'Terima kasih sudah menghubungi kami 🙏', 'Pesanan Kakak sedang kami proses ya!'];

export default function Home() {
  const [threads, setThreads] = useState(initialThreads);
  const [activeId, setActiveId] = useState('1');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [draft, setDraft] = useState('');
  const [tab, setTab] = useState('Semua');
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [providerOnline, setProviderOnline] = useState(false);
  const [providerName, setProviderName] = useState('WhatsApp Business');
  const [showSettings, setShowSettings] = useState(false);
  const [settingsToken, setSettingsToken] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEnd = useRef<HTMLDivElement>(null);

  const active = threads.find((item) => item.id === activeId) ?? threads[0];
  const filtered = useMemo(() => threads.filter((item) => {
    const matchesText = `${item.name} ${item.phone} ${item.preview}`.toLowerCase().includes(query.toLowerCase());
    return matchesText && (filter === 'all' || item.unread > 0);
  }), [threads, query, filter]);
  const unreadTotal = threads.reduce((sum, item) => sum + item.unread, 0);

  useEffect(() => { messagesEnd.current?.scrollIntoView({ behavior: 'smooth' }); }, [active?.messages.length]);
  useEffect(() => { if (!toast) return; const timer = setTimeout(() => setToast(''), 2800); return () => clearTimeout(timer); }, [toast]);

  function selectThread(thread: Thread) {
    setActiveId(thread.id);
    setThreads((current) => current.map((item) => item.id === thread.id ? { ...item, unread: 0 } : item));
  }

  async function sendMessage(event: React.FormEvent) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || !active) return;
    setSending(true);
    let sent = false;
    try {
      const response = await fetch('/api/messages', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ recipient: active.phone, channelId: process.env.NEXT_PUBLIC_CHANNEL_ID, text }) });
      if (response.ok) sent = true;
      else {
        const body = await response.json().catch(() => ({}));
        if (body.configured) setToast(body.error || 'Pesan gagal dikirim ke provider.');
      }
    } catch { /* Offline / demo: keep the conversation interactive locally. */ }
    const message: Message = { id: crypto.randomUUID(), text, direction: 'out', time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }), status: sent ? 'sent' : 'demo' };
    setThreads((current) => current.map((item) => item.id === active.id ? { ...item, preview: text, time: 'Baru saja', messages: [...item.messages, message] } : item));
    setDraft('');
    setSending(false);
    if (!sent) setToast('Pesan tampil dalam demo. Atur token dan channel ID untuk mengirim sungguhan.');
  }

  function createConversation() {
    const id = crypto.randomUUID();
    const fresh: Thread = { id, name: 'Kontak baru', phone: '+62 ', avatar: 'KN', color: '#b9d8ca', preview: 'Mulai percakapan baru', time: 'Baru', unread: 0, messages: [] };
    setThreads((items) => [fresh, ...items]);
    setActiveId(id);
    setToast('Percakapan baru siap. Isi nomor penerima sebelum kirim.');
  }

  async function saveSettings(event: React.FormEvent) {
    event.preventDefault();
    try {
      const result = await fetch('/api/settings', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ apiToken: settingsToken, channelName: providerName }) });
      if (result.ok) { setProviderOnline(true); setToast('Konfigurasi tersimpan untuk sesi ini.'); }
      else setToast('Tidak dapat menyimpan konfigurasi. Cek konfigurasi server.');
    } catch { setToast('Konfigurasi hanya tersedia setelah server dijalankan.'); }
    setShowSettings(false);
    setSettingsToken('');
  }

  return (
    <main className="app-shell">
      <aside className="rail">
        <div className="brand-mark"><MessageCircle size={23} fill="currentColor" /></div>
        <button className="rail-item selected" title="Inbox"><Inbox size={21}/><span className="rail-badge">{unreadTotal}</span></button>
        <button className="rail-item" title="Kontak" onClick={() => setToast('Daftar kontak segera hadir')}><Users size={20}/></button>
        <button className="rail-item" title="Aktivitas" onClick={() => setToast('Semua aktivitas terbaru')}><Activity size={20}/></button>
        <div className="rail-spacer" />
        <button className="rail-item" title="Bantuan" onClick={() => setToast('Pusat bantuan respond.io')}><CircleHelp size={20}/></button>
        <button className="rail-item" title="Pengaturan provider" onClick={() => setShowSettings(true)}><Settings2 size={20}/></button>
        <div className="my-avatar">A</div>
      </aside>

      <section className="inbox-panel">
        <header className="inbox-header"><div><div className="eyebrow">WORKSPACE</div><button className="workspace-button">Toko Senja <ChevronDown size={15}/></button></div><button className="icon-button notification" title="Notifikasi" onClick={() => setToast('Tidak ada notifikasi baru')}><Bell size={19}/><i/></button></header>
        <div className="inbox-title-row"><div><h1>Inbox</h1><p>Kelola semua percakapan pelanggan</p></div><button className="new-button" onClick={createConversation}><Plus size={17}/> Baru</button></div>
        <div className="search-box"><Search size={17}/><input aria-label="Cari percakapan" placeholder="Cari nama atau pesan..." value={query} onChange={(e) => setQuery(e.target.value)}/><button title="Filter belum dibaca" className={filter === 'unread' ? 'filter-active' : ''} onClick={() => setFilter(filter === 'all' ? 'unread' : 'all')}><Filter size={16}/></button></div>
        <div className="list-tabs">{['Semua', 'Belum dibaca', 'Ditugaskan'].map((label) => <button key={label} onClick={() => { setTab(label); setFilter(label === 'Belum dibaca' ? 'unread' : 'all'); }} className={tab === label ? 'active-tab' : ''}>{label}{label === 'Belum dibaca' && unreadTotal > 0 && <span className="tab-count">{unreadTotal}</span>}</button>)}</div>
        <div className="thread-list">{filtered.map((thread) => <button key={thread.id} className={`thread-card ${thread.id === activeId ? 'active-thread' : ''}`} onClick={() => selectThread(thread)}><span className="contact-avatar" style={{ background: thread.color }}>{thread.avatar}{thread.online && <i className="online-dot"/>}</span><span className="thread-copy"><span className="thread-top"><strong>{thread.name}</strong><time>{thread.time}</time></span><span className="thread-preview">{thread.preview}</span><span className="thread-channel"><MessageCircle size={12}/> WhatsApp</span></span>{thread.unread > 0 && <span className="unread-pill">{thread.unread}</span>}</button>)}{filtered.length === 0 && <div className="empty-list"><Search size={24}/><b>Tidak ada percakapan</b><span>Coba kata kunci atau filter lain.</span></div>}</div>
        <div className="provider-card"><div className="provider-icon"><MessageCircle size={19} fill="currentColor"/></div><div className="provider-info"><b>{providerName}</b><span><i className={providerOnline ? 'status-dot online' : 'status-dot'}/>{providerOnline ? 'Terhubung' : 'Mode demo'}</span></div><button className="icon-button" title="Pengaturan provider" onClick={() => setShowSettings(true)}><MoreHorizontal size={19}/></button></div>
      </section>

      <section className="conversation-panel">
        {active ? <>
          <header className="conversation-header"><div className="conversation-person"><span className="contact-avatar large" style={{ background: active.color }}>{active.avatar}</span><div><h2>{active.name}</h2><p>{active.phone} <span className="separator">·</span> <span className="whatsapp-label"><MessageCircle size={12}/> WhatsApp</span></p></div></div><div className="header-actions"><span className={`connection-chip ${providerOnline ? 'connected' : ''}`}><i/> {providerOnline ? 'Provider aktif' : 'Demo'}</span><button className="icon-button" title="Profil kontak" onClick={() => setToast(`Profil ${active.name}`)}><Users size={19}/></button><button className="icon-button" title="Arsipkan" onClick={() => setToast('Percakapan diarsipkan')}><Archive size={19}/></button><button className="icon-button" title="Lainnya" onClick={() => setMenuOpen(!menuOpen)}><MoreHorizontal size={21}/></button>{menuOpen && <div className="more-menu"><button onClick={() => { setToast('Percakapan ditandai selesai'); setMenuOpen(false); }}>Tandai selesai</button><button onClick={() => { setToast('Percakapan ditugaskan ke Anda'); setMenuOpen(false); }}>Tugaskan ke saya</button></div>}</div></header>
          <div className="chat-background"><div className="date-divider"><span>Hari ini</span></div><div className="privacy-note"><span>🔒</span> Pesan dan panggilan terenkripsi secara end-to-end. <b>Pelajari selengkapnya</b></div><div className="messages-scroll">{active.messages.map((message) => <div key={message.id} className={`message-row ${message.direction === 'out' ? 'outgoing' : ''}`}><div className={`message-bubble ${message.direction}`}><p>{message.text}</p><div className="message-meta"><time>{message.time}</time>{message.direction === 'out' && (message.status === 'read' ? <CheckCheck size={15} className="read-check"/> : message.status === 'demo' ? <Check size={14}/> : <CheckCheck size={15}/>)}</div></div></div>)}<div ref={messagesEnd}/></div>
          <div className="quick-replies"><Sparkles size={14}/>{quickReplies.slice(0, 2).map((reply) => <button key={reply} onClick={() => setDraft(reply)}>{reply}</button>)}</div>
          <form className="composer" onSubmit={sendMessage}><div className="composer-toolbar"><button type="button" title="Lampiran" onClick={() => setToast('Lampiran: dukungan upload menyusul')}><Paperclip size={19}/></button><button type="button" title="Gambar" onClick={() => setToast('Upload gambar akan tersedia setelah storage dikonfigurasi')}><ImagePlus size={19}/></button><button type="button" title="Emoji" onClick={() => setDraft((value) => `${value} 😊`)}><Smile size={19}/></button><button type="button" title="Template WhatsApp" onClick={() => setDraft('Halo {{1}}, ada kabar baik untuk pesanan Anda!')}><span className="template-icon">T</span></button><span className="composer-spacer"/><button type="button" className="link-button" onClick={() => setToast('Pintasan keyboard: Enter untuk kirim')}><Link2 size={17}/></button></div><div className="compose-line"><textarea aria-label="Tulis pesan" placeholder="Ketik pesan di sini..." value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void sendMessage(e); } }} rows={1}/><button className="send-button" type="submit" disabled={!draft.trim() || sending} title="Kirim pesan"><Send size={18}/></button></div><div className="composer-hint">Enter untuk mengirim <span>·</span> Shift + Enter untuk baris baru</div></form>
        </> : <div className="empty-chat"><div><MessageCircle size={36}/></div><h2>Pilih percakapan</h2><p>Pilih percakapan di sebelah kiri untuk mulai membalas pelanggan.</p><button className="new-button" onClick={createConversation}><Plus size={17}/> Percakapan baru</button></div>}
      </section>

      <aside className="details-panel"><div className="details-heading"><h3>Detail kontak</h3><button className="icon-button" title="Tutup panel" onClick={() => setToast('Panel detail kontak')}><X size={18}/></button></div>{active && <><div className="profile-card"><span className="contact-avatar profile-avatar" style={{ background: active.color }}>{active.avatar}</span><h2>{active.name}</h2><span>{active.phone}</span><button onClick={() => setToast('Profil kontak dibuka')}>Lihat profil lengkap</button></div><div className="detail-section"><div className="section-title">INFORMASI <button onClick={() => setToast('Edit informasi kontak')}><Plus size={14}/></button></div><div className="detail-row"><span>Email</span><b>Belum ditambahkan</b></div><div className="detail-row"><span>Ditugaskan ke</span><b><span className="assignee-avatar">A</span> Anda</b></div><div className="detail-row"><span>Status</span><b><span className="status-dot online"/> Aktif</b></div></div><div className="detail-section"><div className="section-title">LABEL <button onClick={() => setToast('Tambah label')}><Plus size={14}/></button></div><button className="add-label" onClick={() => setToast('Pilih label untuk kontak')}>+ Tambahkan label</button></div><div className="detail-section channel-detail"><div className="section-title">CHANNEL</div><div className="channel-row"><span><MessageCircle size={16}/></span><div><b>{providerName}</b><small>{providerOnline ? 'Nomor terhubung' : 'Channel demo'}</small></div><ChevronDown size={16}/></div></div><button className="resolve-button" onClick={() => setToast('Percakapan ditandai selesai')}><Check size={16}/> Tandai selesai</button></>}</aside>

      {showSettings && <div className="modal-backdrop" onClick={() => setShowSettings(false)}><form className="settings-modal" onClick={(event) => event.stopPropagation()} onSubmit={saveSettings}><button type="button" className="modal-close" onClick={() => setShowSettings(false)}><X size={19}/></button><div className="modal-icon"><MessageCircle size={22}/></div><h2>Hubungkan respond.io</h2><p>Tambahkan API token workspace. Token dikirim ke server, jangan bagikan ke orang lain.</p><label>Nama channel<input value={providerName} onChange={(e) => setProviderName(e.target.value)} placeholder="WhatsApp Business"/></label><label>API access token<input type="password" autoComplete="off" value={settingsToken} onChange={(e) => setSettingsToken(e.target.value)} placeholder="Masukkan token respond.io" required/></label><div className="security-note"><span>🔐</span> Untuk keamanan, atur token sebagai <code>RESPONDIO_API_TOKEN</code> di environment server sebelum produksi.</div><button className="modal-submit" type="submit">Simpan konfigurasi <ChevronDown size={16}/></button><span className="modal-footnote">Pengiriman nyata memerlukan channel ID dan izin API yang sesuai.</span></form></div>}
      {toast && <div className="toast"><Check size={16}/>{toast}<button onClick={() => setToast('')}><X size={14}/></button></div>}
      <button className="mobile-menu" title="Menu"><Menu size={21}/></button>
      <span className="sr-only"><Headphones/></span>
    </main>
  );
}
