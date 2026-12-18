# Cahaya, material dan integritas warna

Gunakan [token visual](../design/MASTER_DESIGN_SYSTEM.md) sebagai acuan seni. Atur satu key hangat dari atas samping, fill langit yang menjaga detail bayangan dan rim lembut untuk siluet. Nilai exposure awal 1 pada studio hanyalah acuan. Bandingkan swatch dan wajah yang sama di semua dunia.

| Profil | Rancangan | Yang dipertahankan |
|---|---|---|
| Studio avatar | Background netral, key lembut dan contact shadow | Keterbacaan warna kulit, kain, mata, sepatu dan aksesori |
| Peta | Environment map ringan, cahaya arah, kabut kedalaman dan baked AO | Siluet portal serta fokus tujuan |
| Stage | Cahaya stabil, kurangi specular dan bloom di sekitar target | Perbedaan bentuk dan warna tanpa perubahan selama soal |
| Kualitas rendah | Baked lighting dan bayangan blob, tanpa post-processing berat | Nilai, kontras dan orientasi objek tetap setara |

## Prosedur warna

Tandai texture color dan non-color dengan tepat, lakukan perhitungan cahaya dalam linear lalu konversi keluaran sRGB sekali. Periksa jalur tone mapping dan transparansi saat memakai post-processing. Bandingkan referensi Blender dan browser dengan area warna netral. Jangan mengharapkan tampilan identik hanya dari nama transform.

Untuk Color Kingdom, tempatkan stimulus pada bidang tersendiri dengan material tanpa pengaruh lampu dan jalur warna terkendali, atau swatch DOM sRGB. Hindari fog, tint, refleksi, transparansi dan auto-exposure pada swatch. Pisahkan warna materi dari warna status UI. Sediakan label suara dan padanan simbol. Catat jika variasi tugas mengukur kecocokan simbol sehingga tidak dianggap bukti pengenalan warna mandiri.

## Pemeriksaan sebelum terbit

Ambil sampel pixel pusat bidang referensi di kualitas low/high, cek komposit HUD pada latar terburuk dan tinjau pada perangkat fisik dengan pengaturan layar berbeda. Tetapkan toleransi bersama reviewer setelah kalibrasi. Fail review bila dua opsi tak lagi dapat dibedakan, wajah kehilangan detail, atau arah penting hanya terlihat melalui bayangan. [Aturan aksesibilitas](../standards/ACCESSIBILITY.md) tetap berlaku saat renderer turun kualitas.

## Pencahayaan karakter

Character Studio memakai key, hemisphere fill, rim, ambient dan aksen dari rig Phase 03. Pilih Magical Morning, Sunny Adventure, Golden Hour atau Dreamy Twilight dari kontrol kamera untuk memeriksa bahan. Bayangan kontak tetap tersedia saat shadow map dimatikan. Profil Sedang dan Tinggi menggunakan masing-masing 512 dan 1024. Bahan kulit berwarna sRGB, roughness 0,78, emisi kecil sesuai warna dasar. Rambut, mata dan kain memiliki kanal berbeda. Nilai warna swatch merupakan input material, bukan pengukuran akhir piksel di bawah setiap lampu.
