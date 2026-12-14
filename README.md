# Bayt Al-‘Ilm · Museum Islam 3D

[Masuk museum](https://bayt-al-ilm-labs.vercel.app)

Aplikasi pembelajaran visual untuk santri. Galeri 36 × 60 unit memuat sembilan peraga dengan 29 titik penjelasan. Semua model dibuat secara prosedural di Three.js. Skala, ornamen dan bentuk bersifat ilustratif. Materi wudu merujuk QS Al-Ma’idah ayat 6 dan perlu ditinjau pengajar sebelum digunakan di kelas.

## Navigasi

- Tarik analog atau tekan WASD untuk berjalan. Geser latar untuk melihat sekeliling.
- Pilih objek atau buka Koleksi. Geser untuk memutar model, lalu pilih nomor atau panah untuk membaca penjelasan.
- Tekan Kembali atau Escape untuk kembali ke posisi semula.

Tampilan inspeksi bergaya AR menggunakan proyeksi WebGL 2 di layar biasa. Tidak memerlukan kamera, headset, akun, atau penyimpanan data belajar.

## Pengembangan

Gunakan Node 22.12+ dan jalankan `npm ci`, lalu `npm run dev`. Untuk produksi jalankan `npm run build` dan sajikan folder dist.

Tambahkan objek lewat exhibit() di main.js. Setiap bagian berisi judul, teks dan koordinat lokal x, y, z. Untuk perubahan materi sertakan rujukan dan minta tinjauan pengajar.

Buat ulang arsip sumber dengan `mkdir -p public && zip public/bayt-al-ilm.zip index.html main.js package*.json README.md LICENSE .gitignore` sebelum rilis.

MIT. Three.js menggunakan lisensi MIT milik para kontributornya.
