# Keamanan, privasi anak dan kesiapan rilis

**Batas kepercayaan.** Browser, parameter profil, aset masukan dan respons pihak ketiga tidak dipercaya. Orang tua adalah pemilik akun. Profil anak berada di bawah satu parent, tanpa login mandiri. Kunci akses meliputi identitas, mode, persetujuan aktif untuk tujuan yang benar, hubungan kepemilikan dan status penghapusan. Tolak secara default.

## Batas implementasi Phase 01

- Hanya GET health dan status. Status memerlukan development serta alamat loopback, tidak diizinkan di production. Jangan meneruskan server development melalui proxy publik. Vite hanya membaca direktori frontend dan satu GLB uji melalui middleware eksplisit.
- Tidak ada registrasi, identitas aktif atau login simulasi. Konfigurasi OIDC kosong, guard frontend tertutup, dan FamilySession di backend diuji terpisah. Belum ada route domain yang menerima objek keluarga. Pengujian ownership tidak membuktikan login atau pencabutan sesi end-to-end.
- Auto-route, toolbar, debug trace web dan page cache dinonaktifkan. Tidak ada origin CORS yang dibuka. Query tambahan ditolak. Log aplikasi hanya menyimpan kode error kritis dan ID korelasi pada kegagalan API. Jangan publikasikan konfigurasi lokal, trace dan log. Header API diperiksa melalui HTTP. Cookie Secure dan CSRF berbasis sesi untuk mutasi telah dikonfigurasi. Pengujian lengkap menunggu fitur mutasi HTTPS.
- Akun development yang disediakan memiliki hak tinggi. Server 10.4 sudah berakhir dukungan. Kueri saat ini sebatas SELECT, tidak ada jaminan read-only pada level privilege atau bukti TLS database. Siapkan identitas terpisah berhak minimum, DB pengujian terisolasi, server terdukung dan enkripsi sebelum produksi. Jangan gunakan data anak.

## Batas implementasi Phase 06

[Dua metode masuk](../architecture/AUTHENTICATION_SYSTEM.md) menghasilkan sesi `pending_guardian`. D10 menahan seluruh hak keluarga. Email terverifikasi dan perjanjian akun tidak memberi hak atas data anak. Jangan menggabungkan pemilik hanya berdasarkan email. Penautan memerlukan sesi pemilik baru (maksimal 5 menit), verifikasi alamat dan metode yang sesuai. Uji memakai data sintetis.

Kata sandi diproses dengan API hash PHP dan Argon2id jika tersedia. Tautan acak hanya disimpan sebagai digest, diperiksa batas waktunya dan dikonsumsi sekali di dalam transaksi. Reset mencabut semua sesi akun. Pembatasan per rute menggunakan jaringan (30/menit), sesi (6/menit), serta alamat ternormalisasi bila ada (8/5 menit). Penerbitan ulang dibatasi satu menit per jenis dan pemilik. Respons pemulihan bersifat umum. Pengiriman sinkron masih bisa menimbulkan perbedaan waktu respons, tinjau antrean dan retensi sebelum rilis.

HTTP tanpa Secure dibatasi ke loopback development untuk metode email. HTTPS dan cookie Secure tetap wajib di produksi dan untuk Google. Jangan merekam body autentikasi, query callback, tautan email, identitas atau detail SMTP. Redaksi di semua lapisan sebelum uji provider nyata.

## Batas implementasi Phase 07

[Gerbang dan profil Phase 07](../architecture/FAMILY_MANAGEMENT.md) hanya dapat diaktifkan lewat adapter tes terisolasi. D10 tetap menahan akses nyata. Penarikan izin mencabut sesi seluruh perangkat. Worker penghapusan dibatasi ke SQLite memori pengujian.

## Identitas dan sesi

1. Gunakan [Google OpenID Connect](https://developers.google.com/identity/openid-connect/openid-connect) untuk orang tua dengan authorization code flow backend dan PKCE S256 sesuai [RFC 9700](https://datatracker.ietf.org/doc/html/rfc9700). Scope `openid email` digunakan untuk identitas dan pencegahan akun ganda. Daftarkan callback HTTPS persis, batasi tujuan redirect dan simpan state, nonce serta verifier acak sekali pakai di server dengan kedaluwarsa singkat.
2. Periksa state dan ikatan sesi, tukarkan code di server, validasi tanda tangan dengan kunci tepercaya yang dapat dirotasi, issuer, audience, azp bila berlaku, waktu dan nonce. Normalisasi hanya issuer Google yang diizinkan dan pakai pasangan issuer + sub, jangan email. Redaksi query callback dari access log. Tidak perlu menyimpan access atau refresh token untuk login saja.
3. Login Google tidak membuktikan hubungan wali atau persetujuan. Tentukan metode verifikasi umur dan kewenangan orang tua yang proporsional sebelum mengizinkan penggunaan nyata. Berikan pemberitahuan singkat dan detail per tujuan, catat versi, waktu, metode dan tindakan. Izinkan penolakan atau penarikan semudah pemberian. Hentikan pemrosesan yang kehilangan dasar izin.
4. Gunakan cookie sesi opaque `luminova_session`, Secure, HttpOnly, SameSite=Lax, Path=/, tanpa Domain. Nama persis dari PO tidak menggunakan prefiks khusus `__Host-`. Uji ulang atribut dan isolasi subdomain saat login HTTPS diterapkan. Simpan digest di server, rotate saat login dan perubahan mode. Berlakukan batas 30 menit tanpa aktivitas di server. Permintaan sah memperpanjang sesi akun orang tua aktif hingga 8 jam dari aktivitas terbaru. Mode anak dan akun yang menunggu verifikasi mempertahankan batas akhir sesi. Bukti autentikasi ulang berlaku maksimal 5 menit.
5. Mode anak mengunci satu profil. Keluar ke P, ganti anak, hapus atau ubah consent membutuhkan bukti orang tua baru. Redirect yang lolos hanya karena Google SSO atau pemilihan akun tidak cukup. Uji mekanisme autentikasi ulang dengan kehadiran orang dewasa, misalnya autentikator perangkat terdaftar yang sesuai. Jika bukti tidak memadai, tahan akses istimewa. Jangan gunakan pertanyaan aritmetika sebagai bukti.
6. Terapkan token CSRF terikat sesi dan validasi Origin untuk setiap mutasi. SameSite hanyalah lapisan tambahan. Jangan gunakan GET untuk aksi mutasi aplikasi. Callback OIDC mengikuti validasi protokol. Logout mencabut sesi server, mengosongkan cache dan memberi tahu tab lain.

## Ancaman dan kontrol

| Risiko | Kontrol yang harus diuji |
|---|---|
| Akses profil keluarga lain atau saudara di perangkat bersama | Filter parent dari sesi dan active child pada query resource termasuk job, avatar, sesi, laporan dan hadiah. ID asing memberi 404 seragam. Cek ulang saat menyimpan dan saat replay |
| Input berbahaya, manipulasi konten dan skor | Schema allowlist, tolak field tak dikenal, batas body/array/kedalaman, binding SQL, escape output, evaluator server, CSP ketat tanpa eval dan pembatasan sumber aset |
| Login atau submit berulang | Rate limit terpisah per endpoint dan sesi, akun dan sinyal jaringan minimum berumur singkat. 429 dan backoff terbatas. Idempotensi, unique constraint, transaksi dan rotasi sesi |
| Kebocoran lewat browser | No-store untuk API privat dan callback, tanpa token di localStorage, cache SW hanya allowlist aset publik ber-hash. Bersihkan state, audio dan gambar saat pindah profil. Periksa kembali sesi saat restore riwayat |
| Pihak ketiga atau dependensi | Same-origin, CORS tertutup secara default, TLS, CSP termasuk frame-ancestors, Referrer-Policy ketat, nosniff, matikan kamera, mikrofon dan lokasi. Inventaris vendor, audit lockfile, lisensi dan rotasi rahasia |
| Privilege DB dan server usang | Akun runtime terbatas per schema, pisahkan migration, batasi jaringan, enkripsi transport dan backup, verifikasi sertifikat. Akun development berhak tinggi dapat mengubah data lintas cakupan. Jangan gunakan sebagai identitas aplikasi produksi |
| Insiden | Hentikan paparan, cabut sesi/kunci, simpan bukti minimum tersanitasi, eskalasi ke penanggung jawab privasi, nilai kewajiban pemberitahuan dan uji pemulihan sebelum membuka kembali |

Larang iklan tertarget, chat publik anak, fingerprinting, pelacakan lokasi, rekaman layar sesi, pelacak lintas situs dan pengiriman data anak ke model AI. Jangan menyimpan NIK, tanggal lahir lengkap, foto, biometrik, kontak anak atau teks bebas tanpa kajian baru. Gunakan alias pilihan aman. Rahasia backend dari `.env` lokal yang diabaikan Git atau secret store. Jangan menaruh rahasia dalam variabel frontend publik, fixture, URL atau dokumentasi.

## Retensi dan hak keluarga

Usulan operasional berikut masih menunggu persetujuan PO dan telaah hukum. Batas dihitung dari pemicu yang disebut dan bukan pernyataan masa simpan wajib menurut hukum.

| Data | Tujuan dan batas usulan | Akhir |
|---|---|---|
| State OIDC, nonce, verifier | Otentikasi, sekali pakai atau maksimal 10 menit | Hapus saat selesai atau kedaluwarsa |
| Sesi dan deduplikasi | Akses hingga dicabut/kedaluwarsa, referensi operasi maksimal 24 jam | Bersihkan berkala. Constraint bisnis tetap melindungi hadiah |
| Detail opsi dan attempt | Rekonsiliasi dan dukungan, maksimal 30 hari dari sesi selesai | Buang detail, pertahankan hanya bukti minimum yang sah. Batasi juga sesi terbengkalai |
| Profil, pengaturan, progres dan ledger | Layanan yang diminta selama profil aktif | Tinjau akun inaktif secara berkala, usulan tiap 12 bulan. Hapus saat permintaan sah atau tujuan berakhir |
| Bukti consent, keamanan dan job | Bukti tanggung jawab terbatas, log operasi tersanitasi maksimal 30 hari | Pisahkan bukti wajib, tetapkan dasar dan masa simpan spesifik dengan penanggung jawab hukum sebelum go-live |
| Backup terenkripsi | Pemulihan, rotasi usulan maksimal 30 hari | Batasi akses, terapkan kembali daftar penghapusan sebelum setiap restore dibuka |

Orang tua perlu jalur akses, koreksi, penarikan izin, permintaan salinan dan penghapusan. Untuk hapus, verifikasi ulang dan tampilkan dampak satu profil atau seluruh akun. Tandai pending, blokir akses, cabut sesi terkait dan buat job atomik. Bersihkan data turunan, cache, penyimpanan terkait dan prosesor, lalu verifikasi tidak dapat dibaca. Job aman diulang, gagal dieskalasikan, jangan melaporkan selesai sebelum bukti. Usulan target operasional data aktif ≤7 hari setelah validasi, dipersingkat bila hukum menuntut. Jaga tombstone berpseudonim minimum sampai backup lama kedaluwarsa. Tentukan pengecualian hukum secara terpisah.

## Tinjauan hukum sebelum data nyata dan produksi

Asumsi pasar pertama Indonesia perlu dikonfirmasi. Ini daftar kerja untuk penelaah hukum, belum merupakan penetapan kepatuhan.

- [UU 27/2022 tentang Pelindungan Data Pribadi](https://peraturan.go.id/files/Salinan%2BUU%2BNomor%2B27%2BTahun%2B2022.pdf) khususnya Pasal 25 menjadi dasar review persetujuan orang tua/wali. Petakan tujuan dan dasar pemrosesan, hak subjek, klasifikasi data anak, asesmen dampak, peran pengendali/prosesor, transfer lintas negara, prosedur insiden dan tenggat yang berlaku.
- [PP 17/2025](https://peraturan.go.id/files/pp-no-17-tahun-2025.pdf) khususnya Pasal 19–21 dan [Permenkomdigi 9/2026](https://peraturan.bpk.go.id/Details/346040/permenkomdigi-no-9-tahun-2026) memerlukan penelaahan kelompok usia, penilaian risiko layanan/fitur, verifikasi, desain aman, pelaporan dan batas akun. Untuk bawah 13 tahun, telaah syarat layanan khusus anak berprofil risiko rendah dan persetujuan orang tua. Jangan menganggap profil di bawah akun orang tua otomatis dikecualikan.
- Tinjau apakah riwayat belajar, pengukuran mastery, rekomendasi dan adaptasi termasuk pemrofilan yang dibatasi. **Nonaktifkan inferensi dan adaptasi lintas sesi secara default.** Sebelum mengaktifkan, dokumentasikan kebutuhan, kepentingan terbaik anak, ketentuan pengecualian yang berlaku, pengendalian pengguna, dan persetujuan reviewer. Tinjau juga bukti faktual minimum sebelum pilot anak.
- Periksa kewajiban klasifikasi, penerbitan serta informasi pendampingan menurut [Permenkominfo 2/2024 tentang Klasifikasi Gim](https://jdih.komdigi.go.id/produk_hukum/view/id/890/t/peraturan%20menteri%20komunikasi%20dan%20informatika%20nomor%202%20tahun%202024), regulasi PSE dan aturan terkini di setiap wilayah rilis. Usia sasaran produk bukan hasil rating formal.

Catat reviewer, versi kebijakan, bukti verifikasi, yurisdiksi, risiko sisa dan keputusan go/no-go. Tanpa dasar yang cukup gunakan hanya data sintetis. Lihat [kontrak API](../architecture/API_SPECIFICATION.md) dan [pengujian](TESTING_STRATEGY.md).

## Batas publik Phase 05

`/masuk` menampilkan keterangan dan tombol kembali. Tidak membuat sesi, memanggil API, mengirim token atau mengizinkan akses orang tua. Integrasi mendatang tetap mengikuti kontrak server `POST /api/v1/auth/google/start` dan memerlukan izin terpisah. robots.txt bukan kontrol akses.

Kunci lokal `luminova:language`, `luminova:graphics` dan `luminova:motion` berisi pilihan terbatas. `luminova:welcome` hanya di penyimpanan sesi. Kegagalan penyimpanan tidak menghambat halaman. Suara memerlukan tindakan aktif. Koordinat penunjuk hanya memengaruhi tampilan. Tanpa analitik eksternal, identitas, kamera atau mikrofon. Teks privasi di halaman menjelaskan perilaku lokal. Dokumen hukum tetap menunggu persetujuan.
