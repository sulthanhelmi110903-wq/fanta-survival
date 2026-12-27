import {pasangAset} from './aset';
import * as THREE from 'three';
// Joran POV, benang ke pelampung, animasi lempar/tarik, dan ikan hasil tangkapan.
export function pasangJoran(scene:THREE.Scene,cam:THREE.Camera,pelampung:THREE.Object3D){
 const c=document.createElement('canvas');c.width=16;c.height=128;const g=c.getContext('2d')!;g.fillStyle='#b98d4f';g.fillRect(0,0,16,128);for(let y=0;y<128;y+=22){g.fillStyle='#5e4122';g.fillRect(0,y,16,3)}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const bambu=new THREE.MeshStandardMaterial({map:t,bumpMap:t,roughness:.6});
 const joran=new THREE.Group();joran.position.set(.32,-.32,-.55);cam.add(joran);
 const batang=new THREE.Mesh(new THREE.CylinderGeometry(.006,.018,1.3,8).translate(0,.65,0),bambu),gagang=new THREE.Mesh(new THREE.CylinderGeometry(.026,.026,.22,10),new THREE.MeshStandardMaterial({color:'#3a2a1c',roughness:1}));
 const ujung=new THREE.Object3D();ujung.position.y=1.3;joran.add(batang,gagang,ujung);pasangAset('pancing',joran,[[0,-.12,0]],c=>(c as THREE.Mesh).isMesh);
 const titik=new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(36),3));const benang=new THREE.Line(titik,new THREE.LineBasicMaterial({color:'#f4f1e4'}));benang.frustumCulled=false;scene.add(benang);
 const ikan=new THREE.Group(),sisik=new THREE.MeshStandardMaterial({color:'#8fa9b5',metalness:.4,roughness:.35});const badan=new THREE.Mesh(new THREE.SphereGeometry(.09,16,10),sisik);badan.scale.set(.6,1.9,.9);const ekor=new THREE.Mesh(new THREE.ConeGeometry(.08,.12,4),sisik);ekor.position.y=-.21;ikan.add(badan,ekor);scene.add(ikan);
 const a=new THREE.Vector3(),b=new THREE.Vector3(),sasaran=new THREE.Vector3();let lempar=0,pamer=0,lalu=false;
 return{dapat(){pamer=2.5},tick(dt:number,fase:number|null){const ada=fase!==null,s=performance.now()/1000;pamer=Math.max(0,pamer-dt);
  if(ada&&!lalu){lempar=.7;sasaran.copy(pelampung.position)}lalu=ada;lempar=Math.max(0,lempar-dt);
  joran.visible=ada||pamer>0;benang.visible=joran.visible;ikan.visible=pamer>0;if(!joran.visible)return;
  joran.rotation.set(-.85+(lempar?Math.sin((1-lempar/.7)*Math.PI*2)*.8:0)+(fase===1?.28+Math.sin(s*22)*.05:0)+(pamer?.4:0),0,.12);
  cam.updateMatrixWorld();ujung.getWorldPosition(a);
  if(pamer){b.copy(a).y-=.55;ikan.position.copy(b).y-=.18;ikan.rotation.z=Math.sin(s*14)*.3}
  else{if(lempar){const u=1-lempar/.7;pelampung.position.lerpVectors(a,sasaran,u).y+=Math.sin(u*Math.PI)*1.2}else{pelampung.position.x=sasaran.x;pelampung.position.z=sasaran.z}b.copy(pelampung.position)}
  const p=titik.attributes.position as THREE.BufferAttribute;for(let i=0;i<12;i++){const u=i/11;p.setXYZ(i,a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u-(fase===0&&!lempar?Math.sin(u*Math.PI)*.25:0),a.z+(b.z-a.z)*u)}p.needsUpdate=true}}}
