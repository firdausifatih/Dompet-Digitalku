# Dompet (tahap 3)
## Supabase
1. Buat proyek di supabase.com.
2. SQL Editor: jalankan `supabase/migrations/0001_init.sql`, lalu `0002_tahap2.sql` (berurutan; jika 0001 sudah pernah dijalankan, cukup 0002).
3. Project Settings > API: salin Project URL dan publishable key (jangan pakai secret/service role key).
4. Salin `.env.example` menjadi `.env.local`, isi keduanya.
5. Authentication > URL Configuration: Site URL = alamat aplikasi; Redirect URLs: `http://localhost:3000/auth/callback` dan `https://DOMAIN-ANDA/auth/callback`.
6. Untuk teman-teman: pasang SMTP sendiri (Authentication > SMTP), karena email bawaan Supabase sangat terbatas.

## Jalankan lokal
`npm install` lalu `npm run dev`.

## GitHub dan Vercel
1. Buat repo kosong di GitHub, lalu: `git init && git add . && git commit -m "tahap 1" && git branch -M main && git remote add origin URL_REPO && git push -u origin main`
2. Vercel > Add New Project > impor repo, isi dua environment variable, Deploy.
3. Masukkan domain Vercel ke langkah 5, lalu bagikan tautannya. Tiap teman mendaftar dengan email sendiri.

## Tes
Daftar dua akun; pastikan data akun A tidak tampak di akun B. Tambah dan hapus transaksi; cocokkan saldo dan total bulanan. Coba tampilan ponsel dan mode gelap.

## Keamanan
RLS aktif di semua tabel; foreign key mencegah memakai akun/kategori milik orang lain; `.env.local` tidak masuk Git.

## Tahap 3
- Jalankan `supabase/migrations/0003_tahap3.sql`.
- Tambahkan `https://DOMAIN-ANDA/auth/callback**` (dan versi localhost) ke Redirect URLs agar reset kata sandi berfungsi. Tautan reset harus dibuka di browser yang sama.

## Checklist tes manual
- [ ] Daftar, konfirmasi email, masuk, keluar, reset kata sandi.
- [ ] Tambah, edit, hapus transaksi; cek saldo setelah transfer.
- [ ] Laporan: cocokkan total bulanan dan tahunan dengan daftar transaksi.
- [ ] CSV terbuka rapi di Excel; PDF (Simpan sebagai PDF) menampilkan grafik utuh.
- [ ] Tambah, ubah, hapus kategori; kategori yang dipakai tidak bisa dihapus.
- [ ] Akun B tidak melihat data akun A, termasuk di CSV.
- [ ] Ponsel, desktop, mode terang dan gelap.
