# Jalankan dari folder proyek: blender -b -P blender/aset_tahap8.py (Blender 4.x, bisa lewat MCP)
import bpy, os, math
exec(open("blender/buat_aset.py").read().split("def bersih")[0])  # pakai gambar() dan bahan()
OUT=os.path.abspath("public/assets/t8"); os.makedirs(OUT,exist_ok=True)
def baru():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    return (bahan("kayu",(.30,.17,.08),.8,8),bahan("kain",(.45,.38,.25),.95),
            bahan("batu",(.30,.30,.29),.7),bahan("tali",(.50,.38,.18),.9,4))
def beri(m,b=.02):
    o=bpy.context.object; o.data.materials.append(m)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.cube_project(cube_size=.8); bpy.ops.object.mode_set(mode='OBJECT')  # tekstur tidak gepeng
    mod=o.modifiers.new("b","BEVEL"); mod.width=b; mod.segments=2
    return o
def kotak(m,p,s,r=(0,0,0),b=.02):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p,rotation=r)
    bpy.context.object.scale=s; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    return beri(m,b)
def batang(m,p,rad,h,r=(0,0,0)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=14,radius=rad,depth=h,location=p,rotation=r); return beri(m,.008)
X,Y=(0,math.pi/2,0),(math.pi/2,0,0)  # sumbu: Z ke atas, origin di dasar
def lapak(k,c,s,t):
    for x in (-1.6,1.6):
        for y in (-1,1): batang(k,(x,y,1.2),.08,2.4)
    for i in range(9): kotak(k,(-1.6+i*.4,-1,.95),(.38,.6,.08))
    kotak(k,(0,-1,.45),(3.3,.08,.9))
    for i in range(8): kotak(c,(-1.5+i*.43,0,2.45),(.42,2.5,.05),(.18,0,0))
def dermaga(k,c,s,t):
    for i in range(12): kotak(k,(0,i*.5,1),(2.4,.45,.12))
    for i in (0,5.5):
        for x in (-1.15,1.15): batang(k,(x,i,.5),.13,1.4); batang(t,(x,i,1.05),.145,.12)
def lambung(k,p,l,w,h):
    for sisi in (-1,1):
        for j in range(3):
            for i in range(10):
                u=(i+.5)/10*2-1; q=w*(1-abs(u)**2.2)*(.7+.15*j)
                v=(i+1)/10*2-1; a=(i)/10*2-1
                miring=math.atan2(w*(.7+.15*j)*(abs(a)**2.2-abs(v)**2.2)*sisi,l/5)
                kotak(k,(u*l/2,sisi*q+p[1],p[2]+j*h/3),(l/10*1.3,.07,h/3*1.06),(0,0,miring))
    for i in range(7): kotak(k,((i-3)*l/9,p[1],p[2]-h/6),(l/9,w*1.3,.06))
def perahu(k,c,s,t):
    lambung(k,(0,0,.2),4.4,.9,.55)
    for x in (-.9,.6): kotak(k,(x,0,.45),(.3,1.5,.08))
def raft(k,c,s,t):
    for i in range(8): batang(k,(0,(i-3.5)*.34,.17),.17,3.2,X)
    for x in (-1.2,1.2): batang(t,(x,0,.36),.04,2.7,Y)
def tenda(k,c,s,t):
    for a in (-1,1):
        kotak(c,(a*.85,0,1.05),(.06,3.2,2.55),(0,-a*.68,0)); batang(k,(0,a*1.6,1.05),.06,2.1)
    batang(k,(0,0,2.08),.06,3.5,Y)
def peti(k,c,s,t):
    s=bahan("besi",(.55,.57,.6))
    for j in range(3): kotak(k,(0,0,.1+j*.18),(.9,.6,.17))
    kotak(k,(0,0,.66),(.96,.66,.14),b=.06)
    for x in (-.3,.3): kotak(s,(x,0,.37),(.08,.69,.74))
def kasur(k,c,s,t):
    for x in (-.9,.9):
        for y in (-.45,.45): batang(k,(x,y,.18),.07,.36)
    kotak(k,(0,0,.3),(2,1,.12)); kotak(c,(.05,0,.45),(1.85,.92,.2),b=.08); kotak(c,(-.65,0,.6),(.4,.7,.14),b=.07)
def pancing(k,c,s,t):
    batang(k,(0,0,.65),.014,1.3); batang(t,(0,0,.12),.03,.24); batang(s,(0,.05,.3),.055,.04,X)
def kapak(k,c,s,t):
    batang(k,(0,0,.3),.03,.6); kotak(s,(.08,0,.55),(.24,.07,.16),b=.035); batang(t,(0,0,.52),.042,.09)
def cangkul(k,c,s,t):
    s=bahan("besi",(.55,.57,.6))
    batang(k,(0,0,.5),.03,1); kotak(s,(.14,0,.98),(.3,.18,.035),(0,.5,0))
def tombak(k,c,s,t):
    batang(k,(0,0,.8),.025,1.6); batang(t,(0,0,1.55),.035,.1)
    bpy.ops.mesh.primitive_cone_add(vertices=6,radius1=.06,depth=.26,location=(0,0,1.73)); beri(s,.006)
def ember(k,c,s,t):
    s=bahan("besi",(.55,.57,.6))
    for i in range(14):
        a=i/14*math.tau; kotak(k,(math.cos(a)*.18,math.sin(a)*.18,.18),(.035,.085,.36),(0,0,a),.008)
    batang(k,(0,0,.02),.18,.04)
    for z in (.08,.29):
        bpy.ops.mesh.primitive_torus_add(major_radius=.2,minor_radius=.012,location=(0,0,z)); beri(s,.002)
def pisau(k,c,s,t):
    s=bahan("besi",(.55,.57,.6))
    batang(k,(0,0,.08),.025,.16); batang(t,(0,0,.15),.03,.03); kotak(s,(0,0,.29),(.05,.012,.26),b=.005)
def obor(k,c,s,t):
    batang(k,(0,0,.3),.025,.6); batang(c,(0,0,.6),.05,.12); batang(t,(0,0,.55),.055,.02)
def busur(k,c,s,t):
    for i in range(9):
        u=(i-4)/4; kotak(k,(.18*(1-u*u),0,.6+u*.55),(.035,.03,.16),(0,-math.atan(.65*u),0),.008)
    batang(t,(0,0,.6),.004,1.1)
def roda(m,p,r,l):
    batang(m,p,r,l,(0,math.pi/2,0))
def traktor(k,c,s,t):  # depan = +Y
    cat=bahan("besi_cat",(.55,.09,.05)); cat.node_tree.nodes["Principled BSDF"]; ban=bahan("rambut_ban",(.025,.025,.025))
    kotak(cat,(0,.7,.75),(1,1.9,.4),b=.08); kotak(cat,(0,1.55,1.14),(.62,1.1,.34),b=.1); kotak(k,(0,-.5,.98),(.6,.5,.12)); batang(s,(.24,1.95,1.55),.05,.65)
    for x in (-.65,.65): roda(ban,(x,-.45,.55),.55,.3); roda(s,(x*1.02,-.45,.55),.22,.33)
    for x in (-.62,.62): roda(ban,(x,1.7,.33),.33,.26); roda(s,(x*1.02,1.7,.33),.13,.29)
    batang(s,(0,.66,1.2),.03,.55); bpy.ops.mesh.primitive_torus_add(major_radius=.24,minor_radius=.028,location=(0,.66,1.47),rotation=(1,0,0)); beri(ban,.002)
def sprinkler(k,c,s,t):
    s=bahan("besi",(.55,.57,.6)); batang(s,(0,0,.3),.04,.6); batang(s,(0,0,.62),.025,.45,(0,math.pi/2,0)); batang(k,(0,0,.04),.12,.08)
def karam(k,c,s,t):
    lambung(k,(0,0,.5),8,2.2,1.4); batang(k,(0,0,2.6),.16,4.6,(0,.12,0)); kotak(c,(.5,0,3.6),(.05,1.6,1.2),(0,.3,0))
semua=[]
for f in (traktor,sprinkler,karam,pisau,obor,busur,lapak,dermaga,perahu,raft,tenda,peti,kasur,pancing,kapak,cangkul,tombak,ember):
    f(*baru())
    bpy.ops.export_scene.gltf(filepath=f"{OUT}/{f.__name__}.glb",export_apply=True)
    semua.append(f.__name__); print("OK",f.__name__)
import json; json.dump(semua,open(f"{OUT}/daftar.json","w"))
