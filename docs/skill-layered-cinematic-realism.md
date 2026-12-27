---
name: layered-cinematic-realism
description: "Teknik visual berlapis untuk game, animasi, video AI, dan render 3D: jangan pernah hanya menulis 'realistis/keren/maksimal'. Bangun realisme lapis demi lapis — material, cahaya, atmosfer, partikel, gerak kamera, kedalaman, warna, suara — lalu verifikasi tiap lapis di hasil nyata. Pakai setiap kali membuat/memperbaiki game, animasi, scene 3D, poster, atau prompt visual."
allowed-tools: Read, Write, Edit, Glob, Grep
---
# Layered Cinematic Realism

Prinsip dari Sulthan (27 Des 2026, dari reel @kelasngedit.ai): hasil polos karena prompt-nya cuma "bikin jadi realistis". Realisme bukan satu kata, tapi tumpukan layer yang masing-masing spesifik dan bisa diverifikasi. Skill ini permanen untuk semua game, animasi, video, dan visual yang dibuat untuk Sulthan.

## Aturan inti

1. **Dilarang kata kosong.** "Realistis", "keren", "premium", "maksimal", "sinematik" tidak boleh berdiri sendiri sebagai instruksi. Setiap kata itu wajib dipecah jadi layer konkret di bawah.
2. **Satu layer, satu efek terlihat.** Tiap layer harus mengubah sesuatu yang bisa ditunjuk di screenshot/frame: permukaan, cahaya, kabut, partikel, bayangan, gerak, suara.
3. **Layer dibangun berurutan, bukan sekaligus asal.** Urutan baku: subjek → material → cahaya → atmosfer → partikel/efek → kamera/gerak → warna/grading → suara.
4. **Verifikasi per layer.** Setelah build/render, screenshot frame nyata dan cek tiap layer benar-benar tampak. Layer yang tidak terlihat = belum ada, jangan diklaim.
5. **Sesuaikan anggaran performa.** Di web/HP: layer prosedural ringan (tekstur canvas, fog, partikel instanced, cahaya terbatas) lebih baik daripada aset berat. Kualitas naik tanpa mengorbankan kelancaran di HP Sulthan.

## Checklist 12 layer

Untuk tiap scene/game/animasi, tentukan dan tulis eksplisit:

1. **Material & permukaan** — bukan "tanah", tapi tanah basah/abu gunung/retak; bukan "dinding", tapi kayu lapuk berserat, cat mengelupas, lumut di sudut. Roughness/normal/bump, noda, keausan di tepi.
2. **Cahaya utama & arah** — sumber jelas (bulan, lampu teras, matahari sore), arah, warna suhu, intensitas; cahaya menembus celah/jendela/terpal menciptakan berkas.
3. **Bayangan** — kontak bayangan di tanah, bayangan lembut/keras sesuai sumber, tidak melayang.
4. **Atmosfer & kabut** — fog berlapis jarak, kabut rendah di tanah, debu/asap di udara, kedalaman makin pudar.
5. **Partikel hidup** — debu beterbangan kena cahaya, gerimis, abu, daun jatuh, kunang-kunang, percikan api; bergerak, bukan titik diam.
6. **Efek menyala/energi** — api benar-benar menyala dengan lidah dan cahaya berkedip, lampu berkedip tidak teratur, glow terkendali (bloom tipis), pantulan di permukaan basah.
7. **Detail lingkungan pendukung** — properti kecil yang bercerita: retakan, sarang laba-laba, rumput liar, genangan, jejak, puing; tidak ada bidang kosong polos.
8. **Kedalaman & komposisi** — foreground/midground/background, siluet jauh, framing yang mengarahkan mata ke subjek; hindari latar datar satu warna.
9. **Gerak & kamera** — kamera bernapas halus, goyangan langkah, transisi tidak kaku, objek bergerak dengan easing dan variasi acak; tidak ada gerak robotik seragam.
10. **Warna & grading** — palet konsisten (mis. biru malam + merah darah), kontras sinematik, vignette tipis, grain film halus bila cocok; bukan warna mentah default.
11. **Suara berlapis** — ambience dasar + detail acak + musik dinamis mengikuti keadaan + SFX spesifik per aksi; variasi pitch/timing supaya tidak kaku; spatial bila relevan.
12. **Sentuhan akhir anti-pol** — periksa frame: masih ada bidang datar, tekstur berulang kentara, tepi terlalu bersih, cahaya rata? Tambah layer penutup (noda, variasi, ketidaksempurnaan) sampai terasa hidup.

## 12 kata kunci teknis dari reel sumber

Urutan persis yang ditunjukkan @kelasngedit.ai (25 Des 2026), beserta padanan penerapannya di game/web kita:

1. **Procedural Noise** — tanah polos jadi bertekstur abu; di kita: tekstur tanah/dinding prosedural canvas tidak polos.
2. **Normal Mapping** — permukaan retak terasa timbul; di kita: normal map prosedural batu/kayu/kulit.
3. **Roughness Map** — kilap dan karat berbeda; di kita: roughness bervariasi, logam basah vs kayu kering.
4. **Ambient Occlusion** — celah menggelap; di kita: AO bakar di tekstur/sudut ruangan, kontak objek.
5. **Soft Directional Shadows** — bayangan menapak; di kita: shadow lembut satu cahaya utama, objek tidak melayang.
6. **Subsurface Scattering** — cahaya menembus terpal; di kita: tirai/kulit hantu/kabut tipis tembus cahaya senter/bulan.
7. **Planar Reflection** — pantulan di permukaan; di kita: genangan air dan lantai basah memantulkan lampu/bulan.
8. **Water Caustics** — pola cahaya menari di air; di kita: caustics prosedural di genangan/sumur/danau kecil.
9. **Fresnel Rim Light** — tepi objek terbaca; di kita: rim cahaya bulan/senter di siluet hantu dan atap.
10. **Volumetric Fog** — kabut bervolume; di kita: fog jarak + kabut rendah + berkas cahaya jendela.
11. **Emissive Bloom** — api berpendar; di kita: lilin/lampu/mata hantu emissive + bloom tipis terkendali.
12. **ACES Filmic Tone Mapping** — cahaya seimbang sinematik; di kita: ACES tone mapping Three.js + grading konsisten.

Penutup reel: suara juga berlapis tiga — efek suara utama, efek suara sekitar, background musik. Di kita: SFX aksi + ambience lingkungan + musik dinamis, tidak pernah satu lapis saja.

## Cara memakai

- **Prompt ke AI lain (Claude/generator):** tulis layer sebagai daftar bernomor spesifik untuk scene itu, bukan "buat realistis maksimal". Sertakan larangan: tanpa bidang polos, tanpa tekstur berulang kentara, tanpa cahaya rata.
- **Build sendiri (Three.js/web):** implementasikan layer dengan teknik ringan: tekstur prosedural canvas + normal/roughness, fog + fog rendah, partikel Points/instanced, 1-2 shadow light, bloom selektif, grading lewat tone mapping + vignette/grain shader tipis, audio WebAudio berlapis.
- **Animasi/video:** tiap shot dicek 12 layer; shot yang gagal layer kunci diulang, bukan diterima.
- **Poster/gambar:** komposisi + material + cahaya + atmosfer + partikel + grading; teks dicek ejaan.

## Gate sebelum bilang selesai

- Screenshot/frame nyata ditampilkan dan dibandingkan dengan referensi/target Sulthan.
- Sebutkan layer mana yang terbukti terlihat, mana yang belum/kurang, dengan jujur.
- Di HP: kelancaran tetap terjaga; bila layer membuat berat, turunkan resolusi/jumlahnya, bukan hapus lapisnya.
- Tidak ada klaim "realistis/premium/maksimal" tanpa bukti frame.
