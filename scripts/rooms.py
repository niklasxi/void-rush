"""Render original environmental sound loops. No sampled speech or third party audio."""
from pathlib import Path
import numpy as np
from scipy import signal
import soundfile as sf
root=Path(__file__).resolve().parents[1]/'docs'/'space'
sr=24000
rng=np.random.default_rng(349131)
sine=np.sin
pi=np.pi
def seconds(length): return np.arange(round(sr*length))/sr
def band(src,lo,hi): return signal.sosfilt(signal.butter(2,[lo,hi],fs=sr,btype='bandpass',output='sos'),src)
def noise(t,lo=270,hi=3800): return band(rng.normal(size=len(t)),lo,hi)
def add(a,x,y):
    i=round(x*sr)
    np.add.at(a,(np.arange(len(y))+i)%len(a),y)
def pluck(freq,L=1.6,tau=.38):
    t=seconds(L)
    return (sine(t*freq*2*pi)+.31*sine(t*freq*4.01*pi)+.077*sine(t*freq*6.02*pi))*np.exp(-t/tau)*np.minimum(1,t*245)
def foley(name,a,low=4900):
    ir=seconds(.65)
    response=rng.normal(size=len(ir))*np.exp(-ir*8)*.009
    response[0]=1
    for offset in [.035,.1,.132]: response[int(offset*sr)]+=.17
    y=signal.fftconvolve(a,response)
    y[:len(ir)-1]+=y[len(a):]
    y=band(y[:len(a)],38,low)
    y=np.tanh(y/max(.0001,np.std(y))*.23)
    sf.write(root/(name+'.mp3'),y,sr,format='MP3',subtype='MPEG_LAYER_III',compression_level=.14)
def behind_wall():
    # Subdued vowels from an adult alto and lower voice behind a partition.
    a=seconds(19)*0
    for start,length,base in [(1.2,.96,172),(2.64,.53,144),(5.14,1.3,207),(7.7,.62,120),(8.58,1.07,192),(10.12,.55,178),(12.48,1.34,161),(16.16,.85,136)]:
        t=seconds(length)
        u=t/length
        wave=(.89+.32*np.sin((u**.77)*pi)-.18*u+.015*sine(29*t)+.019*sine(13*t))
        f=base*wave
        theta=np.cumsum(f*2*pi/sr)
        breath=noise(t,270,1200)
        source=np.zeros_like(t)
        for k in range(1,13):
            harmonic=f*k
            formant=345+220*np.sin(pi*u)
            amp=.23/k+.47*np.exp(-((harmonic-formant)/133)**2)+.18*np.exp(-((harmonic-930)/221)**2)
            source+=sine(k*theta)*amp/(k**.64)
        env=sine(pi*u)**1.35
        add(a,start,env*(source*.37+breath*.132)+np.sqrt(env)*u**3*breath*.22)
    for start in [1.32,2.1,2.9,5.25,6.17,8.94,9.74,11.86,12.76,13.43,15.92]:
        t=seconds(.38)
        add(a,start,.046*pluck(69,.38,.096)+.019*sine(2*pi*t*(200+34*sine(t*9)))*sine(pi*t/.38)**2)
    foley('behindWall',a,855)
def main():
    root.mkdir(exist_ok=True,parents=True)
    t=seconds(16)
    a=noise(t,70,2200)*.05
    for j in range(9): add(a,j*1.68,pluck([220,277,330,415,440,247,330,494,277][j],2.65,.71)*.14)
    foley('piano',a,1820)
    a=noise(t,90,750)*.13
    for j in range(21):
        u=seconds(.46)
        add(a,rng.random()*16,sine(2*pi*(630+600*u+rng.integers(10,257))*u)*np.exp(-u*21)*.55)
    foley('drip',a)
    a=noise(t,830,5000)*(.037+.06*sine(.785*t)**4)
    for i in [1.1,1.5,2.21,6.1,8.2,8.34,11,13.2]:
        add(a,i,pluck(rng.uniform(870,1470),.7,.092)*.49)
    for i in [3.1,8.8,14]:
        u=seconds(1.63)
        add(a,i,noise(u,100,1700)*sine(pi*u/1.63)*(.44+.14*sine(u*19)))
    foley('kettle',a)
    a=noise(t,90,460)*.1
    for j in range(18):
        for k in range(3): add(a,j*.85+.09*k,pluck([440,659,880,415,740][(k+j)%5],.23,.055)*rng.uniform(.08,.27))
    foley('games',a,1290)
    for key in ['party','tape']:
        a=noise(t,110,3800)*.021
        for n in range(32):
            u=seconds(.47)
            if key=='party': add(a,n/2,sine(2*pi*(53*u-2.6*np.exp(-32*u)))*np.exp(-11*u)*.8)
            add(a,n/2+.24,pluck([98,147,175,155,147,130,165,130][(n//3)%8]*(2 if key=='tape' else 1),.85,.33)*.15)
        foley(key,a,330 if key=='party' else 1150)
    a=noise(t,50,360)*.23
    for j in range(16):add(a,j,pluck(892,.19,.09)*.15)
    foley('pulse',a)
    a=noise(t,90,460)*.34+.048*sine(pi*2*(45*t+.13*sine(t*4)))
    foley('motor',a,1320)
    foley('wash',a*(.48+.38*sine(t*pi*1.5))+noise(t,220,810)*.064,1100)
    foley('radio',noise(t,270,2300)*(.038+.079*sine(t*.785)**12)+.013*sine(2*pi*t*220+.4*sine(t*6)),1500)
    behind_wall()
if __name__=='__main__':main()

