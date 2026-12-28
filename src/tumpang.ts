// p: posisi terkunci di perahu; darat: titik turun di dermaga (dipakai juga saat menyimpan).
export const tumpang:{p:{x:number,y:number,z:number}|null,darat:{x:number,y:number,z:number}|null}={p:null,darat:null};
// kapal terisi saat pemain mengemudi perahu; waktu = jam gelombang air (sama dengan shader).
export const laut={kapal:null as {x:number,z:number,h:number,v:number}|null,waktu:0,ulang:false,dermaga:0};
export const gelombang=(x:number,z:number)=>Math.sin(x*.35+laut.waktu)*.12+Math.cos(z*.4+laut.waktu*.8)*.1;
