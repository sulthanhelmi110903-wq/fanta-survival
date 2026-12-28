// Matematika gerak hasil tangkapan (tanpa three.js supaya bisa diuji di Node).
// Ruang model: panjang badan 1 satuan, kepala ke +z. kuat = 1 penuh, mengecil untuk hewan berat.
export function lentur(j:string,x:number,y:number,z:number,t:number,kuat:number):[number,number,number]{
  const s=Math.sin,w=Math.max(0,.5-z);
  if(j==='ular'){const f=t*9-z*14;return[x+s(f)*.09*kuat,y+s(f+1.6)*.05*kuat,z]}
  if(j==='pari'){const r=Math.abs(x);return[x,y+s(t*6-r*4-z*1.5)*r*r*.55*kuat,z]}
  if(j==='udang'||j==='lobster'){const d=.1-z;if(d<=0)return[x,y+(z>.3?s(t*13+x*20)*.02*kuat:0),z];
    const k=Math.max(.001,(.5+.5*s(t*9))*2.2*kuat),a=k*d;return[x,-(1-Math.cos(a))/k+y*Math.cos(a),.1-s(a)/k-y*s(a)]}
  if(j==='kepiting'){const sisi=Math.sign(x);
    if(z>.28)return[x+sisi*(s(t*7)+1)*.045*kuat,y+s(t*7+sisi)*.05*kuat,z];
    if(Math.abs(x)>.42)return[x,y+s(t*14+z*22+sisi)*.06*kuat,z+s(t*11+z*30)*.02*kuat];
    return[x,y,z]}
  if(j==='cumi'||j==='sotong'||j==='gurita'){const u=-.15-z;
    if(u>0)return[x+s(t*6-u*9+x*25)*u*.4*kuat,y+Math.cos(t*5-u*8+x*31)*u*.4*kuat,z];
    const d=1+s(t*4)*.08*kuat;return[x*d,y*d,z]}
  if(j==='ubur'){const d=1+s(t*4)*.15*kuat;return y<-.2?[x+s(t*5+y*9)*(-.2-y)*.3,y,z]:[x*d,y,z*d]}
  if(j==='kerang')return[x,y>0?y+Math.max(0,s(t*3))*.1*(.5-z)*kuat:y,z];
  if(j==='bintang'||j==='bulubabi'||j==='teripang'){const r=Math.hypot(x,z);return[x,y+s(t*3+x*7+z*5)*r*.08*kuat,z]}
  // ikan bersirip: kepala diam, gelombang membesar ke ekor. hiu dan marlin lebih dramatis
  const besar=j==='hiu'||j==='marlin',dx=s(t*(besar?8:12)-z*5)*(besar?.28:.18)*w*w*kuat+s(t*(besar?8:12))*.015*kuat;
  return[x+dx,y+dx*.55,z];
}
/** 0 (sangat ringan) sampai 1 (ratusan kg), skala logaritmik */
export const bobot=(kg:number)=>Math.min(1,Math.max(0,(Math.log10(Math.max(kg,.001))+2)/5));
/** i = indeks ukuran (3 = Raksasa), peluang = bobot kemunculan spesies */
export const legendaris=(i:number,peluang:number,kg:number)=>(i===3&&(peluang<=3||kg>=60))||(i>=2&&peluang<=1.5);
