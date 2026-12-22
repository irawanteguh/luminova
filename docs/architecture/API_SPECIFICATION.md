# Luminova · Kontrak REST v1

## Math Mountain · Battle

`GET /api/v1/dev/children/{host}/math-battle` menyediakan profil yang memenuhi syarat, pertandingan sesi, waktu server dan token CSRF. Hanya untuk DEV lokal, profil desain dari keluarga yang berwenang atau pasangan sintetis Luna dan Sora. Profil tunggal dapat melihat syarat bermain. Setiap permintaan memeriksa kembali kepemilikan dan ketersediaan kedua profil.

`POST` pada URL yang sama memerlukan CSRF dan `action`. Gunakan `start` dengan `opponent` berbeda, `level` 1–20, `rounds` 3/5/7, `questions` 5/10/15 dan boolean `timed`. Untuk `finish`, `next` dan `leave` sertakan `id` dan `round` terkini. Pada `finish`, `answers` berisi dua daftar set berurutan, masing-masing memetakan ID soal ke ID jawaban. Server memvalidasi set dan menghitung pemenang ronde. Jawaban sementara ada di peramban. Hasil ronde dan tenggat disimpan dalam sesi PHP tanpa migrasi atau perubahan progres Single.

## Math Mountain · Single

Gunakan endpoint learning-sessions yang sama dengan RoboRules. POST start menerima `stageVersionId` bernilai `math-single-1`. Level baru terbuka berurutan. Untuk latihan kirim `practiceLevel` bilangan bulat 1–20 yang sudah selesai. Battle memakai endpoint DEV terpisah. Tautan lama `jembatan-bentuk` tetap terpisah.

GET current menambahkan `mathRounds` (0–40) per profil, juga ketika tidak ada sesi. Pada Single, `best` dan `checkpoint` menghitung babak. Tantangan berisi `levelId`, `round` (1 atau 2) serta lima kartu di masing-masing `questions` dan `answers`. Setiap kartu memiliki ID posisi dan `text` ID/EN. Urutan tetap selama babak dalam sesi yang sama.

POST attempts mengirim `challengeId`, `sequence` dan seluruh pasangan pilihan pada babak aktif, misalnya `{"answer":{"pairs":{"q0":"a2","q4":"a0"}}}` untuk bagian jawaban. Satu kartu hanya boleh dipakai sekali. ID tidak valid atau pemakaian ganda menghasilkan 422. Hasil `retry` berarti ada kesalahan, `matched` berarti 1–4 pasangan benar dan `correct` berarti kelima pasangan benar. Setiap percobaan menggunakan CSRF, If-Match dan Idempotency-Key. Klien mengikuti Retry-After singkat pada 429 dengan kunci dan versi yang sama. Di DEV, percobaan Math Single memakai token CSRF dari respons terakhir tanpa GET tambahan. Jika POST ditolak dengan 403, klien membaca current dan hanya mencoba sekali lagi bila token sudah berubah, ID sesi serta revisi tetap sama. Jalur keluarga tetap membaca sesi sebelum menulis.

## Desain karakter DEV

GET/POST `/api/v1/dev/family/designs` untuk daftar atau buat dan GET/PUT pada akhiran ID publik 32 digit heksadesimal untuk baca atau ubah. Hanya akun aktif terverifikasi pada sesi pending_guardian. Pemilik ditentukan dari sesi server. Muatan hanya alias, selections, manifestVersion dan rigVersion. CSRF, Idempotency-Key saat membuat, If-Match versi avatar saat mengubah. Versi usang menghasilkan 412 dan profil milik keluarga lain menghasilkan 404. GET tidak memberi akses ke anak aktif.

## Phase 11A · Coding City

Katalog adventure-11a-animals menampilkan robo-rules-1 dan tiga entri coming_soon. Start robot-1 atau versi tanpa template mengembalikan 410. GET current menyertakan roboBest dan retired saat sesi lama ditutup. POST start menerima stageVersionId robo-rules-1 dengan practiceLevel opsional berupa integer 1 sampai roboBest. Sesi latihan memakai taskMode practice. Snapshot challenge.arena menyertakan grid, links, allowed, name, instruction, tip, maxMoves dan maxBlocks tanpa solusi.

POST attempts menggunakan challengeId, sequence dan answer.program berupa daftar string datar, contoh ["x9","M","end"]. Maksimal 4096 byte, 128 token termasuk penutup, 64 blok dan batas level [sesuai template](../engine/GAME_TEMPLATE.md). Struktur JSON salah ditolak dengan 400, instruksi tak sah dengan 422. Program sah yang gagal menghasilkan retry. Gunakan CSRF, Idempotency-Key dan If-Match seperti sebelumnya.

Nama aplikasi mengikuti [identitas bersama](../../config/brand.json). Peralihan merek mempertahankan path v1 dan format JSON. Probe memeriksa database tujuan di konfigurasi lokal tanpa menyebut identitas infrastruktur dalam respons. Cookie sesi yang disiapkan bernama `luminova_session`. Belum ada sesi login aktif pada Phase 01.

Base path `/api/v1`, JSON UTF-8. Loopback HTTP khusus development. Target deployment memakai HTTPS satu origin. Semua ID di jaringan opaque. Waktu ISO 8601 UTC, interval `from` inklusif dan `to` eksklusif. Gunakan `locale=id-ID` untuk contoh. Seluruh endpoint privat dan bootstrap mengirim `Cache-Control: no-store`.

## Endpoint aktif Phase 01

| Metode dan path | Izin | Kontrak |
|---|---|---|
| GET `/health` | Publik tanpa sesi | 200, `data.status` bernilai `ok`. Tidak bergantung pada database |
| GET `/status` | Hanya development dan REMOTE_ADDR loopback | 200, `data.database` berisi connected, connectMs dan queryMs dari koneksi terpisah serta SELECT read-only. Konfigurasi atau koneksi gagal → 503 generik. Di luar development → 404 |

Keduanya menolak query parameter tambahan dengan 400, memakai ID permintaan acak, kebijakan no-store, nosniff, CSP, larangan framing, tanpa detail server. Tidak ada CORS lintas origin. Gunakan proxy Vite di `/api/`. Rute yang tidak terdaftar menghasilkan 404 JSON. Status tidak boleh dipublikasikan melalui reverse proxy ke mesin lain karena proxy lokal dapat tampak sebagai loopback.

## Identitas yang tersedia pada Phase 06

[Controller CI4](../../backend/app/Controllers/Api/V1/IdentityController.php) menerima JSON di origin yang sama. Gunakan [panduan autentikasi](AUTHENTICATION_SYSTEM.md) untuk prasyarat, konfigurasi dan relasi. Semua path berikut relatif terhadap `/api/v1`.

| Metode dan path | Input dan hasil |
|---|---|
| GET `/session` | Tanpa query. Balasan 200 berisi `mode` (guest atau pending_guardian), `csrf`, `notice`, `googleEnabled`, `hasLocal`, `hasGoogle`, `emailVerified`, `guardianVerified=false` dan `hasConsent=false`. Mode unavailable bila transport tidak diizinkan. DB gagal menghasilkan 503. |
| POST `/auth/register` | `name, email, password, confirmation, accepted=true`. Balasan 202 generik untuk permintaan valid termasuk duplikat. |
| POST `/auth/login` | `email, password`. 200 authenticated atau 401 generik. |
| POST `/auth/google/start` | `intent` bernilai login bagi tamu, reauth atau link untuk pemilik sesi. 200 dengan `authorizationUrl` jika Google aktif. Alur aktif maksimal 600 detik. |
| GET `/auth/google/callback` | `state` dan tepat satu dari `code` atau `error`. Kembali dengan 303 ke `/masuk` tanpa query. Periksa sesi untuk hasil. |
| POST `/auth/reauthenticate` | `password` dari pemilik sesi lokal. 200 authenticated. Sesi dirotasi sesuai kebijakan masa berlaku. |
| POST `/auth/add-password` | `password, confirmation, accepted=true`. Akun Google terverifikasi dengan sesi baru dan tanpa kredensial lokal. 200 linked. |
| POST `/auth/resend-verification`, `/auth/forgot-password` | `email`. 202 generik. Tautan verifikasi berlaku 24 jam, reset 30 menit. |
| POST `/auth/verify-email` | `token` sekali pakai. 200 verified atau 410. |
| POST `/auth/reset-password` | `token, password, confirmation`. 200 reset atau 410. Cabut semua sesi akun terkait. |
| POST `/auth/logout`, `/auth/logout-all` | Objek kosong `{}`. Cabut sesi ini atau seluruh sesi pemilik, hapus cookie lalu balas 204 tanpa body. |

POST memerlukan origin persis, cookie sesi, header `X-CSRF-Token` dan `application/json` maksimal 4.096 byte tanpa query. Ambil ulang sesi usai mutasi, termasuk setelah penolakan. Balasan sukses JSON memakai `data` dan `meta.requestId`. Balasan 202 menyatakan `result=accepted` dan `mailConfigured` tanpa menjamin keberadaan akun atau penerimaan email. Kegagalan memakai `error.code`, `error.messageKey`, `error.requestId`. Kode 400 untuk bentuk permintaan, 401 untuk kredensial atau sesi, 403 untuk batas akses, 410 untuk tautan, 422 untuk validasi, 429 untuk pembatasan dan 503 untuk kegagalan layanan.

Bagian di bawah menjelaskan kontrak sasaran fase berikutnya. Untuk subset Phase 07 yang tersedia dan batas lingkungan, lihat [kontrak keluarga](FAMILY_MANAGEMENT.md).

## Konvensi dan akses

- **T** tamu dengan sesi bootstrap. **P** orang tua terautentikasi dalam mode pengelolaan. **A** mode bermain dengan consent aktif dan profil terkunci. **P+** memerlukan verifikasi ulang yang masih segar. Otorisasi berdasarkan sesi server, bukan parameter role. `{child}` harus milik parent dan pada mode A harus sama dengan profil aktif. Turunkan pemilik seluruh resource turunan lewat relasi.
- `GET /session` mengembalikan mode, konteks profil minimal bila berlaku dan token CSRF untuk disimpan di memori. Semua mutasi memakai header `X-CSRF-Token`, validasi origin dan cookie sesi. Callback GET OIDC menggunakan state terikat sesi, nonce dan PKCE. Rotasi sesi mengharuskan bootstrap ulang.
- Bentuk sukses `{data, meta: {requestId}}`. Koleksi menggunakan `limit` usulan 20, maksimum 50 dan cursor opaque di `meta.nextCursor`. Jangan menerima sort atau rentang waktu bebas tanpa batas. `201` untuk create, `200` untuk baca, aksi dan pembaruan, `202` untuk penghapusan asinkron, `204` tanpa body untuk logout. Redirect OIDC memakai `303`.
- `Idempotency-Key` acak per niat untuk create, submit, hint, perubahan sesi belajar dan permintaan hapus. Replay dalam masa simpan mengembalikan hasil operasi yang sama setelah otorisasi. Kunci sama dan isi berbeda → `409`. Jangan menyimpan body privat penuh di cache replay. Operasi tanpa hasil tersimpan direkonsiliasi lewat GET. PATCH/PUT dan transisi sesi belajar menggunakan ETag versi kuat dan `If-Match`. Tanpa prasyarat → `428`, versi usang → `412`. Replay yang cocok diperiksa sebelum versi.
- `{error: {code, messageKey, fields?, requestId}}` tanpa stack trace, input mentah atau detail pemilik. `400` format, `401` sesi kedaluwarsa, `403` mode/consent/CSRF, `404` ID asing atau tidak ada, `409` konflik aturan atau sesi, `422` validasi, `429` limit dengan Retry-After, `503` sementara. Jawaban kurang tepat adalah hasil belajar `200`.

## Identitas dan keluarga

| Metode dan path | Akses | Masukan → hasil |
|---|---|---|
| GET `/session` | T/P/A | Sesi minimum, mode, CSRF dan sinyal izin, tanpa daftar saudara di A |
| POST `/auth/google/start` | T/P/A | intent login atau reauth → URL otorisasi terikat state, tujuan kembali dari allowlist |
| GET `/auth/google/callback` | T/P/A | code + state atau penolakan → validasi backend, rotate, redirect lokal bersih. Reauth harus cocok dengan pemilik |
| POST `/auth/logout` | P/A | Cabut sesi, bersihkan state → 204 |
| GET, POST `/consents` | P untuk baca, P+ untuk tulis | purpose, policyVersion, action grant/withdraw → catatan berlaku. Withdraw menghentikan pemrosesan terkait |
| GET, POST `/children` | P | Daftar atau alias setelah consent → kartu profil + versi |
| GET, PATCH `/children/{child}` | P | Baca atau ubah alias tervalidasi → profil dan ETag |
| POST `/children/{child}/activate` | P | Masuk mode A, rotate sesi dan batasi konteks. Kembali ke P melalui reauth |
| GET, PUT `/children/{child}/settings` | P/A baca, P tulis | Batas detik, preferensi audio dan aksesibilitas → pengaturan efektif. A boleh meredam lokal |
| GET, PUT `/children/{child}/avatar` | P/A | `manifestVersion`, `rigVersion`, `selections`, `version`, `requiresReview`. ETag `"0"` untuk avatar baru. PUT memerlukan `If-Match`, CSRF dan katalog yang sesuai. [Batas aktivasi dan penyimpanan](../management/PHASE_08_REPORT.md#penyimpanan). |
| GET `/children/{child}/summary` | P | from, to, timeZone → stage, aktivitas, detik aktif, bukti per skill dan rekomendasi yang diizinkan |
| DELETE `/children/{child}` atau `/account` | P+ | Konfirmasi scope → 202, referensi permintaan dan estimasi. Cabut akses ke data yang ditandai |
| GET `/deletions/{job}` | P | Status milik keluarga selama akun aktif. Untuk hapus akun tampilkan tanda terima saat permintaan diterima |

**Gerbang orang tua.** Selama bukti wali belum terpenuhi, identitas dari callback hanya mengizinkan bootstrap terbatas. Usulan `POST /auth/guardian/challenge` dan `POST /auth/guardian/verify` menerbitkan lalu memverifikasi tantangan sekali pakai yang terikat sesi, intent dan pemilik. Hanya hasil verifikasi sah yang mengaktifkan P atau memperbarui P+. Format bukti bergantung pada metode yang disetujui. Login ulang dari perangkat dengan SSO tersimpan tetap melewati gerbang ini. Setelah hapus akun, pencabutan sesi mengalahkan replay dan akses status.

## Permainan

Semua path berikut relatif ke `/children/{child}`, mode A. GET katalog dan koleksi hadiah juga boleh di P untuk pratinjau keluarga. Client tidak dapat mengirim skor, durasi otoritatif, kepemilikan atau jumlah hadiah.

| Metode dan path | Masukan → hasil |
|---|---|
| GET `/worlds` dan GET `/worlds/{world}/stages` | Mode A. Respons berversi, status portal, landmark dan pratinjau. World tak dikenal 404. World yang belum berizin 403. Pratinjau tidak menyediakan jawaban, progres atau aksi gameplay. [Lingkup Phase 09](../management/PHASE_09_REPORT.md). |
| POST `/learning-sessions` | stageVersionId → sesi, ETag, sisa batas waktu, challenge pertama atau 409 bila masih terbuka |
| GET `/learning-sessions/current` | Sesi terbuka atau data null. Untuk pemulihan sesudah refresh |
| GET `/learning-sessions/{session}` | Snapshot, challenge saat ini, hasil terakhir dan hadiah terkonfirmasi |
| POST `/learning-sessions/{session}/hints` | challengeId → hint berikut dan versi. Bantuan menggunakan challenge yang sama |
| POST `/learning-sessions/{session}/attempts` | challengeId, sequence, answer terbatas sesuai template → outcome, feedback, progres dan challenge berikut atau hasil akhir |
| POST `/learning-sessions/{session}/events` | kind heartbeat, pause, resume atau abandon → status, waktu efektif, ETag. Penyelesaian hanya dari evaluator |
| GET `/progress`, `/rewards`, `/inventory`, `/achievements` | Snapshot per profil dan riwayat berhalaman |
| GET, PUT `/home` dan `/pets` | Fase lanjutan. Penempatan dan pilihan pose hanya atas item yang dimiliki |

## Katalog Preschool dan puzzle

GET worlds mengembalikan version, groups dan worlds. Versi adventure-11a-animals menyertakan satu grup preschool. Daftar members berurutan color-kingdom, number-island, alphabet-forest dan animals. Tiga status pertama locked dan Animals berstatus available. GET stages mengembalikan 403 untuk tiga pulau terkunci dan 404 untuk preschool karena ID grup hanya untuk navigasi.

Pada klien, ?group=preschool membuka peta kedua. Tautan lama ke kebun-lentera, dermaga-buah dan pohon-berbisik diganti dengan tautan grup dan parameter focus sesuai ID pulau. Klien melepaskan stage, play dan result tanpa meminta sesi. Permintaan memulai rilis lantern-1, count-1 atau letter-1 ditolak dengan 410. Pembacaan sesi kedaluwarsa tetap dapat menampilkan riwayat.

Animals memakai stage animal-picnic dan release animals-1. GET current menyertakan animalRounds. Tiap ronde menyediakan levelId, round, animalClue, animals dan options. Percobaan mengirim answer.servings sebagai objek ID hewan ke ID piring. Server memvalidasi kelengkapan, kepemilikan sesi, opsi unik dan kecocokan sebelum menyimpan checkpoint. Level selesai bisa diulang dengan practiceLevel.

Jalan Ubin dan Jembatan Bentuk menerima taskMode visual dan [answer.pieces](../engine/GAME_TEMPLATE.md) pada endpoint yang sama.

## Implementasi lokal Phase 10

Enam operasi learning-sessions pada tabel tersedia di balik FamilyService. Jalur DEV khusus loopback memakai `/api/v1/dev/children/preview/learning-sessions` dengan operasi identik dan csrf pada respons. Tidak mengubah consent atau profil keluarga. Untuk Jalan Ubin gunakan `stageVersionId=pattern-1`, taskMode visual dan restart boolean opsional. GET current tanpa sesi mengembalikan `data.session=null`. Setiap POST membutuhkan kunci idempoten, setiap transisi sesi yang ada juga membutuhkan If-Match.

Snapshot aktual memakai `status`, `challenge`, `checkpoint`, `best`, `outcome`, `star` dan `newStar`. [Ringkasan faktual](../engine/LEARNING_ENGINE.md) tersedia melalui GET sesi. Satu star menunjukkan kepemilikan. newStar hanya true pada respons pemberian pertama. Replay membawa replayed dan snapshot terbaru. Bila operasi telah disusul revisi baru, outcome lama tidak diulang. Versi ditarik ditolak 410 saat mulai.

## Contoh alur sintetis · Jalan Ubin

Kirim ID keping dari tantangan aktif ke POST /api/v1/children/c1/learning-sessions/s1/attempts dengan kunci baru dan ETag sesi saat ini. Berikut contoh untuk tantangan q3 saat pemain memilih piece-1.

~~~json
{"challengeId":"q3","sequence":1,"answer":{"pieces":["piece-1"]}}
~~~

Server memeriksa pola. Jawaban benar menghasilkan outcome correct dan memperbarui checkpoint. Jawaban keliru menghasilkan retry pada tantangan yang sama.

Bila respons hilang, kirim ulang kunci, body dan versi awal yang sama, atau baca snapshot. Jangan memutar hadiah dua kali untuk grant yang sama. Jika `412`, muat snapshot dan buang input usang. `409 challenge_closed` tidak membuka ulang level. Klien mengurutkan heartbeat dan submit agar tidak bersaing pada ETag. Hentikan retry ketika sesi atau izin hilang. Lihat [transaksi](DATABASE_SCHEMA.md), [progres](../game/STAGE_PROGRESSION.md) dan [uji kontrak](../standards/TESTING_STRATEGY.md).
