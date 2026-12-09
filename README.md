# RAPORT I’DAD MUALLIMIN MAZADA

Portal akses Google Spreadsheet raport Pondok Pesantren Zaadul Ma’ad.

## Jalankan lokal
1. Install Node.js versi LTS.
2. Ekstrak proyek, lalu jalankan:
   ```bash
   npm install
   cp .env.example .env
   npm run dev
   ```
3. Buka alamat lokal yang ditampilkan Vite.

Tanpa Supabase, website tetap menampilkan semua tautan bawaan. Perubahan admin pada mode lokal hanya tersimpan di browser yang digunakan.

## Aktifkan database dan login admin (disarankan)
1. Buat proyek di Supabase.
2. Buka SQL Editor, jalankan `supabase/schema.sql`.
3. Jalankan `supabase/seed.sql` untuk memasukkan seluruh tautan awal.
4. Di Authentication > Users, buat user admin baru dengan email dan password yang kuat.
5. Salin UUID user tersebut, lalu jalankan perintah `insert into public.admin_users(user_id) values ('UUID_USER');` di SQL Editor.
6. Salin Project URL dan anon/public key dari Project Settings > API ke `.env`:
   ```
   VITE_SUPABASE_URL=https://....supabase.co
   VITE_SUPABASE_ANON_KEY=eyJ...
   ```
7. Restart server. Login admin melalui ikon pengaturan atau tautan Admin di footer.

PENTING:
- Jangan pernah menaruh `service_role` key di frontend.
- Jangan memasukkan password admin ke source code atau repository.
- Akses tulis database dibatasi oleh Row Level Security dan tabel `admin_users`.
- Gunakan password baru, bukan password yang pernah dikirim di percakapan.
- Pastikan pengaturan Google Sheets masing-masing file sudah memberi akses kepada akun pengajar/wali kelas yang membutuhkan.

## Deploy ke Netlify
1. Push folder proyek ke GitHub.
2. Buat site baru di Netlify dari repository tersebut.
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Tambahkan environment variables `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` pada Site configuration > Environment variables.
6. Deploy.

## Catatan
- Seluruh tautan Spreadsheet yang disampaikan telah dimasukkan sebagai data awal.
- Link dibuka di tab baru.
- Pencarian mapel dilakukan langsung tanpa reload.
- Dashboard admin menyediakan tambah, edit, dan hapus data.
