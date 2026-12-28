const $=(i:string)=>document.getElementById(i);
const sv=(d:string)=>`<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`;
const klik=(t:string,dlm='#atas,#layar,#hud')=>{const b=Array.from(document.querySelectorAll<HTMLButtonElement>(dlm.split(',').map(s=>s+' button').join(','))).find(b=>!b.closest('#nav')&&b.textContent!.trim().toLowerCase().startsWith(t));b?.click();return !!b};
export function pasangHud(info:(t:string)=>void){
 const hud=$('hud')!,buat=(id:string)=>{const e=document.createElement('div');e.id=id;hud.append(e);return e};
 const css=document.createElement('style');css.textContent=`#nav{position:fixed;top:6px;left:50%;transform:translateX(-50%);display:flex;gap:3px;background:#06141acc;padding:4px;border-radius:12px;z-index:4;pointer-events:auto;max-width:98vw}
#nav button{display:flex;flex-direction:column;align-items:center;gap:1px;padding:4px 7px;font-size:9px;line-height:1;border-radius:8px;min-width:44px}
#nav svg{width:17px;height:17px;fill:none;stroke:#f5c15c;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#profil{position:fixed;left:12px;top:144px;display:flex;gap:6px;align-items:center;background:#06141ab8;padding:4px 8px;border-radius:10px;font-size:11px;z-index:3}
#profil i svg{width:22px;height:22px;fill:none;stroke:#f5c15c;stroke-width:1.8}#profil progress{width:74px;height:8px;display:block}
#toast{position:fixed;right:12px;top:122px;z-index:4;display:flex;flex-direction:column;gap:4px;max-width:230px}
#toast p{margin:0;background:#08202ae8;border-left:3px solid #39c2d7;border-radius:8px;padding:6px 9px;font-size:11px}
#toast p.emas{border-color:#f2c230}#toast b{display:block}
#tab{display:flex;gap:3px;flex-wrap:wrap;margin:6px 0}#tab button{padding:4px 8px;font-size:11px}#tab button.on{background:#e8772a;color:#fff}
#atas{top:58px!important;max-width:46vw!important}#atas button{padding:4px 6px!important;font-size:10px!important}
#kiri{position:fixed;left:max(10px,env(safe-area-inset-left));top:8px;display:flex;flex-direction:column;align-items:flex-start;gap:3px;z-index:3;pointer-events:none}
#kiri>#bar{order:1}#kiri>#kn{order:2}#kiri>#profil{order:3}#kiri>#bar,#kiri>#kn,#kiri>#profil{position:static!important;margin:0!important;transform:none!important}`;document.head.append(css);
 for(const b of Array.from(document.querySelectorAll<HTMLButtonElement>('#atas button')))if(/^(Bangun|Tas|Jeda|Hewan|Misi|Peta)/.test(b.textContent!.trim()))b.style.display='none';
 const nav=buat('nav'),profil=buat('profil'),toast=buat('toast');let mode='tas',kat='Semua';
 const bukaTas=(m:string)=>{const t=$('tas')!;if(t.style.display==='block'&&mode===m){t.style.display='none';return}mode=m;kat='Semua';t.style.display='none';$('tasb')!.click()};
 for(const [n,d,f] of [['Beranda','M3 11l9-8 9 8M5 10v11h14V10',()=>{$('jeda')!.click()}],['Tas','M5 8h14v13H5zM9 8a3 3 0 016 0',()=>bukaTas('tas')],['Buat','M14 4l6 6-3 3-6-6zM11 10l-8 8 3 3 8-8',()=>dispatchEvent(new Event('fs-buat'))],
  ['Bangun','M3 21h18M5 21V9l7-5 7 5v12M10 21v-6h4v6',()=>klik('bangun')],['Peta','M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16',()=>klik('peta')],['Misi','M6 4h12v17H6zM9 9l2 2 4-4M9 16h6',()=>klik('misi')],
  ['Hewan','M7 9v1M17 9v1M10 5v1M14 5v1M8 18q4-8 8 0z',()=>klik('hewan')],['Toko','M4 10h16v11H4zM3 10l2-6h14l2 6',()=>{if($('bc')?.style.display==='block')$('bc')!.click();else info('Toko ada di lapak Pak Bahari. Lihat Peta.')}],
  ['Atur','M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v4M12 18v4M2 12h4M18 12h4',()=>{$('jeda')!.click();klik('pengaturan','#layar')}],['Kebun','M12 21V9M12 12Q4 12 4 4q8 0 8 8q0-6 8-6 0 8-8 8',()=>klik('kebun','#atas')],['Profil','M12 4a4 4 0 100 8 4 4 0 000-8zM4 21q8-12 16 0',()=>klik('karakter','#atas')]] as const){
  const b=document.createElement('button');b.innerHTML=sv(d)+n;b.onclick=()=>{if($('pnl')?.style.display==='flex')($('pnl')!.querySelector('button') as HTMLButtonElement|null)?.click();if(n!=='Bangun')dispatchEvent(new Event('fs-tutup'));const bu=$('buat')?.style.display==='grid';const tasTerbuka=$('tas')?.style.display==='block';for(const id of['buat','tas','toko','kp','hp','pnl']){const e=$(id);if(e)e.style.setProperty('display','none','important')}if((n==='Tas'||n==='Buat')&&tasTerbuka&&n==='Tas')return;if(n==='Buat'&&bu)return;f()};nav.append(b)}
 const layar=$('layar')!;new MutationObserver(()=>{const tertutup=!!layar.style.display&&layar.style.display!=='none';hud.style.visibility=tertutup?'hidden':'';
  if(tertutup){dispatchEvent(new Event('fs-tutup'));for(const id of['buat','tas','toko','kp','hp','pnl']){const e=$(id);if(e)e.style.display='none'}}}).observe(layar,{attributes:true,attributeFilter:['style']});
 const KAT:Record<string,RegExp>={'Sumber Daya':/Kayu|Batu|Serat|Tali|Kulit|Tulang|Bulu|Sutra|Wol/,Alat:/Kapak|Cangkul|Ember|Pancing|Obor|Botol|Cacing|Palu|Gergaji|Sabit|Sekop|Pisau|Jaring Ikan|Perangkap|Lentera|Kompas/,Senjata:/Tombak|Busur|Panah/,Makanan:/Kelapa|Ikan|Sup|Telur|Susu|Daging|Jagung|Wortel|Tomat|Cabai|Kentang|Pisang|Nila|Sarden|Lele|Gurame|Tuna|Bubur/,Bangunan:/Api|Tempat Tidur|Peti/};
 const saring=()=>{const t=$('tas');if(!t||t.querySelector('#tab'))return;const tab=document.createElement('div');tab.id='tab';t.querySelector('h3')!.after(tab);let craft=false;
  const baris:[HTMLElement,boolean][]=[];for(const e of Array.from(t.children) as HTMLElement[]){if(e.tagName==='H3'&&e.textContent==='Buat Barang'){craft=true;e.remove()}else if(e.tagName==='P')baris.push([e,craft])}
  if(mode==='buat')t.querySelector('h3')!.textContent='Buat Barang';
  const tampil=()=>{for(const [e,c] of baris){const n=e.querySelector('b')!.textContent!,k=Object.keys(KAT).find(k=>KAT[k].test(n))??'Lainnya';e.style.display=c===(mode==='buat')&&(kat==='Semua'||k===kat)?'':'none'}for(const b of Array.from(tab.children))b.classList.toggle('on',b.textContent===kat)};
  for(const k of ['Semua',...Object.keys(KAT),'Lainnya']){const b=document.createElement('button');b.textContent=k;b.onclick=()=>{kat=k;tampil()};tab.append(b)}tampil()};
 new MutationObserver(saring).observe($('tas')!,{childList:true});
 const notif=(j:string,t:string,w='')=>{const e=document.createElement('p');e.className=w;e.innerHTML=`<b>${j}</b>`;e.append(t);toast.append(e);while(toast.children.length>3)toast.firstChild!.remove();setTimeout(()=>e.remove(),3500)};
 new MutationObserver(()=>{const t=$('pesan')!.textContent;if(t)notif(t.startsWith('Misi')?'Misi diperbarui':t.startsWith('Didapat')?'Item ditambahkan':'Info',t)}).observe($('pesan')!,{childList:true});
 const CAPAI:[string,(S:any)=>boolean][]=[['Penyintas Pemula',S=>S.hari>=2],['Perajin',S=>!!S.isi.kapak],['Tukang Bangunan',S=>S.bangun.length>=5],['Sahabat Hewan',S=>S.hewan.some((h:any)=>h.jinak)],['Pemancing',S=>S.toko.ikan>=1]];
 let lama='',cekLagi=0;const kiri=buat('kiri');return(S:any)=>{const kini=performance.now();if(kini<cekLagi)return;cekLagi=kini+250;
 for(const id of['bar','kn','profil']){const e=$(id);if(e&&e.parentElement!==kiri)kiri.append(e)}for(const [n,f] of CAPAI)if(!S.capai.includes(n)&&f(S)){S.capai.push(n);notif('Pencapaian terbuka',n,'emas')}
  const t=S.toko,h=`<i>${sv('M12 4a4 4 0 100 8 4 4 0 000-8zM4 21q8-12 16 0')}</i><div><b>Lv. ${t.level}</b> XP ${t.xp}/${t.level*60}<progress max="${t.level*60}" value="${t.xp}"></progress></div>`;if(h!==lama)profil.innerHTML=lama=h}}
