# Peta Petualangan dan Preschool

Peta utama berurutan **Preschool**, **Math Mountain**, **Coding City**, **Logic Land**. [Preschool](http://127.0.0.1:5173/dev/adventure?group=preschool) membuka peta kedua. Color Kingdom, Number Island dan Alphabet Forest tetap terlihat dengan gembok. Animals membuka **Piknik Hewan**, satu permainan dengan 20 level. Tidak ada pembatasan usia baru.

Kedua peta memakai satu carousel dan satu panggung 3D. Balok pastel A, B dan 1 menandai Preschool. Pepohonan, rumpun rumput dan papan jejak kaki menandai Animals. Tombol panah, geser atau keyboard tetap bisa menyorot keempat pulau Preschool. Animals dapat dipilih untuk membuka permainan. Tombol kembali mengembalikan fokus ke Preschool. Untuk memperbarui hanya dua poster ini jalankan `npm run landing:worlds -- preschool animals` saat server DEV aktif.

Kepulauan dihubungkan oleh jalur benih cahaya. Setiap landmark menjelaskan aksi yang akan dilakukan sebelum anak perlu membaca. Semua dunia memakai peta, HUD, gerbang orang tua, rig dan [komponen yang sama](../design/COMPONENT_LIBRARY.md). Aksen mengacu ke token pusat. Urutan berikut adalah hipotesis pengembangan konten.

| Dunia dan aksen | Landmark serta bunyi | Jalur stage dari konkret ke kombinasi |
|---|---|---|
| **Color Kingdom** · coral | Kebun lentera, bunyi lonceng kaca | Temukan warna → pasangkan cahaya → kelompokkan kelopak → campur pigmen simulasi → lengkapi pola bendera |
| **Number Island** · sky | Dermaga perahu, ketukan kayu | Kenali lambang angka → hitung buah → urutkan perahu → bandingkan dua muatan → lanjutkan pola angka |
| **Alphabet Forest** · mint | Pohon huruf, desir daun | Temukan bentuk huruf → dengar fonem → pasangkan bentuk dan bunyi → susun kata bergambar → baca petunjuk sederhana |
| **Math Mountain** · sun | Jembatan batu, gema lembut | Susun bentuk dan geometri → tambah batu → ambil sebagian → buat kelompok setara untuk perkalian → bagi rata → pecahkan masalah jalur |
| **Coding City** · magic | Bengkel robot, bunyi roda | Urutkan aksi → pilih arah → susun algoritme → ulangi dengan loop → pilih aksi bersyarat → temukan dan perbaiki kesalahan → gabungkan blok visual |
| **Logic Land** · peach | Taman labirin, nada marimba | Pasangkan → sortir → ingat posisi → temukan pola → putar dan tempatkan bentuk → rakit puzzle → pecahkan masalah logika |

## Piknik Hewan

Setiap level terdiri dari lima ronde. Seret makanan dari piring ke mangkuk dengan mouse atau sentuhan. Ketuk atau gunakan Enter pada makanan untuk satu hewan. Bila ada beberapa hewan, pilih makanan dan mangkuknya. Seretan yang dibatalkan atau dilepas di luar mangkuk mengembalikan makanan ke piring. Jawaban keliru memberi kesempatan mencoba lagi tanpa timer.

| Level | Petunjuk | Hewan | Piring |
|---|---|---:|---:|
| 1–5 | Makanan utuh dan pilihan kontras | 1 | 4 |
| 6–10 | Potongan makanan | 1 | 4 |
| 11–14 | Makanan utuh dan pengecoh serupa | 1 | 4 |
| 15–17 | Petunjuk kelompok dan identitas dua hewan | 2 | 5 |
| 18–20 | Siluet makanan pada gelembung | 3 | 6 |

Papan layar penuh memakai satu StageCanvas. PicnicCanvas mengatur gerak dan kualitas, picnicScene memproyeksikan posisi kontrol DOM ke kamera ortografis, dan picnicModels membangun lima hewan serta dua belas pilihan. Piring tetap di meja. Model makanan mengikuti penunjuk dan mangkuk tujuan disorot. Adegan menyesuaikan ukuran layar tanpa mengubah pilihan. Mode gerak terbatas hanya menggambar saat ada perubahan. Ilustrasi vektor tetap digunakan untuk gelembung petunjuk dan sebagai cadangan saat WebGL tidak tersedia.

AnimalPicnic melacak satu pointer sampai dilepas, dibatalkan, atau jendela kehilangan fokus. Hilangnya pointer capture atau gerakan terakhir dengan buttons=0 di Chrome macOS tidak membatalkan sajian. Kontrol keyboard dan ketuk memakai pemeriksaan pasangan yang sama. Server menyimpan ronde tuntas dan membuka level berurutan. Ronde yang belum selesai dimulai ulang setelah refresh. Sajian adalah pilihan dalam permainan. Anjing meminta biskuit berbentuk tulang.

## Contoh penerapan ulang template

- **Math Mountain** menampilkan Single serta Battle di DEV. Lihat [aturan kedua mode](../engine/GAME_TEMPLATE.md).
- **Jembatan Bentuk** memakai bentuk dasar, siluet dan susunan tiga batu dari kiri ke kanan.
- **RoboRules** menggantikan Paket untuk Robot pada adventure-11a. Lumi menghadap timur pada papan 10×10. B, O dan G menandai sensor biru, oranye dan hijau. Nomor menghubungkan gerbang dan tombol. Eco Pipeline, Laser Bounce dan Scale Balance hanya informasi. Usia 7–12 memandu konten tanpa batas akses usia. [QA](../management/PHASE_11A_VISUAL_QA.md).
- **Jalan Ubin** memakai sorting dan pola. Terima semua solusi yang memenuhi aturan. Tolak konfigurasi dengan ambiguitas yang tidak dapat dijelaskan.

## Strategi rilis

Ketersediaan mengikuti status pada [katalog](../../config/adventure.json). Penambahan materi berikutnya menunggu tinjauan pendidikan, bahasa dan perangkat. Jangan memberikan skor pembelajaran dari contoh otomatis.
