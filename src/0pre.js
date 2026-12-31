/* ---------- shader surgery shared by every lit surface ---------- */
// GU is one set of live uniforms that every standard material reads
const GU = {
  gSky: { value: null },
  gSkyR: { value: new THREE.Vector4(-380, -380, 760, 140) },
  gSkyOn: { value: 0 },
  gT: { value: 0 },
  gFr: { value: 0 },
  gPen: { value: 0.03 },
  gInd: { value: new THREE.Color(0.1, 0.075, 0.05) },
  gNz: { value: null }
};
{
  const SC = THREE.ShaderChunk;
  // two cascades drive one sun. The near one is fine and gets softer with distance from whatever casts it.
  SC.shadowmap_pars_fragment += `
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 1
uniform float gPen,gFr;
float ignz(vec2 p){return fract(52.9829189*fract(dot(p+5.588238*mod(gFr,16.),vec2(.06711056,.00583715))));}
float sunNear(vec3 c,float bias){float z=c.z+bias;float rn=ignz(gl_FragCoord.xy)*6.2832;vec2 tx=1./directionalLightShadows[0].shadowMapSize;float bs=0.,bn=0.;
 for(int i=0;i<8;i++){float r=sqrt((float(i)+.5)/8.)*14.,a=rn+float(i)*2.39996;float d=unpackRGBAToDepth(texture2D(directionalShadowMap[0],c.xy+vec2(cos(a),sin(a))*r*tx));if(d<z){bs+=d;bn+=1.;}}
 if(bn<.5)return 1.;float pen=clamp((z-bs/bn)*gPen*directionalLightShadows[0].shadowMapSize.x*7.,1.1,15.);float s=0.;
 for(int i=0;i<14;i++){float r=sqrt((float(i)+.5)/14.)*pen,a=rn+float(i)*2.39996;s+=step(z,unpackRGBAToDepth(texture2D(directionalShadowMap[0],c.xy+vec2(cos(a),sin(a))*r*tx)));}return s/14.;}
float sunFar(vec3 c,float bias){float z=c.z+bias;float rn=ignz(gl_FragCoord.xy)*6.2832;vec2 tx=1./directionalLightShadows[1].shadowMapSize;float s=0.;for(int i=0;i<6;i++){float r=sqrt((float(i)+.5)/6.)*1.6,a=rn+float(i)*2.39996;s+=step(z,unpackRGBAToDepth(texture2D(directionalShadowMap[1],c.xy+vec2(cos(a),sin(a))*r*tx)));}return s/6.;}
float sunShade(){vec3 n=vDirectionalShadowCoord[0].xyz,f=vDirectionalShadowCoord[1].xyz;vec2 e=abs(n.xy-.5)*2.;float k=smoothstep(.86,.98,max(e.x,e.y));vec2 g=abs(f.xy-.5)*2.;float far=max(g.x,g.y)>.99?1.:0.;float s=1.;if(k<1.)s=sunNear(n,directionalLightShadows[0].shadowBias);if(k>0.){float q=far>.5?1.:sunFar(f,directionalLightShadows[1].shadowBias);s=mix(s,q,k);}return s;}
#endif
`;
  const L = SC.lights_fragment_begin,
    a = L.indexOf('#if ( NUM_DIR_LIGHTS > 0 )'),
    b = L.indexOf('#if ( NUM_RECT_AREA_LIGHTS');
  SC.lights_fragment_begin =
    L.slice(0, a) +
    `#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	getDirectionalLightInfo(directionalLights[0],directLight);
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 1
	if(receiveShadow&&dot(geometryNormal,directLight.direction)>-.02)directLight.color*=sunShade();
	#endif
	RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
` +
    L.slice(b);
  // how much open sky a point can see, read from a depth map looking straight down on the world
  SC.lights_pars_begin += `
uniform sampler2D gSky;uniform vec4 gSkyR;uniform float gSkyOn,uDust,uGrm,uPeel,gT;uniform sampler2D gNz;uniform vec3 gInd;
float skyTop(vec2 u){vec4 k=texture2D(gSky,u);return k.r;}
float skySee(vec3 w,vec3 n){if(w.x>600.)return 0.;if(gSkyOn<.5)return 1.;vec3 p=w+n*.35;float s=0.;float rn=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832;for(int i=0;i<7;i++){float r=i==0?0.:.7+float(i)*.62,a=rn+float(i)*2.39996;vec2 q=p.xz+vec2(cos(a),sin(a))*r+n.xz*r*.7;float t=skyTop((q-gSkyR.xy)/gSkyR.z);s+=1.-smoothstep(.15+r*.28,.75+r*.8,t-p.y);}return s/7.;}
`;
  SC.lights_fragment_maps += `
#if defined( RE_IndirectDiffuse )
	{vec3 wP=cameraPosition-transpose(mat3(viewMatrix))*vViewPosition,wN=normalize(transpose(mat3(viewMatrix))*geometryNormal);float sv=skySee(wP,wN);float si=mix(.10,1.,sv*sv*.35+sv*.65);iblIrradiance*=si;irradiance*=si;irradiance+=gInd*(1.-sv);
	#if defined( RE_IndirectSpecular )
	radiance*=mix(.16,1.,sv);
	#endif
	}
#endif
`;
  // sand settles on whatever faces up
  SC.roughnessmap_fragment += `
#ifdef STANDARD
	#ifdef FLAT_SHADED
	vec3 vNq=cross(dFdx(vViewPosition),dFdy(vViewPosition));
	#else
	vec3 vNq=vNormal;
	#endif
	// years of it: water stains, soot in the corners, paint that has let go
	if(uGrm>0.){vec3 wP=cameraPosition-transpose(mat3(viewMatrix))*vViewPosition,wN=normalize(transpose(mat3(viewMatrix))*normalize(vNq)),aN=abs(wN);float fl=smoothstep(.55,.8,aN.y);vec2 q=mix(aN.x>aN.z?wP.zy:wP.xy,wP.xz,step(.6,aN.y));
	vec4 g1=texture2D(gNz,q*.083+.13),g2=texture2D(gNz,q*.31+.41);float g3=texture2D(gNz,q*1.35).g,st=texture2D(gNz,vec2(q.x*.21,q.y*.085)).a;
	float hg=1.4;if(gSkyOn>.5&&wP.x<600.)hg=max(0.,wP.y-texture2D(gSky,(wP.xz-gSkyR.xy)/gSkyR.z).g);
	if(uPeel>0.&&fl<.5){float pe=g2.r*.62+g3*.24+g1.g*.30-.10*smoothstep(.0,2.2,hg);float e=smoothstep(.70,.715,pe),e2=smoothstep(.66,.70,pe)*(1.-e);vec3 bare=vec3(.34,.27,.205)*(.55+.9*g3)*(.6+.8*dot(diffuseColor.rgb,vec3(.6)));diffuseColor.rgb=mix(diffuseColor.rgb*(1.+.10*e2),bare,e*uPeel);diffuseColor.rgb*=1.-.45*uPeel*smoothstep(.70,.722,pe)*(1.-smoothstep(.722,.76,pe));}
	float cr=(1.-smoothstep(.03,.12,g1.b))*smoothstep(.45,.7,g2.r)*uPeel;
	float stain=smoothstep(.42,.86,g1.r*.72+g2.g*.36),drip=smoothstep(.48,.92,st*(.5+.75*g1.g))*(1.-fl),base=exp(-hg*2.6)*(.45+.8*g2.r)*(1.-fl),blot=smoothstep(.40,.80,g2.r*.6+g1.g*.5)*fl;
	float gk=clamp((stain*.62+drip*.55+base*.75+blot*.50+cr*.5)*uGrm,0.,.92);vec3 gc=diffuseColor.rgb*mix(vec3(.30,.245,.19),vec3(.42,.33,.23),g3);diffuseColor.rgb=mix(diffuseColor.rgb*(.90+.24*g3),gc,gk);roughnessFactor=clamp(roughnessFactor*(1.+.25*gk)-.22*uGrm*fl*smoothstep(.55,.25,g2.r),.18,1.);}
	if(uDust>0.){vec3 wP=cameraPosition-transpose(mat3(viewMatrix))*vViewPosition,wN=normalize(transpose(mat3(viewMatrix))*normalize(vNq));vec2 q=wP.xz*2.3;vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);
	#define DH(p) fract(sin(dot(p,vec2(41.3,289.1)))*43758.5)
	float nz=mix(mix(DH(i),DH(i+vec2(1,0)),f.x),mix(DH(i+vec2(0,1)),DH(i+vec2(1,1)),f.x),f.y);float dk=uDust*smoothstep(.45,.95,wN.y+(nz-.5)*.55)*(.45+.55*nz);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.50,.36,.22),clamp(dk,0.,.85));roughnessFactor=mix(roughnessFactor,1.,dk);}
#endif
`;
  const hook = function (q) {
    for (const k in GU) q.uniforms[k] = GU[k];
    q.uniforms.uDust = { value: this.dust || 0 };
    q.uniforms.uGrm = { value: this.grime || 0 };
    q.uniforms.uPeel = { value: this.peel || 0 };
    if (this.sway) {
      q.vertexShader = q.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float gT;')
        .replace(
          '#include <project_vertex>',
          `{
	#ifdef USE_INSTANCING
	vec3 o=instanceMatrix[3].xyz;
	#else
	vec3 o=vec3(modelMatrix[3].xyz);
	#endif
	float k=${this.sway.toFixed(3)}*max(0.,transformed.y);float g=sin(gT*1.3+o.x*.12+o.z*.05)*.5+.5;transformed.x+=k*(.35*g+.16*sin(gT*4.3+o.x*3.+transformed.y*3.));transformed.z+=k*.13*sin(gT*3.6+o.z*3.);}
	#include <project_vertex>`
        );
    }
  };
  THREE.MeshStandardMaterial.prototype.onBeforeCompile = hook;
  THREE.MeshStandardMaterial.prototype.customProgramCacheKey = function () {
    return this.onBeforeCompile === hook ? 'std' + (this.sway || 0) : this.onBeforeCompile.toString();
  };
  THREE.GHOOK = hook;
}
