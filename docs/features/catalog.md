# Spesifikasi Fitur: Katalog dan CMS Konten

| | |
|---|---|
| Status | Draft v0.2 (mengikuti Figma: diskon persen/nominal, promo berbatas waktu, filter dan urutan, kelas terkait) |
| Terakhir diubah | 2026-11-28 |
| Story PRD | US-CAT-01 s.d. US-CAT-06, US-ADM-01 s.d. US-ADM-05, US-ADM-07 |
| Milestone | M1 (katalog publik, SEO dasar), M3 (CMS), M5 (pencarian, filter, urutan) |
| Desain | Figma "Design": 1.1 Beranda, 1.2 Semua Produk, 1.3 Detail Produk |
| Rujukan | [`prd.md`](../prd.md) bagian 4.2, 4.5; [`architecture.md`](../architecture.md) bagian 12, 13; [`learning.md`](learning.md); [`assessment.md`](assessment.md); [`checkout.md`](checkout.md); [`ui-spec.md`](../ui-spec.md) |

> Setiap aturan punya ID (`CAT-Rxx`) dan setiap test penerimaan punya ID (`CAT-Txx`). Tampilan visual mengikuti Figma dan dirinci di `ui-spec.md`.

## 1. Ruang lingkup

**Termasuk:** beranda, daftar kursus dengan filter/urutan/pencarian, halaman kategori, detail kursus, harga dan diskon, kelas terkait, SEO, CMS untuk kursus, kurikulum, kategori, instruktur.

**Diatur di dokumen lain:** isi item belajar (`learning.md`), penilaian dan sertifikat (`assessment.md`), checkout (`checkout.md`).

## 2. Data

| Entitas | Kolom |
|---|---|
| `Category` | `id`, `name` (unik), `slug` (unik), `description` (maks 300), `position`, `isActive`, `updatedAt` |
| `CategorySlugHistory` | `categoryId`, `slug` (unik) |
| `Instructor` | `id`, `name`, `title` (jabatan), `bio` (maks 1.000), `photoPath`, `isActive`, `userId` (nullable, kosong di 1.0) |
| `Course` | `id`, `slug`, `title`, `shortDescription`, `description` (Markdown), `categoryId`, `instructorId`, `price`, `discountType` (`PERCENT` / `NOMINAL` / null), `discountValue`, `promoEndsAt` (nullable), `status`, `isFeatured`, `featuredOrder`, `thumbnailPath`, `metaTitle`, `metaDescription`, `publishedAt`, `updatedAt`, `deletedAt` |
| `CourseSlugHistory` | `courseId`, `slug` (unik) |
| Turunan di `Course` | `enrollmentCount`, `ratingAvg`, `ratingCount`, `totalMinutes`, `videoCount`, `documentCount`, `hasPretest`, `hasFinalExam`. Diperbarui dalam transaksi yang mengubah sumbernya. |

Satu kursus punya **satu instruktur** (keputusan v0.2). Kurikulum (modul dan item) didefinisikan di `learning.md`.

## 3. Harga dan diskon

| ID | Aturan |
|---|---|
| CAT-R01 | Admin memilih jenis diskon: **persentase** (`PERCENT`, bilangan bulat 1–99) atau **nominal** (`NOMINAL`, bilangan bulat rupiah 1 sampai `price − 1`). Kursus gratis (`price = 0`) tidak bisa diberi diskon. |
| CAT-R02 | `promoEndsAt` opsional. Bila diisi, harus di masa depan saat disimpan. Kosong berarti diskon berlaku sampai dihapus admin. |
| CAT-R03 | **Diskon aktif** bila `discountType` terisi dan (`promoEndsAt` kosong atau `promoEndsAt > sekarang`). |
| CAT-R04 | **Harga efektif** (satu fungsi di `packages/shared`, dipakai frontend dan API): tanpa diskon aktif = `price`. Persen: `price − round(price × discountValue ÷ 100)`. Nominal: `price − discountValue`. Hasil selalu bilangan bulat ≥ 1 untuk kursus berbayar. |
| CAT-R05 | **Persentase yang ditampilkan**: persen = `discountValue`. Nominal = `floor(discountValue ÷ price × 100)`, minimal 1. |
| CAT-R06 | Tampilan saat diskon aktif, di kartu, detail, dan checkout: **harga asli dicoret**, **harga efektif**, dan badge **"Diskon X%"**. |
| CAT-R07 | Bila `promoEndsAt` terisi, detail kursus dan checkout menampilkan "Penawaran spesial tersisa N hari lagi!" (N = sisa hari dibulatkan ke atas). Kurang dari 24 jam: "tersisa N jam lagi". Kurang dari 1 jam: "berakhir kurang dari 1 jam lagi". Teks dihitung di browser dari `promoEndsAt`, sehingga tetap akurat walau halaman di-cache. |
| CAT-R08 | Halaman publik di-cache sampai 5 menit, sehingga harga promo bisa masih tampil sesaat setelah promo berakhir. **Checkout selalu menghitung ulang di server** (`checkout.md`), dan bila harga berbeda dari yang terlihat, checkout menampilkan "Harga kelas ini sudah berubah" dengan harga terbaru. |
| CAT-R09 | Format harga: Rupiah lengkap dengan `Intl.NumberFormat('id-ID')`, mis. "Rp 300.000" (format ringkas "Rp 300K" di Figma tidak dipakai, keputusan v0.2). Total 0: "Gratis". |
| CAT-R10 | Kursus dengan diskon aktif tidak naik urutan karena diskonnya (PRD v0.4). |

## 4. Halaman publik

### 4.1 Beranda (Figma 1.1)

| ID | Aturan |
|---|---|
| CAT-R11 | Urutan: hero ("Revolusi Pembelajaran: ...", tombol "Temukan Video Course untuk Dipelajari!" ke `/kursus`), bagian "Koleksi Video Pembelajaran Unggulan" dengan tab kategori dan 9 kursus (grid 3 kolom di desktop), banner newsletter, footer. |
| CAT-R12 | Tab kategori adalah **tautan sungguhan**: "Semua Kelas" ke `/kursus`, kategori ke `/kategori/[slug]`, memakai `next/link`. Hanya kategori aktif yang punya kursus terbit, diurutkan `position`. |
| CAT-R13 | Konten contoh di Figma yang memakai merek atau pihak lain ("hariesok.id", "Gerobak Sayur", alamat dan telepon contoh, "di Gojek") **diganti** dengan konten videobelajar dan data rekaan (PRD mode demo, `ui-spec.md`). |

### 4.2 Daftar kursus `/kursus` dan `/kategori/[slug]` (Figma 1.2)

| ID | Aturan |
|---|---|
| CAT-R14 | Tata letak: judul halaman, panel **Filter** di kiri (tombol "Reset"), kotak **Urutkan** dan **Cari Kelas** di kanan atas, grid kartu 2 kolom di desktop, paginasi bernomor. Di layar kecil, filter menjadi panel yang bisa dibuka. |
| CAT-R15 | **Filter** (semua berupa query string, bisa digabung): **Bidang Studi** (centang banyak kategori, `?kategori=a,b`), **Harga** (centang banyak: "Gratis", "Di bawah Rp 100.000", "Rp 100.000 – Rp 300.000", "Di atas Rp 300.000", berdasarkan harga efektif), **Durasi** (pilih satu: "Kurang dari 4 Jam", "4 – 8 Jam", "Lebih dari 8 Jam", berdasarkan `totalMinutes`). Pilihan harga di Figma yang berisi nama kategori dianggap salah salin dan diganti rentang harga ini. |
| CAT-R16 | **Urutkan**: bawaan (CAT-R18), "Harga Rendah", "Harga Tinggi" (harga efektif), "A to Z", "Z to A" (judul), "Rating Tertinggi", "Rating Terendah". Kursus tanpa ulasan diletakkan di akhir pada urutan rating. |
| CAT-R17 | **Cari Kelas**: mencari di judul, deskripsi singkat, nama instruktur, dan nama kategori, tanpa membedakan huruf besar/kecil. 2–100 karakter, di luar itu diabaikan. |
| CAT-R18 | Urutan bawaan (PRD v0.4): unggulan (`featuredOrder` naik) → `enrollmentCount` turun → `ratingAvg` turun → `publishedAt` turun → `id`. |
| CAT-R19 | 12 kursus per halaman, `?halaman=N`. Halaman di luar rentang: 404. Tautan paginasi adalah `<a href>`. |
| CAT-R20 | Hanya kursus `PUBLISHED` yang tampil. Kosong: "Tidak ada kursus ditemukan." dengan tombol reset filter. |
| CAT-R21 | `/kategori/[slug]` = daftar yang sama dengan filter kategori terkunci, plus judul dan deskripsi kategori. Slug lama kategori dialihkan 301. |
| CAT-R22 | Halaman dengan filter, urutan selain bawaan, atau pencarian diberi `noindex` dan canonical ke versi tanpa parameter tersebut. Halaman kategori dan `/kursus` tanpa parameter boleh diindeks. |

### 4.3 Kartu kursus

| ID | Aturan |
|---|---|
| CAT-R23 | Kartu adalah **satu tautan** ke `/kursus/[slug]`. Isi (Figma): thumbnail, judul (maks 2 baris), deskripsi singkat (maks 2 baris), foto, nama, dan jabatan instruktur, bintang rating dengan "4,5 (12)" (rata-rata dan jumlah ulasan), harga sesuai CAT-R06. |
| CAT-R24 | Rating tanpa ulasan: "Belum ada ulasan". Bintang memakai ikon SVG dengan label aksesibel "Rating 4,5 dari 5 (12 ulasan)". |
| CAT-R25 | Penghitung publik hanya dari data nyata dan tidak menghitung akun demo. Seed tidak membuat siswa atau ulasan palsu. Angka contoh di Figma ("3.5 (86)") tidak disalin. |

### 4.4 Detail kursus `/kursus/[slug]` (Figma 1.3)

| ID | Aturan |
|---|---|
| CAT-R26 | **Breadcrumb**: Beranda / Kategori / Judul kursus. |
| CAT-R27 | **Hero**: thumbnail sebagai latar dengan lapisan gelap, judul (satu-satunya `<h1>`), deskripsi singkat, bintang rating. |
| CAT-R28 | **Kolom kiri**, berurutan: "Deskripsi"; "Belajar bersama Tutor Profesional" (satu kartu instruktur: foto, nama, jabatan, bio); "Kamu akan Mempelajari" (akordeon modul berisi daftar item dengan jenis dan durasi atau jumlah pertanyaan, modul pertama terbuka); "Rating dan Review" (`learning.md` LRN-R36). |
| CAT-R29 | **Kotak kanan** (menempel saat digulir di desktop): judul, harga sesuai CAT-R06, teks promo CAT-R07, tombol aksi (CAT-R30), "Kelas Ini Sudah Termasuk", dan "Bahasa Pengantar: Bahasa Indonesia". |
| CAT-R30 | Tombol aksi ditentukan di browser setelah status pengguna dimuat: belum memiliki: "Beli Sekarang" (atau "Klaim Kelas Gratis") ke `/checkout/[slug]`; sudah memiliki: "Lanjut Belajar"; punya order menunggu pembayaran: "Lanjutkan Pembayaran". Sebelum status dimuat, "Beli Sekarang" tetap berfungsi. |
| CAT-R31 | **"Kelas Ini Sudah Termasuk"** dihitung dari kurikulum, hanya menampilkan yang ada: "Pretest", "N Video", "N Dokumen", "Ujian Akhir", "Sertifikat" (ada bila ada ujian akhir). |
| CAT-R32 | **"Video Pembelajaran Terkait Lainnya"** (US-CAT-06): maks 3 kursus terbit dari kategori yang sama, selain kursus ini, dengan urutan bawaan. Bila kurang dari 3, dilengkapi dari kategori lain. Bagian disembunyikan bila tidak ada. |
| CAT-R33 | Kurikulum publik menampilkan judul modul, judul item, jenis, dan durasi atau jumlah pertanyaan. `videoId`, isi rangkuman, dokumen, dan soal **tidak pernah** dikirim ke halaman publik. |
| CAT-R34 | Deskripsi Markdown dirender di server dengan subset terbatas (paragraf, tebal, miring, daftar, tautan). HTML mentah tidak dirender. Tautan keluar diberi `rel="nofollow noopener"`. |
| CAT-R35 | Slug lama: 301 ke slug sekarang. Kursus diarsipkan atau dihapus: 410 "Kelas ini tidak lagi tersedia", `noindex`. `DRAFT` dan slug tak dikenal: 404. Pemilik tetap bisa belajar dari "Kelas Saya". |

## 5. SEO

| ID | Aturan |
|---|---|
| CAT-R36 | Setiap halaman publik punya `<title>`, meta description, canonical absolut dari `SITE_URL`, Open Graph, dan Twitter card. |
| CAT-R37 | Detail kursus: `<title>` = `metaTitle` atau "`title` \| videobelajar", meta description = `metaDescription` atau `shortDescription`, gambar OG = thumbnail 800 px. |
| CAT-R38 | JSON-LD detail kursus: `Course` (nama, deskripsi, penyedia `Organization`, `offers` dengan harga efektif dalam `IDR`), `BreadcrumbList`. `aggregateRating` hanya bila ada ulasan nyata. |
| CAT-R39 | `sitemap.xml`: beranda, `/kursus`, kategori yang tampil, kursus terbit, halaman legal. Tanpa halaman berparameter, `/admin`, atau halaman yang butuh login. |
| CAT-R40 | `robots.txt` melarang `/admin`, `/api`, `/checkout`, `/transaksi`, `/kelas-saya`, `/belajar`, `/sertifikat`, `/persetujuan`, `/akun`. Halaman itu juga diberi meta `noindex`. |
| CAT-R41 | Isi utama detail kursus (judul, deskripsi, harga, kurikulum) ada di HTML awal tanpa JavaScript. |

## 6. Cache

| ID | Aturan |
|---|---|
| CAT-R42 | ISR `revalidate` 300 detik dengan tag `catalog`, `course:<id>`, `category:<id>`. Perubahan CMS memicu revalidasi on-demand untuk tag terdampak. Perubahan instruktur me-revalidasi kursusnya. |
| CAT-R43 | Bila API tidak merespons saat revalidasi, cache terakhir tetap disajikan. |

## 7. CMS

Permission sesuai `rbac.md`. Form untuk pengguna yang hanya punya `:read` tampil hanya-baca.

### 7.1 Kursus

| ID | Aturan | Permission |
|---|---|---|
| CAT-R44 | `/admin/kursus`: daftar dengan filter status, kategori, unggulan, diskon aktif, dan pencarian judul. | `course:read` |
| CAT-R45 | Validasi: `title` 5–120; `shortDescription` 20–160; `description` maks 10.000; `price` bilangan bulat 0–100.000.000; diskon sesuai CAT-R01–R02; `metaTitle` maks 60; `metaDescription` maks 160. Form menampilkan **pratinjau harga** (harga asli dicoret, harga efektif, persentase) saat admin mengisi diskon. | `course:write` |
| CAT-R46 | Slug otomatis dari judul (huruf kecil, `a-z0-9`, tanda hubung, aksen diubah ke ASCII), 3–80 karakter, unik termasuk riwayat. Mengubah slug kursus yang pernah terbit menyimpan slug lama untuk redirect. | `course:write` |
| CAT-R47 | Thumbnail wajib sebelum terbit, upload sesuai `architecture.md` bagian 13. Unggulan: `isFeatured`, `featuredOrder`. | `course:write` |
| CAT-R48 | Perubahan harga atau diskon tidak mengubah order yang sudah ada (`checkout.md`). | — |

### 7.2 Kurikulum

| ID | Aturan | Permission |
|---|---|---|
| CAT-R49 | Editor kurikulum: tambah, ubah, urutkan, hapus modul dan item (jenis sesuai `learning.md` bagian 2). Pretest selalu pertama, ujian akhir selalu terakhir, masing-masing maks satu. Urutan bisa diubah dengan seret-lepas **dan** tombol naik/turun (keyboard). | `course:write` |
| CAT-R50 | Item video: judul 2–120, tautan YouTube (bentuk yang diterima: `youtube.com/watch?v=ID`, `youtu.be/ID`, `youtube.com/embed/ID`, `youtube-nocookie.com/embed/ID`, `m.youtube.com/watch?v=ID`, hanya `https`, ID 11 karakter `[A-Za-z0-9_-]`, selain itu 400 `INVALID_VIDEO_URL`), durasi menit wajib. Hanya `videoId` yang disimpan. | `course:write` |
| CAT-R51 | Item rangkuman: judul, video opsional (aturan sama), teks opsional (maks 5.000, teks biasa), PDF wajib (`learning.md` LRN-R23), perkiraan menit baca wajib. | `course:write` |
| CAT-R52 | Item kuis, pretest, ujian akhir: dikelola sesuai `assessment.md` bagian 6. | `course:write` |
| CAT-R53 | Menghapus modul atau item bersifat lunak. Item yang punya progres atau percobaan tetap tersimpan. | `course:write` |
| CAT-R54 | Admin dengan `course:read` bisa melihat pratinjau semua item, termasuk memutar video dan membaca soal beserta kuncinya. | `course:read` |

### 7.3 Status, publikasi, hapus

| ID | Aturan | Permission |
|---|---|---|
| CAT-R55 | Transisi: `DRAFT` → `PUBLISHED`, `PUBLISHED` → `DRAFT`, `PUBLISHED` → `ARCHIVED`, `ARCHIVED` → `DRAFT`. Selain itu: 409 `INVALID_STATUS_TRANSITION`. | `course:publish` |
| CAT-R56 | Syarat terbit: thumbnail, kategori aktif, instruktur aktif, minimal satu modul dengan minimal satu item, setiap penilaian punya minimal satu soal, setiap item rangkuman punya PDF. Bila tidak terpenuhi: 422 `PUBLISH_REQUIREMENTS_NOT_MET` dengan daftar syarat yang kurang. Menghapus item terakhir dari kursus terbit juga ditolak dengan kode yang sama. | `course:publish` |
| CAT-R57 | Menyembunyikan atau mengarsipkan tidak mencabut akses pemilik. `publishedAt` diisi sekali saat pertama terbit. | — |
| CAT-R58 | Kursus yang punya order atau enrollment apa pun tidak bisa dihapus: 409 `COURSE_HAS_ORDERS`. Kursus tanpa order dihapus lunak, file di Vercel Blob dihapus. | `course:delete` |

### 7.4 Kategori dan instruktur

| ID | Aturan | Permission |
|---|---|---|
| CAT-R59 | Kategori: `name` 2–50 unik, slug seperti CAT-R46 dengan riwayat, `description` maks 300, urutan lewat `position`. Tidak dihapus, hanya dinonaktifkan. Menonaktifkan kategori yang dipakai kursus terbit: 409 `CATEGORY_IN_USE`. | `category:write` |
| CAT-R60 | Instruktur: `name` 2–100, `title` maks 100, `bio` maks 1.000, foto opsional. Menonaktifkan instruktur yang dipakai kursus terbit: 409 `INSTRUCTOR_IN_USE`. Instruktur dengan kursus tidak bisa dihapus. | `instructor:write` |
| CAT-R61 | Seed memakai nama dan foto instruktur **rekaan**. Jabatan yang menyebut perusahaan nyata (di Figma "di Gojek", di prototipe "di Tokopedia" dll.) diganti perusahaan rekaan. | — |
| CAT-R62 | Footer menampilkan daftar kategori aktif dari database (bukan daftar tetap seperti di Figma). | — |

### 7.5 Audit

| ID | Aturan |
|---|---|
| CAT-R63 | Dicatat di `AuditLog` (permanen, hanya ID): pembuatan, perubahan, perubahan status, perubahan slug, penghapusan kursus; perubahan harga dan diskon (nilai lama dan baru); perubahan kurikulum; perubahan kategori dan instruktur. |

## 8. Kontrak API

| Kode | HTTP | Aturan |
|---|---|---|
| `SLUG_TAKEN` | 409 | CAT-R46, R59 |
| `INVALID_DISCOUNT` | 400 | CAT-R01, R02 |
| `PUBLISH_REQUIREMENTS_NOT_MET` | 422 | CAT-R56 |
| `COURSE_HAS_ORDERS` | 409 | CAT-R58 |
| `CATEGORY_IN_USE` | 409 | CAT-R59 |
| `INSTRUCTOR_IN_USE` | 409 | CAT-R60 |
| `INVALID_VIDEO_URL` | 400 | CAT-R50 |
| `INVALID_IMAGE`, `INVALID_DOCUMENT` | 400 | CAT-R47, R51 |
| `INVALID_STATUS_TRANSITION` | 409 | CAT-R55 |

**Publik** (dipanggil server Next.js):

| Endpoint | Keterangan |
|---|---|
| `GET /public/categories` | Kategori yang tampil. |
| `GET /public/courses` | Query `kategori`, `harga`, `durasi`, `urut`, `q`, `halaman`. Data kartu dan `totalPages`. |
| `GET /public/courses/:slug` | Detail, kurikulum publik, `includes` (CAT-R31), `related` (CAT-R32). Slug lama: `{ "redirectTo" }`. Diarsipkan: `{ "gone": true }`. |
| `GET /public/sitemap` | Path dan `updatedAt`. |

**Admin**: `GET/POST/PATCH/DELETE /admin/courses[/:id]`, `POST /admin/courses/:id/status`, `POST /admin/courses/:id/thumbnail`, `GET/POST/PATCH/DELETE /admin/courses/:id/modules[/:moduleId]`, `GET/POST/PATCH/DELETE /admin/modules/:id/items[/:itemId]`, `POST /admin/items/:id/document`, `PUT /admin/courses/:id/curriculum-order`, `GET/POST/PATCH /admin/categories`, `PUT /admin/categories/order`, `GET/POST/PATCH /admin/instructors`, `POST /admin/instructors/:id/photo`. Permission sesuai bagian 7.

## 9. Seed

| ID | Aturan |
|---|---|
| CAT-R64 | Kategori: Pemasaran, Digital & Teknologi, Pengembangan Diri, Bisnis Manajemen, Desain (dari Figma). |
| CAT-R65 | 8–12 kursus dari judul prototipe dan Figma, harga penuh dalam rupiah, instruktur rekaan, kurikulum lengkap untuk minimal 2 kursus (pretest, 2 modul berisi video, rangkuman, dan kuis, lalu ujian akhir) agar seluruh alur bisa didemokan. Video memakai video YouTube yang boleh disematkan. |
| CAT-R66 | Variasi harga untuk demo: satu gratis, satu diskon persen dengan `promoEndsAt` 3 hari ke depan (diperbarui oleh `reset-demo`), satu diskon nominal tanpa batas waktu, dua unggulan. |
| CAT-R67 | Lisensi thumbnail seed dicek sebelum dipakai. Atribusi dicantumkan di README bila disyaratkan. |

## 10. Test penerimaan

| ID | Jenis | Given | When | Then | Rujukan |
|---|---|---|---|---|---|
| CAT-T01 | U | `price` 300.000 | Diskon 20% / nominal 50.000 / 33% | Harga efektif 240.000 / 250.000 / 201.000. Persentase tampil 20 / 16 / 33 | R04, R05 |
| CAT-T02 | I | — | Simpan diskon 100%, nominal = `price`, diskon pada kursus gratis, `promoEndsAt` kemarin | Semua 400 `INVALID_DISCOUNT` | R01, R02 |
| CAT-T03 | U | Diskon dengan `promoEndsAt` 1 menit lalu | Hitung harga efektif | Harga normal | R03 |
| CAT-T04 | E | Kursus diskon 50% berakhir 2 hari lagi | Buka detail | Harga asli dicoret, harga efektif, badge "Diskon 50%", "Penawaran spesial tersisa 2 hari lagi!" | R06, R07 |
| CAT-T05 | I | Kursus A (promo), B dan C unggulan, D siswa terbanyak | Daftar bawaan | C, B (urut `featuredOrder`), D, ... A tidak naik karena promo | R10, R18 |
| CAT-T06 | E | — | Filter Bidang Studi "Desain" + Harga "Gratis", urut "Harga Tinggi" | Hanya kursus Desain gratis, URL berisi parameter, meta `noindex` ada | R15, R16, R22 |
| CAT-T07 | I | Kursus `totalMinutes` 200, 300, 600 | Filter "4 – 8 Jam" | Hanya yang 300 | R15 |
| CAT-T08 | E | 30 kursus terbit | Halaman 2 | 12 kursus berbeda, tanpa duplikat | R19 |
| CAT-T09 | E | — | Klik tab "Desain" di beranda | `/kategori/desain`, tab berupa `<a href>` | R12 |
| CAT-T10 | I | `curl` tanpa JS ke detail kursus | Ambil HTML | Judul, deskripsi, harga, judul modul dan item ada. `videoId` tidak ada | R33, R41 |
| CAT-T11 | I | Kursus dengan pretest, 10 video, 2 rangkuman, ujian akhir | Ambil detail | `includes`: Pretest, 10 Video, 2 Dokumen, Ujian Akhir, Sertifikat | R31 |
| CAT-T12 | I | Kategori Desain punya 2 kursus terbit lain | Ambil detail kursus Desain | `related` berisi 2 kursus Desain + 1 dari kategori lain, tanpa kursus itu sendiri | R32 |
| CAT-T13 | I | Slug `a` diubah ke `b` | `GET /kursus/a` | 301 ke `/kursus/b` | R35, R46 |
| CAT-T14 | I | Kursus diarsipkan | `GET /kursus/<slug>` | 410, tidak ada di sitemap | R35, R39 |
| CAT-T15 | U | Tautan `youtu.be/dQw4w9WgXcQ?t=5`, `https://evil.com/watch?v=dQw4w9WgXcQ`, `http://youtu.be/dQw4w9WgXcQ`, `javascript:alert(1)` | Parse | Pertama valid, sisanya `INVALID_VIDEO_URL` | R50 |
| CAT-T16 | I | Kursus tanpa thumbnail, kuis tanpa soal | Terbitkan | 422 dengan dua syarat yang kurang | R56 |
| CAT-T17 | I | Kursus dengan satu order `FAILED` | Hapus | 409 `COURSE_HAS_ORDERS` | R58 |
| CAT-T18 | I | Deskripsi berisi `<script>` dan tautan `javascript:` | Render | Tidak ada script, tautan tidak aktif | R34 |
| CAT-T19 | I | Siswa Demo membeli kursus | Baca penghitung | `enrollmentCount` tetap | R25 |
| CAT-T20 | E | Admin Demo | Buka editor kursus | Hanya-baca, pratinjau item bisa dibuka | R54, `rbac.md` |
| CAT-T21 | E | Pengguna hanya keyboard di editor kurikulum | Pindahkan item dengan tombol naik/turun | Urutan tersimpan | R49 |
| CAT-T22 | I | Seed dijalankan | Baca instruktur | Tidak ada nama perusahaan nyata di jabatan | R61 |

## 11. Pertanyaan terbuka

Tidak ada.
