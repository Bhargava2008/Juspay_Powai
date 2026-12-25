# Way to the Juspay office: 3D walk and AR

**See it now on this laptop:** double-click `Preview on this laptop.cmd`.

**Put it online:** go to [vercel.com/new](https://vercel.com/new), sign in with GitHub, choose **Import** next to `Juspay_Powai`, leave all settings as they are and choose **Deploy**. After that, every push to GitHub updates the site. (`Put online with Vercel.cmd` opens that page for you.)

| Address | What it is |
|---|---|
| `/walk/` | 3D walk: reception, lift, CoWrks, corridor, Juspay office |
| `/ar/` | AR arrows on the real floor, iPhone and Android |

On a computer, the button "AR on your phone" shows a QR code for the AR page. It always uses the address the site is opened from, so you can print it.

## Finding a place in the 3D walk
- **Find a place** lists 24 places. Type `ps5`, `foosball` or `lift`, or click one.
- Arrows on the floor lead you there, also through the lift. The panel says the next turn and how far it is.
- **Walk me there** walks for you. Or walk yourself: arrow keys or W A S D, or click the floor.
- Names float over places near you. Click one to be led there.
- **Guide me to Juspay** shows the whole way from the entrance by itself.

## AR on a phone
1. Scan the QR code. iPhone: Safari. Android: Chrome.
2. Tap **Start AR navigation** and allow camera and motion.
3. Look around slowly until it says where you are, then pick a place.
4. At the lift, tap **I'm on the 3rd floor** when you are out.
5. In the CoWrks reception there are pictures instead of arrows, because nobody filmed that part. Arrows come back in the corridor.

The camera picture stays on the phone.

## What is real and what I modelled
- **From your photos and videos:** ground floor reception, lift area walls, corridor, picture passage, Juspay corridor, Juspay office.
- **Modelled from the floor plan and web pictures:** CoWrks reception, card gate, common area, and the space between the lifts and the CoWrks door.

## Good to know
- Anyone with the address can open the site. It asks search engines not to list it.
- Vercel's free plan is for personal, non-commercial use and limits uploads from the command line to 100 MB, which is why this site (119 MB) goes online through GitHub. For company use, take the Pro plan.
- Tested with your videos as the camera, a simulated Android phone and the iPhone's browser engine. Not yet tested on a real phone in the building.
- The 3D walk adjusts itself to the computer: fast ones show every detail, slower ones draw less in the distance and stay smooth.
- If furniture moves, only the look changes. Arrows hide when something covers the floor.
