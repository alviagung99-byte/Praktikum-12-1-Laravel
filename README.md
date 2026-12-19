# SiPustaka Web (ReactJS)

Frontend untuk REST API SiPustaka (Laravel, Tugas Praktikum Modul 11).

## Menjalankan
1. `npm install`
2. Salin `.env.example` menjadi `.env`, lalu atur `VITE_API_URL` (contoh `http://localhost:8000/api`).
3. Di project Laravel, pastikan `.env` berisi `FRONTEND_URL=http://localhost:5173`, lalu `php artisan config:clear`.
4. `php artisan serve` (Laravel) dan `npm run dev` (React, port 5173).

## Struktur
- `src/api/client.js` – `apiRequest()` untuk semua request (Accept, Bearer token, FormData, error 401/403/404/409/422)
- `src/context/AuthContext.jsx` – login, registrasi, logout, cek token via `GET /auth/me`
- `src/components/ProtectedRoute.jsx` – penjaga halaman yang butuh login
- `src/config/bookFields.js` – daftar kolom buku (sesuaikan dengan API Anda)
- `src/pages/` – Books, BookDetail, BookForm (upload sampul), Loans, Login, Register

## Asumsi endpoint (ubah di client/pages bila berbeda)
`POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`,
`/books` (GET, POST), `/books/{id}` (GET, POST+`_method=PATCH`, DELETE), `GET /books/{id}/cover`,
`/loans` (GET, POST `{book_id}`), `/loans/{id}` (PATCH `{status:"Dikembalikan"}`, DELETE).

## Daftar pengujian (ambil tangkapan layar tiap langkah)
- [ ] Registrasi dan login berhasil
- [ ] Login gagal (password salah)
- [ ] Muat ulang halaman, tetap login
- [ ] Daftar/detail buku tanpa login; tombol tambah/ubah/hapus tersembunyi
- [ ] Validasi 422 (form kosong)
- [ ] Upload sampul: berhasil, > 2 MB, format salah (mis. .gif/.pdf)
- [ ] Pinjam buku, ubah status "Dikembalikan", hapus peminjaman
- [ ] Akses peminjaman milik orang lain → pesan 403
- [ ] Logout
- [ ] Matikan server Laravel → pesan "Tidak dapat terhubung ke server"
