# Luminova · Roadmap Phase 00–15

Penetapan Luminova dan perubahan penamaan teknis masuk Phase 01. Arah visual, lingkup MVP dan urutan fase tidak berubah. Persetujuan identitas visual akhir dan logo produksi masih terpisah.

Setiap fase memerlukan persetujuan eksplisit Teguh sebelum dimulai. Nomor ketergantungan merujuk hasil teknis fase sebelumnya, bukan izin berjalan. Lulus satu fase tidak otomatis membuka berikutnya. Pengembangan berlangsung bertahap dengan potongan vertikal pertama pada akhir Phase 10. Lihat [batas MVP](../architecture/PROJECT_BLUEPRINT.md).

**Definition of done (DoD) bersama.** Deliverable tersedia di ruang lingkup yang disetujui, acceptance criteria dibuktikan, uji relevan dijalankan dan keterbatasannya dicatat. Perubahan diperiksa untuk keamanan, aksesibilitas, performa, lisensi dan risiko regresi sesuai dampak. Dokumen pemilik, status dan keputusan diperbarui. DoD khusus di bawah menambah syarat ini. Kriteria gagal tetap terbuka kecuali ruang lingkup direvisi eksplisit oleh PO.

## Fondasi

| Phase dan scope | Dependensi | Deliverable | Acceptance criteria | Risiko dan mitigasi | DoD khusus |
|---|---|---|---|---|---|
| 00 · Master Blueprint & AGENTS.md | Brief dan workspace PO | Tiga berkas root, 29 dokumen termasuk laporan | Inventaris dan tautan utuh, environment diperiksa non-destruktif, tidak ada implementasi | Klaim berlebihan → pisahkan bukti, laporan PO dan usulan | Audit dokumentasi dicatat, keputusan terbuka jelas, berhenti |
| 01 · Project Initialization | 00 dan izin PO | Struktur monorepo, baseline SPA dan CI4, lockfile, contoh env tanpa rahasia, pemeriksaan otomatis | Build, typecheck, lint dan smoke test bersih pada runtime terpilih. PHP default tetap 7.4 | Konflik peer, SAPI dan DB EOL → uji irisan versi, isolasi runtime, tanpa migration otomatis | Bootstrap dapat diulang, versi dan hasil audit tercatat |
| 02 · [Unified UI/UX Design System & Global Motion Experience](PHASE_02_REPORT.md) | 01 dan izin PO | Token pusat, font lokal, 86 komponen, showcase, Lab Gerak dan 10 komposisi DEV | Layar anak dan orang tua memakai komponen sama, keyboard, kontras, sentuhan dan responsif lulus | Glass mengurangi keterbacaan → solid fallback | Baseline visual compact/wide serta review aksesibilitas tersimpan |
| 03 · 3D Rendering & Animation Playground | 01–02 | Scene sintetis, loop, mixer, cue audio, quality tiers dan mode DOM | Satu loop, pause/skip/reduce, resize, kehilangan context dan disposal teruji | GPU bervariasi → profiling pada kelas perangkat kandidat | Baseline frame time dan memori tercatat beserta batas dukungan |
| 04 · [Character & Asset Pipeline](PHASE_04_REPORT.md) | 03 | Rig kanonik, generator headless, contoh mesh modular, clip inti, GLB, LOD dan manifest | Rebuild dengan parameter sama, validasi dan impor ulang lolos, clip dan morph terbaca di browser | Rig rusak atau aset berat → fingerprint dan batas ekspor | Preview, lisensi, clipping dan ukuran disetujui untuk avatar minimum |

## Jalur menuju MVP internal

| Phase dan scope | Dependensi | Deliverable | Acceptance criteria | Risiko dan mitigasi | DoD khusus |
|---|---|---|---|---|---|
| 05 · Cinematic Landing Page | 02–04 | Landing dengan poster, intro, lewati dan CTA masuk | CTA dapat dipakai sebelum 3D siap, audio menunggu gestur, jalur reduced motion dan fallback lulus | Intro menahan UI → prioritas shell dan lazy load | Audit muat N1 dan navigasi ke batas auth tercatat |
| 06 · [Dua metode autentikasi dan akun orang tua](PHASE_06_REPORT.md) | 01, 05 dan skema berizin. Google dan SMTP dikonfigurasi terpisah | Email dan kata sandi mandiri, Google OIDC, ID orang tua bersama, verifikasi, reset, penautan, sesi server, reauth, persetujuan akun dan logout semua perangkat | Uji penyimpanan MariaDB, pemulihan, pembatasan, state/nonce/PKCE, penolakan, replay, sesi kedaluwarsa, CSRF, isolasi dan logout | Jangan menautkan hanya dari email. Tahan akses anak sampai bukti wali dan consent sah | Buktikan alur lokal. Pisahkan hasil provider nyata, SMTP, hambatan verifikasi wali serta penerimaan PO |
| 07 · Multi-Child Profiles | Skema development disetujui. Kebijakan privasi dan verifikasi wali untuk penggunaan nyata menunggu D10 | Profil, aktivasi, kontrol minimum, batas sesi, consent, hapus dan akses orang tua | Dua keluarga dan dua anak terisolasi, pindah profil bersih, pencabutan dan hapus diuji | Sisa data di tab/cache → rotasi dan invalidasi lintas tab | Uji E02, E03 dan E07 untuk fitur tersedia lolos dengan data sintetis |
| 08 · 3D Character Creator | 04, 07 | Wardrobe terbatas, preview, rotasi, simpan, batal dan fallback | Perubahan hanya tersimpan saat dikonfirmasi, tidak bocor ke saudara, kombinasi MVP lolos clipping | Konflik slot dan versi → resolver dan ETag | Semua kombinasi minimum ditinjau pada profil grafis sasaran |
| 09 · Adventure World | 03, 05, 08 | Peta, satu portal Color Kingdom, daftar aksesibel dan pemilihan stage | Masuk dan kembali menjaga fokus dan konteks. Portal tidak siap tidak dapat memulai permainan | Scene ganda → release saat transisi, poster sementara | Uji lintasan 10 siklus dan kegagalan aset dicatat |
| 10 · Learning & Stage Engine | 07–09, rubrik contoh dan batas hadiah disetujui | Kebun Lentera, matching tiga level, hint, checkpoint, bintang pertama, ringkasan faktual | E01–E08 end-to-end sesuai lingkup, replay aman, jalur tanpa drag/bunyi/3D lengkap | Scope melebar → satu template dan satu stage. Inferensi tetap mati | Demo vertical slice, hasil anggaran dan temuan pendidikan direview sebelum perluasan |

**Gerbang MVP.** Demo memakai keluarga sintetis lebih dulu. PO meninjau manfaat, aksesibilitas dan bukti kinerja. Pilot bersama anak hanya setelah syarat [pelindungan anak](../standards/SECURITY_PRIVACY.md) dipenuhi. Perbaiki isu inti sebelum memproduksi konten massal.

## Perluasan dan rilis

| Phase dan scope | Dependensi | Deliverable | Acceptance criteria | Risiko dan mitigasi | DoD khusus |
|---|---|---|---|---|---|
| 11 · Six Educational Worlds | 10 dan gerbang MVP | Sedikitnya satu stage terverifikasi per dunia termasuk yang sudah ada, katalog dan prasyarat | Enam dunia dapat dilalui sesuai izin, template dipakai ulang, E09 dan validasi konten lolos | Konten tidak setara → review per skill dan peluncuran bertahap | Rubrik, bahasa, aset, anggaran dan fallback tiap dunia ditinjau. Materi tambahan masuk backlog terukur |
| 12 · Rewards & Gamification | 10–11, aturan ekonomi PO | Coins, XP, pencapaian, trofi, item, kostum, inventaris dan ledger lanjutan | Grant dan penukaran idempoten, tidak ada saldo negatif atau pemberian ganda dari bintang MVP | Tekanan dan eksploitasi → audit aturan serta konkurensi | Rekonsiliasi saldo dan review motivasi sehat selesai |
| 13 · Virtual Home & Pets | 04, 08, 12 | Penempatan koleksi, rumah dan interaksi peliharaan | Hanya item milik profil yang dapat digunakan. Berhenti bermain tidak merugikan peliharaan | Beban GPU dan dorongan kembali → batas objek, tanpa kebutuhan berbasis waktu | Simpan/muat dan isolasi rumah diuji per perangkat |
| 14 · Parent Dashboard & Analytics | 07, 10–13, kebijakan penggunaan data | Ringkasan per anak, filter, aktivitas, pengaturan, privasi dan saran yang diizinkan | Durasi dan progres cocok dengan fixture, tidak ada penggandaan agregat, missing data terjelaskan, ekspor/hapus aman | Inferensi keliru atau pemrofilan → batasi fakta dan tahan fitur yang belum disahkan | Orang tua dapat menjelaskan hasil dan menjalankan kontrol. Review privasi dan aksesibilitas tercatat |
| 15 · Testing & Production Deployment | 01–14, persetujuan rilis terpisah | Hasil regresi, PWA, konfigurasi hosting sesuai kebutuhan, monitoring minim data, runbook dan rollback | Matriks perangkat dan budget lulus sesuai cakupan disetujui, uji restore, cache, keamanan dan privasi selesai | Server EOL, insiden atau cache lama → runtime terdukung, latihan pemulihan, rilis bertahap | Go/no-go PO, legal dan QA tercatat. Deployment hanya dengan izin, lalu smoke test dan kesiapan rollback dibuktikan |

Lacak pelaksanaan di [PROGRESS](PROGRESS.md), keputusan di [DECISION_LOG](DECISION_LOG.md), dan hasil regresi menurut [strategi uji](../standards/TESTING_STRATEGY.md). [HANDOVER](HANDOVER.md) memetakan bukti tiap fase dan pemeriksaan lintas fase QA 01 ke kondisi aktual. Urutan, dependensi, kriteria dan batas persetujuan tetap mengikuti tabel di atas.
