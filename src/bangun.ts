import * as THREE from 'three';
import RAPIER from '@dimforge/rapier3d-compat';
export type Bagian=[j:string,x:number,y:number,z:number,r:number,buka:number];
type Isi=Record<string,number>;
const H=2.5,P=Math.PI/2;
const J:Record<string,[string,Isi,string]>={
 fondasi:['Fondasi',{kayu:6,batu:4},'M3 14h18v6H3z'],lantai:['Lantai',{kayu:4},'M2 12l10-5 10 5-10 5z'],
 dinding:['Dinding',{kayu:4,serat:2},'M3 4h18v16H3z'],jendela:['Dinding Jendela',{kayu:4,serat:2},'M3 4h18v16H3zm5 4v6h8V8z'],
 pintu:['Pintu',{kayu:5,serat:3},'M5 3h14v18h-4v-8H9v8H5z'],atap:['Atap',{kayu:4,serat:4},'M2 16l10-11 10 11z'],
 pagar:['Pagar Ternak',{kayu:3},'M3 8h3v12H3zm15 0h3v12h-3zM3 11h18v2H3zm0 5h18v2H3z'],kandang:['Kandang Ayam',{kayu:8,serat:4},'M3 11l9-7 9 7v9H3zm7 3v6h4v-6z'],
 tangga:['Tangga',{kayu:6,serat:2},'M3 20v-4h5v-4h5V8h5V4h3v16z'],raft:['Fondasi Raft',{kayu:6,serat:4},'M2 9h20v3H2zm0 5h20v3H2z']};
const nama:Isi|any={kayu:'Kayu',batu:'Batu',serat:'Serat'};
const dasar=(j:string)=>j==='fondasi'||j==='raft'||j==='lantai',tembok=(j:string)=>j==='dinding'||j==='jendela'||j==='pintu';
const sama=(a:Bagian,x:number,z:number,y:number)=>Math.abs(a[1]-x)<.1&&Math.abs(a[3]-z)<.1&&Math.abs(a[2]-y)<.1;
const tepi=(p:Bagian)=>[p[1]+Math.sin(p[4]*P),p[3]+Math.cos(p[4]*P)];
function tekstur(w:string,batu=false){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d')!;g.fillStyle=w;g.fillRect(0,0,128,128);
 for(let i=0;i<500;i++){g.fillStyle=Math.random()<.5?'#0002':'#fff1';g.fillRect(Math.random()*128,Math.random()*128,batu?6:1,batu?5:14+Math.random()*20)}
 g.fillStyle='#0007';for(let i=0;i<128;i+=32){g.fillRect(batu?0:i,batu?i:0,batu?128:2,batu?2:128);if(!batu){g.fillRect(i+14,8,3,3);g.fillRect(i+14,116,3,3)}}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:1.5,roughness:.92})}
export function pasangBangun(o:{scene:THREE.Scene,fisika:RAPIER.World,cam:THREE.Camera,raft:THREE.Vector3,pos:()=>{x:number,y:number,z:number},yaw:()=>number,tinggi:(x:number,z:number)=>number,
 data:()=>Bagian[],isi:()=>Isi,ubah:(k:string,n:number)=>void,suara:()=>void}){
 const kayu=tekstur('#8a5f38'),atap=tekstur('#a98a48'),batu=tekstur('#77736a',true);
 const hijau=new THREE.MeshBasicMaterial({color:'#4dff77',transparent:true,opacity:.45,depthWrite:false}),merah=hijau.clone();merah.color.set('#ff4638');
 const induk=new THREE.Group();o.scene.add(induk);
 const benda:{p:Bagian,g:THREE.Group,c:RAPIER.Collider[]}[]=[];
 // kotak: [lebar,tinggi,dalam,x,y,z,miring]
 function kotak(p:Bagian):number[][]{const[j,x,y,z,,b]=p;
  if(j==='fondasi'){const h=Math.max(.4,y-o.tinggi(x,z)+.8);return[[2,h,2,0,-h/2,0]]}
  if(j==='pagar')return[[.14,1,.14,-.93,.5,1],[.14,1,.14,.93,.5,1],[2,.1,.08,0,.45,1],[2,.1,.08,0,.82,1]];
  if(j==='kandang')return[[1.4,.75,1.2,0,.6,0],[1.65,.12,1.45,0,1.04,0],[.12,.25,.12,-.6,.12,-.5],[.12,.25,.12,.6,.12,-.5],[.12,.25,.12,-.6,.12,.5],[.12,.25,.12,.6,.12,.5]];
  if(j==='raft')return[[2,.3,2,0,-.15,0]];if(j==='lantai')return[[2,.16,2,0,-.08,0]];if(j==='atap')return[[2.2,.16,2.2,0,-.02,0]];
  if(j==='dinding')return[[2,H,.16,0,H/2,1]];
  if(j==='jendela')return[[2,.9,.16,0,.45,1],[2,.6,.16,0,2.2,1],[.5,1,.16,-.75,1.4,1],[.5,1,.16,.75,1.4,1]];
  if(j==='pintu')return[[.48,H,.16,-.76,H/2,1],[.48,H,.16,.76,H/2,1],[1.04,.35,.16,0,2.325,1],b?[.1,2.15,1.04,-.5,1.075,.48]:[1.04,2.15,.1,0,1.075,1]];
  return[[1.3,.16,4.06,0,1.19,-.55,-Math.atan(H/3.2)]]}
 function bentuk(p:Bagian,m?:THREE.Material){const g=new THREE.Group();g.position.set(p[1],p[2],p[3]);g.rotation.y=p[4]*P;
  const tambah=(geo:THREE.BufferGeometry,mt:THREE.Material,x:number,y:number,z:number)=>{const b=new THREE.Mesh(geo,m??mt);b.position.set(x,y,z);b.castShadow=b.receiveShadow=!m;g.add(b);return b};
  if(p[0]==='tangga')for(let i=0;i<10;i++)tambah(new THREE.BoxGeometry(1.3,.12,.34),kayu,0,(i+1)*H/10-.06,-2.04+i*.32);
  else for(const[w,h,d,x,y,z]of kotak(p))tambah(new THREE.BoxGeometry(w,h,d),p[0]==='fondasi'?batu:p[0]==='atap'?atap:kayu,x,y,z);
  if(p[0]==='atap')tambah(new THREE.ConeGeometry(1.55,.7,4).rotateY(P/2),atap,0,.4,0);
  return g}
 function badan(b:typeof benda[0]){b.c.forEach(c=>o.fisika.removeCollider(c,false));const a=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,b.p[4]*P,0));
  b.c=kotak(b.p).map(([w,h,d,x,y,z,m=0])=>{const v=new THREE.Vector3(x,y,z).applyQuaternion(a),q=a.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(m,0,0)));
   return o.fisika.createCollider(RAPIER.ColliderDesc.cuboid(w/2,h/2,d/2).setTranslation(b.p[1]+v.x,b.p[2]+v.y,b.p[3]+v.z).setRotation(q))})}
 function wujud(p:Bagian){const b={p,g:bentuk(p),c:[] as RAPIER.Collider[]};induk.add(b.g);badan(b);benda.push(b)}
 const dekatRakit=(x:number,z:number)=>Math.max(Math.abs(x-o.raft.x),Math.abs(z-o.raft.z));
 function sah(p:Bagian,l:Bagian[]):boolean{const[j,x,y,z]=p;
  if(j==='fondasi'||j==='pagar'||j==='kandang')return true;
  if(j==='raft'){const lihat=new Set<Bagian>(),antre=l.filter(a=>a[0]==='raft'&&dekatRakit(a[1],a[3])<2.7);antre.forEach(a=>lihat.add(a));
   for(const a of antre)for(const b of l)if(b[0]==='raft'&&!lihat.has(b)&&Math.abs(Math.abs(a[1]-b[1])+Math.abs(a[3]-b[3])-2)<.1){lihat.add(b);antre.push(b)}return lihat.has(p)}
  if(j==='lantai'||j==='atap')return l.some(a=>dasar(a[0])&&sama(a,x,z,y-H))&&l.some(a=>{if(!tembok(a[0])||Math.abs(a[2]-y+H)>.1)return false;const[ex,ez]=tepi(a);return Math.abs(Math.hypot(ex-x,ez-z)-1)<.1});
  return l.some(a=>dasar(a[0])&&sama(a,x,z,y))}
 let pilih='',rot=0,calon:Bagian|null=null,alasan='',kunci='',bayang:THREE.Group|undefined,incar:typeof benda[0]|undefined,debuT=0;
 const debu=new THREE.Points(new THREE.BufferGeometry().setFromPoints(Array.from({length:40},()=>new THREE.Vector3().randomDirection())),new THREE.PointsMaterial({color:'#e8d2a0',size:.09,transparent:true,depthWrite:false}));debu.visible=false;o.scene.add(debu);
 const efek=(p:Bagian)=>{debu.position.set(p[1],p[2]+.3,p[3]);debuT=.7;o.suara();dispatchEvent(new Event('fs-simpan'))};
 function hitung():[Bagian,string]{const t=o.pos(),x=t.x-Math.sin(o.yaw())*2.6,z=t.z-Math.cos(o.yaw())*2.6,kaki=t.y-.9,l=o.data();
  let p:Bagian=[pilih,x,kaki,z,rot,0],salah='';
  if(pilih==='pagar'||pilih==='kandang'){p[1]=2*Math.round(x/2);p[3]=2*Math.round(z/2);const[ex,ez]=pilih==='pagar'?tepi(p):[p[1],p[3]];p[2]=o.tinggi(ex,ez);if(p[2]<.5)salah='Terlalu dekat air'}
  else if(pilih==='fondasi'){const a=l.filter(a=>a[0]==='fondasi'||a[0]==='raft').find(a=>Math.hypot(a[1]-x,a[3]-z)<3.2);
   p[1]=a?a[1]+2*Math.round((x-a[1])/2):2*Math.round(x/2);p[3]=a?a[3]+2*Math.round((z-a[3])/2):2*Math.round(z/2);
   const s=[[0,0],[-1,-1],[1,-1],[-1,1],[1,1]].map(([i,k])=>o.tinggi(p[1]+i,p[3]+k)),atas=Math.max(...s);p[2]=a?a[2]:atas+.1;
   if(Math.min(...s)<.2)salah='Terlalu dekat air';else if(atas>p[2]+.05||p[2]-Math.min(...s)>2)salah='Tanah terlalu miring';else if(dekatRakit(p[1],p[3])<2.5)salah='Menimpa rakit'}
  else if(pilih==='raft'){const a=l.filter(a=>a[0]==='raft').sort((a,b)=>Math.hypot(a[1]-x,a[3]-z)-Math.hypot(b[1]-x,b[3]-z))[0];
   const s=(d:number)=>Math.abs(d)<1.6?(d<0?-.6:.6):Math.sign(d)*(2.6+2*Math.round(Math.max(0,Math.abs(d)-2.6)/2));
   if(a&&Math.hypot(a[1]-x,a[3]-z)<3){p[1]=a[1]+2*Math.round((x-a[1])/2);p[3]=a[3]+2*Math.round((z-a[3])/2)}else{p[1]=o.raft.x+s(x-o.raft.x);p[3]=o.raft.z+s(z-o.raft.z)}
   p[2]=o.raft.y+.2;if(dekatRakit(p[1],p[3])<2.5||!sah(p,[...l,p]))salah='Harus menempel rakit';else if(o.tinggi(p[1],p[3])>p[2]-.1)salah='Tanah terlalu tinggi'}
  else{const atas=pilih==='lantai'||pilih==='atap'?H:0,nilai=(a:Bagian)=>Math.hypot(a[1]-x,a[3]-z)+Math.abs(a[2]-kaki)*.6;
   const a=l.filter(a=>dasar(a[0])).sort((a,b)=>nilai(a)-nilai(b))[0];
   if(!a||Math.hypot(a[1]-x,a[3]-z)>3)salah='Butuh fondasi atau lantai';else{p[1]=a[1];p[2]=a[2]+atas;p[3]=a[3];if(!sah(p,l))salah='Butuh dinding penopang di bawahnya'}}
  const slot=(a:Bagian)=>{if(Math.abs(a[2]-p[2])>.1)return false;if(tembok(p[0])||p[0]==='pagar'){const[i,k]=tepi(a),[m,n]=tepi(p);return(tembok(a[0])||a[0]==='pagar')&&Math.hypot(i-m,k-n)<.1}
   const gol=(j:string)=>dasar(j)||j==='atap'?'alas':j;return gol(a[0])===gol(p[0])&&Math.hypot(a[1]-p[1],a[3]-p[3])<1.9};
  if(!salah&&l.some(slot))salah='Tempat sudah terisi';
  if(!salah&&(pilih==='fondasi'||pilih==='raft')&&o.fisika.intersectionWithShape({x:p[1],y:p[2]+.65,z:p[3]},{x:0,y:0,z:0,w:1},new RAPIER.Cuboid(.85,.4,.85)))salah='Terhalang benda';
  if(!salah&&pilih!=='fondasi'&&pilih!=='raft'){const g=bentuk(p,hijau);g.updateMatrixWorld(true);const k=new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(t.x,t.y,t.z),new THREE.Vector3(.5,1.6,.5));
   if(tembok(pilih)&&g.children.some(c=>new THREE.Box3().setFromObject(c).intersectsBox(k)))salah='Kamu menghalangi';g.children.forEach(c=>(c as THREE.Mesh).geometry.dispose())}
  const kurang=Object.entries(J[pilih][1]).filter(([k,n])=>(o.isi()[k]||0)<n).map(([k,n])=>`${nama[k]} ${n-(o.isi()[k]||0)}`);
  if(kurang.length)salah='Bahan kurang: '+kurang.join(', ');
  return[p,salah]}
 // antarmuka
 const hud=document.getElementById('hud')!,css=document.createElement('style');
 css.textContent=`.gelap{background:#08202aee;border:1px solid #f29a2e;border-radius:10px;pointer-events:auto}#mb{position:fixed;inset:54px 8% 8px;display:none;grid-template-columns:repeat(3,1fr);gap:6px;padding:8px;overflow:auto;z-index:2}#mb button{font-size:12px;padding:4px}#mb svg{width:24px;height:24px;fill:#f29a2e;display:block;margin:auto}
 #kb{position:fixed;left:50%;transform:translateX(-50%);bottom:8px;display:none;gap:8px;padding:8px;z-index:2}#kb button{min-width:84px;min-height:48px}#sb{position:fixed;left:50%;transform:translateX(-50%);bottom:78px;text-shadow:0 1px 3px #000;white-space:nowrap}#pt{position:fixed;right:20px;bottom:165px;min-height:48px;pointer-events:auto;display:none}`;document.head.append(css);
 const el=(id:string,tag='div',cls='')=>{const e=document.createElement(tag);e.id=id;e.className=cls;hud.append(e);return e};
 const menu=el('mb','div','gelap'),bar=el('kb','div','gelap'),status=el('sb'),pt=el('pt','button') as HTMLButtonElement;
 const tom=(h:string,f:()=>void,ke:Element)=>{const b=document.createElement('button');b.innerHTML=h;b.onclick=f;ke.append(b);return b};
 function keluar(){pilih='';bayang?.removeFromParent();bayang=undefined;kunci='';tandai();menu.style.display=bar.style.display='none';status.textContent='';document.body.classList.remove('bgn')}
 function tandai(b?:typeof benda[0]){if(incar===b)return;if(incar){induk.remove(incar.g);induk.add(incar.g=bentuk(incar.p))}incar=b;if(b){induk.remove(b.g);induk.add(b.g=bentuk(b.p,merah))}}
 function mulai(j:string){keluar();pilih=j;bar.style.display='flex';utama.textContent=j==='bongkar'?'Bongkar':'Pasang';putar.hidden=j==='bongkar';document.body.classList.add('bgn')}
 function aksi(){if(!pilih)return;
  if(pilih==='bongkar'){if(!incar)return;const p=incar.p,l=o.data(),sisa=l.filter(a=>a!==p);if(!sisa.every(a=>sah(a,sisa)))return;
   incar.c.forEach(c=>o.fisika.removeCollider(c,false));incar.g.removeFromParent();benda.splice(benda.indexOf(incar),1);incar=undefined;l.splice(l.indexOf(p),1);
   for(const[k,n]of Object.entries(J[p[0]][1]))o.ubah(k,Math.floor(n/2));efek(p);return}
  const[p,s]=hitung();if(s)return;o.data().push(p);wujud(p);for(const[k,n]of Object.entries(J[pilih][1]))o.ubah(k,-n);efek(p)}
 const putar=tom('Putar',()=>rot=(rot+1)%4,bar),utama=tom('Pasang',aksi,bar);tom('Batal',keluar,bar);
 const buka=document.createElement('button');buka.textContent='Bangun';document.getElementById('atas')!.prepend(buka);
 buka.onclick=()=>{if(menu.style.display==='grid')return keluar();keluar();menu.innerHTML='';
  for(const[k,[n,b,i]]of Object.entries(J))tom(`<svg viewBox="0 0 24 24"><path d="${i}"/></svg><b>${n}</b><br>${Object.entries(b).map(([a,v])=>`${nama[a]} ${o.isi()[a]||0}/${v}`).join(' · ')}`,()=>mulai(k),menu);
  tom('<b>Bongkar</b><br>Separuh bahan kembali',()=>mulai('bongkar'),menu);tom('Tutup',keluar,menu);menu.style.display='grid'};
 let pintu:typeof benda[0]|undefined;
 pt.onclick=()=>{if(!pintu)return;pintu.p[5]=pintu.p[5]?0:1;induk.remove(pintu.g);induk.add(pintu.g=bentuk(pintu.p));badan(pintu);o.suara();dispatchEvent(new Event('fs-simpan'))};
 addEventListener('keydown',e=>{if(hud.style.display==='none')return;if(e.code==='KeyR')rot=(rot+1)%4;if(e.code==='Enter')aksi();if(e.code==='KeyF')pt.click()});
 const ray=new THREE.Raycaster();
 return{keluar,uji:{mulai,aksi,hitung,buka:()=>pt.click(),putar:(r:number)=>rot=r},
  muat(){keluar();benda.splice(0).forEach(b=>{b.c.forEach(c=>o.fisika.removeCollider(c,false));b.g.removeFromParent()});o.data().forEach(wujud)},
  tick(dt:number){const t=o.pos();if((debuT-=dt)>0){debu.scale.setScalar(1.8-debuT*1.6);debu.material.opacity=debuT}debu.visible=debuT>0;
   pintu=benda.find(b=>{if(b.p[0]!=='pintu')return false;const[x,z]=tepi(b.p);return Math.hypot(x-t.x,z-t.z)<1.8&&Math.abs(t.y-.9-b.p[2])<1.2});
   pt.style.display=pintu&&!pilih?'block':'none';if(pintu)pt.textContent=(pintu.p[5]?'Tutup':'Buka')+' Pintu (F)';
   if(pilih==='bongkar'){ray.setFromCamera(new THREE.Vector2(),o.cam);ray.far=18;const h=ray.intersectObjects(induk.children,true)[0];tandai(h&&benda.find(b=>b.g===h.object.parent));
    const sisa=o.data().filter(a=>a!==incar?.p);status.textContent=!incar?'Arahkan tengah layar ke bangunan':sisa.every(a=>sah(a,sisa))?'Bongkar '+J[incar.p[0]][0]:'Masih menopang bagian lain'}
   else if(pilih){[calon,alasan]=hitung();const k=calon.join()+!!alasan;if(k!==kunci){kunci=k;bayang?.removeFromParent();bayang=bentuk(calon,alasan?merah:hijau);o.scene.add(bayang)}
    status.textContent=alasan||J[pilih][0]+' siap dipasang';utama.toggleAttribute('disabled',!!alasan)}}}}
