# Aset tahap 8 (Muse, Blender MCP lokal)
Perintah: `blender -b -P blender/aset_tahap8.py` → `public/assets/t8/*.glb`.
Satuan meter, origin di dasar, semua bervolume (tanpa bidang tipis), bevel, tekstur warna+kasar+normal 256 px.
| Aset | Ukuran utama | Anggaran segitiga |
|---|---|---|
| lapak, dermaga (modul 6 m), perahu 4,4 m, raft 3,2 m, tenda | sesuai skrip | ≤ 12 rb |
| peti 0,96 m, kasur 2 m | sesuai skrip | ≤ 4 rb |
| pancing, kapak, cangkul, tombak, ember | ukuran genggam | ≤ 2 rb |
Cek render: tidak ada celah tembus di perahu/tenda, tekstur tidak gepeng, material terbaca di cahaya senja.
GLB belum dipasang ke game; pemasangan dilakukan setelah render disetujui.

## Pemasangan (tahap 9)
Skrip menulis `daftar.json`; game hanya memuat nama yang terdaftar. Terpasang: lapak, dermaga, perahu, raft, tenda, peti, kasur, kapak, pancing.
Belum punya titik pasang di game: cangkul, tombak, ember, pisau, obor, busur.

## Slot suara (Freesound CC0)
Taruh di `public/assets/audio/`, daftarkan nama file di `daftar.json`, catat ID Freesound di README:
`sfx-tebang, sfx-tambang, sfx-makan, sfx-crafting, sfx-pasang, sfx-api (loop), sfx-koin, sfx-quest, amb-hujan (loop), sfx-hewan-{ayam,bebek,sapi,kambing,domba,babi,anjing,kucing,kelinci,kuda,musang,labalaba}` (.ogg).
