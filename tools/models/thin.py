# Takes triangles out of a .glb in place, part by part. Bones, animations, pictures, colours and names stay exactly as
# they are: only corners that are already there are kept, so nothing has to be skinned again.   needs: pip install meshoptimizer numpy
#   python3 tools/models/thin.py assets/game/cult.glb                         what each part costs
#   python3 tools/models/thin.py assets/game/cult.glb robe=5400 cape=1700     and thin those. Two materials: name#0=, name#1=
import ctypes as ct, json, struct, sys
import numpy as np
import meshoptimizer as mo
from meshoptimizer.simplifier import lib

# the package forgets to say what this function takes, and stops on the first number with a decimal point
F, U = ct.POINTER(ct.c_float), ct.POINTER(ct.c_uint)
lib.meshopt_simplifyWithAttributes.argtypes = [
    *(U, U, ct.c_size_t, F, ct.c_size_t, ct.c_size_t, F, ct.c_size_t, F, ct.c_size_t),
    *(ct.POINTER(ct.c_ubyte), ct.c_size_t, ct.c_float, ct.c_uint, F),
]
lib.meshopt_simplifyWithAttributes.restype = ct.c_size_t

f = sys.argv[1]
want = {k: int(n) for k, n in (a.split('=') for a in sys.argv[2:])}
b = open(f, 'rb').read()
n = struct.unpack('<I', b[12:16])[0]
j = json.loads(b[20 : 20 + n])
bi = b[28 + n :]
TY = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
views = [bi[v.get('byteOffset', 0) :][: v['byteLength']] for v in j['bufferViews']]
uses = [a.get('bufferView') for a in j['accessors']]
refs = [i for m in j['meshes'] for p in m['primitives'] for i in (p['indices'], *p['attributes'].values())]


def read(i):
    a = j['accessors'][i]
    v = j['bufferViews'][a['bufferView']]
    if uses.count(a['bufferView']) > 1 or refs.count(i) > 1 or a.get('byteOffset') or 'byteStride' in v:
        sys.exit('parts of this model share their data, so thinning one would break another. Nothing was written')
    return np.frombuffer(views[a['bufferView']], TY[a['componentType']])[: a['count'] * NC[a['type']]].reshape(a['count'], -1)


def write(i, d):
    a = j['accessors'][i]
    a['count'] = len(d)
    if 'min' in a:
        a['min'], a['max'] = d.min(0).tolist(), d.max(0).tolist()
    views[a['bufferView']] = d.astype(TY[a['componentType']]).tobytes()


names = {q['mesh']: q.get('name', '') for q in j['nodes'] if 'mesh' in q}
total = done = 0
for mi, m in enumerate(j['meshes']):
    for pi, p in enumerate(m['primitives']):
        k = names[mi] + (f'#{pi}' if len(m['primitives']) > 1 else '')
        ix = read(p['indices']).ravel().astype(np.uint32)
        was = len(ix) // 3
        total += was
        t = want.pop(k, None)
        if t and t < was:
            if p.get('targets'):
                sys.exit(k + ' has morph shapes, which this cannot thin. Nothing was written')
            at = p['attributes']
            pos = np.ascontiguousarray(read(at['POSITION']), np.float32)
            nor = read(at['NORMAL']).astype(np.float32)
            uv = read(at['TEXCOORD_0']).astype(np.float32)
            att = np.ascontiguousarray(np.hstack([nor, uv]), np.float32)
            out, err = np.zeros(len(ix), np.uint32), np.zeros(1, np.float32)
            c = mo.simplify_with_attributes(
                out, ix, pos, att, np.array([0.5] * 3 + [0.3] * 2, np.float32),
                target_index_count=t * 3, target_error=0.08, result_error=err,
            )
            ix = out[:c]
            keep, ix = np.unique(ix, return_inverse=True)
            for q in at.values():
                write(q, read(q)[keep])
            write(p['indices'], ix.reshape(-1, 1))
            print(f'{k}: {was} -> {c // 3}, off by {err[0] * 100:.1f}% of its size at most')
        else:
            print(f'{k}: {was}')
        done += len(ix) // 3
print('together', total, '->', done)
if want:
    sys.exit('no such part: ' + ', '.join(want))
if done < total:
    out = b''
    for v, d in zip(j['bufferViews'], views):
        out += b'\0' * (-len(out) % 4)
        v['byteOffset'], v['byteLength'] = len(out), len(d)
        out += d
    out += b'\0' * (-len(out) % 4)
    j['buffers'][0]['byteLength'] = len(out)
    J = json.dumps(j, separators=(',', ':')).encode()
    J += b' ' * (-len(J) % 4)
    size = 28 + len(J) + len(out)
    open(f, 'wb').write(struct.pack('<4sII', b'glTF', 2, size) + struct.pack('<I4s', len(J), b'JSON') + J + struct.pack('<I4s', len(out), b'BIN\0') + out)
    print(len(b) // 1000, '->', size // 1000, 'KB')
