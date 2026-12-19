# Hadiah dan motivasi sehat

Tujuan pertama adalah menunjukkan akibat usaha. Umpan balik spesifik seperti “Dua cahaya ini sama” mendahului perayaan. Hindari leaderboard, perbandingan saudara, paid loot boxes, taruhan, pembelian acak, penalti streak, kelangkaan palsu dan dorongan bermain melewati batas orang tua.

Phase 10 hanya menerapkan bintang MVP pada data sintetis. Kunci `first-completion:kebun-lentera` stabil lintas versi. Ledger dan penyelesaian satu transaksi. Main ulang menampilkan bintang yang telah dimiliki tanpa perayaan hibah baru.

## Kebijakan usulan

| Mekanik | Sumber dan tujuan | Batas |
|---|---|---|
| Bintang MVP | Satu bintang saat pertama menyelesaikan seluruh level wajib pada stage logis | Tidak bertambah karena retry, ganti versi, kecepatan atau bermain tanpa bantuan |
| Coins dan XP | Kelak dari peristiwa belajar yang disetujui, formula dan batas diumumkan | Nilai belum ditetapkan. Tanpa uang riil, hadiah acak atau bonus lama bermain |
| Achievement dan trofi | Perayaan pencapaian yang dijelaskan, seperti menyelesaikan satu kumpulan aktivitas | Satu kali per pencapaian yang relevan, dapat dilewati |
| Kostum, inventory, collectibles | Kosmetik pilihan melalui capaian atau penukaran yang pasti | Semua opsi dasar inklusif tersedia. Tidak memengaruhi kemampuan atau akses pendidikan |
| Rumah dan peliharaan | Tempat menata koleksi dan berinteraksi setelah belajar | Tidak sakit, lapar atau kehilangan benda karena anak berhenti |
| Unlock dunia dan stage | Berdasarkan prasyarat pedagogis terbit | Tanpa paywall atau syarat login setiap hari |

## Integritas dan presentasi

Untuk bintang gunakan `source_key` stabil yang menggabungkan jenis first-completion dan ID stage logis. Keunikan per child menjadi pengaman terakhir walaupun dua sesi atau versi berbeda bertemu. Versi rule dicatat untuk audit, tidak membuat hak baru otomatis. Hibah MVP bernilai 1 bila stage selesai dan belum ada catatan, selain itu 0. Progres stage menyimpan tampilan bintang yang dapat direkonsiliasi dengan ledger.

Server menghitung dalam [transaksi penyelesaian](../architecture/DATABASE_SCHEMA.md). Saat fitur tambahan aktif, setiap perubahan saldo dan kepemilikan memakai mutasi ledger dan inventaris atomik, cek saldo cukup, kepemilikan, slot, duplikasi dan pembatalan. Koreksi melalui entri kompensasi dengan jejak audit minimum. Ikuti penghapusan keluarga dan batas retensi.

Klien memutar [perayaan](../design/MOTION_GUIDELINES.md) untuk grant baru sekali. Jika jaringan gagal tampilkan “Sedang menyimpan” tanpa menjanjikan hadiah. Beri pilihan pulang, istirahat atau ulangi setara. Uji pengiriman ganda, dua perangkat, bantuan aktif, ganti profil dan keluar sebelum animasi selesai.
