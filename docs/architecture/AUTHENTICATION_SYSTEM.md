# Sistem autentikasi akun orang tua

[Integrasi keluarga Phase 07](FAMILY_MANAGEMENT.md) mempertahankan satu identitas orang tua. Gerbang wali aktif hanya dengan adapter pengujian.

**Phase 06 · 19 Desember 2026.** [Buka dialog lokal](http://127.0.0.1:5173/masuk) · [Kontrak HTTP](API_SPECIFICATION.md) · [Skema](DATABASE_SCHEMA.md) · [Bukti dan batas pengujian](../management/PHASE_06_REPORT.md).

## Batas kewenangan

Akun untuk orang tua atau wali. Gunakan data sintetis selama pengembangan. Identitas, kepemilikan email, bukti kewenangan wali dan izin pemrosesan data anak adalah empat hal berbeda. Setelah login, mode tetap `pending_guardian`. `guardianVerified` serta `hasConsent` tetap bernilai false untuk akses anak. Perjanjian akun hanya dicatat untuk `parent_terms_privacy` dan tidak membuka profil, permainan atau dasbor. Ikuti [D10, D32 dan D34](../management/DECISION_LOG.md).

## Arsitektur

[Dialog React](../../frontend/src/features/landing/ParentSignIn.tsx) menggunakan [adapter sesi](../../frontend/src/app/session.tsx) dan komponen bersama. [Filter](../../backend/app/Filters/IdentityRequest.php) memeriksa permintaan perubahan dan [controller](../../backend/app/Controllers/Api/V1/IdentityController.php) mengembalikan respons privat. [LocalAccount](../../backend/app/Identity/LocalAccount.php) mengelola email dan kata sandi. [ParentAuthentication](../../backend/app/Identity/ParentAuthentication.php) memegang siklus sesi dan alur Google. Keduanya memakai [IdentityRepository](../../backend/app/Identity/IdentityRepository.php) yang sama.

Setiap metode mengarah ke `parents.id`. `parent_identities` memetakan pasangan issuer dan subject. `parent_credentials` menyimpan satu hash lokal per akun. `family_sessions` melacak sesi, `email_verifications` dan `password_resets` melacak tautan. `consents` merekam versi perjanjian akun, `authentication_logs` merekam jenis kejadian, pemilik dan waktu. Seluruh relasi menggunakan `parent_id`. Penyeragaman email dilakukan dengan membuang spasi di tepi dan mengubah huruf ASCII ke kecil, tanpa menghapus titik atau bagian setelah tanda tambah.

## Pendaftaran dan login lokal

1. Pada `/masuk` pilih **Daftar Sekarang**. Isi nama orang tua, email, kata sandi beserta konfirmasi dan persetujuan. UI menampilkan indikator panjang dan variasi karakter. Server memeriksa bentuk data, kesamaan kata sandi dan panjang 12–128 karakter. Gunakan frasa unik. Jangan masukkan data anak.
2. Server membuat akun `pending_email`, metode lokal, hash dan persetujuan secara transaksional. Argon2id digunakan jika tersedia. Fallback PHP berbasis bcrypt membatasi 72 byte. Pencocokan memakai `password_verify`. Server memperbarui hash yang perlu diganti saat login.
3. Setelah transaksi berhasil, server menyiapkan tautan. Gangguan pengiriman tidak menghapus akun. Respons 202 generik juga dipakai untuk alamat duplikat. Jangan menyimpulkan email sudah dikirim dari status ini. Akun yang belum terverifikasi hanya dapat masuk secara terbatas dan meminta pengiriman ulang.
4. Masuk dengan email dan kata sandi di browser baru atau setelah server dihidupkan kembali. Server memuat akun dari MariaDB. Kata sandi salah dan akun tidak dikenal menghasilkan pesan kegagalan yang sama. Tidak ada akun di penyimpanan browser.
5. Hanya akun yang sudah membuktikan email dapat menautkan Google. Persetujuan untuk membuat akun memakai versi `parent-2026-12-19`. Teks lokal untuk pengujian perlu ditinjau PO dan penelaah privasi sebelum penggunaan nyata.

## Email dan pemulihan

[AccountMailer](../../backend/app/Identity/AccountMailer.php) mengirim tautan sekali pakai ke alamat tujuan. Masa verifikasi 24 jam dan reset 30 menit. Token acak 32 byte dikirim melalui fragmen URL `/masuk`, dihapus dari bilah alamat dan dikirim melalui POST setelah tindakan pengguna. Hanya digest SHA-256 yang disimpan di tabel tautan. Jangan menyalin tautan ke laporan, log atau tangkapan layar.

- **Kirim ulang verifikasi** dan **Lupa kata sandi** menerima email. Tunggu setidaknya 60 detik per jenis dan akun. Penerbitan baru menutup tautan sebelumnya dari jenis yang sama. Permintaan yang tidak memenuhi syarat tetap menerima jawaban umum.
- Konfirmasi verifikasi mengaktifkan email. Untuk reset, masukkan kata sandi baru dan konfirmasi. Pemakaian token, penggantian hash, verifikasi alamat dan pencabutan sesi terkait berjalan dalam satu transaksi. Pengguna perlu masuk lagi. Pemberitahuan perubahan keamanan mencakup reset serta penambahan metode masuk.
- Akun yang hanya memakai Google harus masuk melalui Google lebih dulu sebelum menambah kata sandi. Formulir pemulihan tidak menambahkan metode secara otomatis.

## Google dan penautan

Google opsional. Gunakan klien web OIDC, origin HTTPS terisolasi dan [adapter backend](../../backend/app/Identity/GoogleOpenId.php). Alur authorization code memakai PKCE S256, state, nonce dan satu permintaan aktif per sesi selama 600 detik. Server memvalidasi tanda tangan RS256, issuer, audience, azp bila relevan, waktu, nonce dan subject. Scope `openid email` diperlukan untuk mencegah duplikasi serta memeriksa email saat penautan. Nama Google, access token dan refresh token tidak disimpan.

- **Masuk Google.** Cari berdasarkan issuer dan subject. Buat akun baru hanya jika email terverifikasi dan belum terdaftar. Bila alamat sudah digunakan tanpa kecocokan identitas, masuk dahulu dengan metode yang terhubung. Tidak ada penggabungan otomatis berdasarkan email.
- **Akun lokal ke Google.** Verifikasi email, masuk atau konfirmasi kata sandi dalam lima menit terakhir, pilih tautkan lalu selesaikan OIDC dengan alamat terverifikasi yang sama. Server memeriksa pemilik sesi, waktu dan keunikan metode.
- **Akun Google ke lokal.** Setelah login Google atau verifikasi ulang yang masih baru, pilih tambah kata sandi. Konfirmasikan sandi dan ketentuan akun. ID orang tua tetap sama.
- Pembatalan atau penolakan kembali ke `/masuk` tanpa query. Reauth Google harus cocok dengan pemilik sesi. Pemilihan akun Google belum membuktikan kewenangan wali.

## Sesi dan lingkungan

- Ikuti [setup](../../README.md). Gunakan PHP 8.4 khusus proyek. Migrasi development sudah diterapkan. Jangan mengulang inisialisasi atau menyalin akun dari tempat lain.
- [Contoh konfigurasi](../../backend/.env.example) hanya untuk nama pengaturan. Isi nilai privat di `backend/.env` yang diabaikan Git atau penyimpanan rahasia. Origin HTTP development bawaan `http://127.0.0.1:5173` dan CI4 `http://127.0.0.1:8080/`. Pastikan `AUTH_WEB_ORIGIN` sama persis dengan halaman frontend. Akses memakai proksi `/api/`. HTTP hanya berlaku di loopback development. Produksi memerlukan HTTPS.
- Google aktif bila `GOOGLE_ENABLED` mengizinkan, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` dan `GOOGLE_REDIRECT_URI` terisi, serta callback sama persis dengan origin HTTPS `app.baseURL` ditambah `/api/v1/auth/google/callback`. Redaksi query di proxy, server dan pemantauan sebelum menjalankan OAuth nyata. Gunakan `GOOGLE_ENABLED=false` untuk menonaktifkan.
- SMTP memakai `AUTH_SMTP_HOST`, `AUTH_SMTP_PORT`, `AUTH_SMTP_CRYPTO` (tls atau ssl), `AUTH_SMTP_USER`, `AUTH_SMTP_PASS` dan `AUTH_SMTP_FROM`. Untuk penampung lokal development gunakan host loopback, port penampung dan `none`. Jangan mengirim data uji ke layanan eksternal. PHPUnit memakai adapter terisolasi. Kredensial tidak boleh masuk variabel publik frontend.
- Cookie sesi server HttpOnly, SameSite=Lax dan Secure pada HTTPS. CSRF berputar setelah mutasi. Baca ulang `GET /api/v1/session` sebelum aksi berikut. Batas tanpa aktivitas 30 menit. Permintaan sah memperbarui masa berlaku sesi akun orang tua aktif hingga 8 jam sejak aktivitas terbaru. Mode anak dan akun menunggu verifikasi mempertahankan batas akhir sesi. Autentikasi ulang tetap merotasi sesi. Keluar mencabut sesi ini atau semua sesi milik akun. Tab lain memeriksa ulang melalui BroadcastChannel. Perangkat berbeda memeriksa status saat permintaan sesi berikutnya.

## Diagnosis

### Preview HTTPS jaringan development (memerlukan izin PO)

Login HTTP melalui IP LAN ditolak oleh kebijakan origin; `AUTH_WEB_ORIGIN` beralamat IP HTTP tidak membuka akses tersebut. Jangan menghapus pemeriksaan origin, CSRF atau Secure cookie. Jalur HTTPS opsional pada Vite diaktifkan di lingkungan Windows pada 21 Desember 2026 setelah persetujuan spesifik PO. Pengujian browser dan kepercayaan sertifikat perangkat tetap harus diverifikasi terpisah.

Pada PowerShell modern, `./scripts/dev-certificate.ps1 -Address IP_KOMPUTER` membuat sertifikat DEV 30 hari beserta private key di `.local/tls/` yang diabaikan Git. Script tidak memasang sertifikat pada trust store. Gunakan sertifikat terpercaya untuk penggunaan nyata. Persetujuan/peringatan sertifikat di browser dilakukan sendiri oleh PO.

Untuk aktivasi yang telah diizinkan, `frontend/.env` memuat `FRONTEND_HOST`, `LUMINOVA_TLS_KEY=../.local/tls/dev-key.pem` dan `LUMINOVA_TLS_CERT=../.local/tls/dev-cert.pem`. Atur `app.baseURL` backend ke origin HTTPS frontend dengan garis miring akhir dan `AUTH_WEB_ORIGIN` ke origin yang sama. `LUMINOVA_DEV_TLS_PROXY=true` hanya mengaktifkan kepercayaan proxy loopback di development dengan baseURL HTTPS. Backend tetap terikat 127.0.0.1. Vite menimpa header forwarded proto/IP berdasarkan koneksi sebenarnya; jangan meneruskan nilai dari klien. Restart layanan setelah perubahan. Tanpa flag serta berkas TLS lokal, perilaku default Mac tetap loopback HTTP.

Pemulihan: hapus kedua variabel TLS frontend dan flag proxy backend, pulihkan `app.baseURL=http://127.0.0.1:8080/` serta `AUTH_WEB_ORIGIN=http://127.0.0.1:5173`, lalu restart. Origin jaringan HTTP hanya untuk preview halaman, bukan login.

| Gejala | Langkah aman |
|---|---|
| Google belum tersedia | Periksa pengaturan HTTPS dan callback. Email tetap dapat digunakan. |
| Email tidak masuk | Periksa SMTP, folder spam, alamat pengirim dan batas pengiriman. Coba ulang sesudah satu menit. Gunakan tautan terbaru. |
| 401, 403 atau 410 | Periksa sesi, origin, CSRF, waktu reauth dan kedaluwarsa tautan. Hindari pengulangan otomatis mutasi. |
| 429 | Hormati Retry-After. Perubahan dibatasi menurut rute, jaringan, sesi dan email bila ada. |
| 503 | Bedakan health dan status DB. Periksa akses, FK sesi dan tabel melalui metadata di lingkungan yang diizinkan. Jangan mengaktifkan FK secara global. |
| Sesi tidak pulih | Pastikan origin tetap sama, cookie diizinkan, direktori sesi CI4 tersedia dan batas waktu belum lewat. Login ulang memakai akun yang sama. |

Pertahankan [kebijakan keamanan](../standards/SECURITY_PRIVACY.md). Sebelum produksi, tinjau penghapusan terjadwal untuk tautan, sesi dan log sesuai kebijakan retensi, hak minimum, TLS database, dukungan versi server, privasi dan pemulihan.
