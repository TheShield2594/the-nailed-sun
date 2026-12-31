/* ---------- noise that everything dirty, cloudy or old is made of ---------- */
const lat = (n, s) => {
  const r = rng(s),
    a = new Float32Array(n);
  for (let i = 0; i < n; i++) a[i] = r();
  return a;
};
function grimeTex() {
  const N = 512,
    o = new Uint8Array(N * N * 4),
    L = [0, 1, 2, 3].map(k => lat(65536, k * 7 + 3)),
    vn = (k, x, y, p, q = p) => {
      const i = Math.floor(x),
        j = Math.floor(y),
        f = x - i,
        g = y - j,
        u = f * f * (3 - 2 * f),
        v = g * g * (3 - 2 * g),
        A = (a, b) => L[k][((((a % p) + p) % p) + (((b % q) + q) % q) * 256) & 65535];
      return (
        (A(i, j) * (1 - u) + A(i + 1, j) * u) * (1 - v) + (A(i, j + 1) * (1 - u) + A(i + 1, j + 1) * u) * v
      );
    },
    fb = (k, x, y, p, n) => {
      let s = 0,
        a = 0.5,
        t = 0;
      for (let i = 0; i < n; i++) {
        s += a * vn(k, x * p, y * p, p);
        t += a;
        a *= 0.55;
        p *= 2;
      }
      return s / t;
    };
  const C = 26,
    px = lat(C * C, 91),
    py = lat(C * C, 92);
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const x = i / N,
        y = j / N,
        k = (j * N + i) * 4,
        w = fb(1, x, y, 5, 3) * 0.13;
      o[k] = 255 * clamp(fb(0, x + w, y + w, 4, 6) * 1.7 - 0.35, 0, 1);
      o[k + 1] = 255 * clamp(fb(2, x, y, 14, 4) * 1.8 - 0.4, 0, 1);
      const cx = (x + w * 0.35) * C,
        cy = (y + w * 0.35) * C,
        a = Math.floor(cx),
        b = Math.floor(cy);
      let d1 = 9,
        d2 = 9;
      for (let q = -1; q <= 1; q++)
        for (let r = -1; r <= 1; r++) {
          const I = (((a + q) % C) + C) % C,
            J = (((b + r) % C) + C) % C,
            e = Math.hypot(a + q + px[J * C + I] - cx, b + r + py[J * C + I] - cy);
          if (e < d1) {
            d2 = d1;
            d1 = e;
          } else if (e < d2) d2 = e;
        }
      o[k + 2] = 255 * clamp((d2 - d1) * 5, 0, 1);
      o[k + 3] =
        255 *
        clamp(
          (vn(3, x * 64, y * 3, 64, 3) * 0.5 +
            vn(3, x * 128, y * 6, 128, 6) * 0.3 +
            vn(3, x * 22, y * 2, 22, 2) * 0.4) *
            1.5 -
            0.45,
          0,
          1
        );
    }
  const t = new T.DataTexture(o, N, N, T.RGBAFormat);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.magFilter = T.LinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}
GU.gNz.value = grimeTex();
/* ---------- clouds: a slab of tiling 3d noise, marched into a dome map a strip at a time ---------- */
function cloudVol() {
  const N = 48,
    o = new Uint8Array(N * N * N * 4),
    cell = (c, s) => {
      const r = lat(c * c * c * 3, s);
      return (x, y, z) => {
        const X = x * c,
          Y = y * c,
          Z = z * c,
          a = X | 0,
          b = Y | 0,
          e = Z | 0;
        let m = 9;
        for (let i = -1; i < 2; i++)
          for (let j = -1; j < 2; j++)
            for (let k = -1; k < 2; k++) {
              const I = (a + i + c) % c,
                J = (b + j + c) % c,
                K = (e + k + c) % c,
                q = ((K * c + J) * c + I) * 3,
                dx = a + i + r[q] - X,
                dy = b + j + r[q + 1] - Y,
                dz = e + k + r[q + 2] - Z,
                d = dx * dx + dy * dy + dz * dz;
              if (d < m) m = d;
            }
        return 1 - Math.min(1, Math.sqrt(m));
      };
    },
    w4 = cell(4, 5),
    w8 = cell(8, 6),
    w14 = cell(14, 7);
  const L = lat(32768, 8),
    v = (x, y, z, p) => {
      x *= p;
      y *= p;
      z *= p;
      const a = x | 0,
        b = y | 0,
        c = z | 0,
        f = x - a,
        g = y - b,
        h = z - c,
        u = f * f * (3 - 2 * f),
        q = g * g * (3 - 2 * g),
        r = h * h * (3 - 2 * h),
        A = (i, j, k) => L[(i % p) + ((j % p) + (k % p) * 32) * 32];
      const X = (j, k) => A(a, j, k) * (1 - u) + A(a + 1, j, k) * u;
      return (
        (X(b, c) * (1 - q) + X(b + 1, c) * q) * (1 - r) + (X(b, c + 1) * (1 - q) + X(b + 1, c + 1) * q) * r
      );
    };
  let k = 0;
  for (let z = 0; z < N; z++)
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        const X = x / N,
          Y = y / N,
          Z = z / N,
          p = v(X, Y, Z, 4) * 0.55 + v(X, Y, Z, 8) * 0.3 + v(X, Y, Z, 16) * 0.15,
          a = w4(X, Y, Z),
          b = w8(X, Y, Z),
          c = w14(X, Y, Z),
          W = a * 0.6 + b * 0.28 + c * 0.12;
        o[k++] = 255 * clamp((p * 0.75 + W * 0.7 - 0.42) * 1.35, 0, 1);
        o[k++] = 255 * clamp((b * 0.6 + c * 0.4 - 0.25) * 1.5, 0, 1);
        o[k++] = 255 * p;
        o[k++] = 255;
      }
  const t = new T.Data3DTexture(o, N, N, N);
  t.format = T.RGBAFormat;
  t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping;
  t.minFilter = t.magFilter = T.LinearFilter;
  t.unpackAlignment = 1;
  t.needsUpdate = true;
  return t;
}
const CLD = {
  w: LOWQ ? 512 : 2048,
  h: LOWQ ? 160 : 640,
  strips: LOWQ ? 4 : 20,
  i: 0,
  cov: 0.5,
  tc: 0.5,
  key: 0
};
CLD.rt = new T.WebGLRenderTarget(CLD.w, CLD.h, { type: T.HalfFloatType, depthBuffer: false });
CLD.rt.texture.wrapS = T.RepeatWrapping;
const clU = { ...skyU, uL: { value: new V3(0, 1, 0) }, nz: { value: cloudVol() }, cov: { value: 0.5 } };
const mCld = fmat(
  clU,
  `precision highp sampler3D;` +
    SKYFN +
    `varying vec2 v;uniform sampler3D nz;uniform vec3 uL,uGr;uniform float cov;
const float H0=1.25,H1=3.1;
float den(vec3 p,bool fine){float h=(p.y-H0)/(H1-H0);if(h<0.||h>1.)return 0.;vec3 q=p+vec3(uT*.012,0.,uT*.005);float cv=texture(nz,vec3(q.xz*.034,.37)).b*.6+texture(nz,vec3(q.xz*.09+.3,.71)).b*.4;cv=smoothstep(.72-cov*.55,.90-cov*.42,cv);if(cv<.02)return 0.;
 float tall=.35+.65*cv;float g=smoothstep(0.,.10,h)*smoothstep(tall,tall*.35,h);float b=texture(nz,q*vec3(.15,.20,.15)).r;float d=clamp((b-(1.-cv*g*.92))/(cv*g*.92+.02),0.,1.);if(!fine||d<=0.)return d;float e=texture(nz,q*.62+vec3(0.,uT*.01,0.)).g,e2=texture(nz,q*1.9).g;d=clamp((d-(e*.62+e2*.38)*.62*(1.-d*.55))/.58,0.,1.);return d;}
void main(){float az=(v.x-.5)*6.2831853,y=v.y*v.y;y=max(y,.004);float c=sqrt(max(0.,1.-y*y));vec3 d=vec3(cos(az)*c,y,sin(az)*c);float mu=dot(d,uL);
 vec3 lit=(uHz*.55+uG*1.5+vec3(.10,.095,.09))*1.55*(1.-uN)+vec3(.10,.13,.19)*uN,amb=(uZ*1.55+uHz*.20)*(1.-uN*.55),low=mix(uHz,uZ,.25)*.62;
 float ph=mix(.62+.55*pow(max(0.,-mu),2.),0.,0.)+2.6*pow(max(mu,0.),14.)+.55*pow(max(mu,0.),3.);
 float t0=H0/y,t1=min(H1/y,t0+11.);vec3 s=vec3(0.);float T=1.;if(t0<70.){float n=float(STEPS),dt=(t1-t0)/n,j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));float dist=t0;
  for(int i=0;i<STEPS;i++){vec3 p=d*(t0+dt*(float(i)+j));float r=den(p,true);if(r>.004){float h=(p.y-H0)/(H1-H0);float od=0.;od+=den(p+uL*.09,true)*.10;od+=den(p+uL*.24,false)*.20;od+=den(p+uL*.55,false)*.36;od+=den(p+uL*1.1,false)*.6;
    float be=max(exp(-od*5.2),exp(-od*1.25)*.32),pw=1.-.75*exp(-r*7.);vec3 L=lit*be*pw*ph*1.35+mix(low,amb,smoothstep(0.,.75,h))*(.55+.45*h);float a=1.-exp(-r*dt*11.);s+=T*a*L;T*=1.-a;if(T<.02)break;}}
  float f=exp(-t0*.036);vec3 hz=haze(d);s=mix(hz*(1.-T),s,f);}
 // high ice above them
 vec2 p=d.xz/(d.y+.09)*.55+vec2(uT*.0035,0.);vec2 w=vec2(fb(p*1.3),fb(p*1.3+4.7));float s1=fb(vec2(dot(p,vec2(.86,.5))*.55,dot(p,vec2(-.5,.86))*4.6)+w*1.9),s2=fb(vec2(dot(p,vec2(.86,.5))*1.7,dot(p,vec2(-.5,.86))*15.)+w*3.);float cir=smoothstep(.48,.86,s1*.72+s2*.30)*smoothstep(.40,.66,fb(p*.5+9.))*smoothstep(.02,.26,d.y)*.42;s+=T*cir*mix(amb,lit,.72);T*=1.-cir;
 float e=smoothstep(.004,.05,y);gl_FragColor=vec4(s*e,mix(1.,T,e));}`
);
mCld.defines = { STEPS: LOWQ ? 14 : 34 };
function updClouds(all) {
  const n = all ? CLD.strips : 1;
  CLD.cov = damp(CLD.cov, CLD.tc, 0.06, 0.016);
  clU.cov.value = CLD.cov;
  clU.uL.value.copy(SUN.night > 0.6 ? skyU.uMoon.value : SUN.dir);
  clU.uL.value.y = Math.max(clU.uL.value.y, 0.06);
  clU.uL.value.normalize();
  for (let k = 0; k < n; k++) {
    const i = CLD.i++ % CLD.strips,
      w = CLD.w / CLD.strips;
    CLD.rt.scissorTest = true;
    CLD.rt.scissor.set(Math.floor(i * w), 0, Math.ceil(w) + 1, CLD.h);
    const a = R.autoClear;
    R.autoClear = false;
    pass(mCld, CLD.rt);
    R.autoClear = a;
  }
  R.setRenderTarget(null);
}
skyU.uCl.value = CLD.rt.texture;
