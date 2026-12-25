"""Where you can walk + tour stops for the textured model -> scene.json
Floor cells come from the GLB itself, joined with the path that was really filmed (../../real/scene.json)."""
import json,struct,base64,pathlib,collections,numpy as np
h=pathlib.Path(__file__).parent;r=h.parent.parent;U=1.568
f=(r/'Powai-Office.glb').read_bytes();n=struct.unpack('<I',f[12:16])[0];g=json.loads(f[20:20+n]);B=f[28+n:];real=json.loads((r/'real/scene.json').read_text())
def acc(i):
    a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];t={5126:'<f4',5125:'<u4',5123:'<u2'}[a['componentType']];k={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']]
    return np.frombuffer(B,t,a['count']*k,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,k)
w=real['walk'];c,nx,ny,x0,y0=w['c'],w['nx'],w['ny'],w['x0'],w['y0'];O=np.zeros((nx,ny),bool);floor=O.copy()
for m in g['meshes']:
  for p in m['primitives']:
    for t in (acc(p['attributes']['POSITION'])/U)[acc(p['indices']).ravel().astype(int)].reshape(-1,3,3):
        if t[:,1].min()>1.1:continue
        k=max(2,int(max(np.linalg.norm(t[1]-t[0]),np.linalg.norm(t[2]-t[0]),np.linalg.norm(t[2]-t[1]))/.025)+1);u,v=np.meshgrid(np.linspace(0,1,k),np.linspace(0,1,k));q=u+v<=1.0001;s=t[0]+u[q][:,None]*(t[1]-t[0])+v[q][:,None]*(t[2]-t[0])
        i=np.floor((s[:,0]-x0)/c).astype(int);j=np.floor((-s[:,2]-y0)/c).astype(int);ok=(i>=0)&(j>=0)&(i<nx)&(j<ny);a=ok&(s[:,1]>.06)&(s[:,1]<1.1);O[i[a],j[a]]=1;a=ok&(s[:,1]<.02);floor[i[a],j[a]]=1
def grow(M,r):
    D=M.copy()
    for a in range(-r,r+1):
        for b in range(-r,r+1):
            if a*a+b*b<=r*r+1:D|=np.roll(np.roll(M,a,0),b,1)
    return D
filmed=np.unpackbits(np.frombuffer(base64.b64decode(w['bits']),'u1'),bitorder='little')[:nx*ny].reshape(nx,ny).astype(bool)
free=(floor&~grow(O,1))|(filmed&~O)
s=(int((2.2-x0)/c),int((-.6-y0)/c));seen=np.zeros_like(free);seen[s]=1;Q=collections.deque([s])   # keep only what connects to the main aisle
while Q:
    i,j=Q.popleft()
    for a,b in((1,0),(-1,0),(0,1),(0,-1)):
        u,v=i+a,j+b
        if 0<=u<nx and 0<=v<ny and free[u,v] and not seen[u,v]:seen[u,v]=1;Q.append((u,v))
places=json.loads((h/'places.json').read_text())
for p in places:
    i,j=int((p['x']-x0)/c),int((p['y']-y0)/c)
    if p.get('top'):continue
    if not seen[i,j]:
        I=np.argwhere(seen);k=I[((I-[i,j])**2).sum(1).argmin()];print(p['name'],'moved',round(float(np.hypot(*(k-[i,j]))*c*U),2),'m');p['x'],p['y']=[round(float(o+(e+.5)*c),3) for o,e in zip((x0,y0),k)]
wide=seen&~grow(O,5);enc=lambda M:base64.b64encode(np.packbits(M.ravel(),bitorder='little').tobytes()).decode()
(h/'scene.json').write_text(json.dumps({'walk':{**{k:w[k] for k in('x0','y0','c','nx','ny')},'eye':1.0,'bits':enc(seen),'wide':enc(wide)},'plan':real['plan'],'places':places}))
print('walkable m2',round(seen.sum()*c*c*U*U,1),'places',len(places))
