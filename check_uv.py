"""UV checks for Powai-Office.glb, after V4/check_uv.py (adapted: this GLB is indexed and its plain-colour parts carry no UVs)."""
import json,struct,sys,pathlib,numpy as np
raw=(pathlib.Path(__file__).parent/'Powai-Office.glb').read_bytes();mg,ver,size,L,tag=struct.unpack_from('<4sIII4s',raw)
assert (mg,ver,size,tag)==(b'glTF',2,len(raw),b'JSON');d=json.loads(raw[20:20+L]);st=28+L
def acc(i):
    a=d['accessors'][i];v=d['bufferViews'][a['bufferView']];n={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']];t={5126:'<f4',5125:'<u4',5121:'u1'}[a['componentType']]
    assert a['count']*n*np.dtype(t).itemsize<=v['byteLength'] and st+v['byteOffset']+v['byteLength']<=len(raw)
    return np.frombuffer(raw,t,a['count']*n,st+v['byteOffset']).reshape(-1,n)
rects=[];tex=plain=0
for m in d['meshes']:
    for p in m['primitives']:
        A=p['attributes'];P=acc(A['POSITION']);N=acc(A['NORMAL']);I=acc(p['indices']).ravel();assert np.isfinite(P).all() and np.isfinite(N).all() and I.max()<len(P)
        T=P[I].reshape(-1,3,3);g=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);dot=(g*N[I].reshape(-1,3,3).mean(1)).sum(1);bad=(dot<-1e-9).sum()
        pb=d['materials'][p['material']]['pbrMetallicRoughness']
        if 'baseColorTexture' not in pb:plain+=1;print(f"{m['name']}: {len(T)} triangles, wrong-facing {bad}");continue
        assert 'bufferView' in d['images'][d['textures'][pb['baseColorTexture']['index']]['source']];tex+=1
        uv=acc(A['TEXCOORD_0']);assert len(uv)==len(P) and np.isfinite(uv).all() and uv.min()>=0 and uv.max()<=1
        for k in range(0,len(P),4):
            u,q=uv[k:k+4],P[k:k+4];assert u[0,0]<u[3,0] and u[0,1]<u[1,1],'mirrored or flipped'
            rects.append((u[0,0],u[0,1],u[2,0],u[2,1],np.linalg.norm(q[3]-q[0]),np.linalg.norm(q[1]-q[0]),pb['baseColorTexture']['index']))
        print(f"{m['name']}: {len(P)//4} UV-mapped surfaces, {len(uv)} UV pairs, wrong-facing {bad}")
R=np.array(rects);ov=sum(1 for i in range(len(R)) for j in range(i) if R[i,6]==R[j,6] and min(R[i,2],R[j,2])-max(R[i,0],R[j,0])>1e-6 and min(R[i,3],R[j,3])-max(R[i,1],R[j,1])>1e-6)
import cv2;v=d['bufferViews'][d['images'][0]['bufferView']];im=cv2.imdecode(np.frombuffer(raw,np.uint8,v['byteLength'],st+v['byteOffset']),1);h,w=im.shape[:2]
s=((R[:,2]-R[:,0])*w/R[:,4])/((R[:,3]-R[:,1])*h/R[:,5]);print('atlas',w,h,'overlaps',ov,'stretch min/max',s.min().round(3),s.max().round(3));assert ov==0
print('PASS')
