# Phase 04 · Sistem karakter Lumi

Luminova Learning Adventure · 18 Desember 2026 · Build pengembangan lokal

## 1–2 · Status dan titik awal

**1. Ringkasan.** Orbit dan Bloom dapat dirakit, dianimasikan dan dimainkan di empat halaman internal. Seluruh target jumlah pada bagian 58 brief tercapai. **Status Phase 04 masih belum lengkap (incomplete) sampai tinjauan visual akhir.** Butir 50–54 menjelaskan batas pemeriksaan, termasuk perpotongan antarbagian model (clipping). Tidak ada perubahan skema atau data, login, penyimpanan profil, deployment, push, atau pekerjaan Phase 05.

[Lihat kedua karakter](../../.local/phase04/duo.png) · [Putar rekaman](../../.local/phase04/Lumi-Showcase.mp4) · [Buka studio](http://127.0.0.1:5173/dev/character-studio)

**2. Verifikasi Phase 03.** Sebelum mengubah karakter, kode lokal sudah memuat mesin 3D dan 16 pilihan lab walaupun status lama masih menyebut Phase 02. Pemeriksaan awal meliputi build, typecheck, lint, 25 Vitest, 5 PHPUnit, 6 pemeriksaan HTTP, 15 uji Chrome, 2 uji produksi serta 21 skenario visual. Semuanya lulus. Panggung The First Spark, koleksi bintang, kamera, audio, perubahan kualitas dan film 12 detik diperiksa di Chrome. Sampel awal Tinggi, viewport 1440 × 920, menunjukkan 59,32 FPS, P95 17,3 ms, 110 panggilan gambar dan 376.325 segitiga render. Ini satu interval dari panggung berbeda sehingga tidak dipakai sebagai pembanding langsung kecepatan Lumi.

Jeda kamera yang sebelumnya dapat kembali ke panorama telah diperbaiki pada Director dan pemanggilnya. Di playground Phase 03, pemilihan ulang lab yang sama dapat meninggalkan indikator muat, pergantian kualitas dapat mengulang koleksi bintang, dan HUD lama dapat bertumpuk pada layar sempit. Temuan terpisah itu belum ditutup. Pemeriksaan dependensi tidak menggantikan seluruh penerimaan Phase 03.

## 3–10 · Arah seni, proporsi dan tampilan

| Butir | Hasil |
|---|---|
| 3. Arah seni | Penjelajah kecil dengan pipi bulat, kilau mata, jambul melengkung, bintang di dada, kerah keemasan dan sol membulat. Bentuk serta gerak orisinal dibuat dengan Blender Python. |
| 4. Eksplorasi | Tiga studi Langkah, Orbit dan Kuncup dibandingkan dari beberapa sisi di Blender dan Chrome sebelum memperluas rig. [Perbandingan lokal](http://127.0.0.1:5173/dev/character-studies). |
| 5. Basis terpilih | Orbit mempertahankan ruang gestur tangan dan keterbacaan wajah. Bloom menggunakan rig yang sama dengan bentuk tubuh, rambut, kulit, ekspresi dasar serta kostum berbeda. |
| 6. Proporsi | Orbit, Langkah, Kuncup dan Pijar. Skala vertikal relatif 0,952–1,055 dan skala kepala 0,94–1,047. Preset tidak menentukan kemampuan, usia atau gender. |
| 7. Topologi | Cincin profil, sapuan penampang, permukaan parametrik, cap, normal halus dan UV. Kulit di bawah busana tertutup dihilangkan. Aset wajib dirakit berpakaian lengkap. |
| 8. Kulit | Enam swatch, roughness 0,78, emisi lembut, telinga dan bintik pipi mengikuti warna. Diperiksa pada terang dan gelap. |
| 9. Mata | Empat bentuk, enam warna iris, empat alis, highlight, kelopak kiri/kanan dan enam pilihan tatapan. Saat kelopak menutup, lapisan putih mata masuk ke bawah permukaan kepala. |
| 10. Rambut | Enam mesh mengikuti socket kepala, delapan warna, aksen material dan gerak sekunder kecil pada mode penuh kecuali kualitas Rendah. |

[Referensi seni](../design/ART_DIRECTION.md) · [Tampak depan](../../frontend/tests/visual/lumi-front.png) · [Tiga perempat](../../frontend/tests/visual/lumi-three-quarter.png) · [Profil](../../frontend/tests/visual/lumi-side.png) · [Belakang](../../frontend/tests/visual/lumi-rear.png)

## 11–22 · Rig, deformasi dan animasi

**11. Skeleton bersama.** `hero-v1` memiliki 22 tulang dan 10 socket. Mesh skinned berbagi urutan joint serta fingerprint inverse bind. Satu instance skeleton per aktor. Lihat [nama tulang dan socket](../engine/CHARACTER_SYSTEM.md).

**12. Rigging.** Root di tanah, pose A dan orientasi GLB +Z dengan Y ke atas. Empat target IK Blender memberi galat akhir maksimum sekitar 0,00002 meter. Gerakan tangan pada Thinking dan Clap menggunakan perhitungan dua ruas sebelum ekspor. Tidak ada solver IK penuh pada setiap frame browser.

**13. Bobot kulit.** Bobot dicampur pada bahu, siku, pergelangan, badan, pinggul dan lutut. Validator memeriksa indeks sendi, nilai nonnegatif dan jumlah satu. Rambut dan aksesori rigid mengikuti transformasi tulang. Gerak tidak memerlukan duplikasi klip per bentuk tubuh.

**14. Deformasi.** Enam pose ekstrem diperiksa di Blender. Rasio panjang sisi maksimum 1,907 pada busana untuk sisi awal setidaknya 1 cm. Uji ini mendeteksi perubahan ekstrem dan tidak menyatakan bebas clipping. Pemeriksaan sol memakai 13 klip × 12 titik waktu × 4 preset. Titik terdalam saat duduk membaik dari 42,1 mm ke 0,69 mm setelah penyesuaian kontur sol elips. Penetrasi maksimum semua sampel sekitar 2,79 mm saat Land. Puncak Jump terukur 0,369 m. Sampel ini tidak menilai selip horizontal sepanjang langkah.

**15–16. Rig wajah dan morph.** Sebanyak 28 target unik mencakup identitas, tatapan, kelopak, alis, pipi, rahang dan bibir. Pembuktian Blender mengaktifkan satu kelopak dan senyum secara terpisah. Bobot netral GLB harus nol. Perubahan posisi vertex diterapkan pada mesh masing-masing.

**17. Ekspresi.** Ada 14 preset termasuk Netral, Senang, Senyum lebar, Penasaran, Berpikir, Antusias, Terkejut, Bangga, Bingung, Fokus, Semangat, Mengantuk, Coba lagi dan Merayakan. Intensitas dapat diatur. Lihat [contoh ekspresi](../../frontend/tests/visual/lumi-expression.png).

**18. Idle.** Napas ringan, perpindahan tumpuan, gerakan dada dan kepala, tatapan kecil serta kedip tunggal atau ganda dengan seed. Mode gerak terbatas memakai pose kunci.

**19. Pustaka.** Sebelas klip inti Idle, Walk, Run, Jump, Land, Turn, Wave, Thinking, Clap, Cheer dan Outfit ditambah Crouch dan Sit. Klip dibake pada 24 fps. [Durasi dan kontrak](../engine/ANIMATION_ENGINE.md).

**20–21. Blending dan state.** Animator yang sudah ada menangani interupsi, kecepatan, loop dan crossfade 0–0,6 detik. Perintah Jump sekali berlanjut ke Land dan Idle. Selesainya klip lain memulihkan Idle. Panggung memiliki jeda, ulang dan pergantian ekspresi berdasarkan tindakan.

**22. Lip-sync.** Sepuluh bentuk mulut aktif ditambah Diam, dengan sembilan bagian nada sintetis yang mengikuti urutan viseme. Contoh bunyi memerlukan aktivasi audio pengguna. Belum ada penyelarasan fonem dari ucapan bebas atau narasi bilingual. Tidak ada pengambilan mikrofon maupun data anak.

## 23–31 · Perakitan dan distribusi

| Butir | Implementasi dan batas |
|---|---|
| 23. Pakaian | Empat busana lengkap dengan dasar jaket bersama. Penjelajah bintang, Penjaga hutan, Pelukis pelangi dan Pemandu senja menambahkan bentuk atau detail berbeda. Atasan dan bawahan dipilih sebagai paket. |
| 24. Alas kaki | Sneaker komet, Bot rimba dan Sepatu pastel dengan variasi warna dan cincin sol bersama. |
| 25. Aksesori | Kacamata, ransel, bunga, gelang, tongkat dan pin. Hingga tiga aksesori unik sekaligus. |
| 26. Konfigurasi | JSON v1 bertipe ketat dengan indeks pilihan, slider wajah, warna, bintik pipi, ID basis dan versi. Impor, unduh, acak dari seed, urungkan satu langkah dan reset. [Skema dan strategi versi](../engine/CHARACTER_SYSTEM.md). |
| 27. Kompatibilitas | Jubah dan ransel saling mengecualikan. Verifikasi 414 rakitan dengan satu aksesori pada Low menguji pemuatan dan angka transformasi. Tes ini tidak menilai seluruh perpotongan permukaan. |
| 28. Pipeline | [Panduan Blender](../engine/ASSET_PIPELINE.md) mencakup pembangunan penuh dan per ID, studi, pose, thumbnail, ekspor dan validasi mandiri. |
| 29. GLB | 20 modul × 3 LOD, 1 pustaka gerak 231.188 byte, 3 GLB studi dan 1 GLB pembuktian rig. Sebanyak 61 GLB diperlukan katalog runtime, dimuat sesuai pilihan. |
| 30. Optimasi | Resolusi geometri parametrik, penggabungan per bahan, bobot dan animasi bersama serta optimasi keyframe eksportir. GLB tidak memuat gambar tekstur. Draco, Meshopt dan KTX2 belum dipakai. Pada Bloom Low, tepi rambut dan kacamata lebih bergerigi sementara bentuk serta ekspresi tetap terbaca. |
| 31. Runtime | AssetShelf memeriksa ukuran dan SHA-256. Pemakai berbagi sumber GLB, tetapi mixer, skeleton, material dan bobot ekspresi dapat berubah sendiri. Aset lama ditahan sampai pengganti siap. |

## 32–38 · Pengalaman yang diuji

**32. Studio.** Sembilan kategori dengan pilihan bertanda centang, warna bernama, kamera, rotasi manual, zoom, kontrol JSON, pencahayaan, efek dan kualitas. Pengaturan menyediakan Orbit, Bloom dan tampilan berdua. Katalog desain memiliki 25 bagian awal dan satu bagian ikon karakter.

**33. Lab Animasi.** Panel Gerak, Wajah dan Rig memakai model runtime. Klip, kecepatan, loop, jeda, replay, ekspresi, tatapan, kedipan, lip-sync, skeleton dan daftar bobot wajah dapat diperiksa di sana.

**34. Galeri.** Satu canvas dengan 51 pratinjau Blender yang dimuat sesuai kebutuhan. Ada 20 modul, 18 variasi wajah, tubuh, mata dan alis serta 13 klip. Memilih gambar klip langsung menggerakkan aktor. Metadata GLB menampilkan ID, jenis, kompatibilitas, statistik dan hasil validasi katalog. Setiap pilihan warna diberi nama dan memakai warna material tersebut. [Wajah](../../.local/phase04/gallery-faces.png) · [Klip](../../.local/phase04/gallery-clips.png) · [Galeri pada lebar 390 px](../../.local/phase04/gallery-mobile.png). Ukuran yang ditampilkan milik GLB penampung, bukan berkas mandiri untuk tiap swatch.

**35. Sinematik.** Film 18 detik memakai animasi aktual, pergerakan kamera dan partikel. Adegan menyapa, tersenyum, menampilkan rambut dan kostum, berjalan, melompat, mendarat lalu merayakan. Ada jeda, lewati, replay, layar penuh dan kontrol manual setelah selesai. Tinjauan rekaman awal menemukan jambul keluar bingkai pada lompatan. Kamera kini memberi ruang tambahan di atas kepala.

**36. The First Spark.** Panggung memakai lampu, kamera, area interaksi, audio spasial, partikel Phase 03 dan ray Rapier di atas batu pijakan. Tombol bintang, kristal dan portal memicu Cheer, Thinking dan Jump. Locomotion terbatas pada jalur demo. Tidak ada petualangan produksi atau progres tersimpan.

**37. Responsif.** Chrome diuji pada 1920 × 1080, 1440 × 900, 1366 × 768, 1024 × 768, 768 × 1024, 390 × 844 dan 844 × 390. Uji memeriksa overflow dokumen, dimensi canvas, tombol dan rotasi. Perbaikan lebar panggung sinematik saat ponsel tegak diverifikasi. Kontrol tambahan dapat digulir di dalam panel.

**38. Aksesibilitas.** Navigasi keyboard, tombol pengguna sentuh, mode Dikurangi/Minimal, alternatif DOM, suara nonaktif saat awal, fokus dialog dan pemulihan GLB rusak atau WebGL tidak tersedia. Pemeriksaan axe pada tampilan utama keempat halaman tidak menemukan pelanggaran pada aturan yang dijalankan. Pengujian belum mencakup pembaca layar dan ponsel fisik.

## 39–45 · Bukti verifikasi

**39. Validasi aset.** 20 entri, 51 PNG berukuran 192 × 208 dan pustaka animasi lolos validator lokal tanpa galat atau peringatan. Validator memeriksa referensi dan header PNG. Chrome juga memeriksa pemuatan gambar varian. Uji negatif mendeteksi versi, entri hilang, rig berbeda, konflik, ukuran tidak cocok dan JSON tak sah. Batas peringatan jumlah segitiga validator hanya untuk rakitan dasar tanpa aksesori. Rentang seluruh kombinasi lebih besar.

**40. Pengukuran.** Pada Tinggi, Orbit memakai 25.860 segitiga dan 1.131.788 byte untuk seluruh modulnya. Bloom memakai 29.180 segitiga dan 1.250.948 byte. Pustaka animasi bersama dimuat terpisah. Pada sampel terakhir, Orbit di kualitas Tinggi mencapai 60,98 FPS dengan 65 draw calls. Orbit dan Bloom bersama mencapai 60,92 FPS dengan 134 draw calls. Waktu perakitan awal 59,6 ms. [Tabel per mode, metode dan latensi](../standards/PERFORMANCE_BUDGET.md) · [JSON lokal](../../.local/phase04/benchmark.json). Apple M1 8 inti, 8 GiB, macOS 27.0.1, Chrome 159.0.8154.59, 1440 × 900, DPR perangkat 1. Lima kondisi sekitar enam detik per kondisi setelah pemanasan, termasuk duo. Jangan mengekstrapolasi hasil ke perangkat seluler.

**41. Sumber daya.** Setelah 12 pergantian rambut, 12 busana dan 12 aksesori, penghitung kembali ke 34 geometri dan 17 tekstur di Tinggi. Cache setelah keluar bernilai nol. Uji pemakai ganda memeriksa aset bersama tetap hidup sampai referensi terakhir dilepas. Cleanup mencakup pembatalan fetch, material, skeleton, helper, mixer, daftar target, listener, kontak fisika dan konteks audio. Penghitung pendek tidak membuktikan seluruh heap bebas kebocoran jangka panjang.

**42. Pengujian otomatis.**

| Pemeriksaan | Hasil lokal |
|---|---|
| Blender headless, ekspor, proof, review, validasi | Lulus |
| TypeScript, ESLint, Prettier, PHP lint, build Vite | Lulus |
| Vitest | 45 tes termasuk 20 tes karakter |
| PHPUnit PHP 8.4 | 5 tes, 23 assertion |
| HTTP nyata | 6 tes, termasuk MariaDB baca-saja langsung dan melalui proxy |
| Chrome Playwright | 22 skenario, termasuk 7 skenario Lumi |
| Isolasi produksi | 2 tes. Rute, kode dan GLB DEV tidak muncul dalam build publik |
| Regresi visual | 25 skenario, 45 PNG termasuk 18 acuan baru Lumi |

**43. Regresi visual.** Penambahan ikon sempat menggeser potongan status lama satu piksel. Pengelompokan ikon Lumi tersendiri menjaga acuan lama. Perbandingan normal tanpa pembaruan acuan lulus. Mode diam untuk screenshot dan pemutaran penuh untuk tinjauan gerak diuji terpisah.

**44. Gambar aktual.** [Studio desktop](../../frontend/tests/visual/lumi-desktop.png) · [tablet](../../frontend/tests/visual/lumi-768.png) · [ponsel](../../frontend/tests/visual/lumi-390.png) · [landscape](../../frontend/tests/visual/lumi-844.png) · [basis berpakaian](../../frontend/tests/visual/lumi-base.png) · [wajah](../../frontend/tests/visual/lumi-close.png) · [kulit](../../frontend/tests/visual/lumi-skin.png) · [rambut](../../frontend/tests/visual/lumi-hair.png) · [busana](../../frontend/tests/visual/lumi-outfit.png) · [aksesori](../../frontend/tests/visual/lumi-accessories.png) · [galeri](../../frontend/tests/visual/lumi-gallery.png) · [pulau](../../frontend/tests/visual/lumi-island.png) · [pengantar sinematik](../../frontend/tests/visual/lumi-cinematic.png).

**45. Rekaman aktual.** [Pemutaran Chrome lokal](../../.local/phase04/Lumi-Showcase.mp4) · [sapaan](../../.local/phase04/film-wave.png) · [lompatan](../../.local/phase04/film-jump.png) · [perayaan](../../.local/phase04/film-cheer.png). MP4 H.264 1280 × 800 tanpa audio. Rekaman mencakup pembukaan dan kembalinya kontrol. Bukti di `.local` dan hasil ekspor Blender hanya ada di mesin ini. Acuan PNG di direktori pengujian dapat disertakan bersama kode.

## 46–49 · Akses dan inventaris

**46. URL development.** [Studio Lumi](http://127.0.0.1:5173/dev/character-studio) · [Lab Animasi](http://127.0.0.1:5173/dev/character-animation) · [Galeri Aset](http://127.0.0.1:5173/dev/asset-gallery) · [Sinematik](http://127.0.0.1:5173/dev/character-cinematic). Untuk masuk ke pulau, pilih The First Spark dari studio.

**47. Inventaris.** Dua konfigurasi, empat proporsi, enam wajah, enam warna kulit, empat bentuk mata, enam warna iris, empat model alis, delapan warna rambut, 14 ekspresi dan 13 klip. Statistik berikut dihitung dari setiap GLB pada [manifest lokal](../../asset-pipeline/exports/lumi/manifest.json).

| ID | Nama | Pengikatan | Segitiga Low / Medium / High | Byte High | Material High |
|---|---|---|---:|---:|---:|
| base-0 | Lumi Orbit | Skinned | 4.832 / 7.330 / 11.560 | 699.528 | 11 |
| hair-0 | Jambul angin | Head | 1.710 / 4.284 / 7.768 | 182.696 | 2 |
| hair-1 | Belah awan | Head | 872 / 2.300 / 4.220 | 98.072 | 1 |
| hair-2 | Keriting kapas | Head | 2.232 / 4.916 / 9.156 | 214.088 | 1 |
| hair-3 | Bob kelopak | Head | 2.312 / 6.188 / 11.708 | 272.604 | 1 |
| hair-4 | Dua kuncir | Head | 1.144 / 2.964 / 5.492 | 128.856 | 2 |
| hair-5 | Sanggul orbit | Head | 1.522 / 3.992 / 7.460 | 174.080 | 2 |
| outfit-0 | Penjelajah bintang | Skinned | 2.032 / 3.068 / 4.380 | 166.252 | 6 |
| outfit-1 | Penjaga hutan | Skinned | 2.426 / 3.794 / 5.644 | 211.568 | 7 |
| outfit-2 | Pelukis pelangi | Skinned | 2.594 / 4.044 / 6.048 | 226.016 | 7 |
| outfit-3 | Pemandu senja | Skinned | 2.484 / 3.886 / 5.632 | 211.728 | 7 |
| shoes-0 | Sneaker komet | Skinned | 840 / 1.224 / 1.816 | 73.052 | 3 |
| shoes-1 | Bot rimba | Skinned | 1.224 / 1.920 / 2.880 | 112.132 | 5 |
| shoes-2 | Sepatu pastel | Skinned | 1.176 / 1.920 / 3.136 | 121.136 | 5 |
| trim-0 | Kacamata | Face | 1.192 / 1.344 / 1.624 | 42.076 | 2 |
| trim-1 | Ransel bintang | Back | 354 / 736 / 1.344 | 35.060 | 3 |
| trim-2 | Jepit bunga | Head | 336 / 696 / 1.320 | 33.336 | 2 |
| trim-3 | Gelang orbit | Wrist_R | 106 / 202 / 336 | 10.260 | 2 |
| trim-4 | Tongkat cahaya | Hand_L | 432 / 530 / 716 | 20.256 | 2 |
| trim-5 | Pin pelangi | Chest | 168 / 228 / 450 | 12.520 | 3 |

**48. Perubahan berkas.** [10 modul Blender](../../asset-pipeline/scripts/lumi), [peluncur](../../asset-pipeline/tests/lumi.py), [runtime dan tes karakter](../../frontend/src/engine/character), [Studio](../../frontend/src/studio/CharacterStudio.tsx), [panel](../../frontend/src/studio/CharacterPanels.tsx), [studi](../../frontend/src/studio/Studies.tsx), [CSS terbatas](../../frontend/src/studio/character.css), [tes browser dan benchmark](../../frontend/tests). Penyesuaian menyentuh router, middleware Vite, Family, Icon, Showcase, Animator, Director, Driver, garden, tes isolasi produksi, skrip root, petunjuk agen dan dokumen pemilik. Perubahan mesin Phase 03 sudah ada di working tree saat tahap ini dimulai.

**49. Dependency.** Phase 04 tidak memasang paket baru. Rapier 0.21.0 sudah ditambahkan pada pekerjaan Phase 03 dan dipakai melalui impor dinamis. Blender dan Chrome memakai instalasi lokal. Tidak ada penggantian PHP global.

## 50–54 · Batas penerimaan

**50. Keterbatasan.** Empat busana berbagi bentuk dasar dan tidak menyediakan slot atasan atau bawahan independen. Aksesori yang ditunda termasuk topi dan ikat kepala. Varian LOD rendah memperlihatkan tepi kuncir dan kacamata lebih kasar. Rincian tali dan manset bisa bertumpuk pada sudut tertentu. Belum diuji lengkap untuk setiap kombinasi aksesori dan setiap frame.

Kombinasi dua kuncir, kacamata, bunga, jubah dan tongkat diperiksa di tujuh gerakan. Sebelumnya tongkat bisa mengarah ke kepala saat tangan diangkat. Koreksi arah relatif terhadap tubuh mempertahankan lokasi genggaman. Uji 4 proporsi × 13 klip × 24 titik waktu memeriksa jarak ujung tongkat dari pusat kepala lebih dari 0,56 m di ruang kepala dan selisih vertikal dari genggaman lebih dari 0,10 m. Ini uji titik, belum mencakup seluruh permukaan rambut atau jari.

[Bukti melambai](../../.local/phase04/edge-Wave.png) · [tepuk tangan](../../.local/phase04/edge-Clap.png) · [berlari](../../.local/phase04/edge-Run.png) · [melompat](../../.local/phase04/edge-Jump.png) · [jongkok](../../.local/phase04/edge-Crouch.png) · [duduk](../../.local/phase04/edge-Sit.png) · [perayaan](../../.local/phase04/edge-Cheer.png).

**51. Risiko.** Sebagian rakitan berat melewati hipotesis Rendah 10 ribu dan Sedang 20 ribu segitiga. Pengukuran sepasang aktor membuktikan aplikasi bisa merender dua contoh pada Mac ini. Belum ada bukti untuk perangkat fisik kelas rendah, sesi panjang atau banyak aktor. Tidak ditemukan hambatan kritis untuk menjalankan demo lokal.

**52. Keputusan.** Orbit dipilih sebagai basis teknis. Satu rig cukup untuk empat proporsi yang dibatasi. Pakaian lengkap mengurangi permukaan yang bertabrakan dan menjaga anak selalu berpakaian. Audio sintetis dan dua fixture tidak memerlukan data pengguna. Data demo berada di memori dan ekspor JSON manual. Demo tidak menulis data avatar ke MariaDB. Pengujian koneksi memakai basis data `luminova` di server yang dikonfigurasi, dalam mode baca saja.

**53. Daftar penerimaan.**

- [x] Basis orisinal, studi siluet, empat proporsi, pemeriksaan empat sisi dan wajah.
- [x] Rig bersama, IK authoring, bobot, deformasi terukur, pemasangan dan pergantian modul.
- [x] Warna, morph, ekspresi, kedipan, tatapan, idle, 11 klip inti, blending, state dan contoh viseme.
- [x] Rekonstruksi JSON, validasi, randomisasi, pipeline berulang, GLB dan manifest.
- [x] Empat halaman DEV, integrasi pulau, desain bersama, tujuh ukuran layar dan mode gerak terbatas.
- [x] Pengukuran lokal, pengujian pelepasan, regresi visual, build produksi terisolasi dan dokumentasi.
- [ ] Penerimaan visual akhir dan review clipping pada kombinasi ekstrem. Status keseluruhan **belum diterima final**.

**54. Rekomendasi.** Perluas tinjauan clipping ke kombinasi beberapa aksesori pada empat bentuk tubuh, lalu ukur kembali pada perangkat seluler sasaran sebelum memilih anggaran final. Tahan Phase 05 sampai ada persetujuan eksplisit Teguh.
