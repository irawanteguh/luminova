# Luminova · Pipeline aset Blender → browser

Phase 01 menyediakan [pipeline smoke test yang dapat diulang](../../asset-pipeline/README.md). Python sistem memanggil Blender headless dengan `bpy` internal, memeriksa GLB dan menerbitkan metadata uji lokal dengan identitas `luminova-asset-pipeline`. Hanya geometri bintang uji yang tersedia. Pipeline karakter, LOD dan rilis produksi di bawah tetap rancangan.

## Pemisahan artefak yang diusulkan

| Lokasi kelak | Isi dan kebijakan |
|---|---|
| `asset-pipeline/source/` | Blend, tekstur sumber, sketsa, hak penggunaan dan parameter versi. Tentukan LFS atau penyimpanan privat sebelum menambah biner besar |
| `asset-pipeline/generators/` | Generator karakter, lingkungan, material dan animasi, seed serta preset terversi |
| `asset-pipeline/previews/`, `asset-pipeline/exports/` | Turntable, contact sheet, GLB antara dan laporan lokal, diabaikan Git |
| `asset-pipeline/manifests/` | Metadata publik tervalidasi dan referensi pemeriksaan internal terpisah |
| `frontend/public/generated/` atau penyimpanan rilis | Hanya aset runtime immutable ber-hash. Tidak ada sumber, jalur mesin, data anak atau rahasia |

## Tahapan dan gerbang

1. **Brief.** Catat pemilik, asal, izin distribusi, ID stabil, seed, revisi generator, versi Blender dan eksportir. Kunci parameter procedural dan profil warna. Jalankan pekerjaan terisolasi dengan factory startup dan auto-execution nonaktif untuk berkas tak tepercaya.
2. **Model.** Susun volume karakter dan modul lingkungan pada unit meter. Gunakan origin/pivot konsisten, instancing properti, transform terkontrol dan normal benar. Buat variasi tanpa menduplikasi seluruh geometry.
3. **Permukaan.** UV tanpa overlap tak disengaja, padding mipmap dan densitas wajar. Bake node kompleks ke PBR kompatibel glTF. Albedo/emissive sRGB, data normal/occlusion/roughness linear. Atlas objek yang cocok.
4. **Rig.** Terapkan [kontrak karakter](CHARACTER_SYSTEM.md), skin weights ternormalisasi, target maksimal empat pengaruh tulang per vertex untuk profil awal. Verifikasi rest pose, morph dan socket. Buat action bernama, bake IK dan constraint penting, pangkas keyframe dengan pemeriksaan visual.
5. **LOD dan ekspor.** Pertahankan kontur dan sendi pada LOD menengah/rendah. Pisahkan collider sederhana bila diperlukan. Ekspor GLB per kelompok muat, cek konversi sumbu ke glTF Y-up dan waktu clip dalam detik. Uji KTX2/Basis dan satu codec geometri hanya bila penghematan melampaui biaya decoder. Pertahankan jalur kompatibel.
6. **Validasi.** Periksa glTF dengan validator, buffer, NaN, dimensi, skala, nama ganda, referensi eksternal, bones, animasi, tekstur, hak dan [anggaran](../standards/PERFORMANCE_BUDGET.md). Impor ulang dan jalankan di viewer WebGL2 sasaran. Kegagalan wajib menghentikan publikasi.
7. **Review.** Render preview studio dan dunia dengan kamera, frame serta cahaya acuan. Bandingkan dengan runtime, periksa clipping, perubahan LOD, swatch edukasi dan warna kulit. Simpan catatan reviewer, perangkat dan deviasi.
8. **Rilis.** Publikasikan file ber-hash lebih dulu lalu manifest secara atomik. Pertahankan rilis sebelumnya selama sesi lama masih didukung. Rollback melalui pointer manifest, jangan mengganti isi URL immutable.

## Kontrak manifest

| Bagian | Field minimum |
|---|---|
| Identitas | schemaVersion, assetId, assetVersion, kind, contentHash (SHA-256), dependencies |
| Varian | lod, uri relatif dari allowlist, bytes, triangles, materials, dimensions, textureFormat, decoder, fallbackId |
| Karakter | rigVersion, boneFingerprint, slots, sockets, morphRanges, compatibleBodies, excludes |
| Gerak | clipId, durationSeconds, loop, rootMotionPolicy, markers, reducedPose |
| Audit internal | sourceRevision, generatorVersion, seed, toolVersions, licenseRef, reviewStatus |

Bump major untuk rig atau schema inkompatibel, minor untuk tambahan kompatibel, patch untuk perbaikan setara. Hash membedakan setiap hasil. Validasi referensi, siklus, ukuran aktual dan ketersediaan fallback sebelum promosi. Reproduksibilitas dinilai dari parameter, struktur dan toleransi visual, jangan mengasumsikan berkas biner selalu identik. [Panduan glTF Blender](https://docs.blender.org/manual/en/latest/addons/scene_gltf2.html) menjadi acuan, opsi aktual harus diuji pada 5.3.1.

## Lumi · perintah dari root

`npm run test:assets` membangun aset awal, kit The First Spark, seluruh paket Lumi dan studi proporsi. Jalankan sebelum tes pada checkout baru. Gunakan Blender 5.3.1 lokal lewat [peluncur terisolasi](../../asset-pipeline/tests/lumi.py). Semua sumber berada di [scripts/lumi](../../asset-pipeline/scripts/lumi). Tidak perlu mengubah preferensi Blender pengguna.

| Perintah | Hasil |
|---|---|
| `npm run lumi -- all` | Gerak, 20 modul pada low/medium/high, thumbnail, katalog dan validasi |
| `npm run lumi -- study` | Tiga GLB proporsi dan perbandingan Blender |
| `npm run lumi -- proof` dan `npm run lumi -- review` | Uji IK, ekspresi terpisah dan lembar pose |
| `npm run lumi -- export base hair outfit shoes trim` | Ekspor kategori terpilih |
| `npm run lumi -- export hair-2` dan `npm run lumi -- thumbs hair-2` | Bangun ulang satu modul dan pratinjaunya |
| `npm run lumi -- thumbs variants` | 18 variasi tubuh dan wajah serta 13 pose klip dari parameter bersama |
| `npm run lumi -- motion` | Ekspor ulang klip bersama setelah perubahan gerak |
| `npm run lumi -- catalog` lalu `npm run lumi -- validate` | Perbarui deskripsi sumber lalu validasi berkas aktual dan terbitkan manifest lokal |

Sebanyak 51 PNG transparan berukuran 192 × 208 berasal dari model Blender. Galeri menggunakan 20 gambar modul dan 31 gambar dalam `variants`. Gerakan memakai pose dari fungsi yang sama dengan pembuat animasi. Setelah mengubah [preset](../../frontend/src/engine/character/presets.json) atau gerakan, buat ulang pratinjau varian. Validator memeriksa nama, tanda pengenal PNG dan ukuran.

Sesudah ekspor parsial jalankan ulang `npm run lumi -- validate`. Jika kontrak atau geometri lintas kategori berubah, gunakan `all`. Source menghasilkan mesh di memori, melakukan penyederhanaan saat sampling, merender PNG di `asset-pipeline/previews/lumi` dan menyimpan GLB beserta JSON di `asset-pipeline/exports/lumi`. Jangan commit hasil antara. Simpan acuan visual yang sudah diperiksa secara terpisah.

GLB 2.0 Y-up memakai skala meter, hierarki hero-v1, transform unit dan metadata assetId serta skeletonVersion. Berkas modul memakai nama `jenis-indeks-level.glb`. Klip bersama ada di `motion.glb`. Validasi membaca chunk BIN, accessor, sparse morph, UV, normal, luas segitiga, bobot, material, bounds, joint, inverse bind, durasi, socket, metadata dan konflik dua arah. Tidak ada gambar eksternal. Baca `validation.json` untuk errors/warnings, `manifest.json` untuk metrik serta hash. Validator khusus subset ekspor Lumi. Penilaian clipping dan ekspresi tetap melalui tinjauan visual.

## Paket beranda

Berkas runtime publik di `frontend/public/adventure` disertakan dalam proyek. Untuk reproduksi, bangun dahulu sumber Phase 04 dan pastikan `npm run lumi -- validate` lulus.

1. `npm run landing:assets` memeriksa hash dan menyalin 12 modul × tiga LOD, mengekspor bintang dan lima klip dari Blender, lalu menulis `rig/cast.json`.
2. Jalankan Vite lokal lalu `npm run landing:worlds`. Chrome merender enam WebP transparan 480 × 480 dari [panggung](../../frontend/src/features/landing/stage.ts) dan [objek tiap dunia](../../frontend/src/features/adventure/atlasLandmark.ts) dalam urutan katalog. [Renderer miniatur](../../frontend/tests/world-posters.ts) tidak memuat profil atau avatar. Tinjau hasil di beranda, di bilah pilihan dan saat WebGL tidak tersedia.
3. `npm run assets:trail` memakai [Blender Cycles](../../asset-pipeline/scripts/trail.py) dan cwebp lokal untuk membuat 20 miniatur RoboRules, 20 miniatur Math Single dan lima miniatur beranda. Gunakan `npm run assets:trail -- -- --math-only` untuk menghasilkan hanya seri `math-1.webp` hingga `math-20.webp` tanpa menimpa seri lainnya. Setiap WebP transparan 320 × 320 di `frontend/public/adventure/trail` memuat satu objek dan pijakan. Nomor, bintang dan kunci ditampilkan antarmuka agar selalu mengikuti progres.
4. Dengan server lokal aktif, `npm run landing:posters` memotret kanvas Chrome dalam mode gerak terbatas, mengonversi gambar transparan dan merekam gambar sosial JPEG 1200 × 630. Periksa visual sebelum memperbarui referensi.
5. `npm run build` lalu `npm run test:production` memeriksa daftar izin, ukuran, SHA-256, klip dan isolasi alat DEV. Jangan menyalin direktori ekspor studio ke public.
