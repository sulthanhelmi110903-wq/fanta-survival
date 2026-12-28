// Tahap 12: irigasi, pupuk, traktor, panen massal, dan pohon keahlian.
import * as THREE from 'three';
import {pasangAset} from './aset';
import {TANAMAN,BARANG} from './kebun';
import {ahli,kendara,tambahanKebun} from './ahli';
const ikon='M4 20h16v-3H4zM7 16l2-8h6l2 8zM9 7h6V4H9z';
for(const[k,n,d,b,w]of[['pipa','Pipa Irigasi','Menyalurkan air ke sprinkler.',.4,'#8fa0a8'],['sprinkler','Sprinkler','Menyiram petak dalam 5 m.',1,'#6fb7d6'],['pupuk','Pupuk Kompos','Mempercepat tumbuh 50%.',.3,'#7a5a32'],['traktor','Traktor Kecil','Kendaraan tani untuk panen massal.',8,'#c4452f'],['bensin','Minyak Kelapa','Bahan bakar traktor.',.8,'#e8c05a']] as const)(BARANG as any)[k]={n,d,b,w,i:ikon};
export const RESEP_TANI:[string,Record<string,number>][]=[['pipa',{batu:2,serat:1}],['sprinkler',{batu:3,tali:1}],['pupuk',{serat:4}],['traktor',{kayu:20,batu:15,tali:4}],['bensin',{kelapa:2}]];
export const awalTani=()=>({spr:[] as number[][],traktor:null as null|number[],bbm:0});
const CABANG=[['tani','Bertani','Panen +1 per tingkat. Tingkat 1 membuka Pupuk.'],['buru','Berburu','Serangan ke musuh malam +15 per tingkat.'],['bangun','Membangun','10% bahan bangunan kembali per tingkat. T1 Sprinkler, T2 Traktor.'],['layar','Berlayar','Ikan lebih cepat menyambar, renang lebih cepat, napas lebih awet.']] as const;
export function pasangTani(o:any){
 const hud=document.getElementById('hud')!,el=(t:string,id:string)=>{const e=document.createElement(t);e.id=id;hud.append(e);return e};
 const css=document.createElement('style');css.textContent='#sk{position:fixed;right:10px;top:164px;width:104px;min-height:34px;pointer-events:auto;z-index:3}#sp{position:fixed;top:48px;bottom:66px;left:50%;transform:translateX(-50%);width:min(620px,90vw);display:none;overflow:auto;z-index:7;pointer-events:auto;background:#081a22f5;border:1px solid #c99752;border-radius:14px;padding:12px;font-size:13px}#sp button{min-height:36px;margin:3px}#sp button:disabled{opacity:.42;filter:grayscale(.5)}#sp .cabang{display:flex;align-items:center;gap:8px;padding:7px 9px;margin:6px 0;background:#ffffff0d;border:1px solid #ffffff22;border-left:3px solid #d98a1f;border-radius:10px}#sp .cabang span{flex:1}#sp .cabang small{display:block;color:#f0d9ae}#tr{position:fixed;right:128px;top:120px;display:flex;flex-direction:column;gap:6px;pointer-events:auto}#tr button{min-height:40px}';document.head.append(css);
 const tb=el('button','sk'),panel=el('div','sp'),aksi=el('div','tr');tb.textContent='Keahlian';
 const tombol=(t:string,f:()=>void,ke:Element)=>{const b=document.createElement('button');b.textContent=t;b.onclick=f;ke.append(b);return b};
 const S=()=>o.S(),simpan=()=>dispatchEvent(new Event('fs-simpan')),isi=(k:string)=>S().isi[k]||0;
 const sisa=()=>S().toko.level-1-Object.values(S().skill as Record<string,number>).reduce((a,b)=>a+b,0);
 function buka(){panel.innerHTML='';panel.style.display='block';tombol('Tutup',()=>panel.style.display='none',panel);
  panel.insertAdjacentHTML('beforeend',`<h3>Pohon Keahlian · Level ${S().toko.level} · Poin ${Math.max(0,sisa())}</h3><p>Satu poin setiap naik level. Juga tampil di menu Profil → Karakter.</p>`);
  for(const[k,n,d]of CABANG){const v=S().skill[k]??0,baris=document.createElement('div');baris.className='cabang';panel.append(baris);
   baris.insertAdjacentHTML('beforeend',`<span><b>${n}</b> ${'●'.repeat(v)}${'○'.repeat(3-v)} ${v}/3<small>${d}</small></span>`);
   const b=tombol(v>=3?'Penuh':`Tingkatkan ${n}`,()=>{if(S().skill[k]>=3||sisa()<1)return;S().skill[k]++;Object.assign(ahli,S().skill);o.info(`${n} tingkat ${S().skill[k]}`);simpan();buka()},baris);b.disabled=v>=3||sisa()<1}}
 tb.onclick=()=>panel.style.display==='block'?panel.style.display='none':buka();
 // sumber air terdekat: sumur terbangun atau laut
 function jarakAir(x:number,z:number){let d=99;for(const b of S().bangun)if(b[0]==='sumur')d=Math.min(d,Math.hypot(b[1]-x,b[3]-z));
  for(let r=2;r<d&&r<=40;r+=2)for(let a=0;a<16;a++)if(o.tinggi(x+Math.cos(a*.393)*r,z+Math.sin(a*.393)*r)<-.2){d=r;break}return d}
 const badan=(w:number,h:number,d:number,c:string,x:number,y:number,z:number,ke:THREE.Object3D)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color:c,roughness:.7}));m.position.set(x,y,z);m.castShadow=true;ke.add(m);return m};
 const traktor=new THREE.Group();o.scene.add(traktor);
 badan(1,.4,1.9,'#b5402b',0,.75,-.7,traktor);badan(.62,.34,1.1,'#c9503a',0,1.14,-1.55,traktor);badan(.66,.05,1.14,'#e8c05a',0,1.33,-1.55,traktor);badan(.1,.65,.1,'#333',.24,1.55,-1.95,traktor);badan(.08,.5,.08,'#222',0,1.2,-.66,traktor);badan(.6,.12,.5,'#3b2a1c',0,.98,.5,traktor);
 const setir=new THREE.Mesh(new THREE.TorusGeometry(.24,.028,8,24),new THREE.MeshStandardMaterial({color:'#1c1c1c'}));setir.position.set(0,1.47,-.66);setir.rotation.x=-1.0;traktor.add(setir);
 for(const[x,z,r]of[[-.65,.45,.55],[.65,.45,.55],[-.62,-1.7,.33],[.62,-1.7,.33]]){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.3,16).rotateZ(Math.PI/2),new THREE.MeshStandardMaterial({color:'#1c1c1c',roughness:.95}));m.position.set(x,r,z);traktor.add(m)}
 pasangAset('traktor',traktor);
 const alat=new THREE.Group();o.scene.add(alat);let jumlah=-1;
 function gambarSpr(){alat.clear();for(const[x,z]of S().tani.spr){const g=new THREE.Group();g.position.set(x,o.tinggi(x,z),z);badan(.1,.6,.1,'#8fa0a8',0,.3,0,g);badan(.5,.06,.08,'#6fb7d6',0,.62,0,g);alat.add(g);pasangAset('sprinkler',g)}jumlah=S().tani.spr.length}
 function panen(p:any){o.ubah(p[0],2+ahli.tani);o.ubah('bibit_'+p[0],2);p[0]='';p[3]=0;p[5]=0}
 function panenSemua(){if(!isi('sabit')&&!kendara.aktif)return o.info('Panen massal perlu Sabit di tas');const l=S().kebun.filter((p:any)=>p[0]&&p[3]>=1);if(!l.length)return o.info('Belum ada tanaman siap panen');l.forEach(panen);o.info(`Panen massal: ${l.length} petak`);simpan()}
 tambahanKebun.isi=(k,segar)=>{const t=S().tani;k.insertAdjacentHTML('beforeend',`<p>Sprinkler ${t.spr.length} · Stok pupuk di tas ${isi('pupuk')} · Bensin ${isi('bensin')}</p>`);
  tombol('Panen Semua',()=>{panenSemua();segar()},k);tombol('Cabut Sprinkler Terdekat',()=>{const q=o.pos(),i=t.spr.findIndex((s:number[])=>Math.hypot(s[0]-q.x,s[1]-q.z)<3);if(i<0)return o.info('Tidak ada sprinkler di dekatmu');t.spr.splice(i,1);o.ubah('sprinkler',1);simpan();segar()},k)};
 function pakai(k:string){const q=o.pos(),x=q.x-Math.sin(o.yaw())*1.6,z=q.z-Math.cos(o.yaw())*1.6,t=S().tani;if(o.tinggi(x,z)<.4)return o.info('Harus di daratan');
  if(k==='sprinkler'){const d=jarakAir(x,z),n=Math.ceil(d/4);if(d>40)return o.info('Terlalu jauh dari air. Bangun sumur');if(isi('pipa')<n)return o.info(`Perlu ${n} pipa ke sumber air, punya ${isi('pipa')}`);o.ubah('pipa',-n);o.ubah('sprinkler',-1);t.spr.push([x,z]);o.info(`Sprinkler terpasang, ${n} pipa terpakai`)}
  else{if(t.traktor)return o.info('Traktor sudah ada di luar');o.ubah('traktor',-1);t.traktor=[x,z,o.yaw()]}simpan()}
 let kunci='',detik=0,bakar=0;
 function tombolAksi(){const t=S().tani,q=o.pos(),d:[string,()=>void][]=[];
  if(kendara.aktif)d.push(['Turun Traktor',()=>{kendara.aktif=false;simpan()}],[`Isi Bensin (${Math.ceil(t.bbm)})`,isiBbm]);
  else if(t.traktor&&Math.hypot(q.x-t.traktor[0],q.z-t.traktor[1])<3.5)d.push(['Kendarai Traktor',()=>{if(t.bbm<=0)isiBbm();if(t.bbm>0)kendara.aktif=true}],['Simpan Traktor',()=>{t.traktor=null;o.ubah('traktor',1);simpan()}]);
  const k=d.map(x=>x[0]).join();if(k!==kunci){kunci=k;aksi.innerHTML='';d.forEach(([n,f])=>tombol(n,f,aksi))}}
 function isiBbm(){const t=S().tani;if(!isi('bensin'))return o.info('Perlu Minyak Kelapa (buat dari 2 kelapa)');o.ubah('bensin',-1);t.bbm+=60;o.info('Bahan bakar +60 detik');simpan()}
 return{uji:{pakai,panenSemua},pakai,
  muat(){S().tani={...awalTani(),...S().tani};S().skill={tani:0,buru:0,bangun:0,layar:0,...S().skill};Object.assign(ahli,S().skill);kendara.aktif=false;jumlah=-1;kunci='';aksi.innerHTML='';panel.style.display='none'},
  tick(dt:number,main:boolean){const s=S(),t=s.tani,q=o.pos();if(jumlah!==t.spr.length)gambarSpr();traktor.visible=!!t.traktor;if(!main)return;
   if(kendara.aktif){t.traktor=[q.x,q.z,o.yaw()];t.bbm-=dt;if(t.bbm<=0){t.bbm=0;kendara.aktif=false;o.info('Bahan bakar habis')}
    if((bakar-=dt)<0){bakar=.4;for(const p of s.kebun)if(Math.hypot(p[1]-q.x,p[2]-q.z)<3.2){if(p[0]&&p[3]>=1){const j=p[0];panen(p);p[0]=j;o.ubah('bibit_'+j,-1);o.info('Traktor memanen '+TANAMAN[j][0]+' dan menanam ulang');simpan()}}}}
   if(t.traktor){const[x,z,y]=t.traktor;traktor.position.set(x,o.tinggi(x,z),z);traktor.rotation.y=y}
   for(const p of s.kebun){if(!p[0]){p[5]=0;continue}if(!t.spr.some((a:number[])=>Math.hypot(a[0]-p[1],a[1]-p[2])<5))continue;p[4]=Math.max(p[4],20);
    if(!p[5]&&isi('pupuk')){o.ubah('pupuk',-1);p[5]=1;simpan()}}
   for(const p of s.kebun)if(p[0]&&p[5]&&p[4]>0)p[3]=Math.min(1,p[3]+dt*.5/TANAMAN[p[0]][3]);
   if((detik-=dt)<0){detik=.25;tombolAksi()}}}}
