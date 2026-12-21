# Template permainan

## RoboRules · Phase 11A

Peta menampilkan 20 [miniatur](ASSET_PIPELINE.md) tanpa paginasi. Urutan baca tetap 1–20, dengan lima kolom pada layar lebar dan dua kolom hingga 720 piksel. Garis penuh menandai jalur yang ditempuh, bintang untuk level selesai, ikon main untuk level aktif dan gembok untuk level terkunci. Hover tidak mengubah tampilan. Pilihan dan pemulihan sesi tetap mengikuti progres dari server.

[Konfigurasi](../../config/robo-rules.json) memuat baris dan kolom 0–9, sel 10 × baris + kolom. R awal, * tujuan, X tembok, C peti, H lubang, B/O/G sensor, S tombol dan D gerbang. links memberi id unik, button dan gate. Saat bermain s dan d menandai pasangan aktif, = jembatan. Peti hanya masuk sel kosong atau lubang. Dorongan memindahkan Lumi ke posisi lama peti.

[Interpreter](../../frontend/src/features/adventure/robo.ts) dan [evaluator](../../backend/app/Learning/RoboRules.php) memeriksa semua blok sebelum menjalankan program. M maju, L/R putar kiri/kanan, P dorong dan A aktifkan masing-masing memakai satu langkah. B/O/G memeriksa warna saat ini, S tombol saat ini dan C peti di depan. Kondisi salah melewati isi. x1 hingga x12 mengulang isi. Setiap struktur harus berisi instruksi dan ditutup end. Dalam allowed, B:R berarti belok kanan tersedia di dalam Jika B. Aksi bebas juga dapat dipakai di dalam struktur.

Batas statis menghitung semua pembuka dan aksi, maksimal 64. Penutup bebas biaya. Maksimal dua pengulangan bersarang dan 512 evaluasi dinamis termasuk pemeriksaan kondisi. Bintang mengakhiri eksekusi. Jika Lumi mencapai bintang sambil menghadap keluar papan, aksi berikutnya diperiksa setelah pengulangan dan kondisi. Maju ke luar menghasilkan edge meski batas langkah sudah tercapai. Akhir program atau aksi lain tetap menang. Solusi acuan hanya untuk pengujian.

## Puzzle visual Phase 11 (arsip robot-1)

[Puzzle](../../backend/app/Learning/Puzzle.php) mendukung count-1, letter-1, shape-1, robot-1 dan pattern-1. Konfigurasi di [Stage](../../backend/app/Learning/Stage.php). Prompt dan bantuan dua bahasa di [PuzzlePanel](../../frontend/src/features/adventure/PuzzlePanel.tsx). Model menerima petunjuk publik, tanpa aturan penilaian.

Server mengirim kind, cue, slots, options dan bila perlu period atau draft. Klien mengirim answer.pieces berupa daftar ID opsi berurutan. Generator memakai seed sesi dan ordinal. Validasi mencoba maksimum 4³ susunan. Daftar bersarang, ID asing dan panjang keliru ditolak. Hasil berasal dari referensi, bukan posisi acak pilihan.

Robot bergerak pada grid 3×3 mulai sel 6. Instruksi right, up, down, left dibatasi tiga langkah. Lintasan harus mengikuti semua sel yang ditandai. Tidak ada evaluasi kode pemain. Pola memakai dua pengulangan lengkap dan satu kelompok kurang satu ubin. Generator memeriksa konsistensi periode. Pemain memilih anggota berikutnya sesuai periode itu.

## Matching Phase 10

[Matching](../../backend/app/Learning/Matching.php) revisi 1 menerima palet referensi unik, jumlah opsi, ordinal dan seed privat. Pengacakan deterministik memilih target yang berbeda pada setiap level. Generator mengambil distraktor tanpa pengembalian dan mengacak posisi. Satu ID opsi mewakili satu referensi. Evaluator hanya menerima satu optionId yang terdaftar.

Rilis `lantern-1` untuk `kebun-lentera` memakai skill `color.match`, dua, dua lalu tiga opsi. Instruksi `match.light` memiliki petunjuk repeat, compare dan example. Demonstrasi hijau dan contoh ungu tidak mengirim attempt. Mode color memakai warna dan label verbal. Mode symbol menambahkan hati, wajik dan bintang. Kesetaraan pedagogis belum diverifikasi.

Untuk rilis berikut, daftarkan versi baru pada Stage, pastikan ID dan versi terbit cocok dengan katalog, tentukan template, skill, parameter dan petunjuk. Sediakan presenter ID/EN, alternatif DOM, uji generator dan penolakan versi lama. Jangan mengubah rilis berjalan atau memakai seed untuk menilai anak. Lihat [mesin](LEARNING_ENGINE.md).
