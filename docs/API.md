# API Antrean Layanan BPS

Base URL: `NEXT_PUBLIC_APP_URL` (contoh `http://localhost:3000`).

Semua response sukses berbentuk `{ "data": ... }`, kecuali endpoint publik
antrean dan daftar pelayanan admin yang bentuknya dijelaskan di bawah. Error
berbentuk:

```json
{ "message": "Pesan error", "code": "KODE_OPSIONAL" }
```

> **Catatan istilah.** Antarmuka memakai istilah **Pelayanan** untuk data yang
> dikelola admin dan **Antrean** untuk nomor/daftar antrean publik. Nama teknis
> lama tetap dipertahankan agar kompatibel: tabel `appointments`, tipe
> `AppointmentDto`, dan path `/api/admin/appointments`.

## Autentikasi

API menerima dua cara autentikasi admin:

1. **Cookie** `antrian_session` (otomatis untuk browser).
2. **Bearer token** pada header:

```http
Authorization: Bearer <session-token>
```

Token sesi hanya diterbitkan oleh login admin. Token berlaku sesuai
`SESSION_TTL_MINUTES` (default 60 menit). Setelah kedaluwarsa, admin harus
login ulang.

### Kode status umum

| Status | Arti |
| --- | --- |
| `400` | Input tidak valid |
| `401` | Belum login / token kedaluwarsa |
| `403` | Role tidak diizinkan |
| `404` | Data tidak ditemukan |
| `500` | Kesalahan server |

## Layanan

Nilai `service` yang valid:

| Value | Label |
| --- | --- |
| `rekomendasi_statistik` | Rekomendasi Statistik |
| `konsultasi_statistik` | Konsultasi Statistik |
| `perpustakaan` | Perpustakaan |

Format `bookedDate`: `YYYY-MM-DD`. Format `time`: `HH:mm` (detik diabaikan).

---

## Endpoint publik

### 1. Antrean hari ini

`GET /api`

Mengembalikan seluruh antrean pada tanggal hari ini (zona waktu
`NEXT_PUBLIC_APP_TIMEZONE`), diurutkan berdasarkan nomor antrean lalu waktu.
Tidak memerlukan login.

Response `200`:

```json
{
    "appointments": [
        {
            "id": 12,
            "created_at": "2026-11-27T01:00:00.000Z",
            "name": "Pengguna",
            "email": "pengguna@example.com",
            "phone": "628123456789",
            "booked_date": "2026-11-27",
            "time": "09:00",
            "service": "konsultasi_statistik",
            "queue_number": 3,
            "status": "proses",
            "completed_at": null
        }
    ],
    "today": "2026-11-27"
}
```

`status` bernilai `proses` atau `selesai`.

### 2. Layanan & slot waktu

`GET /api/services` — publik.

```json
{
    "data": {
        "services": [
            {
                "value": "rekomendasi_statistik",
                "label": "Rekomendasi Statistik"
            },
            {
                "value": "konsultasi_statistik",
                "label": "Konsultasi Statistik"
            },
            { "value": "perpustakaan", "label": "Perpustakaan" }
        ],
        "timeSlots": ["08:00", "08:30", "..."]
    }
}
```

---

## Autentikasi admin

### Login admin

`POST /api/admin/auth/login`

```json
{
    "email": "admin@example.com",
    "password": "password-rahasia"
}
```

Response `200`:

```json
{
    "data": {
        "token": "<session-token-admin>",
        "expiresAt": "2026-11-27T08:00:00.000Z",
        "user": {
            "id": "uuid",
            "email": "admin@example.com",
            "name": "Admin",
            "role": "admin",
            "phone": null
        }
    }
}
```

Cookie sesi `antrian_session` ikut diset. Hanya akun dengan `role = 'admin'`
yang dapat login lewat endpoint ini.

### Cek sesi

`GET /api/auth/session`

Response `200`:

```json
{
    "data": {
        "user": {
            "id": "uuid",
            "email": "admin@example.com",
            "name": "Admin",
            "role": "admin",
            "phone": null
        }
    }
}
```

Response `401` jika belum login.

### Logout

`DELETE /api/auth/session`

Menghapus cookie sesi. Token bearer yang sudah diterbitkan tetap valid sampai
masa berlakunya habis.

---

## API admin

Semua endpoint di bawah ini membutuhkan sesi admin (`role = admin`).

### Daftar / riwayat semua pelayanan

`GET /api/admin/appointments`

Query opsional:

| Parameter | Keterangan |
| --- | --- |
| `q` | Cari nama, email, atau telepon |
| `date` | Filter tanggal tertentu (`YYYY-MM-DD`) |
| `from` | Filter tanggal mulai |
| `to` | Filter tanggal akhir |
| `service` | Filter layanan |
| `limit` | Default `50`, maksimal `200` |
| `offset` | Default `0` |

Tanpa filter, endpoint mengembalikan seluruh riwayat dari semua tanggal.

```json
{
    "data": [
        {
            "id": "uuid",
            "createdAt": "2026-11-27T01:00:00.000Z",
            "name": "Pengguna",
            "email": "pengguna@example.com",
            "phone": "628123456789",
            "bookedDate": "2026-11-27",
            "time": "09:00",
            "service": "perpustakaan",
            "serviceLabel": "Perpustakaan",
            "queueNumber": 1,
            "status": "proses",
            "completedAt": null
        }
    ],
    "pagination": {
        "total": 1,
        "limit": 50,
        "offset": 0,
        "hasMore": false
    }
}
```

### Detail pelayanan

`GET /api/admin/appointments/:id`

```json
{
    "data": {
        "id": "uuid",
        "bookedDate": "2026-11-27",
        "time": "09:00",
        "service": "perpustakaan",
        "queueNumber": 1,
        "status": "proses"
    }
}
```

Admin tidak menambah atau mengubah detail pelayanan. Admin hanya dapat
mengubah status dan menghapus data.

### Ubah status pelayanan

`PATCH /api/admin/appointments/:id`

```json
{
    "status": "selesai"
}
```

Nilai yang valid: `proses` atau `selesai`. Saat `selesai`, `completed_at` diisi;
saat `proses`, `completed_at` dikosongkan.

### Hapus pelayanan

`DELETE /api/admin/appointments/:id`

```json
{
    "data": {
        "id": "uuid",
        "name": "Pengguna",
        "bookedDate": "2026-11-27"
    }
}
```

### Laporan pelayanan

`GET /api/admin/reports`

Query parameter:

| Parameter | Nilai | Keterangan |
| --- | --- | --- |
| `period` | `day` \| `month` \| `year` \| `custom` | Jenis periode. Default `month`. |
| `date` | `YYYY-MM-DD` | Dipakai saat `period=day`. |
| `month` | `YYYY-MM` | Dipakai saat `period=month`. |
| `year` | `YYYY` | Dipakai saat `period=year`. |
| `from`, `to` | `YYYY-MM-DD` | Dipakai saat `period=custom`. |
| `service` | value layanan | Opsional. |
| `status` | `proses` \| `selesai` | Opsional. |

Contoh:

```text
GET /api/admin/reports?period=month&month=2026-11&service=perpustakaan
```

Response `200`:

```json
{
    "data": [
        {
            "id": "uuid",
            "bookedDate": "2026-11-03",
            "time": "09:00",
            "name": "Pengguna",
            "email": "pengguna@example.com",
            "phone": "628123456789",
            "service": "perpustakaan",
            "serviceLabel": "Perpustakaan",
            "queueNumber": 1,
            "status": "selesai",
            "createdAt": "2026-11-01T01:00:00.000Z",
            "completedAt": "2026-11-03T02:00:00.000Z"
        }
    ],
    "summary": {
        "total": 1,
        "proses": 0,
        "selesai": 1,
        "byService": [
            {
                "service": "perpustakaan",
                "label": "Perpustakaan",
                "total": 1,
                "selesai": 1
            }
        ]
    },
    "range": {
        "period": "month",
        "from": "2026-11-01",
        "to": "2026-11-30"
    }
}
```

Halaman admin `/admin/reports` memakai endpoint ini dan dapat mengekspor hasil
sebagai Excel (`.xls`) atau CSV.

---

## Catatan kompatibilitas

- Tabel database tetap bernama `appointments` dan `users`.
- Tipe `AppointmentDto`, `AppointmentRow`, dan `AppointmentStatus` tetap dipakai
  di kode.
- Path API tetap menggunakan segmen `appointments`.
- Nomor antrean (`queueNumber`) dihitung per tanggal + layanan.
