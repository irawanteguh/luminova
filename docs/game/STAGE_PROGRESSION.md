# Progres, tantangan dan checkpoint

## Progres Preschool

Per 22 Desember 2026, ketiga permainan lama di Preschool sudah ditarik. Progres dan bintang historis dipertahankan. Animals belum mempunyai level, hadiah atau prasyarat.

## Arsip contoh Phase 10

Implementasi sintetis Phase 10 memakai satu stage `kebun-lentera` versi `lantern-1` di Color Kingdom, template `matching` revisi 1, skill `color.match`. Contoh tugas persis satu pasangan per level. Konfigurasi berikut untuk mendemonstrasikan alur, belum menjadi kurikulum final.

| Level | Variasi | Selesai saat |
|---|---|---|
| 1 · Temukan | Contoh non-skor lalu satu lentera dan dua pilihan berjauhan | Anak memilih pasangan yang sesuai |
| 2 · Pindahkan | Target lain, dua pilihan dengan posisi diacak | Pasangan sesuai pada posisi baru |
| 3 · Pilih | Satu target, tiga pilihan yang telah diuji keterbedaannya | Pasangan sesuai dengan distraktor tambahan |

Sediakan label verbal dan jalur simbol yang setara untuk partisipasi. Jika tujuan berubah, bedakan versi rubrik atau mode tugas. Anak tetap boleh menuntaskan stage. Satu contoh otomatis tidak menyelesaikan level. Setelah contoh, minta anak memilih sendiri, dengan bantuan bila perlu.

## Arsip enam dunia Phase 11

Setiap stage memiliki satu versi unik global. Tidak ada prasyarat di enam rilis awal. WorldCatalog memeriksa referensi hilang, ID atau versi ganda dan siklus. Stage menolak versi atau prasyarat yang belum tersedia. Sesi dunia lain perlu dilanjutkan atau ditutup sebelum berpindah. Abandon mempertahankan checkpoint terbaik. Versi lantern-1 tetap sama.

## Status dan aturan server

- Stage **locked** bila versi tidak tersedia atau prasyarat belum selesai, **available** bila dapat dibuka, **in_progress** sesudah dimulai, **completed** setelah semua level wajib berhasil. Mengulang tidak menurunkan capaian tertinggi. World terbuka bila ada stage masuk yang diizinkan. Tolak dependensi siklik dan rilis tanpa titik masuk.
- Sesi dibuat `active`, dapat berpindah ke `paused` lalu kembali aktif. Terminal `completed`, `abandoned` atau `expired`. Hanya evaluator dapat menyatakan selesai. Per profil paling banyak satu sesi aktif atau paused. Switching menutup atau menjeda sesuai batas sesi sebelum melepas konteks.
- Pilih versi terbit saat mulai. Bekukan template, rules, seed dan aset dalam rilis tersebut. Generator menjamin opsi valid, referensi unik, distribusi posisi dan solusi terdefinisi. Simpan seed di server untuk reproduksi, kirim hanya view publik.
- Attempt bernomor per challenge. `retry` mempertahankan challenge dan membuka dukungan. `correct` dengan flag assisted menandai keberhasilan setelah bantuan. Catat hasil per attempt tanpa mengurangi progres. Hanya satu penyelesaian diterima untuk tiap challenge.
- Saat level selesai, simpan ordinal terakhir secara monotonic. Terbitkan challenge berikut atau selesaikan sesi, progres dan hibah dalam transaksi yang sama. Setelah keluar, mulai dari checkpoint terakhir yang diizinkan. Untuk stage selesai boleh ulang dari awal tanpa menghapus data terbaik.
- Ketika versi ditarik karena kesalahan atau keselamatan, hentikan tantangan secara aman, pertahankan progres terdahulu dan tawarkan versi pengganti tervalidasi. Jangan mengonversi nilai lama secara diam-diam.

## Waktu, bantuan dan adaptasi

Waktu aktif berasal dari selisih timestamp server pada event aktivitas atau heartbeat valid, dibatasi per interval untuk mengabaikan jeda koneksi. Hentikan pada pause, tab tersembunyi, idle, akhir atau batas orang tua. Heartbeat berhenti bila tidak ada aktivitas bermakna sesuai kebijakan pendamping. Tampilkan sebagai estimasi waktu aktif, bukan ukuran kemampuan. Pause/resume dan reload tidak mereset batas sesi. Jika habis, kembalikan ke gerbang orang tua sebelum sesi berikutnya.

Bantuan atas permintaan meningkat dari ulangi petunjuk → soroti hubungan → demonstrasikan contoh lain. Jangan otomatis memberi jawaban sebagai bukti mandiri. MVP menawarkan ulangi, contoh, atau lanjut sesuai hasil tugas saat ini. Personalisasi lintas sesi dinonaktifkan. Jika kelak disetujui, engine dapat mengusulkan penyesuaian satu dimensi seperti banyak pilihan berdasarkan rubrik teruji, dengan penjelasan, override pendamping dan opsi reset. Tidak ada hukuman karena menerima bantuan.

Lihat [API sesi](../architecture/API_SPECIFICATION.md), [model transaksi](../architecture/DATABASE_SCHEMA.md) dan [aturan hibah](GAMIFICATION.md).
