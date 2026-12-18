# Luminova Motion · Mesin animasi global

Domain mengirim event bernama dengan ID konteks scene, ID cue, prioritas, target, waktu dan kebijakan interupsi. Director memvalidasi konteks lalu mengoordinasikan karakter, lingkungan, kamera, UI, shader, partikel serta [audio](AUDIO_SYSTEM.md). Event kedaluwarsa dibuang. Sukses transaksi tidak bergantung pada durasi clip.

## Waktu, layer dan kepemilikan

1. Satu clock presentasi monotonic per scene. Saat kembali dari latar, reset delta awal dan batasi delta besar. Simulasi yang memerlukan stabilitas menggunakan langkah tetap dengan batas catch-up. Jangan mencoba mengejar seluruh waktu tab tersembunyi.
2. AnimationMixer per skeleton menulis pose dasar dari clip GLB. Cross-fade gerak serasi pada fase langkah yang cocok. Clip in-place mengikuti kecepatan perpindahan karakter. Untuk overlay gunakan track yang difilter atau clip aditif terkalibrasi, hindari dua track absolut pada tulang yang sama.
3. Setelah sampling, gunakan IK terbatas untuk kaki di tanah, tangan saat menunjuk dan arah pandang. Batasi sudut lalu terapkan spring teredam pada aksesori. Nonaktifkan koreksi mahal untuk karakter jauh. Constraint Blender yang wajib dipertahankan dibake saat ekspor.
4. Pengendali wajah mencampur morph target ekspresi, kedip dan bentuk mulut. Pisahkan bobot bentuk permanen avatar dari bobot ekspresi temporer. Batasi rentang dan kembalikan ke netral. Hindari kontak mata yang terus dipaksakan.
5. Sutradara kamera menguasai posisi dan target hanya selama transisi. Kembalikan kontrol secara eksplisit. Clock yang sama menggerakkan angin, partikel pooling dan uniform shader. CSS atau satu adapter DOM menangani microinteraction terpisah.

## State machine dan katalog clip

| Layer atau state | Clip yang harus tersedia | Masuk, keluar dan fallback |
|---|---|---|
| Dasar | Idle breathing, walking, running, turning | Idle ↔ locomotion menurut intent dan kecepatan, turn saat arah berubah, kembali idle saat berhenti |
| Udara | Jumping, landing | Grounded → anticipation → jump → airborne → landing → idle/locomotion. Kontak ditentukan simulasi |
| Wajah | Eye blinking, curious, happy, surprised | Kedip prosedural berjarak alami, ekspresi sementara → netral |
| Interaksi | Greeting, thinking, counting, reading, pointing | Masuk dari idle atau overlay tubuh atas. Batalkan ketika target berubah |
| Dukungan | Encouragement, clapping | Setelah usaha atau keberhasilan, jangan memotong narasi instruksi |
| Perayaan | Dancing, celebrating | Sesudah hasil terkonfirmasi, lewati → pose akhir → idle |
| Wardrobe | Wardrobe poses | Pose diam kompatibel slot, perubahan model mempertahankan orientasi |

Prioritas adalah keluar atau ganti profil → pause dan perubahan aksesibilitas → tindakan tugas → feedback → dekorasi. Pause membekukan progres presentasi. Skip menyelesaikan cue secara idempoten. Pada cancel lepaskan listener, bobot sementara, buffer suara dan pengaruh kamera. Clip hilang memakai idle atau pose aman dengan penanda visual.

## Contoh koordinasi

Pada `attempt.correct`, nyalakan lentera dan munculkan label hasil. Cue sentuh boleh mendahului hasil, tetapi gestur berhasil menunggu API. Gunakan marker kontak untuk bunyi ringan, rendahkan musik selama narasi. Setelah grant unik, tampilkan perayaan sekali. Bila anak sudah memilih lanjut, batalkan sisa cue tanpa menunda navigasi.

Uji transisi ilegal, dua event berurutan, skip dan unmount pada frame yang sama, pergantian rig serta mode reduce di tengah lompatan. Lihat [koreografi](../design/MOTION_GUIDELINES.md) dan [kompatibilitas avatar](CHARACTER_SYSTEM.md).

## Lumi · pustaka hero-v1

[Motion Blender](../../asset-pipeline/scripts/lumi/motion.py) memakai 24 fps, interpolasi halus, tahapan ancang-ancang, gerak utama dan pemulihan. Durasi aktual berasal dari kanal GLB. Idle 4 dtk, Walk 1,167, Run 0,75, Jump 1, Land 0,583, Turn 1,833, Wave 2,5, Thinking 2,667, Clap 1,833, Cheer 2,292, Outfit 3, Crouch 1,75 dan Sit 2,333. Satu pustaka untuk seluruh preset dalam kontrak rig yang sama.

PerformanceState mengarahkan Animator Phase 03. Interupsi menimpa perintah tertunda. Selesainya Jump satu kali memicu Land lalu Idle. Klip satu kali lain pulih ke Idle. Loop eksplisit tetap berulang sampai dipotong. Waktu simulasi dibatasi saat tab kembali aktif. Mode diam memilih sampel pose. Pada akhir sesi hentikan action, lepaskan listener dan uncacheRoot.

[Wajah](../../frontend/src/engine/character/face.ts) menggabungkan identitas, ekspresi, kedipan bilateral dan arah tatapan. Viseme menguasai saluran mulut selama contoh bunyi sintetis. Diam mengembalikan ekspresi. Tersedia A, E, I, O, U, M/B/P, F/V, Tutup, Lebar dan Bulat. Tidak ada rekaman atau pengenalan suara. [Sinematik](../../frontend/src/engine/character/timeline.ts) menyusun sembilan bagian selama 18 detik dengan sapaan, wajah, rambut, busana, langkah, lompatan, perayaan dan kembali ke studio.

## Lima klip publik

Animator tetap menjadi pemilik tulang. PerformanceState menerima daftar klip wajib per paket. Nilai bawaan tetap seluruh pustaka studio. Panggung mengirim satu isyarat bernomor, membatasi perubahan tatapan dan hanya menambah waktu ketika aktif. Hentikan mixer lama saat pertukaran aktor berhasil. Lihat [koreografi](../design/LANDING_PAGE_DESIGN.md).
