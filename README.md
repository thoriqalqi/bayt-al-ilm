# Bayt Al-‘Ilm · Museum pesantren 3D

[Masuk museum](https://bayt-al-ilm-labs.vercel.app)

Aula dengan 12 pintu menuju ruang belajar. Setiap ruang menggunakan arsitektur bersama yang dimuat sesuai pilihan. Ada 36 panel dengan 108 bagian bacaan serta 9 model ilustratif dengan 29 titik keterangan. Materi pengantar ini perlu ditinjau pengajar sesuai kitab, kurikulum dan mazhab setempat. Belajar tajwid tetap memerlukan contoh pelafalan guru.

## Navigasi
- Gunakan analog atau WASD dan geser layar untuk melihat sekeliling.
- Dekati bagian depan pintu, ketuk pintu atau gunakan menu 12 Ruang.
- Di ruang belajar, pilih panel atau buka Materi. Pilih angka untuk membaca bagian terkait. Geser model untuk memutar. Escape atau Kembali menutup pembaca.
- Pilih Aula untuk kembali ke ruang utama.

## Isi
Tauhid, Mutholaah, Mahfuzot, Hadist, Balaghoh, Nahwu, Sorof, Tajwid, Fiqih, Ushulul Fiqih, Tafsir dan Bahasa Arab. Koleksi lama tersebar di beberapa bidang. Model dan ornamen bersifat ilustratif. Tampilan WebGL 2 tidak membutuhkan kamera, akun atau headset.

## Catatan materi
Rujukan ayat disertakan di panel terkait. Bacaan Mutholaah dan contoh tata bahasa disusun untuk latihan. Mahfuzot berisi pepatah. Penggalan hadis dapat diperiksa di Sahih al-Bukhari [1](https://sunnah.com/bukhari:1), [10](https://sunnah.com/bukhari:10) dan [6018](https://sunnah.com/bukhari:6018). Panel Tafsir adalah pengantar tadabur.

## Pengembangan
Pakai Node 22.12+, jalankan npm ci dan npm run dev. Bangun dengan npm run build dan sajikan folder dist. Data pembelajaran berada di lessons.js. Geometri, pencahayaan, navigasi dan peraga ada di main.js. Gaya dan kontrol berada di index.html.

Untuk membuat ulang arsip jalankan `mkdir -p public && zip public/bayt-al-ilm.zip index.html main.js lessons.js package*.json README.md LICENSE .gitignore`.

MIT. Three.js beserta Reflector menggunakan lisensi MIT milik kontributornya.
