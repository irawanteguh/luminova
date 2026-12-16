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
