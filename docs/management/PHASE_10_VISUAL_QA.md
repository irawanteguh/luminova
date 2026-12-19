# Pemeriksaan visual Kebun Lentera

19 Desember 2026 · Chrome lokal. [Bukti gambar dan batas pengujian](PHASE_10_REPORT.md). Pemeriksaan memakai model publik yang dirakit oleh sistem karakter tanpa mengubah rig. [Alat pemeriksaan](../../frontend/tests/lantern-audit.mjs) merekam tampak depan pada 0%, 50% dan 99%, serta samping dan belakang pada 50%. Tinjau ulang dari folder frontend dengan `node tests/lantern-audit.mjs` saat server lokal aktif.

| Aset atau gerak | Status | Bukti dan batas |
|---|---|---|
| Lumi dan avatar awal hero-v1 | PASS | Kepala, rambut, baju dan sepatu utuh pada pose yang diperiksa. Avatar sekaligus menjadi pendamping di demo. Tidak ada aktor kedua. |
| Skeleton, normal dan bobot LOD sedang | PASS | 22 tulang, 6.748 verteks berkulit. Tidak ada jumlah bobot di luar toleransi 0,002 atau komponen normal non-finit pada pemeriksaan. |
| Variasi ekstrem semua kostum dan seluruh LOD | NOT VERIFIED | Pemeriksaan pose berfokus pada avatar awal. |
| Idle | PASS | Siluet, kaki dan tangan stabil pada tiga sampel. |
| Wave | PASS | Tangan naik di samping pipi lalu kembali. Tidak terlihat sendi lepas. |
| Thinking | PASS | Tangan mendekati dagu. Kontak jari dengan wajah perlu penilaian detail bila rig berubah. |
| Cheer | PASS | Kedua tangan terangkat, senyum dan tumpuan tetap terlihat. |
| Transisi aktivitas dan kamera | PASS | Satu kamera kebun selama tugas. Fokus dan kanvas kembali setelah sepuluh putaran. |
| Blending setiap frame, pergeseran kaki subpiksel, gerakan mata ekstrem | NOT VERIFIED | Pose dan pemutaran Chrome tidak mengukur ketiganya secara kontinu. |
| Lentera dan bola cahaya | PASS | Warna target DOM semula pudar akibat keadaan disabled. Opasitas dikoreksi. Lentera dipindah menjauh dari wajah, cahaya akhir dibuat keemasan. |
| Kebun, bunga dan partikel | PASS | Portal latar disembunyikan saat bermain. Kelopak dan kilau memakai instancing. Detail cincin dan pantulan tambahan dibatasi pada grafis lebih tinggi. |
| Pencahayaan, bayangan dan kontak | NEEDS IMPROVEMENT | Bayangan kontak avatar tersedia. Lentera dan bunga berada pada bidang interaksi relatif terhadap kamera, sehingga tidak membentuk bayangan kontak fisik pada tanah. |
| Interaksi dan perayaan | PASS | Pilihan, salah, bantuan, animasi menuju target, tiga tanda lentera dan satu bintang. Perayaan dapat dilewati dan mengikuti reduced motion. |
| Perangkat fisik dan validasi anak | NOT VERIFIED | Simulasi layar sentuh dan pengujian sintetis saja. |

Kamera pemeriksaan dijauhkan untuk menjaga rambut tetap dalam bingkai. Tidak ada perubahan aset Blender, tekstur, skinning atau arah seni. Penerimaan seni tetap pada PO.
