import * as THREE from 'three';
// Semua material standar yang masih polos diberi serat/butiran + bump sesuai warnanya (kayu, batu, daun, anyaman).
const buat=(jenis:number)=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d')!;g.fillStyle='#e4e4e4';g.fillRect(0,0,128,128);
 for(let i=0;i<700;i++){const x=Math.random()*128,y=Math.random()*128,v=Math.random()<.55?'#00000030':'#ffffff55';g.fillStyle=g.strokeStyle=v;
  if(jenis===0)g.fillRect(x,y,1+Math.random()*2,8+Math.random()*26);else if(jenis===1){g.beginPath();g.arc(x,y,Math.random()*(i%25?2.5:9),0,7);g.fill()}
  else if(jenis===2){g.beginPath();g.moveTo(x,y);g.lineTo(x+10,y+(i%2?6:-6));g.stroke()}else g.fillRect(x-x%8,y-y%8+(i%2?3:0),i%2?8:3,i%2?3:8)}
 if(jenis===0){g.fillStyle='#0006';for(let x=0;x<128;x+=32)g.fillRect(x,0,2,128)}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t};
export function pasangTekstur(scene:THREE.Scene){const T=[0,1,2,3].map(buat),sudah=new WeakSet<THREE.Material>(),h={h:0,s:0,l:0};
 const sapu=()=>scene.traverse(o=>{const m=(o as THREE.Mesh).material as THREE.MeshStandardMaterial;if(!m?.isMeshStandardMaterial||sudah.has(m))return;sudah.add(m);
  if(m.map||m.transparent||m.vertexColors||m.emissive.getHex())return;m.color.getHSL(h,THREE.SRGBColorSpace);
  const t=T[h.s<.15?1:h.h>.18&&h.h<.45?2:h.l>.58?3:0];m.map=m.bumpMap=t;m.bumpScale=2.5;m.color.multiplyScalar(1.12);m.needsUpdate=true});
 sapu();setInterval(sapu,1500)}
