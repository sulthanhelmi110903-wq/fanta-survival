// Slot suara Freesound CC0: taruh file di public/assets/audio lalu daftarkan namanya di daftar.json.
import {hitung} from './aset';
const data=new Map<string,ArrayBuffer>(),buf=new Map<string,AudioBuffer>(),ulang=new Map<string,GainNode>();
let ac:AudioContext|undefined,efek:GainNode,ambien:GainNode;
hitung.total++;
fetch('/assets/audio/daftar.json').then(r=>r.json()).then((d:string[])=>Promise.all(d.map(async f=>{hitung.total++;hitung.nama=f;
 try{const r=await fetch('/assets/audio/'+f);if(r.ok)data.set(f.replace(/\.\w+$/,''),await r.arrayBuffer())}finally{hitung.selesai++}}))).catch(()=>{}).finally(()=>hitung.selesai++);
export function pasangSfx(a:AudioContext,e:GainNode,m:GainNode){ac=a;efek=e;ambien=m;ulang.clear();
 for(const [n,d] of data)a.decodeAudioData(d.slice(0)).then(b=>buf.set(n,b),()=>console.warn('suara rusak:',n))}
/** true bila file asli dimainkan */
export function sfx(n:string,v=.8){const b=buf.get('sfx-'+n);if(!ac||!b)return false;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;g.gain.value=v;s.connect(g).connect(efek);s.start();return true}
export function sfxUlang(n:string,v:number){const b=buf.get(n);if(!ac||!b)return false;let g=ulang.get(n);
 if(!g){const s=ac.createBufferSource();g=ac.createGain();s.buffer=b;s.loop=true;s.connect(g).connect(ambien);s.start();ulang.set(n,g)}g.gain.value=v;return true}
