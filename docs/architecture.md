# Arsitektur: videobelajar

| | |
|---|---|
| Status | Draft v0.5 (mengikuti Figma: kurikulum modul/item, penilaian, sertifikat PDF, Midtrans Core API, ADR-12/13) |
| Terakhir diubah | 2026-11-28 |
| Pemilik | Alvin Reihans |
| Dokumen induk | [`prd.md`](prd.md) (v0.15) |

> Dokumen ini menjelaskan **bagaimana** kebutuhan di PRD dibangun. Bila ada yang bertentangan dengan PRD, PRD yang berlaku dan dokumen ini diperbaiki.
> Tanda **[VERIFIKASI]** = fakta tentang layanan pihak ketiga yang belum dicek di dokumentasi resmi dan harus dipastikan saat setup.

## 1. Prinsip

1. **Gratis atau berbiaya tetap.** Tidak boleh ada tagihan pay-as-you-go yang tidak terbatas. Setiap layanan berbayar wajib punya batas keras (hard limit).
2. **Server adalah sumber kebenaran.** Harga, hak akses, status order, dan keputusan akses materi selalu dihitung di backend.
3. **Satu jalur untuk browser.** Browser hanya berbicara dengan aplikasi Next.js (satu origin). Next.js yang meneruskan ke NestJS (pola *Backend for Frontend*).
4. **Sederhana dulu.** Satu instance backend, tanpa Redis, tanpa antrean pesan. Semua yang butuh skala lebih dicatat sebagai jalur upgrade, bukan dibangun sekarang.
5. **Spesifikasi bisa dites.** Setiap AC di PRD punya test. Integrasi eksternal (Midtrans) di-mock di CI lewat `DummyProvider`.

## 2. Gambaran sistem

```mermaid
flowchart LR
    U[Browser] -->|HTTPS, cookie sesi| W

    subgraph Vercel["Vercel (Hobby)"]
        W[Next.js App Router<br/>SSR/ISR + BFF /api/*]
    end

    subgraph Railway["Railway (Free)"]
        A[NestJS API<br/>tidur saat idle]
    end

    G[GitHub Actions<br/>jadwal harian] -->|POST /internal/jobs/run-due| A

    subgraph Aiven["Aiven (Free)"]
        D[(PostgreSQL)]
    end

    W -->|HTTPS + X-Internal-Key<br/>+ X-Client-IP| A
    A --> D
    A -->|revalidate tag| W
    M[Midtrans Sandbox] -->|webhook bertanda tangan| A
    A -->|Core API, Snap kartu| M
    A -->|put/del dengan token| S[Vercel Blob<br/>gambar WebP]
    U -->|gambar via CDN| S
    U -->|embed| Y[YouTube nocookie]
    U -->|popup Snap kartu, gambar QR| M
```

## 3. Stack

| Lapisan | Pilihan | Alasan singkat |
|---|---|---|
| Frontend | **Next.js (App Router) + TypeScript + Tailwind CSS** | SSR/ISR untuk SEO wajib (PRD bagian 6). Tailwind sudah dipakai prototipe. |
| UI kit | shadcn/ui (Radix) | Komponen aksesibel, kode milik sendiri, mudah disesuaikan dengan Figma. |
| Data fetching klien | TanStack Query | Untuk interaksi sisi klien (progres materi, status order). Data halaman publik diambil di server. |
| Backend | **NestJS + TypeScript** | Modular, guard dan decorator cocok untuk RBAC berbasis permission. |
| Validasi | **Zod**, skema dibagi di `packages/shared` | Satu definisi untuk form frontend dan validasi API. |
| ORM | **Prisma** | Migrasi terkelola, tipe otomatis. Pool koneksi dibatasi (lihat 5.3). |
| Database | **PostgreSQL di Aiven (Free)** | Pilihan pemilik. Batasan dibahas di bagian 5. |
| Job terjadwal | Endpoint `POST /internal/jobs/run-due` yang dipicu **GitHub Actions** (workflow terjadwal) | API di Railway Free tidur saat idle, jadi cron di dalam proses tidak bisa diandalkan dan justru mencegah API tidur (ADR-09). |
| Pembayaran | `PaymentProvider`: `DummyProvider` + `MidtransProvider` (Sandbox) | PRD 4.4. |
| Penyimpanan gambar | **Vercel Blob** (Hobby) | ADR-07. Satu vendor dengan frontend, tanpa tagihan. |
| Pemrosesan gambar | **sharp** di API | Gambar diubah ke WebP dan diperkecil sekali saat upload, jadi tidak memakai kuota optimasi gambar saat runtime. |
| Anti-bot | **Cloudflare Turnstile** | Gratis, tanpa kartu, bisa dipakai di domain `*.vercel.app` **[VERIFIKASI]**. |
| Test | Vitest/Jest (unit, integrasi), Playwright (e2e) | Playwright sudah dipakai di eksplorasi awal. |
| CI | GitHub Actions | Gratis untuk repo publik. |
| Monorepo | **pnpm workspaces + Turborepo** | Satu repo untuk portofolio, cache build. |

## 4. Struktur repo

```
apps/
  web/            # Next.js: halaman publik, /admin, BFF /api/*
  api/            # NestJS: modul domain, Prisma, job
    prisma/       # schema.prisma, migrasi, seed
packages/
  shared/         # skema Zod, tipe DTO, kode permission, util format rupiah
  config/         # tsconfig, eslint, prettier bersama
docs/
  prd.md
  architecture.md
  features/       # spesifikasi per fitur (berikutnya)
  incident-response.md
legacy/           # prototipe HTML lama, dipindah utuh sebagai referensi
```

Modul NestJS mengikuti domain PRD: `auth`, `users`, `rbac`, `catalog` (kategori, instruktur, kursus, materi), `learning` (enrollment, progres, ulasan), `orders`, `payments`, `newsletter`, `legal` (consent, penghapusan akun), `audit`, `jobs`, `health`.

### 4.1 Batas antar aplikasi (wajib, dipaksa CI)

Repo boleh satu, tetapi `web` dan `api` harus bisa dibangun, dideploy, dan kelak **dipindah ke repo terpisah** tanpa mengubah kode aplikasi.

**Aturan:**
1. **Tidak ada import silang.** `apps/web` tidak boleh mengimpor apa pun dari `apps/api`, dan sebaliknya. Satu-satunya kode bersama ada di `packages/*`.
2. **`packages/shared` hanya berisi kontrak**: skema Zod, tipe DTO, kode permission, util murni (misalnya format rupiah). Dilarang memuat kode yang bergantung pada Next.js, NestJS, Prisma, atau akses jaringan/DB. Tipe Prisma tidak boleh bocor ke `shared` atau `web`.
3. **Komunikasi hanya lewat HTTP.** Kontrak API didokumentasikan dengan **OpenAPI** yang dihasilkan NestJS. `web` memanggil API lewat klien yang tipenya diturunkan dari skema bersama atau dari OpenAPI, bukan dari kode internal API.
4. **Konfigurasi terpisah.** Setiap app membaca environment variable-nya sendiri, divalidasi saat start. Tidak ada file `.env` bersama.
5. **Build mandiri.** Setiap app punya `Dockerfile`/perintah build sendiri dan bisa dibangun dari subset repo yang hanya berisi app itu beserta `packages/*` yang dipakainya (`turbo prune <app>`).
6. **Deploy mandiri.** Vercel diarahkan ke `apps/web`, Railway ke `apps/api`, masing-masing hanya membangun ulang bila path miliknya (atau `packages/*`) berubah. Versi API dan web boleh dirilis tidak bersamaan, sehingga perubahan API wajib **kompatibel ke belakang** selama satu rilis (tambah field boleh, hapus atau ubah arti field butuh dua tahap).

**Cara memaksanya:**
- Aturan lint batas dependensi (misalnya `eslint-plugin-boundaries` atau `dependency-cruiser`) yang membuat CI gagal bila aturan 1–2 dilanggar.
- Job CI "isolated build": untuk tiap app, jalankan `turbo prune`, lalu build dan jalankan test di hasil prune. Bila sebuah app diam-diam bergantung pada file di luar wilayahnya, job ini gagal.
- Job CI "contract check": OpenAPI yang dihasilkan dibandingkan dengan versi di repo. Perubahan yang tidak kompatibel ke belakang harus disengaja dan tercatat.
- Bukti di M0: deploy `web` dan `api` masing-masing sekali, dari pipeline terpisah, sebelum fitur pertama dikerjakan.

**Bila kelak dipisah ke dua repo:** `apps/web` dan `apps/api` dipindah apa adanya. `packages/shared` dipublikasikan sebagai paket npm privat (misalnya GitHub Packages) yang dipakai kedua repo, atau `web` beralih ke klien yang dihasilkan dari OpenAPI. Tidak ada kode aplikasi yang perlu ditulis ulang.

## 5. Hosting, biaya, dan pengaman tagihan

### 5.1 Ringkasan free tier (dicek 2026-11-28)

| Layanan | Paket | Yang didapat | Bila melewati batas | Risiko tagihan |
|---|---|---|---|---|
| **Vercel** | Hobby (gratis) | Kira-kira 100 GB transfer dan 1 juta invocation fungsi per bulan (angka dari sumber pihak ketiga, **[VERIFIKASI]**). WAF: maksimal 3 aturan kustom, 1 di antaranya aturan rate limit. | Fitur atau deployment **dijeda**, bukan ditagih. Hobby tidak punya penagihan. | **Nol.** Syarat: hanya untuk penggunaan **non-komersial**, sesuai status demo. |
| **Railway** | **Free ($0, tanpa kartu)** | Kredit pemakaian **$1/bulan** (reset tiap siklus, tidak terakumulasi), ditagih per menit **hanya saat service bangun**. Maks 1 vCPU / 0,5 GB RAM per service, volume 0,5 GB, 1 project dengan maks 3 service. **App Sleeping aktif**: service tidur setelah beberapa menit tanpa trafik keluar dan bangun saat ada request. Akun baru mulai dengan trial 30 hari (kredit $5 sekali). | Service **dihentikan** sampai siklus berikutnya atau sampai upgrade. Volume tetap disimpan. | **Nol.** Tanpa kartu, tidak ada yang bisa ditagih. |
| **Aiven** | Free PostgreSQL | 1 CPU, 1 GB RAM, **1 GB disk**, **maks 20 koneksi**, satu node, backup termasuk. Tanpa connection pooling, tanpa static IP, tanpa SLA. | Layanan gratis **dimatikan bila tidak aktif** (ada notifikasi, bisa dinyalakan lagi). | **Nol.** Tidak butuh kartu, dan upgrade hanya terjadi bila menambah metode bayar lalu menekan upgrade secara manual. |
| **Vercel Blob** | Termasuk Hobby | 1 GB penyimpanan, 10.000 operasi sederhana, 2.000 operasi lanjutan, 10 GB transfer per bulan (dokumentasi resmi Vercel). | **Blob tidak bisa diakses** sampai 30 hari berlalu, tidak ditagih. Email peringatan dikirim saat mendekati batas. | **Nol.** |
| Midtrans | Sandbox | Gratis, tanpa uang nyata. | Tidak berlaku. | Nol. |
| Turnstile | Gratis | Widget anti-bot. | Tidak berlaku. | Nol. |

**Perkiraan biaya bulanan: $0.** Hitungan kasar (tarif pemakaian Railway dari sumber pihak ketiga, **[VERIFIKASI]**): API NestJS yang memakai sekitar 0,25 GB RAM menghabiskan kurang lebih $2,5 bila menyala sebulan penuh. Kredit $1 berarti API bisa bangun sekitar 40% waktu dalam sebulan, atau ratusan jam. Untuk demo portofolio yang dibuka sesekali, itu cukup **selama API benar-benar bisa tidur** (lihat 5.3). Pemakaian dipantau di dashboard Railway.

**Jalur upgrade** bila kredit $1 terbukti tidak cukup: Railway Hobby ($5/bulan, butuh kartu) dengan hard limit pengeluaran dan email alert. Ini keputusan sadar di kemudian hari, bukan default.

### 5.2 Pengaman tagihan (wajib sebelum deploy pertama)

1. **Railway:** tetap di paket Free dan **jangan menambahkan kartu**. Akun baru dimulai dengan trial 30 hari, lalu turun ke Free. Setelah turun ke Free, service perlu di-redeploy agar App Sleeping aktif (catatan forum Railway). Bila kelak upgrade ke Hobby, pasang email alert dan hard limit pada hari yang sama.
2. **Vercel:** tetap di Hobby, jangan tambahkan metode bayar. Melewati batas berarti situs dijeda, bukan ditagih.
3. **Aiven:** jangan tambahkan metode bayar ke billing group. Tanpa metode bayar, layanan tidak bisa naik ke paket berbayar.
4. **Rate limiting** (bagian 8) mencegah lalu lintas berlebih menghabiskan kuota.
5. Satu replika API saja. Jangan aktifkan autoscaling.

### 5.3 Konsekuensi teknis dari free tier

| Batasan | Dampak | Penanganan |
|---|---|---|
| Aiven maks 20 koneksi, tanpa pooling | Prisma bisa kehabisan koneksi | `connection_limit=5` di `DATABASE_URL`. Migrasi dijalankan sekali saat rilis, bukan dari banyak proses. |
| Aiven disk 1 GB | Order, payment, dan audit log disimpan **permanen** (PRD 4.7 v0.18), jadi tabel terus bertambah | Ukuran per baris kecil (order dan beberapa baris payment sekitar beberapa KB, audit log di bawah 1 KB), sehingga 1 GB cukup untuk skala demo dalam waktu lama. Sesi kedaluwarsa dibersihkan harian, gambar tidak disimpan di DB, payload notifikasi disaring. Ukuran DB dipantau. Bila mendekati 80%, opsi: ekspor arsip lama ke file, atau naik ke Aiven Developer. |
| Aiven dimatikan saat tidak aktif | Demo bisa mati saat dibuka reviewer | Job harian (dipicu GitHub Actions) menyentuh database sekali sehari. Apakah ini dihitung "aktif" oleh Aiven belum diketahui **[VERIFIKASI]**. **Jangan** memakai health check berkala ke API, karena akan mencegah API tidur dan menghabiskan kredit Railway. Monitor uptime cukup ke halaman frontend (dilayani cache Vercel). |
| Region Aiven free belum tentu bisa dipilih | Bila jauh dari Railway, setiap query menambah latensi | Pilih region Aiven, Railway, dan fungsi Vercel yang **sama atau berdekatan**, diutamakan Singapura **[VERIFIKASI saat membuat layanan]**. Halaman publik di-cache dengan ISR, jadi latensi DB tidak dirasakan pengunjung umum. Bila region Aiven terlalu jauh, lihat alternatif di ADR-03. |
| Vercel Hobby non-komersial | Tidak boleh dipakai untuk produk berbayar | Sesuai status demo (PRD 4.7). Komersial berarti pindah ke Vercel Pro. |
| **Railway App Sleeping**: API tidur setelah beberapa menit tanpa trafik keluar | Request pertama setelah tidur menunggu API bangun (cold start, beberapa detik) | Halaman publik dilayani cache ISR, jadi pengunjung umum tidak merasakannya. Halaman yang butuh login menampilkan status memuat. Waktu boot API dijaga cepat (tanpa pekerjaan berat saat start). |
| Apa pun yang mengirim trafik keluar terus-menerus mencegah API tidur | Kredit $1 cepat habis | **Tidak ada** cron di dalam proses, polling, telemetri pihak ketiga, atau koneksi DB yang dibiarkan menganggur terbuka. Pool koneksi ke Postgres diberi idle timeout agar koneksi ditutup saat sepi. Apakah koneksi DB yang menganggur dihitung sebagai trafik keluar oleh Railway **[VERIFIKASI saat setup]**, diuji dengan memantau apakah service benar-benar tidur. |
| Kredit $1 habis | API berhenti sampai siklus berikutnya. Login, checkout, dan CMS tidak bisa dipakai. Halaman publik tetap tampil dari cache. | BFF menampilkan halaman ramah "Demo sedang tidak tersedia" saat API tidak merespons. Rate limiting dan Turnstile mencegah bot menghabiskan kredit. Bila sering terjadi, upgrade ke Hobby dengan hard limit. |
| Service berhenti lebih dari 30 hari tidak otomatis deploy ulang (laporan forum) | Demo mati setelah lama tidak dipakai | Redeploy manual. Dicatat di runbook. |

## 6. Alur request (pola BFF)

Frontend di `*.vercel.app` dan API di `*.up.railway.app` adalah **dua situs berbeda**. Cookie lintas situs diblokir atau dibatasi banyak browser, jadi browser tidak memanggil API Railway secara langsung.

```mermaid
sequenceDiagram
    participant B as Browser
    participant N as Next.js (Vercel)
    participant A as NestJS (Railway)
    B->>N: GET /kursus/figma-ui (tanpa JS pun jalan)
    N->>A: GET /public/courses/figma-ui (server-to-server)
    A-->>N: data kursus
    N-->>B: HTML lengkap (SSR/ISR)
    B->>N: POST /api/orders (cookie vb_session)
    N->>N: cek Origin, baca IP klien dari header Vercel
    N->>A: POST /orders + Authorization: Bearer sesi<br/>+ X-Internal-Key + X-Client-IP
    A-->>N: order dibuat
    N-->>B: JSON
```

Aturan:
- Next.js punya satu route handler proxy `app/api/[...path]` yang meneruskan permintaan klien ke NestJS, menambahkan `X-Internal-Key` (rahasia bersama) dan `X-Client-IP` (diambil dari header IP yang ditetapkan Vercel).
- NestJS **menolak** semua permintaan tanpa `X-Internal-Key` yang valid, **kecuali** endpoint webhook pembayaran, `/health`, dan `/internal/jobs/*` (yang memakai rahasianya sendiri, `JOBS_TRIGGER_SECRET`).
- NestJS hanya memercayai `X-Client-IP` bila `X-Internal-Key` valid. Ini mencegah penyerang memalsukan IP untuk menghindari rate limit.
- Tidak perlu CORS, karena browser tidak pernah memanggil NestJS langsung.
- **CSRF:** cookie `SameSite=Lax`, ditambah proxy menolak permintaan non-GET yang header `Origin`-nya bukan `SITE_URL`.

## 7. Autentikasi, sesi, dan RBAC

### 7.1 Sesi

- **Sesi opaque di database**, bukan JWT. Alasannya: logout, penonaktifan pengguna, perubahan role, dan reset akun demo harus berlaku seketika, dan trafik demo kecil sehingga satu query per request tidak masalah.
- Token sesi: 32 byte acak. Yang disimpan di DB hanya hash SHA-256-nya (`Session.tokenHash`), beserta `userId`, `expiresAt`, `lastUsedAt`.
- Cookie `vb_session`: `HttpOnly`, `Secure`, `SameSite=Lax`, berlaku 7 hari, diperpanjang saat dipakai (rolling).
- Password di-hash dengan **argon2id**.
- Logout menghapus baris sesi. Penonaktifan pengguna menghapus semua sesinya.

### 7.2 RBAC

- Kode permission didefinisikan di `packages/shared/permissions.ts` (sumber kebenaran). Saat API start, kode yang belum ada disinkronkan ke tabel `Permission`.
- Guard NestJS: `@RequirePermission('course:publish')`. Admin Master lolos semua permission secara implisit.
- Permission pengguna di-cache di memori API selama **60 detik** per pengguna. Perubahan role berlaku paling lambat 1 menit (memenuhi target PRD 4.5.1). Mengubah role pengguna langsung menghapus cache pengguna itu.
- Frontend menerima daftar permission dari `GET /me` hanya untuk menyembunyikan menu. Keputusan akses tetap di API.

## 8. Rate limiting dan anti-abuse

Rate limiting dipasang berlapis, karena aplikasi terbuka untuk publik dan kredensial akun demo dipublikasikan.

### 8.1 Lapisan

| Lapisan | Mekanisme | Fungsi |
|---|---|---|
| 1. Edge Vercel | Mitigasi DDoS bawaan platform. Opsional: satu aturan WAF rate limit (batas Hobby) di `/api/auth/*`. | Menahan banjir request sebelum menyentuh fungsi. Trafik yang ditolak WAF tidak dihitung ke kuota transfer. Ada laporan komunitas bahwa memilih respons 429 di Hobby memunculkan ajakan upgrade, jadi aturan ini opsional **[VERIFIKASI]**. |
| 2. API NestJS | `@nestjs/throttler` dengan tracker kustom (lihat 8.2). | Lapisan utama. Berlaku juga untuk akses yang melewati Vercel. |
| 3. Anti-bot | Cloudflare Turnstile di registrasi dan newsletter, serta di login setelah 3 kali gagal. | Mencegah pendaftaran massal oleh bot. |
| 4. Batas aplikasi | Ukuran body maks 1 MB (upload gambar maks 2 MB), paginasi maks 50 item, `statement_timeout` 5 detik di Postgres. | Mencegah satu request mahal menghabiskan resource. |

### 8.2 Batas per endpoint (nilai awal, disetel setelah melihat log)

| Kelompok | Kunci | Batas |
|---|---|---|
| Global (semua endpoint) | IP klien | 120 request / menit |
| Login | IP + email | 5 percobaan gagal / 15 menit, lalu wajib Turnstile |
| Login | IP | 20 percobaan / 15 menit |
| Registrasi | IP | 5 / jam |
| Newsletter | IP | 3 / jam |
| Buat order / klaim gratis | pengguna | 10 / jam |
| Tandai progres materi | pengguna | 60 / menit |
| Endpoint admin | pengguna | 60 / menit |
| Webhook Midtrans | (tidak di-throttle per IP) | Diverifikasi `signature_key`, body maks 64 KB |
| `/health` | IP | 30 / menit |

- Respons melebihi batas: **HTTP 429** dengan header `Retry-After`, pesan Bahasa Indonesia ("Terlalu banyak percobaan. Coba lagi dalam X menit.").
- Pesan login gagal tetap generik, dan tidak membedakan "email tidak ada" dari "password salah".
- **Penyimpanan counter: memori proses** (satu instance). Konsekuensinya counter ter-reset saat redeploy atau saat API tidur. Ini dapat diterima untuk demo, karena API hanya tidur bila tidak ada trafik, sedangkan serangan yang sedang berlangsung justru membuat API tetap bangun dan counter tetap berjalan. Jalur upgrade bila instance lebih dari satu: Valkey/Redis bersama (Aiven punya free tier Valkey **[VERIFIKASI]**) atau tabel Postgres.

## 9. Model data

Skema lengkap ada di `apps/api/prisma/schema.prisma`. Diagram di bawah memuat relasi dan kolom penting saja.

```mermaid
erDiagram
    Role ||--o{ User : "dimiliki"
    Role ||--o{ RolePermission : ""
    Permission ||--o{ RolePermission : ""
    User ||--o{ Session : ""
    User ||--o{ Order : ""
    User ||--o{ Enrollment : ""
    User ||--o{ ItemProgress : ""
    User ||--o{ Attempt : ""
    User ||--o{ Certificate : ""
    User ||--o{ Review : ""
    User ||--o{ ConsentRecord : ""
    Instructor ||--o{ Course : ""
    Category ||--o{ Course : ""
    Course ||--o{ Module : ""
    Module ||--o{ Item : ""
    Course ||--o{ Item : "pretest, ujian akhir"
    Item ||--o| Assessment : ""
    Assessment ||--o{ Question : ""
    Question ||--o{ Option : ""
    Assessment ||--o{ Attempt : ""
    Attempt ||--o{ AttemptAnswer : ""
    Course ||--o{ Certificate : ""
    Course ||--o{ Order : ""
    Course ||--o{ Enrollment : ""
    Course ||--o{ CourseSlugHistory : ""
    Order ||--o{ Payment : ""
    Order ||--o| Enrollment : "menghasilkan"
    Item ||--o{ ItemProgress : ""

    User {
        uuid id
        string name
        string email UK
        string phone "opsional"
        string passwordHash
        uuid roleId
        bool isDemo
        datetime emailVerifiedAt "null di 1.0"
        datetime deletedAt
    }
    Role {
        uuid id
        string name UK
        bool isSystem "Siswa, Admin Master"
    }
    Course {
        uuid id
        string slug UK
        string title
        int price "rupiah"
        enum discountType "PERCENT NOMINAL null"
        int discountValue
        datetime promoEndsAt "opsional"
        enum status "DRAFT PUBLISHED ARCHIVED"
        bool isFeatured
        int featuredOrder
        string thumbnailPath
    }
    Item {
        uuid id
        enum type "VIDEO SUMMARY QUIZ PRETEST FINAL_EXAM"
        string videoId "video, rangkuman opsional"
        string documentPath "rangkuman, tidak pernah ke browser"
        int durationMinutes
        int position
        datetime deletedAt
    }
    Assessment {
        uuid id
        enum type "PRETEST QUIZ FINAL_EXAM"
        int passingScore "null untuk pretest"
    }
    Attempt {
        uuid id
        json questionIds
        int score
        bool passed
        datetime submittedAt
    }
    Certificate {
        uuid id
        string code UK
        datetime issuedAt
        datetime revokedAt
    }
    Order {
        uuid id
        string number UK
        int amount "harga efektif"
        enum status "PENDING PAID FAILED EXPIRED CANCELLED"
        enum provider "DUMMY MIDTRANS NONE"
        enum method "BCA_VA BNI_VA BRI_VA MANDIRI_BILL QRIS CARD FREE"
        json paymentInstructions
        datetime expiresAt
        datetime paidAt
    }
    Payment {
        uuid id
        string externalRef
        string method
        json rawNotification
    }
    Enrollment {
        uuid userId
        uuid courseId
        uuid orderId UK
    }
    ConsentRecord {
        uuid id
        enum type "TERMS_PRIVACY AGE NEWSLETTER"
        string documentVersion
        datetime grantedAt
        datetime withdrawnAt
    }
```

Tabel pendukung yang tidak digambar: `NewsletterSubscriber`, `AuditLog`, `Instructor` (dengan `userId` opsional, kosong di 1.0).

Constraint penting (bagian dari spesifikasi, bukan detail implementasi):
- `Enrollment (userId, courseId)` **unik**. Ini yang menjamin idempotensi pembayaran dan klaim gratis.
- Paling banyak satu `Order` berstatus `PENDING` per `(userId, courseId)` (partial unique index).
- `Course.slug` unik. Slug lama disimpan di `CourseSlugHistory` untuk redirect 301.
- Data pribadi pengguna yang dihapus dianonimkan (`deletedAt` diisi, nama/email/telepon diganti), baris order dan enrollment tetap ada.
- **Invarian identitas (PRD 4.7 v0.18):** nama, email, telepon, dan foto pengguna hanya ada di `User` (dan email newsletter di `NewsletterSubscriber`). Tabel lain, termasuk `Order`, `Payment`, dan `AuditLog`, hanya menyimpan ID. Snapshot di `Order` hanya berisi data kursus. Payload audit dan notifikasi yang disimpan tidak boleh memuat nama atau email. Dicek dengan test yang menganonimkan pengguna lalu mencari nama/email lamanya di seluruh tabel.

## 10. Pembayaran

### 10.1 Antarmuka

```ts
interface PaymentProvider {
  // VA, Mandiri Bill, QRIS: instruksi pembayaran. Kartu: token Snap.
  charge(order: Order): Promise<PaymentInstructions>;
  cancel(orderNumber: string): Promise<void>;              // best effort
  parseNotification(req: RawRequest): Promise<VerifiedNotification>; // lempar error bila tanda tangan salah
  fetchStatus(orderNumber: string): Promise<ProviderStatus>;
}
```

Provider dipilih lewat `PAYMENT_PROVIDER` (`dummy` di lokal dan CI, `midtrans` di demo publik). `DummyProvider` **tidak diaktifkan** di deployment publik. Aturan lengkap di `features/checkout.md`.

### 10.2 Alur Midtrans Sandbox (Core API, mengikuti Figma)

```mermaid
sequenceDiagram
    participant B as Browser
    participant N as Next.js
    participant A as NestJS
    participant M as Midtrans Sandbox
    B->>N: POST /api/orders {courseId, method: BCA_VA}
    N->>A: POST /orders
    A->>A: hitung harga efektif di server, buat Order PENDING (expiresAt +24 jam)
    A->>M: Core API /v2/charge (bank_transfer bca, gross_amount, placeholder pelanggan, custom_expiry 24 jam)
    M-->>A: va_numbers[0].va_number
    A-->>B: halaman Bayar: nomor VA + hitung mundur
    Note over B,M: Siswa membayar lewat simulator Sandbox Midtrans
    M->>A: POST /webhooks/midtrans (notifikasi)
    A->>A: verifikasi signature_key = SHA512(order_id + status_code + gross_amount + ServerKey)
    A->>M: cek ulang status (Status API)
    A->>A: transaksi DB: Order PENDING → PAID, buat Enrollment
    A-->>M: 200 OK
    B->>N: polling / "Cek Status Pembayaran" → tampilan Berhasil
```

- Metode: `bank_transfer` (BCA, BNI, BRI), `echannel` (Mandiri Bill: kode perusahaan + kode bayar), `qris` (gambar QR dari `actions`). Kartu memakai **Snap** dengan `enabled_payments: ["credit_card"]`, sehingga data kartu hanya diketik di halaman Midtrans (ADR-12).
- Ganti metode = batalkan transaksi lama di Midtrans + order lama `CANCELLED` + order baru, karena `order_id` Midtrans tidak bisa dipakai ulang untuk tagihan baru.
- Pemetaan status, idempotensi, dan penolakan notifikasi terlambat mengikuti `features/checkout.md` bagian 5.8.
- Data pelanggan yang dikirim ke Midtrans adalah **placeholder** (PRD mode demo), bukan nama/email pengguna.
- Notifikasi Midtrans bisa tiba saat API sedang tidur. Request itu membangunkan API. Bila timeout, Midtrans mengirim ulang **[VERIFIKASI kebijakan retry]**, dan pemrosesan yang idempoten membuat pengiriman ulang aman. Halaman selesai di browser tetap melakukan polling status order.

### 10.3 Kursus gratis

`POST /orders` dengan total server = 0 menjalankan satu transaksi DB: buat `Order` (`amount 0`, `provider NONE`, `PAID`) dan `Enrollment`. Tidak ada panggilan ke provider.

## 11. Job terjadwal

Job **tidak** dijalankan oleh cron di dalam proses API, karena API di Railway Free tidur saat idle. Workflow terjadwal di **GitHub Actions** (gratis untuk repo publik) memanggil `POST /internal/jobs/run-due` sekali sehari pukul 00.00 WIB, dengan header `JOBS_TRIGGER_SECRET`. Request itu membangunkan API, menjalankan semua job yang sudah jatuh tempo, lalu API boleh tidur lagi. Tabel `JobRun` mencatat kapan tiap job terakhir sukses, sehingga job yang terlewat (misalnya karena kredit habis) dikejar pada pemicu berikutnya.

| Job | Jatuh tempo | Isi |
|---|---|---|
| `expire-orders` | harian | `PENDING` dengan `expiresAt` lewat → `EXPIRED` (pembersihan massal). **Kebenaran status tidak bergantung pada job ini**: setiap pembacaan dan transisi order memperlakukan `PENDING` yang sudah lewat `expiresAt` sebagai `EXPIRED`, jadi order kedaluwarsa tidak pernah memberi akses walau job terlambat. |
| `reset-demo` | harian | Batalkan order `PENDING` milik akun `isDemo`, arsipkan semua order demo (`Order.demoArchivedAt`) dan percobaan penilaian yang sudah dikirim, cabut sertifikat demo, hapus enrollment, progres, percobaan yang belum dikirim, dan sesi akun demo, perbarui `promoEndsAt` kursus seed agar promo contoh tetap aktif, lalu jalankan seed demo. Tidak ada order, percobaan terkirim, atau sertifikat yang dihapus. |
| `retention-cleanup` | harian | Hapus sesi kedaluwarsa, hapus email newsletter yang sudah berhenti berlangganan, dan selesaikan anonimisasi akun yang dihapus (misalnya foto di Vercel Blob yang gagal dihapus sebelumnya). **Tidak** menghapus order, payment, audit log, atau bukti persetujuan. |

Jadwal GitHub Actions bisa tertunda beberapa menit sampai jam pada saat sibuk. Ini dapat diterima karena semua job bersifat pembersihan dan idempoten.

Semua job memakai **Postgres advisory lock**, sehingga aman bila suatu saat ada lebih dari satu instance.

## 12. Rendering dan SEO

- Halaman publik (`/`, `/kategori/[slug]`, `/kursus/[slug]`, halaman legal) adalah Server Components dengan **ISR**: data di-cache dan diperbarui tiap 5 menit.
- Pengambilan data dari API saat revalidasi diberi timeout. Bila API sedang bangun atau berhenti (kredit habis), Next.js tetap menyajikan versi cache terakhir alih-alih halaman error.
- Saat Admin mempublikasikan atau mengubah kursus, API memanggil endpoint `/api/revalidate` di Next.js (dengan `REVALIDATE_SECRET`) untuk memperbarui cache saat itu juga.
- `app/sitemap.ts` dan `app/robots.ts` membaca `SITE_URL`. Metadata dan JSON-LD (`Course`, `BreadcrumbList`, `Organization`) dibuat per halaman.
- `/admin`, `/kelas-saya`, `/checkout/*`, `/transaksi/*` diberi `noindex` dan tidak masuk sitemap.

## 13. Media

- **Video:** YouTube unlisted. API hanya menyimpan `videoId` hasil ekstraksi dari tautan yang divalidasi. Embed `youtube-nocookie.com`, `rel=0`, dengan IFrame Player API untuk menandai materi selesai.
- **Dokumen rangkuman (PDF):** divalidasi isinya, maks 10 MB, disimpan di Vercel Blob dengan path acak 128-bit. Path tidak pernah dikirim ke browser. Siswa mengunduh lewat `GET /learn/items/:id/document`, yang memeriksa enrollment lalu meneruskan isi file dari Blob (`features/learning.md` LRN-R23). Konsekuensinya unduhan memakai transfer Railway, sehingga diberi rate limit.
- **Sertifikat (PDF):** dibuat di API saat diunduh, tidak disimpan (ADR-13). Memakai `pdf-lib` dengan font Lato 2.0 yang disematkan (lisensi Open Font License, `ui-spec.md` bagian 3), template A4 lanskap mengikuti Figma 4.12. Isi dan aturan di `features/assessment.md` bagian 5.
- **Gambar (thumbnail, foto instruktur, avatar) di Vercel Blob (ADR-07):**
  - Upload: Admin → BFF → API (multipart). API memeriksa ukuran (maks 2 MB) dan **isi file** (magic bytes), bukan hanya ekstensi. Tipe yang diterima: JPEG, PNG, WebP.
  - API memproses dengan sharp: **menghapus metadata EXIF** (bisa memuat lokasi GPS atau data perangkat), mengubah ke WebP, dan membuat ukuran tetap (thumbnail kursus 400 px dan 800 px, foto instruktur/avatar 128 px dan 256 px).
  - Hasil diunggah dengan `put()` memakai nama acak, akses publik, dan cache jangka panjang. DB menyimpan path Blob, bukan file.
  - Saat gambar diganti atau kursus dihapus, file lama dihapus dengan `del()` agar kuota 1 GB tidak terbuang.
  - Frontend memakai `next/image` dengan `unoptimized` untuk gambar Blob, karena gambar sudah dioptimasi saat upload. Ini menghindari pemakaian kuota optimasi gambar Vercel.
  - Bila kuota Blob habis, UI menampilkan gambar placeholder alih-alih gambar rusak.
  - Gambar seed (dari prototipe) diunggah oleh skrip seed lewat jalur yang sama. Lisensi foto seed dicek dulu (prototipe memakai foto Pexels).

## 14. Keamanan lain

- Header keamanan dari Next.js: `Content-Security-Policy` (mengizinkan YouTube nocookie, Snap Midtrans, Turnstile, dan domain gambar Vercel Blob), `X-Frame-Options`, `Referrer-Policy`, HSTS.
- Rahasia hanya di environment variable Vercel dan Railway. Repo memuat `.env.example` tanpa nilai asli.
- Log JSON terstruktur (pino) dengan request ID. **Dilarang mencatat** password, token sesi, Server Key, atau isi body yang memuat data pribadi.
- Akses Admin ke data pribadi, perubahan role, dan penghapusan akun tercatat di `AuditLog` (PRD 4.7 Pasal 31).

## 15. Environment variable

| Variabel | Dipakai di | Keterangan |
|---|---|---|
| `SITE_URL` | web, api | URL publik frontend (subdomain Vercel). |
| `API_INTERNAL_URL` | web | URL API di Railway. |
| `INTERNAL_API_KEY` | web, api | Rahasia bersama BFF → API. |
| `REVALIDATE_SECRET` | web, api | Untuk revalidasi ISR on-demand. |
| `DATABASE_URL` | api | Aiven, dengan `sslmode=require&connection_limit=5`. |
| `PAYMENT_PROVIDER` | api | `dummy` atau `midtrans`. |
| `MIDTRANS_SERVER_KEY`, `MIDTRANS_IS_PRODUCTION=false` | api | Kunci Sandbox saja. |
| `NEXT_PUBLIC_MIDTRANS_CLIENT_KEY` | web | Client key Sandbox (boleh publik). |
| `DUMMY_WEBHOOK_SECRET` | api | Hanya lokal dan CI. |
| `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | web, api | |
| `BLOB_READ_WRITE_TOKEN` | api | Token tulis Vercel Blob. Hanya di Railway, tidak pernah di frontend. |
| `DEMO_MODE` | web, api | Menampilkan tombol akun demo dan banner. |
| `JOBS_TRIGGER_SECRET` | api, GitHub Actions secret | Rahasia untuk memicu `/internal/jobs/run-due`. |
| `TZ=Asia/Jakarta` | api | Tanggal dan jatuh tempo job dalam WIB. |

## 16. Pengujian dan CI

- **Unit:** perhitungan harga, transisi status order, pemetaan notifikasi Midtrans, pengecekan permission.
- **Integrasi (API + Postgres):** Postgres dijalankan sebagai service container di GitHub Actions. Mencakup idempotensi webhook, constraint unik enrollment, rate limit login, RBAC.
- **E2E (Playwright):** alur di PRD bagian 8 memakai `DummyProvider`. Termasuk satu test yang memastikan HTML halaman detail kursus memuat judul kursus tanpa JavaScript (syarat SEO).
- Pipeline: lint (termasuk aturan batas dependensi) → typecheck → unit → integrasi → isolated build per app (`turbo prune`) → contract check OpenAPI → e2e. Job dijalankan per app dengan filter path, sehingga perubahan yang hanya menyentuh `web` tidak menjalankan pipeline `api`, kecuali `packages/*` ikut berubah. Deploy otomatis dari `main`: Vercel lewat integrasi Git, Railway lewat integrasi GitHub (menjalankan `prisma migrate deploy` sebelum start).

## 17. Keputusan arsitektur (ADR ringkas)

| ID | Keputusan | Alternatif yang ditolak | Alasan |
|---|---|---|---|
| ADR-01 | Next.js App Router untuk frontend | Vite + React SPA | SEO wajib butuh render server. |
| ADR-02 | NestJS terpisah di **Railway Free** ($0, tanpa kartu, App Sleeping) | NestJS sebagai fungsi serverless di Vercel; Railway Hobby sejak awal | Tanpa biaya dan tanpa risiko tagihan. Konsekuensinya cold start dan kredit $1/bulan, yang diterima untuk demo. Railway Hobby ($5, dengan hard limit) menjadi jalur upgrade bila kredit tidak cukup. |
| ADR-03 | PostgreSQL di Aiven Free | Supabase, Neon, Postgres di Railway | Pilihan pemilik, tanpa kartu, tanpa risiko tagihan. **Jalur cadangan** bila region Aiven terlalu jauh atau sering mati: Aiven Developer ($5/bulan, tidak dimatikan saat tidak aktif), atau Postgres di Railway (region sama dengan API, tetapi ikut menghabiskan kredit $1 di paket Free, jadi realistis hanya bila sudah di Hobby). |
| ADR-04 | Pola BFF: browser hanya ke Next.js | Browser memanggil API Railway langsung dengan CORS | Cookie lintas situs dibatasi browser. BFF juga memungkinkan API menolak trafik langsung dan memercayai IP klien. |
| ADR-05 | Sesi opaque di DB | JWT access + refresh token | Revokasi seketika (logout, nonaktif, reset demo, perubahan role), lebih sederhana. |
| ADR-06 | Rate limit di memori proses | Redis/Valkey | Satu instance sudah cukup, tanpa layanan tambahan. Upgrade bila skala naik. |
| ADR-07 | Penyimpanan gambar: **Vercel Blob (Hobby)**, gambar diproses sharp di API | Cloudinary Free, Cloudflare R2, ImageKit Free | Kriteria: tanpa kartu dan tidak bisa menagih otomatis. Vercel Blob memenuhi keduanya, batas dan perilaku saat melewati batas **terkonfirmasi di dokumentasi resmi**, tidak menambah vendor baru (satu pihak ketiga lebih sedikit di Kebijakan Privasi), dan 1 GB cukup untuk ribuan gambar WebP. Cloudinary (25 kredit, tanpa kartu, tanpa tagihan lebih) menjadi **cadangan** bila butuh transformasi gambar dinamis. R2 ditolak karena dilaporkan meminta metode bayar dan menagih per pemakaian di atas free tier. ImageKit ditolak karena angka storage gratisnya tidak konsisten antar sumber dan paket berikutnya pay-as-you-go. |
| ADR-08 | Cloudflare Turnstile untuk anti-bot | reCAPTCHA, tanpa captcha | Gratis, ramah privasi, tanpa teka-teki gambar. |
| ADR-11 | Git workflow: `main` hanya untuk rilis produksi, integrasi di `develop`, branch `feature/*`/`fix/*`/`hotfix/*` (rincian di `CONTRIBUTING.md`) | GitHub Flow (semua merge langsung ke `main` yang selalu ter-deploy) | Pemisahan rilis dari integrasi diminta pemilik proyek. Konsekuensi yang diterima: tidak ada staging API karena keterbatasan paket gratis, sehingga keamanan rilis bergantung pada CI dan aturan kompatibilitas ke belakang. |
| ADR-12 | Checkout mengikuti Figma memakai **Midtrans Core API** untuk VA BCA/BNI/BRI, Mandiri Bill, dan QRIS; **Snap khusus kartu** | Snap untuk semua metode; Core API termasuk kartu | Core API memungkinkan halaman Bayar sendiri sesuai Figma (nomor VA, hitung mundur, tata cara). Dana, OVO, dan LinkAja tidak terdokumentasi di Core API, jadi digantikan QRIS. Kartu lewat Core API mengharuskan data kartu diketik di halaman kita, sehingga kartu tetap lewat Snap. |
| ADR-13 | Sertifikat PDF dibuat saat diunduh, tidak disimpan | Membuat dan menyimpan PDF saat terbit | Tidak memakai kuota Vercel Blob, nama selalu mengikuti data `User` terkini (sejalan dengan invarian identitas), dan sertifikat yang dicabut otomatis tidak bisa diunduh. Biaya CPU dibatasi rate limit. |
| ADR-10 | Satu repo (monorepo) dengan batas antar app yang dipaksa CI | Dua repo terpisah sejak awal | Untuk proyek satu orang, monorepo membuat perubahan lintas web/API dan kontrak bersama berada dalam satu commit dan satu review. Risiko utama monorepo (app saling terikat) ditutup oleh aturan di bagian 4.1 dan job CI isolated build, sehingga pemisahan ke dua repo tetap mungkin tanpa menulis ulang kode. |
| ADR-09 | Job dipicu GitHub Actions lewat endpoint, ditambah status order yang dievaluasi saat dibaca | Cron di dalam proses (`@nestjs/schedule`); Vercel Cron | Cron di dalam proses tidak berjalan saat API tidur dan justru mencegahnya tidur. GitHub Actions gratis untuk repo publik dan sekaligus menjadi dokumentasi jadwal di repo. Kebenaran data (order kedaluwarsa) tidak bergantung pada ketepatan jadwal. |

## 18. Risiko dan pertanyaan terbuka

| Risiko | Mitigasi |
|---|---|
| Aiven free dimatikan saat demo dibuka | Health check berkala, monitor uptime, jalur cadangan ADR-03. |
| Region Aiven free tidak bisa dipilih atau jauh | Cek saat membuat layanan. ISR menutupi halaman publik. Jalur cadangan ADR-03. |
| Kredit Railway $1 habis karena serangan atau API tidak bisa tidur | Rate limiting berlapis, Turnstile, tidak ada trafik keluar periodik, halaman "Demo sedang tidak tersedia". Berhenti lebih baik daripada ditagih. |
| `X-Internal-Key` bocor | Simpan hanya di environment variable, rotasi bila dicurigai bocor. |
| Perbedaan region membuat data tersimpan di luar Singapura | Lokasi akhir dicatat dan diungkap di Kebijakan Privasi (PRD 4.7). |

| Kuota Vercel Blob habis, gambar tidak tampil sampai 30 hari | Gambar dioptimasi dan dihapus saat diganti, cache CDN panjang, placeholder di UI. Jalur cadangan: Cloudinary Free. |
| Token Blob bocor sehingga pihak lain bisa mengunggah | Token hanya di environment variable API, rotasi bila dicurigai bocor. |

Pertanyaan terbuka:
1. Region aktual Aiven, Railway, fungsi Vercel, dan Vercel Blob, dicek saat setup.
