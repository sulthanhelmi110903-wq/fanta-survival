// Ikon SVG khusus untuk tiap makhluk laut: bentuk, warna, dan corak mengikuti aslinya. Kanvas 48×48, kepala ke kiri.
const garis='#07141c';
const P=(d:string,f:string,x='')=>`<path d="${d}" fill="${f}" stroke="${garis}" stroke-width="1" stroke-linejoin="round" ${x}/>`;
const F=(d:string,f:string,o=1)=>`<path d="${d}" fill="${f}" stroke="none" opacity="${o}"/>`;
const L=(d:string,w:string,t=1.2,o=1)=>`<path d="${d}" fill="none" stroke="${w}" stroke-width="${t}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
const O=(x:number,y:number,r:number,f:string,o=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="none" opacity="${o}"/>`;
const E=(x:number,y:number,rx:number,ry:number,f:string,rot=0,s=garis)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${s}" stroke-width=".9" transform="rotate(${rot} ${x} ${y})"/>`;
const mata=(x:number,y:number,r=2.2,iris='#f2d46a')=>O(x,y,r,iris)+O(x,y,r*.62,'#07141c')+O(x-r*.25,y-r*.3,r*.22,'#fff');
const ulang=(n:number,f:(i:number)=>string)=>Array.from({length:n},(_,i)=>f(i)).join('');

type Badan={atas:string,perut:string,sirip:string,h:number,x0?:number,x1?:number,ekor?:'cagak'|'sabit'|'bulat'|'lancip',ekorW?:string,punggung?:'satu'|'dua'|'duri'|'panjang'|'layar'|'hiu',moncong?:number,dahi?:number,corak?:string,mata?:number};
// badan ikan: paruh atas warna punggung, paruh bawah warna perut
function ikan(b:Badan){
  const{h,x0=5,x1=37,atas,perut,sirip}=b,c=24,m=(x0+x1)/2,d=b.dahi??0,t=Math.max(1.6,h*.22),ew=b.ekorW??sirip;
  const up=`M${x0} ${c}C${x0+2-d} ${c-h*.8-d} ${m-6} ${c-h} ${m} ${c-h}S${x1-6} ${c-t} ${x1} ${c-t}`;
  const dn=`C${x1-6} ${c+t} ${m+6} ${c+h} ${m} ${c+h}S${x0+3} ${c+h*.65} ${x0} ${c}Z`;
  const e=Math.max(5,Math.min(11,h*1.05));
  const ekor={cagak:`M${x1-1} ${c}L${x1+8} ${c-e}Q${x1+4} ${c} ${x1+8} ${c+e}Z`,sabit:`M${x1-1} ${c}Q${x1+3} ${c-4} ${x1+7} ${c-e-2}Q${x1+4} ${c} ${x1+7} ${c+e+2}Q${x1+3} ${c+4} ${x1-1} ${c}Z`,
    bulat:`M${x1-1} ${c-t}Q${x1+10} ${c-e} ${x1+8} ${c}T${x1-1} ${c+t}Z`,lancip:`M${x1-1} ${c-t}L${x1+9} ${c}L${x1-1} ${c+t}Z`}[b.ekor??'cagak'];
  const y=c-h+1,pg={satu:`M${m-6} ${y}Q${m} ${y-7} ${m+7} ${y+1}Z`,dua:`M${m-8} ${y}L${m-4} ${y-7}L${m} ${y}ZM${m+2} ${y}L${m+8} ${y-4}L${m+8} ${y+2}Z`,
    duri:`M${m-10} ${y+1}L${m-8} ${y-6}L${m-5} ${y-1}L${m-3} ${y-7}L${m} ${y-1}L${m+3} ${y-6}L${m+5} ${y}Q${m+11} ${y-3} ${m+10} ${y+4}Z`,panjang:`M${x0+9} ${y+1}Q${m} ${y-5} ${x1-3} ${c-t-1}L${x1-4} ${c-t+1}Q${m} ${y} ${x0+9} ${y+1}Z`,
    layar:`M${x0+9} ${y+1}Q${x0+9} ${y-17} ${m} ${y-13}Q${x1-4} ${y-15} ${x1-5} ${c-t}Q${m} ${y-1} ${x0+9} ${y+1}Z`,hiu:`M${m-5} ${y+1}Q${m} ${y-10} ${m+6} ${y-10}Q${m+4} ${y-4} ${m+8} ${y+2}Z`}[b.punggung??'satu'];
  return P(ekor,ew)+P(pg,sirip)+P(`M${m-1} ${c+h-2}Q${m+4} ${c+h+6} ${m+9} ${c+h-2}Z`,sirip)
    +(b.moncong?P(`M${x0+2} ${c-2}L${x0-b.moncong} ${c-1}L${x0+2} ${c+1}Z`,atas):'')
    +P(up+dn,atas)+F(`M${x0+.6} ${c+.6}Q${m} ${c+h*.15} ${x1-.6} ${c+.5}${dn.slice(0,-1)}Z`,perut)
    +L(`M${x0+6} ${c-h*.55}Q${m} ${c-h*.82} ${x1-7} ${c-t*.8}`,'#fff',1.3,.4)+(b.corak??'')
    +L(`M${x0+11} ${c-h*.55}q4 ${h*.55} 0 ${h*1.1}`,garis,.9,.55)+P(`M${x0+12} ${c+1}Q${x0+17} ${c+2} ${x0+19} ${c+h*.6}Q${x0+14} ${c+h*.5} ${x0+12} ${c+1}Z`,sirip,'opacity=".9"')
    +L(`M${x0+.8} ${c+.8}q3 1.6 5 .6`,garis,1)+mata(x0+(b.mata??6.5),c-Math.min(3,h*.25),Math.min(2.6,h*.32+.5));
}
const bintik=(t:[number,number][],r:number,w:string,o=1)=>t.map(([x,y])=>O(x,y,r,w,o)).join('');
const belang=(xs:number[],y0:number,y1:number,w:string,t=2,o=.7)=>xs.map(x=>L(`M${x} ${y0}q2 ${(y1-y0)/2} 0 ${y1-y0}`,w,t,o)).join('');

function pari(w:string,totol:boolean,manta=false){
  return L(manta?'M30 25q8 2 15 9':'M30 26q9 4 15 14',garis,2.6)+L(manta?'M30 25q8 2 15 9':'M30 26q9 4 15 14',w,1.3)
  +P(manta?'M11 20Q19 14 22 3Q27 17 36 23Q27 30 22 45Q19 32 11 28Q14 24 11 20Z':'M5 24Q14 16 23 7Q28 18 36 24Q28 31 23 41Q14 32 5 24Z',w)
  +(manta?P('M12 20Q5 18 4 13Q9 15 13 17Z',w)+P('M12 28Q5 30 4 35Q9 33 13 31Z',w)+F('M20 18q7 2 8 6q-1 4-8 6q3-6 0-12','#cfd6da',.55):F('M14 24Q22 19 31 24Q22 29 14 24Z','#fff',.14))
  +(totol?bintik([[20,16],[26,21],[21,31],[27,28],[18,23]],1.3,'#e8dcc0',.8):'')+mata(14,21,1.7)+mata(14,27,1.7);
}
function kepiting(w:string,muda:string,o:{lebar?:number,tinggi?:number,duri?:boolean,totol?:boolean,capit?:number,kasar?:boolean}={}){
  const{lebar=13,tinggi=8.5,capit=1}=o;let kaki='',sapit='';
  for(const s of[-1,1]){const x=(v:number)=>24+s*v;for(let i=0;i<3;i++){const d=`M${x(lebar-3)} ${26+i*3}Q${x(lebar+5)} ${24+i*4} ${x(lebar+4+i)} ${33+i*4}`;kaki+=L(d,garis,3.4)+L(d,w,2)}
    const t=`M${x(lebar-4)} 23Q${x(lebar+6)} 21 ${x(12)} 13`;sapit+=L(t,garis,5.2)+L(t,w,3.4)
      +P(`M${x(14)} 15Q${x(14+7*capit)} ${12-6*capit} ${x(11)} ${11-7*capit}L${x(11)} ${11-2*capit}L${x(7)} ${11-5*capit}Q${x(5)} 14 ${x(10)} 16Z`,w)+F(`M${x(11)} ${11-7*capit}l${s*2.5} 2.500l${-s*2.500} 1z`,muda)}
  return kaki+sapit+L('M21 20l-1-4M27 20l1-4',w,2)+mata(20,15.5,2,'#1a1a1a')+mata(28,15.5,2,'#1a1a1a')
    +(o.duri?P(`M${24-lebar} 27l-7-2l7-3M${24+lebar} 27l7-2l-7-3`,w):'')+E(24,27,lebar,tinggi,w)
    +F(`M${24-lebar+3} 25Q24 ${24-tinggi} ${24+lebar-3} 25Q24 ${28-tinggi} ${24-lebar+3} 25Z`,muda,.75)+L('M19 27q5 3 10 0M22 31h4',garis,.9,.6)
    +(o.totol?bintik([[18,25],[23,23],[29,25],[31,29],[17,30],[25,28]],1.1,'#fff',.85):'')+(o.kasar?bintik([[17,26],[22,24],[28,23],[31,28],[20,31],[27,30],[24,27]],1.4,'#3b2f27',.65):'');
}
function udang(w:string,muda:string,o:{belang?:string,antena?:boolean,x?:number,y?:number,s?:number}={}){
  const b=`M10 20Q18 10 30 14Q41 18 39 30Q37 38 29 39L30 32Q33 30 32 26Q28 21 21 24Q14 27 10 20Z`;
  return (o.antena===false?'':L('M11 18Q18 2 42 8M11 19Q4 30 9 42',muda,1))+L('M15 24l-3 8M19 25l-1 8M23 24l2 8M27 24l4 6',w,1.6)
    +P('M29 39l-10 2l6-5zM29 39l-6 7l-1-8z',w)+P(b,w)+F('M14 19Q22 13 31 16Q36 18 37 23Q28 15 14 19Z',muda,.9)
    +L('M20 14q-1 5 1 9M26 13q-2 5-1 9M32 16q-3 3-4 6M37 22q-4 1-6 4M38 29l-7-1M36 35l-6-3',o.belang??garis,o.belang?2:.9,o.belang?.85:.55)
    +P('M11 18L2 15L12 22Z',w)+mata(14,18,2.2,'#2a1a12');
}
function lobster(w:string,muda:string,o:{totol?:string,cincin?:boolean}={}){
  let s=L('M20 15Q12 4 4 6M28 15Q36 4 44 6',muda,1.3);
  for(const k of[-1,1])for(let i=0;i<4;i++){const d=`M${24+k*5} ${21+i*3}l${k*8} ${1+i}l${k*2} ${4}`;s+=L(d,garis,2.8)+L(d,w,1.5)}
  for(const k of[-1,1]){const x=(v:number)=>24+k*v;s+=L(`M${x(4)} 18L${x(11)} 16`,w,3.5)+P(`M${x(9)} 17Q${x(19)} 16 ${x(16)} 4L${x(13)} 10L${x(10)} 5Q${x(6)} 12 ${x(9)} 17Z`,w)}
  s+=P('M24 45l-9-4l5-5h8l5 5z',w)+[37,33,29].map(y=>E(24,y,5.5+(37-y)*.15,3.4,w)+(o.cincin?L(`M19 ${y+1}q5 2 10 0`,muda,1.2):'')).join('')+E(24,21,7,9,w)+F('M19 19q5-9 10 0q-5-4-10 0',muda,.9)
    +mata(20,13.500,1.8,'#111')+mata(28,13.500,1.8,'#111');
  return s+(o.totol?bintik([[22,19],[26,23],[23,26],[26,17],[24,33],[21,29],[27,37]],1.1,o.totol):'');
}
function kipas(w:string,rusuk:string,o:{lebar?:boolean,garisT?:number}={}){
  const x=o.lebar?2:0,b=`M24 40Q${7-x} 36 ${5-x} 22Q9 8 24 7Q39 8 ${43+x} 22Q${41+x} 36 24 40Z`;
  return P('M18 37l-3 6h18l-3-6z',w)+P(b,w)+[-16,-11,-5.500,0,5.500,11,16].map(d=>L(`M24 39Q${24+d*.7} 26 ${24+d} ${11+Math.abs(d)*.45}`,rusuk,o.garisT??1.5)).join('')+L('M10 17Q24 8 38 17',  '#fff',1.2,.45);
}
function bivalvia(w:string,dalam:string,garisW:string){
  return P('M4 27Q7 11 24 10Q42 12 44 26Q42 37 24 38Q8 38 4 27Z',w)+L('M9 28Q12 16 24 15Q37 17 39 26M14 29Q17 21 24 20Q33 21 34 27M19 30q5-7 11-1',garisW,1.6,.85)+F('M9 31Q24 40 41 30Q33 37 22 37Q13 36 9 31Z',dalam)+L('M10 18Q22 10 36 15','#fff',1.3,.45);
}
function penyu(w:string,t:string,o:{runcing?:boolean,petak?:boolean}={}){
  const kaki=[['M17 17Q8 5 2 9Q7 18 14 23'],['M31 17Q40 8 45 12Q42 19 35 22'],['M17 33Q10 39 9 45Q18 43 21 37'],['M31 33Q39 38 40 44Q32 42 27 37']].map(([d])=>P(d+'Z',t)).join('');
  return kaki+E(8,26,5.5,4.5,t)+mata(6.500,24.500,1.4,'#f5ecc0')+P('M35 24l8 2l-8 3z',t)
    +(o.runcing?P('M13 27Q14 14 27 14L32 12L33 17L39 18L37 23L41 27L36 31L37 36L30 36Q15 40 13 27Z',w):E(25,26,13.500,11.500,w))
    +L('M20 21l5-3l6 3v8l-6 4l-5-4zM20 21l-5-2M31 21l5-2M31 29l5 3M25 33v4M20 29l-5 3M25 18v-3',o.petak?'#e8b25a':'#d9d2a0',o.petak?1.9:1.1,.85)+L('M16 21Q22 15 31 17','#fff',1.3,.35);
}
function gurita(w:string,muda:string,karang=false){
  const t=['M15 25Q6 30 5 40Q9 44 11 39','M19 28Q13 36 16 43Q20 46 21 41','M23 29Q21 38 27 44Q31 44 29 40','M28 28Q32 35 39 38Q44 37 41 34','M32 25Q40 27 43 20Q42 16 39 19','M16 22Q8 20 5 25Q5 30 9 28'];
  return t.map(d=>L(d,garis,6)+L(d,w,4.2)).join('')+t.slice(0,4).map(d=>L(d,muda,1.2,.9).replace('fill="none"','fill="none" stroke-dasharray=".1 3.200"')).join('')
    +P('M13 24Q9 6 24 5Q39 6 35 24Q32 31 24 31Q16 31 13 24Z',w)+F('M16 14Q19 8 27 8Q20 11 18 18Z','#fff',.35)
    +(karang?bintik([[20,11],[29,12],[26,16],[31,18],[17,18]],1.6,muda,.85):'')+mata(19,23,2.800)+mata(29,23,2.800);
}

const GAMBAR:Record<string,()=>string>={
  teri:()=>ikan({atas:'#8fb4c2',perut:'#eef4f6',sirip:'#b9d2da',h:5,x0:6,corak:L('M12 24H36','#dff6ff',2.200),mata:5}),
  sarden:()=>ikan({atas:'#2f6e8e',perut:'#dfe9ee',sirip:'#7fa9bd',h:7,corak:bintik([[19,21],[23,21],[27,21.500],[31,22.500]],1.200,'#173447')}),
  kembung:()=>ikan({atas:'#2f7d77',perut:'#e6ecd9',sirip:'#d8c56a',h:9,punggung:'dua',corak:L('M16 17l3 4l2-4l3 5l2-5l3 5l2-4','#10343a',1.300)+L('M14 24.500H35','#e4c94f',1.100)}),
  selar:()=>ikan({atas:'#7fa08a',perut:'#eef0e0',sirip:'#e8cf4a',h:9.500,ekorW:'#e8cf4a',corak:L('M12 23Q24 21 36 23.500','#f0d23a',2.400)+O(16,20,1.500,'#111'),mata:6}),
  tongkol:()=>ikan({atas:'#294f6e',perut:'#cdd8de',sirip:'#3b556a',h:10,ekor:'sabit',punggung:'dua',corak:L('M20 17l4 4M24 16l4 4M28 18l4 4M32 20l3 3','#0e2436',1.500)+bintik([[18,28],[20,30]],1,'#0e2436')}),
  cakalang:()=>ikan({atas:'#27365e',perut:'#d9dee4',sirip:'#41507a',h:10.500,ekor:'sabit',punggung:'dua',corak:L('M17 27H34M19 30H31M23 32.500H29','#2b3352',1.300,.9)}),
  kakap:()=>ikan({atas:'#c63d2e',perut:'#f2a48c',sirip:'#e0553a',h:12,x0:6,punggung:'duri',dahi:1,mata:7}),
  kerapu:()=>ikan({atas:'#7a5a3a',perut:'#c9ab80',sirip:'#6b4c30',h:12,x0:4,ekor:'bulat',punggung:'duri',corak:bintik([[18,18],[24,16],[30,20],[22,23],[28,26],[17,28],[33,24],[23,31],[14,20]],1.700,'#3d2715',.8)+L('M5 26q5 3 9 1',garis,1.300)}),
  kuwe:()=>ikan({atas:'#7f9a8c',perut:'#eceed8',sirip:'#d9c14a',h:13,dahi:3,ekor:'sabit',punggung:'satu',corak:bintik([[22,20],[27,18],[25,24],[30,23]],.800,'#22343a')}),
  tenggiri:()=>ikan({atas:'#426b7e',perut:'#dbe3e6',sirip:'#56707c',h:6.500,x0:3,x1:39,ekor:'sabit',punggung:'dua',corak:belang([15,19,23,27,31,35],19,26,'#1d3a48',1.400)}),
  barakuda:()=>ikan({atas:'#5c7168',perut:'#d5ddd4',sirip:'#485850',h:6,x0:3,x1:39,punggung:'dua',mata:8,corak:belang([18,23,28,33],19,25,'#27352f',2,.6)+L('M3.500 25L13 26.500',garis,1.200)+L('M5 25.300l1 1.200l1-1l1 1.300l1-1.100l1 1.200','#fff',.8)}),
  tuna:()=>ikan({atas:'#173c70',perut:'#c9d3dc',sirip:'#f2c21f',h:12,ekor:'sabit',ekorW:'#3a5577',punggung:'dua',corak:L('M9 23Q22 20 36 23','#f2c21f',2)+[26,29,32,35].map((x,i)=>P(`M${x} ${15+i*2}l2.500-2.500l.5 4z`,'#f7cc22')+P(`M${x} ${33-i*2}l2.500 2.500l.5-4z`,'#f7cc22')).join('')}),
  marlin:()=>ikan({atas:'#14306b',perut:'#cdd9e8',sirip:'#24489a',h:8,x0:13,x1:39,moncong:11,ekor:'sabit',punggung:'hiu',corak:belang([22,26,30,34],18,29,'#57b8e8',1.300,.85),mata:5}),
  layaran:()=>ikan({atas:'#1c3f8c',perut:'#d5dfea',sirip:'#3560c4',h:6.500,x0:13,x1:39,moncong:11,ekor:'sabit',punggung:'layar',corak:bintik([[24,11],[28,9],[31,12],[26,14],[33,15]],1,'#0b1b44')+belang([24,29,34],21,28,'#6fc4ee',1),mata:5}),
  hiu:()=>ikan({atas:'#66757f',perut:'#e4e9ea',sirip:'#56636c',h:7.500,x0:4,ekor:'sabit',punggung:'hiu',mata:7,corak:L('M16 21v7M18.500 21v7M21 21.500v6',garis,.9,.7)+F('M20 14l5 .5l0 -2.500z','#14191c')+L('M6 27q4 1 8 0',garis,1.200)}),
  lemadang:()=>ikan({atas:'#2f9a5c',perut:'#f0d64a',sirip:'#2b7fb0',h:10,x0:6,dahi:8,punggung:'panjang',ekor:'sabit',ekorW:'#d8c23a',corak:bintik([[20,24],[25,22],[29,26],[23,28],[32,23]],1,'#1d6f8c'),mata:6}),
  bandeng:()=>ikan({atas:'#8aa6b0',perut:'#f3f6f6',sirip:'#a9bfc6',h:8,ekor:'sabit',punggung:'satu',corak:L('M13 22H35M14 26H34','#fff',.9,.8),mata:6}),
  baronang:()=>ikan({atas:'#6f7a2c',perut:'#d2cf86',sirip:'#c9a82e',h:12.500,x0:8,punggung:'duri',ekorW:'#c9a82e',corak:bintik([[19,18],[24,16],[29,19],[22,22],[27,24],[32,22],[19,27],[25,30],[30,28]],1.100,'#f4ecb0')}),
  belanak:()=>ikan({atas:'#73847e',perut:'#e8ece6',sirip:'#8b9a92',h:8,x0:6,punggung:'dua',corak:L('M15 20H34M14 23H36M15 26H34','#4c5a55',.8,.8),mata:4.500}),
  kakatua:()=>ikan({atas:'#168f94',perut:'#5fd0a8',sirip:'#e86f9c',h:12,x0:6,dahi:4,ekor:'sabit',punggung:'panjang',corak:L('M20 17q3 3 0 6M26 16q3 3 0 6M31 19q3 3 0 6M23 24q3 3 0 6M29 25q3 3 0 5','#f07fb0',1.200)+P('M6 24q1-5 6-3l-2 4l3 2q-5 3-7-3z','#f2e2a8'),mata:9}),
  ekor_kuning:()=>ikan({atas:'#3d6f9c',perut:'#cbd9e4',sirip:'#f5cc1e',h:9,punggung:'panjang',ekorW:'#f5cc1e',corak:F('M12 18Q28 14 37 22L37 24Q28 20 12 18Z','#f5cc1e')+F('M28 17q6 2 9 5v4q-5 2-8 5q4-7-1-14','#f5cc1e')}),
  bawal:()=>`<g transform="translate(0 0)">${ikan({atas:'#9aa7b2',perut:'#f1f4f6',sirip:'#66727c',h:15,x0:8,x1:35,dahi:2,ekor:'cagak',punggung:'hiu',mata:6.500})}</g>`,
  layur:()=>L('M9 24Q18 17 27 25T45 22',garis,8.500)+L('M9 24Q18 17 27 25T45 22','#cfdbe2',7)+L('M11 21Q19 15 27 22T44 20','#f6fbfd',1.500)+L('M13 19Q19 13 27 20T42 18','#d9c95a',1)+P('M3 23L14 18L14 28Z','#c3d0d8')+mata(11,21.500,2)+L('M4 23.500l8 1.500',garis,.9)+L('M5 23.800l1 1l1-.6l1 1','#fff',.8),
  cendro:()=>L('M2 25L16 23.500',garis,3)+L('M2 25L16 23.500','#6fa6a0',1.600)+ikan({atas:'#3f8c84',perut:'#d8eae6',sirip:'#5aa39a',h:4.500,x0:14,x1:39,punggung:'dua',mata:4}),
  sebelah:()=>P('M36 24l9-6q-2 6 0 12z','#8a7048')+P('M5 25Q11 6 25 9Q36 13 37 24Q35 36 24 39Q10 42 5 25Z','#8a7048')+P('M8 25Q14 11 25 12Q33 15 35 24Q33 33 24 36Q12 37 8 25Z','#a98f60')+bintik([[20,18],[27,22],[18,29],[27,31],[22,24],[30,28]],1.800,'#5f4a2c',.85)+bintik([[25,16],[23,33],[31,21]],1.100,'#e3d2a4')+mata(12,20,2.200)+mata(16.500,16,2.200)+L('M6 27q5 3 8 1',garis,1.200),
  lepu:()=>ulang(8,i=>P(`M${12+i*3.200} 18L${9+i*4.300} ${4+Math.abs(i-3)}L${16+i*3} 18Z`,i%2?'#c4553f':'#e0b48a'))+P('M31 28Q46 30 41 42Q33 40 29 32Z','#b5503c')+ikan({atas:'#7d3f36',perut:'#c98a6a',sirip:'#a3503f',h:10,x0:5,ekor:'bulat',punggung:'duri',corak:belang([19,27,33],16,32,'#e8cfae',2.200,.8)+bintik([[15,29],[23,19],[30,27]],1.500,'#4a2019'),mata:7}),
  buntal:()=>P('M36 24l9-6v12z','#c9a94a')+ulang(16,i=>{const a=i*Math.PI/8,x=Math.cos(a),y=Math.sin(a);return P(`M${22+x*14-y*2} ${24+y*14+x*2}L${22+x*21} ${24+y*21}L${22+x*14+y*2} ${24+y*14-x*2}Z`,'#e5d59a')})+E(22,24,15,15,'#b9a455')+F('M8 27Q22 24 36 27Q33 39 22 39Q11 39 8 27Z','#f4eed8')+bintik([[20,13],[27,15],[31,21],[24,19],[17,17]],1.700,'#59461c')+mata(14,20,3)+E(9,27,2,2.600,'#d9a58a'),
  pari:()=>pari('#776a52',true),
  pari_manta:()=>`<path d="M11 20Q19 14 22 3Q27 17 36 23Q27 30 22 45Q19 32 11 28Q14 24 11 20Z" fill="none" stroke="#9fc4d8" stroke-width="3"/>`+pari('#34495f',false,true),
  cumi:()=>ulang(6,i=>L(`M${13.500+i*2} 30Q${7+i*5.400} 37 ${9+i*5} ${i===0||i===5?46:42}`,'#d68f96',i===0||i===5?1.800:2.600))+P('M14 24L4 20L17 10ZM34 24L44 20L31 10Z','#c9757f')+P('M24 2Q35 11 34 28Q24 33 14 28Q13 11 24 2Z','#e6a4a8')+F('M19 10q3-5 6-6q-4 8-3 20q-5-6-3-14','#fff',.35)+bintik([[27,12],[30,18],[25,19],[29,24],[19,22],[24,25]],.900,'#a3465a')+mata(18.500,29,2.800)+mata(29.500,29,2.800),
  sotong:()=>ulang(5,i=>L(`M14 ${20+i*2.500}Q7 ${18+i*4} ${3+i%2*2} ${16+i*5}`,'#9a7656',2.600))+E(28,24,17,13,'#d9c3a4',0)+E(28,24,14,9.500,'#96724f',0)+L('M22 17q3 3 0 6M28 16q4 4 0 8M34 17q3 3 0 6M24 26q3 2 0 5M31 26q3 2 0 5','#e8dcc6',1.500,.9)+mata(17,22,3.200,'#e8d07a'),
  gurita:()=>gurita('#a8445c','#f0b4bc'),
  gurita_karang:()=>gurita('#c46a38','#f6dcae',true),
  kepiting:()=>kepiting('#d2572e','#f59a5c'),
  kepiting_bakau:()=>kepiting('#44603a','#8aa35c',{lebar:13,capit:1.350}),
  rajungan:()=>kepiting('#2f6fa8','#79c0e8',{lebar:14,tinggi:7,duri:true,totol:true,capit:.8}),
  kepiting_batu:()=>kepiting('#6f5a4a','#a58c72',{tinggi:10,kasar:true,capit:1.100}),
  kelomang:()=>L('M14 30l-9 6l-1 5M18 33l-6 8v4M13 27l-10 2',garis,3.400)+L('M14 30l-9 6l-1 5M18 33l-6 8v4M13 27l-10 2','#d96f3c',2)+P('M15 34Q10 14 29 9Q45 8 44 24Q43 39 27 39Z','#c9a06a')+L('M22 34Q17 18 31 15Q40 15 38 25Q36 33 29 31Q24 27 29 23Q33 21 33 26','#7a522c',2)+P('M17 35Q5 36 6 27Q10 22 14 27L12 30L19 29Z','#e2763c')+L('M15 24l-3-8M20 24l-1-9','#d96f3c',1.800)+mata(12,15,2,'#222')+mata(19,14,2,'#222'),
  udang:()=>udang('#e8825e','#ffc3a4'),
  udang_windu:()=>udang('#3f5244','#9fb08a',{belang:'#e8d8a0'}),
  udang_vaname:()=>udang('#c4cfc4','#f2f6ee'),
  udang_mantis:()=>P('M16 27Q5 27 4 38Q10 41 12 33L19 31Z','#e0503a')+udang('#3f9a58','#a8e07a',{belang:'#1f5c48',antena:false})+E(8,10,4,2,'#38a8c8',-30)+E(19,8,4,2,'#38a8c8',30)+L('M13 17L9 12M16 16l2-6','#2a6a40',1.500),
  rebon:()=>[[0,0,.6],[18,9,.56],[3,22,.52]].map(([x,y,s])=>`<g transform="translate(${x} ${y}) scale(${s})">${udang('#f0a596','#ffd9cf')}</g>`).join(''),
  lobster:()=>lobster('#a12d24','#f0805a'),
  lobster_mutiara:()=>lobster('#1f6a66','#f2d36a',{cincin:true,totol:'#8fe0d0'}),
  lobster_pasir:()=>lobster('#8f7a46','#d8c489',{totol:'#f4ead0'}),
  kerang:()=>kipas('#d8bd92','#a8865a'),
  simping:()=>kipas('#e59a7a','#fbe0c8',{lebar:true}),
  kerang_darah:()=>kipas('#9a5446','#e4cbb4',{garisT:2.600}),
  tiram:()=>P('M6 29Q3 20 13 17Q15 8 26 11Q37 6 40 17Q47 24 40 32Q38 42 26 39Q13 43 6 29Z','#8d8c84')+L('M11 28q3-9 12-9q10-2 13 5M15 33q8 4 19-2','#c8c6ba',1.800)+E(25,27,9,5.500,'#d8d2c0',-10)+O(27,26,2.600,'#f8f6ee')+O(26.200,25.200,.900,'#fff'),
  abalon:()=>E(24,25,19,13,'#54706a',-12)+E(27,24,11,7.500,'#7fb8b0',-12,'none')+E(29,23,6,4,'#c9a8d8',-12,'none')+L('M9 27Q14 12 33 14Q43 18 37 29Q29 36 21 30Q19 23 28 21','#2f463f',1.500)+ulang(6,i=>O(11+i*4.500,20-i*1.900+(i>3?i*.5:0),1.500,'#13221f')),
  kerang_hijau:()=>P('M8 41Q5 24 19 12Q33 0 42 8Q45 22 30 33Q19 42 8 41Z','#1f6a42')+L('M12 37Q14 24 26 15Q34 9 39 10M16 37Q23 29 33 23','#7fc86a',1.600)+F('M8 41Q18 40 30 33Q20 43 8 41Z','#8a6a3a')+L('M17 19q7-9 19-11','#fff',1.300,.5),
  keong_macan:()=>P('M6 40L17 30Q9 17 23 11Q37 7 42 20Q45 34 31 39Q20 42 17 34Z','#e2bd78')+L('M17 31Q17 17 29 17Q37 19 36 27Q33 33 27 30Q25 25 30 24','#7a4a22',1.400)+bintik([[22,14],[31,13],[38,21],[39,29],[33,36],[24,37],[20,25],[27,19]],1.900,'#5a2f14')+P('M16 32q4 7 11 6q-8 6-15 0z','#f6e4c8'),
  kima:()=>P('M3 24Q5 40 24 43Q43 40 45 24L39 30L32 20L24 30L16 20L9 30Z','#d9d4c2')+P('M3 22L9 10L16 20L24 8L32 20L39 10L45 22L39 30L32 20L24 30L16 20L9 30Z','#4f9a96')+L('M9 27q6-10 8-4t8 1t8-1t8 3','#7a3fb0',3)+bintik([[13,22],[20,24],[28,24],[35,22],[24,18]],1.200,'#a8f0e0')+L('M9 33q4 6 9 7M24 33v9M39 33q-4 6-9 7','#a89e86',1.500),
  teripang_pasir:()=>P('M4 30Q3 17 20 17Q40 13 45 23Q46 34 28 35Q8 40 4 30Z','#c2b08a')+L('M14 20q-2 7 1 15M24 18q-2 8 1 17M34 18q-2 7 1 16','#8a7452',1.200)+bintik([[10,26],[19,23],[29,22],[39,25],[20,31],[32,30]],1.500,'#6a5436')+ulang(6,i=>L(`M${4+i*.4} ${26+i*1.5}l-3 ${i-3}`,'#8a7452',1.300)),
  teripang_nanas:()=>ulang(11,i=>{const x=8+i*3.200;return P(`M${x} 19l1-8l4 8z`,'#e0773c')+P(`M${x} 33l1 8l4-8z`,'#c75f2e')})+E(25,26,20,9.500,'#9a4232')+bintik([[14,24],[21,28],[27,22],[33,28],[39,24],[20,21],[30,31]],2,'#e8a05a'),
  bulu_babi:()=>ulang(32,i=>{const a=i*Math.PI/16,r=i%2?22:17;return L(`M24 26L${24+Math.cos(a)*r} ${26+Math.sin(a)*r}`,i%2?'#4a3a66':'#8a74b8',i%2?1.300:1.800)})+E(24,26,10,9,'#251c33',0,'#8a74b8')+bintik([[21,23],[27,23],[24,29],[19,28],[29,28]],1.200,'#c9b4f0'),
  bintang_biru:()=>P('M24 3Q28 13 28 19Q34 18 45 17Q37 25 32 28Q36 35 38 45Q30 38 24 34Q18 38 10 45Q12 35 16 28Q11 25 3 17Q14 18 20 19Q20 13 24 3Z','#2364d8')+L('M24 8V26L40 20M24 26L34 40M24 26L14 40M24 26L8 20','#6fb0ff',2.400)+bintik([[24,12],[37,21],[32,37],[16,37],[11,21],[24,26]],1.200,'#d0e8ff'),
  bintang_bantal:()=>P('M24 5Q29 7 33 16Q45 17 44 23Q42 27 38 30Q42 42 36 43Q30 43 24 39Q18 43 12 43Q6 42 10 30Q6 27 4 23Q3 17 15 16Q19 7 24 5Z','#d86a30')+P('M24 13L34 21L31 34H17L14 21Z','#e8924a')+bintik([[24,10],[39,21],[34,39],[14,39],[9,21],[24,19],[29,24],[19,24],[21,30],[27,30]],1.800,'#8a2f1a'),
  ubur:()=>['M13 22q-5 7 0 12t-2 11','M19 23q4 8-1 13t2 10','M25 23q-4 8 1 13t-1 10','M31 23q4 7-1 12t3 11','M36 22q5 7 0 11t2 9'].map((d,i)=>L(d,i%2?'#e0b8ee':'#9fb4f0',i%2?2.600:1.400)).join('')+P('M5 23Q6 4 24 4Q42 4 43 23Q38 19 34 24Q29 19 24 25Q19 19 14 24Q10 19 5 23Z','#aebcf2','fill-opacity=".92"')+F('M11 16q3-9 13-9q-8 4-10 11z','#fff',.55)+bintik([[22,13],[28,14],[25,17],[31,18]],1.600,'#d884c8',.9),
  kuda_laut:()=>P('M28 19q9 2 7 12l-6-3z','#f0c860')+L('M22 13Q34 20 27 30Q18 38 25 43Q32 45 31 39Q29 36 26 38',garis,8)+L('M22 13Q34 20 27 30Q18 38 25 43Q32 45 31 39Q29 36 26 38','#d69a2c',6)+E(21,12,7.500,6.500,'#d69a2c')+P('M16 13L4 17L5 20L17 17Z','#d69a2c')+P('M19 7l1-5l3 4l4-3l0 7z','#e8b648')+L('M23 20h7M25 25h6M23 30h6M20 35h5','#8a5a14',1.200)+mata(20,11,2.200,'#fff'),
  ular_laut:()=>L('M9 17Q22 6 24 20T36 33Q42 37 45 31',garis,8.500)+L('M9 17Q22 6 24 20T36 33Q42 37 45 31','#e6e4d6',7)+L('M9 17Q22 6 24 20T36 33Q42 37 45 31','#1d2c48',7).replace('fill="none"','fill="none" stroke-dasharray="4 4.500"').replace('stroke-linecap="round"','stroke-linecap="butt"')+E(9,18,6.500,4.800,'#2a3a58',-28)+mata(8,16.500,1.600)+L('M4 21l-2 2.500l-1-1M2 23.500v2','#e0505a',1),
  belut_moray:()=>L('M15 19Q30 14 30 28T46 36',garis,13)+L('M15 19Q30 14 30 28T46 36','#7d7c32',11)+L('M16 13Q34 10 35 27T45 31','#b5ac48',2.200)+P('M20 14Q14 7 3 13L13 18L4 24Q12 31 21 25Z','#8a8a38')+F('M4 14L14 18L5 23Q10 18 4 14Z','#4a1f22')+L('M6 15l1 2l1-1l1 2l1-1M6 22l1-2l1 1l1-2l1 1','#fff',.900)+mata(15,14,2.200)+bintik([[24,20],[30,25],[28,32],[36,35],[41,36],[22,23]],1.700,'#3f3a16',.85),
  penyu_hijau:()=>penyu('#4f6f3c','#8a9a62'),
  penyu_sisik:()=>penyu('#7a4420','#c09456',{runcing:true,petak:true}),
  penyu_lekang:()=>penyu('#76804f','#9aa078'),
  // ikan air tawar (sungai dan danau)
  nila:()=>ikan({atas:'#6f8a86',perut:'#d9ded0',sirip:'#c9786a',h:11.500,x0:6,ekor:'bulat',punggung:'duri',corak:belang([19,24,29,33],15,32,'#3d5652',2,.6),mata:6.500}),
  lele:()=>L('M8 24Q1 18 3 12M9 23Q6 15 11 10M8 26Q1 30 3 37M10 27Q9 34 14 38','#c9b8a0',1.200)+ikan({atas:'#4a4038',perut:'#b9a890',sirip:'#342c26',h:7,x0:6,x1:39,ekor:'bulat',punggung:'panjang',mata:5}),
  mas:()=>ikan({atas:'#d9861e',perut:'#f8d878',sirip:'#e8622a',h:11,x0:6,punggung:'panjang',corak:L('M18 19q3 2 0 5M24 18q3 2 0 5M30 20q3 2 0 5M21 25q3 2 0 5M27 25q3 2 0 5','#a85a10',1.100)+L('M6 26q-1 4 2 6','#f8d878',1.200),mata:7}),
  gurame:()=>ikan({atas:'#8a6470',perut:'#e8c4b8',sirip:'#a8707a',h:13.500,x0:7,x1:35,dahi:4,ekor:'bulat',punggung:'panjang',corak:belang([20,25,30],14,34,'#5f404c',2,.5)+L('M20 34Q16 42 18 46','#e8c4b8',1),mata:7.500})
};
export const IKON_LAUT:Record<string,string>=Object.fromEntries(Object.entries(GAMBAR).map(([k,f])=>[k,`<g transform="scale(.5)">${f()}</g>`]));
