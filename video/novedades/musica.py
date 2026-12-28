# Música y efectos originales, sintetizados. 120 pulsaciones por minuto; tres segundos de entrada y compases de 2 s desde ahí
import numpy as np, wave
from scipy.signal import butter, sosfilt, fftconvolve
R=48000; D=29.0; N=int(R*D); rng=np.random.default_rng(11); L=np.zeros((N+R*3,2))
f=lambda m:440*2**((m-69)/12); tt=lambda d:np.arange(int(R*d))/R
def filt(x,kind,c,o=2): return sosfilt(butter(o,np.array(c)/(R/2),kind,output='sos'),x)
def put(b,x,t,g=1,pan=0):
    i=int(t*R); x=np.asarray(x)
    if i<0: x=x[-i:]; i=0
    n=min(len(x),len(b)-i); b[i:i+n,0]+=x[:n]*g*np.sqrt((1-pan)/2)*1.414; b[i:i+n,1]+=x[:n]*g*np.sqrt((1+pan)/2)*1.414
new=lambda:np.zeros_like(L); noise=lambda t:rng.standard_normal(len(t))
drums,bass,mel,pad,fx,wet=(new() for _ in range(6))
def kick(): t=tt(.36); return np.sin(2*np.pi*(50*t+(170-50)/42*(1-np.exp(-42*t))))*np.exp(-t*9)+.3*np.exp(-t*1100)*noise(t)
def clap(): t=tt(.3); n=filt(noise(t),'bandpass',[1000,5600]); e=sum(np.where(t>=o,np.exp(-(t-o)*(130 if o<.03 else 19)),0) for o in(0,.011,.022,.033)); return n*e*.85
def hat(d=.05): t=tt(d*4); return filt(noise(t),'highpass',8200)*np.exp(-t/d*1.3)
def bs(m,d):
    t=tt(d); p=2*np.pi*f(m)*t; x=np.sin(p)+.45*np.sin(2*p)+.2*np.sin(3*p); return np.tanh(x*1.6)*np.minimum(1,t*250)*np.exp(-t*2.2)*np.clip((d-t)*40,0,1)
def pluck(m,d=.6,br=1): t=tt(d); p=2*np.pi*f(m)*t; return (np.sin(p+2.6*br*np.exp(-t*11)*np.sin(2*p))+.4*np.sin(2*p)*np.exp(-t*14))*np.minimum(1,t*500)*np.exp(-t*6)
def bell(m,d=.9): t=tt(d); p=2*np.pi*f(m)*t; return (np.sin(p+1.4*np.exp(-t*6)*np.sin(3.5*p))+.3*np.sin(2*p))*np.minimum(1,t*600)*np.exp(-t*5)
def saw(m,d,cut): t=tt(d); return filt(sum(2*((f(m+c)*t+rng.random())%1)-1 for c in(-.11,0,.1))/3,'lowpass',cut,2)
C={'Am':[33,57,60,64,69],'F':[29,57,60,65,69],'C':[36,55,60,64,67],'G':[31,55,59,62,67],'Dm':[38,57,62,65,69]}; s=.125
bars=[(3,'Am'),(5,'F'),(7,'C'),(9,'G'),(11,'Am'),(13,'F'),(15,'Dm'),(17,'F'),(19,'G'),(21,'Am'),(23,'F')]; K,Kt=kick(),[]
# Entrada: guitarra apagada y nada más, para que se oiga el bolígrafo
for j,m in enumerate([57,64,60,64,55,62,59,62,57,64,69,72]): put(mel,pluck(m,.5,.35),j*.25,.2,.3*(-1)**j)
for q in C['Am'][1:]: x=saw(q,3.1,480); t=tt(3.1)[:len(x)]; put(pad,x*np.minimum(1,t*.8),0,.07,(-1)**q*.4)
hook=[(0,4),(2,3),(3,4),(5,2),(6,3),(8,4),(10,3),(11,2),(13,3),(14,4)]
for i,(t0,c) in enumerate(bars):
    ch=C[c]; mapa=17<=t0<21; corte=t0==9
    for q in ch[1:]:
        x=saw(q,2.2,1900 if not mapa else 900); t=tt(2.2)[:len(x)]; put(pad,x*np.minimum(1,t*14)*np.clip((2.15-t)*8,0,1),t0,.075,(-1)**q*.5)
    for b in range(4):
        h=t0+b*.5
        if corte and 9.5<=h<10: continue                                   # un respiro justo antes de la parada
        if not(mapa and b%2): put(drums,K,h,.95); Kt.append(h)
        if b%2: put(drums,clap(),h,.55)
        put(drums,hat(.1),h+.25,.17,.2)
        for k in(1,3): put(drums,hat(.03),h+k*s,.07,-.3)
        for k in(2,3) if b%2==0 else (2,): put(bass,bs(ch[0]+(12 if k==3 else 0),.21),h+k*s,.5)
        put(bass,bs(ch[0],.12),h,.2)
    if not mapa:
        for k,n in hook:
            if corte and 9.5<=t0+k*s<10: continue
            put(mel,pluck(ch[n]+12,.45),t0+k*s,.17,.35*(-1)**k)
# El mapa: cada comunidad que se enciende es una nota más arriba
esc=[60,62,64,65,67,69,71,72,74,76,77,79,81,83,84,88]
for j in range(16): put(mel,bell(esc[j]),17+(j+1)/6,.2+.004*j,.5*np.sin(j)); put(fx,hat(.02),17+(j+1)/6,.1)
# Cierre
for q in C['C'][1:]:
    x=saw(q,4.2,1700); t=tt(4.2)[:len(x)]; put(pad,x*np.minimum(1,t*10)*np.clip((4-t)*.5,0,1),25,.085,(-1)**q*.5); put(mel,pluck(q+12,2.2),25,.15)
put(drums,K,25,1); put(bass,bs(36,1.6),25,.6); Kt.append(25)
for h,m in((25.75,79),(26,84),(26.25,88),(27,84),(27.5,79),(28,84)): put(mel,bell(m,1.2),h,.1,.2)
for b in range(2,7): put(drums,hat(.08),25+b*.5+.25,.1); 
for h in(26,27,28): put(drums,K,h,.5); Kt.append(h)
for h in(26.5,27.5): put(drums,clap(),h,.28)
# Efectos sincronizados con la imagen
def whoosh(d): t=tt(d); n=noise(t); e=(t/d)**2.4; return (filt(n,'bandpass',[250,900])*(1-t/d)+filt(n,'bandpass',[1500,6000])*(t/d)*.8)*e*np.clip((d-t)*90,0,1)
def hit(): t=tt(.5); return np.sin(2*np.pi*(62*t+(210-62)/45*(1-np.exp(-45*t))))*np.exp(-t*13)*.9+filt(noise(t),'bandpass',[700,3200])*np.exp(-t*75)*1.1+filt(noise(t),'highpass',3800)*np.exp(-t*9)*np.minimum(1,t*50)*.22
def tic(p=1900): t=tt(.06); return np.sin(2*np.pi*p*t)*np.exp(-t*110)
def boli(d): t=tt(d); return filt(noise(t),'bandpass',[2200,6500])*(.55+.45*np.sin(2*np.pi*7.5*t))*np.minimum(1,t*60)*np.clip((d-t)*40,0,1)
for h,d in((.0,.45),(.55,.5),(1.15,.3),(1.55,.28),(1.95,.5)): put(fx,boli(d),h,.2,.2)
for h in(3,7,11,15,17,21,23): put(fx,whoosh(.42),h-.42,.4,.4*(-1)**(h//2)); put(fx,hit(),h,.55)
for h in(12,13,14): put(fx,whoosh(.22),h-.22,.3); put(fx,hit(),h,.32)
for h in(3.9,4.2,4.5,5.02,5.2,5.38,5.62,6.62): put(fx,tic(),h,.28)
t=tt(.5); put(fx,filt(noise(t),'bandpass',[1200,4200])*t*2,5.85,.12)                                          # el dedo traza la flecha
put(fx,tic(1300),7.02,.4); t=tt(.16); put(fx,np.sin(2*np.pi*(90*t+4*(1-np.exp(-60*t))))*np.exp(-t*26)+filt(noise(t),'bandpass',[500,2600])*np.exp(-t*60)*.7,8.95,.8)   # golpeo
t=tt(.35); put(fx,filt(noise(t),'bandpass',[250,1900])*np.exp(-t*30)*1.7+np.sin(2*np.pi*85*t)*np.exp(-t*17),10,1.0); put(fx,hit(),10,.5)                               # parada
for h in(21.5,22,22.5): put(fx,tic(1500),h,.3)
put(fx,tic(),23.68,.3); put(fx,pluck(88,.4,.3),23.8,.13); put(fx,pluck(93,.5,.3),23.89,.12); put(fx,pluck(88,.4,.3),15.75,.12)
put(fx,whoosh(.42),24.58,.45); t=tt(.25); put(fx,filt(noise(t),'bandpass',[250,1800])*np.exp(-t*34)*1.6+np.sin(2*np.pi*95*t)*np.exp(-t*22),25,.75)
t=tt(1.3); put(fx,filt(noise(t),'highpass',2500)*(t/1.3)**3,1.7,.13)
sc=np.ones(len(L))
for h in Kt: i=int(h*R); e=1-.6*np.exp(-tt(.34)*10); sc[i:i+len(e)]=np.minimum(sc[i:i+len(e)],e)
pad*=sc[:,None]; bass*=(.35+.65*sc)[:,None]; mel*=(.6+.4*sc)[:,None]
dl=new(); n=int(R*.375); dl[n:]+=mel[:-n,::-1]*.3; dl[2*n:]+=mel[:-2*n]*.12; mel+=dl
t=tt(1.5); ir=np.stack([filt(noise(t),'bandpass',[250,7000])*np.exp(-t*4.6) for _ in(0,1)],1); ir/=np.sqrt((ir**2).sum(0)); send=mel*.45+pad*.35+fx*.3+drums*.06
for c in(0,1): wet[:,c]=fftconvolve(send[:,c],ir[:,c])[:len(wet)]*.4
x=(drums*.68+bass*.5+mel*1.2+pad*1.3+fx*.85+wet)[:N]; x=np.stack([filt(x[:,c],'highpass',28) for c in(0,1)],1); x=np.tanh(x*1.2)/np.tanh(1.2)
x*=(np.clip((D-np.arange(N)/R)/.9,0,1)**1.3)[:,None]; x*=.89/np.abs(x).max()
with wave.open('musica.wav','wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(R); w.writeframes((x*32767).astype('<i2').tobytes())
for n,b in(('bateria',drums*.68),('bajo',bass*.5),('melodia',mel*1.2),('colchon',pad*1.3),('efectos',fx*.85)): print(n,round(20*np.log10(np.sqrt((b[:N]**2).mean())+1e-9),1),'dB')
