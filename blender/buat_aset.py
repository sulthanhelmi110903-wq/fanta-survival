# Blender 4.x:  blender -b -P blender/buat_aset.py   (atau via MCP, dari folder proyek)
import bpy, os, math, random
import numpy as np
from mathutils import Vector
OUT=os.path.abspath("public/assets"); random.seed(7)
def gambar(nama,px,data=False):
    i=bpy.data.images.new(nama,256,256,alpha=True)
    if data: i.colorspace_settings.name='Non-Color'
    i.pixels=np.dstack([px,np.ones((256,256))]).astype(np.float32).ravel(); i.pack(); return i
_GX,_GY=np.meshgrid(np.arange(256)/256,np.arange(256)/256)
def noise(rng,n,m=None):  # value noise halus yang menyambung di tepi
    m=m or n; a=rng.random((m,n)); x=_GX*n; y=_GY*m; i=x.astype(int); j=y.astype(int); u=(x-i)**2*(3-2*(x-i)); v=(y-j)**2*(3-2*(y-j))
    g=lambda p,q:a[q%m,p%n]; return (g(i,j)*(1-u)+g(i+1,j)*u)*(1-v)+(g(i,j+1)*(1-u)+g(i+1,j+1)*u)*v
def bahan(nama,warna,kasar=.85,serat=1):
    """PBR per jenis benda: warna, normal, dan ORM (AO, roughness, metal)."""
    rng=np.random.default_rng(sum(map(ord,nama))); f=.5*noise(rng,6)+.3*noise(rng,24)+.2*noise(rng,96)
    c=np.array(warna); h=f; t=.6+.8*f[...,None]; logam=0.; warnai=None
    if nama.startswith(("kayu","papan","gagang")):
        g=.5+.5*np.sin(2*np.pi*(_GX*9+2.2*noise(rng,3,2))); urat=noise(rng,128,6); h=.45*g+.4*urat+.15*f
        mata=np.exp(-(((_GX-.3)*9)**2+((_GY-.6)*4)**2)); t=(.55+.55*h-.35*mata)[...,None]
    elif nama.startswith("kulit") and nama!="kulitp":
        g=np.abs(np.sin(np.pi*(_GY*11+noise(rng,5)*.8))); h=.6*g**.4+.4*noise(rng,48,12); t=(.45+.75*h)[...,None]
    elif nama.startswith("daun"):
        urat=np.maximum(np.exp(-((_GX-.5)*40)**2),.7*np.exp(-(np.sin(np.pi*(_GY*14+np.abs(_GX-.5)*9))*6)**2)); h=.6*urat+.4*f; t=(.7+.45*f+.35*urat)[...,None]
        warnai=(np.clip(noise(rng,4)-.55,0,1)*1.6,np.array((.55,.45,.12)))
    elif nama.startswith(("batu","mata")):
        retak=np.clip(1-np.abs(noise(rng,7)-.5)*28,0,1); h=np.clip(f-.45*retak,0,1); t=(.55+.8*f-.3*retak+(noise(rng,128)>.78)*.18)[...,None]
        if nama.startswith("batu"): warnai=(np.clip(noise(rng,5)-.6,0,1)*2,np.array((.22,.3,.12)))
    elif nama.startswith("tali"):
        h=np.abs(np.sin(np.pi*(_GX*8+_GY*24))); t=(.5+.6*h+.2*(f-.5))[...,None]
    elif nama.startswith(("kain","baju","celana")):
        h=.5+.25*(np.sin(_GX*np.pi*128)*np.sin(_GY*np.pi*128))+.25*noise(rng,64,64); t=(.7+.4*h-.25*np.clip(noise(rng,4)-.6,0,1))[...,None]
    elif nama.startswith(("rumbia","rambut")):
        h=.7*noise(rng,110,4)+.3*f; t=(.4+1.1*h)[...,None]
    elif nama=="besi":
        karat=np.clip(noise(rng,9)+noise(rng,40)*.4-.85,0,1)*3; h=.8*noise(rng,4,128)+.2*f; t=(.93+.12*h)[...,None]; logam=.55*(1-np.clip(karat,0,1)); warnai=(karat,np.array((.35,.14,.05))); kasar=.42
    else: t=(.85+.3*f)[...,None]
    w=c*t
    if warnai: m_=np.clip(warnai[0],0,1)[...,None]; w=w*(1-m_)+warnai[1]*m_
    dx=(np.roll(h,1,1)-np.roll(h,-1,1))*2; dy=(np.roll(h,1,0)-np.roll(h,-1,0))*2
    n=np.dstack([dx,dy,np.ones_like(h)]); n/=np.linalg.norm(n,axis=2,keepdims=True)
    kabur=sum(np.roll(np.roll(h,i,0),j,1) for i in(-6,0,6) for j in(-6,0,6))/9
    ao=np.clip(1-np.clip(kabur-h,0,1)*1.4,.35,1)
    orm=np.dstack([ao,np.clip(kasar+(.5-h)*.25,.05,1),np.ones_like(h)*logam])
    m=bpy.data.materials.new(nama); m.use_nodes=True; T=m.node_tree; B=T.nodes["Principled BSDF"]
    def tex(img):
        x=T.nodes.new("ShaderNodeTexImage"); x.image=img; return x.outputs["Color"]
    T.links.new(tex(gambar(nama+"_c",np.clip(w,0,1)**(1/1.7))),B.inputs["Base Color"])
    sp=T.nodes.new("ShaderNodeSeparateColor"); T.links.new(tex(gambar(nama+"_orm",orm,True)),sp.inputs[0])
    T.links.new(sp.outputs[1],B.inputs["Roughness"]); T.links.new(sp.outputs[2],B.inputs["Metallic"])
    G=bpy.data.node_groups.get("glTF Material Output")
    if not G: G=bpy.data.node_groups.new("glTF Material Output","ShaderNodeTree"); G.interface.new_socket("Occlusion",in_out="INPUT",socket_type="NodeSocketFloat")
    gn=T.nodes.new("ShaderNodeGroup"); gn.node_tree=G; T.links.new(sp.outputs[0],gn.inputs["Occlusion"])
    nm=T.nodes.new("ShaderNodeNormalMap"); T.links.new(tex(gambar(nama+"_n",n*.5+.5,True)),nm.inputs["Color"])
    T.links.new(nm.outputs["Normal"],B.inputs["Normal"]); return m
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
        a=j*math.tau/9+random.random()*.4; arah=Vector((math.cos(a),math.sin(a),0)); samping=Vector((-arah.y,arah.x,0)); GV=[];F=[]
        for i in range(15):
            t=i/14; c=p+arah*3.8*t+Vector((0,0,1.6*t-2.6*t*t)); w=.65*math.sin(math.pi*min(.95,t+.06))*(1 if i%2 else .35)
            GV+=[c+samping*w-Vector((0,0,w*.4)),c,c-samping*w-Vector((0,0,w*.4))]
        for i in range(14):
            b=i*3; F+=[(b,b+1,b+4,b+3),(b+1,b+2,b+5,b+4)]
        me=bpy.data.meshes.new("d"); me.from_pydata(GV,[],F); uv=me.uv_layers.new()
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
