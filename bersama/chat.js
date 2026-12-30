// Chat YouTube + TikTok lewat Social Stream Ninja. Dipakai chat.html di semua overlay.
const MAKS_PESAN = 30;
const ASAL = { youtube: 'YouTube', youtubeshorts: 'YouTube', tiktok: 'TikTok' };
const daftar = document.getElementById('daftar');

const buat = (tag, kelas, teks = '') => {
  const e = document.createElement(tag);
  e.className = kelas;
  e.textContent = teks;
  return e;
};
const gambar = (src, kelas, alt = '') => {
  const e = buat('img', kelas);
  e.src = src;
  e.alt = alt;
  return e;
};
const uraikan = s => new DOMParser().parseFromString(String(s ?? ''), 'text/html').body;
const urlAman = u => typeof u === 'string' && u.startsWith('https://');

// Isi chat berasal dari orang asing: hanya teks dan gambar https yang disalin, sisanya dibuang.
function salinAman(asal, tujuan) {
  for (const n of asal.childNodes) {
    if (n.nodeType === Node.TEXT_NODE) tujuan.append(n.data);
    else if (n.nodeName === 'BR') tujuan.append(' ');
    else if (n.nodeName === 'IMG') { if (urlAman(n.getAttribute('src'))) tujuan.append(gambar(n.getAttribute('src'), 'emoji', n.alt)); }
    else if (n.nodeType === Node.ELEMENT_NODE && !/^(SCRIPT|STYLE)$/.test(n.nodeName)) salinAman(n, tujuan);
  }
}

// Overlay tanpa panel: pesan yang terpotong di atas dibuang, bukan ditampilkan setengah.
// offsetTop, bukan getBoundingClientRect, karena animasi masuk menggeser posisi sementara.
function buangTerpotong() {
  while (daftar.hasAttribute('data-utuh') && daftar.children.length > 1 && daftar.firstElementChild.offsetTop < daftar.offsetTop) daftar.firstElementChild.remove();
}

// Pesan yang dihapus moderator. Urutan pencocokan mengikuti dock.html milik Social Stream Ninja.
function hapusPesan({ type, id, userid, chatname, meta }) {
  const cari = { messageId: meta?.messageId, id, userid, chatname };
  const kunci = Object.keys(cari).find(k => cari[k]);
  if (!kunci && !type) return;
  for (const b of [...daftar.children]) {
    if ((!type || b.asal.type === type) && (!kunci || String(b.asal[kunci]) === String(cari[kunci]))) b.remove();
  }
}

function tambahPesan(data) {
  if (data?.delete) return hapusPesan(data.delete);
  if (!data || (data.event && data.event !== 'membermilestone' && !data.hasDonation)) return;
  if (!data.chatmessage && !data.contentimg && !data.hasDonation) return;
  const pengirim = buat('div', 'pengirim');
  // Social Stream Ninja mengirim nama dalam bentuk HTML (&amp;), kecuali pada mode teks.
  pengirim.append(buat('span', 'nama', (data.textonly ? data.chatname : uraikan(data.chatname).textContent) || 'Tanpa nama'));
  if (data.mod) pengirim.append(buat('span', 'lencana', 'Prefek'));
  if (data.hasDonation) pengirim.append(buat('span', 'lencana donatur', 'Donatur'));
  if (ASAL[data.type]) pengirim.append(buat('span', 'asal', ASAL[data.type]));

  const teks = buat('div', 'teks');
  if (data.textonly) teks.textContent = data.chatmessage ?? '';
  else salinAman(uraikan(data.chatmessage), teks);
  if (!teks.hasChildNodes() && data.hasDonation) teks.textContent = String(data.hasDonation);
  if (urlAman(data.contentimg)) {
    const g = gambar(data.contentimg, 'gambar');
    g.onload = buangTerpotong;
    teks.append(g);
  }
  if (!teks.hasChildNodes()) return;

  const baris = buat('div', 'baris');
  baris.asal = { type: data.type, messageId: data.meta?.messageId, id: data.mid || data.id, userid: data.userid, chatname: data.chatname };
  baris.append(pengirim, teks);
  daftar.append(baris);
  while (daftar.children.length > MAKS_PESAN) daftar.firstElementChild.remove();
  buangTerpotong();
}

const param = new URLSearchParams(location.search);
const sesi = param.get('session');
if (sesi) {
  const s = encodeURIComponent(sesi);
  const jembatan = document.createElement('iframe');
  jembatan.hidden = true;
  // Sama dengan sampleoverlay.html resmi. Tanpa &push halaman ini tidak pernah terdaftar sebagai penonton.
  jembatan.src = `https://vdo.socialstream.ninja/?ln&salt=vdo.ninja&password=${encodeURIComponent(param.get('password') || 'false')}&push&label=dock&vd=0&ad=0&novideo&noaudio&autostart&cleanoutput&room=${s}`;
  addEventListener('message', e => {
    if (e.source === jembatan.contentWindow) tambahPesan(e.data?.dataReceived?.overlayNinja);
  });
  document.body.append(jembatan);
} else {
  tambahPesan({ chatname: 'Burung Hantu Pos', chatmessage: 'Tambahkan ?session=ID-mu di ujung alamat halaman ini.', textonly: true });
}
