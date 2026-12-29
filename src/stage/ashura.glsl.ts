/**
 * Ashura's own wallpaper changes, from its transitions.frag, brought to the web.
 * "layers" draws a picture in five steps over whatever is on the page: outline, coloured lines,
 * black lines, watercolour, picture. "dust" takes it away in grains and builds a word.
 */
export const ASHURA = /* glsl */ `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 size;          // the canvas, px
uniform float t, mode;      // mode 0 layers, 1 dust
uniform vec4 crop;          // picture uv = xy + screen uv * zw
uniform sampler2D pic, lines, shape, wash, word, live;   // shape: R the character's edge (below half is inside), G the pen's order
uniform vec4 box, head, head2, head3;              // screen uv
uniform vec3 tint, ground;
uniform vec4 pace;          // when the first layer starts, one layer's lead, the background's time, how far the last word is gone
uniform int grains;
uniform float alive;       // how much of the moving picture shows over the still one
uniform vec2 gone;         // in the dust: how far she, and then the word, have left
uniform vec2 calm;         // 1: quieter behind the words on the left
const float PI=3.14159265;

vec2 at(vec2 uv){return crop.xy+clamp(uv,0.,1.)*crop.zw;}
vec3 B(vec2 uv){vec3 c=texture(pic,at(uv)).rgb; return alive>0.?mix(c,texture(live,at(uv)).rgb,alive):c;}
float hash21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float luma(vec3 c){return dot(c,vec3(.299,.587,.114));}
// the same edge for a still cut-out: smooth, and pulled in a little so no light rim of the old background stays
float cut(vec2 uv){
  vec2 e=1.2/vec2(textureSize(shape,0)); vec2 q=at(uv);
  float d=(texture(shape,q).r*2.+texture(shape,q+e).r+texture(shape,q-e).r+texture(shape,q+vec2(e.x,-e.y)).r+texture(shape,q+vec2(-e.x,e.y)).r)/6.-.5;
  return 1.-smoothstep(-.012,.012,d+.07);
}
float inside(vec2 uv){return step(texture(shape,at(uv)).r,.5);}

// ---- layers
float bandAt(vec2 uv,vec2 c,float ar){return abs((uv.x-c.x)*ar+.32*(uv.y-c.y));}
float reveal(float h,float maxBg,float maxCh,float ch,float k){
  float s=pace.x+pace.y*(k-1.), uc=clamp((t-s)/pace.y,0.,1.), ub=clamp((t-s-pace.y*.7)/pace.z,0.,1.);
  uc=uc*uc*(3.-2.*uc); ub=1.-pow(1.-ub,2.6);
  float front=ub*(maxBg+.02); if(ch>.5) front=max(front,uc*(maxCh+.02));
  return 1.-smoothstep(front-.004,front+.002,h);
}
float inkAt(float d){float k=max(size.y/1080.,.6);return 1.-smoothstep(.7*k,1.7*k,d);}
float crosshair(vec4 a,vec2 uv,float ar,float grow,float foot){
  if(a.z<=0.||grow<=0.) return 0.;
  vec2 d=(uv-a.xy)*vec2(ar,1.)*size.y; float r=max(a.z*ar,a.w)*size.y*.6;
  float down=inkAt(abs(d.x))*step(-r,d.y)*step(d.y,-r+grow*mix(2.25*r,size.y+r,foot));
  float across=inkAt(abs(d.y))*step(abs(d.x),grow*r*1.25);
  float ring=inkAt(abs(length(d)-r))*step(fract(atan(d.x,-d.y)/(2.*PI)),grow);
  return max(max(down,across),ring)*.85;
}
float outline(vec2 uv,float grow){
  if(grow<=0.) return 0.;
  float along=texture(shape,at(uv)).g; if(along<.5/255.||along>grow*1.02) return 0.;
  float mapPx=size.x/crop.z/1280.; vec2 e=vec2(.8*mapPx)/size;
  float sd=(texture(shape,at(uv+e)).r+texture(shape,at(uv-e)).r+texture(shape,at(uv+vec2(e.x,-e.y))).r+texture(shape,at(uv+vec2(-e.x,e.y))).r)*.25-.5;
  return inkAt(abs(sd)*32.*mapPx*.6);
}
float quiet(vec2 uv){vec2 q=vec2(uv.x*size.x/size.y,uv.y); float side=max(0.,(size.x/size.y-1.6)*.5); q.x-=side;
  return max(calm.x*(1.-smoothstep(.62,.86,q.x))*smoothstep(.12,.26,q.y)*(1.-smoothstep(.84,.98,q.y)),calm.y*(1.-smoothstep(.75,1.15,q.x))*smoothstep(.55,.72,q.y));}
vec4 over(vec4 a,vec3 c,float m){return vec4(mix(a.rgb,c,m),mix(a.a,1.,m));}   // premultiplied
vec4 layers(vec2 uv){
  if(t<=0.) return vec4(0.);
  vec3 b=B(uv); if(t>=1.) return vec4(b*(1.-.55*quiet(uv)),1.);
  float ar=size.x/size.y, ch=inside(uv), sdv=(texture(shape,at(uv)).r-.5)*2.;
  vec2 c=vec2((box.x+box.z)*.5,box.y+.14*(box.w-box.y));
  float h=bandAt(uv,c,ar);
  float maxBg=max(max(bandAt(vec2(0.),c,ar),bandAt(vec2(1.,0.),c,ar)),max(bandAt(vec2(0.,1.),c,ar),bandAt(vec2(1.),c,ar)));
  float maxCh=max(max(bandAt(box.xy,c,ar),bandAt(box.zy,c,ar)),max(bandAt(box.xw,c,ar),bandAt(box.zw,c,ar)));
  float line=smoothstep(.06,.5,1.-texture(lines,at(uv)).r), edge=.6*(1.-smoothstep(0.,.10,abs(sdv))), shade=1.-luma(b), hush=quiet(uv);
  line*=1.-.86*hush; edge*=1.-.86*hush;
  vec3 c1=mix(mix(vec3(.95),tint,.04),mix(vec3(1.),tint,.30),shade*(.20+.25*ch)); c1=mix(c1,tint,max(line,edge));
  vec3 black=vec3(.09,.09,.11), c2=mix(vec3(.965,.950,.915),black,max(line*.95,edge));
  vec3 c3=mix(texture(wash,at(uv)).rgb,black,max(line*.8,edge*.8)); c3*=1.-.42*hush;
  b*=1.-.55*hush;
  float grow=smoothstep(0.,pace.x*.95,t);
  float first=max(outline(uv,grow),max(crosshair(head,uv,ar,grow,1.),max(crosshair(head2,uv,ar,grow,0.),crosshair(head3,uv,ar,grow,0.))));
  vec4 col=vec4(mix(tint,vec3(1.),.35)*first,first);
  col=over(col,c1,reveal(h,maxBg,maxCh,ch,1.)); col=over(col,c2,reveal(h,maxBg,maxCh,ch,2.));
  col=over(col,c3,reveal(h,maxBg,maxCh,ch,3.)); return over(col,b,reveal(h,maxBg,maxCh,ch,4.));
}

// ---- dust: a front crosses the screen once, and the grains it reaches drift off or come in
float G; const int NM=3;
float kind(vec2 cell){return floor(hash21(cell+7.)*float(NM));}
vec2 drift(float q,float m,vec2 dir,float len){float k=.75+.25*m;vec2 side=vec2(-dir.y,dir.x);return dir*len*q*q*k+side*len*.18*sin(q*5.+m*2.1)*q;}
// what: 1 the character, 2 the background, 3 the word
vec4 gather(vec2 P,bool leave,int what,vec2 dir,float len,float now,float t0,float spread,float dur){
  for(int k=leave?0:1;k<grains;k++){
    float q=float(k)/float(grains-1);
    for(int mi=0;mi<NM;mi++){
      vec2 home=leave?P-drift(q,float(mi),dir,len):P+drift(1.-q,float(mi),dir,len), cell=floor(home/G);
      if(kind(cell)!=float(mi)) continue;
      vec2 cuv=(cell+.5)*G/size, huv=home/size;
      if(cuv.x<0.||cuv.x>1.||cuv.y<0.||cuv.y>1.) continue;
      if(what<3){float ch=what==1?cut(huv):inside(huv); if((what==1&&ch<.5)||(what==2&&ch>.5)) continue;}
      float n=hash21(cell+3.), w=clamp(dot(cuv-.5,dir)*.9+.5,0.,1.);
      float qc=clamp((now-(t0+spread*w+.03*n))/dur,0.,1.);
      if(abs(qc-q)>.5/float(grains-1)+1e-4) continue;
      if(!leave&&qc<=0.) continue;
      float a=leave?1.-smoothstep(.5,1.,qc):smoothstep(0.,.14,qc);
      if(what<3) return vec4(what==1?mix(B(huv),ground*.35,.82*smoothstep(.5,.86,huv.y)):B(huv),1.)*a;
      vec4 x=texture(word,vec2(huv.x,1.-huv.y)); if(x.a<.04) continue; return x*a;
    }
  }
  return vec4(0.);
}
vec4 put(vec4 c,vec4 l){return l+c*(1.-l.a);}
vec4 dust(vec2 uv){
  vec2 P=uv*size, d=vec2(1.,0.); float L=.1*size.x;
  G=max(1.5,5.*min(size.x,1920.)/1920.);
  vec3 her=mix(B(uv),ground*.35,.95*smoothstep(.5,.93,uv.y)*smoothstep(.08,.4,t));
  vec4 c=vec4(0.);                                       // the plain colour behind it all
  if(t<.45) c=put(c,gather(P,true,2,d,L,t,0.,.24,.14));                       // the background blows away
  if(gone.x<=0.) c=put(c,vec4(her,1.)*mix(1.,cut(uv),smoothstep(0.,.3,t))*inside(uv)); else if(gone.x<1.) c=put(c,gather(P,true,1,-d,L*1.4,gone.x,0.,.55,.4));   // she stays, then goes
  if(gone.y<=0.) c=put(c,gather(P,false,3,-d,L,t,.14,.2,.14)); else if(gone.y<1.) c=put(c,gather(P,true,3,d,L*1.4,gone.y,0.,.55,.4));   // the word builds, then goes
  return c;
}
void main(){
  vec2 uv=vec2(gl_FragCoord.x/size.x,1.-gl_FragCoord.y/size.y);
  o=mode<.5?layers(uv):dust(uv);
}`;
