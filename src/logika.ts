// Logika murni (tanpa three/DOM) agar bisa diuji terpisah.
export type Perangkap={x:number,z:number,sisa:number,isi:number};
/** Arah kompas searah jarum jam dari utara (utara = -z), 0..360. */
export const derajat=(rad:number)=>((rad*180/Math.PI)%360+360)%360;
export const hadap=(yaw:number)=>derajat(-yaw);
export const bearing=(dariX:number,dariZ:number,keX:number,keZ:number)=>derajat(Math.atan2(keX-dariX,-(keZ-dariZ)));
export const mataAngin=(d:number)=>['Utara','Timur Laut','Timur','Tenggara','Selatan','Barat Daya','Barat','Barat Laut'][Math.round(d/45)%8];
/** Perangkap hanya bekerja saat pemain menjauh (lebih dari 7 m). true bila baru saja dapat. */
export function tickPerangkap(p:Perangkap,dt:number,jarak:number){if(p.isi||jarak<7)return false;p.sisa-=dt;if(p.sisa>0)return false;p.isi=1;return true}
export type Ternak={j:string,x:number,z:number,jinak:number,mati:number,lapar:number,haus:number,senang:number,kawin?:number,anak?:number};
export const BISA_KAWIN=['ayam','bebek','sapi','kambing','domba','babi','anjing','kucing','kelinci','kuda','musang'];
const siap=(h:Ternak)=>!!h.jinak&&!h.mati&&!h.anak&&!(h.kawin!>0)&&h.lapar>55&&h.haus>55&&h.senang>60;
/** Cari sepasang induk sejenis yang sehat dan berdekatan. Batas 5 ekor per jenis, 24 total. */
export function cariPasangan<T extends Ternak>(l:T[]):[T,T]|null{const jinak=l.filter(h=>h.jinak);if(jinak.length>=24)return null;
 for(const a of jinak){if(!BISA_KAWIN.includes(a.j)||!siap(a)||jinak.filter(h=>h.j===a.j).length>=5)continue;
  const b=jinak.find(h=>h!==a&&h.j===a.j&&siap(h)&&Math.hypot(h.x-a.x,h.z-a.z)<5);if(b)return[a,b]}
 return null}
/** Titik darat di tepi air terdekat (tinggi 0,35 sampai 0,9 m). */
export function tepiAir(x:number,z:number,tinggi:(x:number,z:number)=>number,maks=40):[number,number]|null{
 for(let r=2;r<=maks;r+=1)for(let i=0;i<24;i++){const a=i*Math.PI/12,px=x+Math.sin(a)*r,pz=z+Math.cos(a)*r,y=tinggi(px,pz);if(y>.35&&y<.9)return[px,pz]}
 return null}
/** Posisi lokal terhadap bangunan berputar r kali 90 derajat. */
export function lokal(x:number,z:number,px:number,pz:number,r:number):[number,number]{const a=r*Math.PI/2,dx=x-px,dz=z-pz;return[dx*Math.cos(a)-dz*Math.sin(a),dx*Math.sin(a)+dz*Math.cos(a)]}
export function dindingKandang(lx:number,lz:number){const m=Math.max(Math.abs(lx),Math.abs(lz));return m>1.8&&m<2.2&&!(lz>1.8&&Math.abs(lx)<.75)}
export const dalamRumahKaca=(b:readonly (readonly any[])[],x:number,z:number)=>b.some(p=>{if(p[0]!=='greenhouse')return false;const[lx,lz]=lokal(x,z,p[1],p[3],p[4]);return Math.abs(lx)<2&&Math.abs(lz)<1.8});
