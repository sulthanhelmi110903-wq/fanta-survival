// Pemuat GLB generik (public/assets/t8). Tanpa file, bentuk prosedural tetap tampil.
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
export const hitung={total:1,selesai:0,nama:'daftar aset'};
const daftar:Promise<string[]>=fetch('/assets/t8/daftar.json').then(r=>r.json()).catch(()=>[]).finally(()=>hitung.selesai++);
const cache=new Map<string,Promise<THREE.Group|null>>(),pemuat=new GLTFLoader();
const ambil=(n:string)=>{let p=cache.get(n);if(!p){p=daftar.then(d=>{if(!d.includes(n))return null;hitung.total++;hitung.nama=n;
 return pemuat.loadAsync(`/assets/t8/${n}.glb`).then(g=>g.scene,()=>null).finally(()=>hitung.selesai++)});cache.set(n,p)}return p};
type Letak=[number,number,number,number?];
export function pasangAset(nama:string,induk:THREE.Object3D,letak:Letak[]=[[0,0,0]],saring:(c:THREE.Object3D)=>boolean=c=>(c as THREE.Mesh).isMesh||(c as THREE.Group).isGroup){
 ambil(nama).then(s=>{if(!s)return;induk.userData.t8=true;induk.children.filter(saring).forEach(c=>c.visible=false);
  for(const [x,y,z,ry] of letak){const k=s.clone();k.position.set(x,y,z);k.rotation.y=ry??0;if(nama==='perahu')k.rotation.x=Math.PI/2;k.traverse(c=>{c.castShadow=c.receiveShadow=true});induk.add(k)}})}
