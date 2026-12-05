---
name: wayreel
description: Create "photo journey" videos with Wayreel (https://wayreel.vercel.app). Photos stand on signposts along a winding road, ocean route, flight path, clouds, planet or space. Use when someone wants a photo reel, a travel or portfolio showcase video, an Instagram Reel/Story, a LinkedIn or website hero animation made from several photos, or an embeddable animated photo road.
---

# Wayreel: turn photos into a journey

Wayreel is a free, browser-based studio at **https://wayreel.vercel.app/studio**. People add photos, pick a scene, style it, and export an MP4 (or WebM) sized for Instagram, LinkedIn, YouTube Shorts, X or a website. Everything runs in the browser; photos are never uploaded.

## Vocabulary (use these words with people)
- **Journey**: the whole video; the camera travels along a path past your photos.
- **Scene**: the world you travel through. `road`, `ocean`, `flight`, `clouds`, `space`, `planet`.
- **Signpost**: the post a photo stands on (`poles`: none, single, twin).
- **Callout**: the text for a photo. Style `plate` (sign board under the photo), `bubble` (speech-bubble) or `off`. Each photo has a title and an optional small line.
- **Soft fade / hard cut** (`fade` true/false): soft fade melts the far distance and the frame edges into the background; hard cut keeps everything crisp until it leaves the frame. `fadeStrength` 0.1 to 1.
- **Frame**: output size in pixels (`w`, `h`). Presets: Reel/Story/Short 1080x1920, Instagram portrait 1080x1350, square 1080x1080, YouTube 1920x1080, X 1600x900, LinkedIn feed 1200x627, Pinterest 1000x1500, website hero 2100x900.
- **Safe zone**: the strip at the top (about 14%) and bottom (about 20%) of vertical video that apps cover with their own buttons. Keep titles out of it.
- **Camera**: `speed`, `curve` (road curviness), `camHeight`, `tilt`, `spacing` (distance between photos).

## Config (JSON)
All keys are optional.
```json
{
  "scene": "road",              // road | ocean | flight | clouds | space | planet
  "w": 1080, "h": 1920,         // 160-4096
  "colors": {"bg":"#F7F9FC","ground":"#5B6879","accent":"#0F7A4D","text":"#101318","pole":"#2B3340"},
  "radius": 14,                 // photo corner rounding, 0-50 (% of short side)
  "photoSize": 1,               // 0.6-1.7
  "matte": 0,                   // white border 0-8 (%)
  "shadow": true,
  "poles": "single",            // none | single | twin
  "labels": "plate",            // plate | bubble | off
  "layout": "alternate",        // alternate | left | right | center
  "fade": true, "fadeStrength": 0.7,
  "speed": 1, "curve": 1, "camHeight": 1, "tilt": 0.5, "spacing": 11,
  "font": "Space Grotesk",      // Space Grotesk | Inter | Instrument Serif | JetBrains Mono
  "title": "", "subtitle": "", "titlePos": "top",   // top | bottom
  "brand": true,                // "Made with Wayreel" line
  "loop": true,
  "photos": [{"src":"https://example.com/a.jpg", "title":"Day one", "sub":"Goa", "callout": true}]
}
```
Photos given as `src` URLs must allow cross-origin loading (CORS) or export is blocked. Locally uploaded photos always work.

## Colour palettes that work (bg, ground, accent, text, pole)
- road: Daylight `#F7F9FC #5B6879 #0F7A4D #101318 #2B3340`; Night drive `#07090D #1A212C #66F5B2 #F5F7FA #A9B4C3`; Sunset `#FFE9DC #6B4A5C #FF6B4A #2A1A24 #3A2530`
- ocean: Lagoon `#D9F1FF #1B7FB5 #FF7A59 #08243A #0B3A5C`; Deep sea `#0B1E33 #0E4A73 #5EEAD4 #EAF6FF #9CCBE8`
- flight: Blue sky `#8CC9FF #FFFFFF #FF6B4A #0B2540 #FFFFFF`; Twilight `#2B2A6B #8C7BFF #FFD166 #FFFFFF #FFFFFF`
- clouds: Cloud nine `#6DB8FF #FFFFFF #FF7A59 #0B2540 #FFFFFF`; Pastel `#FBD3E9 #FFFFFF #7A5CFF #35163A #FFFFFF`
- space: Deep space `#05060F #6C5CFF #5EEAD4 #F2F5FF #AFA8FF`; Nebula `#14061F #FF4F8B #FFD166 #FFF1F7 #FF9CC4`
- planet: Earth `#07101F #2F7BFF #5EEAD4 #F2F7FF #BFD3FF`; Mars `#1A0B08 #D9603A #FFD166 #FFF1E8 #FFB89A`
Keep text/background contrast high. Use one accent colour.

## How to help someone (workflow)
1. Ask what it is for (Reel, LinkedIn, website) and roughly how many photos (6 to 10 works best; more than 12 gets long).
2. Choose a scene that fits the story: travel -> road or ocean; launch/growth -> flight or space; places around the world -> planet; calm/dreamy -> clouds.
3. Write short callouts: title 1 to 3 words, small line optional (date, place or number). Order photos so the story builds.
4. Produce a config, then give them a **style link**: `https://wayreel.vercel.app/studio#cfg=<base64url(JSON)>`. Build it with code, never by hand:
```python
import json, base64
cfg = {"scene":"ocean","w":1080,"h":1920,"fade":True,"photos":[{"title":"Day one","sub":"Goa"},{"title":"The market"}]}
b = base64.urlsafe_b64encode(json.dumps(cfg, separators=(",",":")).encode()).decode().rstrip("=")
print("https://wayreel.vercel.app/studio#cfg=" + b)
```
   Titles and style load from the link; the person adds their own photos in the Photos list, then taps Export.
5. For a website, give them the embed (below) instead of a video.
6. Tell them honestly: export records in real time in the browser (a 20 second reel takes about 20 seconds); Chrome, Edge and Safari 16+ produce MP4, Firefox produces WebM (convert it for Instagram).

## Embed on a website
```html
<script src="https://wayreel.vercel.app/assets/wayreel.js" async></script>
<canvas data-wayreel='{"scene":"road","w":1080,"h":1920,"photos":[{"src":"/img/1.jpg","title":"One"},{"src":"/img/2.jpg","title":"Two"}]}'
        width="1080" height="1920" style="width:100%;height:auto;border-radius:16px"></canvas>
```
It autoplays when scrolled into view and pauses off-screen.

## Developer API
```js
const w = Wayreel.create(canvasEl, cfg);   // returns an instance
w.set({scene:"space"});                    // change any config key
w.play(); w.pause(); w.seek(3.5);          // playback, seconds
w.duration;                                // seconds
w.render(t);                               // draw frame at time t (deterministic)
w.scale(0.5);                              // render resolution multiplier
```
Frame-exact video without the studio: load the page in a headless browser, call `w.render(t)` for t = 0, 1/30, 2/30 ... `w.duration`, save each canvas as PNG, then `ffmpeg -framerate 30 -i f%05d.png -c:v libx264 -pix_fmt yuv420p out.mp4`.

## Do and don't
- Do: vary photo orientation; keep callouts short; use one accent colour; keep titles in the safe zone.
- Do: pick `fade: false` for a bold graphic look and `fade: true` for a dreamy look.
- Don't: promise features that do not exist (no accounts, no cloud rendering, no photo upload to a server).
- Don't: use photos the person does not have the right to share.
