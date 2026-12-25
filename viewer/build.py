# Bundles viewer + model into one offline HTML file
import subprocess,base64,sys,pathlib
h=pathlib.Path(__file__).parent;r=h.parent;esb=sys.argv[1]
subprocess.run([esb,str(h/'main.js'),'--bundle','--minify','--format=esm',f"--alias:three={(h/'three/three.module.min.js').as_posix()}",f"--outfile={h/'bundle.js'}"],check=True)
js=(h/'bundle.js').read_text('utf8').replace('</script','<\\/script');p=(h/'page.html').read_text('utf8')
(h/'dev.html').write_text(p.replace('/*JS*/',js),'utf8')
g=base64.b64encode((r/'Powai-Office.glb').read_bytes()).decode();(r/'Powai-Office-Walkthrough.html').write_text(p.replace('<!--GLB-->',f'<script type="application/octet-stream" id="glb">{g}</script>').replace('/*JS*/',js),'utf8')
