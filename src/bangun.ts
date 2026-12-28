import * as THREE from 'three';
import RAPIER from '@dimforge/rapier3d-compat';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {tumpang} from './tumpang';
export type Bagian=[j:string,x:number,y:number,z:number,r:number,buka:number];
type Isi=Record<string,number>;
const H=2.5,P=Math.PI/2;
const J:Record<string,[string,Isi,string]>={
 fondasi:['Fondasi',{kayu:6,batu:4},'M2 11h9v4H2zM13 11h9v4h-9zM2 16h5v4H2zM9 16h8v4H9zM19 16h3v4h-3z'],lantai:['Lantai',{kayu:4},'M2 12l10-5 10 5-10 5z'],
 dinding:['Dinding',{kayu:4,serat:2},'M3 4h3v16H3zM7 4h3v16H7zM11 4h3v16h-3zM15 4h3v16h-3zM19 4h2v16h-2z'],jendela:['Dinding Jendela',{kayu:4,serat:2},'M3 4h18v16H3zm5 4v6h8V8z'],
 pintu:['Pintu',{kayu:5,serat:3},'M5 2h14v20h-2V4H7v18H5zM8 5h8v17H8zM13 13h2v2h-2z'],atap:['Atap',{kayu:4,serat:4},'M12 3L1 14l2 2 9-9 9 9 2-2zM12 9l-7 7h3l4-4 4 4h3zM12 14l-4 4h8z'],
 pagar:['Pagar Ternak',{kayu:3},'M3 8h3v12H3zm15 0h3v12h-3zM3 11h18v2H3zm0 5h18v2H3z'],kandang:['Kandang Ayam',{kayu:8,serat:4},'M3 11l9-7 9 7v9H3zm7 3v6h4v-6z'],
 tangga:['Tangga',{kayu:6,serat:2},'M3 20v-4h5v-4h5V8h5V4h3v16z'],raft:['Fondasi Raft',{kayu:6,serat:4},'M2 9h20v3H2zm0 5h20v3H2z']};
const nama:any={kayu:'Kayu',batu:'Batu',serat:'Serat',tali:'Tali Serat'};
const dasar=(j:string)=>j==='fondasi'||j==='raft'||j==='lantai',tembok=(j:string)=>j==='dinding'||j==='jendela'||j==='pintu';
const sama=(a:Bagian,x:number,z:number,y:number)=>Math.abs(a[1]-x)<.1&&Math.abs(a[3]-z)<.1&&Math.abs(a[2]-y)<.1;
const tepi=(p:Bagian)=>[p[1]+Math.sin(p[4]*P),p[3]+Math.cos(p[4]*P)];
// Perabot: kotak [lebar,tinggi,dalam,x,y,z]
const kaki4=(x:number,z:number,h:number)=>[-x,x].flatMap(a=>[-z,z].map(b=>[.09,h,.09,a,h/2,b]));
const PERABOT:Record<string,[string,Isi,string,number[][]]>={
 meja:['Meja',{kayu:4},'M2 8h20v3H2zM4 11h2v10H4zM18 11h2v10h-2z',[[1.2,.09,.8,0,.75,0],...kaki4(.5,.3,.72)]],
 kursi:['Kursi',{kayu:3},'M6 3h3v10h9v3H6zM6 16h2v5H6zM16 16h2v5h-2z',[[.55,.08,.55,0,.45,0],[.55,.6,.08,0,.78,-.24],...kaki4(.22,.22,.42)]],
 rak:['Rak',{kayu:5},'M4 3h2v18H4zM18 3h2v18h-2zM6 6h12v2H6zM6 12h12v2H6zM6 18h12v2H6z',[[.08,1.6,.4,-.6,.8,0],[.08,1.6,.4,.6,.8,0],...[.3,.8,1.3].map(y=>[1.2,.07,.4,0,y,0])]],
 lemari:['Lemari',{kayu:8,tali:1},'M5 2h14v20H5zM11.5 4h1v16h-1zM9 11h1.5v3H9zM13.5 11H15v3h-1.5z',[[1,1.7,.5,0,.85,0],[1.08,.1,.58,0,1.75,0],[.05,.3,.05,-.1,.9,.28],[.05,.3,.05,.1,.9,.28]]],
 karpet:['Karpet Anyam',{serat:6},'M3 7h18v10H3zM5 9v6h14V9zM1 8h2v1H1zM1 15h2v1H1zM21 8h2v1h-2zM21 15h2v1h-2z',[[1.6,.03,1.2,0,.02,0]]]};
// Bangunan luar: menempel tanah, tanpa butuh fondasi
const LUAR:Record<string,[string,Isi,string,number[][]]>={
 dapur:['Dapur Tanah',{batu:8,kayu:4},'M3 12h18v9H3zM7 15h4v6H7zM14 4h3v8h-3z',[[1.5,.7,.7,0,.35,0],[.3,1,.3,.5,1.2,-.15],[.45,.18,.45,-.3,.8,0]]],
 sumur:['Sumur Batu',{batu:10,kayu:4},'M4 13h16v8H4zM5 3h14v3H5zM6 6h2v7H6zM16 6h2v7h-2z',[...[[0,-.55,1.3,.25],[0,.55,1.3,.25],[-.55,0,.25,.85],[.55,0,.25,.85]].map(([x,z,w,d])=>[w,.8,d,x,.4,z]),[.12,1.3,.12,-.6,1.4,0],[.12,1.3,.12,.6,1.4,0],[1.6,.15,.9,0,2.1,0]]],
 jembatan:['Jembatan Kayu',{kayu:8,tali:2},'M2 14q10-8 20 0v3q-10-7-20 0zM4 8h1v7H4zM19 8h1v7h-1z',[[1.6,.14,2,0,-.07,0],...[-.75,.75].flatMap(x=>[[.1,.9,.1,x,.45,-.9],[.1,.9,.1,x,.45,.9],[.08,.08,2,x,.85,0]])]],
 pagarbatu:['Pagar Batu',{batu:6},'M2 11h6v5H2zM9 11h6v5H9zM16 11h6v5h-6zM4 17h7v4H4zM13 17h7v4h-7z',[[2,.45,.35,0,.22,0],[.95,.35,.3,-.5,.62,0],[.9,.35,.3,.5,.62,0]]]};
const BESAR=['greenhouse','kandangbesar'];
LUAR.greenhouse=['Rumah Kaca',{kayu:10,batu:4,tali:2},'M3 10l9-7 9 7v11H3zm2 1v8h3v-8zm5 0v8h4v-8zm6 0v8h3v-8zM6 9h12l-6-4z',[
 ...[-2,0,2].flatMap(x=>[-1.8,1.8].filter(z=>!(x===0&&z>0)).map(z=>[.12,2.2,.12,x,1.1,z,0,0])),...[-.65,.65].map(x=>[.1,2.2,.1,x,1.1,1.8,0,0]),
 [4,1.8,.05,0,1.2,-1.8,0,1],[.05,1.8,3.6,-2,1.2,0,0,1],[.05,1.8,3.6,2,1.2,0,0,1],[1.35,1.8,.05,-1.33,1.2,1.8,0,1],[1.35,1.8,.05,1.33,1.2,1.8,0,1],
 [4,.3,.14,0,.15,-1.8,0,2],[.14,.3,3.6,-2,.15,0,0,2],[.14,.3,3.6,2,.15,0,0,2],[1.35,.3,.14,-1.33,.15,1.8,0,2],[1.35,.3,.14,1.33,.15,1.8,0,2],
 [4.1,.1,.1,0,2.2,-1.8,0,0],[4.1,.1,.1,0,2.2,1.8,0,0],[4.1,.12,.12,0,2.85,0,0,0],[4.1,.05,1.95,0,2.53,-.9,-.35,1],[4.1,.05,1.95,0,2.53,.9,.35,1]]];
LUAR.kandangbesar=['Kandang Besar',{kayu:14,tali:3,batu:2},'M2 10l5-5 5 5zM3 11h18v2H3zm0 5h18v2H3zM3 9h2v12H3zm8 0h2v12h-2zm8 0h2v12h-2z',[
 ...[.45,.85].flatMap(y=>[[4,.1,.08,0,y,-2,0,0],[.08,.1,4,-2,y,0,0,0],[.08,.1,4,2,y,0,0,0],[1.25,.1,.08,-1.38,y,2,0,0],[1.25,.1,.08,1.38,y,2,0,0]]),
 ...[[-2,-2],[0,-2],[2,-2],[-2,0],[2,0],[-2,2],[-.75,2],[.75,2],[2,2]].map(([x,z])=>[.14,1.1,.14,x,.55,z,0,0]),
 ...[-1.9,1.9].map(x=>[.12,2,.12,x,1,-.5,0,0]),[4.2,.1,1.8,0,2.08,-1.3,-.14,4],[1.2,.28,.45,-1.2,.14,-1.4,0,0],[1.05,.04,.32,-1.2,.29,-1.4,0,3],[1,.3,.7,1.2,.15,-1.4,0,4]]];
const tiang=(w:number,t:number)=>[[-w,-w],[w,-w],[-w,w],[w,w]].map(([x,z])=>[.16,t,.16,x,t/2,z,0,0]);
LUAR.gazebo=['Gazebo',{kayu:12,serat:8},'M2 10l10-7 10 7zM5 11h2v10H5zm12 0h2v10h-2z',[[3.2,.16,3.2,0,.08,0,0,0],...tiang(1.45,2.4),[2,.12,3.5,-.85,2.65,0,.38,1],[2,.12,3.5,.85,2.65,0,-.38,1]]];
LUAR.jemuran=['Rak Jemur Ikan',{kayu:5,tali:2},'M3 5h18v2H3zM4 7h2v14H4zm14 0h2v14h-2zM8 7h2v6H8zm6 0h2v6h-2z',[...[-.9,.9].map(x=>[.12,1.7,.12,x,.85,0,0,0]),[2,.08,.08,0,1.65,0,0,0],...[-.55,-.18,.18,.55].map(x=>[.14,.42,.05,x,1.38,0,0,3])]];
LUAR.menara=['Menara Pantau',{kayu:22,tali:5,batu:6},'M6 3h12v6H6zM8 9h2l-2 12H6zm6 0h2l2 12h-2z',[...tiang(.85,3.4),[2.3,.16,2.3,0,3.45,0,0,0],...[-1.1,1.1].flatMap(v=>[[2.3,.1,.1,0,4.2,v,0,0],[.1,.1,2.3,v,4.2,0,0,0]]),...tiang(1.1,.8).map(p=>[p[0],.8,p[2],p[3],3.93,p[5],0,0])]];
const skala=(j:string,fx:number,fz:number)=>{LUAR[j][3]=LUAR[j][3].map(([w,h,d,x,y,z,...r])=>[w>1?w*fx:w,h,d>1?d*fz:d,x*fx,y,z*fz,...r])};
skala('greenhouse',1,6/3.6);skala('gazebo',1.25,1.25);skala('menara',.83,.83);skala('jembatan',1.25,1);
LUAR.greenhouse[3]=LUAR.greenhouse[3].map(b=>b[6]?[...b.slice(0,6),Math.sign(b[6])*.22,b[7]]:b);
const UK:Record<string,number[]>={greenhouse:[2,3],kandangbesar:[2,2],gazebo:[2,2]};
const ukuran=(j:string,r:number)=>{const[w,d]=UK[j]??[1,1];return r%2?[d,w]:[w,d]};
const petak=(x:number,z:number,nx:number,nz:number)=>Array.from({length:nx*nz},(_,i)=>[x+(i%nx-(nx-1)/2)*2,z+(Math.floor(i/nx)-(nz-1)/2)*2]);
const GANTUNG:[string,Isi,string,number[][]]=['Lentera Gantung',{kayu:2,serat:2},'M11 2h2v5h-2zM7 7h10l-1 3v8l1 2H7l1-2v-8z',[[.02,.6,.02,0,2.1,0],[.22,.28,.22,0,1.66,0]]];
function tekstur(w:string,batu=false){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d')!;g.fillStyle=w;g.fillRect(0,0,128,128);
 for(let i=0;i<500;i++){g.fillStyle=Math.random()<.5?'#0002':'#fff1';g.fillRect(Math.random()*128,Math.random()*128,batu?6:1,batu?5:14+Math.random()*20)}
 g.fillStyle='#0007';for(let i=0;i<128;i+=32){g.fillRect(batu?0:i,batu?i:0,batu?128:2,batu?2:128);if(!batu){g.fillRect(i+14,8,3,3);g.fillRect(i+14,116,3,3)}}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,2);return new THREE.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:2.2,roughnessMap:t,roughness:1})}
export function pasangBangun(o:{scene:THREE.Scene,fisika:RAPIER.World,cam:THREE.Camera,raft:THREE.Vector3,pos:()=>{x:number,y:number,z:number},yaw:()=>number,tinggi:(x:number,z:number)=>number,
 data:()=>Bagian[],isi:()=>Isi,ubah:(k:string,n:number)=>void,suara:()=>void}){
 const nyala=new THREE.MeshStandardMaterial({color:'#ffd27a',emissive:'#ff9a2a',emissiveIntensity:1.2});
 const kayu=tekstur('#8a5f38'),atap=tekstur('#a98a48'),batu=tekstur('#77736a',true);
 const hijau=new THREE.MeshBasicMaterial({color:'#4dff77',transparent:true,opacity:.45,depthWrite:false}),merah=hijau.clone();merah.color.set('#ff4638');
 const kaca=new THREE.MeshStandardMaterial({color:'#bfe4e2',roughness:.08,metalness:.2,transparent:true,opacity:.28,depthWrite:false});
 const air=new THREE.MeshStandardMaterial({color:'#2b8a93',roughness:.1,metalness:.2});
 // cahaya tepi agar siluet kayu dan batu terbaca bervolume
 for(const m of[kayu,atap,batu])m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.,.74,.45)*pow(1.-abs(dot(normal,normalize(vViewPosition))),3.)*.12;')};
 const induk=new THREE.Group();o.scene.add(induk);
 const benda:{p:Bagian,g:THREE.Group,c:RAPIER.Collider[]}[]=[];
 // kotak: [lebar,tinggi,dalam,x,y,z,miring]
 function kotak(p:Bagian):number[][]{const[j,x,y,z,,b]=p;
  if(LUAR[j])return LUAR[j][3];
  if(j==='lentera')return GANTUNG[3];
  if(PERABOT[j])return PERABOT[j][3];
  if(j==='fondasi'){const h=Math.max(.4,y-o.tinggi(x,z)+.8);return[[2,h,2,0,-h/2,0],[2,.14,2,0,-.07,0],[2,.18,.18,0,-.2,1],[2,.18,.18,0,-.2,-1]]}
  if(j==='pagar')return[[.14,1,.14,-.93,.5,1],[.14,1,.14,.93,.5,1],[2,.1,.08,0,.45,1],[2,.1,.08,0,.82,1]];
  if(j==='kandang')return[[1.4,.75,1.2,0,.6,0],[1.65,.12,1.45,0,1.04,0],[.12,.25,.12,-.6,.12,-.5],[.12,.25,.12,.6,.12,-.5],[.12,.25,.12,-.6,.12,.5],[.12,.25,.12,.6,.12,.5]];
  if(j==='raft')return[[2,.3,2,0,-.15,0]];if(j==='lantai')return[[2,.16,2,0,-.08,0]];if(j==='atap')return[[2.04,.14,2.04,0,-.03,0],[2.04,.12,.14,0,-.14,1.16],[2.04,.12,.14,0,-.14,-1.16],[.14,.12,2.04,1.16,-.14,0],[.14,.12,2.04,-1.16,-.14,0]];
  if(j==='dinding')return[[2,H,.16,0,H/2,1],[.2,H,.26,-.9,H/2,1],[.2,H,.26,.9,H/2,1],[2,.2,.26,0,.1,1],[2,.2,.26,0,H-.1,1],[2,.14,.22,0,H/2,1]];
  if(j==='jendela')return[[2,.9,.16,0,.45,1],[2,.6,.16,0,2.2,1],[.5,1,.16,-.75,1.4,1],[.5,1,.16,.75,1.4,1],[.12,1.12,.26,-.56,1.4,1],[.12,1.12,.26,.56,1.4,1],[1.24,.12,.26,0,.92,1],[1.24,.12,.26,0,1.88,1],[.07,1,.1,0,1.4,1],[2,.2,.26,0,H-.1,1]];
  if(j==='pintu'){const rangka:[number,number,number,number,number,number][]=[[.48,H,.16,-.76,H/2,1],[.48,H,.16,.76,H/2,1],[1.04,.35,.16,0,2.325,1],[.14,H,.28,-.57,H/2,1],[.14,H,.28,.57,H/2,1],[1.28,.16,.28,0,2.18,1]];
   // daun pintu + palang + gagang dua sisi; terbuka = lubang 1 m bebas dilewati
   return b?[...rangka,[.1,2.15,1.04,-.44,1.075,.48],[.06,.15,.98,-.37,.35,.48],[.06,.15,.98,-.37,1.75,.48],[.07,.36,.07,-.3,1.05,.08],[.16,.07,.07,-.37,1.2,.08],[.16,.07,.07,-.37,.9,.08]]
    :[...rangka,[1.04,2.15,.1,0,1.075,1],[.98,.15,.06,0,.35,1.07],[.98,.15,.06,0,1.75,1.07],[.07,.36,.07,.38,1.05,1.16],[.07,.07,.16,.38,1.2,1.08],[.07,.07,.16,.38,.9,1.08],[.07,.36,.07,.38,1.05,.84],[.07,.07,.16,.38,1.2,.92],[.07,.07,.16,.38,.9,.92]]}
  return[[1.3,.16,4.72,0,1.19,-1,-Math.atan(H/4)]]}
 function bentuk(p:Bagian,m?:THREE.Material){const g=new THREE.Group();g.position.set(p[1],p[2],p[3]);g.rotation.y=p[4]*P;
  const tambah=(geo:THREE.BufferGeometry,mt:THREE.Material,x:number,y:number,z:number)=>{const b=new THREE.Mesh(geo,m??mt);b.position.set(x,y,z);b.castShadow=b.receiveShadow=!m;g.add(b);return b};
  if(p[0]==='tangga')for(let i=0;i<10;i++)tambah(new THREE.BoxGeometry(1.3,.12,.42),kayu,0,(i+1)*H/10-.06,-2.8+i*.4);
  else if(BESAR.includes(p[0]))for(const[w,h,d,x,y,z,miring,bahan]of kotak(p))tambah(new RoundedBoxGeometry(w,h,d,2,Math.min(w,h,d)*.22),[kayu,kaca,batu,air,atap][bahan],x,y,z).rotation.x=miring;
  else for(const[w,h,d,x,y,z]of kotak(p))tambah(new RoundedBoxGeometry(w,h,d,2,Math.min(.035,Math.min(w,h,d)*.22)),p[0]==='fondasi'?batu:p[0]==='atap'?atap:/dapur|sumur|pagarbatu/.test(p[0])?batu:p[0]==='lentera'?nyala:kayu,x,y,z);
  if(LUAR[p[0]]&&UK[p[0]]){const[w,d]=ukuran(p[0],0),[nx,nz]=ukuran(p[0],p[4]),t=Math.max(...petak(p[1],p[3],nx,nz).flatMap(([cx,cz])=>[-1,1].flatMap(i=>[-1,1].map(k=>p[2]-o.tinggi(cx+i,cz+k)))));if(t>.06)tambah(new THREE.BoxGeometry(w*2-.04,t+.1,d*2-.04),batu,0,-(t+.1)/2-.01,0)}
  if(p[0]==='lentera'&&!m){const l=new THREE.PointLight('#ffb050',4,7);l.position.y=1.6;g.add(l)}
  if(p[0]==='atap'){tambah(new THREE.ConeGeometry(1.78,.88,4).rotateY(P/2),atap,0,.5,0);tambah(new THREE.SphereGeometry(.11,10,8),kayu,0,.98,0)}
  return g}
 function badan(b:typeof benda[0]){b.c.forEach(c=>o.fisika.removeCollider(c,false));const a=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,b.p[4]*P,0));
  b.c=kotak(b.p).map(([w,h,d,x,y,z,m=0])=>{const v=new THREE.Vector3(x,y,z).applyQuaternion(a),q=a.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(m,0,0)));
   return o.fisika.createCollider(RAPIER.ColliderDesc.cuboid(w/2,h/2,d/2).setTranslation(b.p[1]+v.x,b.p[2]+v.y,b.p[3]+v.z).setRotation(q))})}
 function wujud(p:Bagian){const b={p,g:bentuk(p),c:[] as RAPIER.Collider[]};induk.add(b.g);badan(b);benda.push(b)}
 const dekatRakit=(x:number,z:number)=>Math.max(Math.abs(x-o.raft.x),Math.abs(z-o.raft.z));
 function sah(p:Bagian,l:Bagian[]):boolean{const[j,x,y,z]=p;
  if(j==='fondasi'||j==='pagar'||j==='kandang'||LUAR[j])return true;
  if(j==='raft'){const lihat=new Set<Bagian>(),antre=l.filter(a=>a[0]==='raft'&&dekatRakit(a[1],a[3])<2.7);antre.forEach(a=>lihat.add(a));
   for(const a of antre)for(const b of l)if(b[0]==='raft'&&!lihat.has(b)&&Math.abs(Math.abs(a[1]-b[1])+Math.abs(a[3]-b[3])-2)<.1){lihat.add(b);antre.push(b)}return lihat.has(p)}
  if(j==='lantai'||j==='atap')return l.some(a=>dasar(a[0])&&sama(a,x,z,y-H))&&l.some(a=>{if(!tembok(a[0])||Math.abs(a[2]-y+H)>.1)return false;const[ex,ez]=tepi(a);return Math.abs(Math.hypot(ex-x,ez-z)-1)<.1});
  if(PERABOT[j])return l.some(a=>dasar(a[0])&&Math.abs(a[1]-x)<=1&&Math.abs(a[3]-z)<=1&&Math.abs(a[2]-y)<.1);
  return l.some(a=>dasar(a[0])&&sama(a,x,z,y))}
 let pilih='',rot=0,calon:Bagian|null=null,alasan='',kunci='',bayang:THREE.Group|undefined,incar:typeof benda[0]|undefined,debuT=0;
 const debu=new THREE.Points(new THREE.BufferGeometry().setFromPoints(Array.from({length:40},()=>new THREE.Vector3().randomDirection())),new THREE.PointsMaterial({color:'#e8d2a0',size:.09,transparent:true,depthWrite:false}));debu.visible=false;o.scene.add(debu);
 const efek=(p:Bagian)=>{debu.position.set(p[1],p[2]+.3,p[3]);debuT=.7;o.suara();dispatchEvent(new Event('fs-simpan'))};
 function hitung():[Bagian,string]{const t=o.pos(),jauh=BESAR.includes(pilih)?4.2:(pilih==='atap'||pilih==='lantai')?3.8:2.6,x=t.x-Math.sin(o.yaw())*jauh,z=t.z-Math.cos(o.yaw())*jauh,kaki=t.y-.9,l=o.data();
  let p:Bagian=[pilih,x,kaki,z,rot,0],salah='';
  if(LUAR[pilih]){const[nx,nz]=ukuran(pilih,rot),g=nx%2?0:1,h=nz%2?0:1,alasnya=l.filter(a=>a[0]==='fondasi'||a[0]==='lantai');
   const dkt=[...alasnya].sort((a,b)=>Math.hypot(a[1]-x,a[3]-z)-Math.hypot(b[1]-x,b[3]-z))[0],j=dkt&&Math.hypot(dkt[1]-x,dkt[3]-z)<8?dkt:undefined,ax=j?j[1]:0,az=j?j[3]:0;
   p[1]=ax+g+2*Math.round((x-ax-g)/2);p[3]=az+h+2*Math.round((z-az-h)/2);
   const sel=petak(p[1],p[3],nx,nz),ada=sel.map(([cx,cz])=>alasnya.filter(a=>Math.hypot(a[1]-cx,a[3]-cz)<.1).sort((a,b)=>Math.abs(a[2]-kaki)-Math.abs(b[2]-kaki))[0]).filter(Boolean);
   const s=sel.flatMap(([cx,cz])=>[-1,0,1].flatMap(i=>[-1,0,1].map(k=>o.tinggi(cx+i,cz+k)))),atas=Math.max(...s),bawah=Math.min(...s);
   if(ada.length){p[2]=Math.max(...ada.map(a=>a[2]));if(ada.length<sel.length)salah=`Butuh ${sel.length} kotak pondasi (baru ${ada.length})`;else if(p[2]-Math.min(...ada.map(a=>a[2]))>.05)salah='Pondasi harus sama tinggi'}
   else{p[2]=atas;if(bawah<.5)salah='Terlalu dekat air';else if(nx*nz>1&&atas-bawah>.6)salah='Tanah terlalu miring'}
   if(pilih==='jembatan'){if(!ada.length)p[2]=Math.max(.9,atas+.1);salah=''}
   if(!salah&&l.some(a=>{if(!(LUAR[a[0]]||a[0]==='kandang')||Math.abs(a[2]-p[2])>1)return false;const[mx,mz]=ukuran(a[0],a[4]);return Math.abs(a[1]-p[1])<nx+mx-.1&&Math.abs(a[3]-p[3])<nz+mz-.1}))salah='Tempat sudah terisi';
   if(!salah&&BESAR.includes(pilih)&&o.fisika.intersectionWithShape({x:p[1],y:p[2]+1.4,z:p[3]},{x:0,y:0,z:0,w:1},new RAPIER.Cuboid(nx-.15,.6,nz-.15)))salah='Terhalang benda'}
  else if(pilih==='pagar'||pilih==='kandang'){p[1]=2*Math.round(x/2);p[3]=2*Math.round(z/2);const[ex,ez]=pilih==='pagar'?tepi(p):[p[1],p[3]];p[2]=o.tinggi(ex,ez);if(p[2]<.5)salah='Terlalu dekat air'}
  else if(pilih==='fondasi'){const a=l.filter(a=>(a[0]==='fondasi'||a[0]==='raft')&&Math.hypot(a[1]-x,a[3]-z)<3.2).sort((a,b)=>Math.hypot(a[1]-x,a[3]-z)-Math.hypot(b[1]-x,b[3]-z))[0];
   p[1]=a?a[1]+2*Math.round((x-a[1])/2):2*Math.round(x/2);p[3]=a?a[3]+2*Math.round((z-a[3])/2):2*Math.round(z/2);
   const s=[[0,0],[-1,-1],[1,-1],[-1,1],[1,1]].map(([i,k])=>o.tinggi(p[1]+i,p[3]+k)),atas=Math.max(...s);p[2]=a?(atas<=a[2]+.05?a[2]:Math.min(atas+.05,a[2]+.45)):atas+.05;
   if(Math.min(...s)<.2)salah='Terlalu dekat air';else if(atas>p[2]+.05||p[2]-Math.min(...s)>2.2)salah='Tanah terlalu miring';else if(dekatRakit(p[1],p[3])<2.5)salah='Menimpa rakit'}
  else if(pilih==='raft'){const a=l.filter(a=>a[0]==='raft').sort((a,b)=>Math.hypot(a[1]-x,a[3]-z)-Math.hypot(b[1]-x,b[3]-z))[0];
   const s=(d:number)=>Math.abs(d)<1.6?(d<0?-.6:.6):Math.sign(d)*(2.6+2*Math.round(Math.max(0,Math.abs(d)-2.6)/2));
   if(a&&Math.hypot(a[1]-x,a[3]-z)<3){p[1]=a[1]+2*Math.round((x-a[1])/2);p[3]=a[3]+2*Math.round((z-a[3])/2)}else{p[1]=o.raft.x+s(x-o.raft.x);p[3]=o.raft.z+s(z-o.raft.z)}
   p[2]=o.raft.y+.2;if(dekatRakit(p[1],p[3])<2.5||!sah(p,[...l,p]))salah='Harus menempel rakit';else if(o.tinggi(p[1],p[3])>p[2]-.1)salah='Tanah terlalu tinggi'}
  else{const atas=pilih==='lantai'||pilih==='atap'?H:0,nilai=(a:Bagian)=>Math.hypot(a[1]-x,a[3]-z)+Math.abs(a[2]-kaki)*.6;
   const a=l.filter(a=>dasar(a[0])).sort((a,b)=>nilai(a)-nilai(b))[0];
   if(!a||Math.hypot(a[1]-x,a[3]-z)>(atas?3.8:3))salah='Butuh fondasi atau lantai';else{p[2]=a[2]+atas;
    if(PERABOT[pilih]){const jepit=(v:number,c:number)=>c+Math.max(-.7,Math.min(.7,Math.round((v-c)*4)/4));p[1]=jepit(x,a[1]);p[3]=jepit(z,a[3])}else{p[1]=a[1];p[3]=a[3]}
    if(!sah(p,l))salah=atas?'Butuh dinding penopang di bawahnya':'Butuh fondasi atau lantai'}}
  const slot=(a:Bagian)=>{if(Math.abs(a[2]-p[2])>.1)return false;if(tembok(p[0])||p[0]==='pagar'){const[i,k]=tepi(a),[m,n]=tepi(p);return(tembok(a[0])||a[0]==='pagar')&&Math.hypot(i-m,k-n)<.1}
   if(PERABOT[p[0]]&&PERABOT[a[0]])return p[0]!=='karpet'&&a[0]!=='karpet'&&Math.hypot(a[1]-p[1],a[3]-p[3])<.72;
   const gol=(j:string)=>PERABOT[j]?'perabot':dasar(j)||j==='atap'?'alas':j;return gol(a[0])===gol(p[0])&&Math.hypot(a[1]-p[1],a[3]-p[3])<1.9};
  if(!salah&&l.some(slot))salah='Tempat sudah terisi';
  if(!salah&&(pilih==='fondasi'||pilih==='raft')&&o.fisika.intersectionWithShape({x:p[1],y:p[2]+.65,z:p[3]},{x:0,y:0,z:0,w:1},new RAPIER.Cuboid(.85,.4,.85)))salah='Terhalang benda';
  if(!salah&&pilih!=='fondasi'&&pilih!=='raft'){const g=bentuk(p,hijau);g.updateMatrixWorld(true);const k=new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(t.x,t.y,t.z),new THREE.Vector3(.5,1.6,.5));
   if((tembok(pilih)||BESAR.includes(pilih))&&g.children.some(c=>new THREE.Box3().setFromObject(c).intersectsBox(k)))salah='Kamu menghalangi';g.children.forEach(c=>(c as THREE.Mesh).geometry.dispose())}
  const kurang=Object.entries(J[pilih][1]).filter(([k,n])=>(o.isi()[k]||0)<n).map(([k,n])=>`${nama[k]} ${n-(o.isi()[k]||0)}`);
  if(kurang.length)salah='Bahan kurang: '+kurang.join(', ');
  return[p,salah]}
 // antarmuka
 const hud=document.getElementById('hud')!,css=document.createElement('style');
 css.textContent=`.gelap{background:#08202aee;border:1px solid #f29a2e;border-radius:10px;pointer-events:auto}#mb{position:fixed;top:48px;bottom:70px;left:50%;transform:translateX(-50%);width:min(700px,92vw);display:none;grid-template-columns:repeat(3,1fr);gap:6px;padding:8px;overflow:auto;z-index:2}#mb button{font-size:12px;padding:4px}#mb svg{width:24px;height:24px;fill:#f29a2e;display:block;margin:auto}
 #kb{position:fixed;left:50%;transform:translateX(-50%);bottom:8px;display:none;gap:8px;padding:8px;z-index:2}#kb button{min-width:72px;min-height:48px}#kb button:disabled{opacity:.45}#sb{position:fixed;left:50%;transform:translateX(-50%);bottom:78px;text-shadow:0 1px 3px #000;white-space:nowrap}#pt,#dk{position:fixed;right:20px;bottom:165px;min-height:48px;pointer-events:auto;display:none}#bangkitKursi{position:fixed;left:50%;bottom:74px;transform:translateX(-50%);z-index:3;pointer-events:auto;min-height:44px;padding:6px 28px;display:none}`;document.head.append(css);
 const el=(id:string,tag='div',cls='')=>{const e=document.createElement(tag);e.id=id;e.className=cls;hud.append(e);return e};
 const menu=el('mb','div','gelap'),bar=el('kb','div','gelap'),status=el('sb'),pt=el('pt','button') as HTMLButtonElement,dk=el('dk','button') as HTMLButtonElement,bk=el('bangkitKursi','button') as HTMLButtonElement;dk.textContent='Duduk di Kursi';bk.textContent='Bangun';
 const tom=(h:string,f:()=>void,ke:Element)=>{const b=document.createElement('button');b.innerHTML=h;b.onclick=f;ke.append(b);return b};
 function keluar(){pilih='';bayang?.removeFromParent();bayang=undefined;kunci='';tandai();menu.style.display=bar.style.display='none';status.textContent='';document.body.classList.remove('bgn')}
 function tandai(b?:typeof benda[0]){if(incar===b)return;if(incar){induk.remove(incar.g);induk.add(incar.g=bentuk(incar.p))}incar=b;if(b){induk.remove(b.g);induk.add(b.g=bentuk(b.p,merah))}}
 function mulai(j:string){keluar();pilih=j;bar.style.display='flex';utama.textContent=j==='bongkar'?'Bongkar':'Pasang';putar.hidden=j==='bongkar';document.body.classList.add('bgn')}
 function aksi(){if(!pilih)return;
  if(pilih==='bongkar'){if(!incar)return;const p=incar.p,l=o.data(),sisa=l.filter(a=>a!==p);if(!sisa.every(a=>sah(a,sisa)))return;
   incar.c.forEach(c=>o.fisika.removeCollider(c,false));incar.g.removeFromParent();benda.splice(benda.indexOf(incar),1);incar=undefined;l.splice(l.indexOf(p),1);
   for(const[k,n]of Object.entries(J[p[0]][1]))o.ubah(k,Math.floor(n/2));efek(p);return}
  const[p,s]=hitung();if(s)return;o.data().push(p);wujud(p);for(const[k,n]of Object.entries(J[pilih][1]))o.ubah(k,-n);efek(p);kunci='';bayang?.removeFromParent();bayang=undefined}
 const putar=tom('Putar',()=>rot=(rot+1)%4,bar),utama=tom('Pasang',aksi,bar);tom('Ganti',()=>{isiMenu();menu.style.display='grid';bar.style.display='none'},bar);tom('Batal',keluar,bar);
 const buka=document.createElement('button');buka.textContent='Bangun';document.getElementById('atas')!.prepend(buka);
 for(const[k,[n,b,i]]of Object.entries(PERABOT))J[k]=[n,b,i];
 for(const[k,[n,b,i]]of Object.entries({...LUAR,lentera:GANTUNG}))J[k]=[n,b,i];
 const KAT:[string,RegExp][]=[['Fondasi',/^(fondasi|lantai|raft)$/],['Dinding',/^dinding$/],['Atap',/^atap/],['Pintu',/^pintu/],['Jendela',/^jendela/],['Tangga',/^tangga/],['Perabot',/^(meja|kursi|rak|lemari|karpet|lentera)|^(dapur|sumur)/],['Kebun & Ternak',/^(greenhouse|kandangbesar|kandang|pagar)$/],['Lainnya',/./]];
 let kat='Semua';const kelompok=(k:string)=>KAT.find(c=>c[1].test(k))![0];
 function isiMenu(){menu.innerHTML='';const kepala=document.createElement('header');menu.append(kepala);kepala.innerHTML='<h3>Bangun</h3>';tom('Tutup',()=>{if(pilih){menu.style.display='none';bar.style.display='flex'}else keluar()},kepala);
  const nav=document.createElement('nav');menu.append(nav);for(const c of ['Semua',...KAT.map(c=>c[0]).filter(c=>Object.keys(J).some(k=>kelompok(k)===c))])tom(c,()=>{kat=c;isiMenu()},nav).className=c===kat?'on':'';
  for(const[k,[n,bb,i]]of Object.entries(J))if(kat==='Semua'||kelompok(k)===kat)tom(`<svg viewBox="0 0 24 24"><path d="${i}"/></svg><b>${n}</b><small>${Object.entries(bb).map(([a,v])=>`<i class="${(o.isi()[a]||0)<v?'kurang':''}">${nama[a]} ${o.isi()[a]||0}/${v}</i>`).join(' ')}</small>`,()=>mulai(k),menu);
  tom('<b>Bongkar</b><small>Separuh bahan kembali</small>',()=>mulai('bongkar'),menu)}
 buka.onclick=()=>{if(menu.style.display==='grid'){if(pilih){menu.style.display='none';bar.style.display='flex'}else keluar();return}isiMenu();menu.style.display='grid';if(pilih)bar.style.display='none'};
 let pintu:typeof benda[0]|undefined,kursi:typeof benda[0]|undefined,dudukKursi=false,daratKursi={x:0,y:0,z:0},bangkitSisa=0;
 dk.onclick=()=>{if(!kursi||tumpang.p)return;const q=o.pos(),k=kursi.p,a=k[4]*P;daratKursi={x:q.x,y:q.y,z:q.z};
  tumpang.darat={...daratKursi};tumpang.p={x:k[1]+Math.sin(a)*.05,y:k[2]+.48,z:k[3]+Math.cos(a)*.05};
  dudukKursi=true;document.body.classList.add('duduk');dk.style.display='none';bk.style.display='block';o.suara()};
 bk.onclick=()=>{dudukKursi=false;document.body.classList.remove('duduk');bk.style.display='none';
  const pindah=(o as any).pindah as ((p:{x:number,y:number,z:number})=>void)|undefined;
  if(pindah){pindah({...daratKursi});tumpang.p=tumpang.darat=null}else{tumpang.p={...daratKursi};bangkitSisa=3}};
 pt.onclick=()=>{if(!pintu)return;pintu.p[5]=pintu.p[5]?0:1;induk.remove(pintu.g);induk.add(pintu.g=bentuk(pintu.p));badan(pintu);o.suara();dispatchEvent(new Event('fs-simpan'))};
 addEventListener('keydown',e=>{if(hud.style.display==='none'||hud.style.visibility==='hidden')return;if(e.code==='KeyR')rot=(rot+1)%4;if(e.code==='Enter')aksi();if(e.code==='KeyF')pt.click()});
 const ray=new THREE.Raycaster();
 return{keluar,uji:{mulai,aksi,hitung,buka:()=>pt.click(),putar:(r:number)=>rot=r},
  muat(){keluar();dudukKursi=false;document.body.classList.remove('duduk');bk.style.display='none';benda.splice(0).forEach(b=>{b.c.forEach(c=>o.fisika.removeCollider(c,false));b.g.removeFromParent()});o.data().forEach(wujud)},
  tick(dt:number){const t=o.pos();if((debuT-=dt)>0){debu.scale.setScalar(1.8-debuT*1.6);debu.material.opacity=debuT}debu.visible=debuT>0;
   if(bangkitSisa>0&&--bangkitSisa===0)tumpang.p=tumpang.darat=null;
   pintu=benda.find(b=>{if(b.p[0]!=='pintu')return false;const[x,z]=tepi(b.p);return Math.hypot(x-t.x,z-t.z)<1.8&&Math.abs(t.y-.9-b.p[2])<1.2});
   pt.style.display=pintu&&!pilih&&!tumpang.p?'block':'none';if(pintu)pt.textContent=(pintu.p[5]?'Tutup':'Buka')+' Pintu';
   kursi=benda.filter(b=>b.p[0]==='kursi'&&Math.abs(t.y-.9-b.p[2])<1.2).sort((a,b)=>Math.hypot(a.p[1]-t.x,a.p[3]-t.z)-Math.hypot(b.p[1]-t.x,b.p[3]-t.z))[0];
   const konteks=document.getElementById('konteks');if(konteks&&dk.parentElement!==konteks)konteks.append(dk);
   dk.style.display=kursi&&!pilih&&!tumpang.p&&Math.hypot(kursi.p[1]-t.x,kursi.p[3]-t.z)<1.7?'block':'none';
   if(pilih==='bongkar'){ray.setFromCamera(new THREE.Vector2(),o.cam);ray.far=18;const h=ray.intersectObjects(induk.children,true)[0];tandai(h&&benda.find(b=>b.g===h.object.parent));
    const sisa=o.data().filter(a=>a!==incar?.p);status.textContent=!incar?'Arahkan tengah layar ke bangunan':sisa.every(a=>sah(a,sisa))?'Bongkar '+J[incar.p[0]][0]:'Masih menopang bagian lain'}
   else if(pilih){[calon,alasan]=hitung();const k=calon.join()+!!alasan;if(k!==kunci){kunci=k;bayang?.removeFromParent();bayang=bentuk(calon,alasan?merah:hijau);o.scene.add(bayang)}
    status.textContent=alasan||J[pilih][0]+' siap dipasang · Pasang lagi atau Ganti bagian';utama.toggleAttribute('disabled',!!alasan)}}}}
