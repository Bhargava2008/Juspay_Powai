"""Cut a trained splat into the room and the rest: everything over door height or outside the walls, hidden in the top view.
split.py in.ply outdir scene.json"""
import sys,json,numpy as np,pathlib
from PIL import Image,ImageDraw
f=open(sys.argv[1],'rb');h=b''
while not h.endswith(b'end_header\n'):h+=f.readline()
L=h.decode().split('\n');n=int([l for l in L if l.startswith('element vertex')][0].split()[-1]);names=[l.split()[-1] for l in L if l.startswith('property')]
a=np.fromfile(f,'<f4',n*len(names)).reshape(n,-1);x,y,z=(a[:,names.index(k)] for k in 'xyz');o=pathlib.Path(sys.argv[2]);o.mkdir(exist_ok=True,parents=True)
P=json.load(open(sys.argv[3]))['plan']['things'][0];c=.01;x0,y0=min(p[0] for p in P)-.5,min(p[1] for p in P)-.5;W,H=int((max(p[0] for p in P)+.5-x0)/c),int((max(p[1] for p in P)+.5-y0)/c)
im=Image.new('1',(W,H));q=[((p[0]-x0)/c,(p[1]-y0)/c) for p in P];d=ImageDraw.Draw(im);d.polygon(q,fill=1);d.line(q+q[:1],fill=1,width=16);M=np.array(im).T   # the walls themselves (8 cm each way) belong to the room
i,j=((x-x0)/c).astype(int),((y-y0)/c).astype(int);ok=(i>=0)&(j>=0)&(i<W)&(j<H);inside=np.zeros(n,bool);inside[ok]=M[i[ok],j[ok]]
big=np.exp(a[:,[names.index(f'scale_{k}') for k in range(3)]]).max(1)>.35;m=(z<=1.72)&(z>-.2)&inside&~big
for k,m in(('room',m),('over',~m)):
    b=a[m]
    with open(o/f'{k}.ply','wb') as g:g.write(h.replace(b'element vertex %d'%n,b'element vertex %d'%len(b)));b.tofile(g)
    print(k,len(b))
