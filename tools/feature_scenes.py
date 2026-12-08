# The feature pictures, in Blender: one still life for each thing WePrepare does, in morning sun and by lamp light.
# Run tools/feature_assets.py and tools/feature_prints.py once first. Then:
#   blender -b --factory-startup -P tools/feature_scenes.py -- <scenes or all> <light,dark> <width> <samples> <output folder>/ [cpu]
#   ... -- all light,dark 3840 64 f:/renders/ share          and at the same time, in a second window, the same with "cpu share" at the end
#
# Every picture says one thing with one group of objects on one colour, and the words in it can be read. The colour is the
# same one the page turns to when the picture arrives (src/data/features.mjs), so change both together.
import bpy, sys, math, os, time, random, json
from mathutils import Vector, Matrix
a=sys.argv[sys.argv.index("--")+1:]; NAMES,THEMES,WIDTH,SAMPLES,OUT=a[0].split(","),a[1].split(","),int(a[2]),int(a[3]),a[4]; CPU="cpu" in a[5:]
OUT=os.path.abspath(OUT).replace("\\","/")+("/" if OUT.endswith("/") else "")
B=os.path.join(os.path.dirname(os.path.abspath(__file__)),"objects","").replace("\\","/")

def lin(h): h=h.lstrip("#"); return tuple(((c/12.92) if c<=.04045 else ((c+.055)/1.055)**2.4) for c in (int(h[i:i+2],16)/255 for i in(0,2,4)))
def link(o): bpy.context.scene.collection.objects.link(o); return o

# ------------------------------------------------------------------ materials
def mat(name,col=(.8,.8,.8),rough=.5,metal=0,coat=0,emit=None,strength=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; p=m.node_tree.nodes["Principled BSDF"]; p.inputs["Base Color"].default_value=(*(lin(col) if isinstance(col,str) else col),1); p.inputs["Roughness"].default_value=rough; p.inputs["Metallic"].default_value=metal
    if coat: p.inputs["Coat Weight"].default_value=coat; p.inputs["Coat Roughness"].default_value=.12
    if emit: p.inputs["Emission Color"].default_value=(*emit,1); p.inputs["Emission Strength"].default_value=strength
    return m
def cloth(tex,col,size=.6,bump=.5,rough=.9,sheen=.35,vary=.55):
    """A woven ground in any colour: the fabric gives the light and dark of the threads, `col` the colour."""
    m=bpy.data.materials.new("cloth"); m.use_nodes=True; n,l=m.node_tree.nodes,m.node_tree.links; p=n["Principled BSDF"]; p.inputs["Roughness"].default_value=rough; p.inputs["Sheen Weight"].default_value=sheen; p.inputs["Sheen Roughness"].default_value=.4; p.inputs["Sheen Tint"].default_value=(*lin(col),1)
    co=n.new("ShaderNodeTexCoord"); mp=n.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value=(1/size,)*3; mp.inputs["Rotation"].default_value=(0,0,math.radians(4)); l.new(co.outputs["Object"],mp.inputs[0])
    def im(f):
        t=n.new("ShaderNodeTexImage"); t.image=bpy.data.images.load(B+f"tex/{tex}/{f}.jpg",check_existing=True); t.image.colorspace_settings.name="Non-Color"; t.projection="BOX"; t.projection_blend=.1; l.new(mp.outputs[0],t.inputs[0]); return t
    d=im("Diffuse"); bw=n.new("ShaderNodeRGBToBW"); l.new(d.outputs[0],bw.inputs[0]); r=n.new("ShaderNodeMapRange"); r.inputs[1].default_value,r.inputs[2].default_value=MEAN[tex][0],MEAN[tex][1]; r.inputs[3].default_value,r.inputs[4].default_value=1-vary,1+vary*.45; l.new(bw.outputs[0],r.inputs[0])
    mx=n.new("ShaderNodeMix"); mx.data_type="RGBA"; mx.blend_type="MULTIPLY"; mx.inputs["Factor"].default_value=1; mx.inputs[6].default_value=(*lin(col),1); l.new(r.outputs[0],mx.inputs[7]); l.new(mx.outputs[2],p.inputs["Base Color"])
    h=im("Displacement"); b=n.new("ShaderNodeBump"); b.inputs["Strength"].default_value=bump; b.inputs["Distance"].default_value=.002; l.new(h.outputs[0],b.inputs["Height"]); l.new(b.outputs[0],p.inputs["Normal"]); return m
MEAN={}   # how dark and light each fabric's photograph is, filled in below
def paint(col,rough=.75,bump=.04,scale=90):
    """A painted or paper ground: flat colour with the faintest tooth, so light has something to catch on."""
    m=mat("paint",col,rough); n,l=m.node_tree.nodes,m.node_tree.links; p=n["Principled BSDF"]; co=n.new("ShaderNodeTexCoord"); t=n.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value=scale; t.inputs["Detail"].default_value=6; l.new(co.outputs["Object"],t.inputs["Vector"]); b=n.new("ShaderNodeBump"); b.inputs["Strength"].default_value=bump; b.inputs["Distance"].default_value=.004; l.new(t.outputs[0],b.inputs["Height"]); l.new(b.outputs[0],p.inputs["Normal"]); return m
def printed(img,rough=.82,through=.06,emit=0,alpha=False):
    m=bpy.data.materials.new(img); m.use_nodes=True; n,l=m.node_tree.nodes,m.node_tree.links; p=n["Principled BSDF"]; t=n.new("ShaderNodeTexImage"); t.image=bpy.data.images.load(B+f"prints/{img}.png",check_existing=True); t.interpolation="Cubic"; t.extension="EXTEND"; p.inputs["Roughness"].default_value=rough
    uv=n.new("ShaderNodeUVMap"); uv.uv_map="uv"; l.new(uv.outputs[0],t.inputs[0])
    if emit: p.inputs["Base Color"].default_value=(0,0,0,1); p.inputs["Roughness"].default_value=.25; l.new(t.outputs[0],p.inputs["Emission Color"]); p.inputs["Emission Strength"].default_value=emit
    else: l.new(t.outputs[0],p.inputs["Base Color"])
    if alpha: l.new(t.outputs[1],p.inputs["Alpha"])
    if not emit and not alpha:
        no=n.new("ShaderNodeTexNoise"); no.inputs["Scale"].default_value=900; co=n.new("ShaderNodeTexCoord"); l.new(co.outputs["Object"],no.inputs["Vector"]); b=n.new("ShaderNodeBump"); b.inputs["Strength"].default_value=.06; b.inputs["Distance"].default_value=.0006; l.new(no.outputs[0],b.inputs["Height"]); l.new(b.outputs[0],p.inputs["Normal"])
    return m

# ------------------------------------------------------------------ things
def mesh(name,v,f,m,uv=None,smooth=False):
    me=bpy.data.meshes.new(name); me.from_pydata(v,[],f); me.update(); o=link(bpy.data.objects.new(name,me)); me.materials.append(m)
    if uv:
        u=me.uv_layers.new(name="uv").data
        for lp in me.loops: u[lp.index].uv=uv[lp.vertex_index]
    if smooth: [setattr(p,"use_smooth",True) for p in me.polygons]
    return o
def box(x0,x1,y0,y1,z0,z1,m,bevel=0):
    o=mesh("box",[(x,y,z) for x in(x0,x1) for y in(y0,y1) for z in(z0,z1)],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m)
    if bevel: b=o.modifiers.new("b","BEVEL"); b.width=bevel; b.segments=3
    return o
def sheet(img,w,h,loc=(0,0,0),rot=0,lift=.004,seed=1,folds=None,n=70,tilt=None,m=None,thick=0):
    """A sheet of paper, w by h metres, lying down: corners a little up, and folds if it has been folded."""
    r=random.Random(seed); c=[r.uniform(.25,1)*lift for _ in range(4)]; k=r.uniform(.5,1)*lift*.35; ph=r.uniform(0,6); v=[]; uv=[]
    for j in range(n+1):
        for i in range(n+1):
            s,t=i/n,j/n; z=sum(q*max(0,1-math.hypot((s-a_)*w,(t-b_)*h)/(.42*min(w,h)))**2.2 for q,(a_,b_) in zip(c,((0,0),(1,0),(0,1),(1,1)))); z+=k*(1+math.sin(s*4.4+ph)*math.cos(t*3.6+ph*1.7))*.5
            if folds: z+=folds[2]*(abs(((s*folds[0])%1)-.5 if int(s*folds[0])%2==0 else .5-abs(((s*folds[0])%1)-.5))*1.0 + abs(((t*folds[1])%1)-.5)*.8) if folds[0] else 0
            v.append(((s-.5)*w,(t-.5)*h,z+.0006)); uv.append((s,t))
    f=[(j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i) for j in range(n) for i in range(n)]; o=mesh(img,v,f,m or printed(img),uv,True); o.location=loc; o.rotation_euler=tilt or (0,0,math.radians(rot))
    if thick: s_=o.modifiers.new("s","SOLIDIFY"); s_.thickness=thick; s_.offset=-1
    return o
def crease(w_,s,n): d=abs((s*n)%1); d=min(d,1-d); return w_*(1-min(1,d*n*.9))   # height at a fold line
def load(mod,*names):
    """The parts of a model, where its maker put them. names: only these parts, without the model's own name in front."""
    if (mod,names) in LOADED: return [o.copy() for o in LOADED[(mod,names)]]
    with bpy.data.libraries.load(B+f"models/{mod}/{mod}.blend",link=False) as (s,d): d.objects=[x for x in s.objects if not x.startswith("wdg_")]
    for im in bpy.data.images:
        if im.filepath.startswith("//"):
            p=B+f"models/{mod}/"+im.filepath[2:].replace("\\","/")
            if os.path.exists(p): im.filepath=p
    obs=[o for o in d.objects if o and o.type=="MESH" and (not names or o.name.split(".")[0].replace(mod+"_","") in names)]; assert obs,(mod,names,[o.name for o in d.objects])
    for o in obs: link(o)
    bpy.context.view_layer.update(); mw=[o.matrix_world.copy() for o in obs]; out=[]; dg=bpy.context.evaluated_depsgraph_get()
    for o in obs:
        if any(q.type=="ARMATURE" for q in o.modifiers): me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data=me
    for o,m in zip(obs,mw): o.parent=None; o.matrix_world=m; bpy.context.scene.collection.objects.unlink(o); out.append(o)
    LOADED[(mod,names)]=out; return [o.copy() for o in out]
LOADED={}
def put(obs,loc=(0,0,0),rot=0,scale=1,tip=(0,0),rest=True):
    """Place a group together: tipped first (degrees about x, then y), set down on loc, then turned."""
    sc=(scale,)*3 if isinstance(scale,(int,float)) else scale; T=Matrix.Rotation(math.radians(tip[1]),4,"Y")@Matrix.Rotation(math.radians(tip[0]),4,"X")@Matrix.Diagonal((*sc,1)); pts=[T@o.matrix_basis@Vector(c) for o in obs for c in o.bound_box]
    lo=[min(p[k] for p in pts) for k in range(3)]; hi=[max(p[k] for p in pts) for k in range(3)]; C=Matrix.Translation((-(lo[0]+hi[0])/2,-(lo[1]+hi[1])/2,-lo[2])) if rest else Matrix()
    M=Matrix.Translation(loc)@Matrix.Rotation(math.radians(rot),4,"Z")@C@T
    for o in obs: link(o); o.matrix_world=M@o.matrix_basis
    return obs
def on(ob,matname,img,inset=0,off=.002,fit=None,**k):
    """Lay a picture on the faces of `ob` that have this material and look towards the camera's side (-y): a blackboard, a screen."""
    bpy.context.view_layer.update(); mw=ob.matrix_world.copy(); ix=[i for i,m in enumerate(ob.data.materials) if m and m.name.split(".")[0].endswith(matname)]; F=[p for p in ob.data.polygons if p.material_index in ix and (mw.to_3x3()@p.normal).y<-.3]; assert F,(ob.name,[m.name for m in ob.data.materials])
    n=sum(((mw.to_3x3()@p.normal).normalized()*p.area for p in F),Vector()).normalized(); up=(Vector((0,0,1))-n*n.z).normalized(); rt=up.cross(n).normalized(); P=[mw@ob.data.vertices[v].co for p in F for v in p.vertices]; U=[p.dot(rt) for p in P]; V=[p.dot(up) for p in P]; d=max(p.dot(n) for p in P)+off
    u0,u1,v0,v1=min(U)+inset,max(U)-inset,min(V)+inset,max(V)-inset
    if fit: w,h=u1-u0,v1-v0; r=min(w/fit,h); cu,cv=(u0+u1)/2,(v0+v1)/2; u0,u1,v0,v1=cu-r*fit/2,cu+r*fit/2,cv-r/2,cv+r/2
    q=[rt*u+up*v+n*d for u,v in((u0,v0),(u1,v0),(u1,v1),(u0,v1))]; print("@@ on",matname,"w",round(u1-u0,3),"h",round(v1-v0,3),flush=True)
    o=mesh(img,q,[(0,1,2,3)],printed(img,**k),[(0,0),(1,0),(1,1),(0,1)]); o.visible_shadow=False; return o
def cove(m,depth=3.2,width=14,h=6,r=1.0,near=-8):
    """A studio backdrop: floor that curves up into wall without an edge."""
    prof=[(near,0)]+[(depth-r+r*math.sin(t),r-r*math.cos(t)) for t in [i/24*math.pi/2 for i in range(25)]]+[(depth,h)]; v=[(x,y,z) for (y,z) in prof for x in(-width/2,width/2)]
    return mesh("cove",v,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(prof)-1)],m,None,True)
def flat(m,s=6): return mesh("ground",[(-s,-s,0),(s,-s,0),(s,s,0),(-s,s,0)],[(0,1,2,3)],m)
def rod(x,y,r,h,m,z=0,seg=40):
    """An upright peg with a rounded top."""
    n=8; prof=[(r,0),(r,max(0,h-r))]+[(r*math.cos(t),max(0,h-r)+r*math.sin(t)) for t in [i/n*math.pi/2 for i in range(1,n+1)]]; v=[(x+q*math.cos(2*math.pi*k/seg),y+q*math.sin(2*math.pi*k/seg),z+w) for q,w in prof for k in range(seg)]
    return mesh("rod",v,[(i*seg+k,i*seg+(k+1)%seg,(i+1)*seg+(k+1)%seg,(i+1)*seg+k) for i in range(len(prof)-1) for k in range(seg)]+[tuple(reversed(range(seg)))],m,None,True)
def wire(pts,r,m,sag=0):
    cu=bpy.data.curves.new("wire","CURVE"); cu.dimensions="3D"; cu.bevel_depth=r; cu.bevel_resolution=4; s=cu.splines.new("POLY"); P=[]
    for p,q in zip(pts[:-1],pts[1:]):
        for i in range(12): t=i/12; P.append((p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t-(sag*4*t*(1-t)),p[2]+(q[2]-p[2])*t))
    P.append(pts[-1]); s.points.add(len(P)-1)
    for k,p in zip(s.points,P): k.co=(*p,1)
    cu.materials.append(m); return link(bpy.data.objects.new("wire",cu))

# ------------------------------------------------------------------ light and camera
def lamp(kind,loc,at,en,col,size=.1,**k):
    d=bpy.data.lights.new("l",kind); d.energy=en; d.color=col
    for q,v in k.items(): setattr(d,q,v)
    if kind=="AREA": d.size=size
    if kind in("POINT","SPOT"): d.shadow_soft_size=size
    o=link(bpy.data.objects.new("l",d)); o.location=loc; o.rotation_euler=(Vector(at)-Vector(loc)).to_track_quat("-Z","Y").to_euler(); return o
def window(at,frm,dist,w,h,nx=2,ny=3,bar=.035,size=1.0,roll=0):
    """A window frame in the path of the sun: it is never in the picture, only its shadow is."""
    d=(Vector(frm)-Vector(at)).normalized(); e=bpy.data.objects.new("win",None); link(e); e.location=Vector(at)+d*dist; e.rotation_euler=(-d).to_track_quat("-Z","Y").to_euler(); e.rotation_euler.rotate_axis("Z",math.radians(roll)); m=mat("frame",(.02,.02,.02),1); big=6*size
    parts=[(-big,-w/2,-big,big),(w/2,big,-big,big),(-w/2,w/2,h/2,big),(-w/2,w/2,-big,-h/2)]+[(-w/2+w*i/nx-bar/2,-w/2+w*i/nx+bar/2,-h/2,h/2) for i in range(1,nx)]+[(-w/2,w/2,-h/2+h*j/ny-bar/2,-h/2+h*j/ny+bar/2) for j in range(1,ny)]
    for p in parts: o=box(*p,-.01,.01,m); o.parent=e; o.visible_camera=False; o.visible_glossy=False; o.visible_diffuse=False
def leaves(at,frm,dist,scale=1,rot=0):
    """A plant in the path of the sun."""
    d=(Vector(frm)-Vector(at)).normalized(); e=put(load("potted_plant_02","leaves"),Vector(at)+d*dist,rot,scale)
    for c in e: c.visible_camera=False; c.visible_glossy=False; c.visible_diffuse=False
def world(col,s):
    w=bpy.data.worlds.new("w"); bpy.context.scene.world=w; w.use_nodes=True; b=w.node_tree.nodes["Background"]; b.inputs[0].default_value=(*col,1); b.inputs[1].default_value=s
def light(night,at=(0,0,0),s=1.0,sun=(-.9,.5,1.05),win=(.62,.5,2,2),dist=1.3,shade="window",lampat=None,warm=1.0,fill=1.0,roll=0,moon=.5,cone=54,aim=None):
    """Morning: low sun through a window, and a soft sky. Night: a lamp just out of the picture, and a little blue from outside.
    s is the size of the scene: 1 for a desk, about 4 for furniture."""
    at=Vector(at); D=Vector(sun).normalized()
    if not night:
        world((.80,.88,1),.62*fill); o=lamp("SUN",at+D*5*s,at,5.2,(1,.86,.68)); o.data.angle=math.radians(.9)
        lamp("AREA",at+Vector((-D.x*1.6,-1.2,1.5))*s,at,9*s*s*fill,(1,.95,.88),1.6*s)
        if shade=="window": window(at,at+D,dist*s,win[0]*s,win[1]*s,win[2],win[3],bar=.028*s,size=s,roll=roll)
        if shade=="leaves": leaves(at,at+D,dist*s,s*.9)
    else:
        world((.10,.19,.36),.14*fill); L=Vector(lampat or (D.x*.62,D.y*.5+.1,.78))*s+at
        lamp("SPOT",L,at+Vector(aim or (0,0,0)),(34 if cone>80 else 25)*s*s*warm,(1,.70,.42),.045*s,spot_size=math.radians(cone),spot_blend=.9 if cone>80 else 1); lamp("AREA",at+Vector((-D.x*1.5,.9,1.1))*s,at,2.6*s*s*moon,(.42,.60,1),1.1*s)
def camera(p,at,lens=50,f=5.6,focus=None,expo=0,ratio=1.5,up=None,back=1.0):
    p=tuple(b+(a_-b)*back for a_,b in zip(p,at)); sc=bpy.context.scene; cd=bpy.data.cameras.new("c"); c=link(bpy.data.objects.new("c",cd)); sc.camera=c; p,q=Vector(p),Vector(at); c.location=p; c.rotation_euler=(q-p).to_track_quat("-Z","Y").to_euler(); cd.lens=lens; cd.clip_start=.01
    if up is not None: c.rotation_euler.rotate_axis("Z",math.radians(up))
    cd.dof.use_dof=f>0; cd.dof.focus_distance=(Vector(focus or at)-p).length; cd.dof.aperture_fstop=f or 8; sc.view_settings.exposure=expo; sc.render.resolution_x=WIDTH; sc.render.resolution_y=round(WIDTH/ratio/2)*2

# ------------------------------------------------------------------ the pictures
ST="stationery_supplies"
def goal(night):
    """A career goal is a route, with stops on it."""
    flat(cloth("rough_linen","#b9791c",.5)); sheet("map",.42,.297,(.006,-.002,.0005),-4,lift=.012,seed=4,folds=(4,2,.0035))
    put(load("seadogs_compass"),(-.186,.120,.003),42,1.05); put(load(ST,"pencil_new_b"),(.243,-.030,0),76)
    light(night,(0,0,0),1,(-.8,.55,.95),win=(.46,.40,2,2),dist=.9); camera((.012,-.315,.555),(.0,.004,0),50,8,expo=-.3 if not night else 0.08,back=1.09)
def resume(night):
    """The line on your resume they will ask about, under a glass."""
    flat(cloth("rough_linen","#a5492b",.5)); put(load("clipboard"),(0,0,0),7); sheet("resume",.205,.29,(.002,-.014,.0065),7,lift=.005,seed=3); put(load(ST,"pen_red"),(.150,.030,.001),-66)
    g=put(load("magnifying_glass_01"),(0,0,0),0,.62,(-90,0)); lens((-.0375,-.0093),g,.62,-34,"resume",.205,.29,(.002,-.014),7,1.22)
    light(night,(0,0,0),1,(.85,.5,.9),win=(.42,.42,2,2),dist=.9); camera((.0,-.25,.35),(.004,.002,0),50,7,expo=-.1 if not night else 0.1,back=1.16)
def lens(at,g,sc,rot,img,w,h,c,turn,k):
    """A magnifying glass over a printed sheet: the print under the glass is drawn k times larger, which is all a lens held close does."""
    o=g[0]; bpy.context.view_layer.update(); M=o.matrix_world.copy(); R=Matrix.Rotation(math.radians(rot),4,"Z"); z0=.0105; rim=(.272-.066)*sc; V=[M@v.co for v in o.data.vertices]; top=max(v.y for v in V); cy_=top-.066*sc; r=.0555*sc; o.matrix_world=Matrix.Translation((*at,z0))@R@Matrix.Translation((0,-cy_,0))@M
    gl=bpy.data.materials.new("glass"); gl.use_nodes=True; n,l=gl.node_tree.nodes,gl.node_tree.links; n.clear(); q=n.new("ShaderNodeOutputMaterial"); mx=n.new("ShaderNodeMixShader"); tr=n.new("ShaderNodeBsdfTransparent"); gs=n.new("ShaderNodeBsdfGlossy"); gs.inputs["Roughness"].default_value=.01; lw=n.new("ShaderNodeLayerWeight"); lw.inputs[0].default_value=.12; l.new(lw.outputs["Fresnel"],mx.inputs[0]); l.new(tr.outputs[0],mx.inputs[1]); l.new(gs.outputs[0],mx.inputs[2]); l.new(mx.outputs[0],q.inputs[0])
    for i,m in enumerate(o.data.materials):
        if "lense" in m.name: o.data.materials[i]=gl
    t=math.radians(turn); N=72; P=[(0,0)]+[(r*f*math.cos(2*math.pi*i/N),r*f*math.sin(2*math.pi*i/N)) for f in (.5,1) for i in range(N)]
    def uv(x,y): x,y=at[0]+x/k-c[0],at[1]+y/k-c[1]; return ((x*math.cos(t)+y*math.sin(t))/w+.5,(-x*math.sin(t)+y*math.cos(t))/h+.5)
    F=[(0,1+i,1+(i+1)%N) for i in range(N)]+[(1+i,1+N+i,1+N+(i+1)%N,1+(i+1)%N) for i in range(N)]; d=mesh("under",[(at[0]+x,at[1]+y,z0+.003) for x,y in P],F,printed(img),[uv(*p) for p in P]); d.visible_shadow=False
def posting(night):
    """A job advertisement, marked with what you have and what you don't."""
    flat(cloth("cotton_jersey","#2b4270",.4)); sheet("posting",.40,.295,(0,0,.0005),3,lift=.014,seed=6,folds=(2,1,.004))
    put(load("tea_set_01","saucer_circular_03"),(.205,.120,.002),0,.92); put(load("tea_set_01","cup_small_02"),(.205,.120,.010),-40,.92); tea((.205,.120,.054),.036); put(load(ST,"pen_red"),(.166,-.075,.004),62)
    light(night,(0,0,0),1,(-.8,.6,.9),win=(.44,.42,2,2),dist=.9); camera((0,-.27,.46),(.004,.004,0),50,8,expo=-.1 if not night else 0.08,back=1.14)
def code(night):
    """Your own code, with a question at a line."""
    flat(cloth("rough_linen","#566b78",.5))
    for k,(x,y,r) in enumerate(((-.027,.003,-3.6),(-.022,.002,-2.0),(-.026,.004,-3))): sheet("code",.375,.28,(x,y,.001+k*.003),r,lift=.004+k*.002,seed=(5,2,8)[k])
    sheet("why30",.088,.088,(.146,-.064,.0098),5,lift=.014,seed=14,n=40); sheet("whynone",.088,.088,(.142,.036,.0098),-5,lift=.013,seed=9,n=40); put(load(ST,"pencil_new_a"),(-.243,-.02,0),82)
    light(night,(0,0,0),1,(-.85,.5,.95),win=(.46,.40,2,2),dist=.9); camera((.0,-.27,.45),(-.006,.004,0),50,8,expo=-.1 if not night else 0.0,back=1.12)
def stories(night):
    """The true stories an HR round asks for, one to a card."""
    flat(cloth("velour_velvet","#74385a",.5,sheen=.8))
    for k,(c,x,y,r) in enumerate((("card5",-.150,.080,12),("card4",.150,.088,-9),("card3",-.146,-.070,-8),("card2",.152,-.054,7),("card1",.004,.008,-3))): sheet(c,.168,.1005,(x,y,.0006+k*.0045),r,lift=.005,seed=k+3,n=40)
    put(load(ST,"pen_blue"),(.020,-.108,.001),10); light(night,(0,0,0),1,(.8,.6,.9),shade="leaves",dist=.7); camera((0,-.22,.47),(0,.0,0),50,8,expo=-.05 if not night else 0.18,back=1.20)
def discussion(night):
    """A round table, a topic, and a place for you."""
    flat(cloth("wool_boucle","#2b7274",.8,bump=.8),9); put(load("round_wooden_table_01"),(0,0,0),0,(1,1,.75)); z=.754; R=.92
    for who,mod,th,sc in (("you","painted_wooden_chair_01",-90,1),("dev","SchoolChair_01",-16,.92),("bhavana","GreenChair_01",52,.95),("arjun","plastic_monobloc_chair_01",128,1),("farhan","dining_chair_02",196,1)):
        t=math.radians(th); put(load(mod),(R*math.cos(t),R*math.sin(t),0),th-90,sc); q=.47; sheet(who,.31,.116,(q*math.cos(t)*1.02,q*math.sin(t)+(.02 if th==-90 else 0),z+.001),{"you":2,"dev":9,"bhavana":-11,"arjun":10,"farhan":-8}[who],lift=.004,seed=len(who),n=24)
    sheet("topic",.46,.325,(.0,.02,z+.001),-3,lift=.006,seed=3,n=40); light(night,(0,0,.75),2.6,(-.75,.6,1),win=(.60,.52,2,2),lampat=(-.16,.30,.80),warm=1.1,cone=92); camera((0,-.66,3.05),(0,-.07,.7),50,0,expo=.1 if not night else .5,back=1.25)
def viva(night):
    """A blackboard that says: explain this."""
    cove(paint("#6d94b3"),1.7); b=put(load("standing_chalkboard_01"),(0,0,0),0,1); on(b[0],"board","board",.02,.0015,1200/1700,alpha=True,rough=.95); put(load("SchoolChair_01"),(-.93,-.18,0),148,.95); z=0
    for n_,(o,r) in enumerate(zip(("book01","book17","book08","book15","book13"),(8,-14,4,22,-5))): put(load("book_encyclopedia_set_01",o),(.84,-.12,z),r,1.35,(0,90)); z+=1.35*[.039,.036,.022,.035,.037][n_]
    light(night,(0,-.1,.8),2.6,(-.95,-.75,.95),win=(.62,.62,2,3),dist=1.0,lampat=(-.30,-.55,.42),warm=.9,cone=92); camera((.10,-3.75,1.16),(.0,0,.79),58,5,(0,-.2,.8),expo=0 if not night else .5,back=1.15)
def coding(night):
    """A coding round where somebody asks about line 7."""
    cove(paint("#3a7059"),1.3); l=put(load("classic_laptop"),(0,0,0),0,.62); scr=[o for o in l if o.name.split(".")[0].endswith("_screen")][0]; q=on(scr,"_screen","laptop",.0,.0012,1600/1120,emit=1.5 if not night else 1.15); P=[v.co.copy() for v in q.data.vertices]; rt,up=(P[1]-P[0]).normalized(),(P[3]-P[0]).normalized(); nn=rt.cross(up); c=P[1]+rt*.0335+up*.168+nn*.006; mesh("aloud",[c+rt*u+up*(v-u*.06)+nn*(.004 if v<0 else 0) for u,v in((-.025,-.025),(.025,-.025),(.025,.025),(-.025,.025))],[(0,1,2,3)],printed("aloud"),[(0,0),(1,0),(1,1),(0,1)])
    put(load("tea_set_01","saucer_circular_03"),(.300,-.02,0),0,1); put(load("tea_set_01","cup_small_02"),(.300,-.02,.008),-35,1); tea((.300,-.02,.056),.039); put(load("binder_notebook","closed"),(-.315,-.03,0),12); put(load(ST,"pen_blue"),(-.308,-.03,.025),70)
    light(night,(0,0,.1),1.25,(-.9,.1,.9),win=(.5,.44,2,2),lampat=(-.62,-.15,.75),cone=92); camera((.0,-.74,.40),(0,.04,.172),50,5,(0,.10,.2),expo=0 if not night else .4)
def aptitude(night):
    """The clock and the answer sheet."""
    cove(paint("#d39a1f"),1.2); put(load("alarm_clock_01"),(.088,.135,0),-14,1.12); sheet("answers",.21,.297,(-.052,-.012,.0005),9,lift=.006,seed=5); put(load(ST,"pencil_used"),(.040,-.050,.002),52); put(load(ST,"eraser"),(.128,-.040,0),-24)
    light(night,(0,.04,.03),1,(-.9,.1,.8),win=(.46,.40,2,2),lampat=(-.6,-.15,.7),cone=70); camera((-.01,-.40,.285),(.014,.034,.060),50,7,(0,.02,.02),expo=-.05 if not night else 0.3,back=1.27)
def coach(night):
    """How an answer sounded: a peg for every moment of speech, as tall as it was loud, and nothing where there was nothing."""
    cove(paint("#dd7d63"),1.1); V=json.load(open(B+"voice.json")); wood=mat("peg","#f3e8d2",.45,coat=.2); dark=mat("pegum","#6b1f16",.45,coat=.2); sp=.0098; seq=V["one"][:3]+[0]*5+V["one"][14:17]+[None]*15+V["two"][:17]+[0]*2+V["two"][19:36]; x=-sp*len(seq)/2; X=[]
    for k,v in enumerate(seq):
        X.append(x)
        if v is not None and v>.02: rod(x,0,.0039,.012+.165*v**.8,dark if k<11 else wood)
        x+=sp
    st=mat("stick","#2b2420",.5)
    for img,k,h,w in (("um",1.5,.205,.054),("um",9.6,.205,.054),("pause",13.6,.130,.112),("start",26.4,.235,.092)):
        xx=X[0]+sp*k; rod(xx,.0,.0014,h,st); hh=w*{"um":130/250,"pause":130/434,"start":130/400}[img]; sheet(img,w,hh,(xx+w/2,-.0016,h-hh/2-.002),0,lift=.0,n=8,m=printed(img),tilt=(math.radians(90),0,0),thick=.0006)
    light(night,(0,0,.06),1.15,(-.85,-.5,.8),win=(.60,.46,3,2),lampat=(-.45,-.45,.62),cone=92); camera((-.02,-.80,.20),(.0,0,.100),50,7,(-.06,0,.08),expo=0 if not night else .5,back=1.12)
def mentor(night):
    """Tea for two, and three things to do before next time."""
    cove(paint("#8f3d49"),2.9,r=.8); put(load("modern_arm_chair_01"),(-.80,1.02,0),28,1); put(load("mid_century_lounge_chair"),(.86,1.08,0),-30,.92); put(load("coffee_table_round_01"),(0,0,0),0,(.86,.86,.95)); z=.4665
    T=lambda n,l,r=0: put(load("tea_set_01",*n),l,r)
    T(("teapot_01","teapot_01_lid"),(.02,.30,z),70)
    for x,y,r in((-.31,.13,200),(.33,.12,-30)): T(("saucer_circular_03",),(x,y,z)); T(("cup_small_02",),(x,y,z+.008),r); tea((x,y,z+.056),.039)
    put(load("office_notepads","a4_stack"),(.0,-.16,z),-5,(.96,.97,1)); sheet("steps",.20,.283,(.0,-.16,z+.0108),-5,lift=.004,seed=5); put(load(ST,"pen_fancy"),(.165,-.17,z),74)
    light(night,(0,.35,.5),1.9,(-.95,-.35,.72),win=(1.05,.80,3,3),dist=1.3,lampat=(-.16,.62,.60),warm=1.2,cone=100,fill=1.5); camera((.04,-1.02,1.17),(.0,.21,.50),38,4.5,(0,-.15,z),expo=.25 if not night else .6,back=1.02)
def notes(night):
    """The sentence to fix, marked in the notes."""
    flat(cloth("rough_linen","#2f6b54",.5)); sheet("notes",.297,.21,(-.012,.004,.0035),-4,lift=.010,seed=12); sheet("answers",.21,.297,(.05,.02,.0008),84,lift=.003,seed=5,m=mat("blank","#f3efe4",.85)); pen=mat("hl","#8fe3ad",.32,coat=.5); grey=mat("hlg","#20302a",.4,coat=.3); tip=mat("hlt","#c9f5d6",.6)
    P=[rod(0,0,.0078,.098,pen),rod(0,0,.0084,.004,grey,.090),rod(0,0,.0066,.014,grey,-.011),rod(0,0,.0030,.012,tip,-.0195)]; bpy.context.view_layer.update(); M=Matrix.Translation((.112,-.060,.0125))@Matrix.Rotation(math.radians(24),4,"Z")@Matrix.Rotation(math.radians(90),4,"Y")@Matrix.Translation((0,0,-.04))
    for o in P: o.matrix_world=M@o.matrix_world
    light(night,(0,0,0),.95,(-.8,.55,.95),win=(.44,.40,2,2),dist=.9); camera((.0,-.235,.365),(.004,-.004,0),50,8,expo=-.1 if not night else .0,back=1.15)
def memory(night):
    """What it remembers: each idea on a card with what you said, and string between the ones that belong together."""
    flat(cloth("wool_boucle","#8a6233",.35,bump=.7)); cards=[("p_arrays",-.178,.106,-3),("p_hash",.0,.112,2),("p_index",.180,.104,-2),("p_lists",-.182,.0,3),("p_collision",.004,-.002,-2),("p_cache",.184,-.004,3),("p_trees",-.174,-.108,-2),("p_load",.002,-.114,3),("p_bigo",.178,-.112,-3)]; red=mat("pinr","#b3261e",.25,coat=.6); grn=mat("ping","#1f5c4a",.25,coat=.6); pale=mat("pinw","#e8dfcb",.3,coat=.5); steel=mat("steel",(.6,.6,.6),.25,1); P={}
    for k,(c,x,y,r) in enumerate(cards):
        sheet(c,.142,.0976,(x,y,.0008),r,lift=.007,seed=k+2,n=36); a_=math.radians(r); px,py=x-math.sin(a_)*.040,y+math.cos(a_)*.040; P[c]=(px,py,.0125); m=red if c in("p_collision","p_cache") else pale if c in("p_trees","p_load") else grn; rod(px,py,.0006,.010,steel); rod(px,py,.0042,.006,m,.006); rod(px,py,.0030,.009,m,.010); rod(px,py,.0048,.003,m,.018)
    st=mat("string","#9d2318",.9)
    for p,q in(("p_collision","p_hash"),("p_collision","p_lists"),("p_collision","p_index"),("p_hash","p_arrays"),("p_lists","p_trees")): wire([(P[p][0],P[p][1],.011),(P[q][0],P[q][1],.011)],.00085,st,.004)
    light(night,(0,0,0),1,(-.95,.5,.75),win=(.50,.42,2,2),dist=.9); camera((0,-.155,.585),(0,-.001,0),50,9,expo=-.1 if not night else 0.05,back=1.17)
def report(night):
    """The fortnight report: three printed pages, as the app made them."""
    flat(cloth("rough_linen","#7f936f",.5))
    for k,(p,x,y,r) in enumerate((("report_p3",.178,.010,13),("report_p2",.086,.004,4.5),("report_p1",-.052,-.018,-5))): sheet(p,.21,.297,(x,y,.0006+k*.007),r,lift=.003+k*.003,seed=k+2)
    put(load("tea_set_01","saucer_circular_03"),(-.232,.098,0),0,.95); put(load("tea_set_01","cup_small_02"),(-.232,.098,.008),35,.95); tea((-.232,.098,.053),.037); put(load(ST,"pen_fancy"),(-.198,-.065,0),80)
    light(night,(0,0,0),1.05,(.85,.5,.95),shade="leaves",dist=.6); camera((0,-.31,.50),(-.0,.006,0),48,8,expo=-.2 if not night else 0.0,back=1.17)
def waiting(night):
    """Everyone waits for the one person who can interview them."""
    wall=paint("#7d9fb0"); floor=mat("floor","#54646a",.35); box(-6,6,1.2,1.3,0,4,wall); box(-6,6,-9,1.3,-.1,0,floor); tr=mat("trim","#e6e2d4",.5); dr=mat("door","#2d4b45",.4); br=mat("brass",(.62,.42,.18),.3,1); box(-6,1.30,1.17,1.2,0,.13,tr,.004); box(2.46,6,1.17,1.2,0,.13,tr,.004)
    box(1.42,2.34,1.15,1.2,0,2.10,dr,.005); box(1.30,1.42,1.13,1.2,0,2.10,tr,.006); box(2.34,2.46,1.13,1.2,0,2.10,tr,.006); box(1.30,2.46,1.13,1.2,2.10,2.22,tr,.006); box(1.50,1.53,1.08,1.15,1.00,1.03,br,.005); box(1.50,1.66,1.08,1.10,1.00,1.025,br,.005)
    for q0,q1 in((.22,.88),(1.08,1.92)):
        for p0,p1,z0,z1 in((1.56,2.20,q0,q0+.03),(1.56,2.20,q1-.03,q1),(1.56,1.59,q0+.03,q1-.03),(2.17,2.20,q0+.03,q1-.03)): box(p0,p1,1.138,1.15,z0,z1,dr,.003)
    sheet("notice",.62,.438,(1.88,1.134,1.50),0,lift=.0,n=8,tilt=(math.radians(90),0,0),thick=.0006)
    for x,m,r,sc in((-2.12,"GreenChair_01",3,.95),(-1.42,"SchoolChair_01",-4,.93),(-.76,"plastic_monobloc_chair_01",5,1),(-.10,"dining_chair_02",-3,1),(.50,"painted_wooden_chair_01",2,1),(1.0,"folding_wooden_stool",12,.9)): put(load(m),(x,.78,0),r,sc)
    light(night,(0,.8,.9),3.6,(-.9,-1.0,.72),win=(.80,.56,3,2),dist=1.0,lampat=(.30,-.62,.46),warm=1.35,cone=100,aim=(.5,.3,0)); camera((.0,-4.55,1.28),(.0,1,1.0),40,0,expo=-.05 if not night else .5,back=1.04)
def tea(p,r):
    bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=r,depth=.001,location=p); bpy.context.object.data.materials.append(mat("tea","#8a4a17",.04,coat=1))
SCENES={f.__name__:f for f in (goal,resume,posting,code,stories,discussion,viva,coding,aptitude,notes,coach,mentor,memory,report,waiting)}

# ------------------------------------------------------------------ render
import numpy as np
def means():
    for t in os.listdir(B+"tex"):
        im=bpy.data.images.load(B+f"tex/{t}/Diffuse.jpg"); im.scale(256,256); p=np.array(im.pixels[:]).reshape(-1,4)[:,:3].mean(1); MEAN[t]=(float(np.percentile(p,4)),float(np.percentile(p,96))); bpy.data.images.remove(im)
def setup():
    sc=bpy.context.scene; R=sc.render; R.engine="CYCLES"; cy=sc.cycles; cy.samples=SAMPLES; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.03; cy.use_denoising=True; cy.denoiser="OPENIMAGEDENOISE"; cy.max_bounces=10; cy.diffuse_bounces=4; cy.transmission_bounces=8; cy.transparent_max_bounces=12; cy.sample_clamp_indirect=5; cy.caustics_reflective=False; cy.caustics_refractive=False; cy.use_auto_tile=True; cy.tile_size=2048; R.resolution_percentage=100
    if not CPU:
        p=bpy.context.preferences.addons["cycles"].preferences; p.compute_device_type="ONEAPI"; p.get_devices()
        for d in p.devices: d.use=d.type=="ONEAPI" and "Arc" in d.name
        cy.device="GPU"; print("@@ on",[d.name for d in p.devices if d.use],flush=True)
    sc.view_settings.view_transform="AgX"; sc.view_settings.look="AgX - Medium High Contrast"; R.image_settings.file_format="PNG"; R.image_settings.color_depth="8"; R.image_settings.compression=30
means(); os.makedirs(OUT,exist_ok=True); TODO=[(n,t) for n in (SCENES if NAMES==["all"] else NAMES) for t in THEMES]
for nm,th in (reversed(TODO) if CPU and "share" in a else TODO):                 # "share" at the end: skip what is done or being done by another copy
    out=f"{OUT}{nm}_{th}.png"
    if "share" in a:
        if os.path.exists(out): continue
        try: os.close(os.open(out+".claim",os.O_CREAT|os.O_EXCL))
        except FileExistsError: continue
    t0=time.time(); bpy.ops.wm.read_factory_settings(use_empty=True); LOADED.clear(); setup(); SCENES[nm](th=="dark"); bpy.context.scene.render.filepath=out; bpy.ops.render.render(write_still=True); print("@@",nm,th,round(time.time()-t0,1),"s",flush=True)
    if "share" in a: os.remove(out+".claim")
