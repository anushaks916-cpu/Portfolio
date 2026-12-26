// The office photo defines the world: its lens, its horizon and the distance to its window wall.
export const PHOTO = { w: 2000, h: 1125, f: 1600, cx: 1000, cy: 454, wall: 4.69 };
export const DESK = { y: -0.517, x0: -0.856, x1: 0.844, front: -2.5, back: -3.3, t: 0.029 };

export const VS = `#version 300 es
precision highp float; precision highp int;
uniform vec3 uO,uU,uV,uCam; uniform vec2 uPP; uniform vec4 uTurn,uProj,uRect; uniform float uPad; uniform int uMode;
out vec2 vUv; out vec3 vPos; out float vZ;
void main(){
  vec2 a=vec2(gl_VertexID&1,gl_VertexID>>1); vec2 q=a*(1.+2.*uPad)-uPad; vUv=uRect.xy+q*uRect.zw;
  vec3 p=uO+uU*q.x+uV*q.y; vPos=p; vec3 v=p-uCam;
  v=vec3(uTurn.x*v.x+uTurn.y*v.z,v.y,-uTurn.y*v.x+uTurn.x*v.z); // yaw
  v=vec3(v.x,uTurn.z*v.y-uTurn.w*v.z,uTurn.w*v.y+uTurn.z*v.z); // pitch
  float z=-v.z; vZ=z;
  gl_Position=vec4(v.x*uProj.x+(2.*uPP.x-1.)*z, v.y*uProj.y+(1.-2.*uPP.y)*z, z-.06, z);
}`;

export const FS = `#version 300 es
precision highp float; precision highp int;
in vec2 vUv; in vec3 vPos; in float vZ; out vec4 o;
uniform sampler2D uT,uT2,uT3; uniform int uMode;
uniform float uMix,uDay,uLens,uFocus,uMaxBlur,uXBlur,uAlpha,uClip,uTime;
uniform vec3 uCam,uBulb,uTint; uniform vec4 uP,uCover;
const float GA=2.39996323;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec2 dx,dy;
vec4 tap(sampler2D t,vec2 uv,vec2 gx,vec2 gy){
  vec4 c=textureGrad(t,uv,gx,gy);
  if(uClip>.5){vec2 e=min(uv,1.-uv)/max(abs(gx)+abs(gy),vec2(1e-6));c*=clamp(min(e.x,e.y)+.5,0.,1.);}
  return c;
}
// lens blur: a disc of samples as wide as the circle of confusion
vec4 blur(sampler2D t,vec2 uv,float r){
  if(r<.6)return tap(t,uv,dx*.75,dy*.75);
  vec4 s=vec4(0);float rot=hash(gl_FragCoord.xy)*6.2832,k=max(1.,r*.42);
  for(int i=0;i<22;i++){float a=float(i)*GA+rot,q=sqrt((float(i)+.5)/22.)*r;s+=tap(t,uv+dx*cos(a)*q+dy*sin(a)*q,dx*k,dy*k);}
  return s/22.;
}
// after dark: warm light from under the shade, cool spill from the city
vec3 night(vec3 c,float k){float r=length(vPos-uBulb);float L=1.05/(1.+pow(r/.50,2.1));return c*(vec3(.150,.168,.225)+vec3(1.,.74,.46)*L*k);}
void main(){
  dx=dFdx(vUv);dy=dFdy(vUv);
  float coc=min(uMaxBlur,uLens*abs(vZ-uFocus)/max(vZ,.05));
  coc=max(0.,coc-.9)+uXBlur;
  // reflections only exist where the line of sight meets the desk
  float seen=1.;
  if(uP.w<0.&&uMode!=4){vec3 e=uCam+(vPos-uCam)*(-.517-uCam.y)/min(vPos.y-uCam.y,-1e-4);
    seen=smoothstep(0.,.004,-2.5-e.z)*smoothstep(0.,.004,e.x+.856)*smoothstep(0.,.004,.844-e.x)*exp((vPos.y+.517)*5.);}
  vec4 c;
  if(uMode==0){ // photo cut-out
    c=blur(uT,vUv,coc); if(uMix>0.)c=mix(c,blur(uT2,vUv,coc),uMix);
    float side=clamp(.75+(vUv.x-.5)*2.*uP.x*sign(uBulb.x-vPos.x),.12,1.6);
    vec3 n=uP.z>.0?c.rgb*uTint:night(c.rgb,side*uP.y);
    c.rgb=mix(n,c.rgb*uTint,uDay);
  }else if(uMode==1){ // city outside
    c=mix(blur(uT2,vUv,coc),blur(uT,vUv,coc),uDay);
  }else if(uMode==2){ // room
    c=blur(uT,vUv,coc); c.rgb=mix(c.rgb,vec3(.88,.90,.91)*c.a,uP.x*uDay); vec3 d=vPos-uBulb; d.z*=.55; float L=.85/(1.+pow(length(d)/.75,2.4));
    c.rgb=mix(c.rgb*(vec3(.075,.088,.13)+vec3(1.,.72,.44)*L),c.rgb,uDay);
  }else if(uMode==3){ // oak desk top, reflecting the window
    vec3 w=blur(uT,vUv,coc).rgb; w=pow(w,vec3(1.08))*vec3(1.36,1.20,1.04);
    vec3 V=normalize(vPos-uCam); vec3 R=vec3(V.x,-V.y,V.z);
    float t=(-${PHOTO.wall.toFixed(2)}-vPos.z)/min(V.z,-.02); vec3 h=vPos+R*t;
    vec2 ph=vec2(${PHOTO.cx}.+h.x/${PHOTO.wall.toFixed(2)}*${PHOTO.f}.,${PHOTO.cy}.-h.y/${PHOTO.wall.toFixed(2)}*${PHOTO.f}.)/vec2(${PHOTO.w}.,${PHOTO.h}.);
    float rough=4.6+dot(w,vec3(.6)); vec4 rm=textureLod(uT2,ph,rough);
    vec3 ct=mix(vec3(.03,.035,.06),textureLod(uT3,ph,rough).rgb,uDay);
    vec3 refl=rm.rgb*mix(.08,1.,uDay)+ct*(1.-rm.a);
    float F=.035+.55*pow(1.-clamp(-V.y,0.,1.),5.);
    float ao=.82+.18*smoothstep(${DESK.back.toFixed(2)},${(DESK.back + 0.25).toFixed(2)},vPos.z);
    vec3 day=w*.86*ao+refl*F*.95;
    float r=length((vPos.xz-uBulb.xz)*vec2(1.,1.12)); float pool=.98*exp(-pow(r/.44,1.6))+.30*exp(-r*1.5);
    vec3 nt=w*(vec3(.105,.118,.160)+vec3(1.,.80,.59)*pool)+refl*F*.8;
    float k=(uBulb.z-vPos.z)/min(R.z,-.02); vec3 q=vPos+R*k-uBulb;
    nt+=vec3(1.,.72,.42)*.4*F*exp(-dot(q.xy*vec2(5.,4.),q.xy*vec2(5.,4.)));
    c=vec4(mix(nt,day,uDay),1.);
    vec2 e=min(vUv-uCover.xy,uCover.zw-vUv)/max(abs(dx)+abs(dy),vec2(1e-6)); c*=clamp(min(e.x,e.y)/(1.+coc)+.5,0.,1.);
  }else if(uMode==4){ // soft shadow on a rounded box. uP: half size, corner, softness in metres
    vec2 p=(vUv-.5)*uCover.zw, q=abs(p)-uP.xy+uP.z; float d=length(max(q,0.))+min(max(q.x,q.y),0.)-uP.z;
    float a=1.-smoothstep(-uP.w,uP.w,d); if(uCover.x>0.)a*=pow(1.-clamp(vUv.y,0.,1.),uCover.x);
    a*=uAlpha; o=vec4(uTint*a,a); return;
  }else if(uMode==5){ // glow, added on top
    float g=pow(clamp(1.-length((vUv-.5)*2.),0.,1.),uP.x);
    o=vec4(max(uTint*g*uAlpha+(hash(gl_FragCoord.xy)-.5)/160.*step(.001,g),0.),0.); return;
  }else if(uMode==6){ // live display
    c=blur(uT,vUv,coc); float g=smoothstep(0.,.5,1.-abs(vUv.x*.9+vUv.y*.55-.42)*2.6)*.5;
    c.rgb+=c.a*g*mix(vec3(.018,.015,.012),vec3(.05),uDay); c*=uMix;
  }else{ // notebook page, with ink being written on it
    c=blur(uT,vUv,coc); vec4 ink=textureGrad(uT2,vUv,dx*.8,dy*.8); float tm=ink.a>.01?ink.r/ink.a:0.;
    float a=ink.a*smoothstep(tm-.002,tm+.012,uMix*1.02);
    c.rgb=mix(c.rgb,c.rgb*vec3(.10,.15,.36),a*.95);
    c.rgb=mix(night(c.rgb,.75*uP.y),c.rgb*uTint,uDay);
  }
  c*=uAlpha*seen; c.rgb+=(hash(gl_FragCoord.xy+uTime)-.5)/128.*c.a; o=c;
}`;
