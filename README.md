# SMA Negeri 1 Lingga Bayu

Versi ini berjalan mandiri. Perubahan melalui admin hanya berlaku di database versi Laravel. Proyek lama tetap terpisah.

## Menjalankan di komputer ini

Buka dua terminal PowerShell di folder yang memuat panduan ini. Jalankan satu perintah per terminal.

```powershell
.\jalankan.ps1 backend
```

```powershell
.\jalankan.ps1 frontend
```

Buka [beranda](http://127.0.0.1:3017) atau [admin](http://127.0.0.1:3017/admin). Gunakan kunci pemilik yang sama dengan saat salinan awal dibuat. Akhiri tiap proses dengan Ctrl+C. Setelah mengubah kode frontend, hentikan frontend, jalankan `npm run build` dari direktori frontend, lalu mulai lagi.

## Arsitektur

- **backend** menjalankan Laravel 13 di port 8017. Data, berkas WebP, statistik, akun, token dan cadangan konten berada di `database/school.sqlite`. Lindungi file ini seperti kredensial. Cadangan dari menu admin mencakup konten sekolah dan gambar. Untuk mencadangkan keseluruhan aplikasi, hentikan server dan salin database serta konfigurasi rahasia ke penyimpanan aman.
- **frontend** menjalankan Next.js 16 di port 3017. Server Next memanggil Laravel melalui HTTP. Browser menggunakan alamat frontend saja. Halaman, komponen, CSS dan aset statis ada di frontend. Tidak perlu akses ke berkas backend saat dijalankan.
- GET `/api/school` dan `/api/media/{name}` menyediakan konten publik. Permintaan login, logout, kunjungan dan perubahan memerlukan header internal X-Bridge. Dashboard, unduhan cadangan dan perubahan memerlukan token Bearer. Token berlaku satu jam. Laravel memeriksa hak akses untuk tiap perubahan.
- `backend/.env` menyimpan APP_KEY, SCHOOL_ADMIN_KEY dan SCHOOL_BRIDGE. `frontend/.env.local` hanya memerlukan SCHOOL_API_URL, SCHOOL_BRIDGE dan pengaturan lokal SCHOOL_LOCAL. Simpan rahasia di server. Jangan memakai awalan NEXT_PUBLIC_ untuk rahasia.
- Untuk pengembangan, jalankan `npm run dev` dari frontend setelah menghentikan frontend produksi lokal.

## Instalasi baru

Gunakan PHP 8.3 dengan GD WebP, PDO SQLite, mbstring, fileinfo, OpenSSL, Argon2id, Composer dan Node.js 24. Aktifkan EXIF untuk orientasi JPEG dan OPcache untuk mempercepat pemuatan. Sediakan direktori yang bisa ditulis di backend untuk bootstrap/cache, storage/framework/cache/data, storage/framework/views, storage/framework/sessions, storage/logs dan database.

1. Dari backend jalankan `composer install --optimize-autoloader`. Salin .env.example ke .env hanya untuk instalasi baru. Jalankan `php artisan key:generate --force`. Isi SCHOOL_ADMIN_KEY dan SCHOOL_BRIDGE dengan dua rahasia acak berbeda, masing-masing minimal 32 karakter. Gunakan `php -r "echo bin2hex(random_bytes(32));"` dua kali di terminal privat.
2. Untuk database baru buat berkas kosong database/school.sqlite dan jalankan `php artisan migrate --force`. Untuk mengimpor satu kali dari proyek lama, jalankan `php -d memory_limit=512M import.php ../../website-sman1-linggabayu/storage` hanya pada database kosong. Impor melewati akun, token sesi serta arsip lama. Salinan di komputer ini sudah diimpor.
3. Dari frontend salin .env.example ke .env.local, isi SCHOOL_BRIDGE yang sama dengan backend dan atur SCHOOL_API_URL termasuk /api. Jalankan `npm ci`, lalu `npm run build`.
4. Jalankan kedua layanan. Untuk menguji, jalankan `.\jalankan.ps1 test` dari direktori induk. Tes menjalankan dua server sementara pada port 33117 dan 33119 dengan database terpisah.

## Sebelum publikasi

Gunakan HTTPS, hapus SCHOOL_LOCAL dari konfigurasi frontend, gunakan rahasia produksi baru dan batasi akses ke backend dari server frontend. Arahkan document root PHP ke backend/public. Gunakan PHP-FPM atau layanan produksi yang sesuai. Atur batas unggahan PHP minimal 9 MB dan post_max_size minimal 12 MB. Uji pemulihan database dan tinjau data sekolah sebelum publikasi. Server bawaan PHP dalam skrip ini hanya untuk penggunaan lokal.
