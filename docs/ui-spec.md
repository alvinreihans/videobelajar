# UI Spec: videobelajar

| | |
|---|---|
| Status | Draft v0.1 |
| Terakhir diubah | 2026-11-28 |
| Sumber | File Figma "VideoBelajar 1.0 (Copy) (Copy)", halaman Style Guide dan Design, dibaca langsung lewat browser pada 2026-11-28 |
| Rujukan | [`prd.md`](prd.md) bagian 6 (aksesibilitas, responsif); `features/*.md` untuk perilaku tiap halaman |

> Dokumen ini menerjemahkan Figma menjadi token dan aturan yang bisa diimplementasikan. **Figma adalah acuan visual**, dan dokumen ini mencatat nilai yang terbaca serta setiap penyimpangan yang disengaja (bagian 6). Nilai warna dan tipografi di bagian 2–3 dibaca langsung dari style resmi file Figma, bukan diperkirakan dari gambar.

## 1. Struktur file Figma

| Halaman Figma | Isi |
|---|---|
| Description | Sampul dan deskripsi produk |
| Style Guide | Colors, Typography, Button, Chip, Checkbox, Radio, Switch, dan komponen (Card, Footer, Navigation, Nav Mobile, Stepper, Step, Select, Label, InputText, HelperText, Logo, Text Field/Dropdown Menu) |
| Design | Semua layar, masing-masing versi desktop (lebar 1440 px) dan mobile |
| Flow | Alur antar layar |

## 2. Warna

### 2.1 Color styles resmi

| Grup | Token | Hex | Catatan |
|---|---|---|---|
| Primary | `primary` (Default) | `#3ECF4C` | Hijau utama: tombol, harga, centang |
| | `primary-400` | `#6BE26B` | |
| | `primary-300` | `#94F08B` | |
| | `primary-200` | `#C0FAB4` | |
| | `primary-100` | `#E2FCD9` | Opasitas 80% di Figma. Latar tombol sekunder ("Daftar") |
| Secondary | `secondary` (Default) | `#FFBD3A` | Kuning: logo, paginasi aktif, badge diskon, progres belajar |
| | `secondary-400` / `300` / `200` / `100` | `#FFD26B` / `#FFDF88` / `#FFECB0` / `#FFF7D7` (80%) | |
| Tertiary | `tertiary` (Default) | `#F64920` | Oranye: tab aktif, garis bawah tab |
| | `tertiary-400` / `300` / `200` / `100` | `#F98256` / `#FCA578` / `#FECAA5` / `#FEE8D2` (80%) | |
| Text (Dark) | `text-primary` | `#222325` | |
| | `text-secondary` | `#333333` @ 68% | Beberapa komponen (label input) memakai `#4A505C` |
| | `text-disabled` | `#3A3541` @ 38% | |
| Text (Light) | `text-light-primary` / `secondary` / `disabled` | `#FFFFFF` / `#C1C2C4` / `#9D9EA1` | Teks di atas latar gelap |
| Other | `bg-primary` | `#FFFFFF` | Kartu, header |
| | `bg-base` | `#F4F5FA` | |
| | `bg-secondary` | `#F9FAFC` | |
| | `border` | `#3A3541` @ 12% | Beberapa komponen (kartu login, tombol Google) memakai `#F1F1F1` |
| Info | `info-pressed` / `hover` / `default` / `bg` | `#044AA2` / `#0663C2` / `#0980E2` / `#EBF9FE` | |
| Success | `success-pressed` / `hover` / `default` / `bg` | `#1C9675` / `#28B380` / `#38D189` / `#E0FDDF` | |
| Warning | `warning-pressed` / `hover` / `default` / `bg` | `#B5A40D` / `#D8C613` / `#FCE91B` / `#FCF8CA` | |
| Error | `error-pressed` / `hover` / `default` / `bg` | `#B72315` / `#DB3D1F` / `#FF5C2B` / `#FCE3D1` | |
| Gradients | `gradient-info` / `success` / `warning` / `error` | `#004CE8→#6F9EFF` / `#00C247→#73FFA6` / `#FFE16A→#FFE580` / `#FF3333→#FF8A9B` | Linear |
| Greyscale | `grey-900` … `grey-50` | `#212121`, `#424242`, `#616161`, `#757575`, `#9E9E9E`, `#BDBDBD`, `#E0E0E0`, `#EEEEEE`, `#F5F5F5`, `#FAFAFA` | |
| (di luar style) | `bg-page` | `#FFFDF3` | Latar krem semua halaman, dari fill frame layar |

Grup "Accent" (001, 002, coklat) dan "Cover" ada di daftar style tetapi tidak dipakai di layar mana pun yang masuk cakupan, sehingga tidak dijadikan token.

### 2.2 Implementasi

Token didefinisikan sebagai CSS variable di `apps/web` dan dipetakan ke tema Tailwind (`colors.primary.DEFAULT`, `colors.primary.100`, dst.). Komponen hanya memakai token, tidak menulis hex langsung.

## 3. Tipografi

Font: **Lato** untuk semua teks (keputusan v0.1, mengikuti kartu "Font Used" di Style Guide).

> Text style di file Figma sebenarnya memakai **Poppins** (heading) dan **DM Sans** (body), sedangkan kartu "Font Used" menulis Lato. Pemilik proyek memutuskan memakai **Lato**. Ukuran, ketebalan, dan line height tetap mengikuti text style Figma. Karena bentuk huruf Lato berbeda, tampilan akan sedikit berbeda dari gambar Figma, dan itu disengaja.

**Sumber font:** Lato 2.0 (lisensi SIL Open Font License), **di-host sendiri** lewat `next/font/local` dengan ketebalan 400, 500, 600, 700, `display: swap`, subset latin. Lato versi Google Fonts tidak dipakai karena dilaporkan tidak menyediakan Medium (500) dan Semibold (600), padahal text style memakai keduanya. File font diambil dari distribusi resmi Lato 2.0 dan berkas lisensinya ikut disimpan di repo. Sumber unduhan dipastikan saat implementasi.

| Style | Font | Tebal | Ukuran | Line height | Letter spacing |
|---|---|---|---|---|---|
| Heading 1 | Lato | 700 | 48 | 110% | 0 |
| Heading 2 | Lato | 600 | 40 | 110% | 0 |
| Heading 3 | Lato | 600 | 32 | 110% | 0 |
| Heading 4 | Lato | 600 | 24 | 120% | 0 |
| Heading 5 | Lato | 600 | 20 | 120% | 0 |
| Heading 6 | Lato | 600 | 18 | 120% | 0 |
| Large-Bold / Medium / Regular | Lato | 700 / 500 / 400 | 18 | 140% | 0,2 px |
| Medium-Bold / Medium / Regular | Lato | 700 / 500 / 400 | 16 | 140% | 0,2 px |
| Small-Bold / Medium / Regular | Lato | 700 / 500 / 400 | 14 | 140% | 0,2 px |

- Sampel "Semibold" di halaman Typography bukan text style resmi. Tidak dipakai sebagai style tersendiri.
- Ukuran mobile mengikuti frame mobile di Figma dan diukur per layar saat implementasi.
- Sertifikat PDF memakai Lato yang sama (disematkan di PDF).

## 4. Dimensi komponen yang terbaca

| Komponen | Nilai |
|---|---|
| Header situs | Tinggi 80 px, padding 12 px atas/bawah dan 120 px kiri/kanan (desktop), latar putih, garis bawah 1 px `border` |
| Kartu form (login, register) | Lebar 590 px, radius 4 px, border 1 px, padding 36 px, jarak antar elemen 36 px, latar putih |
| Input | Tinggi 48 px, padding 4 px × 10 px, latar putih. Label: Medium-Regular, tanda wajib `*` merah |
| Tombol besar | Tinggi 42 px, radius 10 px. Varian: **contained** (`primary`, teks putih), **soft** (`primary-100`, teks `primary`), **outline** (putih, border 1 px, teks gelap) |
| Lebar konten desktop | Frame 1440 px dengan margin kiri/kanan 120 px |

Nilai lain (radius kartu kursus, ukuran badge, jarak grid) diukur per layar saat implementasi dari Figma, memakai cara yang sama (panel Properties).

## 5. Komponen

| Komponen | Dipakai di | Catatan |
|---|---|---|
| Header publik | Beranda, katalog, detail, akun | Logo kiri. Kanan: "Kategori" dan avatar (masuk). Untuk pengunjung yang belum masuk, Figma tidak punya desain: dipakai tombol "Masuk" (contained) dan "Daftar" (outline) seukuran tombol kecil |
| Header auth | Login, register | Logo saja |
| Header checkout | Checkout | Logo dan **Stepper** (Pilih Metode → Bayar → Selesai) |
| Header belajar | Halaman belajar | Tombol kembali, judul kursus, bilah progres "x/y" atau tombol "Ambil Sertifikat", avatar |
| Footer | Halaman publik dan akun | Logo, tagline, alamat dan telepon (diganti konten videobelajar), kolom Kategori (dinamis), Perusahaan, Komunitas, ikon sosial, hak cipta |
| Banner mode demo | Login, register | Tidak ada di Figma. Kotak `info-bg` dengan teks `info-pressed` dan ikon info |
| Banner simulasi | Halaman checkout | Tidak ada di Figma. Pita `warning-bg` di bawah header |
| Kartu kursus | Beranda, katalog, kelas terkait | `features/catalog.md` CAT-R23 |
| Tombol | Semua | Contained: latar `primary-700`, teks putih. Soft: latar `primary-100`, teks `primary-700`. Outline: putih, border 1 px, teks gelap. Outline hijau ("Ganti Metode", "Unduh Sertifikat"): border `primary`, teks `primary-700` |
| Tab | Beranda (kategori), Kelas Saya, Pesanan Saya | Teks aktif `tertiary-700`, garis bawah `tertiary` |
| Badge status | Kelas Saya, Pesanan Saya | Selesai/Berhasil: latar `success-bg`, teks `success-700`. Sedang Berjalan/Belum Bayar: latar `secondary-100`, teks `secondary-700`. Gagal: latar `error-bg`, teks `error-700` |
| Badge diskon | Kartu, detail, checkout | Latar `secondary`, teks `text-primary`, "Diskon X%" |
| Harga | Kartu, detail, checkout | Harga efektif `primary-700`, harga asli dicoret `error-700` (kartu) atau `text-secondary` (detail, checkout) |
| Paginasi | Katalog, Kelas Saya, Pesanan Saya | Halaman aktif latar `secondary`, teks `text-primary` |
| Akordeon | Kurikulum (detail), Daftar Modul (belajar), metode bayar, tata cara pembayaran | |
| Menu akun | Kelas Saya, Pesanan Saya, Profil | Item aktif: latar `secondary-100`, border `secondary`, teks `secondary-700` |
| Bilah progres | Header belajar (kuning), Kelas Saya (oranye/merah) | Elemen grafis, warna Figma asli |
| Hitung mundur | Halaman Bayar | Kotak angka latar `error-pressed`, teks putih, di pita `tertiary-100` |
| Pilihan jawaban | Kuis | Kartu dengan radio, terpilih: border `primary`, teks `primary-700` |
| Daftar nomor soal | Kuis | Kotak nomor, aktif: latar `error-bg`, border `error-default` |
| Panel hasil | Hasil kuis/ujian | Empat kolom: Nilai (latar `primary` bila lulus, `secondary` untuk pretest), Soal, Benar, Salah |
| Bintang rating | Kartu, detail, ulasan | Ikon SVG `warning-default`, label aksesibel |

## 6. Penyimpangan yang disengaja dari Figma

| Figma | Implementasi | Alasan / keputusan |
|---|---|---|
| Text style memakai Poppins dan DM Sans | Lato untuk semua teks | Keputusan pemilik proyek, mengikuti kartu "Font Used" |
| Hijau, oranye, kuning untuk teks dan tombol berteks putih | Varian lebih gelap (bagian 7) | WCAG 2.1 AA |
| Harga ringkas "Rp 300K" | "Rp 300.000" | PRD v0.19 |
| Diskon: hanya harga coret (kartu) | Harga coret + harga efektif + badge persen di semua tempat | PRD v0.19 |
| Baris "Biaya Admin" | Tidak ada | PRD v0.19 |
| E-Wallet: Dana, OVO, LinkAja, ShopeePay | Satu pilihan QRIS | Tidak didukung Midtrans Core API (`features/checkout.md` bagian 2) |
| Kartu kredit di halaman sendiri | Popup Snap | Data kartu tidak diketik di halaman kita |
| Tombol "Bayar Sekarang" di halaman Bayar | "Cek Status Pembayaran" | Pembayaran VA dan QRIS terjadi di luar aplikasi |
| "No. Invoice: HEL/VI/10062023" | "No. Pesanan: VB-YYYYMMDD-XXXXXX" | Tidak ada faktur resmi |
| "Silakan cek email kamu" (Berhasil/Tertunda) | Teks tanpa email | Tidak ada email di 1.0 |
| Dua tutor per kursus | Satu instruktur | PRD v0.19 |
| Ulasan "Alumni Batch 2" | "Siswa sejak <bulan tahun>" | Tidak ada konsep angkatan |
| Kursus dengan nama/jabatan "di Gojek", brand "hariesok.id", "Gerobak Sayur", alamat dan telepon contoh | Konten videobelajar dan data rekaan | Mode demo, tidak mencatut pihak lain |
| Filter "Harga" berisi nama kategori | Rentang harga | Salah salin di Figma |
| Tautan "Lupa Password?" di register dan login | Disembunyikan sampai US-AUTH-03 (P1) dibuat, lalu hanya di login | Fitur belum ada |
| Tombol Google | Disembunyikan | US-AUTH-05 (P2) |
| Penanda tangan sertifikat "Teddy Yu", "Olivia Wilson" | Nama rekaan dari seed, label "Proyek demo" | `features/assessment.md` ASM-R26 |
| Header untuk pengunjung belum masuk tidak didesain | Tombol "Masuk" dan "Daftar" | Lihat bagian 5 |

## 7. Aksesibilitas warna (keputusan v0.1: varian lebih gelap)

PRD menargetkan WCAG 2.1 AA (kontras teks minimal 4,5:1). Beberapa pasangan warna Figma tidak memenuhinya:

| Pasangan di Figma | Kontras | Status AA |
|---|---|---|
| Teks putih di atas `primary` `#3ECF4C` (tombol "Masuk", "Beli Sekarang") | 2,05 : 1 | Gagal |
| Teks `primary` `#3ECF4C` di atas putih (harga, tautan hijau) | 2,05 : 1 | Gagal |
| Teks `tertiary` `#F64920` di atas putih (tab aktif) | 3,56 : 1 | Gagal untuk teks biasa |
| Teks putih di atas `secondary` `#FFBD3A` (paginasi aktif, badge diskon) | 1,67 : 1 | Gagal |
| Teks putih di atas `error-default` `#FF5C2B` (kotak hitung mundur) | 3,08 : 1 | Gagal |

**Keputusan:** warna Figma tetap dipakai untuk latar besar, ikon, garis, bilah progres, dan ilustrasi. Untuk **teks** dan **latar tombol berteks putih**, dipakai token tambahan berikut. Nilainya dihitung dengan menggelapkan warna Figma (dicampur hitam) sampai kontrasnya ≥ 4,5:1 terhadap latar terburuk tempat warna itu dipakai.

| Token baru | Hex | Kontras terhadap latar terburuk | Dipakai untuk |
|---|---|---|---|
| `primary-700` | `#26802F` | 4,55 di atas `primary-100`; 4,99 putih di atasnya | Latar tombol contained (teks putih), teks harga, teks tombol soft, tautan hijau, teks badge "Selesai/Berhasil" |
| `tertiary-700` | `#D43F1C` | 4,55 di atas `bg-page` | Teks tab aktif, teks tombol "Reset" |
| `secondary-700` | `#8F6A20` | 4,60 di atas `secondary-100` | Teks badge "Sedang Berjalan/Belum Bayar", teks menu akun aktif |
| `error-700` | `#B5411F` | 4,56 di atas `error-bg` | Teks badge "Gagal", harga coret, pesan error |
| `success-700` | `#1C7F5B` | 4,55 di atas `success-bg` | Teks di latar `success-bg` |

Aturan tambahan:
- Di atas `secondary` (paginasi aktif, badge diskon) teks memakai `text-primary` `#222325` (9,43 : 1), bukan putih.
- Kotak hitung mundur memakai latar `error-pressed` `#B72315` dengan teks putih (6,43 : 1).
- `text-secondary` dirender sebagai warna solid `#747474` (setara `#333333` @ 68% di atas putih, 4,67 : 1), bukan dengan opasitas, agar kontras tidak berubah di atas latar lain.
- `text-disabled` (2,10 : 1) hanya untuk elemen nonaktif, yang dikecualikan dari syarat kontras WCAG.
- Fokus keyboard: cincin 2 px `info-default` dengan jarak 2 px, di semua elemen interaktif.

Tes otomatis aksesibilitas (axe di Playwright) dijalankan untuk halaman utama di CI, termasuk pemeriksaan kontras.

## 8. Peta layar

| Figma | Route | Spesifikasi |
|---|---|---|
| 1.1 Beranda (+ Responsive) | `/` | `catalog.md` 4.1 |
| 1.2 Semua Produk | `/kursus`, `/kategori/[slug]` | `catalog.md` 4.2 |
| 1.3 Detail Produk | `/kursus/[slug]` | `catalog.md` 4.4 |
| 2.1 Metode | `/checkout/[slug]` | `checkout.md` 5.2 |
| 2.2 Bayar | `/transaksi/[nomor]` (menunggu) | `checkout.md` 5.4 |
| 2.3 Ubah Metode | `/transaksi/[nomor]/ganti-metode` | `checkout.md` 5.6 |
| 2.4 Selesai | `/transaksi/[nomor]` (berhasil) | `checkout.md` 5.10 |
| 2.5 Tertunda | `/transaksi/[nomor]` (masih menunggu setelah cek status) | `checkout.md` 5.10 |
| 3.1 Pesanan | `/akun/pesanan` | `checkout.md` PAY-R49 |
| 3.2 Kelas | `/kelas-saya` | `learning.md` 4.1 |
| 3.3 Profil | `/akun/profil` | `features/account.md` (P1, belum ditulis) |
| 4.1 Video | `/belajar/[slug]/[itemId]` | `learning.md` 4.2–4.3 |
| 4.2 Aturan | Item penilaian sebelum mulai | `assessment.md` ASM-R04 |
| 4.4 Soal Awal / Akhir / Submit Selesai | Item penilaian saat dikerjakan | `assessment.md` 4.2 |
| 4.7 Congrats, 4.8 Try Again | Hasil penilaian | `assessment.md` ASM-R16 |
| 4.9 Review | Modal ulasan | `learning.md` LRN-R30 |
| 4.10 Rangkuman | Item rangkuman | `learning.md` 4.4 |
| 4.11 Selesai | Popover "Ambil Sertifikat" | `assessment.md` ASM-R24 |
| 4.12 Sertifikat | `/sertifikat/[code]` | `assessment.md` ASM-R25 |
| 5.1 Login, 5.2 Register | `/masuk`, `/daftar` | `auth.md` |

Halaman tanpa desain Figma (panel admin, halaman legal, verifikasi sertifikat, persetujuan ulang) memakai token dan komponen yang sama, dengan tata letak sederhana.

## 9. Tata cara pembayaran (isi statis)

Teks umum per metode untuk kotak "Tata Cara Pembayaran" (`checkout.md` PAY-R24). Karena 1.0 memakai Sandbox, setiap kotak diawali catatan: "Mode simulasi: gunakan simulator Midtrans, bukan aplikasi bank sungguhan."

- **Virtual Account (BCA, BNI, BRI):** buka aplikasi mobile banking, ATM, atau internet banking bank tersebut; pilih menu transfer ke Virtual Account; masukkan nomor Virtual Account; pastikan nama dan nominal sesuai; konfirmasi pembayaran.
- **Mandiri Bill:** pilih menu pembayaran (multipayment); masukkan Kode Perusahaan, lalu Kode Bayar; pastikan nominal sesuai; konfirmasi.
- **QRIS:** buka aplikasi e-wallet atau mobile banking yang mendukung QRIS; pilih menu scan/bayar QR; pindai kode QR; pastikan nominal sesuai; konfirmasi.

Nama menu sesungguhnya berbeda antar bank, sehingga teks sengaja umum.

## 10. Referensi gambar

Ekspor layar Figma (desktop dan mobile, skala 1x, dikonversi ke WebP kualitas 82 agar repo tetap ringan: total sekitar 4 MB) disimpan di [`docs/assets/figma/`](assets/figma/) sebagai referensi visual saat implementasi dan review. Nama file mengikuti nomor layar Figma. Akhiran `-m` = versi mobile, `-b` atau angka = varian lain dari layar yang sama (mis. `2.2-bayar.webp`, `4.4-Soal-Awal-1.webp`). Figma tetap sumber kebenaran bila gambar dan file Figma berbeda.

## 11. Pertanyaan terbuka

Tidak ada.
