# Runbook: Penanganan Insiden Keamanan dan Kebocoran Data

| | |
|---|---|
| Status | Draft v0.1 |
| Terakhir diubah | 2026-11-28 |
| Story PRD | US-LEG-07 |
| Penanggung jawab | Pemilik proyek (pengendali data perorangan, PRD 4.7) |
| Rujukan | [`prd.md`](prd.md) bagian 4.7; [`architecture.md`](architecture.md) bagian 5, 14, 15 |

> Dokumen ini dipakai **saat insiden terjadi**, jadi ditulis sebagai langkah yang bisa langsung diikuti. Bukan nasihat hukum.

## 1. Kapan runbook ini dipakai

Setiap dugaan **kegagalan pelindungan data pribadi**: kerahasiaan, integritas, atau ketersediaan data terganggu, baik disengaja maupun tidak (penjelasan UU PDP Pasal 46 ayat 1). Contoh:
- Database, backup, atau ekspor bisa diakses pihak yang tidak berhak.
- Rahasia (kunci API, kata sandi database, token) bocor, misalnya ter-commit ke repo publik.
- Akun penyedia (GitHub, Vercel, Railway, Aiven, Midtrans) diambil alih.
- Celah aplikasi yang membuka data pengguna lain (misalnya pemeriksaan permission yang terlewat).
- Data terhapus atau rusak tanpa izin.

## 2. Tenggat hukum

- Pemberitahuan **tertulis** kepada subjek data yang terdampak dan kepada **lembaga** paling lambat **3×24 jam** (UU PDP Pasal 46 ayat 1).
- Teks pasal tidak menyebut kapan hitungan dimulai. Kebijakan proyek ini: **dihitung sejak insiden diketahui** (tafsiran paling hati-hati, PRD 4.7).
- Dalam hal tertentu (misalnya mengganggu layanan publik atau berdampak serius bagi masyarakat), pemberitahuan juga kepada masyarakat (Pasal 46 ayat 3).
- **Lembaga** yang dimaksud adalah lembaga pengawas pelindungan data pribadi menurut UU PDP. Saluran resmi pelaporannya **dicek saat insiden** karena kelembagaannya bisa berubah. Bila belum jelas, laporan dikirim ke Kementerian Komunikasi dan Digital dan saluran yang dipakai dicatat.

## 3. Langkah

Catat **waktu diketahui** (tanggal, jam, zona WIB) sebagai langkah pertama. Semua tenggat dihitung dari situ.

### Langkah 1: Hentikan kebocoran (jam 0–2)
1. Bila rahasia bocor, **rotasi segera** (daftar di bagian 4), dimulai dari yang memberi akses ke data.
2. Bila ada celah aplikasi, matikan fitur yang terdampak (deploy ulang dengan endpoint dinonaktifkan) atau aktifkan mode pemeliharaan.
3. Hapus **semua sesi** (`DELETE FROM "Session"`) bila ada dugaan sesi atau akun pengguna disalahgunakan.
4. Aktifkan 2FA dan ganti kata sandi akun penyedia yang dicurigai.
5. **Jangan hapus bukti**: simpan log Railway, log Vercel, dan catatan akses penyedia sebelum kedaluwarsa.

### Langkah 2: Nilai dampak (jam 2–12)
1. Data apa yang terungkap (jenis kolom dan tabel)?
2. Berapa pengguna terdampak? Buat daftar `userId` terdampak.
3. Kapan dan bagaimana data terungkap?
4. Apakah data terdampak milik akun demo saja (data rekaan) atau juga pengguna sungguhan?

### Langkah 3: Beri tahu (sebelum jam 72)
1. **Subjek data**: kirim email dari alamat kontak privasi ke email akun setiap pengguna terdampak, memakai templat di bagian 5. Alamat `.test` dan `.invalid` dilewati.
2. **Lembaga**: kirim laporan tertulis berisi isi minimum yang sama.
3. **Publik** (bila dampaknya luas): banner di situs yang menautkan ke halaman penjelasan.

### Langkah 4: Pulihkan
1. Perbaiki penyebab, tambahkan test yang mereproduksi celah.
2. Pulihkan data dari backup penyedia bila ada data rusak atau hilang.
3. Buka kembali fitur yang dimatikan.

### Langkah 5: Tinjau (dalam 7 hari)
Tulis catatan insiden di `docs/incidents/YYYY-MM-DD-<ringkas>.md` (tanpa data pribadi): kronologi, penyebab, dampak, pemberitahuan yang dikirim beserta waktunya, perbaikan, dan pelajaran.

## 4. Daftar rahasia dan cara rotasi

| Rahasia | Lokasi | Dampak bila bocor | Rotasi |
|---|---|---|---|
| Kata sandi database Aiven (`DATABASE_URL`) | Railway | Akses penuh ke data | Reset kata sandi user di konsol Aiven, perbarui variabel di Railway, deploy ulang |
| `INTERNAL_API_KEY` | Vercel, Railway | Melewati BFF, memalsukan IP klien | Buat nilai baru, perbarui di kedua tempat, deploy keduanya |
| `JOBS_TRIGGER_SECRET` | Railway, GitHub Actions | Memicu job berulang | Buat nilai baru, perbarui di kedua tempat |
| `REVALIDATE_SECRET` | Vercel, Railway | Memicu revalidasi cache berulang | Sama |
| `MIDTRANS_SERVER_KEY` | Railway | Memalsukan atau membaca transaksi Sandbox | Regenerasi di dashboard Midtrans Sandbox |
| `BLOB_READ_WRITE_TOKEN` | Railway | Unggah atau hapus file, membaca dokumen rangkuman | Buat token baru di Vercel, cabut yang lama |
| `TURNSTILE_SECRET_KEY` | Railway | Melewati anti-bot | Rotasi di dashboard Cloudflare |
| `DUMMY_WEBHOOK_SECRET` | Lokal, CI | Hanya lingkungan uji | Ganti di GitHub Actions secret |
| Sesi pengguna | Tabel `Session` | Pengambilalihan akun | Hapus semua baris sesi |
| Akun GitHub, Vercel, Railway, Aiven, Midtrans, Cloudflare | Penyedia | Bervariasi | Ganti kata sandi, aktifkan 2FA, cabut sesi dan token akses pribadi |

## 5. Templat pemberitahuan kepada pengguna

> **Subjek:** Pemberitahuan insiden keamanan data di videobelajar
>
> Halo,
>
> Pada [tanggal, jam WIB] kami mengetahui adanya insiden keamanan di videobelajar yang melibatkan data akunmu.
>
> **Data yang terungkap:** [daftar jenis data, mis. nama dan alamat email].
> **Kapan dan bagaimana:** [waktu dan cara data terungkap, sejauh yang diketahui].
> **Yang sudah kami lakukan:** [langkah penanganan dan pemulihan].
> **Yang sebaiknya kamu lakukan:** [mis. ganti kata sandi bila dipakai di tempat lain].
>
> videobelajar adalah aplikasi demo untuk portofolio. Bila kamu memakai data asli dan ingin datamu dihapus, balas email ini.
>
> Kontak: [email kontak privasi]

Isi di atas memenuhi isi minimum pemberitahuan menurut UU PDP Pasal 46 ayat 2: data yang terungkap, kapan dan bagaimana, serta upaya penanganan dan pemulihan.

## 6. Latihan

Sebelum rilis 1.0 (M6), runbook ini dilatih sekali dengan skenario "kunci API ter-commit ke repo": waktu sampai semua rahasia terkait dirotasi dicatat, dan langkah yang membingungkan diperbaiki di dokumen ini.
