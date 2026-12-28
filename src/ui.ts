export type Simpan={nama:string,tokoh:string,sulit:string,waktu:number,main:number,pos:number[],yaw:number,foto:string,ekstra?:any};
export type Setelan={gfx:number,skala:number,sensi:number,induk:number,ambien:number,efek:number,fp:boolean,auto:boolean,fps:number,bayang:number,jarak:number,tekstur:number,aa:boolean};
export type Gim={kemajuan:()=>number,aset:()=>string,mulai:(s?:Simpan)=>void,jeda:(j:boolean)=>void,menu:()=>void,tahan:(t:boolean)=>void,potret:()=>{pos:number[],yaw:number,foto:string,ekstra?:any},terapkan:(s:Setelan)=>void};
const db=new Promise<IDBDatabase>((ok,no)=>{const r=indexedDB.open('fanta',1);r.onupgradeneeded=()=>r.result.createObjectStore('slot');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function idb<T>(mode:IDBTransactionMode,f:(s:IDBObjectStore)=>IDBRequest):Promise<T>{const t=(await db).transaction('slot',mode),r=f(t.objectStore('slot'));return new Promise((ok,no)=>{t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>no(t.error)})}
const ambil=(i:number)=>idb<Simpan|undefined>('readonly',s=>s.get(i)),tulis=(i:number,v:Simpan)=>idb('readwrite',s=>s.put(v,i)),hapus=(i:number)=>idb('readwrite',s=>s.delete(i));
export let setelan:Setelan={gfx:1,skala:1,sensi:1,induk:1,ambien:.8,efek:1,fp:false,auto:true,fps:0,bayang:2,jarak:1,tekstur:1,aa:true};
try{Object.assign(setelan,JSON.parse(localStorage.getItem('fs-set')||'{}'))}catch{}
const esc=(s:string)=>s.replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
const logo=`<div class="logo"><svg class="kemudi" viewBox="0 0 48 48"><circle cx="24" cy="24" r="13"/><circle cx="24" cy="24" r="4"/><path d="M24 2v18M24 28v18M2 24h18M28 24h18M8.5 8.5l12.7 12.7M26.800 26.800l12.700 12.700M39.500 8.500L26.800 21.200M21.200 26.800L8.500 39.500"/></svg><svg viewBox="0 0 24 24"><path d="M11 22c1-6 0-10 1-13-3-2-6-1-8 1 1-4 5-5 8-3-1-3-4-4-6-3 3-3 7-2 8 1 2-3 6-3 8-1-3 0-5 1-6 3 3-1 6 1 6 4-2-2-5-3-8-2 1 4 0 9-1 13z"/></svg><b>FANTA</b><i>SURVIVAL</i><p>Bertahan • Buat • Bangun • Jelajahi</p><small>FANTALABS · v2.4.0</small></div>`;
export const tegak=matchMedia('(orientation:portrait) and (pointer:coarse)');
async function layarPenuh(){if(!matchMedia('(pointer:coarse)').matches)return;try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen();await (screen.orientation as any).lock('landscape')}catch{}}
const IKON:Record<string,string>={game:'M8 5v14l11-7z',lanjut:'M8 5v14l11-7z',muat:'M5 3h11l3 3v15H5zM8 3v6h7V3',simpan:'M5 3h11l3 3v15H5zM8 3v6h7V3',pengaturan:'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3',kredit:'M12 11v7M12 6v1',kel:'M10 4H4v16h6M9 12h12l-4-4m4 4-4 4',kembali:'M20 12H4l6-6m-6 6 6 6',tas:'M5 8h14v13H5zM9 8a3 3 0 016 0',peta:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16',jeda:'M8 4v16M16 4v16',suara:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8',grafis:'M3 4h18v12H3zM8 20h8',kebun:'M12 21V9M12 12Q4 12 4 4q8 0 8 8q0-6 8-6 0 8-8 8',hewan:'M7 9v1M17 9v1M10 5v1M14 5v1M8 18q4-8 8 0z',misi:'M6 3v18M6 4h12l-3 4 3 4H6',karakter:'M12 4a4 4 0 100 8 4 4 0 000-8zM4 21q8-12 16 0'};
const beriIkon=()=>document.querySelectorAll('button').forEach(b=>{if(b.querySelector('svg'))return;const t=(b.textContent||'').toLowerCase(),k=Object.keys(IKON).find(k=>t.includes(k));if(k)b.insertAdjacentHTML('afterbegin',`<svg class="ik" viewBox="0 0 24 24"><path d="${IKON[k]}"/></svg>`)});
new MutationObserver(beriIkon).observe(document.body,{childList:true,subtree:true,characterData:true});
export function pasangUI(g:Gim){
  const L=document.getElementById('layar')!;let slot=-1,data:Simpan|null=null,lama=0,sejak=0;
  const durasi=()=>lama+(sejak?(Date.now()-sejak)/1000:0);
  function tampil(html:string,kelas=''){L.className=kelas;L.style.display='flex';L.innerHTML=html}
  function tombol(teks:string,f:()=>void,ke:Element=L.querySelector('.panel')!){const b=document.createElement('button');b.textContent=teks;b.onclick=f;ke.append(b);return b}
  async function simpan(){if(!data)return;try{await tulis(slot,{...data,...g.potret(),main:durasi(),waktu:Date.now()});const n=document.getElementById('pesan');if(n)n.textContent='Tersimpan';return true}catch{alert('Gagal menyimpan. Penyimpanan browser penuh atau diblokir.');return false}}
  function jalan(s:Simpan,i:number,baru=false){layarPenuh();slot=i;data=s;lama=s.main;sejak=Date.now();L.style.display='none';document.body.dataset.kreatif=s.sulit==='Kreatif'?'1':'';g.mulai(baru?undefined:s);if(baru)simpan()}
  function jeda(){if(!sejak||L.style.display!=='none')return;lama=durasi();sejak=0;g.jeda(true);layarJeda()}
  function lanjut(){layarPenuh();sejak=Date.now();L.style.display='none';g.jeda(false)}
  function layarJeda(){tampil('<div class="panel"><h2>Permainan Dijeda</h2></div>','kanan');tombol('LANJUTKAN',lanjut);const b=tombol('SIMPAN GAME',async()=>{if(await simpan())b.textContent='Tersimpan'});
    tombol('PENGATURAN',()=>layarSetelan(layarJeda));tombol('KEMBALI KE MENU UTAMA',async()=>{if(await simpan()){data=null;g.menu();utama()}})}
  async function utama(){tampil(logo+'<div class="panel"></div>','kiri');const semua=await Promise.all([0,1,2,3,4].map(ambil));
    const akhir=semua.map((s,i)=>({s,i})).filter(x=>x.s).sort((a,b)=>b.s!.waktu-a.s!.waktu)[0];
    if(akhir)tombol('LANJUTKAN',()=>jalan(akhir.s!,akhir.i));tombol('GAME BARU',()=>layarSlot(true));tombol('MUAT GAME',()=>layarSlot(false));
    tombol('MODE BERTAHAN',()=>layarSlot(true));tombol('CARA BERMAIN',caraMain);
    tombol('PENGATURAN',()=>layarSetelan(utama));tombol('KREDIT',()=>{tampil('<div class="panel"><h2>Kredit</h2><p>FANTA SURVIVAL oleh FANTALABS.<br>Three.js, Rapier. Aset 3D dibuat dengan skrip Blender.<br>Suara: Freesound CC0 (lihat README).</p></div>','tengah');tombol('Kembali',utama)});tombol('KELUAR',keluar)}
  function caraMain(){tampil('<div class="panel lebar"><h2>Cara Bermain</h2><p>Joystick kiri untuk berjalan, geser layar untuk melihat. Masukkan alat/makanan dari Tas ke panel bawah manual, ketuk slot untuk memakai. Tebang, tambang, bertani, memancing, jinakkan hewan, bangun rumah, berdagang dengan Pak Bahari, dan bertahan dari musuh malam. Tidur melewati malam, simpan di menu Jeda.</p></div>','tengah');tombol('Kembali',utama)}
  function keluar(){if(!confirm('Keluar dari permainan?'))return;window.close();tampil('<div class="panel"><h2>Sampai jumpa</h2><p>Kemajuan yang sudah disimpan tetap aman. Tutup tab ini untuk keluar.</p></div>','tengah');tombol('Kembali',utama)}
  async function layarSlot(baru:boolean){tampil(`<div class="panel lebar"><h2>${baru?'Pilih slot':'Muat Game'}</h2></div>`,'tengah');const P=L.querySelector('.panel')!;
    for(let i=0;i<5;i++){const s=await ambil(i),d=document.createElement('div');d.className='slot';
      d.innerHTML=s?`<img src="${s.foto}" alt=""><span><b>${esc(s.nama)}</b><br>${esc(s.tokoh)}, ${s.sulit}<br>Terakhir Dimainkan: ${new Date(s.waktu).toLocaleString('id-ID')}<br>Hari Bertahan: ${s.ekstra?.hari??1} · Durasi Bermain: ${Math.floor(s.main/60)} menit</span>`:`<span>Slot ${i+1}: kosong</span>`;P.append(d);
      if(baru)tombol(s?'Timpa':'Pakai',()=>{if(!s||confirm(`Timpa "${s.nama}"?`))formBaru(i)},d);
      else if(s){tombol('Muat',()=>jalan(s,i),d);tombol('Ganti Nama',async()=>{const n=prompt('Nama dunia',s.nama)?.trim();if(n){await tulis(i,{...s,nama:n.slice(0,24)});layarSlot(false)}},d);
        tombol('Hapus',async()=>{if(confirm(`Hapus "${s.nama}"?`)){await hapus(i);layarSlot(false)}},d)}}
    tombol('Kembali',utama)}
  function formBaru(i:number){tampil('<div class="panel"><h2>Game Baru</h2><label>Nama Dunia<input id="w" maxlength="24" value="Pulau Baru"></label><label>Nama Karakter<input id="c" maxlength="16" value="Penyintas"></label></div>','tengah');
    tombol('Buat Dunia',()=>{const v=(id:string,d:string)=>(document.getElementById(id) as HTMLInputElement).value.trim()||d;
      jalan({nama:v('w','Pulau Baru'),tokoh:v('c','Penyintas'),sulit:'Normal',waktu:Date.now(),main:0,pos:[],yaw:0,foto:''},i,true)});tombol('Buat Dunia Kreatif',()=>jalan({nama:'Kreatif',tokoh:'Perancang',sulit:'Kreatif',waktu:Date.now(),main:0,pos:[],yaw:0,foto:''},i,true));tombol('Kembali',()=>layarSlot(true))}
  function layarSetelan(balik:()=>void){const s={...setelan};tampil('<div class="panel"><h2>Pengaturan</h2></div>','tengah');const P=L.querySelector('.panel')!;
    const geser=(t:string,k:'skala'|'sensi'|'induk'|'ambien'|'efek'|'gfx'|'tekstur'|'fps'|'bayang'|'jarak',min:number,max:number,step:number)=>{const l=document.createElement('label');l.innerHTML=`${t}<input type="range" min="${min}" max="${max}" step="${step}" value="${s[k]}"><output></output>`;
      const n=l.querySelector('input')!,o=l.querySelector('output')!,f=()=>{s[k]=+n.value;o.textContent=(k==='gfx'||k==='tekstur')?['Rendah','Sedang','Tinggi','Ultra'][s[k]]:k==='fps'?(s[k]||'Bebas')+'':k==='bayang'?['Mati','Hemat','Penuh'][s[k]]:Math.round(s[k]*100)+'%'};n.oninput=f;f();P.append(l)};
    geser('Batas FPS','fps',0,60,30);geser('Bayangan','bayang',0,2,1);geser('Jarak Pandang','jarak',.6,1.6,.2);geser('Grafis','gfx',0,3,1);geser('Kualitas Tekstur','tekstur',0,3,1);geser('Resolusi','skala',.5,1,.1);geser('Sensitivitas Kamera','sensi',.4,2,.1);geser('Volume Utama','induk',0,1,.1);geser('Suasana','ambien',0,1,.1);geser('Efek Suara','efek',0,1,.1);
    for(const [t,k] of [['Simpan otomatis tiap 60 detik','auto'],['Anti-aliasing (FXAA)','aa']] as const){const l=document.createElement('label');l.innerHTML=`${t}<input type="checkbox" ${s[k]?'checked':''}>`;l.querySelector('input')!.onchange=e=>s[k]=(e.target as HTMLInputElement).checked;P.append(l)}
    tombol('TERAPKAN',()=>{setelan=s;try{localStorage.setItem('fs-set',JSON.stringify(s))}catch{}g.terapkan(s);balik()});tombol('Kembali',balik)}
  document.getElementById('jeda')!.onclick=jeda;addEventListener('keydown',e=>{if(e.code==='Escape')jeda()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)jeda()});
  setInterval(()=>{if(sejak&&setelan.auto)simpan()},60000);
  addEventListener('fs-simpan',()=>{if(sejak)simpan()});
  let tunda=0;const putar=()=>{if(tegak.matches){tunda=Date.now();g.tahan(true)}else{if(sejak&&tunda)sejak+=Date.now()-tunda;tunda=0;g.tahan(false)}};tegak.addEventListener('change',putar);
  document.querySelector<HTMLButtonElement>('#putar button')!.onclick=layarPenuh;if(tegak.matches)putar();
  const tips=['Rakit adalah tempat berangkatmu.','Berenang lebih lambat daripada berlari.','Geser layar untuk melihat sekeliling.','Buat Tempat Tidur untuk melewati malam.','Hujan menyirami kebunmu.','Jinakkan kuda lalu tungganginya.'];let n=0;
  tampil(logo+'<div class="muat"><progress max="1"></progress><p></p></div>','tengah');
  const t=setInterval(()=>{const k=g.kemajuan();L.querySelector('progress')!.value=k;L.querySelector('.muat p')!.textContent=`${k<.5?'Memuat Dunia...':'Memuat Lingkungan...'} ${Math.round(k*100)}% (${g.aset()}). ${tips[(n++>>4)%tips.length]}`;if(k>=1){clearInterval(t);g.terapkan(setelan);utama()}},150)}
