# How the Powai office walkthroughs work

There are three: a textured model, a Gaussian splat, and the newest one, **real photos over a splat**, which also uses the textured model as a backup. All come from the same phone video, `IMG_3602.MOV` (19 minutes).

| | 1. Textured model | 2. Gaussian splat | 3. Real photos over a splat |
|---|---|---|---|
| Open | `Powai-Office-Model-Tour.html` (7 MB) | `Powai-Office-Real.html` (39 MB) | `Powai-Office-Photoreal.html` (147 MB) |
| In one line | The room is rebuilt as clean 3D shapes, with video pictures pasted on | Millions of soft coloured blobs learn to look like the video | A sharper splat gives the shape, real video photos give the picture |
| Looks | Clean, a bit like a game | Close to a photo where the video is good | Sharpest and closest to the video |
| From new angles | Stays solid everywhere | Blurs where the camera never looked | Switches to the clean textured model where the video saw too little, and a label says so |
| Training | None | 100 minutes on the GPU | 7.7 hours on the GPU |
| Best for | Layout, top view, editing in Blender | A smaller file | Showing how the place really looks |

## Shared first step: where was the camera?

1. **ffmpeg** cuts the video into frames.
2. **COLMAP / hloc** matches details between frames and works out where the phone was for each one.

Approach 1 uses these positions to measure and to pick pictures. Approaches 2 and 3 depend on them completely: a wrong position gives a blurry or doubled room.

## Approach 1: textured model (UV mapping)

1. **Measure** the room from the camera positions.
2. **Model** the floor, walls, glass, desks, chairs and so on in code.
3. **Flatten** the video: for each surface, take the frames that saw it best and straighten them into one flat picture.
4. **Clean** the pictures: even out the light, fill small gaps, rebuild the carpet.
5. **UV map:** pack the pictures into one image and tell each surface which part of it to show.
6. **Export** as `Powai-Office.glb` and show it with three.js.

**Real or modelled?** The poster, whiteboard writing, pegboard and PC fronts are real video pixels. Chairs, sofas and plants are simplified shapes. The meeting room interior is a guess, because the camera never went in.

## Approach 2: Gaussian splat

1. **Fix the camera positions.** Repeating carpet and glass had put some stretches in the wrong place.
2. **Start** from the 3D points COLMAP found.
3. **Train** with gsplat: draw the blobs from a known camera position, compare with the real frame, adjust, and repeat 60,000 times over 2,071 frames.
4. **Guide** it with the measured room from approach 1, so plain walls stay flat and blobs don't float in empty space.
5. **Test** on frames kept out of training: 23.9 dB, which is decent but not excellent.
6. **Slim** it from 5 million blobs to 2.3 million and show it with PlayCanvas.

**Weak spots:** Team desks, Meeting room and Lounge, where the video was fast, blurry or shot through glass.

## Approach 3: real photos over a splat

A splat alone is always a little soft, because each blob averages many frames. So here the splat only says **where things are**, and the picture comes from the video itself.

1. **Train longer:** 220,000 rounds instead of 60,000, with 6.5 million blobs, slimmed to 3.5 million.
2. **Clean:** remove blobs that almost no video frame ever showed (about 10%), such as black blobs in corners nobody filmed.
3. **Choose photos:** pick the 1,000 video frames that together show the most of the office, and match their brightness.
4. **Lay them over the splat, live:** for every dot on the screen, the viewer works out which 3D spot it is, finds the photos that really saw that spot from about the same direction, and shows the best one.
5. **Fall back:** where no photo saw a spot, the splat shows. If photos cover less than about half of the view, the whole view fades to the clean textured model from approach 1. The top view always uses that model.

The two looks are never mixed in one picture, except to fill see-through gaps. They don't line up exactly, so mixing them showed some objects twice.

The label at the top says "Real photos", "Photos + 3D model" or "Clean 3D model, not filmed from here".

**Is anything made up?** The photo views use only the video. An AI that repairs blurry pictures was tried and dropped, because it moved and doubled objects. The clean model has simplified furniture, and its meeting room interior is a guess.

**How close is it?** Compared with 36 real video frames that were left out of the photo set:

| | Splat from approach 2 | Approach 3 |
|---|---|---|
| Match with the real frame (higher is better) | 23.4 dB | 25.0 dB |
| Fine detail kept | 41% | 77% |

Both splats had seen these frames in training. On frames kept out of training, the splat alone went from 23.9 to 24.9 dB.

**Weak spots:** places the video saw only briefly, from one side or through glass: the far side of the Lounge, inside the Meeting room, and the backs of some chairs and monitors.

## How the tours work

| | 1. Textured model | 2. Gaussian splat | 3. Photos over a splat |
|---|---|---|---|
| Stops | 15, starting from above with the roof off | 12 | 15, starting from above |
| Moving between stops | Always walks, around the furniture | Walks where the video is good, fades where it isn't | Always walks, around the furniture |
| Looking around | Any direction | Drifts back to a direction that was filmed | Any direction |

## Rebuild after an edit

Run from this folder. Approach 1 also needs `esbuild`.

```powershell
python viewer/tour/make_scene.py
python viewer/tour/build.py path\to\esbuild.exe
```

```powershell
cd real; python build.py room.sog scene.json ../Powai-Office-Real.html
```

Approach 3 (after changing `viewer/photo/v3/scene.json` or the code):

```powershell
python viewer/photo/build.py viewer/photo/v3 viewer/photo/v3/scene.json Powai-Office-Photoreal.html
```

Tour stops for approach 1 are in `viewer/tour/places.json`.
