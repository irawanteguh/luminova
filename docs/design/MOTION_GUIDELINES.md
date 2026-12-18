# Tata bahasa gerak

Gerak menunjukkan asal, arah, dampak dan akhir tindakan. [Token durasi](MASTER_DESIGN_SYSTEM.md) mengatur timing UI. [Mesin animasi](../engine/ANIMATION_ENGINE.md) mengatur blending, sinkronisasi dan penghentian.

| Pemicu | Koreografi normal | Reduced motion atau interupsi |
|---|---|---|
| Tekan tombol | Kompres ringan, lepaskan dengan ease-out tanpa menggeser hit area | Perubahan outline atau warna yang tetap terbaca |
| Buka menu | Fokus pindah, panel naik singkat dan latar memburam sekali | Panel opak seketika, fokus identik |
| Portal | Arah kamera menuju landmark lalu muncul tujuan | Potong ke tujuan dengan judul dan fokus baru |
| Cocok | Anticipation singkat, cahaya masuk ke lentera, nyala menetap dan gestur gembira | Nyala akhir, ikon dan narasi setara |
| Coba lagi | Objek kembali ke tempat semula dan karakter menunjuk contoh | Target diberi garis tegas, bantuan dapat diulang |
| Reward | Bintang naik sekali setelah grant terkonfirmasi, lalu mengendap | Ikon statis dan tombol lanjut langsung tersedia |

Anticipation mempersiapkan gerakan tanpa menunda penerimaan input. Gunakan squash and stretch ringan pada benda lunak dengan volume terjaga, follow-through pada rambut atau kain, lalu settle tanpa pantulan terus-menerus. Timing karakter mengikuti berat tubuh, titik kontak dan arah perhatian. Hindari loop yang bersaing dengan soal, flashing, zoom mendadak dan camera shake.

Jika pengguna menekan lewati, tetapkan pose akhir dan lanjutkan sekali. Saat pause simpan fase, hentikan semua clock presentasi dan abaikan input gameplay. Saat kembali, sinkronkan dari snapshot. Perubahan preferensi reduced motion berlaku di tengah transisi, mematikan parallax, spring, partikel dekoratif dan gerak kamera. Tidak ada hasil belajar yang bergantung pada callback animasi.

Review tiap transisi pada kecepatan normal, framerate rendah, tanpa suara dan dengan interupsi di awal/tengah/akhir. Periksa fokus, keterbacaan, keutuhan hasil dan ketepatan cue.

## Phase 02 · Sistem gerak aktif

Pasang [Experience](../../frontend/src/engine/animation/experience.tsx) sekali. Gunakan [Lab Gerak](http://127.0.0.1:5173/dev/motion) untuk melihat 18 contoh dan [koreografi](../../frontend/src/engine/animation/choreography.ts) untuk timeline terkontrol. Tokens ms bersumber dari [CSS](../../frontend/src/design/tokens.css). `seconds(key)` memberi detik, `motionTransition(key, mode, spring?)` memberi konfigurasi Motion untuk React.

| Konteks | Token dan durasi awal dalam ms | Pemilik |
|---|---|---|
| Masukan | immediate 100, press 135, feedback 180, selection 250, tooltip 165 | CSS untuk tekan, fokus dan hover. Motion untuk indikator pilihan bersama |
| Lapisan | veil 300, enter 360, panel 240, card 365 | CSS backdrop dan Motion pada panel terpisah |
| Perjalanan | scene 420, portal 980, unlock 760 | TransitionPage dan urutan uji di lab |
| Respons | correct 485, retry 225 | Ikon, teks positif, gerak pendek tanpa shake |
| Hadiah | reward 1100, victory 1800 | GSAP untuk antisipasi, kompresi, pantulan dan percikan. Nilai batas urutan, aksi lanjut selalu tersedia |
| Dekorasi | stagger 70, ambient 3200 | Masuk beruntun, ornamen dan trail terbatas |

- Ikuti [Motion](https://motion.dev/docs/react-transitions) untuk transisi deklaratif. Pilih bounce control 0,28, panel 0,17 atau reward 0,36. Preset CSS ease-action dan ease-spring dipakai untuk respon ringan. Gerak pointer hanya pada hover dan pointer presisi. Indikator segmented memiliki layoutId lokal per kelompok. Jangan mengubah hitbox dengan magnet sentuh.
- `TransitionPage` mendukung fade, scale, slide, glass, shared, portal, cinematic dan world. ID rute mengganti node, sehingga animasi lama lepas tanpa menahan halaman berikutnya. Suspense menyediakan status tunggu. Fokus berpindah saat navigasi. Efek world masih transisi DOM. Scene sinematik produksi menunggu fase terkait.
- [RewardSequence](../../frontend/src/engine/animation/reward.ts) menulis transform dan opacity node hadiah serta sinar. `gsap.context` dibersihkan dengan revert saat berganti target, mode atau unmount. Kontrol lab memakai paused, timeScale 0,25–2× dan pemasangan ulang untuk replay. IntersectionObserver dan visibilitychange menjeda timeline saat keluar layar atau pindah tab. Animasi lokal tidak memiliki loop requestAnimationFrame buatan sendiri. Mixer 3D tetap milik renderer.
- Penuh memakai semua gerak yang diizinkan perangkat. Dikurangi menghilangkan pergeseran, gerak dekoratif dan partikel, dengan transisi opasitas maksimal 100 ms bila perlu. Minimal langsung menunjukkan hasil. Preferensi sistem mengalahkan Penuh. Kualitas Otomatis memakai hardwareConcurrency sebagai petunjuk awal, ≤2 rendah, 3–7 sedang, ≥8 tinggi. DPR berturut-turut 1, 1,5, 2. Batas partikel 0, 5, 10 dikalikan intensitas, dibulatkan. Rendah menonaktifkan blur dan dekorasi berat. Ini heuristik awal, belum pengendali FPS adaptif.
- `useScene().play(cue)` menerima press, select, navigate, modal, correct, encourage, reward, achievement dan world. Nada WAV dua not lokal di Howler dengan variasi pitch hanya sebagai penanda uji. Default mati. Memerlukan gestur aktif, tab terlihat, mute nonaktif dan jarak minimal satu feedback. Kanal suara Phase 01 tersedia untuk panduan kelak. Tidak ada narasi produksi.
- Pengelola di [Overlay](../../frontend/src/components/ui/Overlay.tsx) mengatur showModal, penguncian scroll, Tab, Shift+Tab, Escape, animasi keluar dan fokus balik. Animasi scene mendengar flag overlay. Popover nonmodal menutup saat keluar, tanpa memblokir kontrol lain. Pengukuran lebar popover hanya saat muncul atau ukuran berubah.

## Gerak Lumi

Dalam mode penuh, ganti aset setelah paket berikutnya siap. Jeda saat tab tersembunyi, panggung di luar layar atau dialog terbuka. Gunakan rotasi manual, tombol fokus dan tombol lewati. Mode Dikurangi dan Minimal menampilkan pose kunci, tanpa kamera otomatis, partikel aktif atau kedip periodik. Timeline sinematik memakai waktu simulasi dan dapat dijeda serta diulang. Lihat [urutan klip](../engine/ANIMATION_ENGINE.md).

## Gerakan penyambutan

Ikuti [urutan gerak beranda](LANDING_PAGE_DESIGN.md). Pengantar hanya sekali per sesi tab dan dapat dipotong. Terapkan transisi panel bersama serta jeda singkat antaritem menu. Saat mode gerak terbatas aktif, ganti aksi dengan pose tunggal dan keterangan teks. Jeda menghentikan panggung. Jangan menyandarkan akses ke tombol pada waktu animasi.
