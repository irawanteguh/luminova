# Blueprint produk · Luminova Learning Adventure

**Luminova** membawa konsep **Magical Learning Universe** dengan tagline *Little Minds, Infinite Wonders.* Tema utama tetap **Magical 3D Adventure — Playful, Immersive & Cinematic**. Pendekatan pengembangan resmi adalah Web-First, 3D-First, Animation-First, Child-First dan Privacy-First.

**Pemilik produk — Teguh.** Anak mulai usia 3 tahun adalah audiens awal, dengan pendampingan orang tua. Tujuan produk adalah membantu anak mencoba, mengamati hasil dan berlatih kembali dalam satu dunia petualangan. Usia sasaran tidak menetapkan urutan kompetensi.

## Prinsip untuk mengambil keputusan

- **Child-first dan privacy-first.** Satu aksi mudah dipahami tanpa membaca. Kegagalan aman, bantuan selalu tersedia. Kumpulkan bukti belajar minimum yang sudah disetujui. Orang tua dapat menghentikan sesi dan menghapus data.
- **Web-first, 3D-first, animation-first.** Antarmuka langsung bisa digunakan saat dunia dimuat bertahap. Gerak memperlihatkan hubungan sebab dan akibat. Interaksi tetap bisa diselesaikan saat efek dikurangi atau WebGL2 tidak tersedia.
- **Dukungan AI dalam proses pengembangan.** Agen membantu membuat alternatif desain, skrip, variasi soal dan uji dengan data sintetis. Manusia meninjau kebenaran, orisinalitas, lisensi dan kesesuaian pendidikan sebelum publikasi. Tidak ada pengiriman data anak ke model atau generasi bebas saat anak bermain.

## Ekosistem merek

Nama berikut menjadi rancangan penamaan produk dan modul. Daftar ini tidak membuka implementasi fitur atau karakter baru. Rujukan bersama tersedia di [konfigurasi publik](../../config/brand.json).

| Area | Nama |
|---|---|
| Dunia petualangan dan studio | Luminova Universe, Luminova Studio |
| Pendamping dan ruang bermain | Lumi, Lumi Home, Lumi Pets |
| Apresiasi belajar | Lumi Coins, Lumi Stars, Lumi XP |
| Ruang orang tua | Luminova Parents |
| Teknologi dan gerak | Luminova Engine, Luminova Motion |
| Sistem desain dan pembelajaran | Luminova Design System, Luminova Learning Engine |

## Perjalanan utama

| Langkah | Pengalaman | Jaminan |
|---|---|---|
| 1. Cinematic Landing Page | Lihat gerbang petualangan, lewati intro, pilih masuk | Poster dan kontrol DOM siap tanpa menunggu 3D |
| 2. Google Authentication | Orang tua masuk, membaca pemberitahuan dan memberi persetujuan | Verifikasi orang tua dan consent terpisah dari login |
| 3. Child Profile Selection | Pilih kartu avatar, atau tambah profil | Daftar terbatas pada keluarga yang masuk |
| 4. Create Child Profile | Orang tua memilih alias dan pengaturan | Tanpa nama lengkap, tanggal lahir persis, foto atau akun Google anak |
| 5. 3D Character Creator | Putar, coba pakaian, simpan atau gunakan default | Preview tidak mengubah avatar sampai tersimpan |
| 6. Adventure World | Karakter tiba di peta, muncul ajakan lanjut | Profil aktif mengikat sesi. Keluar dan pindah memerlukan gerbang orang tua |
| 7. Learning World Selection | Pilih landmark dunia | Hanya dunia tersedia yang dapat dimulai |
| 8. Stage Selection | Pilih jejak latihan, lihat contoh tugas | Prasyarat dijelaskan dengan gambar dan suara |
| 9. Interactive Gameplay | Telusuri, pilih, coba dan minta contoh | Tantangan dan jawaban terikat ke sesi dan versi konten |
| 10. Learning Feedback | Lihat perubahan pada objek dan dengar penjelasan | Aksi salah bisa diperbaiki tanpa hukuman |
| 11. Reward and Achievement | Lihat hasil yang dikonfirmasi server, lewati perayaan | Pengiriman ulang tidak menggandakan hadiah |
| 12. Return to Adventure World | Kembali ke landmark dengan progres diperbarui | Boleh berhenti, mengulang atau melanjutkan saat diizinkan |

Langkah 4–5 boleh dilewati profil lama. Pengelolaan keluarga, batas sesi, privasi dan ringkasan dibuka hanya di ruang orang tua. [Alur dan keadaan layar](../design/UI_UX_GUIDELINES.md) menentukan perilaku detail.

## Usulan MVP dan batas perluasan

**Vertical slice pada akhir Phase 10.** Satu keluarga sintetis, dua profil independen, satu rig modular sederhana, peta dengan satu portal aktif, satu stage Color Kingdom (Kebun Lentera), tiga level dari satu template matching. Anak menyalakan lentera dengan memasangkan cahaya yang sesuai. Dukungan narasi Indonesia, mode gerak terbatas, input alternatif, jeda, bantuan dan kembali ke peta masuk lingkup. Satu bintang penyelesaian pertama dan ringkasan faktual per profil membuktikan jalur simpan–baca.

Fondasi kontrol orang tua, persetujuan, hapus data, dan pemulihan sesi hadir sebelum uji yang melibatkan anak. Mulai dengan data sintetis. Uji anak menunggu telaah privasi, pendidikan, metode pendampingan dan izin yang sesuai. MVP internal tidak mengizinkan rilis publik.

**Kriteria lanjut.** Dua profil dapat menyelesaikan alur tanpa tertukar. Ulang permintaan jaringan menghasilkan satu progres dan satu hibah. Akses lintas keluarga ditolak. Anak bisa melanjutkan setelah interupsi dan menyelesaikan tugas tanpa drag, bunyi atau efek kamera. Catat hasil uji pemahaman dan anggaran perangkat sebelum memperluas ke enam dunia.

**Setelah bukti tersedia.** Phase 11 memperluas perwakilan enam dunia secara bertahap. Ekonomi penuh, rumah, peliharaan dan dashboard analitik mengikuti [roadmap](../management/ROADMAP.md). Multiplayer, chat publik, iklan tertarget, transaksi uang sungguhan, dan inferensi otomatis tentang anak tidak termasuk MVP.

## Ukuran manfaat untuk tinjauan

Amati apakah anak memahami aksi pertama, dapat menjelaskan atau menunjukkan pasangan berikutnya dan mau mencoba lagi setelah dibantu. Pisahkan percobaan mandiri dari demonstrasi. Tanyakan apakah orang tua dapat menemukan ringkasan dan kontrol hapus. Jangan memakai lamanya bermain sebagai proksi keberhasilan. Sasaran pendidikan ditetapkan bersama pendidik dalam [kurikulum](../game/LEARNING_CURRICULUM.md).

## Perkenalan publik

[Gerbang Luminova](../design/LANDING_PAGE_DESIGN.md) mendahului perjalanan keluarga. Pengunjung bebas mengamati enam konsep dunia dan mencoba tampilan pendamping tanpa identitas. Tahap, hadiah, tantangan dan profil keluarga digambarkan sebagai rancangan. Eksplorasi publik berakhir pada informasi masuk.
