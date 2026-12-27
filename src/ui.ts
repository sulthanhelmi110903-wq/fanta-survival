export type Simpan={nama:string,tokoh:string,sulit:string,waktu:number,main:number,pos:number[],yaw:number,foto:string,ekstra?:any};
export type Setelan={gfx:number,skala:number,sensi:number,induk:number,ambien:number,efek:number,fp:boolean,auto:boolean};
export type Gim={kemajuan:()=>number,mulai:(s?:Simpan)=>void,jeda:(j:boolean)=>void,menu:()=>void,tahan:(t:boolean)=>void,potret:()=>{pos:number[],yaw:number,foto:string,ekstra?:any},terapkan:(s:Setelan)=>void};
const db=new Promise<IDBDatabase>((ok,no)=>{const r=indexedDB.open('fanta',1);r.onupgradeneeded=()=>r.result.createObjectStore('slot');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function idb<T>(mode:IDBTransactionMode,f:(s:IDBObjectStore)=>IDBRequest):Promise<T>{const t=(await db).transaction('slot',mode),r=f(t.objectStore('slot'));return new Promise((ok,no)=>{t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>no(t.error)})}
const ambil=(i:number)=>idb<Simpan|undefined>('readonly',s=>s.get(i)),tulis=(i:number,v:Simpan)=>idb('readwrite',s=>s.put(v,i)),hapus=(i:number)=>idb('readwrite',s=>s.delete(i));
export let setelan:Setelan={gfx:1,skala:1,sensi:1,induk:1,ambien:.8,efek:1,fp:false,auto:true};
try{Object.assign(setelan,JSON.parse(localStorage.getItem('fs-set')||'{}'))}catch{}
const esc=(s:string)=>s.replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
const logo=`<div class="logo"><svg viewBox="0 0 24 24"><path d="M11 22c1-6 0-10 1-13-3-2-6-1-8 1 1-4 5-5 8-3-1-3-4-4-6-3 3-3 7-2 8 1 2-3 6-3 8-1-3 0-5 1-6 3 3-1 6 1 6 4-2-2-5-3-8-2 1 4 0 9-1 13z"/></svg><b>FANTA</b><i>SURVIVAL</i><p>Bertahan • Buat • Bangun • Jelajahi</p><small>FANTALABS · v0.5.0</small></div>`;
export const tegak=matchMedia('(orientation:portrait) and (pointer:coarse)');
async function layarPenuh(){if(!matchMedia('(pointer:coarse)').matches)return;try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen();await (screen.orientation as any).lock('landscape')}catch{}}
export function pasangUI(g:Gim){
  const L=document.getElementById('layar')!;let slot=-1,data:Simpan|null=null,lama=0,sejak=0;
  const durasi=()=>lama+(sejak?(Date.now()-sejak)/1000:0);
  function tampil(html:string,kelas=''){L.className=kelas;L.style.display='flex';L.innerHTML=html}
  function tombol(teks:string,f:()=>void,ke:Element=L.querySelector('.panel')!){const b=document.createElement('button');b.textContent=teks;b.onclick=f;ke.append(b);return b}
  async function simpan(){if(!data)return;try{await tulis(slot,{...data,...g.potret(),main:durasi(),waktu:Date.now()});const n=document.getElementById('pesan');if(n)n.textContent='Tersimpan';return true}catch{alert('Gagal menyimpan. Penyimpanan browser penuh atau diblokir.');return false}}
  function jalan(s:Simpan,i:number,baru=false){layarPenuh();slot=i;data=s;lama=s.main;sejak=Date.now();L.style.display='none';g.mulai(baru?undefined:s);if(baru)simpan()}
  function jeda(){if(!sejak||L.style.display!=='none')return;lama=durasi();sejak=0;g.jeda(true);layarJeda()}
  function lanjut(){layarPenuh();sejak=Date.now();L.style.display='none';g.jeda(false)}
  function layarJeda(){tampil('<div class="panel"><h2>Permainan Dijeda</h2></div>','kanan');tombol('LANJUTKAN',lanjut);const b=tombol('SIMPAN GAME',async()=>{if(await simpan())b.textContent='Tersimpan'});
    tombol('PENGATURAN',()=>layarSetelan(layarJeda));tombol('KEMBALI KE MENU UTAMA',async()=>{if(await simpan()){data=null;g.menu();utama()}})}
  async function utama(){tampil(logo+'<div class="panel"></div>','kiri');const semua=await Promise.all([0,1,2,3,4].map(ambil));
    const akhir=semua.map((s,i)=>({s,i})).filter(x=>x.s).sort((a,b)=>b.s!.waktu-a.s!.waktu)[0];
    tombol('GAME BARU',()=>layarSlot(true));if(akhir)tombol('LANJUTKAN',()=>jalan(akhir.s!,akhir.i));tombol('MUAT GAME',()=>layarSlot(false));
    tombol('PENGATURAN',()=>layarSetelan(utama));tombol('KREDIT',()=>{tampil('<div class="panel"><h2>Kredit</h2><p>FANTA SURVIVAL oleh FANTALABS.<br>Three.js, Rapier. Aset 3D dibuat dengan skrip Blender.<br>Suara: Freesound CC0 (lihat README).</p></div>','tengah');tombol('Kembali',utama)});tombol('KELUAR',keluar)}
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
      jalan({nama:v('w','Pulau Baru'),tokoh:v('c','Penyintas'),sulit:'Normal',waktu:Date.now(),main:0,pos:[],yaw:0,foto:''},i,true)});tombol('Kembali',()=>layarSlot(true))}
  function layarSetelan(balik:()=>void){const s={...setelan};tampil('<div class="panel"><h2>Pengaturan</h2></div>','tengah');const P=L.querySelector('.panel')!;
    const geser=(t:string,k:'skala'|'sensi'|'induk'|'ambien'|'efek'|'gfx',min:number,max:number,step:number)=>{const l=document.createElement('label');l.innerHTML=`${t}<input type="range" min="${min}" max="${max}" step="${step}" value="${s[k]}"><output></output>`;
      const n=l.querySelector('input')!,o=l.querySelector('output')!,f=()=>{s[k]=+n.value;o.textContent=k==='gfx'?['Rendah','Sedang','Tinggi','Ultra'][s[k]]:Math.round(s[k]*100)+'%'};n.oninput=f;f();P.append(l)};
    geser('Grafis','gfx',0,3,1);geser('Resolusi','skala',.5,1,.1);geser('Sensitivitas Kamera','sensi',.4,2,.1);geser('Volume Utama','induk',0,1,.1);geser('Suasana','ambien',0,1,.1);geser('Efek Suara','efek',0,1,.1);
    for(const [t,k] of [['Kamera orang pertama','fp'],['Simpan otomatis tiap 60 detik','auto']] as const){const l=document.createElement('label');l.innerHTML=`${t}<input type="checkbox" ${s[k]?'checked':''}>`;l.querySelector('input')!.onchange=e=>s[k]=(e.target as HTMLInputElement).checked;P.append(l)}
    tombol('TERAPKAN',()=>{setelan=s;try{localStorage.setItem('fs-set',JSON.stringify(s))}catch{}g.terapkan(s);balik()});tombol('Kembali',balik)}
  document.getElementById('jeda')!.onclick=jeda;addEventListener('keydown',e=>{if(e.code==='Escape')jeda()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)jeda()});
  setInterval(()=>{if(sejak&&setelan.auto)simpan()},60000);
  addEventListener('fs-simpan',()=>{if(sejak)simpan()});
  let tunda=0;const putar=()=>{if(tegak.matches){tunda=Date.now();g.tahan(true)}else{if(sejak&&tunda)sejak+=Date.now()-tunda;tunda=0;g.tahan(false)}};tegak.addEventListener('change',putar);
  document.querySelector<HTMLButtonElement>('#putar button')!.onclick=layarPenuh;if(tegak.matches)putar();
  const tips=['Rakit adalah tempat berangkatmu.','Berenang lebih lambat daripada berlari.','Geser layar untuk melihat sekeliling.'];let n=0;
  tampil(logo+'<div class="muat"><progress max="1"></progress><p></p></div>','tengah');
  const t=setInterval(()=>{const k=g.kemajuan();L.querySelector('progress')!.value=k;L.querySelector('p')!.textContent=`${k<.5?'Memuat Dunia...':'Memuat Lingkungan...'} ${Math.round(k*100)}%. ${tips[(n++>>4)%3]}`;if(k>=1){clearInterval(t);g.terapkan(setelan);utama()}},150)}
