# CampusLens UNIKA — API Documentation

**Base URL**: `http://localhost/backend/api`  
**Format**: JSON  
**Auth**: PHP Session (cookie-based, `credentials: 'include'`)

---

## Response Format

Semua response mengikuti format:

```json
{
  "success": true|false,
  "message": "...",
  // additional fields per endpoint
}
```

---

## A. Autentikasi (FR-01 → FR-05, FR-18)

### POST `/api/login.php`

Login untuk semua role.

**Request Body:**
```json
{
  "username": "silalahi",
  "password": "password123",
  "role": "orangtua"
}
```
| Field | Type | Required | Note |
|---|---|---|---|
| username | string | ✅ | Username, email, atau NIDN |
| password | string | ✅ | |
| role | string | ✅ | `orangtua`, `dosen`, `admin` |

**Response (200):**
```json
{
  "success": true,
  "message": "Login berhasil!",
  "user_id": 1,
  "username": "silalahi",
  "npm_mahasiswa": "240810044",
  "role": "orangtua"
}
```
**Response — Dosen (200):**
```json
{
  "success": true,
  "message": "Login dosen berhasil!",
  "user_id": 1,
  "username": "andypaul",
  "nidn": "123456789",
  "nama_dosen": "Andy Paul Harianja",
  "role": "dosen"
}
```
**Response — Locked (403):**
```json
{
  "success": false,
  "message": "Akun terkunci karena 5x percobaan gagal.",
  "locked": true
}
```

---

### POST `/api/register.php` (FR-01)

Registrasi orang tua. Single endpoint menerima semua field.

**Request Body:**
```json
{
  "nama_orang_tua": "Bpk. Test",
  "nik": "1234567890123456",
  "alamat": "Jl. Test No. 1",
  "no_telp": "081234567890",
  "email": "test@gmail.com",
  "pekerjaan": "PNS",
  "status_hubungan": "Ayah",
  "nama_anak": "Anak Test",
  "npm_mahasiswa": "240810044",
  "username": "testuser",
  "password": "password123"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Pendaftaran berhasil! Silakan login."
}
```

---

### POST `/api/register-dosen.php` (FR-03)

**Request Body:**
```json
{
  "nidn": "444555666",
  "nama_lengkap": "Dr. Test",
  "email": "test@unika.ac.id",
  "no_hp": "081234567890",
  "username": "drtest",
  "password": "password123"
}
```

---

### POST `/api/otp.php?action=generate` (FR-05)

**Request Body:**
```json
{
  "username": "silalahi",
  "email": "silalahi@gmail.com"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Kode OTP telah dikirim ke email Anda.",
  "masked_email": "si*****@gmail.com"
}
```

---

### POST `/api/otp.php?action=verify` (FR-05)

**Request Body:**
```json
{
  "otp_code": "123456"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Verifikasi berhasil! Password baru Anda: a1b2c3d4 (catat sebelum login)."
}
```

---

### POST `/api/logout.php`

**Response (200):**
```json
{
  "success": true,
  "message": "Logout berhasil."
}
```

---

## B. Modul Orang Tua (FR-06 → FR-13)

### GET `/api/dashboard.php?npm={npm}&role={role}` (FR-06)

**Response (200):**
```json
{
  "success": true,
  "message": "OK",
  "student": {
    "id": 1,
    "npm": "240810044",
    "nama": "Intan C. Silalahi",
    "prodi": "Teknik Informatika",
    "fakultas": "Teknik & Ilmu Komputer",
    "semester": 4,
    "status": "Aktif",
    "dosen_pa": "Dr. Sihombing, M.Kom",
    "initials": "IC",
    "ipk": "3.81",
    "total_sks": 22
  },
  "parent": {
    "nama_orang_tua": "Bpk. Silalahi",
    "status": "Ayah"
  }
}
```

---

### GET `/api/absensi.php?npm={npm}` (FR-07 — Summary)

**Response (200):**
```json
{
  "success": true,
  "message": "OK",
  "data": [
    {
      "id": "IF201",
      "kode_mk": "IF201",
      "nama_mk": "Basis Data",
      "total_sesi": 16,
      "hadir": 14,
      "sakit": 0,
      "izin": 1,
      "alpa": 1,
      "persentase": 88
    }
  ]
}
```

### GET `/api/absensi.php?npm={npm}&kode_mk={kode}` (FR-07 — Detail)

**Response (200):**
```json
{
  "success": true,
  "message": "OK",
  "kode_mk": "IF201",
  "nama_mk": "Basis Data",
  "sessions": [
    { "pertemuan": 1, "tanggal": "10/02", "status": "H" },
    { "pertemuan": 2, "tanggal": "12/02", "status": "H" },
    { "pertemuan": 4, "tanggal": "19/02", "status": "A" }
  ]
}
```

---

### GET `/api/krs.php?npm={npm}&semester={sem}` (FR-08)

**Response (200):**
```json
{
  "success": true,
  "message": "OK",
  "data": [
    {
      "semester": 5,
      "tahun_ajaran": "2025/2026",
      "courses": [
        {
          "kode": "SI501",
          "nama": "Data Mining",
          "sks": 3,
          "kelas": "A",
          "hari": "Senin",
          "jam": "08:00-10:30",
          "dosen_pengampu": "Dr. Sihombing, M.Kom"
        }
      ]
    }
  ]
}
```

---

### GET `/api/khs.php?npm={npm}&semester={sem}` (FR-09)

**Response (200):**
```json
{
  "success": true,
  "message": "OK",
  "data": [
    {
      "semester": 4,
      "tahun_ajaran": "2024/2025",
      "courses": [
        { "kode": "IF201", "nama": "Basis Data", "sks": 3, "nilai": "A", "bobot": 4.00 }
      ],
      "ips": 3.81,
      "total_sks": 22
    }
  ],
  "ipk": "3.81",
  "total_sks": 22
}
```

---

### GET `/api/grafik-ip.php?npm={npm}` (FR-10)

**Response (200):**
```json
{
  "success": true,
  "message": "OK",
  "data": [
    { "semester": 3, "ip": 3.56, "total_sks": 12 },
    { "semester": 4, "ip": 3.81, "total_sks": 22 }
  ]
}
```

---

### GET `/api/ukt.php?npm={npm}` (FR-11)

**Response (200):**
```json
{
  "success": true,
  "message": "OK",
  "data": [
    {
      "id": 1,
      "jenis_pembayaran": "Cicilan 1",
      "tahun_ajaran": "2024/2025",
      "batas_pembayaran": "15 August 2024",
      "tagihan": "Rp 1.500.000",
      "diskon": "-",
      "total_pembayaran": "Rp 1.500.000",
      "is_lunas": true
    }
  ]
}
```

---

### GET `/api/notifications.php?npm={npm}` (FR-12 — list)

**Response (200):**
```json
{
  "success": true,
  "message": "OK",
  "badge_count": 3,
  "notifications": [
    {
      "id": 1,
      "title": "Tunggakan UKT",
      "desc": "Cicilan 1 TA 2025/2026 belum dibayar",
      "icon": "red",
      "navigate": "view-ukt",
      "time": "2 jam lalu",
      "is_read": false,
      "is_starred": false,
      "is_pinned": false
    }
  ]
}
```

### POST `/api/notifications.php` (FR-12 — update status)

**Request Body:**
```json
{
  "notifikasi_id": 1,
  "action": "read",
  "value": 1
}
```
Actions: `read`, `star`, `pin`, `delete`

---

### GET `/api/chat.php` (FR-13 — list conversations)

**Response (200):**
```json
{
  "success": true,
  "message": "OK",
  "conversations": [
    {
      "id": 1,
      "dosen_nama": "Dr. Sihombing, M.Kom",
      "mahasiswa_nama": "Intan C. Silalahi",
      "npm": "240810044",
      "last_message": "Pesan terakhir...",
      "updated_at": "2026-06-25 10:00:00"
    }
  ]
}
```

### GET `/api/chat.php?conversation_id={id}` (FR-13 — messages)

### POST `/api/chat.php` (FR-13 — send message)

**Request Body:**
```json
{
  "conversation_id": 1,
  "message": "Halo Pak, saya ingin bertanya..."
}
```

### POST `/api/chat.php?action=start` (start conversation)

**Request Body (Dosen):**
```json
{
  "orangtua_id": 1,
  "mahasiswa_id": 1
}
```

### GET `/api/chat.php?action=orangtua-list&search=...` (FR-17)

---

## C. Modul Dosen (FR-14 → FR-17)

### GET `/api/dosen/dashboard.php` (FR-14)

### GET `/api/dosen/mahasiswa.php?search=...` (FR-15)

**Response (200):**
```json
{
  "success": true,
  "message": "OK",
  "data": [
    {
      "id": 3,
      "npm": "240810031",
      "nama": "Sunny Sianipar",
      "prodi": "Sistem Informasi",
      "semester": 4,
      "status_akademik": "Aktif"
    }
  ]
}
```

### GET `/api/dosen/detail.php?npm={npm}` (FR-16)

Returns combined: student, khs, krs, absensi, ukt, ipk.

---

## D. Modul Admin (FR-19 → FR-23)

### GET `/api/admin/dashboard.php` (FR-19)

**Response (200):**
```json
{
  "success": true,
  "message": "OK",
  "total_mahasiswa": 5,
  "total_orangtua": 5,
  "total_dosen": 3,
  "notifikasi": [...]
}
```

### GET `/api/admin/mahasiswa.php?search=...` (FR-20)
### POST `/api/admin/mahasiswa.php` — create student
### GET `/api/admin/mahasiswa.php?action=sync` — simulate import

### GET `/api/admin/dosen.php?search=...` (FR-21)
### GET `/api/admin/orangtua.php?search=...`

### POST `/api/admin/reset-password.php` (FR-22)

**Request Body:**
```json
{
  "user_type": "orangtua",
  "user_id": 1,
  "new_password": "newpass123"
}
```

### CRUD `/api/admin/notifikasi.php` (FR-23)

| Method | Action | Body/Params |
|---|---|---|
| GET | List all | `?id={id}` for single |
| POST | Create | `{ judul, deskripsi, kategori, tipe, target_role, ... }` |
| PUT | Update | `{ id, judul, ... }` |
| DELETE | Delete | `?id={id}` |

**Kategori**: `info_akademik`, `pembayaran_ukt`, `jadwal_penting`, `pengumuman_kampus`  
**Tipe**: `personal`, `broadcast`  
**Target Role**: `orangtua`, `dosen`, `all`

---

## Setup Laragon

### 1. Database
1. Buka HeidiSQL (bawaan Laragon, klik kanan tray icon → HeidiSQL)
2. Buat database baru: `campuslens` (charset: `utf8mb4_unicode_ci`)
3. Buka file `backend/database/schema.sql` → Execute (F9)
4. Buka **Laragon Terminal** (klik kanan tray icon → Terminal)
5. Jalankan: `cd C:\laragon\www\backend && php database/generate_hash.php`
6. Copy hash yang muncul, buka `backend/database/seed.sql`
7. Ganti baris `SET @pwd = '...'` dengan hash baru
8. Execute `seed.sql` di HeidiSQL

### 2. Backend
1. Copy atau symlink seluruh folder `backend` ke `C:\laragon\www\backend`
2. Buka Laragon Terminal:
   ```
   cd C:\laragon\www\backend
   composer install
   ```
3. File `.env` sudah ada — sesuaikan `DB_NAME`, `DB_USER`, `DB_PASS` jika perlu

### 3. Frontend
1. Copy atau symlink folder `frontend` ke `C:\laragon\www\frontend`
2. Akses via browser: `http://localhost/frontend/`
3. ⚠️ **WAJIB** via `http://localhost`, BUKAN buka file HTML langsung (file://)

### 4. Test Login
- Orang tua: `silalahi` / (password yang di-generate)
- Dosen NIDN: `123456789` / (password yang di-generate)
- Admin: `admin` / (password yang di-generate)
- OTP log: cek file `backend/logs/otp_log.txt`
