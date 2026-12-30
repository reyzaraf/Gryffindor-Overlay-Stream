// Tes tampilan overlay di Chrome. Pakai: node tests/render.mjs overlay-1 [saring, mis. "chat" atau "alert"]
// Sesudah mengubah kode overlay: node tests/render.mjs panduan, supaya panduan.html dan file di impor/ memakai kode terbaru.
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const akar = resolve(import.meta.dirname, '..');
const nama = process.argv[2] ?? 'overlay-1';
const dir = join(akar, nama);
const out = join(akar, 'tests/out', nama);
mkdirSync(out, { recursive: true });

// Posisi: [file, x, y, lebar, tinggi] source di OBS. PANDUAN.md memakai angka yang sama.
const SEMUA = {
  'overlay-1': {
    font: ['UnifrakturMaguntia', 'Playfair Display'], atas: 50, miring: ['.nama', '.pesan'], hiasan: ['.sudut b', '.sudut span', '.garis span', '.garis b', '.pesan'], topDonatur: 420, milestone: 420, mediashare: 760, video: [336, 189], chat: [[524, 1048], [824, 564]],
    youtube: { judul: 'Ruang Rekreasi', nama: 'rgb(122, 20, 22)', font: 'IM Fell English SC', atas: 100 },
    mendatar: [['alert', 510, 4, 900, 760], ['bingkai-top-donatur', 16, 16, 484, 582], ['bingkai-milestone', 16, 786, 484, 278], ['bingkai-mediashare', 548, 759, 824, 305], ['chat', 1380, 16, 524, 1048]],
    vertikal: [['alert', 90, 60, 900, 760], ['bingkai-mediashare', 128, 790, 824, 305], ['chat', 128, 1068, 824, 564]],
  },
  'overlay-2': {
    font: ['Old Standard TT', 'UnifrakturMaguntia'], atas: 44, miring: ['.kabar', '.nama', '.pesan'], hiasan: ['.perisai b', '.perisai .p4', '.hiasan span', '.hiasan b', '.pesan'], topDonatur: 420, milestone: 420, mediashare: 760, video: [336, 189], chat: [[484, 1048], [824, 564]],
    youtube: { judul: 'Ruang Rekreasi', nama: 'rgb(110, 15, 18)', font: 'IM Fell English SC', atas: 150, sebaris: true },
    mendatar: [['alert', 510, 0, 900, 760], ['bingkai-top-donatur', 16, 16, 484, 606], ['bingkai-milestone', 16, 785, 484, 279], ['bingkai-mediashare', 548, 767, 824, 297], ['chat', 1420, 16, 484, 1048]],
    vertikal: [['alert', 90, 60, 900, 760], ['bingkai-mediashare', 128, 790, 824, 297], ['chat', 128, 1068, 824, 564]],
  },
  'overlay-3': {
    font: ['Amarante', 'EB Garamond', 'Federo'], atas: 44, miring: ['.pesan'], hiasan: ['.pesan'], topDonatur: 420, milestone: 420, mediashare: 800, video: [336, 189], chat: [[484, 1048], [824, 564]],
    youtube: { judul: 'Ruang Rekreasi', nama: 'rgb(110, 15, 18)', font: 'Federo', atas: 240 },
    mendatar: [['alert', 510, 0, 900, 760], ['chat', 16, 16, 484, 1048], ['bingkai-top-donatur', 1420, 16, 484, 666], ['bingkai-milestone', 1420, 781, 484, 283], ['bingkai-mediashare', 528, 761, 864, 303]],
    vertikal: [['alert', 90, 60, 900, 760], ['bingkai-mediashare', 108, 790, 864, 303], ['chat', 128, 1068, 824, 564]],
  },
  'overlay-5': {
    font: ['Alfa Slab One', 'League Gothic', 'Special Elite'], atas: 44, miring: [], hiasan: ['.pesan', '.garis'], topDonatur: 420, milestone: 520, mediashare: 776, video: [352, 198], chat: [[504, 760], [824, 564]],
    youtube: { judul: 'Telegram', nama: 'rgb(122, 20, 22)', font: 'League Gothic', atas: 72 },
    mendatar: [['alert', 510, 0, 900, 760], ['bingkai-top-donatur', 16, 16, 484, 496], ['bingkai-milestone', 16, 810, 584, 254], ['bingkai-mediashare', 576, 758, 840, 306], ['chat', 1400, 304, 504, 760]],
    vertikal: [['alert', 90, 60, 900, 760], ['bingkai-mediashare', 120, 790, 840, 306], ['chat', 128, 1068, 824, 564]],
  },
};
const UKURAN = SEMUA[nama];
const CONTOH_CHAT = [['youtube', 'KucingKantor', 'Malam, semuanya!'], ['tiktok', 'MantelGaib', 'Ini stream terbaik minggu ini.'], ['youtube', 'TongkatEbony', 'Lumos! Map-nya gelap banget.', { mod: true }], ['tiktok', 'BurungHantuPos', 'Baru datang, salam dari Surabaya.'], ['youtube', 'AlohomoraAja', 'Pintu kiri, kak, pintu kiri!'], ['tiktok', 'PenyihirKopi', 'Boss terakhirnya galak kayak naga, wkwk.'], ['youtube', 'SingaMerah_77', 'Untuk kehormatan Gryffindor!', { hasDonation: 'Rp 50.000' }], ['tiktok', 'Si_Topi_Seleksi', 'Sepuluh poin untuk Gryffindor.']]
  .map(([type, chatname, chatmessage, x]) => ({ type, chatname, chatmessage, ...x }));

let gagal = 0, dilewati = 0;
const cek = (label, benar, info = '') => {
  if (!benar) gagal++;
  console.log(`${benar ? 'ok   ' : 'GAGAL'} ${label}${benar || info === '' ? '' : ` (${info})`}`);
};
const tidur = ms => new Promise(r => setTimeout(r, ms));

// --- Chrome lewat DevTools Protocol, satu proses untuk semua halaman ---
const profil = mkdtempSync(join(tmpdir(), 'overlay-'));
const chrome = spawn(CHROME, ['--headless=new', '--no-first-run', '--disable-gpu', '--allow-file-access-from-files',
  '--remote-debugging-port=0', `--user-data-dir=${profil}`, 'about:blank'], { stdio: 'ignore' });
process.on('exit', () => chrome.kill()); // juga saat tes berhenti karena galat
const berkasPort = join(profil, 'DevToolsActivePort');
for (let i = 0; i < 300 && !existsSync(berkasPort); i++) await tidur(100);
await tidur(100);
const [port, jalur] = readFileSync(berkasPort, 'utf8').trim().split('\n');
const ws = new WebSocket(`ws://127.0.0.1:${port}${jalur}`);
await new Promise(r => { ws.onopen = r; });
let urut = 0;
const tunggu = new Map();
const pendengar = new Set();
ws.onmessage = e => {
  const m = JSON.parse(e.data);
  if (m.id) {
    const t = tunggu.get(m.id);
    tunggu.delete(m.id);
    m.error ? t.tolak(new Error(m.error.message)) : t.terima(m.result);
  } else for (const f of pendengar) f(m);
};
const kirim = (method, params = {}, sessionId) => new Promise((terima, tolak) => {
  const id = ++urut;
  tunggu.set(id, { terima, tolak });
  ws.send(JSON.stringify({ id, method, params, sessionId }));
});

async function halaman(w, h) {
  const { targetId } = await kirim('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await kirim('Target.attachToTarget', { targetId, flatten: true });
  const k = (m, p) => kirim(m, p, sessionId);
  await k('Page.enable');
  await k('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
  const ev = async expression => {
    const r = await k('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  return {
    k, ev, sesi: sessionId,
    async buka(url) {
      const siap = new Promise(r => {
        const f = m => { if (m.sessionId === sessionId && m.method === 'Page.loadEventFired') { pendengar.delete(f); r(); } };
        pendengar.add(f);
      });
      await k('Page.navigate', { url });
      await Promise.race([siap, tidur(15000)]);
      await ev('Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 5000))]).then(() => { document.getAnimations().filter(a => a instanceof CSSAnimation && a.effect.getComputedTiming().endTime !== Infinity).forEach(a => a.finish()); })');
    },
    async foto(berkas) {
      await k('Emulation.setDefaultBackgroundColorOverride', { color: { r: 47, g: 62, b: 58, a: 1 } });
      const { data } = await k('Page.captureScreenshot', { format: 'png' });
      writeFileSync(join(out, berkas), Buffer.from(data, 'base64'));
    },
  };
}

const baca = f => readFileSync(join(dir, f), 'utf8');
const aman = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const transparan = `getComputedStyle(document.body).backgroundColor === 'rgba(0, 0, 0, 0)' && getComputedStyle(document.documentElement).backgroundColor === 'rgba(0, 0, 0, 0)'`;

// --- Alert: tiap platform dengan data normal, panjang, dan minim ---
const KASUS = {
  normal: { nama: 'SingaMerah_77', angka: 50000, pesan: 'Untuk kehormatan Gryffindor! Lanjutkan, kak.', media: '' },
  panjang: { nama: 'W'.repeat(40), angka: 125000000, pesan: 'Semangat terus streamnya kak, jangan lupa minum air. '.repeat(6).slice(0, 300), media: 'https://contoh.invalid/a.gif', gambar: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='480' height='480'><rect width='480' height='480' fill='teal'/></svg>" },
  minim: { nama: 'A', angka: 500, pesan: '', media: '' },
};
const TOKEN = {
  saweria: d => ({ '{donator}': d.nama, '{amount}': d.rp, '{message}': d.pesan, '{media}': d.media }),
  sociabuzz: d => ({ '{supporter}': d.nama, '{amount}': d.rp, '{message}': d.pesan, '{media}': d.media, '{from_text}': 'dari' }),
  bagibagi: d => ({ '{{senderName}}': d.nama, '{{formattedAmount}}': d.rp, '{{amount}}': d.angka, '{{message}}': d.pesan, '{{gif}}': d.media, '{{duration}}': 8000, '{{isSenderVerified}}': 'true' }),
};
// Tiruan SociaBuzz, dari tangkapan layar pengguna 2026-12-24: tag di luar daftar ini dan sebagian CSS dibuang, dan semua kotak memakai border-box.
const sociabuzz = {
  html: s => s.replace(/<\/?([a-z]+\d?)\b[^>]*>/g, (tag, n) => ['div', 'p', 'h1', 'span', 'b', 'i', 'img'].includes(n) ? tag : ''),
  css: s => s.replace(/[^{}]*::[^{}]*\{[^}]*\}/g, '').replace(/(?<=[{;]\s*)(font-style|font|border-width|border-\w+-\w+-radius)\s*:[^;}]*;?/g, '') + '*{box-sizing:border-box}',
};
const tinggiAlert = {};
// Cara BagiBagi memasang kode kustom (dari halaman yang disimpan 2026-12-24): di iframe terkunci, sesudah aturannya sendiri, jadi @import di CSS kita diabaikan.
const dokumenBagibagi = (html, css, js) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>* { margin: 0; padding: 0; box-sizing: border-box; } html, body { background: transparent; }\n${css}</style></head><body>${html}<script>${js}</script></body></html>`;
async function tesAlert(platform, kasus) {
  const d = { ...KASUS[kasus] };
  d.rp = { saweria: `Rp${d.angka.toLocaleString('id-ID')}`, sociabuzz: `IDR${d.angka.toLocaleString('en-US')}`, bagibagi: d.angka.toLocaleString('en-US') }[platform];
  if (platform === 'sociabuzz') d.media = d.media.replace('https:', ''); // alamat tanpa protokol juga harus tampil
  else d.media = d.gambar ?? d.media; // gambar tinggi yang benar-benar termuat
  // Saweria dan SociaBuzz hanya mengisi kemunculan pertama tiap token (cek token 2026-12-24).
  const ganti = platform === 'bagibagi' ? 'replaceAll' : 'replace';
  const isi = s => Object.entries(TOKEN[platform](d)).reduce((t, [k, v]) => t[ganti](k, () => aman(v)), s);
  const L = `alert ${platform}/${kasus}:`;
  const lewat = platform === 'sociabuzz' ? sociabuzz : { html: s => s, css: s => s };
  const html = lewat.html(isi(baca(`alert-${platform}.html`)));
  const js = platform === 'bagibagi' ? isi(baca('alert-bagibagi.js')) : '';
  cek(`${L} tidak ada token asing`, !/\{\w+\}/.test(html + js), (html + js).match(/\{+\w+\}+/)?.[0]);
  const berkas = join(out, `_${platform}-${kasus}.html`);
  const css = lewat.css(isi(baca('alert.css')));
  writeFileSync(berkas, platform === 'bagibagi' ? dokumenBagibagi(html, css, js) : `<!doctype html><meta charset="utf-8"><style>${css}</style>${html}`);
  const p = await halaman(900, 760);
  await p.buka(pathToFileURL(berkas).href);
  const r = await p.ev(`(async () => {
    const q = s => document.querySelector(s), k = s => q(s).getBoundingClientRect(), a = k('.alert'), n = k('.nama'), u = k('.nominal'), ps = q('.pesan');
    const m = q('.media');
    return { a: [a.width, a.height, a.top, a.bottom], namaMuat: n.left >= a.left + 20 && n.right <= a.right - 20, tulisanNominal: q('.nominal').innerText, jedaKeluar: document.getAnimations().filter(a => !(a instanceof CSSAnimation)).map(a => a.effect.getTiming().delay).join(), nominal: u.width > 20 && u.right <= a.right - 20,
      pesanTampil: getComputedStyle(ps).display !== 'none', baris: (ps.clientHeight - parseFloat(getComputedStyle(ps).paddingTop) - parseFloat(getComputedStyle(ps).paddingBottom)) / parseFloat(getComputedStyle(ps).lineHeight),
      kutip: ps.innerText.trim().startsWith('\u201C') || getComputedStyle(ps, '::before').content.includes('\u201C'), miring: ${JSON.stringify(UKURAN.miring)}.filter(s => { const e = q(s); return getComputedStyle(e.querySelector('i') ?? e).fontStyle !== 'italic'; }), hilang: ${JSON.stringify(UKURAN.hiasan)}.filter(s => { const e = q(s); return !(s === '.pesan' && !e?.textContent) && (!e || e.getBoundingClientRect().height === 0); }), poin: q('.poin').innerText.trim(), media: m && getComputedStyle(m).display,
      transparan: ${transparan}, font: ${JSON.stringify(UKURAN.font)}.filter(f => ![...document.fonts].some(x => x.family.replace(/["']/g, '') === f && x.status === 'loaded')), angkaMuat: !q('.angka') || (r => { r.selectNodeContents(q('.angka')); const t = r.getBoundingClientRect(), k = q('.poin').getBoundingClientRect(); return t.left >= k.left + 10 && t.right <= k.right - 10; })(document.createRange()), muatX: document.documentElement.scrollWidth <= 900, lebarMedia: await (async () => { if (getComputedStyle(m).display === 'none' || !m.naturalWidth) return true; m.src = "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='1600' height='200'/>"; await m.decode(); const ok = m.getBoundingClientRect().right <= a.right; m.src = ${JSON.stringify(d.media)}; await m.decode(); return ok; })() };
  })()`);
  cek(`${L} latar transparan`, r.transparan);
  cek(`${L} font termuat`, r.font.length === 0, r.font.join(', '));
  cek(`${L} poin muat di tempatnya`, r.angkaMuat);
  cek(`${L} gambar lebar tetap di dalam panel`, r.lebarMedia);
  cek(`${L} nama di dalam panel`, r.namaMuat);
  cek(`${L} nominal terlihat`, r.nominal);
  cek(`${L} muat di source 900x760`, r.muatX && r.a[2] >= UKURAN.atas && r.a[3] <= 740, r.a.join(','));
  cek(`${L} huruf miring`, r.miring.length === 0, r.miring.join(' '));
  cek(`${L} hiasan lengkap`, r.hilang.length === 0, r.hilang.join(' '));
  if (kasus !== 'minim') cek(`${L} tanda kutip`, r.kutip);
  tinggiAlert[`${platform}/${kasus}`] = r.a[1];
  // Di SociaBuzz tanda kutip ditulis di HTML, jadi pesan kosong tetap tampil sebagai kutip kosong.
  if (kasus === 'minim') { if (platform !== 'sociabuzz') cek(`${L} kotak pesan kosong hilang`, !r.pesanTampil); }
  else cek(`${L} pesan paling banyak 3 baris`, r.pesanTampil && r.baris >= 0.9 && r.baris <= 3.05, r.baris);
  if (platform === 'bagibagi' && kasus === 'normal') cek(`${L} poin dihitung`, /\+ ?50\s/.test(r.poin), r.poin);
  else if (platform === 'bagibagi' && kasus === 'panjang') cek(`${L} poin besar diformat`, /\+ ?125\.000\s/.test(r.poin), r.poin);
  else cek(`${L} poin tanpa angka`, !/\d/.test(r.poin) && r.poin !== '', r.poin);
  if (platform === 'bagibagi') {
    cek(`${L} nominal rupiah`, r.tulisanNominal === `Rp ${d.angka.toLocaleString('id-ID')}`, r.tulisanNominal);
    cek(`${L} keluar 0,5 detik sebelum durasi habis`, r.jedaKeluar === '7500', r.jedaKeluar);
  }
  cek(`${L} media`, r.media && (r.media === 'none') === (d.media === ''), String(r.media));
  await p.foto(`alert-${platform}-${kasus}.png`);
}

// --- Bingkai ---
async function tesBingkai(file, lebar) {
  const p = await halaman(lebar + 64, 700);
  await p.buka(pathToFileURL(join(dir, `${file}.html`)).href);
  const r = await p.ev(`(() => { const b = document.querySelector('.bingkai').getBoundingClientRect(), i = document.querySelector('.isi').getBoundingClientRect();
    return { b: [b.left, b.top, b.width, b.height].map(Math.round), i: [i.left, i.top, i.width, i.height].map(Math.round), teks: document.body.innerText, transparan: ${transparan} }; })()`);
  cek(`${file}: lebar ${lebar}`, r.b[2] === lebar, r.b[2]);
  cek(`${file}: latar transparan`, r.transparan);
  cek(`${file}: teks contoh sudah dihapus`, !/Rp|\d{2}:\d{2}|SingaMerah|PenyihirKopi|Antrean|Nimbus|Cover|%|Sedang Diputar/i.test(r.teks));
  if (file.endsWith('mediashare')) cek(`${file}: area video ${UKURAN.video.join('x')}`, r.i[2] === UKURAN.video[0] && r.i[3] === UKURAN.video[1], r.i.join(','));
  cek(`${file}: area isi di dalam bingkai`, r.i[0] >= r.b[0] && r.i[1] >= r.b[1] && r.i[0] + r.i[2] <= r.b[0] + r.b[2] && r.i[1] + r.i[3] <= r.b[1] + r.b[3]);
  const tinggi = UKURAN.mendatar.find(x => x[0] === file)[4];
  cek(`${file}: tinggi source ${tinggi} pas`, tinggi === r.b[3] + 64, r.b[3] + 64);
  console.log(`info  ${file}: bingkai x,y,l,t = ${r.b.join(',')} | area isi = ${r.i.join(',')}`);
  await p.k('Emulation.setDeviceMetricsOverride', { width: lebar + 64, height: r.b[3] + 64, deviceScaleFactor: 1, mobile: false });
  await p.foto(`${file}.png`);
}

// --- Widget Saweria: halaman aslinya dibuka tanpa akun, datanya diganti contoh, lalu CSS dipasang seperti di OBS ---
const donatur = (...d) => d.map(([donator, amount, is_user = false]) => ({ donator, amount, is_user, currency: 'IDR' }));
const kiriman = (x, media) => [{ id: 'c1', donator: 'PenyihirKopi', amount: 30000, currency: 'IDR', message: 'Cover piano lagu tema Hogwarts', is_user: false, ...x, media: { id: 'dQw4w9WgXcQ', type: 'yt', start: 0, end: 60, ...media } }];
const PANJANG = 'W'.repeat(40), LIMA = donatur(['SingaMerah_77', 750000], ['PenyihirKopi', 500000, true], ['BurungHantuPos', 250000], ['TongkatEbony', 150000], ['Si_Topi_Seleksi', 100000]);
// [data dari server, tulisan yang harus terlihat, setelan Saweria]. Data null = server belum menjawab.
const WIDGET = {
  'top-donatur': ['leaderboard', {
    normal: [LIMA, 'SingaMerah_77|Rp750.000|PenyihirKopi|Rp500.000|BurungHantuPos|Rp250.000|TongkatEbony|Rp150.000|Si_Topi_Seleksi|Rp100.000'],
    panjang: [donatur(...Array(7).fill([PANJANG, 125000000]), [PANJANG, 1, true]), Array(5).fill(`${PANJANG}|Rp125.000.000`).join('|')],
    'tanpa-nominal': [LIMA.slice(0, 2), 'SingaMerah_77|PenyihirKopi', { no_amount: true, no_border: true }],
    kosong: [[], ''],
    memuat: [null, ''],
  }],
  milestone: ['milestone', {
    normal: [{ progress: 1750000, currency: 'IDR' }, 'Sapu Nimbus 2000|Rp1.750.000 / Rp2.500.000'],
    panjang: [{ progress: 333000000, currency: 'IDR' }, `${PANJANG}|Rp333.000.000 / Rp250.000.000`, { text1: PANJANG, target: 250000000, no_border: true }],
    'tanpa-target': [{ progress: 1750000, currency: 'IDR' }, 'Sapu Nimbus 2000|Rp1.750.000', { target: 0 }],
    memuat: [null, ''],
  }],
  mediashare: ['mediashare', {
    normal: [kiriman(), 'PenyihirKopi|Rp30.000|Cover piano lagu tema Hogwarts'],
    panjang: [kiriman({ donator: PANJANG, amount: 125000000, is_user: true, priority: true, wishlist: 'Kursi', message: KASUS.panjang.pesan }), `${PANJANG}|Rp125.000.000|${KASUS.panjang.pesan.trim()}`],
    'tanpa-pesan': [kiriman({ message: '' }), 'PenyihirKopi|Rp30.000'],
    suara: [kiriman({}, { type: 'voice_note' }), 'PenyihirKopi|Rp30.000|Cover piano lagu tema Hogwarts'],
    tebak: [kiriman({ message: KASUS.panjang.pesan }, { type: 'image_guess', guess_duration: 15, hint: 'T _ _ _', answer: 'Teal', img_guess_url: KASUS.panjang.gambar }), `${KASUS.panjang.pesan.trim()}|Hint:|T _ _ _|PenyihirKopi|Rp30.000`],
    sensor: [kiriman({}, { is_nsfw: true }), 'Media yang terkirim diduga mengandung unsur NSFW.|Silahkan lakukan manual replay untuk menampilkan.|PenyihirKopi|Rp30.000|Cover piano lagu tema Hogwarts'],
    kosong: [[], ''],
  }],
};
// bingkai-mediashare.html hanya acuan ukuran: bingkai aslinya digambar CSS mediashare, dan harus hilang saat tidak ada video.
async function acuanBingkai(file) {
  const [, , , w, h] = UKURAN.mendatar.find(x => x[0] === `bingkai-${file}`), b = await halaman(w, h);
  await b.buka(pathToFileURL(join(dir, `bingkai-${file}.html`)).href);
  return b.ev(`(() => { const a = document.querySelector('.bingkai').getBoundingClientRect(), i = document.querySelector('.isi').getBoundingClientRect(); return { bingkai: [a.left, a.top, a.width, a.height].map(Math.round), isi: [i.left, i.top, i.right, i.bottom] }; })()`);
}
const bingkaiWidget = pemilik => `(() => { const g = getComputedStyle(document.querySelector('${pemilik}'), '::before'); return g.content === 'none' || g.visibility === 'hidden' ? 'tidak ada' : [g.left, g.top, g.width, g.height].map(parseFloat).join(); })()`;
const VIDEO_CONTOH = '<body style="margin:0;height:100vh;display:grid;place-items:center;background:#1b1511"><svg width="60" height="60" viewBox="0 0 60 60"><circle cx="30" cy="30" r="27" fill="none" stroke="#d4ac55" stroke-width="2"/><path d="M24 18 L42 30 L24 42 Z" fill="#d4ac55"/></svg>';
async function tesWidget(file) {
  const css = baca(`widget-${file}.css`), [alamat, KASUS_WIDGET] = WIDGET[file], video = file === 'mediashare';
  const [, , , w, h] = UKURAN.mendatar.find(x => x[0] === `bingkai-${file}`);
  const { bingkai, isi } = await acuanBingkai(file);
  if (!(await fetch(`https://saweria.co/widgets/${alamat}`, { signal: AbortSignal.timeout(10000) }).catch(() => null))?.ok) { dilewati++; return console.log(`DILEWATI widget ${file}: saweria.co tidak bisa dibuka`); }

  await Promise.all(Object.entries(KASUS_WIDGET).map(async ([kasus, [data, teks, ubah]]) => {
    const L = `widget ${file}/${kasus}:`, p = await halaman(w, h);
    const setelan = { text1: 'Sapu Nimbus 2000', text1_font: 'Comfortaa', text1_weight: 400, text1_color: '#000000ff', text2_font: 'Comfortaa', text2_color: '#d1572cff', background_color: '#faae2bff', no_border: false, no_amount: false, start_datetime: '24-12-2026', target: 2500000, mode: 'all', ...ubah };
    pendengar.add(async m => {
      if (m.method !== 'Fetch.requestPaused' || m.sessionId !== p.sesi) return;
      const { requestId, request: { url } } = m.params, contohVideo = url.includes('/embed/');
      if (data === null) return;
      const body = contohVideo ? VIDEO_CONTOH : JSON.stringify({ data: url.includes('/template/') ? setelan : data });
      await p.k('Fetch.fulfillRequest', { requestId, responseCode: 200, body: Buffer.from(body).toString('base64'), responseHeaders: [{ name: 'content-type', value: contohVideo ? 'text/html' : 'application/json' }, { name: 'access-control-allow-origin', value: '*' }] });
    });
    await p.k('Fetch.enable', { patterns: [{ urlPattern: 'https://backend.saweria.co/*' }, { urlPattern: 'https://www.youtube.com/embed/*' }] });
    if (video) await p.k('Page.addScriptToEvaluateOnNewDocument', { source: `for (const f of ['setTimeout', 'setInterval']) { const asli = window[f]; window[f] = (g, ms, ...a) => ms === 7000 ? 0 : asli(g, ms, ...a); } // pemberitahuan sensor hilang sesudah 7 detik, ditahan supaya sempat diperiksa
      window.WebSocket = class extends EventTarget { constructor() { super(); this.readyState = 1; const data = ${JSON.stringify(data)}; if (data.length) setTimeout(() => this.dispatchEvent(new MessageEvent('message', { data: JSON.stringify({ type: 'donation', data }) })), 300); } send() {} close() {} }; WebSocket.OPEN = 1;` });

    const ada = teks !== '' || (kasus === 'kosong' && !video), tampak = video ? '#__next :is(iframe, video, audio, img[src*=teal], .chakra-aspect-ratio p)' : '#__next > div';
    await p.k('Page.navigate', { url: `https://saweria.co/widgets/${alamat}?streamKey=contoh` });
    for (let i = 0; i < 150 && !await p.ev(`document.readyState === 'complete' && (${!ada} || !!document.querySelector('${tampak}') && ${JSON.stringify(teks.split('|'))}.every(t => document.querySelector('#__next').textContent.includes(t)))`).catch(() => false); i++) await tidur(100);
    await p.ev(`new Promise(r => { const s = document.createElement('style'); s.onload = r; setTimeout(r, 8000); s.textContent = ${JSON.stringify(css)}; document.head.append(s); })`); // onload = @import font selesai
    await tidur(ada ? 600 : 1500);
    const r = await p.ev(`(async () => {
      await document.fonts.ready;
      const kotak = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }, tulisan = [], terlihat = e => { let k = kotak(e); for (let a = e.parentElement; a.id !== '__next'; a = a.parentElement) if (getComputedStyle(a).overflowX !== 'visible') { const b = kotak(a); k = k.map((n, i) => i < 2 ? Math.max(n, b[i]) : Math.min(n, b[i])); } return k; }, di = document.createTreeWalker(document.querySelector('#__next'), NodeFilter.SHOW_TEXT);
      while (di.nextNode()) { const t = di.currentNode, e = t.parentElement, g = document.createRange(); g.selectNodeContents(t); const k = g.getBoundingClientRect();
        if (t.data.trim() && k.width > 0 && k.height > 0 && getComputedStyle(e).visibility === 'visible' && !e.closest('style, script, noscript')) tulisan.push({ teks: t.data.trim(), kotak: terlihat(e), potong: e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline', tergambar: (x => x && x !== document.body && x !== document.documentElement && (e.contains(x) || x.contains(e)))(document.elementFromPoint(Math.max(k.left, kotak(e)[0]) + 4, k.top + Math.min(k.height, 30) / 2)), gaya: [getComputedStyle(e).color, getComputedStyle(e).fontFamily] }); }
      const oranye = [...document.querySelectorAll('#__next *')].filter(e => e.offsetHeight && getComputedStyle(e).visibility === 'visible' && getComputedStyle(e).backgroundColor === 'rgb(250, 174, 43)').length;
      const wadah = document.querySelector('#__next > div'), isian = document.querySelector('[role=progressbar]'), q = s => { const e = document.querySelector(s); return e && kotak(e); };
      const media = document.querySelector('${tampak}');
      return { tulisan, oranye, wadah: wadah && kotak(wadah), kosong: wadah && getComputedStyle(wadah, '::after').content, isian: isian && kotak(isian), jalur: isian && kotak(isian.parentElement), media: media && kotak(media), panel: q('#__next > div > .chakra-stack > :last-child') ?? q('#__next > div > div:not(.chakra-stack) > div'),
        transparan: ${transparan}, gulir: document.documentElement.scrollWidth > ${w} || document.documentElement.scrollHeight > ${h}, font: [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family.replace(/["']/g, '')) };
    })()`);
    const dalam = (a, b, longgar = 1) => a[0] >= b[0] - longgar && a[1] >= b[1] - longgar && a[2] <= b[2] + longgar && a[3] <= b[3] + longgar, bulat = a => a?.map(Math.round).join();
    const tampil = r.tulisan.filter(t => !/^\d+$/.test(t.teks)); // angka saja = hitung mundur tebak gambar
    cek(`${L} tulisan yang terlihat`, tampil.map(t => t.teks).join('|') === teks, tampil.map(t => t.teks).join('|').slice(0, 300));
    cek(`${L} latar transparan, tanpa bilah gulir`, r.transparan && !r.gulir);
    if (kasus === 'kosong' && !video) cek(`${L} ada keterangan`, r.kosong === '"Belum ada donatur"', r.kosong);
    const area = video ? r.panel : isi;
    if (!video && ada) cek(`${L} menutup area isi bingkai`, bulat(r.wadah) === bulat(isi), `${bulat(r.wadah)} dan ${bulat(isi)}`);
    if (file === 'top-donatur' && teks) cek(`${L} nama rata kiri`, tampil.filter(t => !t.teks.startsWith('Rp')).slice(nama === 'overlay-2' ? 1 : 0).every(t => t.kotak[0] < isi[0] + 80), tampil.map(t => bulat(t.kotak)).join(' '));
    if (teks) {
      const keluar = tampil.filter(t => !(dalam(t.kotak, area) || video && dalam(t.kotak, isi)) || !t.tergambar);
      cek(`${L} semua tulisan tergambar di tempatnya`, keluar.length === 0, JSON.stringify(keluar.map(t => [t.teks.slice(0, 20), bulat(t.kotak), t.tergambar])) + ` area ${bulat(area)}`);
      cek(`${L} nominal tidak terpotong`, tampil.every(t => !t.teks.startsWith('Rp') || !t.potong));
      cek(`${L} font desain termuat`, r.font.some(f => UKURAN.font.includes(f) || /IM Fell|Playfair/.test(f)) && tampil.every(t => !/Comfortaa|IBM Plex/.test(t.gaya[1])), r.font.join());
      cek(`${L} warna bawaan Saweria hilang`, r.oranye === 0 && tampil.every(t => !['rgb(0, 0, 0)', 'rgb(209, 87, 44)'].includes(t.gaya[0])), `${r.oranye} latar, ${tampil.map(t => t.gaya[0]).join()}`);
    }
    if (r.isian && teks) {
      const penuh = r.jalur[2] - r.jalur[0], porsi = (r.isian[2] - r.isian[0]) / penuh;
      cek(`${L} bar di dalam jalurnya`, dalam(r.isian, r.jalur, 0.5) && dalam(r.jalur, area), `${bulat(r.isian)} ${bulat(r.jalur)} ${bulat(area)}`);
      if (!video) cek(`${L} panjang bar sesuai`, kasus === 'normal' ? Math.abs(porsi - 0.7) < 0.03 : porsi > 0.94, porsi);
    }
    if (video) { const k = await p.ev(bingkaiWidget('body')); cek(`${L} bingkai ${teks ? 'tampil' : 'tersembunyi'}`, k === (teks ? bingkai.join() : 'tidak ada'), k); }
    if (video && teks) {
      cek(`${L} video tepat di tempatnya`, r.media && dalam(r.media, isi) && (kasus === 'sensor' || r.media[2] - r.media[0] >= isi[2] - isi[0] - 5), `${bulat(r.media)} dan ${bulat(isi)}`);
      cek(`${L} panel di kanan video`, r.panel[0] > isi[2] && r.panel[2] <= w - 40, bulat(r.panel));
      const y = s => tampil.find(t => t.teks.startsWith(s))?.kotak[1];
      if (kasus === 'normal') cek(`${L} pesan di atas nama`, y('Cover') < y('Penyihir') && Math.abs(y('Penyihir') - y('Rp')) < 6, `${y('Cover')} ${y('Penyihir')} ${y('Rp')}`);
    }
    await p.k('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
    const { data: png } = await p.k('Page.captureScreenshot', { format: 'png' });
    writeFileSync(join(out, `_widget-${file}-${kasus}.png`), Buffer.from(png, 'base64'));
  }));
  const semua = Object.keys(KASUS_WIDGET), lembar = join(out, `_widget-${file}.html`);
  writeFileSync(lembar, `<!doctype html><style>body{margin:0;display:flex;flex-wrap:wrap}div{width:${w}px;height:${h}px;${video ? '' : `background:url(bingkai-${file}.png)`}}img{display:block}</style>${semua.map(k => `<div><img src="_widget-${file}-${k}.png"></div>`).join('')}`);
  const kolom = video ? 2 : 5, q = await halaman(w * Math.min(kolom, semua.length), h * Math.ceil(semua.length / kolom));
  await q.buka(pathToFileURL(lembar).href);
  await q.foto(`widget-${file}.png`);
}

// --- Chat gabungan (Social Stream Ninja) ---
async function tesChat([w, h]) {
  const L = `chat ${w}x${h}:`;
  const p = await halaman(w, h);
  await p.buka(pathToFileURL(join(dir, 'chat.html')).href);
  const r = await p.ev(`(async () => {
    const daftar = document.getElementById('daftar'); daftar.replaceChildren();
    const t = tambahPesan, n = () => daftar.children.length;
    window.bobol = 0; const hasil = {};
    t({ type: 'youtube', chatname: '&lt;b&gt;Usil&lt;/b&gt; Ma&#039;ruf &amp; Ayu', chatmessage: 'halo <img src=x onerror="window.bobol=1"><script>window.bobol=1</scr' + 'ipt><a href="javascript:window.bobol=1">klik</a>' });
    await new Promise(r => setTimeout(r, 200));
    hasil.amanNama = daftar.lastElementChild.querySelector('.nama').textContent === "<b>Usil</b> Ma'ruf & Ayu";
    hasil.amanIsi = !daftar.querySelector('script, a, img') && daftar.lastElementChild.textContent.includes('halo');
    t({ type: 'tiktok', chatname: 'E', chatmessage: 'hai <img src="https://contoh.invalid/e.png" alt=":x:">' });
    hasil.emoji = !!daftar.lastElementChild.querySelector('img[src^="https:"]');
    let a = n(); t({ type: 'youtube', chatname: 'G', chatmessage: '', contentimg: 'https://contoh.invalid/g.gif' }); hasil.gambarSaja = n() === a + 1;
    const g = daftar.lastElementChild.querySelector('img'); g.src = "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300'/>"; await g.decode(); hasil.tinggiGambar = Math.round(g.getBoundingClientRect().height);
    daftar.replaceChildren();
    const id = { type: 'tiktok', chatmessage: 'x' }, sisa = () => [...daftar.children].map(b => b.querySelector('.nama').textContent).join();
    t({ ...id, chatname: 'A', meta: { messageId: 'm1' } }); t({ ...id, chatname: 'B', id: 7 }); t({ ...id, chatname: 'C' }); t({ ...id, type: 'youtube', chatname: 'C' }); t({ ...id, type: 'youtube', chatname: 'D', id: 7 });
    t({ delete: { type: 'tiktok', meta: { messageId: 'm1' } } }); t({ delete: { type: 'tiktok', id: 7 } }); t({ delete: { type: 'tiktok', chatname: 'C' } }); t({ delete: {} });
    hasil.sisa = sisa();
    daftar.replaceChildren();
    a = n(); t({ type: 'youtube', chatname: 'M', chatmessage: 'setahun<br>penuh', event: 'membermilestone' }); hasil.milestone = n() === a + 1 && daftar.lastElementChild.querySelector('.teks').textContent === 'setahun penuh';
    a = n(); t({ type: 'tiktok', chatname: 'J', chatmessage: 'joined', event: 'joined' }); t({ type: 'tiktok', chatname: 'K', chatmessage: '' }); t(null); hasil.eventDilewati = n() === a;
    a = n(); window.postMessage({ dataReceived: { overlayNinja: { type: 'youtube', chatname: 'Palsu', chatmessage: 'x' } } }, '*'); await new Promise(r => setTimeout(r, 200)); hasil.sumberAsing = n() === a;
    for (let i = 0; i < 50; i++) t({ type: 'youtube', chatname: 'P' + i, chatmessage: 'pesan ' + i });
    hasil.maks = n();
    t({ type: 'youtube', chatname: 'W'.repeat(60), chatmessage: 'x'.repeat(200), mod: true });
    document.getAnimations().forEach(a => a.finish());
    const kotak = daftar.getBoundingClientRect(), akhir = daftar.lastElementChild.getBoundingClientRect(), nm = daftar.lastElementChild.querySelector('.nama').getBoundingClientRect();
    hasil.terakhirTerlihat = akhir.bottom <= kotak.bottom + 1 && akhir.top >= kotak.top - 1;
    hasil.panjangMuat = nm.right <= kotak.right && daftar.scrollWidth <= daftar.clientWidth;
    hasil.lencana = /prefek/i.test(daftar.lastElementChild.innerText);
    hasil.utuh = !daftar.hasAttribute('data-utuh') || daftar.firstElementChild.getBoundingClientRect().top >= kotak.top;
    hasil.bobol = window.bobol; hasil.transparan = ${transparan};
    const b = document.querySelector('.bingkai').getBoundingClientRect(); const rad = parseFloat(getComputedStyle(document.querySelector('.bingkai')).borderTopLeftRadius); hasil.lengkung = [...document.querySelectorAll('.bingkai h2, .bingkai .kecil')].every(e => { const r = document.createRange(); r.selectNodeContents(e); const t = r.getBoundingClientRect(), dx = b.left + rad - t.left, dy = b.top + rad - t.top; return dx <= 0 || dy <= 0 || Math.hypot(dx, dy) <= rad - 10; });
    hasil.ikutUkuran = Math.round(b.width) === ${w - 64} && Math.round(b.height) === ${h - 64};
    daftar.replaceChildren();
    ${JSON.stringify(CONTOH_CHAT)}.forEach(t);
    document.getAnimations().forEach(a => a.finish());
    return hasil;
  })()`);
  cek(`${L} HTML di nama tampil sebagai teks`, r.amanNama);
  cek(`${L} skrip dan tautan dibuang`, r.amanIsi && r.bobol === 0);
  cek(`${L} emoji https tampil`, r.emoji);
  cek(`${L} pesan hanya gambar tampil`, r.gambarSaja);
  cek(`${L} gambar chat berukuran wajar`, r.tinggiGambar >= 100 && r.tinggiGambar <= 121, r.tinggiGambar);
  cek(`${L} pesan yang dihapus moderator hilang`, r.sisa === 'C,D', r.sisa);
  cek(`${L} pesan ulang tahun member tampil`, r.milestone);
  cek(`${L} event dan pesan kosong dilewati`, r.eventDilewati);
  cek(`${L} pesan dari sumber lain diabaikan`, r.sumberAsing);
  cek(`${L} paling banyak 30 pesan`, r.maks <= 30 && r.maks >= 2, r.maks);
  cek(`${L} pesan teratas tidak terpotong`, r.utuh);
  cek(`${L} judul tidak kena lengkungan`, r.lengkung);
  cek(`${L} pesan terbaru terlihat`, r.terakhirTerlihat);
  cek(`${L} nama dan kata panjang muat`, r.panjangMuat);
  cek(`${L} lencana Prefek`, r.lencana);
  cek(`${L} panel mengikuti ukuran source`, r.ikutUkuran);
  cek(`${L} latar transparan`, r.transparan);
  await p.foto(`chat-${w}x${h}.png`);
}

// --- Milestone BagiBagi: situsnya menolak akses otomatis, jadi dites pada salinan susunan halamannya di tests/bagibagi ---
async function tesMilestoneBagibagi() {
  const css = baca('widget-milestone-bagibagi.css'), [, , , w, h] = UKURAN.mendatar.find(x => x[0] === 'bingkai-milestone'), b = await halaman(w, h);
  await b.buka(pathToFileURL(join(dir, 'bingkai-milestone.html')).href);
  const isi = await b.ev(`(r => [r.left, r.top, r.right, r.bottom])(document.querySelector('.isi').getBoundingClientRect())`);
  const KASUS_BAGIBAGI = { normal: ['Sapu Nimbus 2000', '1.750.000', '2.500.000', 70], panjang: [PANJANG, '1.333.000.000', '1.250.000.000', 107], nol: ['Sapu Nimbus 2000', '0', '100.000.000', 0] };
  await Promise.all(Object.entries(KASUS_BAGIBAGI).map(async ([kasus, [judul, terkumpul, target, persen]]) => {
    const L = `widget milestone bagibagi/${kasus}:`, p = await halaman(w, h);
    await p.buka(pathToFileURL(join(akar, 'tests/bagibagi/milestone.html')).href);
    // Isi contoh, dan setelan dashboard sengaja dibuat mencolok: semuanya harus tertimpa.
    await p.ev(`(() => {
      const $ = s => document.querySelector(s), angka = $('.font-bold > span'), bar = $('.progressBar'), kartu = $('.p-4 > .relative');
      $('h2').textContent = ${JSON.stringify(judul)}; $('h1').textContent = '${persen}%'; angka.textContent = '${terkumpul}'; angka.nextSibling.data = ' / ${target} ';
      for (const e of [$('h2'), $('h1'), angka, angka.parentElement]) e.style.color = 'rgb(255, 0, 255)';
      for (const e of [kartu, bar, bar.parentElement]) e.style.backgroundColor = 'rgb(255, 0, 255)';
      bar.style.width = '${persen}%'; bar.classList.add('animateProgress', 'stripeProgress'); kartu.style.fontSize = '150%'; kartu.parentElement.style.zoom = '150%';
    })()`);
    await p.ev(`new Promise(r => { const s = document.createElement('style'); s.onload = r; setTimeout(r, 8000); s.textContent = ${JSON.stringify(css)}; document.head.append(s); }).then(() => document.fonts.ready)`);
    const r = await p.ev(`(() => {
      const $ = s => document.querySelector(s), kotak = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }, angka = $('.font-bold > span'), bar = $('.progressBar'), kartu = $('.p-4 > .relative');
      return { kartu: kotak(kartu), judul: kotak($('h2')), persen: kotak($('h1')), nominal: kotak(angka.parentElement), koin: kotak($('img')), bar: kotak(bar), jalur: kotak(bar.parentElement), animasi: getComputedStyle(bar).animationName,
        dasar: [$('h1'), angka].map(e => { const t = document.createElement('i'); t.style.cssText = 'display:inline-block;width:0;height:0'; e.append(t); const y = t.getBoundingClientRect().bottom; t.remove(); return Math.round(y); }),
        sisa: [...kartu.parentElement.querySelectorAll('*')].filter(e => { const g = getComputedStyle(e); return [g.color, g.backgroundColor].includes('rgb(255, 0, 255)') || g.boxShadow !== 'none'; }).map(e => e.tagName + '.' + e.className).join(' '),
        font: ['h2', 'h1', '.font-bold > span'].map(s => getComputedStyle($(s)).fontFamily.split(',')[0].replace(/["']/g, '')), termuat: [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family.replace(/["']/g, '')),
        transparan: ${transparan}, gulir: document.documentElement.scrollWidth > ${w} || document.documentElement.scrollHeight > ${h} };
    })()`);
    const dalam = (a, b) => a[0] >= b[0] - 1 && a[1] >= b[1] - 1 && a[2] <= b[2] + 1 && a[3] <= b[3] + 1, bulat = a => a.map(Math.round).join();
    cek(`${L} menutup area isi bingkai`, bulat(r.kartu) === bulat(isi), `${bulat(r.kartu)} dan ${bulat(isi)}`);
    cek(`${L} semua bagian di dalam area`, [r.judul, r.persen, r.nominal, r.koin, r.jalur].every(k => dalam(k, isi)), [r.judul, r.persen, r.nominal, r.koin, r.jalur].map(bulat).join(' '));
    cek(`${L} nominal di kiri, persen di kanan, tidak bertumpuk`, r.nominal[2] < r.persen[0] && r.judul[3] <= r.jalur[1] && r.jalur[3] <= r.nominal[1], `${bulat(r.nominal)} ${bulat(r.persen)}`);
    cek(`${L} nominal dan persen sebaris`, Math.abs(r.dasar[0] - r.dasar[1]) <= 1, r.dasar.join());
    cek(`${L} setelan dashboard tertimpa`, r.sisa === '' && r.animasi === 'none', `${r.sisa} ${r.animasi}`);
    cek(`${L} font desain termuat`, r.font.every(f => r.termuat.includes(f)), `${r.font.join()} dari ${r.termuat.join()}`);
    cek(`${L} panjang bar sesuai`, Math.abs((r.bar[2] - r.bar[0]) / (r.jalur[2] - r.jalur[0]) - Math.min(persen, 100) / 100) < 0.04 && r.bar[2] <= r.jalur[2], `${bulat(r.bar)} ${bulat(r.jalur)}`);
    cek(`${L} latar transparan, tanpa bilah gulir`, r.transparan && !r.gulir);
    await p.ev(`document.documentElement.style.setProperty('background', 'url("${pathToFileURL(join(out, 'bingkai-milestone.png')).href}")', 'important')`);
    await p.foto(`widget-milestone-bagibagi-${kasus}.png`);
  }));
}

async function tesDonaturBagibagi() {
  const css = baca('widget-top-donatur-bagibagi.css'), [, , , w, h] = UKURAN.mendatar.find(x => x[0] === 'bingkai-top-donatur'), b = await halaman(w, h);
  await b.buka(pathToFileURL(join(dir, 'bingkai-top-donatur.html')).href);
  const isi = await b.ev(`(r => [r.left, r.top, r.right, r.bottom])(document.querySelector('.isi').getBoundingClientRect())`);
  const LIMA_BAGI = [['SingaMerah_77', '750.000'], ['PenyihirKopi', '500.000'], ['BurungHantuPos', '250.000'], ['TongkatEbony', '150.000'], ['Si_Topi_Seleksi', '100.000']];
  const KASUS_BAGIBAGI = { normal: LIMA_BAGI, panjang: Array(7).fill([PANJANG, '125.000.000']), satu: LIMA_BAGI.slice(0, 1), kosong: [] };
  await Promise.all(Object.entries(KASUS_BAGIBAGI).map(async ([kasus, data]) => {
    const L = `widget top-donatur bagibagi/${kasus}:`, p = await halaman(w, h);
    await p.buka(pathToFileURL(join(akar, 'tests/bagibagi/leaderboard.html')).href);
    // Isi contoh, dan setelan dashboard sengaja dibuat mencolok: semuanya harus tertimpa.
    await p.ev(`((data) => {
      const kartu = document.querySelector('#leaderboard-container'), daftar = document.querySelector('#leaderboard-content').lastElementChild, contoh = daftar.firstElementChild;
      daftar.replaceChildren(...data.map(([nama, nominal], i) => { const b = contoh.cloneNode(true), [no, n] = b.querySelectorAll('.gap-1 > span'); no.textContent = i + 1 + '.'; n.textContent = nama; b.querySelector('img + span').textContent = nominal; return b; }));
      if (!data.length) daftar.insertAdjacentHTML('beforebegin', '<div class="flex items-center justify-center"><p style="color: rgb(255, 156, 31);">Belum ada support masuk</p></div>');
      kartu.querySelectorAll('[style*=color]').forEach(e => e.style.color = 'rgb(255, 0, 255)'); kartu.style.backgroundColor = 'rgb(255, 0, 255)';
      kartu.parentElement.style.fontSize = '150%'; kartu.parentElement.parentElement.style.zoom = '150%';
    })(${JSON.stringify(data)})`);
    await p.ev(`new Promise(r => { const s = document.createElement('style'); s.onload = r; setTimeout(r, 8000); s.textContent = ${JSON.stringify(css)}; document.head.append(s); }).then(() => document.fonts.ready)`);
    const r = await p.ev(`(() => {
      const kotak = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }, kartu = document.querySelector('#leaderboard-container'), daftar = document.querySelector('#leaderboard-content').lastElementChild;
      const huruf = (e, x) => getComputedStyle(e, x).fontFamily.split(',')[0].replace(/["']/g, ''), baris = [...daftar.children].filter(e => e.offsetHeight);
      return { kartu: kotak(kartu), baris: baris.map(e => { const nama = e.querySelector('.truncate'), nominal = e.querySelector('img').parentElement; return { kotak: kotak(e), nama: kotak(nama), nominal: kotak(nominal), koin: kotak(e.querySelector('img')), utuh: nominal.scrollWidth <= nominal.clientWidth + 1, no: getComputedStyle(e, '::before').content, font: [huruf(e, '::before'), huruf(nama), huruf(nominal)] }; }),
        tulisan: document.querySelector('#leaderboard-content').innerText.trim().split(/\\n+/).map(t => t.trim()).filter(Boolean).join('|'), kosong: getComputedStyle(daftar, '::after').content, hurufKosong: huruf(daftar, '::after'),
        sisa: [kartu, ...kartu.querySelectorAll('*')].filter(e => { const g = getComputedStyle(e); return e.getClientRects().length && ([g.color, g.backgroundColor].includes('rgb(255, 0, 255)') || g.boxShadow !== 'none'); }).map(e => e.tagName + '#' + e.id + '.' + e.className).join(' '),
        termuat: [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family.replace(/["']/g, '')), transparan: ${transparan}, gulir: document.documentElement.scrollWidth > ${w} || document.documentElement.scrollHeight > ${h} };
    })()`);
    const dalam = (a, b) => a[0] >= b[0] - 1 && a[1] >= b[1] - 1 && a[2] <= b[2] + 1 && a[3] <= b[3] + 1, bulat = a => a.map(Math.round).join();
    cek(`${L} latar transparan, tanpa bilah gulir`, r.transparan && !r.gulir);
    cek(`${L} menutup area isi bingkai`, bulat(r.kartu) === bulat(isi), `${bulat(r.kartu)} dan ${bulat(isi)}`);
    cek(`${L} hanya nama dan nominal yang tampil`, r.tulisan === data.slice(0, 5).flat().join('|'), r.tulisan.slice(0, 200));
    cek(`${L} setelan dashboard tertimpa`, r.sisa === '', r.sisa.slice(0, 200));
    if (!data.length) cek(`${L} ada keterangan`, r.kosong === '"Belum ada donatur"' && r.termuat.includes(r.hurufKosong), `${r.kosong} ${r.hurufKosong}`);
    else {
      cek(`${L} semua baris di dalam area`, r.baris.every(x => [x.kotak, x.nama, x.nominal, x.koin].every(k => dalam(k, isi))), JSON.stringify(r.baris.map(x => bulat(x.kotak))));
      cek(`${L} nominal utuh, tidak menabrak nama`, r.baris.every(x => x.utuh && (x.nama[2] <= x.nominal[0] || x.nama[3] <= x.nominal[1] + 1)), r.baris.map(x => `${bulat(x.nama)} ${bulat(x.nominal)}`).join(' '));
      cek(`${L} nama rata kiri, nominal rata kanan`, r.baris.slice(nama === 'overlay-2' ? 1 : 0).every(x => x.nama[0] < isi[0] + 80 && x.nominal[2] > isi[2] - 20), r.baris.map(x => `${bulat(x.nama)} ${bulat(x.nominal)}`).join(' '));
      cek(`${L} font desain termuat`, r.baris.every(x => x.font.every(f => r.termuat.includes(f))), `${r.baris[0].font.join()} dari ${r.termuat.join()}`);
    }
    await p.ev(`document.documentElement.style.setProperty('background', 'url("${pathToFileURL(join(out, 'bingkai-top-donatur.png')).href}")', 'important')`);
    await p.foto(`widget-top-donatur-bagibagi-${kasus}.png`);
  }));
}

// Media Share BagiBagi: kode dashboard di dalam iframe terkunci, video dan bar di luarnya digeser oleh Custom CSS OBS di source alert.
async function tesMediashareBagibagi() {
  const [html, css, js, obs, alertHtml, alertCss, alertJs] = ['mediashare-bagibagi.html', 'mediashare-bagibagi.css', '../bersama/mediashare-bagibagi.js', 'widget-mediashare-bagibagi.css', 'alert-bagibagi.html', 'alert.css', 'alert-bagibagi.js'].map(baca);
  const { bingkai, isi } = await acuanBingkai('mediashare'), N = ['PenyihirKopi', 30000, 'Cover piano lagu tema Hogwarts'];
  cek('mediashare bagibagi: CSS di bawah 3.900 karakter', css.length < 3900, css.length);
  const KASUS_BAGIBAGI = { normal: N, panjang: [PANJANG, 125000000, KASUS.panjang.pesan.trim()], 'tanpa-pesan': ['Si Topi Seleksi', 1850, ''], diperbesar: N, 'lebar-800': N, alert: N };
  await Promise.all(Object.entries(KASUS_BAGIBAGI).map(async ([kasus, [nama, angka, pesan]]) => {
    const L = `widget mediashare bagibagi/${kasus}:`, W = kasus === 'lebar-800' ? Math.max(800, bingkai[2]) : 900, p = await halaman(W, 760);
    const token = { '{{senderName}}': aman(nama), '{{formattedAmount}}': angka.toLocaleString('en-US'), '{{amount}}': angka, '{{message}}': aman(pesan), '{{gif}}': '', '{{duration}}': 8000 }, isiToken = t => Object.entries(token).reduce((x, [k, v]) => x.replaceAll(k, () => v), t);
    const dokumen = isiToken(kasus === 'alert' ? dokumenBagibagi(alertHtml, alertCss, alertJs) : dokumenBagibagi(html, css, js));
    cek(`${L} tidak ada token asing`, !/\{\{/.test(dokumen));
    await p.buka(pathToFileURL(join(akar, 'tests/bagibagi/mediashare.html')).href);
    const r = await p.ev(`(async () => {
      const $ = s => document.querySelector(s), kasus = '${kasus}', f = $('[title=custom-alert-preview]');
      document.head.append(Object.assign(document.createElement('style'), { textContent: ${JSON.stringify(obs)} }));
      if (kasus === 'diperbesar') { f.parentElement.style.zoom = '110%'; $('.cursor-pointer').style.transform = 'translateY(10px) scale(0.9)'; }
      if (kasus === 'alert') f.previousElementSibling.remove();
      f.setAttribute('sandbox', 'allow-scripts allow-same-origin'); // hanya di tes, supaya isinya bisa diukur
      await new Promise(r => { f.onload = r; f.srcdoc = ${JSON.stringify(dokumen)}; });
      const d = f.contentDocument, q = s => d.querySelector(s); f.style.height = d.documentElement.scrollHeight + 'px';
      await d.fonts.ready; await new Promise(r => setTimeout(r, 300)); d.getAnimations().filter(a => a.animationName).forEach(a => a.finish());
      const o = f.getBoundingClientRect(), skala = o.width / f.contentWindow.innerWidth, luar = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }, kotak = e => { const r = e.getBoundingClientRect(); return [o.left + r.left * skala, o.top + r.top * skala, o.left + r.right * skala, o.top + r.bottom * skala]; };
      const termuat = [...d.fonts].filter(f => f.status === 'loaded').map(f => f.family.replace(/["']/g, '')), dasar = { skala, termuat, transparan: ${transparan}, gulir: document.documentElement.scrollWidth > innerWidth || document.documentElement.scrollHeight > innerHeight, tes: $('.cursor-pointer > [data-slot=alert]').offsetHeight };
      if (kasus === 'alert') return { ...dasar, b: kotak(q('.alert')), lebar: q('.alert').offsetWidth };
      const teks = q('.teks'), v = $('.aspect-video iframe'), k = luar(v), bar = $('[role=progressbar]'), n = q('.nominal'), ps = q('.pesan'), huruf = e => getComputedStyle(e).fontFamily.split(',')[0].replace(/["']/g, ''), tengah = ([x, y, x2, y2]) => document.elementFromPoint((x + x2) / 2, (y + y2) / 2);
      return { ...dasar, b: kotak(q('.mediashare')), slot: kotak(q('.slot')), video: k, diAtas: tengah(k) === v && bar.contains(tengah(luar(bar))), bar: luar(bar), isiBar: luar(bar.firstElementChild), warnaBar: getComputedStyle(bar.firstElementChild).backgroundColor, teks: kotak(teks), bagian: [...teks.children].filter(e => e.offsetHeight).map(kotak), tulisan: teks.innerText.replace(/\\s+/g, ' ').trim(),
        nominalUtuh: n.scrollWidth <= n.clientWidth + 1, baris: ps.offsetHeight / parseFloat(getComputedStyle(ps).lineHeight), font: ['.judul', '.dari', '.nama', '.nominal', ...${!!pesan} ? ['.pesan'] : []].map(s => huruf(q(s))) };
    })()`);
    const bulat = a => a?.map(Math.round).join();
    cek(`${L} latar transparan, muat di source alert`, r.transparan && !r.gulir && r.b[0] >= 0 && r.b[1] >= 40 && r.b[2] <= W && r.b[3] <= 740 && r.tes === 0, `${bulat(r.b)} ${r.transparan} ${r.gulir} ${r.tes}`);
    if (kasus === 'alert') cek(`${L} alert tidak ikut bergeser`, Math.abs(r.b[0] + r.b[2] - W) < 2 && Math.abs(r.b[2] - r.b[0] - r.lebar) < 1, `${bulat(r.b)} lebar ${r.lebar}`);
    else {
      if (kasus !== 'diperbesar') cek(`${L} ukuran sama dengan desain`, Math.round(r.b[2] - r.b[0]) === bingkai[2] && Math.round(r.b[3] - r.b[1]) === bingkai[3] && dalam([r.slot[0] - r.b[0], r.slot[1] - r.b[1], r.slot[2] - r.b[0], r.slot[3] - r.b[1]], isi.map((n, i) => n - bingkai[i % 2])), `${bulat(r.b)} slot ${bulat(r.slot)}`);
      cek(`${L} video tepat di bingkai`, r.video.every((n, i) => Math.abs(n - r.slot[i]) < 1.5) && r.diAtas, `${bulat(r.video)} dan ${bulat(r.slot)}, ${r.diAtas}`);
      cek(`${L} bar di bawah tulisan`, dalam(r.bar, r.teks) && r.bar[1] >= r.bagian.at(-1)[3] && r.warnaBar !== 'rgb(138, 255, 184)' && Math.abs((r.isiBar[2] - r.bar[0]) / (r.bar[2] - r.bar[0]) - 0.497) < 0.03, `${bulat(r.bar)} isi ${bulat(r.isiBar)} ${r.warnaBar} teks ${bulat(r.teks)}`);
      cek(`${L} semua tulisan di dalam bingkai`, r.bagian.every((k, i) => dalam(k, r.teks) && (!i || k[1] >= r.bagian[i - 1][3])) && r.teks[2] <= r.b[2] - 18 && r.nominalUtuh && r.baris <= 2.05, r.bagian.map(bulat).join(' '));
      cek(`${L} tulisan sesuai`, r.tulisan.endsWith(`${nama} Rp ${angka.toLocaleString('id-ID')}`) && r.tulisan.toLowerCase().includes(pesan.toLowerCase()), r.tulisan);
      cek(`${L} font desain termuat`, r.font.every(f => r.termuat.includes(f)), `${r.font.join()} dari ${r.termuat.join()}`);
    }
    await p.foto(`widget-mediashare-bagibagi-${kasus}.png`);
  }));
}

// --- Widget SociaBuzz: seperti BagiBagi, dites pada salinan susunan halamannya di tests/sociabuzz ---
// `isi` mengisi contoh sekaligus meniru ukuran yang dihitung ulang oleh skrip halamannya. Semuanya harus tertimpa.
const SOCIABUZZ = {
  milestone: {
    file: 'milestone', panel: '#alert-text-wrap', bagian: { judul: '#title-p', jalur: '.progress', bar: '#progress-bar', nominal: '#nominal-p' },
    kasus: { normal: ['Sapu Nimbus 2000', '1,750,000 / 2,500,000 (70%)', 70], panjang: [PANJANG, 'IDR1,333,000,000 / IDR1,250,000,000 (106.64%)', 100], 'tanpa-target': ['Sapu Nimbus 2000', '0', null] },
    isi: `([judul, nominal, persen]) => {
      $('#title-p').innerText = judul; $('#nominal-p').innerText = nominal; $('#title').style.fontSize = $('#nominal').style.fontSize = '3px'; $('.progress').style.marginTop = '80px'; $('#alert-text-wrap').style.padding = '15px';
      if (persen === null) $('#progress-view').style.display = 'none'; else $('#progress-bar').style.width = persen + '%';
      $('.progress').style.borderColor = $('#progress-bar').style.backgroundColor =      $('#title').style.color = $('#nominal').style.color = $('#alert-text-wrap').style.backgroundColor = MENCOLOK; }`,
    periksa: (L, r, [judul, nominal, persen], area) => {
      const lebar = k => k[2] - k[0];
      cek(`${L} tulisan sesuai`, r.teks === `${judul}|${nominal}` && r.nominalUtuh, r.teks);
      if (persen === null) return cek(`${L} batang tersembunyi`, lebar(r.jalur) === 0, r.jalur.join());
      cek(`${L} judul, batang, lalu nominal`, dalam(r.jalur, area) && r.judul[3] <= r.jalur[1] && r.jalur[3] <= r.nominal[1] && r.jalur[3] - r.jalur[1] >= 12, JSON.stringify(r));
      cek(`${L} panjang batang sesuai`, Math.abs(lebar(r.bar) / lebar(r.jalur) - persen / 100) < 0.04 && dalam(r.bar, r.jalur) && r.bar[3] - r.bar[1] >= 6, `${r.bar} ${r.jalur}`);
    },
  },
  'top-donatur': {
    file: 'leaderboard', panel: '#notif', bagian: {},
    kasus: { normal: [['SingaMerah_77', '750,000'], ['PenyihirKopi', '500,000'], ['BurungHantuPos', '250,000'], ['TongkatEbony', '150,000'], ['Si_Topi_Seleksi', '100,000']], panjang: Array(7).fill([PANJANG, 'IDR125,000,000']), satu: [['SingaMerah_77', '750,000']], kosong: [] },
    isi: `data => {
      const badan = $('tbody'), contoh = badan.firstElementChild, kartu = $('.card');
      badan.replaceChildren(...data.map(d => { const b = contoh.cloneNode(true); b.querySelectorAll('strong').forEach((e, i) => e.textContent = d[i]); return b; }));
      kartu.style.setProperty('background-color', MENCOLOK); kartu.style.setProperty('color', MENCOLOK, 'important'); $('#notif').style.fontSize = '3px'; document.documentElement.style.fontSize = '6px'; }`,
    periksa: (L, r, data, area) => {
      cek(`${L} hanya nama dan nominal yang tampil`, r.teks === data.slice(0, 5).flat().join('|'), r.teks.slice(0, 200));
      if (!data.length) return cek(`${L} ada keterangan`, r.kosong === '"Belum ada donatur"' && r.termuat.includes(r.hurufKosong), `${r.kosong} ${r.hurufKosong}`);
      cek(`${L} semua baris di dalam area`, r.baris.every(b => [b.kotak, b.nama, b.nominal].every(k => dalam(k, area))), JSON.stringify(r.baris));
      cek(`${L} nominal utuh, tidak menabrak nama`, r.baris.every(b => b.utuh && (b.nama[2] <= b.nominal[0] || b.nama[3] <= b.nominal[1] + 1)), JSON.stringify(r.baris));
      cek(`${L} nama rata kiri, nominal rata kanan`, r.baris.slice(nama === 'overlay-2' ? 1 : 0).every(b => b.nama[0] < area[0] + 80 && b.nominal[2] > area[2] - 20), JSON.stringify(r.baris));
    },
  },
  mediashare: {
    file: 'mediashare', panel: '.text-container', bagian: { video: '#youtube', tiktok: '#tiktok', klip: '#tiktok video', jalur: '#loadingbar', bar: '#loadingbar svg', kalimat: '.title', nominal: '#nominal', nama: '#sender', pesan: '#message' },
    kasus: { normal: ['IDR30,000', 'PenyihirKopi', 'Cover piano lagu tema Hogwarts'], panjang: ['IDR125,000,000', PANJANG, KASUS.panjang.pesan.trim()], tiktok: ['3 Kopi', 'Si Topi Seleksi', ''], tersembunyi: null },
    isi: `(data, kasus) => {
      const yt = $('#youtube'), tt = $('#tiktok'), kotak = $('.text-container');
      document.head.insertAdjacentHTML('beforeend', '<style>.color1, .color2 { color: ' + MENCOLOK + '; } .text-container { background: ' + MENCOLOK + '; }</style>');
      document.documentElement.style.fontSize = $('#ms_container').style.fontSize = '3px'; kotak.style.maxWidth = '90px'; $('#loadingbar').style.width = '90px';
      yt.style.width = '60px'; yt.style.marginBottom = '5px'; // ukuran untuk YouTube Shorts
      if (!data) return;
      $('#ms_container').classList.remove('hide'); $('#nominal').textContent = data[0]; $('.dari').textContent = ' dari '; $('#sender').textContent = data[1]; $('#message').textContent = data[2];
      if (kasus !== 'tiktok') return yt.style.display = 'block';
      tt.style.display = 'block'; tt.innerHTML = '<video id="tiktokVideo" style="height: 360px"></video>'; }`,
    periksa: (L, r, data, area) => {
      if (!data) return cek(`${L} tidak ada yang tampil`, r.terlihat === '', r.terlihat);
      const video = L.includes('tiktok') ? r.klip : r.video;
      cek(`${L} video tepat di tempatnya`, dalam(video, area) && video[2] - video[0] >= area[2] - area[0] - 5 && video[3] - video[1] >= area[3] - area[1] - 5, `${video} dan ${area}`);
      cek(`${L} panel di kanan video`, r.panel[0] > area[2], r.panel.join());
      cek(`${L} semua bagian di dalam panel`, [r.kalimat, r.nominal, r.nama, r.jalur, ...data[2] ? [r.pesan] : []].every(k => dalam(k, r.panel)) && dalam(r.bar, r.jalur) && r.bar[3] - r.bar[1] >= 6, JSON.stringify(r));
      cek(`${L} pesan, kalimat, lalu bar`, (!data[2] || r.pesan[3] <= r.kalimat[1]) && r.kalimat[3] <= r.jalur[1] && r.nominal[2] <= r.nama[0] && r.nominalUtuh && r.barDiAtas, JSON.stringify(r));
      cek(`${L} tulisan sesuai`, r.teks.replaceAll('|', ' ') === [data[2], data[0], 'dari', data[1]].filter(Boolean).join(' '), r.teks);
    },
  },
};
const dalam = (a, b) => a[0] >= b[0] - 1 && a[1] >= b[1] - 1 && a[2] <= b[2] + 1 && a[3] <= b[3] + 1;
async function tesSociabuzz(widget) {
  const { file, panel, bagian, kasus, isi, periksa } = SOCIABUZZ[widget], css = baca(`widget-${widget}-sociabuzz.css`), [, , , w, h] = UKURAN.mendatar.find(x => x[0] === `bingkai-${widget}`), { bingkai, isi: area } = await acuanBingkai(widget);
  await Promise.all(Object.entries(kasus).map(async ([k, data]) => {
    const L = `widget ${widget} sociabuzz/${k}:`, p = await halaman(w, h);
    await p.buka(pathToFileURL(join(akar, `tests/sociabuzz/${file}.html`)).href);
    await p.ev(`(() => { const $ = s => document.querySelector(s), MENCOLOK = 'rgb(255, 0, 255)'; (${isi})(${JSON.stringify(data)}, '${k}'); })()`);
    await p.ev(`new Promise(r => { const s = document.createElement('style'); s.onload = r; setTimeout(r, 8000); s.textContent = ${JSON.stringify(css)}; document.head.append(s); }).then(() => document.fonts.ready)`);
    const r = await p.ev(`(() => {
      const $ = s => document.querySelector(s), kotak = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); }, huruf = (e, x) => getComputedStyle(e, x).fontFamily.split(',')[0].replace(/["']/g, '');
      const utuh = e => e.scrollWidth <= e.clientWidth + 1, tampil = [...$('body').querySelectorAll('*')].filter(e => e.getClientRects().length && getComputedStyle(e).visibility === 'visible' && !e.matches('header, body > div, section:empty')), berisi = tampil.filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()));
      const urut = berisi.map(e => [e, kotak(e)]).sort(([, a], [, b]) => Math.abs(a[3] - b[3]) > 8 ? a[3] - b[3] : a[0] - b[0]).map(([e]) => e), panel = $('${panel}'), jalur = $('#loadingbar'), n = $('#nominal-p, #nominal');
      return { ...Object.fromEntries(Object.entries(${JSON.stringify(bagian)}).map(([k, s]) => [k, $(s) && kotak($(s))])), panel: kotak(panel), teks: urut.map(e => e.textContent.trim()).join('|'), terlihat: tampil.filter(e => e.closest('#ms_container')).map(e => e.tagName).join(' '),
        nominalUtuh: !n || utuh(n), barDiAtas: !!jalur && (([x, y, x2, y2]) => jalur.contains(document.elementFromPoint((x + x2) / 2, (y + y2) / 2)))(kotak(jalur)),
        baris: [...document.querySelectorAll('tr')].filter(e => e.offsetHeight).map(e => { const [a, b] = e.querySelectorAll('strong'); return { kotak: kotak(e), nama: kotak(a), nominal: kotak(b), utuh: utuh(b) }; }),
        kosong: getComputedStyle(panel, '::after').content, hurufKosong: huruf(panel, '::after'), font: [...new Set(berisi.map(e => huruf(e)))], termuat: [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family.replace(/["']/g, '')),
        sisa: [...tampil, panel].filter(e => { const g = getComputedStyle(e); return g.display !== 'contents' && (g.backgroundColor === 'rgb(255, 0, 255)' || berisi.includes(e) && (g.color === 'rgb(255, 0, 255)' || g.textShadow !== 'none')); }).map(e => e.tagName + '#' + e.id + '.' + e.className).join(' '),
        transparan: ${transparan}, gulir: document.documentElement.scrollWidth > ${w} || document.documentElement.scrollHeight > ${h} };
    })()`);
    cek(`${L} latar transparan, tanpa bilah gulir`, r.transparan && !r.gulir);
    if (widget !== 'mediashare') cek(`${L} menutup area isi bingkai`, r.panel.join() === area.map(Math.round).join(), `${r.panel} dan ${area}`);
    if (widget === 'milestone') cek(`${L} semua bagian di dalam area`, [r.judul, r.nominal].every(x => dalam(x, area)), JSON.stringify([r.judul, r.nominal]));
    cek(`${L} setelan dashboard tertimpa`, r.sisa === '', r.sisa.slice(0, 200));
    cek(`${L} font desain termuat`, r.font.every(f => r.termuat.includes(f)), `${r.font.join()} dari ${r.termuat.join()}`);
    if (widget === 'mediashare') { const k = await p.ev(bingkaiWidget('#ms_container')); cek(`${L} bingkai ${data ? 'tampil' : 'tersembunyi'}`, k === (data ? bingkai.join() : 'tidak ada'), k); }
    periksa(L, r, data, area);
    if (widget !== 'mediashare') await p.ev(`document.documentElement.style.setProperty('background', 'url("${pathToFileURL(join(out, `bingkai-${widget}.png`)).href}")', 'important')`);
    await p.foto(`widget-${widget}-sociabuzz-${k}.png`);
  }));
}

// --- Sambungan sungguhan ke Social Stream Ninja: pengirim meniru iframe di background.js-nya, sesi acak ---
async function tesSambungan() {
  const sesi = 'uji' + Math.random().toString(36).slice(2, 12), kirimer = await halaman(300, 300), p = await halaman(...UKURAN.chat[0]);
  await kirimer.ev(`(() => {
    const f = document.createElement('iframe'), penonton = window.penonton = {};
    f.src = 'https://vdo.socialstream.ninja/?ln&salt=vdo.ninja&password=false&room=${sesi}&push=${sesi}&vd=0&ad=0&autostart&cleanoutput&view&label=SocialStream';
    addEventListener('message', ({ source, data: d }) => {
      if (source !== f.contentWindow || !d?.action) return;
      if (d.action === 'joined-room-complete') window.masuk = true;
      if (/^(push|view)-connection-info$/.test(d.action) && d.value && 'label' in d.value) penonton[d.UUID] = d.value.label;
    });
    setInterval(() => { for (const id in penonton) if (!penonton[id] || penonton[id] === 'dock') f.contentWindow.postMessage({ sendData: { overlayNinja: { id: 1, type: 'tiktok', chatname: 'Neville', chatmessage: 'pesan sungguhan' } }, type: 'pcs', UUID: id }, 'https://vdo.socialstream.ninja'); }, 500);
    document.body.append(f);
  })()`);
  const sampai = async (h, x) => { for (let i = 0; i < 40; i++) { if (await h.ev(x)) return true; await tidur(500); } return false; };
  if (!await sampai(kirimer, 'window.masuk')) { dilewati++; return console.log('DILEWATI sambungan SSN: server vdo.socialstream.ninja tidak bisa dihubungi'); }
  await p.buka(pathToFileURL(join(dir, 'chat.html')).href + '?session=' + sesi);
  const sampaiChat = await sampai(p, `document.querySelector('.baris .teks')?.textContent === 'pesan sungguhan'`);
  cek('chat SSN: pesan sungguhan sampai lewat Social Stream Ninja', sampaiChat, await kirimer.ev('JSON.stringify(penonton)'));
}

// --- Chat khusus YouTube: CSS dipasang ke pop-out chat live publik ---
async function tesYoutube() {
  const css = baca('chat-youtube.css');
  const Y = UKURAN.youtube, [W, H] = UKURAN.chat[0];
  const batas = Date.now() + 25000;
  let ids = [];
  try {
    const t = await (await fetch('https://www.youtube.com/results?search_query=lofi+radio+live&sp=EgJAAQ%253D%253D', { signal: AbortSignal.timeout(8000) })).text();
    ids = [...new Set([...t.matchAll(/"videoId":"([\w-]{11})"/g)].map(m => m[1]))].slice(0, 3);
  } catch {}
  const { userAgent } = await kirim('Browser.getVersion');
  const coba = async id => {
    const p = await halaman(W, H);
    await p.k('Emulation.setFocusEmulationEnabled', { enabled: true }); // tab latar menghentikan animasi gulir YouTube
    await p.k('Network.setUserAgentOverride', { userAgent: userAgent.replace('Headless', '') });
    await p.k('Page.navigate', { url: `https://www.youtube.com/live_chat?is_popout=1&v=${id}` });
    while (Date.now() < batas) {
      await tidur(500);
      if (await p.ev(`document.querySelectorAll('yt-live-chat-text-message-renderer').length`).catch(() => 0) >= 5) return p;
    }
    throw new Error('tidak ada pesan');
  };
  const p = await Promise.any(ids.map(coba)).catch(() => null);
  if (!p) { dilewati++; return console.log('DILEWATI chat YouTube: tidak ada live publik yang bisa dibuka'); }
  await p.ev(`(() => { const s = document.createElement('style'); s.textContent = ${JSON.stringify(css)}; document.head.append(s); })()`);
  const idAkhir = () => p.ev(`[...document.querySelectorAll('#items > yt-live-chat-text-message-renderer')].pop().id`);
  const awal = await idAkhir();
  let baru = false;
  for (let i = 0; i < 24 && !baru; i++) { await tidur(500); baru = await idAkhir() !== awal; }
  await tidur(1500);
  console.log(`info  chat YouTube: ${baru ? 'diuji dengan pesan yang baru masuk' : 'tidak ada pesan baru selama tes'}`);
  const r = await p.ev(`(() => {
    const tampak = s => [...document.querySelectorAll(s)].some(e => { const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1 && getComputedStyle(e).visibility !== 'hidden'; });
    const sembunyi = ['yt-live-chat-header-renderer', '#panel-pages', 'yt-live-chat-ticker-renderer', 'yt-live-chat-banner-manager', 'yt-live-chat-pinned-message-renderer', 'yt-live-chat-viewer-engagement-message-renderer', 'yt-live-chat-text-message-renderer #author-photo', 'yt-live-chat-text-message-renderer #timestamp', 'yt-live-chat-text-message-renderer #menu'].filter(tampak);
    const sc = document.querySelector('#item-scroller').getBoundingClientRect(), akhir = [...document.querySelectorAll('#items > yt-live-chat-text-message-renderer')].pop(), m = akhir.getBoundingClientRect();
    const nm = akhir.querySelector('#author-name'), ps = akhir.querySelector('#message');
    return { sembunyi, m: [m.top, m.bottom, m.height].map(Math.round).join(',') + ' ' + akhir.innerText.slice(0, 80), sc: [sc.left, sc.top, sc.right, sc.bottom].map(Math.round), jarak: Math.round(ps.getBoundingClientRect().top - nm.getBoundingClientRect().bottom), pesan: m.height > 10 && m.bottom <= sc.bottom + 2 && m.top >= sc.top - 2, nama: getComputedStyle(nm).color, namaFont: getComputedStyle(nm).fontFamily, teks: getComputedStyle(ps).color, judul: getComputedStyle(document.querySelector('yt-live-chat-renderer'), '::before').content, transparan: ${transparan} };
  })()`);
  cek('chat YouTube: bagian bawaan tersembunyi', r.sembunyi.length === 0, r.sembunyi.join(' | '));
  cek('chat YouTube: pesan terbaru terlihat', r.pesan, `area ${r.sc.join(',')} pesan ${r.m}`);
  if (Y.sebaris) cek('chat YouTube: nama dan pesan sebaris', r.jarak < -10, r.jarak);
  else cek('chat YouTube: jarak nama ke pesan rapat', r.jarak >= -4 && r.jarak <= 6, r.jarak);
  cek('chat YouTube: area pesan di dalam panel', r.sc[0] >= 32 && r.sc[2] <= W - 32 && r.sc[1] >= Y.atas && r.sc[3] <= H - 32, r.sc.join(','));
  cek('chat YouTube: warna nama dan pesan', r.nama === Y.nama && r.teks === 'rgb(43, 26, 15)', `${r.nama} ${r.teks}`);
  cek('chat YouTube: font nama', r.namaFont.includes(Y.font), r.namaFont);
  cek('chat YouTube: judul panel', r.judul.includes(Y.judul), r.judul);
  cek('chat YouTube: latar transparan', r.transparan);
  await p.foto('chat-youtube.png');
  const hapus = await p.ev(`(() => { const e = [...document.querySelectorAll('#items > yt-live-chat-text-message-renderer')].at(-2); e.setAttribute('is-deleted', ''); return e.getBoundingClientRect().height; })()`);
  cek('chat YouTube: pesan yang dihapus moderator hilang', hapus === 0, hapus);
  const [w2, h2] = UKURAN.chat[1];
  await p.k('Emulation.setDeviceMetricsOverride', { width: w2, height: h2, deviceScaleFactor: 1, mobile: false });
  await tidur(1500);
  const v = await p.ev(`(() => { const sc = document.querySelector('#item-scroller').getBoundingClientRect(); const m = [...document.querySelectorAll('#items > yt-live-chat-text-message-renderer:not([is-deleted])')].filter(e => { const b = e.getBoundingClientRect(); return b.top >= sc.top - 2 && b.bottom <= sc.bottom + 2; }).length; return { m, sc: [sc.left, sc.top, sc.right, sc.bottom].map(Math.round) }; })()`);
  cek(`chat YouTube ${w2}x${h2}: paling sedikit 2 pesan utuh`, v.m >= 2 && v.sc[2] <= w2 - 32 && v.sc[3] <= h2 - 32, JSON.stringify(v));
  await p.foto('chat-youtube-vertikal.png');
}

// Saweria menolak menyimpan CSS versi 5.056 karakter. Batas ini mengikuti template publik yang terbukti jalan di sana.
async function tesCss() {
  const css = baca('alert.css');
  cek('alert.css: di bawah 3.900 karakter', css.length < 3900, css.length);
  // SociaBuzz membuang '::', 'font:', border-width, dan radius per sudut; '{' di dalam selektor merusak semua aturan sesudahnya.
  // '::' hanya boleh untuk tanda kutip Saweria dan BagiBagi (blockquote).
  const asing = ['data:', '@media', ':is(', 'var(', '/*', '::', ' font:', 'border-width', '-left-radius', "'{"].filter(x => css.replaceAll('blockquote.pesan::', '').includes(x));
  cek('alert.css: hanya fitur yang lolos di ketiga platform', asing.length === 0, asing.join(' '));
  const kode = JSON.parse(readFileSync(berkasPanduan, 'utf8').match(POLA_DATA)[2])[nama]?.kode ?? {};
  const basi = Object.entries(dataPanduan()[nama].kode).filter(([f, isi]) => kode[f] !== isi).map(([f]) => f);
  cek('panduan.html memuat kode terbaru (kalau gagal: node tests/render.mjs panduan)', basi.length === 0, basi.join(' '));
}

// --- Pratinjau: semua source dipasang pada posisi di PANDUAN.md ---
// --- Halaman panduan.html: isi ulang kodenya dari file, lalu tekan semua tombolnya ---
const POLA_DATA = /(<script type="application\/json" id="data">)([\s\S]*?)(<\/script>)/;
const berkasPanduan = join(akar, 'panduan.html');
const cssWidget = w => [`widget-${w}.css`, `widget-${w}-bagibagi.css`, `widget-${w}-sociabuzz.css`];
function dataPanduan() {
  const md = readFileSync(join(akar, 'PANDUAN.md'), 'utf8');
  const baris = teks => teks.split('\n').filter(b => b.startsWith('| ')).slice(1).map(b => b.split('|').slice(1, -1).map(s => s.trim().replaceAll('`', '')));
  return Object.fromEntries(md.split('\n### Desain ').slice(1).map(bagian => {
    const no = bagian[0], [, mendatar, vertikal] = bagian.split('\n## ')[0].split('**Kanvas ');
    const kode = Object.fromEntries(['alert.css', 'alert-saweria.html', 'alert-sociabuzz.html', 'alert-bagibagi.html', 'alert-bagibagi.js', 'mediashare-bagibagi.html', 'mediashare-bagibagi.css', '../bersama/mediashare-bagibagi.js', 'chat-youtube.css', ...Object.keys(WIDGET).flatMap(cssWidget)]
      .map(f => [f, readFileSync(join(akar, `overlay-${no}`, f), 'utf8')]));
    return [`overlay-${no}`, { nama: `Desain ${bagian.split('\n')[0]}`, mendatar: baris(mendatar), vertikal: baris(vertikal), kode }];
  }));
}
// --- File impor OBS: satu scene collection per desain dan platform, dengan posisi dan CSS yang sama dengan panduan ---
const AKHIRAN = { Saweria: '', SociaBuzz: '-sociabuzz', BagiBagi: '-bagibagi' };
const namaImpor = (id, platform) => `desain-${id.at(-1)}-${platform.toLowerCase()}.json`;
// Tanpa kunci, semua URL kosong. Isi kunci lihat tulisImpor.
function koleksiObs(id, platform, kunci = {}) {
  const css = f => readFileSync(join(akar, id, f), 'utf8'), a = AKHIRAN[platform], url = kunci[platform] ?? {}, namaScene = `Gryffindor Desain ${id.at(-1)}`;
  const lokal = f => kunci.folder ? pathToFileURL(join(kunci.folder, id, f)).href : '';
  const uuid = s => createHash('md5').update(`${id} ${platform} ${s}`).digest('hex').replace(/^(.{8})(.{4}).(.{3}).(.{3})(.{12})$/, '$1-$2-4$3-8$4-$5');
  const sumber = (name, jenis, settings) => ({ prev_ver: 553648131, name, uuid: uuid(name), id: jenis, versioned_id: jenis, settings, mixers: jenis === 'scene' ? 0 : 255, sync: 0, flags: 0, volume: 1, balance: 0.5, enabled: true, muted: false, 'push-to-mute': false, 'push-to-mute-delay': 0, 'push-to-talk': false, 'push-to-talk-delay': 0, hotkeys: {}, deinterlace_mode: 0, deinterlace_field_order: 0, monitoring_type: 0, monitoring_enabled: false, private_settings: {} });
  // Dari yang paling bawah ke yang paling atas. Unsur kelima: disembunyikan.
  const daftar = [
    ['Bingkai Milestone', 'bingkai-milestone', lokal('bingkai-milestone.html')],
    [`Milestone ${platform}`, 'bingkai-milestone', url.milestone, css(`widget-milestone${a}.css`)],
    ['Bingkai Top donatur', 'bingkai-top-donatur', lokal('bingkai-top-donatur.html')],
    [`Top donatur ${platform}`, 'bingkai-top-donatur', url['top-donatur'], css(`widget-top-donatur${a}.css`)],
    ['Chat YouTube + TikTok', 'chat', kunci.sesi && `${lokal('chat.html')}?session=${kunci.sesi}`, undefined, true],
    ['Chat YouTube', 'chat', kunci.youtube, css('chat-youtube.css')],
    ...platform === 'BagiBagi' ? [] : [[`Mediashare ${platform}`, 'bingkai-mediashare', url.mediashare, css(`widget-mediashare${a}.css`)]], // video BagiBagi muncul di source alert
    [`Alert ${platform}`, 'alert', url.alert, { SociaBuzz: () => css('alert.css'), BagiBagi: () => css('widget-mediashare-bagibagi.css') }[platform]?.()],
  ].map(([name, kotak, alamat = '', css, sembunyi]) => {
    const [, x, y, width, height] = SEMUA[id].mendatar.find(m => m[0] === kotak);
    return { x, y, sembunyi, s: sumber(name, 'browser_source', { url: alamat, width, height, ...css && { css } }) };
  });
  const satu = { x: 1, y: 1 }, nol = { x: 0, y: 0 };
  const items = daftar.map(({ x, y, sembunyi, s }, i) => ({ name: s.name, source_uuid: s.uuid, visible: !sembunyi, locked: false, rot: 0, scale_ref: { x: 1920, y: 1080 }, align: 5, bounds_type: 0, bounds_align: 0, bounds_crop: false, crop_left: 0, crop_top: 0, crop_right: 0, crop_bottom: 0, id: i + 1, group_item_backup: false, pos: { x, y }, pos_rel: { x: (2 * x - 1920) / 1080, y: (2 * y - 1080) / 1080 }, scale: satu, scale_rel: satu, bounds: nol, bounds_rel: nol, scale_filter: 'disable', blend_method: 'default', blend_type: 'normal', show_transition: { duration: 300 }, hide_transition: { duration: 300 }, private_settings: {} }));
  return {
    name: `${namaScene} ${platform}`,
    AuxAudioDevice1: sumber('Mic/Aux', 'coreaudio_input_capture', { device_id: 'default' }),
    groups: [], scene_order: [{ name: namaScene }], current_scene: namaScene, current_program_scene: namaScene, canvases: [],
    current_transition: 'Fade', transition_duration: 300, transitions: [], saved_projectors: [],
    quick_transitions: [['Cut', false], ['Fade', false], ['Fade', true]].map(([name, fade_to_black], i) => ({ name, duration: 300, hotkeys: [], id: i + 1, fade_to_black })),
    preview_locked: false, scaling_enabled: false, scaling_level: 0, scaling_off_x: 0, scaling_off_y: 0, 'virtual-camera': { type2: 3 }, modules: {}, version: 2,
    sources: [...daftar.map(d => d.s), { ...sumber(namaScene, 'scene', { id_counter: items.length, custom_size: false, items }), canvas_uuid: '6c69626f-6273-4c00-9d88-c5136d61696e' }],
  };
}
// impor/ boleh dibagikan. impor-pribadi/ berisi URL dari kunci-pribadi.json, dan keduanya tidak ikut ke git.
function tulisImpor() {
  const berkasKunci = join(akar, 'kunci-pribadi.json');
  for (const [folder, kunci] of [['impor', {}], ...existsSync(berkasKunci) ? [['impor-pribadi', JSON.parse(readFileSync(berkasKunci, 'utf8'))]] : []]) {
    mkdirSync(join(akar, folder), { recursive: true });
    for (const id of Object.keys(SEMUA)) for (const platform of Object.keys(AKHIRAN)) writeFileSync(join(akar, folder, namaImpor(id, platform)), `${JSON.stringify(koleksiObs(id, platform, kunci), null, 2)}\n`);
  }
}
async function tesPanduan() {
  tulisImpor();
  const data = dataPanduan(), html = readFileSync(berkasPanduan, 'utf8');
  writeFileSync(berkasPanduan, html.replace(POLA_DATA, (_, a, _isi, z) => a + JSON.stringify(data).replaceAll('<', '\\u003c') + z));
  cek('panduan: keempat desain', Object.keys(data).join() === Object.keys(SEMUA).join(), Object.keys(data).join());

  const p = await halaman(1440, 900), url = pathToFileURL(berkasPanduan).href, galat = [];
  pendengar.add(m => { if (m.method === 'Runtime.exceptionThrown') galat.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text); });
  await p.k('Runtime.enable');
  await kirim('Browser.grantPermissions', { permissions: ['clipboardReadWrite'] });
  await p.k('Emulation.setFocusEmulationEnabled', { enabled: true });
  await p.buka(url);
  // Menekan tombol sungguhan, lalu membaca clipboard Chrome headless (terpisah dari clipboard Mac).
  const tekan = s => p.ev(`(async () => {
    const b = ${s}; await navigator.clipboard.writeText('kosong'); b.click();
    for (let i = 0; i < 50 && !b.matches('.kini'); i++) await new Promise(r => setTimeout(r, 10));
    return { isi: await navigator.clipboard.readText(), kini: document.querySelectorAll('.kini').length, tanda: b.nextSibling.textContent };
  })()`);

  const ke = l => p.ev(`new Promise(r => { if (location.hash === '#${l}') r(); else { addEventListener('hashchange', () => setTimeout(r), { once: true }); location.hash = '${l}'; } })`);
  const pilih = (n, v) => p.ev(`document.querySelector('[name=${n}][value="${v}"]').click()`);
  const LANGKAH = { desain: ['desain', []], alert: ['platform', ['Saweria', 'SociaBuzz', 'BagiBagi']], obs: ['kanvas', ['mendatar', 'vertikal']], chat: ['chat', ['youtube', 'ssn']] };
  const KUNCI = { alert: 'alert', 'bingkai-top-donatur': 'top donatur', 'bingkai-milestone': 'milestone', 'bingkai-mediashare': 'mediashare', chat: 'chat' };

  // Impor: nama yang ditulis di halaman harus sama dengan isi file JSON-nya.
  for (const id of Object.keys(SEMUA)) {
    await ke('desain');
    await pilih('desain', id);
    await ke('obs');
    for (const v of Object.keys(AKHIRAN)) {
      await pilih('platform-impor', v);
      const L = `panduan ${id}: impor ${v}`, mentah = readFileSync(join(akar, 'impor', namaImpor(id, v)), 'utf8'), j = JSON.parse(mentah), sumber = j.sources.filter(s => s.id === 'browser_source');
      const r = await p.ev(`({ tampil: !!document.querySelector('#impor').offsetParent && !document.querySelector('#cara-manual').offsetParent, tebal: [...document.querySelectorAll('#impor b')].map(b => b.textContent), daftar: [...document.querySelectorAll('#impor dt')].map(d => d.textContent) })`);
      cek(`${L}, file dan nama koleksi`, r.tampil && r.tebal.includes(namaImpor(id, v)) && r.tebal.includes(j.name), r.tebal.join());
      cek(`${L}, semua source ada di daftar`, r.daftar.toSorted().join() === sumber.map(s => s.name).filter(n => !n.startsWith('Chat')).toSorted().join(), r.daftar.join());
      cek(`${L}, tanpa URL pribadi`, sumber.every(s => s.settings.url === '') && !/streamKey|session=|\/Users\/|file:/.test(mentah));
      for (const b of ['bingkai-top-donatur.html', 'bingkai-milestone.html']) {
        const c = await tekan(`document.querySelector('#impor [data-salin="${b}"]')`);
        cek(`${L}, alamat ${b}`, c.isi === pathToFileURL(join(akar, id, b)).href, c.isi);
      }
    }
  }
  const chatImpor = await p.ev(`[...document.querySelectorAll('#obs-chat ol')].map(o => o.querySelector('li:first-child b:nth-of-type(2)').textContent + '|' + o.querySelectorAll('.angka').length)`);
  cek('panduan impor: chat memakai source yang sudah ada', chatImpor.join() === 'Chat YouTube|0,Chat YouTube + TikTok|0', chatImpor.join());
  for (const [w, h] of [[1440, 900], [768, 1024], [390, 844]]) {
    await p.k('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
    for (const l of ['obs', 'chat']) {
      await ke(l);
      const r = await p.ev(`(() => { const rusak = []; for (const v of ['Saweria', 'SociaBuzz', 'BagiBagi']) { document.querySelector('[name=platform-impor][value=' + v + ']').click();
        const e = [...document.querySelectorAll('#${l} li > p, #${l} .cara > p, #${l} .dua p, #${l} button, #${l} dt b')].filter(e => e.offsetParent), kata = Math.max(...e.filter(e => e.matches('p')).map(e => e.innerText.split(/\\s+/).length)), kecil = e.filter(e => e.matches('button') && (e.offsetHeight < 44 || e.offsetHeight > 60)).length, luber = e.filter(e => e.getBoundingClientRect().right > e.parentElement.getBoundingClientRect().right + 1).length;
        if (document.documentElement.scrollWidth > innerWidth || kata > 26 || kecil || luber) rusak.push([v, document.documentElement.scrollWidth, kata, kecil, luber].join(' ')); } return rusak; })()`);
      cek(`panduan impor: ${l} rapi di lebar ${w}`, !r.length, r.join('; '));
    }
  }
  await p.k('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await ke('obs');
  await pilih('cara', 'manual');

  for (const [id, ukuran] of Object.entries(SEMUA)) {
    await ke('desain');
    await pilih('desain', id);
    await ke('obs');
    for (const [kanvas, W, H] of [['mendatar', 1920, 1080], ['vertikal', 1080, 1920]]) {
      await pilih('kanvas', kanvas);
      for (const [f, x, y, w, h] of ukuran[kanvas]) {
        await pilih('sumber', KUNCI[f]);
        await pilih('platform-obs', 'Saweria');
        const r = await p.ev(`(() => { const o = document.querySelector('.peta img').getBoundingClientRect(), k = document.querySelector('[name=sumber]:checked + span').getBoundingClientRect();
          return { tampil: document.querySelector('#judul-sumber').textContent, angka: [...document.querySelectorAll('${f === 'chat' ? '#obs-chat [data-panel=ssn]' : '#obs'} .angka')].map(d => +d.textContent), kotak: [k.x - o.x, k.y - o.y, k.width, k.height].map((n, i) => n / (i % 2 ? o.height : o.width)) }; })()`);
        cek(`panduan ${id}: ${f} (${kanvas})`, r.tampil.toLowerCase().includes(KUNCI[f]) && r.angka.length >= 6 && r.angka.every((n, i) => n === [w, h, x, y, w, h][i % 6]) && [x / W, y / H, w / W, h / H].every((n, i) => Math.abs(n - r.kotak[i]) < 0.003), JSON.stringify(r));
        if (f === 'alert') {
          await pilih('platform-obs', 'BagiBagi');
          const g = await tekan(`document.querySelector('#sumber [data-salin]')`);
          cek(`panduan ${id}: source Alert BagiBagi memakai CSS mediashare (${kanvas})`, g.isi === readFileSync(join(akar, id, 'widget-mediashare-bagibagi.css'), 'utf8'), g.isi.length);
          await pilih('platform-obs', 'SociaBuzz');
          const s = await tekan(`document.querySelector('#sumber [data-salin]')`);
          cek(`panduan ${id}: source Alert SociaBuzz memakai alert.css (${kanvas})`, s.isi === readFileSync(join(akar, id, 'alert.css'), 'utf8'), s.isi.length);
        }
        if (!f.startsWith('bingkai')) continue;
        const c = f === 'bingkai-mediashare' ? null : await tekan(`document.querySelector('#bingkai [data-salin="${f}.html"]')`);
        if (c) cek(`panduan ${id}: alamat ${f} (${kanvas})`, c.isi === pathToFileURL(join(akar, id, `${f}.html`)).href && existsSync(join(akar, id, `${f}.html`)), c.isi);
        for (const css of cssWidget(f.replace('bingkai-', ''))) {
          await pilih('platform-obs', css.includes('-bagibagi') ? 'BagiBagi' : css.includes('-sociabuzz') ? 'SociaBuzz' : 'Saweria');
          const g = await tekan(`document.querySelector('#sumber [data-salin="${css}"]')`);
          cek(`panduan ${id}: tombol ${css} (${kanvas})`, g.isi === readFileSync(join(akar, id, css), 'utf8') && g.tanda.startsWith('Tersalin'), `${g.isi.length} ${g.tanda}`);
        }
      }
    }
    const s = '#platform [data-salin], #chat [data-salin$=css]', kode = await p.ev(`[...document.querySelectorAll('${s}')].map(b => b.dataset.salin)`);
    cek(`panduan ${id}: jumlah tombol kode`, kode.length === 11, kode.length);
    for (const [i, f] of kode.entries()) {
      const r = await tekan(`document.querySelectorAll('${s}')[${i}]`);
      cek(`panduan ${id}: tombol ${i + 1} menyalin ${f}`, r.isi === readFileSync(join(akar, id, f), 'utf8') && r.kini === 1 && r.tanda.startsWith('Tersalin'), `${r.isi.length} ${r.tanda}`);
    }
    for (const [w, h] of [[1440, 900], [768, 1024], [390, 844]]) {
      await p.k('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
      for (const [l, [n, tab]] of Object.entries(LANGKAH)) {
        await ke(l);
        for (const t of tab.length ? tab : [null]) {
          if (t) await pilih(n, t);
          const r = await p.ev(`({ lebar: document.documentElement.scrollWidth, layar: [...document.querySelectorAll('main > section')].filter(e => e.offsetParent).map(e => e.id).join(), kata: Math.max(0, ...[...document.querySelectorAll('li > p, section > p')].filter(e => e.offsetParent).map(e => e.innerText.split(/\\s+/).length)), penanda: [...document.querySelectorAll('.desain .nama')].filter(e => getComputedStyle(e, '::after').content.includes('Dipilih')).map(e => e.textContent).join() + '|' + (document.querySelector('.dipakai').offsetParent ? document.querySelector('.dipakai b').textContent : ''), kecil: [...document.querySelectorAll('button, nav a, .dipakai a, .lanjut, summary, input:not([type=radio]), .tab span, .peta span')].filter(e => e.offsetParent && (e.offsetHeight < 44 || e.offsetWidth < 44 || (e.matches('button') && e.offsetHeight > 60))).length, gambar: [...document.images].filter(g => g.offsetParent).every(g => g.naturalWidth > 0 || !g.complete) })`);
          cek(`panduan ${id}: ${l} ${t ?? ''} rapi di lebar ${w}`, r.lebar <= w && r.kecil === 0 && r.gambar && r.layar === l && r.kata <= 26 && r.penanda === `${data[id].nama}|${l === 'desain' ? '' : data[id].nama}`, JSON.stringify(r));
        }
      }
      await ke('obs');
      await pilih('kanvas', 'mendatar');
      // Tombol "Lanjut ke" harus melewati semua kotak sampai chat, dan tiap kotak rapi untuk semua platform.
      const jalan = await p.ev(`(() => { const rusak = [], lewat = []; for (let n = 0; n < 9 && location.hash === '#obs'; n++) {
        lewat.push(document.querySelector('[name=sumber]:checked').value);
        for (const v of ['Saweria', 'SociaBuzz', 'BagiBagi']) { document.querySelector('[name=platform-obs][value=' + v + ']').click();
          const kata = Math.max(...[...document.querySelectorAll('#cara-manual li > p')].map(e => e.innerText.split(/\\s+/).length)), kecil = [...document.querySelectorAll('#cara-manual button')].filter(e => e.offsetHeight < 44 || e.offsetHeight > 60).length;
          if (document.documentElement.scrollWidth > innerWidth || kata > 26 || kecil) rusak.push([lewat.at(-1), v, document.documentElement.scrollWidth, kata, kecil].join(' ')); }
        document.querySelector('#berikut').click(); } return { rusak, lewat: lewat.join(), akhir: location.hash }; })()`);
      cek(`panduan ${id}: semua kotak OBS rapi dan urut di lebar ${w}`, !jalan.rusak.length && jalan.lewat === 'alert,top donatur,milestone,mediashare' && jalan.akhir === '#chat', JSON.stringify(jalan));
    }
    await p.k('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  }

  await ke('chat');
  await pilih('chat', 'ssn');
  const isian = (s, v) => p.ev(`document.querySelector('${s}').value = ${JSON.stringify(v)}`), yt = `document.querySelector('[data-salin=alamat-youtube]')`, ssn = `document.querySelector('[data-salin=alamat-ssn]')`;
  const chatYt = 'https://www.youtube.com/live_chat?is_popout=1&v=dQw4w9WgXcQ';
  for (const v of ['https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=3', 'https://youtu.be/dQw4w9WgXcQ?si=a', 'https://www.youtube.com/live/dQw4w9WgXcQ?feature=share', 'https://studio.youtube.com/video/dQw4w9WgXcQ/livestreaming', ' dQw4w9WgXcQ ']) {
    await isian('#youtube', v);
    const r = await tekan(yt);
    cek(`panduan: link YouTube ${v.trim()}`, r.isi === chatYt, r.isi);
  }
  for (const v of ['', 'https://www.youtube.com/@kanalku', 'https://www.youtube.com/watch?v=pendek']) {
    await isian('#youtube', v);
    const r = await tekan(yt), pesan = await p.ev(`document.querySelector('#salah-youtube').textContent`);
    cek(`panduan: link YouTube salah ditolak (${v || 'kosong'})`, r.isi === 'kosong' && pesan.length > 0, r.isi);
  }
  await isian('#sesi', '');
  cek('panduan: Session ID kosong ditolak', (await tekan(ssn)).isi === 'kosong' && await p.ev(`document.querySelector('#salah-sesi').textContent.length > 0 && document.activeElement.id === 'sesi'`));
  const chatSsn = pathToFileURL(join(akar, Object.keys(SEMUA).at(-1), 'chat.html')).href;
  await isian('#sesi', 'AbC123');
  let r = await tekan(ssn);
  cek('panduan: alamat chat SSN', r.isi === `${chatSsn}?session=AbC123` && await p.ev(`document.querySelector('#salah-sesi').textContent === ''`), r.isi);
  await isian('#sesi', 'https://socialstream.ninja/dock.html?session=AbC123&x=1&password=a%26b%20c');
  r = await tekan(ssn);
  cek('panduan: alamat chat SSN dengan kata sandi', r.isi === `${chatSsn}?session=AbC123&password=a%26b+c`, r.isi);

  await p.buka(url);
  cek('panduan: pilihan desain diingat', await p.ev(`document.querySelector('[name=desain]:checked').value`) === Object.keys(SEMUA).at(-1));
  await p.ev(`navigator.clipboard.writeText = () => Promise.reject(); document.execCommand = () => false; document.querySelector('#platform [data-salin]').click()`);
  await tidur(100);
  const manual = await p.ev(`(() => { const t = document.querySelector('#manual textarea'); return { buka: document.querySelector('#manual').open, pilih: t.value.slice(t.selectionStart, t.selectionEnd), kini: document.querySelectorAll('.kini').length }; })()`);
  cek('panduan: kalau browser menolak, kode tampil terpilih', manual.buka && manual.pilih === data[Object.keys(SEMUA).at(-1)].kode['alert-saweria.html'] && manual.kini === 0);
  for (const type of ['keyDown', 'keyUp']) await p.k('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  cek('panduan: Escape menutup kotak', await p.ev(`!document.querySelector('#manual').open`));
  cek('panduan: tautan dalam halaman ada tujuannya', await p.ev(`[...document.querySelectorAll('a[href^="#"]')].every(a => document.querySelector(a.getAttribute('href')))`));
  cek('panduan: tanpa galat JavaScript', galat.length === 0, galat[0]);

  for (const [w, h] of [[1440, 900], [390, 844]]) {
    await p.k('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
    await p.ev(`localStorage.desain = 'overlay-1'`);
    await p.buka(url);
    await pilih('platform', 'SociaBuzz');
    for (const l of ['obs', 'chat']) {
      await ke(l);
      const { data: png } = await p.k('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: w, height: await p.ev('document.documentElement.scrollHeight'), scale: 1 } });
      writeFileSync(join(out, `impor-${l}-${w}.png`), Buffer.from(png, 'base64'));
    }
    await p.ev(`localStorage.desain = 'overlay-2'`);
    await p.buka(url);
    await pilih('platform', 'SociaBuzz');
    await p.ev(`document.querySelector('[data-salin="alert-sociabuzz.html"]').click()`);
    await pilih('sumber', 'top donatur');
    for (const l of Object.keys(LANGKAH)) {
      await ke(l);
      const { data: png } = await p.k('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: w, height: await p.ev('document.documentElement.scrollHeight'), scale: 1 } });
      writeFileSync(join(out, `${l}-${w}.png`), Buffer.from(png, 'base64'));
    }
  }
}

async function tesPratinjau(berkas, W, H, posisi) {
  const url = f => pathToFileURL(f === 'alert' ? join(out, '_bagibagi-normal.html') : join(dir, `${f}.html`)).href;
  const html = join(out, `_${berkas}.html`), widget = f => `_widget-${f.replace('bingkai-', '')}-normal.png`;
  writeFileSync(html, `<!doctype html><meta charset="utf-8"><style>body{margin:0;overflow:hidden}iframe,img{position:absolute;border:0}</style>${posisi.map(([f, x, y, w, h]) => `<iframe name="${f}" src="${url(f)}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"></iframe>${existsSync(join(out, widget(f))) ? `<img src="${widget(f)}" style="left:${x}px;top:${y}px">` : ''}`).join('')}`);
  const p = await halaman(W, H);
  await p.buka(pathToFileURL(html).href);
  const r = await p.ev(`(async () => {
    const chat = window.frames.chat; chat.document.getElementById('daftar').replaceChildren(); ${JSON.stringify(CONTOH_CHAT)}.forEach(chat.tambahPesan);
    return Promise.all([...document.querySelectorAll('iframe')].map(async f => {
      const d = f.contentDocument; await d.fonts.ready; d.getAnimations().filter(a => a.animationName).forEach(a => a.finish());
      const o = f.getBoundingClientRect(), k = d.querySelector('.alert, .bingkai').getBoundingClientRect();
      return { nama: f.name, x: o.left + k.left, y: o.top + k.top, x2: o.left + k.right, y2: o.top + k.bottom };
    }));
  })()`);
  const tabrak = r.flatMap((a, i) => r.slice(i + 1).filter(b => a.x < b.x2 && b.x < a.x2 && a.y < b.y2 && b.y < a.y2).map(b => `${a.nama} dan ${b.nama}`));
  cek(`${berkas}: tidak ada yang bertumpuk`, tabrak.length === 0, tabrak.join('; '));
  const [kanan, bawah] = W < H ? [W - 120, H - 320] : [W - 40, H - 40]; // ruang tombol TikTok
  const luar = r.filter(k => k.x < 40 || k.y < 40 || k.x2 > kanan || k.y2 > bawah);
  cek(`${berkas}: semua di area aman`, luar.length === 0, JSON.stringify(luar));
  await p.foto(join('../../..', nama, `${berkas}.png`));
}

const tugas = nama === 'panduan' ? [['panduan', tesPanduan]] : [
  ['alert css', tesCss],
  ...Object.keys(TOKEN).flatMap(p => Object.keys(KASUS).map(k => [`alert ${p}/${k}`, () => tesAlert(p, k)])),
  ['bingkai-top-donatur', () => tesBingkai('bingkai-top-donatur', UKURAN.topDonatur)],
  ['bingkai-milestone', () => tesBingkai('bingkai-milestone', UKURAN.milestone)],
  ['bingkai-mediashare', () => tesBingkai('bingkai-mediashare', UKURAN.mediashare)],
  ...Object.keys(WIDGET).map(w => [`widget ${w}`, () => tesWidget(w)]),
  ['widget milestone bagibagi', tesMilestoneBagibagi],
  ['widget mediashare bagibagi', tesMediashareBagibagi],
  ['widget top-donatur bagibagi', tesDonaturBagibagi],
  ...Object.keys(SOCIABUZZ).map(w => [`widget ${w} sociabuzz`, () => tesSociabuzz(w)]),
  ...UKURAN.chat.map(u => [`chat ${u.join('x')}`, () => tesChat(u)]),
  ['chat-youtube', tesYoutube],
];
try {
  const jalankan = daftar => Promise.all(daftar.filter(([label]) => label.includes(process.argv[3] ?? '')).map(([label, f]) => f().catch(e => cek(`${label}: ${e.message.split('\n')[0]}`, false))));
  await jalankan(tugas);
  const t = tinggiAlert, sb = t['sociabuzz/normal'], sw = t['saweria/normal'];
  if (sb && sw) cek('alert: tinggi di SociaBuzz sama dengan Saweria', Math.abs(sb - sw) <= 2, `${sb} dan ${sw}`);
  if (UKURAN) await jalankan([ // sesudah tes alert dan widget, karena memakai hasilnya yang sudah diisi contoh
    ['chat sambungan', tesSambungan], // sendirian, karena sering kehabisan waktu kalau bersamaan dengan tes lain
    ['pratinjau', () => tesPratinjau('pratinjau', 1920, 1080, UKURAN.mendatar)],
    ['pratinjau-vertikal', () => tesPratinjau('pratinjau-vertikal', 1080, 1920, UKURAN.vertikal)],
  ]);
} finally {
  ws.close();
  chrome.kill();
  await new Promise(r => chrome.once('exit', r));
  rmSync(profil, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
console.log(gagal ? `\n${gagal} GAGAL` : dilewati ? '\nOk, tapi ada yang DILEWATI' : '\nSemua ok');
process.exit(gagal ? 1 : 0);
