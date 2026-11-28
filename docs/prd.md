# PRD: videobelajar

| | |
|---|---|
| Status | Draft v0.20 |
| Terakhir diubah | 2026-11-28 |
| Pemilik | Alvin Reihans |
| Dokumen turunan | `architecture.md`, `ui-spec.md`, `features/*.md` |

> Tanda **[ASUMSI]** = keputusan sementara dari Claude, perlu dikonfirmasi. Daftar lengkap ada di bagian 10.

**Riwayat perubahan**
- v0.20: Font **Lato** untuk semua teks. Warna teks dan tombol memakai **varian lebih gelap** agar lolos WCAG AA (`ui-spec.md` bagian 7). Ekspor layar Figma disimpan di `docs/assets/figma/`. Reset kata sandi lewat email (US-AUTH-03) dipindah ke backlog bersama verifikasi email. Ditambah ubah kata sandi saat login (US-AUTH-08). Semua spesifikasi fitur selesai.
- v0.19: **Disesuaikan dengan desain Figma** (dibaca langsung). Masuk 1.0: **pretest, kuis per modul, ujian akhir, sertifikat** (bagian 4.8), **rangkuman dengan dokumen PDF**, kelas terkait, filter dan urutan katalog. Kurikulum menjadi modul berisi item. Checkout mengikuti alur Figma (pilih metode → bayar → selesai) dengan **Midtrans Core API** untuk Virtual Account BCA/BNI/BRI, Mandiri Bill, dan QRIS, serta Snap khusus kartu. Diskon bisa persen atau nominal, dengan batas waktu opsional. Satu instruktur per kursus. Tanpa biaya admin. Format harga Rupiah lengkap.
- v0.18: **Catatan disimpan permanen, identitas tidak.** Order dan payment semua status, audit log, dan bukti persetujuan disimpan permanen, termasuk setelah akun dihapus. Penghapusan akun hanya menganonimkan data identitas di baris `User`. Invarian: data identitas hanya ada di `User`. Order akun demo diarsipkan, bukan dihapus.
- v0.17: Admin Demo menjadi **role sistem** terkunci. Akun admin dibuat dengan menetapkan role ke akun terdaftar. Siswa tidak memiliki permission (akses berbasis kepemilikan). Katalog permission di `features/rbac.md`.
- v0.16: Backend memakai **Railway Free** ($0, tanpa kartu), bukan Hobby. Gambar di Vercel Blob. Seluruh stack $0.
- v0.15: Database berganti dari Supabase ke **Aiven PostgreSQL**. Hosting dikunci (Vercel Hobby, Railway Hobby, Aiven Free) tanpa risiko tagihan tak terbatas. Rate limiting berlapis dan Turnstile. Reset akun demo 24 jam dikunci. Dokumen `architecture.md` dibuat.
- v0.14: Ditambah **akun demo** (US-AUTH-07). Dikunci: nomor HP opsional, pengguna minimal 18 tahun, pengendali data perorangan dengan email kontak khusus, tabel retensi, region Singapura, dan keputusan PSE.
- v0.13: **Mode demo**: fitur tetap penuh, peringatan "aplikasi demo, jangan gunakan data asli" di login dan registrasi, pernyataan demo di checkbox persetujuan dan dokumen legal. Pelepasan tanggung jawab total tidak dipakai karena tidak sah secara hukum.
- v0.12: Rujukan UU PDP di bagian 4.7 dicocokkan dengan teks pasal: batas 3×24 jam untuk permintaan akses (Pasal 32), isi dan titik hitung pemberitahuan kebocoran (Pasal 46), syarat persetujuan (Pasal 20, 22, 23), rekam pemrosesan (Pasal 31), pemberitahuan penghapusan (Pasal 45), status data anak (Pasal 4, 25).
- v0.11: Ditambah bagian **4.7 Kepatuhan dan pelindungan data pribadi** (mengacu UU 27/2022 PDP dan Permenkominfo 5/2020), persetujuan eksplisit di registrasi dan newsletter, entitas `ConsentRecord`. Dikunci: domain produksi memakai subdomain gratis Vercel (`SITE_URL`), satu pengguna satu role.
- v0.10: Hak akses Admin menjadi **RBAC dinamis** dengan **Admin Master** sebagai pengelola role (bagian 4.5.1, US-RBAC-*). Dikunci: bahasa tunggal Indonesia, harga/promo ditentukan Admin, tidak ada kebutuhan branding di luar Figma.
- v0.9: `DummyProvider` disederhanakan menjadi satu metode generik. Variasi metode bayar diserahkan ke Midtrans Sandbox. Asumsi pembayaran terakhir dihapus.
- v0.8: Sumber video dikunci ke **YouTube (unlisted)**, Google Drive tidak dipakai. Penyimpanan `videoProvider` + `videoId`, penandaan materi selesai otomatis.
- v0.7: **Midtrans Sandbox** masuk 1.0 (US-PAY-08, P1) berdampingan dengan `DummyProvider`. Kursus gratis tetap melalui checkout dan menghasilkan order Rp 0 + bukti pembelian, tanpa gateway (US-PAY-09, US-PAY-07).
- v0.6: Masa berlaku order `PENDING` ditetapkan **24 jam**.
- v0.5: Kursus tidak lagi gratis. Ditambah alur **checkout dengan pembayaran dummy/simulasi** (bagian 4.4), entitas `Order`/`Payment`, dan story US-PAY-*. Pembayaran sungguhan tetap di luar scope 1.0.
- v0.4: Urutan default katalog diganti dari "promo dulu" menjadi unggulan → terpopuler → rating → terbaru. Ditambah `isFeatured`/`featuredOrder`.
- v0.3: Verifikasi email dikonfirmasi **tidak wajib di 1.0**, dicatat sebagai peningkatan terencana (US-AUTH-06, P2).
- v0.2: Role disederhanakan menjadi **Siswa** dan **Admin**. Instruktur bukan role, hanya data profil yang dikelola Admin. SEO ditetapkan sebagai kebutuhan wajib.
- v0.1: Draf awal.

## 1. Ringkasan

videobelajar adalah platform video pembelajaran interaktif berbahasa Indonesia. Siswa menjelajahi katalog kursus per kategori, belajar lewat video dan rangkuman, menguji pemahaman lewat pretest, kuis, dan ujian akhir, lalu memperoleh sertifikat. Admin membuat dan mengelola seluruh konten (kursus, kurikulum, soal, profil instruktur, kategori) lewat CMS.

Saat ini sudah ada prototipe statis (HTML + Tailwind CDN + JS vanilla): landing page, katalog 8 kursus dengan filter kategori, halaman login/register, dan form newsletter. Data kursus di-hardcode, dan login hanya memanipulasi `sessionStorage`. PRD ini mendefinisikan versi 1.0 yang memakai backend sungguhan, role, dan CMS.

## 2. Tujuan dan non-tujuan

### Tujuan v1.0
1. Katalog kursus dinamis dari database, bukan array hardcode.
2. Autentikasi nyata dengan role **Siswa** dan **Admin**, di mana hak akses Admin diatur dinamis lewat RBAC (bagian 4.5.1).
3. Siswa bisa membeli kursus lewat alur checkout dengan **pembayaran simulasi**, lalu menonton materinya, progres tersimpan.
4. Admin bisa mengelola seluruh konten lewat CMS tanpa menyentuh database.
5. Halaman publik **ramah SEO**, sehingga kursus bisa ditemukan lewat mesin pencari.
6. Tampilan setia pada desain Figma VideoBelajar 1.0 (rincian di `ui-spec.md`).
7. Siswa menguji pemahaman lewat pretest, kuis, dan ujian akhir, dan memperoleh sertifikat saat lulus.

### Non-tujuan (v1.0)
- **Pembayaran dengan uang nyata**: Midtrans Production, refund, voucher/kupon, pajak, invoice/faktur resmi. v1.0 hanya memakai **Midtrans Sandbox** dan penyedia dummy (bagian 4.4).
- **Akun atau login untuk instruktur**, serta fitur marketplace (instruktur upload kursus sendiri, payout, review kursus oleh instruktur).
- Forum diskusi, live class. (Pretest, kuis, ujian akhir, sertifikat, dan rangkuman masuk 1.0 sejak v0.19.)
- Jenis soal selain pilihan ganda satu jawaban, batas waktu pengerjaan, dan pengacakan soal.
- Lebih dari satu instruktur per kursus (desain Figma menampilkan dua, diputuskan satu, v0.19).
- Aplikasi mobile native (web responsif sudah cukup).
- Multi-bahasa (hanya Bahasa Indonesia).
- Rekomendasi berbasis AI.

## 3. Pengguna dan role

| Role | Siapa | Kebutuhan utama |
|---|---|---|
| **Pengunjung** (tanpa akun) | Calon siswa | Melihat katalog dan detail kursus, mendaftar newsletter |
| **Siswa** | Pembelajar | Menemukan kursus, membeli, belajar, mengerjakan kuis dan ujian, melacak progres, memperoleh sertifikat |
| **Admin** | Tim internal | Mengelola konten dan operasional sesuai **hak akses** yang diberikan role-nya (lihat RBAC di 4.5.1). **Admin Master** memiliki semua hak akses |

- Ada dua kelompok akun: siswa dan admin. Siswa memakai role sistem tetap. Admin memakai role yang **dinamis** (kumpulan permission yang diatur Admin Master).
- Registrasi publik selalu menghasilkan **Siswa**. **Admin Master** pertama dibuat lewat seed. Admin lain dibuat dengan **menetapkan role admin ke akun yang sudah terdaftar**, dan hanya Admin Master yang bisa melakukannya serta mengelola role (rincian di `features/rbac.md`).
- **Instruktur** adalah *entitas konten*, bukan pengguna. Admin mengisi nama, jabatan, bio, dan foto instruktur, lalu menautkannya ke kursus.

## 4. Kebutuhan fungsional

Setiap story punya ID dan acceptance criteria (AC) tingkat tinggi. Detail alur, validasi, dan error case ditulis di `docs/features/*.md`.
Prioritas: **P0** wajib untuk rilis 1.0, **P1** sebaiknya ada, **P2** setelah 1.0.

### 4.1 Autentikasi dan akun

| ID | Story | Prioritas |
|---|---|---|
| US-AUTH-01 | Sebagai pengunjung, saya bisa mendaftar dengan nama, email, nomor HP, dan password agar punya akun. | P0 |
| US-AUTH-02 | Sebagai pengguna, saya bisa login dan logout dengan aman. | P0 |
| US-AUTH-03 | Sebagai pengguna, saya bisa reset password lewat email. | P2 (backlog, v0.20: butuh layanan email, dan pengguna demo dianjurkan memakai email rekaan) |
| US-AUTH-04 | Sebagai pengguna, saya bisa mengubah profil dan foto saya. | P1 |
| US-AUTH-08 | Sebagai pengguna yang sudah login, saya bisa mengubah kata sandi saya. | P1 |
| US-AUTH-05 | Sebagai pengunjung, saya bisa login dengan Google. | P2 |
| US-AUTH-06 | Sebagai pengguna, saya memverifikasi email saya lewat tautan yang dikirim saat registrasi, agar akun saya terbukti milik saya. | P2 (terencana) |
| US-AUTH-07 | Sebagai pengunjung (misalnya reviewer portofolio), saya masuk dengan **akun demo** siap pakai (Siswa Demo atau Admin Demo) tanpa registrasi. | P0 |

AC US-AUTH-01:
- Email unik. Email yang sudah terdaftar menampilkan pesan error yang jelas, tanpa membocorkan data lain.
- Password minimal 8 karakter dan harus sama dengan konfirmasi password.
- Nomor HP **opsional** dan memakai kode negara (pilihan seperti di form register sekarang). Di 1.0 tidak ada fitur yang memakainya, sehingga mewajibkannya bertentangan dengan prinsip pengumpulan data terbatas (UU PDP Pasal 16 ayat 2a).
- Registrasi memuat pernyataan "Saya berusia minimal 18 tahun" (checkbox wajib). Tanggal lahir tidak diminta.
- Registrasi memuat checkbox persetujuan terhadap Ketentuan Layanan dan Kebijakan Privasi, termasuk pernyataan bahwa pengguna memahami ini aplikasi demo dan tidak memasukkan data asli. Checkbox **tidak tercentang secara bawaan** dan tidak digabung dengan persetujuan newsletter. Pendaftaran ditolak bila tidak dicentang. Persetujuan dicatat (lihat 4.7).
- Halaman login dan registrasi menampilkan peringatan mode demo (lihat 4.7).
- Setelah berhasil, pengguna diarahkan ke halaman login. Verifikasi email **tidak wajib di 1.0** (keputusan; peningkatan terencana ada di US-AUTH-06).

AC US-AUTH-07 (akun demo):
- Halaman login menampilkan tombol "Masuk sebagai Siswa Demo" dan "Masuk sebagai Admin Demo", beserta kredensialnya. Fitur ini aktif lewat environment variable `DEMO_MODE`, sehingga bisa dimatikan bila aplikasi kelak komersial.
- Akun demo ditandai `User.isDemo`. Akun demo tidak bisa mengubah email, password, atau profil, dan tidak bisa dihapus.
- **Siswa Demo** sudah memiliki 1–2 kursus (salah satunya dengan progres sebagian) agar "Kelas Saya" langsung terisi. Siswa Demo tetap bisa mencoba checkout dan pembayaran simulasi.
- **Admin Demo** memakai **role sistem** "Admin Demo" yang terkunci dan **hanya-baca** (tidak bisa diubah lewat UI, agar tidak bisa diberi permission berbahaya secara tidak sengaja): bisa melihat CMS, daftar role, dan statistik agregat, tetapi tidak bisa membuat, mengubah, menghapus, atau mempublikasikan apa pun. Ini mencegah vandalisme pada katalog publik.
- Admin Demo **tidak mendapat permission apa pun yang membuka data pribadi pengguna lain** (daftar pengguna, ekspor newsletter, detail transaksi beridentitas, bukti persetujuan). Kredensialnya publik, sehingga akses semacam itu sama dengan membocorkan data.
- Karena akun demo dipakai bersama, data milik akun demo (order, enrollment, progres) di-reset ke kondisi seed lewat job terjadwal **setiap 24 jam** (keputusan v0.15). Order akun demo **tidak dihapus** (v0.18): order yang masih `PENDING` dibatalkan, lalu semua order demo diarsipkan, yaitu disembunyikan dari riwayat akun demo tetapi tetap tercatat untuk admin dan statistik. Enrollment, progres, dan sesi akun demo dihapus agar kondisi seed bisa dipulihkan.
- Login akun demo tetap terkena rate limiting.

AC US-AUTH-06 (untuk rilis setelah 1.0):
- Registrasi mengirim email berisi tautan verifikasi sekali pakai dengan masa berlaku terbatas (contoh 24 jam), dan ada tombol kirim ulang dengan rate limit.
- Kolom `User.emailVerifiedAt` (nullable) disiapkan sejak skema awal agar penambahan fitur ini tidak butuh migrasi besar. Di 1.0 kolom ini tidak dipakai untuk membatasi akses.
- Kebijakan setelah fitur aktif (belum diputuskan): apakah akun belum-terverifikasi boleh login, atau hanya dibatasi untuk aksi tertentu seperti mendaftar kelas.
- Pengguna lama (sebelum fitur aktif) ditangani lewat email pengingat, bukan dikunci keluar.
- Membutuhkan layanan pengiriman email transaksional (contoh Resend atau Postmark), yang sekaligus dipakai untuk reset password (US-AUTH-03).

AC US-AUTH-02:
- Kredensial salah menampilkan satu pesan generik ("Email atau password salah").
- Sesi bertahan setelah refresh halaman, dan berakhir saat logout.
- Menu header berubah sesuai status login dan role.

### 4.2 Katalog dan penemuan (publik)

| ID | Story | Prioritas |
|---|---|---|
| US-CAT-01 | Sebagai pengunjung, saya melihat daftar kursus terpublikasi di landing page. | P0 |
| US-CAT-02 | Sebagai pengunjung, saya memfilter kursus per kategori. | P0 |
| US-CAT-03 | Sebagai pengunjung, saya membuka halaman detail kursus (deskripsi, kurikulum, instruktur, rating). | P0 |
| US-CAT-04 | Sebagai pengunjung, saya mencari kursus berdasarkan kata kunci. | P1 |
| US-CAT-05 | Sebagai pengunjung, saya memfilter kursus berdasarkan bidang studi, harga, dan durasi, serta mengurutkannya (harga, judul, rating), sesuai halaman Semua Produk di Figma. | P1 |
| US-CAT-06 | Sebagai pengunjung, saya melihat kelas terkait di halaman detail kursus. | P1 |

AC US-CAT-01/02:
- Hanya kursus berstatus `PUBLISHED` yang tampil.
- Urutan default (tie-breaker berurutan): **unggulan** (`isFeatured`, diurutkan `featuredOrder` yang diatur Admin) → **terpopuler** (jumlah siswa terdaftar, turun) → **rating** (turun) → **terbaru** (`createdAt`, turun) → `id` (agar urutan deterministik dan paginasi stabil). Status promo **tidak** mempengaruhi urutan. Promo hanya tampil sebagai badge dan harga coret. Ini mengubah perilaku prototipe, yang mengurutkan kursus promo lebih dulu.
- Kartu menampilkan (Figma): gambar, judul, deskripsi singkat, instruktur + jabatan, rating dan jumlah ulasan, harga. Saat diskon aktif: harga asli dicoret, harga efektif, dan persentase diskon (`features/catalog.md` bagian 3).
- Filter kategori tanpa hasil menampilkan state kosong ("Tidak ada kursus ditemukan").
- Daftar dimuat dengan paginasi atau load-more, bukan seluruh data sekaligus.
- Kategori punya URL sendiri yang bisa diindeks (contoh `/kategori/desain`), bukan hanya state di sisi klien.

AC US-CAT-03:
- Setiap kursus punya URL stabil berbasis slug (contoh `/kursus/figma-ui-design-bootcamp`).
- Memenuhi kebutuhan SEO di bagian 6.

### 4.3 Belajar (Siswa)

| ID | Story | Prioritas |
|---|---|---|
| US-STU-01 | Sebagai siswa, saya bisa membeli kursus lewat checkout (pembayaran simulasi, lihat 4.4) agar terdaftar di kursus tersebut. | P0 |
| US-STU-02 | Sebagai siswa, saya melihat "Kelas Saya" berisi kursus yang saya ikuti beserta progres. | P0 |
| US-STU-03 | Sebagai siswa, saya mengikuti item kurikulum per modul (video, rangkuman, kuis), dan item yang selesai ditandai. | P0 |
| US-DOC-01 | Sebagai siswa, saya mengunduh dokumen rangkuman modul (PDF). | P0 |
| US-STU-04 | Sebagai siswa, video melanjutkan dari posisi terakhir saya. | P2 |
| US-STU-05 | Sebagai siswa, saya memberi rating dan ulasan setelah mengikuti kursus. | P1 |

AC US-STU-01:
- Enrollment dibuat **hanya** ketika order kursus tersebut berstatus `PAID` (lihat 4.4). Tidak ada jalur pendaftaran lain bagi siswa.
- Siswa tidak bisa membeli kursus yang sudah dimilikinya. Tombol berubah menjadi "Lanjut Belajar".
- Pengunjung yang menekan "Beli Kelas" diarahkan login, lalu kembali ke checkout kursus tersebut.

AC US-STU-03:
- Hanya siswa yang memiliki enrollment aktif (hasil order `PAID`) dan Admin yang berhak mengelola konten yang bisa mengakses isi kursus.
- Kurikulum terdiri dari **modul** berisi **item** (video, rangkuman, kuis), ditambah pretest di awal dan ujian akhir di akhir (`features/learning.md`).
- Progres kursus = item selesai / total item (termasuk penilaian), ditampilkan dalam persen dan "X / Y Modul Terselesaikan".
- Video ditandai selesai otomatis ketika diputar sampai akhir (lewat YouTube IFrame Player API), dan siswa juga bisa menandainya manual.

### 4.4 Checkout dan pembayaran (simulasi)

Pembayaran di 1.0 **tidak memakai uang nyata**. Ada dua penyedia di balik antarmuka `PaymentProvider`: `DummyProvider` (buatan sendiri) dan `MidtransProvider` yang terhubung ke **Midtrans Sandbox**. Aplikasi **tidak pernah memproses atau menyimpan nomor kartu sungguhan**. Tujuannya mendemonstrasikan alur transaksi end-to-end (order, status pembayaran, webhook, pemberian akses) yang kelak bisa dipindah ke Midtrans Production tanpa mengubah logika bisnis. Kursus gratis memakai jalur tersendiri tanpa gateway (US-PAY-09).

| ID | Story | Prioritas |
|---|---|---|
| US-PAY-01 | Sebagai siswa, saya menekan "Beli Sekarang" dan melihat halaman checkout berisi pilihan metode dan ringkasan pesanan (harga asli, diskon, total). | P0 |
| US-PAY-02 | Sebagai siswa, saya memilih metode bayar (Virtual Account BCA/BNI/BRI, Mandiri Bill, QRIS, atau kartu) dan membuat order. | P0 |
| US-PAY-03 | Sebagai siswa, saya melihat instruksi pembayaran (nomor VA, kode bayar Mandiri, atau kode QR) dengan hitung mundur batas waktu, tata cara pembayaran, dan tombol cek status. Di `DummyProvider`, instruksinya palsu dan hasil pembayaran bisa dipilih: berhasil, gagal, atau kedaluwarsa. | P0 |
| US-PAY-10 | Sebagai siswa, saya mengganti metode pembayaran untuk pesanan yang belum dibayar. | P1 |
| US-PAY-04 | Sebagai siswa, setelah pembayaran berhasil saya otomatis terdaftar dan diarahkan ke kursus. Jika gagal, saya bisa mencoba lagi. | P0 |
| US-PAY-05 | Sebagai siswa, saya melihat Riwayat Transaksi (nomor order, kursus, total, status, tanggal). | P1 |
| US-PAY-06 | Sebagai siswa, saya bisa membatalkan order yang masih `PENDING`. | P1 |
| US-PAY-07 | Sebagai siswa, saya membuka bukti pembelian per order (nomor order, tanggal, kursus, total atau "Gratis", metode, status) yang bisa dicetak. | P1 |
| US-PAY-08 | Sebagai siswa, saya membayar lewat **Midtrans Sandbox** memakai metode uji: Core API untuk VA, Mandiri Bill, dan QRIS, serta Snap khusus kartu. | P1 |
| US-PAY-09 | Sebagai siswa, saya mengklaim kursus gratis lewat checkout dan tetap mendapat order serta bukti pembelian. | P0 |

AC:
- **Rincian lengkap** ada di `features/checkout.md` (v0.2), yang menjadi acuan bila berbeda dengan ringkasan di bawah.
- **Metode (v0.19):** Figma menampilkan e-wallet Dana, OVO, LinkAja, dan ShopeePay, tetapi dokumentasi resmi Midtrans tidak menunjukkan dukungan Core API untuk Dana, OVO, dan LinkAja. Daftar e-wallet diganti satu pilihan **QRIS**. Kartu memakai Snap agar data kartu hanya diketik di halaman Midtrans.
- **Harga:** total = harga efektif saat order dibuat (harga asli dikurangi diskon persen atau nominal yang masih aktif, `features/catalog.md` bagian 3). Tanpa biaya admin. Semua dalam integer rupiah. Order menyimpan **snapshot harga** saat dibuat, sehingga perubahan harga berikutnya tidak mengubah order lama.
- **Status order:** `PENDING` → `PAID` | `FAILED` | `EXPIRED` | `CANCELLED`. Transisi hanya satu arah dari `PENDING`, status akhir tidak bisa diubah lagi.
- **Order ganda:** kursus yang sudah dimiliki tidak bisa dibeli ulang. Order `PENDING` aktif untuk kursus yang sama dipakai ulang, bukan dibuat ganda.
- **Kedaluwarsa:** order `PENDING` menjadi `EXPIRED` otomatis setelah **24 jam** (keputusan). Halaman simulasi gateway menampilkan batas waktu bayar, dan webhook "berhasil" yang tiba setelah `expiresAt` ditolak.
- **Kontrak penyedia:** logika bisnis bergantung pada antarmuka `PaymentProvider`. Penyedia simulasi meniru gateway nyata: API membuat "pembayaran", halaman simulasi memicu **callback/webhook bertanda tangan** ke API, lalu API memverifikasi tanda tangan dan mengubah status order. Callback yang terkirim berulang bersifat **idempoten** (tidak membuat enrollment ganda). Provider dipilih lewat konfigurasi environment.
- **Provider di 1.0:** `DummyProvider` untuk dev lokal, tes otomatis, dan CI: menghasilkan instruksi palsu untuk setiap metode (agar seluruh tampilan Figma bisa diuji) dan tiga hasil yang bisa dipilih (berhasil, gagal, kedaluwarsa), tanpa dependensi eksternal. `MidtransProvider` (Sandbox) untuk demo publik. Notifikasi Midtrans diverifikasi lewat `signature_key`. Server Key hanya ada di environment variable backend. Webhook Midtrans butuh URL publik (tunnel saat dev, URL API ter-deploy saat demo). Pindah ke Production kelak hanya mengganti kunci dan konfigurasi, setelah verifikasi akun bisnis (di luar scope 1.0).
- **Akses:** enrollment dibuat hanya saat order menjadi `PAID`, dan akses materi bergantung pada enrollment itu.
- **Transparansi:** semua halaman checkout dan simulasi menampilkan banner jelas "MODE SIMULASI, tidak ada uang yang dipotong". Halaman checkout dan transaksi diberi `noindex`.
- **Kursus gratis (US-PAY-09):**
  - Kursus dengan total Rp 0 ditampilkan dengan label **"Gratis"** (bukan "Rp 0") di kartu, detail, dan checkout. Tombolnya "Klaim Kelas Gratis".
  - Tetap melalui halaman checkout dan **tetap menghasilkan `Order`**, sehingga ada nomor order, tanggal, dan bukti pembelian (US-PAY-07). Sifatnya seremonial: tanpa pilihan metode bayar dan tanpa gateway.
  - Mekanisme: API membuat `Order` dengan `amount = 0` dan `provider = NONE`, lalu menyelesaikannya sebagai `PAID` dan membuat `Enrollment` dalam **satu transaksi database**. Tidak ada status `PENDING`, webhook, atau kedaluwarsa pada jalur ini. Invariannya tetap: enrollment hanya lahir dari order `PAID`.
  - Server hanya menyelesaikan order jika total yang dihitung server **sama dengan 0**. Klien tidak bisa membuat kursus berbayar jadi gratis.
  - Klaim berulang untuk kursus yang sama tidak membuat order atau enrollment ganda (idempoten).
  - Jika harga kursus berubah setelah klaim (gratis menjadi berbayar atau sebaliknya), enrollment yang sudah ada tetap berlaku.
  - Tampil di Riwayat Transaksi dengan total "Gratis" dan status `PAID`.
- **Bukti pembelian (US-PAY-07):** halaman per order yang bisa dicetak, berlaku untuk order berbayar maupun gratis, dan diberi label "Bukti Pembelian (simulasi), bukan faktur pajak". PDF dan faktur resmi di luar scope.
- **Di luar scope:** uang nyata (Midtrans Production), refund, voucher/kupon, pajak, biaya admin, invoice/faktur resmi, email notifikasi transaksi.

### 4.5 Admin / CMS

Semua pengelolaan konten dilakukan oleh Admin. Tidak ada alur pengajuan atau review, karena tidak ada pihak lain yang membuat konten.

| ID | Story | Prioritas |
|---|---|---|
| US-ADM-01 | Sebagai admin, saya membuat, mengubah, dan menghapus kursus (judul, slug, deskripsi, kategori, harga, diskon persen atau nominal dengan batas waktu opsional, thumbnail, instruktur, status unggulan + urutannya). | P0 |
| US-ADM-02 | Sebagai admin, saya mengelola modul dan item kurikulum (video, rangkuman dengan PDF, kuis, pretest, ujian akhir beserta soalnya): tambah, ubah, urutkan, hapus. | P0 |
| US-ADM-03 | Sebagai admin, saya mempublikasikan atau menyembunyikan kursus (`DRAFT` / `PUBLISHED` / `ARCHIVED`). | P0 |
| US-ADM-04 | Sebagai admin, saya mengelola kategori (tambah, ubah, urutan, nonaktifkan). | P0 |
| US-ADM-05 | Sebagai admin, saya mengelola profil instruktur (nama, jabatan, bio, foto). | P0 |
| US-ADM-06 | Sebagai admin, saya melihat dan menonaktifkan pengguna. (Menetapkan role admin ada di US-RBAC-02.) | P1 |
| US-ADM-07 | Sebagai admin, saya mengatur metadata SEO per kursus dan kategori (title, deskripsi, gambar OG). | P1 |
| US-ADM-08 | Sebagai admin, saya melihat dan mengekspor daftar pelanggan newsletter. | P1 |
| US-ADM-09 | Sebagai admin, saya mengelola konten landing page (teks hero, banner). | P2 |
| US-ADM-10 | Sebagai admin, saya melihat ringkasan statistik (pengguna, kursus, pendaftaran) dan jumlah siswa per kursus. | P2 |
| US-ADM-11 | Sebagai admin, saya melihat daftar transaksi (filter status, tanggal, kursus) beserta detailnya. | P1 |

AC:
- Setiap endpoint admin mensyaratkan permission tertentu dan ditolak (403) bila pengguna tidak memilikinya, diverifikasi di sisi server.
- Kursus hanya bisa berstatus `PUBLISHED` jika memenuhi syarat terbit di `features/catalog.md` CAT-R56 (thumbnail, kategori dan instruktur aktif, minimal satu modul berisi item, setiap penilaian punya soal, setiap rangkuman punya PDF).
- Slug unik, dibuat otomatis dari judul, dan bisa diedit. Mengubah slug kursus yang sudah publik membuat redirect 301 dari slug lama (agar SEO tidak rusak).
- Aksi penting (publish, hapus, nonaktifkan pengguna, ubah role atau permission) tercatat dengan siapa, kapan, dan apa.
- **Sumber video (keputusan):** di 1.0 video di-host di **YouTube (unlisted)**, dan Admin memasukkan tautannya. Google Drive tidak dipakai. Sistem memvalidasi bahwa host tautan adalah YouTube, mengekstrak `videoId`, dan hanya menyimpan `videoId` (bukan URL mentah). Pemutaran memakai embed `youtube-nocookie.com` dengan `rel=0`, dan pemutar tidak pernah merender URL/HTML yang dimasukkan Admin secara langsung. Upload file video langsung masuk P2. Thumbnail dan foto diupload sebagai gambar.

#### 4.5.1 Hak akses dinamis (RBAC)

Hak akses Admin tidak di-hardcode per role. **Permission** adalah daftar tetap yang didefinisikan di kode (contoh: `course:create`, `course:publish`, `category:manage`, `instructor:manage`, `order:view`, `user:manage`, `newsletter:export`, `role:manage`). **Role** adalah data di database berisi kumpulan permission, dibuat dan diubah oleh Admin Master tanpa deploy ulang.

| ID | Story | Prioritas |
|---|---|---|
| US-RBAC-01 | Sebagai Admin Master, saya membuat, mengubah, dan menghapus role admin dengan memilih permission yang diizinkan. | P1 |
| US-RBAC-02 | Sebagai Admin Master, saya menetapkan atau mencabut role pada pengguna admin. | P1 |
| US-RBAC-03 | Sebagai sistem, setiap endpoint admin memeriksa permission di server, dan UI hanya menampilkan menu dan aksi yang diizinkan. | P0 |
| US-RBAC-04 | Sebagai sistem, role sistem dan Admin Master terakhir dilindungi dari penghapusan atau penurunan. | P0 |
| US-RBAC-05 | Sebagai Admin Master, saya melihat jejak audit setiap perubahan role, permission, dan penetapan role. | P1 |

AC:
- **Role sistem** (tidak bisa diubah atau dihapus): **Siswa** (tanpa permission; akses ke kursus dan transaksi miliknya diatur lewat pemeriksaan kepemilikan), **Admin Master** (memiliki seluruh permission, termasuk permission baru yang ditambahkan kelak), dan **Admin Demo** (permission tetap, hanya-baca, tanpa data pribadi, khusus akun demo, lihat US-AUTH-07). Role admin lain bersifat dinamis. Seed contoh role dinamis: "Editor Konten" dan "Staf Transaksi". Katalog permission lengkap ada di `features/rbac.md`.
- Pemeriksaan di backend memakai **kode permission**, bukan nama role (contoh `@RequirePermission('course:publish')`). Role baru langsung berfungsi tanpa mengubah kode.
- Permission `role:manage` hanya dimiliki Admin Master dan tidak bisa diberikan ke role lain.
- Daftar permission pengguna yang login dikirim ke frontend untuk menyesuaikan UI, tetapi keputusan akses selalu di server.
- Role yang masih dipakai pengguna tidak bisa dihapus sebelum penggunanya dialihkan.
- Admin Master terakhir tidak bisa dihapus, dinonaktifkan, atau diturunkan rolenya.
- Batas waktu berlakunya perubahan hak akses pada sesi yang sedang aktif ditentukan di `architecture.md` (target: paling lambat 1 menit).
- **Satu pengguna memiliki satu role** (keputusan). Fleksibilitas datang dari kombinasi permission di dalam role, bukan multi-role.
- Daftar permission awal dan seed role didefinisikan rinci di `features/rbac.md`.

### 4.6 Newsletter

| ID | Story | Prioritas |
|---|---|---|
| US-NWS-01 | Sebagai pengunjung, saya berlangganan newsletter dengan email. | P0 |
| US-NWS-02 | Sebagai pelanggan, saya bisa berhenti berlangganan lewat tautan. | P1 |

AC US-NWS-01: email divalidasi, email duplikat tidak membuat entri baru dan tetap menampilkan pesan sukses yang sama. Pengiriman email kampanye di luar scope 1.0 (hanya pengumpulan alamat). Form menampilkan teks persetujuan eksplisit dengan tautan ke Kebijakan Privasi, dan persetujuan dicatat (US-LEG-03). Mekanisme berhenti berlangganan (US-NWS-02) wajib ada sebelum email pertama dikirim.

### 4.7 Kepatuhan dan pelindungan data pribadi

Pengguna bisa saja memasukkan data diri asli, jadi aplikasi diperlakukan seperti sistem produksi dalam hal data pribadi, walau pembayarannya simulasi. Rujukan utama:
- **UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP)**, yang berlaku penuh sejak masa transisinya berakhir Oktober 2024. Memuat antara lain prinsip pemrosesan yang sah dan transparan, persetujuan, hak subjek data, pemberitahuan tertulis dalam **3×24 jam** bila terjadi kegagalan pelindungan data, dan aturan transfer data ke luar Indonesia (Pasal 56).
- **Permenkominfo No. 5 Tahun 2020 tentang PSE Lingkup Privat**, yang mewajibkan pendaftaran sebelum sistem digunakan bagi penyelenggara yang memenuhi kriteria (lihat pertanyaan terbuka).

> Dokumen ini bukan nasihat hukum. Pasal UU PDP yang dikutip di bagian ini sudah dicocokkan dengan teks pasal (v0.12). Peraturan turunan dan penjelasan pasal belum seluruhnya diperiksa, sehingga tetap perlu ditinjau ulang sebelum aplikasi dipakai komersial. Bagian yang belum terverifikasi dicatat sebagai pertanyaan terbuka.

| ID | Story | Prioritas |
|---|---|---|
| US-LEG-01 | Sebagai pengunjung, saya membaca Kebijakan Privasi dan Ketentuan Layanan berbahasa Indonesia, lengkap dengan versi dan tanggal berlaku. | P0 |
| US-LEG-02 | Sebagai pengguna, saya memberi persetujuan eksplisit saat registrasi, dan sistem mencatat persetujuan itu. | P0 |
| US-LEG-03 | Sebagai pelanggan newsletter, saya memberi persetujuan terpisah dari registrasi dan bisa menariknya kapan saja. | P0 |
| US-LEG-04 | Sebagai pengguna, saya melihat dan memperbarui data pribadi yang tersimpan tentang saya. | P1 |
| US-LEG-05 | Sebagai pengguna, saya menghapus akun saya, dan data pribadi saya dihapus atau dianonimkan. | P1 |
| US-LEG-06 | Sebagai pengguna, saya mengajukan permintaan terkait data saya (akses, koreksi, penghapusan, tarik persetujuan, keberatan) lewat kontak resmi dan mendapat jawaban. | P1 |
| US-LEG-07 | Sebagai pemilik sistem, saya punya prosedur penanganan insiden kebocoran data, termasuk pemberitahuan ke subjek data dan otoritas dalam 3×24 jam. | P1 |
| US-LEG-08 | Sebagai Admin Master, saya melihat bukti persetujuan per pengguna. | P2 |
| US-LEG-09 | Sebagai pengguna, saya mengunduh salinan data saya (portabilitas). | P2 |

AC:
- **Halaman legal:** `/kebijakan-privasi` dan `/ketentuan-layanan`, dapat diakses publik tanpa login, bisa diindeks, dan ditautkan dari footer serta dari form registrasi, newsletter, dan checkout. Berisi label "Proyek portofolio/demo" selama aplikasi belum komersial. Dokumen dibuat sebagai berkas versi di repo (riwayat git menjadi jejak perubahan), dengan nomor versi dan tanggal berlaku.
- **Mode demo (keputusan v0.13):** aplikasi tetap memiliki fitur penuh, tetapi dinyatakan sebagai **aplikasi demo/portofolio**.
  - Halaman **login** dan **registrasi** menampilkan peringatan singkat yang selalu terlihat (bukan pop-up yang bisa dilewati), contoh: "Ini aplikasi demo untuk portofolio. Jangan gunakan data asli. Gunakan nama dan email rekaan."
  - Checkbox persetujuan di registrasi menyebut secara eksplisit bahwa pengguna memahami aplikasi ini demo dan setuju tidak memasukkan data pribadi asli.
  - Ketentuan Layanan dan Kebijakan Privasi membuka dokumennya dengan pernyataan demo yang sama.
  - Aplikasi **dirancang agar data asli tidak diperlukan**: email tidak diverifikasi di 1.0 sehingga email rekaan bisa dipakai, nomor HP opsional, dan data yang dikirim ke Midtrans Sandbox memakai data placeholder, bukan data pengguna.
  - Disclaimer **tidak menggugurkan kewajiban hukum**. Bila pengguna tetap memasukkan data asli, kewajiban UU PDP tetap berlaku (keamanan, pemberitahuan kebocoran, hak subjek data). Karena itu Ketentuan Layanan **tidak boleh** memuat pelepasan tanggung jawab total seperti "kami tidak bertanggung jawab atas pencurian data". Rumusan yang dipakai adalah pembatasan yang jujur: aplikasi demo, langkah keamanan wajar sudah diterapkan, keamanan mutlak tidak dapat dijamin, dan pengguna diminta tidak memasukkan data asli.
- **Pengendali data dan kontak (keputusan v0.14):** pengendali data adalah pemilik proyek sebagai **perorangan** (Alvin Reihans). Permintaan terkait data pribadi diterima lewat **alamat email khusus** yang dibuat untuk proyek ini, bukan email pribadi atau kantor. Alamat dan nomor telepon dummy di footer prototipe dihapus atau diberi label demo. DPO tidak diwajibkan karena kriteria Pasal 53 (layanan publik, pemantauan skala besar, data spesifik skala besar) tidak terpenuhi.
- **Isi minimum Kebijakan Privasi:** identitas pengendali data dan kontak; daftar data yang dikumpulkan (termasuk data otomatis seperti log dan alamat IP); tujuan dan dasar pemrosesan tiap kategori; pihak ketiga penerima data (Aiven, Railway, Vercel, Midtrans, YouTube, Cloudflare Turnstile, Vercel Blob untuk gambar, dan penyedia email bila kelak dipakai) dan lokasi penyimpanannya, termasuk transfer lintas negara; masa retensi; hak subjek data dan cara menggunakannya; penggunaan cookie; langkah keamanan; penanganan kebocoran data; ketentuan pengguna anak; tata cara perubahan kebijakan.
- **Isi minimum Ketentuan Layanan:** syarat dan usia pengguna; tanggung jawab akun; aturan penggunaan yang wajar; kepemilikan dan lisensi konten kursus; harga dan pembayaran (termasuk bahwa 1.0 hanya simulasi); pernyataan mode demo dan larangan memasukkan data asli; batas tanggung jawab yang tidak mengecualikan kewajiban hukum (lihat poin mode demo); hukum yang berlaku (Indonesia); kontak.
- **Persetujuan (UU PDP Pasal 20, 22, 23):** eksplisit, tertulis atau terekam, berbahasa Indonesia, dan dapat dibedakan secara jelas dari hal lain. Klausul perjanjian yang meminta pemrosesan data tanpa persetujuan eksplisit batal demi hukum (Pasal 23). Persetujuan dipisah per tujuan dan tidak tercentang bawaan. Persetujuan newsletter tidak boleh digabung dengan Ketentuan Layanan. Bukti disimpan dalam `ConsentRecord` (jenis persetujuan, versi dokumen, waktu diberikan, waktu ditarik, sumber). Perubahan material pada dokumen meminta persetujuan ulang saat login berikutnya.
- **Minimisasi data:** hanya mengumpulkan data yang dipakai fitur nyata. Tidak mengumpulkan data pribadi sensitif (misalnya kesehatan, biometrik, keuangan pribadi) dan tidak pernah menerima atau menyimpan data kartu.
- **Cookie:** hanya cookie esensial (sesi login). Tidak ada pelacak iklan. Bila analitik ditambahkan kelak, memakai solusi tanpa cookie atau baru aktif setelah persetujuan. Embed YouTube memakai `youtube-nocookie.com` dan hanya dimuat di halaman materi.
- **Penghapusan akun (US-LEG-05, diperbarui v0.18):** hanya **data identitas** pada baris `User` yang dianonimkan: nama menjadi "Pengguna Terhapus", email diganti nilai acak yang tidak bisa menerima email, nomor HP dan hash password dikosongkan, foto dihapus dari penyimpanan, semua sesi dihapus. ID internal pengguna tetap sama. **Seluruh catatan lain tetap utuh** (order, payment, enrollment, progres, ulasan, bukti persetujuan, audit log), sehingga log tetap lengkap tetapi tidak lagi bisa dikaitkan ke orang tertentu.
- **Invarian identitas (v0.18):** data identitas pengguna (nama, email, telepon, foto) **hanya** boleh disimpan di baris `User` (dan `NewsletterSubscriber` untuk email newsletter). Tabel lain, termasuk order, payment, dan audit log, hanya menyimpan **ID**. Invarian ini yang membuat anonimisasi satu baris cukup untuk melepas identitas dari seluruh log. Proses berjalan di server dan tercatat di audit log. Pengguna diberi tahu bahwa penghapusan telah dilakukan (Pasal 45).
- **Hak subjek data (US-LEG-06):** saluran permintaan tersedia lewat alamat kontak privasi di kebijakan. Permintaan **akses** (data beserta rekam jejak pemrosesannya) wajib dipenuhi paling lambat 3×24 jam sejak permintaan diterima (UU PDP Pasal 32 ayat 2). Hak lain mengikuti batas waktu di pasal masing-masing. Target internal 3×24 jam untuk semua jenis permintaan.
- **Kebocoran data (US-LEG-07):** runbook di `docs/incident-response.md` berisi cara deteksi, pembatasan dampak, penilaian, dan pemberitahuan tertulis ke subjek terdampak serta lembaga dalam 3×24 jam (UU PDP Pasal 46 ayat 1). Teks pasal tidak menyebut titik awal penghitungan, sehingga kebijakan internal menghitungnya **sejak kegagalan diketahui** (tafsiran paling hati-hati). Pemberitahuan minimal memuat data yang terungkap, kapan dan bagaimana data terungkap, serta upaya penanganan dan pemulihan (Pasal 46 ayat 2).
- **Transfer lintas negara (Pasal 56, keputusan v0.14, diperbarui v0.15):** database (Aiven), backend (Railway), dan fungsi frontend (Vercel) memakai region terdekat yang tersedia, **diutamakan Singapura**. Region paket gratis Aiven belum tentu bisa dipilih (lihat `architecture.md` bagian 5.3), sehingga lokasi akhir dicatat saat setup dan itu yang diungkap. DPA yang disediakan penyedia diterima. Lokasi penyimpanan diungkap di Kebijakan Privasi dan termasuk dalam persetujuan registrasi. Tiga lapisan ini menutup seluruh tingkat di Pasal 56 ayat 2–4.
- **Retensi (keputusan v0.14, diperbarui v0.18):** UU PDP tidak menetapkan angka. Data pribadi dihapus setelah masa retensi berakhir atau atas permintaan pengguna (Pasal 16 ayat 2g, Pasal 43–44). Kewajiban simpan pembukuan 10 tahun (UU 8/1997 Pasal 11, UU KUP Pasal 28) tidak berlaku untuk transaksi simulasi, sehingga tidak bisa menjadi dasar menyimpan identitas setelah akun dihapus. Prinsipnya: **catatan disimpan permanen, identitas tidak.** Periode:
  - Data identitas akun (nama, email, telepon, foto): selama akun aktif, **dianonimkan** saat akun dihapus.
  - Order dan payment, **semua status** (berhasil, gagal, kedaluwarsa, dibatalkan): **permanen**. Tidak pernah dihapus, termasuk setelah akun dihapus. Tidak memuat data identitas (data pelanggan yang dikirim ke Midtrans adalah placeholder).
  - Enrollment, progres, ulasan: permanen, terhubung ke ID pengguna yang sudah dianonimkan.
  - Bukti persetujuan (`ConsentRecord`): permanen. Hanya berisi jenis, versi dokumen, dan waktu.
  - Audit log: **permanen**. Hanya berisi ID pelaku, ID target, jenis aksi, dan waktu.
  - Sesi login: dihapus saat kedaluwarsa atau logout.
  - Newsletter: sampai berhenti berlangganan, lalu email dihapus.
  - Backup database: mengikuti periode backup penyedia, diungkap di Kebijakan Privasi.
  - Bila kelak memakai uang nyata, identitas pada data transaksi wajib disimpan 10 tahun karena ada dasar hukumnya.

  Rincian teknis di `docs/features/legal.md`.
- **Keamanan terkait data pribadi:** enkripsi saat transit (HTTPS) dan saat disimpan oleh penyedia, password di-hash, akses data pribadi oleh Admin dibatasi permission dan tercatat di audit log.
- **Rekam pemrosesan (Pasal 31):** pengendali wajib merekam seluruh kegiatan pemrosesan data pribadi. Audit log mencatat akses Admin ke data pribadi, perubahan, ekspor, dan penghapusan. Rekam jejak ini juga yang diberikan saat pengguna meminta akses (Pasal 32).

### 4.8 Penilaian dan sertifikat (v0.19)

Rincian di `features/assessment.md`. Semua soal pilihan ganda dengan satu jawaban benar, dinilai di server.

| ID | Story | Prioritas |
|---|---|---|
| US-ASM-01 | Sebagai siswa, saya mengerjakan **pretest** satu kali sebelum memulai kelas, dan melihat hasilnya. | P0 |
| US-ASM-02 | Sebagai siswa, saya mengerjakan **kuis** di setiap modul, dan modul dianggap selesai saat kuis lulus. | P0 |
| US-ASM-03 | Sebagai siswa, saya mengerjakan **ujian akhir** setelah semua item lain selesai, dengan syarat nilai lulus (bawaan 60%). | P0 |
| US-ASM-04 | Sebagai siswa, saya melihat hasil (nilai, jumlah soal, benar, salah) dan bisa **mencoba lagi** kuis dan ujian akhir yang belum lulus. | P0 |
| US-ASM-05 | Sebagai siswa, jawaban saya tersimpan saat dipilih, sehingga saya bisa melanjutkan percobaan yang terputus. | P1 |
| US-ASM-06 | Sebagai admin, saya mengelola pretest, kuis, ujian akhir, soal, pilihan jawaban, dan batas lulus. | P0 |
| US-CRT-01 | Sebagai siswa, saya otomatis memperoleh **sertifikat** saat lulus ujian akhir. | P0 |
| US-CRT-02 | Sebagai siswa, saya melihat dan **mengunduh sertifikat (PDF)** dari halaman belajar dan "Kelas Saya". | P0 |
| US-CRT-03 | Sebagai siapa pun, saya **memverifikasi** keaslian sertifikat lewat kodenya. | P1 |

AC:
- Kunci jawaban tidak pernah dikirim ke browser siswa. Nilai dihitung di server.
- Hasil tidak menampilkan jawaban benar per soal, agar soal tetap bernilai untuk percobaan berikutnya.
- Sertifikat memakai nama pengguna saat ini (tidak disalin), berlabel "Proyek demo", dengan penanda tangan rekaan. Verifikasi publik menampilkan nama disingkat.
- Percobaan dan sertifikat disimpan permanen. Sertifikat milik akun yang dihapus atau akun demo yang di-reset dinyatakan tidak berlaku, bukan dihapus.

## 5. Matriks akses

| Kemampuan | Pengunjung | Siswa | Admin |
|---|:-:|:-:|:-:|
| Lihat katalog dan detail kursus | ✔ | ✔ | ✔ |
| Berlangganan newsletter | ✔ | ✔ | ✔ |
| Beli kursus (checkout simulasi) dan lihat riwayat transaksi sendiri | | ✔ | ✔ |
| Mengikuti isi kursus, mengerjakan penilaian | | ✔ (jika sudah dibeli) | ✔ (pratinjau, tanpa mengirim jawaban) |
| Mengunduh sertifikat sendiri | | ✔ | ✔ |
| Memverifikasi sertifikat | ✔ | ✔ | ✔ |
| Lihat semua transaksi | | | ✔ |
| Kelola kursus, materi, instruktur, kategori | | | ✔ |
| Kelola pengguna dan newsletter | | | ✔ |
| Kelola role dan hak akses | | | ✔ (Admin Master saja) |

Kolom Admin menunjukkan kemampuan maksimum. Admin Master memiliki semuanya, sedangkan admin lain hanya memiliki yang diizinkan permission role-nya.

## 6. Kebutuhan non-fungsional

| Area | Target |
|---|---|
| **SEO (wajib)** | Halaman publik (landing, daftar kursus, kategori, detail kursus) **di-render di server** (SSR/SSG/ISR), sehingga konten ada di HTML awal tanpa menunggu JavaScript. Setiap halaman punya `<title>`, meta description, canonical, dan Open Graph/Twitter card yang unik. Ada `sitemap.xml` dinamis dan `robots.txt`. Data terstruktur JSON-LD (`Course`, `Organization`, `BreadcrumbList`). URL bersih berbasis slug. Halaman admin dan "Kelas Saya" diberi `noindex`. Hanya satu `<h1>` per halaman, `alt` gambar bermakna, link internal berupa `<a href>` sungguhan. Core Web Vitals "good" (LCP, INP, CLS). |
| **Keamanan** | Password di-hash (argon2/bcrypt). Otorisasi berbasis **permission** (diturunkan dari role) di server, bukan hanya di UI. Pemeriksaan memakai kode permission, bukan nama role. Validasi input di semua endpoint. Rate limiting berlapis di seluruh API, lebih ketat di login/register/newsletter, ditambah anti-bot (Cloudflare Turnstile) di registrasi dan newsletter (rincian di `architecture.md` bagian 8). Rahasia hanya di environment variable. Output di-escape untuk mencegah XSS (prototipe sudah memakai `escapeHtml`). Webhook pembayaran diverifikasi tanda tangannya dan idempoten. Total order dihitung di server (harga dari klien tidak dipercaya). Tidak ada data kartu sungguhan yang diterima atau disimpan. Kunci Midtrans (Server Key) hanya di environment variable backend dan tidak pernah masuk repo atau kode klien. |
| **Performa** | LCP < 2,5 dtk di koneksi 4G untuk landing page. API p95 < 300 ms untuk endpoint daftar kursus. Gambar dioptimasi (format modern, ukuran responsif) dan di-lazy-load. |
| **Responsif** | Mobile-first. Breakpoint minimal 360 px hingga desktop 1440 px. Layout kartu mengikuti Figma (horizontal di mobile, vertikal di desktop). |
| **Aksesibilitas** | Target WCAG 2.1 AA: label form, fokus keyboard, kontras, `aria-*` pada menu dan tombol. |
| **Ketersediaan data** | Backup database otomatis dari penyedia. Soft-delete untuk kursus dan pengguna. |
| **Kualitas** | TypeScript strict. Acceptance criteria diturunkan jadi test (unit/integration di API, e2e dengan Playwright untuk alur utama). CI menjalankan lint dan test. |
| **Privasi** | Mengikuti bagian 4.7: persetujuan eksplisit dan tercatat, minimisasi data, hak subjek data (akses, koreksi, hapus), retensi terdefinisi, pemberitahuan kebocoran 3×24 jam, pengungkapan transfer lintas negara. Kebijakan Privasi dan Ketentuan Layanan harus terisi dan ditautkan sebelum rilis (di footer prototipe saat ini masih `#`). |

## 7. Model data tingkat tinggi

Entitas utama (skema rinci dan ERD ada di `architecture.md`): `User` (satu `Role` per pengguna, kolom `emailVerifiedAt` nullable disiapkan untuk US-AUTH-06), `Role`, `RolePermission`, `Instructor`, `Category`, `Course`, `Module`, `Item`, `Assessment`, `Question`, `Option`, `Attempt`, `AttemptAnswer`, `Certificate`, `Order`, `Payment`, `Enrollment`, `ItemProgress`, `Review`, `NewsletterSubscriber`, `ConsentRecord`, `AuditLog`.

Catatan penting dari prototipe:
- `price`/`originalPrice` di data sekarang berupa string ("Rp 180K"). Di database harus **angka (integer rupiah)**, format tampilan dilakukan di UI.
- `students` ("2.3k") dan `rating` harus **dihitung** dari `Enrollment` dan `Review`, bukan disimpan sebagai teks.
- `instructor` + `instructorTitle` + `avatar` dipindah ke tabel **`Instructor`** (bukan `User`), agar satu instruktur bisa punya banyak kursus. Sediakan kolom `userId` opsional yang kosong di 1.0, sebagai jalur upgrade bila kelak instruktur boleh login.
- `Course` butuh `slug` (unik), `status`, `isFeatured` + `featuredOrder` (untuk urutan default katalog), diskon (`discountType`, `discountValue`, `promoEndsAt`), dan field metadata SEO.
- `Order` menyimpan nomor order, `userId`, `courseId`, snapshot harga (`amount`), status, `expiresAt`, dan `paidAt`. `Payment` menyimpan metode, `provider` (`DUMMY`, `MIDTRANS`, atau `NONE` untuk kursus gratis), referensi eksternal, dan payload callback. Order gratis memakai `amount = 0` dan langsung `PAID`.
- `Item` video menyimpan `videoProvider` (enum, `YOUTUBE` di 1.0) dan `videoId`, bukan URL mentah. Enum disiapkan agar penyedia lain bisa ditambah tanpa migrasi besar.
- RBAC: kode permission didefinisikan di kode (sumber kebenaran) dan disinkronkan ke database. `Role` punya penanda `isSystem` (Siswa, Admin Master tidak bisa diubah atau dihapus). `RolePermission` menghubungkan role ke kode permission. Admin Master tidak disimpan sebagai daftar permission eksplisit, melainkan memiliki semuanya secara implisit. `Enrollment` terhubung ke `Order` yang `PAID`.

## 8. Metrik keberhasilan

| Metrik | Target 1.0 |
|---|---|
| Semua story P0 lulus acceptance test | 100% |
| Alur e2e utama hijau di CI (daftar → login → checkout → bayar simulasi → pretest → video, rangkuman, kuis → ujian akhir → unduh sertifikat; pembayaran gagal/kedaluwarsa tidak memberi akses; klaim kursus gratis menghasilkan order Rp 0 `PAID` tanpa gateway; admin buat kursus → publish → tampil di katalog dan sitemap) | 100% |
| Skor Lighthouse halaman publik (Performance / Accessibility / SEO) | ≥ 90 / ≥ 90 / ≥ 95 |
| Halaman detail kursus: konten utama ada di HTML mentah (dicek dengan `curl`, tanpa JS) | Ya |
| Kesesuaian dengan Figma (review visual halaman utama, login, register, detail) | Tidak ada deviasi mayor |

## 9. Rencana rilis

| Milestone | Isi |
|---|---|
| **M0 Fondasi** | Monorepo, CI, migrasi UI HTML → React dengan rendering server, design token dari Figma, skema DB + seed dari 8 kursus yang ada |
| **M1 Publik + Auth** | US-AUTH-01/02, US-CAT-01/02/03, US-NWS-01, halaman legal dan persetujuan (US-LEG-01/02/03), akun Siswa Demo (US-AUTH-07), fondasi SEO (metadata, sitemap, JSON-LD) |
| **M2 Checkout + Belajar** | Alur checkout Figma dengan `DummyProvider` (US-PAY-01–04), US-PAY-09, US-STU-01/02/03 (item video), Kelas Saya |
| **M3 CMS** | US-ADM-01–05, fondasi RBAC (US-RBAC-03/04, seed role), akun Admin Demo (US-AUTH-07) |
| **M4 Penilaian dan Sertifikat** | US-ASM-01–04/06, US-CRT-01/02, rangkuman (US-DOC-01), ulasan (US-STU-05) |
| **M5 P1** | Midtrans Sandbox (US-PAY-08), ganti metode (US-PAY-10), Pesanan Saya, pembatalan, bukti pembelian (US-PAY-05/06/07), daftar transaksi admin (US-ADM-11), pencarian, filter, urutan, kelas terkait (US-CAT-04/05/06), US-ASM-05, verifikasi sertifikat (US-CRT-03), profil dan ubah kata sandi (US-AUTH-04/08), manajemen pengguna, UI kelola role (US-RBAC-01/02/05), hak data pengguna (US-LEG-04/05/06), SEO per halaman, ekspor newsletter |
| **M6 Hardening** | Audit keamanan, performa, aksesibilitas, audit SEO, tinjau konten legal dan runbook insiden (US-LEG-07), uji manual Midtrans Sandbox, deploy produksi |

### Backlog pasca-1.0 (terencana)
- Verifikasi email (US-AUTH-06) dan reset password lewat email (US-AUTH-03), dikerjakan bersama karena butuh layanan email yang sama. Double opt-in newsletter juga di sini.
- Login dengan Google (US-AUTH-05).
- Upload video langsung atau layanan video berbayar (Vimeo, Mux, Cloudflare Stream) bila akses konten perlu benar-benar dibatasi, melanjutkan posisi tonton (US-STU-04), konten landing page dan statistik (US-ADM-09/10).
- Pembayaran uang nyata (Midtrans Production) sebagai rilis terpisah (v1.1+): verifikasi akun bisnis, refund, voucher, pajak, faktur resmi. Butuh PRD tambahan sendiri.

## 10. Asumsi, risiko, dan pertanyaan terbuka

### Keputusan yang sudah dikunci
- Role akun: Siswa dan Admin. Instruktur bukan role (v0.2). Hak akses Admin diatur dinamis lewat RBAC dengan Admin Master sebagai pengelola (v0.10).
- Bahasa tunggal: Indonesia (v0.10).
- Harga dan promo sepenuhnya ditentukan Admin (v0.10).
- Tidak ada kebutuhan branding di luar Figma (v0.10).
- Satu pengguna memiliki satu role (v0.11).
- Domain produksi: subdomain gratis dari Vercel. URL situs dibaca dari environment variable `SITE_URL`, sehingga pindah ke domain sendiri kelak cukup mengubah satu nilai (v0.11).
- Konten legal mengacu pada peraturan yang berlaku (bagian 4.7), ditulis sesuai praktik data yang benar-benar ada di aplikasi, dan ditinjau profesional bila aplikasi menjadi komersial (v0.11).
- SEO penting, halaman publik di-render di server (v0.2).
- Pembayaran 1.0 tanpa uang nyata: `DummyProvider` + Midtrans Sandbox. Midtrans Production ditunda (v0.7).
- Kursus gratis tetap melalui checkout dan menghasilkan order Rp 0 + bukti pembelian, tanpa gateway (v0.7).
- Verifikasi email tidak wajib di 1.0, tetapi dicatat sebagai peningkatan terencana (US-AUTH-06) (v0.3).
- Urutan default katalog: unggulan → terpopuler → rating → terbaru. Promo tidak mempengaruhi urutan (v0.4).
- Order `PENDING` kedaluwarsa setelah 24 jam (v0.6).
- `DummyProvider` menghasilkan instruksi palsu untuk setiap metode di alur Figma (v0.19, menggantikan keputusan v0.9 tentang satu metode generik).
- Cakupan 1.0 mengikuti Figma: pretest, kuis, ujian akhir, sertifikat, rangkuman dan dokumen, kelas terkait (v0.19).
- Checkout mengikuti alur Figma dengan Midtrans Core API (VA BCA/BNI/BRI, Mandiri Bill, QRIS) dan Snap khusus kartu. E-wallet Figma diganti QRIS (v0.19).
- Diskon persen atau nominal pilihan admin, dengan batas waktu opsional. Tampilan: harga asli dicoret, harga efektif, persentase (v0.19).
- Satu instruktur per kursus. Tanpa biaya admin. Format harga Rupiah lengkap (v0.19).
- Font Lato (Lato 2.0 di-host sendiri), warna teks dan tombol varian lebih gelap untuk WCAG AA, referensi gambar Figma di repo (v0.20).
- Video di-host di YouTube (unlisted), Google Drive tidak dipakai (v0.8).
- Mode demo: fitur penuh dengan peringatan "jangan gunakan data asli" di login dan registrasi (v0.13).
- Tidak mendaftar PSE Lingkup Privat selama aplikasi berstatus demo non-komersial. Teks Permenkominfo 5/2020 tidak memuat pengecualian, sehingga risikonya diterima secara sadar. Pendaftaran lewat OSS wajib sebelum dipakai komersial (v0.13).
- Akun demo siap pakai: Siswa Demo dan Admin Demo hanya-baca tanpa akses data pribadi (v0.14). Admin Demo adalah role sistem yang terkunci (v0.17).
- Akun admin dibuat dengan menetapkan role ke akun terdaftar, bukan lewat formulir pembuatan akun admin (v0.17).
- Nomor HP opsional, pengguna minimal 18 tahun lewat pernyataan, pengendali data perorangan dengan email kontak khusus, periode retensi, dan region diutamakan Singapura (v0.14).
- Reset data akun demo setiap 24 jam (v0.15).
- Hosting: frontend di Vercel Hobby, backend di **Railway Free** ($0, tanpa kartu), database PostgreSQL di Aiven Free, gambar di Vercel Blob. Seluruh stack **$0 dan tanpa kartu**, sehingga tidak bisa ada tagihan pay-as-you-go. Rincian di `architecture.md` (v0.15, diperbarui v0.16).

### Asumsi yang perlu dikonfirmasi
Tidak ada asumsi tersisa.

### Pertanyaan terbuka
- **Alamat email kontak privasi** yang akan dicantumkan di Kebijakan Privasi. Perlu dibuat oleh pemilik proyek sebelum M1 selesai.
- **Usia pengguna di bawah 18 tahun** (bila kelak dibutuhkan): butuh alur persetujuan orang tua/wali (UU PDP Pasal 25, data anak termasuk data spesifik menurut Pasal 4 ayat 2) dan kepatuhan PP 17/2025 (PP Tunas). Di luar scope 1.0.

### Risiko
| Risiko | Dampak | Mitigasi |
|---|---|---|
| Cakupan 1.0 bertambah besar karena kuis, sertifikat, dan checkout ala Figma (v0.19) | Rilis molor | Penambahan disengaja dan diletakkan di milestone sendiri (M4) setelah alur inti berjalan. Fitur di luar Figma tetap lewat PRD baru |
| Pembuatan PDF sertifikat dan unduhan dokumen memakai CPU dan transfer API di Railway Free (kredit $1/bulan) | Kredit habis lebih cepat | PDF dibuat saat diunduh tanpa disimpan, rate limit unduhan, ukuran dokumen maks 10 MB |
| Embed video pihak ketiga (tautan bocor/dibagikan) | Konten berbayar kelak bisa diakses tanpa izin | Dapat diterima selama pembayaran masih simulasi. Evaluasi ulang sebelum pembayaran sungguhan dibuka |
| Pengguna mengira pembayaran simulasi itu nyata, atau mengisi data kartu sungguhan | Risiko privasi dan reputasi | Banner "MODE SIMULASI" di semua halaman checkout, tidak ada field nomor kartu yang diproses, dan halaman checkout `noindex` |
| Pengguna memasukkan data pribadi asli sementara kepatuhan belum lengkap | Risiko hukum dan privasi | Peringatan mode demo di login dan registrasi, aplikasi yang tidak membutuhkan data asli, dan bagian 4.7 dikerjakan sejak M1 (halaman legal dan persetujuan), bukan di akhir. Data minimum, retensi terdefinisi, runbook insiden, dan tinjauan profesional sebelum komersial |
| Midtrans Sandbox bergantung pada layanan eksternal dan URL publik untuk webhook, sehingga tes bisa tidak stabil dan Server Key bisa bocor | Demo gagal, atau kunci tersalah-publikasikan | Tes otomatis dan CI memakai `DummyProvider`. Sandbox hanya untuk demo dan uji manual. Kunci hanya di environment variable, `.env.example` tanpa nilai asli |
| SEO rusak karena slug berubah atau render sisi klien | Peringkat turun | Redirect 301 otomatis, render server, audit SEO di CI/M5 |
| Satu admin jadi titik tunggal pengelolaan konten | Konten macet | Dukungan multi-admin lewat RBAC (US-RBAC-02) dan audit log |
| Role salah konfigurasi, atau Admin Master terakhir hilang sehingga tidak ada yang bisa mengelola akses | Sistem terkunci | Role sistem tidak bisa diubah atau dihapus, Admin Master terakhir dilindungi (US-RBAC-04), dan setiap perubahan hak akses masuk audit log |

## 11. Glosarium

- **Kursus**: kumpulan modul beserta pretest dan ujian akhir, ditautkan ke satu instruktur.
- **Instruktur**: profil pengajar yang ditampilkan di kursus. Bukan akun pengguna.
- **Modul**: kelompok item dalam kursus (di Figma: "Daftar Modul").
- **Item**: satu unit belajar dalam modul: video, rangkuman, atau kuis.
- **Pretest / Kuis / Ujian Akhir**: penilaian pilihan ganda. Pretest mengukur pengetahuan awal, kuis menguji satu modul, ujian akhir menentukan kelulusan dan sertifikat.
- **Sertifikat**: bukti kelulusan kursus dalam PDF, dengan kode verifikasi.
- **Order**: catatan pembelian satu kursus oleh satu siswa, dengan snapshot harga dan status. Kursus gratis juga menghasilkan order (total Rp 0).
- **Midtrans Sandbox**: lingkungan uji gratis Midtrans. Alurnya sama dengan Production, tetapi tidak ada uang yang bergerak.
- **Penyedia simulasi (dummy provider)**: implementasi `PaymentProvider` yang meniru gateway (termasuk webhook bertanda tangan) tanpa memproses uang.
- **Draft / Published / Archived**: status siklus hidup kursus.
- **Acceptance criteria (AC)**: kondisi terukur yang menentukan sebuah story dianggap selesai.
- **RBAC**: kontrol akses berbasis role. Role berisi kumpulan permission, dan pengguna mendapat hak akses lewat role-nya.
- **Permission**: satu izin spesifik (contoh `course:publish`) yang diperiksa server sebelum sebuah aksi dijalankan.
- **Admin Master**: role sistem dengan seluruh permission. Satu-satunya yang bisa mengelola role dan menetapkannya ke admin lain.
- **Pengendali data**: pihak yang menentukan tujuan dan cara pemrosesan data pribadi (dalam proyek ini, pemilik aplikasi).
- **Subjek data**: orang yang data pribadinya diproses (siswa dan pelanggan newsletter).
- **PSE Lingkup Privat**: penyelenggara sistem elektronik non-pemerintah. Sebagian wajib terdaftar di Komdigi sebelum sistemnya digunakan.
