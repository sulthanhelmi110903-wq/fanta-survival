import {pasangTani,awalTani,RESEP_TANI} from './tani';
import {pasangBongkar} from './bongkar';
import {ahli,kendara,KUNCI} from './ahli';
import {pasangJagat,awalJagat} from './jagat';
import {sfx,sfxUlang} from './sfx';
import {pasangAset} from './aset';
import {ASLI} from './ikon';
import {tumpang} from './tumpang';
import * as THREE from 'three';
import {pasangBuat} from './buat';
import {migrasiPantai} from './migrasi';
import {pasangKebun,BARANG,RESEP,bisaDipakai,makan,Petak} from './kebun';
import {pasangHewan,BARANG_HEWAN,RESEP_HEWAN,Hewan} from './hewan';
import {pasangToko,tokoAwal} from './toko';
import {pasangBangun,Bagian} from './bangun';
import {pasangHud} from './hud';
import {pasangFitur} from './fitur';
import {pasangAlat,BARANG_ALAT,RESEP_ALAT} from './alat';
import {dalamRumahKaca,Perangkap} from './logika';
import RAPIER from '@dimforge/rapier3d-compat';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
type Isi=Record<string,number>;
const B:Record<string,{n:string,d:string,b:number,w:string,i:string}>={
 kayu:{n:'Kayu',d:'Sumber daya dari palem.',b:1,w:'#b07a46',i:'M3 14l13-10 5 5-13 11z'},
 batu:{n:'Batu',d:'Sumber daya dari bongkahan.',b:2,w:'#a8a49a',i:'M3 17l4-10 8-3 6 8-3 8H7z'},
 serat:{n:'Serat',d:'Serat pelepah.',b:.2,w:'#9ab55a',i:'M5 21C6 12 8 7 12 3c-2 7-2 12-1 18zm8 0c0-8 3-12 7-14-3 5-4 9-4 14z'},
 kelapa:{n:'Kelapa',d:'Makanan: mengisi haus dan lapar.',b:1,w:'#8c5a2e',i:'M12 4a8 8 0 100 16 8 8 0 000-16z'},
 tali:{n:'Tali Serat',d:'Bahan alat.',b:.3,w:'#d8bd78',i:'M4 8q8-7 16 0t-8 8-4-4 12 0v4q-8 9-16 0z'},
 kapak:{n:'Kapak Batu',d:'Alat: menebang dan menambang lebih cepat.',b:3,w:'#cfcbc0',i:'M13 3l8 5-4 6-4-3-8 11-3-2 8-11z'},
 api:{n:'Api Unggun',d:'Bangunan: pakai untuk memasang. Memulihkan kesehatan.',b:5,w:'#f29a2e',i:'M12 2c2 5 7 8 6 13a6 6 0 01-12 0c0-3 2-5 3-7 1 2 2 2 3 2 1-3 0-5 0-8z'}};
Object.assign(B,BARANG,BARANG_HEWAN,BARANG_ALAT);
Object.assign(B,{pakan:{n:'Pakan Ternak',d:'Untuk ayam, sapi, kambing, domba, bebek, babi, kelinci.',b:.2,w:'#c9a25c',i:''},obat:{n:'Ramuan Obat',d:'Tekan Pakai: kesehatan +70.',b:.5,w:'#7fb26a',i:''}});
for(const [k,n,w] of [['kasur','Tempat Tidur Sederhana','#c9b184'],['peti','Peti Penyimpanan','#a06f42'],['botol','Botol Air (kosong)','#9fc9d6'],['botol_isi','Botol Air (isi)','#3fa9e0'],['obor','Obor','#ffa030']])B[k]={n,d:k==='obor'?'Pilih di bar untuk menerangi.':'Tekan Pakai.',b:1,w,i:k.startsWith('botol')?'M9 2h6v4l3 3v13H6V9l3-3z':k==='obor'?'M10 10h4l-1 12h-2zM12 1c4 4 4 8 0 9-4-1-4-5 0-9z':'M3 9h18v10H3z'};
const R:[string,Isi][]=[['tali',{serat:3}],['kapak',{kayu:3,batu:2,tali:1}],...RESEP,...RESEP_HEWAN,['api',{kayu:5,batu:3}],['kasur',{kayu:6,serat:6}],['peti',{kayu:8,tali:1}],['botol',{kayu:1,serat:2}],['obor',{kayu:1,serat:2}],['palu',{kayu:2,batu:3}],['gergaji',{kayu:3,batu:4,tali:1}],['sabit',{kayu:2,batu:2}],['sekop',{kayu:4,batu:1}],['perban',{serat:4}],...RESEP_ALAT,['pakan',{jagung:1,serat:2}],['obat',{perban:1,cabai:1}],...RESEP_TANI];
for(const [k,n,d] of [['palu','Palu Batu','Alat: menambang lebih cepat.'],['gergaji','Gergaji','Alat: menebang cepat, kayu +2.'],['sabit','Sabit','Alat: serat +3 saat menebang.'],['sekop','Sekop','Tekan Pakai: gali cacing.'],['perban','Perban','Tekan Pakai: kesehatan +35.']])B[k]={n,d,b:1,w:'#ccc',i:''};
const ikon=(k:string)=>ASLI[k]?`<svg viewBox="0 0 24 24" style="fill:none">${ASLI[k]}</svg>`:`<svg viewBox="0 0 24 24" fill="${B[k]?.w||'#ccc'}"><path d="${B[k]?.i||''}"/></svg>`;
export function pasangSurvival(o:{fisika:RAPIER.World,cam:THREE.Camera,scene:THREE.Scene,orang:THREE.Group,palem:THREE.InstancedMesh,batu:THREE.InstancedMesh,raft:THREE.Vector3,pos:()=>{x:number,y:number,z:number},pindah:(p:{x:number,y:number,z:number})=>void,yaw:()=>number,tinggi:(x:number,z:number)=>number,
 tabrakan:(x:number,z:number,aktif:boolean)=>void,jeda:(j:boolean)=>void,hujanSuara:(v:number)=>void,hidup:()=>void,suara:()=>void,surya:THREE.DirectionalLight,arah:THREE.Vector3,langit:{value:THREE.Vector3},kabut:THREE.Color}){
 const awal=()=>({sehat:100,lapar:80,haus:80,stamina:100,jam:8,hari:1,napas:100,isi:{} as Isi,pilih:-1,air:0,panel:Array(8).fill(null) as (string|null)[],hilang:[] as number[][],api:[] as number[][],kebun:[] as Petak[],toko:tokoAwal(),hewan:[] as Hewan[],bangun:[] as Bagian[],kasur:[] as any[],peti:[] as any[],capai:[] as string[],perangkap:[] as Perangkap[],lentera:0,kompas:0,jagat:awalJagat(),tani:awalTani(),skill:{tani:0,buru:0,bangun:0,layar:0}});
 const cT=new THREE.Color();let segarBar=0,S=awal(),taruh='',mati=false,ayun=0,sebab='';
 const m=new THREE.Matrix4(),p=new THREE.Vector3(),nol=new THREE.Matrix4().makeScale(0,0,0);
 const sumber=[o.palem,o.batu].flatMap((im,j)=>Array.from({length:im.count},(_,i)=>{im.getMatrixAt(i,m);p.setFromMatrixPosition(m);return{x:p.x,z:p.z,pohon:j===0,kena:0}}));
 const asli:[THREE.InstancedMesh,number,THREE.Matrix4][]=[];
 function hilangkan(x:number,z:number){o.scene.traverse(c=>{const im=c as THREE.InstancedMesh;if(!im.isInstancedMesh)return;for(let i=0;i<im.count;i++){im.getMatrixAt(i,m);if(Math.abs(m.elements[12]-x)<.05&&Math.abs(m.elements[14]-z)<.05){asli.push([im,i,m.clone()]);im.setMatrixAt(i,nol);im.instanceMatrix.needsUpdate=true}}});o.tabrakan(x,z,false)}
 const unggun:THREE.Group[]=[];
 const bahan=(c:string,e='#000',n=1)=>new THREE.MeshStandardMaterial({color:c,emissive:e,emissiveIntensity:n,roughness:.85});
 function benda(g:THREE.BufferGeometry,mt:THREE.Material,x:number,y:number,z:number,ke:THREE.Object3D){const b=new THREE.Mesh(g,mt);b.position.set(x,y,z);b.castShadow=true;ke.add(b);return b}
 function pasangApi(x:number,z:number){const g=new THREE.Group();g.position.set(x,o.tinggi(x,z),z);
  for(let i=0;i<3;i++)benda(new THREE.CylinderGeometry(.08,.08,1,6).rotateZ(1.5708),bahan('#5a3a22'),0,.08,0,g).rotation.y=i*2.1;
  const api=benda(new THREE.ConeGeometry(.22,.7,9),bahan('#000','#ff8a20',3),0,.45,0,g);api.name='nyala';const l=new THREE.PointLight('#ff8a30',8,12);l.name='cahaya-api';l.position.y=.9;g.add(l);o.scene.add(g);unggun.push(g)}
 // hiasan rakit: tiang, layar, tong, peti, lentera
 const rk=new THREE.Group();rk.position.copy(o.raft);o.scene.add(rk);const kayu=bahan('#7a5232');
 benda(new THREE.CylinderGeometry(.08,.1,3.6,8),kayu,0,1.9,-1,rk);
 const layar=benda(new THREE.PlaneGeometry(2.2,2,10,8),new THREE.MeshStandardMaterial({color:'#d9c7a0',side:THREE.DoubleSide,roughness:1}),0,2.4,-.92,rk);
 const lp=layar.geometry.attributes.position;for(let i=0;i<lp.count;i++)lp.setZ(i,Math.cos(lp.getX(i)*1.3)*.3);layar.geometry.computeVertexNormals();
 benda(new THREE.CylinderGeometry(.32,.32,.8,12),kayu,1,.6,.6,rk);benda(new THREE.BoxGeometry(.7,.55,.55),bahan('#9a7040'),-1,.48,.8,rk);
 benda(new THREE.SphereGeometry(.14,10,8),bahan('#000','#ffb040',4),-1,.9,.8,rk);const lentera=new THREE.PointLight('#ffaa44',3,9);lentera.position.set(-1,1.1,.8);rk.add(lentera);
 const kapak=new THREE.Group();kapak.position.set(.3,-.35,-.6);kapak.scale.setScalar(.6);o.cam.add(kapak);new GLTFLoader().load('/assets/tools/kapak_batu.glb',g=>kapak.add(g.scene));
 // HUD
 kapak.visible=false;pasangAset('kapak',kapak);const tangan:Record<string,THREE.Group>={kapak};for(const n of['cangkul','tombak','ember','pisau','obor','busur']){const g=new THREE.Group();g.position.set(.3,-.35,-.6);g.scale.setScalar(n==='tombak'||n==='busur'?.45:n==='pisau'?.5:.6);if(n==='busur'){g.position.set(.32,-.28,-.62);g.rotation.z=.25}if(n==='obor')g.position.set(-.35,-.42,-.6);g.visible=false;o.cam.add(g);pasangAset(n,g);tangan[n]=g}
 const hud=document.getElementById('hud')!;
 const css=document.createElement('style');css.textContent=`#bar{left:12px;top:10px;width:150px;font-size:11px}#bar div{height:13px;margin:3px 0;background:#0008;border-radius:3px;position:relative}#bar i{display:block;height:100%;border-radius:3px}#bar b{position:absolute;left:4px;top:0}
 #peta{right:12px;top:92px;border-radius:50%;border:2px solid #f29a2e}#hot{left:50%;transform:translateX(-50%);bottom:10px;display:flex;gap:3px}#hot button{width:44px;height:44px;padding:2px;pointer-events:auto;font-size:10px}#hot button.pilih{background:#b4572b;border-color:#f5c15c}#hot small{display:block;line-height:1}#jl{position:fixed;right:128px;bottom:64px;display:none;gap:6px;pointer-events:auto}#jl button{min-height:44px;min-width:86px}#jl button:disabled{opacity:.45}#hot svg{width:24px;height:22px;display:block;margin:auto}
 #hot{z-index:3}#ambil{right:20px;bottom:108px;pointer-events:auto;max-width:200px}#tas{inset:8px 12% 66px;overflow:auto;pointer-events:auto;background:#08202aee;border-left:3px solid #f29a2e;padding:12px;display:none;z-index:2}#tas svg{width:26px;height:26px;vertical-align:middle}#tas p{margin:6px 0;font-size:13px}#tas button{padding:5px 9px;margin-left:6px}
 body.bgn #hot,body.bgn #ambil{display:none}#bar #bahan{height:auto!important;line-height:1.35}#pesan{left:50%;top:64px;transform:translateX(-50%);text-shadow:0 1px 3px #000}@media(max-width:760px){#atas button{padding:9px 9px;font-size:13px}#hot button{width:35px;height:40px}}`;document.head.append(css);
 const el=(id:string,tag='div')=>{const e=document.createElement(tag);e.id=id;hud.append(e);return e};
 const bar=el('bar'),hot=el('hot'),ambil=el('ambil','button'),tasb=el('tasb','button'),tas=el('tas'),pesan=el('pesan'),peta=el('peta','canvas') as HTMLCanvasElement;
 peta.width=peta.height=90;tasb.textContent='Tas';document.getElementById('atas')!.prepend(tasb);let tp=0;const info=(t:string)=>{pesan.textContent=t;tp=2.5};
 const ubah=(k:string,n:number)=>{ubahDiam(k,n);tk.catat(k,n)};
 const ubahDiam=(k:string,n:number)=>{S.isi[k]=Math.floor((S.isi[k]||0)+n);if(S.isi[k]<=0){delete S.isi[k];S.panel=S.panel.map(x=>x===k?null:x)}gambarTas();dispatchEvent(new Event('fs-simpan'))};
 const terpilih=()=>{const k=S.panel[S.pilih];return k&&S.isi[k]?k:undefined};
 const ALAT=['sprinkler','traktor','pipa','pupuk','bensin','kapak','cangkul','ember','pancing','obor','tombak','busur','panah','palu','gergaji','sabit','kelapa','api','kasur','peti','botol','botol_isi','sekop','perban','obat','pakan','cacing',...Object.keys(BARANG_ALAT)];
 const namaBarang=(k:string)=>B[k]?.n??k;
 // Satu sumber kebenaran bahan: S.isi. Panel/HUD/Tas selalu digambar ulang dari sini.
 function rapikanIsi(s:any=S){
  if(!s.isi||typeof s.isi!=='object')s.isi={};
  for(const k of Object.keys(s.isi)){const n=Math.floor(+s.isi[k]);if(!Number.isFinite(n)||n<=0)delete s.isi[k];else s.isi[k]=n}
  if(!Array.isArray(s.panel))s.panel=Array(8).fill(null);
  const lihat=new Set<string>();
  s.panel=Array.from({length:8},(_,i)=>{const k=s.panel[i];if(typeof k!=='string'||!s.isi[k]||lihat.has(k))return null;lihat.add(k);return k});
  if(!(s.pilih>=-1&&s.pilih<8))s.pilih=s.panel.findIndex((k:string|null)=>k);
  return s;
 }
 // Kreatif: semua bibit + alat lengkap di Tas. Panel tetap manual (seret sendiri);
 // hanya bila panel benar-benar kosong diisi 4 alat awal agar tidak kosong melompong.
 function isiKreatif(){
  const stok:Record<string,number>={kayu:99,batu:99,serat:99,tali:99,kulit:99,tulang:99,bulu:99,sutra:99,wol:99,kelapa:20,cacing:20,panah:99,api:20,kasur:5,peti:10,obor:20,perban:20,obat:20,pakan:99,pupuk:99,bensin:20,pipa:20,botol:5,botol_isi:5,perangkap:10};
  for(const k of Object.keys(B))if(k.startsWith('bibit_'))stok[k]=99;
  for(const k of ALAT)if(!(k in stok))stok[k]=1;
  for(const[k,n]of Object.entries(stok))if(B[k]&&(S.isi[k]||0)<n)S.isi[k]=n;
  rapikanIsi();
  if(S.panel.every(k=>!k)){S.panel=['kapak','cangkul','pancing','obor',null,null,null,null];S.pilih=0}
 }
 const siap=(k:string)=>{if(terpilih()===k)return true;info(S.panel.includes(k)?`Pilih ${namaBarang(k)} di panel bawah dulu`:'Masukkan dulu ke panel bawah');return false};
 const catat=()=>{gambarTas();dispatchEvent(new Event('fs-simpan'))};
 function klikSlot(i:number){const k=S.panel[i];if(taruh){S.panel=S.panel.map(x=>x===taruh?null:x);S.panel[i]=taruh;S.pilih=i;taruh='';catat()}
  else if(S.pilih===i&&k){pakai(k);gambarTas()}else{S.pilih=i;gambarTas()}}
 function pakai(k:string){if(k.startsWith('bibit_'))return info('Tanam '+namaBarang(k)+' lewat menu Kebun di petak olahan');if(bisaDipakai(k)){const t=makan(k,S);ubah(k,-1);info(t);sfx('makan')||o.suara();return}if(k==='kelapa'){S.haus=Math.min(100,S.haus+30);S.lapar=Math.min(100,S.lapar+18);ubah(k,-1);info('Kamu memakan kelapa');sfx('makan')||o.suara()}
  else if(k==='api'){const q=o.pos(),x=q.x-Math.sin(o.yaw())*2,z=q.z-Math.cos(o.yaw())*2;if(o.tinggi(x,z)<.3)return info('Tidak bisa dipasang di air');pasangApi(x,z);S.api.push([x,z]);ubah(k,-1);info('Api unggun dipasang')}
  else if(k==='obat'){S.sehat=Math.min(100,S.sehat+70);ubah(k,-1);info('Ramuan diminum')}
  else if(k==='perban'){S.sehat=Math.min(100,S.sehat+35);ubah(k,-1);info('Luka dibalut')}
  else if(k==='sekop'){const q=o.pos(),y=o.tinggi(q.x,q.z);if(y<.3||y>3)return info('Gali di pasir pantai');ubah('cacing',1);info('Dapat cacing')}
  else if(k==='sprinkler'||k==='traktor'){tn.pakai(k)}
  else if(ALAT.includes(k)){const i=S.pilih;if(!al.pakai(k))ft.pakai(k);if(k.startsWith('botol')&&!S.isi[k]){S.panel[i]=k==='botol'?'botol_isi':'botol';gambarTas()}}}
 function tombol(t:string,f:()=>void,ke:Element){const b=document.createElement('button');b.textContent=t;b.onclick=f;ke.append(b);return b}
  // seret-lepas: dari tas ke panel, tukar antar slot, atau tarik slot ke luar untuk melepas
 function seret(el:HTMLElement,k:any,dari:number){el.onpointerdown=(e:PointerEvent)=>{const x0=e.clientX,y0=e.clientY;let bayang:HTMLElement|null=null;
   const gerak=(ev:PointerEvent)=>{if(ev.pointerId!==e.pointerId||(!bayang&&Math.hypot(ev.clientX-x0,ev.clientY-y0)<10))return;
     if(!bayang){bayang=document.createElement('div');bayang.style.cssText='position:fixed;z-index:99;width:44px;height:44px;margin:-44px 0 0 -22px;pointer-events:none;background:#0d1b22ee;border:2px solid #d9a24a;border-radius:8px;padding:6px;color:#fff';bayang.innerHTML=ikon(k)+`<small style="display:block;font-size:9px;text-align:center">${namaBarang(k)}</small>`;document.body.append(bayang);hot.querySelectorAll('button').forEach(b=>(b as HTMLElement).style.boxShadow='0 0 0 2px #f5c15c')}
     bayang.style.left=ev.clientX+'px';bayang.style.top=ev.clientY+'px'};
   const lepas=(ev:PointerEvent)=>{if(ev.pointerId!==e.pointerId)return;removeEventListener('pointermove',gerak);removeEventListener('pointerup',lepas);removeEventListener('pointercancel',lepas);
     hot.querySelectorAll('button').forEach(b=>(b as HTMLElement).style.boxShadow='');if(!bayang)return;bayang.remove();if(ev.type==='pointercancel')return;
     const tahan=(c:Event)=>c.stopPropagation();addEventListener('click',tahan,true);setTimeout(()=>removeEventListener('click',tahan,true),50);
     const t=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('button'),i=t&&t.parentElement===hot?Array.from(hot.children).indexOf(t):-1;
     if(i>=0){const lama=S.panel.indexOf(k),isi=S.panel[i];if(lama>=0)S.panel[lama]=isi;S.panel[i]=k}else if(dari>=0)S.panel[dari]=null;else return;
     catat();gambarTas()};
   addEventListener('pointermove',gerak);addEventListener('pointerup',lepas);addEventListener('pointercancel',lepas)}}
 function gambarTas(){rapikanIsi();const gulir=tas.scrollTop;
  hot.innerHTML='';for(let i=0;i<8;i++){const k=S.panel[i],b=tombol('',()=>klikSlot(i),hot);b.dataset.item=k??'';b.style.touchAction='none';if(k)seret(b,k,i);b.ariaLabel=k?namaBarang(k):'Slot kosong';b.title=k?`${namaBarang(k)} ×${S.isi[k]}`:'Slot kosong — seret dari Tas';b.innerHTML=k?`${ikon(k)}<small>×${S.isi[k]}</small>`:'';if(i===S.pilih)b.classList.add('pilih')}
  const ks=Object.keys(S.isi).sort((a,b)=>namaBarang(a).localeCompare(namaBarang(b)));
  tas.innerHTML=`<h3>Tas · ${ks.reduce((a,k)=>a+(B[k]?.b??0)*S.isi[k],0).toFixed(1)} kg</h3><div style="font-size:12px;opacity:.9;margin:6px 0">Seret ikon bertuliskan <b>Seret</b> ke panel bawah (terlihat di bawah Tas), atau ketuk <b>Ke Panel</b> lalu ketuk slot tujuan. Jumlah di panel = jumlah di Tas.</div>`;
  tombol('Tutup',()=>{taruh='';tas.style.display='none'},tas);
  if(!ks.length)tas.insertAdjacentHTML('beforeend','<div>Tas kosong. Kumpulkan kayu/batu dari palem dan bongkahan.</div>');
  for(const k of ks){const r=document.createElement('p');r.innerHTML=`${ikon(k)} <b>${namaBarang(k)}</b> ×${S.isi[k]}<small class="rinci">${B[k]?.d??''}</small>`;r.onclick=e=>{if(!(e.target as Element).closest('button'))r.classList.toggle('buka')};
   const g=document.createElement('span');g.className='pegang';g.ariaLabel='Seret '+namaBarang(k)+' ke panel';g.title='Seret ke panel bawah';g.innerHTML=ikon(k)+'<small style="display:block;font-size:9px;text-align:center">Seret</small>';g.style.cssText='display:inline-block;touch-action:none;padding:6px 8px;border:1px dashed #d9a24a;border-radius:8px;cursor:grab;vertical-align:middle';r.firstElementChild?.replaceWith(g);seret(g,k,-1);
   if(S.panel.includes(k))tombol('Lepas dari Panel',()=>{S.panel=S.panel.map(x=>x===k?null:x);catat()},r);
   else if(ALAT.includes(k)||bisaDipakai(k)||k.startsWith('bibit_'))tombol('Ke Panel',()=>{taruh=k;info('Ketuk slot panel bawah untuk '+namaBarang(k))},r);
   tombol('Buang',()=>ubah(k,-1),r);tas.append(r)}
  tas.scrollTop=gulir}
 tasb.onclick=()=>{tas.style.display=tas.style.display==='block'?'none':'block';gambarTas()};
 const dekat=()=>{const q=o.pos();return sumber.find(s=>Math.hypot(s.x-q.x,s.z-q.z)<(s.pohon?1.8:2.4)&&!S.hilang.some(h=>h[0]===s.x&&h[1]===s.z))};
 const sumur=()=>{const q=o.pos();return S.bangun.some(b=>b[0]==='sumur'&&Math.hypot(b[1]-q.x,b[3]-q.z)<2.4)};
 function aksi(){if(sumur()){S.haus=100;o.suara();return info('Minum air sumur')}const s=dekat();if(!s){const k=terpilih();if(k)pakai(k);else info('Masukkan dulu ke panel bawah');return}ayun=.35;sfx(s.pohon?'tebang':'tambang')||o.suara();const alat=terpilih();s.kena+=alat==='kapak'||alat===(s.pohon?'gergaji':'palu')?3:1;if(s.kena<6)return info(`${s.pohon?'Menebang':'Menambang'} ${Math.round(s.kena/6*100)}%`);
  s.kena=0;S.hilang.push([s.x,s.z]);hilangkan(s.x,s.z);if(s.pohon){ubah('kayu',4);ubah('serat',3);ubah('kelapa',2);if(alat==='gergaji')ubah('kayu',2);if(alat==='sabit')ubah('serat',3);for(let i=0;i<2;i++)ubah('bibit_'+['jagung','wortel','tomat','cabai','kentang'][Math.random()*5|0],1);info('Didapat: Kayu 4, Serat 3, Kelapa 2')}else{ubah('batu',3);info('Didapat: Batu 3')}}
 ambil.onclick=aksi;addEventListener('keydown',e=>{if(hud.style.display==='none'||mati)return;if(e.code==='KeyE')aksi();if(e.code==='KeyI')tasb.click();const n=+e.key;if(n>=1&&n<=8)klikSlot(n-1)});
 function matiLayar(){let hilang=0;for(const k of ['kayu','batu','serat']){const n=Math.ceil((S.isi[k]||0)/2);if(n){hilang+=n;ubahDiam(k,-n)}}mati=true;bg.keluar();o.jeda(true);const L=document.getElementById('layar')!;L.className='tengah';L.style.display='flex';L.innerHTML=`<div class="panel"><h2>Permainan Berakhir</h2><p>Penyebab: ${sebab}<br>Hari bertahan: ${S.hari}<br>Item hilang: ${hilang}</p></div>`;const P=L.firstElementChild!;
  tombol('Hidup Lagi',()=>{Object.assign(S,{sehat:100,lapar:70,haus:70,stamina:100});mati=false;L.style.display='none';o.hidup();o.jeda(false)},P);tombol('Menu Utama',()=>location.reload(),P)}
 function waktu(menu:boolean){const j=menu?17.5:S.jam,a=(j-6)/12*Math.PI,t=Math.sin(a),siang=THREE.MathUtils.clamp(t*3,0,1),senja=siang*THREE.MathUtils.clamp(1-t*2.2,0,1);
  o.langit.value.set(Math.cos(a),t,.35).normalize();o.arah.set(Math.cos(a)*(t<0?-1:1),Math.max(.18,Math.abs(t)),.35).normalize();
  o.surya.color.set(t<0?'#7f9cff':'#fff0d8').lerp(cT.set('#ff7a2a'),senja);o.surya.intensity=t<0?.45:.45+1.7*siang;
  o.kabut.set('#0c1830').lerp(cT.set('#8fb4c4'),siang).lerp(cT.set('#e8905a'),senja);o.scene.environmentIntensity=.08+.37*siang}
 const bt=pasangBuat({resep:R,isi:()=>S.isi,nama:k=>B[k].n,ket:k=>B[k].d,ikon,buat:(k,butuh,n)=>{const g=KUNCI[k];if(g&&ahli[g[0]]<g[1])return info(`Terkunci. Perlu keahlian ${g[2]} tingkat ${g[1]} (menu Karakter)`);for(const [a,v] of Object.entries(butuh))ubah(a,-v*n);ubah(k,(k==='panah'?5:1)*n);info('Dibuat: '+B[k].n);sfx('crafting')||o.suara()}});
 addEventListener('fs-buat',()=>bt.buka());
 gambarTas();
 const kb=pasangKebun({...o,S:()=>S,siap,pegang:terpilih,rumahKaca:(x:number,z:number)=>dalamRumahKaca(S.bangun,x,z),data:()=>S.kebun,isi:()=>S.isi,ubah,info:(t:string)=>info(t),dekatApi:()=>{const q=o.pos();return S.bangun.some(b=>b[0]==='dapur'&&Math.hypot(b[1]-q.x,b[3]-q.z)<2.6)||S.api.some(a=>Math.hypot(a[0]-q.x,a[1]-q.z)<2.6)}});
 if((import.meta as any).env.DEV)(window as any).__kb={...kb.uji,S:()=>S,ubah,pakai};
 const hw=pasangHewan({...o,pusat:()=>[o.raft,{x:12,z:o.raft.z+8},tk],siap,S:()=>S,sumur,data:()=>S.hewan,bangun:()=>S.bangun,jam:()=>S.jam,isi:()=>S.isi,ubah,info:(t:string)=>info(t)});
 if((import.meta as any).env.DEV)(window as any).__hw=hw.uji;
 const bg=pasangBangun({...o,data:()=>S.bangun,isi:()=>S.isi,ubah:(k:string,n:number)=>{if(n<0){sfx('pasang');n+=Math.floor(-n*.1*ahli.bangun)}ubahDiam(k,n)}});
 const tk=pasangToko({...o,ikon:(k:string)=>(B as any)[k]?ikon(k):'',S:()=>S,ubah:ubahDiam,nama:(k:string)=>(B as any)[k]?.n??k,info:(t:string)=>info(t)});
 if((import.meta as any).env.DEV)(window as any).__tk={S:()=>S,tk,ubah};
 if((import.meta as any).env.DEV)(window as any).__uji={...bg.uji,S:()=>S,ubah,pos:o.pos};
 const ft=pasangFitur({...o,fisika:o.fisika,S:()=>S,ubah,info,nama:(k:string)=>B[k].n,toko:()=>tk});
 const al=pasangAlat({...o,lapak:()=>tk,S:()=>S,terpilih:()=>terpilih()??'',ubah,info:(t:string)=>info(t)});
 addEventListener('fs-tutup',()=>bg.keluar());
 const jg=pasangJagat({...o,S:()=>S,ubah,info,terpilih,hancur:(i:number)=>{S.bangun.splice(i,1);bg.muat()}});
 if((import.meta as any).env.DEV)(window as any).__jg=jg.uji;
 const tn=pasangTani({...o,S:()=>S,ubah,info});
 if((import.meta as any).env.DEV)(window as any).__tn=tn.uji;
 pasangBongkar({S:()=>S,unggun,pos:o.pos,ubah:ubahDiam,info});
 const hd=pasangHud((t:string)=>info(t));
 return{
  tunggang:()=>ft.tunggang(),
  data:()=>{let salin:any;try{salin=structuredClone(S)}catch{salin=JSON.parse(JSON.stringify(S))}rapikanIsi(salin);salin.sehat=salin.sehat>0?salin.sehat:50;return salin},
  muat(d?:ReturnType<typeof awal>){for(const [im,i,x] of asli.splice(0).reverse()){im.setMatrixAt(i,x);im.instanceMatrix.needsUpdate=true}for(const h of S.hilang)o.tabrakan(h[0],h[1],true);unggun.splice(0).forEach(g=>g.removeFromParent());
   let masuk:any={};try{masuk=structuredClone(d??{})}catch{masuk={}}
   if(!masuk||typeof masuk!=='object')masuk={};
   const dasar=awal();
   S={...dasar,...masuk,toko:{...dasar.toko,...(masuk.toko??{})},jagat:{...dasar.jagat,...(masuk.jagat??{})},tani:{...dasar.tani,...(masuk.tani??{})},skill:{...dasar.skill,...(masuk.skill??{})}};
   for(const k of['hilang','api','kebun','hewan','bangun','kasur','peti','capai','perangkap'] as const)if(!Array.isArray((S as any)[k]))(S as any)[k]=[];
   rapikanIsi();
   if(document.body.dataset.kreatif==='1')isiKreatif();
   migrasiPantai(S.bangun);sumber.forEach(s=>s.kena=0);S.hilang.forEach(h=>hilangkan(h[0],h[1]));S.api.forEach(a=>pasangApi(a[0],a[1]));mati=false;gambarTas();tk.muat();hw.muat();kb.muat();bg.muat();ft.muat();jg.muat();tn.muat();al.muat()},
  tick(dt:number,main:boolean,menu:boolean,lari:boolean){waktu(menu);bg.tick(dt);tk.tick(dt,main&&!mati);kb.tick(dt,main&&!mati);hw.tick(dt,main&&!mati);al.tick(dt,main&&!mati);jg.tick(dt,main&&!mati);tn.tick(dt,main&&!mati);if(main&&ahli.layar)S.napas=Math.min(100,S.napas+dt*ahli.layar*.8);const cuaca=ft.tick(dt,main&&!mati,terpilih()??'');if(!main||mati){Object.values(tangan).forEach(g=>g.visible=false);sfxUlang('sfx-api',0);return lari}const dk=o.pos(),kedip=1+Math.sin(performance.now()/70)*.14+Math.random()*.08;for(const g of unggun){const n=g.getObjectByName('nyala'),l=g.getObjectByName('cahaya-api') as THREE.PointLight;if(n){n.scale.set(2-kedip,kedip,2-kedip);n.rotation.y+=dt*2.4}if(l)l.intensity=8*kedip}sfxUlang('sfx-api',Math.max(0,...unggun.map(g=>1-Math.hypot(g.position.x-dk.x,g.position.z-dk.z)/9)));hd(S);const q=o.pos();
   S.jam+=dt/25;if(S.jam>=24){S.jam-=24;S.hari++}
   S.lapar=Math.max(0,S.lapar-dt*.11);S.haus=Math.max(0,S.haus-dt*(lari?.3:.17));S.stamina=THREE.MathUtils.clamp(S.stamina+dt*(lari?-9:S.haus<20?3:7),0,100);
   const hangat=unggun.some(g=>Math.hypot(g.position.x-q.x,g.position.z-q.z)<3);
   if(!S.lapar||!S.haus){S.sehat-=dt*.8;sebab=S.haus?'kelaparan':'kehausan'}else S.sehat=Math.min(100,S.sehat+dt*(hangat?2:.2));
   const dalam=!tumpang.p&&q.y<.1&&o.tinggi(q.x,q.z)<-1.2;S.napas=THREE.MathUtils.clamp(S.napas+dt*(dalam?-1.6:20),0,100);if(!S.napas){S.sehat-=dt*3;sebab='kehabisan napas'}
   if(S.sehat<=0){tumpang.p=tumpang.darat=null;matiLayar()}
   if((segarBar-=dt)<=0){segarBar=.1;bar.innerHTML=([['Kesehatan',S.sehat,'#c0392b'],['Haus',S.haus,'#2e86c1'],['Stamina',S.stamina,'#3e9b4f'],['Lapar',S.lapar,'#d98a1f']] as const).map(([n,v,w])=>`<div><i style="width:${v}%;background:${w}"></i><b>${v<20?'! ':''}${n} ${Math.ceil(v)}</b></div>`).join('')+`<div id="bahan" style="background:#0008;border-radius:3px;padding:2px 4px">Kayu ×${S.isi.kayu||0} · Batu ×${S.isi.batu||0} · Serat ×${S.isi.serat||0} · Tali ×${S.isi.tali||0}</div>`+(S.napas<99?`<div><i style="width:${S.napas}%;background:#2bb8c4"></i><b><svg viewBox="0 0 24 24" width="11" height="11" fill="#fff"><circle cx="9" cy="15" r="6"/><circle cx="17" cy="7" r="4"/></svg> Oksigen ${Math.ceil(S.napas)}</b></div>`:'')+`Hari ${S.hari}, ${String(S.jam|0).padStart(2,'0')}.${String(S.jam%1*60|0).padStart(2,'0')} · ${cuaca} · Arah ${['U','BL','B','BD','S','TG','T','TL'][((Math.round(o.yaw()/.7854)%8)+8)%8]}`;}
   const s=dekat();const label=sumur()?'Minum':s?`Ambil: ${s.pohon?'Kayu':'Batu'}`:'Gunakan';if(ambil.textContent!==label)ambil.textContent=label;
   for(const[n,g]of Object.entries(tangan)){g.visible=terpilih()===n;g.rotation.x=Math.sin(Math.max(0,ayun)/.35*Math.PI)*1.8}ayun=Math.max(0,ayun-dt);if((tp-=dt)<0)pesan.textContent='';
   if(segarBar===.1){const g=peta.getContext('2d')!,titik=(x:number,z:number,w:string,r=3)=>{g.fillStyle=w;g.beginPath();g.arc(45+x*.4,45+z*.4,r,0,7);g.fill()};
   g.fillStyle='#14596a';g.fillRect(0,0,90,90);titik(0,0,'#cdb37c',36);titik(0,0,'#4f7a32',30);titik(o.raft.x,o.raft.z,'#f29a2e');titik(tk.x,tk.z,'#ffd23f',4);titik(q.x,q.z,'#fff')}
   return lari&&S.stamina>1}}}
