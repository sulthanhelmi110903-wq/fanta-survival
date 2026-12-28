// Tahap 1: bongkar benda di lahan (petak, api unggun, tempat tidur, peti, sprinkler, traktor) + scroll semua panel.
// Bangunan tetap lewat menu Bangun > Bongkar. Perangkap lewat "Angkat Perangkap".
import * as THREE from 'three';
import {kendara} from './ahli';
import {TANAMAN} from './kebun';

const PANEL=':is(#tas,#tp,#kp,#hp,#buat,#jp,#sp,#mb,#toko,#pnl,#layar .panel)';

export function pasangBongkar(o:{S:()=>any,unggun:THREE.Group[],pos:()=>{x:number,z:number},ubah:(k:string,n:number)=>void,info:(t:string)=>void}){
 const css=document.createElement('style');
 // .pegang (seret ikon di Tas) berupa span dengan touch-action:none sendiri, jadi tidak ikut diubah.
 css.textContent=`${PANEL}{overflow-y:auto!important;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
${PANEL},${PANEL} :is(button,p,div,label,b,i,small,svg,path,h2,h3,header,nav,img,input){touch-action:pan-y!important}`;
 document.head.append(css);

 const tb=document.createElement('button');tb.id='bk';tb.style.cssText='display:none;pointer-events:auto';
 let target:{kunci:unknown,nama:string,d:number,f:()=>void}|null=null,yakin:unknown=null,sampai=0;

 function cari(){
  const S=o.S(),q=o.pos(),t=S.tani;let hasil:typeof target=null;
  const calon=(kunci:unknown,nama:string,x:number,z:number,jangkau:number,f:()=>void)=>{
   const d=Math.hypot(x-q.x,z-q.z);if(d<jangkau&&(!hasil||d<hasil.d))hasil={kunci,nama,d,f}};
  for(const p of S.kebun)calon(p,p[0]?'Petak '+TANAMAN[p[0]][0]:'Petak',p[1],p[2],1.6,()=>{
   const i=S.kebun.indexOf(p);if(i<0)return;S.kebun.splice(i,1);
   if(p[0])o.ubah('bibit_'+p[0],1);dispatchEvent(new Event('fs-simpan'))});
  for(const a of S.api)calon(a,'Api Unggun',a[0],a[1],2.2,()=>{
   const i=S.api.indexOf(a);if(i<0)return;S.api.splice(i,1);o.unggun.splice(i,1)[0]?.removeFromParent();o.ubah('api',1)});
  for(const s of t.spr)calon(s,'Sprinkler',s[0],s[1],2,()=>{
   const i=t.spr.indexOf(s);if(i<0)return;t.spr.splice(i,1);o.ubah('sprinkler',1)});
  for(const[jenis,nama]of[['kasur','Tempat Tidur'],['peti','Peti']])for(const b of S[jenis])calon(b,nama,b.x,b.z,2,()=>{
   const i=S[jenis].indexOf(b);if(i<0)return;S[jenis].splice(i,1);dispatchEvent(new CustomEvent('fs-cabut',{detail:{jenis,x:b.x,z:b.z}}));
   for(const[k,n]of Object.entries(b.isi??{}))o.ubah(k,n as number);o.ubah(jenis,1)});
  if(t.traktor&&!kendara.aktif)calon('traktor','Traktor',t.traktor[0],t.traktor[1],3,()=>{t.traktor=null;o.ubah('traktor',1)});
  return hasil as typeof target;
 }

 // Dua ketukan supaya tidak terbongkar tanpa sengaja.
 tb.onclick=()=>{
  if(!target)return;
  if(yakin!==target.kunci||Date.now()>sampai){yakin=target.kunci;sampai=Date.now()+2500;tb.textContent='Yakin bongkar '+target.nama+'?';return}
  const x=target;yakin=null;target=null;tb.style.display='none';x.f();o.info(x.nama+' dibongkar');
 };

 setInterval(()=>{
  const wadah=document.getElementById('konteks'),hud=document.getElementById('hud');
  if(!wadah||!hud||hud.style.display!=='block')return;
  if(tb.parentElement!==wadah)wadah.append(tb);
  target=document.body.classList.contains('bgn')?null:cari();
  tb.style.display=target?'block':'none';
  if(target){const t=yakin===target.kunci&&Date.now()<sampai?'Yakin bongkar '+target.nama+'?':'Bongkar '+target.nama;if(tb.textContent!==t)tb.textContent=t}
 },250);
}
