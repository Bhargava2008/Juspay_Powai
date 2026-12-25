"""python build.py path/to/esbuild.exe  -> ../../Powai-Office-Model-Tour.html (one offline file) and dev.html"""
import subprocess,base64,sys,pathlib
h=pathlib.Path(__file__).parent;r=h.parent.parent
js=subprocess.run([sys.argv[1],str(h/'main.js'),'--bundle','--minify','--format=esm',f"--alias:three={(h.parent/'three/three.module.min.js').as_posix()}"],check=True,capture_output=True).stdout.decode('utf8').replace('</script','<\\/script')
p=(h/'page.html').read_text('utf8').replace('<!--DATA-->','<script>window.SCENE='+(h/'scene.json').read_text()+'</script>').replace('/*JS*/',js)
(h/'dev.html').write_text(p,'utf8');g=base64.b64encode((r/'Powai-Office.glb').read_bytes()).decode();o=r/'Powai-Office-Model-Tour.html'
o.write_text(p.replace('<!--GLB-->',f'<script type="application/octet-stream" id="glb">{g}</script>'),'utf8');print(o.name,round(o.stat().st_size/2**20,1),'MB')
