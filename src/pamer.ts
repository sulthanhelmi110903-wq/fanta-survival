// Pertunjukan hasil tangkapan: model bergerak sesuai jenis dan berat, percikan, gelombang, momen LEGENDARIS.
import * as THREE from 'three';
import {lentur,bobot} from './gerak';
import {sfx} from './sfx';
import {IKON_LAUT} from './ikonlaut';
export type Tangkapan={ikon:string,bentuk:string,warna:string,nama:string,cm:number,kg:number,legendaris:boolean,dilepas?:boolean};
const BOLA=new THREE.SphereGeometry(.5,28,18),KERUCUT=new THREE.ConeGeometry(.5,1,10,8);
function sisik(){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d')!;g.fillStyle='#e8e8e8';g.fillRect(0,0,128,128);
  g.strokeStyle='#a8a8a8';g.lineWidth=1.5;for(let y=0;y<17;y++)for(let x=0;x<17;x++){g.beginPath();g.arc(x*8+(y%2)*4,y*8,5,0,Math.PI);g.stroke()}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,2);t.colorSpace=THREE.SRGBColorSpace;return t}
let tekSisik:THREE.Texture|undefined;
function model(jenis:string,warna:string){
  tekSisik??=sisik();
  const g=new THREE.Group(),dasar=new THREE.Color(warna),perut=dasar.clone().lerp(new THREE.Color('#f2efe2'),.75);
  const bersisik=['ikan','gemuk','panjang','tuna'].includes(jenis);
  const kulit=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.25,side:THREE.DoubleSide,map:bersisik?tekSisik:null,bumpMap:bersisik?tekSisik:null});
  const hitam=new THREE.MeshStandardMaterial({color:'#0c0c0c',roughness:.15});
  const bagian:{geo:THREE.BufferGeometry,asal:Float32Array}[]=[];
  // tiap bagian dipanggang ke ruang model lalu dilentur per titik setiap frame
  const t=(sumber:THREE.BufferGeometry,sx:number,sy:number,sz:number,x=0,y=0,z=0,rx=0,ry=0,rz=0,gelap=1,mata=false)=>{
    const geo=sumber.clone().applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(sx,sy,sz)));
    const p=geo.attributes.position,w=new Float32Array(p.count*3),c=new THREE.Color();
    for(let i=0;i<p.count;i++){c.copy(perut).lerp(dasar,THREE.MathUtils.smoothstep(p.getY(i),-.07,.05)).multiplyScalar(gelap);
      if(jenis==='ular'&&Math.floor((p.getZ(i)+.6)*14)%2)c.set('#e8e4d4');w.set([c.r,c.g,c.b],i*3)}
    geo.setAttribute('color',new THREE.BufferAttribute(w,3));
    const m=new THREE.Mesh(geo,mata?hitam:kulit);m.frustumCulled=false;g.add(m);bagian.push({geo,asal:Float32Array.from(p.array as Float32Array)})};
  const mata=(x:number,y:number,z:number,r=.04)=>{for(const s of[-1,1])t(BOLA,r,r,r,s*x,y,z,0,0,0,1,true)};
  const PI=Math.PI;
  if(jenis==='pari'){t(BOLA,1.1,.09,.7);t(KERUCUT,.035,.75,.035,0,0,-.68,-PI/2,0,0,.6);mata(.1,.06,.24)}
  else if(jenis==='kepiting'){t(BOLA,.8,.28,.55);for(const s of[-1,1]){t(BOLA,.1,.09,.28,s*.3,0,.28,0,s*.5,0,.8);t(BOLA,.22,.16,.26,s*.4,.01,.45);
      for(const z of[-.22,-.05,.12])t(BOLA,.42,.055,.07,s*.53,-.05,z,0,0,-s*.25,.7)}mata(.1,.17,.24,.06)}
  else if(jenis==='udang'||jenis==='lobster'){for(let i=0;i<9;i++){const r=.22-Math.abs(i-2)*.018;t(BOLA,r,r,.15,0,0,.34-i*.095,0,0,0,i%2?.8:1)}
    t(KERUCUT,.26,.16,.03,0,0,-.5,-PI/2);mata(.09,.07,.39);for(const s of[-1,1]){t(KERUCUT,.012,.55,.012,s*.08,.05,.62,PI/2,0,-s*.25);
      if(jenis==='lobster'){t(BOLA,.06,.05,.22,s*.15,-.02,.44,0,s*.35,0,.8);t(BOLA,.16,.1,.24,s*.22,-.02,.62)}
      for(let i=0;i<4;i++)t(KERUCUT,.015,.14,.015,s*.07,-.12,.22-i*.09,PI,0,s*.3,.7)}}
  else if(jenis==='cumi'||jenis==='sotong'||jenis==='gurita'){const gur=jenis==='gurita';
    if(gur)t(BOLA,.5,.45,.5,0,0,.12);else{t(BOLA,jenis==='sotong'?.42:.28,.22,.65,0,0,.18);t(BOLA,jenis==='sotong'?.62:.55,.025,jenis==='sotong'?.6:.24,0,0,jenis==='sotong'?.18:.4,0,0,0,.85)}
    for(let i=0;i<8;i++){const a=i*PI/4;t(KERUCUT,gur?.09:.055,.6,gur?.09:.055,Math.cos(a)*.09,Math.sin(a)*.07,-.45,-PI/2,0,0,.85)}mata(.13,.05,-.08,.07)}
  else if(jenis==='ular'){for(let i=0;i<30;i++){const r=.085*(i<3?.7+i*.1:1-Math.max(0,i-20)*.08);t(BOLA,r,r,.08,0,0,.5-i*.034)}mata(.03,.025,.5,.022)}
  else if(jenis==='kerang'){t(BOLA,.85,.22,.7,0,.07,0);t(BOLA,.85,.2,.7,0,-.07,0,0,0,0,.75)}
  else if(jenis==='bintang'){for(let i=0;i<5;i++){const a=i*1.2566;t(BOLA,.2,.1,.6,Math.sin(a)*.27,0,Math.cos(a)*.27,0,a)}}
  else if(jenis==='bulubabi'){t(BOLA,.45,.4,.45);for(let i=0;i<40;i++){const e=1-2*(i+.5)/40,r=Math.sqrt(1-e*e),d=new THREE.Vector3(Math.cos(i*2.4)*r,e,Math.sin(i*2.4)*r);
      const q=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d));t(KERUCUT,.025,.45,.025,d.x*.33,d.y*.3,d.z*.33,q.x,q.y,q.z,.7)}}
  else if(jenis==='teripang'){t(BOLA,.32,.26,.95);for(let i=0;i<14;i++)t(BOLA,.07,.07,.07,(i%2?.09:-.09),.11,i*.055-.38,0,0,0,.6)}
  else if(jenis==='ubur'){t(BOLA,.75,.45,.75,0,.1,0);for(let i=0;i<9;i++)t(KERUCUT,.035,.6,.035,Math.sin(i*.7)*.22,-.3,Math.cos(i*.7)*.22,PI,0,0,.8)}
  else if(jenis==='kudalaut'){for(let i=0;i<14;i++){const r=.17-i*.009;t(BOLA,r,r,r,0,.4-i*.062,i>9?(i-9)*.045:0)}t(KERUCUT,.06,.24,.06,0,.42,.14,PI/2);mata(.06,.44,.05,.03)}
  else if(jenis==='penyu'){t(BOLA,.72,.32,.8);t(BOLA,.22,.18,.28,0,0,.48,0,0,0,.8);for(const s of[-1,1])for(const z of[.2,-.28])t(BOLA,.45,.04,.17,s*.42,-.05,z,0,s*(z>0?-.5:.6),0,.75);mata(.09,.05,.55)}
  else{const tb=jenis==='panjang'||jenis==='marlin'?.17:jenis==='gemuk'?.42:jenis==='hiu'?.22:.29;
    t(BOLA,tb*.55,tb,.82,0,0,.04);t(BOLA,tb*.2,tb*.35,.25,0,0,-.35);
    for(const s of[-1,1]){t(KERUCUT,.025,.26,.09,0,s*.08,-.49,-PI/2+s*.75,0,0,.65);t(KERUCUT,.14,.2,.015,s*tb*.33,-tb*.2,.14,-PI/2-.4,0,s*.6,.7)}
    t(KERUCUT,.02,jenis==='hiu'||jenis==='marlin'?.24:.13,jenis==='marlin'?.42:.2,0,tb*.54,-.02,-.5,0,0,.55);
    if(jenis==='marlin')t(KERUCUT,.035,.45,.035,0,.01,.64,PI/2);
    mata(tb*.24,tb*.14,.3,jenis==='hiu'?.028:.045)}
  return{g,
    gerak(waktu:number,kuat:number){for(const b of bagian){const p=b.geo.attributes.position,a=p.array as Float32Array,o=b.asal;
      for(let i=0;i<o.length;i+=3){const r=lentur(jenis,o[i],o[i+1],o[i+2],waktu,kuat);a[i]=r[0];a[i+1]=r[1];a[i+2]=r[2]}
      p.needsUpdate=true;b.geo.computeVertexNormals()}},
    buang(){g.removeFromParent();for(const b of bagian)b.geo.dispose();kulit.dispose();hitam.dispose()}};
}
function pendar(){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d')!,r=g.createRadialGradient(128,128,0,128,128,128);
  r.addColorStop(0,'rgba(255,232,150,.85)');r.addColorStop(.4,'rgba(255,190,60,.32)');r.addColorStop(1,'rgba(255,170,30,0)');g.fillStyle=r;g.fillRect(0,0,256,256);
  g.translate(128,128);g.fillStyle='rgba(255,224,130,.18)';for(let i=0;i<12;i++){g.rotate(Math.PI/6);g.beginPath();g.moveTo(0,0);g.lineTo(-9,-126);g.lineTo(9,-126);g.fill()}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
export function pasangPamer(scene:THREE.Scene,cam:THREE.Camera){
  // kolam percikan tetap: tidak ada alokasi saat bermain
  const N=360,pos=new Float32Array(N*3),war=new Float32Array(N*3),v=new Float32Array(N*3),umur=new Float32Array(N);let kepala=0;
  const geo=new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(pos,3)).setAttribute('color',new THREE.BufferAttribute(war,3));
  const titik=new THREE.Points(geo,new THREE.PointsMaterial({size:.11,vertexColors:true,transparent:true,opacity:.9,depthWrite:false}));titik.frustumCulled=false;titik.visible=false;scene.add(titik);
  const putih=new THREE.Color('#e6f7ff'),emas=new THREE.Color('#ffc84a');
  function percik(p:THREE.Vector3,n:number,kuat:number,c=putih){for(let k=0;k<n;k++){const i=kepala=(kepala+1)%N,a=Math.random()*6.283,r=Math.random()*kuat*.45;
    pos.set([p.x+Math.cos(a)*r*.3,p.y,p.z+Math.sin(a)*r*.3],i*3);v.set([Math.cos(a)*r,1+Math.random()*kuat,Math.sin(a)*r],i*3);war.set([c.r,c.g,c.b],i*3);umur[i]=1.2+Math.random()*.8}titik.visible=true}
  const cincinG=new THREE.RingGeometry(.9,1,48).rotateX(-Math.PI/2);
  const cincin=Array.from({length:5},()=>{const m=new THREE.Mesh(cincinG,new THREE.MeshBasicMaterial({color:'#eafcff',transparent:true,depthWrite:false}));m.visible=false;scene.add(m);return{m,u:0,besar:1}});
  function gelombang(p:THREE.Vector3,n:number,besar:number){for(let k=0;k<n&&k<cincin.length;k++){const c=cincin[k];c.u=-k*.22;c.besar=besar;c.m.position.set(p.x,.13+k*.004,p.z)}}
  const sinar=new THREE.Sprite(new THREE.SpriteMaterial({map:pendar(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));sinar.visible=false;scene.add(sinar);
  const css=document.createElement('style');
  css.textContent='#pmr{position:fixed;left:50%;top:13%;transform:translateX(-50%);z-index:5;pointer-events:none;text-align:center;white-space:nowrap;padding:5px 18px;border-radius:8px;background:rgba(14,18,22,.82);border:1px solid #6d7a80;color:#eef3f4;display:none}#pmr svg{width:56px!important;height:56px!important;display:block;margin:0 auto}#pmr b{display:block;font-size:17px}#pmr i{font-style:normal;font-size:12px;opacity:.85}#pmr u{display:none;text-decoration:none;font-weight:700;font-size:26px;letter-spacing:6px;color:#ffd45e;text-shadow:0 0 14px #ffae00}#pmr.leg{border:2px solid #e8b23c;box-shadow:0 0 26px rgba(255,178,40,.55)}#pmr.leg u{display:block}';
  document.head.append(css);
  const kartu=document.createElement('div');kartu.id='pmr';const judul=document.createElement('u'),nama=document.createElement('b'),rinci=document.createElement('i');judul.textContent='LEGENDARIS';const gambar=document.createElementNS('http://www.w3.org/2000/svg','svg');gambar.setAttribute('viewBox','0 0 24 24');kartu.append(judul,gambar,nama,rinci);document.getElementById('hud')!.append(kartu);
  type M=ReturnType<typeof model>;
  let tg:Tangkapan|null=null,tangan:M|null=null,raksasa:M|null=null,u=0,lompat=0,lama=0,tetes=0,keluar=false,masuk=false;
  const air=new THREE.Vector3(),mulut=new THREE.Vector3(),tmp=new THREE.Vector3();
  const batal=()=>{tangan?.buang();raksasa?.buang();tangan=raksasa=tg=null;sinar.visible=false;kartu.style.display='none'};
  return{batal,mulut,aktif:()=>!!tg,sembunyi(v:boolean){if(tangan)tangan.g.visible=!v&&!!tg&&(lompat===0||u>=lompat);if(raksasa)raksasa.g.visible=!v&&raksasa.g.visible;sinar.visible=!v&&sinar.visible;kartu.style.display=v?'none':tg?'block':'none'},
    riak(p:THREE.Vector3){percik(p,70,3.8);gelombang(p,3,4.5);sfx('renang',.7)},
    /** true selama hewan sudah di tangan (bukan saat masih melompat) */
    dipegang:()=>!!tangan?.g.visible,
    tampil(h:Tangkapan,p?:THREE.Vector3){batal();tg=h;u=0;tetes=0;keluar=masuk=false;const b=bobot(h.kg);
      lompat=h.legendaris?3.4:0;lama=lompat+3+b;
      if(p)air.set(p.x,.12,p.z);else{cam.getWorldDirection(tmp);tmp.y=0;tmp.normalize();cam.getWorldPosition(air).addScaledVector(tmp,6);air.y=.12}
      tangan=model(h.bentuk,h.warna);tangan.g.visible=!h.legendaris;tangan.g.scale.setScalar(.3+b*.32);cam.add(tangan.g); // di tangan: maks ~0,62, bukan >1 menutupi layar
      if(h.legendaris){raksasa=model(h.bentuk,h.warna);raksasa.g.visible=false;raksasa.g.scale.setScalar(2.4+b*2);scene.add(raksasa.g);sfx('quest',.9)}
      percik(air,Math.round(30+b*130+(h.legendaris?140:0)),2+b*3);gelombang(air,h.legendaris?5:2+Math.round(b*2),1.5+b*4);sfx('renang',.4+b*.6);
      gambar.innerHTML=IKON_LAUT[h.ikon]??'';nama.textContent=h.nama;rinci.textContent=`${h.cm} cm · ${h.kg<1?Math.max(1,Math.round(h.kg*1000))+' g':h.kg.toFixed(1).replace('.',',')+' kg'}${h.dilepas?' · dilindungi, dilepas':''}`;
      kartu.classList.toggle('leg',h.legendaris);kartu.style.display='block';return lama},
    tick(dt:number){
      // percikan dan gelombang tetap selesai walau pertunjukan dibatalkan; melambat saat momen legendaris
      const lambat=tg&&u<lompat?.4:1,d=dt*lambat;
      if(titik.visible){let hidup=false;for(let i=0;i<N;i++){if(umur[i]<=0)continue;umur[i]-=d;const j=i*3;v[j+1]-=6*d;pos[j]+=v[j]*d;pos[j+1]+=v[j+1]*d;pos[j+2]+=v[j+2]*d;if(umur[i]<=0||pos[j+1]<0){umur[i]=0;pos[j+1]=-50}else hidup=true}
        titik.visible=hidup;geo.attributes.position.needsUpdate=true;geo.attributes.color.needsUpdate=true}
      for(const c of cincin){c.u+=d*.6;const a=c.u>0&&c.u<1;c.m.visible=a&&c.besar>0;if(a){c.m.scale.setScalar(.2+c.u*c.besar);c.m.material.opacity=(1-c.u)*.7}if(c.u>=1)c.besar=0}
      if(!tg||!tangan)return;u+=dt;const b=bobot(tg.kg),kuat=1.15-b*.45,w=u*(1.15-b*.5);
      if(u>=lama)return batal();
      if(u<lompat&&raksasa){const k=Math.min(1,Math.max(0,(u-.25)/(lompat-.4))),r=raksasa.g;r.visible=k>0&&k<1;
        r.position.set(air.x+(k-.5)*2.5,air.y-1.2+Math.sin(k*Math.PI)*4.6,air.z);r.rotation.set(-Math.cos(k*Math.PI)*1.15,Math.PI/2,Math.sin(k*3)*.35,'YXZ');raksasa.gerak(w*.45,kuat);
        if(k>.08&&!keluar){keluar=true;percik(air,110,5);percik(air,50,4,emas)}
        if(k>.9&&!masuk){masuk=true;percik(air,150,5.5);gelombang(air,4,7);sfx('renang',1)}
        sinar.visible=true;sinar.position.copy(r.position);sinar.scale.setScalar(6+b*4);sinar.material.rotation=u*.25;sinar.material.opacity=Math.min(1,u*2)}
      else{if(raksasa){raksasa.buang();raksasa=null}
        const g=tangan.g,s=.3+b*.32,muncul=Math.min(1,(u-lompat)*3.5);g.visible=true;g.scale.setScalar(s*(.6+.4*muncul));
        const datar=['pari','kepiting','bintang','kerang','penyu','bulubabi'].includes(tg.bentuk);
        g.position.set(.17+Math.sin(w*5)*.02*kuat,-.3+(muncul-1)*.4,-1.35-b*.15);g.rotation.set(datar?.95:.05,datar?.25:Math.PI/2-.4,Math.sin(w*4)*.14*kuat,'XYZ');
        tangan.gerak(w,kuat);
        cam.updateMatrixWorld();mulut.set(0,0,.48).applyMatrix4(g.matrixWorld);
        if((tetes-=dt)<0){tetes=.22;g.getWorldPosition(tmp);percik(tmp,3,.25)}
        sinar.visible=tg.legendaris;if(tg.legendaris){g.getWorldPosition(sinar.position);cam.getWorldDirection(tmp);sinar.position.addScaledVector(tmp,.5);sinar.scale.setScalar(1.5);sinar.material.rotation=u*.25;sinar.material.opacity=.75}}
    }};
}
