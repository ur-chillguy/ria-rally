# Ria Rally

Party dan olahraga 3D untuk 1–4 pemain. [Buka game](https://ur-chillguy.github.io/ria-rally/).

Pilih permainan dan tekan **Main sekarang** untuk melawan CPU. P1 pakai WASD dan Spasi. Klik **+ Pemain 2** untuk bermain satu keyboard dengan tombol panah dan Enter. Tiap ronde berlangsung 45 detik.

## Main bersama
1. Host membuka **Main bareng** dan membiarkan tab terbuka di depan. Pilih **Layar saja** jika semua pemain menggunakan HP.
2. Pemain scan QR atau buka link undangan. Masukkan nama dan tekan **Masuk**. Gunakan **Lihat arena** jika tidak melihat layar host. Mode lanskap memperbesar arena.
3. Host kembali ke lobi, pilih permainan lalu mulai. Joystick kiri untuk bergerak, tombol kanan untuk aksi. Tekan dan tahan untuk mengulangi aksi.
4. Setelah ronde berakhir host bisa mengulang atau ganti permainan. Room hilang saat tab host ditutup. Jangan bagikan kode room ke publik.

## LAN tanpa internet
Gunakan Node.js 22+ dan jalankan `npm ci` sekali selama terhubung. Jalankan `npm start` dan buka alamat lokal yang dicetak terminal. Semua pemain harus di jaringan privat yang sama. Server hanya melayani file game dan pesan WebSocket. Matikan dengan Ctrl+C.

## Pengembangan
Jalankan `npm run build` setelah mengedit sumber. GitHub Pages menyajikan folder docs. Versi internet menggunakan Supabase Realtime Broadcast. Browser host menghitung fisika dan skor. Room kasual menggunakan kode acak, tanpa basis data pemain atau autentikasi. Gunakan proyek dan publishable key sendiri di net.js untuk deployment terpisah. Jangan gunakan service role.

Aset publik berupa karakter dan arena prosedural. Host bisa memilih folder data miliknya sendiri lewat Ganti gaya. Importer lokal membaca format catalog.js dan gear/*.js dari viewer pendamping sebagai data JSON tanpa menjalankan skrip. Data lokal hanya digunakan untuk tampilan di perangkat host.
