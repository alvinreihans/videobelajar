# Spesifikasi Fitur: Newsletter

| | |
|---|---|
| Status | Draft v0.1 |
| Terakhir diubah | 2026-11-28 |
| Story PRD | US-NWS-01, US-NWS-02, US-LEG-03, US-ADM-08 |
| Milestone | M1 (berlangganan), M5 (berhenti berlangganan, admin) |
| Desain | Figma "Design": 1.1 Beranda, banner "Mau Belajar Lebih Banyak?" |
| Rujukan | [`prd.md`](../prd.md) bagian 4.6, 4.7; [`legal.md`](legal.md); [`rbac.md`](rbac.md); [`architecture.md`](../architecture.md) bagian 8 |

> Di 1.0 newsletter **hanya mengumpulkan alamat**. Tidak ada email yang dikirim (PRD 4.6). Setiap aturan punya ID (`NWS-Rxx`) dan setiap test punya ID (`NWS-Txx`).

## 1. Berlangganan (US-NWS-01, US-LEG-03)

| ID | Aturan |
|---|---|
| NWS-R01 | Banner di beranda (Figma): label "NEWSLETTER", judul "Mau Belajar Lebih Banyak?", teks ajakan (nama "hariesok.id" di Figma diganti "videobelajar"), input "Masukkan Emailmu", tombol "Subscribe". |
| NWS-R02 | Di bawah input ada teks persetujuan eksplisit: "Dengan berlangganan, kamu setuju menerima informasi dari videobelajar sesuai [Kebijakan Privasi](/kebijakan-privasi). Kamu bisa berhenti kapan saja." Menekan "Subscribe" adalah tindakan persetujuan. Persetujuan ini terpisah dari registrasi dan tidak pernah dicentang otomatis. |
| NWS-R03 | Email divalidasi dan dinormalisasi seperti `auth.md` AUTH-R02. Turnstile wajib (mode tak terlihat bila memungkinkan). Maks 3 percobaan per IP per jam. |
| NWS-R04 | Respons **selalu sama** untuk email baru maupun yang sudah terdaftar: "Terima kasih! Email kamu sudah terdaftar untuk newsletter." Ini mencegah orang mengecek apakah sebuah email sudah berlangganan. |
| NWS-R05 | Email baru: buat `NewsletterSubscriber` (`email`, `subscribedAt`, `unsubscribedAt`) dan `ConsentRecord` jenis `NEWSLETTER` dengan versi Kebijakan Privasi saat itu. Email yang pernah berhenti lalu mendaftar lagi: aktif kembali dengan `ConsentRecord` baru. Email yang sudah aktif: tidak ada perubahan. |
| NWS-R06 | Keterbatasan yang diterima di 1.0: tanpa konfirmasi email (double opt-in), siapa pun bisa mendaftarkan alamat orang lain. Dampaknya kecil karena tidak ada email yang dikirim. **Sebelum email pertama dikirim**, double opt-in dan tautan berhenti berlangganan di setiap email wajib dibuat (PRD 4.6). |

## 2. Berhenti berlangganan (US-NWS-02)

| ID | Aturan |
|---|---|
| NWS-R07 | Halaman `/newsletter/berhenti`: input email dan tombol "Berhenti Berlangganan", dengan Turnstile dan batas 3 per IP per jam. Respons selalu sama: "Bila email ini terdaftar, langganannya sudah dihentikan." |
| NWS-R08 | Berhenti berlangganan mengisi `unsubscribedAt` dan `ConsentRecord.withdrawnAt`. Job `retention-cleanup` kemudian **mengosongkan** email pada baris `NewsletterSubscriber` (baris dan bukti persetujuan tetap ada, sesuai PRD v0.18). |
| NWS-R09 | Saat email kelak dikirim, setiap email memuat tautan berhenti berlangganan bertoken sekali pakai, sehingga halaman NWS-R07 tidak lagi menjadi satu-satunya jalan. |

## 3. Admin (US-ADM-08)

| ID | Aturan |
|---|---|
| NWS-R10 | `/admin/newsletter` (`newsletter:read`): daftar pelanggan aktif dengan tanggal berlangganan, pencarian email, paginasi 50. |
| NWS-R11 | Ekspor CSV (`newsletter:export`): kolom email dan tanggal berlangganan, hanya pelanggan aktif. Sel yang diawali `=`, `+`, `-`, `@` diberi awalan `'` untuk mencegah formula injection saat dibuka di aplikasi spreadsheet. Setiap ekspor dicatat di `AuditLog` (`newsletter.exported`, dengan jumlah baris). |

## 4. Kontrak API

| Endpoint | Akses | Keterangan |
|---|---|---|
| `POST /newsletter/subscribe` | publik | Body `{ email, turnstileToken }`. Selalu 200 dengan pesan NWS-R04 bila valid. |
| `POST /newsletter/unsubscribe` | publik | Body `{ email, turnstileToken }`. Selalu 200 (NWS-R07). |
| `GET /admin/newsletter` | `newsletter:read` | Query `q`, `page`. |
| `GET /admin/newsletter/export` | `newsletter:export` | CSV. |

## 5. Test penerimaan

| ID | Jenis | Given | When | Then | Rujukan |
|---|---|---|---|---|---|
| NWS-T01 | E | — | Isi email valid, Subscribe | Pesan sukses, `NewsletterSubscriber` dan `ConsentRecord` `NEWSLETTER` tersimpan | R04, R05 |
| NWS-T02 | I | Email sudah berlangganan | Subscribe lagi | Respons identik dengan email baru, tidak ada baris baru | R04, R05 |
| NWS-T03 | I | 3 percobaan dari IP yang sama dalam 1 jam | Percobaan ke-4 | 429 | R03 |
| NWS-T04 | I | Pelanggan aktif | Berhenti berlangganan, lalu jalankan `retention-cleanup` | `unsubscribedAt` dan `withdrawnAt` terisi, email dikosongkan, baris tetap ada | R08 |
| NWS-T05 | I | Pelanggan dengan email `=HYPERLINK(...)@x.com` | Ekspor CSV | Sel diawali `'` | R11 |
| NWS-T06 | I | Admin Demo | `GET /admin/newsletter` dan ekspor | 403 | R10, R11, `rbac.md` |

## 6. Pertanyaan terbuka

Tidak ada.
