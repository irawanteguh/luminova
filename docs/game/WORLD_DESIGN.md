# Enam dunia dalam satu universe

[Peta Phase 09](../management/PHASE_09_REPORT.md) membuka portal Color Kingdom dan pratinjau Kebun Lentera. Phase 10 menambahkan tombol Main sekarang dan Main dengan simbol dari pratinjau. Lima dunia lain tampil sebagai Segera Hadir. Katalog versi di `config/adventure.json` mengatur status server dan tautan aset Phase 05.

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

- **Kebun Lentera** memakai matching untuk memasangkan cahaya dan tudung. Motif bunga memperlihatkan kemajuan. Jalur simbol alternatif mendapat label rubrik tersendiri.
- **Dermaga Buah** memakai counting dengan objek terpisah dan stabil. Setiap pilihan mengisi perahu sekali. Jangan mengandalkan ukuran visual sebagai ukuran banyaknya.
- **Pohon Berbisik** memakai matching antara bunyi dan glif. Bila suara tidak tersedia, tawarkan bentuk ke bentuk dengan catatan tujuan berbeda.
- **Jembatan Bentuk** memakai puzzle. Bagian boleh diputar tanpa batas dan dapat diletakkan dengan tombol.
- **Paket untuk Robot** memakai maze. Anak menata langkah di depan, menjalankan, menghentikan lalu mengubah satu instruksi. Tampilkan arah relatif dengan contoh.
- **Jalan Ubin** memakai sorting dan pola. Terima semua solusi yang memenuhi aturan. Tolak konfigurasi dengan ambiguitas yang tidak dapat dijelaskan.

## Strategi rilis

Bangun Kebun Lentera lebih dulu. Setelah gerbang MVP lolos, pilih satu stage representatif per dunia untuk membuktikan penggunaan ulang engine dan jalur aksesibel. Buka tambahan materi hanya setelah review pendidikan, bahasa, biaya aset, dan pengujian perangkat. Akses dunia tidak harus linear. Kunci hanya untuk prasyarat belajar yang disetujui. Jangan mengiklankan konten yang belum ada.
