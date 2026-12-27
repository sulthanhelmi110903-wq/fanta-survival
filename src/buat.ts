type Isi=Record<string,number>;
const KAT:[string,RegExp][]=[['Alat',/^(kapak|cangkul|ember|pancing|obor|botol|palu|gergaji|sabit|sekop|pisau|jaring|perangkap|lentera_tangan|kompas)$/],['Senjata',/^(tombak|busur|panah)$/],['Bahan',/^tali$/],['Perkemahan',/./]];
export function pasangBuat(o:{resep:[string,Isi][],isi:()=>Isi,nama:(k:string)=>string,ket:(k:string)=>string,ikon:(k:string)=>string,buat:(k:string,butuh:Isi,n:number)=>void}){
 const el=document.createElement('div');el.id='buat';document.getElementById('hud')!.append(el);
 let kat='Semua',pilih=o.resep[0][0],n=1;
 const maks=(b:Isi)=>Math.min(...Object.entries(b).map(([k,v])=>Math.floor((o.isi()[k]||0)/v)));
 const hasil=(k:string)=>k==='panah'?5:1;
 function gambar(){const daftar=o.resep.filter(([k])=>kat==='Semua'||KAT.find(c=>c[1].test(k))![0]===kat);
  if(!daftar.some(r=>r[0]===pilih))pilih=daftar[0][0];
  const [k,b]=o.resep.find(r=>r[0]===pilih)!,m=maks(b);n=Math.max(1,Math.min(n,m));
  el.innerHTML=`<header><h3>Buat Barang</h3><button data-t>Tutup</button></header><nav>${['Semua',...KAT.map(c=>c[0])].map(c=>`<button data-c="${c}" class="${c===kat?'on':''}">${c}</button>`).join('')}</nav>
  <div class="kisi">${daftar.map(([r,x])=>`<button data-r="${r}" class="${r===pilih?'on':''} ${maks(x)?'':'kurang'}">${o.ikon(r)}<span>${o.nama(r)}</span></button>`).join('')}</div>
  <aside><div class="judul">${o.ikon(k)}<div><b>${o.nama(k)}</b><small>${o.ket(k)}</small></div></div>
  <ul>${Object.entries(b).map(([a,v])=>`<li class="${(o.isi()[a]||0)<v*n?'kurang':''}">${o.ikon(a)}<span>${o.nama(a)}</span><em>${o.isi()[a]||0} / ${v*n}</em></li>`).join('')}</ul>
  <div class="jumlah"><button data-j="-1" ${n<=1?'disabled':''}>−</button><output>${n*hasil(k)}</output><button data-j="1" ${n>=m?'disabled':''}>+</button></div>
  <button class="aksi" ${m?'':'disabled'}>${m?'Buat':'Bahan kurang'}</button></aside>`}
 el.onclick=e=>{const t=(e.target as HTMLElement).closest('button');if(!t||t.disabled)return;const d=t.dataset;
  if('t'in d){el.style.display='none';return}
  if(d.c)kat=d.c;else if(d.r){pilih=d.r;n=1}else if(d.j)n+=+d.j;else{const b=o.resep.find(r=>r[0]===pilih)![1];if(maks(b)>=n)o.buat(pilih,b,n)}
  gambar()};
 const s=document.createElement('style');s.textContent=`#buat{position:fixed;inset:44px 13% 62px;display:none;grid-template:auto auto 1fr/1fr 218px;gap:6px 10px;padding:0 10px 10px;pointer-events:auto;z-index:6;color:#f4ead6;background:linear-gradient(160deg,#132a33f7,#060e13fa);border:1px solid #c99752;border-radius:14px;box-shadow:0 0 0 3px #3b281699,0 20px 60px #000c;font-size:12px}
 #buat header{grid-column:1/-1;display:flex;justify-content:space-between;align-items:center;margin:0 -10px;padding:5px 12px;background:linear-gradient(#4a3019,#2b1b0f);border-bottom:2px solid #d98a1f;border-radius:13px 13px 0 0}#buat h3{margin:0;font-size:16px}
 #buat button{font:700 11px 'Barlow Semi Condensed',sans-serif;color:inherit;background:linear-gradient(#1d3944,#112630);border:1px solid #f0b75e44;border-radius:8px;min-height:30px;padding:3px 8px}#buat button.on{border-color:#ffd58a;background:#6a461f}#buat button:disabled{opacity:.45}
 #buat nav{grid-column:1/-1;display:flex;gap:5px}#buat .kisi{overflow:auto;min-height:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(74px,1fr));grid-auto-rows:72px;gap:5px;align-content:start}
 #buat .kisi button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;line-height:1.05}#buat .kisi .kurang{opacity:.55}#buat svg{width:24px;height:24px;flex:none}
 #buat aside{overflow:auto;min-height:0;display:flex;flex-direction:column;gap:6px;border-left:1px solid #c9975244;padding-left:10px}#buat .judul{display:flex;gap:8px}#buat small{display:block;opacity:.75}#buat ul{list-style:none;margin:0;padding:0}
 #buat li{display:flex;align-items:center;gap:6px;padding:2px 0}#buat li svg{width:18px;height:18px}#buat em{margin-left:auto;font-style:normal;color:#9fe08a}#buat li.kurang em{color:#ff8d75}
 #buat .jumlah{display:flex;align-items:center;justify-content:space-between;margin-top:auto}#buat .jumlah button{width:40px;font-size:18px}#buat .aksi{flex:none;background:linear-gradient(#e59a2c,#a9601f);font-size:14px}`;document.head.append(s);
 return{buka(){const b=el.style.display!=='grid';el.style.display=b?'grid':'none';if(b)gambar()}}}
