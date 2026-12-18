# Aksesibilitas dan pendampingan

Target evaluasi adalah [WCAG 2.2 tingkat AA](https://www.w3.org/TR/WCAG22/) untuk antarmuka dan jalur tugas web, ditambah uji perkembangan dan motorik anak. Target belum membuktikan kesesuaian. Prioritaskan anak prabaca, pengguna keyboard, keterbatasan motorik, penglihatan dan pendengaran.

| Kebutuhan | Aturan proyek | Bukti yang diminta |
|---|---|---|
| Sentuhan | Target anak minimal 56 × 56 CSS px, orang tua 44 × 44, jarak awal 8 px. Hit area tidak tumpang tindih | Uji tangan kecil, salah sentuh, scroll dan pembatalan pointer |
| Keyboard | Semua aksi tersedia lewat Tab, Shift+Tab, Enter/Space, panah sesuai widget dan Escape bila aman. Sediakan alternatif drag, pinch dan gesture serentak | Selesaikan stage, putar avatar, atur audio dan keluar tanpa mouse |
| Fokus | Urutan sesuai makna, indikator jelas, fokus tidak tertutup sticky HUD, kembali ke pemicu saat modal tutup | Navigasi maju dan mundur saat loading, zoom dan perubahan route |
| Pembaca layar | DOM semantik setara canvas, nama dan status kontrol, bahasa id, heading berurutan, live region singkat | VoiceOver dan TalkBack mengumumkan tujuan, perubahan penting dan hasil sekali |
| Kontras | Teks biasa ≥4,5:1, teks besar ≥3:1, indikator dan komponen bermakna ≥3:1 dengan warna bersebelahan | Ukur hasil akhir di atas glass, poster, scene dan fallback. Jangan bulatkan nilai gagal menjadi lulus |
| Warna dan audio | Gabungkan simbol, bentuk, label, demo visual dan narasi yang dapat diulang. Mute dan volume terpisah | Selesaikan jalur alternatif tanpa suara dan tanpa mengandalkan warna saja |
| Gerak | Ikuti prefers-reduced-motion dan preferensi lebih ketat per profil. Matikan parallax, shake, flashing, auto-pan dan dekorasi kontinu. Sediakan jeda dan lewati | Ganti preferensi saat efek berjalan. Hasil tetap muncul tanpa animasi |
| Waktu dan bahasa | Satu kata kerja per instruksi, tanpa penalti waktu atau tuntutan membaca cepat. Beri tanda istirahat ramah dan checkpoint | Anak dapat minta contoh, berhenti dan kembali tanpa kehilangan capaian |
| Reflow | Dukung zoom teks 200%, uji lebar 320 CSS px, portrait, landscape, safe area dan kontras paksa | Tidak ada aksi terpotong, teks bertumpuk atau kebutuhan scroll dua arah pada kontrol dan bacaan |

Untuk tugas yang sengaja mengukur warna atau suara, jelaskan tujuan varian yang dapat diakses. Jangan menyamakan keberhasilan memakai simbol dengan pengenalan warna murni. Berikan jalur berpartisipasi yang tetap memberi progres dan penghargaan layak. Validasi perubahan rubrik bersama pendidik.

Gunakan [komponen](../design/COMPONENT_LIBRARY.md) dan [metode pengujian](TESTING_STRATEGY.md). Audit otomatis membantu menemukan masalah markup. Lakukan juga review manual dan pendampingan yang telah memperoleh izin.

## Bukti Phase 02

Acuan [dialog modal WAI](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) diterapkan melalui dialog native dan siklus Tab dua arah. Setelah penelusuran di Chrome, batas fokus eksplisit ditambahkan agar tombol Tab terakhir tidak berpindah ke toolbar. Perbaikan lain mencakup kontras hover pada kategori terpilih dan posisi tooltip di tepi kanan. Coba tekan Escape untuk menutup. Fokus kembali ke pemicu yang masih ada.

[Suite studio](../../frontend/tests/studio.spec.ts) memeriksa axe pada enam kelompok, drawer, tiga latar bahan, lab, indeks dan sepuluh komposisi. Tidak ada pelanggaran terdeteksi pada aturan A dan AA yang dijalankan. Pengujian juga mengecek Tab, panah, Escape, tombol sentuh, 56 px untuk tombol anak utama pada HUD, tahap dan pilihan jawaban, zoom Chrome 200%, preferensi sistem, mode Minimal dan fallback grafis. Tujuh ukuran acuan serta pemeriksaan tambahan 320 CSS px tidak menunjukkan overflow pada kontrol dan bidang yang diukur. Kombinasi gerak, hover, screen reader, bahasa dan perangkat belum seluruhnya dicakup axe.

Kristal 3D bersifat dekoratif. Figcaption menyampaikan mode, warna dan sudut. Tombol putar tetap tersedia tanpa WebGL. Untuk aktivitas produksi, sediakan representasi DOM dengan tujuan, urutan, pilihan, hasil dan bantuan setara. Ulangi dengan VoiceOver, TalkBack, pengguna keyboard, pendamping dan anak melalui prosedur berizin. Tidak ada klaim kesesuaian WCAG menyeluruh atau validasi untuk anak usia tiga tahun.

## Lumi · pratinjau DEV

Gunakan Tab dan Enter untuk tombol kategori. Tombol putar dan zoom menggantikan kebutuhan drag atau cubit. Pilihan aktif menyertakan label, centang dan aria-pressed. Figcaption memberi alternatif nama aset, klip dan sudut. Dialog mengunci interaksi panggung. Jika WebGL 2 atau GLB gagal tersedia, tampilkan pratinjau dasar, pesan dan Coba lagi. Tanpa WebGL, kontrol JSON tetap tersedia. Mode gerak sistem dihormati. Audio awal nonaktif dan membutuhkan gestur.

Uji axe mencakup aturan WCAG 2 A/AA, 2.1 A/AA dan 2.2 AA pada layar utama empat rute. Lingkup uji tidak setara audit pembaca layar, audit seluruh kombinasi overlay atau uji perangkat fisik. [Bukti](../management/PHASE_04_REPORT.md).

## Beranda

Gunakan Tab lalu Enter untuk menuju bagian utama. Navigasi fragmen, peta, pengubah gaya dan dialog bisa dioperasikan lewat keyboard. Teks hidup menjelaskan pilihan dan perayaan. Status suara, tombol jeda dan pengurangan gerak tersedia tanpa interaksi dengan kanvas. Sediakan poster, alternatif teks dan kontrol coba lagi. Verifikasi kontras, fokus, bahasa dan [batas audit otomatis](../management/PHASE_05_REPORT.md) bersama uji pembaca layar manual sebelum rilis.
