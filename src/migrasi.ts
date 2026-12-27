import {tinggi,tinggiLama} from './world';
import type {Bagian} from './bangun';
// Bangunan save sebelum pesisir diratakan: geser per kelompok agar sambungan antarbagian tetap rapat.
export function migrasiPantai(semua:Bagian[]){const sisa=new Set(semua);
 for(const awal of semua){if(!sisa.delete(awal))continue;const grup=[awal];
  for(const a of grup)for(const b of sisa)if(Math.hypot(a[1]-b[1],a[3]-b[3])<3.6){sisa.delete(b);grup.push(b)}
  const d=grup.reduce((a,b)=>b[2]<a[2]?b:a),lama=tinggiLama(d[1],d[3]),baru=tinggi(d[1],d[3]),geser=baru-lama;
  if(Math.abs(geser)>.15&&Math.abs(d[2]-lama)<Math.abs(d[2]-baru))for(const p of grup)p[2]+=geser}}
