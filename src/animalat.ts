// Animasi semua alat di tangan: diam (napas), berjalan (goyang), dan dipakai (sesuai jenis alat).
import * as THREE from 'three';

export function pasangAnimAlat(cam:THREE.Camera,tangan:Record<string,THREE.Group>){
 const kayu=new THREE.MeshStandardMaterial({color:'#7a5232',roughness:.85}),besi=new THREE.MeshStandardMaterial({color:'#b4b0a6',roughness:.5,metalness:.3});
 const isi=(g:THREE.Group,geo:THREE.BufferGeometry,m:THREE.Material,x:number,y:number,z:number)=>{const q=new THREE.Mesh(geo,m);q.position.set(x,y,z);q.frustumCulled=false;g.add(q);return q};
 const B=(w:number,h:number,d:number)=>new THREE.BoxGeometry(w,h,d),gagang=()=>new THREE.CylinderGeometry(.025,.03,.5,8);
 // alat yang belum punya model di tangan
 const baru:Record<string,(g:THREE.Group)=>void>={
  palu:g=>{isi(g,gagang(),kayu,0,0,0);isi(g,B(.22,.11,.11),besi,0,.27,0)},
  gergaji:g=>{isi(g,B(.1,.16,.08),kayu,0,-.1,0);isi(g,B(.025,.42,.14),besi,0,.19,0);for(let i=0;i<7;i++)isi(g,new THREE.ConeGeometry(.02,.05,4),besi,0,.02+i*.06,-.09).rotation.x=-Math.PI/2},
  sabit:g=>{isi(g,gagang(),kayu,0,-.05,0);isi(g,new THREE.TorusGeometry(.16,.018,6,18,Math.PI*1.2),besi,-.14,.24,0)},
  sekop:g=>{isi(g,gagang(),kayu,0,0,0);isi(g,B(.15,.2,.025),besi,0,.33,0)}};
 for(const[n,buat]of Object.entries(baru))if(!tangan[n]){const g=new THREE.Group();g.position.set(.3,-.32,-.62);g.scale.setScalar(.7);g.visible=false;buat(g);cam.add(g);tangan[n]=g}

 let ayun=0,fase=0,waktu=0,lx=0,lz=0;
 const pakai=()=>{if(ayun<=0)ayun=1};
 document.addEventListener('click',e=>{if((e.target as Element).closest?.('#ambil,#ak,#ah,#ja,#hot'))pakai()},true);
 addEventListener('keydown',e=>{if(['KeyE','KeyG','KeyH'].includes(e.code))pakai()});

 return(dt:number,pilih:string|undefined,q:{x:number,z:number})=>{
  waktu+=dt;const laju=Math.min(1,Math.hypot(q.x-lx,q.z-lz)/Math.max(dt,.001)/4);lx=q.x;lz=q.z;fase+=dt*9*laju;
  ayun=Math.max(0,ayun-dt/.45);const u=ayun>0?1-ayun:0,s=Math.sin(u*Math.PI);
  for(const[n,g]of Object.entries(tangan)){
   g.visible=pilih===n;if(!g.visible)continue;
   const d=g.userData.dasar??={p:g.position.clone(),r:g.rotation.clone()};
   let x=Math.sin(fase)*.018*laju,y=Math.sin(waktu*1.8)*.006+Math.abs(Math.cos(fase))*.022*laju,z=0,rx=0,ry=0,rz=Math.sin(waktu*1.3)*.012;
   if(n==='kapak'||n==='palu'){rx=u<.3?u/.3*.9:u>0?.9-Math.sin((u-.3)/.7*Math.PI*.5)*2.3*(1-Math.max(0,u-.75)*4)-Math.max(0,u-.75)*3.6:0;y+=s*.05}
   else if(n==='cangkul'||n==='sekop'){rx=-s*1.5;y-=s*.12;z=-s*.14}
   else if(n==='gergaji'){rx=-s*.9;z=Math.sin(u*Math.PI*6)*.12*s}
   else if(n==='sabit'||n==='pisau'){rz+=s*1.4;x-=s*.28;ry=s*.6}
   else if(n==='tombak'){rx=-s*1.2;z=-s*.42}
   else if(n==='busur'){z=u<.65?u/.65*.16:(1-u)/.35*.16;ry=s*.15}
   else if(n==='ember'){rz-=s*1.3;x-=s*.1}
   else if(n==='obor'){rz+=Math.sin(waktu*5.3)*.03;y+=s*.06}
   else rx=-s*.8;
   g.position.set(d.p.x+x,d.p.y+y,d.p.z+z);g.rotation.set(d.r.x+rx,d.r.y+ry,d.r.z+rz)}
 }
}
