# Bayt Al-‘Ilm
Museum Islam 3D untuk santri. Prototipe dengan satu atrium dan tiga peraga prosedural. Materi perlu ditinjau pengajar. Bentuk dan ukuran bersifat ilustratif.

Gunakan Node 22.12+ dan jalankan `npm ci`, lalu `npm run dev`. Untuk produksi jalankan `npm run build` dan sajikan folder dist. Perlu WebGL 2.

Geser layar untuk melihat, gunakan WASD atau panah layar untuk berjalan. Pilih objek dan geser untuk memutarnya. Escape menutup panel. Progres kuis tersimpan di browser.

Edit data dan model di main.js. Untuk perubahan materi sertakan rujukan dan minta tinjauan pengajar. Buat ulang arsip sumber dengan `mkdir -p public && zip public/bayt-al-ilm.zip index.html main.js package*.json README.md LICENSE .gitignore` sebelum rilis.

MIT. Three.js memiliki lisensi MIT milik para kontributornya.
