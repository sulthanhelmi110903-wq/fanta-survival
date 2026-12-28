import {pasangAset} from './aset';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {clone as klonTulang} from 'three/examples/jsm/utils/SkeletonUtils.js';
import {ahli} from './ahli';
import {pasangRumahWarga} from './rumahwarga';
// Tahap 10: musim dan badai, musuh malam, warga, event harian, mode kreatif.
import * as THREE from 'three';
import {tumpang} from './tumpang';
import {sfx} from './sfx';
export const awalJagat=()=>({w:[{rep:0,q:0,tinggal:null as null|number[],hasil:0,hari:1},{rep:0,q:0,tinggal:null as null|number[],hasil:0,hari:1}],hadiah:0,malam:0});
const WARGA=[{n:'Bang Raga',peran:'Nelayan',x:18,z:52,hasil:'nila',warna:'#2f6d8a',q:[['kayu',8,'Jaring saya patah. Carikan kayu untuk gagangnya.'],['tali',3,'Badai kemarin memutus tambat perahu. Perlu tali.'],['nila',2,'Anak-anak desa lapar. Bawakan ikan.']]},
 {n:'Bu Sari',peran:'Petani',x:-6,z:46,hasil:'jagung',warna:'#8a5a2f',q:[['serat',8,'Saya mau menganyam keranjang benih. Perlu serat.'],['batu',6,'Pematang longsor. Bantu kumpulkan batu.'],['jagung',3,'Mari menanam bersama. Bawakan jagung untuk benih.']]}] as const;
const ACARA=[['Festival Panen','Ambil hadiah festival satu kali hari ini.'],['Pasar Keliling','Tukar hasil bumi dengan koin lebih tinggi.'],['Ikan Langka','Setiap ikan yang kamu dapat hari ini berbonus 25 koin.'],['Hujan Meteor','Malam ini pecahan meteor jatuh. Dekati untuk memungut.']];
const MUSIM=['Kemarau','Penghujan','Angin Barat'];
export function pasangJagat(o:any){
 const hud=document.getElementById('hud')!,el=(t:string,id:string)=>{const e=document.createElement(t);e.id=id;hud.append(e);return e};
 const css=document.createElement('style');css.textContent=`#jg{position:fixed;right:10px;top:120px;width:104px;min-height:34px;pointer-events:auto;z-index:3}#jc{position:fixed;left:50%;transform:translateX(-50%);top:84px;font-size:11px;background:#06141ac0;padding:3px 10px;border-radius:8px;white-space:nowrap}
#jp{position:fixed;inset:54px 14% 60px;display:none;overflow:auto;z-index:7;pointer-events:auto;background:#081a22f5;border:1px solid #c99752;border-radius:14px;padding:12px;font-size:13px}#jp button,#ja button{min-height:36px;margin:3px}#ja{position:fixed;left:176px;bottom:64px;display:flex;pointer-events:auto}#kilat{position:fixed;inset:0;background:#dfe9ff;opacity:0;pointer-events:none}`;document.head.append(css);
 const rumah=pasangRumahWarga(o);
 const tb=el('button','jg'),chip=el('div','jc'),aksiB=el('div','ja'),panel=el('div','jp'),kilat=el('div','kilat');tb.textContent='Desa';
 const tombol=(t:string,f:()=>void,ke:Element)=>{const b=document.createElement('button');b.textContent=t;b.onclick=f;ke.append(b);return b};
 const simpan=()=>dispatchEvent(new Event('fs-simpan')),S=()=>o.S(),J=()=>S().jagat,kreatif=()=>document.body.dataset.kreatif==='1';
 const jarak=(x:number,z:number)=>{const q=o.pos();return Math.hypot(q.x-x,q.z-z)};
 const bahan=(c:string,e='#000')=>new THREE.MeshStandardMaterial({color:c,emissive:e,roughness:.85});
 const bagian=(g:THREE.Group,geo:THREE.BufferGeometry,m:THREE.Material,x:number,y:number,z:number)=>{const q=new THREE.Mesh(geo,m);q.position.set(x,y,z);q.castShadow=true;g.add(q);return q};
 const labelNama=(w:typeof WARGA[number])=>{const c=document.createElement('canvas');c.width=512;c.height=128;const x=c.getContext('2d')!;
  x.fillStyle='rgba(6,20,26,.78)';x.beginPath();x.roundRect(56,14,400,100,26);x.fill();x.strokeStyle='#c99752';x.lineWidth=4;x.stroke();
  x.textAlign='center';x.fillStyle='#fff';x.font='700 46px sans-serif';x.fillText(w.n,256,64);x.fillStyle='#e8b23c';x.font='600 34px sans-serif';x.fillText(w.peran,256,104);
  const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthTest:false}));sp.name='label-nama';sp.scale.set(2,.5,1);sp.position.y=2.18;sp.renderOrder=20;return sp};
 const orang=WARGA.map(w=>{const g=new THREE.Group();bagian(g,new THREE.CapsuleGeometry(.26,.6,4,10),bahan(w.warna),0,.8,0);bagian(g,new THREE.SphereGeometry(.2,12,10),bahan('#c98d63'),0,1.5,0);bagian(g,new THREE.ConeGeometry(.42,.2,12),bahan('#c9a860'),0,1.72,0);g.add(labelNama(w));g.position.set(w.x,o.tinggi(w.x,w.z),w.z);o.scene.add(g);return g});
 // NPC: AnimationMixer klip asli, state Walk/Wave-Interact/Idle nyata (bukan pose diam)
 type NPC={mixer:THREE.AnimationMixer,klip:THREE.AnimationClip[],aksi?:THREE.AnimationAction,nama:string,x:number,z:number,tx:number,tz:number,jeda:number,sapa:number};
 const npc:(NPC|null)[]=[null,null];
 const mainKlip=(i:number,nama:string)=>{const n=npc[i];if(!n||n.nama===nama)return;const c=n.klip.find(a=>a.name===nama||a.name.endsWith('|'+nama));if(!c)return;const baru=n.mixer.clipAction(c);baru.reset().setLoop(THREE.LoopRepeat,Infinity).fadeIn(.22).play();if(n.aksi&&n.aksi!==baru)n.aksi.fadeOut(.22);n.aksi=baru;n.nama=nama};
 ['bang-raga','bu-sari'].forEach((n,i)=>new GLTFLoader().loadAsync(`/assets/characters/${n}.glb`).then(gl=>{const m=gl.scene,bb=new THREE.Box3().setFromObject(m),sz=bb.getSize(new THREE.Vector3());const k=1.72/(sz.y||1);m.scale.setScalar(k);m.position.y=-bb.min.y*k;m.traverse(c=>{c.castShadow=c.receiveShadow=true});orang[i].children.forEach(c=>{if(c.name!=='label-nama')c.visible=false});orang[i].add(m);
  npc[i]={mixer:new THREE.AnimationMixer(m),klip:gl.animations,nama:'',x:WARGA[i].x,z:WARGA[i].z,tx:WARGA[i].x,tz:WARGA[i].z,jeda:i*2,sapa:0};
  mainKlip(i,i?'Female_Idle':'Idle')}).catch(e=>console.error('NPC GLB gagal',n,e)));
 // kapal karam dan mulut gua di daratan utara
 const kayu=bahan('#4d3620'),batu=bahan('#6a675f');{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d')!;g.fillStyle='#8a867c';g.fillRect(0,0,128,128);for(let i=0;i<900;i++){g.fillStyle=Math.random()<.5?'#0003':'#fff2';g.fillRect(Math.random()*128,Math.random()*128,3,3)}const tx=new THREE.CanvasTexture(c);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.repeat.set(3,3);batu.map=tx;batu.bumpMap=tx;batu.bumpScale=2.5;batu.roughnessMap=tx;batu.roughness=1}const karam=new THREE.Group();karam.position.set(62,Math.max(0,o.tinggi(62,-105)),-105);karam.rotation.set(.1,.7,.32);o.scene.add(karam);
 for(let i=0;i<9;i++){const z=i-4,l=2.4-Math.abs(z)*.3;for(const s of[-1,1])bagian(karam,new THREE.BoxGeometry(.18,1.4,1),kayu,s*l,.7,z);bagian(karam,new THREE.BoxGeometry(l*2,.15,.9),kayu,0,.05,z)}bagian(karam,new THREE.CylinderGeometry(.14,.18,5,8),kayu,0,2.4,0);
 pasangAset('karam',karam,[[0,0,0,Math.PI/2]]);
 const gua=new THREE.Group();gua.position.set(4,o.tinggi(4,-170),-170);o.scene.add(gua);for(let i=0;i<22;i++){const a=Math.PI*(.15+1.7*(i%11)/10)+Math.PI/2,b=bagian(gua,new THREE.DodecahedronGeometry(1.7),batu,Math.sin(a)*4,i<11?1:3.2,Math.cos(a)*4-(i<11?0:.8));b.rotation.set(i,i*2,0)}bagian(gua,new THREE.SphereGeometry(3.6,10,8,0,6.29,0,1.3),batu,0,2.6,-1);
 const harta=[{x:62,z:-103,n:'Peti Kapal Karam',isi:['tali',4]},{x:4,z:-171,n:'Urat Batu Gua',isi:['batu',10]}],diambil:Record<string,number>={};
 let t=0,badai=0,siaga=0,berikut=150,petir=4,terbang=false,tinggiT=0,ikanLalu=-1,hariLalu=0,kabut=0,hantam=0,segar=0;
 let kuatBadai=0,kabutTerapan=0,jedaSpawn=0,sapaMalam=false;
 // hujan khusus badai jagat: visual selalu sejalan chip BADAI/kabut/petir (bukan hujan fitur yang terpisah)
 const HUJAN=650,hujanPos=new Float32Array(HUJAN*3),hujanAcak=Float32Array.from({length:HUJAN*3},()=>Math.random());
 const hujanGeo=new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(hujanPos,3));
 const hujan=new THREE.Points(hujanGeo,new THREE.PointsMaterial({color:'#cfe8ff',size:.075,transparent:true,opacity:0,depthWrite:false}));
 hujan.frustumCulled=false;hujan.visible=false;o.scene.add(hujan);
 const air=o.scene.children.find((c:any)=>c.geometry?.parameters?.width===900) as THREE.Mesh|undefined;
 type M={g:THREE.Group,x:number,z:number,hp:number,laba:boolean,pagar:number,mixer?:THREE.AnimationMixer,klip?:THREE.AnimationClip[],anim?:string,aksiAnim?:THREE.AnimationAction};
 const glbMusuh=new Map<string,Promise<any>>();const ambilMusuh=(n:string)=>{if(!glbMusuh.has(n))glbMusuh.set(n,new GLTFLoader().loadAsync(`/assets/animals/${n}.glb`).catch(()=>null));return glbMusuh.get(n)!};const musuh:M[]=[],meteor:THREE.Mesh[]=[];
 // penanda & pendar merah agar musuh terlihat di malam gelap
 const pendar=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d')!,r=x.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.25,'#ff5a3a');r.addColorStop(1,'rgba(255,40,20,0)');x.fillStyle=r;x.fillRect(0,0,64,64);return new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,fog:false})})();
 function tandai(g:THREE.Group){const s=new THREE.Sprite(pendar);s.name='penanda';s.position.y=1.55;s.scale.setScalar(.6);g.add(s)}
 function terangi(akar:THREE.Object3D){akar.traverse((c:any)=>{if(!c.isMesh)return;const satu=(a:any)=>{const b=a.clone();if(b.emissive&&b.emissive.getHex()===0){b.emissive.set('#7a2a1c');b.emissiveIntensity=1}return b};c.material=Array.isArray(c.material)?c.material.map(satu):satu(c.material)})}
 function munculkan(n:number,pusat:{x:number,z:number}){let jadi=0;for(let i=0;i<n;i++){const laba=i%2===1;let x=pusat.x,z=pusat.z,ok=false;
   // coba banyak sudut/jarak: ring tetap 16m di pantai/rakit dulu sering semua jatuh ke air lalu spawn batal diam-diam
   for(let coba=0;coba<48&&!ok;coba++){const a=Math.random()*6.28,r=11+Math.random()*9+(coba>30?9:0);x=pusat.x+Math.cos(a)*r;z=pusat.z+Math.sin(a)*r;ok=o.tinggi(x,z)>.5}
   if(!ok)continue;jadi++;const g=new THREE.Group(),m=bahan(laba?'#2a2030':'#3b3b44'),mata=bahan('#000','#ff3a1a');
   bagian(g,new THREE.SphereGeometry(.45,12,9),m,0,.55,0).scale.set(1,.8,laba?1:1.6);bagian(g,new THREE.SphereGeometry(.26,10,8),m,0,.75,.65);for(const s of[-1,1])bagian(g,new THREE.SphereGeometry(.05,6,5),mata,s*.11,.82,.88);
   for(let k=0;k<(laba?8:4);k++){const s=k%2?1:-1,p=(k>>1)*(laba?.28:.8)-.4;bagian(g,new THREE.CylinderGeometry(.05,.04,laba?.9:.6,6),m,s*(laba?.6:.28),.3,p).rotation.z=laba?s*.9:0}
   g.position.set(x,o.tinggi(x,z),z);terangi(g);tandai(g);o.scene.add(g);const e:M={g,x,z,hp:laba?90:60,laba,pagar:0};musuh.push(e);
   ambilMusuh(laba?'laba-laba':'serigala').then(gl=>{if(!gl||!musuh.includes(e))return;const m=klonTulang(gl.scene);m.traverse((c:any)=>{if(c.isMesh){c.castShadow=c.receiveShadow=true;c.frustumCulled=false;if(!laba&&c.material?.color){c.material=c.material.clone();c.material.color.multiply(new THREE.Color('#8a8f9a'))}}});
    m.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(m,true),sz=bb.getSize(new THREE.Vector3()),target=laba?1.15:1.05,k=target/Math.max(sz.y,.001);if(!(sz.y>.001&&Number.isFinite(k)))return;m.scale.multiplyScalar(k);m.updateMatrixWorld(true);const b2=new THREE.Box3().setFromObject(m,true);m.position.set(-(b2.min.x+b2.max.x)/2,-b2.min.y,-(b2.min.z+b2.max.z)/2);
    terangi(m);g.children.forEach(c=>{if(c.name!=='penanda')c.visible=false});g.add(m);e.mixer=new THREE.AnimationMixer(m);e.klip=gl.animations;e.anim=''})}return jadi}
 const hapusMusuh=(e:M)=>{e.g.removeFromParent();musuh.splice(musuh.indexOf(e),1)};
 const terang=(x:number,z:number)=>S().api.some((a:number[])=>Math.hypot(a[0]-x,a[1]-z)<6)||(jarak(x,z)<5&&(o.terpilih()==='obor'||!!S().lentera));
 function serang(e:M){const k=o.terpilih();if(!['tombak','pisau','kapak'].includes(k))return o.info('Pilih tombak, pisau, atau kapak di panel bawah');hantam=.5;e.hp-=(k==='tombak'?45:30)+15*ahli.buru;sfx('tebang');
  if(e.hp<=0)kalah(e);else o.info(`Musuh terluka, sisa ${e.hp}`)}
 function kalah(e:M,p?:any){const[b,n]=e.laba?['sutra',2]:['kulit',2];o.ubah(b,n);S().toko.koin+=15;if(p){p.lapar=Math.min(100,p.lapar+30);p.xp=(p.xp||0)+1;if(p.xp>=(p.lv||1)*3){p.xp=0;p.lv=(p.lv||1)+1;o.info('Peliharaan naik ke level '+p.lv)}}else o.ubah('daging',1);
  o.info(`${e.laba?'Laba-laba raksasa':'Serigala malam'} dikalahkan: ${b} ${n}, 15 koin${p?', dagingnya untuk peliharaan':', daging 1'}`);hapusMusuh(e);simpan()}
 // anjing dan kucing bertempur
 function tempur(dt:number){for(const h of S().hewan){h.sibuk='';if(!h.jinak||h.mati||!h.tempur||!['anjing','kucing'].includes(h.j))continue;
   let e:M|undefined,d=14;for(const m of musuh){const x=Math.hypot(m.x-h.x,m.z-h.z);if(x<d){d=x;e=m}}if(!e)continue;h.ikut=1;h.arah=Math.atan2(e.x-h.x,e.z-h.z);h.sibuk=d>1.3?'lari':'gigit';
   if(d<=1.6){e.hp-=dt*((h.j==='anjing'?10:6)+4*(h.lv||1));h.darah-=dt*(e.laba?4:3);if(e.hp<=0)kalah(e,h);if(h.darah<=0){h.mati=45;h.hx=h.x;h.hz=h.z;o.info((h.j==='anjing'?'Anjing':'Kucing')+' terluka parah. Ia pulih sebentar lagi')}}}}
 const acara=()=>S().hari%4;
 function buka(){panel.innerHTML='';panel.style.display='block';tombol('Tutup',()=>panel.style.display='none',panel);const h=(x:string)=>panel.insertAdjacentHTML('beforeend',x),a=acara();
  h(`<h3>Hari ${S().hari}: ${ACARA[a][0]}</h3><p>${ACARA[a][1]}<br>Besok: ${ACARA[(a+1)%4][0]}. Lusa: ${ACARA[(a+2)%4][0]}.</p>`);
  if(a===0&&J().hadiah!==S().hari)tombol('Ambil Hadiah Festival',()=>{J().hadiah=S().hari;S().toko.koin+=60;o.ubah('kelapa',3);o.info('Hadiah festival: 60 koin, kelapa 3');simpan();buka()},panel);
  if(a===1)for(const[k,harga]of[['jagung',18],['nila',30],['telur',20],['wol',35],['sutra',45]] as const)tombol(`Jual ${k} ${harga} koin`,()=>{if(!S().isi[k])return o.info(`Tidak punya ${k}`);o.ubah(k,-1);S().toko.koin+=harga;sfx('koin');simpan()},panel);
  WARGA.forEach((w,i)=>{const d=J().w[i],q=w.q[d.q],dekat=jarak(orang[i].position.x,orang[i].position.z)<5;h(`<h3>${w.n}, ${w.peran}</h3><p>Reputasi ${d.rep}/3 · ${d.tinggal?'Tinggal di basemu':'Di desa'} · Bagianmu: ${d.hasil} ${w.hasil}<br>${q?`“${q[2]}” (${q[0]} ${S().isi[q[0]]||0}/${q[1]})`:'“Terima kasih. Kami satu tim sekarang.”'}${dekat?'':'<br>Dekati untuk berbicara.'}</p>`);
   if(!dekat)return;if(q)tombol('Serahkan',()=>{if((S().isi[q[0]]||0)<q[1])return o.info(`Kurang ${q[0]}: ${S().isi[q[0]]||0}/${q[1]}`);o.ubah(q[0],-q[1]);d.q++;d.rep++;S().toko.koin+=25*d.rep;o.info(`${w.n}: terima kasih. Reputasi ${d.rep}`);simpan();buka()},panel);
   tombol(d.tinggal?'Pulang ke Desa':'Ajak Tinggal di Base',()=>{if(d.tinggal)d.tinggal=null;else{if(d.rep<2)return o.info('Butuh reputasi 2');const b=S().bangun[0];if(!b)return o.info('Bangun base dulu (minimal satu bagian)');d.tinggal=[b[1]+2+i,b[3]+2];d.hari=S().hari}simpan();buka()},panel);
   if(d.hasil)tombol('Ambil Bagian',()=>{o.ubah(w.hasil,d.hasil);d.hasil=0;simpan();buka()},panel)})}
 tb.onclick=()=>panel.style.display==='block'?panel.style.display='none':buka();
 let kunci='';
 function tombolAksi(){const d:[string,()=>void][]=[];const e=musuh.find(m=>jarak(m.x,m.z)<3);if(e)d.push(['Serang',()=>serang(e)]);
  for(const h of harta)if(jarak(h.x,h.z)<7&&diambil[h.n]!==S().hari)d.push(['Ambil: '+h.n,()=>{diambil[h.n]=S().hari;o.ubah(h.isi[0],h.isi[1]);o.info(`${h.n}: ${h.isi[0]} ${h.isi[1]}`);simpan()}]);
  if(kreatif()){d.push([terbang?'Mendarat':'Terbang',()=>{terbang=!terbang;tinggiT=o.pos().y+4}]);if(terbang)d.push(['Naik',()=>tinggiT+=4],['Turun',()=>tinggiT=Math.max(o.tinggi(o.pos().x,o.pos().z)+1,tinggiT-4)])}
  const k=d.map(x=>x[0]).join();if(k!==kunci){kunci=k;aksiB.innerHTML='';for(const[n,f]of d)tombol(n,f,aksiB)}else d.forEach(([,f],i)=>(aksiB.children[i] as HTMLButtonElement).onclick=f)}
 const uji={badai:()=>{siaga=.1},serbu:()=>munculkan(6,o.pos()),musuh};
 return{uji,
  muat(){musuh.slice().forEach(hapusMusuh);rumah.muat();meteor.splice(0).forEach(m=>m.removeFromParent());S().jagat={...awalJagat(),...S().jagat};badai=siaga=0;terbang=false;berikut=150;ikanLalu=-1;hariLalu=0;panel.style.display='none';if(air)air.scale.y=1;kilat.style.opacity='0';
   // muat di tengah badai dulu meninggalkan kabut 2,6x selamanya; pulihkan ke dasar & izinkan gelombang malam sesi ini
   const fog=o.scene.fog as THREE.FogExp2;if(kabut)fog.density=kabut;kabut=0;kuatBadai=0;kabutTerapan=0;hujan.visible=false;jedaSpawn=0;sapaMalam=false},
  tick(dt:number,main:boolean){const qp=o.pos();orang.forEach(g=>{const l=g.getObjectByName('label-nama');if(l)l.visible=main&&Math.hypot(g.position.x-qp.x,g.position.z-qp.z)<38});npc.forEach(n=>{if(n&&Math.hypot(n.x-qp.x,n.z-qp.z)<60)n.mixer.update(Math.min(dt,.05))});musuh.forEach(e=>{if(Math.hypot(e.x-qp.x,e.z-qp.z)<60)e.mixer?.update(Math.min(dt,.05))});if(!main)return;t+=dt;const s=S(),q=o.pos(),musim=Math.floor((s.hari-1)/5)%3,malam=s.jam>=19||s.jam<5;
   if(kreatif()){for(const k of['kayu','batu','serat','tali','kulit'])if((s.isi[k]||0)<50)o.ubah(k,99-(s.isi[k]||0));s.sehat=s.lapar=s.haus=s.stamina=s.napas=100;if(terbang)o.pindah({x:q.x,y:tinggiT,z:q.z})}
   if(s.hari!==hariLalu){hariLalu=s.hari;o.info(`Acara hari ini: ${ACARA[acara()][0]}`)}
   if(!badai&&!siaga&&(berikut-=dt*(musim?2:1))<0)siaga=15,o.info('Peringatan: badai besar datang. Cari api unggun dan turun dari perahu');
   if(siaga&&(siaga-=dt)<=0){siaga=0;badai=45;o.info('Badai besar!')}
   const fog=o.scene.fog as THREE.FogExp2;
   if(badai>0){badai-=dt;
    if(kuatBadai>.5&&(petir-=dt)<0){petir=3+Math.random()*5;kilat.style.opacity='.55';setTimeout(()=>kilat.style.opacity='0',90);setTimeout(()=>sfx('petir'),500)}
    if(!kreatif()){const aman=s.api.some((a:number[])=>jarak(a[0],a[1])<4);if(!aman)s.stamina=Math.max(0,s.stamina-dt*5);if(tumpang.p){o.pindah(tumpang.darat);tumpang.p=tumpang.darat=null;o.info('Gelombang tinggi: perahu kembali ke dermaga')}}
    for(const p of s.kebun){p[4]=60;p[3]=Math.max(0,p[3]-dt*.004)}for(const h of s.hewan)if(h.jinak)h.senang=Math.max(0,h.senang-dt*.3);
    if(badai<=0){berikut=180+Math.random()*120;o.info('Badai reda')}}
   else if(musim===0&&!malam&&!kreatif())s.haus=Math.max(0,s.haus-dt*.08);
   // satu faktor kuatBadai menggerakkan kabut, matahari, gelombang, dan hujan bersamaan (naik saat siaga, turun saat reda)
   const sasaranBadai=badai>0?1:siaga>0?.3*(1-siaga/15):0;
   kuatBadai+=THREE.MathUtils.clamp(sasaranBadai-kuatBadai,-dt/3.5,dt/3.5);
   if(kuatBadai>.001){if(!kabut)kabut=fog.density;
    else if(kabutTerapan&&Math.abs(fog.density-kabutTerapan)>1e-6)kabut=fog.density/(1+1.6*kuatBadai); // setelan grafis berubah di tengah badai
    fog.density=kabutTerapan=kabut*(1+1.6*kuatBadai);o.surya.intensity*=1-.65*kuatBadai;if(air)air.scale.y=1+2.5*kuatBadai;
    hujan.visible=true;(hujan.material as THREE.PointsMaterial).opacity=.6*kuatBadai;
    for(let i=0;i<HUJAN;i++){const j=i*3;hujanPos[j]=q.x+(hujanAcak[j]-.5)*38+Math.sin(t*2+i)*.4;hujanPos[j+1]=q.y+((hujanAcak[j+1]*18-t*15)%18+18)%18;hujanPos[j+2]=q.z+(hujanAcak[j+2]-.5)*38}
    hujanGeo.attributes.position.needsUpdate=true}
   else if(kabut){fog.density=kabut;kabut=0;kabutTerapan=0;if(air)air.scale.y=1;hujan.visible=false}
   // malam selalu ada serigala+laba-laba (termasuk hari 1 & muat di tengah malam); flag simpan tidak lagi mengunci spawn sesi ini.
   // gelombang berikutnya 50 dtk setelah yang lama habis, jadi membunuh semua di awal malam tidak mengosongkan sisa malam.
   if(malam&&!kreatif()){if(!musuh.length)jedaSpawn-=dt; // jeda 50 dtk dihitung sejak gelombang habis
    if(!musuh.length&&jedaSpawn<=0){const b=s.bangun[0],serbu=s.hari%3===0&&!!b&&J().malam!==s.hari;
     const n=munculkan(serbu?6:2,serbu?{x:b[1],z:b[3]}:q);
     if(n>0){if(!sapaMalam)o.info(serbu?'Serangan! Kawanan menuju basemu':'Hewan buas berkeliaran. Dekat api lebih aman');sapaMalam=true;J().malam=s.hari;jedaSpawn=50}
     else jedaSpawn=5}}
   else if(!malam){if(musuh.length)musuh.slice().forEach(hapusMusuh);jedaSpawn=0;sapaMalam=false}
   rumah.tick(dt);tempur(dt);hantam-=dt;for(const e of musuh.slice()){const dx=q.x-e.x,dz=q.z-e.z,d=Math.hypot(dx,dz)||1,arah=terang(e.x,e.z)?-1:1,v=(e.laba?1.6:2.3)*dt*arah;const nx=e.x+dx/d*v,nz=e.z+dz/d*v;
    const i=s.bangun.findIndex((p:any)=>p[0]==='pagar'&&Math.hypot(p[1]-nx,p[3]-nz)<1.2);if(i>=0){if((e.pagar+=dt)>12){e.pagar=0;o.hancur(i);o.info('Pagar dirusak musuh')}}else if(d>1.3&&o.tinggi(nx,nz)>.3){e.x=nx;e.z=nz}
    if(d<1.5&&arah>0&&!tumpang.p&&!kreatif())s.sehat-=dt*(e.laba?5:4);e.g.position.set(e.x,o.tinggi(e.x,e.z),e.z);e.g.rotation.y=Math.atan2(dx*arah,dz*arah);
    if(e.mixer&&e.klip){const nama=e.laba?(d<2?'Spider_Attack':'Spider_Walk'):(d<2?'Attack':'Gallop');if(e.anim!==nama){const c=e.klip.find(a=>a.name===nama||a.name.endsWith('|'+nama));if(c){const baru=e.mixer.clipAction(c);baru.reset().fadeIn(.18).play();if(e.aksiAnim&&e.aksiAnim!==baru)e.aksiAnim.fadeOut(.18);e.aksiAnim=baru;e.anim=nama}}}}
   WARGA.forEach((w,i)=>{const d=J().w[i],p=d.tinggal??(d as any).depan??[w.x,w.z],n=npc[i];let x=p[0],z=p[1],jalan=false;
    if(n){const dp=Math.hypot(n.x-q.x,n.z-q.z);n.sapa-=dt;
     if(dp<4.5){mainKlip(i,n.sapa>0?(i?'Female_Clapping':'Wave'):(i?'Female_Idle':'Idle'));if(n.sapa<-6)n.sapa=3;orang[i].rotation.y=Math.atan2(q.x-n.x,q.z-n.z)}
     else{n.jeda-=dt;const dtj=Math.hypot(n.tx-n.x,n.tz-n.z);
      if(dtj<.25){mainKlip(i,i?'Female_Idle':'Idle');if(n.jeda<0){n.jeda=2.5+Math.random()*3;const a=Math.random()*6.28,r=1.6+Math.random()*2.2;n.tx=p[0]+Math.cos(a)*r;n.tz=p[1]+Math.sin(a)*r}}
      else{jalan=true;mainKlip(i,i?'Female_Walk':'Walk');const v=Math.min(1.25*dt,dtj);n.x+=(n.tx-n.x)/dtj*v;n.z+=(n.tz-n.z)/dtj*v;orang[i].rotation.y=Math.atan2(n.tx-n.x,n.tz-n.z)}}
     x=n.x;z=n.z}
    orang[i].position.set(x,o.tinggi(x,z)+(jalan?Math.abs(Math.sin(t*7+i))*.025:0),z);
    if(d.tinggal&&s.hari>d.hari){d.hasil+=(s.hari-d.hari)*(1+(d.rep>2?1:0));d.hari=s.hari;o.info(`${w.n} selesai bekerja. Ambil bagianmu di menu Desa`);simpan()}});
   const ikan=['nila','sarden','lele','mas'].reduce((a,k)=>a+(s.isi[k]||0),0);if(acara()===2&&ikanLalu>=0&&ikan>ikanLalu){s.toko.koin+=25*(ikan-ikanLalu);o.info('Ikan langka: bonus koin')}ikanLalu=ikan;
   if(acara()===3&&malam&&meteor.length<4&&Math.random()<dt*.15){const m=new THREE.Mesh(new THREE.IcosahedronGeometry(.35),bahan('#332','#ff7a30'));m.position.set(q.x+Math.random()*20-10,30,q.z+Math.random()*20-10);o.scene.add(m);meteor.push(m)}
   for(const m of meteor.slice()){const g=Math.max(0,o.tinggi(m.position.x,m.position.z))+.3;m.position.y=Math.max(g,m.position.y-dt*14);if(m.position.y===g&&jarak(m.position.x,m.position.z)<1.8){m.removeFromParent();meteor.splice(meteor.indexOf(m),1);o.ubah('batu',3);s.toko.koin+=20;o.info('Pecahan meteor: batu 3, 20 koin');simpan()}}
   if((segar-=dt)<0){segar=.25;tombolAksi();chip.textContent=`${kreatif()?'Mode Kreatif · ':''}Musim ${MUSIM[musim]} · ${badai>0?'BADAI '+Math.ceil(badai)+' dtk':siaga?'Badai dalam '+Math.ceil(siaga)+' dtk':ACARA[acara()][0]}`}}}}
