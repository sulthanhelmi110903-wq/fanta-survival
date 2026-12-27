# Blender 4.x:  blender -b -P blender/buat_aset.py   (atau via MCP, dari folder proyek)
import bpy, os, math, random
import numpy as np
from mathutils import Vector
OUT=os.path.abspath("public/assets"); random.seed(7)
def gambar(nama,px,data=False):
    i=bpy.data.images.new(nama,256,256,alpha=True)
    if data: i.colorspace_settings.name='Non-Color'
    i.pixels=np.dstack([px,np.ones((256,256))]).astype(np.float32).ravel(); i.pack(); return i
def bahan(nama,warna,kasar=.85,serat=1):
    rng=np.random.default_rng(len(nama))
    h=sum(np.kron(rng.random((n,n//serat)),np.ones((256//n,256//(n//serat))))*w for n,w in ((16,.5),(64,.3),(256,.2)))
    dx=(np.roll(h,1,1)-np.roll(h,-1,1))*1.5; dy=(np.roll(h,1,0)-np.roll(h,-1,0))*1.5
    n=np.dstack([dx,dy,np.ones_like(h)]); n/=np.linalg.norm(n,axis=2,keepdims=True)
    m=bpy.data.materials.new(nama); m.use_nodes=True; t=m.node_tree; b=t.nodes["Principled BSDF"]
    def tex(img):
        x=t.nodes.new("ShaderNodeTexImage"); x.image=img; return x.outputs["Color"]
    t.links.new(tex(gambar(nama+"_c",np.array(warna)*(.65+.7*h[...,None]))),b.inputs["Base Color"])
    t.links.new(tex(gambar(nama+"_r",np.repeat(np.clip(kasar+(h-.5)*.3,0,1)[...,None],3,2),True)),b.inputs["Roughness"])
    nm=t.nodes.new("ShaderNodeNormalMap"); t.links.new(tex(gambar(nama+"_n",n*.5+.5,True)),nm.inputs["Color"])
    t.links.new(nm.outputs["Normal"],b.inputs["Normal"]); return m
def bersih():
    bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete()
    for a in list(bpy.data.actions): bpy.data.actions.remove(a)
def pakai(m):
    o=bpy.context.object; o.data.materials.append(m); return o
def batang(a,b,r,m,r2=None,v=10):
    a,b=Vector(a),Vector(b); d=b-a
    bpy.ops.mesh.primitive_cone_add(vertices=v,radius1=r,radius2=r2 or r,depth=d.length,location=(a+b)/2)
    o=pakai(m); o.rotation_mode='QUATERNION'; o.rotation_quaternion=d.to_track_quat('Z','Y'); return o
def bola(p,s,m,sub=3):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub,location=p); o=pakai(m); o.scale=s
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(); bpy.ops.object.mode_set(mode='OBJECT'); return o
def ekspor(path,gabung=True):
    if gabung:
        bpy.ops.object.select_all(action='SELECT'); bpy.context.view_layer.objects.active=bpy.context.selected_objects[0]
        bpy.ops.object.join(); bpy.context.scene.cursor.location=(0,0,0); bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
        bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    f=os.path.join(OUT,path+".glb"); os.makedirs(os.path.dirname(f),exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=f,export_format='GLB',export_animation_mode='NLA_TRACKS')
for k in (1,2,3):
    bersih(); o=bola((0,0,0),(1,1,1),bahan(f"batu{k}",(.42,.39,.34)),4)
    for v in o.data.vertices:
        c=v.co; f=1+.22*math.sin(c.x*3*k+c.y*2)*math.cos(c.z*4+k)+random.uniform(-.05,.05); v.co=(c.x*f,c.y*f*.9,c.z*f*.65)
    ekspor(f"environment/batu_{k}")
for k in (1,2,3):
    bersih(); kulit=bahan(f"kulit{k}",(.38,.28,.17),serat=4); daun=bahan(f"daun{k}",(.2,.42,.1),.7,8); p=Vector((0,0,0))
    for i in range(12):
        q=p+Vector((.012*i*k,0,.5)); batang(p,q,.3-i*.01,kulit,.25-i*.01); p=q
    for j in range(9):
        a=j*math.tau/9+random.random()*.4; arah=Vector((math.cos(a),math.sin(a),0)); samping=Vector((-arah.y,arah.x,0)); V=[];F=[]
        for i in range(15):
            t=i/14; c=p+arah*3.8*t+Vector((0,0,1.6*t-2.6*t*t)); w=.65*math.sin(math.pi*min(.95,t+.06))*(1 if i%2 else .35)
            V+=[c+samping*w-Vector((0,0,w*.4)),c,c-samping*w-Vector((0,0,w*.4))]
        for i in range(14):
            b=i*3; F+=[(b,b+1,b+4,b+3),(b+1,b+2,b+5,b+4)]
        me=bpy.data.meshes.new("d"); me.from_pydata(V,[],F); uv=me.uv_layers.new()
        for l in me.loops: uv.data[l.index].uv=((l.vertex_index%3)/2,(l.vertex_index//3)/14)
        me.materials.append(daun); bpy.context.collection.objects.link(bpy.data.objects.new("d",me))
    ekspor(f"environment/palem_{k}")
bersih(); kayu=bahan("kayu",(.45,.3,.17),serat=8); tali=bahan("tali",(.6,.5,.3))
for i in range(8): batang(((i-3.5)*.4,-1.6-random.random()*.2,.2),((i-3.5)*.4,1.6+random.random()*.2,.2),.2,kayu)
for y in (-1,1): batang((-1.65,y,.42),(1.65,y,.42),.06,tali)
ekspor("buildings/raft")
bersih(); kayu=bahan("papan",(.4,.27,.16),serat=8); atap=bahan("rumbia",(.55,.43,.2),.95,8)
for x in (-1.5,1.5):
    for y in (-1.5,1.5): batang((x,y,0),(x,y,2.4),.1,kayu)
for i in range(13):
    x=-1.5+i*.25; batang((x,1.5,.5),(x,1.5,2.2),.1,kayu); batang((-1.5,x,.5),(-1.5,x,2.2),.1,kayu); batang((x,-1.6,.5),(x,1.6,.5),.11,kayu)
for i in range(17):
    x=-2+i*.25
    for s in (-1,1): batang((x,s*2,2.2),(x,0,3.3),.15,atap,v=6)
ekspor("buildings/gubuk")
for alat in ("kapak_batu","tombak"):
    bersih(); k=bahan("gagang",(.42,.28,.15),serat=8); s=bahan("mata",(.35,.34,.32),.7)
    if alat=="tombak": batang((0,0,0),(0,0,1.8),.025,k); batang((0,0,1.8),(0,0,2.05),.06,s,.001,6)
    else: batang((0,0,0),(0,0,.65),.03,k); bola((.08,0,.58),(.16,.04,.09),s,2)
    ekspor("tools/"+alat)
# pemain: tinggi 1,75 m, hadap -Y (jadi +Z di glTF)
bersih(); kulit=bahan("kulitp",(.72,.5,.36),.6); baju=bahan("baju",(.65,.3,.15)); celana=bahan("celana",(.17,.25,.33)); rambut=bahan("rambut",(.12,.08,.05),serat=8)
bpy.ops.object.armature_add(); rig=bpy.context.object; bpy.ops.object.mode_set(mode='EDIT'); E=rig.data.edit_bones; E.remove(E[0])
def tulang(n,h,t,p=None):
    b=E.new(n); b.head=h; b.tail=t; b.roll=0
    if p: b.parent=E[p]
tulang("pinggul",(0,0,.92),(0,0,1.1)); tulang("dada",(0,0,1.1),(0,0,1.48),"pinggul"); tulang("kepala",(0,0,1.48),(0,0,1.75),"dada")
for s,x in (("L",1),("R",-1)):
    tulang("lengan"+s,(x*.23,0,1.43),(x*.26,0,1.13),"dada"); tulang("bawah"+s,(x*.26,0,1.13),(x*.28,0,.82),"lengan"+s)
    tulang("paha"+s,(x*.1,0,.92),(x*.1,0,.5),"pinggul"); tulang("betis"+s,(x*.1,0,.5),(x*.1,0,.06),"paha"+s)
bpy.ops.object.mode_set(mode='OBJECT')
def tempel(o,n):
    bpy.context.view_layer.update(); w=o.matrix_world.copy(); o.parent=rig; o.parent_type='BONE'; o.parent_bone=n; bpy.context.view_layer.update(); o.matrix_world=w
tempel(bola((0,0,1.0),(.17,.12,.13),celana),"pinggul"); tempel(batang((0,0,1.04),(0,0,1.45),.15,baju,.21,16),"dada")
tempel(batang((0,0,1.43),(0,0,1.54),.055,kulit),"kepala"); tempel(bola((0,0,1.62),(.11,.115,.13),kulit),"kepala"); tempel(bola((0,.025,1.68),(.12,.125,.09),rambut),"kepala")
for s,x in (("L",1),("R",-1)):
    tempel(batang((x*.23,0,1.43),(x*.26,0,1.13),.065,baju,.05),"lengan"+s); tempel(batang((x*.26,0,1.13),(x*.28,0,.85),.045,kulit,.033),"bawah"+s)
    tempel(bola((x*.282,0,.8),(.035,.045,.065),kulit,2),"bawah"+s); tempel(batang((x*.1,0,.93),(x*.1,0,.5),.085,celana,.065),"paha"+s)
    tempel(batang((x*.1,0,.5),(x*.1,0,.08),.06,celana,.045),"betis"+s); tempel(bola((x*.1,-.05,.05),(.065,.125,.05),rambut,2),"betis"+s)
rig.animation_data_create()
def anim(nama,panjang,pose):
    act=bpy.data.actions.new(nama); rig.animation_data.action=act
    for i in range(9):
        a=i/8*math.tau
        for b in rig.pose.bones:
            b.rotation_mode='XYZ'; b.rotation_euler=(pose(b.name,a),0,0); b.keyframe_insert('rotation_euler',frame=1+i*panjang//8)
    rig.animation_data.action=None; t=rig.animation_data.nla_tracks.new(); t.name=nama; t.strips.new(nama,1,act); t.mute=True
def langkah(amp,tekuk):
    def f(n,a):
        s=math.sin(a+(math.pi if n.endswith("R") else 0))
        if n.startswith("paha"): return s*amp
        if n.startswith("betis"): return -max(0,math.cos(a+(math.pi if n.endswith("R") else 0)))*tekuk
        if n.startswith("lengan"): return -s*amp*.8
        if n.startswith("bawah"): return tekuk*.4
        return 0
    return f
anim("Idle",64,lambda n,a: .02*math.sin(a) if n in("dada","lengan L","lenganL","lenganR") else 0)
anim("Walk",32,langkah(.55,.7)); anim("Run",20,langkah(.95,1.4))
anim("Jump",24,lambda n,a: .6 if n.startswith("paha") else -.9 if n.startswith("betis") else 1.1 if n.startswith("lengan") else 0)
anim("Swim",40,lambda n,a: a+(math.pi if n.endswith("R") else 0) if n.startswith("lengan") else .4*math.sin(a*2+(math.pi if n.endswith("R") else 0)) if n.startswith("paha") else 0)
for t in rig.animation_data.nla_tracks: t.mute=False
ekspor("characters/pemain",False)
print("SELESAI",OUT)
