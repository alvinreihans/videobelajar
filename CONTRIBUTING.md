# Panduan Kontribusi dan Git Workflow

Proyek ini memakai **spec-driven development**: spesifikasi di [`docs/`](docs/) adalah sumber kebenaran, dan kode mengikuti spesifikasi. Dokumen ini menjelaskan cara bekerja dengan Git di repo ini.

## Ringkasan

```mermaid
gitGraph
    commit id: "v0.1.0"
    branch develop
    checkout develop
    branch feature/auth-register
    checkout feature/auth-register
    commit id: "feat(api): register"
    commit id: "test(api): AUTH-T01..T07"
    checkout develop
    merge feature/auth-register id: "squash"
    branch fix/login-redirect
    checkout fix/login-redirect
    commit id: "fix(web): next param"
    checkout develop
    merge fix/login-redirect id: "squash "
    checkout main
    merge develop id: "release v0.2.0" tag: "v0.2.0"
    branch hotfix/webhook-signature
    checkout hotfix/webhook-signature
    commit id: "fix(api): signature"
    checkout main
    merge hotfix/webhook-signature tag: "v0.2.1"
    checkout develop
    merge main id: "back-merge"
```

| Branch | Fungsi | Dibuat dari | Masuk ke | Deploy |
|---|---|---|---|---|
| `main` | **Hanya kode yang dirilis.** Setiap commit di `main` adalah versi yang berjalan di produksi. | — | — | Produksi (Vercel + Railway) |
| `develop` | Integrasi pekerjaan yang sudah selesai dan lolos CI. | `main` (sekali di awal) | `main` lewat PR rilis | Tidak ada |
| `feature/*` | Fitur baru | `develop` | `develop` | Preview Vercel (frontend saja) |
| `fix/*` | Perbaikan bug yang belum dirilis | `develop` | `develop` | Preview Vercel |
| `docs/*` | Perubahan spesifikasi atau dokumentasi saja | `develop` | `develop` | — |
| `chore/*` | Tooling, dependensi, CI | `develop` | `develop` | — |
| `hotfix/*` | Perbaikan mendesak untuk produksi | `main` | `main`, lalu `main` digabung balik ke `develop` | Produksi |

## Aturan

1. **Tidak ada commit langsung ke `main` atau `develop`.** Semua perubahan lewat pull request.
2. **`main` hanya menerima PR dari `develop` (rilis) atau `hotfix/*`.** Sebuah job CI menolak PR ke `main` dari branch lain.
3. **Spesifikasi dulu.** Perubahan perilaku harus sudah tercermin di `docs/`. Bila implementasi perlu menyimpang dari spesifikasi, spesifikasi diubah **di PR yang sama**, dengan alasannya.
4. **PR kecil dan fokus**: satu fitur atau satu perbaikan. Targetnya bisa direview dalam 15 menit.
5. **CI wajib hijau** sebelum merge: lint (termasuk batas dependensi antar app), typecheck, test, isolated build, contract check (lihat `docs/architecture.md` bagian 4.1 dan 16).
6. **Tidak ada force push** ke `main` dan `develop`.

## Nama branch

`<jenis>/<deskripsi-singkat>`, huruf kecil dan tanda hubung. Contoh: `feature/auth-register`, `feature/checkout-midtrans`, `fix/catalog-slug-redirect`, `docs/learning-spec`, `hotfix/webhook-signature`.

## Commit

Mengikuti [Conventional Commits](https://www.conventionalcommits.org/), seperti riwayat repo sejauh ini.

```
<jenis>(<scope>): <ringkasan dalam bentuk perintah>

<isi opsional: apa dan mengapa>

Refs: AUTH-R19, AUTH-T08
```

- **Jenis:** `feat`, `fix`, `docs`, `test`, `refactor`, `perf`, `chore`, `ci`, `build`.
- **Scope:** `web`, `api`, `shared`, `docs`, `ci`, `deps`.
- **Footer `Refs`:** ID aturan atau test dari spesifikasi yang diimplementasikan atau diubah. Ini yang menghubungkan kode dengan spesifikasi.
- Perubahan yang merusak kompatibilitas API ditandai `!` (mis. `feat(api)!: ...`) dan dijelaskan di footer `BREAKING CHANGE:`.

## Pull request

- **Ke `develop`:** di-merge dengan **squash**. Judul PR menjadi pesan commit, jadi judul PR mengikuti format Conventional Commits.
- **Rilis (`develop` → `main`):** sebelum membuka PR rilis, buat commit di `develop` yang memindahkan isi `[Unreleased]` di `CHANGELOG.md` ke bagian `vX.Y.Z` bertanggal. Judul PR `release: vX.Y.Z`, di-merge dengan **merge commit** (bukan squash) agar riwayat `develop` tetap terbaca. Setelah merge, buat tag `vX.Y.Z` di `main` dan GitHub Release yang isinya disalin dari bagian versi itu di `CHANGELOG.md`.
- **Hotfix:** PR `hotfix/*` → `main` yang sekaligus menambah bagian versi patch di `CHANGELOG.md`, rilis sebagai versi patch, lalu buka PR `main` → `develop` agar perbaikan dan catatan changelog-nya tidak hilang di rilis berikutnya.

Isi PR (templat ada di `.github/pull_request_template.md`):
- Apa yang berubah dan mengapa.
- ID spesifikasi yang terkait (`AUTH-Rxx`, `PAY-Txx`, dst.).
- Cara menguji, dan tangkapan layar untuk perubahan UI.
- Daftar periksa: spesifikasi diperbarui bila perlu, `CHANGELOG.md` diperbarui bila perubahan dirasakan pengguna atau pengembang, test ditambahkan, tidak ada rahasia atau data pribadi asli di kode, migrasi DB kompatibel ke belakang.

Proyek dikerjakan satu orang, jadi persetujuan reviewer tidak diwajibkan. Sebagai gantinya, setiap PR melewati **review mandiri** memakai daftar periksa di atas sebelum merge.

## Changelog

[`CHANGELOG.md`](CHANGELOG.md) mengikuti format [Keep a Changelog](https://keepachangelog.com/id-ID/1.1.0/) dan ditulis dalam Bahasa Indonesia.

- **Setiap PR** yang mengubah sesuatu yang dirasakan pengguna atau pengembang (fitur, perilaku, API, konfigurasi, dependensi penting, perbaikan bug, keamanan) **wajib** menambah baris di bagian `## [Unreleased]`, di bawah salah satu kategori: **Ditambahkan**, **Diubah**, **Usang**, **Dihapus**, **Diperbaiki**, **Keamanan**.
- Tulis dari sudut pandang pembaca, bukan dari isi commit. Contoh: "Siswa bisa mengganti metode pembayaran untuk pesanan yang belum dibayar", bukan "add change-method endpoint".
- Perubahan yang tidak dirasakan siapa pun (refactor internal, test, perbaikan typo) tidak perlu dicatat.
- Perubahan yang merusak kompatibilitas API ditulis di **Diubah** atau **Dihapus** dengan awalan **BREAKING:**.
- Masalah keamanan yang belum diperbaiki tidak ditulis rinci sebelum rilis perbaikannya.
- Saat rilis, isi `[Unreleased]` dipindah ke bagian versi baru (`## [0.2.0] - YYYY-MM-DD`), dan tautan perbandingan di bagian bawah berkas diperbarui.

## Versi

[Semantic Versioning](https://semver.org/). Selama 0.x, minor naik per milestone:

| Rilis | Isi |
|---|---|
| `v0.1.0` | M0 Fondasi |
| `v0.2.0` | M1 Publik + Auth |
| `v0.3.0` | M2 Checkout + Belajar |
| `v0.4.0` | M3 CMS |
| `v0.5.0` | M4 Penilaian dan Sertifikat |
| `v0.6.0` | M5 P1 |
| `v1.0.0` | M6 Hardening, rilis 1.0 |

## Deployment

- **Produksi hanya dari `main`.** Vercel memakai `main` sebagai production branch. Railway hanya men-deploy dari `main`. Migrasi database (`prisma migrate deploy`) berjalan saat API di-deploy, jadi migrasi hanya terjadi saat rilis.
- **Preview Vercel** dibuat otomatis untuk setiap PR, untuk memeriksa tampilan. Karena seluruh stack di paket gratis (Railway Free hanya 1 project, Aiven Free hanya 1 database), **tidak ada lingkungan staging untuk API**. Preview frontend memakai API produksi, sehingga:
  - Preview hanya untuk memeriksa tampilan dan alur yang tidak butuh endpoint baru.
  - Perubahan API diuji di CI (Postgres di container, `DummyProvider`), bukan di preview.
  - Perubahan API wajib kompatibel ke belakang (`docs/architecture.md` bagian 4.1 aturan 6), agar frontend lama dan baru sama-sama berjalan selama rilis.
- **Migrasi database** dibuat kompatibel ke belakang: tambah kolom atau tabel boleh langsung, menghapus atau mengganti nama kolom dilakukan dua tahap di dua rilis.
- **Job terjadwal** (GitHub Actions) berjalan dari default branch dan hanya memanggil API produksi.

## Pengaturan GitHub (sekali)

- Default branch: `main` (pengunjung repo melihat versi stabil). PR fitur harus diarahkan ke `develop` secara manual, dan CI menolak PR fitur yang diarahkan ke `main`.
- Branch protection untuk `main` dan `develop`: wajib lewat PR, wajib status check CI lolos, larang force push dan penghapusan branch. Fitur ini tersedia gratis untuk repo publik.
- Merge yang diizinkan: squash (untuk `develop`) dan merge commit (untuk rilis dan hotfix ke `main`).
- Hapus branch otomatis setelah PR di-merge.
