"""The Night Post. Render the original score, including the synthetic instruments.
Requires python, scipy, numpy and soundfile. Run from project root."""
import math, numpy as np, scipy.signal as sg, soundfile as sf, random, os
from functools import lru_cache
from multiprocessing import Pool
S=32000
tau=math.tau
def fade(t,d,a,r):
 return np.minimum(1,t/a).clip(0)**1.63*np.minimum(1,(d-t)/r).clip(0)**1.7
@lru_cache(maxsize=340)
def note(m,kind):
 f=440*2**((m-69)/12)
 length=8 if kind in 'pv' else 5.5
 t=np.arange(int(S*length))/S
 y=np.zeros(len(t));rand=np.random.default_rng(m*79+ord(kind))
 if kind=='p':
  # felt hammers, detuned strings and soundboard
  for i,h in enumerate([1,.48,.29,.128,.15,.086,.044,.017,.026,.014,.011,.009,.004,.006],1):
   a=i*f*np.sqrt(1+i*i*(.000064+.00000017*f))
   if a>11000:break
   l=(1.36+.75*(220/f)**.56)/(1+.14*(i-1))
   p=rand.uniform(-1,1)*.24
   y+=h*(.54*np.sin(tau*a*t+p)+.25*np.sin(tau*(a+.00127*a+.076)*t+p)+.21*np.sin(tau*(a-.00084*a-.059)*t-p))*(np.exp(-t/l)*.6+np.exp(-t*5/l)*.4)*np.minimum(1,t/(.006+.001*i))
  y*=.69*(330/f)**.084
  y+=sg.sosfilt(sg.butter(2,min(.46,(f*3.2+630)/(S/2)),output='sos'),rand.standard_normal(len(t)))*np.exp(-t*37)*.11
 if kind=='v':
  # divisi strings with different bow speeds
  for j in range(6):
   phase=rand.uniform(0,tau); d=f*2**(rand.normal(0,6)/1200)
   a=tau*d*t+phase+np.sin(phase+tau*rand.uniform(4.3,5.7)*t)*d*.00062+.31*np.sin(t*3.64+phase)
   for i,h in enumerate([1,.57,.34,.235,.125,.074,.052,.031,.014,.01],1):
    y+=np.sin(a*i)*h*(.87+.14*np.sin(t*2.7+phase))*.163
  y=sg.sosfilt(sg.butter(2,min(.29,(f*2+830)/(S/2)),output='sos'),y)
 if kind=='g':
  for i,h in enumerate([1,.26,.29,.068,.087,.024,.018,.021],1):
   y+=np.sin(tau*f*t*(i+i*i*.00012)+i*.7)*h*np.exp(-t*(1+i*.291))*(1-np.exp(-t*420))
  y*=.72
 if kind=='c':
  for a,h in [(1,.94),(2,.24),(3.013,.105),(5.421,.116),(8.021,.058)]:
   y+=np.sin(tau*f*t*a)*h*np.exp(-t*(.49+a*.253))*np.minimum(1,t/.009)
  y*=.67
 if kind=='a': # warm breathy reed
  y=np.sin(tau*f*t+np.sin(t*31)*.113)+.125*np.sin(tau*2*f*t)+.064*np.sin(tau*3*f*t)
  y*=.53+.03*np.sin(t*37)
 return y.astype(np.float32)
# bass, supporting voices, upper anchor
chords={
'D':(38,45,54,57,62,66),'A':(37,45,52,57,61,64),'B':(35,42,50,54,59,62),'G':(31,38,47,54,57,62),
'E':(40,47,52,55,59,62),'F':(42,49,52,57,61,66),'S':(33,40,50,52,57,62),'a':(33,40,49,52,57,61),
'd':(42,45,50,57,62,64),'g':(31,43,50,55,59,64),'b':(35,42,50,57,61,66),'C':(36,43,52,55,59,62),
'e':(40,47,50,55,57,62),'T':(34,41,50,53,57,62),'H':(33,40,49,55,59,64),'f':(30,42,49,54,58,61)}
# rests are essential to the phrasing, each line lasts two bars
themes={
0:'69 . 66 64 62 . . . 61 . 64 . 69 . . .',
1:'66 . 62 . 61 59 . 57 . . 59 . . . . .',
2:'62 . . 64 66 . 69 . 71 . 69 . . . 66 .',
3:'64 . . . . 62 64 . 61 . . . . . . .',
4:'74 . 73 71 69 . 66 . 64 . 66 . . . 69 .',
5:'66 . 69 71 74 . . 76 78 . 76 . 74 . . .',
6:'71 . 69 . 66 64 62 . 64 . . . . 62 61 .',
7:'62 . . . . . . . . . . . . . . .',
8:'57 . . . 62 . . 64 66 . . . . . . .',
9:'. . 69 71 74 . . . 73 . 69 . 64 . . .',
10:'67 . . 66 64 . . . 62 . 61 . . . . .',
11:'. . . . 71 . 69 66 64 . . . . . . .',
12:'. . 66 . 69 . . . 71 . . . . . . .',
13:'71 . . 69 67 . 66 . 64 . . 62 61 . . .',
14:'74 . . 73 74 . 76 . 78 . . . 76 . . .',
15:'76 . . . 78 . 81 . 81 . . 78 76 . 73 .',
16:'62 . . . 61 . . . 59 . . . 57 . . .',
17:'57 . . . . . 59 61 62 . . . . . . .',
18:'. . . . . . . . . . . . . . . .',
19:'67 . . . 71 . 69 67 66 . . 64 62 . . .',
20:'74 . . 71 69 . 66 . 67 . . 66 64 . . .',
21:'67 . 66 64 62 . . . 65 . . . 64 . . .'}
scores={
'harbour':(78,'DABG dGEa DAbG dESa GABF GdEa DABG dGSD',[18,8,11,3,0,1,2,3,9,5,4,6,0,1,13,7]),
'lamplight':(61,'BAGg dGea bGDA EGSa GdEF BgeS dGTa DDDD',[11,18,16,18,12,8,11,3,18,12,19,6,8,21,7,18]),
'kitchen':(96,'DGdA BGSa DGdA EGSD GdGA BGSa DABG dGSD',[2,9,4,3,0,1,13,7,5,9,6,3,0,1,6,7]),
'letters':(65,'GdBA GdSa DABG dGSa GEBA dGTa DDDD',[18,8,12,3,0,1,11,3,9,11,8,21,7,18]),
'paper':(58,'bAGG dGEa BFGD EGSf bGdA eGTa DDDD',[16,18,8,18,11,18,13,18,16,8,10,18,7,18]),
'flight':(88,'GEBS GdEA DABG dGSa GABF GeSa DABG dGTD',[18,12,5,13,0,1,5,3,14,15,5,13,4,6,21,7]),
'dawn':(71,'DABG dGea DABG dGSD GdBA BGSF GdGA ESaD DDDD',[18,8,12,3,0,1,2,7,9,5,4,3,19,4,6,7,18,18])}
def render(key):
 seed=list(scores).index(key)+58
 random.seed(seed);rng=np.random.default_rng(seed)
 tempo,song,mel=scores[key];song=song.replace(' ','')
 beat=60/tempo;bar=beat*4;dur=len(song)*bar;out=np.zeros((int(dur*S),2),np.float32)
 def hit(pos,m,amt=.3,typ='p',d=3.8,pan=None):
  i=int((pos+random.uniform(-.016,.016)+.03)*S)
  if i>=len(out):return
  seq=note(m,typ)[:min(round(d*S),len(out)-i)]
  t=np.arange(len(seq))/S
  a,r={'v':(.685,1.56),'p':(.004,.54),'a':(.139,.43),'c':(.002,.31),'g':(.002,.24)}[typ]
  v=seq*(amt*random.uniform(.87,1.1))*fade(t,min(len(seq)/S,d),min(a,d*.35),min(r,d*.46))
  if pan is None:pan=random.uniform(-.45,.45) if typ=='v' else (m-63)*.009+random.uniform(-.11,.11)
  out[i:i+len(v),0]+=v*(1-pan)**.5;out[i:i+len(v),1]+=v*(1+pan)**.5
 for j,ch in enumerate(song):
  t=j*bar;root,v,w,x,y,z=chords[ch];q=j/len(song);lift=np.sin(q*math.pi)**.85
  if key=='flight':lift=.68+q*.42 if j<len(song)-4 else .25
  if key=='kitchen':lift=.66
  if j>len(song)-3 and key in ['dawn','paper','letters','lamplight']:continue
  bass=.18+.11*lift
  if key in ['kitchen','harbour','flight','dawn']:
   hit(t,root,bass,'p',bar*1.22)
   pattern=[v,w,x,y,x,z,w] if j%2==0 else [w,x,z,y,x,w,v]
   for i,m in enumerate(pattern):
    if key!='flight' and (i==6 or (i%3==2 and random.random()>.41)):continue
    hit(t+beat*(i+1)*.5,m,(.148 if i%2==0 else .193)*(.59+.41*lift),'g' if key in ['harbour','kitchen'] else 'p',beat*2.42)
   if key in ['kitchen','flight']:
    for k in [1,3]:
     for m in [w,x,y]:hit(t+beat*k,m,.131,'g',.35)
     hit(t+k*beat,root+12,.083,'p',.62)
    if j>2 and j<len(song)-3:
     for k in range(8):
      u=t+beat*k/2;off=round(S*u);tt=np.arange(round(S*.22))/S
      r=sg.sosfilt(sg.butter(2,.41,'high',output='sos'),rng.normal(size=len(tt)))*np.exp(-tt*32)*(.029 if k%2 else .014)
      if k%4==0:r+=np.sin(tau*(60*tt-30*tt*tt))*np.exp(-tt*15)*.197
      out[off:off+len(r)]+=r[:,None]
  else:
   if not (key=='paper' and j%3==1):
    hit(t,root,.238,'p',bar*1.21)
    for i,m in enumerate([w,x,y]):hit(t+.09*i,m,.115,'p',bar)
   if j%2==0:hit(t+beat*2.52,z,.157,'p',2.63)
  if key not in ['paper','kitchen'] and (j>=3 or key in ['flight','lamplight']):
   for i,m in enumerate([root+12,w,x,y]):
    hit(t-.0,m,(.037+lift*.064)*(1.71 if key=='flight' else 1),'v',bar+1.19)
   if key in ['dawn','flight'] and .2<q<.84:hit(t,y+12,.081,'v',bar+1.3)
  if j%2==0:
   seq=themes[mel[j//2]].split()
   for k,m in enumerate(seq):
    if m=='.':continue
    tone=int(m);u=t+beat*k*.5
    if key=='kitchen' and k%2:u+=beat*.091
    inst='c' if key=='letters' and j<8 else ('a' if key=='kitchen' and j>=8 and j<24 else 'p')
    d=next((i for i,n in enumerate(seq[k+1:],1) if n!='.'),min(16-k,7))*beat*.5
    hit(u,tone,.39 if k%4 else .48,inst,d+(.176 if inst=='a' else .97))
    if key in ['flight','dawn','harbour'] and j>=8:
     if k%2==0:hit(u+.015,tone+12,.089,'c',d+1.64)
     if key=='flight':hit(u,tone-12,.185,'v',d+.67)
    if key=='lamplight' and k%4==0:hit(u+.36,tone+12,.069,'c',3.8)
 # Stereo chamber response
 length=3.91 if key not in ['flight','lamplight'] else 5.6
 t=np.arange(0,length,1/S)
 for c in range(2):
  ir=rng.normal(size=len(t))*np.exp(-t*6/length)*np.minimum(1,t/.061)
  ir=sg.sosfilt(sg.butter(2,.239,output='sos'),ir);ir=ir/np.linalg.norm(ir)
  ir[:round(.028*S)]=0
  for k in range(7):ir[round(random.uniform(.034,.143)*S)]+=.082
  wet=sg.oaconvolve(out[:,c],ir)
  out[:,c]+=wet[:len(out)]*(.276 if key=='kitchen' else .438)
  out[:len(wet)-len(out),c]+=wet[len(out):]*.22
 out=sg.sosfilt(sg.butter(2,43,fs=S,btype='high',output='sos'),out,axis=0)
 out=np.tanh(out*.119/np.std(out))
 out[:320]*=np.linspace(0,1,320)[:,None];out[-int(S*1.54):]*=np.linspace(1,0,int(S*1.54))[:,None]
 print(key,len(out)/S,np.std(out),np.max(abs(out)),flush=True)
 with sf.SoundFile('assets/'+key+'.ogg','w',S,2,format='OGG',subtype='VORBIS',compression_level=.61) as f:
  for start in range(0,len(out),S):f.write(out[start:start+S])
if __name__=='__main__':
 with Pool(4) as pool:pool.map(render,scores.keys())
