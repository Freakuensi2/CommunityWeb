# Landing — terhubung ke CMS

Isi karya (Narasi, buku, Track, project, partnership, lagu beranda) kini diambil dari CMS lewat API.

- Alamat CMS diatur di **`data.js`** (`API_BASE`, bawaan `http://localhost:4000`). Ganti saat deploy.
- `data.js` juga menyimpan cadangan isi (SNAPSHOT) kalau CMS tidak terjangkau. Perbarui dengan
  `npm run export:landing -- ../Landing/data.js` dari folder `CMS`.
- **Beranda** memutar lagu SoundCloud yang dipilih di CMS. Browser sering memblokir suara otomatis, jadi Track
  mulai saat pengunjung pertama kali menyentuh halaman; tombol di pojok kiri bawah untuk jeda/putar.
- **Buku** berupa katalog: cari, filter kategori/status, urutkan, dan jendela detail.
- Detail lengkap: `CMS/landing-integration/PANDUAN.md`.

---

# Freakuensi — Anggit Putera

Situs statis (HTML, CSS, JavaScript) berisi karya: **Narasi, Buku, Track, Project, Partnership**.
Gaya doodle, interaktif, dengan gambar monster warna-warni sebagai background di setiap halaman.

## Cara mengganti isi

Semua isi karya ada di satu file: **`data.js`**.

- Tambah karya: salin satu blok `{ ... }` lalu ubah isinya.
- Hapus baris `contoh: true` kalau isinya sudah asli (stiker "contoh" ikut hilang).
- Kosongkan `tautan: ''` kalau belum ada link; tombolnya otomatis tidak tampil.
- Isi `profil.email` agar tombol email muncul di halaman Partnership.

## Struktur

| File | Isi |
| --- | --- |
| `index.html` | Beranda (maskot, menu ruang, profil singkat) |
| `Narasi.html` `buku.html` `Track.html` `project.html` `partnership.html` | Halaman karya |
| `data.js` | Data semua karya (file yang paling sering kamu edit) |
| `script.js` | Header/footer bersama, render kartu, maskot, percikan klik |
| `style.css` | Seluruh tampilan |
| `assets/doodle-bg.jpg` | Background utama (versi 4x dari gambar asli agar tetap halus di layar besar) |
| `assets/fonts/` | Font Bagel Fat One & Shantell Sans (lokal, tidak perlu internet) |

## Menjalankan

- Cepat: buka `index.html` di browser, atau pakai ekstensi Live Server di VS Code.
- Dengan Vite: `npm install`, lalu `npm run dev` (pengembangan) atau `npm run build` (hasil di `dist/`).

## Ganti background

Timpa `assets/doodle-bg.jpg` dengan gambar lain (disarankan lebar ≥ 1800px).

## Halaman dan fitur terbaru

| Halaman | Isi |
| --- | --- |
| `buku.html` | Katalog buku; buku ber-EPUB punya tombol **Baca**. `buku.html?b=<slug>` membuka detail langsung. |
| `baca.html?slug=<slug>` | Pembaca EPUB (epub.js) yang **memenuhi satu layar** di desktop, tablet, dan HP: per halaman/digulir, tema terang/sepia/gelap, ukuran huruf, daftar isi (laci), penanda, highlight + catatan, progres tersimpan. Tombol **Layar penuh / Perkecil** (juga tombol keyboard F). Skrip: `baca.js`. |
| `artwork.html` | Galeri Art Work + jendela besar + tautan Instagram pencipta. Deretan Art Work juga tampil di beranda, di bawah heading "kolektif". |
| `store.html` | Store: katalog per kategori, form pembelian, pilihan kurir + ongkir, rincian biaya, pembayaran Midtrans, status pesanan. Skrip: `store.js`. Kosong → hanya pesan "sedang disiapkan". |
| `index.html` | Beranda: menu, **Daftar putar** (judul lagu saja), lalu **Art Work** di bawahnya. |

**Pemutar Track** ada satu untuk seluruh situs (kiri bawah): sebelumnya, putar/jeda, berikutnya, stop. Daftar lagunya diatur di
CMS (menu *Daftar lagu*). Pindah menu — termasuk membuka pembaca buku — memakai router di `script.js` yang hanya mengganti
isi `#main`, sehingga Track **tidak terputus**. Track berhenti hanya kalau pengunjung menekan jeda/stop.
Memuat ulang halaman (F5) atau membuka tautan dari luar memulai pemutar dari awal.

**Perkecil / perbesar pemutar:** tombol di ujung kanan pemutar (− / ⤢) mengubahnya menjadi tombol kecil dan sebaliknya; pilihan diingat
(di HP kecil mulai dalam keadaan kecil). Saat membuka pembaca buku, pemutar otomatis mengecil, lalu kembali ke ukuran semula saat keluar.

**Pembaca buku:** saat tombol **Baca** diklik, situs langsung meminta layar penuh dari browser (desktop dan Android; iPhone tidak
mendukung Fullscreen API, tapi tata letak pembaca tetap memenuhi layar). Header dan footer situs disembunyikan selama membaca;
tombol **← Katalog** kembali ke detail buku.

**Menambah halaman baru** ke router: tambahkan berkas HTML-nya, daftarkan di `HALAMAN` (dan `PAGES` kalau masuk menu) pada
`script.js`, dan kalau punya skrip sendiri, beri tag `<script data-page-script src="...">` lalu daftarkan
`window.FreakuensiPages.<nama> = { mount, unmount }` (lihat `baca.js` / `store.js`). Daftarkan juga di `vite.config.js`.

Pustaka pembaca (epub.js 0.3.93 dan JSZip 3.10, lisensi MIT) disimpan lokal di `assets/vendor/`, jadi tidak bergantung pada CDN.
