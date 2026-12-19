# Sistem karakter modular

[Creator Phase 08](../management/PHASE_08_REPORT.md) memakai rig `hero-v1`, katalog publik Lumi dan Studio Lumi. Allowlist `config/avatar.json` dipakai UI dan API. Kombinasi aksesori kepala dengan rambut lebar dinonaktifkan. Fase 09 perlu mengambil avatar dari konteks profil aktif dan dapat memakai fallback dasar jika manifest berubah.

Avatar terdiri dari satu rig kanonik berversi, mesh per slot, varian material, bobot morph terbatas dan pustaka clip bersama. Data profil hanya menyimpan pilihan tervalidasi. Tidak ada unggahan foto, pemindaian atau inferensi ciri fisik anak.

## Kontrak pembentukan

| Bagian | Representasi | Validasi |
|---|---|---|
| Bentuk wajah dan tubuh | Preset dan morph identity dalam rentang aman | Topologi dasar tetap, batas gabungan, sendi dan siluet teruji |
| Warna kulit | Swatch material inklusif dengan shading seragam | Tidak terkait akses atau kemampuan, uji rentang pencahayaan |
| Mata, alis, hidung, mulut | Slot wajah atau morph terpisah dari ekspresi | Kedipan menutup mata, senyum dan mulut bicara tetap kompatibel |
| Rambut | Mesh mengikuti kepala, variasi bahan dan volume | Envelope topi dan bahu, alternatif rambut terkompresi bila diperlukan |
| Pakaian, sepatu, aksesori | Skinned mesh atau socket bernama | Bind pose sama, ukuran sesuai tubuh, aturan saling mengecualikan |
| Kostum | Paket beberapa slot dengan prioritas eksplisit | Simpan pilihan dasar untuk pemulihan, periksa kepemilikan semua item |
| Ekspresi dan pose | Clip, target wajah dan pose wardrobe | State sementara, tidak menimpa pilihan permanen |

Rig lokal yang digunakan adalah `hero-v1`. Root pada tanah, tinggi dalam meter, arah depan terdokumentasi saat ekspor. Ikat nama tulang, hierarki, rest transform, inverse bind matrices, skala dan socket ke fingerprint rig. Bone tambahan tidak boleh mengubah rantai inti. Ketidakcocokan major memerlukan varian kompatibel atau konversi tervalidasi. Hindari retarget otomatis tanpa review.

## Resolver wardrobe · sasaran produksi

1. Baca manifest terikat versi dan pilihan tersimpan. Verifikasi slot, dimensi tubuh yang didukung, lisensi rilis dan entitlement server. Pilihan dasar yang inklusif tersedia sejak awal.
2. Terapkan body lalu wajah, pakaian, sepatu, rambut dan aksesori. Gunakan daftar konflik, variasi ukuran, corrective morph dan mask tubuh hanya di area yang tertutup. Jangan menyembunyikan potongan kulit yang masih terlihat.
3. Preview memuat bagian baru sebelum menukar bagian lama. Tampilkan alasan konflik dan pilihan pengganti. Sediakan kontrol putar dua arah, zoom terbatas, pose, reset tampilan serta batal tanpa persist.
4. Simpan satu konfigurasi atomik melalui [API avatar](../architecture/API_SPECIFICATION.md). Bila versi berubah, muat ulang dan tawarkan rekonsiliasi. Item hilang dirender dengan fallback netral tanpa menghapus kepemilikan atau menimpa data lama.

## Uji penerimaan

Uji kombinasi berpasangan seluruh slot, tambah kasus ekstrem badan–kostum–rambut dan semua kombinasi dalam katalog MVP yang kecil. Tinjau depan, profil dan belakang pada idle, berjalan, lari, lompat, duduk bila tersedia, menunjuk dan perayaan. Tolak tembus wajah, kehilangan bagian, sendi lepas atau kulit menembus pakaian secara menetap. Catat artefak kecil per LOD untuk review seni. Avatar dua profil tidak boleh berbagi pose atau pilihan mutable.

## Implementasi DEV · Lumi v1

[Studio](http://127.0.0.1:5173/dev/character-studio) menggunakan fixture Orbit dan Bloom dalam memori. Buka Pengaturan untuk memilih fixture atau dua karakter. Tidak ada autentikasi, profil tersimpan, transaksi atau data anak. Aturan entitlement dan penyimpanan di atas merupakan rancangan untuk fase berikutnya.

### Kontrak rig dan geometri

Sumber [rig.py](../../asset-pipeline/scripts/lumi/rig.py) mendefinisikan 22 tulang, pose A dan sepuluh socket. Satuan model meter. Koordinat desain (x,y,z) menjadi (x,−z,y) saat authoring Blender lalu GLB Y-up menghadap +Z. Rantai pusat Root → Hips → Spine → Chest → Neck → Head. Di setiap sisi L/R, Chest → Shoulder → Arm → Elbow → Hand dan Hips → Thigh → Shin → Foot → Toe. Nama sisi diakhiri `_L` atau `_R`. Root berada di lantai. Jarak vertikal, lebar badan dan ukuran kepala ditentukan preset Orbit, Langkah, Kuncup dan Pijar. Seluruh preset menggunakan rest pose dan klip yang sama.

Socket Head dan Face mengikuti Head, Neck mengikuti Neck, Chest dan Back mengikuti Chest, Waist mengikuti Hips. Hand_L/R memakai Hand sisi yang sama. Wrist_L/R terikat ke ujung Elbow agar gelang mengikuti lengan bawah. Aksesori rigid di ruang rest dipasang dengan inverse bind. Tongkat memakai titik genggam `(0.457, 0.571, 0.102)` pada Hand_L. Saat telapak naik, arah tongkat dimiringkan keluar relatif terhadap Root agar ujungnya menjauh dari kepala. Jika posisi gagang di Blender berubah, perbarui titik genggam di aktor dan uji semua klip. Outfit dan sepatu memakai ulang skeleton aktor. Model dasar menghilangkan bagian di bawah pakaian tertutup. Jangan memuatnya sebagai karakter telanjang atau menghapus slot busana. Aset berlisensi Luminova original.

Profil elips, cincin loft dan penampang melengkung membentuk wajah, helai rambut, pakaian dan anggota gerak. UV dibuat parametrik. Bobot ditransisikan antara tulang berdekatan di sekitar sendi. IK Blender menguji empat target. Perhitungan IK dua ruas dipakai pada Thinking dan Clap saat authoring. Klip yang dibake mengoreksi ketinggian terhadap titik terendah cincin sol, dengan tambahan lintasan angkat pada Run, Jump dan Cheer. Runtime tidak menjalankan solver seluruh sendi.

### Wajah dan bahan

Dua puluh delapan target berada pada mesh lokal. Awalan `ID_` mengatur dagu, jarak mata, hidung, bibir, bentuk alis, lengkungan dan mata. CheekPuff, Wide dan Squint menggabungkan parameter identitas dan ekspresi dengan batas 0–1. Blink_L/R menutup kelopak, LookLeft/Right/Up/Down menggeser iris. Senyum, alis, pipi dan rahang diatur terpisah. Blender dan aplikasi memakai [proporsi serta bobot identitas yang sama](../../frontend/src/engine/character/presets.json). Daftar ekspresi dan urutan viseme tersedia di [face.ts](../../frontend/src/engine/character/face.ts). Inspector Rig menampilkan bobot saat pengukuran terakhir. Warna kulit, iris, rambut, kain, sepatu dan aksen bersifat lokal per aktor.

### Skema konfigurasi

[config.ts](../../frontend/src/engine/character/config.ts) menjadi sumber tipe dan parser. JSON v1 berisi tepat bidang berikut.

| Bidang | Domain |
|---|---|
| schema, base | 1 dan `base-0` |
| body, face, skin, eye, brow | Indeks mulai nol untuk 4, 6, 6, 4, 4 pilihan |
| hair, outfit, shoes | Indeks mulai nol untuk 6, 4, 3 aset |
| eyeColor, hairColor, fabric, shoeColor, trimColor | Indeks mulai nol untuk 6, 8, 6, 6, 4 swatch |
| cheeks, chin, spacing, nose, lips | Angka terbatas pada rentang [0,1] |
| freckles, trim | Boolean dan daftar maksimal tiga indeks unik 0–5 |

Atasan dan bawahan berada dalam satu paket outfit. Ransel `trim-1` tidak kompatibel dengan jubah `outfit-3`. Import JSON menolak versi asing, bidang tambahan, URL, konflik dan indeks di luar rentang. UI membatasi impor berkas sampai 4096 byte. Generator memakai seed dan pilihan sesuai katalog. Jangan urutkan ulang indeks dalam versi yang sama. Untuk v2 sediakan pemetaan eksplisit versi lama ke ID baru, uji round-trip fixture, validasi kembali dan tolak bila padanan tidak tersedia. Tidak ada migrasi otomatis.

### Pengelolaan runtime

Resolver memuat aset yang dipilih pada satu LOD dan memverifikasi fingerprint bind, hierarki serta SHA-256. Dua aktor berbagi data GLB, tanpa berbagi mixer, pose atau material aktif. Pertahankan aktor sampai penggantinya siap. Pelepasan pemakai terakhir membatalkan fetch tersisa dan melepas sumber. [Pipeline](ASSET_PIPELINE.md), [gerak](ANIMATION_ENGINE.md), [pengukuran](../standards/PERFORMANCE_BUDGET.md) dan [bukti](../management/PHASE_04_REPORT.md) memuat hasil dan batas uji.

## Pratinjau publik

Orbit, Komet dan Bloom memakai basis dan rig bersama. Enam kelompok perubahan tersedia dalam memori. Opsi terbatas pada bagian yang masuk paket publik. Tidak ada impor, ekspor, unggahan atau simpan akun. Jika WebGL gagal, tiga gambar preset tetap dapat dipilih. Pemilihan gambar tidak mengklaim dapat menampilkan setiap kombinasi aksesori.
