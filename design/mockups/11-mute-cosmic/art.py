# Builds jammer.webp (11 frames side by side, antennas down to up) and cosmos-dark.webp, cosmos-light.webp. Run: python art.py
from PIL import Image; import numpy as np
F=[Image.open(f'../06-mute-palettes/img/deploy{i:02d}.webp').convert('RGBA') for i in range(11)]
bb=[f.getbbox() for f in F]; b=(min(x[0] for x in bb),min(x[1] for x in bb),max(x[2] for x in bb),max(x[3] for x in bb))
w=400; h=round(w*(b[3]-b[1])/(b[2]-b[0])); S=Image.new('RGBA',(w*11,h))
for i,f in enumerate(F): S.paste(f.crop(b).resize((w,h),Image.LANCZOS),(i*w,0))
S.save('jammer.webp',quality=76,method=6); print('frame',F[0].size,b,w,h)
r=np.random.default_rng(16); W,H=1440,900
def up(n):
    g=r.random((n*5//8+2,n+2)).astype('f4'); return np.asarray(Image.fromarray(g).resize((W,H),Image.BICUBIC))
def fbm(o): return sum(up(3*2**k)*.55**k for k in range(o))/sum(.55**k for k in range(o))
def norm(a,lo,hi): return np.clip((a-lo)/(hi-lo),0,1)
a=norm(fbm(7),.45,.75); q=norm(fbm(7),.4,.7); d=norm(fbm(8),.47,.62)   # cloud, hue, dust lanes
al=a**1.5*(1-.75*d); al=np.clip(al*.62+(r.random((H,W))-.5)*.11*(al>.02),0,.62)
v=np.array([92,40,190]);m=np.array([190,60,165]); rgb=v+(m-v)*q[...,None]
stars=[(x,y,s,r.uniform(lo,1)) for n,s,lo in((420,1,.35),(70,2,.6),(9,3,.9)) for x,y in zip(r.integers(0,W-4,n),r.integers(0,H-4,n))]
for name,base in(('dark',(10,4,22)),('light',(38,10,82))):
    out=np.array(base)*(1-al[...,None])+rgb*al[...,None]
    for x,y,s,k in stars: out[y:y+s,x:x+s]=out[y:y+s,x:x+s]*(1-k)+np.array([236,226,255])*k
    Image.fromarray(np.clip(out,0,255).astype('u1')).save(f'cosmos-{name}.webp',quality=88,method=6)
