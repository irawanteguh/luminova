# QA visual Phase 11A

20 Desember 2026 · Chrome lokal · [Laporan](PHASE_11A_REPORT.md)

## Bukti

Tangkapan penuh di `.local/phase11a/` dengan awalan desktop- atau mobile- dan nomor level 1, 5, 10, 12, 16 dan 20 diikuti .png. Ringkasan desktop.png dan mobile.png berasal dari tangkapan aktual. Viewport desktop 1440 × 950 dan ponsel simulasi 390 × 844. Bukti lokal tidak disimpan di Git.

| Pemeriksaan | Hasil | Pengamatan |
|---|---|---|
| Kamera dan 100 petak | PASS | Semua sisi terbaca pada enam pasang gambar. Papan memakai kamera ortografis, pencahayaan Coding City dan satu StageCanvas. Kapasitas objek tembok sudah dikoreksi setelah kegagalan awal di labirin. |
| Lumi dan arah | PASS | Profil Luna dan Sora menampilkan kostum dan rambut masing-masing. Cincin dan panah menandai posisi dan arah pada awal, sesudah belokan, dan saat mencapai tujuan. |
| Sensor | PASS | detail-9.png menampilkan B, O, G dengan huruf berbeda. |
| Peti dan parit | PASS | detail-6.png memperlihatkan peti masuk ceruk. Bandingkan desktop-20.png dengan push.png untuk jembatan setelah dorongan. |
| Tombol, gerbang dan bintang | PASS | push.png menunjukkan gerbang 1 terbuka dan gerbang 2 tertutup. goal.png menunjukkan kedua gerbang terbuka dan posisi akhir di bintang. |
| Kontak anggota tubuh | NEEDS IMPROVEMENT | Perpindahan model dan peti diinterpolasi. Kaki berada di atas petak dengan bayangan kontak, tanpa siklus berjalan yang mengunci telapak. Tangan tidak menyentuh peti secara presisi. Cheer dan Thinking memakai klip lama. |
| Tata letak | PASS | Tidak ada luapan horizontal. Pengguna ponsel perlu menggulir vertikal untuk melihat seluruh editor. |
| Alternatif 2D | PASS | Chrome tanpa WebGL menemukan 100 sel. Langkah gagal bisa direset dan dibatalkan. |
| Perangkat fisik dan kualitas pedagogis | NOT VERIFIED | Simulasi tidak mengukur kenyamanan perangkat fisik. Validasi konten dan D11 tetap terpisah. |
