import {BARANG_IKAN,KUNCI_IKAN} from './ikan';
import {pasangAset} from './aset';
import {sfx} from './sfx';
import {ahli} from './ahli';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
export type Toko={koin:number,xp:number,level:number,q:number,n:number,hari:number,hn:number,hs:number,hariStok:number,stok:Record<string,number>,ikan:number,panen:number};
export const tokoAwal=():Toko=>({koin:40,xp:0,level:1,q:0,n:0,hari:0,hn:0,hs:0,hariStok:0,stok:{},ikan:0,panen:0});
// harga beli, stok harian (0 = hanya bisa dijual), level, kategori
type D=[number,number,number,string];const D:Record<string,D>={};
const isiD=(kat:string,s:string)=>s.split(' ').forEach(x=>{const[k,h,n,l]=x.split(':');D[k]=[+h,+n,+l,kat]});
isiD('Umum','kelapa:6:10:1 ikan_bakar:18:4:2 sup_sayur:30:3:3 telur:8:0:1 susu:14:0:1 wol:20:0:1 sutra:30:0:1 daging:14:0:1 kulit:12:0:1 tulang:6:0:1 bulu:5:0:1 jagung:8:0:1 wortel:6:0:1 tomat:7:0:1 cabai:8:0:1 kentang:7:0:1 pisang:5:0:1 nila:12:0:1 lele:16:0:1 mas:28:0:1 gurame:40:0:1');
isiD('Alat','kapak:30:2:1 cangkul:25:2:1 ember:20:2:1');isiD('Alat','obor:12:5:1 botol:10:3:1 peti:50:1:2 kasur:60:1:2');isiD('Alat','pisau:22:2:1 jaring:35:1:2 perangkap:40:2:2 lentera_tangan:45:1:2 kompas:30:1:1');isiD('Umum','ikan_asap:32:3:2 bubur_jagung:38:2:3 obat:40:3:2 perban:14:5:1 pakan:6:20:1');
isiD('Senjata','tombak:35:2:2 busur:60:1:3 panah:2:40:3');isiD('Pancing','pancing:30:2:1 cacing:3:30:1');
isiD('Bibit','bibit_jagung:5:20:1 bibit_wortel:4:20:1 bibit_tomat:5:15:1 bibit_cabai:6:15:2 bibit_kentang:5:15:2');isiD('Bahan Bangunan','kayu:4:60:1 batu:5:40:1 serat:3:40:1 tali:10:10:2');
isiD('Hewan','h_ayam:60:3:1 h_bebek:70:3:1 h_kelinci:80:2:2 h_kucing:110:1:2 h_kambing:140:2:3 h_domba:170:2:3 h_babi:190:2:4 h_anjing:180:1:4 h_sapi:300:1:4 h_kuda:400:1:5');
isiD('Bibit','bibit_terong:6:15:2 bibit_bawang:5:20:1 bibit_semangka:12:8:4 bibit_stroberi:10:10:3 bibit_labu:9:10:3');isiD('Umum','terong:9:0:1 bawang:7:0:1 semangka:22:0:1 stroberi:12:0:1 labu:18:0:1 tumis_terong:32:2:2 es_semangka:40:2:4 jus_stroberi:48:2:3 kolak_labu:45:2:3 omelet:34:2:2');
for(const x of BARANG_IKAN)D[x.kunci]=[x.jual*2,0,1,'Umum'];
const HEWAN:Record<string,string>={h_ayam:'Ayam',h_kambing:'Kambing',h_anjing:'Anjing',h_kuda:'Kuda',h_bebek:'Bebek',h_kelinci:'Kelinci',h_kucing:'Kucing',h_domba:'Domba',h_babi:'Babi',h_sapi:'Sapi'};
// jenis kejadian, teks, target, koin, xp
const M:[string,string,number,number,number][]=[['kayu','Kumpulkan 10 kayu',10,20,30],['kapak','Buat kapak batu',1,20,30],['minum','Minum air',1,10,20],['api','Buat api unggun',1,20,30],['ikan','Tangkap ikan pertama',1,30,40],['tanam','Tanam 5 bibit',5,30,40],['ayam','Jinakkan ayam',1,40,50],['bangun','Bangun fondasi dan dinding',1,40,50],['buru','Buru rusa',1,60,70],['jual','Jual hasil ke pedagang',1,30,40],['kompas','Buat atau beli kompas',1,30,40],['jaring','Tangkap ikan memakai jaring',1,35,45],['perangkap','Ambil hasil perangkap',1,40,50],['masak','Masak 3 hidangan',3,40,50],['greenhouse','Bangun rumah kaca',1,60,80],['kandangbesar','Bangun kandang besar',1,60,80],['anak','Dapatkan anak hewan',1,80,100]
,['panen','Panen 10 kali',10,60,70],['masak','Masak 5 hidangan',5,60,70],['ikan','Tangkap 10 ikan',10,80,80],['jual','Jual 20 barang',20,90,90],['perangkap','Ambil 3 hasil perangkap',3,70,80],['anak','Dapatkan anak hewan',1,100,100]];
const HARIAN:[string,string,number][]=[['panen','Panen 2 kali',2],['jual','Jual 5 barang',5],['ikan','Pancing 3 ikan',3],['buru','Buru 1 hewan',1],['jaring','Tebar jaring 3 kali',3],['masak','Masak 2 hidangan',2],['perangkap','Ambil 1 hasil perangkap',1],['panen','Panen 6 kali',6],['masak','Masak 4 hidangan',4],['ikan','Pancing 6 ikan',6]];
export function pasangToko(o:{scene:THREE.Scene,pos:()=>{x:number,y:number,z:number},tinggi:(x:number,z:number)=>number,raft:THREE.Vector3,yaw:()=>number,S:()=>any,ubah:(k:string,n:number)=>void,nama:(k:string)=>string,ikon:(k:string)=>string,info:(t:string)=>void}){
 const T=()=>o.S().toko as Toko,simpan=()=>dispatchEvent(new Event('fs-simpan'));
 let ac:AudioContext|undefined;const nada=(...f:number[])=>{ac??=new AudioContext();f.forEach((h,i)=>{const s=ac!.createOscillator(),g=ac!.createGain(),t=ac!.currentTime+i*.09;s.frequency.value=h;g.gain.setValueAtTime(.08,t);g.gain.exponentialRampToValueAtTime(.001,t+.18);s.connect(g).connect(ac!.destination);s.start(t);s.stop(t+.2)})};
 function xp(n:number){const t=T();t.xp+=n;while(t.xp>=t.level*60){t.xp-=t.level*60;t.level++;t.koin+=t.level*20;o.info(`Naik ke level ${t.level}! +${t.level*20} koin`);nada(523,659,784,1046)}}
 function hadiah(teks:string,koin:number,x:number){T().koin+=koin;o.info(`Misi selesai: ${teks} · +${koin} koin, +${x} XP`);sfx('quest')||nada(784,988,1318);xp(x);simpan()}
 function harian(){const t=T(),h=o.S().hari;if(t.hari!==h){t.hari=h;t.hn=0;t.hs=0}if(t.hariStok!==h){t.hariStok=h;t.stok={}}return HARIAN[h%HARIAN.length]}
 function kejadian(j:string,n=1){const t=T(),m=M[t.q];if(m&&m[0]===j)t.n+=n;const h=harian();if(h[0]===j&&!t.hs){t.hn+=n;if(t.hn>=h[2]){t.hs=1;hadiah(h[1],50,40)}}}
 function catat(k:string,n:number){const t=T(),d=D[k];
  if(n<0){if(k.startsWith('bibit_'))kejadian('tanam');return}
  if(k==='kayu'||k==='batu'||k==='serat'){xp(2);if(k==='kayu')kejadian('kayu',n)}
  else if(KUNCI_IKAN.has(k)||['nila','lele','mas','gurame'].includes(k)){t.ikan++;xp(12);kejadian('ikan')}
  else if(['jagung','wortel','tomat','cabai','kentang','pisang','terong','bawang','semangka','stroberi','labu'].includes(k)){t.panen++;xp(8);kejadian('panen')}
  else if(d&&['Alat','Senjata','Pancing'].includes(d[3])||k==='tali'||k==='api')xp(8)}
 addEventListener('fs-buru',(e:any)=>{xp(15);kejadian('buru',1);if(e.detail!=='rusa'&&M[T().q]?.[0]==='buru')T().n--});
 addEventListener('fs-lepas',()=>xp(20));
 for(const j of['jaring','perangkap','masak','anak'])addEventListener('fs-'+j,()=>kejadian(j));
 // pedagang dan lapak
 let px=o.raft.x-11,pz=o.raft.z-3,best=1e9;
 for(let dx=-16;dx<=4;dx+=2)for(let dz=-18;dz<=8;dz+=2){const x=o.raft.x+dx,z=o.raft.z+dz,h=[o.tinggi(x-2.3,z-1.6),o.tinggi(x+2.3,z-1.6),o.tinggi(x-2.3,z+1.6),o.tinggi(x+2.3,z+1.6),o.tinggi(x,z)];if(Math.min(...h)<.55)continue;const skor=(Math.max(...h)-Math.min(...h))*3+Math.hypot(dx+11,dz+3)*.04;if(skor<best){best=skor;px=x;pz=z}}
 const lapak=new THREE.Group();const sudut=[o.tinggi(px-2.3,pz-1.6),o.tinggi(px+2.3,pz-1.6),o.tinggi(px-2.3,pz+1.6),o.tinggi(px+2.3,pz+1.6)];const yTanah=Math.max(...sudut,o.tinggi(px,pz))+.12;lapak.position.set(px,yTanah,pz);o.scene.add(lapak);
 pasangAset('lapak',lapak,[[0,0,0]],c=>(c as any).geometry?.type==='BoxGeometry'&&!c.userData.tetap);
 const dasar=Math.min(...sudut,o.tinggi(px,pz))-yTanah-.3;const pasir=new THREE.Mesh(new THREE.CylinderGeometry(3.6,4.1,-.03-dasar,24),new THREE.MeshStandardMaterial({color:'#e3cf9e',roughness:1}));pasir.position.y=(dasar-.03)/2;pasir.receiveShadow=true;lapak.add(pasir);
 const geoKotak=new THREE.BoxGeometry(1,1,1),bahan:Record<string,THREE.MeshStandardMaterial>={};
 const kotak=(w:number,h:number,d:number,c:string,x:number,y:number,z:number)=>{const m=new THREE.Mesh(geoKotak,bahan[c]??=new THREE.MeshStandardMaterial({color:c,roughness:.9}));m.scale.set(w,h,d);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;lapak.add(m);return m};
 kotak(4.6,.18,3.2,'#8a6b48',0,.02,0);for(const x of[-1.5,1.5])for(const z of[-1,1])kotak(.12,2.6,.12,'#5d3d22',x,1.3,z);
 for(const z of[-1,1]){const y=z<0?2.6:2.34;kotak(3.44,.14,.16,'#5d3d22',0,y,z).userData.tetap=1;for(const x of[-1.6,1.6]){const t=kotak(.17,y+.35,.17,'#5d3d22',x,(y-.35)/2,z);t.userData.tetap=1}}
 for(const x of[-1.6,1.6]){const b=kotak(.14,.14,2.2,'#5d3d22',x,2.47,0);b.rotation.x=.13;b.userData.tetap=1}
 for(let i=0;i<8;i++)kotak(.45,.08,2.6,i%2?'#e9ddc0':'#c4552f',-1.57+i*.45,2.65,0).rotation.x=.12;
 kotak(2.4,.12,.7,'#8a5f38',0,.95,.8);for(const x of[-1,1])kotak(.14,.9,.6,'#5d3d22',x,.45,.8);
 for(const[x,y,z]of[[1.9,.3,.4],[2,.85,.4],[-2,.3,-.2]]){kotak(.6,.55,.6,'#9a6f3f',x,y,z);kotak(.64,.08,.64,'#4a3019',x,y,z)}
 const lentera=kotak(.22,.3,.22,'#ffcf73',1.5,2,1.12);Object.assign(lentera.material,{emissive:new THREE.Color('#ff9d2e'),emissiveIntensity:1.6});const lampu=new THREE.PointLight('#ffb45a',6,9);lampu.position.copy(lentera.position);lapak.add(lampu);
 const penanda=new THREE.Group();lapak.add(penanda);
 const pilar=new THREE.Mesh(new THREE.CylinderGeometry(.3,.55,16,12,1,true),new THREE.MeshBasicMaterial({color:'#ffd23f',transparent:true,opacity:.22,depthWrite:false,side:THREE.DoubleSide}));
 pilar.position.y=8;penanda.add(pilar);
 const kerucut=new THREE.Mesh(new THREE.ConeGeometry(.38,.75,4),new THREE.MeshBasicMaterial({color:'#ffd23f'}));
 kerucut.rotation.x=Math.PI;kerucut.position.y=4.3;penanda.add(kerucut);
 // Pak Bahari: model Quaternius CC0 beranimasi Wave/Interact/Idle nyata
 let mixer:THREE.AnimationMixer|undefined,klipBahari:THREE.AnimationClip[]=[],aksiBahari:THREE.AnimationAction|undefined,namaBahari='',sapaBahari=0;
 const mainBahari=(nama:string)=>{if(!mixer||namaBahari===nama)return;const c=klipBahari.find(a=>a.name===nama||a.name.endsWith('|'+nama));if(!c)return;const baru=mixer.clipAction(c);baru.reset().fadeIn(.22).play();if(aksiBahari&&aksiBahari!==baru)aksiBahari.fadeOut(.22);aksiBahari=baru;namaBahari=nama};
 new GLTFLoader().load('/assets/characters/bang-raga.glb',g=>{const m=g.scene,bb=new THREE.Box3().setFromObject(m),sz=bb.getSize(new THREE.Vector3()),k=1.68/Math.max(sz.y,.001);m.scale.setScalar(k);m.position.set(-.9,-bb.min.y*k+.12,-.35);m.rotation.y=.25;
  m.traverse((c:any)=>{if(c.isMesh){c.castShadow=c.receiveShadow=true;if(c.material?.color){c.material=c.material.clone();c.material.color.multiply(new THREE.Color('#b98ac9'));c.material.roughness=.85}}});lapak.add(m);
  const topi=new THREE.Mesh(new THREE.ConeGeometry(.34,.2,14),new THREE.MeshStandardMaterial({color:'#8a6a35',roughness:.95}));topi.position.set(-.9,1.82,-.35);topi.castShadow=true;lapak.add(topi);
  mixer=new THREE.AnimationMixer(m);klipBahari=g.animations;mainBahari('Idle')});
 // antarmuka
 const hud=document.getElementById('hud')!,css=document.createElement('style');
 css.textContent=`#toko{position:fixed;top:48px;bottom:66px;left:50%;transform:translateX(-50%);width:min(720px,92vw);display:none;flex-direction:column;gap:6px;padding:8px;z-index:8;pointer-events:auto;background:linear-gradient(160deg,#132a33fa,#060e13fc);border:1px solid #c99752;border-radius:14px;font-size:13px}
 #toko button{min-height:44px;touch-action:pan-y}#toko button:disabled{opacity:.45}
 #toko .kepala{display:flex;align-items:center;gap:8px}#toko .kepala h3{flex:1}
 #toko .badan{flex:1;min-height:0;display:flex;gap:8px}#toko .kat,#toko .isi{overflow-y:auto;touch-action:pan-y;overscroll-behavior:contain}
 #toko .kat{display:flex;flex-direction:column;gap:4px;flex:none;width:128px}#toko .kat button{flex:none;text-align:left}#toko .kat button.aktif{background:#b4662b}
 #toko .isi{flex:1;display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:6px;align-content:start}
 #toko .isi>p,#toko .isi>h3{grid-column:1/-1;margin:0}
 #toko .brs{display:flex;align-items:center;gap:8px;padding:6px 8px;background:#ffffff0d;border:1px solid #ffffff22;border-radius:10px}#toko .brs>svg{width:28px;height:28px;flex:none}#toko .brs span{flex:1}#toko .brs span small{display:block;color:#f0b75e}#toko .brs button{flex:none;min-width:58px;padding:6px 10px}
 #arahToko{position:fixed;right:10px;top:206px;width:104px;display:none;align-items:center;justify-content:center;gap:5px;background:#06141acc;border:1px solid #d9a95a88;border-radius:10px;padding:5px 4px;font-size:11px;z-index:3;pointer-events:none}#arahToko i{display:inline-block;font-style:normal;color:#ffd23f;font-size:15px;line-height:1}
 #kn{position:fixed;left:12px;top:102px;text-align:left;background:#0008;padding:3px 8px;border-radius:6px;text-shadow:0 1px 3px #000;font-size:12px;white-space:nowrap}#bc{position:fixed;left:50%;transform:translateX(-50%);bottom:130px;min-height:48px;pointer-events:auto;display:none}`;document.head.append(css);
 const el=(id:string,tag='div')=>{const e=document.createElement(tag);e.id=id;hud.append(e);return e};
 const panel=el('toko'),kn=el('kn'),bc=el('bc','button'),arahToko=el('arahToko');bc.textContent='Bicara dengan Pedagang';let kunciArah='';
 let tampil='',kat='Umum',jual=false,saring='Satu per satu',yakin=false;
 const TAWAR:Record<string,string>={nila:'Umum',lele:'Umum',mas:'Jarang',gurame:'Jarang'};
 const LAUT=new Map(BARANG_IKAN.map(x=>[x.kunci,x]));
 const KELOMPOK:Record<string,(k:string)=>boolean>={'Satu per satu':()=>true,'Semua Ikan':k=>k in TAWAR||LAUT.get(k)?.jenis==='ikan','Ikan Laut':k=>LAUT.get(k)?.jenis==='ikan','Ikan Air Tawar':k=>k in TAWAR,'Hasil Laut':k=>LAUT.get(k)?.jenis==='hasil',
  'Umum':k=>(LAUT.get(k)?.langka??TAWAR[k])==='Umum','Jarang':k=>(LAUT.get(k)?.langka??TAWAR[k])==='Jarang','Langka':k=>(LAUT.get(k)?.langka??TAWAR[k])==='Langka'};
 const rekap=(n:string)=>Object.keys(D).filter(k=>o.S().isi[k]>0&&KELOMPOK[n](k)).reduce((a,k)=>({n:a.n+o.S().isi[k],koin:a.koin+Math.max(1,D[k][0]>>1)*o.S().isi[k],daftar:[...a.daftar,k]}),{n:0,koin:0,daftar:[] as string[]});
 function jualSemua(nama:string){const r=rekap(nama);if(!r.n)return;for(const k of r.daftar)o.ubah(k,-o.S().isi[k]);T().koin+=r.koin;kejadian('jual',r.n);sfx('koin')||nada(1318,988);o.info(`Terjual ${r.n} ekor, +${r.koin} koin`);yakin=false;simpan();gambar()}
 const tom=(t:string,f:()=>void,ke:Element,mati=false)=>{const b=document.createElement('button');b.textContent=t;b.disabled=mati;b.onclick=f;ke.append(b);return b};
 const buat=(tag:string,kelas:string,ke:Element,h='')=>{const e=document.createElement(tag);e.className=kelas;e.textContent=h;ke.append(e);return e};
 const tutup=()=>{tampil='';panel.style.display='none'};
 addEventListener('fs-tutup',tutup);
 // Titik kosong di depan-samping pemain, di luar bangunan lapak dan tidak menumpuk.
 function tempatMuncul(){const p=o.pos(),y=o.yaw(),ada=o.S().hewan as any[];
  for(const r of[3.6,4.6,5.6,6.6])for(const a of[.7,-.7,.4,-.4,1,-1,0,1.5,-1.5,2.3,-2.3,3.14]){const x=p.x-Math.sin(y+a)*r,z=p.z-Math.cos(y+a)*r;
   if(o.tinggi(x,z)>.4&&Math.hypot(x-lapak.position.x,z-lapak.position.z)>2.9&&!ada.some(h=>Math.hypot(h.x-x,h.z-z)<1.3))return{x,z}}
  return{x:p.x,z:p.z+3}}
 function beli(k:string){const t=T(),[h,stok,lv]=D[k],s=t.stok[k]??stok;if(t.koin<h||s<1||t.level<lv)return;t.koin-=h;t.stok[k]=s-1;
  if(HEWAN[k]){const q=tempatMuncul();o.info(HEWAN[k]+' dibeli. Ia menunggu di dekatmu');o.S().hewan.push({j:k.slice(2),x:q.x,z:q.z,jinak:1,ikut:1,hx:q.x,hz:q.z,lapar:80,haus:80,sehat:100,senang:60,hasil:0,darah:40,mati:0,beli:1})}else o.ubah(k,1);
  nada(988,1318);simpan();gambar()}
 function jualBarang(k:string){if(!(o.S().isi[k]>0))return;o.ubah(k,-1);T().koin+=Math.max(1,D[k][0]>>1);kejadian('jual');sfx('koin')||nada(1318,988);simpan();gambar()}
 let kunciLalu='';
 function gambar(){if(!tampil)return;const t=T(),h=harian();
  // posisi gulir dipertahankan setelah beli/jual, direset hanya saat pindah halaman
  const kunci=tampil+kat+jual+saring,gulir=kunci===kunciLalu?panel.querySelector('.isi')?.scrollTop??0:0,gulirKat=panel.querySelector('.kat')?.scrollTop??0;kunciLalu=kunci;panel.innerHTML='';
  const atas=buat('div','kepala',panel);buat('h3','',atas,tampil==='toko'?`Pak Bahari · ${t.koin} koin`:tampil==='misi'?'Misi':'Karakter');
  if(tampil==='toko')for(const[n,v]of[['Beli',false],['Jual',true]]as[string,boolean][]){const x=tom(n,()=>{jual=v;yakin=false;gambar()},atas);if(jual===v)x.style.background='#b4662b'}
  tom('Tutup',tutup,atas);
  const badan=buat('div','badan',panel);let nav:Element|undefined;
  if(tampil==='toko'&&!jual){nav=buat('div','kat',badan);for(const c of['Umum','Alat','Senjata','Pancing','Hewan','Bibit','Bahan Bangunan']){const x=tom(c,()=>{kat=c;gambar()},nav);if(c===kat)x.className='aktif'}}
  if(tampil==='toko'&&jual){nav=buat('div','kat',badan);for(const c of Object.keys(KELOMPOK)){const x=tom(c==='Satu per satu'?c:`${['Umum','Jarang','Langka'].includes(c)?'Ikan '+c:c} · ${rekap(c).koin}`,()=>{saring=c;yakin=false;gambar()},nav);if(c===saring)x.className='aktif'}}
  const isi=buat('div','isi',badan),teks=(s:string)=>buat('p','',isi,s);
  if(tampil==='toko'){
   const daftar=Object.entries(D).filter(([k,d])=>jual?o.S().isi[k]>0:d[3]===kat&&d[1]>0).filter(([k])=>!jual||KELOMPOK[saring](k));
   if(jual&&saring!=='Satu per satu'){const r=rekap(saring),b=tom(yakin?`Yakin? Jual ${r.n} ekor untuk ${r.koin} koin`:`Jual Semua: ${r.n} ekor · total ${r.koin} koin`,()=>{if(yakin)jualSemua(saring);else{yakin=true;gambar()}},isi,!r.n);b.style.gridColumn='1/-1';if(yakin)b.style.background='#b4662b'}if(!daftar.length)teks(jual?'Belum ada barang di kelompok ini.':'Kosong.');
   for(const[k,[harga,stok,lv]]of daftar){const r=buat('div','brs',isi),s=t.stok[k]??stok,n=HEWAN[k]??o.nama(k);r.insertAdjacentHTML('beforeend',o.ikon(k)||'<svg viewBox="0 0 24 24" fill="#f5c15c"><path d="M7 9v1M5 12a3 3 0 100-.1M10 6a2.5 2.5 0 100-.1M15 6a2.5 2.5 0 100-.1M19 12a3 3 0 100-.1M7 19q5-10 10 0z"/></svg>');const x=buat('span','',r,n);
    if(jual){buat('small','',x,`${Math.max(1,harga>>1)} koin · punya ${o.S().isi[k]}`);tom('Jual',()=>jualBarang(k),r)}
    else{const alasan=t.level<lv?`Level ${lv}`:s<1?'Habis, isi ulang besok':t.koin<harga?`Kurang ${harga-t.koin} koin`:'';buat('small','',x,`${harga} koin · stok ${s}${alasan?' · '+alasan:''}`);tom('Beli',()=>beli(k),r,!!alasan)}}
   isi.scrollTop=gulir;if(nav)nav.scrollTop=gulirKat}
  else if(tampil==='misi'){M.forEach((m,i)=>{if(i<=t.q)teks(`${i<t.q?'✓ Selesai':'▶ Aktif'}: ${m[1]}${i===t.q?` (${Math.min(t.n,m[2])}/${m[2]})`:''} · ${m[3]} koin, ${m[4]} XP`)});teks(`Harian: ${h[1]} (${Math.min(t.hn,h[2])}/${h[2]})${t.hs?' ✓':''} · 50 koin, 40 XP`)}
  else{const S=o.S();for(const x of[`Level ${t.level} · XP ${t.xp}/${t.level*60}`,`Koin ${t.koin}`,`Hari bertahan: ${S.hari}`,`Ikan ditangkap: ${t.ikan}`,`Hewan jinak: ${S.hewan.filter((h:any)=>h.jinak).length}`,`Panen: ${t.panen}`,`Bagian bangunan: ${S.bangun.length}`])teks(x);
   const skill=S.skill??={tani:0,buru:0,bangun:0,layar:0},sisa=Math.max(0,t.level-1-Object.values(skill as Record<string,number>).reduce((a,b)=>a+b,0));
   buat('h3','',isi,`Pohon Keahlian · Poin ${sisa}`);
   for(const[k,n,d]of[['tani','Bertani','Panen +1 per tingkat. Tingkat 1 membuka Pupuk.'],['buru','Berburu','Serangan ke musuh malam +15 per tingkat.'],['bangun','Membangun','10% bahan bangunan kembali per tingkat. T1 Sprinkler, T2 Traktor.'],['layar','Berlayar','Ikan lebih cepat menyambar, renang lebih cepat, napas lebih awet.']]as const){
    const v=skill[k]??0,r=buat('div','brs',isi);r.style.gridColumn='1/-1';
    const x=buat('span','',r,`${n} ${'●'.repeat(v)}${'○'.repeat(3-v)} ${v}/3`);buat('small','',x,d);
    tom(v>=3?'Penuh':'Tingkatkan',()=>{if(skill[k]>=3||sisa<1)return;skill[k]++;Object.assign(ahli,skill);o.info(`${n} tingkat ${skill[k]}`);simpan();gambar()},r,v>=3||sisa<1)}}}
 const buka=(x:string)=>{tampil=tampil===x?'':x;panel.style.display=tampil?'flex':'none';gambar()};
 for(const[n,k]of[['Misi','misi'],['Karakter','karakter']])tom(n,()=>buka(k),document.getElementById('atas')!);
 bc.onclick=()=>{jual=false;yakin=false;buka('toko')};
 let hausLalu=100,cekLagi=0;
 return{x:px,z:pz,catat,muat(){tutup();hausLalu=o.S().haus},
  tick(dt:number,main:boolean){const q=o.pos(),d=Math.hypot(q.x-px,q.z-pz);if(d<30)mixer?.update(Math.min(dt,.05));
   penanda.visible=d>6;kerucut.position.y=4.3+Math.sin(performance.now()/350)*.22;kerucut.rotation.y+=dt*1.6;
   (pilar.material as THREE.MeshBasicMaterial).opacity=.17+.08*Math.sin(performance.now()/420);
   const tampilArah=main&&d>4.5&&tampil!=='toko';arahToko.style.display=tampilArah?'flex':'none';
   if(tampilArah){const dx=px-q.x,dz=pz-q.z,yw=o.yaw(),rel=Math.atan2(dx*Math.cos(yw)-dz*Math.sin(yw),-dx*Math.sin(yw)-dz*Math.cos(yw)),derajat=Math.round(rel*180/Math.PI/5)*5,kunci=Math.round(d)+':'+derajat;
    if(kunci!==kunciArah){kunciArah=kunci;arahToko.innerHTML=`<i style="transform:rotate(${derajat}deg)">↑</i><span>Pak Bahari ${Math.round(d)} m</span>`}}sapaBahari-=dt;mainBahari(d<5?(sapaBahari>0?'Wave':sapaBahari>-7?'Interact':'Idle'):'Idle');if(sapaBahari<-12)sapaBahari=3.5;if(d<8)lapak.rotation.y=0;bc.style.display=main&&d<3.5&&!tampil?'block':'none';if(d>6&&tampil==='toko')tutup();if(!main)return;
   const kini=performance.now();if(kini<cekLagi)return;cekLagi=kini+250;
   const S=o.S(),t=T(),h=harian();if(S.haus>hausLalu+5)kejadian('minum');hausLalu=S.haus;
   const m=M[t.q];if(m){const c=m[0];if((c==='kapak'&&S.isi.kapak)||(c==='api'&&S.api.length)||(c==='kompas'&&S.isi.kompas)||((c==='greenhouse'||c==='kandangbesar')&&S.bangun.some((b:any)=>b[0]===c))||(c==='ayam'&&S.hewan.some((a:any)=>a.j==='ayam'&&a.jinak&&!a.beli))||(c==='bangun'&&S.bangun.some((b:any)=>b[0]==='fondasi')&&S.bangun.some((b:any)=>b[0]==='dinding'||b[0]==='jendela')))t.n=1;
    if(t.n>=m[2]){t.q++;t.n=0;hadiah(m[1],m[3],m[4])}}
   const a=M[t.q],s=`Level ${t.level} · ${t.koin} koin\n${a?`Misi: ${a[1]} (${Math.min(t.n,a[2])}/${a[2]})`:`Harian: ${h[1]} (${Math.min(t.hn,h[2])}/${h[2]})`}`;if(kn.textContent!==s){kn.textContent=s;kn.style.whiteSpace='pre'}}}}
