/* ==========================================================
   Pengambil data karya dari CMS (lewat API).

   Cara kerja:
   1. Saat halaman dibuka, data diambil dari CMS:  <API_BASE>/api/public/karya
   2. Kalau CMS lambat (> 1,8 detik) atau mati, dipakai salinan terakhir yang
      tersimpan di browser, atau cadangan (SNAPSHOT) di bawah ini.
   3. script.js menunggu window.KARYA_READY sebelum membangun halaman.

   Cadangan di bawah diperbarui dengan:  npm run export:landing -- ../Landing/data.js
   (di folder CMS). Jangan hapus penanda SNAPSHOT:MULAI / SNAPSHOT:SELESAI.
   ========================================================== */
(function () {
  // ===== PENGATURAN: ganti API_BASE ke alamat CMS saat situs di-deploy =====
  var API_BASE = 'http://localhost:4000'; // contoh produksi: 'https://cms.domainkamu.com'
  var BATAS_TUNGGU_MS = 1800;             // lama menunggu CMS sebelum memakai salinan lokal
  // =========================================================================

  window.FREAKUENSI_API_BASE = API_BASE.replace(/\/+$/, ''); // dipakai script.js untuk gambar, berkas EPUB, dan API pembaca/store
  var API_URL = API_BASE.replace(/\/+$/, '') + '/api/public/karya';
  var CACHE_KEY = 'freakuensi:karya:v2';
  var KUNCI = ['profil', 'Narasi', 'buku', 'musik', 'project', 'partnership', 'kolaborasi'];

  /* SNAPSHOT:MULAI */
  // diperbarui otomatis oleh CMS pada 2026-10-15T07:46:32.499Z
  var SNAPSHOT = {
    "profil": {
      "nama": "Anggit Putera",
      "soundcloud": "https://soundcloud.com/anggitputera",
      "email": "freakuensi@tutamail.com",
      "lagu_beranda": "https://soundcloud.com/anggitputera/never-give-up"
    },
    "Narasi": [
      {
        "judul": "Kenapa saya masih merekam di kamar",
        "jenis": "Esai",
        "tanggal": "2026-05-19",
        "ringkas": "Studio besar itu bagus, tapi ada suara yang cuma lahir di kamar sendiri. Ini alasannya.",
        "tautan": "",
        "contoh": true
      }
    ],
    "buku": [
      {
        "judul": "Freakuensi",
        "penulis": "anggit putera",
        "kategori": "Zine",
        "status": "Sedang ditulis",
        "tahun": "2026",
        "warna": "orange",
        "sampul": "",
        "ringkas": "Kumpulan para freak dan para normies yang maha keren",
        "tautan": ""
      }
    ],
"musik": [
      {
        "nama": "Komunitas",
        "jenis": "Catatan",
        "tahun": "2026",
        "ringkas": "Kami tidak mengambil keuntungan sepeser pun dari karya para kolaborator atau artist yang kami mix ulang. Semua karya dibagikan semata-mata agar bisa dinikmati bersama dan memperkaya cita rasa seni di antara kawan-kawan komunitas.",
        "tautan": ""
      },
      {
        "nama": "Catatan",
        "jenis": "Catatan",
        "tahun": "2026",
        "ringkas": "Jika mix yang kami buat kurang berkenan atau Anda ingin karya tersebut dihapus, silakan ajukan permohonan takedown melalui email. Kami akan meninjau dan menindaklanjuti permintaan Anda secepatnya.",
        "tautan": "https://mail.google.com/mail/?view=cm&fs=1&to=freakuensi%40tutamail.com"
      }
    ],
    "lagu": [
      {
        "url": "https://soundcloud.com/anggitputera/neo-nazi",
        "nama": "neo nazi"
      },
      {
        "url": "https://soundcloud.com/anggitputera/freeway",
        "nama": "freeway"
      },
      {
        "url": "https://soundcloud.com/anggitputera/never-give-up",
        "nama": "never give up"
      },
      {
        "url": "https://soundcloud.com/anggitputera/song-to-my-friend-reggae",
        "nama": "SONG TO MY FRIEND REGGAE"
      },
      {
        "url": "https://soundcloud.com/anggitputera/tak-ada-garuda-didadaku",
        "nama": "TAK ADA GARUDA DIDADAKU!"
      },
      {
        "url": "https://soundcloud.com/anggitputera/lugu-mix",
        "nama": "Lugu Mix"
      }
    ],
    "project": [
      {
        "nama": "Freakuensi (situs ini)",
        "peran": "Perancang, Design, dan Pengembangan",
        "tahun": "2026",
        "tag": [
          "Web",
          "Doodle"
        ],
        "ringkas": "Rumah digital untuk semua karya. Art work dan design doodle digambar sendiri oleh tim freakuensi.",
        "tautan": ""
      },
      {
        "nama": "Freakuensi Zine Vol 1",
        "peran": "Zine",
        "tahun": "2026",
        "tag": [
          "Zine"
        ],
        "ringkas": "",
        "tautan": ""
      }
    ],
    "partnership": [
      {
        "nama": "Neun Technologies",
        "bentuk": "kerjasama digitial",
        "warna": "orange",
        "gambar": "",
        "ringkas": "ikut andil dalam membangun sistem digital freakuensi",
        "tautan": ""
      }
    ],
    "kolaborasi": [
      "Kolaborasi pengembangan aplikasi",
      "Kolaborasi Track & rekaman",
      "art work & ilustrasi",
      "Proyek buku & zine"
    ]
  };
  /* SNAPSHOT:SELESAI */

  function valid(d) {
    return d && typeof d === 'object' && d.profil && typeof d.profil === 'object' &&
      KUNCI.slice(1).every(function (k) { return Array.isArray(d[k]); });
  }
  function bacaCache() {
    try {
      var d = JSON.parse(localStorage.getItem(CACHE_KEY));
      return valid(d) ? d : null;
    } catch (e) { return null; }
  }
  function simpanCache(d) {
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(d)); } catch (e) { /* penyimpanan penuh/dimatikan */ }
  }

  window.KARYA = bacaCache() || SNAPSHOT;
  window.KARYA_SOURCE = window.KARYA === SNAPSHOT ? 'snapshot' : 'cache';

  var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
  var timeoutKeras = ctrl ? setTimeout(function () { ctrl.abort(); }, 10000) : null;

  var dariApi = fetch(API_URL, { headers: { Accept: 'application/json' }, signal: ctrl ? ctrl.signal : undefined })
    .then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    })
    .then(function (d) {
      if (!valid(d)) throw new Error('Format data dari CMS tidak dikenali');
      simpanCache(d);
      return d;
    })
    .then(function (d) { if (timeoutKeras) clearTimeout(timeoutKeras); return d; }, function (err) {
      if (timeoutKeras) clearTimeout(timeoutKeras);
      console.warn('[Freakuensi] CMS tidak terjangkau, memakai data lokal.', err && err.message);
      return null;
    });

  var sabar = new Promise(function (res) { setTimeout(function () { res(null); }, BATAS_TUNGGU_MS); });

  // Siapa cepat dialah yang dipakai: data CMS, atau salinan lokal kalau CMS terlalu lama
  window.KARYA_READY = Promise.race([dariApi, sabar]).then(function (d) {
    if (d) { window.KARYA = d; window.KARYA_SOURCE = 'api'; }
  });
})();
