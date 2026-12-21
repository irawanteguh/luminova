# Phase 11A · RoboRules

**Phase 11A · IN REVIEW · READY WITH LIMITATIONS**

20 Desember 2026 WIB · main@d424870 · [Izin D40](DECISION_LOG.md) · [QA visual](PHASE_11A_VISUAL_QA.md)

## Hasil yang dapat dicoba

Buka [Coding City](http://127.0.0.1:5173/dev/adventure/luna?world=coding-city) atau [pilihan level Sora](http://127.0.0.1:5173/dev/adventure/sora?world=coding-city&stage=robo-rules). Untuk Level 1, tambahkan sembilan Maju dan Jalankan. Ketuk blok untuk mengedit, menyisipkan, menghapus atau mengurutkan. Pilih penutup untuk menambah isi pengulangan. Reset mempertahankan program. Muat ulang mengambil checkpoint server, draf editor hanya di memori.

- [Katalog](../../config/adventure.json) memuat satu permainan aktif dan tiga kartu informatif di Coding City. Akses baru robot-1 ditolak, sesi terbuka lama kedaluwarsa saat dibaca. Riwayat dan hadiah tetap tersimpan.
- [Konfigurasi](../../config/robo-rules.json) dan [solusi acuan](../../backend/app/Learning/robo-solutions.json) menggunakan 20 denah awal. Pasangan tombol dan gerbang kini punya ID eksplisit. Pembuka IF dan aksi dipisahkan untuk menghitung blok dan mendukung penyuntingan. Penutup gratis.
- Level 18 kini memakai tiga belokan bersensor serta peti di atas jalur menuju parit. Belokan bebas dahulu dapat melewati sensor. Pada Level 20 dua belokan terakhir mendapat sensor O agar tiga putaran kiri tidak dapat menggantikan sensor B. Jalur sempit tetap melewati dua gerbang dan satu jembatan. Level 12 selesai pada aksi ke-31 karena Lumi sudah di bintang sebelum belokan terakhir.
- [Editor](../../frontend/src/features/adventure/RoboEditor.tsx), [simulasi](../../frontend/src/features/adventure/robo.ts), [diorama](../../frontend/src/features/adventure/roboScene.ts) dan [server](../../backend/app/Learning/RoboRules.php) terpisah. [API](../architecture/API_SPECIFICATION.md) memakai learning engine, kontrol waktu, pemeriksaan profil dan ledger yang ada. Latihan hanya untuk level selesai. Satu bintang untuk penyelesaian utama. Tidak ada Coins, XP, nilai mastery atau pembatasan usia.

## Bukti dan batas

- 42 pengujian PHP dengan 1.006 asersi. Termasuk dua profil, sesi pensiun, penolakan start, payload, progres, replay dan latihan.
- 96 pengujian frontend. Perbandingan lintas bahasa untuk 20 solusi memeriksa alasan hasil, sel, arah, langkah dan seluruh isi papan akhir. Kasus tambahan mencakup batas evaluasi, blok, langkah, IF salah, kedalaman, pasangan dan denah tidak sah.
- Lint, TypeScript, build dan empat pengujian produksi lulus. Peringatan Vite untuk StageCanvas 541 kB dan index 568 kB sebelum gzip.
- Hanya SQLite sintetis lokal. Tidak ada migrasi MariaDB aktif, data anak nyata, commit, push atau deployment. D10 dan D11 masih tertunda. Berhenti sebelum Phase 12.

## Pengujian peramban

Chrome menyelesaikan 15 dari 16 skenario pada lintasan gabungan. Skenario desktop yang terhenti ketika filter API berubah lulus saat diuji ulang setelah perbaikan. Cakupan akhir 16 skenario meliputi peta, lima permainan lain, RoboRules, keyboard, sentuhan, pemulihan sesi, latihan, isolasi Luna/Sora, reduced motion dan papan tanpa WebGL. Di desktop Level 1, 12 dan 20 diselesaikan melalui editor, di simulasi ponsel Level 1 melalui sentuhan. Level lainnya menggunakan program acuan melalui klien API di peramban. Lihat [skenario](../../frontend/tests/robo.spec.ts).
