/**
 * The table of data: a field of blocks. Every block is one row of a small picture that
 * the first pass draws (how high, which colour, how lit). The second pass walks each pixel's ray
 * from block to block. The third one is the lens.
 */
export const SPAN = 256;

/** Pass 1. One pixel is one block. */
export const CELLS = /* glsl */ `#version 300 es
precision highp float;
layout(location=0) out vec4 shape;     // height, light it gives off, half width, half depth
layout(location=1) out vec4 paint;     // colour, and how glossy
uniform vec2 org, size;                // first block of the picture, and size of a block
uniform float time, power;
uniform vec3 mouse, trail;             // where the hand is on the ground, and how strong
float h1(vec2 q){vec3 a=fract(vec3(q.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float n2(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float bell(float x,float w){return exp(-x*x/(w*w));}
struct Block{float h,lit;vec2 w;vec3 c;float gloss;};

// a table: long rows, a query runs through it and the rows it finds light up
Block table(vec2 c,vec2 q){
  float r=h1(c+3.),scan=mod(time*6.,74.)-52.,d=-q.y-scan*1.-8., near=smoothstep(9.,0.,d)*step(0.,d);
  float found=step(.90,r), s=n2(q*vec2(.10,.13)+vec2(0.,time*.12));
  float lit=found*(.16+near*1.2), head=bell(d,.8);
  vec3 col=mix(vec3(.020,.020,.023),vec3(.045,.044,.046),h1(c+9.)); col=mix(col,vec3(1.,.43,.0),found);
  return Block(.25+1.5*s*s+found*.25+near*found*.5+head*.35,lit,vec2(.47,.43),col,1.);}
void main(){
  vec2 c=org+floor(gl_FragCoord.xy),q=c*size; Block a=table(c,q);
  // the hand pushes the blocks near it up, and they sink again behind it
  float m=exp(-dot(q-mouse.xy,q-mouse.xy)/7.)*mouse.z+exp(-dot(q-trail.xy,q-trail.xy)/11.)*trail.z*.6;
  a.h+=m*power;
  shape=vec4(a.h,a.lit,a.w); paint=vec4(a.c,a.gloss);
}`;

/** Pass 2. Light, shadow and one reflection, block by block. */
export const LIGHT = /* glsl */ `#version 300 es
precision highp float; precision highp int;
out vec4 o;
uniform sampler2D shape, paint, env, irr;
uniform vec2 res, org, size, shift, jitter;
uniform vec3 eye, right, up, ahead, sun, sunCol, fog, fogUp;
uniform float zoom, top, reach, amb, shine, focus, lens, envRot;
uniform int walk, bounce, dark;
#define S ${SPAN}
vec4 S0(ivec2 c){return texelFetch(shape,clamp(c,ivec2(0),ivec2(S-1)),0);}
vec4 P0(ivec2 c){return texelFetch(paint,clamp(c,ivec2(0),ivec2(S-1)),0);}
float h1(vec2 q){vec3 a=fract(vec3(q.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
vec3 sky(vec3 d,float lod){vec2 u=vec2(atan(d.x,d.z)/6.28318+.5+envRot,acos(clamp(d.y,-1.,1.))/3.14159);vec3 c=textureLod(env,u,lod).rgb;return c*c*12.;}
vec3 soft(vec3 d){vec2 u=vec2(atan(d.x,d.z)/6.28318+.5+envRot,acos(clamp(d.y,-1.,1.))/3.14159);vec3 c=textureLod(irr,u,0.).rgb;return c*c*2.;}
vec3 air(vec3 d){return mix(fog,fogUp,smoothstep(-.02,.42,d.y));}
float box(vec3 q,vec3 b,float r){vec3 d=abs(q)-b+r;return length(max(d,0.))+min(max(d.x,max(d.y,d.z)),0.)-r;}
const float R=.085, DEEP=3.;
// middle and half size of a block, in units
void body(ivec2 c,vec4 s,out vec3 m,out vec3 b){vec2 w=(vec2(c)+org)*size;m=vec3(w.x,(s.x-DEEP)*.5,w.y);b=vec3(s.z*size.x,(s.x+DEEP)*.5,s.w*size.y);}

// walk the ray from block to block. fine: follow the round edges. returns the distance, or -1
float march(vec3 ro,vec3 rd,int most,bool fine,float far,out ivec2 at,out float floor1){
  floor1=0.; at=ivec2(0);
  float t=rd.y<0.&&ro.y>top?(top-ro.y)/rd.y:0.; if(ro.y>top&&rd.y>=0.) return -1.;
  vec2 q=(ro.xz+rd.xz*t)/size-org+.5, d=rd.xz/size; ivec2 c=ivec2(floor(q)), st=ivec2(sign(d)); vec2 inv=1./max(abs(d),1e-5);
  vec2 nx=t+(mix(q-floor(q),1.-(q-floor(q)),step(0.,d)))*inv; 
  for(int i=0;i<most;i++){
    float leave1=min(nx.x,nx.y); vec4 s=S0(c);
    float y0=ro.y+rd.y*t,y1=ro.y+rd.y*leave1;
    if(min(y0,y1)<s.x){
      vec3 m,b; body(c,s,m,b);
      if(fine){ float u=t; for(int k=0;k<14;k++){float e=box(ro+rd*u-m,b,min(R,s.z*.6)); if(e<.0006*u+.0004){at=c;return u;} u+=e; if(u>leave1+.002)break;} }
      else { vec3 k=1./rd,n=k*(ro-m),a=abs(k)*b; float tn=max(max(-n.x-a.x,-n.y-a.y),-n.z-a.z),tf=min(min(-n.x+a.x,-n.y+a.y),-n.z+a.z); if(tn<tf&&tf>.001){at=c;return max(tn,.001);} }
    }
    if(y1<0.&&rd.y<0.){float u=-ro.y/rd.y; at=c; floor1=1.; return max(u,.001);}
    if(rd.y>0.&&y1>top) return -1.;
    t=leave1; if(t>far) return -1.;
    if(nx.x<nx.y){nx.x+=inv.x;c.x+=st.x;}else{nx.y+=inv.y;c.y+=st.y;}
  }
  return -1.;
}
// soft shadow: how closely the ray to the sun passes over each block
float shade(vec3 p,vec3 l){
  vec2 q=p.xz/size-org+.5,d=l.xz/size; ivec2 c=ivec2(floor(q)),st=ivec2(sign(d)); vec2 inv=1./max(abs(d),1e-5),nx=mix(fract(q),1.-fract(q),step(0.,d))*inv; float t=0.,r=1.;
  for(int i=0;i<dark;i++){
    if(nx.x<nx.y){t=nx.x;nx.x+=inv.x;c.x+=st.x;}else{t=nx.y;nx.y+=inv.y;c.y+=st.y;}
    float y=p.y+l.y*t; if(y>top) break; float h=S0(c).x; r=min(r,.5+(y-h)/(.10+t*.16)); if(r<0.) return 0.;
  }
  r=clamp(r,0.,1.);return r*r*(3.-2.*r);
}
void main(){
  vec2 uv=((gl_FragCoord.xy+jitter)/res*2.-1.-shift)*vec2(res.x/res.y,1.); vec3 rd=normalize(ahead*zoom+right*uv.x+up*uv.y);
  ivec2 at; float ground1; float t=march(eye,rd,walk,true,reach,at,ground1); vec3 bg=air(rd), c=bg; float z=reach;
  if(t>0.){
    vec3 p=eye+rd*t; z=t; vec4 s=S0(at),a=P0(at); vec3 n=vec3(0.,1.,0.),m,b;
    if(ground1<.5){body(at,s,m,b);vec2 e=vec2(.004,0.);float r=min(R,s.z*.6);vec3 q=p-m;float d=box(q,b,r);n=normalize(vec3(box(q+e.xyy,b,r),box(q+e.yxy,b,r),box(q+e.yyx,b,r))-d);}
    else a=vec4(a.rgb*.25,0.);
    // how much sky the neighbours leave, and the light they give
    float block=0.; vec3 glow=vec3(0.); vec2 inCell=p.xz/size-org-vec2(at);
    for(int i=0;i<8;i++){ivec2 k=i<4?ivec2(i%2*(i<2?1:-1)+0,(1-i%2)*(i<2?1:-1)):ivec2(i<6?1:-1,i%2*2-1); vec4 e=S0(at+k);
      vec2 g=(vec2(k)*.5-inCell)*size+vec2(k)*.0; float d=max(length(g),.12), rise=e.x-p.y; block+=max(0.,rise)/(max(0.,rise)+d*1.6+.25)*(i<4?.17:.07)*(.35+.65*max(0.,.4+dot(n.xz,vec2(k))));
      if(e.y>.02) glow+=P0(at+k).rgb*e.y*.5/(.5+d*d*2.+max(0.,-rise)*1.4);}
    float open=clamp(1.-block,0.,1.); if(n.y<.5) open*=clamp(.42+p.y/max(s.x,.3)*.58,.0,1.); if(ground1>.5) open*=.35;
    float nl=max(dot(n,sun),0.), sh=nl>0.&&ground1<.5?shade(p+n*.02,sun):0.;
    vec3 dif=a.rgb*(soft(n)*amb*open+sunCol*nl*sh)+a.rgb*glow;
    dif+=a.rgb*s.y*2.6*(.55+.45*n.y);
    vec3 r=reflect(rd,n); float nv=clamp(dot(n,-rd),0.,1.),F=(.04+.96*pow(1.-nv,5.))*(.35+.65*a.a);
    vec3 mir=min(sky(r,mix(5.,2.6,a.a)),vec3(2.2))*shine*mix(.25,1.,open);
    if(bounce>0&&a.a>.3&&ground1<.5&&t<reach*.55){ivec2 k;float g;float u=march(p+n*.02,r,bounce,false,24.,k,g);
      if(u>0.){vec4 e=S0(k),w=P0(k);mir=g>.5?fog*.05:w.rgb*(soft(-r)*amb*.7+sunCol*.35)+w.rgb*e.y*3.;}}
    c=dif+mir*F*a.a*1.4;
    c=mix(c,bg,1.-exp(-pow(t/reach*1.55,2.6)));
  }
  float coc=clamp(abs(z-focus)/max(z,.1)*lens,0.,1.);
  o=vec4(min(c,vec3(24.)),coc);
}`;

/** Pass 3. The lens: things out of focus go soft, bright things bleed a little, and the picture becomes a photo. */
export const LENS = /* glsl */ `#version 300 es
precision highp float;
out vec4 o;
uniform sampler2D pic; uniform vec2 res; uniform float blur, time, expo, seen, edge; uniform vec4 calm; uniform vec3 calmCol; uniform int taps;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
  vec2 uv=gl_FragCoord.xy/res; vec4 m=textureLod(pic,uv,0.); vec3 c=m.rgb; float w=1.,own=m.a*blur*res.y; float a=hash(gl_FragCoord.xy)*6.283;
  for(int i=0;i<taps;i++){float k=sqrt((float(i)+.5)/float(taps)),r=k*blur*res.y; a+=2.39996; vec2 d=vec2(cos(a),sin(a))*r; vec4 s=textureLod(pic,uv+d/res,max(0.,log2(max(1.,r*m.a*.35))));
    float g=smoothstep(r-1.5,r+1.5,max(s.a<m.a?s.a:min(s.a,m.a*1.6+.02),0.)*blur*res.y); c+=s.rgb*g; w+=g;}
  c/=w;
  vec3 b=textureLod(pic,uv,4.).rgb*.5+textureLod(pic,uv,5.5).rgb*.35+textureLod(pic,uv,7.).rgb*.25; c+=max(b-.75,0.)*.22;
  // a quiet side for the words
  float q=(1.-smoothstep(calm.x,calm.y,uv.x))*calm.z; c=mix(c,calmCol,q); float q2=calm.w<1.?smoothstep(calm.w-.16,calm.w+.10,uv.y)*.92:0.; c=mix(c,calmCol,q2);
  c*=expo; c=c/(1.+max(c-.88,0.)*.7); vec2 v=uv-.5; c*=1.-dot(v,v)*edge;
  c=sqrt(clamp(c,0.,1.)); c+=(hash(gl_FragCoord.xy+fract(time)*61.)-.5)*.018;
  o=vec4(c,1.)*seen;
}`;
