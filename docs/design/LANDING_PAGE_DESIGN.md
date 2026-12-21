# Gerbang Luminova · Phase 05

## Storyboard

1. Langit pagi memberi ruang bagi judul, dua ajakan dan akses masuk. Tampilkan gambar panggung yang sama selama modul 3D dimuat. Kamera bergerak dari panorama ke jembatan lalu Lumi menyapa. Tombol lewati selalu dapat memotong pengantar.
2. Enam miniatur pulau memakai [model peta petualangan](../engine/ASSET_PIPELINE.md) yang sama untuk warna, angka, huruf, matematika, pemrograman dan logika. Memilih pulau menyalakan aksen dan menjelaskan satu kegiatan yang dirancang.
3. Kamera mendekat untuk memeriksa perubahan penampilan Lumi. Satu aktor dapat berganti modul tanpa menyimpan profil.
4. Lima miniatur 3D dihubungkan oleh jejak berkelok. Klik, ketuk atau gunakan keyboard untuk memilih penjelasan langkah. Melintas dengan kursor tidak mengubah tampilan atau pilihan. Bagian ini tidak menyimpan progres.
5. Satu perayaan singkat memperlihatkan gagasan hadiah.
6. Dua petualang mengilustrasikan profil terpisah sambil orang tua membaca tujuan dan batas privasi.
7. Gerbang senja kembali mengundang pengunjung. Masuk berakhir di keterangan bahwa autentikasi belum tersedia.

## Komposisi

Fredoka untuk judul, Nunito untuk isi, kuning sebagai aksi utama dan ungu sebagai penanda navigasi. Pada layar lebar teks dan Lumi berdampingan. Pada layar tegak gunakan satu kolom dan susun ulang panggung di dekat tombol. Konten tetap di HTML. Gunakan satu canvas aktif, perpindahan bab mengikuti gulir asli dan poster tetap tersedia ketika efek dimatikan.

## Urutan gerak dan interaksi

Tampilkan identitas, judul, poster, navigasi dan tombol tanpa menunggu WebGL. Indikator bersifat tak tentu. Pada gambar 3D pertama mulai gerak mendekat dengan interpolasi halus selama 3,36 detik. Lumi melambai setelah 1,24 detik. Pengantar berakhir pada 4,2 detik waktu aktif. Lewati, tombol jelajah, masuk, pilihan jeda, mode terbatas atau tautan langsung ke bagian lain memotong pengantar.

Gerak kepala dibatasi sekitar enam derajat mendatar dan empat derajat vertikal. Batasi sapaan pengguna sekali per 1,3 detik. Panggung menggunakan pose diam saat pengurangan gerak aktif. Aksi putar bertambah 45 derajat. Kamera mengganti komposisi pada perpindahan panggung, mengikuti penunjuk secara terbatas ketika aktif. Tidak ada gerak kamera yang mengambil alih gulir.

Konten di [kamus](../../frontend/src/features/landing/copy.ts) mencakup bahasa Indonesia dan Inggris. Bahasa awal Indonesia, dengan preferensi perangkat bila tersedia. Bunyi air, angin dan isyarat sintetis dimulai lewat kontrol suara. Volume diturunkan ketika dialog terbuka atau tab tersembunyi. Lihat [arsitektur](../architecture/TECHNICAL_ARCHITECTURE.md), [pipeline](../engine/ASSET_PIPELINE.md), [batas privasi](../standards/SECURITY_PRIVACY.md) dan [hasil aktual](../management/PHASE_05_REPORT.md).
