# Tata kelola pengembangan Luminova

Berlaku untuk semua kontributor, fase, milestone, fitur, pemeliharaan, eksperimen dan perbaikan. [Panduan kontribusi](../../CONTRIBUTING.md) menjelaskan cara ikut serta. [SOP kontinuitas](PROJECT_CONTINUITY.md) menjelaskan cara memulai, melanjutkan dan menyerahkan pekerjaan.

**One Project. Shared Knowledge. Continuous Development.** Repositori beserta dokumentasinya adalah sumber kebenaran bersama. Keputusan, keadaan implementasi dan hasil pengujian harus dapat ditelusuri tanpa riwayat percakapan atau akses ke akun tertentu.

**One Game. One Universe. One Design Language.** Pertahankan [visi permainan](../architecture/PROJECT_BLUEPRINT.md) untuk anak mulai usia 3 tahun, satu identitas visual dan pengalaman *Magical 3D Adventure — Playful, Immersive & Cinematic*.

## Kewenangan dan tanggung jawab

| Pihak | Tanggung jawab dan batas |
|---|---|
| Teguh, Product Owner (PO) | Menetapkan prioritas, lingkup, arah produk dan keputusan fundamental. Menerima hasil fase dan memberi izin eksplisit untuk membuka fase berikutnya. |
| Setiap kontributor | Memahami kondisi awal, menjaga pekerjaan orang lain, membuat perubahan terarah, membuktikan hasil, mengungkap keterbatasan dan memperbarui catatan. Tugas teknis rutin dapat dijalankan dalam lingkup yang sudah diizinkan. |
| Pengembang, desainer dan seniman | Menjaga kompatibilitas kontrak, komponen, karakter, sumber aset dan lisensi. Melampirkan bukti yang relevan untuk ditinjau. |
| Penguji atau peninjau | Membandingkan hasil dengan kriteria, melaporkan cara reproduksi, risiko, regresi serta hal yang belum diperiksa. |
| Agen dan kontributor berbantuan AI | Mengikuti batas wewenang yang sama. Periksa sumber aktual, jangan mengarang persetujuan, menyingkap data privat, menganggap usulan sebagai mandat atau mengandalkan memori percakapan. Pastikan hasil dapat diperiksa pihak lain. |

Tabel ini menjelaskan tanggung jawab saat mengerjakan tugas. Tidak ada perubahan struktur organisasi atau delegasi kewenangan PO.

### Persetujuan dan pengendalian perubahan

- Ikuti [aturan operasional](../../AGENTS.md) dan mandat terbaru yang tercatat. Persetujuan terbatas pada tindakan dan lingkup yang disebutkan. Persetujuan fase, perubahan data, commit, push dan deployment berlaku terpisah.
- Sebelum mengubah arsitektur inti, bahasa desain, rig, aturan bisnis, kurikulum, penggunaan data, ruang lingkup atau kriteria penerimaan, ajukan alasan, opsi, dampak, kompatibilitas, risiko, cara uji dan pemulihan. Catat keputusan PO beserta tanggal, pengusul, konsekuensi dan rujukan di [log keputusan](../management/DECISION_LOG.md). Pertahankan riwayat keputusan yang digantikan.
- Jika spesifikasi, kode, bukti atau perubahan kontributor lain bertentangan, catat harapan dan temuan aktual beserta berkas dan risiko. Kode menunjukkan perilaku saat ini. Mandat dan spesifikasi yang disetujui menentukan tujuan. Tunda bagian yang berkonflik, lanjutkan pekerjaan independen yang diizinkan, dan minta keputusan PO untuk konflik yang mengubah tujuan atau kewenangan.
- Untuk perbaikan, rekam reproduksi, buktikan kegagalan bila memungkinkan, perbaiki pada lingkup terkecil, lalu ulangi uji dan regresi. Pisahkan usulan tambahan dari tugas aktif.

## Siklus wajib

| Urutan | Hasil yang diperlukan |
|---|---|
| 1. Context Recovery | Pahami [handover](../management/HANDOVER.md), izin, status dan tugas terbuka. |
| 2. Project Verification | Cocokkan direktori, Git, implementasi, ketergantungan dan bukti aktual. |
| 3. Task Planning | Tetapkan tujuan, batas, hasil, kriteria, risiko dan cara menguji. Terapkan Definition of Ready. |
| 4. Implementation | Kerjakan perubahan terkecil yang memenuhi lingkup. Jaga kontrak dan perubahan pihak lain. |
| 5. Testing & Quality Assurance | Uji sesuai dampak. Catat hasil awal, kegagalan dan hasil ulang secara terpisah. |
| 6. Documentation Update | Sinkronkan dokumen pemilik dan tautkan bukti. |
| 7. Development Checkpoint | Periksa diff, berkas baru, keamanan, status dan pekerjaan tersisa. Terapkan Definition of Done. |
| 8. Project Handover | Perbarui titik lanjut dan sampaikan batas izin kepada penerima. |

Gunakan semua langkah secara proporsional. Untuk perubahan kecil, satu catatan ringkas pada dokumen terkait dan pembaruan status sudah memadai. Laporan tugas terpisah bersifat opsional. Milestone besar, perubahan lintas modul, penghentian di tengah implementasi dan fase memerlukan checkpoint yang menjelaskan bukti, risiko serta jalur melanjutkan. Laporan fase wajib saat penutupan.

## Definition of Ready

Mulai implementasi jika semua hal yang relevan dapat dijawab.

- Tujuan dan hasil yang dapat diamati jelas. Batas yang termasuk dan dikecualikan disepakati.
- Dokumentasi, keputusan dan implementasi terkait dipahami. Dependensi serta prasyarat diketahui.
- Kriteria penerimaan tersedia dan dapat diuji. Risiko, penghambat dan penanganannya diketahui.
- Izin yang diperlukan sudah tersedia. Jika belum, batasi pekerjaan pada pemeriksaan atau bagian independen yang diizinkan.

## Konsistensi produk dan kualitas

- **Web-First, 3D-First, Animation-First, Cinematic Experience.** Gunakan satu [arsitektur rendering](../engine/RENDERING_ENGINE.md), satu [mesin animasi](../engine/ANIMATION_ENGINE.md), satu [sistem karakter](../engine/CHARACTER_SYSTEM.md) dan kontrol DOM yang tetap berfungsi saat 3D gagal. Satu pemilik per animasi. Uji interupsi dan pelepasan sumber daya.
- **Child-First, Privacy-First.** Ikuti [aksesibilitas](ACCESSIBILITY.md) dan [keamanan](SECURITY_PRIVACY.md). Gunakan contoh sintetis, akses minimum, persetujuan wali dan isolasi keluarga. Jangan menyimpan kredensial, token, data anak atau konfigurasi privat di kode, log, laporan, gambar atau Git. Jika ada paparan, hentikan penyebaran, laporkan tanpa menyalin nilainya dan koordinasikan penanganan dengan pemilik.
- **Performance-First.** Ukur dengan [anggaran](PERFORMANCE_BUDGET.md) yang berlaku. Catat perangkat, kondisi, variasi dan batas simulasi. Jaga alternatif ringan, gerak terbatas dan kontrol suara.
- **Modular Architecture.** Ikuti [arsitektur](../architecture/TECHNICAL_ARCHITECTURE.md), [standar kode](CODING_STANDARDS.md), [kontrak API](../architecture/API_SPECIFICATION.md) dan [model database](../architecture/DATABASE_SCHEMA.md). Validasi skema nyata sebelum perubahan berizin. Jangan menjalankan migrasi, seed atau operasi destruktif tanpa kewenangan.
- **Unified UI/UX.** Pertahankan [identitas](../design/ART_DIRECTION.md), [token dan sistem desain](../design/MASTER_DESIGN_SYSTEM.md), [komponen](../design/COMPONENT_LIBRARY.md) dan [gerak](../design/MOTION_GUIDELINES.md). Gunakan **Luminova Lab** sebagai ruang bersama untuk demonstrasi dan tinjauan visual melalui [alat DEV yang tersedia](../../README.md). Perbarui contoh yang relevan. Nama ini merujuk fungsi studio dan playground, tanpa menambah rute aplikasi.

### Dependensi, aset dan Git

1. Periksa status dan perubahan sebelum bekerja. Hindari perubahan massal, refactor di luar tugas, penimpaan pekerjaan lokal dan operasi Git destruktif. Koordinasikan berkas yang tumpang tindih.
2. Gunakan fasilitas yang ada. Sebelum menambah dependensi, cek kebutuhan, alternatif, kompatibilitas, keamanan, lisensi, ukuran dan biaya pemeliharaan. Tinjau manifest serta lockfile bersama. Pertahankan `frontend/package-lock.json` dan `backend/composer.lock`.
3. Ikuti [satu pipeline aset](../engine/ASSET_PIPELINE.md). Simpan sumber resmi, generator, metadata lisensi, paket publik yang diperlukan runtime dan acuan visual yang telah ditinjau. Validasi format, integritas, LOD, rig dan clipping. Tinjau perubahan gambar sebelum memperbarui acuan. Hormati [gitignore](../../.gitignore) untuk ekspor dan pratinjau lokal, dependency, hasil build, log dan bukti sementara. Jangan memaksa pelacakan file privat.
4. Periksa ulang perubahan staged, unstaged, baru, terhapus dan hasil generator. Catat mana yang harus disertakan dan mana yang harus dibuat ulang. Berkas lokal belum tersedia pada salinan lain. Gunakan pesan commit deskriptif sesuai perubahan. Jangan melakukan commit atau push tanpa otorisasi yang berlaku.

## Definition of Done

- Implementasi memenuhi ruang lingkup dan seluruh kriteria penerimaan yang berlaku dengan bukti. Jalankan [pengujian relevan](TESTING_STRATEGY.md), periksa regresi dan keamanan. Tidak ada masalah kritis terbuka atau paparan rahasia yang diketahui. Catat keterbatasan dan hasil yang belum dapat diverifikasi.
- Untuk fitur visual atau interaktif, uji di browser nyata, periksa ukuran layar dan orientasi yang relevan, tampilan, fokus, interaksi, animasi, jeda, mode gerak terbatas dan perilaku saat gagal. Verifikasi performa dan integrasi Luminova Lab sesuai dampak. Lampirkan rujukan atau tangkapan layar aktual jika tersedia.
- Perbarui dokumentasi terkait, progres dan handover. Periksa working tree beserta berkas belum dilacak. Pastikan penerima dapat menemukan bukti dan langkah lanjut. Jangan memakai VERIFIED COMPLETED bila pengujian wajib belum dilakukan atau penerimaan yang diwajibkan belum ada.

## Penutupan fase

Urutan pemeriksaan berikut melengkapi kriteria khusus [roadmap](../management/ROADMAP.md). Catat alasan jika suatu tinjauan tidak relevan.

1. Tinjau implementasi dan lingkup.
2. Jalankan pengujian fungsional.
3. Tinjau visual bila relevan.
4. Tinjau animasi bila relevan.
5. Tinjau performa bila relevan.
6. Tinjau keamanan sesuai risiko.
7. Sinkronkan dokumentasi.
8. Lengkapi [laporan fase](../templates/PHASE_REPORT_TEMPLATE.md).
9. Buat checkpoint atas bukti, Git, batas dan risiko.
10. Perbarui handover.
11. Dapatkan keputusan penerimaan PO dan catat hasilnya.

Sebelum keputusan, gunakan status yang sesuai bukti. Jika ditolak, catat kriteria yang perlu diperbaiki. Persetujuan penutupan tidak otomatis membuka fase berikutnya.

## Status baku

Gunakan satu status per objek yang dinilai dan sertakan bukti serta tanggal. Status pengujian individual mengikuti [strategi uji](TESTING_STRATEGY.md). Status keputusan tetap mengikuti log keputusan. Jangan menulis ulang laporan historis untuk menerapkan istilah baru.

| Pekerjaan atau fase | Arti |
|---|---|
| PENDING | Belum dimulai atau menunggu prasyarat awal. |
| READY | Memenuhi Definition of Ready. |
| IN PROGRESS | Sedang dikerjakan. |
| PARTIALLY IMPLEMENTED | Baru sebagian ruang lingkup tersedia. |
| IN REVIEW | Hasil tersedia, sedang menunggu penilaian atau penerimaan. |
| VERIFIED COMPLETED | Semua syarat selesai dan persetujuan yang berlaku terbukti. |
| BLOCKED | Ada hambatan nyata yang menghentikan pekerjaan terkait. Catat syarat membukanya. |
| DEFERRED | Ditunda secara sadar. Catat alasan dan kapan ditinjau kembali. |
| NOT VERIFIED | Bukti untuk menyimpulkan hasil belum tersedia. |

| Serah terima | Arti |
|---|---|
| READY FOR HANDOVER | Bukti dan bahan yang diperlukan tersedia bagi penerima, titik lanjut jelas. |
| READY WITH LIMITATIONS | Bisa dilanjutkan dengan batas yang dinyatakan, misalnya hasil lokal belum dibagikan. |
| NOT READY | Informasi atau bahan penting untuk melanjutkan dengan aman masih hilang. |

## Pemeliharaan dokumentasi

Kontributor yang membuat perubahan memperbarui dokumen pemiliknya. Peninjau mencocokkan klaim dengan bukti. Gunakan tautan relatif dan Bahasa Indonesia. Tautkan detail yang sudah tersedia.

| Dokumen | Isi yang dipelihara |
|---|---|
| [HANDOVER](../management/HANDOVER.md) | Titik lanjut terkini dan keterbatasan penyerahan |
| [PROGRESS](../management/PROGRESS.md) | Status implementasi dan bukti per fase |
| [ROADMAP](../management/ROADMAP.md) | Rencana, dependensi dan kriteria yang disetujui. Jangan mengubahnya hanya karena status berubah. |
| [DECISION_LOG](../management/DECISION_LOG.md) | Keputusan teknis dan desain, dasar, konsekuensi dan pemilik persetujuan |
| [CHANGELOG](../management/CHANGELOG.md) | Riwayat perubahan yang sudah dilakukan |
| [AGENTS](../../AGENTS.md) | Aturan operasional proyek |
| [CONTRIBUTING](../../CONTRIBUTING.md) | Orientasi dan cara berkontribusi |
| [DEVELOPMENT_GOVERNANCE](DEVELOPMENT_GOVERNANCE.md) | Kebijakan, kewenangan, status dan kriteria |
| [PROJECT_CONTINUITY](PROJECT_CONTINUITY.md) | Prosedur sesi, pemulihan, checkpoint dan serah terima |
