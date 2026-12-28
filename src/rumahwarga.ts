// Warga membangun rumah sendiri, satu bagian tiap 6 detik. Ukuran 2x2 kotak pondasi (4x4 m).
import * as THREE from 'three';
import RAPIER from '@dimforge/rapier3d-compat';

// [lebar,tinggi,dalam,x,y,z,bahan] relatif terhadap tengah rumah; pintu menghadap +z
type K=number[];
const BAGIAN:K[][]=[];
for(const x of[-1,1])for(const z of[-1,1])BAGIAN.push([[2,.16,2,x,-.08,z,0]]);
const dinding=(x:number,z:number,samping:boolean):K[]=>[samping?[.16,2.4,2,x,1.2,z,1]:[2,2.4,.16,x,1.2,z,1]];
for(const a of[-1,1])BAGIAN.push(dinding(a,-2,false),dinding(-2,a,true),dinding(2,a,true));
BAGIAN.push(dinding(-1,2,false));
BAGIAN.push([[.5,2.4,.16,.25,1.2,2,1],[.5,2.4,.16,1.75,1.2,2,1],[1,.35,.16,1,2.22,2,1]]);
for(const x of[-1,1])BAGIAN.push([[2.25,.14,4.5,x*1.08,2.65,0,2]]);

export function pasangRumahWarga(o:any){
 const mat=['#8c6239','#a47a4d','#a98a48'].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.9}));
 let daftar:{g:THREE.Group,n:number,c:RAPIER.Collider[]}[]=[],jeda=6;
 const bebas=(x:number,z:number)=>{
  const s=[-3,0,3].flatMap(i=>[-3,0,3].map(k=>o.tinggi(x+i,z+k)));
  if(Math.min(...s)<.5||Math.max(...s)-Math.min(...s)>.7)return false;
  const S=o.S(),dekat=(a:number,b:number,r:number)=>Math.hypot(a-x,b-z)<r;
  if(S.bangun.some((p:any)=>dekat(p[1],p[3],7))||S.kebun.some((p:any)=>dekat(p[1],p[2],5))||dekat(o.raft.x,o.raft.z,9)||dekat(-17,z,7)&&Math.abs(x+17)<7||Math.abs(x-12)<6||dekat(-3,o.raft.z-2,6))return false;
  if(S.jagat.w.some((w:any)=>w.rumah_di&&dekat(w.rumah_di[0],w.rumah_di[1],8)))return false;
  const m=new THREE.Matrix4();
  for(const im of[o.palem,o.batu])if(im)for(let i=0;i<im.count;i++){im.getMatrixAt(i,m);if(dekat(m.elements[12],m.elements[14],4.5))return false}
  return true};
 function lokasi(x0:number,z0:number){for(let r=4;r<=30;r+=2)for(let i=0;i<16;i++){const a=i*Math.PI/8,x=1+2*Math.round((x0+Math.cos(a)*r-1)/2),z=1+2*Math.round((z0+Math.sin(a)*r-1)/2);if(bebas(x,z))return[x,z]}return null}
 function tambah(h:typeof daftar[number],x:number,y:number,z:number){
  for(const[w,t,d,px,py,pz,b]of BAGIAN[h.n]){
   const q=new THREE.Mesh(new THREE.BoxGeometry(w,t,d),mat[b]);q.position.set(px,py,pz);q.castShadow=q.receiveShadow=true;h.g.add(q);
   if(b===1)h.c.push(o.fisika.createCollider(RAPIER.ColliderDesc.cuboid(w/2,t/2,d/2).setTranslation(x+px,y+py,z+pz)))}
  h.n++}
 return{
  muat(){for(const h of daftar){h?.g.removeFromParent();h?.c.forEach(c=>o.fisika.removeCollider(c,false))}daftar=[];jeda=6},
  tick(dt:number){
   const maju=(jeda-=dt)<=0;if(maju)jeda=6;
   const q=o.pos();
   o.S().jagat.w.forEach((w:any,i:number)=>{
    if(!w.rumah_di){if(!maju)return;const p=lokasi(i?-6:18,i?46:52);if(!p)return;w.rumah_di=p;w.depan=[p[0]+1,p[1]+6];w.rumah=0}
    const[x,z]=w.rumah_di,y=Math.max(...[-2,0,2].flatMap(a=>[-2,0,2].map(b=>o.tinggi(x+a,z+b))))+.05;
    let h=daftar[i];
    if(!h){h=daftar[i]={g:new THREE.Group(),n:0,c:[]};h.g.position.set(x,y,z);o.scene.add(h.g);
     const alas=new THREE.Mesh(new THREE.BoxGeometry(3.96,.8,3.96),mat[0]);alas.position.y=-.45;h.g.add(alas);
     while(h.n<Math.min(w.rumah??0,BAGIAN.length))tambah(h,x,y,z)}
    // tunggu pemain menjauh supaya tidak terjepit dinding baru
    if(maju&&h.n<BAGIAN.length&&Math.hypot(q.x-x,q.z-z)>4.5){tambah(h,x,y,z);w.rumah=h.n;dispatchEvent(new Event('fs-simpan'));
     if(h.n===BAGIAN.length)o.info((i?'Bu Sari':'Bang Raga')+' selesai membangun rumahnya')}
   })}}
}
