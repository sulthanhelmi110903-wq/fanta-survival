// Hewan liar: rumah jauh dari kemah, sesekali mendekat secukupnya lalu pergi.
export type P={x:number,z:number};
type H={x:number,z:number,hx:number,hz:number,jinak:number};
export const AMAN=45,BARU=52,TEPI=22,SINGGAH=28;
export const terdekat=(x:number,z:number,pusat:P[])=>pusat.reduce((a,p)=>{const d=Math.hypot(x-p.x,z-p.z);return d<a.d?{d,p}:a},{d:Infinity,p:pusat[0]});
export function rumahBaru(h:H,pusat:P[],lain:H[],tinggi:(x:number,z:number)=>number):P|undefined{
  const putar=Math.random()*6.28;
  for(const sela of[7,0])for(let r=8;r<=220;r+=7)for(let i=0;i<24;i++){const a=putar+i*Math.PI/12,x=h.hx+Math.cos(a)*r,z=h.hz+Math.sin(a)*r;
    if(Math.abs(x)>100||z>100||z<-225)continue;const y=tinggi(x,z);
    if(y>.8&&y<14&&terdekat(x,z,pusat).d>=BARU&&!lain.some(o=>o!==h&&!o.jinak&&Math.hypot(o.hx-x,o.hz-z)<sela))return{x,z}}}
export type Singgah={x:number,z:number,sisa:number,batas:number};
