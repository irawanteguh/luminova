# Luminova · Pipeline GLB lokal

ID `luminova-asset-pipeline` pada laporan uji diturunkan dari [ID aplikasi bersama](../config/brand.json). Pertahankan lokasi relatif direktori pipeline dan berkas identitas ini ketika menjalankan pengujian.

Dari root jalankan `npm run test:assets` atau `python3 asset-pipeline/tests/smoke.py`. Gunakan Blender di `/opt/homebrew/bin/blender`. Uji tidak memerlukan server, akun atau database. Python 3.14.7 mengorkestrasi proses, sedangkan Blender 5.3.1 membawa Python 3.13.13 dan bpy.

1. [Runner](tests/smoke.py) memulai proses headless, factory startup, auto-exec nonaktif dan exit code terkontrol. Folder resource sementara diarahkan ke `asset-pipeline/tmp/`.
2. [Generator](scripts/generate_smoke.py) membangun bintang geometris dengan tiga material dan satu action Melayang pada frame 0–96, 24 FPS. Tidak membaca atau menulis file .blend milik pengguna.
3. [Validator](scripts/validate_glb.py) memeriksa magic/version, ukuran chunk dan rentang buffer, geometri, material, channel dan nilai transform berhingga, durasi dan gerakan. Ini pemeriksaan kontrak smoke lokal, belum menggantikan validator glTF lengkap atau pemeriksaan seni.
4. Output `exports/smoke/bintang.glb` serta JSON dengan ukuran, SHA-256 dan metadata klip diabaikan Git. Vite menyediakan tepat satu URL development `/__smoke/bintang.glb`. Tidak ada salinan ke public atau dist.
5. Di halaman diagnostik pilih Jeda, Putar, Lepas dan Muat. Jalankan `npm run test:e2e` dari root untuk uji browser termasuk kehilangan context. Bila file hilang, regenerasi dan pakai Muat ulang aset.

Asal geometri dan material adalah generator lokal proyek. Belum ada aset produksi. File sumber besar kelak ditempatkan di area privat atau LFS yang disetujui, tag rilis dan lisensi disimpan terpisah dari runtime immutable ber-hash. Ikuti [rencana publikasi](../docs/engine/ASSET_PIPELINE.md).

Peringatan ARCH_CACHE_LINE_SIZE dari USD diamati pada host ini. Blender tetap keluar dengan kode 0 dan GLB lulus pemeriksaan. Evaluasi ulang jika runtime berubah atau ekspor gagal.
