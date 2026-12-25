#version 300 es
precision highp float; precision highp int;
// Path tracer. SCENE 0: product shot of the GC90 "Moni", SCENE 1: torn shutter wall and sky, SCENE 2: respirator bust.
// Modelled from Ubisoft's published gadget sheet and concept art (operator spotlight 3). No game file is used.
uniform vec2 R; uniform int F, SPP; uniform float fold, focus, lens, fov; uniform vec3 cam, tgt; uniform float seedv;
layout(location=0) out vec4 o;
const float PI=3.14159265;
uint rs; float rnd(){ rs=rs*747796405u+2891336453u; uint w=((rs>>((rs>>28u)+4u))^rs)*277803737u; return float((w>>22u)^w)/4294967296.; }
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return ns(p)*.5+ns(p*2.03+3.)*.26+ns(p*4.1+7.)*.14+ns(p*8.3+1.)*.1;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float bx(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float b2(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float ex(float d,float y,float h,float r){vec2 w=vec2(d,abs(y)-h)+r;return min(max(w.x,w.y),0.)+length(max(w,0.))-r;}
float cy(float d,float h,float r){return ex(d,h>0.?0.:0.,h,r);}
float hx(vec2 p,float r){p=abs(p);return max(dot(p,vec2(.8660254,.5)),p.y)-r;}
vec2 mn(vec2 a,vec2 b){return a.x<b.x?a:b;}
float smn(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smx(float a,float b,float k){return -smn(-a,-b,k);}
/* materials: 1 rubber 2 aluminium 3 gold 4 grey plastic 5 display 6 steel 7 black rod 8 concrete 9 shutter 10 wood 11 cloth 12 lens 13 tape 14 white rim 15 webbing */
vec2 moni(vec3 p){
 float bd=bx(p-vec3(0,.20,0),vec3(.86,.44,.44),0.); if(bd>.12)return vec2(bd,1.);
 vec2 r; vec2 q=p.xz; vec3 a=vec3(abs(p.x),p.y,abs(p.z));
 // rubber frame: rounded ring, raised rails, octagonal corner bumpers
 float ring=max(b2(q,vec2(.5,.262),.05),-b2(q,vec2(.418,.186),.02));
 float fr=ex(ring,p.y,.055,.014);
 float rail=bx(a-vec3(0,.05,.226),vec3(.36,.022,.026),.01);
 float lug=bx(vec3(mod(a.x+.045,.09)-.045,a.y-.075,a.z-.226),vec3(.026,.006,.016),.005); lug=max(lug,a.x-.34);
 vec2 cq=a.xz-vec2(.462,.224); float oc=max(b2(cq,vec2(.076,.074),.012),dot(cq,vec2(.7071))-.078);
 float cn=ex(oc,p.y,.068,.020);
 float sr=ex(b2(a.xz-vec2(.474,0),vec2(.026,.15),.01),p.y-.01,.056,.01);
 float rb=min(min(fr,smn(rail,lug,.006)),min(cn,sr)); 
 rb=max(rb,-(length(vec3(cq.x-.012,p.y-.078,cq.y-.012))-.022));
 r=vec2(rb,1.);
 // screws in corners
 vec3 sc=vec3(cq.x-.012,p.y-.057,cq.y-.012); float s1=ex(length(sc.xz)-.013,sc.y,.007,.002); s1=max(s1,-ex(hx(sc.xz,.006),sc.y-.006,.006,.0005)); r=mn(r,vec2(s1,6.));
 // feet
 vec3 ft=vec3(a.x-.44,p.y+.098,a.z-.2); r=mn(r,vec2(ex(hx(ft.xz,.026+.25*ft.y),ft.y,.03,.004),4.));
 // aluminium heat sink: sharp fins running front to back, open bay at rear centre
 float per=.0335; float id=floor(p.x/per); float fx=(fract(p.x/per)-.5)*per; float wob=.0035*sin(p.z*31.+id*2.1)*h1(id+3.);
 float top=.052+.006*(h1(id)-.5)-.10*max(abs(p.z)-.150,0.);
 float fin=max((abs(fx+wob)-.0035-.0105*clamp((top-p.y)/.085,0.,1.))*.80,p.y-top);
 fin=max(fin,max(abs(p.x)-.416,abs(p.z)-.186)); fin=max(fin,-.045-p.y);
 float bay=b2(p.xz-vec2(0,.085),vec2(.142,.115),.006); fin=max(fin,-max(bay,-.02-p.y));
 fin=max(fin,-b2(p.xz-vec2(0,-.075),vec2(.108,.064),.004));
 float base=bx(p-vec3(0,-.03,0),vec3(.42,.02,.19),.002); 
 r=mn(r,vec2(min(fin,base),2.));
 // bay: black tray with four antenna channels
 float tr=bx(p-vec3(0,.012,.088),vec3(.138,.03,.11),.006);
 float ax=(abs(abs(p.x)-.0675)-.0325); float ch=max(abs(ax)-.017,-(p.y-.018)); tr=max(tr,-max(ch,-(p.z+.0)));
 r=mn(r,vec2(tr,1.));
 // display housing, bevelled, with recessed screen
 vec3 d=p-vec3(0,.052,-.076); d.yz=rot(.10)*d.yz; float hs=ex(b2(d.xz,vec2(.104,.060),.006),d.y,.036,.007);
 hs=max(hs,-ex(b2(d.xz,vec2(.060,.027),.003),d.y-.036,.012,.002)); r=mn(r,vec2(hs,4.));
 r=mn(r,vec2(bx(d-vec3(0,.022,0),vec3(.061,.004,.028),.001),5.));
 vec3 ds=vec3(abs(d.x)-.091,d.y-.036,abs(d.z)-.047); r=mn(r,vec2(ex(length(ds.xz)-.0062,ds.y,.003,.001),6.));
 // antennas: gold knuckle joints; raise as the handles are pushed out
 float ang=mix(1.88,-.02,fold); vec3 an=vec3(ax,p.y-.058,p.z-.052);
 float g=ex(hx(an.xz,.0125),an.y+.022,.012,.001); g=min(g,ex(length(an.yz)-.0135,an.x,.0085,.001)); 
 vec3 u=an; u.yz=rot(ang)*u.yz; u.z=-u.z; // u.z runs along the rod
 g=min(g,ex(hx(u.xy,.0105),u.z-.030,.013,.001)); g=min(g,ex(length(u.xy)-.0085-.0012*step(.5,fract(u.z*260.)),u.z-.052,.012,.0006)); r=mn(r,vec2(g,3.));
 float rod=ex(length(u.xy)-mix(.0095,.0066,smoothstep(.06,.10,u.z)),u.z-.262,.202,.003); r=mn(r,vec2(rod,7.));
 // folding side handles (activation levers)
 vec3 h=vec3(a.x-.505,p.y-.012,a.z); h.xy=rot(fold*1.45)*h.xy;
 float arm=bx(h-vec3(.115,0,.158),vec3(.10,.0165,.0185),.006); arm=min(arm,bx(h-vec3(.115,.0,.158),vec3(.045,.021,.022),.004));
 float jn=ex(hx(h.xy,.033),h.z-.158,.030,.005); jn=min(jn,ex(hx(h.xy-vec2(.232,0),.036),h.z-.158,.031,.005));
 float gp=length(h.xy-vec2(.232,0))-.0225-.0035*smoothstep(-.3,.6,sin(h.z*105.))*step(h.z,.112); gp=ex(gp,h.z,.135,.003);
 float ib=ex(length(h.xy)-.021,h.z,.135,.003);
 r=mn(r,vec2(min(min(arm,jn),min(gp,ib)),1.));
 float bt=ex(length(h.xy-vec2(.232,0))-.013,h.z-.190,.003,.001); bt=min(bt,ex(length(h.xy)-.012,h.z-.189,.003,.001)); r=mn(r,vec2(bt,6.));
 r.x=max(r.x,-1.); return r;}

#if SCENE==1||SCENE==3
float edge(float y){float a=y*3.1,i=floor(a),f=a-i;float e=mix(h1(i),h1(i+1.),f)*.32;a=y*9.7;i=floor(a);f=a-i;e+=mix(h1(i+40.),h1(i+41.),f)*.12;a=y*31.;i=floor(a);f=a-i;return -.62+e+mix(h1(i+9.),h1(i+10.),f)*.035-.10*y;}
float splin(vec3 p,vec3 c,vec3 ax,float L,float w,float s){p-=c;ax=normalize(ax);vec3 n=normalize(cross(ax,vec3(.3,1,.2))),b=cross(ax,n);vec3 q=vec3(dot(p,ax),dot(p,n),dot(p,b));
 q.y+=.10*L*sin(q.x/L*2.6+s)+.05*L*(ns(vec3(q.x*9.,s,2.))-.5)*2.;float t=clamp(1.-abs(q.x)/L,0.,1.);float ww=w*(.30+.70*pow(t,.4))*(1.+1.5*(ns(vec3(q.x*13.,s*3.,1.))-.5)+.9*(ns(vec3(q.x*47.,s*5.,q.z*30.))-.5));
 return max(bx(q,vec3(L,ww,ww*.45),.002),0.)*.55+min(bx(q,vec3(L,ww,ww*.45),.002),0.);}
#endif
#if SCENE==2||SCENE==3
float ell(vec3 p,vec3 r){float k=length(p/r);return k*(k-1.)/length(p/(r*r));}
vec2 bust(vec3 p){
 vec2 r; vec3 a=vec3(abs(p.x),p.yz);
 float wr=.012*fb(p*5.)+.004*fb(p*19.);
 // hood
 float hd=ell(p-vec3(0,.28,.10),vec3(.61,.66,.70)); hd=smn(hd,ell(p-vec3(0,-.22,.06),vec3(.50,.62,.56)),.25);
 float seam=abs(abs(p.x)-.20-.05*p.y); hd+=.010*smoothstep(.018,.0,seam)*step(.42,p.y); hd-=wr;
 hd-=.012*smoothstep(.02,.0,abs(p.y-.60+.10*p.z)-.045); // brow strap
 r=vec2(hd,11.);
 // goggle strap
 float st=max(abs(hd)-.03,abs(p.y-.18-.06*p.z)-.075); r=mn(r,vec2(max(st,p.z-.45),15.));
 // goggles: one wide lens with a pale rim
 vec3 g=p-vec3(0,.17,-.67); float curve=.62*g.x*g.x+.10*g.y*g.y; g.z-=curve; 
 vec2 e=vec2(abs(g.x)-.235,g.y); float sh=smn(length(e*vec2(.94,1.06))-.235,b2(g.xy-vec2(0,.05),vec2(.24,.155),.08),.10); sh=smx(sh,-(length(g.xy-vec2(0,-.27))-.125),.07);
 float skirt=ex(sh-.050,g.z-.10,.15,.03); r=mn(r,vec2(skirt*.85,1.));
 float rim=ex(abs(sh-.012)-.024,g.z+.055,.028,.014); r=mn(r,vec2(rim*.85,14.));
 float ln=ex(sh,g.z+.035,.012,.004); r=mn(r,vec2(ln*.85,12.));
 // mask body
 float mk=ell(p-vec3(0,-.26,-.40),vec3(.36,.34,.34)); vec3 n=p-vec3(0,-.30,-.66); n.yz=rot(-.32)*n.yz;
 mk=smn(mk,ex(length(n.xy)-.225+.10*(-n.z),n.z,.16,.04),.10); mk=smn(mk,ell(p-vec3(0,-.05,-.58),vec3(.13,.16,.14)),.09);
 // cheek arms to the canisters
 vec3 cd=normalize(vec3(.80,-.10,-.60)); vec3 cc=vec3(.43,-.40,-.55); vec3 cq=a-cc; float al=dot(cq,cd); float ra=length(cq-al*cd);
 mk=smn(mk,ex(ra-.13,al+.10,.12,.02),.07); r=mn(r,vec2(mk*.9,1.));
 float cap=ex(b2(n.xy,vec2(.150,.150),.05),n.z+.170,.030,.012); r=mn(r,vec2(cap,4.));
 // twin filter canisters, stepped and ribbed
 float cn=ex(ra-.245,al-.080,.078,.022); cn=min(cn,ex(ra-.228-.007*step(.5,fract(al*36.)),al-.08,.108,.01)); cn=min(cn,ex(ra-.196,al-.192,.018,.008));
 cn=max(cn,-ex(abs(ra-.105)-.042,al-.213,.014,.004)); r=mn(r,vec2(cn,7.));
 // taped cross over the exhale valve
 vec3 t=n; t.z+=.206; t.z+=.35*dot(t.xy,t.xy)*-1.; float w=.0022*fb(t*40.)+.006*(ns(t*9.)-.5);
 vec2 t1=rot(.80)*t.xy,t2=rot(-.74)*t.xy; float j1=.007*(ns(vec3(t1.y*60.,1,2))-.5),j2=.007*(ns(vec3(t2.y*60.,5,2))-.5);
 float x1=ex(b2(t1,vec2(.210+j1,.050),.003),t.z+w,.004,.002),x2=ex(b2(t2,vec2(.205+j2,.052),.003),t.z+.007+w,.004,.002); r=mn(r,vec2(min(x1,x2)*.7,13.));
 // collar, shoulders, vest
 float sh1=ell(a-vec3(.80,-1.52,.18),vec3(.62,.50,.46)); sh1=smn(sh1,ell(p-vec3(0,-1.70,.16),vec3(.98,.78,.50)),.25); sh1=smn(sh1,ell(p-vec3(0,-.92,.14),vec3(.50,.26,.44)),.16);
 float fo=.085*(fb(vec3(a.x*2.4+p.y*1.2,p.y*4.6+a.x*2.6,p.z*3.))-.5)+.03*(1.-abs(2.*ns(vec3(a.x*3.+p.y*2.,p.y*6.+a.x*4.,p.z*3.))-1.))+.006*fb(p*24.); r=mn(r,vec2((sh1-fo)*.8,11.));
 float ve=ell(p-vec3(0,-1.86,.10),vec3(.76,.90,.56)); float vs=max(ve-.02,-(ve+.05)); vs=max(vs,p.y+1.22-.25*smoothstep(.2,.5,a.x)); vs=max(vs,a.x-.60); r=mn(r,vec2((vs-.004*fb(p*30.))*.8,15.));
 vec3 sp=a-vec3(.40,-1.10,-.06); sp.xy=rot(-.22)*sp.xy; float sr=max(abs(sh1)-.045,abs(sp.x)-.105); sr=max(sr,-p.y-1.62); r=mn(r,vec2(sr*.8,15.));
 for(int i=0;i<3;i++){vec3 pc=p-vec3(-.40+.40*float(i),-1.66,-.50+.05*abs(float(i)-1.)); float pk=bx(pc,vec3(.165,.24,.085),.03); pk=min(pk,bx(pc-vec3(0,.17,-.03),vec3(.172,.085,.075),.022)); r=mn(r,vec2(pk-.003*fb(p*30.),15.));}
 vec3 bu=a-vec3(.395,-1.13,-.40); r=mn(r,vec2(bx(bu,vec3(.085,.045,.022),.01),7.));
 vec3 rd=p-vec3(.60,-1.30,-.33); r=mn(r,vec2(bx(rd,vec3(.085,.17,.06),.015),7.)); r=mn(r,vec2(ex(length(rd.xz-vec2(.04,0))-.012,rd.y-.34,.2,.006),7.));
 return r;}
#endif
vec2 map(vec3 p){
#if SCENE==0
 return moni(p);
#elif SCENE==1||SCENE==3
 vec2 r=vec2(100.,0.);
#if SCENE==3
 vec3 bp=(p-vec3(.70,-.17,.15))/.80; bp.xz=rot(.16)*bp.xz; float bb=length(bp-vec3(0,-.6,0))-1.85; r=bb>.2?vec2(bb*.80,11.):bust(bp)*vec2(.80,1.);
#else
 vec3 m=p-vec3(.42,-.20,.05); m.xz=rot(-.42)*m.xz; m.yz=rot(-.60)*m.yz; m.xy=rot(-.06)*m.xy; r=mn(r,moni(m));
 // concrete ledge, broken top
 float lg=bx(p-vec3(.55,-1.02,.45),vec3(2.2,.60,.80),.03); lg+= .05*(fb(p*3.7)-.5)+.010*(fb(p*21.)-.5); r=mn(r,vec2(lg*.75,8.));
 // rubble propping the device
 for(int i=0;i<9;i++){float k=float(i);vec3 c=vec3(-.25+1.35*h1(k+.3),-.41+.02*h1(k+5.),-.18+.62*h1(k+9.));float s=.035+.075*h1(k+2.);vec3 q=p-c;q.xz=rot(k*2.4)*q.xz;q.xy=rot(k*1.7)*q.xy;float d=bx(q,vec3(s*1.2,s*.7,s),s*.12);d=max(d,dot(q,normalize(vec3(.7,.8,.4)))-s*.6);r=mn(r,vec2((d-.012*fb(p*17.))*.8,8.));}
#endif
 // corrugated shutter, torn, with a crumbling pale edge
 float e=edge(p.y);float sw=.045*abs(fract(p.y*3.3+.03*sin(p.x*3.))-.5)*2.;sw=.05*smoothstep(0.,.35,abs(fract(p.y*3.3+.02*sin(p.x*5.))-.5));
 float w=max(abs(p.z-1.0+sw+.02*fb(p*2.))-.03,p.x-e+.05); r=mn(r,vec2(w*.55,9.));
 float cr=max(abs(p.z-1.08)-.07-.03*fb(p*8.),p.x-e-.02-.05*(fb(p*11.)-.5)); r=mn(r,vec2(max(cr,-(p.x-e+.16))*.5,8.));
 vec2 sp=vec2(100.,10.);
 sp.x=min(sp.x,splin(p,vec3(-.52,.62,.42),vec3(1,-.62,-.1),.44,.030,1.));sp.x=min(sp.x,splin(p,vec3(1.75,.52,.30),vec3(1,.42,.2),.30,.026,2.));
 sp.x=min(sp.x,splin(p,vec3(1.32,.80,.62),vec3(1,-.30,.3),.22,.024,3.));sp.x=min(sp.x,splin(p,vec3(-.95,.12,.2),vec3(1,.35,0),.26,.018,4.));
 sp.x=min(sp.x,splin(p,vec3(.10,1.06,.7),vec3(1,-.8,.2),.12,.028,5.));sp.x=min(sp.x,splin(p,vec3(1.02,1.02,.8),vec3(.6,-1.,.2),.12,.035,6.));
 sp.x=min(sp.x,splin(p,vec3(-.30,.92,-.35),vec3(1,-.5,.1),.17,.012,7.));sp.x=min(sp.x,splin(p,vec3(1.72,.10,-.35),vec3(1,.5,.1),.30,.017,8.));
 sp.x=min(sp.x,splin(p,vec3(-.62,.30,-1.15),vec3(1,-.55,.25),.42,.034,11.));sp.x=min(sp.x,splin(p,vec3(1.02,.46,-1.0),vec3(1,.55,.2),.26,.026,13.));sp.x=min(sp.x,splin(p,vec3(.02,.98,.55),vec3(.5,-1.,.1),.15,.055,17.));sp.x=min(sp.x,splin(p,vec3(1.62,.98,.6),vec3(.7,-1.,.1),.20,.075,19.));
 return mn(r,sp);
#else
 return bust(p);
#endif
}
#if SCENE==3
vec3 sunD=normalize(vec3(.95,.62,-.30));
#else
vec3 sunD=normalize(vec3(.55,.75,-.62));
#endif
vec3 env(vec3 d,bool prim){
#if SCENE==0
 if(prim)return vec3(0);
 // dark studio: a wide lilac softbox above, a mauve strip on the left, a violet strip on the right, a cool kicker behind
 vec3 c=mix(vec3(.012,.004,.022),vec3(.055,.030,.085),smoothstep(-.4,.9,d.y));
 float up=max(d.y,1e-3); c+=vec3(3.9,3.5,4.3)*smoothstep(.62,.50,abs(d.x/up+.25))*smoothstep(.42,.30,abs(d.z/up-.30))*step(0.,d.y);
 c+=vec3(7.5,2.6,5.2)*smoothstep(.24,.16,abs(d.x+.90))*smoothstep(.55,.40,abs(d.y-.18));
 c+=vec3(3.0,1.5,9.0)*smoothstep(.24,.16,abs(d.x-.90))*smoothstep(.55,.40,abs(d.y-.18));
 c+=vec3(1.5,1.1,2.2)*smoothstep(-.75,-.95,d.z)*smoothstep(.6,.2,abs(d.y-.25)); return c;
#elif SCENE==1||SCENE==3
 float cl=fb(vec3(d.xy*vec2(2.1,3.)+vec2(1.,3.),1.)); vec3 s=mix(vec3(.105,.255,.36),vec3(.25,.41,.50),smoothstep(.35,.7,cl)); return prim?s:s*1.35+vec3(.25)*max(d.y,0.)+vec3(2.6,2.75,2.9)*smoothstep(.34,.28,abs(d.x+.42-.25*d.y))*smoothstep(.24,.20,abs(d.y-.42))*step(d.z,0.)*smoothstep(.0,.02,abs(d.x+.44))+vec3(.5,.55,.6)*smoothstep(.10,-.25,d.y)*step(d.z,0.)*.4;
#else
 if(prim)return vec3(0); vec3 c=vec3(.05,.058,.07); c+=vec3(5.2,5.6,6.)*smoothstep(.30,.26,length(d.yz-vec2(.42,-.10)))*step(.3,d.x);
 c+=vec3(4.,4.5,5.)*smoothstep(.34,.30,length(d.yz-vec2(.35,.45)))*step(d.x,-.3); c+=vec3(2.6)*smoothstep(.38,.33,length(d.xz-vec2(-.25,-.45)))*step(.2,d.y); c+=vec3(.55)*smoothstep(.5,.3,length(d.xy-vec2(-.35,.1)))*step(d.z,-.4); return c;
#endif
}
vec3 nor(vec3 p,float e){vec3 n=vec3(0);for(int i=min(F,0);i<4;i++){vec3 k=.5773*(2.*vec3((((i+3)>>1)&1),((i>>1)&1),(i&1))-1.);n+=k*map(p+k*e).x;}return normalize(n);}
bool march(vec3 ro,vec3 rd,float mx,out float t,out float m){t=.0;m=0.;for(int i=min(F,0);i<260;i++){vec2 h=map(ro+rd*t);if(h.x<.00035+.00012*t){m=h.y;return true;}t+=h.x*.92;if(t>mx)break;}return false;}
int sg(int n){int a[10]=int[10](63,6,91,79,102,109,125,7,127,111);return a[n];}
float br(vec2 p,vec2 b){vec2 q=abs(p)-b;return step(max(q.x,q.y),0.);}
float dg(vec2 p,int n){int m=sg(n);p.x-=p.y*.08;float r=0.;vec2 h=vec2(.32,.09),v=vec2(.09,.36);if((m&1)>0)r+=br(p-vec2(0,.9),h);if((m&2)>0)r+=br(p-vec2(.42,.46),v);if((m&4)>0)r+=br(p-vec2(.42,-.46),v);if((m&8)>0)r+=br(p+vec2(0,.9),h);if((m&16)>0)r+=br(p-vec2(-.42,-.46),v);if((m&32)>0)r+=br(p-vec2(-.42,.46),v);if((m&64)>0)r+=br(p,h);return min(r,1.);}
void mat(float m,vec3 p,inout vec3 n,out vec3 alb,out float ro,out float me,out vec3 em){
 em=vec3(0);me=0.;ro=.6;alb=vec3(.5);vec3 lp=p;
#if SCENE==3
 if(m>10.5||m<8.){lp=(p-vec3(.70,-.17,.15))/.80;lp.xz=rot(.16)*lp.xz;p=lp;}
#elif SCENE==1
 lp=p-vec3(.42,-.20,.05); lp.xz=rot(-.42)*lp.xz; lp.yz=rot(-.60)*lp.yz; lp.xy=rot(-.06)*lp.xy;
#endif
 float f=fb(lp*22.),f2=fb(lp*7.+4.),mi=ns(lp*420.);
 vec3 bump=vec3(ns(lp*240.),ns(lp*240.+9.),ns(lp*240.+21.))-.5;
 if(m<1.5){alb=mix(vec3(.018,.019,.021),vec3(.060,.060,.060),smoothstep(.50,.78,f)*.55);ro=.46+.25*f2;n=normalize(n+bump*.16);}
 else if(m<2.5){float sc=ns(vec3(lp.x*300.,lp.y*300.,lp.z*14.));float w=smoothstep(.46,.72,f*.6+f2*.4);alb=mix(vec3(.62,.63,.64),vec3(.36,.36,.35),w);me=1.;ro=.30+.22*w+.10*sc;alb*=mix(.35,1.,smoothstep(-.03,.045,lp.y));n=normalize(n+bump*.10);}
 else if(m<3.5){alb=vec3(.93,.66,.23);me=1.;ro=.20+.15*f;}
 else if(m<4.5){alb=mix(vec3(.060,.062,.067),vec3(.12),smoothstep(.6,.8,f)*.5);ro=.38+.2*f2;n=normalize(n+bump*.10);}
 else if(m<5.5){vec3 d=lp-vec3(0,.052,-.076);d.yz=rot(.10)*d.yz;vec2 q=d.xz;alb=vec3(.02);ro=.12;vec2 c=abs(q)-vec2(.056,.0235);float in1=step(max(c.x,c.y),0.);
  vec2 cell=fract(q*620.);float dots=.82+.18*step(.16,cell.x)*step(.16,cell.y);float gl=1.-.25*length(q/vec2(.06,.03));vec3 lcd=vec3(.215,.62,.040)*in1*dots*gl;
  vec2 z=(q-vec2(-.034,0.))/.0115;float g=dg(z,2)+br(z-vec2(.80,-.92),vec2(.10))+dg(z-vec2(1.55,0),4)+dg(z-vec2(2.85,0),7)+dg(z-vec2(4.15,0),5);
  for(int i=0;i<4;i++){float k=float(i);g+=br(q-vec2(.026+.0062*k,-.0085+.0022*k),vec2(.0021,.0026+.0022*k));}
  em=lcd*mix(1.,.06,clamp(g,0.,1.))*2.1;}
 else if(m<6.5){alb=vec3(.52);me=1.;ro=.28;}
 else if(m<7.5){alb=vec3(.020);ro=.34+.12*f2;n=normalize(n+bump*.05);}
 else if(m<8.5){float k=fb(p*4.),k2=fb(p*37.);alb=vec3(.20,.205,.205)*(.35+.9*k)*(.7+.6*k2);ro=.9;n=normalize(n+(vec3(ns(p*90.),ns(p*90.+5.),ns(p*90.+8.))-.5)*.35);}
 else if(m<9.5){float k=fb(p*vec3(1.6,5.,1.)),st=fb(vec3(p.x*18.,p.y*1.4,2.));float rs2=smoothstep(.56,.72,fb(p*3.3+9.));alb=mix(vec3(.030,.042,.062),vec3(.012,.016,.024),k);alb=mix(alb,vec3(.105,.060,.035),rs2*.55);ro=.42+.3*st;me=.0;n=normalize(n+bump*.12);}
 else if(m<10.5){alb=vec3(.022,.024,.030)*(.5+1.2*ns(p*vec3(70.,20.,20.)));ro=.8;}
 else if(m<11.5){float wv=.5+.5*sin(p.x*520.)*sin(p.y*520.);alb=vec3(.062,.066,.075)*(.65+.6*fb(p*6.))*(.85+.25*wv);ro=.88;n=normalize(n+bump*.22);}
 else if(m<12.5){alb=mix(vec3(.17,.11,.10),vec3(.10,.10,.12),smoothstep(-.1,.4,p.y));me=1.;ro=.05+.05*smoothstep(.55,.75,fb(p*6.));}
 else if(m<13.5){float wv=sin((p.x+p.y)*430.)*sin((p.x-p.y)*430.);alb=vec3(.60,.59,.56)*(.62+.55*fb(p*11.))*(.93+.08*wv);ro=.8;n=normalize(n+bump*.18);}
 else if(m<14.5){alb=vec3(.70,.70,.68)*(.72+.42*fb(p*8.));alb*=mix(1.,.35,smoothstep(.58,.70,fb(p*13.+2.)));ro=.38;}
 else if(m<15.5){alb=vec3(.036,.038,.042)*(.7+.6*fb(p*9.));alb*=.8+.3*step(.5,fract((p.y+.4*p.x)*46.));ro=.8;n=normalize(n+bump*.25);}
 else {alb=vec3(.92);ro=.95;}
}
vec3 cosd(vec3 n){float a=rnd()*2.*PI,z=2.*rnd()-1.,r=sqrt(max(0.,1.-z*z));return normalize(n+vec3(r*cos(a),r*sin(a),z)*.9999);}
vec3 ggx(vec3 n,float r){float a=r*r,u=rnd(),v=rnd()*2.*PI;float c=sqrt((1.-u)/(1.+(a*a-1.)*u)),s=sqrt(1.-c*c);vec3 t=normalize(abs(n.y)<.99?cross(n,vec3(0,1,0)):cross(n,vec3(1,0,0))),b=cross(n,t);return normalize(t*s*cos(v)+b*s*sin(v)+n*c);}
void main(){
 rs=uint(gl_FragCoord.x)*1973u+uint(gl_FragCoord.y)*9277u*7919u+uint(F)*26699u+uint(seedv);rnd();rnd();
 vec3 f=normalize(tgt-cam),rt=normalize(cross(vec3(0,1,0),f)),up=cross(f,rt);vec4 acc=vec4(0);
 for(int s=min(F,0);s<SPP;s++){
  vec2 uv=(gl_FragCoord.xy+vec2(rnd(),rnd())-.5-.5*R)/R.y*2.;vec3 rd=normalize(f*fov+uv.x*rt+uv.y*up),ro=cam;
  float la=rnd()*2.*PI,lr=sqrt(rnd())*lens;vec3 fp=ro+rd*(focus/dot(rd,f));ro+=(rt*cos(la)+up*sin(la))*lr;rd=normalize(fp-ro);
  vec3 th=vec3(1),L=vec3(0);float al=1.;bool shadowOnly=false;
  for(int b=min(F,0);b<5;b++){float t,m;bool hit=march(ro,rd,12.,t,m);
   if(!hit){if(b==0){al=0.;L=env(rd,true);}else L+=min(th*env(rd,false),vec3(8.));break;}
   vec3 p=ro+rd*t,n=nor(p,.0004+.0001*t);vec3 alb,em;float ru,me;vec3 gn=n;mat(m,p,n,alb,ru,me,em);if(dot(n,rd)>0.)n=gn;
   L+=th*em;vec3 f0=mix(vec3(.04),alb,me);float fr=pow(1.-max(dot(n,-rd),0.),5.);vec3 sp=f0+(1.-f0)*fr*(1.-ru*.7);float ps=clamp(max(sp.x,max(sp.y,sp.z)),.08,1.);if(me<.5)ps=clamp(ps,.08,.6);
   vec3 q=p+gn*.0014;
#if SCENE==1||SCENE==3
   {vec3 sd=normalize(sunD+.05*(vec3(rnd(),rnd(),rnd())-.5));float nl=dot(n,sd);if(nl>0.&&dot(gn,sd)>0.){float tt,mm;if(!march(q,sd,5.,tt,mm)){vec3 h=normalize(sd-rd);float a=ru*ru,nh=max(dot(n,h),0.),dd=nh*nh*(a*a-1.)+1.;float D=min(a*a/(PI*dd*dd),30.);L+=min(th*nl*vec3(3.0,2.9,2.75)*(alb*(1.-me)/PI*1.+sp*D*.25),vec3(8.));}}}
#endif
   if(rnd()<ps){vec3 h=ggx(n,ru);rd=reflect(rd,h);if(dot(rd,gn)<=0.)break;th*=sp/ps;}
   else{rd=cosd(n);if(dot(rd,gn)<=0.)break;th*=alb*(1.-me)*(1.-sp)/(1.-ps);}
   ro=q;if(b>1){float pr=max(th.x,max(th.y,th.z));if(rnd()>pr)break;th/=pr;}
  }
  acc+=vec4(any(isnan(L))?vec3(0):L,al);}
 o=acc/float(SPP);}
