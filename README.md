# Ria Rally

Party dan olahraga 3D untuk 1–8 pemain. Semua game Party dan Mini Futsal mendukung delapan pemain. Tenis, voli, basket, dan bowling mendukung empat pemain. [Buka game](https://ur-chillguy.github.io/ria-rally/).

Pilih permainan dan tekan **Main sekarang** untuk melawan CPU. P1 pakai WASD dan Spasi. Klik **+ Pemain 2** untuk bermain satu keyboard dengan tombol panah dan Enter. Ronde berlangsung 45 detik, kecuali Pocket Tennis yang berlangsung hingga 90 detik.

## Main bersama
1. Host membuka **Main bareng** dan membiarkan tab terbuka di depan. Pilih **Layar saja** jika semua pemain menggunakan HP.
2. Pemain scan QR atau buka link undangan. Masukkan nama dan tekan **Masuk**. Gunakan **Lihat arena** jika tidak melihat layar host. Mode lanskap memperbesar arena.
3. Host kembali ke lobi, pilih permainan lalu mulai. Joystick kiri untuk bergerak, tombol kanan untuk aksi. Tekan dan tahan untuk mengulangi aksi.
4. Setelah ronde berakhir host bisa mengulang atau ganti permainan. Room hilang saat tab host ditutup. Jangan bagikan kode room ke publik.

Pada versi HTTPS, koneksi Langsung menggunakan WebRTC jika perangkat bisa terhubung langsung. Relay menggunakan Supabase sebagai cadangan. Angka ms mengukur waktu pulang-pergi pesan ke host. Aktifkan Layar saja sebelum memasangkan delapan HP. Setiap kartu game menunjukkan kapasitas pemain.

## LAN tanpa internet
Gunakan Node.js 22+ dan jalankan `npm ci` sekali selama terhubung. Jalankan `npm start` dan buka alamat lokal yang dicetak terminal. Semua pemain harus di jaringan privat yang sama. Server hanya melayani file game dan pesan WebSocket. Matikan dengan Ctrl+C.

## Ayunan HP
Gunakan versi HTTPS di browser HP, pilih salah satu olahraga di host, lalu tekan Aktifkan ayunan di HP. Jika diminta, beri izin sensor. Diamkan perangkat sekitar satu detik. Tes dengan gerakan pendek sambil memegang erat HP. Pilih tangan kiri atau kanan. Indikator menampilkan tenaga ayunan. Tenaga memengaruhi laju dan lintasan bola, daya tendangan, kecepatan tembakan atau jangkauan tumbukan pin. Pilih Sensitif jika gerakan kecil tidak terbaca. Pilih Berat bila terlalu mudah terpicu.

Gerak otomatis mendekatkan karakter ke posisi pukul untuk futsal, tenis, voli, dan basket. Joystick mengambil alih saat digerakkan. Untuk bowling, tentukan posisi kiri atau kanan dengan joystick, kemudian ayun. Arah dan kekuatan diperkirakan dari lonjakan sensor, bukan pelacakan posisi absolut. Tombol aksi selalu tersedia. HTTP LAN biasa di HP umumnya tidak menerima akses sensor.

## Pengembangan
Jalankan `npm run build` setelah mengedit sumber. GitHub Pages menyajikan folder docs. Versi internet menggunakan Supabase Realtime Broadcast. Browser host menghitung fisika dan skor. Room kasual menggunakan kode acak, tanpa basis data pemain atau autentikasi. Gunakan proyek dan publishable key sendiri di net.js untuk deployment terpisah. Jangan gunakan service role.

Versi Sky menyertakan pilihan model dan tekstur dari client yang disediakan pemilik proyek. Seluruh hak atas aset pihak ketiga tetap pada pemegang hak masing-masing. Host bisa memilih folder data miliknya sendiri lewat Ganti gaya. Importer lokal membaca format catalog.js dan gear/*.js dari viewer pendamping sebagai data JSON tanpa menjalankan skrip. Data lokal hanya digunakan untuk tampilan di perangkat host.

## Pocket Tennis

Pilih Tunggal 1v1 atau Ganda 2v2. P1 dan P3 bergabung di tim biru, P2 dan P4 di tim merah. Klik Rekan untuk mengganti pasangan P1. CPU mengisi slot kosong. Pilih Layar saja jika semua pemain memakai HP. Pemenang mencapai 7 poin lebih dulu atau unggul saat waktu 90 detik habis.

Servis berpindah ke pemain berikutnya setiap poin. Ayunkan HP saat nama pemain muncul untuk servis. Setelah lima detik, game melakukan servis otomatis. Pegang HP erat dan coba gerakan pendek saat masih di lobi. Pilih tangan pemukul. Untuk tangan kanan, ayun ke kiri untuk forehand dan ke kanan untuk backhand. Untuk tangan kiri, arah sebaliknya. Ayun naik untuk lob dan turun cepat saat bola tinggi untuk smash. Jika bola sudah rendah, karakter memukul biasa. Miringkan arah ayunan untuk membidik.

P1 memakai Spasi, Q, E untuk pukulan biasa, lob, smash. P2 memakai Enter, K, L. Tombol Pukul di HP bisa digunakan untuk servis atau saat petunjuk Smash menyala. Jalankan node tour-test.js untuk memeriksa servis, pasangan, skor, dan pukulan.


Kamera utama mengikuti P1 dari belakang. HP dengan **Lihat arena** mengikuti pemainnya sendiri. Arah stik dan ayunan mengikuti layar masing-masing. Untuk bermain sendirian dari HP di depan TV, pilih **Layar saja** lalu pasangkan HP sebagai P1.

Saat masih di lobi, aktifkan ayunan, diamkan HP sebentar lalu coba gerakan pendek ke kiri dan kanan. Periksa panah dan pilih **Balik kiri/kanan** jika dibutuhkan. Arah dan tenaga diperkirakan dari sensor gerak. Ayunan kuat mempercepat bola dan membuat pantulan pertama lebih dalam. Lingkaran kuning menandai perkiraan titik pantulan. Pada keyboard, gunakan A atau D sambil menekan Spasi untuk memilih arah.

## Galeri

Pilih **Ganti gaya** di host atau pilih saat masuk dari HP. Ada 124 tampilan, termasuk empat set awal. Pilihan disimpan di browser. Model tambahan diunduh sesuai kebutuhan dari folder kits. Untuk membangun ulang paket dari arsip viewer milik proyek, jalankan python outfits.py dengan lokasi folder data sebagai argumen, lalu bangun ulang aplikasi. Jalankan node sports-test.js untuk menguji arah pukulan dan node sim.js untuk simulasi ronde.
