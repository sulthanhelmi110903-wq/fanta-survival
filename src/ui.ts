export type Simpan={nama:string,tokoh:string,sulit:string,waktu:number,main:number,pos:number[],yaw:number,foto:string,ekstra?:any};
export type Setelan={gfx:number,skala:number,sensi:number,induk:number,ambien:number,efek:number,fp:boolean,auto:boolean,fps:number,bayang:number,jarak:number,tekstur:number,aa:boolean};
export type Gim={kemajuan:()=>number,aset:()=>string,mulai:(s?:Simpan)=>void,jeda:(j:boolean)=>void,menu:()=>void,tahan:(t:boolean)=>void,potret:()=>{pos:number[],yaw:number,foto:string,ekstra?:any},terapkan:(s:Setelan)=>void};
export const VERSI='v3.2.2';
// --- Penyimpanan: IndexedDB utama, localStorage cadangan. Kegagalan tidak pernah mengunci menu/game. ---
let dbP:Promise<IDBDatabase>|null=null;
function bukaDB():Promise<IDBDatabase>{
  if(dbP)return dbP;
  dbP=new Promise<IDBDatabase>((ok,no)=>{
    let selesai=false;const gagal=(e:any)=>{if(!selesai){selesai=true;dbP=null;no(e)}};
    const jam=setTimeout(()=>gagal(new Error('IndexedDB timeout')),3500);
    try{
      const r=indexedDB.open('fanta',1);
      r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('slot'))r.result.createObjectStore('slot')};
      r.onsuccess=()=>{clearTimeout(jam);if(selesai){r.result.close();return}selesai=true;r.result.onclose=()=>{dbP=null};r.result.onversionchange=()=>{r.result.close();dbP=null};ok(r.result)};
      r.onerror=()=>{clearTimeout(jam);gagal(r.error)};
      r.onblocked=()=>{clearTimeout(jam);gagal(new Error('IndexedDB blocked'))};
    }catch(e){clearTimeout(jam);gagal(e)}
  });
  return dbP;
}
async function idb<T>(mode:IDBTransactionMode,f:(s:IDBObjectStore)=>IDBRequest):Promise<T>{
  const db=await bukaDB();
  return new Promise<T>((ok,no)=>{
    let selesai=false;const jam=setTimeout(()=>{if(!selesai){selesai=true;no(new Error('IndexedDB transaksi timeout'))}},5000);
    try{
      const t=db.transaction('slot',mode),r=f(t.objectStore('slot'));
      t.oncomplete=()=>{clearTimeout(jam);if(!selesai){selesai=true;ok(r.result)}};
      t.onerror=t.onabort=()=>{clearTimeout(jam);if(!selesai){selesai=true;no(t.error)}};
    }catch(e){clearTimeout(jam);if(!selesai){selesai=true;no(e)}}
  });
}
// Ringkas save: bulatkan float, buang null/undefined, dedupe daftar koordinat, foto dibatasi.
// Progres (bangunan/hewan/kebun/isi) tidak dipotong; hanya representasinya yang diperkecil.
function ringkas(v:any):any{
  if(typeof v==='number')return Number.isFinite(v)?Math.round(v*1000)/1000:0;
  if(Array.isArray(v))return v.map(ringkas);
  if(v&&typeof v==='object'){const o:any={};for(const[k,x]of Object.entries(v)){if(x===undefined||x===null)continue;o[k]=ringkas(x)}return o}
  return v;
}
function rapikanSimpan(s:Simpan):Simpan{
  const e=ringkas(s.ekstra??{});
  if(e&&typeof e==='object'){
    if(e.isi&&typeof e.isi==='object')for(const k of Object.keys(e.isi)){const n=Math.floor(+e.isi[k]);if(!Number.isFinite(n)||n<=0)delete e.isi[k];else e.isi[k]=n}
    if(Array.isArray(e.panel)){const lihat=new Set<string>();e.panel=Array.from({length:8},(_,i)=>{const k=e.panel[i];if(typeof k!=='string'||!e.isi?.[k]||lihat.has(k))return null;lihat.add(k);return k})}
    for(const k of['hilang','api'])if(Array.isArray(e[k])){const lihat=new Set<string>();e[k]=e[k].filter((a:any)=>{if(!Array.isArray(a))return false;const kunci=a.join(',');if(lihat.has(kunci))return false;lihat.add(kunci);return true})}
    if(Array.isArray(e.capai))e.capai=[...new Set(e.capai)];
  }
  return{...s,nama:String(s.nama||'Pulau Baru').slice(0,24),tokoh:String(s.tokoh||'Penyintas').slice(0,16),
    pos:Array.isArray(s.pos)?s.pos.slice(0,3).map(n=>Math.round((+n||0)*1000)/1000):[],
    yaw:Math.round((+s.yaw||0)*1000)/1000,main:Math.max(0,Math.round(+s.main||0)),
    foto:typeof s.foto==='string'&&s.foto.length<=28000?s.foto:'',ekstra:e};
}
// Kompresi gzip untuk ekstra besar (bila browser mendukung); format lama tetap terbaca.
async function kemas(s:Simpan):Promise<Simpan>{
  const rapi=rapikanSimpan(s);
  try{
    const teks=JSON.stringify(rapi.ekstra??{});
    if(teks.length>30000&&typeof CompressionStream!=='undefined'){
      const aliran=new Blob([teks]).stream().pipeThrough(new CompressionStream('gzip'));
      const buf=new Uint8Array(await new Response(aliran).arrayBuffer());
      let bin='';for(let i=0;i<buf.length;i+=8192)bin+=String.fromCharCode(...buf.subarray(i,i+8192));
      const gz=btoa(bin);
      if(gz.length<teks.length)return{...rapi,ekstra:{__gz:gz}};
    }
  }catch{}
  return rapi;
}
async function bongkar(s:any):Promise<Simpan|undefined>{
  if(!s||typeof s!=='object')return undefined;
  try{
    if(s.ekstra?.__gz&&typeof DecompressionStream!=='undefined'){
      const bin=atob(s.ekstra.__gz),buf=new Uint8Array(bin.length);
      for(let i=0;i<bin.length;i++)buf[i]=bin.charCodeAt(i);
      const aliran=new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'));
      s={...s,ekstra:JSON.parse(await new Response(aliran).text())};
    }
  }catch{return undefined}
  return rapikanSimpan(s as Simpan);
}
const kunciCadangan=(i:number)=>'fs-slot-'+i;
function ambilCadangan(i:number):any{try{const t=localStorage.getItem(kunciCadangan(i));return t?JSON.parse(t):undefined}catch{return undefined}}
async function ambil(i:number):Promise<Simpan|undefined>{
  let utama:Simpan|undefined,cadangan:Simpan|undefined;
  try{utama=await bongkar(await idb('readonly',s=>s.get(i)))}catch{}
  try{cadangan=await bongkar(ambilCadangan(i))}catch{}
  if(utama&&cadangan)return cadangan.waktu>utama.waktu?cadangan:utama;
  return utama??cadangan;
}
async function tulis(i:number,v:Simpan):Promise<void>{
  const paket=await kemas(v);
  try{await idb('readwrite',s=>s.put(paket,i));try{localStorage.removeItem(kunciCadangan(i))}catch{}return}
  catch(e){
    // Cadangan: localStorage. Bila foto membuat penuh, coba sekali lagi tanpa foto.
    try{localStorage.setItem(kunciCadangan(i),JSON.stringify(paket));return}catch{}
    try{localStorage.setItem(kunciCadangan(i),JSON.stringify({...paket,foto:''}));return}catch{}
    throw e;
  }
}
async function hapus(i:number):Promise<void>{
  try{localStorage.removeItem(kunciCadangan(i))}catch{}
  try{await idb('readwrite',s=>s.delete(i))}catch{}
}
export let setelan:Setelan={gfx:1,skala:1,sensi:1,induk:1,ambien:.8,efek:1,fp:false,auto:true,fps:0,bayang:2,jarak:1,tekstur:1,aa:true};
try{Object.assign(setelan,JSON.parse(localStorage.getItem('fs-set')||'{}'))}catch{}
const esc=(s:string)=>s.replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
const logo=`<div class="logo"><svg class="kemudi" viewBox="0 0 48 48"><circle cx="24" cy="24" r="13"/><circle cx="24" cy="24" r="4"/><path d="M24 2v18M24 28v18M2 24h18M28 24h18M8.5 8.5l12.7 12.7M26.800 26.800l12.700 12.700M39.500 8.500L26.800 21.200M21.200 26.800L8.500 39.500"/></svg><svg viewBox="0 0 24 24"><path d="M11 22c1-6 0-10 1-13-3-2-6-1-8 1 1-4 5-5 8-3-1-3-4-4-6-3 3-3 7-2 8 1 2-3 6-3 8-1-3 0-5 1-6 3 3-1 6 1 6 4-2-2-5-3-8-2 1 4 0 9-1 13z"/></svg><b>FANTA</b><i>SURVIVAL</i><p>Bertahan • Buat • Bangun • Jelajahi</p><small>FANTALABS · ${VERSI}</small></div>`;
export const tegak=matchMedia('(orientation:portrait) and (pointer:coarse)');
async function layarPenuh(){if(!matchMedia('(pointer:coarse)').matches)return;try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen();await (screen.orientation as any).lock('landscape')}catch{}}
const IKON:Record<string,string>={game:'M8 5v14l11-7z',lanjut:'M8 5v14l11-7z',muat:'M5 3h11l3 3v15H5zM8 3v6h7V3',simpan:'M5 3h11l3 3v15H5zM8 3v6h7V3',pengaturan:'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3',kredit:'M12 11v7M12 6v1',kel:'M10 4H4v16h6M9 12h12l-4-4m4 4-4 4',kembali:'M20 12H4l6-6m-6 6 6 6',tas:'M5 8h14v13H5zM9 8a3 3 0 016 0',peta:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16',jeda:'M8 4v16M16 4v16',suara:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8',grafis:'M3 4h18v12H3zM8 20h8',kebun:'M12 21V9M12 12Q4 12 4 4q8 0 8 8q0-6 8-6 0 8-8 8',hewan:'M7 9v1M17 9v1M10 5v1M14 5v1M8 18q4-8 8 0z',misi:'M6 3v18M6 4h12l-3 4 3 4H6',karakter:'M12 4a4 4 0 100 8 4 4 0 000-8zM4 21q8-12 16 0'};
const beriIkon=()=>document.querySelectorAll('button').forEach(b=>{if(b.querySelector('svg'))return;const t=(b.textContent||'').toLowerCase(),k=Object.keys(IKON).find(k=>t.includes(k));if(k)b.insertAdjacentHTML('afterbegin',`<svg class="ik" viewBox="0 0 24 24"><path d="${IKON[k]}"/></svg>`)});
new MutationObserver(beriIkon).observe(document.body,{childList:true,subtree:true,characterData:true});
export function pasangUI(g:Gim){
  const L=document.getElementById('layar')!;let slot=-1,data:Simpan|null=null,lama=0,sejak=0;
  const durasi=()=>lama+(sejak?(Date.now()-sejak)/1000:0);
  // Toast non-blocking; kegagalan simpan hanya diberitahu sekali per rentetan gagal.
  let toastEl:HTMLElement|null=null,toastJam=0,gagalDiberitahu=false;
  function toast(teks:string){
    if(!toastEl){toastEl=document.createElement('div');toastEl.id='fs-toast';toastEl.setAttribute('role','status');
      toastEl.style.cssText='position:fixed;left:50%;bottom:76px;transform:translateX(-50%);z-index:60;max-width:min(92vw,460px);background:#08202af2;border:1px solid #f29a2e;border-radius:10px;padding:9px 13px;font-size:13px;color:#fff;text-align:center;pointer-events:none;box-shadow:0 8px 24px #000a';
      document.body.append(toastEl)}
    toastEl.textContent=teks;toastEl.style.display='block';
    clearTimeout(toastJam);toastJam=window.setTimeout(()=>{if(toastEl)toastEl.style.display='none'},5200);
  }
  function tampil(html:string,kelas=''){L.className=kelas;L.style.display='flex';L.innerHTML=html}
  function tombol(teks:string,f:()=>void,ke:Element=L.querySelector('.panel')!){const b=document.createElement('button');b.textContent=teks;b.onclick=f;ke.append(b);return b}
  // Simpan ter-coalesce: banyak event fs-simpan menjadi satu tulisan; snapshot diambil saat menulis.
  let menulis:Promise<boolean>|null=null,perluLagi=false,timerSimpan=0;
  async function tulisSekarang():Promise<boolean>{
    if(!data||slot<0)return false;
    let potret:{pos:number[],yaw:number,foto:string,ekstra?:any};
    try{potret=g.potret()}catch{potret={pos:data.pos,yaw:data.yaw,foto:'',ekstra:data.ekstra}}
    const snapshot=rapikanSimpan({...data,...potret,main:durasi(),waktu:Date.now()});
    data=snapshot; // progres tetap di memori walau tulisan gagal, LANJUTKAN bisa memakainya
    try{
      await tulis(slot,snapshot);
      gagalDiberitahu=false;
      const n=document.getElementById('pesan');if(n)n.textContent='Tersimpan';
      return true;
    }catch{
      if(!gagalDiberitahu){gagalDiberitahu=true;toast('Gagal menyimpan: penyimpanan penuh/diblokir. Progres masih aman di sesi ini — kosongkan ruang lalu SIMPAN GAME di menu Jeda.')}
      return false;
    }
  }
  function simpan(manual=false):Promise<boolean>{
    if(!data)return Promise.resolve(false);
    if(!manual&&!setelan.auto)return Promise.resolve(false); // autosave mati = benar-benar mati
    clearTimeout(timerSimpan);timerSimpan=0;
    if(menulis){perluLagi=true;return menulis} // tulisan berikutnya memakai snapshot terbaru
    menulis=(async()=>{
      let hasil=await tulisSekarang();
      while(perluLagi){perluLagi=false;hasil=await tulisSekarang()}
      return hasil;
    })().finally(()=>{menulis=null});
    return menulis;
  }
  function jadwalSimpan(){ // debounce event fs-simpan; hanya bila autosave menyala
    if(!sejak||!data||!setelan.auto)return;
    clearTimeout(timerSimpan);
    timerSimpan=window.setTimeout(()=>{timerSimpan=0;if(setelan.auto)simpan()},1200);
  }
  function jalan(s:Simpan,i:number,baru=false){layarPenuh();slot=i;data=rapikanSimpan(s);lama=s.main||0;sejak=Date.now();L.style.display='none';document.body.dataset.kreatif=s.sulit==='Kreatif'?'1':'';g.mulai(baru?undefined:data);if(baru)simpan(true)}
  function jeda(){if(!sejak||L.style.display!=='none')return;lama=durasi();sejak=0;g.jeda(true);layarJeda()}
  function lanjut(){layarPenuh();sejak=Date.now();L.style.display='none';g.jeda(false)}
  function layarJeda(){tampil('<div class="panel"><h2>Permainan Dijeda</h2></div>','kanan');tombol('LANJUTKAN',lanjut);const b=tombol('SIMPAN GAME',async()=>{b.textContent='Menyimpan…';b.textContent=await simpan(true)?'Tersimpan':'Gagal — coba lagi'});
    tombol('PENGATURAN',()=>layarSetelan(layarJeda));
    tombol('KEMBALI KE MENU UTAMA',async()=>{await simpan(true);g.menu();utama()})} // gagal simpan tidak mengunci pemain di jeda
  let tokenUtama=0;
  async function utama(){
    const token=++tokenUtama;
    tampil(logo+'<div class="panel"></div>','kiri');
    let semua:(Simpan|undefined)[]=[];
    try{semua=await Promise.all([0,1,2,3,4].map(ambil))}catch{semua=[]}
    if(token!==tokenUtama||L.querySelector('.panel')===null||L.style.display==='none')return; // layar sudah berganti
    const panel=L.querySelector('.panel')!;panel.innerHTML='';
    const calon=semua.map((s,i)=>({s,i})).filter(x=>x.s) as {s:Simpan,i:number}[];
    if(data&&slot>=0&&!calon.some(x=>x.i===slot&&x.s.waktu>=data!.waktu))calon.push({s:data,i:slot});
    const akhir=calon.sort((a,b)=>b.s.waktu-a.s.waktu)[0];
    if(akhir)tombol('LANJUTKAN',()=>jalan(akhir.s,akhir.i));
    tombol('GAME BARU',()=>layarSlot(true));tombol('MUAT GAME',()=>layarSlot(false));
    tombol('MODE BERTAHAN',()=>layarSlot(true));tombol('CARA BERMAIN',caraMain);
    tombol('PENGATURAN',()=>layarSetelan(utama));
    tombol('KREDIT',()=>{tampil('<div class="panel"><h2>Kredit</h2><p>FANTA SURVIVAL oleh FANTALABS.<br>Three.js, Rapier. Aset 3D dibuat dengan skrip Blender.<br>Suara: Freesound CC0 (lihat README).</p></div>','tengah');tombol('Kembali',utama)});
    tombol('KELUAR',keluar);
    const versi=document.createElement('small');versi.textContent=`FANTA SURVIVAL ${VERSI}`;versi.style.cssText='opacity:.75;letter-spacing:.14em;text-align:center';panel.append(versi);
  }
  function caraMain(){
    tampil(`<div class="panel lebar"><h2>Cara Bermain · ${VERSI}</h2>
    <p><b>Gerak &amp; kamera.</b> Joystick kiri untuk berjalan, geser layar kanan untuk melihat, tombol Lompat/Lari di kanan. Di keyboard: WASD, E gunakan/ambil, I tas, 1–8 pilih slot panel, Esc jeda.</p>
    <p><b>Panel bawah (manual).</b> Alat/makanan hanya bisa dipakai dari 8 slot panel bawah. Buka Tas, lalu seret ikon berbingkai putus-putus bertuliskan “Seret” ke slot panel (panel tetap terlihat di bawah Tas), atau ketuk <b>Ke Panel</b> lalu ketuk slot tujuan. Seret antar-slot untuk menukar, seret keluar panel untuk melepas. Ketuk slot untuk memilih, ketuk lagi untuk memakai. Jumlah di panel selalu sama dengan jumlah di Tas.</p>
    <p><b>Kumpulkan &amp; buat.</b> Dekati palem/batu lalu ketuk Ambil untuk kayu, serat, kelapa, batu, dan bibit. Menu Buat untuk tali, kapak, cangkul, ember, pancing, senjata, api unggun, tempat tidur, peti, dan alat lain. Menu Bangun untuk dinding, lantai, pintu, sumur, dan bangunan lain.</p>
    <p><b>Bertahan.</b> Jaga Kesehatan, Haus, Lapar, Stamina, dan Oksigen saat menyelam. Makan/minum dari panel, masak di api unggun (makanan mentah berisiko), isi botol saat hujan/di dekat api, dan tidur di tempat tidur untuk melewati malam. Malam hari hewan buas berkeliaran — dekat api unggun lebih aman.</p>
    <p><b>Kebun.</b> Olah tanah dengan cangkul, pilih bibit di menu Kebun (jagung, wortel, tomat, cabai, kentang, terong, bawang, semangka, stroberi, labu), tanam, siram dengan ember/sprinkler, beri pupuk, lalu panen. Hujan ikut menyirami.</p>
    <p><b>Hewan &amp; laut.</b> Jinakkan dan rawat hewan di menu Hewan, ambil telur/susu/wol, berburu dengan tombak/busur/pisau. Memancing dengan alat pancing atau jaring; hasil laut bisa dimasak atau dijual.</p>
    <p><b>Toko &amp; misi.</b> Berdagang dengan Pak Bahari di lapak (lihat Peta/minimap), selesaikan Misi, naik level, dan pilih keahlian di menu Karakter. Rakit/perahu untuk menyeberang; awas badai dan musim berganti.</p>
    <p><b>Mode Kreatif.</b> Tas langsung terisi semua bibit dan alat lengkap (kapak, cangkul, pancing, senjata, lentera, kompas, sprinkler, traktor, dan lainnya). Panel bawah tetap manual: seret alat/bibit dari Tas ke slot yang kamu mau. Kebutuhan tubuh terisi penuh dan ada pilihan Terbang di tombol aksi.</p>
    <p><b>Simpan.</b> SIMPAN GAME di menu Jeda selalu menyimpan manual. “Simpan otomatis” di Pengaturan mengatur simpan berkala dan simpan saat beraktivitas; bila dimatikan, tidak ada simpan otomatis sama sekali — jangan lupa simpan manual sebelum keluar. Ada 5 slot di Muat Game.</p>
    </div>`,'tengah');tombol('Kembali',utama)}
  function keluar(){if(!confirm('Keluar dari permainan?'))return;window.close();tampil('<div class="panel"><h2>Sampai jumpa</h2><p>Kemajuan yang sudah disimpan tetap aman. Tutup tab ini untuk keluar.</p></div>','tengah');tombol('Kembali',utama)}
  async function layarSlot(baru:boolean){
    tampil(`<div class="panel lebar"><h2>${baru?'Pilih slot':'Muat Game'}</h2></div>`,'tengah');const P=L.querySelector('.panel')!;
    for(let i=0;i<5;i++){
      let s:Simpan|undefined;try{s=await ambil(i)}catch{s=undefined}
      const d=document.createElement('div');d.className='slot';
      d.innerHTML=s?`${s.foto?`<img src="${s.foto}" alt="">`:''}<span><b>${esc(s.nama)}</b><br>${esc(s.tokoh)}, ${esc(s.sulit)}<br>Terakhir Dimainkan: ${new Date(s.waktu).toLocaleString('id-ID')}<br>Hari Bertahan: ${s.ekstra?.hari??1} · Durasi Bermain: ${Math.floor((s.main||0)/60)} menit</span>`:`<span>Slot ${i+1}: kosong</span>`;P.append(d);
      if(baru)tombol(s?'Timpa':'Pakai',()=>{if(!s||confirm(`Timpa "${s.nama}"?`))formBaru(i)},d);
      else if(s){const simpanSlot=s;tombol('Muat',()=>jalan(simpanSlot,i),d);
        tombol('Ganti Nama',async()=>{const n=prompt('Nama dunia',simpanSlot.nama)?.trim();if(n){try{await tulis(i,{...simpanSlot,nama:n.slice(0,24)})}catch{toast('Gagal mengganti nama: penyimpanan penuh/diblokir.')}layarSlot(false)}},d);
        tombol('Hapus',async()=>{if(confirm(`Hapus "${simpanSlot.nama}"?`)){await hapus(i);if(slot===i)data=null;layarSlot(false)}},d)}
    }
    tombol('Kembali',utama);
  }
  function formBaru(i:number){tampil('<div class="panel"><h2>Game Baru</h2><label>Nama Dunia<input id="w" maxlength="24" value="Pulau Baru"></label><label>Nama Karakter<input id="c" maxlength="16" value="Penyintas"></label></div>','tengah');
    tombol('Buat Dunia',()=>{const v=(id:string,d:string)=>(document.getElementById(id) as HTMLInputElement).value.trim()||d;
      jalan({nama:v('w','Pulau Baru'),tokoh:v('c','Penyintas'),sulit:'Normal',waktu:Date.now(),main:0,pos:[],yaw:0,foto:''},i,true)});
    tombol('Buat Dunia Kreatif',()=>jalan({nama:'Kreatif',tokoh:'Perancang',sulit:'Kreatif',waktu:Date.now(),main:0,pos:[],yaw:0,foto:''},i,true));
    tombol('Kembali',()=>layarSlot(true))}
  function layarSetelan(balik:()=>void){const s={...setelan};tampil('<div class="panel"><h2>Pengaturan</h2></div>','tengah');const P=L.querySelector('.panel')!;
    const geser=(t:string,k:'skala'|'sensi'|'induk'|'ambien'|'efek'|'gfx'|'tekstur'|'fps'|'bayang'|'jarak',min:number,max:number,step:number)=>{const l=document.createElement('label');l.innerHTML=`${t}<input type="range" min="${min}" max="${max}" step="${step}" value="${s[k]}"><output></output>`;
      const n=l.querySelector('input')!,o=l.querySelector('output')!,f=()=>{s[k]=+n.value;o.textContent=(k==='gfx'||k==='tekstur')?['Rendah','Sedang','Tinggi','Ultra'][s[k]]:k==='fps'?(s[k]||'Bebas')+'':k==='bayang'?['Mati','Hemat','Penuh'][s[k]]:Math.round(s[k]*100)+'%'};n.oninput=f;f();P.append(l)};
    geser('Batas FPS','fps',0,60,30);geser('Bayangan','bayang',0,2,1);geser('Jarak Pandang','jarak',.6,1.6,.2);geser('Grafis','gfx',0,3,1);geser('Kualitas Tekstur','tekstur',0,3,1);geser('Resolusi','skala',.5,1,.1);geser('Sensitivitas Kamera','sensi',.4,2,.1);geser('Volume Utama','induk',0,1,.1);geser('Suasana','ambien',0,1,.1);geser('Efek Suara','efek',0,1,.1);
    for(const [t,k] of [['Simpan otomatis tiap 60 detik','auto'],['Anti-aliasing (FXAA)','aa']] as const){const l=document.createElement('label');l.innerHTML=`${t}<input type="checkbox" ${s[k]?'checked':''}>`;l.querySelector('input')!.onchange=e=>s[k]=(e.target as HTMLInputElement).checked;P.append(l)}
    tombol('TERAPKAN',()=>{setelan=s;try{localStorage.setItem('fs-set',JSON.stringify(s))}catch{}if(!s.auto){clearTimeout(timerSimpan);timerSimpan=0}g.terapkan(s);balik()});tombol('Kembali',balik)}
  document.getElementById('jeda')!.onclick=jeda;addEventListener('keydown',e=>{if(e.code==='Escape')jeda()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)jeda()});
  setInterval(()=>{if(sejak&&setelan.auto)simpan()},60000);
  addEventListener('fs-simpan',jadwalSimpan);
  let tunda=0;const putar=()=>{if(tegak.matches){tunda=Date.now();g.tahan(true)}else{if(sejak&&tunda)sejak+=Date.now()-tunda;tunda=0;g.tahan(false)}};tegak.addEventListener('change',putar);
  document.querySelector<HTMLButtonElement>('#putar button')!.onclick=layarPenuh;if(tegak.matches)putar();
  const tips=['Rakit adalah tempat berangkatmu.','Berenang lebih lambat daripada berlari.','Geser layar untuk melihat sekeliling.','Buat Tempat Tidur untuk melewati malam.','Hujan menyirami kebunmu.','Jinakkan kuda lalu tungganginya.'];let n=0;
  tampil(logo+'<div class="muat"><progress max="1" value="0"></progress><p>Memuat Dunia… 0%</p></div>','tengah');
  // Loading tidak boleh macet: kemajuan tidak pernah mundur, aset lambat ditinggal,
  // menu selalu muncul paling lambat pada batas waktu (aset sisanya menyusul di latar).
  const mulaiMuat=Date.now();let puncak=0,terakhirNaik=Date.now(),selesaiMuat=false;
  const t=setInterval(()=>{
    if(selesaiMuat)return;
    let k=0;try{k=g.kemajuan()}catch{k=0}
    if(!Number.isFinite(k))k=0;
    k=Math.min(1,Math.max(0,k));
    if(k>puncak){puncak=k;terakhirNaik=Date.now()}
    const kini=Date.now(),batasTotal=kini-mulaiMuat>14000,batasMacet=puncak>0&&kini-terakhirNaik>7000&&kini-mulaiMuat>7000;
    const bar=L.querySelector('progress'),teks=L.querySelector('.muat p');
    if(puncak>=1||batasTotal||batasMacet){
      selesaiMuat=true;clearInterval(t);
      if(bar)bar.value=1;
      if(teks)teks.textContent=puncak>=1?'Memuat selesai 100%':'Memuat selesai 100% (aset lambat menyusul di latar)';
      try{g.terapkan(setelan)}catch{}
      utama();
      return;
    }
    const tampilK=Math.min(.99,puncak);
    if(bar)bar.value=tampilK;
    if(teks){let aset='';try{aset=g.aset()}catch{}teks.textContent=`${tampilK<.5?'Memuat Dunia...':'Memuat Lingkungan...'} ${Math.round(tampilK*100)}% (${aset}). ${tips[(n++>>4)%tips.length]}`}
  },150);
}
