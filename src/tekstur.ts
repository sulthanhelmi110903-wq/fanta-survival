import * as THREE from 'three';
// Semua material standar yang masih polos diberi serat/butiran + bump sesuai warnanya (kayu, batu, daun, anyaman).
const buat=(jenis:number)=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d')!;g.fillStyle='#e4e4e4';g.fillRect(0,0,128,128);
 for(let i=0;i<700;i++){const x=Math.random()*128,y=Math.random()*128,v=Math.random()<.55?'#00000030':'#ffffff55';g.fillStyle=g.strokeStyle=v;
  if(jenis===0)g.fillRect(x,y,1+Math.random()*2,8+Math.random()*26);else if(jenis===1){g.beginPath();g.arc(x,y,Math.random()*(i%25?2.5:9),0,7);g.fill()}
  else if(jenis===2){g.beginPath();g.moveTo(x,y);g.lineTo(x+10,y+(i%2?6:-6));g.stroke()}else g.fillRect(x-x%8,y-y%8+(i%2?3:0),i%2?8:3,i%2?3:8)}
 if(jenis===0){g.fillStyle='#0006';for(let x=0;x<128;x+=32)g.fillRect(x,0,2,128)}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t};
// Normal dan roughness diturunkan dari kanvas yang sama.
const turunan=(t:THREE.CanvasTexture,kasar:boolean)=>{const s=t.image as HTMLCanvasElement,n=s.width,c=document.createElement('canvas');c.width=c.height=n;const d=s.getContext('2d')!.getImageData(0,0,n,n).data,g=c.getContext('2d')!,o=g.createImageData(n,n),h=(x:number,y:number)=>d[(((y+n)%n)*n+(x+n)%n)*4]/255;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4;if(kasar){const v=255-h(x,y)*60;o.data.set([v,v,v,255],i)}else{const dx=(h(x-1,y)-h(x+1,y))*2,dy=(h(x,y+1)-h(x,y-1))*2,l=Math.hypot(dx,dy,1);o.data.set([(dx/l*.5+.5)*255,(dy/l*.5+.5)*255,(1/l*.5+.5)*255,255],i)}}
 g.putImageData(o,0,0);const r=new THREE.CanvasTexture(c);r.wrapS=r.wrapT=THREE.RepeatWrapping;return r};
const rimK={value:0},dipakai:[THREE.MeshStandardMaterial,THREE.Texture][]=[];let mutu=1;
export function mutuTekstur(q:number){mutu=q;rimK.value=[0,0,.1,.13][q];for(const [m,n] of dipakai){m.normalMap=q?n:null;m.needsUpdate=true}}
export function pasangTekstur(scene:THREE.Scene){const T=[0,1,2,3].map(buat),sudah=new WeakSet<THREE.Material>(),N=T.map(x=>turunan(x,false)),R=T.map(x=>turunan(x,true)),h={h:0,s:0,l:0};
 const sapu=()=>scene.traverse(o=>{const m=(o as THREE.Mesh).material as THREE.MeshStandardMaterial;if(!m?.isMeshStandardMaterial||sudah.has(m))return;sudah.add(m);
  if(m.map||m.transparent||m.vertexColors||m.emissive.getHex())return;m.color.getHSL(h,THREE.SRGBColorSpace);
  const i=h.s<.15?1:h.h>.18&&h.h<.45?2:h.l>.58?3:0;m.map=T[i];m.roughnessMap=R[i];m.roughness=1;dipakai.push([m,N[i]]);m.normalMap=mutu?N[i]:null;
  m.onBeforeCompile=s=>{s.uniforms.rimK=rimK;s.fragmentShader='uniform float rimK;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.,.72,.45)*rimK*pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);')};m.customProgramCacheKey=()=>'rim';m.color.multiplyScalar(1.12);m.needsUpdate=true});
 sapu();setInterval(sapu,1500)}
