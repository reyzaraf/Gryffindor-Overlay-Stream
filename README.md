# Gryffindor Overlay Stream

Overlay OBS bertema Gryffindor untuk live streaming: alert donasi, top donatur, milestone, mediashare, dan chat. Ada empat desain, dan semuanya bisa dipakai dengan **Saweria**, **SociaBuzz**, atau **BagiBagi**.

[![Desain 1: Panel merah dan emas](overlay-1/pratinjau.png)](#desain-1-panel-merah-dan-emas)

**[Pilih desain](#pilih-desain)** · **[Cara pasang](#cara-pasang)** · **[File impor](#file-impor)** · **[Tanya jawab](#tanya-jawab)** · **[Panduan lengkap](PANDUAN.md)**

## Pilih desain

Klik gambar untuk melihat detailnya.

| | |
|:---:|:---:|
| [![Desain 1](overlay-1/pratinjau.png)](#desain-1-panel-merah-dan-emas)<br>**Desain 1**<br>Panel merah dan emas | [![Desain 2](overlay-2/pratinjau.png)](#desain-2-koran-warta-gryffindor)<br>**Desain 2**<br>Koran "Warta Gryffindor" |
| [![Desain 3](overlay-3/pratinjau.png)](#desain-3-art-nouveau)<br>**Desain 3**<br>Art Nouveau, atap melengkung | [![Desain 5](overlay-5/pratinjau.png)](#desain-5-karcis-dan-telegram)<br>**Desain 5**<br>Karcis dan telegram |

Nama dan nominal di gambar hanya contoh. Nomor 4 memang tidak ada.

### Desain 1: Panel merah dan emas

Panel merah tua berbingkai emas dengan huruf Gotik dan segel "G". Chat ada di kanan.

<details>
<summary><b>Lihat ukuran penuh, versi vertikal, dan file impornya</b></summary>
<br>

![Desain 1 mendatar](overlay-1/pratinjau.png)

<img src="overlay-1/pratinjau-vertikal.png" alt="Desain 1 vertikal" width="320">

File impor: [Saweria](impor/desain-1-saweria.json) · [SociaBuzz](impor/desain-1-sociabuzz.json) · [BagiBagi](impor/desain-1-bagibagi.json)

</details>

### Desain 2: Koran Warta Gryffindor

Halaman koran warna kertas. Setiap donasi jadi berita utama edisi khusus. Chat ada di kanan.

<details>
<summary><b>Lihat ukuran penuh, versi vertikal, dan file impornya</b></summary>
<br>

![Desain 2 mendatar](overlay-2/pratinjau.png)

<img src="overlay-2/pratinjau-vertikal.png" alt="Desain 2 vertikal" width="320">

File impor: [Saweria](impor/desain-2-saweria.json) · [SociaBuzz](impor/desain-2-sociabuzz.json) · [BagiBagi](impor/desain-2-bagibagi.json)

</details>

### Desain 3: Art Nouveau

Panel krem dengan atap merah melengkung dan garis emas. Chat ada di kiri, papan donatur di kanan.

<details>
<summary><b>Lihat ukuran penuh, versi vertikal, dan file impornya</b></summary>
<br>

![Desain 3 mendatar](overlay-3/pratinjau.png)

<img src="overlay-3/pratinjau-vertikal.png" alt="Desain 3 vertikal" width="320">

File impor: [Saweria](impor/desain-3-saweria.json) · [SociaBuzz](impor/desain-3-sociabuzz.json) · [BagiBagi](impor/desain-3-bagibagi.json)

</details>

### Desain 5: Karcis dan telegram

Alert berbentuk karcis sobek, chat berupa potongan telegram tanpa panel.

<details>
<summary><b>Lihat ukuran penuh, versi vertikal, dan file impornya</b></summary>
<br>

![Desain 5 mendatar](overlay-5/pratinjau.png)

<img src="overlay-5/pratinjau-vertikal.png" alt="Desain 5 vertikal" width="320">

File impor: [Saweria](impor/desain-5-saweria.json) · [SociaBuzz](impor/desain-5-sociabuzz.json) · [BagiBagi](impor/desain-5-bagibagi.json)

</details>

## Isi overlay

| Bagian | Saweria | SociaBuzz | BagiBagi |
|---|:---:|:---:|:---:|
| Alert donasi | ✓ | ✓ | ✓ |
| Hitungan poin di alert, misalnya "+50" | - | - | ✓ |
| Top donatur | ✓ | ✓ | ✓ |
| Milestone | ✓ | ✓ | ✓ |
| Mediashare | Source sendiri | Source sendiri | Di dalam alert |

Chat tidak bergantung platform donasi. Ada versi YouTube saja (tanpa aplikasi tambahan) dan versi YouTube + TikTok lewat [Social Stream Ninja](https://chromewebstore.google.com/detail/social-stream-ninja/cppibjhfemifednoimlblfcmjgfhfjeg).

## Cara pasang

```mermaid
flowchart LR
  A[Unduh ZIP] --> B[Tempel kode alert<br>di dashboard donasi]
  B --> C[Impor file<br>ke OBS]
  C --> D[Isi URL<br>tiap source]
  D --> E[Kirim tes]
```

**1. Unduh.** Ambil file ZIP dari [rilis terbaru](https://github.com/reyzaraf/Gryffindor-Overlay-Stream/releases/latest), lalu ekstrak. Taruh foldernya di tempat yang tidak akan dipindah, karena OBS mengambil gambar bingkai dari sana.

**2. Buka `panduan.html`.** Klik dua kali, paling aman pakai Chrome. Halaman ini memandu dari awal sampai selesai, lengkap dengan tombol salin untuk semua kode dan alamat.

![Halaman panduan.html](gambar/panduan.png)

**3. Ikuti langkahnya.** Ringkasannya ada di bawah.

<details>
<summary><b>Impor ke OBS</b></summary>
<br>

1. Buka menu **Scene Collection > Import Scene Collection**.
2. Kalau OBS bertanya soal mencari koleksi secara otomatis, pilih **No**.
3. Klik **Add**, lalu pilih file dari folder `impor`.
4. Pastikan filenya tercentang, lalu klik **Import**.
5. Buka lagi menu **Scene Collection** dan klik nama koleksinya, misalnya **Gryffindor Desain 3 SociaBuzz**.

Scene lamamu tidak hilang. Kamu bisa kembali lewat menu yang sama.

</details>

<details>
<summary><b>Isi URL tiap source</b></summary>
<br>

Klik dua kali nama source di panel Sources, isi kolom **URL**, lalu klik **OK**. Kolom lain jangan diubah.

| Source | Isi URL |
|---|---|
| Alert | URL Alert dari dashboard (di BagiBagi: Alertbox) |
| Top donatur | URL Leaderboard dari dashboard |
| Milestone | URL Milestone dari dashboard. Di SociaBuzz pilih gaya yang ada batangnya |
| Mediashare | URL Media Share dari dashboard |
| Bingkai Top donatur, Bingkai Milestone | Tombol **Salin alamat** di `panduan.html`, langkah 3 |
| Chat YouTube, Chat YouTube + TikTok | Tombol **Salin alamat** di `panduan.html`, langkah 4 |

Letak URL di dashboard: Saweria di **Overlay**, SociaBuzz di **TRIBE > Overlay Live Streaming**, BagiBagi di **Stream Overlay**.

</details>

> [!WARNING]
> URL widget dari dashboard berisi kunci akunmu. Jangan dibagikan dan jangan sampai kelihatan saat live. File hasil export dari OBS juga berisi URL itu.

## File impor

Satu file berisi satu scene lengkap untuk kanvas 1920x1080: posisi, ukuran, dan CSS semua source. Kolom URL-nya kosong, jadi kamu isi sendiri.

| | Saweria | SociaBuzz | BagiBagi |
|---|---|---|---|
| **Desain 1** | [desain-1-saweria.json](impor/desain-1-saweria.json) | [desain-1-sociabuzz.json](impor/desain-1-sociabuzz.json) | [desain-1-bagibagi.json](impor/desain-1-bagibagi.json) |
| **Desain 2** | [desain-2-saweria.json](impor/desain-2-saweria.json) | [desain-2-sociabuzz.json](impor/desain-2-sociabuzz.json) | [desain-2-bagibagi.json](impor/desain-2-bagibagi.json) |
| **Desain 3** | [desain-3-saweria.json](impor/desain-3-saweria.json) | [desain-3-sociabuzz.json](impor/desain-3-sociabuzz.json) | [desain-3-bagibagi.json](impor/desain-3-bagibagi.json) |
| **Desain 5** | [desain-5-saweria.json](impor/desain-5-saweria.json) | [desain-5-sociabuzz.json](impor/desain-5-sociabuzz.json) | [desain-5-bagibagi.json](impor/desain-5-bagibagi.json) |

Untuk kanvas vertikal 1080x1920, pasang satu per satu lewat `panduan.html`.

## Tanya jawab

<details>
<summary><b>Sudah impor, tapi OBS tidak berubah</b></summary>
<br>

OBS tidak pindah sendiri. Buka menu **Scene Collection**, lalu klik nama koleksinya.

</details>

<details>
<summary><b>Bingkai tidak muncul</b></summary>
<br>

URL di source Bingkai masih kosong, atau foldernya sudah dipindah. Buka `panduan.html`, klik **Salin alamat**, lalu tempel ke kolom URL.

</details>

<details>
<summary><b>Alert muncul dengan desain bawaan platform</b></summary>
<br>

Kode alert belum ditempel di dashboard donasi. Buka `panduan.html`, langkah 2 Alert.

</details>

<details>
<summary><b>Bisa pakai lebih dari satu platform?</b></summary>
<br>

Bisa untuk alert. Impor satu file, lalu tambahkan source alert platform lain lewat pilihan **Satu per satu** di `panduan.html`. Top donatur dan milestone hanya muat satu platform.

</details>

<details>
<summary><b>Mikrofon tidak bersuara setelah impor</b></summary>
<br>

Buka **Settings > Audio**, lalu pilih mikrofon dan suara desktopmu.

</details>

<details>
<summary><b>Aman dipakai live di TikTok?</b></summary>
<br>

TikTok [melarang kode QR dan info platform lain](https://www.tiktok.com/live/studio/help/article/Before-you-go-LIVE/Community-Guidelines?lang=en), jadi alert donasi berisiko. Pilihan paling aman adalah kanvas vertikal berisi chat saja.

</details>

Masalah lain dan tabel posisi lengkap ada di [PANDUAN.md](PANDUAN.md).

## Untuk yang mau mengubah desain

<details>
<summary><b>Struktur folder dan tes</b></summary>
<br>

| Folder | Isi |
|---|---|
| `overlay-1/`, `overlay-2/`, `overlay-3/`, `overlay-5/` | Kode tiap desain |
| `impor/` | File impor OBS, dibuat otomatis dari kode desain |
| `bersama/` | Kode chat dan mediashare yang dipakai semua desain |
| `cek-token/` | Kode untuk melihat token donasi di tiap dashboard |
| `tests/` | Tes tampilan di Chrome |

Tes butuh Node 24 dan Google Chrome, tanpa paket tambahan.

```sh
node tests/render.mjs overlay-2   # tes satu desain dan perbarui gambar pratinjaunya
node tests/render.mjs panduan     # perbarui panduan.html dan impor/, lalu tes
```

Jalankan `panduan` setiap kali kode desain berubah.

</details>

---

Proyek penggemar. Tidak terkait dengan Warner Bros., J.K. Rowling, Saweria, SociaBuzz, atau BagiBagi.
