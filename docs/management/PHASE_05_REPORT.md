# Phase 05 · Gerbang Luminova

18 Desember 2026 · [Buka beranda lokal](http://127.0.0.1:5173/) · [Tonton tur 30 detik](../../.local/phase05/Luminova-Phase-05.mp4) · [Pengukuran](../standards/PERFORMANCE_BUDGET.md)

![Beranda Luminova pada kualitas Sedang, gerakan dikurangi](../../frontend/tests/visual/landing-hero.png)

## Hasil dan arah visual

**1. Ringkasan.** Halaman publik sudah dapat dicoba secara lokal. Pengunjung bisa menjelajah tanpa akun dan tetap dapat menggunakan tombol saat 3D dimuat atau gagal. Verifikasi lokal mencakup Chrome, pengujian otomatis dan pengukuran build produksi. **Penerimaan performa seluler belum lengkap.** Hasil antarprofil masih bervariasi. Rilis dan Phase 06 belum dimulai.

**2. Verifikasi Phase 04.** Sebelum implementasi, validasi 20 aset tanpa kesalahan atau peringatan, pemeriksaan tipe, lint, build, 45 uji frontend, 5 PHPUnit, 6 API, 22 alur browser dan 2 pemeriksaan produksi lulus. Empat batas waktu terlampaui pada pemeriksaan visual pertama. Pengulangan lulus 25/25 tanpa memperbarui acuan lama. [Laporan Lumi](PHASE_04_REPORT.md) masih menyisakan tinjauan seni, tepi kacamata dan kuncir pada detail rendah serta kemungkinan tumpang tindih aksesori dan manset. Tidak ada kebutuhan untuk membuat ulang fondasi.

**3. Arah kreatif.** Pulau pagi dengan pepohonan hijau dan merah muda, air terjun, jembatan, kristal dan bintang emas mengantar pengunjung ke portal ungu. Warna emas menandai tindakan utama. Senja membedakan keberangkatan dari sambutan. Pemeriksaan gambar membuat kami mengoreksi lebar panggung tablet dan jarak kamera agar alas karakter terlihat utuh. Kualitas artistik akhir tetap perlu dinilai PO.

**4. Storyboard.** [Tujuh bagian](../design/LANDING_PAGE_DESIGN.md) bergerak dari kedatangan, penemuan dunia, identitas karakter, tahapan, perayaan, keluarga hingga keberangkatan. Pengunjung dapat melompat antarbagian atau menggulir bebas.

**5. Susunan visual.** Teks Fredoka dan Nunito, ikon, bayangan, warna pulau, panel kaca serta bentuk tombol berasal dari sistem desain. HTML semantik mengatur urutan baca dan tindakan. Langit, awan dan lintasan bintang membingkai pulau. Gambar dan kanvas berbagi ruang tetap.

**6. Komponen.** [LandingPage](../../frontend/src/features/landing/LandingPage.tsx) memegang rute, bahasa, preferensi dan isyarat. Navigation mengelola menu, pengaturan dan informasi. Chapters menyusun peta, gaya, jejak, keluarga, gerbang dan footer. Theatre memindahkan satu kanvas. Scene dan stage memakai mesin bersama. Kamus dan logika pilihan terpisah dari gambar.

## Interaksi yang tersedia

**7. Panggung utama.** Lingkungan menggunakan kembali The First Spark, material, air, portal, partikel, cahaya, bayangan kontak dan bintang hasil ekspor Blender. Variasi publik mengurangi ornamen dan menyatukan garis balon. Panggung studio DEV tetap terpisah.

**8. Pembuka.** Poster tampil selagi aset diambil. Indikator tidak mengarang persentase. Kamera mendekat selama 3,36 detik, sapaan mulai pada detik 1,24 dan pembuka berakhir pada 4,2 detik waktu aktif. Pengunjung dapat melewati pembuka, langsung menekan tombol atau membuka tautan bagian. Penanda kunjungan hanya berlaku per sesi tab.

**9. Lumi.** Satu basis hero-v1, 22 tulang, kendali ekspresi dan Animator dari Phase 04. Pustaka publik dibatasi pada Idle, Wave, Thinking, Outfit dan Cheer. Pakaian lengkap tetap dikenakan. Perubahan tidak dikirim ke server.

**10. Respons karakter.** Kepala dan tatapan mengikuti penunjuk dalam batas kecil. Klik, sentuhan atau tombol keyboard menyapa Lumi. Ada pembatasan sapaan berulang selama 1,3 detik, kedipan, ekspresi penasaran dan kembali ke pose istirahat.

**11. Kamera.** Director menangani komposisi panorama, tubuh penuh dan gerbang. Kamera menyesuaikan rasio layar, menahan rotasi ekstrem dan mengatur ulang komposisi saat panggung berpindah. Tidak ada pengambilalihan gulir.

**12. Lingkungan.** Pohon bergerak pelan. Bintang, balon, permukaan air, percikan dan efek portal mengikuti waktu yang sama. Panggung tidak menjalankan animasi kontinu saat di luar layar, tab tersembunyi, dijeda atau tertutup dialog.

**13. Navigasi.** Tautan bagian memiliki status aktif. Menu sempit memakai dialog native dengan peredupan, penguncian gulir, Escape, pengembalian fokus dan alternatif tanpa blur. Pengaturan menyediakan pilihan kualitas, jeda, pengurangan gerakan dan suara.

**14. Enam dunia.** Color Kingdom, Number Island, Alphabet Forest, Math Mountain, Coding City dan Logic Land menggunakan enam diorama orisinal. Memilih pulau memperbarui aksen, gambar dan contoh aktivitas dalam wilayah pengumuman. Permainan dijelaskan sebagai rancangan.

**15. Gaya Lumi.** Orbit, Komet dan Bloom menyediakan titik awal. Pengunjung dapat mengganti kulit, rambut, warna rambut, pakaian, warna mata dan aksesori lalu memutar karakter per 45 derajat. Tanpa WebGL tersedia tiga contoh gambar. Tidak ada editor atau penyimpanan profil produksi.

**16. Jejak dan perayaan.** Lima simpul menjelaskan rencana perjalanan. Contoh bintang dan animasi perayaan memberi tanggapan atas tindakan pengguna. Tidak ada saldo, skor, peringkat atau progres anak.

**17. Orang tua.** Pertanyaan yang dapat dibuka membahas pendekatan belajar, rencana profil terpisah dan privasi. Dua contoh Lumi hanya ilustrasi. Footer memuat tautan aktif, bahasa, aksesibilitas dan ringkasan perilaku data halaman.

**18. Ajakan utama.** Mulai Petualangan di dua lokasi dan Masuk mengarah ke `/masuk`. Rute UI ini dipilih karena belum ada rute masuk frontend. Dialog menjelaskan bahwa masuk belum tersedia, lalu menawarkan kembali. Jelajahi Dunia menuju `#worlds`. Tidak ada permintaan OAuth, pembuatan sesi atau pengalihan palsu. [Kontrak API mendatang](../architecture/API_SPECIFICATION.md) tetap terpisah.

**19. Bahasa.** Indonesia sebagai awal dan Inggris sebagai pilihan. [Kamus](../../frontend/src/features/landing/copy.ts) mengatur isi, label kontrol dan keterangan. Judul, deskripsi, bahasa HTML dan locale Open Graph mengikuti pilihan. Nama dunia tetap sama.

**20. Audio.** Audio Spatial dimuat saat pengguna mengaktifkan suara. Air, angin dan isyarat berasal dari sintesis lokal. Suara meredup ketika tab tersembunyi atau dialog terbuka. Kegagalan menampilkan pemberitahuan yang bisa ditutup. Belum ada penilaian akustik pada pengeras suara perangkat sasaran.

**21. Responsif.** Kedua bahasa diuji pada 2560 × 1440, 1920 × 1080, 1440 × 900, 1366 × 768, 1024 × 768, 768 × 1024, 390 × 844, 844 × 390 dan 320 × 640. Tidak ada gulir horizontal dokumen pada matriks ini. Potret menyusun ulang judul, tombol dan karakter. Lanskap pendek memakai komposisi berdampingan. Konten lanjutan tetap dapat digulir.

**22. Grafis adaptif.** Kualitas awal mempertimbangkan jumlah inti, tipe penunjuk dan DPR. LOD, skala render, antialias, bayangan dan jumlah partikel mengikuti profil. Otomatis dapat turun setelah empat sampel buruk, dengan jeda 12 detik antartingkat. Pada Rendah, empat laporan berturut-turut di bawah 12 FPS memicu gambar cadangan. Sampel aktual tidak mengalami perlambatan berkelanjutan ini.

**23. Tanpa WebGL.** Pemeriksaan kemampuan, kegagalan pemuatan, batas 18 detik, galat shader dan kehilangan konteks dapat mengaktifkan poster serta tombol coba lagi. Uji browser memaksa WebGL mati, klip rusak dan hilang konteks. Gangguan shader perangkat keras tertentu belum direproduksi.

## Validasi

**24. Aksesibilitas.** Uji axe dengan tag wcag2a, wcag2aa, wcag21aa dan wcag22aa tidak menemukan pelanggaran pada sampel beranda, menu dan alternatif Inggris. Pemeriksaan terpisah meliputi Tab, Enter, Escape, fokus, mode diam dan sentuhan. Pembaca layar serta uji pendampingan keluarga belum diperiksa langsung.

**25. SEO.** Judul, deskripsi, Open Graph, [gambar sosial](../../frontend/public/adventure/social.jpg), ikon, manifest, bahasa dan robots.txt tersedia. Development memakai noindex. Belum ada domain resmi untuk canonical atau URL sosial absolut. Isi dirender oleh React dan dapat dibaca tanpa WebGL. Perayap tanpa JavaScript hanya mendapat metadata awal.

**26. Privasi.** Hanya bahasa, kualitas serta mode gerak yang dapat tersimpan lokal, ditambah penanda sesi tab. Tidak ada identitas, foto, kamera, mikrofon, pelacakan eksternal atau API pada alur publik yang diuji. Akses orang tua tetap tertutup. Uji API regresi terpisah membaca database development yang sudah dikonfigurasi. Tidak ada migrasi atau perubahan data.

**27. Aset.** [Pipeline](../engine/ASSET_PIPELINE.md) memisahkan katalog publik 12 modul × 3 tingkat, dua GLB bersama, WebP dan JPEG sosial dari seluruh laboratorium. Pemuatan awal Orbit memilih lima modul, satu paket gerak dan bintang. Nama berkas, ukuran dan hash diverifikasi. Kamera serta poster memakai panggung asli.

**28. Performa.** [Sepuluh kondisi dan ukuran paket](../standards/PERFORMANCE_BUDGET.md) diukur dari build produksi lokal pada Apple M1 dengan Chrome. Desktop otomatis 60,01 FPS, emulasi ponsel 59,98 FPS. Simulasi N1 menampilkan tombol dalam DOM pada 533 ms, LCP 584 ms dan frame pertama 2.296 ms. Waktu Event Timing terlama dari klik sampel 112 ms. Angka ini tidak mengukur INP pengguna nyata.

Tiga audit Lighthouse 13.9.0 menggunakan simulasi seluler bawaan melalui loopback, RTT 150 ms, 1.638,4 Kbit/s dan perlambatan CPU 4×. Seluruh audit memperoleh 100 untuk aksesibilitas, praktik terbaik dan SEO. Skor tersebut terbatas pada aturan otomatis. Hasil kinerja berikut memperlihatkan variasi yang tidak terlihat pada pengukuran Chrome tanpa simulasi Lighthouse.

| Pengujian | Performa | FCP | LCP | Total waktu terblokir | CLS |
|---|---:|---:|---:|---:|---:|
| [1](../../.local/phase05/lighthouse-1.json) | 54 | 2.777 ms | 2.968 ms | 7.467 ms | 0 |
| [2](../../.local/phase05/lighthouse-2.json) | 91 | 912 ms | 2.112 ms | 344 ms | 0 |
| [3](../../.local/phase05/lighthouse-3.json) | 89 | 2.144 ms | 2.653 ms | 261 ms | 0 |

Median performa 89 dan median LCP 2,653 detik. Hanya 1 dari 3 pengamatan mencapai sasaran LCP 2,5 detik. Pada pengamatan pertama, Lighthouse mencatat satu tugas sekitar 7,26 detik yang tidak dapat dikaitkan dengan sumber spesifik. Penyebabnya belum terisolasi. Semua pengukuran memenuhi sasaran CLS ≤0,1. Sasaran INP ≤200 ms memerlukan data pengguna sesungguhnya.

**29. Pelepasan sumber daya.** Sepuluh siklus kehilangan konteks berakhir dengan nol kanvas terpasang dan nol referensi pada rak aset. Sebelum setiap pelepasan, jumlah geometri dan tekstur tetap 58 dan 18 pada mode diam. Ini bukti siklus pendek. Belum ada profil kebocoran heap atau VRAM jangka panjang.

**30. Pengujian otomatis.** Pemeriksaan tipe, lint frontend, lint 65 berkas PHP melalui PHP 8.4 dan build lulus. Hasil akhir mencakup 4 pengujian produksi, 52 Vitest, 5 PHPUnit dengan 23 asersi, 6 uji HTTP termasuk MariaDB baca-saja dan **29 dari 29 skenario browser nonvisual lulus**. Tujuh skenario menguji beranda. Pada percobaan sebelumnya, klik Lewati animasi di studio lama kehabisan waktu saat tombol masih bergerak hingga menghilang. Pengulangan terpisah lulus tiga kali dan rangkaian lengkap berikutnya lulus tanpa mengubah tes tersebut. Menjalankan ulang pemeriksaan lengkap memerlukan akses ke DB development. Tes khusus beranda dapat berjalan tanpa DB.

**31. Regresi visual.** Seluruh 28 skenario visual lulus dengan pembaruan otomatis dimatikan, termasuk 25 skenario sebelumnya dan 3 skenario beranda. Dua belas PNG baru menggunakan gerak terbatas, kualitas tetap dan aset yang selesai didekode. Perubahan acuan beranda mengikuti perbaikan bidang kamera, detail Rendah dan resolusi poster. Acuan lama untuk studio tidak berubah.

**32. Tangkapan layar.** Gambar berikut berasal dari Chrome. Kualitas dan gerakan ditetapkan untuk perbandingan yang konsisten.

| Bagian | Bukti lokal |
|---|---|
| Kedatangan | [Pemuatan awal](../../.local/phase05/loading.png) · [Sapaan bergerak](../../.local/phase05/film-wave.png) · [Desktop gerak terbatas](../../frontend/tests/visual/landing-hero.png) |
| Navigasi | [Header](../../frontend/tests/visual/landing-nav.png) · [Menu seluler](../../frontend/tests/visual/landing-menu.png) |
| Eksplorasi | [Enam dunia](../../frontend/tests/visual/landing-worlds.png) · [Panggung Lumi](../../frontend/tests/visual/landing-lumi.png) |
| Tahapan | [Jejak](../../frontend/tests/visual/landing-journey.png) · [Perayaan](../../frontend/tests/visual/landing-stars.png) |
| Keluarga | [Informasi orang tua](../../frontend/tests/visual/landing-parents.png) · [Gerbang senja](../../frontend/tests/visual/landing-adventure.png) · [Footer](../../frontend/tests/visual/landing-footer.png) |
| Variasi | [Ponsel kualitas rendah](../../frontend/tests/visual/landing-mobile.png) · [Tanpa WebGL](../../frontend/tests/visual/landing-fallback.png) · [Inggris](../../.local/phase05/en.png) · [Informasi masuk](../../.local/phase05/sign.png) |

**33. Rekaman.** [Tur Chrome 1280 × 800, MP4 H.264, 30 detik](../../.local/phase05/Luminova-Phase-05.mp4). Rekaman tanpa suara mencakup pembuka, Coding City, gaya Lumi, tahapan, perayaan, orang tua dan gerbang akhir. Pemutaran ulang mencapai akhir. Rekaman, hasil JSON dan gambar tambahan di `.local` hanya tersedia di mesin pengujian dan tidak masuk Git.

**34. URL lokal.** [Beranda](http://127.0.0.1:5173/) · [Enam dunia](http://127.0.0.1:5173/#worlds) · [Lumi](http://127.0.0.1:5173/#lumi) · [Informasi masuk](http://127.0.0.1:5173/masuk). Jalankan `npm run dev` dari root bila layanan berhenti.

## Lingkup dan keputusan

**35. Berkas.** Penambahan utama di [fitur beranda](../../frontend/src/features/landing/), [paket publik](../../frontend/public/adventure/), [generator rig](../../asset-pipeline/scripts/landing.py), [diorama](../../asset-pipeline/scripts/landmarks.py), [konversi](../../scripts/worlds.mjs), [pembuatan poster](../../frontend/tests/landing-posters.mjs), [pengujian](../../frontend/tests/landing.spec.ts), [visual](../../frontend/tests/landing.visual.ts), [benchmark](../../frontend/tests/landing-benchmark.mjs) dan [storyboard](../design/LANDING_PAGE_DESIGN.md). Perubahan integrasi mencakup App, brandPlugin, Overlay, pemuatan karakter, aktor, garden, spark, profil render, pemilihan klip Blender, tes diagnostik, tes produksi, skrip root dan panduan proyek. Tidak ada perubahan backend, lockfile, roadmap atau konfigurasi global.

**36. Dependensi.** Tidak ada pustaka baru pada runtime atau manifest proyek. Lighthouse 13.9.0 dijalankan terpisah. Paket dan cache sementara sudah dibersihkan setelah laporan disimpan. Blender, cwebp, Playwright dan Chrome memakai instalasi lokal.

**37. Batas.** Uji perangkat fisik, browser di luar Chrome, pembaca layar, penggunaan jangka panjang dan keseluruhan kombinasi deformasi karakter masih terbuka. Pengumpulan metrik lapangan belum dilakukan.

**38. Risiko.** Hasil pemuatan pertama sensitif terhadap perangkat dan beban mesin. Dua bagian JS mentah melampaui peringatan 500 kB Vite. Ponsel dengan detail rendah memperlihatkan tepi siluet lebih kasar. Lingkungan tanpa Web Crypto yang aman dapat beralih ke gambar statis ketika verifikasi GLB tidak tersedia.

**39. Penghambat.** Tidak ada penghambat untuk pratinjau lokal. Kesiapan rilis memerlukan uji performa perangkat sasaran, domain resmi, kebijakan privasi dan syarat penggunaan yang disetujui, serta keputusan tentang hak akses dan rute masuk sesungguhnya.

**40. Asumsi.** Bahasa awal Indonesia, suara mati, beranda tersedia untuk tamu, pilihan penampilan bersifat sementara dan `/masuk` menjadi titik informasi. Semua tahapan dan hadiah sebatas ilustrasi.

**41. Keputusan PO.** Tinjau arah seni serta naskah dua bahasa, tetapkan perangkat minimum dan domain, sahkan materi hukum serta tujuan autentikasi. Pembukaan fase berikutnya membutuhkan persetujuan terpisah.

**42. Daftar penerimaan.**

- [x] Halaman publik, identitas orisinal, sistem desain, renderer, Animator dan karakter bersama.
- [x] Pembuka dapat dilewati, tombol langsung aktif, pulau 3D hidup, sapaan, ekspresi dan kontrol Lumi.
- [x] Navigasi, dialog, peredupan, enam dunia, pratinjau gaya, tahapan, perayaan, orang tua dan gerbang.
- [x] ID/EN, suara opsional, sembilan viewport, gerak terbatas, keyboard, gambar cadangan dan profil otomatis.
- [x] Paket terbatas, validasi integritas, pelepasan sumber daya, metadata, batas akses dan dokumentasi.
- [x] Lint, pemeriksaan tipe, build, pengujian otomatis, 12 gambar acuan baru, 28 skenario visual, rekaman serta benchmark lokal.
- [ ] Penerimaan akhir performa seluler dan tinjauan seni PO sebelum rilis.

**43. Tindak lanjut.** Ulangi pemuatan dingin dan pengujian termal pada perangkat sasaran. Periksa puncak waktu pemblokiran, detail siluet dan perubahan pakaian bersama PO. Pertahankan batas Phase 05 sampai ada keputusan baru.
