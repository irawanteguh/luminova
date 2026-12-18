# Alur layar dan interaksi

Ikuti [perjalanan produk](../architecture/PROJECT_BLUEPRINT.md). Anak selalu melihat tujuan berikut, cara meminta bantuan dan cara berhenti. Setiap layar mempunyai satu tindakan utama, nama aksesibel, umpan balik langsung dan jalur kembali yang aman.

## Alur anak

- **Masuk dan pilih profil.** Intro bisa dilewati sejak frame pertama. Musik menunggu gestur. Orang tua memilih kartu beravatar atau tambah profil. Jika belum ada, tampilkan ajakan membuat profil sesudah consent. Batalkan pembuatan tanpa menyimpan draft anak di browser.
- **Creator.** Tampilkan avatar, satu kategori pilihan dan tindakan simpan. Izinkan putar lewat tombol maupun geser, preview, batal, reset dan lewati. Perubahan tidak cocok diberi alasan. Tampilkan kembali pilihan tersimpan bila gagal.
- **Peta dan stage.** Landmark besar dengan alternatif daftar. Portal terkunci menjelaskan aktivitas prasyarat. Saat berpindah, pertahankan fokus asal untuk kembali. Hindari CTA menuju fitur yang belum tersedia.
- **Bermain.** HUD menempatkan jeda dan suara di tepi, tujuan dekat benda, serta ulangi instruksi dan bantuan di bawah. Saat anak memilih benda, sorot target berikut. Sediakan pilih lalu ketuk sebagai alternatif drag. Jangan menyembunyikan tantangan utama dengan dialog.
- **Jeda dan selesai.** Hentikan input, gerak, narasi dan hitungan aktif. Tawarkan lanjut atau akhiri, tanpa rasa bersalah. Saat batas tercapai, simpan hasil yang dikonfirmasi dan arahkan kembali ke orang tua. Selesai → perubahan lingkungan → perayaan opsional → peta.
- **Pemulihan.** Saat koneksi terputus, pertahankan tampilan aman, beri status menunggu dan coba lagi. Jangan menjanjikan sudah tersimpan. Sebelum menampilkan data sesudah refresh, periksa sesi, consent dan konteks anak kembali.

## Parent Dashboard

Mode pengelolaan terbuka melalui gerbang autentikasi orang tua. Dari mode bermain, pindah profil, keputusan privasi, perubahan batas dan akses dashboard memerlukan gerbang ini. Aktivasi anak membersihkan data keluarga dari UI dan membatalkan request lama.

| Area | Jawaban yang diberikan | Kontrol dan pengaman |
|---|---|---|
| Keluarga | Profil mana yang sedang ditinjau | Filter satu anak yang jelas, tambah/ubah alias, pilih avatar, pindah profil, tanpa peringkat |
| Ringkasan | Apa yang dicoba, diselesaikan dan kapan | Rentang dan zona waktu jelas, durasi aktif, tahap terakhir, aktivitas terkini dan sumber waktu |
| Keterampilan | Contoh yang dilakukan mandiri atau dengan bantuan | Tampilkan bukti dan status belum cukup data. Mastery dan saran personal menunggu validasi |
| Aktivitas berikut | Apa yang bisa dicoba bersama | Contoh umum seperti mencari warna di rumah. Jelaskan dasar saran, izinkan abaikan |
| Pendampingan | Berapa lama sesi boleh berlangsung dan bagaimana audio diputar | Batas sesi, mute, narasi, efek, kontras dan pengurangan gerak per anak |
| Privasi | Tujuan data, persetujuan dan status permintaan | Tarik izin, minta akses/koreksi, hapus satu anak atau seluruh akun, tinjau dampak lalu verifikasi ulang |

Gunakan kalimat seperti “Rani mencoba tiga pasangan dengan bantuan” pada data sintetis. Jangan menyimpulkan kemampuan dari satu jawaban atau menyamakan tidak ada data dengan nol. Tampilkan tanggal pembaruan bila data tidak segar.

## Tata letak adaptif

Compact menempatkan aksi utama dalam jangkauan ibu jari, satu kolom, panel bawah tanpa menutup target. Medium membagi preview dan pilihan bila cukup. Wide menahan lebar teks dan menempatkan kontrol di sisi panggung. Hormati safe area, keyboard lunak, zoom dan rotasi saat dialog terbuka. [Komponen](COMPONENT_LIBRARY.md) mengatur state dan [aksesibilitas](../standards/ACCESSIBILITY.md) mengatur kriteria uji.

## Penerapan di Creative Studio

[Showcase](http://127.0.0.1:5173/dev/design-system) menempatkan identitas merek sebelum enam kelompok pilihan. Pilih Fondasi untuk menyalin warna atau membandingkan material. Komponen memuat aksi dan formulir. Navigasi memuat menu, dialog dan pemulihan. Petualangan menampilkan HUD, tahap, feedback dan hadiah. Keluarga memuat pratinjau karakter dan pendamping. Aksesibilitas memuat tombol suara, mode, kualitas dan layar penuh.

Gunakan lv-wrap untuk lebar maksimum, lv-screen untuk safe area dan 100dvh, lv-grid atau lv-row untuk reflow, lv-frame untuk canvas. Pada layar sempit letakkan poster di atas teks, menu di baris sendiri, enam kategori menjadi dua baris dan meter HUD berada setelah kontrol. Lanskap pendek memadatkan header. Dialog membatasi tinggi pada area aman dan menggulir isinya. Tampilan layar penuh menunggu gestur dan izin browser. Rute baru mengambil fokus tanpa menunggu animasi. Jangan menyembunyikan dibalik hover informasi yang diperlukan untuk memilih.

Pratinjau memakai data benda dan nama sintetis. Login nonaktif. Tombol gerbang menjelaskan kebutuhan verifikasi tanpa akses ke akun. Satu contoh bentuk menjelaskan feedback dan bantuan, tanpa pencatatan attempt atau penilaian. HUD menerima callback dari pemilik layar. Pemilik scene produksi kelak harus benar-benar menghentikan simulasi saat jeda.

## Eksplorasi tanpa akun

Sediakan tautan lewati navigasi, ajakan mulai dan jelajah sejak tampilan pertama. Jangan menahan gulir selama pembuka. Tombol menu pada layar ringkas membuka dialog bersama. Escape dan kembali mengembalikan akses halaman. Pertahankan pilihan dunia, contoh gaya dan pertanyaan keluarga ketika pengguna mengganti bahasa. Jangan memberi kesan ada nilai atau kemajuan yang sudah disimpan.
