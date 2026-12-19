# Mesin pembelajaran Phase 10

[Permainan lokal](http://127.0.0.1:5173/dev/adventure?world=color-kingdom&stage=kebun-lentera&play=color) · [Template](GAME_TEMPLATE.md) · [API](../architecture/API_SPECIFICATION.md) · [Penyimpanan](../architecture/DATABASE_SCHEMA.md)

## Batas akses

Pada jalur keluarga, FamilyService memegang transaksi, kunci orang tua di InnoDB, sesi, consent, pemeriksaan profil aktif dan jatah waktu. Akses D10 tetap tertutup. PracticeController hanya terdaftar pada development di loopback dan memakai identitas sintetis acak per sesi browser di SQLite terpisah. Tidak menerima ID keluarga. Seed profil dengan INSERT OR IGNORE aman diulang. BEGIN IMMEDIATE mengurutkan penulisan. Keduanya memakai [Engine](../../backend/app/Learning/Engine.php).

## Alur

1. [Stage](../../backend/app/Learning/Stage.php) memeriksa versi, prasyarat dan portal dari WorldCatalog. Registri memilih template. Satu slot terbuka untuk active atau paused. Setiap sesi membekukan seed dan versi.
2. Generator memakai ordinal checkpoint dan konfigurasi versi. Klien mengirim ID tantangan, nomor percobaan dan ID opsi. Evaluator menolak input asing. Retry memakai tantangan semula. Bantuan mengubah jumlah hint dan flag assisted.
3. Jawaban benar menyimpan attempt, memperbarui capaian terbaik, lalu membuat tantangan berikut atau menyelesaikan sesi dan ledger dalam transaksi. Hasil dikirim setelah commit. Setiap niat memiliki kunci. Replay cocok mengembalikan snapshot terbaru dengan hasil operasi bila revisi masih sama. Replay tidak memutar hadiah lagi.
4. Saat jeda, waktu berhenti. Estimasi detik aktif memakai selisih server maksimal 12 detik per event. Heartbeat setiap 9 detik saat aktif. Klien meminta jeda saat tersembunyi atau setelah satu menit tanpa interaksi. Setelah 30 menit tanpa event, sesi kedaluwarsa pada pembacaan. Mulai baru melanjutkan checkpoint yang sah. Restart eksplisit mulai dari level satu dengan capaian terbaik tetap utuh.
5. Ringkasan memuat stage, versi, mode, attempts, hints, activeSeconds, startedAt, completedAt, checkpoint, best dan star. Tidak ada inferensi kemampuan. Penghapusan profil membersihkan permintaan, ledger, percobaan, tantangan, progres dan sesi sebelum profil dianonimkan.

## Klien

[LanternGame](../../frontend/src/features/adventure/LanternGame.tsx) mengurutkan permintaan, memperbarui fokus, dan menampilkan status server. Jalur 3D dan DOM memakai aksi yang sama. Saat koneksi terputus, ulangi dengan kunci yang sama. Konflik versi membaca ulang snapshot. Suara narasi membutuhkan suara lokal untuk bahasa terkait. Animasi memakai jam StageCanvas, objek permainan dilepas saat kembali ke peta. Katalog, API dan avatar memakai kontrak sebelumnya.
