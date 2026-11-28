# Spesifikasi Fitur: Checkout dan Pembayaran

| | |
|---|---|
| Status | Draft v0.2 (mengikuti Figma: pilih metode → bayar → selesai, Midtrans Core API) |
| Terakhir diubah | 2026-11-28 |
| Story PRD | US-PAY-01 s.d. US-PAY-09, US-STU-01, US-ADM-11 |
| Milestone | M2 (alur lengkap dengan `DummyProvider`, kursus gratis), M5 (Midtrans Sandbox, riwayat, admin) |
| Desain | Figma "Design": 2.1 Metode, 2.2 Bayar, 2.3 Ubah Metode, 2.4 Selesai, 2.5 Tertunda, 3.1 Pesanan |
| Rujukan | [`prd.md`](../prd.md) bagian 4.4, 4.7; [`architecture.md`](../architecture.md) bagian 6, 10, 11; [`catalog.md`](catalog.md) bagian 3; [`auth.md`](auth.md); [`rbac.md`](rbac.md) |

> Setiap aturan punya ID (`PAY-Rxx`) dan setiap test penerimaan punya ID (`PAY-Txx`). **Tidak ada uang nyata** di seluruh fitur ini (PRD 4.4).

## 1. Ruang lingkup

**Termasuk:** pemilihan metode bayar, pembuatan order, halaman pembayaran (nomor Virtual Account, kode bayar Mandiri, QRIS, kartu), hitung mundur, ganti metode, webhook, status, kursus gratis, halaman hasil, Pesanan Saya, bukti pembelian, daftar transaksi admin.

**Tidak termasuk:** uang nyata, refund, voucher, pajak, **biaya admin** (baris "Biaya Admin" di Figma tidak dipakai, keputusan v0.2), faktur resmi, email transaksi.

## 2. Metode pembayaran

Figma menampilkan Transfer Bank (BCA, BNI, BRI, Mandiri), E-Wallet (Dana, OVO, LinkAja, ShopeePay), dan Kartu Kredit/Debit. Dokumentasi resmi Midtrans menunjukkan tidak semua metode itu bisa ditagih lewat Core API, sehingga daftar disesuaikan:

| Grup di UI | Metode | Integrasi Midtrans | Yang ditampilkan di halaman Bayar |
|---|---|---|---|
| Transfer Bank | BCA, BNI, BRI | Core API, `payment_type: bank_transfer` | Nomor Virtual Account (`va_numbers[0].va_number`) |
| Transfer Bank | Mandiri | Core API, `payment_type: echannel` (Mandiri Bill) | **Kode Perusahaan** (`biller_code`) dan **Kode Bayar** (`bill_key`), bukan nomor VA |
| QRIS | QRIS | Core API, `payment_type: qris` | Gambar kode QR (dari `actions` `generate-qr-code`). Teks: "Bayar dengan aplikasi e-wallet atau mobile banking yang mendukung QRIS." |
| Kartu Kredit/Debit | Visa, Mastercard, JCB | **Snap**, dibatasi ke kartu saja | Popup Snap milik Midtrans |

Alasan penyesuaian (dari dokumentasi resmi Midtrans, dicek 2026-11-28):
- **Dana dan OVO** hanya terdokumentasi untuk alur Snap, dan **LinkAja** tidak ditemukan di Core API. Daftar e-wallet di Figma diganti satu pilihan **QRIS**, yang bisa dibayar dari aplikasi e-wallet maupun mobile banking.
- **Kartu** lewat Core API mengharuskan data kartu diketik di halaman kita sebelum dikirim ke Midtrans JS. Dengan Snap, data kartu hanya diketik di halaman milik Midtrans. Ini lebih aman dan sejalan dengan prinsip PRD bahwa aplikasi tidak pernah memproses data kartu.

## 3. Data

| Entitas | Kolom |
|---|---|
| `Order` | `id`, `number` (unik), `userId`, `courseId`, `courseTitleSnapshot`, `priceSnapshot` (harga asli), `discountSnapshot` (jenis, nilai, persentase tampil), `amount` (harga efektif), `status`, `provider` (`DUMMY` / `MIDTRANS` / `NONE`), `method` (`BCA_VA` / `BNI_VA` / `BRI_VA` / `MANDIRI_BILL` / `QRIS` / `CARD` / `FREE`), `paymentInstructions` (JSON: nomor VA, kode Mandiri, URL QR, atau token Snap), `expiresAt`, `paidAt`, `failedAt`, `expiredAt`, `cancelledAt`, `replacedByOrderId`, `needsReview`, `demoArchivedAt`, `createdAt` |
| `Payment` | `id`, `orderId`, `provider`, `providerTransactionId`, `providerStatus`, `notificationPayload` (disaring), `receivedAt` |
| `Enrollment` | `userId`, `courseId`, `orderId` (unik). Unik per `(userId, courseId)`. |

Constraint: `Enrollment (userId, courseId)` unik; maks satu `Order` `PENDING` per `(userId, courseId)` (partial unique index); `Payment (provider, providerTransactionId, providerStatus)` unik. `Order` dan `Payment` **tidak pernah dihapus** dan tidak menyimpan data identitas (PRD v0.18).

## 4. Status

| Status | Label di Pesanan Saya (Figma 3.1) | Tab |
|---|---|---|
| `PENDING` | Belum Bayar | Menunggu |
| `PAID` | Berhasil | Berhasil |
| `FAILED`, `EXPIRED`, `CANCELLED` | Gagal / Kedaluwarsa / Dibatalkan | Gagal |

Transisi hanya dari `PENDING` ke salah satu status akhir. Status akhir tidak berubah lagi.

## 5. Aturan

### 5.1 Harga dan kelayakan

| ID | Aturan |
|---|---|
| PAY-R01 | `amount` dihitung **di server** saat order dibuat, dengan fungsi harga efektif yang sama (`catalog.md` CAT-R04), memperhitungkan apakah diskon masih aktif saat itu. Klien tidak pernah mengirim harga. |
| PAY-R02 | Order menyimpan snapshot judul, harga asli, diskon, dan `amount`. Perubahan harga, diskon, atau berakhirnya promo setelah order dibuat tidak mengubah order itu. |
| PAY-R03 | Hanya kursus `PUBLISHED` yang bisa dibeli: selain itu 409 `COURSE_NOT_AVAILABLE`. Pengguna yang sudah memiliki kursus: 409 `ALREADY_ENROLLED`. |
| PAY-R04 | Semua pengguna yang login boleh membeli. Pengunjung diarahkan ke `/masuk?next=/checkout/<slug>`. |
| PAY-R05 | Bila harga efektif saat checkout berbeda dari yang terakhir dilihat pengguna (mis. promo baru berakhir), halaman checkout menampilkan "Harga kelas ini sudah berubah" dengan harga terbaru sebelum pengguna menekan "Beli Sekarang". |

### 5.2 Halaman Pilih Metode `/checkout/[slug]` (Figma 2.1)

| ID | Aturan |
|---|---|
| PAY-R06 | Header checkout: logo dan **stepper** "Pilih Metode → Bayar → Selesai" (menggantikan menu header biasa). Banner "MODE SIMULASI, tidak ada uang yang dipotong" tampil di bawah header di semua halaman checkout. |
| PAY-R07 | Kolom kiri: kotak "Metode Pembayaran" berisi grup akordeon sesuai bagian 2, setiap metode dengan logo, dan tanda centang pada pilihan aktif. Lalu kotak "Ringkasan Pesanan": baris kursus dengan harga asli, baris "Diskon" (bila ada, nilai negatif), garis, "Total Pembayaran" (harga efektif), tombol **"Beli Sekarang"** yang nonaktif sampai metode dipilih. |
| PAY-R08 | Kolom kanan: kartu kursus (thumbnail, judul, harga sesuai `catalog.md` CAT-R06 dan CAT-R07, "Kelas Ini Sudah Termasuk", "Bahasa Pengantar"). |
| PAY-R09 | Bila sudah ada order `PENDING` yang masih berlaku untuk kursus ini, halaman langsung mengarahkan ke halaman Bayar order itu. |
| PAY-R10 | Kursus gratis: tanpa kotak metode, Ringkasan menampilkan "Gratis", tombol **"Klaim Kelas Gratis"** (bagian 5.7). |
| PAY-R11 | Menekan "Beli Sekarang" membuat order (bagian 5.3) lalu membuka halaman Bayar. Kartu: membuka popup Snap (bagian 5.5). |

### 5.3 Pembuatan order berbayar

| ID | Aturan |
|---|---|
| PAY-R12 | Nomor order `VB-YYYYMMDD-XXXXXX` (6 karakter acak base32 tanpa karakter mirip). Tidak berurutan. Di UI diberi label "No. Pesanan" (bukan "No. Invoice" seperti Figma, karena tidak ada faktur resmi). |
| PAY-R13 | Order dibuat `PENDING` dengan `expiresAt = createdAt + 24 jam` (PRD v0.6) dan `method` pilihan pengguna, **lalu** provider dipanggil. Bila provider gagal, order langsung `FAILED` dan API membalas 502 `PAYMENT_PROVIDER_ERROR` ("Layanan pembayaran sedang bermasalah. Coba lagi beberapa saat."). |
| PAY-R14 | Midtrans Core API dipanggil dengan `order_id = number`, `gross_amount = amount`, satu `item_details` (judul kursus dipotong maks 50 karakter, karena batas panjang tidak ditemukan di dokumentasi resmi), dan `custom_expiry` `{ "expiry_duration": 24, "unit": "hour" }`. |
| PAY-R15 | `customer_details` berisi **placeholder**, bukan data pengguna: nama "Pengguna Demo", email `pembeli@videobelajar.test` (PRD mode demo). |
| PAY-R16 | Instruksi pembayaran dari respons provider (nomor VA, kode Mandiri, URL QR) disimpan di `paymentInstructions`. Respons mentah tidak disimpan di `Order`. |
| PAY-R17 | Maks 10 pembuatan order per pengguna per jam. |

### 5.4 Halaman Bayar `/transaksi/[nomor]` saat `PENDING` (Figma 2.2)

| ID | Aturan |
|---|---|
| PAY-R18 | Stepper di "Bayar". Banner oranye "Selesaikan pemesanan dalam HH : MM : SS", menghitung mundur ke `expiresAt` di browser. Saat mencapai nol, halaman memeriksa status ke server dan menampilkan status kedaluwarsa. |
| PAY-R19 | Kotak "Metode Pembayaran": logo, teks sesuai metode ("Bayar Melalui Virtual Account BCA"), dan nilai pembayaran dengan tombol **"Salin"**: nomor VA; untuk Mandiri Kode Perusahaan dan Kode Bayar; untuk QRIS gambar kode QR dengan tombol "Unduh QR". |
| PAY-R20 | Ringkasan Pesanan seperti PAY-R07, lalu dua tombol: **"Ganti Metode Pembayaran"** (bagian 5.6) dan **"Cek Status Pembayaran"**. Label "Bayar Sekarang" di Figma diganti karena pada Virtual Account dan QRIS pembayaran dilakukan di luar aplikasi. |
| PAY-R21 | "Cek Status Pembayaran" meminta API memeriksa status ke provider (Status API Midtrans) lalu menerapkannya dengan aturan yang sama seperti webhook (bagian 5.8). Bila masih menunggu: tampilan "Pembayaran Tertunda" (Figma 2.5). Maks 12 kali per order per jam. |
| PAY-R22 | **Mode demo (Midtrans Sandbox)**: di bawah nilai pembayaran tampil tautan "Buka simulator pembayaran Midtrans" ke halaman simulator Sandbox yang sesuai metode (BCA, BNI, BRI, Mandiri, atau QRIS), dengan petunjuk singkat cara memakainya. |
| PAY-R23 | **Mode `DummyProvider`**: nilai pembayaran berupa nomor VA atau QR palsu yang jelas ditandai "SIMULASI", dan tautan simulator diganti tiga tombol: "Simulasikan Berhasil", "Simulasikan Gagal", "Simulasikan Kedaluwarsa" (bagian 5.9). |
| PAY-R24 | Kotak "Tata Cara Pembayaran": akordeon langkah-langkah pembayaran untuk metode terpilih (mis. lewat ATM, mobile banking, internet banking). Teks statis per metode, ditulis di `ui-spec.md`. |
| PAY-R25 | Halaman ini juga melakukan polling status tiap 5 detik selama 10 menit pertama setelah dibuka, lalu berhenti (pengguna bisa memakai tombol cek status). Saat status berubah menjadi `PAID`, halaman pindah ke tampilan Berhasil. |

### 5.5 Kartu kredit/debit lewat Snap

| ID | Aturan |
|---|---|
| PAY-R26 | Memilih kartu membuat order dengan `method = CARD`, lalu API meminta token Snap dengan `enabled_payments: ["credit_card"]`, `gross_amount`, `customer_details` placeholder, dan expiry 24 jam. Browser membuka popup Snap. |
| PAY-R27 | Callback JavaScript Snap hanya dipakai untuk navigasi ke `/transaksi/[nomor]`. Status order hanya berubah lewat webhook atau pemeriksaan Status API. |
| PAY-R28 | Selama `PENDING`, halaman Bayar untuk metode kartu menampilkan tombol "Lanjutkan Pembayaran Kartu" yang membuka kembali popup Snap dengan token tersimpan. |

### 5.6 Ganti metode (Figma 2.3)

| ID | Aturan |
|---|---|
| PAY-R29 | "Ganti Metode Pembayaran" membuka halaman pilih metode untuk order yang sama. Midtrans tidak mengizinkan `order_id` dipakai ulang untuk tagihan baru, sehingga konfirmasi metode baru: (1) membatalkan transaksi lama di Midtrans (best effort, `POST /v2/{order_id}/cancel`), (2) menandai order lama `CANCELLED` dengan `replacedByOrderId`, (3) membuat order baru dengan metode baru dan **`expiresAt` baru 24 jam**. Ketiganya dalam satu operasi, dan bila pembuatan order baru gagal, order lama tetap `PENDING`. |
| PAY-R30 | Di Pesanan Saya, order yang diganti tampil sebagai "Dibatalkan (diganti metode)". |

### 5.7 Kursus gratis (US-PAY-09)

| ID | Aturan |
|---|---|
| PAY-R31 | Server memakai jalur gratis **hanya** bila `amount` hasil hitungannya sendiri = 0. |
| PAY-R32 | Dalam satu transaksi DB: buat `Order` (`amount 0`, `provider NONE`, `method FREE`, `PAID`, `paidAt` sekarang, `expiresAt` null) dan `Enrollment`. Tanpa provider. Lalu tampilan Berhasil. |
| PAY-R33 | Klaim berulang: 409 `ALREADY_ENROLLED`. Dua klaim bersamaan menghasilkan satu enrollment. Bila ada order `PENDING` berbayar lama untuk kursus yang kini gratis, order itu dibatalkan dalam transaksi yang sama. |

### 5.8 Webhook dan pemeriksaan status

| ID | Aturan |
|---|---|
| PAY-R34 | `POST /webhooks/midtrans` memverifikasi `signature_key = SHA512(order_id + status_code + gross_amount + ServerKey)` dengan nilai string persis seperti yang dikirim. Gagal: 401, tanpa perubahan. |
| PAY-R35 | Setelah tanda tangan valid, API memeriksa ulang ke Status API Midtrans dan memakai hasilnya. `gross_amount` harus sama dengan `amount`, bila tidak: tanpa perubahan, `needsReview`. |
| PAY-R36 | Pemetaan: `settlement` → `PAID`; `capture` + `fraud_status accept` → `PAID`; `capture` + `challenge` → tetap `PENDING`; `deny`, `cancel`, `failure` → `FAILED`; `expire` → `EXPIRED`; `pending` → tidak berubah; `refund`, `partial_refund`, `chargeback` → dicatat, `needsReview`. |
| PAY-R37 | **Status efektif**: order `PENDING` yang `expiresAt`-nya lewat selalu diperlakukan `EXPIRED` di setiap pembacaan dan transisi, walau job belum berjalan. |
| PAY-R38 | Transisi memakai update bersyarat (`WHERE status = 'PENDING' AND expiresAt > now()`). Transisi ke `PAID` dan pembuatan `Enrollment` dalam satu transaksi DB. |
| PAY-R39 | Notifikasi `PAID` untuk order yang status efektifnya `EXPIRED` atau `CANCELLED` ditolak (tanpa akses), `needsReview`. Ini juga menangani pembayaran ke order yang sudah diganti metodenya. |
| PAY-R40 | Bila saat `PAID` enrollment sudah ada (pembayaran ganda), order tetap `PAID`, enrollment tidak digandakan, `needsReview`. |
| PAY-R41 | Setiap notifikasi disimpan sebagai `Payment`. Kombinasi `(provider, providerTransactionId, providerStatus)` yang sudah ada diabaikan. |
| PAY-R42 | Respons: 200 untuk diproses, diabaikan, atau order tidak dikenal (dicatat). 401 untuk tanda tangan salah. 500 hanya untuk kesalahan sementara, agar Midtrans mengirim ulang. Midtrans mengirim ulang beberapa kali dengan jeda yang makin panjang (dokumentasi resmi, rincian dicek saat implementasi). Body maks 64 KB. |

### 5.9 DummyProvider

| ID | Aturan |
|---|---|
| PAY-R43 | Aktif hanya bila `PAYMENT_PROVIDER=dummy` (lokal dan CI). Di deployment publik, endpoint dummy membalas 404. |
| PAY-R44 | Menghasilkan instruksi palsu untuk setiap metode (nomor VA `SIMULASI-...`, kode Mandiri palsu, gambar QR bertuliskan SIMULASI) agar seluruh tampilan bisa diuji tanpa Midtrans. Kartu di mode dummy langsung menampilkan tiga tombol simulasi, tanpa popup. |
| PAY-R45 | Tombol simulasi memanggil route handler Next.js yang menandatangani notifikasi dengan HMAC-SHA256 (`DUMMY_WEBHOOK_SECRET`) lalu mengirimnya ke `POST /webhooks/dummy`, yang diproses dengan aturan 5.8 yang **sama**. |

### 5.10 Halaman hasil dan riwayat

| ID | Aturan |
|---|---|
| PAY-R46 | **Berhasil** (Figma 2.4): stepper di "Selesai", ilustrasi, "Pembayaran Berhasil!", teks "Kelas sudah bisa kamu akses sekarang." (teks Figma tentang cek email diganti karena tidak ada email di 1.0), tombol **"Mulai Belajar"** dan tautan "Lihat Detail Pesanan". |
| PAY-R47 | **Tertunda** (Figma 2.5): ilustrasi, "Pembayaran Tertunda!", teks "Pembayaran kamu belum kami terima. Selesaikan pembayaran sebelum batas waktu.", tombol "Lihat Detail Pesanan" (kembali ke halaman Bayar). |
| PAY-R48 | **Gagal, kedaluwarsa, dibatalkan**: tampilan status dengan alasannya dan tombol "Beli Lagi" ke `/checkout/[slug]`. |
| PAY-R49 | **Pesanan Saya** `/akun/pesanan` (Figma 3.1): menu akun samping, tab Semua Pesanan / Menunggu / Berhasil / Gagal, "Cari Kelas" (judul), "Urutkan" (terbaru, terlama), paginasi 10. Kartu: No. Pesanan (tautan ke detail), waktu pembayaran (atau waktu dibuat bila belum dibayar), badge status, thumbnail dan judul kursus, harga, "Total Pembayaran". Order demo yang diarsipkan tidak tampil. |
| PAY-R50 | **Bukti pembelian** `/transaksi/[nomor]/bukti` untuk order `PAID`: No. Pesanan, tanggal bayar, kursus, harga asli, diskon, total atau "Gratis", metode, status, label "Bukti Pembelian (simulasi), bukan faktur pajak", gaya cetak. |
| PAY-R51 | Order milik pengguna lain: **404**. Semua halaman di bagian ini butuh login dan `noindex`. |

### 5.11 Pembatalan, admin, retensi

| ID | Aturan |
|---|---|
| PAY-R52 | Siswa bisa membatalkan order `PENDING` miliknya dari halaman Bayar ("Batalkan Pesanan", dengan konfirmasi). API membatalkan di Midtrans (best effort), lalu `CANCELLED`. |
| PAY-R53 | `/admin/transaksi` (`order:read`): filter status efektif, tanggal, kursus, metode, `needsReview`. Menampilkan identitas pembeli dari `User` ("Pengguna Terhapus" bila akun dihapus). Detail menampilkan riwayat `Payment` tanpa kunci atau tanda tangan. Admin tidak bisa mengubah status. |
| PAY-R54 | Job `reset-demo` membatalkan order `PENDING` akun demo, lalu mengisi `demoArchivedAt` pada semua order demo. Order tidak dihapus. |

## 6. Kontrak API

| Kode | HTTP | Aturan |
|---|---|---|
| `COURSE_NOT_AVAILABLE` | 409 | PAY-R03 |
| `ALREADY_ENROLLED` | 409 | PAY-R03, R33 |
| `ORDER_NOT_FOUND` | 404 | PAY-R51 |
| `ORDER_NOT_PENDING` | 409 | PAY-R29, R52 |
| `METHOD_NOT_AVAILABLE` | 400 | Metode tidak ada di bagian 2 |
| `PAYMENT_PROVIDER_ERROR` | 502 | PAY-R13 |
| `RATE_LIMITED` | 429 | PAY-R17, R21 |

| Endpoint | Akses | Keterangan |
|---|---|---|
| `GET /checkout/:slug` | login | Kursus, harga (asli, diskon, efektif), `isFree`, metode tersedia, `alreadyEnrolled`, `pendingOrderNumber`. |
| `POST /orders` | login | Body `{ "courseId", "method" }` (`method` diabaikan untuk kursus gratis). 201 `{ order, paymentInstructions }`. |
| `GET /orders` | login | Query `tab`, `q`, `sort`, `page`. |
| `GET /orders/:number` | pemilik | Detail dengan status efektif dan instruksi pembayaran. |
| `POST /orders/:number/check-status` | pemilik | PAY-R21. |
| `POST /orders/:number/change-method` | pemilik | Body `{ "method" }`. Mengembalikan order baru (PAY-R29). |
| `POST /orders/:number/cancel` | pemilik | PAY-R52. |
| `POST /webhooks/midtrans` | publik, tanda tangan | Bagian 5.8. |
| `POST /webhooks/dummy` | publik, HMAC, hanya mode dummy | Bagian 5.9. |
| `GET /admin/orders`, `GET /admin/orders/:number` | `order:read` | PAY-R53. |

## 7. Keamanan

- Harga, kelayakan, dan status hanya ditentukan server.
- Server Key Midtrans hanya di environment variable API. Client Key (publik) di frontend hanya untuk Snap kartu.
- Data kartu hanya diketik di popup Snap milik Midtrans, tidak pernah di halaman videobelajar.
- CSP mengizinkan skrip dan iframe Snap serta gambar QR dari domain Sandbox Midtrans.
- Notifikasi tidak dipercaya sebelum tanda tangannya valid dan statusnya dicek ulang ke Status API.

## 8. Test penerimaan

Jenis: **U** = unit, **I** = integrasi, **E** = end-to-end (`DummyProvider`).

| ID | Jenis | Given | When | Then | Rujukan |
|---|---|---|---|---|---|
| PAY-T01 | I | — | `POST /orders` dengan body berisi `"amount": 1` | Ditolak, total dari server | R01 |
| PAY-T02 | I | Kursus diskon 50% yang promonya berakhir 1 menit lalu | Buat order | `amount` = harga asli | R01, `catalog.md` R03 |
| PAY-T03 | E | Siswa, kursus berbayar | Pilih BCA, Beli Sekarang, Simulasikan Berhasil | Halaman Bayar menampilkan nomor VA dan hitung mundur, lalu tampilan Berhasil, "Mulai Belajar" membuka kursus | R11, R18, R19, R46 |
| PAY-T04 | E | Sama | Pilih Mandiri | Halaman Bayar menampilkan Kode Perusahaan dan Kode Bayar, bukan nomor VA | R19, bagian 2 |
| PAY-T05 | E | Sama | Pilih QRIS | Gambar QR dan tombol "Unduh QR" | R19 |
| PAY-T06 | E | Order `PENDING` BCA | Ganti Metode ke QRIS | Order lama `CANCELLED` dengan `replacedByOrderId`, order baru `PENDING` QRIS dengan `expiresAt` baru | R29, R30 |
| PAY-T07 | I | Order lama diganti metode | Notifikasi `settlement` untuk order lama tiba | Ditolak, tanpa enrollment, `needsReview` | R39 |
| PAY-T08 | E | Simulasikan Gagal | — | Order `FAILED`, kursus tetap terkunci, tombol "Beli Lagi" | R48 |
| PAY-T09 | I | Order `PENDING` lewat `expiresAt`, job belum jalan | Baca order, lalu kirim `settlement` | `EXPIRED`, notifikasi ditolak | R37, R39 |
| PAY-T10 | I | Order `PENDING` | `settlement` dikirim 3 kali, 2 bersamaan | Tepat satu enrollment | R38, R41 |
| PAY-T11 | I | — | Notifikasi dengan `signature_key` salah | 401 | R34 |
| PAY-T12 | I | Order `amount` 180.000 | Notifikasi valid `gross_amount` 1.000 | Tanpa perubahan, `needsReview` | R35 |
| PAY-T13 | U | — | Setiap `transaction_status`/`fraud_status` | Sesuai R36 | R36 |
| PAY-T14 | I | Mock Core API | `POST /orders` BCA | Request memuat `bank_transfer`, `bank: bca`, `gross_amount`, `custom_expiry` 24 jam, `customer_details` placeholder | R14, R15 |
| PAY-T15 | I | Mock Core API gagal | `POST /orders` | 502, order `FAILED` | R13 |
| PAY-T16 | I | Order `PENDING` berlaku | Buka `/checkout/[slug]` | Dialihkan ke halaman Bayar order itu | R09 |
| PAY-T17 | E | Kursus gratis | Klaim Kelas Gratis | Order `PAID` `amount 0` `method FREE`, tampilan Berhasil, bukti tersedia | R10, R32 |
| PAY-T18 | I | Kursus gratis | Dua klaim bersamaan | Satu enrollment | R33 |
| PAY-T19 | E | 4 order: berhasil, gagal, kedaluwarsa, menunggu | Buka Pesanan Saya, tab "Gagal" | Order gagal dan kedaluwarsa tampil dengan labelnya | R49 |
| PAY-T20 | I | Order siswa A | Siswa B membuka detail dan bukti | 404 | R51 |
| PAY-T21 | I | `PAYMENT_PROVIDER=midtrans` | `POST /webhooks/dummy` | 404 | R43 |
| PAY-T22 | I | Mock Snap | Pilih kartu | Token Snap diminta dengan `enabled_payments: ["credit_card"]` | R26 |
| PAY-T23 | E | — | Buka halaman checkout dan Bayar | Banner mode simulasi, `noindex`, tidak ada baris "Biaya Admin" | R06, R51, bagian 1 |
| PAY-T24 | I | Siswa punya order semua status lalu menghapus akun | Baca `Order`, `Payment` | Semua masih ada, tanpa nama/email, admin melihat "Pengguna Terhapus" | R53, PRD v0.18 |
| PAY-T25 | I | Siswa Demo punya order `PAID` dan `PENDING` | `reset-demo` | `PENDING` → `CANCELLED`, keduanya terarsip, tidak tampil di Pesanan Saya demo, tetap di admin | R54 |
| PAY-T26 | I | 10 order dalam satu jam | Order ke-11 | 429 | R17 |

## 9. Daftar periksa uji manual Midtrans Sandbox

Sebelum rilis M5, di deployment demo:
1. BCA VA → bayar lewat simulator BCA → Berhasil.
2. BNI dan BRI VA → bayar lewat simulator → Berhasil.
3. Mandiri Bill → bayar lewat simulator Mandiri dengan kode perusahaan dan kode bayar → Berhasil.
4. QRIS → bayar lewat simulator QRIS → Berhasil.
5. Kartu uji berhasil dan kartu uji ditolak lewat Snap → Berhasil / Gagal.
6. Ganti metode dari BCA ke QRIS, lalu coba bayar VA BCA lama di simulator → order lama tidak memberi akses.
7. Batalkan order QRIS → Dibatalkan.
8. Picu ulang notifikasi dari dashboard Midtrans → tidak ada enrollment ganda.

## 10. Pertanyaan terbuka

1. Rincian kebijakan pengiriman ulang notifikasi dan masa berlaku token Snap dikonfirmasi di dokumentasi Midtrans saat implementasi.
