# AR navigation for the Powai office

Stand in the office, open the page on your phone, pick a place. Blue arrows lie on the real floor and lead you there. Works in the browser, no app to install.

## Start it

1. On this computer, open the `AR-Navigation` folder and double-click **Start AR navigation**. If Windows asks about the network, allow **private networks**.
2. A page with a QR code opens. Scan it with your phone, on the **same Wi-Fi**.
3. The phone warns once that the connection is not private, because this computer made its own certificate. iPhone: *Show Details*, then *visit this website*. Android: *Advanced*, then *Proceed*.
4. Tap **Start AR navigation** and allow the camera and motion.
5. Look around slowly until it knows where you are, then pick a place.

Keep the black window open while you use it. Closing it stops everything.

## How it works

| Step | What happens |
|---|---|
| Find you | The phone picks out small details in the camera picture and matches them with a map of 90,037 known points made from the office video. |
| Follow you | iPhone: the page follows those points from picture to picture. Android: the phone's own AR (WebXR) does it, and the page keeps correcting it. |
| Plan the way | The route uses only free floor measured in the 3D model, and keeps to the middle of the gaps. |
| Draw arrows | An arrow shows only if the whole arrow lies on visible carpet. Desks, walls and screens are known from the model. Chairs, bags and people are checked in the live picture. |

An Android phone without WebXR gets the same version as the iPhone. The camera picture never leaves the phone.

## Good to know

- The first time on a phone without WebXR it needs a few different views to learn the lens. After that it remembers.
- Plain walls, blinds or the bare floor tell it nothing. Point at desks, doors and signs.
- The map is from the day of the video. If the office is rearranged a lot, it needs a new video.
- If a chair stands in the way, the arrow under it disappears, but the route does not go around it.
- The bookshelf near the entrance is not in the map, because the video does not show exactly where it stands. Arrows close to it depend only on the live picture.
- It was tested with the office video in Chrome and in WebKit (the iPhone browser engine), not yet on a real phone.
- Anyone on the same Wi-Fi can open the page and the 3D office while it runs.
- For everyday use without this computer, the `app` folder must be on a normal https website.
