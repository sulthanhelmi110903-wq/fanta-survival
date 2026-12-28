import {tangkap,zonaPancing} from './ikan';
import {laut} from './tumpang';
// Pisau, jaring ikan, perangkap hewan, lentera tangan, kompas.
import * as THREE from 'three';
import {hadap,bearing,mataAngin,tickPerangkap,Perangkap} from './logika';
type Isi=Record<string,number>;
const b=(n:string,d:string,w:string,bb:number)=>({n,d,b:bb,w,i:''});
export const BARANG_ALAT={
 pisau:b('Pisau Batu','Gunakan di rumput: potong serat. Berburu jarak dekat, daging dan kulit +1.','#cfcbc0',.6),
 jaring:b('Jaring Ikan','Gunakan menghadap laut: tangkap 1 sampai 3 ikan.','#d4b36c',1),
 perangkap:b('Perangkap Hewan','Gunakan di rumput, lalu menjauh. Kembali untuk mengambil kelinci.','#b07a46',3),
 lentera_tangan:b('Lentera Tangan','Gunakan: nyalakan atau padamkan. Tahan hujan.','#ffce73',1),
 kompas:b('Kompas','Gunakan: tampilkan arah, jarak rakit, dan lapak.','#d9a95a',.3)};
export const RESEP_ALAT:[string,Isi][]=[['pisau',{kayu:1,batu:2,tali:1}],['jaring',{tali:4,kayu:1}],['perangkap',{kayu:4,tali:2}],['lentera_tangan',{kayu:2,batu:1,serat:3}],['kompas',{kayu:1,batu:2}]];
export function pasangAlat(o:{scene:THREE.Scene,cam:THREE.Camera,raft:THREE.Vector3,lapak:()=>{x:number,z:number},pos:()=>{x:number,y:number,z:number},yaw:()=>number,tinggi:(x:number,z:number)=>number,
 S:()=>{isi:Isi,perangkap:Perangkap[],lentera:number,kompas:number},terpilih:()=>string,ubah:(k:string,n:number)=>void,info:(t:string)=>void,suara:()=>void}){
 const simpan=()=>dispatchEvent(new Event('fs-simpan'));
 let jedaSerat=0,jedaJaring=0,lempar=0,aksiP:(()=>void)|null=null;
 const mat=(c:string)=>new THREE.MeshStandardMaterial({color:c,roughness:.85});
 const kayu=mat('#7a5232'),besi=mat('#a9a69c'),tali=mat('#d4b36c');
 const isiG=(g:THREE.Object3D,geo:THREE.BufferGeometry,m:THREE.Material,x:number,y:number,z:number)=>{const q=new THREE.Mesh(geo,m);q.position.set(x,y,z);q.castShadow=true;g.add(q);return q};
 // model di tangan (POV): kecil di sudut bawah, tidak menutupi tengah layar
 const pisau=new THREE.Group();pisau.position.set(.35,-.4,-.72);pisau.rotation.set(-.5,-.2,0);pisau.scale.setScalar(.78);o.cam.add(pisau);
 isiG(pisau,new THREE.CylinderGeometry(.022,.026,.16,10),kayu,0,0,0);isiG(pisau,new THREE.ConeGeometry(.035,.24,4),besi,0,.2,0).scale.z=.25;isiG(pisau,new THREE.TorusGeometry(.027,.007,6,10),tali,0,.07,0).rotation.x=Math.PI/2;
 const lentera=new THREE.Group();lentera.position.set(-.4,-.38,-.78);lentera.scale.setScalar(.82);o.cam.add(lentera);
 const kaca=new THREE.MeshStandardMaterial({color:'#ffdf9a',emissive:'#ff9d2e',emissiveIntensity:1.8,transparent:true,opacity:.85});
 isiG(lentera,new THREE.CylinderGeometry(.05,.05,.11,10),kaca,0,0,0);for(const y of[-.07,.07])isiG(lentera,new THREE.CylinderGeometry(.065,.065,.025,10),besi,0,y,0);isiG(lentera,new THREE.TorusGeometry(.05,.006,6,14,Math.PI),besi,0,.08,0);
 for(const g of[pisau,lentera])g.traverse(c=>{c.castShadow=false;c.frustumCulled=false});
 const sinar=new THREE.PointLight('#ffb864',0,22,1.4);o.cam.add(sinar);sinar.position.set(-.34,-.08,-.95);
 // jaring di air
 const jaring=new THREE.Mesh(new THREE.CircleGeometry(1,20,0,Math.PI*2).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#e8d9ae',wireframe:true,transparent:true}));jaring.visible=false;o.scene.add(jaring);
 // perangkap
 const induk=new THREE.Group();o.scene.add(induk);const rupa=new Map<Perangkap,[number,THREE.Group]>();
 function wujud(p:Perangkap){const lama=rupa.get(p);if(lama?.[0]===p.isi)return;lama?.[1].removeFromParent();const g=new THREE.Group();g.position.set(p.x,o.tinggi(p.x,p.z),p.z);
  isiG(g,new THREE.BoxGeometry(.8,.06,.6),kayu,0,.04,0);for(let i=0;i<6;i++){const x=-.36+i*.144;for(const z of[-.27,.27])isiG(g,new THREE.CylinderGeometry(.014,.014,.4,6),kayu,x,.24,z);isiG(g,new THREE.CylinderGeometry(.014,.014,.56,6).rotateX(Math.PI/2),kayu,x,.45,0)}
  if(p.isi){const bulu=mat('#8f7357');isiG(g,new THREE.SphereGeometry(.16,12,9),bulu,0,.22,0).scale.z=1.3;isiG(g,new THREE.SphereGeometry(.1,10,8),bulu,0,.3,.2);for(const x of[-.05,.05])isiG(g,new THREE.CapsuleGeometry(.022,.13,3,6),bulu,x,.45,.18)}
  induk.add(g);rupa.set(p,[p.isi,g])}
 const hud=document.getElementById('hud')!;
 const css=document.createElement('style');css.textContent=`#kompas{position:fixed;left:50%;top:56px;transform:translateX(-50%);display:none;align-items:center;gap:8px;padding:3px 12px 3px 5px;border-radius:20px;background:#06141ad9;border:1px solid #c99752;font-size:11px;line-height:1.2;white-space:nowrap;pointer-events:none;z-index:3}#kompas svg{width:30px;height:30px}
#pk{min-height:40px;display:none;pointer-events:auto}`;document.head.append(css);
 const kompas=document.createElement('div');kompas.id='kompas';hud.append(kompas);
 kompas.innerHTML=`<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#10252d" stroke="#d9a95a" stroke-width="2"/><g><path d="M16 4l4 12h-8z" fill="#e0503a"/><path d="M16 28l4-12h-8z" fill="#e9dcb5"/></g></svg><span></span>`;
 const jarum=kompas.querySelector('g')!,teks=kompas.querySelector('span')!;
 const pk=document.createElement('button');pk.id='pk';hud.append(pk);pk.onclick=()=>aksiP?.();
 function airDepan(){const q=o.pos(),dx=-Math.sin(o.yaw()),dz=-Math.cos(o.yaw());for(let d=1.5;d<=8;d+=.5){const x=q.x+dx*d,z=q.z+dz*d;if(o.tinggi(x,z)<-.25)return[x,z]}return null}
 const rumput=(x:number,z:number)=>{const y=o.tinggi(x,z);return y>1.3&&y<9};
 function pakai(k:string):boolean{const S=o.S(),q=o.pos();
  if(k==='pisau'){if(jedaSerat>0)return true;if(!rumput(q.x,q.z)){o.info('Potong serat di daerah berumput');return true}jedaSerat=1.2;o.ubah('serat',1);o.info('Didapat: Serat 1');o.suara();simpan()}
  else if(k==='jaring'){const a=airDepan();if(!a){o.info('Hadapkan ke laut lalu gunakan jaring');return true}if(jedaJaring>0){o.info(`Jaring masih basah, tunggu ${Math.ceil(jedaJaring)} detik`);return true}
   jedaJaring=20;lempar=2;jaring.position.set(a[0],.14,a[1]);o.suara()}
  else if(k==='perangkap'){const x=q.x-Math.sin(o.yaw())*1.6,z=q.z-Math.cos(o.yaw())*1.6;if(!rumput(x,z)){o.info('Pasang perangkap di daerah berumput');return true}if(S.perangkap.length>=4){o.info('Paling banyak 4 perangkap');return true}
   S.perangkap.push({x,z,sisa:60+Math.random()*60,isi:0});o.ubah(k,-1);o.info('Perangkap dipasang. Menjauhlah.');o.suara();simpan()}
  else if(k==='lentera_tangan'){S.lentera=S.lentera?0:1;o.info(S.lentera?'Lentera menyala':'Lentera padam');simpan()}
  else if(k==='kompas'){S.kompas=S.kompas?0:1;o.info(S.kompas?'Kompas dibuka':'Kompas ditutup');simpan()}
  else return false;
  return true}
 return{pakai,
  muat(){induk.clear();rupa.clear();jaring.visible=false;lempar=0;jedaJaring=jedaSerat=0},
  tick(dt:number,main:boolean){const S=o.S(),q=o.pos();if(main){jedaSerat-=dt;jedaJaring-=dt}
   pisau.visible=false; // GLB pisau POV di survival.tspisau.rotation.x=-.5-Math.max(0,jedaSerat-.8)*2.5;
   const nyala=main&&!!S.lentera&&!!S.isi.lentera_tangan;lentera.visible=nyala;lentera.rotation.z=Math.sin(performance.now()/420)*.14;sinar.intensity=nyala?11+Math.sin(performance.now()/90)*.6:0;
   jaring.visible=lempar>0;if(main&&lempar>0){lempar-=dt;const u=1-lempar/2;jaring.scale.setScalar(.2+Math.min(1,u*2.5));jaring.position.y=.14-Math.max(0,u-.55)*.5;
    if(lempar<=0){const n=1+(Math.random()*3|0);const hasil:string[]=[];let utama:ReturnType<typeof tangkap>['data']|null=null;for(let i=0;i<n;i++){const h=tangkap(zonaPancing(q,o.tinggi,laut.dermaga,!!laut.kapal),'j');if(h.kunci)o.ubah(h.kunci,1);else dispatchEvent(new Event('fs-lepas'));if(!utama||h.data.kg>utama.kg)utama=h.data;hasil.push(h.kunci?h.teks.split(' · ').slice(0,2).join(' '):h.teks.split(' · ')[0]+' (dilepas)')}o.info(`Jaring: ${hasil.join(', ')}`);dispatchEvent(new CustomEvent('fs-tangkapan',{detail:utama}));dispatchEvent(new Event('fs-jaring'));o.suara();simpan()}}
   let dekat:Perangkap|undefined;
   for(const p of S.perangkap){const d=Math.hypot(p.x-q.x,p.z-q.z);if(main&&tickPerangkap(p,dt,d)){o.info('Perangkapmu mendapat sesuatu');simpan()}wujud(p);if(d<2)dekat=p}
   const p=dekat;aksiP=main&&p?()=>{S.perangkap.splice(S.perangkap.indexOf(p),1);rupa.get(p)?.[1].removeFromParent();rupa.delete(p);o.ubah('perangkap',1);
     if(p.isi){o.ubah('daging',1);o.ubah('kulit',1);o.info('Didapat: Daging 1, Kulit 1');dispatchEvent(new Event('fs-perangkap'))}o.suara();simpan()}:null;
   pk.style.display=aksiP?'block':'none';if(p){const t=p.isi?'Ambil Tangkapan':'Angkat Perangkap';if(pk.textContent!==t)pk.textContent=t}
   const buka=!!S.kompas&&!!S.isi.kompas;kompas.style.display=buka?'flex':'none';
   if(buka){const h=hadap(o.yaw());jarum.setAttribute('transform',`rotate(${-h} 16 16)`);
    const ke=(n:string,x:number,z:number)=>`${n} ${mataAngin(bearing(q.x,q.z,x,z))} ${Math.round(Math.hypot(x-q.x,z-q.z))} m`,l=o.lapak();
    const t=`${mataAngin(h)} ${Math.round(h)%360}° · ${ke('Rakit',o.raft.x,o.raft.z)} · ${ke('Lapak',l.x,l.z)}`;if(teks.textContent!==t)teks.textContent=t}}}}
