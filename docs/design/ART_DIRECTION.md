# Arah seni · Luminova Universe

Konsep **Magical Learning Universe** menjadi dasar visual Luminova Universe. Pertahankan bahasa bentuk dan warna yang sudah disetujui. Ikon uji dan geometri bintang tidak menetapkan desain logo atau karakter Lumi. Setiap tindakan belajar menyalakan, menyusun atau menggerakkan bagian kecil lingkungan. Benang merah visual berupa benih cahaya dengan tiga daun bulat. Ia muncul pada gerbang, penunjuk arah, ikon bantuan dan pangkal lentera. Karakter, pola, suara dan kostum harus orisinal dengan asal-usul tercatat.

## Komposisi layar

| Momen | Bidikan dan ruang | Fokus |
|---|---|---|
| Landing | Pulau terapung, tiga lapisan kedalaman, kamera turun perlahan ke jembatan | Siluet gerbang di sepertiga bidang, ruang tenang untuk judul dan masuk |
| Profil dan creator | Medium shot setinggi mata, latar studio lengkung dengan horizon lembut | Wajah, tangan dan alas kaki terbaca, tombol putar di luar siluet |
| Adventure World | Perspektif tiga perempat dengan landmark berlapis | Satu portal rekomendasi, jalur ke rumah tetap terlihat, daftar DOM setara |
| Stage | Kamera stabil mendekati benda, gambar latar disederhanakan | Target dan pilihan terpisah. Partikel berhenti di area tugas |
| Hasil | Objek tugas berubah, karakter memberi gestur singkat | Bukti hasil tetap di tempat, hadiah sekunder tidak menutup aksi lanjut |
| Orang tua | Panorama yang sama dipotong menjadi header tenang | Latar opak, angka dan penjelasan dapat dipindai |

## Tata bentuk

Gunakan volume besar membulat, bevel lembut, material seperti tanah liat halus, kain matte dan aksen kilau kecil. Mata ekspresif dengan highlight terkendali, proporsi kepala ramah dan gerakan tubuh yang tetap masuk akal. Pertahankan siluet dan ekspresi terbaca di ukuran kartu. Hindari detail berisik, bayangan menakutkan, wajah karikatural budaya, atau meniru properti waralaba.

Berikan tiap dunia satu landmark, motif dan bunyi, dengan [aksen yang dipetakan](../game/WORLD_DESIGN.md). Gunakan satu bahasa bentuk ikon, material, langit dan arah cahaya. Rumput, awan dan kunang-kunang bergerak hanya di latar. Saat menu terbuka, redupkan scene lalu bekukan interaksi belakang.

## Gerbang review seni

Kelak tinjau storyboard hitam putih, color key, siluet avatar pada compact dan wide, turntable, lalu screenshot runtime pada kualitas rendah dan tinggi. Bandingkan keterbacaan objek saat grayscale, reduced motion dan ketika font gagal. Catat aset sumber, lisensi serta persetujuan. [Pipeline](../engine/ASSET_PIPELINE.md) memiliki syarat ekspor. Tidak ada materi produksi pada fase ini.

## Riset dan pilihan Phase 02 · 16 Desember 2026

Tinjauan sumber produk dan panduan resmi menghasilkan keputusan internal berikut. Prinsip diperiksa pada layar studio. Tidak ada karakter, potongan adegan, font atau sprite yang diambil dari game referensi.

| Referensi | Temuan dan penerapan pada Luminova |
|---|---|
| [Khan Academy Kids](https://www.khanacademy.org/kids) | Aktivitas awal dapat disertai contoh dan pendamping. Pasangkan benda besar dengan instruksi pendek dan kesempatan mengulang |
| [Toca Boca World](https://www.tocaboca.com/toca-boca-world) | Pisahkan ruang melihat hasil dari pilihan kategori. Pertahankan orientasi geometri saat berganti warna |
| [Nintendo Play](https://play.nintendo.com/news-tips/tips-tricks/kirby-and-forgotten-land-gameplay-tips/) | Petualangan 3D keluarga memberi ruang bantuan. Gunakan satu landmark terbaca, bentuk besar dan pemulihan yang ramah |
| [Xbox Accessibility Guideline 112](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/112) dan [106](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/106) | Konsistensi navigasi dan alternatif informasi. HUD meletakkan kembali, suara dan jeda di tepi serta merangkum statistik dalam DOM |
| [Apple Materials](https://developer.apple.com/design/human-interface-guidelines/materials) dan [contoh Three.js](https://threejs.org/examples/) | Pisahkan kontrol dari kedalaman scene. Kaca cukup opak, bentuk asli 3D hanya saat perlu diputar |
| [Motion](https://motion.dev/docs/react-accessibility), [GSAP context](https://gsap.com/docs/v3/GSAP/gsap.context%28%29/), [WAI Dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) | Efek boleh dibatalkan. Fokus, label dan hasil tetap tersedia dalam pose akhir |

### Eksplorasi internal

1. Bidang penuh dengan kabut kaca dan rim ungu menjaga kedalaman, tetapi keterbacaan ikut berubah dengan latar. Batasi efek pada satu panel. Bandingkan glass, frost, elevated dan solid di tiga latar dalam Fondasi.
2. Panel datar serba putih dan judul Nunito menjaga informasi tenang. Pertahankan pada ringkasan pendamping. Untuk anak, tepi bawah dan highlight lebih mudah dikenali sebagai kontrol tekan.
3. Arah terpilih memadukan bentuk tanah liat membulat, judul Fredoka, Nunito untuk kalimat, cahaya hangat kiri atas, langit biru, gerbang violet dan mahkota benih tiga daun. Aktifkan pegas teredam setelah sentuhan. Simpan ledakan bintang singkat untuk perayaan. Tanpa magnet pointer agar area sentuh konsisten.

[Gerbang](../../frontend/src/studio/gerbang.webp) adalah ilustrasi baru melalui ImageGen untuk preview internal, dikompresi WebP 2172 × 724. Gambar berfungsi sebagai latar statis. Efek dijalankan pada elemen DOM, geometri R3F dan SVG terpisah. [Jewel](../../frontend/src/components/ui/Icon.tsx) merupakan SVG orisinal untuk bintang, koin, piala dan kristal. Navigasi memakai [Lucide](https://lucide.dev/license). Pertahankan atribusi saat distribusi. Bintang di header bersifat sementara. Persetujuan logo, aset produksi dan karakter tetap terpisah.

## Lumi · eksplorasi 17–18 Desember 2026

Tiga siluet diperiksa dalam Blender dan [studi lokal](http://127.0.0.1:5173/dev/character-studies). Langkah memanjangkan kaki dan mengecilkan kepala, sedangkan Kuncup memperbesar ruang ekspresi dengan bentang lengan lebih pendek. Orbit dipilih untuk keseimbangan wajah dan ruang gestur. Wajah berpipi bulat, jambul melengkung, kilau ganda mata, bintik pipi, kerah keemasan, tanda bintang dan sol membulat menjadi penanda visual. Periksa garis luar dari depan, sisi dan belakang. Pertahankan mata serta mulut terbaca ketika detail dikurangi. Proporsi dan warna tidak membawa nilai kemampuan atau gender. [Bukti visual dan batas pemeriksaan](../management/PHASE_04_REPORT.md).

## Pulau penyambutan

Beri ruang kosong untuk judul. Arahkan mata dari bintang ke Lumi, jembatan dan portal. Cahaya pagi berganti cahaya studio netral lalu senja. Siluet enam pulau memakai pelangi, blok angka, pohon huruf, gunung, robot dan susunan pola. Adegan cadangan berasal dari kamera yang sama. Tinjau [gambar aktual](../management/PHASE_05_REPORT.md) sebelum mengubah sudut kamera.
