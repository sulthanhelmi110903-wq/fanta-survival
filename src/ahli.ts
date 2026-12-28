// Nilai bersama: peringkat keahlian, status traktor, dan isian tambahan panel Kebun.
export const ahli={tani:0,buru:0,bangun:0,layar:0};
export const kendara={aktif:false};
export const tambahanKebun:{isi?:(panel:HTMLElement,segar:()=>void)=>void}={};
export const KUNCI:Record<string,[keyof typeof ahli,number,string]>={pupuk:['tani',1,'Bertani'],sprinkler:['bangun',1,'Membangun'],traktor:['bangun',2,'Membangun']};
