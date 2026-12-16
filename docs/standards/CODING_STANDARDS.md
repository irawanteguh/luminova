# Standar pengembangan

Ikuti [batas modul](../architecture/TECHNICAL_ARCHITECTURE.md). Mulai dengan perubahan terkecil yang dapat dibuktikan. Ikuti pola yang sudah terpasang pada fase implementasi. Jangan memperkenalkan generator, framework kedua atau service terpisah tanpa kebutuhan terukur.

## Kontrak umum

- Gunakan nama domain Inggris konsisten. Teks untuk anak dan orang tua memakai key lokalisasi dengan Bahasa Indonesia awal. Gunakan camelCase untuk payload JSON, snake_case pada basis data, PascalCase untuk tipe, komponen dan kelas. Mapper eksplisit di batas API.
- Gunakan ID opaque, waktu UTC dan satuan eksplisit. Pisahkan nilai hilang dari nol. Validasi bentuk, versi dan batas ukuran di setiap pintu masuk. Enumerasi state dan event, tangani kasus tidak dikenal secara aman.
- Kelola error domain dengan kode stabil, pesan lokal dan correlation ID. Jangan mencatat payload anak, parameter sensitif atau stack ke UI. Retry hanya operasi idempoten dengan batas dan backoff.
- Satu sumber kebenaran untuk token, skema konten, aturan reward dan kontrak API. Perubahan kontrak menyertakan kompatibilitas, strategi rollout/rollback dan pembaruan consumer test.

## Frontend, permainan dan pipeline

TypeScript strict, input eksternal bertipe unknown sampai lolos validator. Isolasi side effect di adapter, batalkan fetch lama dan bersihkan subscription, timer serta GPU saat unmount. Hindari rerender per frame. Reducer dan generator deterministik diuji dengan seed dan clock terkontrol. Jangan menyimpan identitas anak dalam URL publik atau state persisten. Gunakan [token desain](../design/MASTER_DESIGN_SYSTEM.md) dan fungsi input semantik tunggal.

Skrip Blender kelak menerima parameter tervalidasi, membatasi lokasi output, menghasilkan exit code bermakna dan laporan terstruktur. Jangan menimpa sumber. Pisahkan tahap pembuatan, validasi dan publikasi. Acuan ada di [pipeline](../engine/ASSET_PIPELINE.md).

## Backend dan integrasi

PHP 8.4, strict types pada kode proyek, namespace PSR-4 dan gaya PSR-12 mengikuti konvensi CI4. Definisikan route dan method eksplisit. Filters menangani sesi dan pengamanan permintaan. Controller memetakan DTO, use case memeriksa ownership serta transaksi, repository memakai kolom eksplisit dan binding. Batasi mass assignment. Hindari N+1, gunakan pagination dan indeks yang terukur. Jangan mempercayai skor atau parent_id dari klien.

Pisahkan konfigurasi rahasia dari Git. Lockfile harus ditinjau bersama perubahan dependensi. Periksa advisori dan lisensi, jangan menonaktifkan pemeriksaan platform. [Strategi uji](TESTING_STRATEGY.md) dan [AGENTS.md](../../AGENTS.md) menentukan bukti selesai. Dokumentasikan perubahan perilaku, risiko, pengujian dan keputusan yang memerlukan PO.
