#!/usr/bin/env python3
"""Generates the static pages (landing, guide, glossary, skill, 404), SKILL.md, sitemap, robots, llms.txt, manifest.
Run: python3 tools_build.py   (writes into this folder)"""
import json, os, re, html
ROOT = os.path.dirname(os.path.abspath(__file__))
ORIGIN = os.environ.get('WAYREEL_ORIGIN', 'https://wayreel.vercel.app')
NAME = 'Wayreel'

LOGO = '<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="14" fill="#0B8450"/><path d="M13 36C27 36 30 28 24 24C18 20 21 12 35 12" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/><circle cx="13" cy="36" r="3.4" fill="#fff"/><circle cx="35" cy="12" r="3.4" fill="#fff"/></svg>'

def head(title, desc, path, extra='', og='/og.jpg', typ='website'):
    url = ORIGIN + path
    return f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{html.escape(title)}</title><meta name="description" content="{html.escape(desc, quote=True)}">
<link rel="canonical" href="{url}"><meta name="theme-color" content="#F7F9FC"><meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:site_name" content="{NAME}"><meta property="og:type" content="{typ}"><meta property="og:title" content="{html.escape(title, quote=True)}"><meta property="og:description" content="{html.escape(desc, quote=True)}"><meta property="og:url" content="{url}"><meta property="og:image" content="{ORIGIN}{og}"><meta property="og:image:width" content="960"><meta property="og:image:height" content="504"><meta property="og:image:alt" content="Wayreel: real photos beside a soft winding road, with the tagline Turn your photos into a journey.">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{html.escape(title, quote=True)}"><meta name="twitter:description" content="{html.escape(desc, quote=True)}"><meta name="twitter:image" content="{ORIGIN}{og}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/manifest.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&family=Instrument+Serif:ital@0;1&display=swap">
<script src="/assets/theme.js"></script><link rel="stylesheet" href="/assets/site.css">{extra}</head><body>'''

NAV = f'''<header class="nav"><div class="wrap"><a class="logo" href="/" aria-label="Wayreel home">{LOGO}<span>Wayreel</span></a><nav aria-label="Main"><a href="/#scenes">Scenes</a><a href="/#how">How it works</a><a href="/guide">Guide</a><a href="/skill">Claude skill</a><button class="ic" data-theme-toggle aria-label="Switch light or dark"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A8.5 8.5 0 1111.2 3 6.6 6.6 0 0021 12.8z"/></svg></button><a class="btn sm pri" href="/studio">Open Studio</a></nav></div></header>'''
FOOT = f'''<footer class="ft"><div class="wrap"><div><a class="logo" href="/">{LOGO}<span>Wayreel</span></a><p style="max-width:340px;margin:12px 0 0">Turn photos into a journey video. Free, private, and it runs in your browser.</p><p style="margin:10px 0 0">Created by <a href="https://rakhesh-design.vercel.app" rel="noopener"><strong style="color:var(--ink)">Rakhesh Karnati</strong></a>, product designer.</p><p style="margin:10px 0 0;max-width:340px;font-size:13px">Sample photos: Poly Haven (CC0) and Emil Persson, Humus (CC BY 3.0).</p></div><div class="cols"><div><strong style="color:var(--ink)">Product</strong><a href="/studio">Studio</a><a href="/#scenes">Scenes</a><a href="/guide">Guide</a><a href="/glossary">Glossary</a></div><div><strong style="color:var(--ink)">Use it everywhere</strong><a href="/skill">Claude skill</a><a href="/guide#embed">Embed on your site</a><a href="/llms.txt">llms.txt</a><a href="/sitemap.xml">Sitemap</a></div></div></div></footer>'''

def page(path, title, desc, body, extra='', typ='website'):
    d = os.path.join(ROOT, path.strip('/'))
    os.makedirs(d, exist_ok=True)
    out = head(title, desc, path, extra, typ=typ) + NAV + body + FOOT + '</body></html>'
    out = re.sub(r'>\s+<', '><', out)
    open(os.path.join(d, 'index.html') if path != '/' else os.path.join(ROOT, 'index.html'), 'w').write(out)

# ----------------------------------------------------------------------------------- SKILL.md
SKILL = '''---
name: wayreel
description: Create "photo journey" videos with Wayreel (https://wayreel.vercel.app). Photos stand on signposts along a winding road, ocean route, flight path, clouds, planet or space. Use when someone wants a photo reel, a travel or portfolio showcase video, an Instagram Reel/Story, a LinkedIn or website hero animation made from several photos, or an embeddable animated photo road.
---

# Wayreel: turn photos into a journey

Wayreel is a free, browser-based studio at **https://wayreel.vercel.app/studio**. People add photos, pick a scene, style it, and export an MP4 (or WebM) sized for Instagram, LinkedIn, YouTube Shorts, X or a website. Everything runs in the browser; photos are never uploaded.

## Vocabulary (use these words with people)
- **Journey**: the whole video; the camera travels along a path past your photos.
- **Scene**: the world you travel through. `road`, `ocean`, `flight`, `clouds`, `space`, `planet`.
- **Endless loop**: every reel is one seamless loop. The last frame flows into the first, so there is no start or end. Photos are spaced evenly around the loop, so `spacing` is rounded to fit.
- **Signpost**: the post a photo stands on (`poles`: none, single, twin). Default is none.
- **Callout**: the text for a photo. Style `caption` (default: a caption at the bottom that follows the photo you are passing, with a 01 / 08 counter), `plate` (sign board under the photo), `bubble` (speech-bubble) or `off`. Each photo has a title and an optional small line.
- **Hard cut / soft fade** (`fade` false/true): hard cut (default) keeps everything crisp until it leaves the frame; soft fade melts the far distance and the frame edges into the background. `fadeStrength` 0.1 to 1.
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
  "poles": "none",              // none | single | twin
  "labels": "caption",          // caption | plate | bubble | off
  "counter": true,              // "01 / 08" above the caption
  "layout": "alternate",        // alternate | left | right | center
  "fade": false, "fadeStrength": 0.7,   // false = hard cut (default)
  "toe": 0.45, "ease": 0.3,     // photos turn toward the road; slow down near photos
  "speed": 1, "curve": 1, "camHeight": 1, "tilt": 0.5, "spacing": 11,
  "font": "Space Grotesk",      // Space Grotesk | Inter | Instrument Serif | JetBrains Mono
  "title": "", "subtitle": "", "titlePos": "top",   // top | bottom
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
cfg = {"scene":"ocean","w":1080,"h":1920,"fade":False,"photos":[{"title":"Day one","sub":"Goa"},{"title":"The market"}]}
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
- Do: keep the default hard cut for a crisp, graphic look; use `fade: true` for a dreamy look.
- Don't: promise features that do not exist (no accounts, no cloud rendering, no photo upload to a server).
- Don't: use photos the person does not have the right to share.
'''

# ----------------------------------------------------------------------------------- landing
FAQ = [
 ("Is Wayreel really free?", "Yes. Wayreel Studio is free to use, with no sign-up. There is no watermark on the preview or on exported videos."),
 ("Do my photos get uploaded?", "No. Everything happens inside your browser. Your photos stay on your device, and nothing is sent to a server."),
 ("What video formats and sizes can I export?", "MP4 in Chrome, Edge and Safari (WebM in Firefox). Presets cover Instagram Reels, Stories, portrait and square posts, YouTube, X, LinkedIn and Pinterest, plus any custom size from 160 to 4096 pixels."),
 ("Does the video loop?", "Yes. Every reel is built as one seamless loop, so the last frame flows straight into the first and there is no visible start or end. Choose 1, 2 or 3 loops when you export if you need a longer file."),
 ("What is the difference between soft fade and hard cut?", "Hard cut is the default: everything stays crisp until it leaves the frame, for a bold graphic look. Soft fade melts the distant road, the photos and the frame edges into the background for a dreamy look. You can switch any time."),
 ("Can I edit the callouts and colours?", "Yes. Every photo has its own editable title and small line, and you can show them as sign plates, speech bubbles or hide them. Pick a suggested palette or set every colour by hand."),
 ("Does it work on my phone?", "Yes. The studio is built for phones, tablets and desktop. Exporting a video is faster and smoother on a computer."),
 ("Can I put it on my own website?", "Yes. Copy the embed code from the Export tab. It plays your photo journey as a lightweight canvas on any site, or use the JavaScript API."),
 ("What is the Claude skill?", "A small file that teaches Claude how Wayreel works, so you can ask Claude to plan a journey, write the callouts and give you a ready-made style link. Find it on the Claude skill page.")]
FAQ_LD = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in FAQ]}
APP_LD = {"@context": "https://schema.org", "@type": "SoftwareApplication", "name": NAME, "url": ORIGIN, "applicationCategory": "MultimediaApplication", "operatingSystem": "Any (web browser)", "description": "Turn photos into a journey video: photos on signposts along a road, ocean, flight path, clouds, planet or space. Free, private, in your browser.", "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"}, "image": ORIGIN + "/og.jpg", "author": {"@type": "Person", "name": "Rakhesh Karnati", "url": "https://rakhesh-design.vercel.app"}}
SITE_LD = {"@context": "https://schema.org", "@type": "WebSite", "name": NAME, "url": ORIGIN, "potentialAction": {"@type": "SearchAction", "target": ORIGIN + "/guide", "query-input": "required name=q"}}
ld = lambda o: '<script type="application/ld+json">' + json.dumps(o, separators=(',', ':')) + '</script>'

SCENES = [('road', 'Road', 'A soft, winding road. Photos stand beside it as you drive past.'), ('ocean', 'Ocean', 'Sail a bright sea. Photos float above a foam wake.'), ('flight', 'Flight', 'Fly through the sky. Photos hang in the air along a contrail.'), ('clouds', 'Clouds', 'A bird’s-eye glide above the cloud tops.'), ('space', 'Space', 'Warp through a starfield. Photos drift along a light trail.'), ('planet', 'Planet', 'Orbit a globe. Photos stand on the surface along your route.')]

LAND_CSS = '''<style>
.hero{padding:56px 0 40px;overflow:hidden}.hero .wrap{display:grid;grid-template-columns:1.1fr .9fr;gap:40px;align-items:center}
.hero h1{font-size:clamp(40px,6.4vw,84px);margin:18px 0 20px;font-weight:600}.hero h1 .grad{font-size:1.08em}.hero p.lead{font-size:clamp(17px,2vw,21px);color:var(--ink2);max-width:560px;margin:0 0 28px}
.hero .cta{display:flex;flex-wrap:wrap;gap:12px}.hero .meta{display:flex;flex-wrap:wrap;gap:8px;margin-top:26px}
.phone{justify-self:center;width:min(100%,340px);background:var(--card);border-radius:44px;padding:10px;box-shadow:var(--e3)}
.phone canvas{display:block;width:100%;height:auto;border-radius:34px}
.ph-cap{display:flex;justify-content:center;margin-top:16px;gap:8px;flex-wrap:wrap}.ph-cap button{border:0;background:var(--card);box-shadow:var(--e1);color:var(--ink2);font:600 13px "Space Grotesk",sans-serif;padding:8px 14px;border-radius:99px;cursor:pointer;min-height:40px;transition:background .2s,color .2s}.ph-cap button.on{background:var(--fill);color:var(--fillink)}
@media(max-width:860px){.hero .wrap{grid-template-columns:1fr}.phone{order:-1;width:min(78%,300px)}section{padding:64px 0}}
.scn-g{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}.scn-g figure{margin:0;background:var(--card);border-radius:24px;padding:12px;box-shadow:var(--e2);transition:transform .25s,box-shadow .25s}.scn-g figure:hover{transform:translateY(-4px);box-shadow:var(--e3)}.scn-g canvas{display:block;width:100%;height:auto;border-radius:16px;background:var(--card2)}.scn-g figcaption{padding:14px 6px 6px}.scn-g h3{font-size:22px;margin-bottom:4px}.scn-g p{margin:0;color:var(--ink2);font-size:15px}
@media(max-width:900px){.scn-g{grid-template-columns:repeat(2,1fr)}}@media(max-width:560px){.scn-g{grid-template-columns:1fr}.scn-g canvas{aspect-ratio:9/12;object-fit:cover}}
.step{position:relative}.step .n{font:400 56px "Instrument Serif",Georgia,serif;font-style:italic;line-height:1}.step h3{font-size:22px;margin:10px 0 6px}.step p{margin:0;color:var(--ink2)}
.feat h3{font-size:19px;margin:12px 0 6px}.feat p{margin:0;color:var(--ink2);font-size:15.5px}.feat .i{width:42px;height:42px;border-radius:13px;background:color-mix(in srgb,var(--fill) 14%,var(--bg2));display:grid;place-items:center}.feat .i svg{width:22px;height:22px;stroke:var(--accent);fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.sizes{display:flex;flex-wrap:wrap;gap:10px}.sizes span{background:var(--card);box-shadow:var(--e1);border-radius:16px;padding:12px 16px;font:600 15px "Space Grotesk"}.sizes small{display:block;font:500 12.5px Inter;color:var(--ink3)}
details{background:var(--card);box-shadow:var(--e1);border-radius:18px;padding:0 20px;margin:10px 0}summary{cursor:pointer;list-style:none;padding:18px 0;font:600 18px "Space Grotesk";display:flex;justify-content:space-between;gap:12px;min-height:44px}summary::-webkit-details-marker{display:none}summary::after{content:"+";color:var(--ink3);font-size:24px;line-height:1}details[open] summary::after{content:"\\2013"}details p{margin:0 0 18px;color:var(--ink2)}
.band{background:color-mix(in srgb,var(--fill) 12%,var(--card));box-shadow:var(--e2);border-radius:32px;padding:48px 28px;text-align:center}.band h2{font-size:clamp(30px,4.6vw,54px);margin-bottom:12px}.band p{color:var(--ink2);font-size:18px;margin:0 auto 24px;max-width:560px}
</style>'''

ICONS = {
 'loop': '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 013-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 01-3 3H3"/>',
 'fade': '<path d="M3 12h4M10 12h4M17 12h4"/><path d="M3 7h18M3 17h18" opacity=".45"/>',
 'size': '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M3 9v6M21 9v6" opacity=".6"/>',
 'color': '<circle cx="12" cy="12" r="9"/><circle cx="8.5" cy="10" r="1.3"/><circle cx="12" cy="7.5" r="1.3"/><circle cx="15.5" cy="10" r="1.3"/><path d="M12 21a3 3 0 010-6h2"/>',
 'text': '<path d="M4 6h16M12 6v13M8 19h8"/>',
 'music': '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
 'lock': '<rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 018 0v3"/>',
 'phone': '<rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M10 18.5h4"/>',
 'code': '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 6l-3 12"/>'}
def ico(k): return f'<div class="i"><svg viewBox="0 0 24 24" aria-hidden="true">{ICONS[k]}</svg></div>'

FEATS = [('loop', 'Seamless endless loop', 'The last frame flows into the first, so your reel has no start or end and repeats perfectly.'), ('fade', 'Hard cut or soft fade', 'Crisp and clean by default. Switch on the soft fade for a dreamy haze. One tap.'), ('size', 'Every frame size', 'Reels, Stories, 4:5, square, 16:9, LinkedIn, Pinterest or any custom pixel size.'), ('color', 'Your colours', 'Suggested palettes for each scene, then fine-tune every colour by hand.'), ('text', 'Editable captions', 'A title and a small line for every photo. Bottom caption, sign plates, speech bubbles or none.'), ('music', 'Add your music', 'Drop in a track and it is mixed into the exported video.'), ('lock', 'Private by design', 'Photos never leave your device. No account, no upload, no tracking of your pictures.'), ('phone', 'Built for phones', 'A touch-friendly editor with a sticky preview, drag-to-reorder photos, undo and big tap targets.')]

def landing():
    scenes = ''.join(f'<figure><canvas data-sc="{k}" width="360" height="640" aria-label="{n} scene preview"></canvas><figcaption><h3>{n}</h3><p>{d}</p></figcaption></figure>' for k, n, d in SCENES)
    feats = ''.join(f'<div class="card feat">{ico(i)}<h3>{t}</h3><p>{d}</p></div>' for i, t, d in FEATS)
    sizes = ''.join(f'<span>{n}<small>{s}</small></span>' for n, s in [('Instagram Reel · Story', '1080 × 1920'), ('Instagram portrait', '1080 × 1350'), ('Square post', '1080 × 1080'), ('YouTube · landscape', '1920 × 1080'), ('X · Twitter', '1600 × 900'), ('LinkedIn feed', '1200 × 627'), ('Pinterest', '1000 × 1500'), ('Website hero', '2100 × 900'), ('Custom', 'any size to 4096 px')])
    faq = ''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q, a in FAQ)
    cap = ''.join(f'<button data-sc="{k}">{n}</button>' for k, n, _ in SCENES)
    body = f'''<main><section class="hero"><div class="wrap"><div><span class="pill"><i></i>Free · Private · No sign-up</span><h1>Turn your photos into a <span class="grad">journey</span>.</h1><p class="lead">Wayreel makes the winding-road photo reel: your pictures stand beside a soft road, a sea route, a flight path, a planet or deep space, in one seamless endless loop. Style it, then export a video for Instagram, LinkedIn or your own website.</p><div class="cta"><a class="btn pri" href="/studio">Open the Studio, it’s free</a><a class="btn" href="#scenes">See the scenes</a></div><div class="meta"><span class="pill">Reels &amp; Stories</span><span class="pill">LinkedIn</span><span class="pill">YouTube Shorts</span><span class="pill">Website embed</span><a class="by" href="https://rakhesh-design.vercel.app" rel="noopener">Created by <b>Rakhesh Karnati</b></a></div></div><div><div class="phone"><canvas id="demo" width="540" height="960" aria-label="Live demo of a Wayreel photo journey"></canvas></div><div class="ph-cap" id="phcap">{cap}</div></div></div></section>
<section id="scenes"><div class="wrap"><div class="sec-h"><span class="kick">Six scenes</span><h2>Pick a world to travel through</h2><p>Same photos, completely different feeling. Each scene has its own suggested colours, and you can recolour everything.</p></div><div class="scn-g" id="scn">{scenes}</div></div></section>
<section id="how"><div class="wrap"><div class="sec-h"><span class="kick">How it works</span><h2>From camera roll to Reel in three steps</h2></div><div class="grid g3"><div class="card step"><div class="n grad">1</div><h3>Add your photos</h3><p>Drop in 5 to 10 pictures. Reorder them and write a short callout for each.</p></div><div class="card step"><div class="n grad">2</div><h3>Pick a scene and style it</h3><p>Choose road, ocean, flight, clouds, space or planet. Set rounding, colours, posts, fade and frame size.</p></div><div class="card step"><div class="n grad">3</div><h3>Export and post</h3><p>Download an MP4 sized for Instagram or LinkedIn, or copy the embed code for your website.</p></div></div></div></section>
<section><div class="wrap"><div class="sec-h"><span class="kick">Everything you can change</span><h2>Simple to start. Deep when you need it.</h2></div><div class="grid g4">{feats}</div></div></section>
<section><div class="wrap"><div class="sec-h"><span class="kick">Frame sizes</span><h2>Made for every feed</h2><p>Pick a preset or type your own size. The safe-zone guide shows where Instagram and TikTok cover the picture.</p></div><div class="sizes">{sizes}</div></div></section>
<section id="skill"><div class="wrap"><div class="grid g2" style="align-items:center;gap:32px"><div><span class="kick">Claude skill</span><h2 style="font-size:clamp(30px,4.2vw,48px);margin:12px 0 14px">Let Claude plan the journey for you</h2><p style="color:var(--ink2);font-size:18px">Add the free Wayreel skill and ask Claude things like “make a 9-photo ocean reel for my Goa trip with short callouts”. Claude writes the callouts, picks the scene and colours, and hands you a ready-made Studio link.</p><p style="margin-top:22px"><a class="btn pri" href="/skill">Get the skill</a></p></div><pre aria-label="Example prompt">You: Make a Wayreel for my product launch,
     7 photos, space scene, dark and bold,
     vertical for Instagram.

Claude: Done. Scene: space (Nebula palette),
     hard cut, 1080 x 1920, callouts:
     "Idea", "Sketch", "Build", "Beta"...
     Open your Studio link, add the photos
     in this order, then tap Export.</pre></div></div></section>
<section id="embed"><div class="wrap"><div class="grid g2" style="align-items:center;gap:32px"><pre aria-label="Embed code">&lt;script src="{ORIGIN}/assets/wayreel.js" async&gt;&lt;/script&gt;
&lt;canvas data-wayreel='{{"scene":"road",
  "photos":[{{"src":"/img/1.jpg","title":"One"}},
            {{"src":"/img/2.jpg","title":"Two"}}]}}'
  width="1080" height="1920"&gt;&lt;/canvas&gt;</pre><div><span class="kick">For websites</span><h2 style="font-size:clamp(30px,4.2vw,48px);margin:12px 0 14px">Embed it. No video file needed.</h2><p style="color:var(--ink2);font-size:18px">The same engine runs on your page as a light canvas that plays when it scrolls into view. Style it in the Studio, copy the snippet, swap in your photo links.</p><p style="margin-top:22px"><a class="btn" href="/guide#embed">Read the embed guide</a></p></div></div></div></section>
<section id="faq"><div class="wrap" style="max-width:820px"><div class="sec-h"><span class="kick">FAQ</span><h2>Good to know</h2></div>{faq}</div></section>
<section><div class="wrap"><div class="band"><h2>Your photos have a story. Take them on the road.</h2><p>Free, private and ready in minutes. No account needed.</p><a class="btn pri" href="/studio">Open the Studio</a></div></div></section></main>
<script src="/assets/wayreel.js"></script><script>
(function(){{var W=window.Wayreel,rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
function photos(n){{return W.samples(n)}}
var P=photos(5),demo=document.getElementById('demo'),d=W.create(demo,{{scene:'road',w:540,h:960,photos:P}}),order=['road','ocean','flight','clouds','space','planet'],cur=0,timer;
function show(k){{cur=order.indexOf(k);d.set({{scene:k,colors:null}});d.seek(d.timeOf(2));[].forEach.call(document.querySelectorAll('#phcap button'),function(b){{b.classList.toggle('on',b.dataset.sc===k)}});if(!rm)d.play()}}
d.ready().then(function(){{show('road')}});
function cycle(){{clearInterval(timer);if(rm)return;timer=setInterval(function(){{show(order[(cur+1)%order.length])}},9000)}}cycle();
document.getElementById('phcap').addEventListener('click',function(e){{var b=e.target.closest('button');if(b){{show(b.dataset.sc);cycle()}}}});
var io='IntersectionObserver' in window?new IntersectionObserver(function(es){{es.forEach(function(e){{var w=e.target.__wr;if(!w)return;e.isIntersecting&&!rm?w.play():w.pause()}})}},{{threshold:.2}}):null;
[].forEach.call(document.querySelectorAll('#scn canvas'),function(c){{var w=W.create(c,{{scene:c.dataset.sc,w:360,h:640,photos:photos(4)}});c.__wr=w;w.ready().then(function(){{w.seek(w.timeOf(2))}});if(rm)return;if(io)io.observe(c);else w.play()}});
document.addEventListener('visibilitychange',function(){{if(document.hidden)d.pause();else if(!rm)d.play()}});
}})();
</script>'''
    page('/', 'Wayreel: turn your photos into a journey video (free, private)', 'Turn photos into a journey video: signposts along a winding road, ocean, flight, clouds, planet or space. Soft fade or hard cut, any Instagram size, editable callouts. Free in your browser.', body, LAND_CSS + ld(APP_LD) + ld(FAQ_LD) + ld(SITE_LD))

# ----------------------------------------------------------------------------------- guide
CFG_ROWS = [('scene', 'road | ocean | flight | clouds | space | planet', 'road', 'The world you travel through.'), ('w, h', '160 to 4096', '1080 × 1920', 'Frame size in pixels.'), ('photos', 'array', '[]', 'Each: src (URL) or img, title, sub, callout (true/false).'), ('colors', '{bg, ground, accent, text, pole}', 'scene palette', 'Hex colours. bg is sky or space, ground is road, water or cloud surface.'), ('radius', '0 to 50', '14', 'Photo corner rounding, % of the short side.'), ('photoSize', '0.6 to 1.7', '1', 'Photo scale.'), ('matte', '0 to 8', '0', 'White border around photos, %.'), ('shadow', 'true | false', 'true', 'Soft shadow under photos.'), ('poles', 'none | single | twin', 'none', 'Signpost style.'), ('labels', 'caption | plate | bubble | off', 'caption', 'Caption style. caption is a bottom caption that follows the photo you pass.'), ('counter', 'true | false', 'true', 'Shows “01 / 08” above the bottom caption.'), ('toe', '0 to 0.8', '0.45', 'How far photos turn toward the road (radians).'), ('ease', '0 to 0.6', '0.3', 'Slow down gently near each photo.'), ('layout', 'alternate | left | right | center', 'alternate', 'Where photos stand relative to the path.'), ('fade', 'true | false', 'false', 'Hard cut (false, default) or soft fade (true).'), ('fadeStrength', '0.1 to 1', '0.7', 'How far the fade reaches.'), ('speed', '0.4 to 2.5', '1', 'Travel speed. Higher means a shorter video.'), ('spacing', '7 to 22', '11', 'Distance between photos. Rounded so photos sit evenly around the loop.'), ('curve', '0 to 1.8', '1', 'How much the path bends.'), ('camHeight', '0.5 to 1.8', '1', 'Camera height.'), ('tilt', '0 to 1', '0.5', 'Camera tilt, moves the horizon.'), ('font', 'Space Grotesk | Inter | Instrument Serif | JetBrains Mono', 'Space Grotesk', 'Callout and title font. The font must be loaded on your page.'), ('title, subtitle, titlePos', 'text; top | bottom', '', 'Optional heading over the video.'), ('loop', 'true | false', 'true', 'Keep playing in a seamless loop. The reel has no start or end.')]

def guide():
    rows = ''.join(f'<tr><td><code>{k}</code></td><td>{v}</td><td>{d}</td><td>{t}</td></tr>' for k, v, d, t in CFG_ROWS)
    body = f'''<main><section style="padding-top:56px"><div class="wrap prose"><span class="kick">Guide</span><h1>How to make a Wayreel</h1><p>A Wayreel is a short video where the camera travels past your photos. This guide covers the Studio, posting to social media, and embedding on your own website.</p>
<h2 id="start">Quick start</h2><ol><li>Open the <a href="/studio">Studio</a>. Six sample photos are loaded so you can see how it looks.</li><li>Tap <strong>+ Add photos</strong> and choose 5 to 10 of yours. The samples are replaced.</li><li>Write a short title for each photo in the list on the left (on phones, the <em>Photos</em> tab).</li><li>Open <strong>Scene</strong> and choose a world, then a suggested colour set.</li><li>Open <strong>Frame</strong> and choose Reel, Portrait, Square or your own size.</li><li>Open <strong>Export</strong>, tap <strong>Export video</strong> and wait for it to finish, then download.</li></ol>
<h2 id="photos">Photos and callouts</h2><p>Each photo has a <strong>title</strong> and an optional <strong>small line</strong>. The <code>T</code> button hides the caption for that photo. Drag the handle on the left of a photo to change the order (or focus it and press the arrow keys). Tap a photo to jump the preview to it. Mix portrait and landscape photos: the journey adapts to each one.</p><p><strong>Callout styles:</strong> <em>Sign plate</em> is a board attached under the photo, <em>Bubble</em> is a speech bubble that pops in as the photo approaches, <em>Off</em> hides all callouts.</p>
<h2 id="scenes">Scenes</h2><dl class="kv"><dt>Road</dt><dd>The winding S-road, photos on signposts at the roadside. Great for travel and process stories.</dd><dt>Ocean</dt><dd>A bright sea with a foam wake. Photos stand on buoys.</dd><dt>Flight</dt><dd>You are flying; photos hang along a contrail with clouds below.</dd><dt>Clouds</dt><dd>A high, calm view above the cloud tops.</dd><dt>Space</dt><dd>A starfield with a light trail. Best with dark, bold palettes.</dd><dt>Planet</dt><dd>A globe turns while your route circles it and photos stand on the surface.</dd></dl>
<h2 id="loop">The endless loop</h2><p>Every reel is one seamless loop: the road, the camera and every photo come back to exactly where they started, so the last frame flows into the first and there is no visible start or end. Photos are spaced evenly around the loop, so the distance you pick is rounded a little to fit. Pick 1, 2 or 3 loops when you export to make a longer file.</p><h2 id="style">Style: rounding, posts, fade</h2><ul><li><strong>Rounding</strong> sets the corner radius of every photo. Zero is sharp, 50 is almost a circle.</li><li><strong>White border</strong> adds a print-like frame.</li><li><strong>Caption</strong> is the text for each photo. Bottom shows it at the bottom of the video and follows the photo you pass. Sign puts a board under the photo, Bubble a speech bubble.</li><li><strong>Posts</strong> choose none, one post or two posts under each photo (none by default).</li><li><strong>Edges: hard cut or soft fade.</strong> Hard cut (default) keeps everything crisp until it leaves the frame. Soft fade melts the distance and the frame edges into the background. <em>Fade strength</em> controls how far the fade reaches.</li><li><strong>Colours:</strong> pick a suggested set, or change Background, Surface, Accent, Text and Posts by hand.</li></ul>
<h2 id="frame">Frame sizes</h2><table class="table"><tr><th>Use</th><th>Ratio</th><th>Pixels</th></tr><tr><td>Instagram Reel, Story, TikTok, YouTube Short</td><td>9:16</td><td>1080 × 1920</td></tr><tr><td>Instagram portrait post</td><td>4:5</td><td>1080 × 1350</td></tr><tr><td>Square post</td><td>1:1</td><td>1080 × 1080</td></tr><tr><td>YouTube, widescreen</td><td>16:9</td><td>1920 × 1080</td></tr><tr><td>X (Twitter)</td><td>16:9</td><td>1600 × 900</td></tr><tr><td>LinkedIn feed</td><td>1.91:1</td><td>1200 × 627</td></tr><tr><td>Pinterest</td><td>2:3</td><td>1000 × 1500</td></tr><tr><td>Website hero</td><td>21:9</td><td>2100 × 900</td></tr></table><p>Turn on the <strong>safe zone</strong> button under the preview to see the top and bottom areas that apps cover with their own interface. Keep titles inside the clear middle.</p>
<h2 id="motion">Motion</h2><p><strong>Speed</strong> sets how fast you travel (and so the video length). <strong>Distance between photos</strong> spaces them out. <strong>Curviness</strong> bends the path. <strong>Camera height</strong> and <strong>tilt</strong> change the viewing angle.</p>
<h2 id="export">Export and post</h2><ol><li>Choose 1, 2 or 3 loops, 30 or 60 fps and a quality (full size is best).</li><li>Optional: add a music file. It is mixed into the video and loops with it.</li><li>Tap <strong>Export video</strong>. It records in real time, so a 20 second video takes about 20 seconds. Keep the tab open.</li><li>Download. Chrome, Edge and Safari 16+ save <strong>MP4</strong>. Firefox saves WebM, which you can convert free with HandBrake or CloudConvert before posting to Instagram.</li></ol><p>You can also download a single frame as PNG, save the whole project as a file and open it later, or copy a <em>style link</em> that restores your settings (photos are not included).</p>
<h2 id="embed">Embed on your website</h2><p>Style your journey in the Studio, open <strong>Export</strong> and tap <strong>Copy embed code</strong>. Replace the placeholder photo links with your own images (they must allow cross-origin loading, which images on your own site do).</p><pre>&lt;script src="{ORIGIN}/assets/wayreel.js" async&gt;&lt;/script&gt;
&lt;canvas data-wayreel='{{"scene":"ocean","photos":[{{"src":"/img/a.jpg","title":"Day one"}}]}}'
  width="1080" height="1920" style="width:100%;height:auto"&gt;&lt;/canvas&gt;</pre><p>It plays when it scrolls into view and pauses off-screen.</p>
<h3>JavaScript API</h3><pre>const w = Wayreel.create(canvas, {{ scene: 'space', photos: [...] }});
w.set({{ fade: false }});   // change any option
w.play(); w.pause(); w.seek(2.5);
w.duration;               // seconds
w.render(t);              // draw the frame at time t
w.scale(0.5);             // render resolution multiplier</pre>
<h3>Options</h3><div style="overflow:auto"><table class="table"><tr><th>Key</th><th>Values</th><th>Default</th><th>What it does</th></tr>{rows}</table></div>
<h2 id="tips">Tips for a great result</h2><ul><li>6 to 10 photos is the sweet spot. Under 15 seconds keeps people watching.</li><li>Keep callouts to 1 to 3 words. Use the small line for a date or place.</li><li>Use one accent colour and keep text contrast high.</li><li>Mix portrait and landscape photos for rhythm.</li><li>Vertical video? Keep titles out of the top 14% and bottom 20%.</li></ul>
<h2 id="trouble">Troubleshooting</h2><dl class="kv"><dt>Export button says the browser cannot record</dt><dd>Use Chrome, Edge, Safari 16+ or Firefox on a computer.</dd><dt>A photo from a link blocks export</dt><dd>Photos from other websites can taint the canvas. Upload the file instead.</dd><dt>Text looks different</dt><dd>Wait a moment for fonts to load, or pick a different font in Style.</dd><dt>Video is slow to export on my phone</dt><dd>Choose 75% or 50% quality, or export from a computer.</dd><dt>HEIC photos do not load</dt><dd>Export them as JPG first. Most phones can share as JPG.</dd></dl>
<p style="margin-top:40px"><a class="btn pri" href="/studio">Open the Studio</a> <a class="btn" href="/glossary">Glossary</a> <a class="btn" href="/skill">Claude skill</a></p></div></section></main>'''
    page('/guide', 'Wayreel guide: make a photo journey video, step by step', 'Learn how to make a Wayreel: add photos, pick a scene, soft fade or hard cut, Instagram sizes, export MP4, embed on your website and use the JavaScript API.', body)

# ----------------------------------------------------------------------------------- glossary
TERMS = [('Journey', 'The whole video. The camera travels along a path and passes your photos one by one.'), ('Scene', 'The world the journey happens in: Road, Ocean, Flight, Clouds, Space or Planet.'), ('Path', 'The curved line the camera follows. Curviness sets how much it bends.'), ('Signpost (post)', 'The post a photo stands on. Choose none, one post or two posts.'), ('Photo frame', 'A photo with its rounding, shadow and optional white border.'), ('Endless loop', 'A reel that repeats seamlessly: the last frame flows into the first, so it has no start or end.'), ('Caption', 'The text shown for a photo: a title and an optional small line. By default it sits at the bottom and follows the photo you are passing.'), ('Sign plate', 'A caption style: a coloured board attached under the photo.'), ('Bubble', 'A caption style: a speech bubble that pops in as the photo gets close.'), ('Hard cut', 'Edges mode (the default) where everything stays crisp until it leaves the frame.'), ('Soft fade', 'Edges mode where the distance and frame edges melt into the background.'), ('Palette', 'A suggested set of five colours: background, surface, accent, text and posts.'), ('Surface', 'The ground of a scene: road, water or cloud top.'), ('Frame size', 'The width and height of the exported video in pixels.'), ('Safe zone', 'The top and bottom parts of vertical video that apps cover with their own buttons and captions.'), ('Layout', 'Where photos stand relative to the path: zig-zag, left, right or centre.'), ('Project file', 'A .wayreel.json file with your settings and photos so you can continue later.'), ('Style link', 'A web address that restores your settings (not your photos) in the Studio.'), ('Embed', 'A snippet that plays a journey on any web page without a video file.'), ('Skill', 'A file that teaches Claude how to use Wayreel and plan journeys for you.'), ('Wayreel engine', 'The small JavaScript library (wayreel.js) that draws every frame.')]
def glossary():
    dl = ''.join(f'<dt>{t}</dt><dd>{d}</dd>' for t, d in TERMS)
    ld_g = {"@context": "https://schema.org", "@type": "DefinedTermSet", "name": "Wayreel glossary", "hasDefinedTerm": [{"@type": "DefinedTerm", "name": t, "description": d} for t, d in TERMS]}
    body = f'<main><section style="padding-top:56px"><div class="wrap prose"><span class="kick">Glossary</span><h1>Wayreel terms</h1><p>The words used in the Studio, the guide and the Claude skill.</p><dl class="kv" style="margin-top:28px">{dl}</dl><p style="margin-top:36px"><a class="btn pri" href="/studio">Open the Studio</a> <a class="btn" href="/guide">Read the guide</a></p></div></section></main>'
    page('/glossary', 'Wayreel glossary: journey, scene, callout, soft fade and more', 'Plain-language definitions of the terms used in Wayreel: journey, scene, path, signpost, callout, soft fade, hard cut, safe zone, embed and skill.', body, ld(ld_g))

# ----------------------------------------------------------------------------------- skill page
def skill():
    esc = html.escape(SKILL)
    body = f'''<main><section style="padding-top:56px"><div class="wrap prose"><span class="kick">Claude skill</span><h1>The Wayreel skill for Claude</h1><p>A skill is a small folder with a <code>SKILL.md</code> file that teaches Claude how to do something well. This one teaches Claude how Wayreel works: the scenes, the options, good colours and callout writing, and how to hand you a ready-made Studio link or embed code.</p>
<p style="display:flex;flex-wrap:wrap;gap:10px;margin:24px 0"><a class="btn pri" href="/wayreel-skill.zip" download>Download wayreel-skill.zip</a><a class="btn" href="/skill/SKILL.md" download>Download SKILL.md</a><button class="btn" id="cp">Copy SKILL.md</button></p>
<h2>Add it to Claude</h2><ul><li><strong>Claude Code:</strong> unzip into <code>~/.claude/skills/wayreel/</code> (or <code>.claude/skills/wayreel/</code> inside a project).</li><li><strong>Claude app or claude.ai:</strong> in Settings, open the Skills (Capabilities) area and upload <code>wayreel-skill.zip</code> if your plan allows custom skills.</li><li><strong>Any other AI or tool:</strong> paste the text below into its instructions, or point it to <a href="/llms.txt">llms.txt</a>.</li></ul>
<h2>What to ask</h2><ul><li>“Make a Wayreel for my Goa trip: 8 photos, ocean scene, Instagram Reel.”</li><li>“Write short callouts for these 6 project photos and give me the Studio link.”</li><li>“Give me the embed code for a space-themed journey on my portfolio site.”</li></ul>
<h2>The skill file</h2><pre id="sk" style="max-height:520px">{esc}</pre><p style="margin-top:30px"><a class="btn pri" href="/studio">Open the Studio</a> <a class="btn" href="/glossary">Glossary</a></p></div></section></main>
<script>document.getElementById('cp').addEventListener('click',function(){{var t=document.getElementById('sk').textContent,b=this;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){{b.textContent='Copied'}}).catch(function(){{var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove();b.textContent='Copied'}});setTimeout(function(){{b.textContent='Copy SKILL.md'}},2000)}})</script>'''
    page('/skill', 'Wayreel skill for Claude: plan photo journey videos with AI', 'Download the free Wayreel skill. It teaches Claude the scenes, options and best practice so it can plan callouts, pick colours and give you a ready Studio link or embed code.', body)
    os.makedirs(os.path.join(ROOT, 'skill'), exist_ok=True)
    open(os.path.join(ROOT, 'skill', 'SKILL.md'), 'w').write(SKILL)
    import zipfile
    with zipfile.ZipFile(os.path.join(ROOT, 'wayreel-skill.zip'), 'w', zipfile.ZIP_DEFLATED) as z:
        z.writestr('wayreel/SKILL.md', SKILL)

# ----------------------------------------------------------------------------------- 404 + misc
def misc():
    d = os.path.join(ROOT, '404.html')
    out = head('Page not found | Wayreel', 'This page does not exist.', '/404', '<meta name="robots" content="noindex">') + NAV + '<main><section style="padding:120px 0"><div class="wrap" style="text-align:center"><h1 style="font-size:clamp(40px,7vw,88px)">Lost on the road</h1><p style="color:var(--ink2);font-size:18px;margin:16px 0 28px">That page is not on the route.</p><a class="btn pri" href="/">Back to Wayreel</a> <a class="btn" href="/studio">Open the Studio</a></div></section></main>' + FOOT + '</body></html>'
    open(d, 'w').write(re.sub(r'>\s+<', '><', out))
    urls = ['/', '/studio', '/guide', '/glossary', '/skill']
    open(os.path.join(ROOT, 'sitemap.xml'), 'w').write('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + ''.join(f'<url><loc>{ORIGIN}{u}</loc><changefreq>monthly</changefreq><priority>{"1.0" if u=="/" else "0.8"}</priority></url>' for u in urls) + '</urlset>')
    open(os.path.join(ROOT, 'robots.txt'), 'w').write(f'User-agent: *\nAllow: /\n\nSitemap: {ORIGIN}/sitemap.xml\n')
    open(os.path.join(ROOT, 'llms.txt'), 'w').write(f'''# Wayreel

> Wayreel turns photos into a "journey" video: photos stand beside a soft winding road, ocean route, flight path, clouds, planet or space, in a seamless endless loop. Free, private, runs in the browser. Export MP4/WebM for Instagram, LinkedIn, YouTube, X or embed on a website.

- Studio (editor): {ORIGIN}/studio
- Guide: {ORIGIN}/guide
- Glossary: {ORIGIN}/glossary
- Claude skill (SKILL.md): {ORIGIN}/skill/SKILL.md
- Engine for embeds and API: {ORIGIN}/assets/wayreel.js

## Facts
- Scenes: road, ocean, flight, clouds, space, planet.
- Every reel is a seamless endless loop. Edges: hard cut (default) or soft fade. Captions: bottom caption (default), sign plate, bubble or off. No watermark. Frame sizes: Reel 1080x1920, 4:5 1080x1350, square 1080x1080, 16:9 1920x1080, custom up to 4096 px.
- Photos never leave the device. No account.
- Style link format: {ORIGIN}/studio#cfg=<base64url JSON of the config>. Full config keys are in the SKILL.md.
''')
    json.dump({"name": "Wayreel", "short_name": "Wayreel", "description": "Turn photos into a journey video.", "start_url": "/studio", "scope": "/", "display": "standalone", "background_color": "#F7F9FC", "theme_color": "#F7F9FC", "icons": [{"src": "/icon-192.png", "sizes": "192x192", "type": "image/png"}, {"src": "/icon-512.png", "sizes": "512x512", "type": "image/png"}]}, open(os.path.join(ROOT, 'manifest.webmanifest'), 'w'), separators=(',', ':'))
    json.dump({"cleanUrls": True, "trailingSlash": False, "headers": [
        {"source": "/(.*)", "headers": [{"key": "X-Content-Type-Options", "value": "nosniff"}, {"key": "Referrer-Policy", "value": "strict-origin-when-cross-origin"}, {"key": "X-Frame-Options", "value": "SAMEORIGIN"}]},
        {"source": "/assets/(.*)", "headers": [{"key": "Cache-Control", "value": "public, max-age=3600, stale-while-revalidate=86400"}, {"key": "Access-Control-Allow-Origin", "value": "*"}]},
        {"source": "/(favicon.svg|favicon.ico|apple-touch-icon.png|icon-192.png|icon-512.png|og.jpg)", "headers": [{"key": "Cache-Control", "value": "public, max-age=604800"}]}]},
        open(os.path.join(ROOT, 'vercel.json'), 'w'), separators=(',', ':'))

if __name__ == '__main__':
    landing(); guide(); glossary(); skill(); misc(); print('built for', ORIGIN)
