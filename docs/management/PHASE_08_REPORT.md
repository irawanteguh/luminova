# Phase 08 · Pembuat karakter 3D

**19 Desember 2026 · IN REVIEW · READY WITH LIMITATIONS**

[Creator lokal](http://127.0.0.1:5173/dev/avatar) memakai aset Lumi, rig `hero-v1`, ruang Studio Lumi, renderer, pengelola aset dan animasi yang sudah tersedia. Edit berada di memori. Pilihan dapat diacak, diurungkan, diulang, dibatalkan, dikembalikan ke awal setelah konfirmasi atau disimpan dalam sesi anak yang berizin. Halaman mengikuti ID/EN, navigasi keyboard, adaptasi kualitas dan gerak terbatas. Pratinjau 2D memakai ilustrasi Lumi yang tersedia.

## Katalog

| Kategori | Pilihan |
|---|---|
| Tubuh | 4 proporsi |
| Kulit | 6 warna |
| Wajah | 6 bentuk |
| Mata | 4 bentuk, 6 warna |
| Alis | 4 bentuk |
| Rambut | 3 model, 8 warna |
| Pakaian | 3 model, 6 warna |
| Sepatu | 2 model, 6 warna |
| Aksesori | 3 model, opsi tanpa aksesori, 4 warna |

Katalog memuat 66 kombinasi bagian pakaian, rambut, sepatu dan aksesori. Satu kombinasi rambut lebar dengan aksesori kepala disisihkan secara konservatif. Validasi metadata meliputi 3 LOD, material, bind rig, socket dan keberadaan aset. Pemeriksaan visual sudut memakai sampel browser. Pemeriksaan clipping untuk semua pose dan kombinasi morf belum tersedia.

## Penyimpanan

Migrasi aditif [CreateAvatars](../../backend/app/Database/Migrations/2026-12-19-000003_CreateAvatars.php) menyiapkan `avatars.child_id` sebagai PK dan FK ke `children`, satu konfigurasi per profil. Metadata MariaDB development mengonfirmasi tipe induk `BIGINT UNSIGNED` dan InnoDB. Jalur simpan memakai transaksi keluarga existing, ETag dan If-Match. Versi lama yang tidak kompatibel tetap tersimpan sampai pengguna menyimpan konfigurasi pengganti. Worker penghapusan sintetis membersihkan baris avatar.

Migrasi avatar **menunggu izin eksekusi di MariaDB development**. Pemeriksaan baca-saja menemukan migrasi terakhir Phase 07 batch 2, tabel `children` dan tidak menemukan tabel `avatars`. Penyimpanan dan pembukaan ulang database dibuktikan memakai SQLite sintetis.

## Berkas utama

- Frontend. [Editor](../../frontend/src/features/avatar/AvatarPage.tsx), [pratinjau](../../frontend/src/features/avatar/Preview.tsx), [katalog bersama](../../config/avatar.json), integrasi router dan halaman keluarga.
- Backend. [Repositori avatar](../../backend/app/Family/AvatarRepository.php), otorisasi dalam FamilyService, penghapusan sintetis dan migrasi. [Kontrak API](../architecture/API_SPECIFICATION.md).

## Pengujian dan performa

- Backend 34/34, 463 asersi. Dua keluarga dengan dua profil per keluarga mencakup avatar independen, penolakan lintas keluarga dan saudara, ETag, konfigurasi ditolak, fallback versi lama, worker hapus, serta buka ulang koneksi SQLite berbasis berkas.
- Frontend 53/53 termasuk validasi 66 kombinasi wardrobe dan 1.000 hasil acak. API 8/8 dan produksi 4/4. Lint, typecheck dan build lulus. Dua bundel bersama masih melebihi 500 kB.
- Chrome editor 4/4. Uji perubahan real-time, undo/redo, reset dan batal, aset gagal dan pulih, fallback tanpa WebGL, sentuhan di simulasi ponsel, konflik simpan, refresh, serta pencabutan konteks. Rute pratinjau tanpa sesi hanya tersedia di development. API avatar nyata tetap mengikuti D10.
- Regresi browser 42/42, visual 28/28 tanpa pembaruan acuan, dokumentasi 5/5. Editor dan dua skenario Studio lulus ulang setelah pemisahan kode khusus development.
- Uji sempat gagal saat pratinjau meminta klip khusus Studio dari paket publik. Renderer yang sama kini menerima daftar klip publik. Pemeriksaan produksi sempat menemukan rujukan aset DEV dalam bundel. Kode tersebut dipisahkan dan pemeriksaan produksi lulus ulang.

| Sampel Chrome lokal | Kualitas | FPS | P50 / P95 / P99 frame | Perakitan | Payload GLB |
|---|---|---:|---|---:|---:|
| Desktop 1440 px, saat ganti opsi | Tinggi | 45,5 | 16,8 / 92,6 / 98,9 ms | 20,4 ms | 1,15 MB |
| Desktop 1440 px, default otomatis akhir | Sedang | 40,9 | 16,7 / 103,2 / 150,2 ms | 20,4 ms | 0,79 MB |
| Ponsel simulasi 390 px, default akhir | Rendah | 61,7 | 16,6 / 17,4 / 17,8 ms | 47,8 ms | 0,54 MB |

Default otomatis desktop dimulai dari kualitas Sedang untuk mengurangi payload sekitar 31% dari Tinggi. Sampel desktop masih melampaui anggaran frame saat interaksi pada kedua tingkat. Sampel singkat memakai Chrome headless di Mac dan cache lokal. Belum ada verifikasi perangkat fisik, jaringan terbatas atau ketahanan penggunaan panjang.

[Desktop](../../.local/phase08/avatar-desktop.png) · [Ponsel 3D](../../.local/phase08/avatar-mobile.png) · [Fallback ponsel](../../.local/phase08/avatar-fallback.png).

## Kesiapan Phase 09

Fase berikutnya dapat memakai resolver katalog dan konfigurasi yang tervalidasi untuk profil aktif. Akses nyata menunggu D10, metode wali dan kebijakan privasi. Pengukuran Chrome lokal tidak menggantikan perangkat fisik. Phase 09 memerlukan izin tersendiri.
