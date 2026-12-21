# Phase 11 · Enam dunia pendidikan

**Phase 11 · IN REVIEW · READY WITH LIMITATIONS**

19 Desember 2026 WIB · main@d424870 · [Peta sintetis](http://127.0.0.1:5173/dev/adventure) · [QA 3D](PHASE_11_VISUAL_QA.md) · [Keputusan](DECISION_LOG.md)

## Hasil yang dapat dicoba

Seluruh enam stage dan 18 level selesai dimainkan di Chrome dengan profil sintetis. Lima stage baru memakai panel jawaban DOM dan model 3D sebagai petunjuk. Kebun Lentera mempertahankan versi, checkpoint, kontrol dan hadiah terdahulu. Saat ada sesi terbuka di dunia lain, pilih lanjutkan atau simpan progres dan pindah.

| Permainan lokal | Level | Desktop | Ponsel simulasi |
|---|---|---|---|
| [Kebun Lentera](http://127.0.0.1:5173/dev/adventure?world=color-kingdom&stage=kebun-lentera&play=color) | 3/3 | [Level 3](../../.local/phase11/color-kingdom.png) | [Level 1](../../.local/phase11/color-kingdom-mobile.png) |
| [Dermaga Buah](http://127.0.0.1:5173/dev/adventure?world=number-island&stage=dermaga-buah&play=visual) | 3/3 | [Level 3](../../.local/phase11/number-island.png) | [Level 1](../../.local/phase11/number-island-mobile.png) |
| [Pohon Berbisik](http://127.0.0.1:5173/dev/adventure?world=alphabet-forest&stage=pohon-berbisik&play=visual) | 3/3 | [Level 3](../../.local/phase11/alphabet-forest.png) | [Level 1](../../.local/phase11/alphabet-forest-mobile.png) |
| [Jembatan Bentuk](http://127.0.0.1:5173/dev/adventure?world=math-mountain&stage=jembatan-bentuk&play=visual) | 3/3 | [Level 3](../../.local/phase11/math-mountain.png) | [Level 1](../../.local/phase11/math-mountain-mobile.png) |
| [Paket untuk Robot](http://127.0.0.1:5173/dev/adventure?world=coding-city&stage=paket-untuk-robot&play=visual) | 3/3 | [Level 3](../../.local/phase11/coding-city.png) | [Level 1](../../.local/phase11/coding-city-mobile.png) |
| [Jalan Ubin](http://127.0.0.1:5173/dev/adventure?world=logic-land&stage=jalan-ubin&play=visual) | 3/3 | [Level 3](../../.local/phase11/logic-land.png) | [Level 1](../../.local/phase11/logic-land-mobile.png) |

[Perbandingan desktop](../../.local/phase11/journeys.png) · [Ponsel](../../.local/phase11/phones.png) · [Sudut dan fase gerak](../../.local/phase11/models.png). Bukti lokal diabaikan Git.

## Implementasi

- [Katalog](../../config/adventure.json) adventure-2, WorldCatalog dan Stage memilih versi yang tersedia. Register baru memakai [generator dan evaluator](../../backend/app/Learning/Puzzle.php) dengan aturan berbeda untuk hitung, huruf visual, bentuk, urutan robot dan pola. API menerima daftar ID, tanpa kode pemain atau jawaban dari klien yang langsung dianggap benar.
- [Mesin](../engine/LEARNING_ENGINE.md), FamilyService, otorisasi dan penyimpanan Phase 10 dipakai ulang. Enam versi unik memakai checkpoint dan satu source_key per anak per stage. Tanpa migrasi atau seed baru. Pemeriksaan SQLite setelah uji menemukan enam stage selesai, nol pelanggaran FK, nol kunci hadiah ganda dan nol mastery terisi.
- [Panel](../../frontend/src/features/adventure/PuzzlePanel.tsx) dan [model](../../frontend/src/features/adventure/worldScene.ts) memakai HUD, StageCanvas, Director, Lumi dan lifecycle sesi yang sama. Mendukung ID/EN, pilihan tombol, bantuan, jeda, restart, lanjut dan ringkasan. Pengenalan alfabet hanya visual. Tidak ada suara fonem atau penilaian fonem.

## Bukti baru

| Pemeriksaan | Hasil |
|---|---|
| PHPUnit CI4 dan SQLite | 41/41, 956 assertion. Dua keluarga sintetis × dua profil. Generator lima seed per level. Enam stage dimainkan dua kali, mencakup salah, hint, retry, benar, pemulihan checkpoint, isolasi dan ledger. |
| E09 | Lulus. Soal tanpa solusi, pola tidak konsisten, dependensi hilang atau siklik, instruksi bersarang, asing atau lebih dari tiga ditolak. |
| Chrome lokal | 19/19 melalui adventure.spec.ts, lantern.spec.ts dan [worlds.spec.ts](../../frontend/tests/worlds.spec.ts). Enam perjalanan peta → tiga level → ringkasan → peta, koreksi urutan robot, reset, audit axe panel baru, reload, ganti dunia dan bahasa, keyboard tanpa audio/WebGL serta sentuhan simulasi. |
| Regresi Phase 10 terkait | Jalur Kebun Lentera sepuluh putaran, respons hilang, dua tab, kehilangan konteks dan fallback aset lulus. |
| Frontend dan produksi | Vitest 55/55, produksi 4/4. Lint, typecheck dan build lulus. Peringatan ukuran chunk Vite tetap ada. |

## Bukti sebelumnya dan batas

Bukti [Phase 10](PHASE_10_REPORT.md) untuk rig hero-v1 dan baseline visual komponen bersama tetap dipakai karena rig, desain global dan komponen tersebut tidak berubah. Tidak mengulang baseline 28 gambar, pemeriksaan jaringan MariaDB, atau seluruh regresi akun dan beranda. Jalur HTTP baru diuji melalui server DEV dan SQLite. Tidak ada klaim pengujian tulis MariaDB.

Tinjauan PO dan pendidik atas rubrik, bahasa, aksesibilitas serta perangkat sasaran masih terbuka. D10 dan D11 tetap berlaku, tanpa profil nyata atau adaptasi lintas sesi. Izin migrasi 08 dan 10 tetap terpisah. Tidak ada commit, push atau deployment. Phase 12 belum dibuka.
