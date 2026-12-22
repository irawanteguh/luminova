# Template permainan

## Math Mountain · Battle

Dua profil berbeda dari satu keluarga bermain di layar yang sama. Profil aktif menempati papan biru. Pilih salah satu dari 20 level, lawan merah, 3, 5 atau 7 ronde serta 5, 10 atau 15 soal per pemain per ronde. Jika hanya ada satu profil, halaman mengarahkan orang tua ke Ruang Keluarga.

Kedua papan mendapat soal identik. Setiap pemain mencocokkan lima pasang sekaligus. Garis benar bertahan sampai papan itu selesai. Tiga set per level bergiliran, sehingga soal dapat muncul kembali pada ronde lain. Timer opsional mulai dalam keadaan mati dan memberi 1 menit per 5 soal jika diaktifkan.

Pemain pertama yang selesai memenangkan ronde. Jika waktu habis, pemain dengan pasangan benar terbanyak menang. Ronde seri tidak menambah kemenangan. Semua ronde dimainkan dan kemenangan terbanyak menentukan hasil akhir, termasuk kemungkinan seri. [Sesi Battle](../architecture/API_SPECIFICATION.md) tidak memberikan bintang atau membuka level Single.

Mode Berhadapan mengarahkan dua papan beserta karakter dan skor ke sisi layar masing-masing. Mode Berdampingan menampilkan keduanya dari satu arah. Menu titik tiga memuat suara, pengaturan, akses orang tua dan pilihan kembali ke peta level. Timer tetap berjalan saat menu dibuka.

Saat server mengirim status `done`, kamera membingkai kedua karakter dari kepala hingga sepatu. Hanya tombol transparan Peta level dan Main kembali yang tampil di bawah karakter. Skor akhir tetap tersedia untuk pembaca layar. Jumlah ronde yang dimenangkan menentukan ekspresi kedua karakter. Pemenang bersorak bersama bintang. Pemain lain menunduk sebentar lalu tersenyum dan melambaikan tangan. Saat seri keduanya tersenyum. Mode gerakan terbatas menggunakan pose statis. Tanpa WebGL, hasil dan pilihan main ulang tetap tersedia.

## Math Mountain · Single

Server menyimpan salah per kartu dan pasangan sah dalam attempts.math_state. Salah kedua pada kartu yang sama mengganti soal serta pilihan jawabannya dan menampilkan petunjuk sesuai topik. Refresh memulihkan soal, petunjuk dan pasangan. Level terbuka dari checkpoint. Bintang level memerlukan dua babak tanpa kesalahan atau petunjuk dalam satu permainan. Level yang sudah terbuka dapat diulang.

[Peta](../../config/math-single.json) memuat 20 topik ID/EN. [Bank soal server](../../backend/app/Learning/math-cards.json) berisi sepuluh soal unik per level. [Evaluator](../../backend/app/Learning/MathSingle.php) mengacak dua kolom secara terpisah untuk setiap babak lima pasangan. Jawaban bernilai sama dipisahkan antarbabak agar hanya ada satu pasangan benar. Level 14 memuat sembilan pola penjumlahan dan contoh kali tiga dari brief. Level 19 mencocokkan ekspresi senilai. Level 20 memakai lebih besar, lebih kecil dan sama dengan.

[Papan](../../frontend/src/features/adventure/MathSingle.tsx) menerima klik, sentuhan atau keyboard dari salah satu kolom. Garis putus-putus muncul segera saat dua kartu dipilih. Pemain tetap bisa memilih kartu lain. Klien mengirim pilihan satu per satu sesuai revisi sesi. Garis benar tetap terlihat sampai ganti babak dan hanya garis salah yang dilepas. Lima pasangan benar memicu babak berikutnya. Dua babak membuka satu bintang di peta dan level selanjutnya. Latihan mencakup kedua babak tanpa hadiah ganda. [Panggung Three.js](../../frontend/src/features/adventure/mathScene.ts) memakai StageCanvas dan karakter yang sama dengan peta. Kartu tetap dapat dipilih tanpa WebGL. Narasi kartu memakai suara lokal jika tersedia dan diaktifkan. Mode gerak terbatas mempertahankan tanda centang dan garis pasangan.

Uji dengan `npm --prefix frontend run e2e -- math-single.spec.ts` setelah server lokal berjalan. Tes memakai profil sintetis Luna. Uji evaluator berada di `FamilyTest::testMathSingleRoundsAndPractice`.

## RoboRules · Phase 11A

Saat Bantuan aktif, simulasi lokal menggambar jalur perintah yang disusun pemain hingga langkah terakhir yang dapat ditempuh. Panah bergerak mengikuti arah perjalanan dan diam dalam mode gerak terbatas. Tanpa WebGL, petak jalur ditandai warna. Penyuntingan tidak mengirim percobaan ke server.

Peta menampilkan 20 [miniatur](ASSET_PIPELINE.md) tanpa paginasi. Urutan baca tetap 1–20, dengan lima kolom pada layar lebar dan dua kolom hingga 720 piksel. Garis penuh menandai jalur yang ditempuh, bintang untuk level selesai, ikon main untuk level aktif dan gembok untuk level terkunci. Hover tidak mengubah tampilan. Pilihan dan pemulihan sesi tetap mengikuti progres dari server.

[Konfigurasi](../../config/robo-rules.json) memuat baris dan kolom 0–9, sel 10 × baris + kolom. R awal, * tujuan, X tembok, C peti, H lubang, B/O/G sensor, S tombol dan D gerbang. links memberi id unik, button dan gate. Saat bermain s dan d menandai pasangan aktif, = jembatan. Peti hanya masuk sel kosong atau lubang. Dorongan memindahkan Lumi ke posisi lama peti.

[Interpreter](../../frontend/src/features/adventure/robo.ts) dan [evaluator](../../backend/app/Learning/RoboRules.php) memeriksa semua blok sebelum menjalankan program. M maju, L/R putar kiri/kanan, P dorong dan A aktifkan masing-masing memakai satu langkah. B/O/G memeriksa warna saat ini, S tombol saat ini dan C peti di depan. Kondisi salah melewati isi. x1 hingga x12 mengulang isi. Setiap struktur harus berisi instruksi dan ditutup end. Dalam allowed, B:R berarti belok kanan tersedia di dalam Jika B. Aksi bebas juga dapat dipakai di dalam struktur.

Batas statis menghitung semua pembuka dan aksi, maksimal 64. Penutup bebas biaya. Maksimal dua pengulangan bersarang dan 512 evaluasi dinamis termasuk pemeriksaan kondisi. Bintang mengakhiri eksekusi. Jika Lumi mencapai bintang sambil menghadap keluar papan, aksi berikutnya diperiksa setelah pengulangan dan kondisi. Maju ke luar menghasilkan edge meski batas langkah sudah tercapai. Akhir program atau aksi lain tetap menang. Solusi acuan hanya untuk pengujian.

## Puzzle visual Phase 11 (arsip robot-1)

[Puzzle](../../backend/app/Learning/Puzzle.php) menjalankan shape-1 dan pattern-1. Versi robot-1 sudah ditarik. Konfigurasi di [Stage](../../backend/app/Learning/Stage.php). Prompt dan bantuan dua bahasa di [PuzzlePanel](../../frontend/src/features/adventure/PuzzlePanel.tsx). Model menerima petunjuk publik, tanpa aturan penilaian.

Server mengirim kind, cue, slots, options dan bila perlu period atau draft. Klien mengirim answer.pieces berupa daftar ID opsi berurutan. Generator memakai seed sesi dan ordinal. Validasi mencoba maksimum 4³ susunan. Daftar bersarang, ID asing dan panjang keliru ditolak. Hasil berasal dari referensi, bukan posisi acak pilihan.

Robot bergerak pada grid 3×3 mulai sel 6. Instruksi right, up, down, left dibatasi tiga langkah. Lintasan harus mengikuti semua sel yang ditandai. Tidak ada evaluasi kode pemain. Pola memakai dua pengulangan lengkap dan satu kelompok kurang satu ubin. Generator memeriksa konsistensi periode. Pemain memilih anggota berikutnya sesuai periode itu.

## Preschool

Kebun Lentera, Dermaga Buah dan Pohon Berbisik sudah ditarik. Pulau-pulaunya tetap memiliki model peta. Animals memakai generator Piknik Hewan. Satu level terdiri dari lima ronde. Katalog, bank pasangan dan jumlah pilihan dikelola server. Setiap ronde selesai memakai checkpoint dan ledger yang sudah tersedia. Lihat [peta](../game/WORLD_DESIGN.md).

Untuk rilis berikut, daftarkan versi baru pada Stage, pastikan ID dan versi terbit cocok dengan katalog, tentukan template, skill, parameter dan petunjuk. Sediakan presenter ID/EN, alternatif DOM, uji generator dan penolakan versi lama. Jangan mengubah rilis berjalan atau memakai seed untuk menilai anak. Lihat [mesin](LEARNING_ENGINE.md).
