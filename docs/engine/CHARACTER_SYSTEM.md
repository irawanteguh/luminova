# Sistem karakter modular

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

Rig awal diusulkan `hero-v1`. Root pada tanah, tinggi dalam meter, arah depan terdokumentasi saat ekspor. Ikat nama tulang, hierarki, rest transform, inverse bind matrices, skala dan socket ke fingerprint rig. Bone tambahan tidak boleh mengubah rantai inti. Ketidakcocokan major memerlukan varian kompatibel atau konversi tervalidasi. Hindari retarget otomatis tanpa review.

## Resolver wardrobe

1. Baca manifest terikat versi dan pilihan tersimpan. Verifikasi slot, dimensi tubuh yang didukung, lisensi rilis dan entitlement server. Pilihan dasar yang inklusif tersedia sejak awal.
2. Terapkan body lalu wajah, pakaian, sepatu, rambut dan aksesori. Gunakan daftar konflik, variasi ukuran, corrective morph dan mask tubuh hanya di area yang tertutup. Jangan menyembunyikan potongan kulit yang masih terlihat.
3. Preview memuat bagian baru sebelum menukar bagian lama. Tampilkan alasan konflik dan pilihan pengganti. Sediakan kontrol putar dua arah, zoom terbatas, pose, reset tampilan serta batal tanpa persist.
4. Simpan satu konfigurasi atomik melalui [API avatar](../architecture/API_SPECIFICATION.md). Bila versi berubah, muat ulang dan tawarkan rekonsiliasi. Item hilang dirender dengan fallback netral tanpa menghapus kepemilikan atau menimpa data lama.

## Uji penerimaan

Uji kombinasi berpasangan seluruh slot, tambah kasus ekstrem badan–kostum–rambut dan semua kombinasi dalam katalog MVP yang kecil. Tinjau depan, profil dan belakang pada idle, berjalan, lari, lompat, duduk bila tersedia, menunjuk dan perayaan. Tolak tembus wajah, kehilangan bagian, sendi lepas atau kulit menembus pakaian secara menetap. Catat artefak kecil per LOD untuk review seni. Avatar dua profil tidak boleh berbagi pose atau pilihan mutable.
