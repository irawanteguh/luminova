# Pengelolaan keluarga

Phase 07 menggunakan `parent_id` Phase 06 untuk akun email, Google, dan akun yang ditautkan. Halaman [ruang keluarga](http://127.0.0.1:5173/keluarga) mengambil konteks dari server. Data profil disimpan di MariaDB. Browser hanya menyimpan state sementara. Perubahan mode merotasi sesi dan CSRF, memberitahukan tab lain, membatalkan permintaan sebelumnya, dan membaca ulang sesi saat tab muncul kembali. Semua respons privat memakai no-store.

## Desain karakter DEV · D41

Di [ruang keluarga](http://127.0.0.1:5173/keluarga), akun DEV dengan email terverifikasi dan mode pending_guardian dapat membuat hingga enam desain sendiri. Masukkan nama panggilan, pilih tampilan Lumi dan simpan. Nama dan konfigurasi terikat akun di MariaDB. Masuk dari perangkat lain harus mengakses server yang sama. URL loopback hanya untuk mesin lokal. Progres permainan DEV tetap terpisah di SQLite per sesi. Profil aktif, data anak lain, consent, D10 dan D11 tidak berubah.

## Gerbang wali dan mode

| Mode | Wewenang |
|---|---|
| Tamu | Masuk ke halaman identitas |
| `pending_guardian` | Akun tersedia. Verifikasi email dan pemeriksaan kredensial berlaku untuk akun |
| P | Setelah verifikasi independen, tinjau consent dan kelola profil sendiri |
| P+ | Bukti segar, terikat sesi, tujuan dan target. Dipakai sekali untuk grant, withdraw atau hapus |
| A | Baca konteks dan preferensi satu profil aktif. Ganti profil setelah verifikasi ulang |

Kontrak `GuardianVerifier` memerlukan bukti independen. Adapter hanya tersedia sebagai stub yang disuntik pada tes. D10 tetap menahan akses domain pada penggunaan biasa. Pemberitahuan dan versi `family-preview-1` untuk pengujian sintetis. Pencabutan memutus semua sesi keluarga dalam transaksi. Sesi lama ditolak. Penyimpanan profil yang izin aksesnya dicabut menunggu keputusan retensi.

## Operasi API

Semua path di bawah `/api/v1`. Mutasi membutuhkan JSON, Origin dan CSRF. Query profil terikat parent dari sesi. Mode A mengunci ID profil aktif. Ubah profil dan pengaturan memakai ETag dan If-Match, 428 untuk prasyarat kosong dan 412 bila versi usang. Create dan hapus memakai Idempotency-Key. Profil atau job asing menghasilkan 404 jika mode memiliki kewenangan atas jenis operasi tersebut.

| Path | Metode |
|---|---|
| `/session` | GET konteks |
| `/auth/guardian/challenge`, `/auth/guardian/verify` | POST |
| `/children` | GET, POST |
| `/children/{child}` | GET, PATCH, DELETE |
| `/children/{child}/settings` | GET, PUT |
| `/children/{child}/activate`, `/family/pulse` | POST |
| `/consents` | GET, POST |
| `/deletions/{job}` | GET |

## Durasi dan penghapusan

Aktivitas pratinjau dihitung melalui perpanjangan jendela server maksimum 12 detik saat halaman terlihat. Putus koneksi mengakhiri izin aktif saat jendela habis. Durasi sampai 12 detik dapat terhitung setelah tab ditutup. Beberapa tab berbagi jendela yang sama. Aktivasi profil pada perangkat lain mencabut konteks lama dan menggunakan sisa durasi. Saat batas habis, profil berhenti sampai wali membuka sesi bermain baru. Batas teknis maksimum mengikuti masa absolut sesi akun dan tidak berasal dari rekomendasi usia. Kontrak aktivitas Phase 10 perlu menegakkan waktu dari server pada setiap keputusan gameplay.

Permintaan hapus langsung memblokir pembacaan profil dan mencabut sesi yang terkait. Worker SQLite terisolasi mengosongkan rincian profil, menghapus pengaturan, menyimpan penanda dan memverifikasi hasil. Simulasi pemulihan menerapkan kembali penanda sebelum profil dibuka. Prosedur backup dan retensi untuk penggunaan nyata masih menunggu D10.

## Integrasi dan pemecahan masalah

Phase 08–14 harus mengambil pemeriksaan izin, parent dan konteks aktif dari sesi server. Gunakan ID profil pada scope relasi serta cache. Untuk meninjau kartu pilih profil, jalankan tes Chrome dengan respons API sintetis. Untuk memeriksa layanan keluarga tanpa mock, halaman biasa menampilkan masuk atau verifikasi wali. Respons 403 setelah email terverifikasi merupakan hasil yang sesuai dengan D10.
