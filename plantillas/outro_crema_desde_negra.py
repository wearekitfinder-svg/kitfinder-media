from PIL import Image, ImageFilter; import numpy as np
from scipy import ndimage
H,W=1920,1080
L=lambda i: np.asarray(Image.open(f'ofr/{i:03d}.png').convert('RGB')).astype(np.float32)
bg=np.load('data/obg.npy'); bgm=bg.max(2)
CREAM=np.array([243,235,218],np.float32); INK=np.array([22,24,29],np.float32); GREEN=np.array([10,176,80],np.float32)
yy,xx=np.mgrid[0:H,0:W]
plate=np.asarray(Image.open('plate.png').convert('RGB')).astype(np.float32)
f98=L(98); wh=f98.min(2)>170; wh[822:983,296:304]=True; wh[1150:]=False
S=ndimage.binary_fill_holes(wh); S=ndimage.binary_opening(S,iterations=2)
cy,cx=903,182
lens=S&(np.hypot(xx-cx,yy-cy)<126)
hm2=np.zeros((H,W),bool)
for y in range(1000,1200):
    xs=np.nonzero(wh[y,:260])[0]
    if len(xs): hm2[y,xs.min():xs.max()+1]=True
handle=ndimage.binary_dilation(hm2,iterations=5)&~lens
bar=S&~lens&~handle&(yy<=990)&(yy>=815)
def soft(m,b=1.0): return np.asarray(Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(b))).astype(np.float32)[...,None]/255
def proc(i):
    f=L(i)
    wa=(f.min(2)>170)
    band=wa[790:990]; xs=np.nonzero(band.any(0))[0]; xmax=xs.max() if len(xs) else 0
    lh=wa[960:1190,:330]; ys=np.nonzero(lh.any(1))[0]; ymax=960+ys.max() if len(ys) else 0
    g=(f[...,1]>f[...,0]+30)&(f[...,1]>f[...,2]+20)
    ball=ndimage.binary_fill_holes(ndimage.binary_closing((g|wa)&(yy<1000)&(xx<620)&(yy>40),iterations=3))
    lab,n=ndimage.label(ball)
    if n: s=ndimage.sum(ball,lab,range(1,n+1)); ball=lab==(np.argmax(s)+1)
    ball=ndimage.binary_erosion(ball,iterations=1)
    m=ball.astype(np.float32)
    al=np.clip((i-56)/2,0,1); m=np.maximum(m,lens*al)
    if i>=57: m=np.maximum(m,handle&(yy<=ymax+2))
    if xmax>320: m=np.maximum(m,bar&(xx<=xmax+2)&(xx>=250))
    M=soft(m>0.5,1.0)*np.maximum(m,(m>0)*1.0)[...,None] if False else soft(m,1.0)
    # outside: unmix assuming white foreground over the dark plate
    a=np.clip((f.max(2)-bgm)/(255-bgm),0,1)[...,None]
    Fw=np.clip((f-(1-a)*bg)/np.maximum(a,1e-3),0,255)
    txt=(yy>1180)[...,None]
    gr=((f[...,1]>f[...,0]+25)&(f[...,1]>f[...,2]+15))[...,None]
    ag=np.clip((f[...,1:2]-bg[...,1:2])/(176-bg[...,1:2]),0,1)
    out_txt=np.where(gr,plate*(1-ag)+GREEN*ag,plate*(1-a)+INK*a)
    out_def=plate*(1-a)+Fw*a
    outside=out_txt
    sh=soft(m>0.3,16); sh=np.roll(np.roll(sh,12,0),4,1)*0.28
    base=outside*(1-sh)+np.array([90,70,40],np.float32)*sh
    return base*(1-M)+f*M
ref=None
for i in range(1,109):
    if i<=101: o=proc(i); 
    if i==101: ref=o.copy(); r101=L(101)[780:1000,60:1020].mean()
    if i>101:
        t=1-np.clip(L(i)[780:1000,60:1020].mean()/r101,0,1)
        o=ref*(1-t)+plate*t
    Image.fromarray(np.clip(o,0,255).astype(np.uint8)).save(f'ocr/{i:03d}.png')
print('ok')
