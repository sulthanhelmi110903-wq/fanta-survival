// Kabut berlapis: kabut jarak (FogExp2) + lapisan rendah di dekat tanah + gumpalan tipis yang bergerak.
import * as THREE from 'three';
export function pasangKabutTinggi(){const C=THREE.ShaderChunk;
 C.fog_pars_vertex+='\n#ifdef USE_FOG\nvarying float vKabutY;\n#endif';
 C.fog_vertex+='\n#ifdef USE_FOG\nvKabutY=(inverse(viewMatrix)*mvPosition).y;\n#endif';
 C.fog_pars_fragment+='\n#ifdef USE_FOG\nvarying float vKabutY;\n#endif';
 C.fog_fragment=C.fog_fragment.replace('gl_FragColor.rgb','fogFactor=max(fogFactor,(1.-smoothstep(.2,4.5,vKabutY))*(1.-exp(-vFogDepth*.012))*.3);\n\tgl_FragColor.rgb')}
export function pasangGumpalan(scene:THREE.Scene,tinggi:(x:number,z:number)=>number){
 const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d')!,r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#ffffffaa');r.addColorStop(1,'#ffffff00');g.fillStyle=r;g.fillRect(0,0,64,64);
 const mat=new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),color:'#d8e6ea',transparent:true,opacity:.12,depthWrite:false});
 const l=Array.from({length:16},(_,i)=>{const s=new THREE.Sprite(mat),a=i*2.4,j=18+(i%5)*11;s.userData={x:Math.cos(a)*j,z:Math.sin(a)*j};s.scale.set(16+(i%4)*4,3.5,1);scene.add(s);return s});
 let lalu=-1,jml=-1;return(t:number,jumlah:number)=>{if(t-lalu<.1&&jumlah===jml)return;lalu=t;jml=jumlah;l.forEach((s,i)=>{s.visible=i<jumlah;if(!s.visible)return;const x=s.userData.x+Math.sin(t*.03+i)*6,z=s.userData.z+Math.cos(t*.025+i*2)*6;s.position.set(x,Math.max(0,tinggi(x,z))+1.1,z)})}}
