# Luminova Design System

Gunakan nama pendek Luminova untuk header dan nama lengkap Luminova Learning Adventure untuk metadata aplikasi. Tampilkan tagline *Little Minds, Infinite Wonders.* bila ruang cukup. Akses identitas lewat [modul merek](../../frontend/src/app/brand.ts). Logo produksi belum ditetapkan. Ikon bintang sementara tetap digunakan tanpa mengubah arah visual.

**Magical 3D Adventure — Playful, Immersive & Cinematic.** Semua layar, termasuk Parent Dashboard, membaca satu sumber token di `frontend/src/design`. Aliran nilai primitif → semantik → komponen. CSS custom properties diekspos ke Tailwind dan diekspor sebagai nilai bertipe untuk renderer. Dunia hanya mengganti `world.accent`, ilustrasi dan audio. Perubahan nilai diusulkan melalui review lintas layar.

## Warna sumber

| Token | Nama | sRGB | Pemakaian |
|---|---|---|---|
| magic | Magic Purple | `#7464E8` | Portal, permukaan dekoratif, aksen merek |
| sky | Sky Blue | `#62B8F5` | Air, informasi |
| mint | Mint Green | `#54C9A5` | Keberhasilan, tunas |
| sun | Sunshine Yellow | `#FFD166` | Aksi utama dan bintang |
| coral | Coral Pink | `#FF8585` | Penekanan dan ajakan mencoba lagi |
| peach | Peach Orange | `#FFA76C` | Bantuan dan kehangatan |
| cream | Cream | `#FFF9F0` | Panel hangat |
| cloud | Cloud | `#F2F0FA` | Latar tenang |
| white | White | `#FFFFFF` | Cahaya dan permukaan |
| midnight | Midnight | `#29334D` | Teks, ikon, outline dan scrim |

`text.primary = midnight`, `surface.base = cream`, `surface.raised = white`, `action.primary = sun/midnight`, `action.secondary = cloud/midnight`, `feedback.success = mint/midnight`, `feedback.retry = peach/midnight`. Aksi destruktif hanya di P, dengan label eksplisit, ikon dan konfirmasi. Fokus berupa dua lapis white dan midnight.

Perhitungan luminansi sRGB pada warna solid menghasilkan midnight di atas sun 8,70:1, cream 11,98:1 dan white 12,54:1. White pada magic sekitar 4,44:1 dan midnight pada magic 2,82:1. Jangan gunakan kedua pasangan terakhir untuk teks biasa. Letakkan label di bidang cream opak. Ulangi pengukuran pada hasil komposit aktual termasuk fokus, blur, hover dan scene terang.

## Tipografi dan pemuatan

- [Fredoka](https://github.com/google/fonts/blob/main/ofl/fredoka/OFL.txt) 600 untuk judul pendek dan angka besar. Uji kemiripan 6/9, I/l/1, b/d dan bentuk a/g bersama pendidik sebelum digunakan untuk materi pengenalan huruf.
- [Nunito](https://github.com/google/fonts/blob/main/ofl/nunito/OFL.txt) 400/700 untuk instruksi, teks orang tua dan kontrol. Fallback system-ui, sans-serif. Tidak menggunakan huruf kapital penuh untuk instruksi.
- Keduanya memakai SIL OFL 1.1 pada sumber yang ditinjau. Saat distribusi periksa berkas rilis, sertakan copyright dan lisensi, periksa reserved names jika modifikasi. Phase 01 memuat WOFF2 Latin variable dari Fontsource secara lokal dengan font-display swap. [Token CSS](../../frontend/src/design/tokens.css) menjadi sumber nilai bersama. Uji glyph pendidikan dan pergeseran layout sebelum adopsi produksi.
- Skala awal pada root 16 px, gunakan rem dan dukung zoom. `display` 2–3 rem/1,15, `title` 1,5–2 rem/1,25, `instruction` 1,25–1,5 rem/1,45, `body` 1–1,125 rem/1,5, `meta` 0,875 rem/1,5 hanya informasi tambahan orang tua.

## Implementasi Phase 02

[Token CSS](../../frontend/src/design/tokens.css) memasok Tailwind 4 melalui `@theme static`. CSS variables juga tersedia di luar utility. Baca nilai lewat [system.ts](../../frontend/src/design/system.ts) dan [palette.ts](../../frontend/src/design/palette.ts). Jangan membuat salinan angka di TS. Definisi tiga lapis dipakai bersama.

| Lapisan | Contoh sumber | Pengguna |
|---|---|---|
| Primitif | Sepuluh warna tetap, turunan 100 dan 800 lewat color-mix, font, ukuran, rem, radius, elevasi, bobot, kurva, durasi dan jumlah partikel | Pembentuk peran |
| Semantik | primary, secondary, accent, background, surface, elevated, text, secondary-text, muted, focus, border, success, warning, danger, information, reward-color, disabled, overlay | Status dan konteks tampilan |
| Komponen | button-face, button-edge, button-depth, panel-fill, field-radius, frame-shadow, focus-ring, hud-size, track-fill | [Kontrol](../../frontend/src/components/ui/core.css), [HUD](../../frontend/src/components/ui/nav.css), [material](../../frontend/src/design/materials.css) |

Durasi dibaca dalam ms dan dikonversi dengan seconds untuk Motion serta GSAP. Kualitas Tinggi, Sedang dan Rendah memasok batas DPR renderer Phase 01 serta jumlah partikel. Lighting tetap memakai light-key dan light-rim. [Worlds](../game/WORLD_DESIGN.md) hanya mengganti aksen lokal dan glyph. Campuran world 18% mempertahankan teks midnight di permukaan terang. Teks violet memakai tinta lebih gelap. Jangan menulis teks normal putih langsung di atas Magic Purple.

Fredoka 600 memberi siluet pendek pada display, hero, page, section, card, button, score, number. Nunito menangani large, body, caption, label, instruction dan letter. Contoh di studio menampilkan 1/6/9 dan A/a/b/d/I/l untuk review bentuk. Latin lokal mendukung contoh Indonesia dan Inggris. Ukuran hero dan judul fluid. Font fallback sistem, swap, dimensi media, line-height eksplisit dan container yang mempertahankan ruang mengurangi perubahan tata letak. Belum ada pengukuran CLS produksi atau keputusan pedagogis.

Material solid dan soft menopang teks. Glass 92%, frost 83%, elevated dengan highlight, floating dengan tepi bawah, reward hangat, dark berteks terang dan world bertint membentuk sembilan varian. Gunakan satu backdrop per bidang, tanpa blur di turunan panel dan di dalam dialog. Fallback opak saat kualitas rendah, reduced transparency atau backdrop-filter tidak tersedia. Scrim dan dialog menggunakan top layer. Urutan visual mencakup background, permukaan, kontrol, float, overlay, dialog, hadiah dan transisi sinematik. Hindari menempatkan label langsung di atas artwork ramai.

## Parameter eksplorasi Phase 00 · arsip

| Kelompok token | Nilai awal | Batas |
|---|---|---|
| space | 0, 4, 8, 12, 16, 24, 32, 48, 64 px | Pemetaan rem, tambahkan safe area perangkat |
| radius | kontrol 16, kartu 24, dialog 32 px, pil penuh | Siluet membulat tanpa mengubah area tekan |
| elevation | flat, card (0 4 12 px midnight 12%), float (0 12 32 px 18%) | Kontrol tetap punya outline nyata |
| glass | cream 92%, blur 12 px, scrim midnight 36% | Satu lapis aktif, solid pada kontras tinggi/perangkat lemah |
| light | key hangat cream, fill sky, rim sun, exposure dasar 1 | Gunakan [acuan cahaya](../engine/LIGHTING_RENDERING.md), hindari tint untuk stimulus |
| motion | press 100, feedback 180, panel 240, scene 420, reward 900 ms | ease-out (0.2,0,0,1), mode reduce 0–100 ms tanpa perpindahan |
| viewport | compact <600, medium 600–1023, wide ≥1024 CSS px | Container mengikuti ruang efektif, tanpa mengunci orientasi |
| icon | 24, 32, 48 px, grid dasar 24, stroke bulat 2 | Hit area terpisah sesuai [aksesibilitas](../standards/ACCESSIBILITY.md) |

Gunakan [katalog komponen](COMPONENT_LIBRARY.md) untuk state dan [panduan gerak](MOTION_GUIDELINES.md) untuk timing. Tabel arsip mempertahankan titik awal riset. Nilai runtime mengikuti token Phase 02 di atas.

## Penerapan pada studio karakter

Gunakan Experience, skala teks Fredoka/Nunito, tombol dan panel bersama. Rail kategori, panggung dan inspektur menjadi susunan vertikal di layar sempit. Kamera dan kategori tetap dapat dijangkau tanpa gestur. Warna pilihan mempunyai tanda centang dan nama. Gradien, garis orbit dan kilau dekoratif dibatasi ke panggung internal Lumi. [Katalog](COMPONENT_LIBRARY.md) dan [aturan akses](../standards/ACCESSIBILITY.md).

## Permukaan publik

[Beranda](LANDING_PAGE_DESIGN.md) memakai tipografi, target sentuh, permukaan kaca, ikon dan tombol bersama. Penanda aktif memakai garis, ikon centang atau keadaan tombol yang bisa dibaca pembaca layar. Warna pulau berasal dari token yang sama. Pilihan bahasa tidak mengganti hierarki dan warna tindakan.
