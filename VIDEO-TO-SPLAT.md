# From phone video to 3D office

How one 19-minute phone video became `Powai-Office-Photoreal-Solid.html`, an office you can walk around in.

**What is a splat?** A tiny soft dot of colour floating in 3D. Put millions of them in the right places and they look like a real room.

## The short version

Video → Pictures → Camera positions → First splat → Clean rebuild → Solid surfaces → Real look → Web page

## Step by step

**1. Cut the video into pictures**
We took about 2 pictures per second and used 2,071 of them.
*Tool: ffmpeg*

**2. Find where the camera was**
The software finds the same details in many pictures and works out where the phone was for each one. This step matters most: a wrong position makes that part of the room blurry or doubled.
*Tools: COLMAP, with ALIKED and LightGlue to match the details*

**3. Train the first splat**
The computer draws the room with dots, compares it with the real picture, corrects the dots, and repeats. It did this 220,000 times, which took about 7.7 hours.
*Tool: gsplat, on the GPU server*

The result looked real from where the phone had been, but chairs, sofas and monitors were blurry from other sides.

**4. Rebuild the blurry parts**
- **Flat things** (floor, walls, desks, glass, whiteboards) became thin, sharp sheets of dots, coloured from the video.
- **Furniture and objects** were made one by one: take a good picture from the video, let AI clean it up, let AI turn it into a 3D splat, then place it where the real one stands. There are 27 different objects, placed 57 times.
- **Reception** had wrong camera positions, so we corrected those first.

*Tools: FLUX.2 klein (cleans the picture), TripoSplat (picture to 3D splat), our own Python scripts*

**5. Make every surface solid**
The walls, blinds and ceiling used to look patchy, because their colours came from many video pictures with different brightness.
- Walls, columns, blinds, ceiling, desk tops, cupboards and whiteboards are now even, solid sheets in the room's own colours.
- Air ducts, vents, pipes, cables and lamps were measured in the video and rebuilt as solid pieces.
- The writing on the whiteboard, the pegboard, the glass door and the "Juspay Core" poster come from the sharpest video pictures.
- Loose, smeary dots were removed.

*Tools: our own Python scripts*

**6. Bring the real look back**
Flat, even colours are solid, but they look computer-made. So the solid surfaces got their real light and texture back, still as one fixed layer of dots:
- The ceiling, walls and carpet carry the uneven light and pattern from the video, averaged over many pictures so there are no patches.
- The glass walls, the glass door with its logo, and the desk tops use the sharpest video pictures.
- The lamps, spotlights, TV, fridge and air purifier were measured again in the video and redrawn.
- The viewer now draws even the tiniest dots, so far-away carpet and lettering stay sharp.

*Tools: our own Python scripts*

**7. Put it together and tidy up**
All the parts were joined and trained again for a short time so the colours match. Then we removed every dot that nobody could ever see. About 5.5 million dots are left.

**8. Pack it into one web page**
The splats and the viewer are inside one HTML file (50 MB). It opens in a browser and works offline. The viewer draws the dots by their distance from you, so turning on the spot cannot cut a board or poster in half.
*Tool: PlayCanvas*

## What is real and what is not

| Part | Where it comes from |
|---|---|
| Room layout, writing on the boards, carpet | The video |
| Walls, ceiling, desk tops, glass walls | Solid sheets, with colours and light from the video |
| Blinds, cupboards, TV, fridge, air purifier | Measured in the video, drawn as clean solid pieces |
| Ducts, pipes, cables, lamps, fan, monitor panels | Rebuilt as clean shapes from the video |
| Sides of furniture the phone never filmed | Filled in by AI |
| Black office chairs | Copies of one clean 3D chair, placed where the real ones stand |
| Whiteboard stands, easel, glass corner at the entrance | Built from measurements |
| Plant in the white pot by the front desk | Added on request, not in the video |
| Black backpack on the floor | Removed on request |

The UV-mapped model was only used as a ruler, to get sizes and positions right. It is not in the file.

## Known limits

- Some small things on the desks, the yellow drawer rack, the bookshelf and a box under the TV desk are left out, because they only came out as smears.
- One thin red pipe on the ceiling is left out, because the video pictures disagree about where it runs.
- The right half of the "Juspay Core" poster is blank, because it was never filmed.
- Older versions are still there: `Powai-Office-Solid.html` (solid, plainer colours) and `Powai-Office-Splat.html` (real photos laid on top).
