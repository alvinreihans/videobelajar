# Spesifikasi Fitur: Legal, Persetujuan, dan Data Pribadi

| | |
|---|---|
| Status | Draft v0.1 |
| Terakhir diubah | 2026-11-28 |
| Story PRD | US-LEG-01 s.d. US-LEG-09 |
| Milestone | M1 (halaman legal, persetujuan), M5 (hapus akun, permintaan data), M6 (tinjauan dan runbook) |
| Rujukan | [`prd.md`](../prd.md) bagian 4.7 (dasar hukum dan keputusan); [`auth.md`](auth.md) (persetujuan saat registrasi, persetujuan ulang); [`newsletter.md`](newsletter.md); [`incident-response.md`](../incident-response.md) |

> Spesifikasi ini mengatur **bagaimana** kewajiban di PRD 4.7 diwujudkan. Dasar hukum dan alasannya ada di PRD. Bukan nasihat hukum. Setiap aturan punya ID (`LEG-Rxx`) dan setiap test punya ID (`LEG-Txx`).

## 1. Halaman legal (US-LEG-01)

| ID | Aturan |
|---|---|
| LEG-R01 | Dua halaman publik: `/kebijakan-privasi` dan `/ketentuan-layanan`. Bisa diindeks, masuk sitemap, ditautkan dari footer, form registrasi, form newsletter, dan halaman checkout. |
| LEG-R02 | Isi ditulis sebagai berkas Markdown di repo (`apps/web/content/legal/`), dirender di server. Riwayat git menjadi jejak perubahan. |
| LEG-R03 | Setiap dokumen memuat di bagian atas: judul, **versi** (`LEGAL_VERSION`, format tanggal `YYYY-MM-DD`), tanggal berlaku, dan pernyataan mode demo: "videobelajar adalah aplikasi demo untuk keperluan portofolio, bukan layanan komersial. Jangan memasukkan data pribadi asli." |
| LEG-R04 | Isi minimum mengikuti PRD 4.7 ("Isi minimum Kebijakan Privasi" dan "Isi minimum Ketentuan Layanan"). Daftar pihak ketiga dan lokasi penyimpanan diisi dari kondisi setup sungguhan (region yang benar-benar dipakai). |
| LEG-R05 | Ketentuan Layanan **tidak** memuat pelepasan tanggung jawab total (PRD 4.7 mode demo). Rumusan batas tanggung jawab: "Kami menerapkan langkah keamanan yang wajar, tetapi tidak dapat menjamin keamanan sistem secara mutlak." |
| LEG-R06 | Perubahan **material** (tujuan pemrosesan baru, pihak ketiga baru, perubahan hak pengguna) menaikkan `LEGAL_VERSION` dan memicu persetujuan ulang (`auth.md` AUTH-R42). Perbaikan redaksi tidak menaikkan versi. Keputusan "material atau bukan" dicatat di pesan commit. |
| LEG-R07 | Tidak ada banner cookie, karena hanya cookie esensial yang dipakai (sesi login). Kebijakan Privasi menjelaskan cookie tersebut. Bila kelak ada cookie non-esensial, banner persetujuan wajib ditambahkan lebih dulu. |

## 2. Persetujuan (US-LEG-02, US-LEG-03)

| ID | Aturan |
|---|---|
| LEG-R08 | Jenis `ConsentRecord`: `TERMS_PRIVACY` dan `AGE` (registrasi, `auth.md`), `NEWSLETTER` (`newsletter.md`). Setiap baris: jenis, versi dokumen, waktu diberikan, waktu ditarik, sumber (`REGISTER`, `RECONSENT`, `NEWSLETTER_FORM`). |
| LEG-R09 | Bukti persetujuan disimpan permanen dan tidak memuat data identitas (PRD v0.18). |
| LEG-R10 | (US-LEG-08, P2) Admin dengan `consent:read` melihat riwayat persetujuan per pengguna di detail pengguna admin. |

## 3. Hapus akun (US-LEG-05)

| ID | Aturan |
|---|---|
| LEG-R11 | Tautan "Hapus Akun" di halaman profil membuka halaman konfirmasi yang menjelaskan akibatnya: akses ke semua kelas hilang, sertifikat tidak lagi berlaku, data identitas dianonimkan, riwayat transaksi tetap tersimpan tanpa identitas, dan tindakan ini tidak bisa dibatalkan. |
| LEG-R12 | Konfirmasi mewajibkan kata sandi saat ini dan mengetik kata `HAPUS`. |
| LEG-R13 | Proses, dalam satu transaksi DB: isi `User.deletedAt`; nama menjadi "Pengguna Terhapus"; email menjadi `deleted-<uuid>@invalid` (domain `.invalid` dicadangkan dan tidak bisa menerima email); `phone`, `passwordHash` dikosongkan; hapus semua sesi; cabut sertifikat (`revokedAt`); tandai berlangganan newsletter dengan email yang sama sebagai ditarik bila pengguna memilihnya. Setelah transaksi: hapus foto dari Vercel Blob (bila gagal, dicoba ulang oleh job `retention-cleanup`). |
| LEG-R14 | Order, payment, enrollment, progres, percobaan, ulasan, bukti persetujuan, dan audit log **tidak dihapus** (PRD v0.18). Ulasan tetap tampil sebagai "Pengguna Terhapus". |
| LEG-R15 | Setelah selesai, pengguna dikeluarkan dan diarahkan ke halaman "Akun kamu sudah dihapus" (pemberitahuan penghapusan, UU PDP Pasal 45). |
| LEG-R16 | Admin Master terakhir tidak bisa menghapus akunnya (`rbac.md` RBAC-R21). Akun demo tidak bisa dihapus (`auth.md` AUTH-R39). |
| LEG-R17 | Dicatat di `AuditLog`: `user.deleted` (hanya ID). |

## 4. Permintaan data (US-LEG-06, US-LEG-09)

| ID | Aturan |
|---|---|
| LEG-R18 | Saluran permintaan (akses, koreksi, penghapusan, tarik persetujuan, keberatan) adalah **email kontak privasi** yang tercantum di Kebijakan Privasi. Ditangani manual oleh pemilik proyek, target respons 3×24 jam (PRD 4.7). Setiap permintaan dan tanggapannya dicatat di berkas log privasi pribadi pemilik (di luar aplikasi). |
| LEG-R19 | Untuk memverifikasi pemohon, pemilik meminta pemohon mengirim permintaan dari email akunnya dan menyebut No. Pesanan atau tanggal registrasi. Data tidak dikirim ke alamat yang berbeda dari email akun. |
| LEG-R20 | (US-LEG-09, P2) Unduh data mandiri: tombol "Unduh Data Saya" di profil menghasilkan file JSON berisi profil, persetujuan, order, enrollment, progres, percobaan (nilai saja), ulasan, sertifikat. Maks 3 kali per hari. |

## 5. Retensi teknis

| ID | Aturan |
|---|---|
| LEG-R21 | Periode retensi mengikuti PRD 4.7. Penegakannya oleh job `retention-cleanup` harian (`architecture.md` bagian 11): hapus sesi kedaluwarsa, kosongkan email `NewsletterSubscriber` yang sudah berhenti berlangganan, selesaikan penghapusan file Blob milik akun terhapus yang sebelumnya gagal. |
| LEG-R22 | Test invarian identitas (`architecture.md` bagian 9): setelah akun dihapus, nama dan email lamanya tidak ditemukan di tabel mana pun. |

## 6. Test penerimaan

| ID | Jenis | Given | When | Then | Rujukan |
|---|---|---|---|---|---|
| LEG-T01 | E | — | Buka kedua halaman legal | Versi, tanggal berlaku, dan pernyataan demo tampil di atas | R03 |
| LEG-T02 | I | — | Cari teks pelepasan tanggung jawab total di Ketentuan Layanan ("tidak bertanggung jawab atas") | Tidak ditemukan | R05 |
| LEG-T03 | E | Siswa dengan 2 kelas, 1 sertifikat, 3 order | Hapus akun dengan kata sandi dan kata `HAPUS` | Keluar, halaman konfirmasi tampil. `User` teranonimkan, sertifikat dicabut, order dan enrollment masih ada | R13, R14, R15 |
| LEG-T04 | I | — | Hapus akun tanpa kata `HAPUS` atau dengan kata sandi salah | Ditolak, tidak ada perubahan | R12 |
| LEG-T05 | I | Akun terhapus | Login dengan email lama | 401, sama seperti email tidak dikenal | R13, `auth.md` AUTH-R18 |
| LEG-T06 | I | Akun terhapus | Pencarian nama dan email lama di semua tabel | Tidak ditemukan | R22 |
| LEG-T07 | I | Admin Master terakhir | Hapus akunnya sendiri | 409 `LAST_ADMIN_MASTER` | R16 |
| LEG-T08 | E | — | Periksa cookie setelah menjelajah halaman publik dan login | Hanya cookie sesi `vb_session` milik aplikasi | R07 |

## 7. Pertanyaan terbuka

1. Alamat email kontak privasi (PRD pertanyaan terbuka).
