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
