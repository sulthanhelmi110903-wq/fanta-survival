import * as THREE from 'three';
// Efek ultimate: daun jatuh, percikan air, jejak kaki, kilat kerusakan, ledakan panen.
export function pasangUltimate(scene:THREE.Scene,cam:THREE.Camera,tinggi:(x:number,z:number)=>number){
  const N=240,pos=new Float32Array(N*3),fase=new Float32Array(N);
  for(let i=0;i<N;i++){pos.set([(Math.random()-.5)*36,Math.random()*7,(Math.random()-.5)*36],i*3);fase[i]=Math.random()*6.28}
  const gDaun=new THREE.BufferGeometry();gDaun.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const daun=new THREE.Points(gDaun,new THREE.PointsMaterial({color:'#7fae3f',size:.14,transparent:true,opacity:.85,depthWrite:false}));
  daun.frustumCulled=false;scene.add(daun);
  const jejak=new THREE.InstancedMesh(new THREE.CircleGeometry(.11,10).rotateX(-Math.PI/2),
    new THREE.MeshBasicMaterial({color:'#3a2c1c',transparent:true,opacity:.35,depthWrite:false}),60);
  jejak.frustumCulled=false;let ji=0;const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),s=new THREE.Vector3(1,1,1.7),v=new THREE.Vector3();
  for(let i=0;i<60;i++){m4.makeScale(0,0,0);jejak.setMatrixAt(i,m4)}scene.add(jejak);
  const cincin=new THREE.Mesh(new THREE.RingGeometry(.2,.3,24).rotateX(-Math.PI/2),
    new THREE.MeshBasicMaterial({color:'#dff6ff',transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}));
  scene.add(cincin);let cincinT=0;
  // bintang malam: kubah titik yang ikut kamera, muncul saat cahaya berubah biru bulan
  const bp=new Float32Array(900*3);for(let i=0;i<900;i++){const a=Math.random()*6.283,y=.08+Math.random()*.92,r=Math.sqrt(1-y*y);bp.set([Math.cos(a)*r*600,y*600,Math.sin(a)*r*600],i*3)}
  const gB=new THREE.BufferGeometry();gB.setAttribute('position',new THREE.BufferAttribute(bp,3));
  const bintang=new THREE.Points(gB,new THREE.PointsMaterial({color:'#e8efff',size:1.6,sizeAttenuation:false,transparent:true,opacity:0,depthWrite:false,fog:false}));
  bintang.frustumCulled=false;scene.add(bintang);
  const surya=scene.children.find(o=>(o as THREE.DirectionalLight).isDirectionalLight) as THREE.DirectionalLight|undefined;
  // kunang-kunang malam di sekitar pemain
  const kk=new Float32Array(60*3);for(let i=0;i<60;i++)kk.set([(Math.random()-.5)*26,.3+Math.random()*2.2,(Math.random()-.5)*26],i*3);
  const gK=new THREE.BufferGeometry();gK.setAttribute('position',new THREE.BufferAttribute(kk,3));
  const kunang=new THREE.Points(gK,new THREE.PointsMaterial({color:'#e6ff7a',size:.09,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));kunang.frustumCulled=false;kunang.visible=false;scene.add(kunang);
  const kilat=document.createElement('div');kilat.id='kilat-rusak';
  kilat.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:40;opacity:0;background:radial-gradient(transparent 55%,rgba(190,20,10,.55))';
  document.body.append(kilat);let kilatT=0;
  addEventListener('fs-buru',()=>{kilatT=.6});
  let terakhir=new THREE.Vector3(1e9,0,1e9),kaki=0;
  return function tickUltimate(w:number,dt:number,diMenu:boolean){
    if(surya){const malam=surya.intensity<=.5&&surya.color.b>surya.color.r&&!diMenu,m=bintang.material as THREE.PointsMaterial;m.opacity+=((malam?.9:0)-m.opacity)*Math.min(1,dt*2);bintang.visible=m.opacity>.02;bintang.position.copy(cam.position);kunang.visible=malam;if(malam){kunang.position.set(cam.position.x+Math.sin(w*.3),cam.position.y-1.7+Math.sin(w*.9)*.15,cam.position.z+Math.cos(w*.23));(kunang.material as THREE.PointsMaterial).opacity=.55+Math.sin(w*3)*.4}}
    const p=cam.position;daun.position.set(p.x,p.y-1,p.z);
    const a=gDaun.attributes.position as THREE.BufferAttribute;
    for(let i=0;i<N;i++){let y=a.getY(i)-dt*(.35+Math.sin(fase[i])*.15);if(y<0)y=7;
      a.setXYZ(i,a.getX(i)+Math.sin(w*1.4+fase[i])*dt*.7,y,a.getZ(i)+Math.cos(w+fase[i])*dt*.5)}
    a.needsUpdate=true;daun.visible=!diMenu;
    if(!diMenu&&p.y<2.2&&Math.hypot(p.x-terakhir.x,p.z-terakhir.z)>.7){
      terakhir.copy(p);kaki^=1;const y=tinggi(p.x,p.z);
      if(y>.15&&y<2.6){e.set(0,Math.atan2(p.x-terakhir.x,1),0);q.setFromEuler(e);
        v.set(p.x+(kaki?.16:-.16),y+.03,p.z);m4.compose(v,q,s);jejak.setMatrixAt(ji++%60,m4);jejak.instanceMatrix.needsUpdate=true}
      if(y<.4){cincin.position.set(p.x,.06,p.z);cincinT=1}}
    if(cincinT>0){cincinT-=dt*1.4;const k=1-Math.max(cincinT,0);cincin.scale.setScalar(1+k*4);
      (cincin.material as THREE.MeshBasicMaterial).opacity=Math.max(cincinT,0)*.7}
    if(kilatT>0){kilatT-=dt;kilat.style.opacity=String(Math.max(kilatT,0))}
  };
}
