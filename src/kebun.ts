import {BARANG_IKAN,KUNCI_IKAN,tangkap,zonaPancing,pasangIkanRenang} from './ikan';
import {laut} from './tumpang';
import {ahli,tambahanKebun} from './ahli';
import {pasangJoran} from './joran';
import {IKON_LAUT} from './ikonlaut';
import * as THREE from 'three';
export type Petak=[j:string,x:number,z:number,tumbuh:number,air:number];
type Isi=Record<string,number>;
const bulat='M12 4a8 8 0 100 16 8 8 0 000-16z',ikanI='M3 12q7-9 14 0l4-5v10l-4-5q-7 9-14 0z',biji='M12 3q8 9 0 18-8-9 0-18z',mangkuk='M3 11h18q-1 9-9 9t-9-9zm5-7h2v5H8zm6 0h2v5h-2z';
export const TANAMAN:Record<string,[string,string,number,number]>={jagung:['Jagung','#f2c230',1.3,120],wortel:['Wortel','#e8772a',.4,80],tomat:['Tomat','#d8362c',.8,100],cabai:['Cabai','#c81e1e',.6,90],kentang:['Kentang','#c9a064',.45,110],terong:['Terong','#6b3d8f',.8,120],bawang:['Bawang','#d9b3c9',.45,75],semangka:['Semangka','#3f8a3a',.35,200],stroberi:['Stroberi','#d8334a',.35,130],labu:['Labu','#e38a1e',.4,170]};
// nama, warna, peluang, berat min, berat maks, kelangkaan
const IKAN:Record<string,[string,string,number,number,number,string]>={nila:['Nila','#9fb0b8',30,.2,1,'Umum'],lele:['Lele','#6d6258',18,.3,2,'Umum'],mas:['Ikan Mas','#e0a93a',14,.5,3,'Jarang'],gurame:['Gurame','#c58f8a',7,.5,4,'Jarang']};
const MASAK:Record<string,[string,Isi,number,number]>={ikan_bakar:['Ikan Bakar',{ikan:1},35,8],jagung_bakar:['Jagung Bakar',{jagung:1},28,4],kentang_rebus:['Kentang Rebus',{kentang:2},32,5],sup_sayur:['Sup Sayur',{wortel:1,tomat:1,kentang:1},55,15],sup_ikan:['Sup Ikan',{ikan:1,tomat:1,cabai:1},65,20],daging_bakar:['Daging Bakar',{daging:1},45,12],ikan_asap:['Ikan Asap',{ikan:2},60,10],bubur_jagung:['Bubur Jagung',{jagung:2,susu:1},70,18],telur_goreng:['Telur Goreng',{telur:1},24,6],telur_rebus:['Telur Rebus',{telur:1},22,8],susu_hangat:['Susu Hangat',{susu:1},20,10],tumis_terong:['Tumis Terong',{terong:1,bawang:1},40,10],es_semangka:['Es Semangka',{semangka:1},35,15],jus_stroberi:['Jus Stroberi',{stroberi:2,susu:1},45,22],kolak_labu:['Kolak Labu',{labu:1,kelapa:1},60,16],omelet:['Omelet Bawang',{telur:2,bawang:1},50,14]};
type Barang={n:string,d:string,b:number,w:string,i:string};
export const BARANG:Record<string,Barang>={
 cangkul:{n:'Cangkul',d:'Alat: mengolah tanah.',b:2,w:'#cfcbc0',i:'M4 4h10v4H9l9 13-3 1-9-14H4z'},ember:{n:'Ember',d:'Alat: menyiram tanaman.',b:1,w:'#b07a46',i:'M5 9h14l-2 12H7zM7 9q5-9 10 0h-2q-3-5-6 0z'},pancing:{n:'Alat Pancing',d:'Alat: memancing di laut.',b:1,w:'#d8bd78',i:'M3 21L18 3l1 1v12a3 3 0 11-2 0V7L5 22z'}};
for(const[k,[n,w]]of Object.entries(TANAMAN)){BARANG[k]={n,d:'Hasil panen.',b:.3,w,i:bulat};BARANG['bibit_'+k]={n:'Bibit '+n,d:'Ditanam di petak olahan.',b:.05,w,i:biji}}
for(const[k,[n,w]]of Object.entries(IKAN))BARANG[k]={n:n+' Mentah',d:'Berisiko bila dimakan mentah.',b:1,w,i:ikanI};
for(const x of BARANG_IKAN){if(!['bintang','bulubabi','ubur','kudalaut','ular'].includes(x.bentuk))IKAN[x.kunci]=[x.nama,x.warna,0,0,0,''];BARANG[x.kunci]={n:x.nama,d:`Hasil laut. Harga jual ${x.jual} koin.`,b:x.kg,w:x.warna,i:ikanI}}
for(const[k,[n]]of Object.entries(MASAK))BARANG[k]={n,d:'Masakan hangat.',b:.5,w:'#f29a2e',i:mangkuk};
BARANG.cacing={n:'Cacing',d:'Umpan: ikan lebih cepat menyambar.',b:.01,w:'#c9756a',i:'M4 16q3-8 8-4t8-4v4q-3 8-8 4t-8 4z'};BARANG.pisang={n:'Pisang',d:'Buah dari pohon pisang liar.',b:.3,w:'#f2d33a',i:'M5 4q2 12 15 12-6 8-13 1Q3 11 5 4z'};
export const RESEP:[string,Isi][]=[['cangkul',{kayu:3,batu:2}],['ember',{kayu:4,tali:1}],['pancing',{kayu:3,tali:2}]];
export const bisaDipakai=(k:string)=>k in TANAMAN||k in IKAN||k in MASAK||k==='daging'||k==='pisang';
export function makan(k:string,S:{lapar:number,sehat:number}){const m=MASAK[k];S.lapar=Math.min(100,S.lapar+(m?m[2]:12));S.sehat=Math.min(100,S.sehat+(m?m[3]:0));
 if((k in IKAN||k==='daging')&&Math.random()<.5){S.sehat=Math.max(1,S.sehat-20);return'Keracunan! Makanan mentah membuatmu sakit'}return'Kamu memakan '+(BARANG[k]?.n??'Daging Mentah')}
export function pasangKebun(o:{S:()=>{stamina:number,haus:number},siap:(k:string)=>boolean,pegang:()=>string|undefined,scene:THREE.Scene,pos:()=>{x:number,y:number,z:number},yaw:()=>number,tinggi:(x:number,z:number)=>number,data:()=>Petak[],isi:()=>Isi,ubah:(k:string,n:number)=>void,info:(t:string)=>void,suara:()=>void,dekatApi:()=>boolean,rumahKaca:(x:number,z:number)=>boolean}){
 const mat=(c:string)=>new THREE.MeshStandardMaterial({color:c,roughness:.72}),M:Record<string,THREE.Material>={tanah:mat('#6b4526'),basah:mat('#3b2514'),daun:mat('#4f8a2c')};
 for(const[k,v]of Object.entries(TANAMAN))M[k]=mat(v[1]);
 const induk=new THREE.Group();o.scene.add(induk);const rupa=new Map<Petak,[string,THREE.Group]>();
 const isi=(k:string)=>o.isi()[k]||0,simpan=()=>{o.suara();dispatchEvent(new Event('fs-simpan'))};
 const tambah=(g:THREE.Group,geo:THREE.BufferGeometry,m:THREE.Material,x:number,y:number,z:number)=>{const b=new THREE.Mesh(geo,m);b.position.set(x,y,z);b.castShadow=b.receiveShadow=true;g.add(b);return b};
 const daunG=new THREE.SphereGeometry(1,14,10),buahG=new THREE.SphereGeometry(.07,8,6),batangG=new THREE.CylinderGeometry(.025,.04,1,6),gundukG=new THREE.BoxGeometry(1,.14,.22);
 function bentuk(p:Petak){const[j,x,z,t,a]=p,tahap=Math.min(3,Math.floor(t*3)),kunci=j+tahap+(a>0),lama=rupa.get(p);if(lama?.[0]===kunci)return;lama?.[1].removeFromParent();
  const g=new THREE.Group();g.position.set(x,o.tinggi(x,z),z);for(let i=-1;i<2;i++)tambah(g,gundukG,a>0?M.basah:M.tanah,0,.06,i*.32);
  if(j){const h=TANAMAN[j][2]*(.25+tahap*.25);for(const dx of[-.28,.28]){tambah(g,batangG,M.daun,dx,.1+h/2,0).scale.y=h;
    for(let i=0;i<2+tahap;i++){const d=tambah(g,daunG,M.daun,dx+Math.cos(i*2.4)*.12,.14+h*(i+1)/(3+tahap),Math.sin(i*2.4)*.12);d.scale.set(.14,.03,.07);d.rotation.y=-i*2.4}
    if(tahap===3)for(let i=0;i<3;i++){const b=tambah(g,buahG,M[j],dx+Math.cos(i*2.1)*.09,j==='wortel'||j==='kentang'?.16:.1+h*(.5+i*.18),Math.sin(i*2.1)*.09);if(j==='jagung'||j==='cabai'||j==='wortel')b.scale.y=2}}}
  induk.add(g);rupa.set(p,[kunci,g])}
 const hud=document.getElementById('hud')!,css=document.createElement('style');
 css.textContent=`#kp{position:fixed;inset:54px 10% 8px;display:none;overflow:auto;padding:10px;z-index:2;pointer-events:auto;background:#08202aee;border:1px solid #f29a2e;border-radius:10px;font-size:13px}#kp p{margin:5px 0}#kp button{min-height:40px;margin:3px}#ak{position:fixed;right:20px;bottom:220px;min-height:48px;pointer-events:auto;display:none}`;document.head.append(css);
 const el=(id:string,tag='div')=>{const e=document.createElement(tag);e.id=id;hud.append(e);return e};
 const panel=el('kp'),ak=el('ak','button') as HTMLButtonElement;
 const tom=(t:string,f:()=>void,ke:Element)=>{const b=document.createElement('button');b.textContent=t;b.onclick=f;ke.append(b);return b};
 const renang=pasangIkanRenang(o.scene,o.tinggi);
 let benih='',masak:[string,number]|null=null,aksi:(()=>void)|null=null,pancing:{fase:number,w:number,tarik:number,h?:ReturnType<typeof tangkap>}|null=null;
 const pelampung=new THREE.Mesh(new THREE.SphereGeometry(.14,10,8),mat('#e8452e')),cipratan=new THREE.Mesh(new THREE.RingGeometry(.2,.28,20).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#e8fbff',transparent:true,depthWrite:false}));
 pelampung.visible=cipratan.visible=false;o.scene.add(pelampung,cipratan);
 const asap=new THREE.Mesh(new THREE.SphereGeometry(.2,8,6),new THREE.MeshBasicMaterial({color:'#ddd',transparent:true,opacity:.35,depthWrite:false}));asap.visible=false;o.scene.add(asap);
 const henti=()=>{pancing=null;pelampung.visible=cipratan.visible=false};
 let jenisPanel='';
 function isiPanel(){panel.innerHTML='';tom('Tutup',()=>{panel.style.display='none';jenisPanel=''},panel);
  if(jenisPanel==='kebun'){tambahanKebun.isi?.(panel,isiPanel);panel.insertAdjacentHTML('beforeend','<h3>Kebun</h3><p>Pilih bibit untuk ditanam:</p>');
   for(const[k,v]of Object.entries(TANAMAN))tom(`${v[0]} (bibit ${isi('bibit_'+k)})${benih===k?' ✓':''}`,()=>{benih=k;isiPanel()},panel).disabled=!isi('bibit_'+k);
   for(const[j,,,t,a]of o.data())panel.insertAdjacentHTML('beforeend',`<p>${j?`${TANAMAN[j][0]}: tahap ${Math.min(3,Math.floor(t*3))}/3, ${a>0?`air cukup ${Math.ceil(a)} dtk`:'perlu disiram'}, ${t>=1?'siap panen':`panen ${Math.ceil((1-t)*TANAMAN[j][3])} dtk lagi (saat basah)`}`:'Petak kosong'}</p>`)}
  else{panel.insertAdjacentHTML('beforeend','<h3>Masak</h3>');
   for(const[k,[n,b]]of Object.entries(MASAK)){const ikan=Object.keys(IKAN).find(isi),cukup=Object.entries(b).every(([a,v])=>a==='ikan'?ikan:isi(a)>=v);
    tom(`${n}: ${Object.entries(b).map(([a,v])=>`${v} ${a==='ikan'?'Ikan':BARANG[a]?.n??a[0].toUpperCase()+a.slice(1)}`).join(', ')}`,()=>{for(const[a,v]of Object.entries(b))o.ubah(a==='ikan'?ikan!:a,-v);masak=[k,6];dispatchEvent(new Event('fs-masak'));panel.style.display='none';jenisPanel='';o.suara()},panel).disabled=!cukup||!!masak}}}
 const buka=(j:string)=>{jenisPanel=j;panel.style.display='block';isiPanel()};
 tom('Kebun',()=>jenisPanel?(panel.style.display='none',jenisPanel=''):buka('kebun'),document.getElementById('atas')!);
 ak.onclick=()=>aksi?.();addEventListener('keydown',e=>{if(e.code==='KeyG'&&hud.style.display!=='none')aksi?.()});
 function cari():[string,()=>void]|null{const t=o.pos(),dx=-Math.sin(o.yaw()),dz=-Math.cos(o.yaw()),x=t.x+dx*1.3,z=t.z+dz*1.3;
  const ph=pohon?.find(p=>p.siap<=0&&Math.hypot(p.x-t.x,p.z-t.z)<2);if(ph)return['Petik Pisang',()=>{ph.siap=120;o.ubah('pisang',4);o.info('Didapat: Pisang 4');simpan()}];
  if(pancing)return null;
  if(o.dekatApi())return masak?[`Memasak... ${Math.ceil(masak[1])}`,()=>{}]:['Masak',()=>buka('masak')];
  const p=o.data().find(p=>Math.hypot(p[1]-x,p[2]-z)<1);
  if(p){if(p[3]>=1)return['Panen',()=>{o.ubah(p[0],2+ahli.tani);o.ubah('bibit_'+p[0],2);o.info('Dipanen: '+TANAMAN[p[0]][0]+' ×2 dan bibit');p[0]='';p[3]=0;simpan()}];
   if(!p[0])return benih&&isi('bibit_'+benih)?['Tanam '+TANAMAN[benih][0],()=>{p[0]=benih;o.ubah('bibit_'+benih,-1);simpan()}]:['Pilih Bibit',()=>buka('kebun')];
   return p[4]<30&&isi('ember')?['Siram',()=>{if(o.siap('ember')){p[4]=150;simpan()}}]:null}
  if(isi('cangkul')&&o.tinggi(x,z)>.5)return['Cangkul',()=>{if(!o.siap('cangkul'))return;o.data().push(['',x,z,0,0]);if(Math.random()<.6){o.ubah('cacing',1);o.info('Dapat cacing')}simpan()}];return null}
 const titikAir=()=>{const t=o.pos();for(let d=3;d<14;d++){const x=t.x-Math.sin(o.yaw())*d,z=t.z-Math.cos(o.yaw())*d;if(o.tinggi(x,z)<-.3)return{x,z}}return null};
 const jl=el('jl'),lempar=tom('Lempar Pancing',()=>{if(pancing)return henti();const a=titikAir();if(!a||!o.siap('pancing'))return;const umpan=isi('cacing')>0;if(umpan)o.ubah('cacing',-1);pancing={fase:0,w:umpan?1+Math.random()*2:(3+Math.random()*6)*(1-.2*ahli.layar),tarik:35};pelampung.position.set(a.x,.08,a.z);pelampung.visible=true;o.suara()},jl),
  tarik=tom('Tarik',()=>{if(pancing?.fase===1){pancing.tarik+=14;o.suara()}},jl);
 // mancing otomatis: lempar, tunggu, tarik, ulangi
 const BATAS=40;let auto=false,jedaAuto=0;const sesi={n:0,koin:0,lepas:0,akhir:[] as string[]};
 const papan=el('catatmancing');papan.style.cssText='position:fixed;right:200px;top:100px;width:230px;display:none;padding:6px 10px;background:#08202ae6;border:1px solid #c99752;border-radius:10px;font-size:11px;line-height:1.4;white-space:pre-line;pointer-events:none';
 const isiPapan=document.createElement('span');papan.append(isiPapan);
 let papanSampai=0;const tutupPapan=()=>{papanSampai=0;papan.style.display='none'};
 const tombolTutup=document.createElement('button');tombolTutup.textContent='✕';tombolTutup.title='Tutup';tombolTutup.style.cssText='position:absolute;right:4px;top:4px;width:24px;height:24px;min-height:24px;padding:0;pointer-events:auto;border-radius:6px';tombolTutup.onclick=tutupPapan;papan.append(tombolTutup);
 const tulis=()=>{isiPapan.innerHTML=`Mancing otomatis: ${sesi.n} tangkapan · ${sesi.koin} koin${sesi.lepas?` · ${sesi.lepas} dilepas`:''}\n${sesi.akhir.join('\n')}`};
 const hentiAuto=(sebab:string)=>{if(!auto)return;auto=false;henti();papanSampai=jam+6;o.info(`Mancing otomatis berhenti: ${sebab}. ${sesi.n} tangkapan, senilai ${sesi.koin} koin`)};
 const isiTas=()=>Object.entries(o.isi()).reduce((a,[k,n])=>a+(IKAN[k]||KUNCI_IKAN.has(k)?n:0),0);
 const catatHasil=(teks:string,k:string,ik:string)=>{if(!auto)return;if(k){sesi.n++;sesi.koin+=BARANG_IKAN.find(x=>x.kunci===k)?.jual??({nila:6,lele:8,mas:14,gurame:20} as Record<string,number>)[k]??0}else sesi.lepas++;sesi.akhir=[`<svg viewBox="0 0 24 24" style="width:22px;height:22px;vertical-align:middle">${IKON_LAUT[ik]??''}</svg> ${teks.split(' · ').slice(0,2).join(' · ')}`,...sesi.akhir].slice(0,3);tulis()};
 const tbAuto=tom('Mancing Otomatis',()=>{if(auto)return hentiAuto('tombol berhenti');if(!o.siap('pancing'))return;if(!titikAir())return o.info('Hadapkan ke air dulu');auto=true;jedaAuto=0;papanSampai=0;Object.assign(sesi,{n:0,koin:0,lepas:0,akhir:[]});tulis()},jl);
 const jalanAuto=(dt:number)=>{const S=o.S();
  if(o.pegang()!=='pancing')return hentiAuto('joran disimpan');if(S.stamina<15)return hentiAuto('stamina habis');if(S.haus<20)return hentiAuto('kamu kehausan');if(isiTas()>=BATAS)return hentiAuto(`tas penuh (${BATAS} hasil tangkapan)`);
  if(pancing){if(pancing.fase===1)pancing.tarik+=65*dt}else if((jedaAuto-=dt)<=0){if(!titikAir())return hentiAuto('tidak ada air di depanmu');jedaAuto=1.2;lempar.click()}};
 let jam=0,segar=0;
 const sirip=Array.from({length:8},(_,i)=>{const g=new THREE.Group(),m=mat(i%2?'#5d7f8c':'#c08a3a');tambah(g,daunG,m,0,0,0).scale.set(.07,.11,.25);tambah(g,new THREE.ConeGeometry(.1,.18,4),m,0,0,-.3).rotation.x=1.57;let z=60;while(o.tinggi(i*3-12,z)>-.35&&z<140)z+=.5;g.userData={x:i*3-12,z:z+.5};o.scene.add(g);return g});
 let pohon:{x:number,z:number,siap:number,buah:THREE.Group}[]|null=null;
 function kain(w:string,garis:string,urat:boolean){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d')!;x.fillStyle=w;x.fillRect(0,0,128,128);x.strokeStyle=garis;
  for(let i=0;i<60;i++){x.lineWidth=1+Math.random()*2;x.beginPath();const p=Math.random()*128;if(urat){x.moveTo(p,64);x.lineTo(p+22,i%2?0:128)}else{x.moveTo(p,0);x.lineTo(p+4,128)}x.stroke()}
  if(urat){x.fillStyle='#b9cc6a';x.fillRect(0,61,128,6)}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
 function rupaPisang(g:THREE.Group,buah:THREE.Group,n:number){const st=(o:THREE.MeshStandardMaterialParameters)=>new THREE.MeshStandardMaterial({roughness:.75,...o}),tx=kain('#7d8f45','#4f3f22',false),tl=kain('#4c8c2c','#2f641c',true);
  const batang=st({map:tx,bumpMap:tx,bumpScale:2}),daun=st({map:tl,side:THREE.DoubleSide,roughness:.55}),kuning=st({color:'#e8c532'}),jantung=st({color:'#6e2346'});
  const taruh=(geo:THREE.BufferGeometry,m:THREE.Material,x:number,y:number,z:number,ke:THREE.Object3D=g)=>{const q=new THREE.Mesh(geo,m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;ke.add(q);return q};
  taruh(new THREE.CylinderGeometry(.11,.22,2.6,12,6),batang,0,1.3,0);taruh(new THREE.CylinderGeometry(.06,.09,1.1,8),batang,.45,.55,.2).rotation.z=-.18;
  for(let k=0;k<11;k++){const L=1.7+(k*n%4)*.2,geo=new THREE.PlaneGeometry(L,.8,18,4).translate(L/2,0,0),p=geo.attributes.position,naik=k>7?1.5:.45+(k%3)*.25;
   for(let i=0;i<p.count;i++){const u=p.getX(i)/L,v=p.getY(i),lebar=Math.pow(Math.sin(Math.PI*Math.min(.96,u*.85+.1)),.6),robek=Math.abs(v)>.3&&(Math.round(u*18)+k)%5===0?.5:1;
    p.setXYZ(i,u*L*Math.cos(naik*.5),u*L*Math.sin(naik*.7)-u*u*(k>7?.3:1.25)+Math.abs(v)*.28*lebar,v*lebar*robek)}
   geo.computeVertexNormals();taruh(geo,daun,0,2.45+(k%4)*.07,0).rotation.y=k*2.4+n}
  taruh(new THREE.CylinderGeometry(.035,.035,.9,6),batang,.3,2.1,.15,buah).rotation.z=-.5;
  const jari=new THREE.TorusGeometry(.13,.038,6,8,2);
  for(let t=0;t<4;t++)for(let k=0;k<8;k++){const a=k*.785+t*.4,q=taruh(jari,kuning,.45+Math.cos(a)*.13,1.95-t*.15,.15+Math.sin(a)*.13,buah);q.rotation.set(Math.PI/2,.5,a,'YXZ')}
  taruh(new THREE.ConeGeometry(.1,.28,8),jantung,.47,1.22,.15,buah).rotation.x=Math.PI}
 function tanamPisang(){const t=o.pos();pohon=[-1,1,2].map(i=>{const x=t.x+i*7;let z=t.z-9;for(let n=0;n<60&&o.tinggi(x,z)<.8;n++)z-=1;const g=new THREE.Group(),buah=new THREE.Group();g.position.set(x,o.tinggi(x,z),z);
   rupaPisang(g,buah,i+2);
   g.add(buah);o.scene.add(g);return{x,z,siap:0,buah}})}
 const jr=pasangJoran(o.scene,(o as any).cam,pelampung);
 return{uji:{aksi:()=>aksi?.(),label:()=>ak.textContent,benih:(k:string)=>benih=k,buka,data:o.data},
  muat(){jr.batal();auto=false;papanSampai=0;papan.style.display='none';henti();masak=null;panel.style.display='none';jenisPanel='';rupa.forEach(v=>v[1].removeFromParent());rupa.clear()},
  tick(dt:number,main:boolean){jam+=dt;if(main&&!pohon)tanamPisang();pohon?.forEach(p=>{if(main)p.siap-=dt;p.buah.visible=p.siap<=0});
   sirip.forEach(f=>f.visible=false);renang(Math.min(dt,.05),o.pos());if(main){
    for(const p of o.data()){const kaca=o.rumahKaca(p[1],p[2]);if(p[4]>0){p[4]-=dt*(kaca?.35:1);if(p[0])p[3]=Math.min(1,p[3]+dt/TANAMAN[p[0]][3]*(kaca?1.6:1))}}
    if(masak&&(masak[1]-=dt)<=0){o.ubah(masak[0],1);o.info('Matang: '+BARANG[masak[0]].n);masak=null;simpan()}
    const f=pancing;if(f){f.w-=dt;pelampung.position.y=.08+Math.sin(jam*3)*.03-(f.fase?.12+Math.sin(jam*18)*.08:0);
     if(f.fase===0&&f.w<=0){f.fase=1;f.w=6;const q=o.pos();if(q.z>=-60)f.h=tangkap(zonaPancing(q,o.tinggi,laut.dermaga,!!laut.kapal),'p');o.info('Ikan menyambar! Ketuk TARIK');o.suara()}
     else if(f.fase===1){f.tarik-=dt*22;if(f.tarik>=100){const q=o.pos(),z=q.z<-60?'T':zonaPancing(q,o.tinggi,laut.dermaga,!!laut.kapal);
        let hasil;if(z==='T'){let r=Math.random()*71;const[k,v]=['nila','lele','mas','gurame'].map(k=>[k,IKAN[k]] as const).find(([,v])=>(r-=v[2])<0)??['nila',IKAN.nila];const berat=v[3]+Math.random()*(v[4]-v[3]);o.ubah(k,1);const cm=Math.round(20+Math.cbrt(berat)*22),teks=`${v[0]} · ${cm} cm · ${berat.toFixed(1)} kg`;o.info(teks);catatHasil(teks,k,k);hasil={bentuk:'ikan',warna:v[1],nama:v[0],ikon:k,cm,kg:berat,legendaris:false}}
        else{const h=f.h??tangkap(z,'p');if(h.kunci)o.ubah(h.kunci,1);else dispatchEvent(new Event('fs-lepas'));o.info(h.teks);catatHasil(h.teks,h.kunci,h.data.ikon);hasil=h.data}
        henti();if(hasil)jedaAuto=jr.dapat(hasil)+.3;simpan()}
      else if(f.tarik<=0||f.w<=0){o.info('Ikan lepas');henti()}}}}
   if(auto&&main)jalanAuto(dt);if(pancing&&o.pegang()!=='pancing')henti();papan.style.display=main&&(auto||jam<papanSampai)?'block':'none';
   jl.style.display=main&&(pancing||o.pegang()==='pancing'||isi('pancing'))&&titikAir()?'flex':'none';
   const tl=pancing?'Batal':'Lempar Pancing',tt=pancing?.fase===1?`Tarik ${Math.round(pancing.tarik)}%`:'Tarik';const ta=auto?'Berhenti Otomatis':'Mancing Otomatis';if(tbAuto.textContent!==ta)tbAuto.textContent=ta;if(lempar.textContent!==tl)lempar.textContent=tl;if(tarik.textContent!==tt)tarik.textContent=tt;tarik.disabled=pancing?.fase!==1;
   jr.tick(dt,pancing?pancing.fase:null,pancing?.tarik,pancing?.h?.data,main);cipratan.visible=main&&pancing?.fase===1;if(cipratan.visible){cipratan.position.copy(pelampung.position).setY(.12);cipratan.scale.setScalar(1+(jam*2%1)*2);cipratan.material.opacity=1-jam*2%1}
   asap.visible=!!masak;if(masak){const t=o.pos();asap.position.set(t.x-Math.sin(o.yaw()),t.y+(jam%1),t.z-Math.cos(o.yaw()));asap.scale.setScalar(.5+jam%1)}
   rupa.forEach((v,p)=>{if(!o.data().includes(p)){v[1].removeFromParent();rupa.delete(p)}});o.data().forEach(bentuk);const a=main?cari():null;aksi=a?.[1]??null;ak.style.display=a?'block':'none';if(a&&ak.textContent!==a[0]+'')ak.textContent=a[0]+'';
   if(jenisPanel==='kebun'&&(segar-=dt)<0){segar=1;const gulir=panel.scrollTop;isiPanel();panel.scrollTop=gulir}}}}
