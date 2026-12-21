# QA visual Phase 11

19 Desember 2026 · [Screenshot setiap dunia dan gabungan](PHASE_11_REPORT.md) · [Alat pemeriksaan model](../../frontend/tests/worlds-audit.mjs)

Pemeriksaan menggunakan Chrome, gameplay aktual dan render model runtime. Lima model baru diperiksa dari depan, samping dan belakang, lalu pada awal, tengah dan akhir gerak sukses. Untuk Lumi dan Kebun Lentera digunakan kembali [pemeriksaan Phase 10](PHASE_10_VISUAL_QA.md) serta bukti Lab yang relevan dengan rig sama. Tidak ada regenerasi Blender.

| Aset atau gerak | Status | Temuan |
|---|---|---|
| Lumi dan avatar hero-v1 | PASS | Tampak utuh pada enam pulau. Tangan dan kaki terlihat, tanpa tumpang tindih tetap dengan objek permainan pada sampel. |
| Idle dan Wave | PASS | Gerak, pose dan rig lama tetap dipakai. Avatar tetap ada ketika portal dibuka. |
| Thinking dan transisi retry | PASS | Percobaan salah robot dan lentera dapat dikoreksi. Goyangan objek dibatasi pada respons awal. |
| Cheer dan gerak sukses | PASS | Satu jam StageCanvas. Model naik singkat lalu turun. Perayaan bintang bisa dilewati. |
| Hint dan reduced motion | PASS | Petunjuk tekstual dapat dibaca tanpa suara. Aksen cahaya dan perubahan pilihan tidak menjadi satu-satunya informasi. |
| Lentera, bunga dan bola cahaya | PASS | Pencocokan lama dan efek menyala tetap berfungsi. |
| Dermaga, perahu dan apel | PASS | Jumlah buah mengikuti tantangan. Petunjuk kini berlaku untuk satu atau dua baris. |
| Pohon, daun dan papan huruf | PASS | Huruf tetap terbaca pada layar kecil. Tekstur huruf ditujukan untuk sisi depan. |
| Pegunungan dan jembatan | PASS | Siluet dan tiga keping terbaca. Model menyajikan bentuk, susunan pemain ditampilkan di panel. |
| Robot, jalan dan bengkel | PASS | Antena, layar, lengan dan kaki tampak pada sudut sampel. Rute aktual ada di grid. |
| Taman dan ubin | PASS | Pola AB kini memakai dua kolom di model dan panel. AAB serta ABC memakai tiga. |
| Kamera, material dan pencahayaan | PASS | Warna langit membedakan dunia. Model memakai geometri gabungan dan warna verteks, ditambah tekstur untuk huruf. |
| Kontak dan bayangan | NEEDS IMPROVEMENT | Alas visual mengikuti kamera. Belum ada proyeksi bayangan fisik dan benturan dinamis dengan permukaan pulau. |
| Geser kaki subpiksel, semua kombinasi avatar, blending per frame | NOT VERIFIED | Pemeriksaan sampel tidak membuktikan kontinuitas di seluruh pose ekstrem. |
| Perangkat fisik | NOT VERIFIED | Ponsel disimulasikan di Chrome. |

## Pengukuran lokal

Desktop 1440 × 950, kualitas sedang, level tiga. Ponsel 390 × 844, kualitas rendah, level satu. Sampel sekitar satu detik sesudah pemuatan. Kedua kolom tidak mengukur beban level yang identik.

| Stage | FPS desktop | Draw calls desktop | FPS ponsel | Draw calls ponsel |
|---|---:|---:|---:|---:|
| Kebun Lentera | 59.86 | 93 | 59.85 | 76 |
| Dermaga Buah | 59.86 | 80 | 59.86 | 69 |
| Pohon Berbisik | 59.88 | 81 | 59.88 | 70 |
| Jembatan Bentuk | 59.82 | 80 | 59.92 | 69 |
| Paket untuk Robot | 59.99 | 80 | 59.93 | 69 |
| Jalan Ubin | 59.93 | 80 | 59.9 | 69 |

Draw calls dan segitiga dalam anggaran sampel, maksimum 92.578 segitiga desktop dan 60.202 ponsel. Desktop mendekati target 60 FPS. Tidak menjamin 60 FPS stabil. Seluruh perjalanan kembali ke hitungan geometri dan tekstur awal pada kanvas yang sama. Ini bukan profil lengkap heap atau GPU.

## Pemeriksaan lanjutan setelah Phase 14

Tinjau ulang seluruh kostum dan LOD, peralihan ekspresi, telapak kaki, kontak tangan, pencahayaan dan bayangan fisik tiap landmark. Uji kamera lanskap, perangkat kelas rendah, pembaca layar, suhu serta sesi panjang. Perlu keputusan seni PO sebelum mengubah aset utama.
