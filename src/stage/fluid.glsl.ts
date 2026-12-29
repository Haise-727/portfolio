/** The fluid. A slab (the page), a pill (the button) and the threads between them, ray marched as one body. */
export const N = 8;
export const FRAG = /* glsl */ `#version 300 es
precision highp float;
#define N ${N}
out vec4 o;
uniform vec2 res, view;            // pixels, and the size of the z=0 plane in units
uniform float D;
uniform mat3 pageR, pillR, scrR;   // world to local
uniform vec3 pageP, pillP, scrP;
uniform vec4 pageB;                // half size xyz, rounding
uniform vec4 pillB;                // half width, half height, half depth, edge rounding
uniform vec4 A[N], B[N], C[N];     // root+radius, attach+radius, (h1,h2,bend,min radius)
uniform float k1, k2, on, scrOn;
uniform vec4 rip;                  // ripple: centre xy, age, strength
uniform vec4 dent;                 // mouse: page xy, strength, width
uniform sampler2D env, irr, pageT, pillT, pillT2, scrT;
uniform vec4 lab;                  // size in units of the two labels
uniform float roll, envRot, envRotX, shade;
uniform vec2 pageUV;               // page texture size in units
uniform vec4 scrB;                 // half width, bottom, top (units), rounding
uniform vec4 scrUV;                // units to uv: offset xy, scale xy
uniform vec3 colPage, colPill, ink, inkPill, back, back2;
uniform float dome, focus, lodP, gloss, scrFade, pillFlat, pageInk;
uniform vec3 scrPaper;
uniform float flatBack;               // 1: the backdrop is a plain colour and must stay exact
uniform float clear, scrClear;
uniform vec2 wave;                     // folds of the page: height, time
uniform vec4 bound;                    // a ball around the pill and its threads: nothing of them is outside
uniform int steps, shSteps, aoSteps;  // fewer on weak computers

float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
vec2 smix(vec2 a,vec2 b,float k){float h=max(k-abs(a.x-b.x),0.)/k;float m=h*h*.5,s=h*h*k*.25;
  return a.x<b.x?vec2(a.x-s,mix(a.y,b.y,m)):vec2(b.x-s,mix(b.y,a.y,m));}

float sdPill(vec3 p){                       // a stadium with depth and soft edges
  vec4 b=pillB; float r=b.w; float R=min(b.y,b.x);
  R=mix(R,min(R,.30),pillFlat);
  vec2 q=abs(p.xy)-vec2(b.x-R,b.y-R);
  float d2=length(max(q,0.))+min(max(q.x,q.y),0.)-R;
  float u=1.-clamp(-d2/R,0.,1.); float hz=b.z+dome*(1.-u*u);
  vec2 w=vec2(d2+r,abs(p.z)-hz+r);
  return (min(max(w.x,w.y),0.)+length(max(w,0.))-r)*mix(1.,.9,step(.001,dome));
}
float sdSlab(vec3 p){
  float z=0.;
  if(rip.w>.0005){float r=length(p.xy-rip.xy);z+=rip.w*sin(r*2.6-rip.z*7.)*exp(-abs(r-rip.z*2.6)*.8);}
  if(abs(dent.z)>.0005){vec2 e=p.xy-dent.xy;z+=dent.z*exp(-dot(e,e)/dent.w);}
  if(wave.x>.0005){                      // slow folds over the whole sheet: gentle under the words, none under the button, the links and the address
    vec2 e=p.xy; float t=wave.y*.22;
    float words=max(smoothstep(2.6,-.8,e.x),.8*smoothstep(-1.4,.0,e.y)), pill=smoothstep(2.1,.2,length(max(abs(e-vec2(3.62,-2.58))-vec2(1.3,.2),0.))-1.2);
    vec2 b=inkPill.x>.5?abs(e-vec2(3.6,-4.22))-vec2(2.1,.1):abs(e-vec2(5.05,3.83))-vec2(1.75,.1); float flat1=smoothstep(1.,.1,length(max(b,0.)));
    vec2 q=e*.62+.55*vec2(sin(e.y*.9+t*2.),cos(e.x*.7-t*1.6)); q+=.28*vec2(sin(q.y*2.3-t*2.2),cos(q.x*1.9+t));
    float f=sin(q.x*1.5+q.y*2.2)*.6+.3*sin(q.x*3.1-q.y*1.4+t*3.);
    z+=wave.x*(f-.2)*(1.-.62*words)*(1.-pill)*(1.-.9*flat1); }
  p.z+=pageB.z-z;
  vec3 q=abs(p)-pageB.xyz+pageB.w;
  return (length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-pageB.w)*mix(1.,.72,step(.0005,wave.x));
}
vec2 threads(vec3 p){
  vec2 d=vec2(1e3,0.);
  for(int i=0;i<N;i++){
    vec3 a=A[i].xyz,b=B[i].xyz,ab=b-a; float L=max(length(ab),.001);
    vec3 pa=p-a; float h=clamp(dot(pa,ab)/(L*L),0.,1.);
    vec3 c=a+ab*h; vec3 bn=vec3(1.,0.,0.)-ab*(ab.x/(L*L)); c+=bn*C[i].z*sin(h*3.14159);   // bend only sideways, or thin threads vanish
    float s=h<.46?1.-h/.46:(h-.46)/.54, r=C[i].w+(mix(A[i].w,B[i].w,step(.5,h))-C[i].w)*pow(s,2.1);
    if(h>C[i].x&&h<C[i].y) r=-clamp(min(h-C[i].x,C[i].y-h)*L*1.2,0.,.9);   // the gap after it snaps
    else { float g=h<=C[i].x?(C[i].x-h):(h-C[i].y); if(C[i].x<C[i].y) r*=clamp(sqrt(g*9.),0.,1.); }
    float e=(length(p-c)-r)*.75;
    float f=e<d.x?1.:0.; d=smix(d,vec2(e,i==N-1?1.:smoothstep(.08,.66,h)),.34);
  }
  return d;
}
float sdScr(vec3 p){
  vec2 c=vec2(0.,(scrB.y+scrB.z)*.5),h=vec2(scrB.x,(scrB.z-scrB.y)*.5);
  float R=min(scrB.w,h.y);
  vec2 q=abs(p.xy-c)-h+R; float d=length(max(q,0.))+min(max(q.x,q.y),0.)-R;
  vec2 w=vec2(d+.03,abs(p.z+.09)-.09+.03);
  return min(max(w.x,w.y),0.)+length(max(w,0.))-.03;
}
// x distance, y how much of it is pill, z what: 0 fluid, 1 screen
vec3 whole(vec3 p){
  vec2 d=vec2(sdPill(pillR*(p-pillP)),1.);
  if(on>.5){
    vec2 s=vec2(sdSlab(pageR*(p-pageP)),0.);
    vec2 t=threads(p);
    s=smix(s,t,k1);
    d=smix(d,s,k2);
  }
  if(scrOn>.5){float e=sdScr(scrR*(p-scrP)); if(e<d.x) return vec3(e,0.,1.);}
  return vec3(d,0.);
}
// the same, but far from the pill only the page is looked at
vec3 map(vec3 p){
  float far=length(p-bound.xyz)-bound.w;
  if(far>1.3&&scrOn<.5) return vec3(on>.5?min(sdSlab(pageR*(p-pageP)),far-.4):far-.4,0.,0.);
  return whole(p);
}
vec3 nrm(vec3 p){vec2 e=vec2(.0035,-.0035);
  return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
vec3 sky(vec3 d,float lod){
  float cx=cos(envRotX),sx=sin(envRotX); d.yz=mat2(cx,-sx,sx,cx)*d.yz;
  vec2 u=vec2(atan(d.x,d.z)/6.28318+.5+envRot,acos(clamp(d.y,-1.,1.))/3.14159);
  vec3 c=textureLod(env,u,lod).rgb; return c*c*12.;
}
vec3 soft(vec3 d){
  float cx=cos(envRotX),sx=sin(envRotX); d.yz=mat2(cx,-sx,sx,cx)*d.yz;
  vec2 u=vec2(atan(d.x,d.z)/6.28318+.5+envRot,acos(clamp(d.y,-1.,1.))/3.14159); vec3 c=textureLod(irr,u,0.).rgb; return c*c*2.;
}
float shadow(vec3 p,vec3 l){
  if(scrOn<.5){vec3 q=p-bound.xyz; float b=dot(q,l), R=bound.w+1.6; if(b*b-dot(q,q)+R*R<0.||(b>0.&&dot(q,q)>R*R)) return 1.;}   // the light never comes near the pill
  float r=1.,t=.05,ph=1e9;
  for(int i=0;i<shSteps;i++){float h=whole(p+l*t).x; if(h<.0005){r=0.;break;}
    float y=h*h/(2.*ph),e=sqrt(max(h*h-y*y,0.)); r=min(r,5.*e/max(.001,t-y)); ph=h; t+=clamp(h*.7,.05,.35); if(t>7.)break;}
  r=clamp(r,0.,1.); return r*r*(3.-2.*r);
}
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 backdrop(vec2 uv){float v=smoothstep(-.75,.8,uv.y+.12*uv.x*uv.x);return mix(back2,back,v);}
void main(){
  vec2 uv=(gl_FragCoord.xy/res-.5);
  vec3 ro=vec3(0,0,D), rd=normalize(vec3(uv*view,-D));
  float t=max(0.,D-6.5), hit=0., near=1e3; vec3 m;
  if(scrOn<.5){                          // jump over the empty space in front
    vec3 oc=ro-bound.xyz; float b=dot(oc,rd), R=bound.w+.2, q=b*b-dot(oc,oc)+R*R, first=q>0.?-b-sqrt(q):1e3;
    if(on>.5){vec3 lo=pageR*(ro-pageP), ld=pageR*rd; float s=(.2+wave.x*1.1-lo.z)/ld.z; first=min(first,ld.z<-.001&&s>0.?s:0.);}
    t=max(t,first);
  }
  for(int i=0;i<steps;i++){
    m=map(ro+rd*t); if(m.x<.0012*t*.12){hit=1.;break;}
    near=min(near,m.x/t); t+=m.x*.86; if(t>46.)break;
  }
  vec3 c=backdrop(uv);
  if(hit>.5){
    vec3 p=ro+rd*t,n=nrm(p),v=-rd,l=normalize(vec3(-.45,.8,.75));
    vec3 alb; float matt=1.,rough=gloss;
    if(m.z<.5){
      vec3 q=pillR*(p-pillP), g=pageR*(p-pageP);
      alb=mix(colPage,colPill,smoothstep(.25,.75,m.y));
      // words on the pill
      vec3 qn=pillR*n;
      if(m.y>.5&&qn.z>.2){float H2=2.*pillB.y; vec2 w1=(q.xy-vec2(0.,roll*H2))/lab.xy+.5,w2=(q.xy+vec2(0.,(1.-roll)*H2))/lab.zw+.5;
        vec4 T=vec4(0.); 
        if(roll<1.&&all(greaterThan(w1,vec2(0.)))&&all(lessThan(w1,vec2(1.)))) T=textureLod(pillT,w1,lodP);
        if(roll>0.&&all(greaterThan(w2,vec2(0.)))&&all(lessThan(w2,vec2(1.)))) {vec4 V=textureLod(pillT2,w2,lodP); T=V+T*(1.-V.a);}
        vec3 tc=T.rgb/max(T.a,.001); alb=mix(alb,tc*tc,T.a); matt=1.-.93*T.a;}
      // words on the page
      if(on>.5&&m.y<.5){vec2 w=g.xy/pageUV+.5; vec4 T=texture(pageT,w)*pageInk;
        if(all(greaterThan(w,vec2(0.)))&&all(lessThan(w,vec2(1.)))&&(pageR*n).z>.3) {{vec3 tc=T.rgb/max(T.a,.001);alb=mix(alb,tc*tc,T.a);}; matt=1.-.93*T.a;}}
    } else {
      vec3 g=scrR*(p-scrP); vec2 w=g.xy*scrUV.zw+scrUV.xy;
      alb=texture(scrT,w).rgb; alb*=alb; rough=.35;
      {vec2 e=abs(g.xy)-vec2(0.,pillB.y); float far=max(e.y,0.); alb*=mix(1.,mix(.50,.10,smoothstep(0.,3.6,far)),focus);}
      if((scrR*n).z<.6) alb=vec3(.012);
    }
    float ao=1.,s=1.; if(scrOn>.5||length(p-bound.xyz)<bound.w+3.) for(int i=1;i<=aoSteps;i++){float h=.09*float(i*i);ao-=s*max(0.,h-whole(p+n*h).x)*.9;s*=.55;} ao=mix(clamp(ao,0.,1.),1.,scrOn>.5?0.:smoothstep(1.,3.,length(p-bound.xyz)-bound.w));
    float sh=mix(1.,shadow(p+n*.05,l),shade);
    float nl=clamp(dot(n,l),0.,1.), wrap=clamp((dot(n,l)+.45)/1.45,0.,1.);
    vec3 r=reflect(rd,n); float nv=clamp(dot(n,v),0.,1.);
    float F=.04+.96*pow(1.-nv,5.)*.75;
    if(m.z<.5){
      float a=dot(soft(n),vec3(.333));
      vec3 dif=alb*(.36+.64*a+.52*mix(wrap,1.,.15)*sh)*mix(.45,1.,ao);
      // thick fluid lets a little light through at its thin edges
      float thin=clamp(map(p-n*.32).x+.32,0.,.32)/.32;
      dif+=alb*alb*thin*.35;
      float sheet=wave.x*2.*step(m.y,.5); dif*=mix(vec3(1.),mix(vec3(.60,.68,.86),vec3(1.05,1.02,.97),smoothstep(-.42,.30,dot(n.xy,vec2(-.55,.83)))),min(sheet,1.));   // the folds have a cool side and a warm one
      vec3 sp=sky(r,mix(rough*6.,4.5,min(sheet,1.)))*F*matt*mix(.35,1.,sh)*mix(.4,1.,ao);
      c=dif+sp;
    } else {
      c=alb*mix(.55,1.05,sh)*mix(.6,1.,ao)+sky(r,3.)*F*.22;
      c=mix(c,scrPaper,scrFade);
    }
  }
  c=clamp(c,0.,8.);
  c=c/(1.+max(c-.75,0.)*.55*(1.-flatBack*step(hit,.5)-scrFade*step(.5,hit)*step(.5,m.z)));            // roll off only the highlights, so the colours stay true
  c=sqrt(clamp(c,0.,1.));
  c+=(hash(gl_FragCoord.xy)+hash(gl_FragCoord.yx+7.)-1.)/255.;
  float seen=hit>.5?1.-scrClear*step(.5,m.z):1.-clear*smoothstep(.0,1.,near*res.x/view.x*D);
  o=vec4(c*seen,seen);
}`;
