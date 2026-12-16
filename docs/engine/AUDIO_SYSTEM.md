# Sistem audio

Satu AudioDirector mengelola master, narasi, efek, musik dan ambience. Kontrol UI memakai adapter yang sama pada DOM maupun 3D. Mulai tanpa autoplay bersuara. [Web Audio](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices) diaktifkan atau dilanjutkan sesudah gestur pengguna. Bila ditolak, tampilkan tombol suara dan biarkan permainan berjalan.

## Prioritas dan sinkronisasi

- Instruksi dan peringatan orang tua mendahului feedback, efek singkat, musik dan ambience. Satu narasi aktif. Saat instruksi masuk, turunkan musik secara halus, jangan menumpuk dua suara bicara. Pulihkan level hanya jika tidak sedang mute.
- Cue memuat ID, locale, versi, aset fallback, teks setara, marker kontak, kelompok prioritas dan konteks scene. Cocokkan clock audio dengan clock presentasi setiap resume. Abaikan cue yang terlambat dari scene lama.
- Ulangi instruksi dari awal tanpa mencatat attempt. Saat skip, fade pendek untuk mencegah klik. Saat jeda atau tab tertutup, hentikan sumber yang perlu dan simpan posisi musik. Saat berganti profil, bersihkan antrean dan terapkan preferensi baru sebelum suara diputar.
- Orang tua dapat mengatur narasi, musik, efek dan mute per anak. Anak dapat mengecilkan atau membisukan lebih lanjut. Jangan memaksa volume sistem atau memulihkan suara tanpa izin. Narasi selalu punya ilustrasi atau teks yang sepadan.

## Produksi dan uji

Gunakan suara dan musik berlisensi, dengan pengucapan Bahasa Indonesia yang ditinjau pendidik, terutama fonem. Jangan merekam suara anak. Muat hanya cue yang dibutuhkan, stream musik panjang, batasi jumlah sumber serentak dan lepaskan buffer saat keluar. Uji clipping, variasi keras-lembut, codec fallback, speaker kecil, headphone, Bluetooth, silent mode, interupsi panggilan dan resume Safari. [Animasi](ANIMATION_ENGINE.md) tetap valid ketika AudioContext tidak tersedia.
