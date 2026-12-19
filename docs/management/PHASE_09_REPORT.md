# Phase 09 · Adventure World

**19 Desember 2026 · IN REVIEW · READY WITH LIMITATIONS**

[Coba peta sintetis](http://127.0.0.1:5173/dev/adventure) · [Rute profil aktif](http://127.0.0.1:5173/petualangan)

Peta memakai StageCanvas, kamera Director, rig Lumi dan panggung Color Kingdom yang sudah tersedia. Satu kanvas tetap hidup saat portal dibuka. Peta, portal, daftar aktivitas, pratinjau dan kembali menjaga konfigurasi avatar dan fokus. Kartu dunia bisa digunakan dengan keyboard, sentuhan dan tanpa WebGL. Gerak, kecerahan portal dan pesan status dilengkapi teks.

## Status dunia

| Dunia | Landmark | Status |
|---|---|---|
| Color Kingdom | Kebun Lentera | Portal navigasi aktif, aktivitas hanya pratinjau |
| Number Island | Dermaga Perahu | Segera hadir |
| Alphabet Forest | Pohon Huruf | Segera hadir |
| Math Mountain | Jembatan Batu | Segera hadir |
| Coding City | Bengkel Robot | Segera hadir |
| Logic Land | Taman Labirin | Segera hadir |

## Identitas, API dan database

Peta membaca sesi, preferensi, dan avatar dari profil aktif. Mode A, kepemilikan, consent dan batas waktu diterapkan di FamilyService. Avatar yang kosong, belum tersedia atau memakai versi manifest berbeda diganti Lumi cadangan. State hanya di memori dan dibersihkan saat konteks berubah atau berakhir. Rute pratinjau lokal memakai data sintetis dengan fungsi gameplay yang dinonaktifkan.

MariaDB development masih memiliki skema melalui migrasi Phase 07 batch 2. Tabel avatar dan katalog belum ada. Phase 09 memakai katalog versi tetap di `config/adventure.json` dan dua endpoint baca yang berizin. Tidak ada kebutuhan migrasi atau seeder pada lingkup ini. Lihat [kontrak API](../architecture/API_SPECIFICATION.md).

## Pengujian dan performa

- SQLite sintetis. Backend 35/35 dengan 480 asersi. Dua keluarga menguji konteks anak aktif, akses saudara dan keluarga lain, batas waktu, status portal, 403 dan 404, serta rute tahap HTTP.
- Frontend 55/55, API 8/8, mode produksi 4/4, regresi Chrome 46/46 dan visual 28/28 tanpa mengubah acuan. Lint, typecheck, build dan pemeriksaan dokumen lulus. Uji fase 6/6 mencakup avatar tersimpan dan audit aksesibilitas yang ditambahkan setelah regresi penuh. Axe tidak melaporkan pelanggaran pada area peta di viewport 390 dan 1440 px setelah nama tombol diselaraskan dengan teks kartu.
- Sepuluh siklus peta → Color Kingdom → pratinjau Kebun Lentera → Color Kingdom → peta menjaga elemen kanvas dan avatar yang sama. Fokus kembali ke kartu Color Kingdom. Setiap kali kembali, renderer mencatat 31 geometri dan 13 tekstur, dengan pelepasan scene kebun 10 kali. Scene tidak memasang media audio persisten. Uji ini mengukur hitungan sumber daya renderer di browser lokal.
- E08. Aset gagal tetap menyediakan kartu. Versi katalog berubah menahan pratinjau. Stage yang ditarik tampil nonaktif. Setelah kehilangan konteks WebGL, retry melepas cache lama dan memuat satu kanvas baru. Uji pertama siklus memakai sampel baseline sebelum avatar selesai dirender. Sampel diperbaiki dan siklus lulus saat diulang.

| Chrome headless lokal | Kualitas | FPS | Frame p50 / p95 / p99 |
|---|---|---:|---|
| Desktop 1440 px | Sedang | 56,4 | 16,7 / 17,6 / 94,7 ms |
| Ponsel simulasi 390 px | Rendah | 57,1 | 16,7 / 17,4 / 89,5 ms |

Sampel memuat sekitar satu detik frame peta. Ponsel simulasi melewati sasaran 30 FPS. Sampel desktop masih di bawah 60 FPS dan terdapat frame lambat pada kedua viewport. Pengukuran di perangkat fisik, jaringan terbatas, audio perangkat dan ketahanan lebih panjang masih terbuka. Instancing awan dan dekorasi menurunkan draw calls dari 96 menjadi 63 pada sampel peta.

[Desktop](../../.local/phase09/adventure-desktop.png) · [Ponsel](../../.local/phase09/adventure-mobile.png) · [Color Kingdom](../../.local/phase09/color-kingdom.png) · [Fallback](../../.local/phase09/adventure-fallback.png).

## Kesiapan Phase 10

Peta mengembalikan ID stage, versi pratinjau, status, landmark, prasyarat dan informasi aksesibilitas. Tombol main tetap nonaktif. Phase 10 membutuhkan persetujuan implementasi Learning Engine dan konten stage. D10 tetap berlaku untuk penggunaan data anak nyata. Migrasi avatar Phase 08 memerlukan izin tersendiri.
