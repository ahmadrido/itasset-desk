# IT Asset & Maintenance Desk

**Tugas 5 - Presentasi Milestone Integrasi Full-Stack** · IF133 Pemrograman .NET · Institut Teknologi Tangerang Selatan (ITTS)

## 1. Project Overview

Di banyak kantor/instansi, perangkat IT (laptop, router, printer, monitor, server) sulit dipantau lokasi, kondisi, dan riwayat kerusakannya karena pencatatan aset terpisah dari laporan kendala. **IT Asset & Maintenance Desk** menyatukan keduanya: satu tempat untuk mencatat aset dan melacak tiket maintenance-nya.

| Pengguna | Yang dapat dilakukan |
|---|---|
| **Admin / IT Support** | CRUD aset IT, melihat semua tiket, mengubah status tiket (`Open` → `In Progress` → `Resolved`) |
| **Staff / User** | Melihat daftar aset, mencari/memfilter, melaporkan kendala (tiket) pada aset, melihat tiket miliknya sendiri |

**Cakupan milestone ini:** autentikasi JWT (login/register), role-based access (Admin/Staff), CRUD aset + filter, tiket maintenance + update status, dashboard ringkas, seeding data dummy, validasi + global error handling.

**Integrasi antar-fitur:** saat tiket diubah ke `In Progress`, status aset otomatis menjadi *Dalam perbaikan*; saat `Resolved` dan tidak ada tiket aktif lain, aset kembali *Tersedia*.

## 2. Anggota Kelompok & Pembagian Kontribusi

| Anggota | Tanggung Jawab | Bukti Commit/PR | Bagian Demo |
|---|---|---|---|
| **Ahmad Rido Kamaludin** | Backend ASP.NET Core Web API, Database/EF Core, Auth/JWT, Integrasi & Testing API | [https://github.com/ahmadrido/itasset-desk/pull/new/feat/backend-jwt-fix](https://github.com/ahmadrido/itasset-desk/pull/new/feat/backend-jwt-fix) | Swagger, `api.http`, negative path (400/401/403), seeding |
| **Haidir Arrayscah Saputra** | Frontend React/TypeScript, UI/UX, Routing/Protected Route, Integrasi Service API & Dokumentasi | _link commit/PR_ | Login, Dashboard, CRUD aset di UI, laporan & update tiket |

## 3. Architecture

```
┌────────────────────┐   HTTP + JWT Bearer    ┌───────────────────────┐
│  React Frontend    │ ─────────────────────► │ ASP.NET Core Web API  │
│  Vite · TS · TW    │ ◄───────────────────── │  (.NET 10, port 5080) │
│  :5173             │      JSON / error      │  Controllers          │
└────────────────────┘                        │  JWT + Role policy    │
   src/services/api.ts                        │  Exception middleware │
   (axios + interceptor)                      └──────────┬────────────┘
                                                         │ EF Core
                                                         ▼
                                              ┌───────────────────────┐
                                              │ SQLite (itassetdesk.db)│
                                              └───────────────────────┘
```

Alur auth: `POST /api/auth/login` → JWT (claim `uid`, `name`, `email`, `role`) → disimpan di `localStorage` → interceptor axios menambahkan `Authorization: Bearer <token>` → backend memvalidasi token & role. Jika server membalas `401`, sesi dibersihkan dan pengguna diarahkan ke `/login`.

```
backend/
  Controllers/  Auth, Assets, Tickets
  Data/         AppDbContext, DbSeeder
  Dtos/         request/response + validasi Data Annotations
  Middleware/   ExceptionMiddleware (500/400 tanpa stack trace)
  Models/       User, Asset, Ticket + enum
  Services/     TokenService (JWT)
  api.http      skenario happy path & negative path
frontend/
  src/services/    api.ts (axios + interceptor), auth.ts, assets.ts, tickets.ts
  src/context/     AuthContext, ToastContext
  src/components/  Layout, ProtectedRoute, drawer form, UI kit
  src/pages/       Login, Dashboard, Assets, Tickets
```

## 4. Prerequisites

- **.NET SDK 10.0** (`dotnet --version` → `10.x`)
- **Node.js 20+** dan npm 10+ (diuji dengan Node 22)
- Editor dengan REST Client (VS Code + ekstensi *REST Client*, atau Rider/Visual Studio) untuk `backend/api.http`
- Tidak perlu database server — SQLite file dibuat otomatis.

## 5. Menjalankan Aplikasi

### Backend
```bash
cd backend
dotnet restore
dotnet build
dotnet run          # http://localhost:5080  (Swagger: http://localhost:5080/swagger)
```
Database `itassetdesk.db` dibuat dan di-seed otomatis saat pertama kali jalan (hapus file ini untuk reset data).

### Frontend
```bash
cd frontend
npm install
npm run dev         # http://localhost:5173
```
Jika URL backend berbeda, salin `.env.example` menjadi `.env` dan ubah `VITE_API_URL`.

### Akun Demo

| Role | Email | Password |
|---|---|---|
| Admin | `admin@itdesk.local` | `Admin123!` |
| Staff | `staff@itdesk.local` | `Staff123!` |

Data seed: 2 user, 10 aset (laptop, router, printer, monitor, server; kondisi & status beragam), 5 tiket.

### Konfigurasi JWT & Keamanan

- `appsettings.json` **sengaja mengosongkan `Jwt:Key`**; aplikasi menolak start bila kunci kosong atau < 32 karakter.
- `appsettings.Development.json` berisi kunci **khusus pengembangan lokal** (placeholder `DEV-ONLY-...`). **Jangan dipakai di produksi.**
- Untuk lingkungan lain, set kunci acak panjang lewat salah satu cara:
  ```bash
  dotnet user-secrets init
  dotnet user-secrets set "Jwt:Key" "<string-acak-minimal-32-karakter>"
  # atau environment variable:  Jwt__Key=<string-acak>
  ```
- Password di-hash dengan **BCrypt**. Registrasi publik selalu menghasilkan role **Staff**.
- CORS hanya mengizinkan origin di `Cors:Origins` (`http://localhost:5173`, `http://127.0.0.1:5173`).
- Error 500 hanya mengirim pesan generik; detail/stack trace hanya ada di log server.

## 6. API Contract & Auth Flow

Format error seragam:
```json
{ "status": 400, "message": "Validasi gagal. Periksa kembali isian Anda.", "errors": { "code": ["Kode aset sudah digunakan."] } }
```

| Method | Endpoint | Akses | Sukses | Error umum |
|---|---|---|---|---|
| POST | `/api/auth/login` | Publik | 200 + JWT | 400, 401 |
| POST | `/api/auth/register` | Publik | 201 + JWT (role Staff) | 400 (email duplikat/invalid) |
| GET | `/api/assets?search=&status=&category=` | Admin, Staff | 200 | 401 |
| GET | `/api/assets/{id}` | Admin, Staff | 200 | 401, 404 |
| POST | `/api/assets` | **Admin** | 201 | 400 (kosong/kode duplikat), 401, 403 |
| PUT | `/api/assets/{id}` | **Admin** | 200 | 400, 401, 403, 404 |
| DELETE | `/api/assets/{id}` | **Admin** | 204 | 401, 403, 404 |
| GET | `/api/tickets?status=` | Admin (semua), Staff (milik sendiri) | 200 | 401 |
| POST | `/api/tickets` | Admin, Staff | 201 | 400, 401 |
| PUT | `/api/tickets/{id}/status` | **Admin** | 200 | 400, 401, 403, 404 |

Nilai enum (string): kategori `Laptop|Router|Printer|Monitor|Server|Other`; status aset `Available|InUse|UnderMaintenance|Retired`; kondisi `Good|Fair|Poor`; prioritas `Low|Medium|High`; status tiket `Open|InProgress|Resolved` (ditampilkan di UI sebagai "In Progress").

## 7. Testing Checklist

> Status diisi saat latihan demo. Kolom **Hasil yang diharapkan** adalah acuan; centang setelah Anda menjalankannya sendiri.
> Request siap pakai ada di `backend/api.http`.

| # | Skenario | Jenis | Hasil yang diharapkan | Status |
|---|---|---|---|---|
| 1 | Login Admin / Staff dengan kredensial benar | Happy | 200 + token; masuk dashboard | v |
| 2 | Register user baru | Happy | 201, role Staff | v |
| 3 | Admin tambah aset | Happy | 201; muncul di tabel | v |
| 4 | Admin ubah & hapus aset | Happy | 200 / 204 | v |
| 5 | Filter aset (kategori/status/cari) | Happy | Daftar menyempit | v |
| 6 | Staff lapor tiket pada aset | Happy | 201; tiket berstatus Open | v |
| 7 | Admin ubah status tiket → In Progress → Resolved | Happy | 200; status aset ikut berubah | v |
| 8 | Login password salah | Negative | 401 + pesan di form | v |
| 9 | Buka `/assets` tanpa login | Negative | Redirect ke `/login` | v |
| 10 | Request API tanpa token | Negative | 401 (JSON) | v |
| 11 | Staff `POST/PUT/DELETE /api/assets` | Negative | 403 | v |
| 12 | Staff `PUT /api/tickets/{id}/status` | Negative | 403 | v |
| 13 | Buat aset dengan field kosong | Negative | 400; error inline di bawah input | v |
| 14 | Buat aset dengan kode duplikat | Negative | 400; "Kode aset sudah digunakan." | v |
| 15 | Token kedaluwarsa/dihapus saat sesi berjalan | Negative | 401 → logout otomatis + toast | v |
| 16 | Backend dimatikan | Negative | Pesan "Tidak dapat terhubung ke server" | v |

## 8. Known Issues & Next Milestone (Menuju UAS)

**Known issues / limitasi**
- Skema dibuat dengan `EnsureCreated()` (belum memakai EF Core Migrations); perubahan model memerlukan penghapusan `itassetdesk.db`.
- Menghapus aset ikut menghapus tiket terkaitnya (cascade) tanpa jejak audit.
- JWT disimpan di `localStorage` dan belum ada refresh token.
- Belum ada pagination; daftar aset/tiket dimuat penuh.
- Belum ada pengujian otomatis (unit/integration test); pengujian masih manual via `api.http` dan UI.
- Admin belum bisa mengubah role pengguna lain.

**3 prioritas menuju UAS**
1. **Riwayat audit log aset** - catat siapa mengubah apa & kapan; ganti cascade delete dengan soft delete.
2. **Upload foto kerusakan** pada tiket (validasi tipe/ukuran, penyimpanan file).
3. **Export laporan CSV/PDF** (aset & tiket) serta EF Core Migrations + pagination.
