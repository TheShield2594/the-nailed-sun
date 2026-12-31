# small Blender helpers the other scripts share
import bpy,bmesh,math,sys,os
from mathutils import Vector as V,Matrix,Quaternion,Euler
from mathutils.bvhtree import BVHTree
def reset():bpy.ops.wm.read_factory_settings(use_empty=True)
def sel(*o):
    bpy.ops.object.select_all(action='DESELECT')
    for x in o:x.select_set(True)
    bpy.context.view_layer.objects.active=o[0]
def shot(path,center,dist,az=30,el=8,res=(700,900),lens=60):
    s=bpy.context.scene
    cam=bpy.data.objects.get('CAM')
    if not cam:
        cam=bpy.data.objects.new('CAM',bpy.data.cameras.new('CAM'));s.collection.objects.link(cam)
        for i,(e,r,c) in enumerate(((3.5,(50,0,60),(1,.9,.75)),(1.2,(60,0,-110),(.6,.75,1)))):
            l=bpy.data.objects.new('L%d'%i,bpy.data.lights.new('L%d'%i,'SUN'));l.data.energy=e;l.data.color=c;l.rotation_euler=[math.radians(a) for a in r];s.collection.objects.link(l)
        w=bpy.data.worlds.new('W');s.world=w;w.use_nodes=True
        try:w.node_tree.nodes['Background'].inputs[0].default_value=(.35,.4,.5,1)
        except Exception:pass
    cam.data.lens=lens;a=math.radians(az);e=math.radians(el);c=V(center);cam.location=c+V((math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e)))*dist
    cam.rotation_euler=(c-cam.location).to_track_quat('-Z','Y').to_euler();s.camera=cam
    s.render.engine='CYCLES';s.cycles.samples=16;s.cycles.use_denoising=False;s.cycles.device='CPU';s.render.resolution_x,s.render.resolution_y=res;s.render.filepath=path
    try:s.view_settings.view_transform='AgX'
    except Exception:pass
    bpy.ops.render.render(write_still=True)
def applyx(o):sel(o);bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
