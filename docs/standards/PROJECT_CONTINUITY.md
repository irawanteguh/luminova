# SOP kontinuitas proyek Luminova

Gunakan saat mulai, melanjutkan, menjeda, menyerahkan atau memulihkan pekerjaan. Prosedur berlaku lintas orang, sesi dan lingkungan kerja. Ikuti [tata kelola](DEVELOPMENT_GOVERNANCE.md) untuk kewenangan, status dan delapan langkah wajib.

## Awal sesi dan pemulihan konteks

1. Baca [AGENTS](../../AGENTS.md) untuk aturan dan batas kewenangan.
2. Baca [HANDOVER](../management/HANDOVER.md) untuk titik lanjut, kondisi terakhir dan hal yang belum selesai.
3. Baca [PROGRESS](../management/PROGRESS.md) untuk memeriksa status implementasi dan hasil pengujian.
4. Baca [ROADMAP](../management/ROADMAP.md), terutama dependensi dan kriteria fase terkait.
5. Baca keputusan yang relevan di [DECISION_LOG](../management/DECISION_LOG.md), termasuk keputusan yang menggantikan usulan lama. Telusuri spesifikasi pemilik melalui [indeks](../../README.md).
6. Pastikan direktori, branch, revisi terakhir dan status Git benar. Pisahkan perubahan staged, unstaged, berkas baru dan pekerjaan kontributor lain. Periksa perbedaan sejak checkpoint terakhir tanpa menimpa apa pun.
7. Tentukan fase dan milestone aktif, tugas terakhir yang selesai, pekerjaan tersisa dan izin yang berlaku. Pahami implementasi dari berkas, kontrak dan tes terkait. Uji bagian yang meragukan secara terarah bila aman.
8. Cocokkan kendala, kegagalan, risiko, prasyarat dan akses lingkungan. Dokumentasikan selisih antara catatan dan kenyataan berikut buktinya. Jangan mengubah keputusan mendasar untuk menyelaraskan keduanya.
9. Nyatakan tujuan, lingkup, batas, kriteria penerimaan dan rencana uji. Periksa Definition of Ready. Lanjutkan dari langkah terkecil yang belum terpenuhi dan sudah diizinkan. Jangan mengulang hasil terverifikasi kecuali perlu menguji regresi.

## Pelaksanaan dan checkpoint

Gunakan satu penanggung jawab pembaruan untuk perubahan yang saling tumpang tindih berdasarkan kesepakatan kontributor. Jika ada konflik, jaga kedua versi dan pisahkan bagian yang dapat berjalan mandiri. Sertakan dasar keputusan di repositori.

| Situasi | Catatan minimum |
|---|---|
| Tugas kecil atau koreksi | Perbarui bagian yang berubah pada handover, progres dan riwayat perubahan secara ringkas. Gunakan rujukan bersama untuk bukti yang sama. |
| Tugas berpindah tangan | Sebutkan hasil yang diharapkan, langkah terakhir, berkas, perubahan belum dibagikan, hasil uji, pemilik keputusan dan tindakan berikutnya. [Templat tugas](../templates/TASK_REPORT_TEMPLATE.md) tersedia bila rinciannya panjang. |
| Milestone besar atau perubahan lintas modul | Cocokkan setiap kriteria dengan bukti, risiko, dependensi, perubahan kontrak, kinerja dan persetujuan. Buat checkpoint menyeluruh. |
| Akhir fase | Ikuti seluruh pemeriksaan penutupan, susun [laporan fase](../templates/PHASE_REPORT_TEMPLATE.md) dan siapkan keputusan PO. Berhenti di batas fase. |

Checkpoint merekam kondisi yang dapat direproduksi. Cantumkan tanggal dan zona waktu, branch serta revisi acuan, tugas, keluaran, berkas terkait, perintah atau prosedur uji, hasil dan batas. Bedakan bukti saat ini, hasil lama, simulasi, perangkat nyata dan data yang belum tersedia. Simpan satu salinan bukti yang aman atau rujuk cara membuatnya kembali. Jangan menjadikan lokasi privat satu-satunya sumber pengetahuan.

## Interupsi dan pemulihan proyek

- **Jeda terencana.** Simpan pekerjaan tanpa menimpa perubahan lain. Tulis bagian yang masih setengah jadi, langkah terakhir yang berhasil, kegagalan, berkas yang perlu diperiksa, cara kembali ke kondisi aman dan satu langkah berikutnya. Terapkan prosedur akhir sesi meskipun pekerjaan belum selesai.
- **Terputus mendadak.** Anggap catatan mungkin tertinggal. Ulangi protokol awal. Bandingkan revisi, perubahan lokal, keluaran generator dan pengujian terakhir dengan checkpoint. Jangan menganggap berkas tak terlacak sebagai sampah atau hasil tes lama sebagai hasil baru.
- **Workspace berbeda atau bahan hilang.** Verifikasi revisi dan daftar berkas yang benar-benar tersedia. Jika perubahan hanya ada di workspace asal, koordinasikan transfer melalui mekanisme yang diizinkan. Pulihkan dependensi dari lockfile dan aset dari sumber resmi hanya bila perlu dan diizinkan. Jangan menginisialisasi ulang, mengganti konfigurasi pribadi, membuat ulang database atau menjalankan pemulihan destruktif.
- **Kondisi tidak dapat dipastikan.** Catat bukti yang hilang, dampak dan siapa yang dapat mengambil keputusan. Tandai NOT VERIFIED atau BLOCKED sesuai keadaan. Jika bahan penting tidak tersedia, gunakan NOT READY untuk serah terima. Hentikan hanya bagian yang tidak aman atau belum berizin.

## Akhir sesi dan penyerahan

1. Simpan pekerjaan. Periksa ulang status Git, diff staged dan unstaged, berkas baru, terhapus dan hasil generator. Pisahkan kondisi awal dari perubahan sesi ini. Tinjau paparan rahasia dan data pribadi tanpa mencatat nilainya.
2. Catat hasil selesai dan parsial, kriteria yang belum terpenuhi, perintah dan hasil uji termasuk kegagalan awal, uji ulang serta hal yang belum diuji. Cantumkan masalah, penghambat, keputusan teknis, asumsi dan izin tertunda.
3. Perbarui [PROGRESS](../management/PROGRESS.md), [CHANGELOG](../management/CHANGELOG.md) dan spesifikasi sesuai perubahan. Tambahkan keputusan baru ke [DECISION_LOG](../management/DECISION_LOG.md) bila ada. Jangan mengubah roadmap untuk melaporkan status.
4. Perbarui [HANDOVER](../management/HANDOVER.md) sebelum berhenti atau menyerahkan pekerjaan. Gunakan [templat](../templates/HANDOVER_TEMPLATE.md) sebagai acuan struktur. Pertahankan bagian yang masih benar dan ringkas bagian yang berubah. Baris pertama status di handover dan progres menggunakan format `**Phase NN · STATUS PEKERJAAN · STATUS SERAH TERIMA**` sesuai kosakata tata kelola.
5. Periksa Definition of Done dan tautan internal. Gunakan pemeriksaan dokumentasi proyek bila tersedia. Periksa kembali daftar perubahan setelah memperbarui dokumen. Jangan menyatakan implementasi lolos berdasarkan validasi teks.
6. Nyatakan status serah terima, risiko, bahan yang belum ada di Git, izin yang diperlukan, titik lanjut yang spesifik dan cara membuktikan langkah berikutnya berhasil. Jangan melakukan commit, push atau membuka fase baru tanpa persetujuan yang berlaku.

## Penerimaan dan pemeliharaan jangka panjang

Penerima harus dapat menemukan tujuan, alasan keputusan, perubahan aktual, bukti, batas izin dan satu langkah berikutnya dari repositori. Pada pergantian kontributor, penerima memeriksa ulang bahan yang tersedia sebelum melanjutkan. Bila tersedia bukti baru, perbarui status terkini tanpa menimpa hasil historis.

Saat kontrak, dependensi, lokasi berkas, aset atau alur berubah, perbarui dokumen pemilik, tautan dan contoh terkait dalam pekerjaan yang sama. Tinjau kecocokan templat, instruksi, validasi dan langkah reproduksi saat menutup fase. [Instruksi serah terima](../prompts/PROJECT_HANDOVER.md) dan [instruksi melanjutkan](../prompts/DEVELOPMENT_RESUME.md) dapat dipakai ulang tanpa bergantung pada percakapan sebelumnya.
