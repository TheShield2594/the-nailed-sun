# Moves a rigged figure onto the skeleton in assets/game/cult.glb. figure.py uses it; for a model that already has bones:
#   python3 tools/models/onto_skeleton.py NAME HEIGHT        reads NAME_rig.glb where you run it
import glob,re
import sys,os;HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE);ROOT=os.path.dirname(os.path.dirname(HERE));SRC=ROOT+'/originals/tripo/'
from lib import *
MAP={'hips':'Pelvis','spine':'Spine1','chest':'Spine2','neck':'Neck','head':'Head'}
for s in 'LR':
    for a,b in dict(leg='Thigh',knee='Calf',ankle='Foot',foot='Foot',toes='Foot',shoulder='Clavicle',arm='UpperArm',elbow='Forearm',wrist='Hand').items():MAP[f'{s}_{a}']=f'{s} {b}'
def tgt(n):
    k=re.sub(r'(_\d+)+$','',n)
    if k in MAP:return MAP[k]
    if re.match(r'[LR]_(thumb|point|middle|ring|pink)',k):return k[0]+' Hand'
    if re.match(r'(palm)',k):return None
    if 'cloth' in k.lower():return (k[0]+' Thigh') if re.match(r'[LR]_',k) else 'Pelvis'
    if k in('top',):return 'Head'
    if 'scabbard' in k or 'Joint' in k:return 'Pelvis'
    return None
def run(f,name,H,hand=None):
    reset();bpy.ops.import_scene.gltf(filepath=ROOT+'/assets/game/cult.glb');C=[o for o in bpy.context.scene.objects if o.type=='ARMATURE'][0]
    for o in list(bpy.context.scene.objects):
        if o.type=='MESH':bpy.data.objects.remove(o)
    C.animation_data_clear();C.data.pose_position='REST';bpy.context.view_layer.update();CW=C.matrix_world.copy();cj={b.name.replace('Bip01 ',''):CW@b.head_local for b in C.data.bones}
    old=set(bpy.context.scene.objects);bpy.ops.import_scene.gltf(filepath=f);new=[o for o in bpy.context.scene.objects if o not in old];A=[o for o in new if o.type=='ARMATURE'][0];A.animation_data_clear()
    for b in A.pose.bones:b.matrix_basis=Matrix.Identity(4)
    M=[o for o in new if o.type=='MESH' and o.name!='Icosphere' and any(m.type=='ARMATURE' for m in o.modifiers)];up=lambda:bpy.context.view_layer.update();up()
    B={re.sub(r'(_\d+)+$','',b.name):b for b in A.pose.bones};W=A.matrix_world.copy();h=lambda n:W@B[n].head
    def aim(n,c,d):
        up();a=h(n);cur=(h(c)-a).normalized();q=cur.rotation_difference(d.normalized());m=Matrix.Translation(a)@q.to_matrix().to_4x4()@Matrix.Translation(-a);B[n].matrix=W.inverted()@m@W@B[n].matrix;up()
    for s in 'LR':
        aim(s+'_arm',s+'_elbow',cj[s+' Forearm']-cj[s+' UpperArm']);aim(s+'_elbow',s+'_wrist',cj[s+' Hand']-cj[s+' Forearm']);aim(s+'_leg',s+'_knee',cj[s+' Calf']-cj[s+' Thigh']);aim(s+'_knee',s+'_ankle',cj[s+' Foot']-cj[s+' Calf'])
    J={MAP[k]:h(k).copy() for k in B if k in MAP and not k.endswith(('foot','toes'))}
    dg=bpy.context.evaluated_depsgraph_get();out=[]
    for o in M:
        me=bpy.data.meshes.new_from_object(o.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg);me.transform(o.matrix_world);n=bpy.data.objects.new(o.name+'_n',me);bpy.context.scene.collection.objects.link(n)
        for g in o.vertex_groups:n.vertex_groups.new(name=g.name)
        out.append(n)
    z0=min(v.co.z for o in out for v in o.data.vertices);z1=max(v.co.z for o in out for v in o.data.vertices);s=H/(z1-z0);off=J['Pelvis'];X=Matrix.Diagonal((s,s,s,1))@Matrix.Translation((-off.x,-off.y,-z0))
    for o in out:o.data.transform(X)
    J={k:X@v for k,v in J.items()}
    J['Spine']=J['Pelvis'].lerp(J['Spine1'],.45)
    for o in new:bpy.data.objects.remove(o)
    # move the joints of our own skeleton to where this body keeps them; keep every bone's turn
    sel(C);bpy.ops.object.mode_set(mode='EDIT');I=CW.inverted();eb=C.data.edit_bones
    for b in eb:b.use_connect=False
    P={b.name:(b.head.copy(),b.tail.copy(),b.roll) for b in eb}
    def shift(b,d):
        b.head=P[b.name][0]+d;b.tail=P[b.name][1]+d;b.roll=P[b.name][2]
        for c in b.children:
            k=c.name.replace('Bip01 ','');shift(c,(I@J[k]-P[c.name][0]) if k in J else d)
    for b in eb:
        if not b.parent:shift(b,V((0,0,0)))
    bpy.ops.object.mode_set(mode='OBJECT');have={b.name for b in C.data.bones}
    for o in out:
        G={}
        for g in o.vertex_groups:G[g.index]=tgt(g.name)
        miss=[g.name for g in o.vertex_groups if G[g.index] is None];ws=[]
        for v in o.data.vertices:
            w={}
            for g in v.groups:
                t=G.get(g.group)
                if t:w[t]=w.get(t,0)+g.weight
            ws.append(w or {'Pelvis':1})
        o.vertex_groups.clear();vg={}
        for i,w in enumerate(ws):
            t=sum(w.values())
            for k,x in w.items():
                n='Bip01 '+k;assert n in have,n
                (vg.get(n) or vg.setdefault(n,o.vertex_groups.new(name=n))).add([i],x/t,'REPLACE')
        print('MISS',o.name,miss)
    sel(*out);bpy.ops.object.join();o=bpy.context.view_layer.objects.active;o.name=name;o.parent=C;o.matrix_parent_inverse=CW.inverted();md=o.modifiers.new('a','ARMATURE');md.object=C
    for m in o.data.materials:
        m.name='k_'+m.name
        for n in m.node_tree.nodes:
            if n.type=='TEX_IMAGE' and n.image and n.image.colorspace_settings.name=='Non-Color' and max(n.image.size)>1024:n.image.scale(1024,1024)
    C.data.pose_position='POSE'
    for b in C.pose.bones:b.matrix_basis=Matrix.Identity(4)
    print('OUT',name,len(o.data.polygons),[round(v,2) for v in o.dimensions],{k:[round(x,2) for x in v] for k,v in J.items() if k in('Pelvis','Head','L Hand')})
    for a in list(bpy.data.actions):bpy.data.actions.remove(a)
    sel(C,o);bpy.ops.export_scene.gltf(filepath=name+'.glb',use_selection=True,export_animations=False,export_image_format='WEBP',export_image_quality=82,export_yup=True)

k,H=sys.argv[1],float(sys.argv[2]);run(k+'_rig.glb',k,H)
o=[x for x in bpy.context.scene.objects if x.type=='MESH'][0];shot(f'rg_{k}.png',(0,0,H*.5),H*2.2,20,6,(700,700))
shot(f'rg2_{k}.png',(0,0,H*.5),H*2.2,90,6,(700,700))
