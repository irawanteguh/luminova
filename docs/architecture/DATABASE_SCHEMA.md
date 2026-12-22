# Luminova · Model data MariaDB dan rancangan logis

## Desain profil DEV · D41

`children` menyimpan alias dan ID publik dengan status preview serta parent_id dari sesi. `avatars` menyimpan selections_json, versi katalog, rig dan revisi. Satu FK sekaligus PK child_id. Kedua tabel ditulis dalam satu transaksi dengan kunci pada induk. Tidak ada baris child_settings untuk desain preview. Riwayat permainan DEV tidak disatukan dengan desain.

## Implementasi Phase 10

[Migrasi 000004](../../backend/app/Database/Migrations/2026-12-19-000004_CreateLearning.php) diuji di SQLite dan diterapkan di MariaDB development pada batch 3. Katalog dunia dan stage tetap di konfigurasi bersama. Registri versi, template dan aturan hadiah berada di kode server, sehingga tabel master usulan di bawah belum diperlukan.

| Tabel | Batas integritas dan isi |
|---|---|
| learning_sessions | FK child, ID unik, U(child_id,open_slot) dengan slot 1 untuk active/paused dan NULL untuk terminal. Seed privat, versi, checkpoint, mode dan jam UTC |
| challenges | FK gabungan profil dan sesi, satu ordinal per sesi, penghitung bantuan dan percobaan |
| attempts | FK gabungan profil dan tantangan, PK tantangan dan urutan, hasil dan assisted tanpa jawaban mentah |
| stage_progress | PK profil dan versi rilis, checkpoint maksimum, penyelesaian pertama, mastery_code NULL |
| reward_ledger | PK profil dan source_key, FK gabungan profil dan sesi, satu baris per bintang, rule_version dan waktu |
| learning_requests | PK profil dan hash kunci, sidik SHA-256 muatan, sesi, revisi dan hasil untuk rekonsiliasi |

Math Single memakai struktur learning yang sama. Untuk `math-single-1`, `stage_progress.checkpoint` menghitung babak lengkap (0–40). Pasangan parsial tidak disimpan sebagai jawaban mentah. Jalur DEV memakai SQLite `lantern.sqlite` dengan pemetaan profil preview milik akun atau slot sesi sintetis. Tidak ada perubahan skema.

20 Desember 2026 WIB · MariaDB development `luminova` di `10.12.120.58` memiliki 19 tabel. Migrasi 000003 CreateAvatars dan 000004 CreateLearning selesai pada batch 3. Keempat migrasi tercatat. Jangan mengulang migrasi.

Phase 08 memakai desain `avatars`, dengan `child_id` sebagai PK/FK dan waktu UTC. [Status penerapan](../management/PHASE_08_REPORT.md#penyimpanan).

Phase 07 menambah `children`, `child_settings`, `deletion_jobs` dan FK gabungan untuk `family_sessions.active_child_id`. [Skema aktual dan status penerapan](../management/PHASE_07_REPORT.md#database).

Phase 01 mengonfirmasi database aktif `luminova` pada MariaDB 10.4.22, utf8mb4, utf8mb4_general_ci, 0 tabel dan 0 view melalui SELECT metadata dengan PHP 8.4 dan MySQLi. Schema sebelumnya juga kosong saat verifikasi. Tidak ada data yang perlu dipindahkan. Database sebelumnya dipertahankan. Lihat [keputusan transisi](../management/DECISION_LOG.md). Tidak ada DDL, migration atau seeder yang dijalankan. Validasi ulang jumlah tabel, engine, collation, SQL mode, hak akses dan FK sebelum migration yang disetujui. Jangan membuat ulang database. Metadata jaringan dan kredensial hanya di konfigurasi lokal.

## Konvensi fisik

- Target MariaDB 10.4.22 melalui MySQLi. Tabel aplikasi memakai InnoDB, `utf8mb4` dan `utf8mb4_general_ci`. FK eksplisit bernama unik per skema, tipe dan signedness sama di kedua sisi. Indeks ditempatkan menurut query dan diverifikasi dengan EXPLAIN pada volume sintetis.
- Setiap baris memiliki PK `id BIGINT UNSIGNED` kecuali kunci komposit yang disebutkan. Resource eksternal memakai `public_id CHAR(36)` acak unik, ASCII biner. Jangan mengekspos PK berurutan. Kode, hash dan identitas provider harus dibandingkan case-sensitive menggunakan VARBINARY atau kolasi biner sesuai tipe.
- `created_at` dan perubahan mutable `updated_at` memakai DATETIME(3) UTC. `version` integer positif untuk concurrency. Durasi dalam detik nonnegatif, nilai reward bilangan bulat, status berbentuk kode tervalidasi, kolom wajib NOT NULL kecuali tanda `?`. Nilai belum diukur tetap NULL.
- Di tabel berikut `U` berarti UNIQUE, `I` indeks, panah adalah FK. ID bernama mengikuti tabel tujuan yang disebut. Berkas besar tinggal di penyimpanan aset. Konfigurasi terbatas berupa LONGTEXT dengan CHECK JSON_VALID dan validasi schema di aplikasi. [JSON MariaDB](https://mariadb.com/docs/server/reference/data-types/string-data-types/json) berbasis teks. Jangan mengandalkan binary JSON, operator khusus MySQL 8, UUID native, indeks parsial atau sintaks versi baru.

## Implementasi Phase 06 · 19 Desember 2026

[Migrasi CI4 2026-12-19-000001](../../backend/app/Database/Migrations/2026-12-19-000001_CreateParentIdentity.php) telah diterapkan satu kali pada `luminova` development. Sebelum eksekusi, skema kosong, InnoDB, utf8mb4 dan FK sesi aktif. Definisi serta inventaris objek awal disimpan dan dibaca ulang di folder lokal privat. Tidak ada baris lama untuk dicadangkan. Migrasi memeriksa target dan konflik nama serta mengaktifkan pemeriksaan FK hanya pada koneksinya. Jangan menjalankan ulang DDL ini pada skema yang sudah terisi.

Semua tabel aplikasi memakai PK `id`, BIGINT UNSIGNED di MariaDB. Ketujuh tabel turunan mempunyai FK `parent_id` ke `parents.id` dengan RESTRICT. Waktu UTC, DATETIME(3). Seluruh 9 tabel termasuk `migrations` terverifikasi InnoDB dan utf8mb4.

| Tabel | Kolom dan batas utama |
|---|---|
| parents | email ternormalisasi unik, full_name opsional untuk Google, status, verified_at, last_login_at, created_at, updated_at |
| parent_identities | Unik (issuer, subject) dan (parent_id, issuer). linked_at mencatat penautan. Issuer lokal memakai subjek berupa email ternormalisasi. |
| parent_credentials | parent_id unik, password_hash dan changed_at. Tidak ada kredensial lokal untuk akun Google saja. |
| family_sessions | session_digest unik, mode, auth_at, guardian_verified_at, last_seen_at, expires_at dan revoked_at. Indeks pemilik/pencabutan dan masa berlaku. |
| email_verifications, password_resets | Masing-masing token_digest unik, created_at, expires_at, used_at dan indeks pemilik/pemakaian serta kedaluwarsa. |
| consents | purpose, policy_version, action, recorded_at, verification_method. Perjanjian akun terpisah dari izin anak. |
| authentication_logs | event_type dan recorded_at, diindeks bersama pemilik. Tanpa kata sandi atau token. |

Jika pembuatan tabel terhenti, hentikan aktivasi akun, periksa metadata, FK dan riwayat migrasi, lalu minta persetujuan untuk perbaikan aditif. Jangan menghapus tabel. [Sistem autentikasi](AUTHENTICATION_SYSTEM.md) menjelaskan alur yang aktif. Tabel keluarga dan domain setelah bagian ini merupakan rancangan terdahulu untuk fase lanjutan. Identitas provider aktual terpisah dari `parents`.

## Keluarga dan akses

| Tabel | Kolom inti dan relasi | Kunci dan penggunaan |
|---|---|---|
| parents | issuer, subject, status, last_login_at? | U(issuer,subject). Identitas OIDC minimum, tanpa token provider |
| consents | parent_id → parents, purpose, policy_version, action, recorded_at, verification_method | I(parent_id,purpose,recorded_at,id). Riwayat grant/withdraw. Berlaku untuk tujuan keluarga yang dijelaskan |
| children | parent_id → parents, alias, status, version | U(parent_id,id), I(parent_id,status,id). Alias pendek pilihan orang tua, boleh sama |
| family_sessions | session_digest, parent_id → parents, active_child_id?, mode, auth_at, guardian_verified_at?, last_seen_at, expires_at, revoked_at? | U(session_digest), I(parent_id,revoked_at), I(expires_at). FK(parent_id,active_child_id) → children(parent_id,id) |
| child_settings | child_id → children, limit_seconds?, narration, music, effects, reduced_motion, contrast_mode, version | U(child_id). Nilai default konservatif, batas ditetapkan orang tua |
| avatars | child_id → children, manifest_version, rig_version, selections_json, version | U(child_id). Hanya ID opsi yang kompatibel dan dimiliki |
| deletion_jobs | parent_id? → parents, child_id?, scope, status, requested_at, due_at, completed_at?, retry_count | I(status,due_at), FK(parent_id,child_id) → children(parent_id,id). Putus tautan setelah purge |

Sesi pra-login singkat berada di penyimpanan sesi server terpisah dengan TTL, berisi state, nonce dan verifier sekali pakai. Sesi keluarga setelah login dirujuk dengan digest, bukan cookie mentah. Dalam mode anak wajib ada active_child_id. Saat kembali ke mode orang tua kosongkan ID itu. Konsistensi mode diperiksa juga oleh layanan.

## Katalog terbit dan versi

| Tabel | Isi dan FK | Kunci |
|---|---|---|
| curricula | code, revision, locale, status, approved_at? | U(code,revision,locale) |
| worlds | code, title_key, accent_key, manifest_version, sort_order | U(code) |
| skills | code, objective_key, rubric_version | U(code,rubric_version) |
| game_templates | code, revision, config_schema, evaluator_key | U(code,revision). Registry tertutup |
| stages | world_id → worlds, code, sort_order | U(world_id,code), I(world_id,sort_order) |
| stage_versions | stage_id → stages, curriculum_id → curricula, template_id → game_templates, revision, status, rule_json | U(stage_id,revision), I(curriculum_id,status) |
| levels | stage_version_id → stage_versions, ordinal, skill_id → skills, config_json | U(stage_version_id,ordinal), U(stage_version_id,id), I(skill_id) |
| prerequisites | stage_version_id → stage_versions, requires_version_id → stage_versions | PK pasangan, I(requires_version_id). Cek siklus sebelum terbit |

Versi terbit tidak diedit. Satu versi dipilih eksplisit per stage dalam rilis kurikulum aktif. Validasi keunikan pilihan dalam transaksi publikasi, tolak rilis ambigu. Prasyarat lintas dunia boleh menunjuk versi tertentu. Perubahan rubrik memerlukan pemetaan kesetaraan yang disetujui sebelum membawa hasil lama. [Aturan versi](../game/STAGE_PROGRESSION.md) berlaku selama sesi.

## Bukti permainan dan progres

| Tabel | Isi dan FK | Kunci |
|---|---|---|
| learning_sessions | child_id → children, stage_version_id → stage_versions, status, started_at, last_active_at, ended_at?, active_seconds, limit_seconds?, version | U(id,stage_version_id), U(child_id,id), I(child_id,status,started_at) |
| challenges | session_id, stage_version_id, level_id, turn_no, seed, generator_revision, task_mode, status, hint_step | FK(session_id,stage_version_id) → learning_sessions(id,stage_version_id), FK(stage_version_id,level_id) → levels(stage_version_id,id), U(session_id,turn_no) |
| attempts | challenge_id → challenges, sequence_no, answer_json?, outcome, assisted, hint_step, submitted_at | U(challenge_id,sequence_no). Simpan hanya ID pilihan yang perlu dan sementara |
| stage_progress | child_id → children, stage_version_id → stage_versions, last_completed_ordinal, completed_at?, best_stars, version | U(child_id,stage_version_id), I(child_id,completed_at) |
| skill_evidence | child_id → children, skill_id → skills, independent_count, assisted_count, last_practised_at, mastery_code? | U(child_id,skill_id). Inferensi dinonaktifkan sampai disetujui |
| operations | parent_id → parents, child_id?, operation_key, request_digest, route_code, status_code, result_ref?, result_version?, expires_at | FK(parent_id,child_id) → children(parent_id,id), U(parent_id,operation_key), I(expires_at) |

Agregat skill hanya menerima tugas dengan rubrik sepadan. Misalnya pencocokan berbantuan simbol tetap bisa menyelesaikan level, tetapi tidak menambah hitungan mandiri untuk pengenalan warna. Tutup atau kedaluwarsakan sesi terbengkalai sebelum membersihkan bukti. Pertahankan referensi hasil immutable minimal selama jendela idempotensi, kecuali ada penghapusan atau pencabutan akses.

Untuk ringkasan, filter `children.parent_id` dan child yang diizinkan terlebih dahulu. Agregasikan sesi dan progres secara terpisah sebelum digabung. Jangan menjumlahkan durasi setelah join attempts. Gunakan interval UTC setengah terbuka, dengan zona laporan eksplisit. Tanggal laporan MVP mengikuti **waktu mulai sesi** dan memuat durasi aktif sesi itu. Jelaskan bila sesi melewati tengah malam.

## Hadiah dan ekspansi bertahap

| Tabel | Isi dan FK | Kunci |
|---|---|---|
| reward_rules | code, revision, trigger_code, reward_type, amount, item_id? → items | U(code,revision). Rule bintang MVP tanpa item dapat didahulukan |
| reward_ledger | child_id → children, rule_id → reward_rules, source_key, session_id?, delta, granted_at | FK(child_id,session_id) → learning_sessions(child_id,id), U(child_id,source_key), I(child_id,granted_at) |
| items | code, category, asset_key, manifest_version | U(code) |
| inventory | child_id → children, item_id → items, quantity, equipped_slot? | U(child_id,item_id), I(child_id,equipped_slot) |
| achievements | code, kind, criteria_revision, title_key | U(code,criteria_revision). Termasuk trofi |
| child_achievements | child_id → children, achievement_id → achievements, earned_at | U(child_id,achievement_id) |
| home_slots | child_id → children, slot_code, item_id | U(child_id,slot_code), FK(child_id,item_id) → inventory(child_id,item_id) |
| pets | child_id → children, item_id, pose_key | FK(child_id,item_id) → inventory(child_id,item_id), U(child_id,item_id) |

Bila katalog item belum dibuat, migration bintang menunda kolom dan FK `item_id` sampai Phase 12. Unlock diturunkan dari prasyarat dan progres. Simpan snapshot inventaris dan saldo hanya jika dapat direkonsiliasi terhadap ledger. Jangan menyimpan ranking.

## Batas transaksi dan siklus hidup

1. Verifikasi parent, mode, consent dan child. Kunci baris child lalu sesi dalam urutan tetap. Izinkan satu sesi bermain terbuka per profil. Periksa kunci operasi sesudah ownership, sebelum menilai versi. Tolak isi berbeda dengan kunci sama.
2. Pada submit, kunci challenge dan cek urutan. Tulis attempt, ubah progres dan bukti minimum, berikan hibah unik bila memenuhi syarat, perbarui sesi dan referensi hasil dalam satu transaksi. Saat gagal rollback seluruh unit. Konflik unik ditangani dengan membaca hasil yang sudah sah. Retry deadlock dibatasi.
3. FK default RESTRICT. Blokir akses saat hapus diminta, cabut sesi, hapus dari daun ke akar dalam batch resumable. Putuskan referensi job sebelum menghapus child/parent, termasuk operasi, inventaris, bukti dan consent sesuai kewajiban retensi. Katalog tetap ada. Lihat [kebijakan privasi](../standards/SECURITY_PRIVACY.md).
4. Urutan migration kelak mengikuti dependensi keluarga → katalog → sesi → progres → ledger → fitur tambahan. Setiap perubahan memiliki preflight, estimasi lock, backup dan latihan pemulihan terpisah. DDL MariaDB dapat melakukan implicit commit. Utamakan koreksi forward, seeder katalog idempoten dan fixture keluarga sintetis hanya di DB uji.
