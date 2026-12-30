# Panduan pasang overlay Gryffindor

Ada dua cara pasang:

- **Impor (paling cepat).** Semua source langsung ada di OBS, tinggal isi URL-nya. Lihat [Cara cepat: impor ke OBS](#cara-cepat-impor-ke-obs).
- **Satu per satu.** Untuk kanvas vertikal, atau kalau mau memakai beberapa platform sekaligus. Lihat bagian 1 sampai 5.

Keduanya ada juga di `panduan.html`, dengan tombol salin untuk semua kode dan alamat. Klik dua kali untuk membukanya. Biarkan file itu di folder ini, karena alamat dan gambarnya mengikuti letak folder.

## Isi folder

| Folder | Isi |
|---|---|
| `bacaini.txt` | Petunjuk singkat, dibaca pertama |
| `panduan.html` | Halaman panduan dengan tombol salin |
| `impor/` | File impor OBS, satu untuk tiap desain dan platform |
| `overlay-1/` | Desain 1: Panel merah dan emas |
| `overlay-2/` | Desain 2: Koran "Warta Gryffindor" |
| `overlay-3/` | Desain 3: Art Nouveau, atap melengkung |
| `overlay-5/` | Desain 5: Karcis dan telegram |
| `bersama/` | Kode chat dan JS mediashare BagiBagi yang dipakai semua desain. Jangan dihapus atau dipisah dari folder overlay |
| `cek-token/` | Kode tes token donasi, hanya dipakai sekali |
| `tests/` | Tes otomatis, tidak dipakai saat live |

Nama file di tiap folder overlay sama:

| File | Untuk |
|---|---|
| `pratinjau.png`, `pratinjau-vertikal.png` | Gambar contoh hasil akhir |
| `alert.css`, `alert-*.html`, `alert-bagibagi.js` | Ditempel di dashboard donasi |
| `mediashare-bagibagi.*` | Ditempel di setelan Media Share BagiBagi. JS-nya `bersama/mediashare-bagibagi.js`, sama untuk semua desain |
| `bingkai-*.html` | Dibuka di OBS sebagai Local file, kecuali `bingkai-mediashare.html` yang hanya acuan ukuran |
| `widget-*.css` | Top donatur dan milestone dari Saweria, BagiBagi (`-bagibagi`), atau SociaBuzz (`-sociabuzz`), serta mediashare. Ditempel di kolom Custom CSS di OBS. `widget-mediashare-bagibagi.css` ditempel di source alert BagiBagi |
| `chat.html` | Chat YouTube + TikTok lewat Social Stream Ninja |
| `chat-youtube.css` | Chat khusus YouTube, tanpa aplikasi |

## Cara cepat: impor ke OBS

Langkah yang sama ada di `panduan.html`: pilih desain, lalu di langkah 3 OBS pilih **Impor file**.

### Langkah 1. Pasang kode alert di dashboard

Impor hanya mengisi OBS. Desain alert tetap harus ditempel di dashboard donasi, sekali saja. Buka `panduan.html`, pilih desainnya, lalu ikuti langkah 2 di sana.

### Langkah 2. Impor filenya

Nama filenya `impor/desain-NOMOR-PLATFORM.json`. Misalnya, Desain 3 untuk SociaBuzz ada di `impor/desain-3-sociabuzz.json`.

1. Di OBS, buka menu **Scene Collection > Import Scene Collection** (bahasa Indonesia: **Koleksi Adegan > Impor Koleksi Adegan**).
2. Kalau OBS bertanya soal mencari koleksi secara otomatis, pilih **No**.
3. Klik **Add**, lalu pilih file untuk desain dan platformmu.
4. Pastikan barisnya tercentang, lalu klik **Import**.
5. Buka lagi menu **Scene Collection** dan klik nama koleksinya, misalnya **Gryffindor Desain 3 SociaBuzz**. OBS tidak pindah sendiri.

Scene lamamu tidak hilang. Untuk kembali, pilih koleksi lamamu di menu yang sama.

### Langkah 3. Isi URL-nya

Kolom URL di file impor sengaja dikosongkan, jadi overlay-nya baru tampil setelah kamu isi. Klik dua kali nama source di panel Sources, isi kolom **URL**, lalu klik **OK**. Kolom lain, termasuk **Custom CSS**, jangan diubah.

| Source di OBS | Isi URL |
|---|---|
| Alert (nama platform) | URL Alert dari dashboard. Di BagiBagi namanya Alertbox |
| Top donatur (nama platform) | URL Leaderboard dari dashboard |
| Milestone (nama platform) | URL Milestone dari dashboard. Di SociaBuzz pilih gaya yang ada batangnya |
| Mediashare (nama platform) | URL Media Share dari dashboard. BagiBagi tidak punya source ini, videonya muncul di source alert |
| Bingkai Top donatur | `panduan.html`, langkah 3 OBS, **Salin alamat** |
| Bingkai Milestone | `panduan.html`, langkah 3 OBS, **Salin alamat** |
| Chat YouTube | `panduan.html`, langkah 4 Chat, pilih YouTube saja, **Salin alamat** |
| Chat YouTube + TikTok | `panduan.html`, langkah 4 Chat, pilih YouTube + TikTok, **Salin alamat** |

Letak menu URL di dashboard: Saweria di **Overlay**, SociaBuzz di **TRIBE > Overlay Live Streaming**, BagiBagi di **Stream Overlay**.

Pakai satu chat saja. Chat YouTube + TikTok awalnya disembunyikan. Kalau mau memakainya, nyalakan ikon matanya dan matikan ikon mata di Chat YouTube.

### Langkah 4. Tes

Kirim tes alert dan tes Media Share dari dashboard. Alert muncul di tengah atas. Video Saweria dan SociaBuzz muncul di tengah bawah, sedangkan video BagiBagi muncul di dalam alert.

| Masalah | Perbaikan |
|---|---|
| Tidak ada yang berubah setelah impor | Pilih nama koleksinya di menu Scene Collection |
| Bingkai tidak muncul | URL di source Bingkai kosong atau foldernya sudah pindah. Salin ulang alamatnya dari `panduan.html` |
| Alert muncul dengan desain bawaan | Kode alert belum ditempel di dashboard, ulangi langkah 1 |
| Donasi berbunyi dua kali | Ada dua source dengan URL alert yang sama. Hapus salah satunya |
| Letaknya bergeser | Atur Base (Canvas) Resolution ke 1920x1080 di Settings > Video |
| Mikrofon tidak bersuara | Pilih mikrofon dan suara desktop di Settings > Audio |

Mau menerima donasi dari beberapa platform? Impor satu file dulu, lalu tambahkan source alert platform lain dengan cara di bagian 1.

Bagian 1 sampai 5 di bawah adalah cara satu per satu. Ganti `overlay-1` dengan desain yang kamu pakai.

## 1. Alert donasi

| Platform | Menu | Kolom HTML | Kolom CSS | Kolom JS |
|---|---|---|---|---|
| Saweria | Overlay > Alert > Custom HTML & CSS | `alert-saweria.html` | `alert.css` | - |
| SociaBuzz | TRIBE > Overlay Live Streaming > Alert > Custom | `alert-sociabuzz.html` | `alert.css` | - |
| BagiBagi | Stream Overlay > Alertbox kustom | `alert-bagibagi.html` | `alert.css` | `alert-bagibagi.js` |
| BagiBagi, mediashare | Setelan Media Share | `mediashare-bagibagi.html` | `mediashare-bagibagi.css` | `bersama/mediashare-bagibagi.js` |

Ganti semua kolom sekaligus saat pindah desain. HTML dan CSS dari desain berbeda tidak bisa dicampur.

Salin URL overlay alert dari tiap platform, lalu buat tiga Browser Source di OBS dengan ukuran dan posisi yang sama (lihat tabel posisi).
Kalau dua donasi masuk bersamaan dari platform berbeda, alert-nya bisa bertumpuk.

Khusus alert SociaBuzz, ganti juga isi Custom CSS di source OBS-nya dengan `alert.css`. Dashboard SociaBuzz mengubah tanda kutip di CSS, sehingga font desainnya tidak termuat kalau hanya ditempel di sana. File di `impor/` sudah berisi perbaikan ini.

Link alert dan mediashare BagiBagi sama. Cukup satu source untuk keduanya; kalau dua, donasinya muncul dan berbunyi dua kali. Ganti isi Custom CSS di source itu dengan `widget-mediashare-bagibagi.css`, supaya videonya masuk ke bingkai.

## 2. Top donatur, milestone, dan mediashare

Top donatur dan milestone:

1. Browser Source baru, centang **Local file**, pilih `bingkai-....html`.
2. Browser Source baru lagi, **tanpa** Local file. Isi URL widget-nya, dengan ukuran dan posisi yang sama dengan bingkainya.
3. Hapus semua isi kolom **Custom CSS** di source itu, lalu tempel isi file CSS-nya.
4. Di daftar Sources, taruh widget **di atas** bingkai.

| Bingkai | URL | Isi Custom CSS |
|---|---|---|
| `bingkai-top-donatur.html` | Saweria, Leaderboard | `widget-top-donatur.css` |
| `bingkai-top-donatur.html` | BagiBagi, Leaderboard | `widget-top-donatur-bagibagi.css` |
| `bingkai-top-donatur.html` | SociaBuzz, Leaderboard | `widget-top-donatur-sociabuzz.css` |
| `bingkai-milestone.html` | Saweria, Milestone | `widget-milestone.css` |
| `bingkai-milestone.html` | BagiBagi, Milestone | `widget-milestone-bagibagi.css` |
| `bingkai-milestone.html` | SociaBuzz, Milestone | `widget-milestone-sociabuzz.css` |

Mediashare Saweria dan SociaBuzz tidak butuh source bingkai. Buat satu Browser Source per platform, isi URL Media Share-nya, lalu ganti isi Custom CSS dengan `widget-mediashare.css` (Saweria) atau `widget-mediashare-sociabuzz.css` (SociaBuzz). Bingkainya ikut muncul dan hilang bersama videonya.

URL widget berisi kunci pribadi, jadi jangan dibagikan. Judul target dan nominalnya diatur di dashboard platformnya, dan angkanya hanya dari donasi platform itu. Saweria memperbarui milestone tiap 3 menit dan top donatur tiap 10 menit. Di SociaBuzz pilih gaya milestone yang ada batangnya.

## 3. Chat YouTube + TikTok (Social Stream Ninja)

1. Pasang [ekstensi Social Stream Ninja](https://chromewebstore.google.com/detail/social-stream-ninja/cppibjhfemifednoimlblfcmjgfhfjeg) di Chrome. Klik ikonnya sampai tertulis **Extension active**.
2. Buka chat live YouTube dan TikTok di Chrome yang sama. Jangan ditutup atau diperkecil.
3. Klik ikon ekstensinya, cari **Main chat overlay & control dock**, lalu buka link di bawahnya dan kirim chat baru. Kalau chat-nya belum muncul di situ, di OBS juga tidak akan muncul.
4. Salin link itu. Session ID-nya adalah tulisan sesudah `session=`.
5. Browser Source baru, **jangan** centang Local file, isi URL:

```
file:///LETAK_FOLDER/overlay-1/chat.html?session=SESSION_ID
```

Ganti `LETAK_FOLDER` dengan letak folder ini di komputermu, atau salin alamat jadinya dari `panduan.html` langkah 4. Tambahkan `&password=...` kalau sesi kamu memakai kata sandi. Chrome dan ekstensinya harus menyala selama stream. Sesi tanpa Social Stream Ninja yang menyala akan tampil kosong.

## 4. Chat khusus YouTube (tanpa aplikasi)

1. Browser Source baru, isi URL (ganti `ID_VIDEO` setiap stream baru):

```
https://www.youtube.com/live_chat?is_popout=1&v=ID_VIDEO
```

2. **Hapus semua** isi kolom Custom CSS, lalu tempel seluruh isi `chat-youtube.css`. Kalau CSS bawaan OBS tertinggal di atasnya, font tidak termuat.

Pakai salah satu versi chat saja dalam satu scene.

## 5. Posisi source di OBS

Di kanvas vertikal, 320 px di bawah dan 120 px di kanan sengaja dikosongkan untuk tombol TikTok. Angka itu perkiraan, jadi cek dari HP saat tes live.

### Desain 1: Panel merah dan emas

**Kanvas 1920x1080** (gambar yang sama untuk YouTube dan TikTok)

| Source | Lebar x tinggi | X, Y | Area isi: lebar x tinggi | Area isi: X, Y |
|---|---|---|---|---|
| Alert (ketiganya) | 900 x 760 | 510, 4 | - | - |
| Bingkai top donatur | 484 x 582 | 16, 16 | 364 x 312 | 76, 185 |
| Bingkai milestone | 484 x 278 | 16, 786 | 364 x 116 | 76, 890 |
| Mediashare | 824 x 305 | 548, 759 | 336 x 189 | 608, 817 |
| Chat | 524 x 1048 | 1380, 16 | - | - |

**Kanvas 1080x1920** (scene vertikal TikTok)

| Source | Lebar x tinggi | X, Y | Area isi: lebar x tinggi | Area isi: X, Y |
|---|---|---|---|---|
| Alert (ketiganya) (opsional) | 900 x 760 | 90, 60 | - | - |
| Mediashare (opsional) | 824 x 305 | 128, 790 | 336 x 189 | 188, 848 |
| Chat | 824 x 564 | 128, 1068 | - | - |

### Desain 2: Koran "Warta Gryffindor"

**Kanvas 1920x1080** (gambar yang sama untuk YouTube dan TikTok)

| Source | Lebar x tinggi | X, Y | Area isi: lebar x tinggi | Area isi: X, Y |
|---|---|---|---|---|
| Alert (ketiganya) | 900 x 760 | 510, 0 | - | - |
| Bingkai top donatur | 484 x 606 | 16, 16 | 370 x 310 | 73, 206 |
| Bingkai milestone | 484 x 279 | 16, 785 | 370 x 104 | 73, 887 |
| Mediashare | 824 x 297 | 548, 767 | 336 x 189 | 605, 820 |
| Chat | 484 x 1048 | 1420, 16 | - | - |

**Kanvas 1080x1920** (scene vertikal TikTok)

| Source | Lebar x tinggi | X, Y | Area isi: lebar x tinggi | Area isi: X, Y |
|---|---|---|---|---|
| Alert (ketiganya) (opsional) | 900 x 760 | 90, 60 | - | - |
| Mediashare (opsional) | 824 x 297 | 128, 790 | 336 x 189 | 185, 843 |
| Chat | 824 x 564 | 128, 1068 | - | - |

### Desain 3: Art Nouveau, atap melengkung

**Kanvas 1920x1080** (gambar yang sama untuk YouTube dan TikTok)

| Source | Lebar x tinggi | X, Y | Area isi: lebar x tinggi | Area isi: X, Y |
|---|---|---|---|---|
| Alert (ketiganya) | 900 x 760 | 510, 0 | - | - |
| Chat | 484 x 1048 | 16, 16 | - | - |
| Bingkai top donatur | 484 x 666 | 1420, 16 | 354 x 294 | 1485, 299 |
| Bingkai milestone | 484 x 283 | 1420, 781 | 354 x 114 | 1485, 893 |
| Mediashare | 864 x 303 | 528, 761 | 336 x 189 | 585, 818 |

**Kanvas 1080x1920** (scene vertikal TikTok)

| Source | Lebar x tinggi | X, Y | Area isi: lebar x tinggi | Area isi: X, Y |
|---|---|---|---|---|
| Alert (ketiganya) (opsional) | 900 x 760 | 90, 60 | - | - |
| Mediashare (opsional) | 864 x 303 | 108, 790 | 336 x 189 | 165, 847 |
| Chat | 824 x 564 | 128, 1068 | - | - |

### Desain 5: Karcis dan telegram

**Kanvas 1920x1080** (gambar yang sama untuk YouTube dan TikTok)

| Source | Lebar x tinggi | X, Y | Area isi: lebar x tinggi | Area isi: X, Y |
|---|---|---|---|---|
| Alert (ketiganya) | 900 x 760 | 510, 0 | - | - |
| Bingkai top donatur | 484 x 496 | 16, 16 | 364 x 238 | 76, 174 |
| Bingkai milestone | 584 x 254 | 16, 810 | 348 x 112 | 74, 898 |
| Mediashare | 840 x 306 | 576, 758 | 352 x 198 | 630, 812 |
| Chat | 504 x 760 | 1400, 304 | - | - |

**Kanvas 1080x1920** (scene vertikal TikTok)

| Source | Lebar x tinggi | X, Y | Area isi: lebar x tinggi | Area isi: X, Y |
|---|---|---|---|---|
| Alert (ketiganya) (opsional) | 900 x 760 | 90, 60 | - | - |
| Mediashare (opsional) | 840 x 306 | 120, 790 | 352 x 198 | 174, 844 |
| Chat | 824 x 564 | 128, 1068 | - | - |

## 6. Catatan TikTok

Panduan TikTok LIVE Studio melarang menampilkan kode QR dan info platform pihak ketiga:
https://www.tiktok.com/live/studio/help/article/Before-you-go-LIVE/Community-Guidelines?lang=en

Alert Saweria, SociaBuzz, dan BagiBagi berisiko dianggap melanggar. Pilihan paling aman adalah scene vertikal berisi chat saja.

## Tes

```
node tests/render.mjs overlay-2          semua
node tests/render.mjs overlay-2 chat     sebagian
node tests/render.mjs panduan            isi ulang panduan.html dan impor/, lalu tes semua tombolnya
```

Jalankan yang `panduan` setiap kali kode overlay atau tabel di file ini berubah. Tangkapan layarnya ada di `tests/out/`. Tes ini juga memperbarui gambar pratinjau di folder overlay.

Untuk membuat file impor yang sudah terisi URL-mu, simpan URL-nya di `kunci-pribadi.json`. Tes `panduan` lalu menulisnya ke `impor-pribadi/`. Keduanya tidak ikut ke git. Susunan isinya ada di fungsi `koleksiObs` di `tests/render.mjs`.
