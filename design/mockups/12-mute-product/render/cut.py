"""Turns raw renders into transparent WebP frames. Run: python cut.py"""
import json, sys, cv2, numpy as np
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
H=Path(__file__).resolve().parent; O=H.parent/'jammer'; O.mkdir(exist_ok=True)
def one(j):
    n=j.stem; m=json.loads(j.read_text()); a=np.fromfile(H/f'raw/{n}.f32',np.float32).reshape(m['h'],m['w'],4)[::-1]
    al=np.clip(a[...,3],0,1); x=a[...,:3]; x=x*1.25/(1+.55*np.maximum(x@np.array([.3,.6,.1],'f4')-.25,0))[...,None]; t=np.clip((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0,1)**(1/2.2)
    u=cv2.fastNlMeansDenoisingColored((t[...,::-1]*255).round().astype('u1').copy(),None,3,4,5,13).astype('f4')/255
    c=np.where(al[...,None]>.004,u/np.maximum(al[...,None],.004)**(1/2.2),0)
    y=(c@np.array([.0722,.7152,.2126],'f4'))[...,None]; c=c*np.clip((y-.13)/.80,0,1)**1.12*1.12/np.maximum(y,.03)   # deeper blacks
    cv2.imwrite(str(O/f'{n}.webp'),(np.dstack([np.clip(c,0,1),al])*255).round().astype('u1'),[cv2.IMWRITE_WEBP_QUALITY,80])
with ThreadPoolExecutor(6) as e: list(e.map(one,sorted((H/'raw').glob('f*.json'))))
f=list(O.glob('*.webp')); print(len(f),'frames,',round(sum(p.stat().st_size for p in f)/1e6,2),'MB')
