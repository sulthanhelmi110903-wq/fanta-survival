# FANTA SURVIVAL (FANTALABS), v0.5.0: Phase 4 survival + landscape-only
Save: IndexedDB `fanta` (5 slot); setelan: localStorage `fs-set`.
`npm install && npm run build`. Buat ulang aset: `blender -b -P blender/buat_aset.py`.

## Suara Freesound CC0 (file asli Muse di public/assets/audio/)
- amb-ombak.ogg — "Ocean Waves on Beach" oleh goochiano (freesound.org/s/623052), CC0
- amb-burung-tropis.ogg — oleh nyoz (freesound.org/s/615746), CC0
- sfx-renang.ogg — oleh SpliceSound (freesound.org/s/260131), CC0
- amb-angin.ogg — oleh Cinetony (freesound.org/s/563571), CC0
- sfx-langkah-rumput.ogg — oleh ChloePieterse (freesound.org/s/764531), CC0
- sfx-langkah-kerikil.ogg — oleh HenKonen (freesound.org/s/682131), CC0 (dipakai di pasir)
SFX baru Phase 4 (tebang/tambang/makan/crafting) masih memakai berkas langkah sebagai cadangan, belum suara Freesound khusus.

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
