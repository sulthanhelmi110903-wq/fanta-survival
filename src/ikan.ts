import * as THREE from 'three';
import {legendaris} from './gerak';
// Zona: P pantai, D dermaga, L laut dalam, B dari perahu. Alat: p pancing, j jaring.
// kunci,nama,zona,alat,peluang,cmMin,cmMax,kgMax,harga jual ukuran sedang,warna,bentuk
type S=[string,string,string,string,number,number,number,number,number,string,string];
export const SPESIES:S[]=[
['teri','Teri','PD','j',20,4,14,.03,2,'#cfd8dc','ikan'],['sarden','Sarden','PDL','pj',18,10,25,.2,4,'#7fb2d8','ikan'],
['kembung','Kembung','DPL','pj',16,12,32,.4,6,'#5d93a8','ikan'],['selar','Selar','DP','pj',14,12,35,.6,6,'#b9c99a','ikan'],
['tongkol','Tongkol','DLB','p',11,25,65,5,14,'#3d6480','ikan'],['cakalang','Cakalang','LB','p',10,35,100,18,24,'#35506e','ikan'],
['kakap','Kakap Merah','DLB','p',9,20,100,15,30,'#c8503c','ikan'],['kerapu','Kerapu','PDB','p',7,20,120,30,36,'#8a6a45','gemuk'],
['kuwe','Kuwe','PDLB','p',8,20,170,60,30,'#c9cfae','gemuk'],['tenggiri','Tenggiri','LB','p',7,45,200,45,48,'#7f9aa8','panjang'],
['barakuda','Barakuda','LB','p',5,40,190,40,42,'#8d9c94','panjang'],['tuna','Tuna Sirip Kuning','LB','p',3,60,230,200,110,'#2f5f95','tuna'],
['marlin','Marlin','B','p',1.2,150,450,700,320,'#27477a','marlin'],['hiu','Hiu Karang','LB','p',2,60,250,120,90,'#6f7d86','hiu'],
['pari','Pari','PLB','pj',3,30,220,90,55,'#6b6352','pari'],['cumi','Cumi-cumi','DLB','pj',9,10,60,2,12,'#d99a9a','cumi'],
['gurita','Gurita','PD','pj',4,20,130,15,28,'#a8536a','gurita'],['kepiting','Kepiting','PD','j',8,6,25,2,16,'#b4562e','kepiting'],
['lobster','Lobster','DB','pj',3,15,60,5,55,'#8c2f2a','lobster'],['udang','Udang','PD','j',15,4,30,.25,8,'#e79a7a','lobster'],
['kerang','Kerang','PD','j',10,3,30,3,5,'#d8c3a0','kerang'],
['bandeng','Bandeng','PD','pj',9,15,90,8,16,'#c3d2d6','ikan'],
['baronang','Baronang','PD','pj',8,10,45,2,18,'#8f9a4c','gemuk'],
['belanak','Belanak','PD','j',9,10,60,3,9,'#aeb9b4','ikan'],
['kakatua','Ikan Kakatua','PDL','p',5,15,90,20,28,'#2fa7a0','gemuk'],
['ekor_kuning','Ekor Kuning','LB','pj',9,15,45,2,14,'#d9b93a','ikan'],
['bawal','Bawal Laut','DLB','p',7,12,70,7,26,'#d5d9de','gemuk'],
['layur','Layur','LB','p',7,40,150,4,20,'#dfe6ea','panjang'],
['cendro','Cendro','PLB','p',6,30,130,5,17,'#6fa6a0','panjang'],
['lemadang','Lemadang','B','p',4,50,200,35,60,'#57a86a','tuna'],
['layaran','Ikan Layaran','B','p',1.5,120,340,100,200,'#35549a','marlin'],
['sebelah','Ikan Sebelah','PD','pj',6,10,80,8,15,'#9a825c','pari'],
['lepu','Lepu Batu','PD','p',4,10,40,2,22,'#7d4f43','gemuk'],
['buntal','Buntal','PD','pj',5,8,60,5,6,'#b7a56a','gemuk'],
['kepiting_bakau','Kepiting Bakau','PD','j',8,8,28,3,34,'#4f6b3a','kepiting'],
['rajungan','Rajungan','PDL','j',8,7,20,1,28,'#3f79a8','kepiting'],
['kepiting_batu','Kepiting Batu','PD','j',7,5,20,1.5,12,'#6d5a4c','kepiting'],
['kelomang','Kelomang','P','j',7,2,12,.3,3,'#c9874f','kepiting'],
['udang_windu','Udang Windu','DL','j',6,8,33,.3,22,'#4a5a48','udang'],
['udang_vaname','Udang Vaname','PD','j',9,6,23,.1,12,'#c9d0c6','udang'],
['udang_mantis','Udang Mantis','P','pj',3,5,35,.4,40,'#4f9a5a','udang'],
['rebon','Udang Rebon','PD','j',12,1,3,.01,1,'#eeb4a4','udang'],
['sotong','Sotong','DLB','pj',6,8,50,4,18,'#a88a6e','sotong'],
['gurita_karang','Gurita Karang','PDL','pj',4,15,80,5,26,'#b86a45','gurita'],
['lobster_mutiara','Lobster Mutiara','DB','pj',2,18,55,4,80,'#2e6f68','lobster'],
['lobster_pasir','Lobster Pasir','PD','pj',3,12,40,1.5,45,'#8a7a50','lobster'],
['tiram','Tiram','PD','j',7,4,20,.6,10,'#9b9a92','kerang'],
['abalon','Abalon','DL','j',3,4,18,.5,60,'#6f8a7c','kerang'],
['kerang_hijau','Kerang Hijau','D','j',9,3,12,.1,4,'#2f7a4e','kerang'],
['kerang_darah','Kerang Darah','P','j',9,2,7,.1,4,'#b0705e','kerang'],
['simping','Kerang Simping','P','j',6,3,13,.2,8,'#e3b08a','kerang'],
['keong_macan','Keong Macan','P','j',5,3,9,.1,9,'#c99a52','kerang'],
['teripang_pasir','Teripang Pasir','PL','j',4,10,40,1.5,48,'#b9aa8a','teripang'],
['teripang_nanas','Teripang Nanas','LB','j',2,20,70,4,75,'#9a4f3f','teripang'],
['bulu_babi','Bulu Babi','PD','j',6,4,20,.5,7,'#2a2433','bulubabi'],
['bintang_biru','Bintang Laut Biru','PD','j',5,10,35,.6,6,'#2f6fd0','bintang'],
['bintang_bantal','Bintang Laut Bantal','PL','j',3,10,30,1.5,9,'#d0763f','bintang'],
['ubur','Ubur-ubur','PDLB','j',6,5,60,8,5,'#b9c6ee','ubur'],
['kuda_laut','Kuda Laut','PD','j',2,4,30,.1,30,'#d6a23c','kudalaut'],
['ular_laut','Ular Laut Belang','PDL','pj',3,40,150,2,35,'#22324a','ular'],
['belut_moray','Belut Moray','PL','p',3,40,250,25,32,'#7c7a3a','ular'],
['penyu_hijau','Penyu Hijau','PLB','pj',1.5,30,140,160,0,'#587048','penyu'],
['penyu_sisik','Penyu Sisik','PLB','pj',1,30,100,80,0,'#8a5a2e','penyu'],
['penyu_lekang','Penyu Lekang','LB','pj',1,30,75,45,0,'#6f7a58','penyu'],
['pari_manta','Pari Manta','LB','pj',.6,150,600,1500,0,'#232b35','pari'],
['kima','Kima Raksasa','PD','j',.8,15,120,200,0,'#4f8a8a','kerang']];
// dilindungi: harga 0, tidak masuk tas, dilepas kembali
export const UKURAN:[string,string,number][]=[['_k','Kecil',.5],['','Sedang',1],['_b','Besar',2.2],['_r','Raksasa',5]];
// urutan kecil -> raksasa, supaya memasak memakai ikan terkecil dulu
export const BARANG_IKAN=UKURAN.flatMap(([a,u,f])=>SPESIES.filter(s=>s[8]>0).map(s=>({bentuk:s[10],jenis:['ikan','gemuk','panjang','tuna','marlin','hiu','pari','kudalaut'].includes(s[10])||s[0]==='belut_moray'?'ikan':'hasil',langka:s[4]<=4||a==='_r'?'Langka':s[4]<=8||a==='_b'?'Jarang':'Umum',kunci:s[0]+a,nama:a?`${s[1]} ${u}`:s[1],warna:s[9],jual:Math.max(1,Math.round(s[8]*f)),kg:Math.max(.05,+(s[7]*[.03,.12,.4,.8][UKURAN.findIndex(x=>x[0]===a)]).toFixed(2))})));
export const KUNCI_IKAN=new Set(BARANG_IKAN.map(b=>b.kunci));
export function tangkap(zona:string,alat:'p'|'j'){
  const ada=SPESIES.filter(s=>s[2].includes(zona)&&s[3].includes(alat));let r=Math.random()*ada.reduce((a,s)=>a+s[4],0);
  const s=ada.find(x=>(r-=x[4])<0)??ada[0],t=Math.random()**2.4,i=t<.2?0:t<.55?1:t<.85?2:3,cm=Math.round(s[5]+(s[6]-s[5])*t),kg=s[7]*(cm/s[6])**3;
  const langka=s[4]<=3||i===3?'Langka':s[4]<=8||i===2?'Jarang':'Umum',[akhir,u,f]=UKURAN[i];
  const data={ikon:s[0],bentuk:s[10],warna:s[9],nama:`${s[1]} ${u}`,cm,kg,legendaris:!!s[8]&&legendaris(i,s[4],kg),dilepas:!s[8]};
  if(!s[8])return{data,kunci:'',teks:`${s[1]} · ${cm} cm · satwa dilindungi, dilepas kembali ke laut`};
  return{data,kunci:s[0]+akhir,teks:`${s[1]} ${u} · ${cm} cm · ${kg<1?Math.round(kg*1000)+' g':kg.toFixed(1).replace('.',',')+' kg'} · ${langka} · jual ${Math.max(1,Math.round(s[8]*f))} koin`};
}
export function zonaPancing(q:{x:number,z:number},tinggi:(x:number,z:number)=>number,dermaga:number,perahu:boolean){
  if(perahu)return'B';if(Math.abs(q.x-12)<4&&q.z>dermaga-2&&q.z<dermaga+18)return'D';return tinggi(q.x,q.z)<-1.6?'L':'P';
}

// Ikan yang terlihat berenang di sekitar pemain.
const bola=new THREE.SphereGeometry(.5,10,8),kerucut=new THREE.ConeGeometry(.5,1,6);
const bahan=new Map<string,THREE.MeshStandardMaterial>();
function cat(w:string,redup=1){const k=w+redup;let m=bahan.get(k);if(!m){m=new THREE.MeshStandardMaterial({color:w,roughness:.45,metalness:.15,transparent:true,opacity:.7,depthWrite:false});m.color.multiplyScalar(redup);bahan.set(k,m)}return m}
function bentuk(j:string,w:string){
  const g=new THREE.Group(),m=cat(w),gelap=cat(w,.6);
  const t=(geo:THREE.BufferGeometry,sx:number,sy:number,sz:number,x=0,y=0,z=0,mt=m)=>{const s=new THREE.Mesh(geo,mt);s.scale.set(sx,sy,sz);s.position.set(x,y,z);g.add(s);return s};
  // panjang badan 1 satuan, kepala ke +z
  if(j==='pari'){t(bola,1.1,.08,.7);t(kerucut,.03,.8,.03,0,0,-.7).rotation.x=-Math.PI/2}
  else if(j==='kepiting'){t(bola,.9,.3,.6);for(const x of[-1,1]){t(bola,.28,.2,.3,x*.45,0,.4);for(const z of[-.2,0,.2])t(bola,.45,.05,.07,x*.55,-.05,z,gelap)}}
  else if(j==='bintang'){for(let i=0;i<5;i++){const a=i*1.2566;t(bola,.2,.1,.62,Math.sin(a)*.28,0,Math.cos(a)*.28).rotation.y=a}}
  else if(j==='bulubabi'){t(bola,.5,.4,.5);for(let i=0;i<14;i++){const a=i*.9,e=(i%4)*.4-.3,d=new THREE.Vector3(Math.sin(a)*Math.cos(e),Math.abs(Math.sin(e))+.15,Math.cos(a)*Math.cos(e)).normalize();t(kerucut,.04,.6,.04,d.x*.4,d.y*.4,d.z*.4,gelap).quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d)}}
  else if(j==='teripang'){t(bola,.35,.25,1);for(let i=0;i<8;i++)t(bola,.07,.07,.07,(i%2?.1:-.1),.1,i*.1-.35,gelap)}
  else if(j==='ubur'){t(bola,.8,.45,.8);for(let i=0;i<6;i++)t(kerucut,.05,.7,.05,Math.sin(i)*.22,-.42,Math.cos(i)*.22,gelap).rotation.x=Math.PI}
  else if(j==='ular'){for(let i=0;i<12;i++)t(bola,.09,.09,.13,Math.sin(i*.9)*.09,0,.5-i*.09,i%2?gelap:cat('#e8e4d4'))}
  else if(j==='kudalaut'){for(let i=0;i<9;i++){const r=.16-i*.013;t(bola,r,r*1.3,r,0,.35-i*.09,i>5?(i-5)*.07:0)}t(kerucut,.07,.25,.07,0,.38,.16,gelap).rotation.x=Math.PI/2}
  else if(j==='penyu'){t(bola,.75,.3,.85);t(bola,.24,.18,.3,0,0,.5,gelap);for(const x of[-1,1])for(const z of[.22,-.3])t(bola,.45,.05,.18,x*.42,-.04,z,gelap).rotation.y=x*(z>0?-.5:.6)}
  else if(j==='sotong'){t(bola,.5,.22,.75,0,0,.05);t(bola,.68,.03,.7,0,0,.05,gelap);for(const x of[-.12,-.04,.04,.12])t(kerucut,.05,.35,.05,x,0,-.45,gelap).rotation.x=-Math.PI/2}
  else if(j==='kerang')t(bola,.9,.35,.75);
  else if(j==='gurita'){t(bola,.45,.4,.5,0,0,.2);for(let i=0;i<6;i++){const s=t(kerucut,.1,.65,.1,(i-2.5)*.11,-.05,-.3,gelap);s.rotation.x=-Math.PI/2;s.rotation.z=(i-2.5)*.22}}
  else if(j==='cumi'){t(kerucut,.3,.7,.22,0,0,.1).rotation.x=Math.PI/2;for(const x of[-.07,0,.07])t(kerucut,.04,.45,.04,x,0,-.45,gelap).rotation.x=-Math.PI/2}
  else{const tb=j==='panjang'||j==='marlin'?.16:j==='gemuk'?.42:j==='lobster'||j==='udang'?.18:.28;
    t(bola,tb*.6,tb,.8);const ekor=t(kerucut,.04,.22,tb*1.3,0,0,-.46,gelap);ekor.rotation.x=Math.PI/2;g.userData.ekor=ekor;
    for(const x of[-1,1])t(bola,.035,.035,.035,x*tb*.24,tb*.15,.28,cat('#111111'));
    if(j==='hiu'||j==='marlin'||j==='tuna')t(kerucut,.04,j==='tuna'?.16:.26,.2,0,tb*.6,0,gelap);
    if(j==='marlin')t(kerucut,.04,.45,.04,0,0,.6,gelap).rotation.x=Math.PI/2;
    if(j==='lobster')for(const x of[-1,1])t(bola,.12,.08,.25,x*.14,0,.45)}
  g.traverse(o=>o.renderOrder=3);return g;
}
export function pasangIkanRenang(scene:THREE.Scene,tinggi:(x:number,z:number)=>number){
  type F={g:THREE.Group,x:number,z:number,a:number,v:number,r:number,f:number,p:number,j:string,l?:number};const daftar:F[]=[];let waktu=0,cek=0;
  return(dt:number,q:{x:number,z:number})=>{waktu+=dt;
    // isi ulang sedikit demi sedikit di air sekitar pemain, buang yang terlalu jauh
    for(let i=daftar.length-1;i>=0;i--)if(Math.hypot(daftar[i].x-q.x,daftar[i].z-q.z)>48){scene.remove(daftar[i].g);daftar.splice(i,1)}
    cek-=dt;for(let n=0;n<4&&cek<0&&daftar.length<24;n++){if(n===3)cek=.15;const a=Math.random()*6.28,d=5+Math.random()*30,x=q.x+Math.cos(a)*d,z=q.z+Math.sin(a)*d,y=tinggi(x,z);
      if(y<-.35&&Math.abs(x)<130){const zona=y<-1.6?(Math.random()<.3?'B':'L'):'P',ada=SPESIES.filter(s=>s[2].includes(zona)),s=ada[Math.random()*ada.length|0];
        const cm=s[5]+(s[6]-s[5])*Math.random()**2,g=bentuk(s[10],s[9]);g.scale.setScalar(THREE.MathUtils.clamp(cm/70,.3,y<-1.6?4:1));scene.add(g);
        daftar.push({g,x,z,a:Math.random()*6.28,v:.4+Math.random()*.8,r:.5+Math.random(),f:Math.random()*6,p:s[5],j:s[10]})}}
    for(const f of daftar){const dasar=['kepiting','kerang','pari','gurita','lobster','udang','teripang','bulubabi','bintang'].includes(f.j),lari=Math.hypot(f.x-q.x,f.z-q.z)<3;
      f.a+=Math.sin(waktu*.4+f.f)*dt*.6;if(lari)f.a=Math.atan2(f.x-q.x,f.z-q.z);
      const v=['kerang','bulubabi','bintang'].includes(f.j)?0:dasar?f.v*.3:f.v*(lari?3:1),x=f.x+Math.sin(f.a)*v*dt,z=f.z+Math.cos(f.a)*v*dt;if(tinggi(x,z)<-.3){f.x=x;f.z=z}else f.a+=2.4;
      const y=tinggi(f.x,f.z);f.g.position.set(f.x,dasar&&y>-1.4?y+.08:Math.max(y+.15,-.05-.07*f.r+Math.sin(waktu*f.r+f.f)*.05),f.z);
      // sesekali ikan meloncat keluar air
      if(!dasar&&!f.l&&Math.random()<dt/45)f.l=1;if(f.l){f.l=Math.max(0,f.l-dt*1.3);f.g.position.y+=Math.sin(f.l*Math.PI)*.9;f.g.rotation.x=(.5-f.l)*1.6}else f.g.rotation.x=0;f.g.rotation.order='YXZ';f.g.rotation.y=f.a;
      const e=f.g.userData.ekor;if(e)e.rotation.z=Math.sin(waktu*7*f.v+f.f)*.35}
    if((import.meta as any).env.DEV)(window as any).__ikan=daftar;
  };
}
