import bpy,math,random,sys
from mathutils import Vector
SC=float(sys.argv[1]); SMP=int(sys.argv[2]); random.seed(5); bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene
def mat(n,col,metal=0,rough=.4,coat=0,trans=0):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=[x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'][0]; I=b.inputs; I['Base Color'].default_value=(*col,1); I['Metallic'].default_value=metal; I['Roughness'].default_value=rough; I['Coat Weight'].default_value=coat; I['Transmission Weight'].default_value=trans; return m
GOLD=mat('g',(1,.62,.20),1,.17); PORC=mat('p',(.93,.91,.88),0,.12,1); COF=mat('c',(.045,.016,.006),0,.08,.6); LEA=mat('l',(.010,.024,.085),0,.42,.25); PAGE=mat('pg',(1,.66,.28),1,.33); GLASS=mat('gl',(1,1,1),0,.0,0,1); CREMA=mat('cr',(.28,.11,.035),0,.25,.4)
M=mat('marble',(.006,.016,.060),0,.27,.0); nt=M.node_tree; N=nt.nodes; L=nt.links; B=[x for x in N if x.type=='BSDF_PRINCIPLED'][0]; out=[x for x in N if x.type=='OUTPUT_MATERIAL'][0]
tc=N.new('ShaderNodeTexCoord')
def noise(sc,det,dis,loc):
    mp=N.new('ShaderNodeMapping'); mp.inputs['Location'].default_value=loc; mp.inputs['Rotation'].default_value=(0,0,.7); mp.inputs['Scale'].default_value=(1,.55,1); L.new(tc.outputs['Object'],mp.inputs[0]); n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=sc; n.inputs['Detail'].default_value=det; n.inputs['Distortion'].default_value=dis; n.inputs['Roughness'].default_value=.55; L.new(mp.outputs[0],n.inputs['Vector']); return n.outputs[0]
def vein(o,w,soft):
    a=N.new('ShaderNodeMath'); a.operation='SUBTRACT'; a.inputs[1].default_value=.5; L.new(o,a.inputs[0]); c=N.new('ShaderNodeMath'); c.operation='ABSOLUTE'; L.new(a.outputs[0],c.inputs[0]); r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=w; r.color_ramp.elements[0].color=(1,1,1,1); r.color_ramp.elements[1].position=w+soft; r.color_ramp.elements[1].color=(0,0,0,1); L.new(c.outputs[0],r.inputs[0]); return r.outputs[0]
v1=vein(noise(.17,7,1.1,(3,1,0)),.0012,.0022); v2=vein(noise(.22,9,1.6,(9,4,2)),.0,.05)
br=N.new('ShaderNodeMix'); br.data_type='RGBA'; ci=[s for s in br.inputs if s.type=='RGBA']; ci[0].default_value=(.0035,.010,.042,1); ci[1].default_value=(.013,.032,.105,1); L.new(v2,br.inputs[0]); L.new([s for s in br.outputs if s.type=='RGBA'][0],B.inputs['Base Color'])
g2=N.new('ShaderNodeBsdfPrincipled'); g2.inputs['Base Color'].default_value=(1,.6,.2,1); g2.inputs['Metallic'].default_value=1; g2.inputs['Roughness'].default_value=.25
mx=N.new('ShaderNodeMixShader'); L.new(v1,mx.inputs[0]); L.new(B.outputs[0],mx.inputs[1]); L.new(g2.outputs[0],mx.inputs[2]); L.new(mx.outputs[0],out.inputs[0])
bpy.ops.mesh.primitive_plane_add(size=40); bpy.context.object.data.materials.append(M)
def lathe(pr,m,loc,n=96,rot=(0,0,0)):
    v=[];f=[];k=len(pr)
    for i in range(n):
        a=2*math.pi*i/n
        for r,z in pr: v.append((r*math.cos(a),r*math.sin(a),z))
    for i in range(n):
        for j in range(k-1): a,b=i*k+j,((i+1)%n)*k+j; f.append((a,b,b+1,a+1))
    me=bpy.data.meshes.new('m'); me.from_pydata(v,[],f); me.materials.append(m); o=bpy.data.objects.new('o',me); S.collection.objects.link(o); o.location=loc; o.rotation_euler=rot
    for p in me.polygons: p.use_smooth=True
    return o
def tube(pts,r,m,cyc=False):
    c=bpy.data.curves.new('t','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=6; s=c.splines.new('NURBS'); s.points.add(len(pts)-1); s.use_endpoint_u=not cyc; s.use_cyclic_u=cyc; s.order_u=4
    for q,p in zip(s.points,pts): q.co=(*p,1)
    c.materials.append(m); o=bpy.data.objects.new('t',c); S.collection.objects.link(o); return o
def ring(x,y,z,R,r,m=GOLD): bpy.ops.mesh.primitive_torus_add(location=(x,y,z),major_radius=R,minor_radius=r,major_segments=96,minor_segments=20); o=bpy.context.object; o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
# coffee
cx,cy=-2.75,4.0
lathe([(0,.10),(.9,.10),(1.05,.13),(1.55,.24),(1.92,.36),(1.95,.40),(1.90,.42),(1.5,.31),(1.0,.20),(0,.18)],PORC,(cx,cy,0)); ring(cx,cy,.40,1.93,.028)
lathe([(0,.2),(.62,.2),(.70,.26),(.98,.75),(1.13,1.25),(1.17,1.42),(1.13,1.45),(1.08,1.40),(1.03,1.22),(.9,.8),(0,.5)],PORC,(cx,cy,0)); ring(cx,cy,1.44,1.15,.026)
lathe([(0,1.21),(.88,1.21),(1.05,1.215)],COF,(cx,cy,0)); lathe([(.90,1.214),(1.0,1.222),(1.045,1.216)],CREMA,(cx,cy,0))
tube([(cx+1.02,cy-.45,1.15),(cx+1.45,cy-.80,1.2),(cx+1.72,cy-1.0,.95),(cx+1.55,cy-.95,.6),(cx+1.0,cy-.5,.62)],.095,PORC)
tube([(cx-1.55,cy-1.25,.47),(cx-.9,cy-1.55,.46),(cx-.2,cy-1.62,.44),(cx+.2,cy-1.58,.44)],.05,GOLD); o=lathe([(0,.05),(.12,.05),(.2,.07),(.24,.1)],GOLD,(cx+.42,cy-1.52,.40)); o.scale=(1.5,.95,1)
# book
def box(x,y,z,sx,sy,sz,rz,m,bv=.05):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z)); o=bpy.context.object; o.scale=(sx,sy,sz); o.rotation_euler=(0,0,rz); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); a=o.modifiers.new('b','BEVEL'); a.width=bv; a.segments=4; o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
bx,by,rz=3.3,-4.55,.30
def loc(u,v): return bx+u*math.cos(rz)-v*math.sin(rz),by+u*math.sin(rz)+v*math.cos(rz)
box(bx,by,.10,3.9,5.3,.12,rz,LEA); box(*loc(.03,0),.42,3.72,5.1,.55,rz,PAGE,.02); box(bx,by,.76,3.9,5.3,.12,rz,LEA)
for q in(1.70,1.58):
    P=[loc(a*q,b*(q+.72)) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))]
    for i in range(4): tube([(*P[i],.825),(*[(P[i][k]+P[(i+1)%4][k])/2 for k in(0,1)],.825),(*P[(i+1)%4],.825)],.018 if q>1.6 else .010,GOLD)
def letter(ch,x,y,z,s,rz,ex=.13):
    c=bpy.data.curves.new(ch,'FONT'); c.body=ch; c.font=bpy.data.fonts.load('/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf'); c.extrude=ex; c.bevel_depth=.032; c.bevel_resolution=4; c.align_x='CENTER'; c.align_y='CENTER'; c.materials.append(GOLD); o=bpy.data.objects.new(ch,c); S.collection.objects.link(o); o.location=(x,y,z); o.rotation_euler=(0,0,rz); o.scale=(s,)*3
letter('A',-3.15,-2.75,.17,1.75,.14); letter('B',-1.95,-3.55,.17,1.6,-.12); letter('C',-.75,-2.95,.17,1.6,.10); letter('EZ',*loc(0,.1),.86,1.5,rz,.05)
# pen
def pen(x,y,a):
    o=lathe([(0,0),(.05,.02),(.13,.5),(.15,.62),(.17,.75),(.17,2.3),(.19,2.32),(.19,2.42),(.17,2.44),(.175,4.0),(.13,4.12),(0,4.14)],LEA,(x,y,.2),48,(math.pi/2,0,a)); 
    for z0,z1 in((.0,.62),(2.28,2.46),(3.98,4.15)): 
        pr=[(0,0),(.055,.02),(.135,.5),(.158,.63)] if z0==0 else [(.186,z0),(.20,z0+.02),(.20,z1-.03),(.12,z1)]; lathe(pr,GOLD,(x,y,.2),48,(math.pi/2,0,a))
    d=(math.sin(a),-math.cos(a)); tube([(x+d[0]*3.95,y+d[1]*3.95,.40),(x+d[0]*3.3,y+d[1]*3.3,.42),(x+d[0]*2.65,y+d[1]*2.65,.40)],.035,GOLD)
pen(-3.75,-6.05,2.05)
# glasses
gx,gy=2.5,4.75
for s in(-1,1):
    ring(gx+s*.98,gy+s*.22,.30,.80,.045); lathe([(0,.30),(.79,.30)],GLASS,(gx+s*.98,gy+s*.22,0))
tube([(gx-.24,gy+.12,.32),(gx-.08,gy+.30,.38),(gx+.10,gy+.34,.38),(gx+.24,gy+.28,.32)],.045,GOLD)
tube([(gx-1.76,gy-.10,.30),(gx-1.5,gy+.75,.22),(gx-.7,gy+1.75,.12),(gx+.4,gy+2.1,.10)],.04,GOLD); tube([(gx+1.76,gy+.48,.30),(gx+1.3,gy+1.2,.24),(gx+.4,gy+1.75,.20),(gx-.8,gy+1.7,.16)],.04,GOLD)
def area(loc,sz,e,col):
    l=bpy.data.lights.new('l','AREA'); l.energy=e; l.size=sz; l.color=col; o=bpy.data.objects.new('l',l); S.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector((0,0,0))-Vector(loc)).to_track_quat('-Z','Y').to_euler()
area((-7.5,8,6.5),4,1400,(1,.86,.68)); area((8,1,8),5,420,(.72,.84,1)); area((-3,-10,5),3,520,(1,.78,.6))
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.10,.13,.20,1); w.node_tree.nodes['Background'].inputs[1].default_value=.55
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); S.collection.objects.link(co); S.camera=co; cam.lens=70; cam.sensor_fit='VERTICAL'; cam.sensor_height=36; co.location=(0,0,13.4/2/math.tan(math.atan(18/70)))
S.render.engine='CYCLES'; S.cycles.samples=SMP; S.cycles.use_denoising=True; S.cycles.max_bounces=8; S.render.resolution_x=int(1240*SC); S.render.resolution_y=int(1754*SC); S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'; S.view_settings.exposure=.6
S.render.filepath='/home/claude/b2/cover.png'; bpy.ops.render.render(write_still=True)
