# Peta Petualangan dan Preschool

Peta utama berurutan **Preschool**, **Math Mountain**, **Coding City**, **Logic Land**. [Preschool](http://127.0.0.1:5173/dev/adventure?group=preschool) membuka peta kedua. Color Kingdom, Number Island dan Alphabet Forest tetap terlihat dengan gembok. Animals bertanda **Segera hadir** dan menunggu brief permainan dari Teguh. Tidak ada pembatasan usia baru.

Kedua peta memakai satu carousel dan satu panggung 3D. Balok pastel A, B dan 1 menandai Preschool. Pepohonan, rumpun rumput dan papan jejak kaki menandai Animals. Tombol panah, geser atau keyboard tetap bisa menyorot keempat pulau Preschool tanpa membuka aktivitas. Tombol kembali mengembalikan fokus ke Preschool. Untuk memperbarui hanya dua poster ini jalankan `npm run landing:worlds -- preschool animals` saat server DEV aktif.

Kepulauan dihubungkan oleh jalur benih cahaya. Setiap landmark menjelaskan aksi yang akan dilakukan sebelum anak perlu membaca. Semua dunia memakai peta, HUD, gerbang orang tua, rig dan [komponen yang sama](../design/COMPONENT_LIBRARY.md). Aksen mengacu ke token pusat. Urutan berikut adalah hipotesis pengembangan konten.

| Dunia dan aksen | Landmark serta bunyi | Jalur stage dari konkret ke kombinasi |
|---|---|---|
| **Color Kingdom** · coral | Kebun lentera, bunyi lonceng kaca | Temukan warna → pasangkan cahaya → kelompokkan kelopak → campur pigmen simulasi → lengkapi pola bendera |
| **Number Island** · sky | Dermaga perahu, ketukan kayu | Kenali lambang angka → hitung buah → urutkan perahu → bandingkan dua muatan → lanjutkan pola angka |
| **Alphabet Forest** · mint | Pohon huruf, desir daun | Temukan bentuk huruf → dengar fonem → pasangkan bentuk dan bunyi → susun kata bergambar → baca petunjuk sederhana |
| **Math Mountain** · sun | Jembatan batu, gema lembut | Susun bentuk dan geometri → tambah batu → ambil sebagian → buat kelompok setara untuk perkalian → bagi rata → pecahkan masalah jalur |
| **Coding City** · magic | Bengkel robot, bunyi roda | Urutkan aksi → pilih arah → susun algoritme → ulangi dengan loop → pilih aksi bersyarat → temukan dan perbaiki kesalahan → gabungkan blok visual |
| **Logic Land** · peach | Taman labirin, nada marimba | Pasangkan → sortir → ingat posisi → temukan pola → putar dan tempatkan bentuk → rakit puzzle → pecahkan masalah logika |

## Contoh penerapan ulang template

- **Math Mountain** menampilkan Single serta Battle di DEV. Lihat [aturan kedua mode](../engine/GAME_TEMPLATE.md).
- **Jembatan Bentuk** memakai bentuk dasar, siluet dan susunan tiga batu dari kiri ke kanan.
- **RoboRules** menggantikan Paket untuk Robot pada adventure-11a. Lumi menghadap timur pada papan 10×10. B, O dan G menandai sensor biru, oranye dan hijau. Nomor menghubungkan gerbang dan tombol. Eco Pipeline, Laser Bounce dan Scale Balance hanya informasi. Usia 7–12 memandu konten tanpa batas akses usia. [QA](../management/PHASE_11A_VISUAL_QA.md).
- **Jalan Ubin** memakai sorting dan pola. Terima semua solusi yang memenuhi aturan. Tolak konfigurasi dengan ambiguitas yang tidak dapat dijelaskan.

## Strategi rilis

Ketersediaan mengikuti status pada [katalog](../../config/adventure.json). Penambahan materi berikutnya menunggu tinjauan pendidikan, bahasa dan perangkat. Jangan memberikan skor pembelajaran dari contoh otomatis.
