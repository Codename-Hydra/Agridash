# AgriDash - Sistem Manajemen Pertanian Digital

AgriDash adalah Web App berbasis Google Apps Script (GAS) dan Google Sheets yang dirancang khusus untuk memonitoring kegiatan operasional pertanian. Dibangun dengan pendekatan Mobile-First (responsif untuk handphone) untuk kemudahan mencatat data di lapangan.

## Fitur Utama 🌟
- **Pencatatan Aktivitas Pintar (Log)**: Form dinamis (Tanam, Pemupukan, Semprot Hama, Panen) menggunakan formulir Auto-Dynamic untuk meminimalisasi salah ketik.
- **Auto-Date & Finance Tracker**: Card interaktif otomatis melacak biaya Pemasukan vs Pengeluaran bulan berjalan.
- **Server Lock & Keamanan**:
  - `LockService`: Mencegah data bentrok saat multi-device melakukan input bersamaan.
  - **Otorisasi Email**: Aplikasi hanya bisa digunakan oleh email petani/owner yang telah di-whitelist di Backend. Pengguna unauthorized akan terblokir.
- **Data Visualisasi (Chart.js)**: Laporan tren nilai penjualan panen divisualisasikan dalam grafik _line chart_ reaktif.
- **Google Sheets Backend**: Database gratis, tersimpan aman dan terstruktur di ekosistem Google.

## Struktur File 📁
Proyek ini dipisah rapi untuk dijalankan di *Google Apps Script Editor*:
- `Code.gs`: Inti backend, integrasi database Spreadsheet, dan validasi keamanan.
- `Index.html`: File Frontend utama (DOM struktur, UI Dashboard Android-like, Navigation).
- `JavaScript.html`: Sisi pengguna (SweetAlert2 pop-ups, handler Tab, rendering Chart).
- `CSS.html`: Styling kustom dan framework TailwindCSS CDN.
- `local_test.html`: File *Standalone Preview* untuk testing simulasi tampilan di komputer tanpa koneksi server.

## Panduan Instalasi (Deploy ke Google) 🚀
1. Buat Spreadsheet baru di [Google Sheets](https://sheets.new).
2. Pergi ke: **Ekstensi > Apps Script**.
3. Copy-Paste 4 script (`Code.gs`, `Index.html`, `JavaScript.html`, `CSS.html`) ke Apps Script Editor. Bikin file HTML baru jika belum ada.
4. ⚠️ **PENTING**: Pada file `Code.gs`, ganti variabel `const AUTHORIZED_EMAIL = "email_kamu@gmail.com";` dengan email Google kamu sendiri.
5. Tekan **Simpan (Save)**.
6. Klik **Terapkan (Deploy) > Deployment Baru**.
   - Jenis: **Aplikasi Web**
   - Jalankan sebagai: **Pengguna yang mengakses aplikasi web** *(agar filter security mendeteksi auth user)*.
   - Punya Akses: **Semua orang yang terautentikasi / Semua akun Google**.
7. Klik Deploy dan lakukan *Review Permissions* (Otorisasi). Lanjutkan hingga mendapat status 'Aman'.
8. Buka Link Web App-nya di browser Handphone kamu, dan *bookmark* untuk akses cepat!

---
🌿 _Solusi pintar modernisasi operasional kebun tanpa biaya langganan._
