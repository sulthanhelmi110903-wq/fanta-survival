import * as THREE from 'three';
export function pasangFitur(o:any){ // o: scene,cam,pos,yaw,tinggi,surya,raft,S,ubah,info,toko,hujanSuara,jeda
 const $=(i:string)=>document.getElementById(i)!,hud=$('hud'),g=new THREE.Group();o.scene.add(g);
 const btn=(t:string,f:()=>void,ke:Element,id='')=>{const b=document.createElement('button');b.textContent=t;b.id=id;b.onclick=f;ke.append(b);return b};
 const fx=btn('',()=>aksi?.(),hud,'fx'),naikB=btn('',()=>naik(),hud,'naik');btn('Peta',()=>peta(),$('atas'));
 const panel=document.createElement('div');panel.id='pnl';panel.className='panel';hud.append(panel);
 const tutup=()=>{panel.style.display='none';o.jeda(false)};
 const buka=(j:string)=>{panel.innerHTML=`<h3>${j}</h3>`;panel.style.display='flex';o.jeda(true);btn('Tutup',tutup,panel)};
 let aksi:(()=>void)|null=null,kuda:any=null,hujan=0,berikut=90;
 const obor=new THREE.Group();obor.position.set(-.35,-.25,-.6);o.cam.add(obor);
 const tongkat=new THREE.Mesh(new THREE.CylinderGeometry(.02,.03,.35),new THREE.MeshStandardMaterial({color:'#6b4a2a'}));
 const nyala=new THREE.Mesh(new THREE.ConeGeometry(.05,.14,7),new THREE.MeshBasicMaterial({color:'#ffa030'}));nyala.position.y=.23;
 const cahaya=new THREE.PointLight('#ff9a40',0,14);cahaya.position.y=.3;obor.add(tongkat,nyala,cahaya);
 const n=700,a=new Float32Array(n*6);for(let i=0;i<n;i++){const x=Math.random()*24-12,y=Math.random()*10,z=Math.random()*24-12;a.set([x,y,z,x+.05,y+.45,z],i*6)}
 const tetes=new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(a,3)),new THREE.LineBasicMaterial({color:'#bcd4e0',transparent:true,opacity:.45}));o.scene.add(tetes);
 const kotak=(w:number,h:number,d:number,c:string,y:number,ke:THREE.Object3D,x=0)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color:c,roughness:.9}));m.position.set(x,y,0);m.castShadow=m.receiveShadow=true;ke.add(m)};
 function taruh(jenis:'kasur'|'peti',x:number,z:number){const q=new THREE.Group();q.position.set(x,o.tinggi(x,z),z);
  if(jenis==='kasur'){kotak(2,.25,1,'#7a5232',.15,q);kotak(1.8,.15,.9,'#c9b184',.35,q);kotak(.4,.15,.7,'#eee3c4',.48,q,-.65)}else{kotak(.9,.55,.6,'#8a6038',.28,q);kotak(.96,.14,.66,'#5c3d22',.62,q)}g.add(q)}
 function pasang(k:'kasur'|'peti'){const q=o.pos(),x=q.x-Math.sin(o.yaw())*2,z=q.z-Math.cos(o.yaw())*2;if(o.tinggi(x,z)<.5)return o.info('Tidak bisa dipasang di air');
  o.S()[k].push(k==='peti'?{x,z,isi:{}}:{x,z});taruh(k,x,z);o.ubah(k,-1)}
 const dekat=(x:number,z:number,r=2.5)=>{const q=o.pos();return Math.hypot(q.x-x,q.z-z)<r};
 function tidur(){const S=o.S();if(S.jam>=19)S.hari++;S.jam=6;S.sehat=Math.min(100,S.sehat+30);S.stamina=100;S.lapar=Math.max(5,S.lapar-10);S.haus=Math.max(5,S.haus-12);hujan=0;o.info('Pagi tiba');dispatchEvent(new Event('fs-simpan'))}
 function peti(p:any){buka('Peti Penyimpanan');const baris=(judul:string,isi:any,f:(k:string)=>void)=>{panel.insertAdjacentHTML('beforeend',`<b>${judul}</b>`);for(const k in isi)btn(`${o.nama(k)} ×${isi[k]}`,()=>{f(k);peti(p)},panel)};
  baris('Tas (ketuk untuk simpan)',o.S().isi,k=>{p.isi[k]=(p.isi[k]||0)+1;o.ubah(k,-1)});baris('Peti (ketuk untuk ambil)',p.isi,k=>{if(!--p.isi[k])delete p.isi[k];o.ubah(k,1)})}
 function naik(){if(kuda){delete kuda.tgg;kuda=null;return}const h=o.S().hewan.find((h:any)=>h.j==='kuda'&&h.jinak&&dekat(h.x,h.z,3));if(h)kuda=h}
 function peta(){buka('Peta Pulau');const c=document.createElement('canvas');c.width=c.height=220;panel.append(c);const x=c.getContext('2d')!,s=(v:number)=>(v+110);
  for(let i=0;i<220;i+=2)for(let j=0;j<220;j+=2){const y=o.tinggi(i-110,j-110);x.fillStyle=y<0?'#14596a':y<1.2?'#d3b878':y<9?'#4d7a31':'#77736a';x.fillRect(i,j,2,2)}
  const t=(px:number,pz:number,w:string,l:string)=>{x.fillStyle=w;x.beginPath();x.arc(s(px),s(pz),4,0,7);x.fill();x.fillStyle='#fff';x.font='bold 10px system-ui';x.fillText(l,s(px)+5,s(pz))},q=o.pos();
  t(o.raft.x,o.raft.z,'#f29a2e','Rakit');t(o.toko().x,o.toko().z,'#ffd23f','Pak Bahari (misi)');t(q.x,q.z,'#e33','Kamu')}
 if((import.meta as any).env.DEV)(window as any).__hujan=()=>hujan=45;
 return{
  pakai(k:string){const S=o.S();if(k==='kasur'||k==='peti')pasang(k);
   else if(k==='botol'){if(hujan<=0&&!S.api.some((a:number[])=>dekat(a[0],a[1])))return o.info('Isi saat hujan atau di dekat api unggun');o.ubah(k,-1);o.ubah('botol_isi',1)}
   else if(k==='botol_isi'){S.haus=Math.min(100,S.haus+40);o.ubah(k,-1);o.ubah('botol',1)}},
  tunggang:()=>!!kuda,
  muat(){g.clear();kuda=null;hujan=0;panel.style.display='none';for(const k of ['kasur','peti'] as const)o.S()[k].forEach((p:any)=>taruh(k,p.x,p.z))},
  tick(dt:number,main:boolean,pilih:string){const S=o.S(),q=o.pos();obor.visible=pilih==='obor';cahaya.intensity=obor.visible?9+Math.random()*2:0;
   if(main){if(hujan>0)hujan-=dt;else if((berikut-=dt)<0){hujan=45;berikut=150+Math.random()*120;o.info(Math.random()<.4?'Badai datang':'Hujan turun')}}
   const basah=hujan>0;tetes.visible=basah;o.hujanSuara(basah&&main?.12:0);
   if(basah){tetes.position.set(q.x,q.y-2-(performance.now()/90%3),q.z);o.surya.intensity*=.45;if(main){S.kebun.forEach((p:any)=>p[4]=Math.max(p[4],30))}}
   if(kuda){const dx=q.x-(kuda.px??q.x),dz=q.z-(kuda.pz??q.z),v=Math.hypot(dx,dz)/Math.max(dt,.001);kuda.px=q.x;kuda.pz=q.z;kuda.x=q.x+Math.sin(o.yaw())*.45;kuda.z=q.z+Math.cos(o.yaw())*.45;kuda.tgg=v>5?3:v>.3?1:0;kuda.arah=o.yaw()+Math.PI;if(q.y<.1)naik()}
   naikB.textContent=kuda?'Turun':'Naiki kuda';naikB.style.display=kuda||S.hewan.some((h:any)=>h.j==='kuda'&&h.jinak&&dekat(h.x,h.z,3))?'block':'none';
   const k=S.kasur.find((p:any)=>dekat(p.x,p.z)),p=S.peti.find((p:any)=>dekat(p.x,p.z)),malam=S.jam>=19||S.jam<5;
   aksi=k&&malam?tidur:p?()=>peti(p):null;fx.textContent=k&&malam?'Tidur':'Buka peti';fx.style.display=aksi?'block':'none';
   return basah?`${S.jam<5||S.jam>19?22:25}°C hujan`:`${S.jam<5||S.jam>19?26:31}°C cerah`}}}
