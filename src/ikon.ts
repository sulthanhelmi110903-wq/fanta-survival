// Ikon barang yang menyerupai benda aslinya (SVG 24×24).
import {IKON_LAUT} from './ikonlaut';
const p=(d:string,f:string,s='#0006')=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width=".7"/>`,g=(d:string,w:string,t=1)=>`<path d="${d}" fill="none" stroke="${w}" stroke-width="${t}" stroke-linecap="round"/>`;
const batang=g('M5 20L16 8','#9a6a38',2.6);
export const ASLI:Record<string,string>={
 kayu:p('M3 14L15 5q4 0 6 5L9 20q-5 0-6-6z','#9a6433')+'<ellipse cx="6" cy="17" rx="2.6" ry="3.4" transform="rotate(-38 6 17)" fill="#e0b57a"/>'+g('M5 17q1-2 2 0M11 11l4-3M12 15l5-4','#5b3817'),
 batu:p('M3 17l3-8 7-4 7 5 1 8-8 2z','#8f8c84')+p('M6 9l7-4 3 6-7 2z','#b9b6ad','none'),
 kelapa:'<circle cx="12" cy="13" r="8.5" fill="#7a4a24"/>'+g('M6 9q6-3 12 2M5 14q6-2 13 3','#a8713c')+'<g fill="#2e1a0c"><circle cx="10" cy="9" r="1.2"/><circle cx="14" cy="9" r="1.2"/><circle cx="12" cy="12" r="1.2"/></g>',
 serat:g('M8 22Q7 11 3 5M11 22Q11 10 10 2M13 22Q14 11 19 4M15 22q2-7 7-10','#8fbe4a',1.8)+g('M7 18h10','#c9a25c',2.4),
 tali:g('M12 12m-8 0a8 6 0 1 0 16 0a8 6 0 1 0-16 0M7 12a5 3.5 0 1 0 10 0a5 3.5 0 1 0-10 0M19 14l3 6','#d4b36c',2),
 pisang:p('M3 7q3 13 18 8l-1 4Q5 24 2 9z','#f0cd3a')+g('M4 10q4 9 15 7','#b8901c')+g('M2 8l1-3','#4d3b12',2),
 telur:p('M12 2c5 0 8 9 8 13a8 7 0 01-16 0c0-4 3-13 8-13z','#f2e3c6'),
 nila:p('M2 12q7-8 15-1l5-5v12l-5-5q-8 7-15-1z','#8fa9b5')+g('M10 8q3 4 0 8M13 9v6','#4f6b78')+'<circle cx="6" cy="11" r="1.1" fill="#111"/>',
 kapak:batang+p('M12 3l8 2 1 8-5-3-4-1z','#a9a69c')+g('M13 9l4 3','#d8bd78',1.6),
 palu:batang+p('M11 5l4-4 7 7-4 4z','#8d8a83'),
 gergaji:p('M2 17L17 3l3 4-3 1 1 3-4 0 1 3-4 0v3l-4 0v3z','#c3c8cc')+p('M15 4l4-2 4 6-4 3z','#8a5a30'),
 sabit:g('M7 21l5-7','#8a5a30',3)+p('M12 14Q22 9 16 2q11 3 4 13-3 3-7 1z','#c3c8cc'),
 sekop:g('M7 5l8 9M4 8l6-6','#8a5a30',2.4)+p('M13 14l5-3q5 7 1 11-6 1-8-5z','#a7adb0'),
 pisau:g('M5 20l5-6','#8a5a30',3.4)+p('M10 14L19 2q3 7-6 14z','#c3c8cc')+g('M9 13l3 3','#d8bd78',1.6),
 jaring:g('M4 6l16 0-3 12q-5 4-10 0zM8 6l2 14M12 6v15M16 6l-2 14M5 10h14M6 14h12','#d4b36c',1.2),
 perangkap:p('M3 18h18v3H3z','#8a5a30')+g('M4 18V9q8-6 16 0v9M8 18V7M12 18V6M16 18V7','#b07a46',1.6),
 lentera_tangan:g('M8 8q4-9 8 0','#a9a69c',1.4)+p('M7 8h10v2H7zM7 19h10v3H7z','#5c5a55')+p('M8 10h8l-1 9H9z','#ffce73'),
 kompas:'<circle cx="12" cy="12" r="9" fill="#10252d" stroke="#d9a95a" stroke-width="2"/>'+p('M12 5l3 7H9z','#e0503a')+p('M12 19l3-7H9z','#e9dcb5'),
 pakan:p('M6 8h12l2 13H4z','#c9a25c')+g('M8 8q4-7 8 0M9 14l2 3 4-5','#6e553d',1.4),
 obat:p('M9 3h6v4l3 4v10H6V11l3-4z','#7fb26a')+g('M12 12v6M9 15h6','#fff',1.8),
 perban:'<rect x="3" y="7" width="18" height="11" rx="4" fill="#efe8da" stroke="#0006"/>'+g('M12 10v5M9.500 12.5h5','#c0392b',2)};
// ikan dan hasil laut: satu gambar per spesies, dipakai semua ukuran
for(const[k,v]of Object.entries(IKON_LAUT))for(const u of['','_k','_b','_r'])ASLI[k+u]=v;
