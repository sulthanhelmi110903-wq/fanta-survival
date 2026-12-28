# Audit aset tampil (standar: CC0 web atau Blender PBR; tidak plastik)
Render ulang: `blender -b -P blender/buat_aset.py` lalu `blender -b -P blender/aset_tahap8.py`. Potret: `npx vite`, buka `/lihat.html#t8/peti,environment/batu_1`.

| Objek | Status | Tugas Muse |
|---|---|---|
| Batu, palem, gubuk, raft, kapak, tombak, pemain | Blender PBR diperbarui | cek di HP |
| Lapak, dermaga, perahu, raft, tenda, peti, kasur, pancing, cangkul, ember | Blender PBR diperbarui, terpasang | cek posisi dan skala |
| Traktor, sprinkler, kapal karam | GLB baru, terpasang | cek arah dan skala |
| Pisau, obor, busur | GLB ada, belum dipasang di POV | pasang |
| Hewan (15 GLB) | warna polos; ayam berbentuk kubus | GANTI: model CC0 bertekstur dan beranimasi (diam, jalan, lari, makan, tidur) |
| NPC desa, pedagang, musuh malam | bentuk sederhana | GANTI: karakter/serigala/laba-laba CC0 beranimasi |
| Tanaman kebun, bangunan modular, gua | geometri prosedural | buat GLB per jenis |
| Tanah, air | shader prosedural (normal, roughness, caustics) | opsional: tekstur CC0 pasir, tanah, rumput |

Sumber CC0 untuk dicari: Poly Haven dan ambientCG (tekstur/model), Quaternius (karakter dan hewan beranimasi, gaya low-poly).
Periksa lisensi tiap berkas dan catat di README.

## Aturan penggantian
Nama berkas tetap, origin di dasar, satuan meter, peta base color, normal, roughness/AO, maksimal 512 px untuk HP.
