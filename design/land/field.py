# Draws the farm pictures in public/land: a height field of ridges, crops and objects, lit by a low sun with real shadows.
# Run: pip install numpy scipy pillow && python3 field.py
import numpy as np, sys
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter as G, map_coordinates
rng=np.random.default_rng(7)
def fbm(h,w,scales,amps):
    o=np.zeros((h,w),np.float32)
    for s,a in zip(scales,amps):
        n=G(rng.standard_normal((h,w)).astype(np.float32),s,mode='wrap'); o+=a*n/n.std()
    return o
TW,TH=1100/1.5,760/1.5
def people_layers(W,H,people,ss,L):
    shadowimg=Image.new('L',(W,H),0); body=Image.new('RGBA',(W,H),(0,0,0,0)); S=4
    for q in people:
        # silhouette in local coords: y up from the feet, then laid along the light
        pw=q.get('s',1)*ss; X,Y=q['x']*W,q['y']*H
        LAY=Image.new('L',(int(170*S),int(330*S)),0); d=ImageDraw.Draw(LAY); cx=85*S; gnd=320*S
        def E(x,y,rx,ry): d.ellipse([cx+(x-rx)*S,gnd-(y+ry)*S,cx+(x+rx)*S,gnd-(y-ry)*S],fill=255)
        def Lm(pts,w):
            P=[(cx+x*S,gnd-y*S) for x,y in pts]; d.line(P,fill=255,width=int(w*S),joint='curve')
            for a,b in P: d.ellipse([a-w*S/2,b-w*S/2,a+w*S/2,b+w*S/2],fill=255)
        st=q.get('step',10)
        Lm([(0,96),(st,50),(st*1.3,4)],14); Lm([(0,96),(-st*.9,50),(-st*1.7,6)],13)
        d.polygon([(cx-19*S,gnd-160*S),(cx+19*S,gnd-160*S),(cx+14*S,gnd-90*S),(cx-14*S,gnd-90*S)],fill=255)
        E(0,158,19,9); Lm([(0,160),(0,178)],9); E(0,190,12,14)
        if q.get('load')=='sack':
            Lm([(17,158),(30,190),(18,212)],8); E(0,220,34,17)
        elif q.get('load')=='hoe':
            Lm([(17,156),(30,128),(34,112)],8); Lm([(34,112),(46,190)],4); Lm([(46,190),(62,184)],8); Lm([(-17,156),(-24,126),(-14,104)],8)
        else: Lm([(17,156),(25,126),(20,100)],8); Lm([(-17,156),(-26,126),(-22,100)],8)
        if q.get('hat'): E(0,197,24,5)
        # affine: local (x,y up) -> image: feet + y*len*L + x*perp
        ln=q.get('len',.95)*pw; perp=np.array([-L[1],L[0]]); A=np.array([[perp[0]*pw*.80,L[0]*ln],[perp[1]*pw*.80,L[1]*ln]]); Ai=np.linalg.inv(A)
        # image px -> local px
        c0=np.array([X,Y]); a,b=Ai[0]; c,e=Ai[1]
        data=(a*S,b*S,cx-(a*c0[0]+b*c0[1])*S, -c*S,-e*S,gnd+(c*c0[0]+e*c0[1])*S)
        t=LAY.transform((W,H),Image.AFFINE,data,resample=Image.BICUBIC); shadowimg=Image.fromarray(np.maximum(np.asarray(shadowimg),np.asarray(t)))
        # body from above
        big_=Image.new('RGBA',(200*S,200*S),(0,0,0,0)); d=ImageDraw.Draw(big_); c_=100*S
        def e2(x,y,rx,ry,f): d.ellipse([c_+(x-rx)*S,c_+(y-ry)*S,c_+(x+rx)*S,c_+(y+ry)*S],fill=f)
        sc=q['shirt']; dk=tuple(int(v*.55) for v in sc)
        e2(9,8,5,9,(52,34,26,255)); e2(-9,-8,5,9,(52,34,26,255))
        e2(0,0,19,10.5,dk+(255,)); e2(-1.5,-1.5,17.5,9,sc+(255,))
        if q.get('load')=='sack': e2(1,1,29,15,(150,146,132,255)); e2(-2,-2,26,12.5,(226,222,206,255)); d.line([(c_-22*S,c_+2*S),(c_+20*S,c_-3*S)],fill=(28,110,66,255),width=3*S)
        elif q.get('hat'): e2(1.2,1.2,15,14.5,(140,100,48,255)); e2(-.5,-.5,14,13.5,(222,184,112,255)); e2(-1,-1,7,6.6,(196,152,84,255)); e2(-2.4,-2.2,5,4.6,(236,204,138,255))
        else: e2(0,0,8,9,(38,26,22,255)); e2(-1.6,-2,5,5.6,(64,46,38,255))
        big_=big_.rotate(q.get('rot',0),resample=Image.BICUBIC); w2=int(200*pw*.72); big_=big_.resize((w2,w2),Image.LANCZOS)
        body.alpha_composite(big_,(int(X-w2/2),int(Y-w2/2))) if 0<=int(X-w2/2) and 0<=int(Y-w2/2) else body.paste(big_,(int(X-w2/2),int(Y-w2/2)),big_)
    return shadowimg,body
def person(W,H,q,ss=1.5):
    L=np.array([.86,.50]); L/=np.linalg.norm(L); sh,body=people_layers(W,H,[q],ss,L)
    a=(G(np.asarray(sh,np.float32)/255,1.6)*.74*255).astype(np.uint8); o=Image.new('RGBA',(W,H),(30,10,14,0)); o.putalpha(Image.fromarray(a)); o.alpha_composite(body); return o
def render(W,H,plots,people,sun=(0.86,0.50),elev=0.30,seed=7,ss=1.0,path=(0.47,0.30,0.20),out='field.webp',objs=(),mood='light',size=None,quality=62):
    global rng; rng=np.random.default_rng(seed)
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
    big=fbm(H,W,[60,24],[1,.5]); mid=fbm(H,W,[7,3],[1,.6]); fine=fbm(H,W,[1.2,.6],[1,.7])
    height=1.2*big*0.6+mid*0.5
    alb=np.ones((H,W,3),np.float32)*np.array(path,np.float32); alb*= (1+0.06*big+0.05*mid+.05*fine)[...,None]
    canopy=np.zeros((H,W),np.float32)
    for p in plots:
        poly=[(x*W,y*H) for x,y in p['poly']]
        m=Image.new('L',(W,H),0); ImageDraw.Draw(m).polygon(poly,fill=255)
        wob=map_coordinates(np.asarray(m,np.float32)/255,[yy+3*mid,xx+3*mid],order=1,mode='nearest'); m=G(wob,1.6)
        a=np.deg2rad(p['ang']); u=xx*np.cos(a)+yy*np.sin(a); v=-xx*np.sin(a)+yy*np.cos(a)
        v2=v+2.2*big+1.4*mid; per=p['row']*ss
        if p.get('heaps'):
            uu=u+ (np.floor(v2/per)%2)*per/2; dx=((uu/per)%1-.5)*per; dy=((v2/per)%1-.5)*per
            r=np.sqrt(dx*dx+dy*dy)/(per*.5); rh=np.clip(1-r**2,0,1)**.8
        else:
            t=(v2/per)%1; rh=np.sin(np.pi*t)**1.5
        relief=p.get('relief',7)*ss
        height=height*(1-m)+m*(rh*relief+mid*1.1+fine*.55)
        soil=np.array(p['soil'],np.float32); c=soil*(0.72+0.40*rh)[...,None]*(1+.07*big+.09*mid+.08*fine)[...,None]
        alb=alb*(1-m[...,None])+c*m[...,None]
        # plants
        if p.get('plant'):
            q=p['plant']; step=q['step']*ss; R=q['r']*ss
            nU=np.arange(-W*1.6,W*1.6,step); nV=np.arange(np.floor(-H*1.8/per),np.ceil(H*1.8/per))
            pim=np.zeros((H,W),np.float32)
            for k in nV:
                for s in nU:
                    if rng.random()>q.get('fill',.95): continue
                    su=s+(step/2 if (p.get('heaps') and int(k)%2) else 0)+rng.normal(0,step*.10); sv=(k+.5)*per+rng.normal(0,per*.05)
                    x=su*np.cos(a)-sv*np.sin(a); y=su*np.sin(a)+sv*np.cos(a)
                    ix,iy=int(x),int(y); B=int(R*1.25)+2
                    if ix<-B or iy<-B or ix>=W+B or iy>=H+B: continue
                    if 0<=ix<W and 0<=iy<H:
                        if m[iy,ix]<.6: continue
                    x0,x1=max(ix-B,0),min(ix+B,W); y0,y1=max(iy-B,0),min(iy+B,H)
                    if x1<=x0 or y1<=y0: continue
                    gx=xx[y0:y1,x0:x1]-x; gy=yy[y0:y1,x0:x1]-y; rr=np.hypot(gx,gy)/R; th=np.arctan2(gy,gx)
                    n=q['leaves']; ph=rng.random()*6.28; RR=rng.uniform(.75,1.1)
                    lobe=np.abs(np.cos((th-ph+ .5*rr*q.get('curl',.6))*n/2)); lm=np.clip((lobe-(rr/RR)**1.1*q.get('thin',.9))*6,0,1)*(rr<RR)
                    hh=lm*(q['h']*ss)*(1-.75*rr**1.5)
                    cur=height[y0:y1,x0:x1]; new=np.maximum(cur,cur*0+relief*.6+hh)
                    mk=lm>.35
                    cur[mk]=new[mk]
                    g=np.array(q['col'],np.float32)*rng.uniform(.82,1.18)*np.array([rng.uniform(.9,1.15),1,rng.uniform(.8,1.1)],np.float32)
                    shade=(.62+.5*rr*0+.45*(1-rr)+.25*lobe)[...,None]
                    al=alb[y0:y1,x0:x1]; al[mk]=(g*shade)[mk]
                    canopy[y0:y1,x0:x1][mk]=1
    for o in objs:
        a=np.deg2rad(o.get('ang',0)); X,Y=o['x']*W,o['y']*H; dx,dy=xx-X,yy-Y; u=(dx*np.cos(a)+dy*np.sin(a))/(o['w']*ss/2); v=(-dx*np.sin(a)+dy*np.cos(a))/(o['h']*ss/2)
        P=o.get('p',6); r=(np.abs(u)**P+np.abs(v)**P)**(1/P); k=np.clip((1-r)*o['h']*ss/3.0,0,1)
        if o.get('water'): height=height*(1-k)+(-3+.25*G(mid,3))*k; alb=alb*(1-k[...,None])+np.array([.035,.10,.115])*k[...,None]; continue
        top=o['z']*ss*(1-.25*np.clip(r,0,1)**4) if not o.get('dome') else o['z']*ss*np.sqrt(np.clip(1-r**2,0,1))
        c=np.array(o['col'],np.float32)*(1+.04*fine+.05*mid)[...,None]
        if o.get('stripe'): c=np.where((np.abs(np.abs(u)-.55)<.07)[...,None],np.array(o['stripe'],np.float32),c)
        height=height*(1-k)+(o.get('base',0)*ss+top)*k; alb=alb*(1-k[...,None])+c*k[...,None]
    # light
    L=np.array([sun[0],sun[1]],np.float32); L/=np.linalg.norm(L)   # direction light travels
    gy,gx=np.gradient(G(height,.6)); n=np.dstack([-gx,-gy,np.ones_like(gx)*1.15]); n/=np.linalg.norm(n,axis=2,keepdims=True)
    l=np.array([-L[0]*np.cos(elev),-L[1]*np.cos(elev),np.sin(elev)+.12]); l/=np.linalg.norm(l)
    diff=np.clip((n*l).sum(2),0,1)
    sh=np.zeros((H,W),np.float32); tan=np.tan(elev)
    for k in range(1,int((130 if objs else 46)*ss)):
        dx,dy=int(round(L[0]*k)),int(round(L[1]*k)); s=np.roll(np.roll(height,dy,0),dx,1)-k*tan-height
        sh=np.maximum(sh,np.clip(s/2.2,0,1))
    sh=G(sh,.8)
    shadowimg,body=people_layers(W,H,people,ss,L)
    ps=G(np.asarray(shadowimg,np.float32)/255,1.1*ss); sh=np.maximum(sh,ps)
    occ=np.clip((G(height,9*ss)-height)/(9*ss),0,1)
    warm,sky,gain={'light':((1.50,1.14,.76),(.36,.44,.60),(1.28,.62)),'before':((.62,.60,.80),(.30,.42,.72),(.34,.62)),'morning':((1.38,1.22,.96),(.44,.52,.62),(1.42,.72))}[mood]
    warm=np.array(warm,np.float32)*gain[0]; sky=np.array(sky,np.float32)*gain[1]
    lit=(diff*(1-sh))[...,None]*warm*1.35+sky*(1-.55*occ)[...,None]*(.72+.28*n[...,2:3])
    img=alb*lit
    # dawn falls off away from the sun corner
    g=(xx/W*L[0]+yy/H*L[1]); g=(g-g.min())/(g.max()-g.min()); img*= (1.14-.34*g)[...,None]
    img=img/(1+img*.18); img=np.clip(img,0,1)**(1/2.05)
    im=Image.fromarray((img*255).astype(np.uint8)).convert('RGBA'); im.alpha_composite(body); im=im.convert('RGB')
    im=im.filter(ImageFilter.UnsharpMask(1.2,60,2)); im=im.resize(size,Image.LANCZOS) if size else im; im.save(out,quality=quality,method=6); print(out,im.size); return im
LAT=(.50,.205,.105); DRK=(.36,.165,.095)
MAIZE=dict(step=15,r=15,leaves=6,h=17,col=(.20,.36,.09),curl=1.1,thin=.8,fill=.97)
CASS=dict(step=34,r=19,leaves=7,h=13,col=(.17,.33,.13),curl=.2,thin=.75,fill=.95)
WEED=dict(step=17,r=6.5,leaves=4,h=4,col=(.27,.38,.12),fill=.5)
SEED=dict(step=22,r=7,leaves=5,h=5,col=(.24,.44,.14),fill=.98)
THICK=dict(step=11,r=9,leaves=5,h=6,col=(.25,.36,.10),fill=.86)
B=1.12
def maize(poly,ang=12): return dict(poly=poly,ang=ang,row=30,soil=LAT,plant=MAIZE,relief=8)
def cassava(poly,ang=-70): return dict(poly=poly,ang=ang,row=34,soil=DRK,heaps=True,plant=CASS,relief=11)
def weedy(poly,ang=84,p=WEED): return dict(poly=poly,ang=ang,row=26,soil=(.56,.24,.12),relief=8,plant=p)
def ridges(poly,ang=8): return dict(poly=poly,ang=ang,row=24,soil=(.47,.20,.11),relief=9)
def stubble(poly,ang=12): return dict(poly=poly,ang=ang,row=30,soil=(.58,.34,.17),relief=5,plant=dict(step=15,r=3.6,leaves=5,h=3,col=(.62,.50,.24),fill=.9))
ALL=[(-.1,-.1),(1.1,-.1),(1.1,1.1),(-.1,1.1)]
SACK=lambda x,y,ang=0,base=0: dict(x=x,y=y,w=46,h=28,z=15,ang=ang,p=3,dome=True,base=base,col=(.80,.78,.68),stripe=(.05,.32,.16))
def tractor(x,y,ang):
    a=np.deg2rad(ang); f=lambda u,v:(x+(u*np.cos(a)-v*np.sin(a))/TW,y+(u*np.sin(a)+v*np.cos(a))/TH)
    P=[]
    for u,v,w,h,z,col,p in ((-24,-23,40,13,30,(.035,.034,.036),4),(-24,23,40,13,30,(.035,.034,.036),4),(34,-15,22,8,17,(.035,.034,.036),4),(34,15,22,8,17,(.035,.034,.036),4),(16,0,66,20,26,(.62,.10,.05),6),(-24,0,40,36,30,(.55,.09,.045),6),(-22,0,17,17,37,(.09,.08,.08),4),(-56,0,12,64,12,(.10,.11,.12),8)):
        X,Y=f(u,v); P.append(dict(x=X,y=Y,w=w,h=h,z=z,ang=ang,col=col,p=p))
    return P
def walker(kind,out):
    """Four steps of one person and their shadow, on a clear ground."""
    F=[]; Wd,Hd=460,330
    for st in (13,4,-9,2):
        F.append(person(Wd,Hd,dict(x=74/Wd,y=70/Hd,s=1.28,step=st,**kind)))
    o=Image.new('RGBA',(Wd*4,Hd)); [o.paste(f,(k*Wd,0)) for k,f in enumerate(F)]
    o=o.resize((Wd*4*2//3,Hd*2//3),Image.LANCZOS); o.save(out,quality=82,method=6); print(out,o.size)
if __name__=='__main__':
    O='../../public/land/'; jobs=sys.argv[1:]
    HOE=lambda x,y,**k: dict(dict(x=x,y=y,s=1.28,shirt=(236,238,240),hat=True,rot=30,load='hoe',step=11,len=.92),**k)
    BL=dict(shirt=(28,86,176),hat=False,rot=-20); RD=dict(shirt=(214,60,40),hat=False,load='sack',rot=70,step=14); YL=dict(shirt=(238,186,40),hat=False,rot=10,step=5)
    quad=[maize([(-.1,-.1),(.56,-.1),(.50,.44),(-.1,.40)]),cassava([(.60,-.1),(1.1,-.1),(1.1,.36),(.545,.40)]),weedy([(-.1,.445),(.495,.485),(.44,1.1),(-.1,1.1)]),ridges([(.54,.445),(1.1,.405),(1.1,1.1),(.485,1.1)])]
    wide=[maize([(-.1,-.1),(.37,-.1),(.335,.42),(-.1,.36)]),cassava([(.40,-.1),(.735,-.1),(.70,.345),(.365,.41)]),ridges([(.765,-.1),(1.1,-.1),(1.1,.40),(.725,.36)],96),weedy([(-.1,.405),(.332,.47),(.30,1.1),(-.1,1.1)]),ridges([(.362,.465),(.71,.39),(.665,1.1),(.33,1.1)]),maize([(.735,.415),(1.1,.455),(1.1,1.1),(.69,1.1)],-8)]
    port=lambda p:[weedy([(-.1,-.1),(1.1,-.1),(1.1,.99),(-.1,1.05)],82,p)]
    A={
     'home':lambda:render(1170,1560,quad,[],ss=1.5,out=O+'home.webp',size=(1080,1440)),
     'home-wide':lambda:render(2200,1540,wide,[],ss=1.5,out=O+'home-wide.webp',size=(2000,1400)),
     'before':lambda:render(1080,1700,port(THICK),[],ss=1.7,out=O+'before.webp',size=(900,1416),mood='before',elev=.5),
     'first':lambda:render(1080,1700,port(THICK),[HOE(.30,.24,s=1.7)],ss=1.7,out=O+'first.webp',size=(900,1416)),
     'morning':lambda:render(1080,1700,[ridges([(-.1,-.1),(1.1,-.1),(1.1,1.1),(-.1,1.1)],82)],[HOE(.22,.12,s=1.7),HOE(.58,.20,s=1.7,**BL),HOE(.30,.36,s=1.7,**YL),HOE(.70,.42,s=1.7,**RD)],ss=1.7,out=O+'morning.webp',size=(900,1416),mood='morning',elev=.42),
     'transport':lambda:render(1100,760,[maize([(-.1,-.1),(.40,-.1),(.30,1.1),(-.1,1.1)],20),cassava([(.68,-.1),(1.1,-.1),(1.1,1.1),(.56,1.1)])],[HOE(.52,.10,**RD),HOE(.47,.44,**dict(RD,shirt=(30,120,70)))],ss=1.5,out=O+'transport.webp',size=(900,622),objs=[SACK(.50,.70,8),SACK(.475,.755,4),SACK(.525,.775,-10),SACK(.497,.735,30,13)]),
     'labour':lambda:render(1100,760,[ridges([(-.1,-.1),(.50,-.1),(.47,1.1),(-.1,1.1)],84),weedy([(.50,-.1),(1.1,-.1),(1.1,1.1),(.47,1.1)],84,THICK)],[HOE(.47,.18),HOE(.455,.60,**BL)],ss=1.5,out=O+'labour.webp',size=(900,622)),
     'repairs':lambda:render(1100,760,[ridges([(-.1,-.1),(1.1,-.1),(1.1,.46),(-.1,.36)],6),maize([(-.1,.72),(1.1,.80),(1.1,1.1),(-.1,1.1)],5)],[HOE(.40,.47,**YL)],ss=1.5,out=O+'repairs.webp',size=(900,622),objs=[dict(x=.5,y=.575,w=1200,h=54,ang=4,p=12,water=True,z=0,col=(0,0,0)),dict(x=.545,y=.42,w=5,h=150,ang=0,z=5,p=8,col=(.10,.10,.11)),dict(x=.545,y=.50,w=52,h=34,ang=4,z=20,p=7,col=(.05,.20,.48)),dict(x=.565,y=.50,w=18,h=18,ang=0,z=27,p=2,col=(.60,.60,.58))]),
     'rentals':lambda:render(1100,760,[ridges([(-.1,-.1),(1.1,-.1),(1.1,.50),(-.1,.50)],0),stubble([(-.1,.50),(1.1,.50),(1.1,1.1),(-.1,1.1)],0)],[],ss=1.5,out=O+'rentals.webp',size=(900,622),objs=tractor(.44,.47,0)),
     'harvesting':lambda:render(1100,760,[maize([(-.1,-.1),(1.1,-.1),(1.1,.46),(-.1,.56)],-5),stubble([(-.1,.56),(1.1,.46),(1.1,1.1),(-.1,1.1)],-5)],[HOE(.28,.60),HOE(.62,.55,**YL)],ss=1.5,out=O+'harvesting.webp',size=(900,622),objs=[SACK(.40,.84,12),SACK(.455,.80,-8),SACK(.43,.82,30,12)]),
     'planting':lambda:render(1100,760,[weedy([(-.1,-.1),(.55,-.1),(.50,1.1),(-.1,1.1)],86,SEED),ridges([(.55,-.1),(1.1,-.1),(1.1,1.1),(.50,1.1)],86)],[HOE(.50,.34,**BL)],ss=1.5,out=O+'planting.webp',size=(900,622)),
     'walker-hat':lambda:walker(dict(shirt=(236,238,240),hat=True,rot=30,load='hoe',len=.92),O+'walker-hat.webp'),
     'walker-blue':lambda:walker(dict(shirt=(28,86,176),rot=-20,load='hoe',len=.92),O+'walker-blue.webp'),
     'walker-sack':lambda:walker(dict(shirt=(214,60,40),load='sack',rot=70,len=.92),O+'walker-sack.webp'),
    }
    for k in jobs or A: A[k]()
