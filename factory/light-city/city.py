import json,os
CF=json.load(open('config.json')); b0,m0=CF['start'],CF['step']; HS=[b0+m0*i for i in range(5)]; LO,HI=CF['wrong_low'],CF['wrong_high']
assert b0>=1 and m0>=2 and HS[4]<=14 and HS[2]<LO<HS[3]<HI<=16,'מספרים לא מתאימים לעיר: עד 14 קומות לנבו, עד 16 לטעות הגבוהה'
ROOT=os.getcwd()
for q in('s','m'): os.makedirs(q,exist_ok=True)
import bpy,math,sys,os,json,time,random
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view as w2c
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene; S.render.engine='CYCLES'; S.cycles.device='CPU'; S.cycles.samples=int(os.environ.get('SPP','28')); S.cycles.max_bounces=3
S.cycles.caustics_reflective=False; S.cycles.caustics_refractive=False; S.cycles.use_denoising=True; S.cycles.denoiser='OPENIMAGEDENOISE'
S.render.resolution_x=int(os.environ.get('RX','720')); S.render.resolution_y=S.render.resolution_x*16//9; S.render.use_persistent_data=True; S.render.image_settings.file_format='PNG'
S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'; S.frame_end=200
SP=3.3; BW=2.1; BD=2.1; FH=1.0
def mat(n,c,r=.5,em=0,ec=None,metal=0):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=metal
    b.inputs['Emission Color'].default_value=(*(ec or c),1); b.inputs['Emission Strength'].default_value=em; return m
CON=mat('con',(.05,.06,.10),.45); SLAB=mat('slab',(.16,.17,.24),.35); DARKW=mat('dw',(.02,.03,.06),.1); 
COL={'t':(.02,.75,.62),'o':(1,.33,.03),'y':(1,.62,.10),'p':(1,.10,.32),'w':(1,.78,.42)}
WM={k:mat('w'+k,c,.3,1.5,c) for k,c in COL.items()}
def box(n,c,s,m,col=None):
    x,y,z=[q/2 for q in s]; v=[(a*x,b*y,d*z) for a in(-1,1) for b in(-1,1) for d in(-1,1)]; f=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
    me=bpy.data.meshes.new(n); me.from_pydata(v,[],f); me.materials.append(m); o=bpy.data.objects.new(n,me); o.location=c; S.collection.objects.link(o); return o
def floor(i,k,w,tag):
    x=i*SP; z=k*FH; L=[box(tag,(x,0,z+.47),(BW-.12,BD-.12,.9),CON),box(tag,(x,0,z+.96),(BW,BD,.10),SLAB)]
    for a in(-1,0,1):
        L.append(box(tag,(x+a*.62,-BD/2+.05,z+.47),(.46,.05,.56),w)); 
    for a in(-.5,.5): L.append(box(tag,(x-BW/2+.05,a,z+.47),(.05,.46,.56),w)); L.append(box(tag,(x+BW/2-.05,a,z+.47),(.05,.46,.56),w))
    return L
# ground: wet dark street with thin notebook grid
m=mat('gr',(.03,.04,.075),.16); t=m.node_tree; N=t.nodes; K=t.links; tc=N.new('ShaderNodeTexCoord'); sx=N.new('ShaderNodeSeparateXYZ'); K.new(tc.outputs['Object'],sx.inputs[0]); outs=[]
for q in(0,1):
    d=N.new('ShaderNodeMath'); d.operation='DIVIDE'; d.inputs[1].default_value=SP/3; K.new(sx.outputs[q],d.inputs[0]); a=N.new('ShaderNodeMath'); a.operation='PINGPONG'; a.inputs[1].default_value=.5; K.new(d.outputs[0],a.inputs[0]); c=N.new('ShaderNodeMath'); c.operation='LESS_THAN'; c.inputs[1].default_value=.022; K.new(a.outputs[0],c.inputs[0]); outs.append(c.outputs[0])
mx=N.new('ShaderNodeMath'); mx.operation='MAXIMUM'; K.new(outs[0],mx.inputs[0]); K.new(outs[1],mx.inputs[1])
PG=N.new('ShaderNodeValue'); PG.outputs[0].default_value=1  # night amount
def mix(a,b,f):
    x=N.new('ShaderNodeMix'); x.data_type='RGBA'; 
    for i,v in((6,a),(7,b)):
        if isinstance(v,tuple): x.inputs[i].default_value=(*v,1)
        else: K.new(v,x.inputs[i])
    K.new(f,x.inputs[0]); return x.outputs[2]
day=mix((.80,.74,.62),(.33,.46,.60),mx.outputs[0]); nig=mix((.022,.03,.06),(.05,.16,.30),mx.outputs[0]); B=N['Principled BSDF']; K.new(mix(day,nig,PG.outputs[0]),B.inputs['Base Color'])
em=N.new('ShaderNodeMath'); em.operation='MULTIPLY'; K.new(mx.outputs[0],em.inputs[0]); K.new(PG.outputs[0],em.inputs[1]); e2=N.new('ShaderNodeMath'); e2.operation='MULTIPLY'; e2.inputs[1].default_value=.10; K.new(em.outputs[0],e2.inputs[0]); B.inputs['Emission Color'].default_value=(.1,.45,.9,1); K.new(e2.outputs[0],B.inputs['Emission Strength'])
g=box('ground',(2*SP,0,-.05),(200,200,.1),m); g.location=(0,0,-.05)
# sky
m=mat('sky',(0,0,0)); N=m.node_tree.nodes; e=N.new('ShaderNodeEmission'); im=N.new('ShaderNodeTexImage'); im.image=bpy.data.images.load(ROOT+'/sky.png'); m.node_tree.links.new(im.outputs[0],e.inputs[0]); m.node_tree.links.new(e.outputs[0],N['Material Output'].inputs[0]); SKY=e
bpy.ops.mesh.primitive_plane_add(size=1); w=bpy.context.object; w.scale=(90,90,1); w.rotation_euler=(math.radians(90),0,0); w.location=(2*SP,60,40); w.data.materials.append(m); w.visible_shadow=False
# foundations
for i in range(4): box('fd',(i*SP,0,.03),(BW+.25,BD+.25,.06),SLAB)
# far low skyline
random.seed(7); FAR=[]
fm=mat('far',(.03,.045,.09),.8); FW=mat('farw',(.9,.6,.3),.5,0,(1,.62,.25))
for q in range(34):
    x=-16+q*1.55+random.uniform(-.3,.3); h=random.uniform(1.2,3.6); y=random.uniform(17,24); FAR.append(box('fb',(x,y,h/2),(1.3,1.3,h),fm))
    for r in range(int(h/.55)):
        for a in(-.35,0,.35):
            if random.random()<.6: box('fw',(x+a,y-.67,.35+r*.55),(.17,.03,.24),FW)
# Nevo's tower: 14 floors, dark
NW=mat('nw',(.03,.04,.08),.15,0,COL['w'])
for k in range(HS[4]): floor(4,k,NW,'nt')
# Nevo silhouette with lantern
sil=mat('sil',(.02,.02,.035),.7); LAN=mat('lan',(1,.6,.2),.3,9,(1,.45,.08)); z0=HS[4]*FH+.02; X=4*SP
def rb(c,sz,ry=0,bv=.09):
    o=box('nv',c,sz,sil); o.rotation_euler=(0,math.radians(ry),0); m_=o.modifiers.new('b','BEVEL'); m_.width=bv; m_.segments=4
rb((X-.13,-.3,z0+.32),(.2,.22,.64)); rb((X+.13,-.3,z0+.32),(.2,.22,.64)); rb((X,-.3,z0+.92),(.54,.32,.72),0,.14); rb((X+.34,-.3,z0+.88),(.16,.18,.6),-10,.07); rb((X-.42,-.3,z0+1.36),(.16,.18,.68),-32,.07)
for r_,dx,dz in((.23,0,1.52),(.2,-.1,1.66),(.2,.1,1.67),(.19,0,1.73),(.16,.18,1.6)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r_,location=(X+dx,-.3,z0+dz)); bpy.context.object.data.materials.append(sil)
bpy.ops.mesh.primitive_uv_sphere_add(radius=.17,location=(X-.64,-.32,z0+1.78)); bpy.context.object.data.materials.append(LAN); LAMP=bpy.context.object
# lights: soft moon
def area(l,tg,e,s,c):
    A=bpy.data.lights.new('a','AREA'); A.energy=e; A.size=s; A.color=c; o=bpy.data.objects.new('a',A); o.location=l; o.rotation_euler=(Vector(tg)-Vector(l)).to_track_quat('-Z','Y').to_euler(); S.collection.objects.link(o); return A
MOON=area((-14,-18,26),(6,0,5),3800,6,(.45,.6,1)); SUN=area((22,-8,20),(4,0,0),0,4,(1,.75,.45))
W=bpy.data.worlds.new('w'); S.world=W; W.use_nodes=True; BG=W.node_tree.nodes['Background']; BG.inputs[0].default_value=(.05,.08,.17,1); BG.inputs[1].default_value=.35
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('c')); S.collection.objects.link(cam); S.camera=cam; cam.data.lens=62; cam.data.clip_end=300
T1=Vector((2*SP,0,10.2)); P1=Vector((2*SP-3.2,-53,8.2))
def setc(p,t): cam.location=p; cam.rotation_euler=(t-p).to_track_quat('-Z','Y').to_euler()
setc(P1,T1)
def ren(p): S.render.filepath=p; bpy.ops.render.render(write_still=True)
def grp(k): return 't' if k<b0 else ('o' if ((k-b0)//m0)%2==0 else 'y')
mode=sys.argv[1]; out=ROOT+'/s/'
if mode=='move':
    # page -> city camera move, 84 frames
    P0=Vector((2*SP,-7,15)); T0=Vector((2*SP,-1,0)); tw=[o for o in S.objects if o.name.startswith(('nt','nv','fb','fw','fd','Sphere'))]; base={o.name:(o.location.z,o.scale.z) for o in tw}
    for f in range(84):
        p=fROOT+'/m/{f:03d}.png'
        if os.path.exists(p): continue
        u=f/83; e=u*u*(3-2*u); setc(P0.lerp(P1,e**1.25),T0.lerp(T1,e)); n=min(1,max(0,(u-.05)/.5)); PG.outputs[0].default_value=n; SUN.energy=9000*(1-n)**2; MOON.energy=3800*n; BG.inputs[1].default_value=.35+.45*(1-n); SKY.inputs[1].default_value=n
        g=min(1,max(0,(u-.28)/.6)); g=max(.001,g*g*(3-2*g))
        for o in tw: z,s=base[o.name]; o.location.z=z*g; o.scale.z=s*g
        ren(p)
    sys.exit()
bpy.context.view_layer.update()
pr=lambda v:[round(w2c(S,cam,Vector(v)).x*720,1),round((1-w2c(S,cam,Vector(v)).y)*1280,1)]
J={'roof':{f'{i},{k}':pr((i*SP,-BD/2,k*FH+.02)) for i in range(5) for k in range(0,26)},'base':[pr((i*SP,-BD/2-.6,0)) for i in range(5)],'box':[[pr((i*SP-BW/2,-BD/2,0)),pr((i*SP+BW/2,-BD/2,0))] for i in range(5)],'lamp':pr(LAMP.location),'x5':[pr((5*SP,-BD/2,k)) for k in range(0,34)]}
json.dump(J,open(ROOT+'/pts.json','w'))
t0=time.time()
def st(n):
    if not os.path.exists(out+n+'.png') or os.environ.get('FORCE'): ren(out+n+'.png')
if mode=='test':
    for i,h in enumerate(HS[:4]):
        for k in range(h): floor(i,k,WM[grp(k)],'b')
    ren(ROOT+'/test.png'); print('T',time.time()-t0); sys.exit()
st('base'); 
for i,h in enumerate(HS[:3]):
    for k in range(h): floor(i,k,WM[grp(k)],'b'); st(f'{i}_{k+1}')
top=[]
for k in range(HS[3]): top+=floor(3,k,WM[grp(k)],'b4'); st(f'3_{k+1}')
NW.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=2.2; FW.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=3.5; st('fin')
NW.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=0; FW.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=0
for o in top: bpy.data.objects.remove(o)
for k in range(HS[2]): floor(3,k,WM[grp(k)],'b4')
for k in range(HS[2],HI): floor(3,k,WM['p'],'b4'); st(f'w_{k+1}')
print('DONE',time.time()-t0)
