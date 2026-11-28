# Spesifikasi Fitur: Autentikasi

| | |
|---|---|
| Status | Draft v0.1 |
| Terakhir diubah | 2026-11-28 |
| Story PRD | US-AUTH-01, US-AUTH-02, US-AUTH-07, sebagian US-LEG-02 |
| Milestone | M1 (Siswa Demo), M3 (Admin Demo) |
| Rujukan | [`prd.md`](../prd.md) bagian 4.1, 4.7; [`architecture.md`](../architecture.md) bagian 6, 7, 8 |

> Spesifikasi ini adalah sumber kebenaran untuk implementasi dan test fitur autentikasi. Setiap aturan punya ID (`AUTH-Rxx`) dan setiap test penerimaan punya ID (`AUTH-Txx`). Bila implementasi perlu menyimpang, spesifikasi ini diubah lebih dulu.

## 1. Ruang lingkup

**Termasuk:** registrasi, login, logout, sesi, endpoint `/me`, login akun demo, rate limiting dan anti-bot untuk alur ini, pencatatan persetujuan saat registrasi, persetujuan ulang saat dokumen legal berubah.

**Tidak termasuk (spesifikasi terpisah, nanti):**
- Reset password (US-AUTH-03, P1). Butuh layanan email yang belum dipilih.
- Ubah profil (US-AUTH-04, P1), di `features/account.md`.
- Login Google (US-AUTH-05, P2). Tombol Google di prototipe **disembunyikan** di 1.0.
- Verifikasi email (US-AUTH-06, P2).
- Pengelolaan role dan permission (US-RBAC-*), di `features/rbac.md`.

## 2. Data yang terlibat

| Entitas | Kolom yang relevan |
|---|---|
| `User` | `id`, `name`, `email` (disimpan sudah dinormalisasi, unik), `phone` (E.164, nullable), `passwordHash` (argon2id), `roleId`, `isDemo`, `disabledAt`, `deletedAt`, `createdAt` |
| `Session` | `id`, `userId`, `tokenHash` (SHA-256, unik), `createdAt`, `lastUsedAt`, `expiresAt`, `absoluteExpiresAt` |
| `ConsentRecord` | `id`, `userId`, `type` (`TERMS_PRIVACY`, `AGE`), `documentVersion`, `grantedAt`, `withdrawnAt`, `source` (`REGISTER`, `RECONSENT`) |
| `Role` | Registrasi publik selalu memakai role sistem **Siswa** |

Versi dokumen legal yang berlaku dibaca dari konstanta di `packages/shared` (contoh `LEGAL_VERSION = "2026-12-01"`), yang diperbarui bersamaan dengan perubahan isi halaman legal.

## 3. Halaman

### 3.1 `/daftar` (registrasi)

Urutan elemen:
1. **Banner mode demo** (selalu terlihat, bukan pop-up, AUTH-R30):
   > Ini aplikasi demo untuk portofolio. **Jangan gunakan data pribadi asli.** Gunakan nama dan email rekaan, atau masuk dengan akun demo.
2. Field: Nama Lengkap, E-Mail, No. HP (opsional, dengan pilihan kode negara), Kata Sandi, Konfirmasi Kata Sandi.
3. Checkbox persetujuan (wajib, tidak tercentang bawaan):
   > Saya telah membaca dan menyetujui [Ketentuan Layanan](/ketentuan-layanan) dan [Kebijakan Privasi](/kebijakan-privasi), serta memahami bahwa videobelajar adalah aplikasi demo dan saya tidak akan memasukkan data pribadi asli.
4. Checkbox usia (wajib, tidak tercentang bawaan):
   > Saya berusia minimal 18 tahun.
5. Widget Turnstile.
6. Tombol "Daftar", tautan "Sudah punya akun? Masuk".

Label No. HP menampilkan "(opsional)" dan teks bantuan singkat tentang tujuannya. Tanda wajib (`*`) di prototipe dihapus untuk No. HP.

### 3.2 `/masuk` (login)

1. Banner mode demo yang sama.
2. Bila `DEMO_MODE=true`: kotak **"Coba tanpa daftar"** berisi tombol "Masuk sebagai Siswa Demo" dan "Masuk sebagai Admin Demo", beserta email dan password demo yang tertulis (untuk yang ingin mengetik manual).
3. Field: E-Mail, Kata Sandi.
4. Widget Turnstile, **hanya muncul** bila server mewajibkannya (AUTH-R22).
5. Tombol "Masuk", tautan "Belum punya akun? Daftar".
6. Tautan "Lupa kata sandi?" dan tombol Google **tidak ditampilkan** di 1.0.

Setelah registrasi berhasil, halaman ini menampilkan pesan sukses "Pendaftaran berhasil. Silakan masuk." Email **tidak** diisikan lewat parameter URL, karena URL tercatat di log dan riwayat browser.

## 4. Aturan

### 4.1 Validasi registrasi

Validasi dijalankan di klien (untuk umpan balik cepat) **dan** di server (yang menentukan), memakai skema Zod yang sama dari `packages/shared`.

| ID | Field | Aturan | Pesan error |
|---|---|---|---|
| AUTH-R01 | Nama | Wajib. Spasi di awal/akhir dibuang. 2–100 karakter. Tidak boleh berisi karakter kontrol. Tidak ada batasan jenis huruf lain (nama orang beragam). | "Nama wajib diisi." / "Nama harus 2–100 karakter." |
| AUTH-R02 | E-Mail | Wajib. Format email valid, maks 254 karakter. Dinormalisasi: spasi dibuang, **seluruhnya huruf kecil**. Titik dan tanda `+` tidak diubah. | "E-mail wajib diisi." / "Format e-mail tidak valid." |
| AUTH-R03 | E-Mail | Unik setelah normalisasi. | "E-mail sudah terdaftar. Silakan masuk." |
| AUTH-R04 | No. HP | **Opsional.** Bila diisi: kode negara dari daftar (+62, +60, +65, +66, +63, +84), nomor divalidasi sebagai nomor valid negara itu, lalu disimpan dalam format E.164. Angka 0 di depan nomor Indonesia dibuang. | "Nomor HP tidak valid." |
| AUTH-R05 | Kata Sandi | Wajib. 8–128 karakter. **Tidak ada** aturan komposisi (wajib huruf besar/simbol), mengikuti praktik NIST SP 800-63B. Ditolak bila ada di daftar kata sandi umum (10.000 teratas) atau sama dengan email. | "Kata sandi minimal 8 karakter." / "Kata sandi ini terlalu umum. Pilih yang lain." |
| AUTH-R06 | Konfirmasi | Sama persis dengan Kata Sandi. | "Konfirmasi kata sandi tidak sama." |
| AUTH-R07 | Persetujuan | Wajib dicentang. | "Anda harus menyetujui Ketentuan Layanan dan Kebijakan Privasi." |
| AUTH-R08 | Usia | Wajib dicentang. | "Layanan ini hanya untuk pengguna berusia 18 tahun ke atas." |
| AUTH-R09 | Turnstile | Token wajib dan valid (diverifikasi server ke Cloudflare). | "Verifikasi keamanan gagal. Muat ulang halaman dan coba lagi." |

Error validasi dikembalikan sekaligus untuk semua field yang salah, bukan satu per satu.

### 4.2 Proses registrasi

| ID | Aturan |
|---|---|
| AUTH-R10 | Akun baru selalu mendapat role sistem **Siswa**. Request tidak bisa menentukan role. Field tak dikenal di body ditolak (validasi ketat). |
| AUTH-R11 | `User`, `ConsentRecord` tipe `TERMS_PRIVACY`, dan `ConsentRecord` tipe `AGE` dibuat dalam **satu transaksi database**. Kedua `ConsentRecord` memakai `documentVersion = LEGAL_VERSION` dan `source = REGISTER`. |
| AUTH-R12 | Password di-hash dengan argon2id sebelum disimpan. Password mentah tidak pernah dicatat di log. |
| AUTH-R13 | Registrasi **tidak** otomatis login. Pengguna diarahkan ke `/masuk` dengan pesan sukses (sesuai AC PRD US-AUTH-01). |
| AUTH-R14 | Keputusan sadar: pesan AUTH-R03 memberi tahu bahwa email sudah terdaftar, sesuai AC PRD. Ini membuka kemungkinan menebak email yang terdaftar. Risikonya diterima karena aplikasi demo tanpa verifikasi email, dan diredam oleh rate limit registrasi serta Turnstile (AUTH-R20, AUTH-R21). |

### 4.3 Login

| ID | Aturan |
|---|---|
| AUTH-R15 | Email dinormalisasi seperti AUTH-R02 sebelum dicari. |
| AUTH-R16 | Kredensial salah, termasuk email yang tidak ada, menghasilkan **satu pesan yang sama**: "E-mail atau kata sandi salah." |
| AUTH-R17 | Bila email tidak ditemukan, server tetap menjalankan verifikasi argon2 terhadap hash palsu, agar waktu respons tidak membedakan "email tidak ada" dari "password salah". |
| AUTH-R18 | Akun dengan `disabledAt` terisi: **setelah** password terbukti benar, login ditolak dengan pesan "Akun Anda dinonaktifkan. Hubungi kami di [kontak privasi]." Akun dengan `deletedAt` terisi diperlakukan seperti email tidak ada. |
| AUTH-R19 | Login berhasil membuat **sesi baru** (tidak memakai ulang token lama), lalu BFF memasang cookie. Ini mencegah session fixation. |

### 4.4 Rate limiting dan Turnstile

Nilai mengikuti `architecture.md` bagian 8.2.

| ID | Aturan |
|---|---|
| AUTH-R20 | Registrasi: maks 5 per jam per IP. |
| AUTH-R21 | Registrasi selalu mewajibkan Turnstile. |
| AUTH-R22 | Login: setelah **3 kali gagal** untuk pasangan (IP, email) dalam 15 menit, request berikutnya untuk pasangan itu mewajibkan Turnstile. Server membalas kode `CAPTCHA_REQUIRED`, lalu UI menampilkan widget. |
| AUTH-R23 | Login: setelah **5 kali gagal** untuk pasangan (IP, email) dalam 15 menit, pasangan itu diblokir sampai jendela berakhir (HTTP 429). |
| AUTH-R24 | Login: maks 20 percobaan per IP per 15 menit, berhasil atau gagal. |
| AUTH-R25 | Login akun demo: maks 10 per IP per 15 menit. |
| AUTH-R26 | Login berhasil menghapus counter gagal untuk pasangan (IP, email) itu. |
| AUTH-R27 | Respons 429 menyertakan header `Retry-After` dan pesan "Terlalu banyak percobaan. Coba lagi dalam N menit." |

### 4.5 Sesi

| ID | Aturan |
|---|---|
| AUTH-R28 | Token sesi 32 byte acak. Database hanya menyimpan hash SHA-256-nya. |
| AUTH-R29 | Cookie `vb_session`: `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`, tanpa atribut `Domain` (hanya domain frontend). |
| AUTH-R31 | Masa berlaku bergulir **7 hari** sejak pemakaian terakhir, dengan batas absolut **30 hari** sejak login. `lastUsedAt` diperbarui paling sering sekali per jam, agar tidak menulis ke DB di setiap request. |
| AUTH-R32 | Logout menghapus baris sesi di DB dan menghapus cookie. Logout tetap membalas sukses walau sesi sudah tidak ada. |
| AUTH-R33 | Penonaktifan atau penghapusan akun menghapus **semua** sesi pengguna itu. |
| AUTH-R34 | Satu pengguna non-demo maksimal 10 sesi aktif. Login ke-11 menghapus sesi paling lama. Akun demo tidak dibatasi (dipakai bersama). |
| AUTH-R35 | Request dengan cookie sesi yang tidak valid atau kedaluwarsa diperlakukan sebagai tidak login, dan BFF menghapus cookie tersebut. |

### 4.6 Mode demo dan akun demo

| ID | Aturan |
|---|---|
| AUTH-R30 | Banner mode demo tampil di `/daftar` dan `/masuk` setiap saat, terlepas dari `DEMO_MODE`. |
| AUTH-R36 | Akun demo dibuat oleh seed: **Siswa Demo** (`siswa.demo@videobelajar.test`, role Siswa) dan **Admin Demo** (`admin.demo@videobelajar.test`, role "Admin Demo"). Domain `.test` dipakai karena dicadangkan dan tidak bisa menerima email sungguhan. |
| AUTH-R37 | Tombol akun demo memanggil endpoint login demo tanpa password. Endpoint ini **hanya aktif** bila `DEMO_MODE=true`, dan membalas 404 bila tidak. |
| AUTH-R38 | Akun demo tetap bisa login lewat form biasa dengan password yang tertulis di halaman. |
| AUTH-R39 | Akun demo tidak bisa mengubah email, password, profil, atau menghapus diri. Endpoint terkait membalas 403 dengan pesan "Fitur ini tidak tersedia untuk akun demo." |
| AUTH-R40 | Permission role "Admin Demo" hanya-baca dan tanpa akses data pribadi pengguna lain (PRD US-AUTH-07). Daftar persisnya ditetapkan di `features/rbac.md`. |
| AUTH-R41 | Job `reset-demo` (harian) menghapus semua sesi akun demo, lalu mengembalikan data akun demo ke kondisi seed. Order akun demo diarsipkan, bukan dihapus (lihat `checkout.md` PAY-R54). |

### 4.7 Persetujuan ulang

| ID | Aturan |
|---|---|
| AUTH-R42 | Bila `ConsentRecord` `TERMS_PRIVACY` terbaru milik pengguna memiliki `documentVersion` lebih lama dari `LEGAL_VERSION`, pengguna yang login diarahkan ke `/persetujuan` sebelum bisa memakai halaman yang butuh login. |
| AUTH-R43 | Di `/persetujuan`, pengguna bisa menyetujui (membuat `ConsentRecord` baru dengan `source = RECONSENT`) atau menolak. Menolak berarti logout, dengan tautan ke cara menghapus akun. Halaman publik tetap bisa diakses tanpa persetujuan ulang. |
| AUTH-R44 | Akun demo tidak terkena persetujuan ulang. Seed selalu memakai `LEGAL_VERSION` terbaru. |

### 4.8 Pengalihan setelah login

| ID | Aturan |
|---|---|
| AUTH-R45 | Halaman yang butuh login mengarahkan pengunjung ke `/masuk?next=<path>`. |
| AUTH-R46 | `next` hanya diterima bila berupa path relatif yang diawali satu `/` (bukan `//`, bukan URL lengkap, tanpa `\`). Selain itu diabaikan. Ini mencegah open redirect. |
| AUTH-R47 | Tanpa `next` yang valid: pengguna dengan permission admin apa pun diarahkan ke `/admin`, Siswa ke `/kelas-saya`. |
| AUTH-R48 | Pengguna yang sudah login dan membuka `/masuk` atau `/daftar` langsung diarahkan seperti AUTH-R47. |

### 4.9 Header situs

| ID | Aturan |
|---|---|
| AUTH-R49 | Belum login: tombol "Masuk" dan "Daftar" (sesuai prototipe). |
| AUTH-R50 | Sudah login (Figma): tautan "Kategori" dan avatar dengan menu "Profil Saya", "Kelas Saya", "Pesanan Saya", "Keluar". Ditambah "Dashboard Admin" bila pengguna punya permission admin apa pun. Akun demo menampilkan label kecil "Demo" di samping avatar. |
| AUTH-R51 | Status login di header ditentukan di server saat render. Halaman publik yang di-cache ISR tidak memuat data pengguna. Bagian header yang bergantung pada pengguna dimuat di sisi klien dari `/api/me`. |

### 4.10 Aksesibilitas

| ID | Aturan |
|---|---|
| AUTH-R52 | Setiap field punya `<label>` yang terhubung. Error ditautkan dengan `aria-describedby` dan diumumkan lewat region `aria-live`. |
| AUTH-R53 | Atribut `autocomplete`: `name`, `email`, `tel-national`, `new-password` (registrasi), `current-password` (login). Tempel (paste) di field password tidak diblokir. |
| AUTH-R54 | Tombol lihat/sembunyikan kata sandi (sudah ada di prototipe) punya `aria-label` dan `aria-pressed`. |

## 5. Kontrak API

Endpoint di NestJS. Browser memanggilnya lewat BFF Next.js dengan prefix `/api` (lihat `architecture.md` bagian 6). Semua body dan respons berupa JSON.

### 5.1 Format error

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Periksa kembali isian Anda.",
    "fields": { "email": "Format e-mail tidak valid." }
  }
}
```

| Kode | HTTP | Kapan |
|---|---|---|
| `VALIDATION_ERROR` | 400 | Gagal validasi (AUTH-R01–R08). `fields` berisi pesan per field. |
| `CAPTCHA_REQUIRED` | 400 | Turnstile diwajibkan tetapi tidak dikirim (AUTH-R22). |
| `CAPTCHA_FAILED` | 400 | Token Turnstile tidak valid (AUTH-R09). |
| `EMAIL_TAKEN` | 409 | AUTH-R03. |
| `INVALID_CREDENTIALS` | 401 | AUTH-R16. |
| `ACCOUNT_DISABLED` | 403 | AUTH-R18. |
| `UNAUTHENTICATED` | 401 | Endpoint butuh login, sesi tidak ada atau tidak valid. |
| `RECONSENT_REQUIRED` | 403 | AUTH-R42. |
| `DEMO_ACCOUNT_RESTRICTED` | 403 | AUTH-R39. |
| `RATE_LIMITED` | 429 | AUTH-R20–R27. |

### 5.2 Endpoint

**`POST /auth/register`**

```json
{
  "name": "Budi Rekaan",
  "email": "budi@contoh.com",
  "phone": { "country": "ID", "number": "81234567890" },
  "password": "...",
  "passwordConfirmation": "...",
  "acceptTerms": true,
  "confirmAge": true,
  "turnstileToken": "..."
}
```
`phone` boleh `null` atau tidak dikirim. Sukses: **201** `{ "user": { "id": "...", "name": "Budi Rekaan" } }`. Tidak membuat sesi.

**`POST /auth/login`**

```json
{ "email": "budi@contoh.com", "password": "...", "turnstileToken": "... (opsional)" }
```
Sukses: **200**, respons sama dengan `GET /me`. API mengembalikan token sesi ke BFF di header khusus (`X-Session-Token`), lalu BFF memasang cookie dan **menghapus header itu** sebelum respons sampai ke browser.

**`POST /auth/demo-login`**

```json
{ "account": "student" }
```
`account`: `student` atau `admin`. Sukses dan mekanisme cookie sama dengan login. 404 bila `DEMO_MODE` tidak aktif.

**`POST /auth/logout`**: **204**, selalu sukses (AUTH-R32).

**`GET /me`**: **200**

```json
{
  "id": "...",
  "name": "Budi Rekaan",
  "email": "budi@contoh.com",
  "role": { "name": "Siswa", "isSystem": true },
  "permissions": [],
  "isDemo": false,
  "needsReconsent": false
}
```
Tanpa sesi valid: **401** `UNAUTHENTICATED`.

**`POST /auth/reconsent`**: body `{ "accept": true }`. Sukses: **204**. `{ "accept": false }` menghapus sesi (logout) dan membalas 204.

## 6. Pencatatan

- **AuditLog** (disimpan permanen, PRD 4.7 v0.18): `user.registered`, `consent.granted`, `consent.reconsented`, `consent.declined`. Berisi `userId`, waktu, dan versi dokumen. **Tanpa** nama, email, password, atau token.
- **Log aplikasi** (Railway, retensi sesuai penyedia): login berhasil/gagal dan rate limit tercapai, dengan `userId` bila ada. Email pada login gagal **tidak dicatat mentah**, hanya hash-nya, agar log tidak menjadi daftar email.

## 7. Test penerimaan

Jenis: **I** = integrasi (API + DB), **E** = end-to-end (Playwright, `DummyProvider`, `DEMO_MODE=true`).

| ID | Jenis | Given | When | Then | Rujukan |
|---|---|---|---|---|---|
| AUTH-T01 | E | Pengunjung di `/daftar` | Mengisi semua field valid (tanpa No. HP), mencentang kedua checkbox, lolos Turnstile (kunci uji) | Diarahkan ke `/masuk` dengan pesan sukses. User dengan role Siswa, satu `ConsentRecord` `TERMS_PRIVACY`, dan satu `AGE` tersimpan | US-AUTH-01, R10, R11, R13 |
| AUTH-T02 | I | Email `budi@contoh.com` sudah terdaftar | Registrasi dengan `  BUDI@Contoh.com ` | 409 `EMAIL_TAKEN` | R02, R03 |
| AUTH-T03 | I | — | Registrasi dengan password `password123` | 400, `fields.password` berisi pesan kata sandi umum | R05 |
| AUTH-T04 | I | — | Registrasi tanpa `acceptTerms` atau tanpa `confirmAge` | 400, pesan untuk keduanya muncul bersamaan, tidak ada user dibuat | R07, R08 |
| AUTH-T05 | I | — | Registrasi dengan body berisi `"roleId": "<id Admin Master>"` | 400, tidak ada user dibuat | R10 |
| AUTH-T06 | I | — | Registrasi dengan No. HP `+62 0812-3456-7890` | User tersimpan dengan `phone = +6281234567890` | R04 |
| AUTH-T07 | I | Sudah 5 registrasi dari IP yang sama dalam 1 jam | Registrasi ke-6 | 429 dengan `Retry-After` | R20, R27 |
| AUTH-T08 | E | User terdaftar | Login dengan kredensial benar | Cookie `vb_session` terpasang dengan atribut AUTH-R29, diarahkan ke `/kelas-saya`, header menampilkan avatar | US-AUTH-02, R19, R47, R50 |
| AUTH-T09 | I | — | Login dengan email tidak terdaftar, lalu dengan password salah untuk email terdaftar | Keduanya 401 `INVALID_CREDENTIALS` dengan pesan identik | R16 |
| AUTH-T10 | I | 3 login gagal untuk (IP, email) | Login ke-4 tanpa `turnstileToken` | 400 `CAPTCHA_REQUIRED` | R22 |
| AUTH-T11 | I | 5 login gagal untuk (IP, email) | Login ke-6 dengan password **benar** | 429, tidak ada sesi dibuat | R23 |
| AUTH-T12 | I | Akun dinonaktifkan | Login dengan password benar | 403 `ACCOUNT_DISABLED`. Dengan password salah: 401 `INVALID_CREDENTIALS` | R18 |
| AUTH-T13 | I | User punya sesi aktif | Logout | Baris sesi terhapus. Request berikutnya dengan token lama mendapat 401 | R32 |
| AUTH-T14 | I | User punya 3 sesi aktif | Admin menonaktifkan akun | Ketiga sesi terhapus | R33 |
| AUTH-T15 | I | Sesi dengan `lastUsedAt` 8 hari lalu | Request ke `/me` | 401 | R31 |
| AUTH-T16 | E | `DEMO_MODE=true`, di `/masuk` | Klik "Masuk sebagai Siswa Demo" | Masuk, label "Demo" tampil, "Kelas Saya" berisi kursus seed | US-AUTH-07, R36, R37, R50 |
| AUTH-T17 | I | `DEMO_MODE=false` | `POST /auth/demo-login` | 404 | R37 |
| AUTH-T18 | I | Login sebagai Siswa Demo | Mencoba ubah password atau hapus akun | 403 `DEMO_ACCOUNT_RESTRICTED` | R39 |
| AUTH-T19 | I | Siswa Demo punya order dan progres baru | Job `reset-demo` dijalankan | Order, enrollment, progres kembali ke seed, sesi demo terhapus | R41 |
| AUTH-T20 | E | Pengunjung di `/kursus/x` | Klik "Beli Kelas", login | Kembali ke checkout kursus `x` | R45, PRD US-STU-01 |
| AUTH-T21 | I | — | `/masuk?next=//evil.com` dan `?next=https://evil.com`, lalu login | Diarahkan ke tujuan bawaan, bukan ke domain luar | R46 |
| AUTH-T22 | E | User dengan persetujuan versi lama, `LEGAL_VERSION` lebih baru | Login | Diarahkan ke `/persetujuan`. Setelah menyetujui, `ConsentRecord` baru dengan `source = RECONSENT` tersimpan | R42, R43 |
| AUTH-T23 | E | — | Buka `/daftar` dan `/masuk` | Banner mode demo terlihat di keduanya | R30, PRD 4.7 |
| AUTH-T24 | I | — | Login sukses lewat BFF | Respons ke browser tidak memuat header `X-Session-Token` | 5.2 |
| AUTH-T25 | E | — | Navigasi form registrasi hanya dengan keyboard, submit dengan field kosong | Fokus pindah ke ringkasan error, semua error terbaca oleh pembaca layar | R52 |

## 8. Pertanyaan terbuka

1. Teks banner dan checkbox di bagian 3 adalah usulan. Final mengikuti teks Ketentuan Layanan dan Kebijakan Privasi saat ditulis.
2. Password akun demo yang ditampilkan publik ditentukan saat seed. Karena publik, password ini dikecualikan dari aturan AUTH-R05.
