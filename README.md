# FANTA SURVIVAL (FANTALABS), v0.6.0: Phase 6 merchant, toko, misi, level
Save: IndexedDB `fanta` (5 slot); setelan: localStorage `fs-set`.
`npm install && npm run build`. Buat ulang aset: `blender -b -P blender/buat_aset.py`.

## Suara Freesound CC0 (file asli Muse di public/assets/audio/)
- amb-ombak.ogg — "Ocean Waves on Beach" oleh goochiano (freesound.org/s/623052), CC0
- amb-burung-tropis.ogg — oleh nyoz (freesound.org/s/615746), CC0
- sfx-renang.ogg — oleh SpliceSound (freesound.org/s/260131), CC0
- amb-angin.ogg — oleh Cinetony (freesound.org/s/563571), CC0
- sfx-langkah-rumput.ogg — oleh ChloePieterse (freesound.org/s/764531), CC0
- sfx-langkah-kerikil.ogg — oleh HenKonen (freesound.org/s/682131), CC0 (dipakai di pasir)
SFX khusus Freesound CC0 (terhubung tahap 9 v1.5.0):
- sfx-tebang.ogg — "Wood Chop 10.wav" oleh wavecal22 (freesound.org/s/537386), CC0
- sfx-tambang.ogg — "Pickaxe1" oleh NoisyRedFox (freesound.org/s/760565), CC0
- sfx-makan.ogg — "Eating a cracker (Mouth closed)" oleh Rudmer_Rotteveel (freesound.org/s/364924), CC0, dipotong 2 dtk
- sfx-crafting.ogg — "Anvil - Hammer on 6mm steel 1 time short" oleh ldezem (freesound.org/s/386130), CC0
- sfx-pasang.ogg — "Hitting nails with Hammer.wav" oleh aidansamuel (freesound.org/s/540139), CC0, dipotong 1,5 dtk
- sfx-api.ogg — "Crackling Flames (loop)" oleh NickTayloe (freesound.org/s/813328), CC0, dipotong 15 dtk
- sfx-hewan-ayam.ogg — "Chicken clucking" oleh Breviceps (freesound.org/s/456803), CC0, dipotong 4 dtk
- sfx-hewan-sapi.ogg — "Cow - Moo 1" oleh JarredGibb (freesound.org/s/233130), CC0
- sfx-koin.ogg — "Pickup_Coin56.wav" oleh combine2005 (freesound.org/s/456693), CC0
- sfx-quest.ogg — "jingle_quest_done.wav" oleh metalfortress (freesound.org/s/611791), CC0
- amb-hujan.ogg — "Rain From Inside a Car Loop (1)" oleh OwlStorm (freesound.org/s/541291), CC0, dipotong 20 dtk
- sfx-petir.ogg — "Distant Thunder 1" oleh Fission9 (freesound.org/s/581122), CC0, dipotong 8 dtk (tahap 10 v1.6.0)
Aset GLB Blender tahap 8 (terhubung tahap 9 v1.5.0): public/assets/t8/ lapak/dermaga/perahu/raft/tenda/peti/kasur/pancing/kapak/cangkul/tombak/ember.glb dirender Blender 4.2.9 lokal dari blender/aset_tahap8.py.

## Aset (meter; origin di dasar; tekstur 256px BaseColor, Roughness, Normal; tanpa AO, metallic 0)
| File | Ukuran | Catatan |
|---|---|---|
| characters/pemain | tinggi 1,75 | rig 11 tulang, Idle/Walk/Run/Jump/Swim, bagian kaku tanpa skinning |
| environment/palem_1..3 | ~7 | batang melengkung beruas, 9 pelepah berlekuk |
| environment/batu_1..3 | diameter ~2 | tiga bentuk |
| buildings/raft | 3,2 x 3,4 | 8 gelondong, 2 tali |
| buildings/gubuk | 4 x 4 x 3,3 | dinding bilah, atap rumbia |
| tools/kapak_batu, tombak | 0,65 dan 2 | belum dipakai di game |

Belum dibuat: pohon hutan, ayam, sapi, anjing, ikan, pancing, NPC.

## Phase 4 (v0.4.0)
Audio .ogg TIDAK ada di ZIP ini: jangan hapus `public/assets/audio/` dan kredit dari proyek live. Cocokkan nama di `BERKAS` (src/main.ts).
SFX tebang, tambang, makan, dan crafting memakai berkas langkah pasir (cadangan prosedural), belum suara khusus.

## Building modular
Tombol Bangun: pilih bagian, Putar/Pasang/Batal (R/Enter). Pintu: F. Bongkar mengembalikan separuh bahan. Modul: src/bangun.ts.

## Phase 5 (bagian 1)
Kebun, memancing, memasak: src/kebun.ts. Tombol aksi / G. SFX baru memakai suara Freesound yang sudah ada. Belum: ternak, berburu.

## Phase 5 (bagian 2) v0.5.2
Ternak + berburu: src/hewan.ts (13 hewan model prosedural bervolume, suara hewan sintetis; ambience/SFX Freesound CC0 tetap). Aksi H. Pagar Ternak + Kandang Ayam di menu Bangun. Telur/susu/wol, jinakkan dengan pakan, buru rusa/babi hutan loot daging/kulit/tulang/bulu, cacing umpan, ikan berenang dangkal, pisang, masak daging/telur/susu.

## Hewan GLB Simulator Pemburu Hantu (v0.5.2)
Ayam, kelinci, kuda, sapi, rusa, musang, laba-laba memakai model GLB beranimasi yang sama persis dari Simulator Pemburu Hantu (public/assets/animals/), AnimationMixer: diam/jalan/lari/makan/tidur (+serang laba-laba). Kredit: Quaternius (quaternius.com) CC0 1.0 untuk ayam, rusa, sapi, kuda, musang (fox), laba-laba; kelinci Kenney Cube Pets CC0 (kenney.nl/assets/cube-pets, tekstur Textures/colormap.png). Hewan baru: kuda + musang jinak pakan dan ikut (tunggang kuda belum), laba-laba liar hutan loot Benang Sutra.

## Phase 6
Pedagang, toko, misi, level: src/toko.ts. Suara koin/misi sintetis.

## Upgrade besar v0.7.0 (tahap 1+2)
Kamera hanya POV orang pertama (tangan/alat terlihat, tanpa tampilan karakter), splash/menu/panel premium beranimasi, grafis tier Rendah–Ultra anti-silau (eksposur/matahari/kabut/bloom/langit per tier), tunggang kuda jinak, tidur di Tempat Tidur lewati malam, hujan/badai, peta besar, pengaturan sensitivitas/volume/FPS/bayangan/jarak pandang, resep Peti/Botol Air/Obor. Modul baru: src/fitur.ts.
Hewan GLB download CC0 (Poly Pizza): domba Sheep, babi Pig, anjing Shiba Inu, kucing Cat, burung Pigeon — Quaternius CC0 1.0 beranimasi penuh; bebek animal-mallard + kambing animal-goat Kenney Cube Pets v3.0 CC0 beranimasi penuh (kenney.nl/assets/cube-pets, tekstur Textures/colormap.png); babi hutan memakai model babi di-tint cokelat gelap (file babi-hutan.glb varian Pig Quaternius CC0 hanya Idle+Jump, tidak dipakai). Sumber lengkap: ~/workspace/fanta-survival-aset-hewan/SUMBER.md. Suara hujan derau sintetis, bukan rekaman.

## Tahap 3 UI referensi HUD v0.8.0
Bar ikon atas 10 menu kecil satu baris (Beranda/Tas/Buat/Bangun/Peta/Misi/Hewan/Toko/Atur/Keluar) + profil avatar/level/XP, tab kategori Tas (Semua/Sumber Daya/Alat/Senjata/Makanan/Bangunan/Lainnya) dan mode Buat Barang, notifikasi + pencapaian (Penyintas Pemula/Perajin/Tukang Bangunan/Sahabat Hewan/Pemancing), dagangan baru Obor/Botol Air/Peti/Tempat Tidur di kategori Alat, item hilang separuh kayu/batu/serat saat mati, caustics air dangkal di tanah bawah air, normal tanah lebih kuat, posisi kamera tunggang kuda digeser. Modul: src/hud.ts.
Perbaikan vonis HP v0.7.0: bar ikon dikecilkan satu baris tidak menghalangi layar (tombol atas duplikat disembunyikan, tersisa Suara/Grafis/Kebun/Karakter kecil), lapak pedagang diturunkan ke titik tanah terendah + alas kayu agar menapak datar tidak melayang.
Belum (tahap 4): pohon pisang jelek (batang hijau polos daun datar), isi panel klasik belum premium setara referensi, grid item kartu, loading sinematik, ikon Suhu/Oksigen, kompas N/S, rim light, tekstur pasir/kayu/batu baru.

## Tahap 5 v1.0.0
Pesisir diratakan agar lapak pedagang menapak datar; dermaga kayu + perahu bergoyang (hiasan, belum bisa dinaiki) untuk area mancing; tenda pos bisa dimasuki, duduk memulihkan stamina, tidur malam sampai pagi; minimap lingkaran + peta besar dari terrain asli dengan penanda realtime (pemain+arah, rakit, Pak Bahari, dermaga, tenda, hewan jinak) dan kompas U/S/B/T; prompt interaksi tanpa huruf keyboard; panel lebih kompak; font Barlow Semi Condensed. Catatan: perataan pantai bisa menggeser tinggi bangunan/kebun save lama di sekitar pantai.

## Tahap 6 v1.1.0 (bagian 1+2)
Panel Buat Barang berkategori + kartu resep + pilihan jumlah (src/buat.ts), migrasi tinggi bangunan/kebun save lama di pesisir (src/migrasi.ts), label peta besar tidak bertumpuk, naik perahu + mancing dari perahu (src/tumpang.ts), ikon/bar Oksigen + mekanik napas berenang air dalam, tenda dilengkapi, prompt tidak tertutup minimap, Jeda/Pengaturan berbingkai. Audio Freesound CC0 dipertahankan.

## Tahap 6 v1.2.0 (bagian 3+4+5)
Panel Bangun berkategori kartu kompak + perabot (meja, kursi, rak, lemari, karpet), menu/loading logo papan kayu, prompt tidak tertutup minimap, Duduk→Bangun dan Tidur→Bangun terkunci (src/rehat.ts), joran+benang pancing POV (src/joran.ts), tekstur permukaan polos + ikon barang mirip asli (src/tekstur.ts, src/ikon.ts), alat gergaji/palu/sabit/sekop/perban, bangunan dapur/jembatan/pagar batu/lentera gantung/sumur minum. Audio Freesound CC0 dipertahankan.

## Tahap 8 v1.4.0
Panel bawah 8 slot manual (Tas → Ke Panel → ketuk slot), ketuk lagi slot terpilih untuk pakai/makan. Alat hanya berfungsi bila ada di panel dan dipilih. Panel Hewan: panggil/diam/makan/minum semua, isi ember, perah susu, ambil telur/wol. Aset: blender/aset_tahap8.py, docs/spesifikasi-aset-tahap8.md. Digabung di atas tahap 7 (alat pisau/jaring/perangkap/lentera/kompas tetap ada, masuk panel juga).

## Tahap 7 v1.3.0
Alat: pisau (potong serat, berburu dekat, hasil +1), jaring ikan, perangkap hewan, lentera tangan, kompas (src/alat.ts). Bangunan: Rumah Kaca (tanaman di dalamnya tumbuh 1,6x dan hemat air) dan Kandang Besar (hasil ternak 2x). Pratinjau Bangun batal setelah pasang; HUD disembunyikan saat Jeda. Hewan jinak minum sendiri, pulang ke kandang saat malam, dan beranak; burung bisa terbang. Toko, resep, dan misi ditambah. Kabut berlapis (src/kabut.ts), tepi bangunan membulat. Logika murni: src/logika.ts.

## Tahap 9 v1.5.0
GLB Blender tahap 8 terpasang via pemuat generik src/aset.ts (daftar.json): lapak, dermaga, perahu, raft, tenda, peti, kasur, kapak, pancing, cangkul, tombak, ember (tangan POV). SFX Freesound CC0 terhubung slot src/sfx.ts (daftar.json): tebang, tambang, makan, crafting, pasang, api loop, koin, quest, hujan loop, hewan ayam+sapi. Menu/loading sinematik, grafis normal/roughness/rim. APK Android id.fantasurvival.app (instal-timpa, signing key stabil di luar repo).

## Tahap 10 v1.6.0
Pulau utara (hutan/gunung/sungai/danau/gua/kapal karam, peta diperluas), musim + badai petir + gelombang, musuh malam serigala/laba raksasa serangan base, NPC Bang Raga nelayan + Bu Sari petani (quest/reputasi/tim), event pasar/ikan langka/meteor/festival, mode kreatif. SFX petir Freesound CC0 terhubung slot badai.

## Tahap 11-13 v1.7.0
Bug hewan beli toko tidak terlihat diperbaiki, isi toko/misi/resep diperbanyak (tahap 11); bertani otomatis irigasi/sprinkler/traktor/panen massal, hewan peliharaan tempur anjing/kucing, skill tree Bertani/Berburu/Membangun/Berlayar (tahap 12, src/tani.ts, src/ahli.ts); audit aset docs/audit-aset.md, GLB Blender diperbarui + traktor/sprinkler/kapal karam/pisau/obor/busur (tahap 13).
NPC Bang Raga "Beach Character" Quaternius CC0 1.0 (poly.pizza/m/DojKLcO34E) + Bu Sari "Woman Casual" Quaternius CC0 1.0 (poly.pizza/m/jpKRgGDxhk), animasi Idle, menggantikan kapsul klasik.
Perahu dibangun ulang Blender lokal: lambung loft smooth-shaded menyempit haluan/buritan terangkat, bibir kayu, lantai, 3 bangku, dayung, tiang+ lentera menyala. Kekurangan jujur audit: hewan GLB warna polos, ayam berbentuk kubus, pedagang/musuh malam masih sederhana, tanaman/bangunan modular/gua prosedural, pisau/obor/busur GLB belum dipasang POV.

## v1.8.0 upgrade visual
NPC Bang Raga/Bu Sari AnimationMixer klip asli Walk/Wave-Clapping/Interact/Idle + jalan waypoint nyata (tidak meluncur kaku); Pak Bahari model Quaternius CC0 Wave/Interact/Idle + topi; musuh malam serigala Quaternius CC0 (poly.pizza/m/P1gU3Qkr9r, Gallop/Attack) + laba-laba raksasa GLB Spider_Walk/Attack; hewan material PBR MeshStandard vertexColors (ayam GLB Quaternius CC0 poly.pizza/m/Z3RCoCYss4 Idle/Idle_Peck/Run); pisau/obor/busur GLB terpasang POV; bangunan tekstur repeat+bump+roughnessMap, gua tekstur batu bump/roughness, daun palem+rumput bergoyang angin shader, api unggun berkedip. Tanpa tes emulasi, vonis HP pemilik.

## v2.0.0 Ultimate Visual Overhaul
Menu LANJUTKAN/GAME BARU/MUAT GAME/MODE BERTAHAN/CARA BERMAIN/PENGATURAN/KREDIT/KELUAR (Indonesia full), kamera menu sinematik perlahan + survivor terlihat dekat raft, terrain lereng/batu/pasir basah, busa pantai, pohon hutan instanced, daun jatuh, jejak kaki, percikan air, kilat kerusakan, FXAA + kualitas tekstur di Pengaturan, environment lighting per tier, vignette sinematik. Panel bawah manual tanpa angka, landscape, POV dipertahankan.

## v2.1.0 Ultimate tahap 1 + fix perahu
Air kedalaman/busa tepi, bayangan kontak pohon, bintang malam, perahu tegak kemudi joystick maju/mundur/belok (tabrakan dangkal/dermaga, turun dekat dermaga/pantai).

## v3.0.0 Animasi hasil tangkap
Gerak per jenis (src/gerak.ts, src/pamer.ts): ikan menggelepar, hiu/marlin lebih kuat, pari mengepak, udang/lobster melengkung, kepiting mencapit, cumi/sotong/gurita bertentakel, ular meliuk. Percikan dan gelombang mengikuti berat, kartu nama + ukuran + berat. Legendaris (Raksasa langka atau berat): perlawanan bergelombang, lompatan lambat, cahaya emas, banner LEGENDARIS. Joran melengkung dan benang bergetar. Geometry/material ikan berenang kini dipakai ulang (sebelumnya menumpuk).
Status: build tsc+vite lolos saat integrasi; uji tampilan HP menunggu pemilik.

## v3.1.0 Ikon hasil laut
66 spesies laut + 4 ikan air tawar punya ikon SVG sendiri (src/ikonlaut.ts), tampil di tas, panel bawah, toko, kartu hasil tangkap, dan papan mancing otomatis. Build tsc+vite lolos saat integrasi; uji di HP menunggu pemilik.

## v3.1.1 Ikon aplikasi
Ikon aplikasi generate Muse (survivor mancing di raft, api unggun, palem, matahari terbenam) terpasang di Android semua ukuran + favicon/manifest web.
