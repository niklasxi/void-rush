import numpy as np, scipy.signal as sg,soundfile as sf
from pathlib import Path
import math
R=np.random.default_rng(8709)
fs=32000
tau=math.tau
def tline(n):return np.arange(int(n*fs))/fs
def noise(n):return R.standard_normal(n)
def filt(a,f,kind='low',order=2):
 return sg.sosfilt(sg.butter(order,f,btype=kind,fs=fs,output='sos'),a)
def put(at,a,vol,pan=0,send=.18):
 j=int(at*fs)%N
 for l,r,k in [(j,min(N,j+len(a)),0),(0,max(0,j+len(a)-N),N-j)]:
  if l>=r:continue
  b=a[k:k+r-l]*vol
  for ch,amp in enumerate([math.sqrt(1-pan),math.sqrt(1+pan)]):
   mix[l:r,ch]+=b*amp;fx[l:r,ch]+=b*amp*send
def env(t,atk,rel):return (1-np.exp(-t/atk))*np.exp(-t/rel)
def hz(n):return 440*2**((n-69)/12)
S=np.sin
def play(n,at,d,v,typ,p=0):
 t=tline(d);x=hz(n)*tau*t
 if typ=='wash':
  a=0
  for k in [-1,0,1]:
   phase=x*(1+.004*k)+k*1.6+.55*S(tau*t*(.24+k*.05))
   a=a+S(phase)+.35*S(phase*2)+.17*S(phase*3)+.09*S(phase*4)
  a=a*.36*(.86+.14*S(3*t+p*3))*np.sin(t/d*math.pi)**1.25
  send=.64
 elif typ=='felt':
  a=(S(x+1.12*np.exp(-t*4)*S(x*2.002))+.33*S(2.003*x)+.13*S(3.007*x)+.18*S(.997*x))*env(t,.009,d*.265)
  a+=.12*filt(noise(len(t)),4300)*np.exp(-t*57);send=.58
 elif typ=='lead':
  phase=x+.43*S(31*t)*np.minimum(1,t*3)-.45*np.exp(-t*15)
  a=(S(phase)+.52*S(phase*.994)+.36*S(phase*2)+.21*S(phase*2.006)+.09*S(phase*3))*env(t,.04,d*.65)
  send=.41
 elif typ=='sub':
  a=(S(x)+.27*S(x*2)+.135*S(x*3)+.06*S(x*5+.68*S(7*t)))*env(t,.015,d*1.9);send=.054
 elif typ=='grit':
  a=np.tanh(1.7*S(x+.53*S(2*x))+.9*S(x*.992)+.55*S(2*x)+.56*S(3*x))
  a=filt(a,560)*env(t,.005,d*1.45);send=.075
 elif typ=='bell':
  a=S(x+.66*S(3.01*x)*np.exp(-5*t))*env(t,.018,d*.28);send=.76
 a*=np.minimum(1,(d-t)/min(.081,d*.36))
 put(at,a,v,p,send)
def drums():
 global kick,sn,hat,openhat,rim
 t=tline(.58);kick=np.tanh(1.62*S(tau*(49*t+2.42*(1-np.exp(-51*t)))))*np.exp(-8*t)+.2*noise(len(t))*np.exp(-230*t)
 t=tline(.41);sn=(S(tau*(170*t+.24*(1-np.exp(-50*t))))*.85*np.exp(-23*t)+filt(noise(len(t)),[820,9200],'bandpass')*.63*np.exp(-11*t))
 t=tline(.34);hat=filt(noise(len(t)),7220,'high')*np.exp(-56*t);openhat=filt(noise(len(t)),6050,'high')*np.exp(-15*t)
 rim=(.42*S(4211*t)+.21*S(7220*t)+.28*noise(len(t)))*np.exp(-60*t)
drums()
def begin(seconds):
 global N,mix,fx
 N=int(fs*seconds);mix=np.zeros((N,2));fx=mix.copy()
def save(f,rms):
 a=filt(mix.T,27,'high').T
 a=np.tanh(a*(rms/np.std(a))*1.18)*.98
 sf.write(str(Path(__file__).parent/'docs'/f),a,fs,format='MP3',subtype='MPEG_LAYER_III',compression_level=.43)
 print(f,round(N/fs,2),np.std(a),flush=True)
def master(index,beat):
 global mix
 t=tline(3.2)
 for ch in range(2):
  ir=filt(noise(len(t)),[230,5600],'bandpass')*env(t,.041,.59)
  ir/=np.linalg.norm(ir)
  v=sg.oaconvolve(fx[:,ch],ir)
  mix[:,ch]+=.54*v[:N];mix[:len(v)-N,ch]+=.54*v[N:]
  for j in range(1,5):mix[:,ch]+=.55**j*np.roll(fx[:,(ch+j)%2],int(fs*beat*.75*j))
 mix+=np.roll(mix[:,::-1],390,axis=0)*.06
 save('music/sky/'+str(index)+'.mp3',.185)
for index,bpm in enumerate([78,103,129]):
 b=60/bpm;bars=[32,48,48][index];begin(b*4*bars)
 root=[38,34,41,36,38,34,31,33] if index==0 else [35,31,38,33,35,31,40,33] if index==1 else [30,30,38,37,30,33,38,32]
 chords=[[0,7,10,15],[0,7,11,16],[0,7,11,14],[0,7,12,16],[0,7,10,15],[0,7,11,16],[0,7,10,15],[0,7,12,16]]
 if index==2:chords=[[0,7,12,15],[0,7,10,15],[0,7,11,16],[0,7,12,15],[0,7,12,15],[0,7,11,16],[0,7,11,16],[0,7,12,15]]
 themes=[
 [[(69,0,1.8),(65,2.4,1)],[(64,0,2.5),(62,3,.8)],[(60,.5,2.5)],[(67,.5,2),(64,3,.8)],[(69,0,1.4),(72,1.5,.9),(69,2.5,1.2)],[(65,0,2.4),(64,2.8,1)],[(62,0,3.8)],[(61,2,1.6)]],
 [[(66,0,2),(69,2.5,1)],[(71,0,2.4),(69,3,.8)],[(66,.5,2),(62,3,.9)],[(64,0,3.6)],[(66,0,1.4),(69,1.5,1.1),(73,3,.8)],[(71,0,2.5),(78,3,1)],[(76,0,1.5),(74,2,1.5)],[(69,0,2.4),(64,3.5,.6)]],
 [[(66,0,.8),(69,1.5,.8),(73,2.5,1.2)],[(69,.5,1.6),(68,2.5,.6)],[(66,0,1.55),(62,2.5,1)],[(61,.5,2.8)],[(66,0,.85),(69,1.5,.8),(76,2.5,1.2)],[(73,.5,2)],[(69,0,.8),(66,1.5,.8),(62,2.5,1.2)],[(68,.5,2.5)]]]
 for i in range(bars):
  j=i%8;v=i//8;r=root[j];at=i*4*b;notes=chords[j]
  drop=8<=i<bars-4 and not (24<=i<28)
  for m,d in enumerate(notes):
   play(r+d+12,at-.14,b*5.2,.106 if index!=2 else .08,'wash',(m-1.6)*.39)
  if i%8==7:
   t=tline(b*3.1)
   a=filt(noise(len(t)),[540,4500],'bandpass')*(t/t[-1])**2
   put(at+b,a,.076,0,.53)
  if v!=3 or index==0:
   for n,off,d in themes[index][j]:
    if not drop and index and i%2:continue
    play(n,at+b*off,b*d*1.35,.124 if drop else .092,'felt' if index==0 or not drop else 'lead',-.11)
    if v>=2:play(n+12,at+b*off+.031,b*d*1.43,.05,'bell',.51)
  if index==0 or not drop:
   play(r,at,4*b,.205,'sub')
   for k in [0,1.5,2.25,3.5]:
    play(r+24+notes[(int(k*4)+i)%4],at+k*b,b*2.7,.063 if k!=3.5 else .034,'felt',R.uniform(-.75,.75))
  if drop:
   if index:
    for k in range(8):
     if index==2 and k in [1,6]:continue
     play(r+(12 if k==5 else 0),at+b*(k*.5+.026),b*.46,.2 if k%2 else .13,'grit' if index==2 else 'sub')
     if index==2 and k%2==0:play(r,at+b*k*.5,b*.83,.139,'sub')
   for k in ([0,2.75] if not index else [0,1,2,3] if index==2 else [0,1.5,2,3.5]):
    put(at+k*b,kick,.209 if index==0 else .44,0,.028)
   for k in ([2] if not index else [1,3]):
    put(at+k*b+.012,sn if index else rim,.238 if index else .119,.08,.28)
   for k in range(8):
    put(at+b*.5*k+R.uniform(-.008,.008),openhat if k%2 and index else hat,.071 if index else .032,(-1)**k*.32,.126)
   if index and (v in (2,4,5) or index==2):
    for k in range(16):
     if k%4==0 or k%7==1:continue
     play(r+24+notes[[0,1,2,1,3,2,1,2][k%8]],at+k*b*.25,.44*b,.057,'bell' if index==1 else 'felt',.62*S(i+k*.86))
 master(index,b)
for name in ['terminal','cabin','apron']:
 begin(24)
 t=np.arange(N)/fs
 for ch in range(2):
  a=filt(noise(N),[36,160 if name=='cabin' else 275],'bandpass')*.63+filt(noise(N),[650,3200],'bandpass')*.03
  for f in [58,116,181,360]:
   a+=.013*S(t*tau*f+.25*ch+.9*S(t*tau/8))
  mix[:,ch]+=a
 if name=='terminal':
  for j in range(4):
   for k in range(8):
    t=tline(.29);a=filt(noise(len(t)),[260,1640],'bandpass')*env(t,.003,.045)
    put(j*6+k*.39+.13,a,.38,(-1)**j*(k/5-.83))
    put(j*6+k*.39+.31,a,.09,.3)
  for j in range(2):
   t=tline(4);a=filt(noise(len(t)),[235,1900],'bandpass')*(.3+.7*S(73*t)**6)*np.sin(math.pi*t/4)
   put(j*12+4,a,.12,.43)
 if name=='apron':
  t=tline(11)
  a=(filt(noise(len(t)),[115,1800],'bandpass')+.065*S(tau*(770*t-7*t*t)))*np.sin(math.pi*t/11)**3
  put(3,a,.51,-.47)
 save('space/'+name+'.mp3',.145)

