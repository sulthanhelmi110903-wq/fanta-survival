import {pasangAset} from './aset';
import {sfx} from './sfx';
import {mulaiRehat} from './rehat';
import * as THREE from 'three';
import {pasangPantai} from './pantai';
export function pasangFitur(o:any){ // o: scene,cam,pos,yaw,tinggi,surya,raft,S,ubah,info,toko,hujanSuara,jeda
 const $=(i:string)=>document.getElementById(i)!,hud=$('hud'),g=new THREE.Group();o.scene.add(g);
 const btn=(t:string,f:()=>void,ke:Element,id='')=>{const b=document.createElement('button');b.textContent=t;b.id=id;b.onclick=f;ke.append(b);return b};
 const fx=btn('',()=>aksi?.(),hud,'fx'),naikB=btn('',()=>naik(),hud,'naik');btn('Peta',()=>peta(),$('atas'));
 const panel=document.createElement('div');panel.id='pnl';panel.className='panel';hud.append(panel);
 const tutup=()=>{panel.style.display='none';o.jeda(false)};
 const buka=(j:string)=>{panel.innerHTML=`<h3>${j}</h3>`;panel.style.display='flex';o.jeda(true);btn('Tutup',tutup,panel)};
 let aksi:(()=>void)|null=null,kuda:any=null,hujan=0,berikut=90,cuaca:'cerah'|'mendung'|'hujan'|'badai'='cerah';
 const obor=new THREE.Group();obor.position.set(-.35,-.25,-.6);o.cam.add(obor);
 const tongkat=new THREE.Mesh(new THREE.CylinderGeometry(.02,.03,.35),new THREE.MeshStandardMaterial({color:'#6b4a2a'}));
 const nyala=new THREE.Mesh(new THREE.ConeGeometry(.05,.14,7),new THREE.MeshBasicMaterial({color:'#ffa030'}));nyala.position.y=.32;nyala.scale.set(1.4,1.6,1.4);
 const cahaya=new THREE.PointLight('#ff9a40',0,14);cahaya.position.y=.3;tongkat.visible=false;obor.add(tongkat,nyala,cahaya);
 const n=700,a=new Float32Array(n*6),laju=new Float32Array(n);
 for(let i=0;i<n;i++){const x=Math.random()*26-13,y=Math.random()*11,z=Math.random()*26-13;a.set([x,y,z,x+.06,y+.5,z],i*6);laju[i]=9+Math.random()*5}
 const geoTetes=new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(a,3));
 const tetes=new THREE.LineSegments(geoTetes,new THREE.LineBasicMaterial({color:'#cfe4f2',transparent:true,opacity:.8}));tetes.frustumCulled=false;tetes.visible=false;o.scene.add(tetes);
 function gerakHujan(dt:number,deras:boolean){const q=o.pos(),miring=deras?.22:.1,cepat=deras?1.5:1;
  for(let i=0;i<n;i++){let y=a[i*6+1]-laju[i]*cepat*dt;if(y<0){y+=11;a[i*6]=Math.random()*26-13;a[i*6+2]=Math.random()*26-13}
   a[i*6+1]=y;a[i*6+3]=a[i*6]+miring;a[i*6+4]=y+(deras?.75:.5);a[i*6+5]=a[i*6+2]}
  geoTetes.attributes.position.needsUpdate=true;tetes.position.set(q.x,q.y-2.2,q.z)}
 const kotak=(w:number,h:number,d:number,c:string,y:number,ke:THREE.Object3D,x=0)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color:c,roughness:.9}));m.position.set(x,y,0);m.castShadow=m.receiveShadow=true;ke.add(m)};
 function taruh(jenis:'kasur'|'peti',x:number,z:number){const q=new THREE.Group();q.position.set(x,o.tinggi(x,z),z);q.name=jenis;
  if(jenis==='kasur'){kotak(2,.25,1,'#7a5232',.15,q);kotak(1.8,.15,.9,'#c9b184',.35,q);kotak(.4,.15,.7,'#eee3c4',.48,q,-.65)}else{kotak(.9,.55,.6,'#8a6038',.28,q);kotak(.96,.14,.66,'#5c3d22',.62,q)}g.add(q);pasangAset(jenis,q)}
 function pasang(k:'kasur'|'peti'){const q=o.pos(),x=q.x-Math.sin(o.yaw())*2,z=q.z-Math.cos(o.yaw())*2;if(o.tinggi(x,z)<.5)return o.info('Tidak bisa dipasang di air');
  o.S()[k].push(k==='peti'?{x,z,isi:{}}:{x,z});taruh(k,x,z);sfx('pasang');o.ubah(k,-1)}
 const dekat=(x:number,z:number,r=2.5)=>{const q=o.pos();return Math.hypot(q.x-x,q.z-z)<r};
 function tidur(){const S=o.S();if(S.jam>=19)S.hari++;S.jam=6;S.sehat=Math.min(100,S.sehat+30);S.stamina=100;S.lapar=Math.max(5,S.lapar-10);S.haus=Math.max(5,S.haus-12);hujan=0;cuaca='cerah';o.info('Pagi tiba');dispatchEvent(new Event('fs-simpan'))}
 function peti(p:any){const gulir=panel.scrollTop;buka('Peti Penyimpanan');const baris=(judul:string,isi:any,f:(k:string)=>void)=>{panel.insertAdjacentHTML('beforeend',`<b>${judul}</b>`);for(const k in isi)btn(`${o.nama(k)} ×${isi[k]}`,()=>{f(k);peti(p)},panel)};
  baris('Tas (ketuk untuk simpan)',o.S().isi,k=>{p.isi[k]=(p.isi[k]||0)+1;o.ubah(k,-1)});baris('Peti (ketuk untuk ambil)',p.isi,k=>{if(!--p.isi[k])delete p.isi[k];o.ubah(k,1)});panel.scrollTop=gulir}
 function naik(){if(kuda){delete kuda.tgg;kuda=null;return}const h=o.S().hewan.find((h:any)=>h.j==='kuda'&&h.jinak&&dekat(h.x,h.z,3));if(h)kuda=h}
 let pc:HTMLCanvasElement|null=null,zoomPeta=1;
 function peta(){buka('Peta Pulau');zoomPeta=1;
  const isiPeta=document.createElement('div');isiPeta.style.cssText='display:flex;gap:10px;align-items:flex-start';panel.append(isiPeta);
  const bungkus=document.createElement('div');bungkus.style.cssText='flex:none;width:min(225px,58vw);aspect-ratio:1;border:2px solid #d9a95a;border-radius:12px;overflow:hidden;background:#0f4456';
  pc=document.createElement('canvas');pc.width=pc.height=200;pc.style.cssText='width:100%!important;height:100%!important;display:block';bungkus.append(pc);isiPeta.append(bungkus);
  const samping=document.createElement('div');samping.style.cssText='flex:1;min-width:128px;display:flex;flex-direction:column;gap:8px';isiPeta.append(samping);
  const baris=document.createElement('div');baris.style.cssText='display:flex;gap:6px;align-items:center;flex-wrap:wrap';
  const label=document.createElement('span');const segarLabel=()=>label.textContent='Zoom '+zoomPeta.toFixed(1).replace('.0','')+'×';
  const tomZoom=(t:string,f:()=>void)=>{const b=document.createElement('button');b.textContent=t;b.style.minHeight='36px';b.onclick=()=>{f();segarLabel()};baris.append(b)};
  tomZoom('Perkecil −',()=>zoomPeta=Math.max(1,zoomPeta/1.5));baris.append(label);tomZoom('Perbesar +',()=>zoomPeta=Math.min(3.375,zoomPeta*1.5));segarLabel();samping.append(baris);
  const legenda=document.createElement('div');legenda.style.cssText='display:flex;flex-direction:column;gap:3px;font-size:12px';
  legenda.innerHTML=[['#fff','Kamu'],['#ffd23f','Pak Bahari (Toko)'],['#f29a2e','Rakit'],['#c98d5a','Dermaga'],['#e9dcb5','Tenda'],['#ddd','Gunung'],['#6ad','Danau'],['#aaa','Gua'],['#b86','Kapal Karam'],['#7ee081','Hewan jinak']]
   .map(([w,n])=>`<span><i style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${w};border:1px solid #08151b;margin-right:4px"></i>${n}</span>`).join('');
  samping.append(legenda)}
 const pantai=pasangPantai(o);
 addEventListener('fs-cabut',(e:any)=>{const{jenis,x,z}=e.detail;g.children.find(c=>c.name===jenis&&c.position.x===x&&c.position.z===z)?.removeFromParent()});
 return{
  pakai(k:string){const S=o.S();if(k==='kasur'||k==='peti')pasang(k);
   else if(k==='botol'){if(cuaca!=='hujan'&&cuaca!=='badai'&&!S.api.some((a:number[])=>dekat(a[0],a[1])))return o.info('Isi saat hujan atau di dekat api unggun');o.ubah(k,-1);o.ubah('botol_isi',1)}
   else if(k==='botol_isi'){S.haus=Math.min(100,S.haus+40);o.ubah(k,-1);o.ubah('botol',1)}},
  tunggang:()=>!!kuda,
  muat(){g.clear();kuda=null;hujan=0;cuaca='cerah';tetes.visible=false;panel.style.display='none';for(const k of ['kasur','peti'] as const)o.S()[k].forEach((p:any)=>taruh(k,p.x,p.z))},
  tick(dt:number,main:boolean,pilih:string){pantai.tick(dt);if(pc?.isConnected)pantai.gambar(pc,zoomPeta);const S=o.S(),q=o.pos();obor.visible=pilih==='obor';cahaya.intensity=obor.visible?9+Math.random()*2:0;nyala.scale.y=1.6+Math.sin(performance.now()/60)*.25+Math.random()*.15;
   const chip=document.getElementById('jc')?.textContent??'',badai=chip.includes('BADAI'),siaga=chip.includes('Badai dalam');
   if(main){if(badai){hujan=0;berikut=Math.max(berikut,75)}else if(hujan>0)hujan-=dt;else if((berikut-=dt)<0){hujan=45;berikut=150+Math.random()*120;o.info('Hujan turun')}}
   cuaca=badai?'badai':hujan>0?'hujan':siaga?'mendung':'cerah';
   const basah=cuaca==='hujan'||cuaca==='badai';tetes.visible=basah&&main;
   (tetes.material as THREE.LineBasicMaterial).opacity=cuaca==='badai'?.95:.75;
   o.hujanSuara(basah&&main?(cuaca==='badai'?.2:.12):0);
   if(basah){if(main)gerakHujan(dt,cuaca==='badai');o.surya.intensity*=cuaca==='badai'?.85:.55;if(main)S.kebun.forEach((p:any)=>p[4]=Math.max(p[4],30))}
   else if(cuaca==='mendung')o.surya.intensity*=.8;
   if(kuda){const dx=q.x-(kuda.px??q.x),dz=q.z-(kuda.pz??q.z),v=Math.hypot(dx,dz)/Math.max(dt,.001);kuda.px=q.x;kuda.pz=q.z;kuda.x=q.x+Math.sin(o.yaw())*.45;kuda.z=q.z+Math.cos(o.yaw())*.45;kuda.tgg=v>5?3:v>.3?1:0;kuda.arah=o.yaw()+Math.PI;if(q.y<.1)naik()}
   naikB.textContent=kuda?'Turun':'Naiki kuda';naikB.style.display=kuda||S.hewan.some((h:any)=>h.j==='kuda'&&h.jinak&&dekat(h.x,h.z,3))?'block':'none';
   const k=S.kasur.find((p:any)=>dekat(p.x,p.z))||dekat(pantai.tenda.x,pantai.tenda.z),p=S.peti.find((p:any)=>dekat(p.x,p.z)),malam=S.jam>=19||S.jam<5;
   aksi=k&&malam?()=>mulaiRehat('tidur',o,tidur):p?()=>peti(p):null;fx.textContent=k&&malam?'Tidur':'Buka peti';fx.style.display=aksi&&!document.body.matches('.tidur,.duduk')?'block':'none';
   const suhu={cerah:malam?26:31,mendung:malam?24:28,hujan:malam?22:25,badai:malam?21:23}[cuaca];
   return `${suhu}°C ${cuaca}`}}}
