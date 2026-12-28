import {pasangAset} from './aset';
import {mulaiRehat,tickRehat} from './rehat';
import * as THREE from 'three';
import RAPIER from '@dimforge/rapier3d-compat';
import {tumpang,laut,gelombang} from './tumpang';
export function pasangPantai(o:any){ // scene,fisika,tinggi,pos,yaw,S,info,raft,toko
 const g=new THREE.Group();o.scene.add(g);
 const c=document.createElement('canvas');c.width=c.height=64;const k=c.getContext('2d')!;k.fillStyle='#8c6239';k.fillRect(0,0,64,64);for(let i=0;i<90;i++){k.fillStyle=i%2?'#0002':'#fff1';k.fillRect(0,Math.random()*64,64,1)}
 const serat=new THREE.CanvasTexture(c);serat.colorSpace=THREE.SRGBColorSpace;
 const kayu=new THREE.MeshStandardMaterial({map:serat,bumpMap:serat,bumpScale:2,roughness:.85}),kain=new THREE.MeshStandardMaterial({color:'#76684a',roughness:1,side:THREE.DoubleSide}),lampu=new THREE.MeshStandardMaterial({color:'#ffce73',emissive:'#ff9d2e',emissiveIntensity:1.4});
 const m=(geo:THREE.BufferGeometry,mat:THREE.Material,x:number,y:number,z:number,ke:THREE.Object3D=g)=>{const q=new THREE.Mesh(geo,mat);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;ke.add(q);return q};
 const B=(w:number,h:number,d:number)=>new THREE.BoxGeometry(w,h,d),T=(r:number,h:number)=>new THREE.CylinderGeometry(r,r,h,8);
 let z0=110;while(o.tinggi(12,z0)<.7&&z0>0)z0-=.5;const dx=12,dy=Math.max(.75,o.tinggi(dx,z0-1)),panjang=17;
 const dm=new THREE.Group();g.add(dm);
 for(let i=0;i<panjang/.5;i++)m(B(2.4,.12,.45),kayu,dx,dy,z0-1+i*.5,dm).rotation.y=Math.sin(i*7)*.015;
 for(let i=0;i<=panjang;i+=3.4)for(const s of [-1.15,1.15])m(T(.13,3.4),kayu,dx+s,dy-1.3,z0-1+i,dm);
 o.fisika.createCollider(RAPIER.ColliderDesc.cuboid(1.2,.08,panjang/2).setTranslation(dx,dy,z0-1+panjang/2-.25));
 for(const z of [z0+5,z0+14]){m(T(.05,1.4),kayu,dx-1.15,dy+.7,z);m(B(.22,.3,.22),lampu,dx-1.15,dy+1.5,z)}
 m(B(.6,.6,.6),kayu,dx+.7,dy+.36,z0+10);m(T(.3,.7),kayu,dx+.7,dy+.41,z0+11);
 const perahu=new THREE.Group();perahu.position.set(dx+2.8,.15,z0+13);g.add(perahu);
 const s=new THREE.Shape();s.moveTo(0,2.6);s.quadraticCurveTo(1.25,1,.9,-1.9);s.lineTo(-.9,-1.9);s.quadraticCurveTo(-1.25,1,0,2.6);
 const lubang=new THREE.Path(s.getPoints().map(p=>p.clone().multiplyScalar(.82)));const bibir=s.clone();bibir.holes=[lubang];
 m(new THREE.ExtrudeGeometry(bibir,{depth:.55,bevelSize:.08,bevelThickness:.08}).rotateX(Math.PI/2),kayu,0,.55,0,perahu);
 m(new THREE.ShapeGeometry(s).rotateX(Math.PI/2),new THREE.MeshStandardMaterial({color:'#5a3b22',side:THREE.DoubleSide}),0,.08,0,perahu);
 for(const z of [-.9,.5])m(B(1.6,.08,.3),kayu,0,.4,z,perahu);
 pasangAset('dermaga',dm,[0,1,2].map(i=>[dx,dy-1,z0-1+i*5.9,Math.PI] as [number,number,number,number]));
 pasangAset('perahu',perahu,[[0,-.05,0,0]]);
 const tx=-17,tz=z0-9,ty=o.tinggi(tx,tz),tenda=new THREE.Group();tenda.position.set(tx,ty,tz);g.add(tenda);
 for(const s2 of [-1,1]){m(B(.06,3,3.4),kain,s2*1.05,1.1,0,tenda).rotation.z=s2*.78;m(T(.06,2.4),kayu,0,1.15,s2*1.65,tenda)}
 m(B(1,.12,2.2),new THREE.MeshStandardMaterial({color:'#7d3f2c',roughness:1}),-.6,.08,-.2,tenda);m(B(.6,.14,.4),kain,-.6,.2,-1,tenda);
 m(T(.28,.4),kayu,.85,.2,.7,tenda);m(B(.6,.4,.45),kayu,.8,.2,-.9,tenda);m(B(.2,.28,.2),lampu,0,1.7,-1.2,tenda);
 const tenun=document.createElement('canvas');tenun.width=tenun.height=64;const w=tenun.getContext('2d')!;w.fillStyle='#b6a47c';w.fillRect(0,0,64,64);for(let i=0;i<64;i+=3){w.fillStyle='#0002';w.fillRect(i,0,1,64);w.fillRect(0,i,64,1)}for(let i=0;i<40;i++){w.fillStyle='#3a2a1214';w.fillRect(Math.random()*64,Math.random()*64,9,6)}
 const tx2=new THREE.CanvasTexture(tenun);tx2.colorSpace=THREE.SRGBColorSpace;tx2.wrapS=tx2.wrapT=THREE.RepeatWrapping;kain.map=kain.bumpMap=tx2;kain.color.set('#b3a27e');
 const sisi=(t:number[],z:number)=>{const h=new THREE.Shape();h.moveTo(t[0],t[1]);h.lineTo(t[2],t[3]);h.lineTo(t[4],t[5]);m(new THREE.ShapeGeometry(h),kain,0,0,z,tenda)};
 sisi([-2.1,0,2.1,0,0,2.17],-1.68);for(const a of [-1,1])sisi([a*2.1,0,a*1.05,0,0,2.17],1.68);
 m(T(.07,3.8),kayu,0,2.2,0,tenda).rotation.x=Math.PI/2;
 const tambang=new THREE.LineBasicMaterial({color:'#d8c393'});
 for(const a of [-1,1])for(const c of [-1,1]){tenda.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,2.2,c*1.85),new THREE.Vector3(a*1.3,.05,c*2.8)]),tambang));m(T(.05,.3),kayu,a*1.3,.12,c*2.8,tenda);m(B(.14,.1,3.5),kayu,a*2.1,.05,0,tenda)}
 pasangAset('tenda',tenda);
 const kotak=document.createElement('div');kotak.id='kapal';document.getElementById('hud')!.append(kotak);
 const tbl=(f:()=>void)=>{const e=document.createElement('button');e.onclick=f;kotak.append(e);return e};
 let jongkok=false;const px=dx+2.8,pz=z0+13;
 laut.dermaga=z0;
 const rumah={x:px,z:pz,h:0,v:0},kp={...rumah};
 const titikTurun=()=>{if(Math.abs(kp.x-dx)<5&&kp.z>z0-1&&kp.z<z0+18)return{x:dx,y:dy+1.2,z:THREE.MathUtils.clamp(kp.z,z0,z0+15)};
  for(let r=2;r<=5;r++)for(let i=0;i<16;i++){const x=kp.x+Math.cos(i*.393)*r,z=kp.z+Math.sin(i*.393)*r,y=o.tinggi(x,z);if(y>.2)return{x,y:y+1.2,z}}return null};
 const naik=tbl(()=>{if(tumpang.p){const t=titikTurun();if(!t)return o.info('Dekati dermaga atau pantai untuk turun');o.pindah(t);tumpang.p=tumpang.darat=null;laut.kapal=null;kp.v=0}
  else{tumpang.darat={x:dx,y:dy+1.2,z:pz};jongkok=false;kp.v=0;laut.kapal=kp;tumpang.p={x:kp.x,y:1.15,z:kp.z};o.info('Joystick: maju, mundur, belok')}});
 const posisi=tbl(()=>jongkok=!jongkok);
 const api=new THREE.PointLight('#ffac55',2,6);api.position.set(0,1.5,-.8);tenda.add(api);
 let duduk:any=null;const b=document.createElement('button');b.id='duduk';document.getElementById('hud')!.append(b);
 b.onclick=()=>{mulaiRehat('duduk',o)};
 const mini=document.createElement('canvas');mini.id='mini';mini.width=mini.height=200;document.getElementById('hud')!.append(mini);
 const darat=document.createElement('canvas');darat.width=darat.height=200;const dg=darat.getContext('2d')!;
 for(let i=0;i<200;i+=2)for(let j=0;j<200;j+=2){const y=o.tinggi((i-100)*1.8,(j-100)*1.8-62);dg.fillStyle=y<-1.5?'#0f4456':y<.2?'#2b8a93':y<1.3?'#dcc38a':y<4?'#57833a':y<9?'#3f6630':'#8b857a';dg.fillRect(i,j,2,2)}
 function gambar(cv:HTMLCanvasElement,zoom=1){const x=cv.getContext('2d')!,q=o.pos(),S=o.S(),z=cv===mini?1:Math.max(1,zoom);
  x.clearRect(0,0,200,200);x.fillStyle='#0f4456';x.fillRect(0,0,200,200);x.save();
  if(z>1){x.translate(100,100);x.scale(z,z);x.translate(-(q.x/1.8+100),-((q.z+62)/1.8+100))}
  x.drawImage(darat,0,0);
  const isiL:number[][]=[];const t=(wx:number,wz:number,w:string,l:string)=>{const px=wx/1.8,pz=(wz+62)/1.8;let ly=pz+100+3/z;if(cv!==mini){while(isiL.some(a=>Math.abs(a[0]-px)<46/z&&Math.abs(a[1]-ly)<10/z))ly+=10/z;isiL.push([px,ly])}x.fillStyle=w;x.strokeStyle='#08151b';x.lineWidth=2/z;x.beginPath();x.arc(px+100,pz+100,3.5/z,0,7);x.stroke();x.fill();if(cv!==mini){x.font=`600 ${9/z}px "Barlow Semi Condensed",sans-serif`;x.strokeText(l,px+100+5/z,ly);x.fillStyle='#fff';x.fillText(l,px+100+5/z,ly)}};
  t(o.raft.x,o.raft.z,'#f29a2e','Rakit');t(o.toko().x,o.toko().z,'#ffd23f','Pak Bahari');t(dx,z0+8,'#c98d5a','Dermaga');t(tx,tz,'#e9dcb5','Tenda');t(32,-165,'#ddd','Gunung');t(-32,-128,'#6ad','Danau');t(4,-170,'#aaa','Gua');t(62,-105,'#b86','Kapal Karam');for(const h of S.hewan)if(h.jinak&&!h.mati)t(h.x,h.z,'#7ee081',h.j);
  x.save();x.translate(q.x/1.8+100,(q.z+62)/1.8+100);x.rotate(-o.yaw());x.scale(1/z,1/z);x.fillStyle='#fff';x.strokeStyle='#d8461f';x.lineWidth=2.5;x.beginPath();x.moveTo(0,-9);x.lineTo(6,7);x.lineTo(0,3);x.lineTo(-6,7);x.closePath();x.stroke();x.fill();x.restore();x.restore();
  x.font='700 15px "Barlow Semi Condensed",sans-serif';x.textAlign='center';x.fillStyle='#ffd58a';for(const [h,a,b2] of [['U',100,15],['S',100,195],['B',10,105],['T',190,105]] as const)x.fillText(h,a,b2);x.textAlign='left'}
 return{tenda:{x:tx,z:tz},gambar,
  tick(dt:number){const q=o.pos(),S=o.S();if(laut.ulang||(!tumpang.p&&laut.kapal)){Object.assign(kp,rumah);laut.kapal=null;laut.ulang=false}
   const sx=Math.sin(kp.h),cz=Math.cos(kp.h),g0=gelombang(kp.x,kp.z);
   perahu.position.set(kp.x,g0*.8+.08,kp.z);perahu.rotation.order='YXZ';
   perahu.rotation.set((gelombang(kp.x-sx*2,kp.z-cz*2)-gelombang(kp.x+sx*2,kp.z+cz*2))*.2,kp.h,(gelombang(kp.x+cz,kp.z-sx)-gelombang(kp.x-cz,kp.z+sx))*.25);
   tickRehat(dt);if(duduk&&Math.hypot(q.x-duduk.x,q.z-duduk.z)>.4)duduk=null;if(duduk)S.stamina=Math.min(100,S.stamina+18*dt);
   if(tumpang.p)tumpang.p.y=perahu.position.y+(jongkok?.7:1.15);
   const dekatP=!!tumpang.p||Math.hypot(q.x-kp.x,q.z-kp.z)<4.5;naik.style.display=dekatP?'block':'none';posisi.style.display=tumpang.p?'block':'none';
   const t1=tumpang.p?'Turun':'Naik Perahu',t2=jongkok?'Bangun':'Duduk';if(naik.textContent!==t1)naik.textContent=t1;if(posisi.textContent!==t2)posisi.textContent=t2;if(tumpang.p&&jongkok)S.stamina=Math.min(100,S.stamina+12*dt);
   b.style.display=Math.hypot(q.x-tx,q.z-tz)<2.6?'block':'none';if(tumpang.p)b.style.display='none';if(b.textContent!=='Duduk')b.textContent='Duduk';gambar(mini)}}}
