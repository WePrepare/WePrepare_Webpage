# The interview room, in Blender. Run tools/room_assets.py once first, then for each light:
#   blender -b --factory-startup -P tools/room_scene.py -- light "door:7680:4320:24,seat:5120:2880:28,paper:5120:2880:28,panel:5120:2880:28" <output folder>/
#   blender -b --factory-startup -P tools/room_scene.py -- dark  "door:7680:4320:24,seat:5120:2880:28,paper:5120:2880:28,panel:5120:2880:28" <output folder>/
# then: python tools/stills.py <output folder> <app captures folder>
# The seat shot's lens (21.4 mm) is chosen so that it matches the door shot zoomed 2.2 times, which hides the dissolve.
import bpy, sys, math, os
from mathutils import Vector
a=sys.argv[sys.argv.index("--")+1:]; THEME,JOBS,OUT=a[0],[j.split(":") for j in a[1].split(",")],a[2]; W,H=int(JOBS[0][1]),int(JOBS[0][2])
B=os.path.join(os.path.dirname(os.path.abspath(__file__)),"room","").replace("\\","/")
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
TEX=B+("tex4k/" if os.path.isdir(B+"tex4k") else "tex/"); M4=B+"models4k/"
S=bpy.context.scene; C=S.collection
def mat(name,col=(.8,.8,.8),rough=.5,metal=0,tex=None,scale=1,tint=None,bump=.3,trans=0,emit=None,strength=0,ior=1.45,coat=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; n,l=m.node_tree.nodes,m.node_tree.links; p=n["Principled BSDF"]
    p.inputs["Base Color"].default_value=(*col,1); p.inputs["Roughness"].default_value=rough; p.inputs["Metallic"].default_value=metal; p.inputs["IOR"].default_value=ior
    if trans: p.inputs["Transmission Weight"].default_value=trans
    if coat: p.inputs["Coat Weight"].default_value=coat; p.inputs["Coat Roughness"].default_value=.15
    if emit: p.inputs["Emission Color"].default_value=(*emit,1); p.inputs["Emission Strength"].default_value=strength
    if tex:
        co=n.new("ShaderNodeTexCoord"); mp=n.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value=(scale,)*3; l.new(co.outputs["Object"],mp.inputs[0])
        def im(f,cs):
            t=n.new("ShaderNodeTexImage"); t.image=bpy.data.images.load(TEX+tex+"/"+f+".jpg",check_existing=True); t.image.colorspace_settings.name=cs; t.projection="BOX"; t.projection_blend=.15; l.new(mp.outputs[0],t.inputs[0]); return t
        d=im("Diffuse","sRGB"); out=d.outputs[0]
        if tint:
            mx=n.new("ShaderNodeMix"); mx.data_type="RGBA"; mx.blend_type="MULTIPLY"; mx.inputs["Factor"].default_value=1; l.new(out,mx.inputs[6]); mx.inputs[7].default_value=(*tint,1); out=mx.outputs[2]
        l.new(out,p.inputs["Base Color"])
        if os.path.exists(TEX+tex+"/Rough.jpg"):
            r=im("Rough","Non-Color"); mr=n.new("ShaderNodeMapRange"); mr.inputs[3].default_value=max(0,rough-.25); mr.inputs[4].default_value=min(1,rough+.25); l.new(r.outputs[0],mr.inputs[0]); l.new(mr.outputs[0],p.inputs["Roughness"])
        if os.path.exists(TEX+tex+"/Displacement.jpg"):
            h=im("Displacement","Non-Color"); b=n.new("ShaderNodeBump"); b.inputs["Strength"].default_value=bump; b.inputs["Distance"].default_value=.01; l.new(h.outputs[0],b.inputs["Height"]); l.new(b.outputs[0],p.inputs["Normal"])
    return m
def box(name,x0,x1,y0,y1,z0,z1,m,bevel=0):
    v=[(x,y,z) for x in(x0,x1) for y in(y0,y1) for z in(z0,z1)]; f=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
    me=bpy.data.meshes.new(name); me.from_pydata(v,[],f); me.update(); o=bpy.data.objects.new(name,me); o.data.materials.append(m); C.objects.link(o)
    if bevel: b=o.modifiers.new("b","BEVEL"); b.width=bevel; b.segments=3
    return o
def load(mod,name=None):
    with bpy.data.libraries.load((M4 if os.path.exists(M4+mod) else B+"models/")+f"{mod}/{mod}.blend",link=False) as (s,d): d.objects=[x for x in s.objects if name is None or x==name]
    os_=[o for o in d.objects if o and o.type=="MESH"]
    for im in bpy.data.images:
        if im.filepath.startswith("//"):
            p=(M4 if os.path.exists(M4+mod) else B+"models/")+f"{mod}/"+im.filepath[2:].replace("\\","/")
            if os.path.exists(p): im.filepath=p
    return os_
def put(o,loc,rot=0,scale=(1,1,1)):
    n=o.copy(); n.location=loc; n.rotation_euler=(0,0,math.radians(rot)); n.scale=scale; C.objects.link(n); return n
GREEN=(.030,.088,.066); LOW=(.024,.070,.053)
wall=mat("wall",tex="painted_plaster_wall",scale=.45,rough=.62,tint=(.055,.150,.115),bump=.25); pan=mat("panel",LOW,rough=.36); floor=mat("floor",tex="herringbone_parquet",scale=.42,rough=.36,tint=(.62,.50,.40),bump=.25,coat=.15)
ceil=mat("ceil",(.42,.42,.38),rough=.9); frame=mat("frame",(.035,.05,.043),rough=.35); brass=mat("brass",(.62,.42,.18),rough=.28,metal=1); black=mat("blk",(.015,.018,.016),rough=.4)
X0,X1,Y0,Y1,Z=-3.9,4.0,-7.0,3.5,3.45
box("floor",X0,X1,Y0,Y1,-.1,0,floor); box("ceil",X0,X1,Y0,Y1,Z,Z+.1,ceil); box("back",X0,X1,Y1,Y1+.15,0,Z,wall); box("left",X0-.15,X0,Y0,Y1,0,Z,wall); box("front",X0,X1,Y0-.15,Y0,0,Z,wall)
# wainscot: rail, skirting and raised panels on the back and left walls
def wains(axis,c,s,a0,a1,n):
    def b(u0,u1,z0,z1,d):
        if axis=="y": box("w",u0,u1,c-d,c,z0,z1,pan,.006)
        else: box("w",c,c+d,u0,u1,z0,z1,pan,.006)
    b(a0,a1,0,1.08,.018); b(a0,a1,0,.16,.04); b(a0,a1,1.06,1.12,.05); w=(a1-a0)/n
    for i in range(n):
        u=a0+i*w; g=.11
        for (p0,p1,q0,q1) in((u+g,u+w-g,.28,.31),(u+g,u+w-g,.93,.96),(u+g,u+g+.03,.28,.96),(u+w-g-.03,u+w-g,.28,.96)): b(p0,p1,q0,q1,.034)
wains("y",Y1,0,X0,X1,8); wains("x",X0,0,Y0,Y1,10)
# right wall with three tall windows
wins=[(-3.5,-1.9),(-.9,.7),(1.55,3.15)]; z0,z1=.62,3.02; edge=[Y0]+[v for w in wins for v in w]+[Y1]
for i in range(0,len(edge),2): box("rw",X1,X1+.3,edge[i],edge[i+1],0,Z,wall)
for (u0,u1) in wins:
    box("rw",X1,X1+.3,u0,u1,0,z0,wall); box("rw",X1,X1+.3,u0,u1,z1,Z,wall); box("sill",X1-.08,X1+.3,u0-.06,u1+.06,z0-.05,z0,frame,.008)
    for (p0,p1,q0,q1) in((u0,u0+.06,z0,z1),(u1-.06,u1,z0,z1),(u0,u1,z0,z0+.06),(u0,u1,z1-.06,z1),((u0+u1)/2-.02,(u0+u1)/2+.02,z0,z1),(u0,u1,z0+.8,z0+.835),(u0,u1,z0+1.6,z0+1.635)): box("fr",X1+.12,X1+.17,p0,p1,q0,q1,frame,.004)
    for (p0,p1,q0,q1) in((u0-.1,u0,z0-.05,z1+.1),(u1,u1+.1,z0-.05,z1+.1),(u0-.1,u1+.1,z1,z1+.1)): box("arch",X1-.03,X1,p0,p1,q0,q1,pan,.006)
# table and chairs
t=load("WoodenTable_01")[0]; put(t,(0,0,0),0,(1.72,1.42,1.37)); TOP=.7552
ch=load("dining_chair_02")[0]
for x,r in((-.98,3),(0,0),(.98,-4)): put(ch,(x,.98,0),PANEL_ROT:=0+r,(1.06,)*3)
me=load("painted_wooden_chair_01")[0]; mine=put(me,(.06,-1.32,0),180-9,(1,1,1))
wood=mat("mychair",tex="dark_wood",scale=1.4,rough=.42,tint=(.36,.30,.25),bump=.15); mine.data=mine.data.copy(); mine.data.materials.clear(); mine.data.materials.append(wood)
# on the table
paper=mat("paper",(.86,.85,.80),rough=.8); ink=mat("ink",(.02,.035,.03),rough=.6); water=mat("water",(.97,1,.99),rough=0,trans=1,ior=1.18)
glass=bpy.data.materials.new("glass"); glass.use_nodes=True; n,l=glass.node_tree.nodes,glass.node_tree.links; n.clear(); o_=n.new("ShaderNodeOutputMaterial"); mx=n.new("ShaderNodeMixShader"); tr=n.new("ShaderNodeBsdfTransparent"); gl=n.new("ShaderNodeBsdfGlossy"); gl.inputs["Roughness"].default_value=.02; lw=n.new("ShaderNodeLayerWeight"); lw.inputs[0].default_value=.22; l.new(lw.outputs["Fresnel"],mx.inputs[0]); l.new(tr.outputs[0],mx.inputs[1]); l.new(gl.outputs[0],mx.inputs[2]); l.new(mx.outputs[0],o_.inputs[0])
fnt=bpy.data.fonts.load(B+"card.ttf")
for x,nm in((-.98,"Dr. Narayan"),(0,"Professor Murthy"),(.98,"Farah")):
    w,h,d=.25,.092,.035; y=.17; me_=bpy.data.meshes.new("tent"); me_.from_pydata([(-w/2,-d,0),(w/2,-d,0),(w/2,0,h),(-w/2,0,h),(w/2,d,0),(-w/2,d,0)],[],[(0,1,2,3),(3,2,4,5)]); o=bpy.data.objects.new("tent",me_); o.location=(x,y,TOP+.001); o.rotation_euler=(0,0,math.radians(x*-4)); me_.materials.append(paper); C.objects.link(o); s=o.modifiers.new("s","SOLIDIFY"); s.thickness=.0012
    cu=bpy.data.curves.new("n","FONT"); cu.body=nm; cu.font=fnt; cu.size=.031; cu.align_x="CENTER"; cu.align_y="CENTER"; tx=bpy.data.objects.new("n",cu); cu.materials.append(ink); ang=math.atan2(h,d); tx.parent=o; tx.visible_shadow=False; tx.location=(0,-d/2-.003,h/2); tx.rotation_euler=(ang,0,0); C.objects.link(tx)
def cup(x,y,r=.033,h=.105):
    for nm,m,rr,zz0,zz1 in(("g",glass,r,0,h),("w",water,r-.004,.008,h*.62)):
        bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=rr,depth=zz1-zz0,location=(x,y,TOP+(zz0+zz1)/2)); o=bpy.context.object; o.data.materials.append(m)
        for p in o.data.polygons: p.use_smooth=len(p.vertices)==4
        if nm=="g":
            import bmesh; bm=bmesh.new(); bm.from_mesh(o.data); bm.faces.ensure_lookup_table(); top=max(bm.faces,key=lambda f:f.calc_center_median().z); bm.faces.remove(top); bm.to_mesh(o.data); bm.free()
nb=load("binder_notebook","binder_notebook_closed")[0]; put(nb,(-1.05,.30,TOP),92); put(nb,(.92,.31,TOP),86); nb2=load("binder_notebook","binder_notebook")[0]; put(nb2,(-.06,.33,TOP),180)
sheet=box("sheet",-.1485,.1485,-.105,.105,0,.0008,paper); sheet.location=(0,-.29,TOP+.0006)
pen=load("stationery_supplies","stationery_supplies_pen_fancy")[0]; p=put(pen,(.185,-.28,TOP+.006),80)
ck=load("wall_clock"); 
for o in ck: q=put(o,(2.15,Y1-.03,2.50),0,(1.1,)*3)
# pendant over the table
bpy.ops.mesh.primitive_cone_add(vertices=96,radius1=.30,radius2=.05,depth=.22,location=(0,.12,1.98),end_fill_type="NOTHING"); sh=bpy.context.object; sh.data.materials.append(mat("shade",(.02,.055,.042),rough=.3)); [setattr(f,"use_smooth",True) for f in sh.data.polygons]; sd=sh.modifiers.new("s","SOLIDIFY"); sd.thickness=.004
bpy.ops.mesh.primitive_cylinder_add(radius=.004,depth=Z-2.09,location=(0,.12,(Z+2.09)/2)); bpy.context.object.data.materials.append(black)
bpy.ops.mesh.primitive_cylinder_add(radius=.035,depth=.07,location=(0,.12,2.12)); bpy.context.object.data.materials.append(brass)
night=THEME=="dark"
bpy.ops.mesh.primitive_cone_add(vertices=96,radius1=.292,radius2=.045,depth=.21,location=(0,.12,1.979),end_fill_type="NOTHING"); ins=bpy.context.object; ins.data.materials.append(mat("inner",(.85,.80,.70),rough=.5,emit=(1,.60,.28),strength=1.6 if night else 0)); [setattr(f,"use_smooth",True) for f in ins.data.polygons]
# the way in, behind you: a door with brass
box("door",-1.55,-.60,Y0,Y0+.05,0,2.15,pan,.006); box("dl",-1.66,-1.55,Y0,Y0+.07,0,2.26,frame,.006); box("dr",-.60,-.49,Y0,Y0+.07,0,2.26,frame,.006); box("dt",-1.66,-.49,Y0,Y0+.07,2.15,2.26,frame,.006); box("handle",-.72,-.69,Y0+.05,Y0+.12,1.0,1.03,brass,.005); box("handle2",-.84,-.69,Y0+.10,Y0+.12,1.0,1.025,brass,.005)
for q0,q1 in((.25,.95),(1.10,1.95)):
    for (p0,p1,z_0,z_1) in((-1.42,-.73,q0,q0+.03),(-1.42,-.73,q1-.03,q1),(-1.42,-1.39,q0,q1),(-.76,-.73,q0,q1)): box("dm",p0,p1,Y0+.05,Y0+.066,z_0,z_1,pan,.004)
bpy.ops.mesh.primitive_uv_sphere_add(radius=.045,location=(0,.12,1.965)); bulb=bpy.context.object; bulb.data.materials.append(mat("bulb",(1,1,1),emit=(1,.62,.30),strength=140 if night else 0))
# light
wd=bpy.data.worlds.new("w"); S.world=wd; wd.use_nodes=True; n,l=wd.node_tree.nodes,wd.node_tree.links; bg=n["Background"]; e=n.new("ShaderNodeTexEnvironment"); tc=n.new("ShaderNodeTexCoord"); mp=n.new("ShaderNodeMapping"); l.new(tc.outputs["Generated"],mp.inputs[0]); l.new(mp.outputs[0],e.inputs[0]); l.new(e.outputs[0],bg.inputs[0])
def lamp(kind,loc,en,col,size=.1,rot=None,**k):
    d=bpy.data.lights.new("l",kind); d.energy=en; d.color=col
    for a_,v in k.items(): setattr(d,a_,v)
    if kind=="AREA": d.size=size
    if kind in("POINT","SPOT"): d.shadow_soft_size=size
    o=bpy.data.objects.new("l",d); o.location=loc; C.objects.link(o)
    if rot: o.rotation_euler=rot
    return o
if night:
    l.remove(bg.inputs[0].links[0]); bg.inputs[0].default_value=(.022,.060,.125,1); bg.inputs[1].default_value=.62
    lamp("SPOT",(0,.12,1.93),400,(1,.66,.38),.05,(0,0,0),spot_size=math.radians(150),spot_blend=.8); lamp("POINT",(0,.12,1.9),16,(1,.66,.38),.05); lamp("AREA",(-1.2,-5.2,3.2),26,(.50,.72,.86),3.5)
    for (u0,u1) in wins: o=lamp("AREA",(X1+.6,(u0+u1)/2,1.9),11,(.34,.52,1),1.6); o.rotation_euler=(0,math.radians(90),0)
else:
    e.image=bpy.data.images.load(B+"hdri/kiara_1_dawn.hdr"); bg.inputs[1].default_value=6.5; mp.inputs["Rotation"].default_value=(0,0,math.radians(120))
    s=lamp("SUN",(8,0,4),13,(1,.83,.62)); s.data.angle=math.radians(1.2); d=Vector((-1,.34,-.46)); s.rotation_euler=d.to_track_quat("-Z","Y").to_euler()
    lamp("AREA",(-1,-5.5,3.3),60,(1,.96,.90),4); lamp("AREA",(.2,-.5,3.3),26,(1,.95,.86),1.2)
    for (u0,u1) in wins: o=lamp("AREA",(X1+.5,(u0+u1)/2,1.9),150,(.86,.94,1),1.7); o.rotation_euler=(0,math.radians(90),0)
# camera: in from the door, over the chair, down to the paper
cd=bpy.data.cameras.new("c"); cam=bpy.data.objects.new("c",cd); C.objects.link(cam); S.camera=cam
K=[(0,(-1.0,-5.75,1.50),(-.28,.5,1.36),29),(.42,(-.12,-2.9,1.42),(.10,.6,.98),29),(.70,(0,-1.10,1.27),(0,1.0,.90),27),(1,(0,-.305,1.175),(0,-.29,.755),35)]
def ease(u): return u*u*(3-2*u)
def at(t):
    for (t0,p0,q0,f0),(t1,p1,q1,f1) in zip(K,K[1:]):
        if t<=t1: u=ease((t-t0)/(t1-t0)); return Vector(p0).lerp(Vector(p1),u),Vector(q0).lerp(Vector(q1),u),f0+(f1-f0)*u
R=S.render; R.engine="CYCLES"; R.resolution_x,R.resolution_y=W,H; R.resolution_percentage=100; cy=S.cycles; cy.samples=16; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.06; cy.use_denoising=True; cy.max_bounces=14; cy.diffuse_bounces=4; cy.transmission_bounces=14; cy.transparent_max_bounces=14; cy.sample_clamp_indirect=6; cy.caustics_reflective=False; cy.caustics_refractive=False; R.use_persistent_data=True
S.view_settings.view_transform="AgX"; S.view_settings.look="AgX - Base Contrast"; S.view_settings.exposure=.55 if not night else .75
R.image_settings.file_format="JPEG"; R.image_settings.quality=95
import time
SHOTS={  # camera, target, lens, focus point, f-stop
 "door":((0,-5.95,1.48),(0,.45,1.05),30,(0,.2,.85),5.6),
 "seat":((0,-1.10,1.27),(0,1.0,.90),21.4,(0,.6,.85),4),
 "paper":((0,-.305,1.175),(0,-.29,.755),35,(0,-.29,.755),5),
 "panel":((.95,3.1,1.62),(-.35,-2.2,.78),30,(0,-1.3,.8),3.2),
}
cy.use_auto_tile=True; cy.tile_size=2048
R.image_settings.file_format="PNG"; R.image_settings.color_depth="8"; R.image_settings.compression=30
for name,w,h,spp in JOBS:
    (p,q,f,fp,fs)=SHOTS[name]; p,q=Vector(p),Vector(q); cam.location=p; cam.rotation_euler=(q-p).to_track_quat("-Z","Y").to_euler(); cd.lens=f
    cd.dof.use_dof=True; cd.dof.focus_distance=(Vector(fp)-p).length; cd.dof.aperture_fstop=fs
    S.view_settings.exposure=(.55 if not night else .75)+(.6 if (name=="paper" and not night) else 0)
    R.resolution_x,R.resolution_y=int(w),int(h); cy.samples=int(spp); R.filepath=f"{OUT}{name}_{THEME}.png"
    s0=time.time(); bpy.ops.render.render(write_still=True); print("@@",THEME,name,w,h,spp,round(time.time()-s0,1),"s",flush=True)
