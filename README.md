# Ramein!

**Multiplayer Party Games.** Tujuh belas game 3D untuk 1–8 pemain di satu layar besar, dengan HP sebagai kontroler gerak. Nama repo tetap `ria-rally`.

## Mulai main

1. Pasang Node.js 22 atau lebih baru.
2. Klik dua kali `Start-LAN.cmd`, atau jalankan `npm ci` sekali lalu `npm start`.
3. Buka `http://localhost:4173` di laptop atau PC yang tersambung ke layar besar.
4. Tekan **Main**, pilih tempat di pulau, lalu scan QR dengan HP. HP harus di Wi-Fi yang sama.
5. HP memperingatkan sertifikat buatan sendiri. Pilih **Lanjutan**, lalu **Lanjutkan**. Browser hanya membuka sensor gerak di alamat HTTPS.
6. Tekan **Masuk**, izinkan sensor, pegang HP sebentar, lalu tekan **Siap**. Ronde mulai otomatis kalau semua HP siap.

Di HP, gambar selalu horizontal. Android mengunci layar setelah ketukan pertama. iPhone tidak mengizinkan situs mengunci putaran, jadi gambarnya yang diputar: cukup pegang HP menyamping.

Jika Windows menanyakan firewall, izinkan Node.js di jaringan **Private**. Tanpa itu HP tidak bisa membuka alamatnya.

## Game

Klik satu game di peta, lalu muncul cuplikannya: pertandingan sungguhan yang dimainkan CPU, lengkap dengan cara mainnya. Tekan Lanjut untuk ke room, kode, dan pilihan karakter.

| Game | Pemain | Gerakan HP | Keyboard P1 |
|---|---|---|---|
| Lari Rintang | 1–4 | Ayun tangan untuk lari, loncat, jongkok, geser badan | W/Spasi, S, A, D |
| Pocket Tennis | 1–4 | Ayun samping, naik untuk lob, turun untuk smash | WASD, Spasi, Q, E |
| Duel Bambu | 1–2 | Tebas datar atau tegak, tahan tombol untuk tangkis | Spasi, E, W, S |
| Golf Target | 1–4 | Ayun HP seperti stik golf, atau ketuk 3 kali | A D bidik, W S ganti stik, Spasi 3 kali (mulai, tenaga, garis putih), J jurus, K efek |
| Kitchen Chaos | 1–8, satu tim | Stik untuk jalan, tombol besar untuk kerja, ayun HP juga bisa | WASD, Spasi |
| Mancing Mania | 1–4 | Ayun buat lempar, angkat saat HP getar, naik-turunkan HP buat tarik-ulur | Tahan Spasi, lepas saat ikan berontak |
| Beach Volley, Neon Bowling | 1–4 | Ayun untuk smes atau lempar | WASD, Spasi |
| Mini Futsal | 1–8 | Ayun untuk tendang, ayun ke atas untuk cungkil, tombol Jurus | WASD, Spasi tendang, J jurus, K cungkil |
| Hoop Shot | 1–6 | Ayun untuk nembak, tombol Oper, Gocek, dan Ganti peran | WASD, tahan Spasi lalu lepas di hijau, J oper atau curi, K gocek, L ganti peran |
| Buru Monster | 1–6 | Arahkan HP ke layar, tombol besar untuk menembak | Mouse dan klik, atau WASD dan Spasi, J isi peluru |
| Ramein Beat | 1–8 | Ketuk jalur di layar HP | S D F Spasi J K L, atau D F J K |
| Meriam Ngamuk | 1–8 | Miringkan HP untuk sudut, tahan tombol untuk tenaga | A D jalan, W S sudut, tahan Spasi lalu lepas, J peluru, K barang |
| Bomb Party | 1–8 | Stik untuk lari, ayun untuk terjang | WASD, Spasi loncat, J terjang |
| Crazy Race | 1–8 | HP jadi setir. Tahan Drift sambil belok, ketuk Turbo di zona merah, sentak HP ke atas untuk loncat | A D setir, Spasi loncat dan drift, J turbo, K barang (tambah S ke belakang). Pemain 2: Panah, Shift kanan, Enter, / |
| Battle Arena | 1–8 | Ayun untuk kombo, ke atas melontar, ke bawah menghantam. Pukul peti dan tong ke lawan, sembunyi di balik pilar | WASD, Spasi loncat, J pukul, Shift tangkis, U I jurus, O ganti hero. Bisa diganti ke Panah + A S D |
| Treasure Rush | 1–8 | Stik di layar, ayun untuk aksi | WASD, Spasi |

P2 di keyboard yang sama memakai tombol panah dan Enter, dengan / . , untuk tombol tambahan. Di tenis K untuk lob, L untuk smash. Di Ramein Beat P1 memakai A S D F dan P2 memakai J K L ;. CPU mengisi tempat kosong. **Latihan** membuka game tanpa batas waktu. Hampir semua game punya daftar gerakan yang tercentang saat terbaca.

## Kalau gerakan kurang pas

Tekan ikon gerigi di HP untuk memilih tangan, kepekaan, dan membalik kiri-kanan. Layar itu juga menampilkan frekuensi sensor, ada tidaknya giroskop, dan jeda jaringan.

HP tanpa giroskop tetap bisa mengayun, lari, dan loncat. Geser dilakukan dengan memiringkan HP, dan menunduk memakai tombol. Arah dan tenaga diperkirakan dari lonjakan sensor, bukan pelacakan posisi. Pegang HP erat dan beri jarak antar pemain.

## Musik Ramein Beat

Lagu bawaan dibuat sendiri: dua lagu asli dan delapan aransemen melodi yang sudah domain publik. Lagu O2Jam tidak disertakan karena masih ada pemegang haknya. Punya filenya sendiri? Tekan **Pakai lagu dari komputermu** di room, dan game menyusun nadanya dari ketukan lagu itu. File chart `.ojn` milikmu juga bisa dibuka bersama file lagunya (MP3, OGG, atau WAV). Kalau nadanya kurang pas, geser dengan **Geser musik**. File `.ojm` tidak didukung. File dibaca di perangkat host saja dan tidak dikirim ke mana pun.

## Main lewat internet

Versi yang di-hosting lewat HTTPS menyambungkan HP lewat Supabase Realtime. Di jaringan yang sama game beralih ke WebRTC langsung. Di jaringan berbeda pesan tetap lewat relay dan jedanya lebih panjang. Room memakai kode acak tanpa akun, jadi jangan sebar kodenya ke publik.

## Pengembangan

Crazy Race terbagi empat: `race.js` untuk aturan kart, drift, dan barang, `tracks.js` untuk bentuk sirkuit, `road.js` untuk jalan dan pemandangan, `kart.js` untuk gambar kart, efek, dan kamera. Satu layar dibagi otomatis untuk 1 sampai 8 orang.

Golf Target ada di `golf.js` (tiga ketukan, jurus, terbangnya bola, CPU), `holes.js` (dua lapangan, masing-masing tiga hole), dan `fairway.js` (pemandangan, pegolf, dan kamera). Kitchen Chaos ada di `kitchen.js` (tamu, pesanan, poin beruntun, CPU) dan `warung.js` (ruangan, tamu, makanan, dan efek).

Battle Arena terbagi enam: `battle.js` untuk aturan dan data hero, `maps.js` untuk bentuk arena dan jalan CPU, `barang.js` untuk peti, tong, guci, dan pilar, `moves.js` untuk animasi, `brawl.js` untuk gambar dan efek, `land.js` untuk model arena. Arena baru cukup ditambah di `maps.js`, lalu diberi tampilan di `land.js` dan `worlds.js`.

Game yang lebih baru memisah aturan dan gambar. Aturannya di `bomb.js`, `meriam.js`, `futsal.js`, `ring.js` (Hoop Shot), `buru.js` (Buru Monster), dan `irama.js` (Ramein Beat, termasuk lagu dan susunan nada). Gambarnya di `pesta.js`, `medan.js` (Meriam Ngamuk), dan `disko.js` (Ramein Beat), dengan model di `mainan.js`. `rekam.js` mencari tempo dan ketukan dari file lagu sendiri.

Sumber ada di folder utama dan GitHub Pages menyajikan `docs`. Jalankan `npm run build` setelah mengubah sumber.

| Berkas | Isi |
|---|---|
| `app.js` | Layar, room, input, HUD |
| `game.js`, `tennis.js`, `runner.js`, `duel.js`, `golf.js`, `fishing.js` | Aturan dan fisika |
| `gesture.js`, `motion.js` | Pengenalan gerakan dan akses sensor |
| `stage.js`, `worlds.js`, `props.js`, `models.js`, `kit.js`, `juice.js` | Dunia 3D dan efek |
| `troupe.js`, `life.js` | Karakter massal di GPU, kegiatan warga pulau, dan pemanasan di lobi |
| `wajah.js`, `rasa.js` | Mata dan mulut tiap karakter, dan kapan ekspresinya berubah |
| `musik.js` | Lagu latar: satu untuk tiap game, pulau, room, dan podium |
| `bunyi.js`, `telinga.js`, `sfx.js` | Resep efek suara, posisi kiri dan kanan menurut kamera, pemutar musik, mesin kart, dan suasana |
| `irama.js`, `ojn.js` | Lagu Ramein Beat dan pembaca chart `.ojn` |
| `docs/layar.js` | Bingkai horizontal di HP |
| `net.js`, `lan.cjs` | Jaringan dan server lokal |

Tes: `node battle-test.js`, `node race-test.js`, `node golf-test.js`, `node kitchen-test.js`, `node party-test.js` (tambah nomor game untuk satu game saja), `node sim.js` (tambah jumlah pemain untuk satu ukuran saja), `node sports-test.js`, `node tour-test.js`, dan `node gesture-test.js` (240 percobaan per gerakan, tambah nomor setelan 0 sampai 8 untuk satu saja). Tes gerakan memakai jejak sensor simulasi untuk Android, iPhone, sensor 100 Hz, dan HP tanpa giroskop.

Gunakan proyek dan publishable key Supabase sendiri di `net.js` untuk deployment terpisah. Jangan memakai service role.

## Kostum dan lisensi

Ada 124 tampilan yang diunduh sesuai kebutuhan dari `docs/kits`. Paket ini berisi model dan tekstur dari client yang disediakan pemilik proyek. Hak atas aset pihak ketiga tetap pada pemegang hak masing-masing. Folder data milik sendiri bisa dibuka lewat **Ganti kostum** dan hanya dibaca di perangkat host. Untuk membangun ulang paket, jalankan `python outfits.py` dengan lokasi folder data.

Font Titan One dan Baloo 2 memakai SIL Open Font License, lihat `docs/FONT-LICENSES.txt`.
