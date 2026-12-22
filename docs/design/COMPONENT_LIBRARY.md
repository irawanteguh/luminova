# Katalog komponen bersama

## Phase 02 · API React dan TypeScript

Sumber publik ada di [components/ui](../../frontend/src/components/ui/index.ts). Lihat [showcase](http://127.0.0.1:5173/dev/design-system) dan [contoh integrasi](../../frontend/src/studio/Demos.tsx). Pasang satu `Experience` dari [engine/animation/experience.tsx](../../frontend/src/engine/animation/experience.tsx) di atas UI. Impor `@/design/tokens.css` sekali di entry. Simpan data dan aksi di pemilik layar. Semua kontrol adalah DOM. Satu sumber nilai terpilih, tanpa penulisan status belajar di dalam kartu.

```tsx
import { PrimaryButton, StagePath } from '@/components/ui'

<StagePath count={5} current={stage} available={3} ratings={[3, 2]} onChange={setStage} />
<PrimaryButton icon="play" loading={waiting} onClick={openPreview}>Mulai</PrimaryButton>
```

### Cara membaca kontrak

- **A** menggunakan `ButtonProps`. Props HTML tombol termasuk `ref`, `type` bawaan button, `children`, `onClick`, `icon`, `cue`, `selected`, `disabled`, `locked`, `loading`, `status` success atau error. Bawaan siap. Hover hanya pelengkap, tekan memberi respons sentuh, fokus keyboard berbingkai. Pilihan menggunakan aria-pressed. Loading memakai aria-busy. Disabled, loading dan locked memblokir klik. Saat unlocked hilangkan locked. Jangan nested button. Sertakan alasan kunci di teks sekitar.
- **F** memakai atribut input asli, `label` terlihat, `hint?` dan `error?` pada TextInput dan turunannya. Galat memiliki aria-invalid dan aria-describedby. Sediakan value dan onChange atau defaultValue. Checkbox serta switch memakai checked, defaultChecked dan onChange native. Tautkan keterangan lewat aria-describedby untuk keduanya.
- **P** memakai `Choices` dengan label, options berupa string unik, value, onChange(value), disabled opsional. Pemilik memperbarui nilai. Pilihan dan fokus dibedakan. Navigasi dan Tabs dapat menerima icons dalam urutan options.
- **K** memakai `CardProps` yang memperluas A dengan title wajib, art, detail dan material opsional. Teks judul menamai tombol. Art harus noninteraktif. Gunakan ikon centang bersama aksen saat dipilih. Hindari informasi yang hanya muncul saat hover.
- **S** memakai `SurfaceProps`, atribut div, children dan material. Gunakan heading di dalam bila perlu. S bersifat statis. Pakai K untuk aksi.
- **O** memakai `OverlayProps` dengan open, onClose, title, children dan variant opsional. Buka dari kontrol riil. Satu dialog native, nama dari judul, fokus awal pada tutup, siklus Tab dua arah, Escape, scroll terkunci dan kembali ke pemicu jika masih terpasang. Kelola open secara lokal. Jangan menumpuk blur atau membuat autentikasi dari state dialog.
- **M** menerima children berisi teks singkat. Status normal dibacakan dengan sopan. Gunakan alert hanya untuk gangguan yang mendesak. Hindari data sensitif, hukuman dan petunjuk yang hanya mengandalkan warna.

### Aksi · 10 dan input · 10

| Komponen | Props dan varian | Pemakaian, state dan batas |
|---|---|---|
| PrimaryButton | A, kuning | Aksi dominan. Satu per keputusan |
| SecondaryButton | A, putih | Aksi pendamping dengan prioritas lebih rendah |
| GhostButton | A, transparan | Aksi opsional pada latar solid kontras |
| IconButton | A, icon dan label wajib | Fungsi ringkas. Label menjadi nama aksesibel, jangan pakai title saja |
| FloatingActionButton | A, label dan icon | Satu pintasan ungu. Jauhkan dari target soal |
| PlayButton | A, play, teks Main | Mulai atau lanjut. Enter dan Space setara tap |
| BackButton | A, back, teks Kembali | Kembali konsisten. Tetap hormati guard tujuan |
| CloseButton | A, close, nama Tutup | Tutup lapisan, tanpa perubahan domain |
| WorldButton | A dan world dari worlds | Gunakan nama dan simbol dunia. Aksen hanya dekorasi |
| [TrailPath dan TrailModel](../../frontend/src/components/ui/Trail.tsx) | Daftar tombol berurutan, jenis miniatur (`step`, `level`, `math`) dan nomor | Garis mengikuti pusat pijakan. Status disampaikan lewat ikon dan label tombol. Tidak ada efek hover. Fokus keyboard tetap terlihat |
| RewardButton | A, bintang, cue reward | Pengguna membuka presentasi, tidak memberi saldo |
| TextInput | F, type text | Label tetap ada saat ditulis. Placeholder hanya contoh |
| SearchInput | F, search | Filter lokal. Tampilkan hasil kosong |
| Select | label, options, atribut select | Satu pilihan native, onChange menerima event, bukan string |
| Checkbox | F, checked | Boolean independen. Label dapat diketuk |
| RadioGroup | P, fieldset dan legend | Pilihan tunggal, panah native, id kelompok unik |
| Switch | F, role switch | Preferensi langsung, keadaan dinyatakan oleh posisi dan checked |
| Slider | F, min, max, step | Range native. Sertakan nilai dan satuan dalam label |
| SegmentedControl | P, segmen terpilih | Opsi pendek. Indikator bersama berpindah hanya dalam mode penuh |
| NumberInput | F, number, min, max, step | Validasi satuan dan rentang di pemilik, bedakan kosong dari nol |
| PINInput | F, password, inputMode numeric, maxLength | Contoh kode sintetis saja. Tanpa penyimpanan, pemeriksaan identitas atau kirim server |

### Material · 10 dan navigasi · 8

| Komponen | Props dan varian | Pemakaian, state dan batas |
|---|---|---|
| GlassPanel | S, glass | Permukaan baca dengan fallback opak |
| GlassCard | S, frost | Kelompok isi statis. Hindari blur anak |
| FloatingPanel | S, floating | Pisahkan panel kendali dari panggung lewat elevasi |
| GameCard | K, floating | Pilihan bergambar. Jangan memasukkan link lain |
| WorldCard | K tanpa title, world wajib | Nama dan art mengikuti dunia. Beri alasan bila terkunci |
| StageCard | K, flag | Ringkasan satu tahap. Sertakan progres faktual di detail |
| ProfileCard | K, profile | Pilih profil berizin. Gunakan data sintetis di studio |
| AvatarCard | K, avatar | Pilih avatar. Jangan membuat klaim model tersedia |
| RewardCard | K, reward, bintang | Pratinjau pencapaian deterministik |
| AchievementCard | K, reward, piala | Aksi membuka detail pencapaian |
| FloatingNavigation | P dan icons | Landmark nav, aria-current pada tujuan aktif, judul landmark unik |
| TopHUD | world, stage, onBack, onPause, onHelp, avatar?, progress?, stats? | Suara dan jeda tetap di tepi. Statistik awal tertutup, dapat dibuka lewat aria-expanded. Jangan menutupi benda |
| BottomNavigation | P dan icons | Kelompok bawah dengan safe area. Jaga urutan DOM |
| Breadcrumb | items, onChange(index) | Jejak berurutan, item akhir aria-current dan tanpa aksi |
| Tabs | P dan icons | Kelompok tombol pilihan, panah berputar, Home/End, Tab dan Enter. Gunakan value yang ada pada options |
| WorldNavigation | value, onChange(nama) | Enam tombol berlabel. Pemilik menentukan hak masuk |
| BackNavigation | A | Landmark kembali tunggal dengan BackButton |
| ParentNavigation | P dan icons | Navigasi tenang area pendamping, tanpa memberi izin |

### Lapisan · 8 dan umpan balik · 11

| Komponen | Props dan varian | Pemakaian, state dan batas |
|---|---|---|
| Modal | O, modal | Konten terfokus. Ketukan latar menutup |
| Dialog | O, dialog | Isian yang perlu dilindungi dari ketukan latar. Tetap ada Escape |
| Drawer | O, drawer | Pengaturan samping, isi dapat digulir saat lanskap pendek |
| Popover | label, disabled?, children atau render(close) | Disclosure nonmodal. Tutup dengan Escape, fokus keluar atau ketuk luar. Jangan tempatkan aksi kritis hanya di sini |
| Tooltip | label, children | Penjelasan tambahan tanpa kontrol. Fokus, hover atau tap membuka, Escape menutup |
| Dropdown | P | Disclosure dengan opsi tombol. Fokus kembali saat memilih. Gunakan Select untuk formulir native |
| ConfirmationDialog | O, onConfirm, confirm? | Konfirmasi eksplisit atau batal, hanya untuk keputusan penting |
| FullscreenOverlay | O, full | Panel memenuhi area aman. API fullscreen perangkat ada di ScreenDemo dan memerlukan gestur |
| Toast | M, close | Pesan sementara. Hook useNotice menghapus timer dan memberi tombol tutup. Jangan taruh hasil wajib hanya di sini |
| InlineFeedback | M, kind info, success, retry, error, offline atau empty | Pesan dekat tindakan, simbol dan teks |
| SuccessFeedback | M, success | Apresiasi singkat untuk keberhasilan |
| EncouragementFeedback | M, retry | Beri kesempatan mencoba lagi tanpa penalti |
| ErrorFeedback | M, error | Gangguan teknis mendesak dengan alert, hindari untuk jawaban anak |
| LoadingIndicator | children? | Status pemuatan tak tentu, teks tetap muncul tanpa putaran |
| Skeleton | label? | Ruang tunggu berlabel tanpa persentase semu |
| EmptyState | M, empty | Belum ada data, beri konteks |
| ErrorState | M dan retry | Kegagalan teknis, tombol coba ulang, jangan ulang transaksi non-idempoten |
| OfflineState | M, offline | Menjelaskan mode luring tanpa menjanjikan sinkronisasi |
| ConnectionLostState | M dan retry | Putus koneksi, sambungkan kembali secara eksplisit |

### Permainan · 16

| Komponen | Props dan varian | Pemakaian, state dan batas |
|---|---|---|
| StarRating | value, max default 3 | Nilai statis dalam rentang, teks n dari m untuk pembaca layar |
| CoinCounter | value | Nilai akhir diumumkan sekali, animasi angka dibatalkan saat unmount. Tidak mengubah saldo |
| XPBar | value 0–100, label? | Progressbar dengan angka teks. Hindari progres tak diketahui |
| ProgressRing | value 0–100, label? | Varian ringkas dengan aria-valuenow |
| StageNode | A dan stage | Nomor satu basis, selected atau locked. Jangan simpulkan izin dari urutan |
| StagePath | count, current, available, ratings?, onChange(n) | Daftar bernomor. Available adalah batas contoh berurutan. Bintang hanya bila ratings diberikan. Jangan gunakan untuk graf izin nonlinier |
| LockedStage | stage, reason | Kunci nonaktif dengan alasan terlihat |
| WorldPortal | A dan world | Masuk lewat tombol, label kunci dan denyut yang berhenti di luar layar |
| GameInstruction | children | Instruksi dominan satu langkah. Padukan dengan contoh visual |
| HintButton | A, lampu | Bantuan dapat diulang, tanpa penalti |
| AnswerOption | K, solid | Alternatif tap dan keyboard. Kebenaran dinilai di luar komponen |
| AnswerFeedback | correct, hint?, children? | Simbol dan apresiasi atau dorongan plus petunjuk opsional |
| RewardReveal | kind?, title?, children? | star, coin, xp, achievement, trophy, costume, stage, world. Perayaan besar bisa dilewati. Satu instance per presentasi |
| AchievementUnlock | title | Varian trophy untuk pencapaian. Teks tetap ada setelah animasi |
| GamePauseOverlay | open, onClose | Jeda dan lanjut. Pemilik scene wajib membekukan input serta waktu domain |
| GameResultPanel | stars, xp, coins, onContinue | Ringkasan dengan lanjut langsung. Tampilkan hanya data terkonfirmasi di aplikasi kelak |

### Karakter · 6 dan pendamping · 7

| Komponen | Props dan varian | Pemakaian, state dan batas |
|---|---|---|
| AvatarFrame | label, icon? | Nama aksesibel di sekitar simbol profil |
| CharacterPreviewContainer | angle, tone magic, mint atau coral | Kristal uji sesuai permintaan frame. Keterangan warna dan sudut, fallback tanpa WebGL2. Tidak mewakili karakter produksi |
| CharacterOption | K, avatar | Satu pilihan tampilan dengan centang dan nama |
| WardrobeItem | K, wardrobe | Pilihan kostum sintetis, tidak memasang mesh |
| CharacterCategoryTab | P | Kategori berpanah, pertahankan pilihan tiap kelompok |
| CharacterRotationControl | angle, onChange(derajat) | Putar ±45° dengan tombol berlabel. Tidak mensyaratkan drag |
| StatisticCard | label, value teks, angka atau null | Null menjadi Belum ada data. Sertakan satuan |
| SkillProgress | value 0–100, label | Bar berlabel. Jangan tarik kesimpulan kemampuan dari contoh |
| LearningSummary | title, children | Ringkasan berkepala, data satu profil |
| ActivityCard | name, detail | Uraian aktivitas dengan bahasa netral |
| ChildSelector | P | Pilihan profil via select. Ganti data yang terlihat ketika profil berubah, cek ownership di server kelak |
| AccessibleChartContainer | title, summary, children | Figure dengan figcaption dan ringkasan. Tambahkan rincian atau tabel yang dapat dibaca bila grafik kompleks |
| ParentalGate | onRequest? | Tertutup dan nonaktif tanpa callback. Permintaan verifikasi saja, tanpa akses atau validasi PIN |

### Ikon dan penggunaan kembali

`Icon` menerima name dari registry Lucide, size dan label opsional. `Jewel` menyediakan SVG orisinal star, coin, trophy dan gem. Tanpa label ikon disembunyikan dari pembaca layar. Beri nama pada tombol induk atau label pada gambar yang membawa arti. `SoundButton` mengikuti mute, `Burst` menjadi wadah partikel yang hanya dikendalikan timeline. Lihat [gerak](MOTION_GUIDELINES.md), [aksesibilitas](../standards/ACCESSIBILITY.md) dan [tes](../standards/TESTING_STRATEGY.md).

## Arsip kontrak konseptual Phase 00

Tabel historis di bawah memetakan kebutuhan produk jangka panjang. Pakai ekspor aktual di atas untuk implementasi.

Kontrak desain untuk implementasi Phase 02. Nama adalah usulan. Gunakan semantik HTML asli dan [token pusat](MASTER_DESIGN_SYSTEM.md). Scene tidak boleh menjadi satu-satunya tempat sebuah kontrol dapat diakses.

| Komponen | Input dan keluaran | State dan perilaku wajib |
|---|---|---|
| AdventureButton, IconButton | label, icon, variant, onActivate | Default, hover, focus-visible, press, pending, disabled. Cegah aktivasi ganda, pertahankan nama saat sibuk |
| WorldCard, ProfileCard, StageCard | gambar, judul, status, alasan, aksi | Selected, locked, completed dan unavailable. Kunci dijelaskan, tidak hanya diredupkan. Hindari tombol bersarang |
| ChoiceGroup | daftar opsi, pilihan, onSelect, onConfirm | Fokus berbeda dari pilihan. Dukungan tombol arah, batal, sentuh, visual terkait objek |
| GlassDialog, Sheet | judul, isi, aksi utama, batal, fokus awal | Modal mengisolasi fokus, Escape/batal bila aman, pulihkan fokus pemicu. Konfirmasi hapus menekankan cakupan |
| FloatingNav, ParentNav | lokasi, aksi kembali, mode, daftar bagian | Current, compact, expanded. Urutan tab mengikuti tampilan. Tombol kembali menghormati gerbang |
| GameHUD, PauseMenu | tujuan, progres, jeda, suara, bantuan | Loading, playing, paused, time-limit, reconnecting. Tanpa hitung mundur yang menekan |
| ProgressPath, SkillSummary | nilai, total, deskripsi, periode | Angka dan teks setara, status belum ada bukti, label satuan, hindari mengumumkan setiap frame |
| SceneLoader, EmptyState | status, ilustrasi, pesan, retry | Gunakan progress determinate hanya bila total diketahui. Kosong, gagal, offline dan tidak didukung memiliki tindakan berbeda |
| FeedbackCue, RewardReveal | outcome, cue, grantId, skip, next | Menunggu, coba lagi, berhasil, tersimpan. Live region sopan sekali, perayaan dapat dilewati, tanpa hadiah spekulatif |
| SettingToggle, LimitField | label, nilai, bantuan, onSave | Validasi dekat field, fokus kesalahan, batal, saving, konflik dan pulih ke versi server |
| ActivityList, SummaryTable | baris, heading, rentang, cursor | Loading, kosong, error, next. Tabel berheader dan ringkasan teks saat grafik digunakan |

Ikon satu keluarga berbasis grid, varian garis atau isi memiliki makna konsisten. Ikon dekoratif disembunyikan dari pembaca layar. Suara dan gerak dapat dipadamkan tanpa kehilangan status. Buat matriks visual untuk setiap varian pada compact/wide, teks panjang, keyboard, kontras tinggi dan reduced motion. Uji state yang paling mudah terlupakan seperti gagal setelah submit atau modal dibuka dari kartu yang kemudian hilang.

## Integrasi Lumi

CharacterPreviewContainer menerima anak opsional untuk memuat satu StageCanvas. Pemanggilan lama dengan sudut dan warna tetap menampilkan kristal. CharacterOption dan WardrobeItem menerima gambar katalog yang dimuat sesuai kebutuhan. CharacterCategoryTab mengendalikan panel Gerak, Wajah dan Rig. CharacterRotationControl memberi langkah 45°. AvatarFrame, SegmentedControl, GlassPanel, FloatingPanel, Drawer, Modal, Slider dan IconButton tetap mengikuti API Phase 02. [Contoh aktual](../../frontend/src/studio/CharacterStudio.tsx). Katalog memisahkan 13 ikon karakter dari ikon umum. Pencarian mencakup kedua kelompok.

## Komposisi beranda

[Navigation](../../frontend/src/features/landing/Navigation.tsx) merangkai Jewel, IconButton, Select, Switch dan Modal. Parameter `closeLabel` opsional memberi nama tombol tutup sesuai bahasa, dengan default lama. [Chapters](../../frontend/src/features/landing/Chapters.tsx) memakai PlayButton, SecondaryButton, RewardReveal serta elemen details native. Peta dan pakaian memakai tombol pilihan dengan `aria-pressed`.
