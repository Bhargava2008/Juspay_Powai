"""python build.py folder scene.json out.html [--dev] [--splat]     one offline page: engine, 3D model, real photos and pictures inside
folder: room.sog over.sog ph/p.bin ph/d.bin ph/photos.json"""
import base64,json,sys,pathlib,numpy as np,cv2
h=pathlib.Path(__file__).parent;src,scene,out=map(pathlib.Path,sys.argv[1:4]);dev='--dev' in sys.argv;splat='--splat' in sys.argv;solid='--solid' in sys.argv;S=json.loads(scene.read_text('utf8'));n=3*2**20;C='';J=None
if not solid:
    J=json.loads((src/'ph/photos.json').read_text());d=(src/'ph/d.bin').read_bytes();s=[]
    for p in J['list']:s.append(cv2.imdecode(np.frombuffer(d[p['d'][0]:sum(p['d'])],np.uint8),1)[2::4,2::4,0])
    s=np.array(s);J['sh'],J['sw']=s.shape[1:];(src/'ph/s.bin').write_bytes(s.tobytes())
splat or (src/'mesh.glb').write_bytes((src/'clean.glb' if (src/'clean.glb').exists() else h.parent.parent/'Powai-Office.glb').read_bytes());S.update(mesh=False) if splat else None;S['photos']=J
for k,f in(('room','room.sog'),('over','over.sog'),('p','ph/p.bin'),('d','ph/d.bin'),('s','ph/s.bin'),('m','mesh.glb'))[:2 if solid else 5 if splat else 6]:
    if dev:S.setdefault('url',{})[k]=f
    else:b=(src/f).read_bytes();C+=''.join(f'<script type="text/{k}">{base64.b64encode(b[i:i+n]).decode()}</script>' for i in range(0,len(b),n))
e=(h.parent.parent/'real/playcanvas.min.js').read_text('utf8').replace('</script','<\\/script')
o=(h/'page.html').read_text('utf8').replace('<!--DATA-->',f'<script>window.SCENE={json.dumps(S)}</script>'+C).replace('<!--ENGINE-->',f'<script>{e}</script>').replace('<!--MAIN-->','<script>'+(h/'lay.js').read_text('utf8')+'\n'+(h/'main.js').read_text('utf8')+'</script>')
out.write_text(o,'utf8');print(out,round(out.stat().st_size/2**20,1),'MB',len(J['list']) if J else 0,'photos')
