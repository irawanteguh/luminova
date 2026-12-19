# Desain permainan dan Luminova Learning Engine

[Phase 09](../management/PHASE_09_REPORT.md) menjangkau peta, portal dan pratinjau. [Phase 10](../engine/LEARNING_ENGINE.md) menghubungkan pratinjau dengan aktivitas sintetis lengkap dan satu bintang.

Di Luminova Universe, anak membantu lingkungan melalui tindakan sederhana. Lentera yang menyala atau jembatan yang tersusun memperlihatkan makna jawaban. Karakter memberi contoh dan mendampingi. Hindari layar soal beruntun yang terlepas dari lingkungan.

## Loop permainan

**Jelajah → pilih tujuan → lihat contoh → lakukan → amati akibat → coba lagi atau lanjut → kembali ke peta.** Selalu izinkan jeda. Satu interaksi fokus pada satu tujuan. Berikan waktu untuk mengamati dan mengulang tanpa batas waktu soal. Kontrol durasi oleh orang tua berada di luar penilaian.

## Kontrak engine berbasis data

| Bagian | Tanggung jawab | Keluaran |
|---|---|---|
| Catalog | Menyaring versi kurikulum, skill, dunia, stage, prasyarat dan locale terbit | Entri yang boleh dibuka dan alasan kunci |
| Generator server | Mengembangkan konfigurasi level dan seed dengan generator terversi | Challenge internal dengan solusi dan proyeksi publik tanpa jawaban |
| Registry template | Memetakan template dan revisi ke validator, renderer, padanan DOM, evaluator serta format hint | Hanya kombinasi yang didaftarkan dan telah diuji |
| Runtime klien | State machine, input terurut, permintaan bantuan, penyajian dan pemulihan | Intent semantik. Koordinat mentah tidak diperlukan server |
| Evaluator server | Memvalidasi pilihan, kepemilikan, versi, urutan dan status soal | outcome `correct` atau `retry` dan flag `assisted` terpisah |
| Progress dan reward | Memperbarui checkpoint, bukti minimal dan hibah secara atomik | Snapshot untuk HUD, peta dan ringkasan orang tua |

Tahap baru dengan mekanik sama hanya menambah data tervalidasi. Template baru perlu kontrak, evaluator, aset, fallback, aksesibilitas serta test fixture. Konfigurasi tidak boleh berisi kode, URL bebas, HTML atau query. Validasi ukuran, rentang, referensi aset, locale, jumlah solusi, keberadaan hint dan prasyarat sebelum publikasi.

## Pustaka interaksi yang direncanakan

| Template | Intent dan kriteria | Padanan input atau bantuan |
|---|---|---|
| matching, drag and drop | Hubungkan pasangan yang sesuai rubrik, verifikasi kedua ID | Pilih benda lalu pilih tujuan, contoh satu hubungan |
| memory cards | Buka dua kartu berbeda untuk menemukan pasangan | Grid keyboard dan penamaan posisi, tanpa skor kecepatan |
| object counting | Tandai objek sekali dan pilih jumlah | Daftar fokus berurutan dan suara hitung opsional |
| color mixing | Pilih dua bahan pada model campuran yang disetujui | Preview bahan, resep ilustratif, ulangi eksperimen |
| letter tracing | Urutan checkpoint pada pola, toleransi motorik tervalidasi | Pilih segmen berurutan. Bedakan latihan bentuk dari bukti menulis |
| puzzle, sorting | Susun bagian atau kelompokkan berdasarkan aturan | Pindah dengan tombol, batal, tempatkan ulang |
| robot maze, visual coding blocks | Jalankan daftar instruksi terbatas untuk mencapai tujuan | Tombol urut, langkah tunggal, visualisasi kesalahan, reset |

**Batas Coding City.** Serialisasi blok ke opcode allowlist. Validasi tipe, kedalaman, panjang, batas iterasi dan jumlah langkah total. Tolak referensi eksternal. Interpreter deterministik boleh dihentikan dan di-reset. Jangan menjalankan JavaScript buatan pemain. Evaluator server mereproduksi aksi dalam batas yang sama.

## Satu jejak aksi

Pada Kebun Lentera, anak melihat tudung lentera dan dua cahaya. Ia dapat menyeret atau memilih salah satu lalu mengetuk lentera. API menerima ID opsi. Jika belum sesuai, cahaya kembali dan contoh tersedia. Jika tepat, lentera menyala, narasi menyebutkan hubungan, lalu fokus pindah ke level berikutnya. Lihat [aturan stage](STAGE_PROGRESSION.md) untuk otoritas hasil dan [dunia](WORLD_DESIGN.md) untuk perluasan.
