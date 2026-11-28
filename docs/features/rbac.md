# Spesifikasi Fitur: Hak Akses Dinamis (RBAC)

| | |
|---|---|
| Status | Draft v0.2 |
| Terakhir diubah | 2026-11-28 |
| Story PRD | US-RBAC-01 s.d. US-RBAC-05, US-ADM-06, bagian akun demo dari US-AUTH-07 |
| Milestone | M3 (fondasi: US-RBAC-03/04, seed role), M4 (UI kelola role: US-RBAC-01/02/05) |
| Rujukan | [`prd.md`](../prd.md) bagian 4.5.1, 4.7; [`architecture.md`](../architecture.md) bagian 7.2; [`auth.md`](auth.md) |

> Setiap aturan punya ID (`RBAC-Rxx`) dan setiap test penerimaan punya ID (`RBAC-Txx`).

## 1. Ruang lingkup

**Termasuk:** katalog permission, role sistem dan role dinamis, pemeriksaan permission di server, kelola role (buat, ubah, hapus), penetapan role ke pengguna, penonaktifan pengguna, jejak audit.

**Tidak termasuk:** kepemilikan data siswa (siswa mengakses kursus dan transaksinya sendiri). Itu diatur oleh pemeriksaan **kepemilikan** di masing-masing fitur, bukan oleh permission. Siswa tidak memiliki permission apa pun.

## 2. Konsep

- **Permission**: satu izin spesifik dengan kode tetap, misalnya `course:publish`. Daftarnya didefinisikan di kode (`packages/shared/permissions.ts`), bukan dibuat lewat UI.
- **Role**: kumpulan permission. Satu pengguna punya tepat satu role (PRD v0.11).
- **Role sistem**: role yang dibuat seed dan **tidak bisa diubah atau dihapus** lewat UI. Ada tiga:

| Role sistem | `systemKey` | Permission | Catatan |
|---|---|---|---|
| **Siswa** | `STUDENT` | Tidak ada | Role bawaan registrasi publik. |
| **Admin Master** | `ADMIN_MASTER` | **Semua**, secara implisit, termasuk permission baru di masa depan | Satu-satunya yang punya `role:manage`. |
| **Admin Demo** | `ADMIN_DEMO` | Tetap, hanya-baca, tanpa data pribadi (bagian 4) | Hanya untuk akun demo yang kredensialnya publik. Dikunci sebagai role sistem agar tidak bisa diberi permission berbahaya secara tidak sengaja. |

- **Role dinamis**: dibuat dan diubah oleh Admin Master. Seed menyediakan dua contoh yang boleh diubah atau dihapus: **Editor Konten** dan **Staf Transaksi**.
- **Akun admin**: tidak ada formulir "buat akun admin". Admin dibuat dengan **menetapkan role admin ke akun yang sudah terdaftar** lewat registrasi publik. Ini menghindari password sementara dan pengiriman email, yang belum ada di 1.0.

## 3. Katalog permission

> v0.2: ditambah `review:moderate` (dari `learning.md`).

Kolom **Data pribadi** = permission ini membuka data pribadi pengguna lain. **Bisa diberikan** = boleh dimasukkan ke role dinamis.

| Kode | Arti | Data pribadi | Bisa diberikan |
|---|---|:-:|:-:|
| `course:read` | Melihat semua kursus di CMS, termasuk draf, struktur bagian/materi, dan pratinjau video | | ✔ |
| `course:write` | Membuat dan mengubah kursus, bagian, materi, harga, promo, status unggulan, metadata SEO | | ✔ |
| `course:publish` | Mengubah status kursus (`DRAFT` / `PUBLISHED` / `ARCHIVED`) | | ✔ |
| `course:delete` | Menghapus kursus | | ✔ |
| `category:read` | Melihat kategori di CMS | | ✔ |
| `category:write` | Membuat, mengubah, mengurutkan, menonaktifkan kategori | | ✔ |
| `instructor:read` | Melihat profil instruktur di CMS | | ✔ |
| `instructor:write` | Membuat dan mengubah profil instruktur | | ✔ |
| `review:moderate` | Melihat daftar ulasan (nama penulis disingkat seperti tampilan publik) serta menyembunyikan dan memunculkan kembali ulasan (`learning.md` LRN-R38) | | ✔ |
| `stats:read` | Melihat statistik agregat (jumlah pengguna, kursus, pendaftaran, transaksi per status), tanpa data per orang | | ✔ |
| `role:read` | Melihat daftar role beserta permission-nya (tanpa daftar penggunanya) | | ✔ |
| `user:read` | Melihat daftar dan detail pengguna (nama, email, telepon, role, status) | ✔ | ✔ |
| `user:disable` | Menonaktifkan dan mengaktifkan kembali akun Siswa (lihat RBAC-R17) | ✔ | ✔ |
| `order:read` | Melihat daftar dan detail transaksi beridentitas | ✔ | ✔ |
| `newsletter:read` | Melihat daftar pelanggan newsletter | ✔ | ✔ |
| `newsletter:export` | Mengekspor daftar pelanggan newsletter (CSV) | ✔ | ✔ |
| `consent:read` | Melihat bukti persetujuan per pengguna (US-LEG-08) | ✔ | ✔ |
| `audit:read` | Melihat jejak audit | ✔ | ✔ |
| `role:manage` | Membuat, mengubah, menghapus role dinamis, dan menetapkan role ke pengguna | ✔ | **Tidak** (hanya Admin Master) |

**Permission Admin Demo (tetap):** `course:read`, `category:read`, `instructor:read`, `stats:read`, `role:read`.

**Seed role dinamis (contoh, boleh diubah):**
- **Editor Konten:** `course:read`, `course:write`, `course:publish`, `category:read`, `category:write`, `instructor:read`, `instructor:write`, `review:moderate`, `stats:read`.
- **Staf Transaksi:** `order:read`, `stats:read`, `user:read`, `newsletter:read`.

## 4. Aturan

### 4.1 Katalog dan sinkronisasi

| ID | Aturan |
|---|---|
| RBAC-R01 | Daftar permission di kode adalah sumber kebenaran. Saat API start, kode baru ditambahkan ke tabel `Permission`, dan atribut (deskripsi, data pribadi, bisa diberikan) diperbarui dari kode. |
| RBAC-R02 | Kode yang dihapus dari kode ditandai `deprecatedAt`, dilepas dari semua role, dan dicatat di audit log. Permission usang tidak bisa diberikan lagi. |
| RBAC-R03 | Setiap permission baru **wajib** dinilai: apakah membuka data pribadi, dan apakah bisa diberikan. Ini dicek saat review kode (bagian dari definisi permission di `permissions.ts`). |

### 4.2 Pemeriksaan akses

| ID | Aturan |
|---|---|
| RBAC-R04 | Setiap endpoint di bawah `/admin/*` wajib mendeklarasikan permission dengan `@RequirePermission(...)`. **Tolak secara bawaan**: sebuah test memeriksa semua route admin dan gagal bila ada yang tanpa deklarasi. |
| RBAC-R05 | Tanpa sesi: 401 `UNAUTHENTICATED`. Dengan sesi tetapi tanpa permission: 403 `FORBIDDEN`. |
| RBAC-R06 | Admin Master lolos semua pemeriksaan permission secara implisit. |
| RBAC-R07 | Respons endpoint yang dilindungi permission **tanpa** tanda data pribadi tidak boleh memuat data pribadi pengguna lain, termasuk nama atau email admin yang membuat/mengubah data. Data seperti itu hanya muncul lewat endpoint ber-`audit:read` atau ber-`user:read`. |
| RBAC-R08 | Halaman `/admin` di Next.js juga memeriksa permission di server sebelum render. Menu dan tombol yang tidak diizinkan disembunyikan, dan form dirender hanya-baca bila pengguna hanya punya permission `:read`. Ini kenyamanan UI, bukan pengaman. Pengamannya RBAC-R04. |
| RBAC-R09 | Halaman `/admin` dapat dibuka oleh pengguna yang punya minimal satu permission. Siswa yang membukanya mendapat 403 dengan tautan kembali ke beranda. |
| RBAC-R10 | Permission pengguna di-cache di memori API paling lama 60 detik. Setiap perubahan role pengguna atau perubahan permission sebuah role **langsung** menghapus cache yang terdampak, sehingga pada satu instance perubahan berlaku seketika. Batas 60 detik hanya berlaku bila kelak ada lebih dari satu instance. |

### 4.3 Kelola role (`role:manage`, US-RBAC-01)

| ID | Aturan |
|---|---|
| RBAC-R11 | Nama role wajib, 2–50 karakter, unik tanpa membedakan huruf besar/kecil. Deskripsi opsional, maks 200 karakter. |
| RBAC-R12 | Role sistem (Siswa, Admin Master, Admin Demo) tidak bisa diubah nama, permission, atau dihapus: 403 `SYSTEM_ROLE_IMMUTABLE`. |
| RBAC-R13 | Permission yang tidak bisa diberikan (`role:manage`) atau sudah usang ditolak: 400 `PERMISSION_NOT_GRANTABLE`. Kode yang tidak dikenal: 400 `UNKNOWN_PERMISSION`. |
| RBAC-R14 | Role tanpa permission boleh disimpan, tetapi UI menampilkan peringatan bahwa pemegangnya tidak bisa membuka panel admin. |
| RBAC-R15 | Role yang masih dipakai minimal satu pengguna tidak bisa dihapus: 409 `ROLE_IN_USE`, dengan jumlah pengguna yang memakainya. |
| RBAC-R16 | Di UI, permission yang membuka data pribadi ditandai jelas ("Membuka data pribadi pengguna"), agar Admin Master sadar saat memberikannya. |

### 4.4 Penetapan role dan status pengguna (US-RBAC-02, US-ADM-06)

| ID | Aturan |
|---|---|
| RBAC-R17 | `user:disable` hanya berlaku untuk akun ber-role **Siswa**. Menonaktifkan atau mengaktifkan akun ber-role admin hanya bisa oleh Admin Master. |
| RBAC-R18 | Menetapkan role hanya oleh pemegang `role:manage` (Admin Master). Role yang bisa ditetapkan: Siswa, Admin Master, dan role dinamis. **Admin Demo tidak bisa ditetapkan** ke akun mana pun lewat UI, karena hanya untuk akun demo hasil seed. |
| RBAC-R19 | "Mencabut" role admin berarti menetapkan kembali role **Siswa**. |
| RBAC-R20 | Pengguna tidak bisa mengubah role atau menonaktifkan **dirinya sendiri**: 403 `CANNOT_MODIFY_SELF`. |
| RBAC-R21 | Akun Admin Master aktif terakhir tidak bisa diturunkan rolenya, dinonaktifkan, atau dihapus: 409 `LAST_ADMIN_MASTER`. Pemeriksaan ini dilakukan di dalam transaksi database agar dua permintaan bersamaan tidak bisa sama-sama lolos. |
| RBAC-R22 | Role dan status akun demo (`isDemo`) tidak bisa diubah lewat UI: 403 `DEMO_ACCOUNT_RESTRICTED`. |
| RBAC-R23 | Akun yang dihapus (`deletedAt`) tidak bisa ditetapkan role. |
| RBAC-R24 | Menetapkan role Admin Master meminta konfirmasi tambahan di UI ("Pengguna ini akan punya akses penuh, termasuk mengelola semua admin."). |
| RBAC-R25 | Menonaktifkan akun menghapus semua sesinya (lihat `auth.md` AUTH-R33). Mengubah role **tidak** menghapus sesi, karena cache permission langsung diperbarui (RBAC-R10). |

### 4.5 Jejak audit (US-RBAC-05)

| ID | Aturan |
|---|---|
| RBAC-R26 | Dicatat di `AuditLog`: `role.created`, `role.updated` (dengan daftar permission sebelum dan sesudah), `role.deleted`, `user.role_changed` (role lama dan baru), `user.disabled`, `user.enabled`, `permission.deprecated`. Setiap entri memuat pelaku, target, dan waktu. |
| RBAC-R27 | Upaya akses yang ditolak (403) di endpoint admin dicatat di log aplikasi (bukan `AuditLog`) dengan `userId` dan kode permission yang kurang, untuk mendeteksi penyalahgunaan. |

## 5. Halaman

| Path | Permission | Isi |
|---|---|---|
| `/admin` | permission apa pun | Ringkasan dan menu sesuai permission. |
| `/admin/role` | `role:read` | Daftar role: nama, jenis (sistem/dinamis), jumlah permission. Jumlah pengguna per role hanya tampil bagi `user:read`. |
| `/admin/role/baru`, `/admin/role/[id]` | `role:manage` (ubah), `role:read` (lihat) | Form nama, deskripsi, dan checkbox permission yang dikelompokkan per area (Konten, Pengguna, Transaksi, Newsletter, Sistem), dengan label data pribadi (RBAC-R16). Role sistem tampil hanya-baca. |
| `/admin/pengguna` | `user:read` | Daftar pengguna dengan pencarian nama/email, filter role dan status. Aksi "Ubah role" (`role:manage`), "Nonaktifkan/Aktifkan" (`user:disable` atau Admin Master sesuai RBAC-R17). |
| `/admin/audit` | `audit:read` | Daftar entri audit dengan filter jenis, pelaku, dan rentang tanggal. |

## 6. Kontrak API

Format error sama dengan `auth.md` bagian 5.1. Kode error tambahan:

| Kode | HTTP | Aturan |
|---|---|---|
| `FORBIDDEN` | 403 | RBAC-R05 |
| `SYSTEM_ROLE_IMMUTABLE` | 403 | RBAC-R12 |
| `PERMISSION_NOT_GRANTABLE` | 400 | RBAC-R13 |
| `UNKNOWN_PERMISSION` | 400 | RBAC-R13 |
| `ROLE_NAME_TAKEN` | 409 | RBAC-R11 |
| `ROLE_IN_USE` | 409 | RBAC-R15 |
| `CANNOT_MODIFY_SELF` | 403 | RBAC-R20 |
| `LAST_ADMIN_MASTER` | 409 | RBAC-R21 |
| `DEMO_ACCOUNT_RESTRICTED` | 403 | RBAC-R22 |

| Endpoint | Permission | Keterangan |
|---|---|---|
| `GET /admin/permissions` | `role:read` | Katalog: `code`, `description`, `group`, `isPii`, `isGrantable`. |
| `GET /admin/roles` | `role:read` | Daftar role. Field `userCount` hanya disertakan bila pemanggil punya `user:read`. |
| `GET /admin/roles/:id` | `role:read` | Detail role beserta kode permission. |
| `POST /admin/roles` | `role:manage` | Body: `{ "name", "description", "permissions": ["course:read", ...] }`. 201. |
| `PATCH /admin/roles/:id` | `role:manage` | Body sebagian dari di atas. `permissions` mengganti seluruh daftar. |
| `DELETE /admin/roles/:id` | `role:manage` | 204. |
| `GET /admin/users` | `user:read` | Query: `q`, `roleId`, `status`, `page`, `pageSize` (maks 50). |
| `PUT /admin/users/:id/role` | `role:manage` | Body: `{ "roleId": "..." }`. 204. |
| `POST /admin/users/:id/disable` | `user:disable` atau Admin Master (RBAC-R17) | 204. |
| `POST /admin/users/:id/enable` | sama | 204. |
| `GET /admin/audit-logs` | `audit:read` | Query: `type`, `actorId`, `from`, `to`, `page`. |

`GET /me` (lihat `auth.md`) mengembalikan `permissions`: untuk Admin Master berisi semua kode aktif, untuk role lain berisi kode role-nya.

## 7. Test penerimaan

Jenis: **U** = unit, **I** = integrasi (API + DB), **E** = end-to-end.

| ID | Jenis | Given | When | Then | Rujukan |
|---|---|---|---|---|---|
| RBAC-T01 | U | Semua route NestJS terdaftar | Test memindai route `/admin/*` | Gagal bila ada route tanpa `@RequirePermission` | R04 |
| RBAC-T02 | I | Pengguna Siswa login | `GET /admin/roles` | 403 `FORBIDDEN`. Tanpa sesi: 401 | R05 |
| RBAC-T03 | I | Role dinamis tanpa `course:publish` | Pemegangnya mempublikasikan kursus | 403. Setelah Admin Master menambah `course:publish` ke role itu, request yang sama langsung 200 | R10, US-RBAC-03 |
| RBAC-T04 | I | Admin Master | Membuat role dengan `role:manage` | 400 `PERMISSION_NOT_GRANTABLE` | R13 |
| RBAC-T05 | I | Admin Master | Mengubah permission role Admin Demo, atau menghapus role Siswa | 403 `SYSTEM_ROLE_IMMUTABLE` | R12 |
| RBAC-T06 | I | Role "Editor Konten" dipakai 2 pengguna | Menghapus role itu | 409 `ROLE_IN_USE` dengan jumlah 2 | R15 |
| RBAC-T07 | I | Hanya ada satu Admin Master aktif | Admin Master itu menurunkan rolenya sendiri | 403 `CANNOT_MODIFY_SELF` | R20 |
| RBAC-T08 | I | Dua Admin Master, A dan B | A dan B **bersamaan** saling menurunkan role satu sama lain | Paling banyak satu yang berhasil, selalu tersisa minimal satu Admin Master aktif | R21 |
| RBAC-T09 | I | Staf dengan `user:disable` | Menonaktifkan akun Siswa, lalu akun Editor Konten | Siswa: 204 dan semua sesinya terhapus. Editor Konten: 403 | R17, R25 |
| RBAC-T10 | I | Admin Master | Menetapkan role Admin Demo ke pengguna biasa, atau mengubah role akun demo | 403 | R18, R22 |
| RBAC-T11 | E | Login sebagai Admin Demo | Menjelajah panel admin | Bisa melihat kursus, kategori, instruktur, role, statistik. Menu Pengguna, Transaksi, Newsletter, Audit tidak tampil. Form tampil hanya-baca tanpa tombol simpan | R08, US-AUTH-07 |
| RBAC-T12 | I | Login sebagai Admin Demo | Memanggil langsung `GET /admin/users`, `GET /admin/orders`, `GET /admin/newsletter/export`, `PATCH /admin/courses/:id` | Semua 403 | US-AUTH-07, R04 |
| RBAC-T13 | I | Login sebagai Admin Demo | `GET /admin/courses/:id` | Respons tidak memuat nama atau email admin pembuat/pengubah | R07 |
| RBAC-T14 | I | Role "Editor Konten" | Admin Master mengubah permission role itu | Entri `role.updated` dengan daftar sebelum/sesudah tercatat | R26 |
| RBAC-T15 | I | Permission `x:y` ada di DB dan dipakai sebuah role, lalu dihapus dari kode | API start | `x:y` ditandai usang, dilepas dari role, tercatat di audit | R02 |
| RBAC-T16 | E | Admin Master di `/admin/role/baru` | Mencentang `order:read` | Label "Membuka data pribadi pengguna" terlihat di samping permission itu | R16 |

## 8. Pertanyaan terbuka

Tidak ada. Perubahan di PRD akibat spesifikasi ini: Admin Demo menjadi role sistem, dan akun admin dibuat dengan menetapkan role ke akun terdaftar (lihat `prd.md` v0.17).
