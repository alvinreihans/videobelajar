# Spesifikasi Fitur: Pretest, Kuis, Ujian Akhir, dan Sertifikat

| | |
|---|---|
| Status | Draft v0.1 |
| Terakhir diubah | 2026-11-28 |
| Story PRD | US-ASM-01 s.d. US-ASM-07, US-CRT-01 s.d. US-CRT-04 |
| Milestone | M4 (Penilaian dan Sertifikat) |
| Desain | Figma halaman "Design": 4.2 Aturan, 4.4 Soal Awal/Akhir/Submit Selesai, 4.7 Congrats, 4.8 Try Again, 4.11 Selesai, 4.12 Sertifikat |
| Rujukan | [`prd.md`](../prd.md) bagian 4.8; [`learning.md`](learning.md); [`catalog.md`](catalog.md); [`architecture.md`](../architecture.md) bagian 13 |

> Setiap aturan punya ID (`ASM-Rxx`) dan setiap test penerimaan punya ID (`ASM-Txx`).

## 1. Ruang lingkup

**Termasuk:** pretest kursus, kuis per modul, ujian akhir kursus, penilaian di server, riwayat percobaan, sertifikat kelulusan (PDF), halaman sertifikat, verifikasi sertifikat publik, pengelolaan soal di CMS.

**Tidak termasuk:** jenis soal selain pilihan ganda satu jawaban (esai, isian, pilihan ganda banyak jawaban), batas waktu pengerjaan, pengacakan soal, bank soal yang dipakai lintas kursus. Semuanya kandidat setelah 1.0.

## 2. Konsep

Kurikulum kursus terdiri dari **modul** (sebelumnya disebut "bagian"), dan setiap modul berisi **item** berurutan (`learning.md`). Penilaian muncul di tiga tempat:

| Jenis | Letak | Fungsi | Syarat lulus | Percobaan |
|---|---|---|---|---|
| **Pretest** | Item pertama kursus, sebelum modul pertama | Mengukur pengetahuan awal. Hasil ditampilkan, tidak menentukan kelulusan. | Tidak ada | **Satu kali** |
| **Kuis** | Item di dalam modul, biasanya di akhir modul | Mengecek pemahaman modul | Nilai ≥ batas lulus kuis | Tidak terbatas |
| **Ujian akhir** | Item terakhir kursus, setelah modul terakhir | Menentukan kelulusan kursus dan sertifikat | Nilai ≥ batas lulus ujian (bawaan 60%, sesuai Figma) | Tidak terbatas |

Semua soal berbentuk **pilihan ganda dengan tepat satu jawaban benar**.

## 3. Data

| Entitas | Kolom |
|---|---|
| `Assessment` | `id`, `courseId`, `itemId` (item kurikulum yang memuatnya), `type` (`PRETEST` / `QUIZ` / `FINAL_EXAM`), `title`, `rulesText` (aturan yang tampil sebelum mulai), `passingScore` (0–100, null untuk pretest) |
| `Question` | `id`, `assessmentId`, `position`, `body` (teks, maks 1.000), `deletedAt` |
| `Option` | `id`, `questionId`, `position`, `body` (maks 300), `isCorrect` |
| `Attempt` | `id`, `assessmentId`, `userId`, `questionIds` (daftar soal saat percobaan dimulai), `startedAt`, `submittedAt`, `score` (0–100), `correctCount`, `totalCount`, `passed` (bool, null untuk pretest) |
| `AttemptAnswer` | `attemptId`, `questionId`, `optionId` (nullable) |
| `Certificate` | `id`, `userId`, `courseId` (unik bersama), `code` (unik, acak), `issuedAt`, `finalAttemptId`, `revokedAt` |

`Attempt`, `AttemptAnswer`, dan `Certificate` **disimpan permanen** dan hanya merujuk pengguna lewat ID (PRD 4.7 v0.18). Nama pada sertifikat dibaca dari `User` saat ditampilkan, tidak disalin ke `Certificate`.

## 4. Aturan pengerjaan

### 4.1 Akses dan urutan

| ID | Aturan |
|---|---|
| ASM-R01 | Penilaian hanya bisa dikerjakan oleh pemilik enrollment (`learning.md` LRN-R01). Admin dengan `course:read` bisa melihat soal **beserta kunci jawaban** di CMS, tetapi tidak bisa mengirim percobaan. |
| ASM-R02 | **Pretest wajib dikerjakan lebih dulu.** Sebelum pretest dikirim, item lain di kursus terkunci dan menampilkan "Kerjakan pretest dulu untuk memulai kelas". Kursus tanpa pretest tidak punya kunci ini. |
| ASM-R03 | Ujian akhir terkunci sampai **semua item lain** di kursus selesai (`learning.md`). Item yang terkunci menampilkan alasannya. |
| ASM-R04 | Sebelum mulai, halaman "Aturan" (Figma 4.2) menampilkan `rulesText`, jumlah soal, syarat nilai lulus (bila ada), dan tombol "Mulai Pretest" / "Mulai Kuis" / "Mulai Ujian Akhir". |

### 4.2 Mengerjakan

| ID | Aturan |
|---|---|
| ASM-R05 | Menekan tombol mulai membuat `Attempt` baru. Bila masih ada percobaan yang belum dikirim untuk penilaian yang sama, percobaan itu dilanjutkan, bukan dibuat baru. |
| ASM-R06 | Soal dikirim ke browser **tanpa** informasi jawaban benar. `isCorrect` tidak pernah keluar dari endpoint pengerjaan. |
| ASM-R07 | Layar soal (Figma 4.4): panel "List Soal" berisi nomor soal (penanda soal aktif dan soal yang sudah dijawab), teks soal, pilihan jawaban (radio), tombol "Sebelumnya" dan "Selanjutnya". Soal terakhir menampilkan tombol "Selesai". |
| ASM-R08 | Setiap jawaban disimpan ke server saat dipilih, sehingga percobaan bisa dilanjutkan setelah halaman ditutup. |
| ASM-R09 | Pengiriman ditolak bila masih ada soal yang belum dijawab: tombol "Selesai" nonaktif dan tampil "Selesaikan semua soal untuk mengakhiri kuis" (Figma). Server juga menolak: 422 `INCOMPLETE_ANSWERS`. |
| ASM-R10 | Sebelum mengirim, muncul konfirmasi "Yakin ingin mengakhiri? Jawaban tidak bisa diubah setelah dikirim." |
| ASM-R11 | Percobaan yang sudah dikirim tidak bisa diubah. Mengirim ulang percobaan yang sama: 409 `ATTEMPT_ALREADY_SUBMITTED`. |
| ASM-R12 | Pretest yang sudah dikirim sekali tidak bisa diulang: 409 `PRETEST_ALREADY_TAKEN`. |
| ASM-R13 | Maks 30 pengiriman percobaan per pengguna per jam (anti penebakan otomatis). |

### 4.3 Penilaian

| ID | Aturan |
|---|---|
| ASM-R14 | Nilai dihitung **di server**: `score = round(correctCount ÷ totalCount × 100)`. |
| ASM-R15 | `passed = score ≥ passingScore` untuk kuis dan ujian akhir. Pretest tidak punya status lulus. |
| ASM-R16 | Hasil (Figma 4.7 dan 4.8) menampilkan tanggal pengerjaan, Nilai, jumlah Soal, Benar, dan Salah. Lulus: ilustrasi "CONGRATS". Tidak lulus: ilustrasi "TRY AGAIN" dan tombol "Coba Lagi". Pretest selalu memakai tampilan selesai dengan teks "Pretest sudah selesai dan kami sudah mengetahui progresmu. Saatnya memulai kelas!". |
| ASM-R17 | Hasil **tidak** menampilkan soal mana yang benar atau salah, dan tidak menampilkan kunci jawaban, agar soal tetap bernilai untuk percobaan berikutnya. |
| ASM-R18 | Item kuis dianggap **selesai** saat ada percobaan yang lulus. Item pretest selesai saat dikirim. Item ujian akhir selesai saat lulus. |
| ASM-R19 | Nilai yang ditampilkan di daftar modul dan riwayat adalah **nilai tertinggi**. Semua percobaan tetap tersimpan. |

### 4.4 Perubahan soal oleh admin

| ID | Aturan |
|---|---|
| ASM-R20 | Mengubah soal tidak mengubah nilai percobaan yang sudah dikirim. Soal dihapus secara lunak, sehingga percobaan lama tetap utuh. |
| ASM-R21 | Bila soal ditambah atau dihapus pada penilaian yang sedang dikerjakan seseorang, percobaan yang belum dikirim tetap memakai daftar soal saat percobaan dimulai (daftar ID soal disimpan di `Attempt`). |
| ASM-R22 | Status "selesai" dan sertifikat yang sudah diperoleh tidak dicabut karena perubahan soal atau batas lulus. |

## 5. Sertifikat

| ID | Aturan |
|---|---|
| ASM-R23 | Sertifikat terbit otomatis saat pengguna **lulus ujian akhir** dan semua item lain di kursus sudah selesai. Satu sertifikat per pengguna per kursus. Kursus tanpa ujian akhir tidak menerbitkan sertifikat. |
| ASM-R24 | Saat sertifikat terbit, header halaman belajar menampilkan tombol "Ambil Sertifikat" dengan popover "Modul sudah selesai. X dari X modul telah selesai, silakan download sertifikat" (Figma 4.11). "Kelas Saya" menampilkan tombol "Unduh Sertifikat" (Figma 3.2). |
| ASM-R25 | Halaman `/sertifikat/[code]` (Figma 4.12, butuh login sebagai pemilik): pratinjau sertifikat, info kursus, tombol "Download Sertifikat". |
| ASM-R26 | Isi sertifikat: logo videobelajar, "Certificate of Completion", nama pengguna saat ini, judul kursus, tanggal terbit, kode sertifikat, URL verifikasi, dan dua penanda tangan **rekaan** yang dikonfigurasi di seed (nama dan jabatan contoh di Figma diganti). Label kecil "Proyek demo" tercantum di sertifikat selama aplikasi berstatus demo. |
| ASM-R27 | PDF dibuat di server saat diunduh, ukuran A4 lanskap, tidak disimpan di penyimpanan. Nama file `sertifikat-<slug-kursus>.pdf`. |
| ASM-R28 | `code`: 12 karakter acak base32 (tanpa karakter yang mirip), dibagi tiga kelompok, mis. `K7QM-4XHT-9RWP`. Tidak berurutan dan tidak bisa ditebak. |
| ASM-R29 | Halaman publik `/verifikasi-sertifikat/[code]` menampilkan: valid atau tidak, judul kursus, tanggal terbit, dan nama pemegang **disingkat** ("Budi R."). Halaman ini `noindex`. Kode tak dikenal: "Sertifikat tidak ditemukan." |
| ASM-R30 | Sertifikat milik akun yang dihapus atau sertifikat yang dicabut (`revokedAt`) ditampilkan "Sertifikat tidak lagi berlaku" di halaman verifikasi, dan tidak bisa diunduh. |
| ASM-R31 | Job `reset-demo` mencabut (`revokedAt`) sertifikat akun demo, bukan menghapusnya (PRD v0.18). |
| ASM-R32 | Maks 20 unduhan PDF per pengguna per jam, karena pembuatan PDF memakan CPU API. |

## 6. CMS

| ID | Aturan | Permission |
|---|---|---|
| ASM-R33 | Di editor kurikulum (`catalog.md`), admin bisa menambah item Pretest (maks satu, selalu pertama), Kuis (di modul mana pun), dan Ujian Akhir (maks satu, selalu terakhir). | `course:write` |
| ASM-R34 | Editor penilaian: judul, teks aturan, batas lulus (kuis dan ujian akhir, 0–100, bawaan 60), daftar soal yang bisa diurutkan. | `course:write` |
| ASM-R35 | Soal: teks 5–1.000 karakter, 2–5 pilihan, masing-masing 1–300 karakter, **tepat satu** pilihan benar. Selain itu: 400 dengan pesan per field. | `course:write` |
| ASM-R36 | Penilaian harus punya minimal 1 soal sebelum kursus bisa dipublikasikan (syarat terbit di `catalog.md` CAT-R56). | `course:publish` |
| ASM-R37 | Admin dengan `course:read` bisa melihat kunci jawaban di CMS. Endpoint CMS yang memuat kunci jawaban tidak pernah dipanggil dari halaman belajar. | `course:read` |
| ASM-R38 | Perubahan soal dan batas lulus dicatat di `AuditLog` (hanya ID). | — |

## 7. Kontrak API

| Kode | HTTP | Aturan |
|---|---|---|
| `ASSESSMENT_LOCKED` | 403 | ASM-R02, R03 |
| `INCOMPLETE_ANSWERS` | 422 | ASM-R09 |
| `ATTEMPT_ALREADY_SUBMITTED` | 409 | ASM-R11 |
| `PRETEST_ALREADY_TAKEN` | 409 | ASM-R12 |
| `CERTIFICATE_NOT_AVAILABLE` | 404 | ASM-R25, R30 |

| Endpoint | Akses | Keterangan |
|---|---|---|
| `GET /learn/assessments/:id` | enrollment | Aturan, jumlah soal, batas lulus, status terkunci, nilai tertinggi, riwayat percobaan (nilai dan tanggal). |
| `POST /learn/assessments/:id/attempts` | enrollment | Mulai atau lanjutkan (ASM-R05). Mengembalikan soal dan pilihan **tanpa** `isCorrect`, serta jawaban yang sudah tersimpan. |
| `PUT /learn/attempts/:id/answers/:questionId` | pemilik attempt | Body `{ "optionId" }`. |
| `POST /learn/attempts/:id/submit` | pemilik attempt | Mengembalikan `score`, `correctCount`, `totalCount`, `passed`, dan `certificate` bila baru terbit. |
| `GET /me/certificates/:code` | pemilik | Data halaman sertifikat. |
| `GET /me/certificates/:code/pdf` | pemilik | Unduh PDF. |
| `GET /public/certificates/:code` | publik | Data verifikasi (ASM-R29). |
| `GET/POST/PATCH/DELETE /admin/assessments...` | `course:read` / `course:write` | Kelola penilaian dan soal. |

## 8. Test penerimaan

| ID | Jenis | Given | When | Then | Rujukan |
|---|---|---|---|---|---|
| ASM-T01 | I | Siswa terdaftar, kursus punya pretest | Buka item video pertama | 403 `ASSESSMENT_LOCKED`. Setelah pretest dikirim, video terbuka | R02 |
| ASM-T02 | I | — | `POST .../attempts` | Respons tidak memuat `isCorrect` di soal atau pilihan mana pun | R06 |
| ASM-T03 | I | Percobaan dengan 9 dari 10 soal terjawab | Submit | 422 `INCOMPLETE_ANSWERS` | R09 |
| ASM-T04 | U | 7 benar dari 9 soal | Hitung nilai | 78 | R14 |
| ASM-T05 | I | Kuis batas lulus 60, siswa menjawab 5 dari 10 benar | Submit | `passed = false`, item kuis belum selesai. Percobaan kedua 6 benar: lulus, item selesai | R15, R18 |
| ASM-T06 | I | Pretest sudah dikirim | Mulai pretest lagi | 409 `PRETEST_ALREADY_TAKEN` | R12 |
| ASM-T07 | I | Semua item selesai kecuali satu video | Buka ujian akhir | 403 `ASSESSMENT_LOCKED` | R03 |
| ASM-T08 | E | Semua item selesai | Lulus ujian akhir | Hasil "CONGRATS", tombol "Ambil Sertifikat" tampil, sertifikat ada di "Kelas Saya" | R16, R23, R24 |
| ASM-T09 | E | Ujian akhir | Gagal | Hasil "TRY AGAIN" dengan tombol "Coba Lagi", tanpa sertifikat | R16 |
| ASM-T10 | I | Percobaan terkirim | Kirim ulang percobaan yang sama | 409 | R11 |
| ASM-T11 | I | Hasil kuis | Ambil respons submit | Tidak memuat jawaban benar per soal | R17 |
| ASM-T12 | I | Siswa lulus ujian akhir dua kali | Baca tabel sertifikat | Tepat satu sertifikat | R23 |
| ASM-T13 | I | Siswa memulai percobaan, lalu admin menambah soal | Siswa melanjutkan dan mengirim | Percobaan memakai daftar soal awal | R21 |
| ASM-T14 | I | Sertifikat diterbitkan, lalu pemiliknya menghapus akun | Buka verifikasi | "Sertifikat tidak lagi berlaku". Baris `Certificate` masih ada | R30, PRD v0.18 |
| ASM-T15 | I | Kode sertifikat valid | `GET /public/certificates/:code` | Nama tampil disingkat, tanpa email, halaman `noindex` | R29 |
| ASM-T16 | I | Siswa lain | `GET /me/certificates/:code/pdf` milik orang lain | 404 | R25 |
| ASM-T17 | I | Admin menyimpan soal dengan dua pilihan benar | Simpan | 400 | R35 |
| ASM-T18 | I | Siswa Demo punya sertifikat | Job `reset-demo` | Sertifikat dicabut, baris tetap ada | R31 |

## 9. Pertanyaan terbuka

1. Isi teks aturan bawaan dan nama penanda tangan rekaan ditentukan saat seed.
