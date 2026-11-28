# Spesifikasi Fitur: Belajar, Progres, dan Ulasan

| | |
|---|---|
| Status | Draft v0.2 (mengikuti Figma: modul, item, rangkuman, Kelas Saya bertab) |
| Terakhir diubah | 2026-11-28 |
| Story PRD | US-STU-02, US-STU-03, US-STU-04 (P2), US-STU-05, US-DOC-01 |
| Milestone | M2 (Kelas Saya, video, progres), M4 (rangkuman, ulasan, moderasi), P2 (posisi tonton) |
| Desain | Figma "Design": 3.2 Kelas, 4.1 Video, 4.9 Review, 4.10 Rangkuman |
| Rujukan | [`prd.md`](../prd.md) bagian 4.3, 4.7; [`assessment.md`](assessment.md); [`catalog.md`](catalog.md); [`checkout.md`](checkout.md); [`rbac.md`](rbac.md) |

> Setiap aturan punya ID (`LRN-Rxx`) dan setiap test penerimaan punya ID (`LRN-Txx`).

## 1. Ruang lingkup

**Termasuk:** struktur kurikulum (modul dan item), halaman "Kelas Saya", halaman belajar, item video, item rangkuman dengan dokumen PDF, progres, melanjutkan posisi tonton (P2), ulasan dan rating, moderasi ulasan.

**Diatur di dokumen lain:** pretest, kuis, ujian akhir, sertifikat (`assessment.md`), pembelian (`checkout.md`).

## 2. Struktur kurikulum

Kursus terdiri dari **modul** berurutan, dan setiap modul berisi **item** berurutan. Ada dua item khusus di tingkat kursus: **pretest** (sebelum modul pertama) dan **ujian akhir** (setelah modul terakhir).

| Jenis item | Isi | Label di daftar modul (Figma) | Selesai bila |
|---|---|---|---|
| `VIDEO` | Video YouTube (`videoId`), durasi | "Video: <judul>" · "12 Menit" | Diputar sampai akhir, atau ditandai manual |
| `SUMMARY` (Rangkuman) | Video YouTube opsional, teks opsional, dokumen PDF wajib, perkiraan waktu baca | "Rangkuman: <judul>" · "12 Menit" | PDF diunduh, atau ditandai manual |
| `QUIZ` | Penilaian (`assessment.md`) | "Quiz: <judul>" · "10 Pertanyaan" | Lulus kuis |
| `PRETEST` | Penilaian, maks satu per kursus, selalu pertama | "Pretest: <judul>" · "N Pertanyaan" | Dikirim |
| `FINAL_EXAM` | Penilaian, maks satu per kursus, selalu terakhir | "Ujian Akhir: <judul>" · "N Pertanyaan" | Lulus |

| Entitas | Kolom |
|---|---|
| `Module` | `id`, `courseId`, `title`, `position`, `deletedAt` |
| `Item` | `id`, `courseId`, `moduleId` (null untuk pretest dan ujian akhir), `type`, `title`, `position`, `durationMinutes`, `videoProvider`, `videoId`, `summaryText`, `documentPath`, `documentSize`, `deletedAt` |
| `ItemProgress` | `userId`, `itemId` (unik bersama), `completedAt`, `lastPositionSeconds` (P2), `updatedAt` |
| `Enrollment` | dari `checkout.md`, ditambah `lastAccessedAt`, `lastItemId` |
| `Review` | `id`, `userId`, `courseId` (unik bersama), `rating` (1–5), `body`, `isHidden`, `hiddenReason`, `deletedAt`, `createdAt`, `updatedAt` |

Item dan modul dihapus secara **lunak**, agar riwayat progres tetap utuh (PRD v0.18).

## 3. Hak akses

| ID | Aturan |
|---|---|
| LRN-R01 | Isi item (termasuk `videoId` dan dokumen) hanya bisa diakses oleh: (a) pemilik enrollment kursus itu, atau (b) pengguna dengan permission `course:read` (pratinjau admin). Selain itu: 403 `NOT_ENROLLED`, dan halaman mengarahkan ke detail kursus. |
| LRN-R02 | Akses berbasis enrollment tetap berlaku walau kursus disembunyikan atau diarsipkan (`catalog.md` CAT-R57). |
| LRN-R03 | Admin yang membuka item lewat permission (bukan enrollment) tidak mencatat progres. |
| LRN-R04 | `videoId` dan lokasi dokumen hanya dikirim lewat endpoint belajar yang terproteksi. Catatan jujur: video YouTube unlisted tetap bisa ditonton siapa pun yang tahu ID-nya (PRD 4.5). |
| LRN-R05 | Item terkunci mengikuti `assessment.md`: sebelum pretest dikirim, item lain terkunci. Ujian akhir terkunci sampai semua item lain selesai. Item terkunci tampil dengan ikon gembok dan alasannya. Selain dua aturan itu, item bisa dibuka dalam urutan apa pun. |

## 4. Halaman

### 4.1 `/kelas-saya` (Figma 3.2, US-STU-02)

| ID | Aturan |
|---|---|
| LRN-R06 | Halaman akun dengan menu samping: "Profil Saya", "Kelas Saya", "Pesanan Saya" (ke riwayat transaksi, `checkout.md`). |
| LRN-R07 | Tab: **Semua Kelas**, **Sedang Berjalan**, **Selesai**. "Selesai" = kursus yang menerbitkan sertifikat untuk pengguna, atau untuk kursus tanpa ujian akhir, semua item selesai. Kotak "Cari Kelas" menyaring berdasarkan judul. Paginasi 10 per halaman. |
| LRN-R08 | Setiap kartu: header "X / Y Modul Terselesaikan" dengan badge "Selesai" atau "Sedang Berjalan"; thumbnail; judul; deskripsi singkat; instruktur; jumlah modul dan total menit; "Progres Kelas: N%" dengan bilah progres; tombol. |
| LRN-R09 | Tombol: belum mulai: "Mulai Belajar"; sedang berjalan: "Lanjutkan Pembelajaran"; selesai: "Unduh Sertifikat" (bila ada sertifikat) dan "Lihat Detail Kelas". Kursus diarsipkan diberi label "Diarsipkan". |
| LRN-R10 | Urutan: `lastAccessedAt` terbaru di atas, lalu tanggal enrollment terbaru. Kosong: "Kamu belum punya kelas." dengan tautan ke `/kursus`. |
| LRN-R11 | Butuh login, `noindex`. |

### 4.2 `/belajar/[slug]` dan `/belajar/[slug]/[itemId]` (Figma 4.1, 4.10)

| ID | Aturan |
|---|---|
| LRN-R12 | **Header**: tombol kembali dan judul kursus di kiri. Di kanan: bilah progres dengan "selesai / total item" (mis. "10/12"), atau tombol **"Ambil Sertifikat"** bila sertifikat sudah terbit (`assessment.md` ASM-R24), lalu avatar. |
| LRN-R13 | **Panel kanan "Daftar Modul"**: modul sebagai akordeon (modul berisi item aktif terbuka otomatis), setiap item menampilkan ikon jenis atau tanda centang hijau bila selesai, judul berawalan jenis ("Video:", "Rangkuman:", "Quiz:"), dan durasi atau jumlah pertanyaan. Item aktif disorot hijau muda. Di bagian bawah panel ada tombol kuning "Beri Review & Rating". |
| LRN-R14 | **Bilah bawah hijau**: tautan ke item sebelumnya (kiri) dan item berikutnya (kanan) beserta judulnya. Item terkunci dilewati. |
| LRN-R15 | Di layar kecil, Daftar Modul menjadi panel yang bisa dibuka dari tombol di header. |
| LRN-R16 | `/belajar/[slug]` tanpa `itemId` membuka `lastItemId`. Bila belum ada atau sudah dihapus: pretest bila belum dikerjakan, item pertama yang belum selesai, atau item pertama bila semua selesai. |
| LRN-R17 | Membuka item memperbarui `lastItemId` dan `lastAccessedAt`, paling sering sekali per menit per pengguna per kursus. URL item milik kursus lain, item terhapus, atau ID tak dikenal: 404. Halaman butuh login, `noindex`. |

### 4.3 Item video

| ID | Aturan |
|---|---|
| LRN-R18 | Pemutar `youtube-nocookie.com` dengan `rel=0`, dikendalikan YouTube IFrame Player API. Skrip pemutar hanya dimuat di halaman belajar. Di bawah pemutar: judul item dan tombol "Tandai selesai"/"Tandai belum selesai". |
| LRN-R19 | **Progres kursus** = jumlah item **tidak terhapus** yang selesai ÷ jumlah item **tidak terhapus** di kursus, termasuk pretest, kuis, dan ujian akhir, dibulatkan ke bawah ke persen bulat. "X / Y Modul Terselesaikan" menghitung modul yang semua item tidak terhapusnya selesai. |
| LRN-R20 | Video selesai **otomatis** saat event `ended`, atau **manual** lewat tombol. Tombol yang sama bisa membatalkan. Penandaan idempoten. |
| LRN-R21 | Bila video gagal dimuat, tampil "Video tidak dapat diputar. Coba lagi nanti atau hubungi kami." dan kejadian dicatat dengan `itemId`. |

### 4.4 Item rangkuman (Figma 4.10, US-DOC-01)

| ID | Aturan |
|---|---|
| LRN-R22 | Tampilan: video pemutar bila ada, teks rangkuman bila ada, lalu "Download Rangkuman Modul" dengan tombol "Download Rangkuman". |
| LRN-R23 | Dokumen: PDF saja, maks 10 MB, divalidasi dari isi file (magic bytes). Disimpan di Vercel Blob dengan path acak 128-bit yang **tidak pernah dikirim ke browser**. Unduhan melewati API (`GET /learn/items/:id/document`), yang memeriksa hak akses lalu meneruskan file dengan `Content-Disposition: attachment`. |
| LRN-R24 | Mengunduh dokumen menandai item selesai. Tombol tandai selesai manual juga tersedia. |
| LRN-R25 | Maks 30 unduhan dokumen per pengguna per jam (unduhan memakai kredit Railway, `architecture.md` 5). |

### 4.5 Penanda progres lain

| ID | Aturan |
|---|---|
| LRN-R26 | Saat progres mencapai 100% dan sertifikat terbit, tampil popover sertifikat (`assessment.md` ASM-R24). Tanpa ujian akhir: pesan "Selamat, kamu telah menyelesaikan kelas ini!". |
| LRN-R27 | Pembaruan progres dibatasi 60 request per menit per pengguna. UI memperbarui tanda centang secara optimistis, lalu mengembalikannya bila request gagal. |

### 4.6 Melanjutkan posisi tonton (P2, US-STU-04)

| ID | Aturan |
|---|---|
| LRN-R28 | Posisi dikirim tiap 15 detik saat diputar, dan saat dijeda atau halaman ditutup (`sendBeacon`). Batas 10 request per menit per pengguna. |
| LRN-R29 | Saat dibuka kembali, pemutar mulai dari posisi terakhir bila lebih dari 10 detik dan lebih dari 15 detik sebelum akhir video. |

## 5. Ulasan (Figma 4.9, US-STU-05)

| ID | Aturan |
|---|---|
| LRN-R30 | Tombol "Beri Review & Rating" membuka modal: rating bintang 1–5 (wajib) dan teks (opsional, maks 1.000 karakter), tombol "Kirim". Bila sudah ada ulasan, modal berfungsi sebagai edit dan menampilkan tombol "Hapus Ulasan". |
| LRN-R31 | Syarat: punya enrollment dan minimal satu item selesai. Selain itu: 403 `REVIEW_NOT_ALLOWED`. Satu ulasan per pengguna per kursus. |
| LRN-R32 | **Akun demo tidak bisa menulis ulasan**: 403 `DEMO_ACCOUNT_RESTRICTED`, karena kredensialnya publik. |
| LRN-R33 | Teks dirender sebagai teks biasa dengan escape, baris baru dipertahankan, URL tidak dijadikan tautan. |
| LRN-R34 | Penulis bisa mengubah atau menghapus. Menghapus mengisi `deletedAt` dan mengosongkan `body`. Baris tetap tersimpan. Maks 10 perubahan per pengguna per jam. |
| LRN-R35 | `Course.ratingAvg`/`ratingCount` diperbarui dalam transaksi yang sama, hanya menghitung ulasan yang tidak dihapus, tidak disembunyikan, dan bukan dari akun demo. `Course.enrollmentCount` diperbarui saat enrollment dibuat, tidak menghitung akun demo. |
| LRN-R36 | Detail kursus, bagian "Rating dan Review" (Figma 1.3): kartu ulasan berisi avatar, nama **disingkat** ("Budi R."), keterangan "Siswa sejak <bulan tahun>" (pengganti "Alumni Batch" di Figma, karena tidak ada konsep angkatan), teks, dan bintang. Tampil 4 ulasan terbaru ber-teks, lalu "Lihat semua ulasan" (paginasi 10). Akun terhapus tampil "Pengguna Terhapus". |
| LRN-R37 | Perubahan ulasan memicu revalidasi tag `course:<id>` (`catalog.md` CAT-R42). |
| LRN-R38 | Moderasi `/admin/ulasan` (`review:moderate`): filter kursus, rating, status. Admin bisa menyembunyikan dengan alasan wajib (maks 200 karakter) dan memunculkan kembali, tidak bisa mengubah isi. Dicatat di `AuditLog`. Penulis melihat ulasannya yang disembunyikan beserta alasannya. |

## 6. Akun demo

| ID | Aturan |
|---|---|
| LRN-R39 | Siswa Demo bisa belajar, mencatat progres, mengerjakan penilaian, dan memperoleh sertifikat. Job `reset-demo` menghapus progres, percobaan yang belum dikirim, dan enrollment demo, serta mencabut sertifikat demo (`assessment.md` ASM-R31). Percobaan yang sudah dikirim diarsipkan seperti order demo. |
| LRN-R40 | Siswa Demo tidak bisa menulis ulasan (LRN-R32). |

## 7. Kontrak API

| Kode | HTTP | Aturan |
|---|---|---|
| `NOT_ENROLLED` | 403 | LRN-R01 |
| `ITEM_LOCKED` | 403 | LRN-R05 |
| `REVIEW_NOT_ALLOWED` | 403 | LRN-R31 |
| `DEMO_ACCOUNT_RESTRICTED` | 403 | LRN-R32 |

| Endpoint | Akses | Keterangan |
|---|---|---|
| `GET /me/courses` | login | Query `tab` (`all` / `in_progress` / `completed`), `q`, `page`. |
| `GET /learn/courses/:slug` | LRN-R01 | Kursus, modul, item (dengan `videoId` untuk item video), status selesai dan terkunci per item, `lastItemId`, progres, status sertifikat. |
| `PUT /learn/items/:id/completion` | enrollment | Body `{ "completed": true }`. Tidak berlaku untuk item penilaian (diatur `assessment.md`). |
| `PUT /learn/items/:id/position` | enrollment | P2. |
| `GET /learn/items/:id/document` | LRN-R01 | Unduh PDF rangkuman. |
| `GET /public/courses/:slug/reviews` | publik | Query `page`. |
| `GET`/`PUT`/`DELETE /me/courses/:courseId/review` | login | Ulasan milik sendiri. |
| `GET /admin/reviews`, `POST /admin/reviews/:id/hide`, `POST /admin/reviews/:id/unhide` | `review:moderate` | Moderasi. |

## 8. Test penerimaan

| ID | Jenis | Given | When | Then | Rujukan |
|---|---|---|---|---|---|
| LRN-T01 | I | Pengguna tanpa enrollment dan tanpa permission | `GET /learn/courses/:slug` | 403, tanpa `videoId` | R01, R04 |
| LRN-T02 | I | Admin dengan `course:read` | Buka item, tandai selesai | Item terbuka, tidak ada `ItemProgress` | R01, R03 |
| LRN-T03 | E | Kursus: pretest, 2 modul × 3 item, ujian akhir (8 item) | Kerjakan pretest, putar satu video sampai selesai | Header "2/8", progres 25%, video tercentang | R12, R19, R20 |
| LRN-T04 | I | 2 dari 8 item selesai | Admin menambah 2 item, lalu menghapus satu item yang sudah selesai | Progres 20%, lalu 11%. Baris progres item terhapus masih ada | R19 |
| LRN-T05 | E | Semua item modul 1 selesai | Buka "Kelas Saya" | "1 / 2 Modul Terselesaikan", badge "Sedang Berjalan" | R08, R19 |
| LRN-T06 | E | Siswa lulus ujian akhir | Buka "Kelas Saya", tab "Selesai" | Kursus tampil dengan tombol "Unduh Sertifikat" dan "Lihat Detail Kelas" | R07, R09 |
| LRN-T07 | I | Siswa terdaftar | Unduh dokumen rangkuman | File PDF dengan `Content-Disposition: attachment`, item rangkuman selesai. Respons API mana pun tidak memuat path Blob | R23, R24 |
| LRN-T08 | I | Pengguna tanpa enrollment | `GET /learn/items/:id/document` | 403 | R01, R23 |
| LRN-T09 | I | Admin mengunggah file `.pdf` yang isinya gambar PNG | Simpan | 400 `INVALID_DOCUMENT` | R23 |
| LRN-T10 | I | Pretest belum dikerjakan | `PUT /learn/items/<video>/completion` | 403 `ITEM_LOCKED` | R05 |
| LRN-T11 | E | Di item terakhir modul 1 | Klik tautan kanan bilah bawah | Pindah ke item pertama modul 2 | R14 |
| LRN-T12 | I | Siswa dengan 0 item selesai | Kirim ulasan | 403 `REVIEW_NOT_ALLOWED` | R31 |
| LRN-T13 | I | Siswa Demo | Kirim ulasan | 403 `DEMO_ACCOUNT_RESTRICTED` | R32 |
| LRN-T14 | I | Ulasan rating 5 dan 1 | Admin menyembunyikan ulasan rating 1 | `ratingAvg` 5,0, audit tercatat | R35, R38 |
| LRN-T15 | I | Body `<img src=x onerror=alert(1)>` | Tampilkan | Dirender sebagai teks | R33 |
| LRN-T16 | I | Pengguna "Budi Santoso Rahmat" | Ambil ulasan publik | "Budi R.". Setelah akun dihapus: "Pengguna Terhapus" | R36 |
| LRN-T17 | I | Siswa Demo dengan progres dan sertifikat | Job `reset-demo` | Progres dan enrollment terhapus, sertifikat dicabut | R39 |
| LRN-T18 | E | Kursus dengan 25 kelas milik siswa | Tab "Sedang Berjalan", cari "figma" | Hanya kursus yang cocok dan belum selesai, paginasi 10 | R07 |

## 9. Pertanyaan terbuka

Tidak ada. Perubahan di dokumen lain: istilah "bagian/materi" di `catalog.md` diganti "modul/item" (v0.2).
