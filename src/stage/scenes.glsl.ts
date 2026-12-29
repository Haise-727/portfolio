/** The other worlds. Each one is its own drawing, made for the chapter it stands behind. */
const HEAD = /* glsl */ `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 res, mouse; uniform float time, u, v, seen, calmer; uniform vec4 reveal; uniform float levels[48]; uniform sampler2D env, irr;
#define A (res.x/res.y)
float h1(vec2 q){vec3 a=fract(vec3(q.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float n2(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec3 lin(vec3 c){return c*c;}
vec3 sky(vec3 d,float lod){vec2 w=vec2(atan(d.x,d.z)/6.28318+.5,acos(clamp(d.y,-1.,1.))/3.14159);vec3 c=textureLod(env,w,lod).rgb;return c*c*12.;}
vec3 soft(vec3 d){vec2 w=vec2(atan(d.x,d.z)/6.28318+.5,acos(clamp(d.y,-1.,1.))/3.14159);vec3 c=textureLod(irr,w,0.).rgb;return c*c*2.;}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
// uv: from the middle, 1 is half the height. c: light, not yet for the eye
void show(vec2 uv,vec3 c){
  c=c/(1.+max(c-.85,0.)*.7); c=sqrt(clamp(c,0.,1.)); c+=(h1(gl_FragCoord.xy+fract(time)*61.)-.5)*.014;
  float a=1.;
  int how=int(reveal.x+.5); float R=reveal.y;
  if(how==1){float d=length(uv-reveal.zw),r=R*R*(A+1.6);a=smoothstep(r,r-.012,d);}
  else if(how==2){float e=mix(-1.25,1.3,R)+.10*sin(uv.x*3.+time*.8)*sin(3.14*R)+.05*sin(uv.x*7.-time)*sin(3.14*R);a=smoothstep(e+.006,e,uv.y);}
  else if(how==3){                                     // a wall of small lockers: every door swings open, and the next scene is behind it
    vec2 g=(uv+vec2(9.,9.))/vec2(.30,.40),id=floor(g),f=fract(g); float q=clamp((R*1.75-(uv.x/A+1.)*.33-h1(id)*.34)/.55,0.,1.); q=q*q*(3.-2.*q); float k=cos(q*1.5708),lean=(f.y-.5)*(1.-k)*.22*(1.-f.x);
    a=q>=1.?1.:step(k,f.x+abs(lean))*step(.001,q); if(q<1.) c*=mix(.12,1.,q)*mix(.45,1.,smoothstep(0.,.18,f.x-k));}
  else if(how==4){                                     // drawers: tall racks slide in, one from above, the next from below
    float w=.21,k=floor(uv.x/w),q=clamp(R*1.9-abs(uv.x)/A*.55-h1(vec2(k,3.))*.35,0.,1.); q=q*q*(3.-2.*q); float up=mod(k,2.)*2.-1.,e=mix(1.03,-1.03,q);
    a=step(e,uv.y*up); float x=fract(uv.x/w); if(q<1.){c*=mix(.25,1.,smoothstep(0.,.05,min(x,1.-x))); c+=vec3(.05,.9,.45)*smoothstep(.022,.0,abs(uv.y*up-e))*a;}}
  else if(how==5){                                     // dots: they swell until they touch
    vec2 g=uv*mat2(.866,.5,-.5,.866)*6.5,id=floor(g),f=fract(g)-.5; float q=clamp(R*2.-length(uv-reveal.zw)*.42,0.,1.); a=smoothstep(q*.80,q*.80-.03,length(f)); if(q<=0.) a=0.; if(q>=1.) a=1.;}
  else if(how==6){                                     // reels: three drums roll the next scene in
    float k=clamp(floor((uv.x/A+1.)*1.5),0.,2.),q=clamp(R*1.7-k*.35,0.,1.); q=1.-(1.-q)*(1.-q); float y=fract(uv.y*1.5+q*4.+k*.33); a=q>=1.?1.:step(1.-q*q,y); float x=fract((uv.x/A+1.)*1.5); if(q<1.) c*=mix(.4,1.,smoothstep(0.,.10,1.-abs(y-(1.-q*q*.5))*2.))*mix(.2,1.,smoothstep(0.,.02,min(x,1.-x)));}
  else if(how==7){                                     // ink: it runs out in every direction, at its own pace
    vec2 d=uv-reveal.zw; float n=0.,m=.5; vec2 z=uv*1.7+3.; for(int i=0;i<4;i++){n+=m*n2(z+n*.9);z=rot(.6)*z*2.05;m*=.5;} float e=length(d)*.62+n*1.15-R*(A*.62+1.35)+.12; a=smoothstep(.012,0.,e); c*=mix(1.,.45,smoothstep(-.10,0.,e));}
  o=vec4(c*a,a)*seen;
}
`;

/** A locker with a round door. Every part of it is moved by locker.ts. */
export const LOCKER = HEAD + /* glsl */ `
uniform sampler2D paper; uniform vec2 mid; uniform float wide, open, glass, takeOut, which, bolt, lamp, hit;
const vec3 HINGE=vec3(2.78,0.,.16);
float wheel, jolt; mat2 swing, tilt; vec3 sheet;
vec2 add(vec2 a,vec2 b){return a.x<b.x?a:b;}
float cyl(vec3 p,float r,float h){vec2 d=abs(vec2(length(p.xy),p.z))-vec2(r-.05,h-.05);return min(max(d.x,d.y),0.)+length(max(d,0.))-.05;}
float ring(vec3 p,float r,float w,float h){vec2 d=abs(vec2(length(p.xy)-r,p.z))-vec2(w-.04,h-.04);return min(max(d.x,d.y),0.)+length(max(d,0.))-.04;}
float bar(vec3 p,vec3 b,float r){vec3 d=abs(p)-b+r;return length(max(d,0.))+min(max(d.x,max(d.y,d.z)),0.)-r;}
vec3 atDoor(vec3 p){vec3 q=p-HINGE; q.xz=swing*q.xz; return q+HINGE-vec3(0.,0.,jolt);}
vec3 atSheet(vec3 p){vec3 q=p-sheet; q.xz=tilt*q.xz; return q;}
// distance, and what: 0 wall, 1 lacquer, 2 steel, 3 the paper, 4 the lamp, 5 inside
vec2 map(vec3 p){
  float r=length(p.xy); vec2 d=vec2(max(p.z,2.62-r)*.9,r<2.66&&p.z<-.02?5.:0.); d=add(d,vec2(p.z+2.1,5.));
  d=add(d,vec2(ring(p,2.86,.24,.20),2.)); d=add(d,vec2(ring(p-vec3(0.,0.,.19),2.86,.055,.05),4.));
  {float s=6.28318/16.,k=(floor(atan(p.y,p.x)/s)+.5)*s; vec3 q=p; q.xy=rot(k)*q.xy; d=add(d,vec2(length(vec2(length(q.xy-vec2(3.02,0.)),max(q.z-.20,0.)))-.05,2.));}
  d=add(d,vec2(bar(p-vec3(2.92,1.15,.26),vec3(.17,.34,.17),.06),2.)); d=add(d,vec2(bar(p-vec3(2.92,-1.15,.26),vec3(.17,.34,.17),.06),2.));
  d=add(d,vec2(bar(atSheet(p),vec3(1.98,1.445,.035),.03),3.));
  vec3 e=atDoor(p); float near=cyl(e-vec3(0.,0.,.2),2.55,.85);
  if(near>.6) return add(d,vec2(near-.2,1.));                    // the parts of the door only count close to it
  float er=length(e.xy);
  d=add(d,vec2(cyl(e-vec3(0.,0.,-.12),2.50,.22),1.)); d=add(d,vec2(ring(e-vec3(0.,0.,.12),1.92,.10,.10),1.)); d=add(d,vec2(ring(e-vec3(0.,0.,.12),1.02,.34,.08),1.));
  d=add(d,vec2(ring(e-vec3(0.,0.,-.36),2.10,.16,.07),2.)); d=add(d,vec2(cyl(e-vec3(0.,0.,-.36),1.15,.09),2.));
  {float s=6.28318/8.,k=(floor(atan(e.y,e.x)/s)+.5)*s; vec3 b=e; b.xy=rot(k)*b.xy; d=add(d,vec2(bar(b-vec3(1.86+bolt*.50,0.,.26),vec3(.44,.13,.13),.10),2.)); d=add(d,vec2(bar(b-vec3(2.18,0.,.22),vec3(.13,.24,.22),.05),1.));}
  vec3 w=e-vec3(0.,0.,.62); w.xy=rot(wheel)*w.xy;
  if(er<1.6){ d=add(d,vec2(length(vec2(length(w.xy)-1.12,w.z))-.105,2.));
    float s=6.28318/5.,k=(floor(atan(w.y,w.x)/s)+.5)*s; vec3 q=w; q.xy=rot(k)*q.xy; d=add(d,vec2(length(vec3(q.x-clamp(q.x,.1,1.12),q.y,q.z))-.07,2.)); d=add(d,vec2(length(q-vec3(1.12,0.,0.))-.17,2.)); d=add(d,vec2(cyl(w-vec3(0.,0.,-.2),.20,.30),2.)); }
  return d;
}
vec3 nrm(vec3 p){vec2 e=vec2(.002,-.002);return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
vec3 page(vec2 at,float n){vec2 z=vec2(at.x,(1.-at.y+n)/3.);return lin(texture(paper,z).rgb);}
void main(){
  vec2 uv=(gl_FragCoord.xy/res*2.-1.)*vec2(A,1.);
  float kick=exp(-hit*7.)*sin(hit*34.)*step(0.,hit); jolt=-abs(kick)*.10; wheel=bolt*3.2+open*1.4+kick*.22; swing=rot(-open*1.80); tilt=rot(takeOut*-.10+mouse.x*.05*takeOut); sheet=vec3(0.,0.,mix(-.8,1.15,takeOut));
  vec2 q=uv-mid-vec2(0.,kick*.012); vec3 ro=vec3(mouse.x*.5,-mouse.y*.35,8.4),rd=normalize(vec3(q*wide-ro.xy*.92,-8.4));
  float t=open>.01?1.6:6.6; vec2 m; for(int i=0;i<96;i++){m=map(ro+rd*t); if(m.x<.0012*t*.3)break; t+=m.x; if(t>22.)break;}
  vec3 p=ro+rd*t,n=nrm(p),l=normalize(vec3(-.55,.75,.62)),v3=-rd; float r=length(p.xy);
  vec3 lac=lin(vec3(.80,.225,.10)),yes=vec3(.02,.62,.22),no=vec3(1.,.06,.02),sig=lamp<.5?vec3(.25,.2,.16):lamp<1.5?yes:no; vec3 alb=lac; float gl1=.6,met=0.,own=0.;
  if(m.y<.5){ // wall plates with rivets
    vec2 g=p.xy/vec2(3.1,2.3)+vec2(.5,.13),f=abs(fract(g)-.5); float e=min((.5-f.x)*3.1,(.5-f.y)*2.3); alb=lac*.80; alb*=mix(.35,1.,smoothstep(.0,.035,e));
    vec2 k=vec2(.5-.22/3.1,.5-.22/2.3); float rv=length((f-k)*vec2(3.1,2.3)); float dome=smoothstep(.09,.07,rv)*(1.-calmer*smoothstep(.12*A,.02*A,uv.x)); n=normalize(n+vec3(((fract(g)-.5)-sign(fract(g)-.5)*k)*vec2(3.1,2.3)*9.*dome,0.)); alb=mix(alb,lac*1.05,dome);
    alb*=1.-.55*exp(-max(r-3.08,0.)*2.4);
  } else if(m.y<1.5){vec3 e=atDoor(p); alb*=.92+.08*sin(length(e.xy)*46.);}
  else if(m.y<2.5){alb=vec3(.60,.585,.56);met=1.;gl1=1.;}
  else if(m.y<3.5){vec3 e=atSheet(p); vec2 at=e.xy/vec2(3.96,2.89)+.5; float w=clamp(which,0.,2.),k=floor(w); alb=vec3(.9,.86,.78); if(e.z>.0) alb=mix(page(at,k),page(at,min(k+1.,2.)),fract(w)); gl1=.15; own=.34;}
  else if(m.y<4.5){alb=sig; own=1.1+.5*exp(-hit*5.);}
  else {alb=vec3(.050,.022,.016)*(.8+.4*smoothstep(-2.1,-.2,p.z)); alb*=.75+.25*step(.08,abs(fract(p.z*2.4)-.5)); gl1=.5;}
  float ao=1.; for(int i=1;i<5;i++){float h=.11*float(i);ao-=(h-map(p+n*h).x)*.42/float(i);} ao=clamp(ao,.12,1.);
  float sh=1.,s=.04; for(int i=0;i<24;i++){float h=map(p+n*.01+l*s).x; sh=min(sh,9.*h/s); s+=clamp(h,.03,.30); if(sh<.01||s>4.)break;} sh=clamp(sh,0.,1.); if(m.y>2.5&&m.y<3.5) sh=mix(.55,1.,sh);
  float nl=max(dot(n,l),0.); vec3 rf=reflect(rd,n); float F=.05+.95*pow(1.-max(dot(n,v3),0.),5.);
  vec3 c=alb*(1.-met*.85)*(soft(n)*.62*ao+vec3(1.25,1.12,.96)*nl*sh)+alb*own;
  c+=min(sky(rf,met>.5?2.4:m.y<.5?5.5:1.8),vec3(3.))*ao*(met>.5?alb*.72:vec3(F*gl1*.8*(m.y>2.5&&m.y<3.5?.12:1.)));
  c+=lac*exp(-hit*4.)*smoothstep(2.4,3.,r)*smoothstep(4.4,3.,r)*1.1*step(0.,hit);
  // the glass between the visitor and the paper: it comes down from above
  if(glass>.004){ float tg=(ro.z+.30)/-rd.z; vec3 g=ro+rd*tg; float low=mix(2.7,-2.7,glass); if(tg<t&&length(g.xy)<2.6&&g.y>low){
    float d=g.x*.8+g.y*.6-mouse.x*.9,bands=smoothstep(.0,.03,d+.95)*smoothstep(.62,.59,d+.95)+.7*smoothstep(.0,.03,d+.18)*smoothstep(.20,.17,d+.18)+.6*smoothstep(0.,.03,d-1.25)*smoothstep(.40,.37,d-1.25);
    c=c*vec3(.80,.90,.90)+vec3(.10,.15,.16)*.35+vec3(.75,.92,1.)*.17*bands; c=mix(c,vec3(.75,.8,.8),smoothstep(.07,.03,g.y-low)*.9); }}
  c*=mix(1.,.80,smoothstep(.1,-A,uv.x));
  show(uv,c);
}`;

/** One push on its way through the pipe. u: how far along (0 to 4 gates). */
export const PIPE = HEAD + /* glsl */ `
const float GAP=9.;
vec2 way(float x,float k){return vec2(.75*sin(x*.21+k*2.3)+.22*sin(x*.47+k),.9*sin(x*.15+k*1.7));}
float X;                                                       // where our push is
vec2 map(vec3 p){
  vec2 d=vec2(p.y+4.6,0.);
  float k=round(p.z/11.); k=clamp(k,-5.,0.); vec3 q=p; q.z-=k*11.; vec2 w=way(q.x,k); q.yz-=w; float r=length(q.yz);
  if(r<3.4){
    float shell=max(abs(r-1.)-.075,q.y-.42); shell=length(vec2(max(shell+.04,0.),0.))+min(shell+.04,0.)-.04; if(shell*.8<d.x) d=vec2(shell*.8,1.);
    float s=6.,xs=(floor(q.x/s)+.5)*s; float leg=max(length(vec2(q.x-xs,q.z))-.13,q.y+.95); if(leg<d.x) d=vec2(leg*.9,2.);
    float collar=max(abs(r-1.09)-.10,max(abs(q.x-xs)-.24,q.y-.46)); if(collar*.8<d.x) d=vec2(collar*.8,2.);
    float g=(floor(q.x/GAP)+.5)*GAP; vec2 e=vec2(r-1.62,q.x-g); float hoop=length(max(abs(e)-vec2(.13,.36),0.))-.09; if(hoop*.85<d.x) d=vec2(hoop*.85,3.);
    float lamp=length(max(abs(vec2(r-1.62,q.x-g))-vec2(.245,.10),0.))-.02; if(lamp*.85<d.x) d=vec2(lamp*.85,4.);
    float stem=max(length(vec2(q.x-g,q.z))-.16,max(q.y+1.6,-q.y-6.)); if(stem<d.x) d=vec2(stem*.9,3.);
    // what is carried: ours in the first pipe, other people's in the ones behind
    float cx=k>-.5?X:(floor((q.x-time*(1.6+.5*sin(k*7.)))/13.)+.5)*13.+time*(1.6+.5*sin(k*7.)); float b=length(vec3(q.x-clamp(q.x,cx-.66,cx+.66),q.y-.08,q.z))-.66; if(b*.85<d.x) d=vec2(b*.85,k>-.5?5.:6.);
  } else {float far=(r-3.0)*.8; if(far<d.x) d=vec2(max(min(far,d.x),.3),0.);} 
  return d;
}
vec3 nrm(vec3 p){vec2 e=vec2(.006,-.006);return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
void main(){
  vec2 uv=(gl_FragCoord.xy/res*2.-1.)*vec2(A,1.); X=u*GAP-GAP*.12; vec2 w=way(X,0.);
  vec3 look=vec3(X+.9,w.x*.7+.15,w.y*.6),ro=look+vec3(-5.2+mouse.x*.8,4.4-mouse.y*.6,10.6); vec3 f=normalize(look-ro),r=normalize(cross(f,vec3(0,1,0))),up=cross(r,f); vec3 rd=normalize(f*2.35+r*uv.x+up*(uv.y+.30));
  vec3 fog=mix(lin(vec3(.60,.78,.97)),lin(vec3(.80,.90,.99)),smoothstep(-.5,.9,uv.y)); float t=4.; vec2 m=vec2(1.,0.); float hitIt=0.;
  for(int i=0;i<130;i++){m=map(ro+rd*t); if(m.x<.00012*t){hitIt=1.;break;} t+=m.x; if(t>75.)break;}
  vec3 c=fog; bool deck=rd.y<0.&&m.y<.5&&ro.y+rd.y*t<-4.3; if(deck){t=(-4.6-ro.y)/rd.y;hitIt=1.;}
  if(hitIt>.5){
    vec3 p=ro+rd*t,n=deck?vec3(0.,1.,0.):nrm(p),l=normalize(vec3(-.5,.85,.45)); vec3 alb=lin(vec3(.955,.965,.98)); float g=.8;
    float gate=floor(p.x/GAP)+0., done=step((gate+.5)*GAP,X)*step(-2.5,p.z);
    if(m.y<.5){alb=lin(vec3(.70,.85,.985));g=.25;} else if(m.y<1.5) alb=lin(vec3(.97,.975,.985)); else if(m.y<2.5) alb=lin(vec3(.20,.36,.82)); else if(m.y<3.5) alb=lin(vec3(.10,.20,.62)); else if(m.y<4.5) alb=mix(lin(vec3(.92,.94,1.)),lin(vec3(.12,.86,.48)),done); else if(m.y<5.5) alb=vec3(1.,.42,.0); else alb=lin(vec3(.98,.42,.26));
    float ao=1.; for(int i=1;i<5;i++){float h=.16*float(i);ao-=(h-map(p+n*h).x)*.34/float(i);} ao=clamp(ao,.2,1.); if(m.y<.5) ao=1.;
    float sh=1.,s=.05+.12*h1(gl_FragCoord.xy); for(int i=0;i<40;i++){float h=map(p+n*.03+l*s).x; sh=min(sh,.12+8.*h/s); s+=clamp(h*.55,.05,.5); if(h<.0006){sh=0.;break;} if(s>10.)break;} sh=clamp(sh,0.,1.);
    float nl=max(dot(n,l),0.),F=.04+.96*pow(1.-max(dot(n,-rd),0.),5.);
    c=alb*(mix(soft(n),vec3(.75,.88,1.05),.45)*.74*ao+vec3(1.02,.97,.90)*nl*sh)+min(sky(reflect(rd,n),1.6),vec3(3.))*F*g*ao;
    if(m.y>3.5&&m.y<4.5) c+=alb*done*.55;
    c=mix(c,fog,1.-exp(-pow(t/44.,3.)));
  }
  float q=smoothstep(-A*.05,-A*.62,uv.x)*smoothstep(-.25,.25,uv.y); c=mix(c,fog*1.02,max(q*.80,v*.93));
  show(uv,c);
}`;

/** Between two rows of machines. u: how far down the aisle. */
export const AISLE = HEAD + /* glsl */ `
const float W=1.75,FL=-1.25,CE=2.15;
// one wall: z along it, y up. gives colour, and light of its own
vec3 rack(float z,float y,float side,float px,out vec3 own){
  own=vec3(0.); float rz=floor(z/1.3),fz=fract(z/1.3)*1.3; float H=(CE-.42-FL); float yy=(y-FL)/H; if(yy>1.) return vec3(.004);
  float post=smoothstep(.055,.055-px,min(fz,1.3-fz)); vec3 c=mix(vec3(.018,.020,.026),vec3(.050,.055,.068),post);
  float in1=(1.-post)*step(.03,yy)*step(yy,.975); if(in1<.5) return c;
  float n=22.,row=floor(yy*n),fy=fract(yy*n); vec2 id=vec2(rz+side*77.,row); float kind=h1(id),kind2=h1(vec2(id.x,floor(row/3.)));
  float x=(fz-.055)/1.19, seam=smoothstep(.06,.06+px*n*.5,min(fy,1.-fy)); c=mix(vec3(.004),mix(vec3(.030,.033,.042),vec3(.062,.067,.082),kind),seam);
  float fade=clamp(1.-px*22.,0.,1.);
  if(kind2<.42){ // drives
    float k=x*12.,fx=fract(k); float cell=smoothstep(.06,.10,min(fx,1.-fx))*seam; c*=mix(1.,.45+.7*cell,fade);
    float on=step(.25,h1(vec2(floor(k),row+rz*31.))),bl=step(.42,h1(vec2(floor(k)+row*7.,floor(time*(2.+5.*h1(vec2(k-fract(k),row))))))); float led=smoothstep(.17,.09,length(vec2((fx-.5)*.95,(fy-.74)*.62)));
    own+=mix(vec3(.10,.55,1.),vec3(.08,1.,.55),step(.3,h1(vec2(floor(k),rz))))*led*on*mix(.25,1.,bl)*1.5; }
  else if(kind2<.72){ // vents, and a status light
    vec2 g=vec2(x*46.,fy*4.); float hole=smoothstep(.30,.42,length(fract(g)-.5)); c*=mix(.6,mix(.22,1.,hole),fade*step(.12,x)*step(x,.86)); 
    float led=smoothstep(.022,.012,abs(x-.94))*smoothstep(.32,.18,abs(fy-.5)); own+=mix(vec3(.08,1.,.55),vec3(1.,.42,.06),step(.90,h1(id+3.)))*led*1.6; }
  else { // patch cables
    float k=floor(x*24.),fx=fract(x*24.); float port=smoothstep(.30,.24,max(abs(fx-.5),abs(fy-.5)*.7)); c=mix(c,vec3(.003),port*fade); float has=step(.45,h1(vec2(k,row+rz*9.)));
    vec3 wire=h1(vec2(k,rz))<.5?vec3(.02,.20,.55):h1(vec2(k,rz+3.))<.5?vec3(.55,.22,.01):vec3(.03,.30,.20); float sag=smoothstep(.20,.12,abs(fx-.5+.18*sin(fy*3.+k))); c=mix(c,wire*.6,sag*has*fade*.9); }
  return c;
}
vec3 ray(vec3 ro,vec3 rd,out float t,out int what){
  float tx=rd.x>0.?(W-ro.x)/rd.x:(-W-ro.x)/rd.x, tf=rd.y<0.?(FL-ro.y)/rd.y:1e4, tc=rd.y>0.?(CE-ro.y)/rd.y:1e4; t=min(abs(tx),min(tf,tc)); vec3 p=ro+rd*t; what=t==abs(tx)?0:t==tf?1:2; vec3 c;
  float px=t/res.y*1.4;
  float strip=0.; for(int i=-1;i<=2;i++){float zc=(floor(p.z/5.2)+float(i))*5.2+2.6; float d=length(vec3(p.x,p.y-CE,max(abs(p.z-zc)-1.4,0.))); strip+=1./(1.+d*d*1.1);}   // the lamps above
  vec3 lamp=vec3(.80,.93,1.15);
  if(what==0){vec3 own;c=rack(p.z,p.y,sign(rd.x),px*4.,own)*strip*lamp*3.4+own;}
  else if(what==1){vec2 g=vec2(p.x+.0,p.z)/.6,f=fract(g);float e=min(min(f.x,1.-f.x),min(f.y,1.-f.y));c=vec3(.050,.056,.068)*mix(.35,1.,smoothstep(0.,.02+px,e))*strip*lamp*1.5;}
  else {float zz=fract(p.z/5.2)*5.2-2.6; float on=step(abs(p.x),.17)*step(abs(zz),1.4); c=vec3(.012)+on*lamp*3.2; float tray=step(abs(abs(p.x)-1.05),.20); c+=tray*vec3(.02,.022,.028)*(.6+.4*sin(p.z*40.));}
  return c;
}
void main(){
  vec2 uv=(gl_FragCoord.xy/res*2.-1.)*vec2(A,1.); vec3 ro=vec3(mouse.x*.22,.12-mouse.y*.10,-u*9.); float yaw=.30+mouse.x*.05; 
  vec3 rd=normalize(vec3(uv.x-.12*A,uv.y-.04,-1.35)); rd.xz=rot(yaw*.62)*rd.xz; float t,t2; int w,w2; vec3 c=ray(ro,rd,t,w); float far=t;
  if(w==1){vec3 p=ro+rd*t; vec3 r=vec3(rd.x,-rd.y,rd.z); vec2 b=(vec2(n2(p.xz*9.),n2(p.xz*9.+9.))-.5)*.0035; r=normalize(r+vec3(b.x,0.,b.y)); vec3 m=ray(p+vec3(0.,.001,0.),r,t2,w2); float F=.10+.72*pow(1.-abs(rd.y),4.); c=c*.8+m*F*exp(-t2*.05); far=t+t2*.3;}
  vec3 fog=lin(vec3(.09,.17,.24)); c=mix(c,fog,1.-exp(-pow(far/30.,1.7)));
  float q=smoothstep(.05*A,-.75*A,uv.x); c*=mix(1.,.16,q*calmer);
  show(uv,c*1.25);
}`;

/** The music as a range of mountains, one line behind the other. */
export const RIDGES = HEAD + /* glsl */ `
void main(){
  vec2 uv=(gl_FragCoord.xy/res*2.-1.)*vec2(A,1.); vec3 deep=lin(vec3(.36,.02,.13)),red=lin(vec3(.80,.05,.29)); vec3 c=mix(red,deep,smoothstep(-.3,1.,uv.y)); float glowy=0.;
  c+=lin(vec3(1.,.30,.36))*.55*exp(-dot(uv-vec2(.55,.30),uv-vec2(.55,.30))*1.4);
  float px=2.2/res.y; vec2 par=vec2(mouse.x*.05,mouse.y*.02);
  for(int i=0;i<30;i++){                                      // from the nearest to the farthest: the first one that covers this point wins
    float k=float(i)/29.,z=mix(1.,3.4,k),y0=mix(-1.02,.34,pow(k,.72))+par.y*(1.-k); float x=(uv.x+par.x*(1.-k))*z; float bf=clamp(abs(x)*9.+float(i%3),0.,45.99); int b=int(bf);
    float beat=mix(levels[b],levels[b+1],smoothstep(0.,1.,fract(bf)))*1.1, hill=n2(vec2(x*2.1+float(i)*7.3,time*.32+k*3.)),fine=n2(vec2(x*8.+float(i)*3.1,time*1.1)); float a=(hill*hill*.62+fine*.10)*(.55+1.1*exp(-x*x*.14))+beat*(.35+.5*fine); 
    float y=y0+a*.52/z*1.7; float d=uv.y-y;
    if(d<px*1.5){float line=smoothstep(px*(2.4-1.3*k),0.,abs(d)); vec3 body=mix(mix(deep*.55,red,.15+.75*k),red,smoothstep(0.,.5,-d*z)*.35); vec3 edge=mix(vec3(1.,.93,.94),vec3(1.,.36,.46),k*.85); c=mix(body,edge,line*(1.-.45*k)); break;}
  }
  c=mix(c,red*.72,smoothstep(.05,-A*.45,uv.x)*smoothstep(-.35,.05,uv.y)*.86*calmer);
  show(uv,c);
}`;

/** A crowd. Everyone's answer changes in the same instant. u: how many have joined. */
export const CROWD = HEAD + /* glsl */ `
vec3 opt(float k){return k<1.?lin(vec3(.97,.45,.50)):k<2.?lin(vec3(.26,.62,.98)):k<3.?lin(vec3(.99,.77,.20)):lin(vec3(.13,.66,.42));}
void main(){
  vec2 uv=(gl_FragCoord.xy/res*2.-1.)*vec2(A,1.); vec3 bg=mix(lin(vec3(.93,.975,.95)),lin(vec3(.985,.99,.98)),smoothstep(-1.,1.,uv.y)); vec3 c=bg; float px=1.6/res.y;
  // the ground they stand on, seen from above and in front
  float hor=.62; vec2 g; float dy=hor-uv.y; if(dy>.02){ float z=1.15/dy; vec2 w=vec2((uv.x+mouse.x*.03)*z,z*1.55-u*.9+mouse.y*.04); float s=.20; vec2 q=w/s; q.x+=mod(floor(q.y),2.)*.5; vec2 id=floor(q),f=fract(q)-.5;
    float r=h1(id),r2=h1(id+17.); f+=(vec2(r,r2)-.5)*.20; float dist=length((id+.5)*s-vec2(0.,1.15*1.55+.6)); 
    float T=time/3.4,round1=floor(T),in1=fract(T)*3.4; float wave=in1*7.5-dist*.16; // the question reaches all of them almost at once
    float now=clamp(wave,0.,1.),k=floor(h1(id+round1*3.1)*4.),was=floor(h1(id+(round1-1.)*3.1)*4.); float think=step(.4+r*1.5,in1);
    float here=step(r2,u*1.15+.1); float jump=sin(clamp((in1-.4-r*1.5)*5.,0.,1.)*3.14159); float R=.29*(1.+.30*jump); vec2 e=f; e.y*=1.; float edge=px*z/s*1.3; float dot1=smoothstep(R+edge,R-edge,length(e));
    vec3 idle=lin(vec3(.80,.86,.83)); vec3 col=mix(mix(opt(was),idle,now),opt(k),think*now); float sh=smoothstep(R+.16+edge,R-.10,length(f-vec2(.07,-.12)));
    float fade=smoothstep(.02,.20,dy); c=mix(c,c*.82,sh*here*fade*.6); c=mix(c,col,dot1*here*fade);
    float ringw=smoothstep(.25,0.,abs(wave-.5))*exp(-in1*1.6); c=mix(c,lin(vec3(.13,.66,.42)),ringw*.22*fade); }
  c=mix(c,bg,smoothstep(.18,.62,uv.y)); c=mix(c,bg,.9*calmer*smoothstep(-.02,-.22*A,uv.x)*smoothstep(.12,.36,uv.y));
  show(uv,c);
}`;

/** The night of Blind Build: moon, village, snow. */
export const NIGHT = HEAD + /* glsl */ `
float tree(vec2 p,float h){float w=0.;for(int i=0;i<3;i++){float k=float(i),b=h*(.10+k*.25),t=b+h*.42;if(p.y>b&&p.y<t) w=max(w,(t-p.y)/(t-b)*h*(.24-.045*k));}return w>0.?abs(p.x)-w:1.;}
void main(){
  vec2 uv=(gl_FragCoord.xy/res*2.-1.)*vec2(A,1.); vec3 up=lin(vec3(.055,.115,.105)),low=lin(vec3(.20,.36,.30)); vec3 c=mix(low,up,smoothstep(-.7,.8,uv.y)); float px=1.8/res.y;
  vec2 mo=vec2(A*.70,.56)-mouse*vec2(.02,-.015); float d=length(uv-mo); vec3 moon=lin(vec3(.99,.88,.79)); c+=moon*(.32*exp(-d*3.4)+.10*exp(-d*1.1)); float cr=n2(uv*9.+3.)*.5+n2(uv*21.)*.25; c=mix(c,moon*(.92-.16*cr),smoothstep(.205,.205-px,d));
  {vec2 g=uv*16.,id=floor(g);float r=h1(id);vec2 f=fract(g)-.5-(vec2(r,h1(id+4.))-.5)*.7;c+=step(.80,r)*smoothstep(.05,.0,length(f))*(.45+.55*sin(time*(1.+r*2.)+r*40.))*.55*smoothstep(-.1,.5,uv.y)*smoothstep(.22,.4,d);}
  for(int L=0;L<4;L++){float k=float(L)/3.; float par=mouse.x*.02*(k*2.+.4); float x=uv.x+par+k*3.7; float gy=mix(-.24,-.86,k)+.07*sin(x*1.4+k*5.)+.04*sin(x*3.3+k*9.); vec3 snow=mix(lin(vec3(.26,.42,.36)),lin(vec3(.93,.95,.93)),k*k*.92+.06);
    float cell=mix(.13,.34,k); float id=floor(x/cell); float r=h1(vec2(id,k*9.+2.)),r2=h1(vec2(id+7.,k)); vec2 p=vec2(fract(x/cell)*cell-cell*.5+(r2-.5)*cell*.3,uv.y-gy+.02); float H=cell*(1.05+r*.75);
    if(r>.35){float t=tree(p,H);c=mix(c,mix(lin(vec3(.13,.25,.21)),lin(vec3(.045,.10,.085)),k),smoothstep(px,-px,t)); if(p.y>0.&&p.y<H){vec2 lg=p*mix(70.,34.,k),li=floor(lg);float lr=h1(li+id);c+=step(.90,lr)*smoothstep(px*2.,-px*3.,t+.008)*smoothstep(.40,.15,length(fract(lg)-.5))*mix(vec3(1.,.55,.18),vec3(1.,.22,.10),step(.95,lr))*(.6+.4*sin(time*2.+lr*60.));}}
    else {float hw=cell*.34,hh=cell*.36;float body=max(abs(p.x)-hw,abs(p.y-hh*.5)-hh*.5-.01),roof=max(abs(p.x)*.8+(p.y-hh)-hw*.95,hh-p.y);c=mix(c,mix(lin(vec3(.16,.28,.24)),lin(vec3(.07,.14,.12)),k),smoothstep(px,-px,body));c=mix(c,snow*1.05,smoothstep(px,-px,roof));vec2 w=abs(vec2(abs(p.x)-hw*.45,p.y-hh*.52))-vec2(hw*.20,hh*.20);c=mix(c,vec3(1.,.58,.16)*1.1,smoothstep(px,-px,max(w.x,w.y)));}
    c=mix(c,snow*mix(1.,.86+.14*n2(vec2(x*5.,uv.y*11.)),.8),smoothstep(px,-px,uv.y-gy)); c=mix(c,low,(1.-k)*.22*smoothstep(.3,-.2,uv.y-gy)*step(uv.y,gy+H));}
  for(int i=0;i<6;i++){float k=float(i),s=mix(20.,5.,k/5.);vec2 q=uv*s+vec2(sin(time*.3+k)*1.2+k*7.,time*mix(1.3,2.6,k/5.));vec2 id=floor(q);float r=h1(id+k*31.);vec2 f=fract(q)-.5-(vec2(r,h1(id+9.))-.5)*.6;f.x+=.12*sin(time*1.4+r*30.);c=mix(c,vec3(.95,.97,.96),(1.-.86*calmer*smoothstep(-.02,.22,uv.y)*smoothstep(.62*A,.40*A,uv.x))*step(.74,r)*smoothstep(.10+.05*r,.02,length(f))*mix(.45,.85,k/5.));}
  c=mix(c,up,smoothstep(.1,-A*.8,uv.x)*smoothstep(.1,.8,uv.y)*.4);
  show(uv,c);
}`;

/** Behind each piece of work stands a drawing of it. u: the blades of the engine open over the port. v: two halves close over the engine, one from above and one from below. */
export const WORK = HEAD + /* glsl */ `
float ln(float d,float w){float p=1.5/res.y;return smoothstep(w+p,w-p,abs(d));}
vec3 port(vec2 q){ // containers on their way through a yard
  vec3 c=lin(vec3(.80,.925,.93)); vec2 p=q; p.y+=p.x*.18; float row=floor(p.y/.30),fy=fract(p.y/.30); float dir=mod(row,2.)*2.-1.; float x=p.x+dir*time*.05*(1.+h1(vec2(row,2.)))+row*3.1; float id=floor(x/.66),fx=fract(x/.66)*.66,r=h1(vec2(id,row)); 
  vec2 b=abs(vec2(fx-.33,(fy-.52)*.30))-vec2(.285,.095); float box=max(b.x,b.y),e=1.5/res.y; vec3 col=r<.28?lin(vec3(.05,.42,.48)):r<.5?lin(vec3(.96,.55,.25)):r<.68?lin(vec3(.98,.98,.96)):r<.82?lin(vec3(.14,.24,.36)):c;
  float sh=max(abs(fx-.33-.03)-.285,abs((fy-.52)*.30+.035)-.095); if(r<.82){c=mix(c,c*.74,smoothstep(.02,-.02,sh)); float rib=.92+.08*step(.5,fract(fx*34.)); c=mix(c,col*rib,smoothstep(e,-e,box)); c=mix(c,col*.7,ln(box+.006,.002)*.7);} c=mix(c,lin(vec3(.62,.82,.84)),ln(fy-.02,.006)); return mix(c,lin(vec3(.80,.925,.93)),smoothstep(.40,.56,q.y)*.94*calmer);}
vec3 engine(vec2 q){ // a fan that turns, drawn like a blueprint
  vec3 c=lin(vec3(.055,.15,.40)); vec2 g=abs(fract(q*8.)-.5); c+=lin(vec3(.20,.34,.66))*.28*step(.488,max(g.x,g.y)); vec2 p=q-vec2(A*.42,-.12); float r=length(p),a=atan(p.y,p.x); vec3 w=lin(vec3(.62,.80,1.));
  float on=0.; on+=ln(r-1.30,.006)+ln(r-1.24,.002)+ln(r-.30,.005)+ln(r-.17,.003); float n=18.,tw=a+r*r*.55-time*.22-u*2.-v*3.; float s=abs(fract(tw/6.28318*n)-.5)/n*6.28318*r; if(r>.30&&r<1.24){on+=ln(s-.012-.03*r,.0028); c+=w*.05*step(s,.012+.03*r);} 
  float s2=abs(fract((a+time*.12)/6.28318*36.)-.5); if(r>1.24&&r<1.30) on+=step(.3,s2)*.4; on+=ln(p.x,.0012)*step(r,1.5)*.6+ln(p.y,.0012)*step(r,1.5)*.6; return c+w*clamp(on,0.,1.)*.62;}
vec3 rest(vec2 q){ // two halves: quiet orbits, and a wall of game buttons
  vec3 k=lin(vec3(.055,.055,.065)); vec2 p=q-vec2(-A*.5,-.2); float on=0.; for(int i=0;i<7;i++){float f=float(i),R=.35+f*.22;vec2 z=rot(.35+f*.12)*p;z.y*=2.1;float r=length(z);on+=ln((r-R)*.6,.0014)*(.55-.05*f);float a=time*(.35-.03*f)+f*2.;vec2 e=rot(-(.35+f*.12))*(vec2(cos(a),sin(a)/2.1)*R);on+=smoothstep(.022,.016,length(p-e));} vec3 L=k+vec3(.8)*on*.55;
  vec3 G=lin(vec3(1.,.48,.10)); vec2 g=(rot(.35)*q)*3.2+vec2(time*.12,0.); g.x+=mod(floor(g.y),2.)*.5; vec2 id=floor(g),f=fract(g)-.5; float r=h1(id),e=5./res.y,d; if(r<.25) d=abs(length(f)-.20)-.035; else if(r<.5) d=min(max(abs(f.x)-.24,abs(f.y)-.07),max(abs(f.y)-.24,abs(f.x)-.07)); else if(r<.75) {vec2 z=rot(.7854)*f; d=min(max(abs(z.x)-.26,abs(z.y)-.035),max(abs(z.y)-.26,abs(z.x)-.035));} else d=abs(max(abs(f.x),abs(f.y))-.18)-.033; G=mix(G,G*.80,smoothstep(e,-e,d)); 
  return mix(L,G,smoothstep(-.004,.004,q.x));}
void main(){
  vec2 uv=(gl_FragCoord.xy/res*2.-1.)*vec2(A,1.),q=uv+mouse*vec2(-.02,.02); vec3 c=vec3(0.);
  float w1=uv.x<0.?step(mix(1.01,-1.01,v),uv.y):step(uv.y,mix(-1.01,1.01,v)); if(v<=0.) w1=0.;
  vec2 p=q-vec2(A*.42,-.12); float r=length(p),n=16.,a=fract((atan(p.y,p.x)+r*1.1-u*2.6)/6.28318*n),open=clamp(u*1.5-r*.16,0.,1.); float w2=step(a,open)*step(.001,u); if(open>=1.) w2=1.;
  if(w1>.5) c=rest(q); else if(w2>.5) c=engine(q)+lin(vec3(.62,.80,1.))*.8*smoothstep(.05,.0,abs(a-open))*step(open,.999); else {c=port(q); if(u>0.) c*=mix(1.,.55,smoothstep(.35,.0,fract(a-open)));}
  show(uv,c);
}`;

/** Folds of heavy cloth, in blue: what the last page lies on. */
export const SILK = HEAD + /* glsl */ `
float f(vec2 p){float t=time*.10;p*=.85;vec2 q=p+.55*vec2(sin(p.y*1.7+t*2.),cos(p.x*1.3-t*1.6));q+=.30*vec2(sin(q.y*3.1-t*2.2),cos(q.x*2.6+t));return sin(q.x*2.2+q.y*3.1)*.5+.28*sin(q.x*5.2-q.y*2.3+t*3.);}
void main(){vec2 uv=(gl_FragCoord.xy/res*2.-1.)*vec2(A,1.);vec2 e=vec2(.004,0.);float h=f(uv);vec3 n=normalize(vec3(h-f(uv+e.xy),h-f(uv+e.yx),.0075));vec3 l=normalize(vec3(-.5,.7,.6));float d=max(dot(n,l),0.);vec3 b=lin(vec3(.10,.24,.93));vec3 c=b*(.42+.90*d)+min(sky(reflect(vec3(0,0,-1),n),5.),vec3(2.))*.035+lin(vec3(.45,.60,1.))*pow(d,9.)*.35;show(uv,c);}`;

export const SCENES = { locker: LOCKER, pipe: PIPE, aisle: AISLE, ridges: RIDGES, crowd: CROWD, night: NIGHT, work: WORK, silk: SILK };
export type SceneName = keyof typeof SCENES;
