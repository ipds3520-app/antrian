<!-- Improved compatibility of back to top link: See: https://github.com/othneildrew/Best-README-Template/pull/73 -->
<a id="readme-top"></a>

<!-- PROJECT SHIELDS -->
[![Contributors][contributors-shield]][contributors-url]
[![Forks][forks-shield]][forks-url]
[![Stargazers][stars-shield]][stars-url]
[![Issues][issues-shield]][issues-url]

<!-- PROJECT LOGO -->
<br />
<div align="center">
  <h3 align="center">Sistem Antrean BPS</h3>

  <p align="center">
    Aplikasi antrean pelayanan online untuk Badan Pusat Statistik.
    <br />
    <a href="docs/API.md"><strong>Explore the docs »</strong></a>
    <br />
    <br />
    <a href="https://github.com/ipds3520-app/antrian/issues/new?labels=bug">Report Bug</a>
    &middot;
    <a href="https://github.com/ipds3520-app/antrian/issues/new?labels=enhancement">Request Feature</a>
  </p>
</div>

<!-- TABLE OF CONTENTS -->
<details>
  <summary>Table of Contents</summary>
  <ol>
    <li>
      <a href="#about-the-project">About The Project</a>
      <ul>
        <li><a href="#built-with">Built With</a></li>
      </ul>
    </li>
    <li>
      <a href="#getting-started">Getting Started</a>
      <ul>
        <li><a href="#prerequisites">Prerequisites</a></li>
        <li><a href="#installation">Installation</a></li>
      </ul>
    </li>
    <li><a href="#usage">Usage</a></li>
    <li><a href="#roadmap">Roadmap</a></li>
    <li><a href="#contributing">Contributing</a></li>
  </ol>
</details>

<!-- ABOUT THE PROJECT -->
## About The Project

Sistem Antrean BPS adalah aplikasi antrean pelayanan publik dengan satu peran
internal:

- **Publik** dapat melihat antrean hari ini di halaman utama tanpa login.
- **Admin** masuk untuk mengelola data pelayanan: melihat seluruh riwayat,
  mengubah status, menghapus data, serta melihat laporan per periode dan
  mengekspornya ke Excel/CSV.

Halaman utama menampilkan antrean hari ini secara publik tanpa perlu login,
lengkap dengan pengalih tema terang/gelap dan tombol menuju login admin.
Tidak ada pendaftaran atau login pengguna umum; aplikasi ini dikelola
sepenuhnya oleh admin.

Berikut alasan aplikasi ini dibuat:

- Mempermudah masyarakat melihat nomor antrean layanan BPS tanpa datang lebih
  awal.
- Memberi petugas satu tempat untuk memantau dan menyelesaikan pelayanan.
- Menyediakan laporan berkala yang siap diekspor untuk kebutuhan administrasi.

> **Istilah:** antarmuka memakai **Pelayanan** untuk data yang dikelola admin
> dan **Antrean** untuk daftar/nomor antrean publik. Nama teknis lama seperti
> tabel `appointments` dan path `/api/admin/appointments` tetap dipakai agar
> kompatibel.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

### Built With

* [![Next.js][Next.js]][Next-url]
* [![React][React.js]][React-url]
* [![TypeScript][TypeScript]][TypeScript-url]
* [![Supabase][Supabase]][Supabase-url]
* [![Tailwind CSS][Tailwind.css]][Tailwind-url]
* [react-data-table-component](https://reactdatatable.com) untuk tabel admin

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- GETTING STARTED -->
## Getting Started

Ikuti langkah berikut untuk menjalankan project di lingkungan lokal.

### Prerequisites

Pastikan perangkat sudah memiliki:

* Node.js 20 atau lebih baru
  ```sh
  node --version
  ```
* npm
  ```sh
  npm install npm@latest -g
  ```
* Project [Supabase](https://supabase.com) beserta URL dan publishable key-nya.

### Installation

1. Clone repository
   ```sh
   git clone https://github.com/ipds3520-app/antrian.git
   ```
2. Masuk ke folder project dan install dependency
   ```sh
   cd antrian
   npm install
   ```
3. Salin file environment
   ```sh
   cp .env.example .env.local
   ```
4. Isi `.env.local`

   | Variable | Wajib | Keterangan |
   | --- | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | Ya | URL project Supabase. |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Ya | Publishable/anon key Supabase untuk akses database. |
   | `NEXT_PUBLIC_APP_URL` | Ya | Base URL aplikasi, misalnya `http://localhost:3000`. |
   | `NEXT_PUBLIC_APP_TIMEZONE` | Tidak | Default `Asia/Jakarta`. |
   | `AUTH_SECRET` | Production | Secret untuk menandatangani token sesi admin. |
   | `SESSION_TTL_MINUTES` | Tidak | Masa berlaku sesi admin, default `60` menit. |

5. Siapkan tabel di Supabase schema `public`

   | Tabel | Kolom yang dipakai |
   | --- | --- |
   | `users` | `id`, `created_at`, `email`, `name`, `role`, `password`, `phone` |
   | `appointments` | `id`, `created_at`, `name`, `email`, `booked_date`, `time`, `service`, `phone`, `queue_number`, `status`, `completed_at` |

   `users.id` dan `appointments.id` menggunakan bigint/int8 yang dibuat otomatis
   oleh database. Tabel `users` hanya dipakai untuk akun admin. Jika nama kolom
   di project Supabase berbeda (misalnya `queue_no`), sesuaikan tipe di
   `lib/types.ts`.

6. Siapkan akun admin. Admin harus ada di tabel `users` dengan `role = 'admin'`
   dan password berupa hash bcrypt:
   ```sh
   npm run hash-password -- "password-rahasia"
   ```
   ```sql
   update users
   set role = 'admin',
       password = '$2b$12$...hasil-hash...'
   where email = 'admin@example.com';
   ```
   Akun admin masuk melalui `/auth/admin`. Password plaintext lama masih bisa
   dipakai sebagai fallback, tetapi bcrypt sangat disarankan.

7. Jalankan development server
   ```sh
   npm run dev
   ```
8. Buka [http://localhost:3000](http://localhost:3000)

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- USAGE EXAMPLES -->
## Usage

### Halaman dan peran

| Path | Akses | Fungsi |
| --- | --- | --- |
| `/` | Publik | Menampilkan antrean hari ini, statistik singkat, pengalih tema, dan tombol Masuk Admin. |
| `/auth/admin` | Publik | Login admin dengan email + password. |
| `/admin/today` | Admin | Melihat daftar antrean pelayanan hari ini (hanya lihat). |
| `/admin/dashboard` | Admin | Tabel pelayanan dengan multi-pilih, aksi massal (ubah status/hapus), filter kolom, filter pencarian/layanan/tanggal, dan paginasi. |
| `/admin/reports` | Admin | Laporan per hari/bulan/tahun/kustom dengan ekspor Excel dan CSV. |

### Alur autentikasi

Aplikasi ini **hanya untuk admin**. Pengunjung publik tidak perlu akun.

1. Admin membuka `/auth/admin`.
2. Form login memanggil `POST /api/admin/auth/login` dengan
   `{ "email": "...", "password": "..." }`.
3. Sesi disimpan pada cookie `HttpOnly` bernama `antrian_session`.
4. Admin diarahkan ke `/admin/dashboard`. Setiap halaman dan API admin
   memverifikasi `role = 'admin'`.
5. Sesi berakhir sesuai `SESSION_TTL_MINUTES`; admin harus login ulang.
6. Logout kapan saja lewat `DELETE /api/auth/session`.

### Pengelolaan pelayanan

- Admin melihat seluruh riwayat pelayanan dari semua tanggal.
- Filter admin: pencarian (`q`), layanan, dan rentang tanggal dari/sampai.
- Tabel admin mendukung filter per kolom, pengurutan, pemilihan banyak baris,
  dan jumlah baris per halaman.
- Aksi massal untuk baris terpilih: ubah status satu arah sesuai status baris
  (proses → selesai atau selesai → proses) dan hapus, dengan konfirmasi.
- Aksi per baris: ubah status dan hapus.
- Status pelayanan: `proses` (biru) atau `selesai` (hijau).
- Nomor antrean dihitung per tanggal + layanan.
- Layanan yang tersedia: `rekomendasi_statistik`, `konsultasi_statistik`,
  `perpustakaan`.

### API

Dokumentasi lengkap ada di [`docs/API.md`](docs/API.md).

Ringkasan endpoint:

| Method | Path | Akses |
| --- | --- | --- |
| `GET` | `/api` | publik |
| `GET` | `/api/services` | publik |
| `POST` | `/api/admin/auth/login` | publik |
| `GET` / `DELETE` | `/api/auth/session` | admin |
| `GET` | `/api/admin/appointments` | admin |
| `GET` / `PATCH` / `DELETE` | `/api/admin/appointments/:id` | admin |
| `GET` | `/api/admin/reports` | admin |

### Catatan database

- Project memakai tabel Supabase `users` dan `appointments` di schema `public`.
- Operasi database menggunakan `@supabase/supabase-js` dengan key
  publishable/anon (Row Level Security berlaku sesuai konfigurasi Supabase).
- Tipe data row dipusatkan di `lib/types.ts`.

### Struktur utama

```text
app/
  page.tsx            # antrean publik hari ini
  auth/admin          # login admin
  admin/today         # daftar antrean pelayanan hari ini (lihat saja)
  admin/dashboard     # tabel pelayanan (react-data-table-component)
  admin/reports       # laporan & ekspor pelayanan
  api/...             # API publik & admin
components/
  queue-dashboard.tsx # tampilan antrean publik
  admin-login-form.tsx
  app-header.tsx
  ui/                 # primitif shadcn/ui
lib/
  supabase.ts         # Supabase client (database)
  types.ts            # tipe DTO & schema baris database
  auth.ts             # token sesi
  session.ts          # sesi admin dari cookie / bearer token
  appointments.ts     # validasi, CRUD pelayanan, queue number
  reports.ts          # rentang periode & ringkasan laporan
  export.ts           # ekspor CSV & Excel
```

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- ROADMAP -->
## Roadmap

- [x] Halaman publik antrean hari ini dengan tema terang/gelap
- [x] Autentikasi khusus admin
- [x] Dashboard admin dengan tabel modern, filter kolom, dan aksi massal
- [x] Laporan per hari/bulan/tahun/kustom dengan ekspor Excel & CSV
- [ ] Pengujian otomatis (unit & end-to-end)

Lihat [open issues](https://github.com/ipds3520-app/antrian/issues) untuk daftar
fitur yang diusulkan dan masalah yang diketahui.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- CONTRIBUTING -->
## Contributing

Jika Anda memiliki saran yang dapat membuat project ini lebih baik, silakan
fork repo dan buat pull request. Anda juga dapat membuka issue dengan tag
"enhancement". Jangan lupa beri bintang pada project ini! Terima kasih!

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Top contributors:

<a href="https://github.com/ipds3520-app/antrian/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=ipds3520-app/antrian" alt="contrib.rocks image" />
</a>

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- MARKDOWN LINKS & IMAGES -->
<!-- https://www.markdownguide.org/basic-syntax/#reference-style-links -->
[contributors-shield]: https://img.shields.io/github/contributors/ipds3520-app/antrian.svg?style=for-the-badge
[contributors-url]: https://github.com/ipds3520-app/antrian/graphs/contributors
[forks-shield]: https://img.shields.io/github/forks/ipds3520-app/antrian.svg?style=for-the-badge
[forks-url]: https://github.com/ipds3520-app/antrian/network/members
[stars-shield]: https://img.shields.io/github/stars/ipds3520-app/antrian.svg?style=for-the-badge
[stars-url]: https://github.com/ipds3520-app/antrian/stargazers
[issues-shield]: https://img.shields.io/github/issues/ipds3520-app/antrian.svg?style=for-the-badge
[issues-url]: https://github.com/ipds3520-app/antrian/issues
[Next.js]: https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white
[Next-url]: https://nextjs.org/
[React.js]: https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB
[React-url]: https://react.dev/
[TypeScript]: https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white
[TypeScript-url]: https://www.typescriptlang.org/
[Supabase]: https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white
[Supabase-url]: https://supabase.com/
[Tailwind.css]: https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white
[Tailwind-url]: https://tailwindcss.com/
