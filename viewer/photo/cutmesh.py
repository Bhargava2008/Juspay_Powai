"""Take one thing out of the clean 3D model.  cutmesh.py in.glb out.glb x y reach   (x y reach in room units, on the floor)"""
import sys,json,struct,numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
f,out=sys.argv[1:3];x,y,r=map(float,sys.argv[3:6]);s=1.568;b=bytearray(open(f,'rb').read());n=struct.unpack('<I',b[12:16])[0];J=json.loads(bytes(b[20:20+n]));o0=28+n;CT={5123:'<u2',5125:'<u4',5126:'<f4'}
def at(i):a=J['accessors'][i];v=J['bufferViews'][a['bufferView']];return o0+v.get('byteOffset',0)+a.get('byteOffset',0),a
p=next(p for q in J['nodes'] if q.get('name')=='solid' for p in J['meshes'][q['mesh']]['primitives']);o,a=at(p['attributes']['POSITION']);X=np.frombuffer(bytes(b[o:o+a['count']*12]),'<f4').reshape(-1,3);oi,ai=at(p['indices']);t=np.dtype(CT[ai['componentType']]);I=np.frombuffer(bytes(b[oi:oi+ai['count']*t.itemsize]),t).reshape(-1,3).copy()
_,w=np.unique(np.round(X,4),axis=0,return_inverse=True);w=w.ravel();T=w[I];m=w.max()+1;_,c=connected_components(coo_matrix((np.ones(len(T)*2),(np.r_[T[:,0],T[:,1]],np.r_[T[:,1],T[:,2]])),(m,m)),False);k=c[T[:,0]];kill=np.zeros(len(I),bool)
for q in np.unique(k[(abs(X[I[:,0]][:,0]/s-x)<r)&(abs(-X[I[:,0]][:,2]/s-y)<r)]):
    P=X[I[k==q]].reshape(-1,3)/s;lo,hi=P.min(0),P.max(0);ok=hi[1]<.42 and lo[0]>x-r and hi[0]<x+r and -hi[2]>y-r and -lo[2]<y+r;print('part x %.2f..%.2f y %.2f..%.2f height %.2f..%.2f'%(lo[0],hi[0],-hi[2],-lo[2],lo[1],hi[1]),int((k==q).sum()),'triangles','-> out' if ok else '');kill|=(k==q)&ok
I[kill]=0;b[oi:oi+ai['count']*t.itemsize]=I.tobytes();open(out,'wb').write(b);print('removed',int(kill.sum()),'of',len(I))
