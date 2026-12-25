"""Build the walkthrough page.  python build.py room.sog scene.json out.html [--dev]
Everything (engine, room, pictures) goes inside the one file so it opens by double click."""
import base64,json,sys,pathlib
here=pathlib.Path(__file__).parent;sog,scene,out=map(pathlib.Path,sys.argv[1:4]);dev="--dev" in sys.argv
S=json.loads(scene.read_text());engine=(here/"playcanvas.min.js").read_text(encoding="utf8").replace("</script","<\\/script")
if dev:S["url"]=sog.name
b=b"" if dev else sog.read_bytes();n=3*2**20;chunks="".join(f'<script type="text/splat">{base64.b64encode(b[i:i+n]).decode()}</script>' for i in range(0,len(b),n))
h=(here/"page.html").read_text(encoding="utf8").replace("<!--DATA-->",f"<script>window.SCENE={json.dumps(S)}</script>"+chunks).replace("<!--ENGINE-->",f"<script>{engine}</script>").replace("<!--MAIN-->","<script>"+(here/"main.js").read_text(encoding="utf8")+"</script>")
out.write_text(h,encoding="utf8");print(out,round(out.stat().st_size/2**20,1),"MB")
