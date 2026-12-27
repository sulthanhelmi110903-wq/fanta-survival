import {tumpang} from './tumpang';
// Duduk/tidur: posisi terkunci sampai tombol Bangun ditekan.
let jenis='',usai:(()=>void)|undefined,o:any;
const tirai=document.createElement('div');tirai.id='tirai';const b=document.createElement('button');b.id='bangkit';b.textContent='Bangun';
export function mulaiRehat(j:'duduk'|'tidur',ops:any,f?:()=>void){if(tumpang.p)return;o=ops;jenis=j;usai=f;const q=o.pos();tumpang.darat={x:q.x,y:q.y,z:q.z};tumpang.p={x:q.x,y:q.y-(j==='tidur'?.8:.5),z:q.z};
 document.getElementById('hud')!.append(tirai,b);document.body.classList.add(j);o.info(j==='tidur'?'Kamu tertidur':'Duduk beristirahat')}
export function tickRehat(dt:number){if(!jenis)return;const putus=!tumpang.p;if(!putus){const S=o.S();S.stamina=Math.min(100,S.stamina+18*dt);return}selesai(false)}
function selesai(sah:boolean){document.body.classList.remove(jenis);tirai.remove();b.remove();jenis='';if(sah){o.pindah(tumpang.darat);tumpang.p=tumpang.darat=null;usai?.()}}
b.onclick=()=>selesai(true);
