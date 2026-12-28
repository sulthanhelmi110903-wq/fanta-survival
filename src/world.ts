import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import * as THREE from 'three';
export const R=90;
const hash=(x:number,z:number)=>{const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)};
function noise(x:number,z:number){const i=Math.floor(x),k=Math.floor(z),f=x-i,g=z-k,u=f*f*(3-2*f),v=g*g*(3-2*g),L=THREE.MathUtils.lerp;
  return L(L(hash(i,k),hash(i+1,k),u),L(hash(i,k+1),hash(i+1,k+1),u),v)}
export function tinggiLama(x:number,z:number){const d=Math.hypot(x,z)/R+(noise(x*.04,z*.04)-.5)*.3;
  const d2=Math.hypot(x,z+125)/R+(noise(x*.05,z*.05)-.5)*.3;
  const darat=Math.max(THREE.MathUtils.smoothstep(1-d,0,.35),THREE.MathUtils.smoothstep(1-d2,0,.35));
  const bukit=Math.exp(-((x+25)**2+(z+30)**2)/500)*16;
  const gunung=Math.exp(-((x-32)**2+(z+165)**2)/420)*24;
  let h=-5+darat*(6.5+noise(x*.1,z*.1)*2+bukit+gunung);
  if(z<-85){const danau=1-THREE.MathUtils.smoothstep(Math.hypot(x+32,z+128),8,16),sungai=x>-32?1-THREE.MathUtils.smoothstep(Math.abs(z+128-Math.sin(x*.09)*9),1.5,5):0;h+=(-1.6-h)*Math.max(danau,sungai)*(h>-1.6?1:0)}
  return h}
function tinggiHalus(x:number,z:number){const h=tinggiLama(x,z);
 const rata=THREE.MathUtils.smoothstep(30-Math.hypot((x+2)*.8,z-64),0,10)*THREE.MathUtils.smoothstep(h,-.2,.9);return h+(.95-h)*rata}
const SIMPUL=new Map<number,number>();
export function tinggi(x:number,z:number):number{const u=(x+110)/(220/160),v=(z+235)/(345/251);if(u<0||v<0||u>=160||v>=251)return tinggiHalus(x,z);
 const i=Math.floor(u),k=Math.floor(v),f=u-i,g=v-k,s=(a:number,b:number)=>{const n=b*161+a;let h=SIMPUL.get(n);if(h===undefined){h=tinggiHalus(-110+a*(220/160),-235+b*(345/251));SIMPUL.set(n,h)}return h};
 const tr=s(i+1,k),bl=s(i,k+1);if(f+g<=1){const tl=s(i,k);return tl+f*(tr-tl)+g*(bl-tl)}const br=s(i+1,k+1);return br+(1-f)*(bl-br)+(1-g)*(tr-br)}
function butiran(){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d')!;
  for(let y=0;y<256;y+=2)for(let x=0;x<256;x+=2){const v=175+Math.random()*80|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(x,y,2,2)}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(45,45);return t}
function peta(t:THREE.CanvasTexture,kuat:number){const s=(t.image as HTMLCanvasElement),n=s.width,a=s.getContext('2d')!.getImageData(0,0,n,n).data,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d')!,o=g.createImageData(n,n),h=(x:number,y:number)=>a[(((y+n)%n)*n+(x+n)%n)*4]/255;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4,dx=(h(x-1,y)-h(x+1,y))*kuat,dy=(h(x,y+1)-h(x,y-1))*kuat,l=Math.hypot(dx,dy,1);o.data.set([(dx/l*.5+.5)*255,(dy/l*.5+.5)*255,(1/l*.5+.5)*255,255],i)}
  g.putImageData(o,0,0);const r=new THREE.CanvasTexture(c);r.wrapS=r.wrapT=THREE.RepeatWrapping;r.repeat.copy(t.repeat);return r}
export function buatDunia(scene:THREE.Scene){
  const uT={value:0},tex=butiran(),nor=peta(tex,2.4);
  const geo=new THREE.PlaneGeometry(220,345,160,251).rotateX(-Math.PI/2).translate(0,0,-62.5);
  const p=geo.attributes.position,warna:number[]=[],c=new THREE.Color();
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=tinggi(x,z);p.setY(i,y);
    const lereng=Math.abs(tinggi(x+1.2,z)-y)+Math.abs(tinggi(x,z+1.2)-y);c.set(y<.15?'#7d6a4c':y<1.1?'#e0c48d':lereng>1.1?'#6f6a5e':y<9?(noise(x*.12,z*.12)>.55?'#4d7030':'#62853a'):'#7a766a').offsetHSL((noise(x*.05,z*.05)-.5)*.03,.05,(noise(x*.3,z*.3)-.5)*.16);warna.push(c.r,c.g,c.b)}
  geo.setAttribute('color',new THREE.Float32BufferAttribute(warna,3));geo.computeVertexNormals();
  const tanah=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,map:tex,normalMap:nor,roughnessMap:tex,roughness:1}));
  tanah.receiveShadow=true;
  (tanah.material as THREE.Material).onBeforeCompile=s=>{s.uniforms.uT=uT;s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;');
   s.fragmentShader='uniform float uT;varying vec3 vW;float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat dk=1./(1.+length(vViewPosition)*.08);float bc=ns(vW.xz*.7)*.6+ns(vW.xz*3.1)*.4;float bt=ns(vW.xz*14.);diffuseColor.rgb*=1.+(bc-.5)*.35+(bt-.5)*.45*dk;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.5,smoothstep(.72,.85,ns(vW.xz*6.+7.))*dk);').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nfloat k=abs(sin(vW.x*2.+sin(vW.z*1.7+uT))*sin(vW.z*2.+sin(vW.x*1.3-uT)));totalEmissiveRadiance+=vec3(.12,.18,.16)*pow(1.-k,6.)*step(vW.y,0.)*smoothstep(-2.,0.,vW.y)+vec3(.5)*smoothstep(.28,.05,abs(vW.y-.12+sin(uT*1.3+vW.x*.4+vW.z*.3)*.07))*.35;')};scene.add(tanah);
    const airMat=new THREE.MeshStandardMaterial({color:'#127d8c',roughness:.12,metalness:.15,transparent:true,opacity:.68,depthWrite:false});
  // peta kedalaman laut dari tinggi terrain: dangkal toska, dalam biru pekat, busa di tepi
  const W=256,H=384,kd=new Uint8Array(W*H*4);
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const h=tinggi(-110+220*(i+.5)/W,-235+345*(j+.5)/H);kd.set([THREE.MathUtils.clamp(-h/4,0,1)*255,0,0,255],(j*W+i)*4)}
  const uDalam={value:new THREE.DataTexture(kd,W,H)};uDalam.value.magFilter=uDalam.value.minFilter=THREE.LinearFilter;uDalam.value.needsUpdate=true;
  airMat.onBeforeCompile=s=>{s.uniforms.uT=uT;s.uniforms.uDalam=uDalam;
    s.fragmentShader='uniform float uT;uniform sampler2D uDalam;varying vec3 vL;\n'+s.fragmentShader
     .replace('#include <color_fragment>',`#include <color_fragment>
vec2 uvD=vec2((vL.x+110.)/220.,(vL.z+235.)/345.);
float dl=(uvD.x<0.||uvD.x>1.||uvD.y<0.||uvD.y>1.)?1.:texture2D(uDalam,uvD).r;
diffuseColor.rgb=mix(vec3(.10,.42,.36),vec3(.004,.045,.10),smoothstep(0.,.85,dl));
float acak=sin(vL.x*1.9+uT*.7)*sin(vL.z*2.3-uT*.9);
float busa=smoothstep(.10,.015,dl+acak*.025)+smoothstep(.025,0.,abs(dl-.14-sin(uT*1.1+vL.x*.25+vL.z*.2)*.045))*.5*step(.2,acak+.6);
busa=clamp(busa,0.,1.);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.82,.9,.88),busa);
diffuseColor.a=max(mix(.5,.93,smoothstep(0.,.5,dl)),busa*.9);`)
     .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
vec2 r=vec2(cos(vL.x*2.7+vL.z*1.1+uT*1.9)+cos(vL.x*4.9-vL.z*3.7-uT*2.6),cos(vL.z*3.1-vL.x*.8+uT*1.5)+cos(vL.z*5.3+vL.x*2.9+uT*2.2));
float redam=1./(1.+length(vViewPosition)*.04);
normal=normalize(normal+mat3(viewMatrix)*vec3(r.x,0.,r.y)*.07*redam);`);
    s.vertexShader='uniform float uT;varying vec3 vL;\n'+s.vertexShader
    .replace('#include <beginnormal_vertex>','vec3 objectNormal=normalize(vec3(-cos(position.x*.35+uT)*.09-cos(position.x*1.3+position.z+uT*2.)*.08,1.,sin(position.z*.4+uT*.8)*.09-cos(position.z*1.7+uT*1.6)*.08));')
    .replace('#include <begin_vertex>','vL=position;vec3 transformed=position+vec3(0.,sin(position.x*.35+uT)*.12+cos(position.z*.4+uT*.8)*.1,0.);')};
  for(let i=0;i<4;i++)for(let j=0;j<4;j++)scene.add(new THREE.Mesh(new THREE.PlaneGeometry(225,225,75,75).rotateX(-Math.PI/2).translate(-337.5+i*225,0,-337.5+j*225),airMat));
  // pulau jauh: kedalaman
  for(const [x,z,s] of [[-260,-120,40],[210,-240,55],[280,160,30]]){const m=new THREE.Mesh(new THREE.ConeGeometry(s,s*.5,9),new THREE.MeshStandardMaterial({color:'#355a4a',flatShading:true}));m.position.set(x,s*.2,z);scene.add(m)}
  const d=new THREE.Object3D();
  function sebar(g:THREE.BufferGeometry,m:THREE.Material,n:number,min:number,max:number,atur:(o:THREE.Object3D)=>void,bayang=true){
    const im=new THREE.InstancedMesh(g,m,n*2);let k=0;
    for(let i=0;i<n*20&&k<n;i++){const x=(hash(i,n)-.5)*2*R,z=(hash(n,i+7)-.5)*2*R,y=tinggi(x,z);if(y<min||y>max)continue;
      d.position.set(x,y,z);d.rotation.set(0,hash(i,3)*6.28,0);d.scale.setScalar(.7+hash(i,5)*.7);atur(d);d.updateMatrix();im.setColorAt(k,c.setHSL(.1,.1,.8+hash(i,9)*.2));im.setMatrixAt(k++,d.matrix)}
    const awalUtara=k;for(let i=0;i<n*30&&k<awalUtara+n;i++){const x=(hash(i+5000,n)-.5)*2*R,z=(hash(n,i+9000)-.5)*2*R-125,y=tinggi(x,z);if(z>-88||y<min||y>max)continue;
      d.position.set(x,y,z);d.rotation.set(0,hash(i,3)*6.28,0);d.scale.setScalar(.8+hash(i,5)*.8);atur(d);d.updateMatrix();im.setColorAt(k,c.setHSL(.1,.1,.8));im.setMatrixAt(k++,d.matrix)}
    im.count=k;im.castShadow=bayang;im.receiveShadow=true;scene.add(im);return im}
  const batang=new THREE.CylinderGeometry(.18,.34,6,8,8).translate(0,3,0),bp=batang.attributes.position;
  for(let i=0;i<bp.count;i++){const y=bp.getY(i);bp.setX(i,bp.getX(i)*(1+(Math.round(y/.75)%2)*.12)+(y/6)**2*1.2)}
  batang.computeVertexNormals();
  const daun=new THREE.PlaneGeometry(4,1.3,16,2).translate(2,0,0),dp=daun.attributes.position;
  for(let i=0;i<dp.count;i++){const x=dp.getX(i),j=Math.round(x*4)%2;dp.setXYZ(i,x,-(x*x)*.13+Math.abs(dp.getY(i))*.3,dp.getY(i)*Math.sin(Math.PI*Math.min(.95,x/4+.08))*(j?.35:1))}
  daun.computeVertexNormals();
  const pelepah:THREE.BufferGeometry[]=[];for(let i=0;i<8;i++)pelepah.push(daun.clone().rotateZ(.25+(i%3)*.15).rotateY(i*.785).translate(1.2,6,0));
  const serat=(dasar:string,garis:string[],tegak:boolean)=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d')!;g.fillStyle=dasar;g.fillRect(0,0,256,256);
   for(let i=0;i<260;i++){g.strokeStyle=garis[i%garis.length];g.lineWidth=1+hash(i,3)*4;const a=hash(i,5)*256,b=hash(i,9)*256;g.beginPath();if(tegak){g.moveTo(a,b);g.lineTo(a+3,b+50)}else{g.moveTo(a,b);g.lineTo(a+40,b+(b<128?-14:14))}g.stroke()}
   const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
  const kayuT=serat('#8a6743',['#4a341f','#a58258','#6b4c2e'],true),daunT=serat('#4a8a32',['#2f6420','#7bab45','#3d7a28'],false),batuT=serat('#918c81',['#6f6a62','#b4afa2','#7d8268'],false);
  const rim=(m:THREE.MeshStandardMaterial,w:string,k:number)=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(${w})*pow(1.-abs(dot(normal,normalize(vViewPosition))),3.)*${k.toFixed(2)};`)};return m};
  const mBatang=new THREE.MeshStandardMaterial({color:'#8d7458',map:kayuT,normalMap:peta(kayuT,2),roughnessMap:kayuT,roughness:1}),mDaun=rim(new THREE.MeshStandardMaterial({map:daunT,normalMap:peta(daunT,1.4),side:THREE.DoubleSide,roughness:.8}),'1.,.72,.35',.16);
  const pohon=(g:THREE.BufferGeometry,m:THREE.Material)=>sebar(g,m,90,1.4,7,o=>{const s=o.scale.x;o.rotation.x=(hash(o.position.x,1)-.5)*.2;o.rotation.z=(hash(o.position.z,2)-.5)*.2;o.scale.y=s*(.75+hash(s,4)*.55)});
  const palem=[pohon(batang,mBatang),...pelepah.map(g=>pohon(g,mDaun))];
  const batu=new THREE.IcosahedronGeometry(1,2),rp=batu.attributes.position,v=new THREE.Vector3();
  for(let i=0;i<rp.count;i++){v.fromBufferAttribute(rp,i);v.multiplyScalar(.7+noise(v.x*2+v.y,v.z*2)*.55);rp.setXYZ(i,v.x,v.y*.65,v.z)}
  batu.computeVertexNormals();
  const warnai=(im:THREE.InstancedMesh)=>{const w=new THREE.Color();for(let i=0;i<im.count;i++)im.setColorAt(i,w.setHSL(.09+hash(i,31)*.14,.25,.72+hash(i,17)*.24))};
  palem.slice(1).forEach(warnai);
  const batuIM=sebar(batu,rim(new THREE.MeshStandardMaterial({map:batuT,normalMap:peta(batuT,3),roughnessMap:batuT,roughness:1}),'.7,.82,1.',.14),110,-.6,15,()=>{});warnai(batuIM);
  const hp:number[]=[];for(let i=0;i<7;i++){const a=i*2.4,x=Math.cos(a)*.14,z=Math.sin(a)*.14;hp.push(x-.03,0,z, x+.03,0,z, x*2.6,.3+(i%3)*.12,z*2.6)}
  const helai=new THREE.BufferGeometry();helai.setAttribute('position',new THREE.Float32BufferAttribute(hp,3));helai.setAttribute('normal',new THREE.Float32BufferAttribute(hp.map((_,i)=>i%3===1?1:0),3));
  const mRumput=new THREE.MeshStandardMaterial({color:'#86a844',side:THREE.DoubleSide,roughness:.9});
  const angin=(m:THREE.MeshStandardMaterial,k:number)=>{m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat ph=instanceMatrix[3][0]*.7+instanceMatrix[3][2]*.9;transformed.x+=sin(uT*1.7+ph)*${k}*max(position.y,0.);transformed.z+=cos(uT*1.3+ph)*${k*.6}*max(position.y,0.);\n#endif`)};return m};
  angin(mDaun,.035);const rumput=sebar(helai,angin(mRumput,.16),9000,1.4,9,()=>{},false);
  for(const [c,s] of [['#f2d14a',11],['#e86a8a',13],['#f4efe0',17]] as const)sebar(new THREE.IcosahedronGeometry(.07,0).translate(0,.25,0),new THREE.MeshStandardMaterial({color:c}),50+s,1.4,6,()=>{},false);
  sebar(new THREE.IcosahedronGeometry(.45,1).scale(1,.65,1).translate(0,.2,0),new THREE.MeshStandardMaterial({color:'#3d6b2c',flatShading:true,map:tex}),90,1.5,9,()=>{});
  // tajuk: 130 kartu daun beralpha, normal mengarah keluar agar cahaya lembut
  const cd=document.createElement('canvas');cd.width=cd.height=128;const gd=cd.getContext('2d')!;
  for(let i=0;i<46;i++){const x=20+hash(i,41)*88,y=20+hash(i,43)*88,a=hash(i,47)*6.28;gd.fillStyle=['#2f6a24','#43832e','#5c9a37','#79ad45'][i%4];gd.beginPath();gd.ellipse(x,y,15,6,a,0,6.29);gd.fill();
    gd.strokeStyle='#a9c96a';gd.lineWidth=1;gd.beginPath();gd.moveTo(x-Math.cos(a)*13,y-Math.sin(a)*13);gd.lineTo(x+Math.cos(a)*13,y+Math.sin(a)*13);gd.stroke()}
  const tDaun=new THREE.CanvasTexture(cd);tDaun.colorSpace=THREE.SRGBColorSpace;
  const kartu:THREE.BufferGeometry[]=[];
  for(let i=0;i<130;i++){const a=hash(i,51)*6.28,u=hash(i,53)*2-1,r=1.1+hash(i,57)*1.1,q=Math.sqrt(1-u*u),n=new THREE.Vector3(Math.cos(a)*q,u,Math.sin(a)*q);
    const k=new THREE.PlaneGeometry(1.15,1.15).rotateX(hash(i,59)*3-1.5).rotateY(hash(i,61)*6.28).translate(n.x*r,n.y*r*.7+5.7,n.z*r),nk=k.attributes.normal;
    for(let j=0;j<nk.count;j++)nk.setXYZ(j,n.x,n.y*.6+.4,n.z);kartu.push(k)}
  const tajuk=mergeGeometries(kartu)!;
  const mTajuk=new THREE.MeshStandardMaterial({map:tDaun,alphaTest:.45,side:THREE.DoubleSide,roughness:.85,emissive:'#16260c'});angin(mTajuk,.02);
  const hutanT=sebar(new THREE.CylinderGeometry(.22,.42,5.4,9).translate(0,2.7,0),mBatang,70,2.2,10,o=>{o.scale.multiplyScalar(1.1)});
  const hutanD=sebar(tajuk,mTajuk,70,2.2,10,o=>{o.scale.multiplyScalar(1.1)});warnai(hutanD);
  // bayangan kontak (AO) di pangkal pohon hutan, mengikuti kemiringan tanah
  const cAO=document.createElement('canvas');cAO.width=cAO.height=64;const gA=cAO.getContext('2d')!,rg=gA.createRadialGradient(32,32,3,32,32,32);
  rg.addColorStop(0,'rgba(0,0,0,.6)');rg.addColorStop(.5,'rgba(0,0,0,.25)');rg.addColorStop(1,'rgba(0,0,0,0)');gA.fillStyle=rg;gA.fillRect(0,0,64,64);
  const ao=new THREE.InstancedMesh(new THREE.PlaneGeometry(3,3).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cAO),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),hutanT.count);
  const atas=new THREE.Vector3(0,1,0),mAO=new THREE.Matrix4();
  for(let i=0;i<hutanT.count;i++){hutanT.getMatrixAt(i,mAO);v.setFromMatrixPosition(mAO);const {x,z}=v;
    d.position.set(x,tinggi(x,z)+.06,z);d.quaternion.setFromUnitVectors(atas,new THREE.Vector3(tinggi(x-.6,z)-tinggi(x+.6,z),1.2,tinggi(x,z-.6)-tinggi(x,z+.6)).normalize());d.scale.setScalar(1);d.updateMatrix();ao.setMatrixAt(i,d.matrix)}
  scene.add(ao);
  const kerikil=sebar(new THREE.DodecahedronGeometry(.09,0).scale(1,.5,1.3),new THREE.MeshStandardMaterial({color:'#948a78',roughness:.95}),2500,.6,9,()=>{},false);
  {const petak=new Map<string,number[]>(),mk=new THREE.Matrix4(),wk=new THREE.Color();
   for(let i=0;i<kerikil.count;i++){kerikil.getMatrixAt(i,mk);const k=Math.floor(mk.elements[12]/70)+':'+Math.floor(mk.elements[14]/70);let l=petak.get(k);if(!l)petak.set(k,l=[]);l.push(i)}
   for(const l of Array.from(petak.values())){const im=new THREE.InstancedMesh(kerikil.geometry,kerikil.material,l.length);l.forEach((i,n)=>{kerikil.getMatrixAt(i,mk);im.setMatrixAt(n,mk);kerikil.getColorAt(i,wk);im.setColorAt(n,wk)});im.receiveShadow=true;scene.add(im)}
   scene.remove(kerikil)}
  // rumput rapat hanya di sekitar pemain (LOD): dibangun ulang tiap pindah 3 m, mengecil di tepi
  const dekat=new THREE.InstancedMesh(rumput.geometry,rumput.material,6000);dekat.frustumCulled=false;dekat.receiveShadow=true;dekat.count=0;scene.add(dekat);
  let kx=1e9,kz=1e9,kr=-1;const tanahRapat=new Map<number,number>();
  const jauh=new THREE.InstancedMesh(mergeGeometries(kartu.slice(0,55))!,mTajuk,hutanD.count);jauh.count=0;jauh.receiveShadow=true;scene.add(jauh);
  const semua=Array.from({length:hutanD.count},(_,i)=>{const mx=new THREE.Matrix4(),w=new THREE.Color();hutanD.getMatrixAt(i,mx);hutanD.getColorAt(i,w);return{mx,w,p:new THREE.Vector3().setFromMatrixPosition(mx)}});
  hutanD.frustumCulled=jauh.frustumCulled=false;
  const lod=(px:number,pz:number)=>{let a=0,b=0;for(const t of semua){const m=Math.hypot(t.p.x-px,t.p.z-pz)<42?hutanD:jauh,i=m===hutanD?a++:b++;m.setMatrixAt(i,t.mx);m.setColorAt(i,t.w)}
    for(const [m,n] of [[hutanD,a],[jauh,b]] as const){m.count=n;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}};
  const rapat=(px:number,pz:number,r:number)=>{if(Math.hypot(px-kx,pz-kz)<3&&r===kr)return;kx=px;kz=pz;kr=r;lod(px,pz);let n=0;const s=.42,m=Math.ceil(r/s),ix=Math.round(px/s),iz=Math.round(pz/s);
    for(let a=ix-m;a<=ix+m;a++)for(let b=iz-m;b<=iz+m;b++){if(n>=6000)break;const h1=hash(a,b),h2=hash(b+31,a),x=(a+h1-.5)*s,z=(b+h2-.5)*s,j=Math.hypot(x-px,z-pz);if(j>r)continue;
      const kunci=a*100000+b;let y=tanahRapat.get(kunci);if(y===undefined){y=tinggi(x,z);if(y<1.4||y>9||Math.abs(tinggi(x+.6,z)-y)>.5)y=NaN;tanahRapat.set(kunci,y)}if(y!==y)continue;
      d.position.set(x,y-.02,z);d.rotation.set(0,h1*6.28,0);d.scale.setScalar((.55+h2*.7)*Math.min(1,(r-j)/4));d.updateMatrix();
      dekat.setColorAt(n,c.setHSL(.2+h1*.08,.3,.62+h2*.3));dekat.setMatrixAt(n++,d.matrix)}
    dekat.count=n;dekat.instanceMatrix.needsUpdate=true;if(dekat.instanceColor)dekat.instanceColor.needsUpdate=true};
  // rimba tropis lebat di belakang latar menu (hanya tampil di menu, tidak menambah beban gameplay)
  const rimbaMenu=new THREE.Group();scene.add(rimbaMenu);let jadi=false;
  const isiRimba=(rx:number,rz:number)=>{if(jadi)return;jadi=true;
  const letak:THREE.Vector3[]=[];for(let i=0;i<4000&&letak.length<420;i++){const j=13+hash(i,71)*40,s=(hash(i,73)-.5)*56,x=rx+(j+s)*.707,z=rz+(s-j)*.707,y=tinggi(x,z);if(y>.6&&y<10)letak.push(new THREE.Vector3(x,y,z))}
  const tanam=(g:THREE.BufferGeometry,m:THREE.Material,list:THREE.Vector3[],atur:(i:number)=>void)=>{const im=new THREE.InstancedMesh(g,m,list.length);list.forEach((p,i)=>{d.position.copy(p);d.rotation.set(0,hash(i,75)*6.28,0);d.scale.setScalar(1);atur(i);d.updateMatrix();im.setMatrixAt(i,d.matrix)});rimbaMenu.add(im)};
  const pohonM=letak.filter((_,i)=>i%3===0),besar=(i:number)=>d.scale.setScalar(.8+hash(i,77)*.7);
  tanam(new THREE.CylinderGeometry(.18,.36,5.4,7).translate(0,2.7,0),mBatang,pohonM,besar);
  tanam(mergeGeometries(kartu.slice(0,70))!,mTajuk,pohonM,besar);
  tanam(mergeGeometries(kartu.slice(70,100))!,mTajuk,letak,i=>{d.position.y-=1.9;d.scale.set(.6+hash(i,79)*.4,.4+hash(i,81)*.35,.6+hash(i,79)*.4)})};
  return{isiRimba,rimbaMenu,rapat,geo,uT,palem,rumput,batu:batuIM,tex,nor}}
