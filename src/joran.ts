import {pasangAset} from './aset';
import * as THREE from 'three';
import {pasangPamer,type Tangkapan} from './pamer';
import {bobot} from './gerak';
// Joran POV yang melengkung, benang bergetar ke pelampung, animasi lempar/tarik, dan pertunjukan hasil tangkapan.
export function pasangJoran(scene:THREE.Scene,cam:THREE.Camera,pelampung:THREE.Object3D){
 const c=document.createElement('canvas');c.width=16;c.height=128;const g=c.getContext('2d')!;g.fillStyle='#b98d4f';g.fillRect(0,0,16,128);for(let y=0;y<128;y+=22){g.fillStyle='#5e4122';g.fillRect(0,y,16,3)}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const bambu=new THREE.MeshStandardMaterial({map:t,bumpMap:t,roughness:.6});
 const joran=new THREE.Group();joran.position.set(.37,-.42,-.7);joran.scale.setScalar(.8);cam.add(joran); // sudut kanan bawah, skala normal
 const batang=new THREE.Mesh(new THREE.CylinderGeometry(.006,.018,1.3,8,24).translate(0,.65,0),bambu),gagang=new THREE.Mesh(new THREE.CylinderGeometry(.026,.026,.22,10),new THREE.MeshStandardMaterial({color:'#3a2a1c',roughness:1}));
 const asal=Float32Array.from(batang.geometry.attributes.position.array as Float32Array);batang.frustumCulled=gagang.frustumCulled=false;batang.castShadow=gagang.castShadow=false;
 const ujung=new THREE.Object3D();ujung.position.y=1.3;joran.add(batang,gagang,ujung);pasangAset('pancing',joran,[[0,-.12,0]],c=>(c as THREE.Mesh).isMesh);
 const titik=new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(72),3));const benang=new THREE.Line(titik,new THREE.LineBasicMaterial({color:'#f4f1e4'}));benang.frustumCulled=false;scene.add(benang);
 const pamer=pasangPamer(scene,cam);
 addEventListener('fs-tangkapan',e=>{dariJoran=false;pamer.tampil((e as CustomEvent<Tangkapan>).detail)});
 const a=new THREE.Vector3(),b=new THREE.Vector3(),sasaran=new THREE.Vector3();let lempar=0,lalu=false,lengkung=0,tahan=0,batangAsli=false,dariJoran=false,riak=0;
 // batang GLB hanya punya titik di kedua ujung, jadi diganti batang beruas; gagang dan gulungan GLB tetap
 const lenturkan=(k:number)=>{const p=batang.geometry.attributes.position,arr=p.array as Float32Array;for(let i=0;i<asal.length;i+=3){const h=Math.max(0,asal[i+1]/1.3);arr[i+2]=asal[i+2]-k*h*h}p.needsUpdate=true;batang.geometry.computeVertexNormals();ujung.position.set(0,1.3,-k)};
 return{
  dapat(h:Tangkapan){tahan=bobot(h.kg);dariJoran=true;return pamer.tampil(h,sasaran)},
  batal(){pamer.batal()},
  tick(dt:number,fase:number|null,tarik=0,lawan?:Tangkapan,tampil=true){const ada=fase!==null,s=performance.now()/1000;
  if(!tampil){joran.visible=benang.visible=false;pamer.sembunyi(true);lalu=ada;return}pamer.sembunyi(false);
  if(ada&&!lalu){pamer.batal();lempar=.7;sasaran.copy(pelampung.position)}lalu=ada;lempar=Math.max(0,lempar-dt);pamer.tick(dt);
  if(!batangAsli&&joran.userData.t8){const asliGlb=joran.getObjectByName('Cylinder');if(asliGlb){asliGlb.visible=false;batang.visible=true;batangAsli=true}
   for(const c of joran.children){if(c===batang||c===gagang||c===ujung)continue;c.traverse(m=>{m.castShadow=false;m.frustumCulled=false});
    const sz=new THREE.Box3().setFromObject(c).getSize(new THREE.Vector3()),maks=Math.max(sz.x,sz.y,sz.z);
    if(maks>1.15)c.scale.multiplyScalar(1.15/maks)}}
  joran.visible=ada||(dariJoran&&pamer.aktif());benang.visible=joran.visible;if(!joran.visible){lengkung=0;return}
  const tegang=fase===1?.35+.65*Math.min(1,tarik/100):0,berat=fase===1&&lawan?bobot(lawan.kg):0;
  // perlawanan ikan legendaris: cipratan dan gelombang besar berulang di pelampung
  if(fase===1&&lawan?.legendaris&&(riak-=dt)<=0){riak=.7;pamer.riak(pelampung.position)}
  const sasarLengkung=tegang?.1+tegang*.22+berat*.3+Math.sin(s*13)*(.02+berat*.04):pamer.dipegang()?.08+tahan*.34:!ada&&pamer.aktif()?.2+tahan*.3:lempar?Math.sin(lempar/.7*Math.PI)*.18:0;
  lengkung+=(sasarLengkung-lengkung)*Math.min(1,dt*10);lenturkan(lengkung);
  joran.rotation.set(-.85+(lempar?Math.sin((1-lempar/.7)*Math.PI*2)*.8:0)+(tegang?.28+Math.sin(s*22)*.05:0)+(!ada&&pamer.aktif()?.4:0),0,.12);
  cam.updateMatrixWorld();ujung.getWorldPosition(a);
  if(!ada){if(pamer.dipegang())b.copy(pamer.mulut);else b.copy(sasaran)}
  else{if(lempar){const u=1-lempar/.7;pelampung.position.lerpVectors(a,sasaran,u).y+=Math.sin(u*Math.PI)*1.2}else{pelampung.position.x=sasaran.x;pelampung.position.z=sasaran.z}b.copy(pelampung.position)}
  const p=titik.attributes.position as THREE.BufferAttribute;for(let i=0;i<24;i++){const u=i/23,getar=Math.sin(u*Math.PI)*Math.sin(u*28-s*55)*.018*tegang*(1+berat*1.6);
   p.setXYZ(i,a.x+(b.x-a.x)*u+getar,a.y+(b.y-a.y)*u-(fase===0&&!lempar?Math.sin(u*Math.PI)*.25:0)+getar,a.z+(b.z-a.z)*u)}p.needsUpdate=true}}}
