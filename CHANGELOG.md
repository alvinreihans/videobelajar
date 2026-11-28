# Changelog

Semua perubahan penting pada videobelajar dicatat di berkas ini.

Format mengikuti [Keep a Changelog](https://keepachangelog.com/id-ID/1.1.0/), dan versi mengikuti [Semantic Versioning](https://semver.org/lang/id/). Cara memperbarui berkas ini ada di [`CONTRIBUTING.md`](CONTRIBUTING.md#changelog).

Berkas ini mencatat perubahan **yang dirasakan pengguna atau pengembang** per rilis. Riwayat keputusan produk ada di bagian "Riwayat perubahan" [`docs/prd.md`](docs/prd.md).

## [Unreleased]

### Ditambahkan
- Spesifikasi produk lengkap untuk rilis 1.0 dengan pendekatan spec-driven development:
  - PRD ([`docs/prd.md`](docs/prd.md)): peran Siswa dan Admin dengan RBAC dinamis, katalog, checkout dengan Midtrans Sandbox, pembelajaran berbasis modul, pretest, kuis, ujian akhir, sertifikat, mode demo, dan kepatuhan UU PDP.
  - Arsitektur ([`docs/architecture.md`](docs/architecture.md)): Next.js di Vercel, NestJS di Railway, PostgreSQL di Aiven, Vercel Blob, seluruhnya di paket gratis tanpa kartu kredit, pola BFF, rate limiting berlapis, dan 13 catatan keputusan arsitektur (ADR).
  - UI spec ([`docs/ui-spec.md`](docs/ui-spec.md)): token warna dan tipografi dari Figma, varian warna yang lolos WCAG AA, peta layar ke route.
  - Spesifikasi fitur di [`docs/features/`](docs/features/): autentikasi, RBAC, katalog, checkout, pembelajaran, penilaian dan sertifikat, profil, legal, newsletter, masing-masing dengan aturan bernomor dan test penerimaan.
  - Runbook penanganan insiden kebocoran data ([`docs/incident-response.md`](docs/incident-response.md)).
- Referensi gambar layar Figma di [`docs/assets/figma/`](docs/assets/figma/).
- Panduan kontribusi dan git workflow ([`CONTRIBUTING.md`](CONTRIBUTING.md)): `main` khusus rilis, integrasi di `develop`.
- Berkas changelog ini.

## Prototipe - 2026-03-29

Prototipe statis sebelum penomoran versi (tanpa tag).

### Ditambahkan
- Beranda dengan hero, koleksi kursus dengan filter kategori, banner newsletter, dan footer (HTML, Tailwind CSS lewat CDN, JavaScript tanpa framework).
- Halaman login dan registrasi dengan tombol lihat/sembunyikan kata sandi dan pilihan kode negara. Status login disimulasikan dengan `sessionStorage`.
- Foto avatar instruktur dan pengguna sebagai gambar SVG lokal.

[Unreleased]: https://github.com/alvinreihans/videobelajar/compare/main...develop
