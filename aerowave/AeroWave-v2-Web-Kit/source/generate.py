import bpy, math, os
from mathutils import Vector, Matrix
from math import sin, cos, pi, exp
OUT = os.path.dirname(os.path.abspath(__file__))
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
for m in list(bpy.data.materials): bpy.data.materials.remove(m)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
scene.render.fps=30
scene.frame_start=1; scene.frame_end=121

def mat(name, color, metallic=0, roughness=.45, alpha=1, emission=None, strength=0):
    m=bpy.data.materials.new(name); m.diffuse_color=(*color,alpha); m.use_nodes=True
    bs=m.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=(*color,1)
    bs.inputs['Metallic'].default_value=metallic
    bs.inputs['Roughness'].default_value=roughness
    bs.inputs['Alpha'].default_value=alpha
    if alpha<1:
        m.surface_render_method='DITHERED'
    if emission:
        bs.inputs['Emission Color'].default_value=(*emission,1)
        bs.inputs['Emission Strength'].default_value=strength
    return m

shellmat=mat('Graphite • satin composite',(.023,.024,.028),.20,.38)
trim=mat('Gunmetal',(.14,.14,.15),.56,.33)
rubber=mat('Elastomer',(.012,.016,.02),0,.76)
visor=mat('Smoked polycarbonate',(.052,.061,.072),.24,.115,.265)
eps=mat('Concept EPS liner',(.068,.071,.077),0,.83)
cloth=mat('Comfort textile',(.025,.025,.029),0,.89)
orange=mat('Amber accent',(.86,.30,.035),.28,.34,emission=(.6,.10,.004),strength=.18)
cyan=mat('Sensor cyan',(.014,.42,.55),.33,.25,emission=(.006,.35,.55),strength=1.2)
steel=mat('Brushed steel',(.31,.36,.39),.75,.31)
pcbmat=mat('PCB solder mask',(.018,.13,.09),.25,.5)
chipmat=mat('IC ceramic',(.035,.041,.047),.2,.34)
gold=mat('Gold contact',(.60,.38,.07),.78,.33)
white=mat('Marking',(.68,.76,.80),.1,.5)
battery=mat('Battery pouch',(.25,.30,.32),.68,.35)
black=mat('Deep black',(.008,.01,.013),0,.6)

def empty(name,parent=None,loc=(0,0,0)):
    o=bpy.data.objects.new(name,None); bpy.context.collection.objects.link(o); o.empty_display_type='PLAIN_AXES'; o.empty_display_size=.012
    o.parent=parent; o.location=loc; return o
root=empty('AeroWave')
root.scale=(.943,.892,1)
groups={}
for name in ['Helmet_Shell','Visor','EPS_Liner','Comfort_Padding','Microphone_Front','Microphone_Rear','Microphone_Left','Microphone_Right','Haptic_Front','Haptic_Rear','Haptic_Left','Haptic_Right','Edge_AI_PCB','Battery','Electronics_Housing']:
    groups[name]=empty(name,root)
def assign(o,name,m,parent):
    o.name=name
    if m: o.data.materials.append(m)
    o.parent=parent
    return o
def mesh(name,vs,fs,m,p,smooth=True):
    me=bpy.data.meshes.new(name+' mesh'); me.from_pydata(vs,[],fs); me.update()
    o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o); assign(o,name,m,p)
    for f in me.polygons: f.use_smooth=smooth
    return o
def solid(o,t):
    mod=o.modifiers.new('Concept wall thickness','SOLIDIFY'); mod.thickness=t; mod.offset=-1; mod.use_even_offset=True
    return o
def bevel(o,w,segments=3):
    mod=o.modifiers.new('Rounded edges','BEVEL'); mod.width=w; mod.segments=segments
    return o
def cube(name,loc,dims,m,p,round=.002):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc); o=bpy.context.object; o.dimensions=dims
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    assign(o,name,m,p)
    if round: bevel(o,round)
    return o
def sphere(name,loc,scale,m,p,seg=32,rings=16):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=rings,location=loc); o=bpy.context.object; o.scale=scale
    assign(o,name,m,p)
    for f in o.data.polygons: f.use_smooth=True
    return o
def cyl(name,loc,r,depth,m,p,axis=(0,0,1),verts=48):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts,radius=r,depth=depth, location=loc)
    o=bpy.context.object; o.rotation_euler=Vector(axis).to_track_quat('Z','Y').to_euler(); assign(o,name,m,p); bevel(o,min(depth/6,.001),2)
    for f in o.data.polygons: f.use_smooth=True
    return o
def line(name,points,r,m,p):
    c=bpy.data.curves.new(name,'CURVE'); c.dimensions='3D'; c.resolution_u=1; c.bevel_depth=r; c.bevel_resolution=1
    s=c.splines.new('POLY'); s.points.add(len(points)-1)
    for q,pt in zip(s.points,points): q.co=(*pt,1)
    o=bpy.data.objects.new(name,c); bpy.context.collection.objects.link(o); assign(o,name,m,p); return o
def mark(name,body,loc,size,m,p,rot):
    cu=bpy.data.curves.new(name,'FONT'); cu.body=body; cu.size=size; cu.extrude=.00006; cu.align_x='CENTER'; cu.align_y='CENTER'
    o=bpy.data.objects.new(name,cu); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=rot; assign(o,name,m,p); return o

from math import radians as rad,sqrt
from functools import lru_cache
sh=groups['Helmet_Shell']; vi=groups['Visor']; ep=groups['EPS_Liner']; pad=groups['Comfort_Padding']; pod=groups['Electronics_Housing']
lac=mat('Obsidian gloss',(.008,.008,.01),.23,.18)
dark=mat('Carbon ceramic',(.015,.0155,.018),.26,.41)
edge=mat('Satin titanium',(.15,.149,.157),.66,.31)
grey=mat('Pewter ink',(.28,.28,.29),.44,.34)
grille=mat('Intake mesh',(.16,.16,.166),.52,.42)
night=mat('Vent shadow',(.002,.002,.0025),0,.64)
led=mat('Amber light pipe',(.9,.34,.04),.1,.21,emission=(1,.37,.04),strength=2.8)
def seq(a,b,n):
 return [a+(b-a)*i/n for i in range(n+1)]
def ease(a,b,u):
 u=max(0,min(1,(u-a)/(b-a)));return u*u*(3-2*u)
def interp(table,z):
 if z<=table[0][0]:return table[0][1]
 if z>=table[-1][0]:return table[-1][1]
 for i in range(len(table)-1):
  a,b=table[i:i+2]
  if a[0]<=z<=b[0]:
   prev=table[max(0,i-1)]; nex=table[min(len(table)-1,i+2)]
   d=b[0]-a[0]; u=(z-a[0])/d
   return a[1]+(b[1]-a[1])*u*u*(3-2*u)+d*u*(1-u)*((1-u)*(b[1]-prev[1])/(b[0]-prev[0])-u*(nex[1]-a[1])/(nex[0]-a[0]))
def base(t): return -148+76*ease(6,158,abs(t)) +1.7*ease(155,180,abs(t))
@lru_cache(None)
def dims(z):
 if z>45:
  k=sqrt(max(0,1-((z-45)/107)**2))
  return 124*k,158*k-4,141*k+4
 return (interp([(-155,87),(-125,103),(-95,113),(-55,121),(0,125),(25,125),(45,124),(55,123.9)],z),
 interp([(-155,150),(-140,159),(-110,172),(-82,181),(-60,184),(-20,177),(15,167),(45,154),(55,154)],z),
 interp([(-155,86),(-95,117),(-60,132),(-22,141),(22,146),(45,145),(55,145)],z))
def side(t,z,d=0):
 t=(t+180)%360-180; a=rad(t); s=sin(a);c=cos(a); w,f,r=dims(z)
 # Reduced chin width and crisp shoulder facets.
 x=w*s*(1-.18*ease(-28,-130,z)*max(c,0)**1.3)
 y=(r-f)*.5-(r+f)*.5*c
 y+=max(-c,0)**1.8*ease(5,115,z)*.6
 if z>45: y+=.0
 bulge=2.8*ease(40,100,abs(t))*(1-ease(110,140,z))*ease(16,45,z)
 d+=bulge
 return Vector((x+d*s,y-d*c,z))*.001
def grid(label,func,xs,ys,m,g,th=0,flip=False):
 vs=[func(x,y) for y in ys for x in xs]; n=len(xs)
 fs=[(i,i+1,i+n+1,i+n) for j in range(len(ys)-1) for i in range(j*n,j*n+n-1)]
 if flip:fs=[f[::-1] for f in fs]
 o=mesh(label,vs,fs,m,g)
 if th:solid(o,th*.001)
 return o
def pipe(name,ps,r,m,g,loop=False):
 ps=list(ps)
 if loop:ps+=[ps[0]]
 return line(name,ps,r*.001,m,g)
def fillet(ps,q=.14,n=5):
 ps=[Vector(p) for p in ps];ans=[]
 for i,b in enumerate(ps):
  a=b.lerp(ps[i-1],q);c=b.lerp(ps[(i+1)%len(ps)],q)
  for u in seq(0,1,n):ans.append((1-u)**2*a+2*u*(1-u)*b+u**2*c)
  nxt=ps[(i+1)%len(ps)].lerp(b,q)
  for u in seq(0,1,4)[1:-1]:ans.append(c.lerp(nxt,u))
 return ans
def patch(label,pts,fn,m,g,q=.12,h=0,lip=0,lipmat=None):
 pts=fillet(pts,q); center=sum(pts,Vector((0,0)))/len(pts)
 n=len(pts);vs=[fn(*center,h)];fs=[]
 for j in range(1,7):
  s=j/6
  for i,u in enumerate(pts):
   vs.append(fn(*center.lerp(u,s),h*(1-s**5)))
   a=1+n*(j-1)+i;b=1+n*(j-1)+(i+1)%n
   fs.append((0,a,b) if j==1 else (a-n,a,b,b-n))
 ob=mesh(label,vs,fs,m,g)
 if lip:pipe(label+' surround',[fn(*p,0) for p in pts],lip,lipmat or lac,g,True)
 return ob
def slot(t):
 a=abs(t);k=min(a,68)/68;tr=1-sqrt(max(0,1-max(0,(k-.72)/.28)**2))
 return -46+14*k*k+16*tr,51-4*k*k-13*tr
def shield(t):
 a=abs(t);k=min(a,97)/97;tr=1-sqrt(max(0,1-max(0,(k-.795)/.205)**2))
 return -55+26*k*k+29*k**5+21*tr,60-6*ease(22,69,a)+4*ease(70,86,a)-28*tr
def skin(label,mapper,m,g,wall,ap=68,cap=151.998):
 before=set(g.children)
 # Open face boundary, rounded at each temple.
 ts=seq(-180,-ap,36)[:-1]+seq(-ap,ap,64)[:-1]+seq(ap,180,36)
 def inner(t):
  a,b=slot(t);return a,b
 grid(label+' • chin',lambda t,u:mapper(t,base(t)*(1-u)+inner(t)[0]*u),ts,seq(0,1,13),m,g,wall)
 grid(label+' • crown',lambda t,u:mapper(t,inner(t)[1]+(cap-inner(t)[1])*sin(u*pi/2)),ts,seq(0,1,27),m,g,wall)
 for sign in [1,-1]:
  grid(label+' • temple',lambda t,u:mapper(t,inner(t)[0]*(1-u)+inner(t)[1]*u),seq(sign*ap,sign*180,36),seq(0,1,11),m,g,wall,sign==-1)
 import bmesh
 sections=[o for o in g.children if o not in before];bm=bmesh.new()
 for o in sections:
  bm.from_mesh(o.data);bpy.data.objects.remove(o,do_unlink=True)
 bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.000001)
 for face in bm.faces:face.material_index=0
 data=bpy.data.meshes.new(label);bm.to_mesh(data);bm.free()
 ob=bpy.data.objects.new(label,data);bpy.context.collection.objects.link(ob);assign(ob,label,m,g)
 if wall:solid(ob,wall*.001)
def outline(fn,lim,bounds):
 ts=seq(-lim,lim,104)
 a=[fn(t,bounds(t)[0]) for t in ts];b=[fn(t,bounds(t)[1]) for t in ts[::-1]]
 return a+[a[-1].lerp(b[0],u) for u in seq(0,1,6)[1:-1]]+b+[b[-1].lerp(a[0],u) for u in seq(0,1,6)[1:-1]]
skin('Monocoque',side,shellmat,sh,2.1)
pipe('Face seal',outline(lambda t,z:side(t,z,.5),68,slot),3.1,rubber,sh,True)
# Rolling lower edge, with thin dark-chrome reveal
for lo,hi,d,m in [(-6,1,.85,rubber),(.4,1.5,1.1,lac),(1.5,2.1,.7,edge)]:
 grid('Rolled base trim',lambda t,h:side(t,base(t)+h,d),seq(-180,180,128),[lo,hi],m,sh,1.6)
pipe('Neck gasket',[side(t,base(t)-2,-5) for t in seq(-180,180,110)],6.3,rubber,sh)
def glass(t,z,delta=0):
 # Lens fitted as a single transparent skin for clean alpha blending.
 lo,hi=shield(t);u=(z-lo)/(hi-lo)
 return side(t,z,4.9+delta+3.2*sin(pi*u)*ease(92,32,abs(t))+.6*ease(60,90,abs(t)))
def lens(t,u):
 a,b=shield(t);return glass(t,a+(b-a)*u)
grid('Panoramic shield',lens,seq(-97,97,112),seq(0,1,22),visor,vi)
pipe('Lens rolled edge',outline(glass,97,shield),1.34,lac,vi,True)
for u in [.018,.983]:
 pipe('Polished visor edge',[lens(t,u) for t in seq(-92,92,92)],.43,edge,vi)
for s in [-1,1]:
 # Hinge mounting plate, recessed torx crown, concentric seals
 patch('Pivot plate',[(59,-30),(74,-25),(91,-2),(97,30),(89,51),(61,49),(68,28),(68,-13)],lambda t,z,h:side(s*t,z,1.4+h),lac,sh,.17,.5,.78)
 pos=side(85*s,31,1)
 axis=Vector((s,-.075,.027)).normalized()
 for r,dep,dist,ma in [(18,3,2,dark),(15,2.6,4,lac),(13,.8,5.5,trim),(12,1.1,6.2,lac),(8.2,1.4,7.2,dark),(6.3,.85,8.25,edge),(5.5,1.1,8.95,lac),(3.1,.4,9.7,night)]:
  cyl('Shield pivot',pos+axis*dist*.001,r*.001,dep*.001,ma,vi if dist>=5 else sh,axis,48 if r>4 else 6)
 for t,z in [(75,-9),(78,2)]:
  cyl('Pinlock',side(t*s,z,6.6),.0029,.0016,trim,vi,(s,-.22,0),24)
 # broad temple fairing curves around the shield and tapers into chin
 stations=[(36,-134,-134),(49,-100,-106),(66,-48,-62),(82,-26,-38),(97,-4,-21),(103,25,-7),(100,47,-2),(91,59,19),(72,57,53)]
 # Fairing boundaries along a continuous bent strip defined in surface coordinates
 def wing(u,v):
  pairs=[((36,base(36)+2.5),(36.15,base(36)+2.5)),((56,-48),(64,-53)),((70,-38),(81,-30)),((85,-22),(102,-10)),((96,4),(119,4)),((99,28),(122,30)),((96,48),(122,51)),((89,60),(116,64)),((77,57),(95,66)),((63,57),(69,69)),((57,57),(57.2,57.4))]
  def get(i,j):return interp([(k,p[i][j]) for k,p in enumerate(pairs)],u)
  t=(1-v)*get(0,0)+v*get(1,0);z=(1-v)*get(0,1)+v*get(1,1)
  return side(t*s,z,1.05+.9*sin(pi*v))
 grid('Swept titanium cheek',wing,seq(0,10,68),seq(0,1,6),trim,sh,.35,s==1)
 for v in [0,1]:pipe('Fairing shut line',[wing(u,v) for u in seq(0,10,80)],.41,black,sh)
 grid('Lower amber slash',lambda t,u:side(s*t,base(t)+3+u*2.1*(1-(t-48)/46),.7),seq(48,94,24),[0,1],orange,sh,0,s<0)
 # side spine accent
 pipe('Crown parting line',[side(s*t,57+33*math.sin((t-57)/83*pi*.78)**.8,.16) for t in seq(57,140,45)],.55,dark,sh)
# Rear airfoil
grid('Aft airfoil',lambda t,u:side(t,42+11*ease(106,175,min(t,360-t))+u*24, .1+8.5*ease(110,165,min(t,360-t))*(1-u)**1.35),seq(106,254,60),seq(0,1,9),shellmat,sh,1.3)
# Swept channel on top of the helmet
def top(x,y,h):
 z=45+107*sqrt(max(0,1-(x/124)**2-((y-4)/158)**2))
 return Vector((x,y,z+h))*.001
def scoop(v,u):
 w=interp([(0,27),(.18,33),(.7,30),(1,20)],u)
 x=w*v; y=-114+102*u+6*v*v
 return top(x,y,1.4+9.5*(1-u**1.8)*(1-.32*v*v)-2*ease(.58,.7,abs(v))*(1-u))
grid('Crown vent • bridge',scoop,seq(-1,1,26),seq(0,1,18),shellmat,sh,1.6)
grid('Upper air channel',lambda x,u:top(x,-126+117*u+9*(x/35)**2,1.1),seq(-32,32,20),seq(0,1,24),dark,sh,.9)
for sign in [-1,1]:
 grid('Vent fin',lambda u,v:top(sign*(31-7*u),-107+91*u,1+(1-u)*7*v),seq(0,1,18),[0,1],lac,sh,1)
 pipe('Vent edge',[scoop(.62*sign,u) for u in seq(.02,.88,30)],.36,black,sh)
grid('Crown aperture',lambda v,u:scoop(v,0)+Vector((0,.001,-.008*(1-u)*(1-.34*abs(v)))),seq(-1,1,22),[0,1],night,sh,.6)
# close fitting acoustic windows with perforated metal lattice
def screen(name,f,g,w,h,slope=0):
 def fn(x,z,d):return f(x*(1+z/h*slope),z,d)
 def shape(s):
  return [(x*w*s,z*h*s) for x,z in [(-1,-1),(1,-1),(1,1),(-1,1)]]
 patch(name+' flange',shape(1.18),lambda x,z,d:fn(x,z,.85+d),dark,g,.36,.38,.54,lac)
 patch(name+' recess',shape(1),lambda x,z,d:fn(x,z,1.42+d),night,g,.38,.0,.37,grille)
 vs=[];fs=[];r=h/4.9
 for j in range(-3,4):
  for i in range(-17,18):
   xx=(i+.5*(j%2))*1.732*r;zz=j*1.5*r
   if ((abs(xx)+.86*r)/w)**4+((abs(zz)+r)/h)**4>1:continue
   k=len(vs)
   for size in [1,.73]:
    for a in range(6):
     vs.append(fn(xx+r*size*sin(pi*a/3),zz+r*size*cos(pi*a/3),1.90))
   for a in range(6):fs.append((k+a,k+(a+1)%6,k+6+(a+1)%6,k+6+a))
 mesh(name+' honeycomb',vs,fs,grille,g,False)
def mic(name,t,z,tilt):
 group=groups['Microphone_'+name];cen=side(t,z);group.location=cen
 def fn(x,v,h):return side(t+x*.46,z+v+tilt*x,h)-cen
 screen(name+' MEMS',fn,group,13.3,4.8)
 # rear of cartridge
 cyl('Acoustic transducer',side(t,z,-2)-cen,.004,.0045,trim,group,(sin(rad(t)),-cos(rad(t)),0),24)
mic('Right',120,-21,.39);mic('Left',-120,-21,-.39)
mic('Front',0,74,0);mic('Rear',180,31,0)
# tapered chin intake
def lower(x,z,d):return side(x*.523,z,1.6+d)
patch('Chin fairing',[(-43,-61),(43,-61),(29,-79),(16,-98),(-16,-98),(-29,-79)],lower,dark,sh,.08,2.6,.87,lac)
patch('Intake lip',[(-39,-64),(39,-64),(22,-77),(-22,-77)],lambda x,z,d:lower(x,z,d+2.25),shellmat,sh,.09,1.1,.35)
screen('Chin vent',lambda x,z,d:lower(x,z-86,d+2.2),sh,18,6.8,.21)
for s in [-1,1]:
 patch('Amber vent blade',[(s*32,-76),(s*25,-79),(s*15,-95),(s*6,-96),(s*16,-96.5)],lambda x,z,d:lower(x,z,d+3.3),orange,sh,.12,.2)
# Flush rear electronics bay
def aft(t,z,d):return side(180+t,z,d+1.35)
def backedge(a):return 4-15*(a/30)**2-12*(a/30)**4
def rearfn(t,u):
 lo=base(180-abs(t))+3
 return aft(t,lo+(backedge(t)-lo)*u,2+7*(1-(t/34)**2)*(1-(u-.55)**2*2.6))
for sign in [-1,1]:
 def flank(a,u):
  lo=base(180-a)+3; hi=interp([(0,10),(16,7),(30,-9),(44,-37),(62,base(118)+3.1)],a)
  return aft(sign*a,lo+u*(hi-lo),.7+2*sin(u*pi))
 grid('Rear wing',flank,seq(0,62,31),seq(0,1,12),trim,sh,1.2,sign<0)
 pipe('Rear wing inset',[flank(a,1) for a in seq(0,62,34)],.62,lac,sh)
grid('Tail pod',rearfn,seq(-32,32,42),seq(0,1,15),dark,pod,5)
for u in [0,1]:pipe('Pod seal',[rearfn(t,u) for t in seq(-32,32,64)],1.12,lac,pod)
pipe('Tail pinstripe',[rearfn(t,1)+Vector((0,.00112,0)) for t in seq(-31,31,54)],.87,orange,pod)
pipe('Status lens',[rearfn(t,.94) for t in seq(-9,9,16)],3,lac,pod)
pipe('Status light',[rearfn(t,.94)+Vector((0,.0021,0)) for t in seq(-8,8,16)],1.27,led,pod)
# Surface mapped vector typography
def logo(text,fn,width,ma,g,bold=False):
 cu=bpy.data.curves.new('Brand','FONT');cu.body=text;cu.align_x='CENTER';cu.align_y='CENTER'
 cu.resolution_u=5;cu.shear=.20 if bold else 0;cu.space_character=1 if bold else 1.2
 if bold:
  path='/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
  if os.path.isfile(path):cu.font=bpy.data.fonts.load(path)
 ob=bpy.data.objects.new('Aarvath',cu);bpy.context.collection.objects.link(ob)
 bpy.context.view_layer.objects.active=ob;ob.select_set(True);bpy.ops.object.convert(target='MESH');ob.select_set(False)
 k=width/ob.dimensions.x
 for v in ob.data.vertices:
  x,y,_=v.co;v.co=fn(k*x,k*y)
 assign(ob,text,ma,g);ob.data.update()
for s in [-1,1]:
 logo('AeroWave',lambda x,z:side(s*91+x*.43,-55+z+s*.19*x,.65),62,grey,sh,True)
 logo('AARVATH',lambda x,z:side(s*84+x*.43,-76+z+s*.19*x,.6),32,white,sh)
logo('AARVATH',lambda x,z:rearfn(x*.44,.49+z/70)+Vector((0,.00075,0)),34,grey,pod)
# Concealed EPS core, flexible liner, stitched cushions
skin('Energy liner',lambda t,z:side(t,z)*.936,eps,ep,11)
skin('Textile inserts',lambda t,z:side(t,z)*.808,cloth,pad,7)
pipe('Cushioned brow',outline(lambda t,z:side(t,z)*.827,68,slot),9.5,cloth,pad,True)
pipe('Face aperture binding',outline(lambda t,z:side(t,z)*.936,68,slot),5.2,black,ep,True)
for s in [-1,1]:
 sphere('Formed cheek cushion',(s*.077,-.061,-.05),(.026,.059,.046),cloth,pad)
 sphere('Temple cushion',(s*.090,-.019,.009),(.019,.056,.054),rubber,pad)
 pipe('Amber piping',[side(s*(59+7*sin(pi*u)),-35+80*u)*.747 for u in seq(0,1,25)],.52,orange,pad)
pipe('Comfort neck roll',[side(t,base(t)+8,-21) for t in seq(-180,180,92)],12,cloth,pad)
grid('Breath deflector',lambda t,u:side(t,-57+u*(14+14*exp(-(t/12)**2)),-15-12*u),seq(-30,30,40),[0,.4,1],rubber,pad,2)
# Differentiate the interior, with sewn edge and removable pressure pads
for s in [-1,1]:
 for j in range(13):
  def stitch(u):return side(s*(59+7*sin(pi*u)-1.25),-35+80*u)*.745
  pipe('Seam stitch',[stitch((j+.05)/13),stitch((j+.67)/13)],.23,orange,pad)
 for a in [95,122,149]:
  grid('Headband cushion',lambda t,u:side(s*t,-59+u*133,-41+4*cos((t-a)*pi/13)+6*(1-2*u)**2),seq(a-13,a+13,12),seq(0,1,12),rubber,pad,6,s==1)
pipe('Crown roll',[side(t,53,-32) for t in seq(-66,66,48)],7.4,cloth,pad)
# Place the rear cover pivot at the electronics centre
center=Vector((0,.142,-.034))
for ob in list(pod.children):ob.location-=center
pod.location=center
hs={'Front':((0,-.096,.077),(0,-1,0)), 'Rear':((0,.107,-.021),(0,1,0)),
    'Left':((-.092,.000,-.022),(-1,0,0)), 'Right':((.092,.000,-.022),(1,0,0))}
for d,(loc,axis) in hs.items():
    g=groups['Haptic_'+d]; g.location=loc; n=Vector(axis)
    ob=cube('Directional haptic capsule',(0,0,0),(.034,.024,.010),orange,g,.004); ob.rotation_euler=n.to_track_quat('Z','Y').to_euler()
    cyl('Actuator rotor',n*.006,.007,.003,trim,g,n)
board=groups['Edge_AI_PCB']; board.location=(-.020,.115,-.032)
cube('Edge AI board',(0,0,0),(.048,.0025,.049),pcbmat,board,.0015)
cube('Compute package',(0,.003,0),(.017,.003,.017),chipmat,board,.0008)
cube('RF shield',(0,.003,.017),(.023,.003,.011),steel,board,.0007)
for s in [-1,1]:
    for i in range(7):
        z=-.007+i*.0023
        cube('IC pin',(s*.010,.003,z),(.004,.0018,.0012),gold,board,.0002)
for i in range(6):
    x=-.018+i*.007
    cube('SMD capacitor '+str(i),(x,.0025,-.017),(.0035,.002,.006),trim,board,.0003)
for x in [-.021,.021]:
    for z in [-.021,.021]: cyl('Board mounting contact',(x,.002,z),.0016,.002,gold,board,(0,1,0),24)
# Representative traces, visually readable at closeup.
for i in range(7):
    x=-.018+i*.005
    line('Board trace '+str(i),[(x,.0019,-.013),(x,.0019,-.010),(x*.56,.0019,-.007)],.00022,gold,board)
b=groups['Battery']; b.location=(.028,.115,-.032)
cube('Rechargeable battery pouch',(0,0,0),(.035,.013,.047),battery,b,.004)
cube('Battery terminal cap',(0,0,.022),(.028,.010,.006),rubber,b,.0015)
line('Battery lead positive',[(-.007,0,.022),(-.007,0,.032),(-.017,-.002,.033)],.001,orange,b)
line('Battery lead negative',[(.007,0,.022),(.007,0,.030),(.017,-.002,.033)],.001,rubber,b)

for x in [-.017,.017]:
 for j in range(6):cube('IO contact',(x,.0023,-.009+j*.0038),(.0028,.0011,.0016),gold,board,.00022)
for j in range(4):
 cube('Cell contact',(-.009+j*.006,.006,.021),(.003,.0018,.004),gold,b,.0003)
cube('Cell label',(0,.0068,-.002),(.026,.0004,.028),dark,b,.0002)
for j in range(4):cube('Capacity bar',(-.006+j*.004,.0071,.000),(.0025,.0006,.007),orange,b,.0002)
# Consolidate meshes per material and assembly to reduce draw calls
bpy.ops.object.select_all(action='DESELECT')
for group in groups.values():
 obs=list(group.children)
 for o in obs:o.select_set(True)
 bpy.context.view_layer.objects.active=obs[0]
 bpy.ops.object.convert(target='MESH')
 bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
 bpy.ops.object.select_all(action='DESELECT')
 bymat={}
 for ob in group.children:bymat.setdefault(ob.data.materials[0].name,[]).append(ob)
 for material,objects in bymat.items():
  for o in objects:o.select_set(True)
  bpy.context.view_layer.objects.active=objects[0]
  if len(objects)>1:bpy.ops.object.join()
  objects[0].name=group.name+' • '+material
  bpy.ops.object.select_all(action='DESELECT')
# Record assembled offsets and keyframe the explosion. Single scene clip.
offsets={
'Visor':(0,-.44,.015),'Helmet_Shell':(0,-.185,0),'EPS_Liner':(0,.174,0),'Comfort_Padding':(0,.505,0),
'Microphone_Front':(0,-.23,.10),'Microphone_Rear':(0,-.175,.126),'Microphone_Left':(-.07,-.22,.176),'Microphone_Right':(.085,-.19,.06),
'Haptic_Front':(0,.48,.125),'Haptic_Rear':(0,.59,.12),'Haptic_Left':(-.055,.52,.168),'Haptic_Right':(.102,.52,.03),
'Edge_AI_PCB':(.045,.68,.055),'Battery':(.07,.735,.012),'Electronics_Housing':(0,.91,0)}
for name,g in groups.items():
    base=g.location.copy(); off=Vector(offsets[name])
    g['assembled_translation']=list(base); g['exploded_offset']=list(off)
    g.location=base; g.keyframe_insert('location',frame=1,group='Explode')
    start=22 if name in ('Edge_AI_PCB','Battery','Electronics_Housing') else 12 if 'Haptic' in name or 'Microphone' in name else 1
    if start>1: g.keyframe_insert('location',frame=start,group='Explode')
    g.location=base+off; g.keyframe_insert('location',frame=121,group='Explode')
    if name in ('Edge_AI_PCB','Battery','Electronics_Housing'):
        g.rotation_euler=(0,0,0); g.keyframe_insert('rotation_euler',frame=1,group='Explode')
        g.keyframe_insert('rotation_euler',frame=25,group='Explode')
        g.rotation_euler=(0,0,-pi/2); g.keyframe_insert('rotation_euler',frame=121,group='Explode')
    if g.animation_data and g.animation_data.action:
        g.animation_data.action.name='Explode_'+name
scene.frame_set(1)
# Authoring blend file with camera/light later; GLB contains only model.
bpy.ops.object.select_all(action='DESELECT')
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT,'AeroWave.glb'),export_format='GLB',export_animations=True,
    export_animation_mode='SCENE',export_frame_range=True,export_force_sampling=True,export_apply=True,
    export_cameras=False,export_lights=False,export_extras=True)
# glTF exporter may create separate scene tracks. Merge disjoint groups into one clip.
import struct,json
glb_path=os.path.join(OUT,'AeroWave.glb')
raw=open(glb_path,'rb').read(); length,kind=struct.unpack_from('<II',raw,12)
doc=json.loads(raw[20:20+length]); remainder=raw[20+length:]
samplers=[]; channels=[]
for anim in doc.get('animations',[]):
    base=len(samplers); samplers.extend(anim['samplers'])
    for c in anim['channels']:
        channels.append(dict(c,sampler=c['sampler']+base))
doc['animations']=[dict(name='Explode',samplers=samplers,channels=channels)]
# Extras use Blender coordinates; transform metadata to actual exported glTF coordinates.
for node in doc['nodes']:
    for key in ('assembled_translation','exploded_offset'):
        if key in node.get('extras',{}):
            x,y,z=node['extras'][key]; node['extras'][key]=[x,z,-y]
new_json=json.dumps(doc,separators=(',',':'),ensure_ascii=False).encode()
new_json+=b' '*((-len(new_json))%4)
payload=struct.pack('<II',len(new_json),kind)+new_json+remainder
open(glb_path,'wb').write(struct.pack('<4sII',b'glTF',2,12+len(payload))+payload)
print('GLB_EXPORTED',flush=True)

def studio():
 scene.render.engine='CYCLES';scene.cycles.samples=int(os.getenv("SAMPLES",8));scene.cycles.use_denoising=False
 scene.cycles.max_bounces=4;scene.cycles.transparent_max_bounces=10;scene.cycles.sample_clamp_indirect=2
 scene.render.resolution_percentage=100;scene.render.image_settings.file_format='PNG'
 scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast'
 scene.world.use_nodes=True;scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.17,.17,.18,1)
 scene.world.node_tree.nodes['Background'].inputs[1].default_value=.45
 def light(loc,w,h,en,col=(1,1,1),aim=(0,0,0)):
  bpy.ops.object.light_add(type='AREA',location=loc);ob=bpy.context.object;ob.data.energy=en;ob.data.color=col;ob.data.shape='RECTANGLE';ob.data.size=w;ob.data.size_y=h
  ob.rotation_euler=(Vector(aim)-ob.location).to_track_quat('-Z','Y').to_euler()
 light((.18,-.5,.53),.7,.37,4.8)
 light((-.48,-.29,.14),.18,.5,4.3)
 light((.27,.39,.33),.15,.57,4.7,(.93,.94,1))
 light((-.15,.17,.5),.4,.14,3.2)
 light((.53,-.14,-.02),.14,.48,1.35)
 light((.35,.82,.32),.48,1.1,9,aim=(0,.82,0))
 bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.1546)); plane=bpy.context.object;plane.name='Studio floor';plane.data.materials.append(mat('Basalt',(.033,.033,.037),.14,.56))
 bpy.ops.object.camera_add();cam=bpy.context.object;scene.camera=cam;cam.data.type='ORTHO';cam.data.clip_start=.005
 def shot(name,pos,at,width,ratio,frame=1):
  scene.frame_set(frame);cam.location=pos;cam.rotation_euler=(Vector(at)-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=width
  scene.render.resolution_x=int(os.getenv('WIDTH','620'));scene.render.resolution_y=round(scene.render.resolution_x/ratio)
  scene.render.filepath=os.path.join(OUT,name+'.png')
  if name in os.getenv('VIEWS','front rear'):bpy.ops.render.render(write_still=True)
 shot('rear',(.62,.80,.085),(0,-.005,-.002),.391,1.12)
 shot('open',(1.58,-.34,.55),(0,.207,.027),1.68,2.85,121)
 shot('front',(.83,-.86,.046),(0,-.009,-.002),.383,1.12)
 if os.getenv('SAVE'):bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT,'AeroWave.blend'))
studio()
