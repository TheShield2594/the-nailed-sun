# Caps the picture sizes inside .glb files, in place.   needs: pip install pillow
#   python3 tools/models/shrink.py 1024 512 assets/game/tallow.glb ...        colour maps, then normal and roughness maps
import json,struct,io,sys
from PIL import Image
def go(f,C,D):
    b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);bi=b[28+n:];det=set()
    for m in j.get('materials',[]):
        for t in(m.get('normalTexture'),m.get('pbrMetallicRoughness',{}).get('metallicRoughnessTexture'),m.get('occlusionTexture')):
            if t:x=j['textures'][t['index']];det.add(x.get('source',x.get('extensions',{}).get('EXT_texture_webp',{}).get('source')))
    im={x['bufferView']:i for i,x in enumerate(j['images'])};out=b''
    for i,v in enumerate(j['bufferViews']):
        o=v.get('byteOffset',0);d=bi[o:o+v['byteLength']]
        if i in im:
            k=im[i];p=Image.open(io.BytesIO(d));L=D if k in det else C
            if max(p.size)>L:
                s=L/max(p.size);p=p.resize((round(p.width*s),round(p.height*s)),Image.LANCZOS);q=io.BytesIO();ty=j['images'][k]['mimeType'].split('/')[1];p.save(q,ty.upper(),quality=88) if ty!='png' else p.save(q,'PNG');d=q.getvalue()
        out+=b'\0'*(-len(out)%4);v['byteOffset']=len(out);v['byteLength']=len(d);out+=d
    out+=b'\0'*(-len(out)%4);j['buffers'][0]['byteLength']=len(out);J=json.dumps(j,separators=(',',':')).encode();J+=b' '*(-len(J)%4)
    open(f,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(J)+len(out))+struct.pack('<I4s',len(J),b'JSON')+J+struct.pack('<I4s',len(out),b'BIN\0')+out);print(f,len(b)//1000,'->',(28+len(J)+len(out))//1000)
for f in sys.argv[3:]:go(f,int(sys.argv[1]),int(sys.argv[2]))
