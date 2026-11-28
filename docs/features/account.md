# Spesifikasi Fitur: Profil dan Akun

| | |
|---|---|
| Status | Draft v0.1 |
| Terakhir diubah | 2026-11-28 |
| Story PRD | US-AUTH-04, US-AUTH-08, US-LEG-04 |
| Milestone | M5 |
| Desain | Figma "Design": 3.3 Profil |
| Rujukan | [`auth.md`](auth.md) (aturan validasi dan sesi), [`legal.md`](legal.md) (hapus akun, data pribadi), [`ui-spec.md`](../ui-spec.md) |

> Setiap aturan punya ID (`ACC-Rxx`) dan setiap test penerimaan punya ID (`ACC-Txx`).

## 1. Ruang lingkup

**Termasuk:** halaman profil, ubah nama, email, nomor HP, foto profil, ubah kata sandi saat sudah login, menu akun.

**Tidak termasuk:** reset kata sandi lewat email (US-AUTH-03, dipindah ke backlog bersama verifikasi email karena butuh layanan email, dan pengguna demo dianjurkan memakai email rekaan), hapus akun dan unduh data (`legal.md`).

## 2. Halaman `/akun/profil` (Figma 3.3)

| ID | Aturan |
|---|---|
| ACC-R01 | Tata letak akun: judul "Ubah Profil" dan subjudul "Ubah data diri Anda", menu akun di kiri ("Profil Saya" aktif, "Kelas Saya", "Pesanan Saya"), kartu profil di kanan. |
| ACC-R02 | Kepala kartu: foto profil, nama, email, tautan "Ganti Foto Profil". Di bawahnya form: Nama Lengkap, E-Mail, kode negara + No. Hp, tombol "Simpan". Di bawah form ada bagian "Ubah Kata Sandi" dan tautan "Hapus Akun" (`legal.md`). Dua bagian terakhir tidak ada di Figma dan memakai komponen yang sama. |
| ACC-R03 | Pengguna tanpa foto melihat avatar inisial (huruf pertama nama di lingkaran berwarna `primary-100`), bukan gambar orang. |
| ACC-R04 | Butuh login, `noindex`. |

## 3. Ubah data diri (US-AUTH-04, US-LEG-04)

| ID | Aturan |
|---|---|
| ACC-R05 | Validasi nama, email, dan nomor HP **sama persis** dengan registrasi (`auth.md` AUTH-R01–R04). Nomor HP tetap opsional dan bisa dikosongkan. |
| ACC-R06 | Mengubah **email** mewajibkan kata sandi saat ini (kolom konfirmasi muncul saat email diubah). Email baru harus unik: 409 `EMAIL_TAKEN`. |
| ACC-R07 | Hanya field yang berubah yang disimpan. Tombol "Simpan" nonaktif bila tidak ada perubahan. Berhasil: pesan "Profil berhasil diperbarui." |
| ACC-R08 | Maks 20 penyimpanan profil per pengguna per jam. |

## 4. Foto profil

| ID | Aturan |
|---|---|
| ACC-R09 | Upload JPEG, PNG, atau WebP, maks 2 MB, divalidasi dari isi file. Diproses seperti gambar lain (`architecture.md` bagian 13): metadata EXIF dihapus, dipotong persegi di tengah, WebP 128 px dan 256 px, disimpan di Vercel Blob. |
| ACC-R10 | Mengganti foto menghapus file lama dari Blob. Tersedia aksi "Hapus Foto" yang kembali ke avatar inisial. |
| ACC-R11 | Maks 10 upload foto per pengguna per jam. |

## 5. Ubah kata sandi (US-AUTH-08)

| ID | Aturan |
|---|---|
| ACC-R12 | Field: kata sandi saat ini, kata sandi baru, konfirmasi. Kata sandi baru mengikuti `auth.md` AUTH-R05 dan tidak boleh sama dengan yang lama. |
| ACC-R13 | Kata sandi saat ini yang salah: 400 `INVALID_CURRENT_PASSWORD`. Percobaan salah dihitung bersama batas login gagal (`auth.md` AUTH-R22–R23), agar fitur ini tidak bisa dipakai menebak kata sandi. |
| ACC-R14 | Berhasil: semua sesi **lain** milik pengguna dihapus, sesi saat ini tetap. Pesan "Kata sandi berhasil diubah. Perangkat lain telah dikeluarkan." |
| ACC-R15 | Maks 5 penggantian kata sandi per pengguna per jam. |

## 6. Akun demo

| ID | Aturan |
|---|---|
| ACC-R16 | Akun demo bisa membuka halaman profil, tetapi semua field dan tombol nonaktif, dengan keterangan "Data akun demo tidak bisa diubah." API membalas 403 `DEMO_ACCOUNT_RESTRICTED` (`auth.md` AUTH-R39). |

## 7. Pencatatan

| ID | Aturan |
|---|---|
| ACC-R17 | `AuditLog` (permanen, hanya ID): `user.profile_updated` (dengan **nama field** yang berubah, tanpa nilai lama atau baru), `user.email_changed`, `user.photo_changed`, `user.password_changed`. |

## 8. Kontrak API

| Kode | HTTP | Aturan |
|---|---|---|
| `VALIDATION_ERROR` | 400 | ACC-R05, R12 |
| `EMAIL_TAKEN` | 409 | ACC-R06 |
| `INVALID_CURRENT_PASSWORD` | 400 | ACC-R06, R13 |
| `INVALID_IMAGE` | 400 | ACC-R09 |
| `DEMO_ACCOUNT_RESTRICTED` | 403 | ACC-R16 |

| Endpoint | Keterangan |
|---|---|
| `GET /me` | Data profil (`auth.md`), ditambah `phone` dan URL foto. |
| `PATCH /me` | Body sebagian: `name`, `email`, `phone`, `currentPassword` (wajib bila `email` berubah). |
| `POST /me/photo` (multipart), `DELETE /me/photo` | Foto profil. |
| `PUT /me/password` | Body `{ currentPassword, newPassword, newPasswordConfirmation }`. |

## 9. Test penerimaan

| ID | Jenis | Given | When | Then | Rujukan |
|---|---|---|---|---|---|
| ACC-T01 | E | Siswa login | Ubah nama, simpan | Nama baru tampil di kartu profil dan header | R05, R07 |
| ACC-T02 | I | — | Ubah email tanpa `currentPassword` | 400 | R06 |
| ACC-T03 | I | Email `b@contoh.com` milik orang lain | Ubah email ke `B@contoh.com` | 409 `EMAIL_TAKEN` | R06 |
| ACC-T04 | I | Foto dengan EXIF lokasi GPS | Upload | File tersimpan tanpa EXIF, dua ukuran WebP, file lama terhapus | R09, R10 |
| ACC-T05 | I | Pengguna punya 3 sesi | Ubah kata sandi dari sesi A | Sesi A tetap, sesi B dan C terhapus | R14 |
| ACC-T06 | I | — | Kata sandi saat ini salah 5 kali | Percobaan berikutnya 429, sama seperti login | R13 |
| ACC-T07 | I | Siswa Demo | `PATCH /me` | 403 | R16 |
| ACC-T08 | I | — | Ubah nomor HP | `AuditLog` berisi `user.profile_updated` dengan field `phone`, tanpa nomor lama atau baru | R17 |
| ACC-T09 | E | Pengguna tanpa foto | Buka profil | Avatar inisial | R03 |

## 10. Pertanyaan terbuka

Tidak ada.
