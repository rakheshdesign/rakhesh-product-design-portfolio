/*! Wayreel engine v1.0 — turn photos into a journey. Plain canvas, no dependencies.
 *  Usage:  const w = Wayreel.create(canvas, {scene:'road', photos:[{src:'a.jpg', title:'Hello'}]});  w.play();
 *  Docs:   /guide  ·  Glossary: /glossary  ·  Skill: /skill
 */
(function (g) {
  'use strict';
  var TAU = Math.PI * 2;
  var clamp = function (x, a, b) { return Math.max(a, Math.min(b, x)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var sstep = function (a, b, x) { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  function hex2rgb(h) { h = String(h || '#000').replace('#', ''); if (h.length === 3) h = h.split('').map(function (c) { return c + c; }).join(''); var n = parseInt(h, 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function rgba(h, a) { var c = hex2rgb(h); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  function mix(a, b, t) { var A = hex2rgb(a), B = hex2rgb(b); return '#' + A.map(function (v, i) { return Math.round(lerp(v, B[i], t)).toString(16).padStart(2, '0'); }).join(''); }
  function lum(h) { var c = hex2rgb(h); return (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255; }
  function onColor(h) { return lum(h) > 0.58 ? '#10131A' : '#FFFFFF'; }
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function rr(ctx, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2)); ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  /* ------------------------------------------------------------------ scenes */
  // pal: [name, bg, ground, accent, text, pole]
  var SCENES = {
    road: {
      name: 'Road', blurb: 'The winding S-road. Photos stand on signposts along the drive.',
      A: 0.44, P: 54, roadW: 4.4, camH: 2.5, back: 7.5, horizon: 0.4, far: 58, poleY: 1.5,
      pal: [
        ['Daylight', '#F7F9FC', '#5B6879', '#0F7A4D', '#101318', '#2B3340'],
        ['Night drive', '#07090D', '#1A212C', '#66F5B2', '#F5F7FA', '#A9B4C3'],
        ['Sunset', '#FFE9DC', '#6B4A5C', '#FF6B4A', '#2A1A24', '#3A2530'],
        ['Mint', '#E6FBF3', '#2E5E52', '#00B37E', '#0D2A22', '#1E433A'],
        ['Violet', '#EEEBFF', '#4B4A7A', '#6C5CFF', '#1B1740', '#2A2760']
      ]
    },
    ocean: {
      name: 'Ocean', blurb: 'Sail a bright sea. Photos float on buoys above a foam wake.',
      A: 0.38, P: 58, roadW: 2.8, camH: 2.3, back: 7, horizon: 0.43, far: 60, poleY: 1.2,
      pal: [
        ['Lagoon', '#D9F1FF', '#1B7FB5', '#FF7A59', '#08243A', '#0B3A5C'],
        ['Deep sea', '#0B1E33', '#0E4A73', '#5EEAD4', '#EAF6FF', '#9CCBE8'],
        ['Golden hour', '#FFE2B8', '#2B6F8F', '#FF5A3C', '#2A1608', '#533214'],
        ['Tropical', '#CFFBF0', '#0FA3A3', '#FF4F8B', '#06302E', '#0B5A57']
      ]
    },
    flight: {
      name: 'Flight', blurb: 'Fly through the sky. Photos hang in the air along a contrail.',
      A: 0.5, P: 62, roadW: 0.5, camH: 3.4, back: 8, horizon: 0.46, far: 62, poleY: 2.6,
      pal: [
        ['Blue sky', '#8CC9FF', '#FFFFFF', '#FF6B4A', '#0B2540', '#FFFFFF'],
        ['Golden', '#FFC98A', '#FFF3E0', '#7A3FFF', '#2A1608', '#FFFFFF'],
        ['Twilight', '#2B2A6B', '#8C7BFF', '#FFD166', '#FFFFFF', '#FFFFFF'],
        ['Mono', '#DDE3EA', '#FFFFFF', '#101318', '#101318', '#101318']
      ]
    },
    clouds: {
      name: 'Clouds', blurb: 'A bird’s-eye glide above the cloud tops.',
      A: 0.4, P: 60, roadW: 0.5, camH: 9, back: 9, horizon: 0.26, far: 66, poleY: 1.5,
      pal: [
        ['Cloud nine', '#6DB8FF', '#FFFFFF', '#FF7A59', '#0B2540', '#FFFFFF'],
        ['Pastel', '#FBD3E9', '#FFFFFF', '#7A5CFF', '#35163A', '#FFFFFF'],
        ['Dusk', '#3A2F6B', '#FFB4A2', '#FFE66D', '#FFFFFF', '#FFFFFF'],
        ['Overcast', '#B8C4D2', '#F4F7FA', '#101318', '#101318', '#101318']
      ]
    },
    space: {
      name: 'Space', blurb: 'Warp through a starfield. Photos drift along a light trail.',
      A: 0.46, P: 54, roadW: 0.4, camH: 1.6, back: 7, horizon: 0.5, far: 66, poleY: 1.9,
      pal: [
        ['Deep space', '#05060F', '#6C5CFF', '#5EEAD4', '#F2F5FF', '#AFA8FF'],
        ['Nebula', '#14061F', '#FF4F8B', '#FFD166', '#FFF1F7', '#FF9CC4'],
        ['Aurora', '#04141A', '#00E0A4', '#7CF5FF', '#EAFFF8', '#7CF5D0'],
        ['Mono', '#0A0A0A', '#FFFFFF', '#FFFFFF', '#FFFFFF', '#CCCCCC']
      ]
    },
    planet: {
      name: 'Planet', blurb: 'Orbit a globe. Photos stand on the surface along your route.',
      A: 0, P: 1, roadW: 0, camH: 0, back: 0, horizon: 0.5, far: 1, poleY: 0.35,
      pal: [
        ['Earth', '#07101F', '#2F7BFF', '#5EEAD4', '#F2F7FF', '#BFD3FF'],
        ['Day', '#EAF3FF', '#2F7BFF', '#FF6B4A', '#0B2540', '#1B4A93'],
        ['Mars', '#1A0B08', '#D9603A', '#FFD166', '#FFF1E8', '#FFB89A'],
        ['Mint', '#E6FBF3', '#00A878', '#101318', '#0D2A22', '#0A6F52']
      ]
    }
  };

  var DEFAULTS = {
    scene: 'road', w: 1080, h: 1920,
    photos: [],
    colors: null,                 // {bg, ground, accent, text, pole}; null = scene palette 0
    radius: 14,                   // photo corner radius, % of short side (0-50)
    photoSize: 1,                 // 0.6 - 1.6
    matte: 0,                     // white border around photo, % (0-8)
    shadow: true,
    poles: 'single',              // none | single | twin
    labels: 'plate',              // plate | bubble | off
    layout: 'alternate',          // alternate | left | right | center
    fade: true,                   // soft fade vs hard cut
    fadeStrength: 0.7,            // 0-1
    speed: 1, curve: 1, camHeight: 1, tilt: 0.5, spacing: 11,
    font: 'Space Grotesk',
    title: '', subtitle: '', titlePos: 'top',
    brand: true, loop: true, safe: false
  };

  /* ------------------------------------------------------------------ helpers */
  var prepCache = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  function prep(img) {                    // downscale big photos once, keep memory sane
    if (!img) return null;
    var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
    if (!w || !h) return null;
    if (Math.max(w, h) <= 1400) return img;
    if (prepCache && prepCache.has(img)) return prepCache.get(img);
    var k = 1400 / Math.max(w, h), c = document.createElement('canvas');
    c.width = Math.round(w * k); c.height = Math.round(h * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    if (prepCache) prepCache.set(img, c);
    return c;
  }
  function loadImage(src) {
    return new Promise(function (res, rej) {
      var im = new Image(); if (/^https?:/i.test(src)) im.crossOrigin = 'anonymous';
      im.onload = function () { res(im); }; im.onerror = function () { rej(new Error('Image failed to load: ' + src)); }; im.src = src;
    });
  }
  function wrap(ctx, text, maxW, maxLines) {
    var words = String(text || '').split(/\s+/).filter(Boolean), lines = [], cur = '';
    for (var i = 0; i < words.length; i++) {
      var t = cur ? cur + ' ' + words[i] : words[i];
      if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = words[i]; } else cur = t;
    }
    if (cur) lines.push(cur);
    if (lines.length > maxLines) { lines = lines.slice(0, maxLines); var l = lines[maxLines - 1]; while (l.length > 1 && ctx.measureText(l + '…').width > maxW) l = l.slice(0, -1); lines[maxLines - 1] = l + '…'; }
    return lines;
  }

  /* --------------------------------------------------------------- sample art */
  var SAMPLE_PAL = [['#FFB38A', '#FF6B4A', '#6C5CFF'], ['#9CE8D0', '#00B37E', '#0B3A5C'], ['#FFE08A', '#FF9F1C', '#C2185B'], ['#A9C7FF', '#3D6BFF', '#0B1E4D'], ['#F7B6E1', '#C65BCF', '#2A1458'], ['#C9F2A8', '#4CAF50', '#16442B']];
  function sample(i, landscape) {
    var W = landscape ? 1000 : 800, H = landscape ? 760 : 1000, c = document.createElement('canvas'); c.width = W; c.height = H;
    var x = c.getContext('2d'), p = SAMPLE_PAL[i % SAMPLE_PAL.length], r = rng(i * 97 + 11);
    var gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, p[0]); gr.addColorStop(1, mix(p[0], '#ffffff', 0.55)); x.fillStyle = gr; x.fillRect(0, 0, W, H);
    x.fillStyle = rgba('#ffffff', 0.9); x.beginPath(); x.arc(W * (0.25 + r() * 0.5), H * (0.22 + r() * 0.1), W * 0.1, 0, TAU); x.fill();
    for (var k = 0; k < 3; k++) {
      x.fillStyle = mix(p[1], p[2], k / 3); x.beginPath(); x.moveTo(0, H);
      var base = H * (0.55 + k * 0.12), amp = H * 0.09;
      for (var u = 0; u <= W; u += 20) x.lineTo(u, base + Math.sin(u / W * (3 + k) + r() * 6) * amp + Math.sin(u / 47 + k) * 6);
      x.lineTo(W, H); x.closePath(); x.fill();
    }
    x.fillStyle = rgba('#ffffff', 0.92); x.font = '700 ' + Math.round(W * 0.12) + 'px "Space Grotesk",system-ui,sans-serif'; x.textAlign = 'left'; x.fillText(String(i + 1).padStart(2, '0'), W * 0.07, H * 0.92);
    return c;
  }
  var SAMPLE_TEXT = [['Golden hour', 'Day one'], ['Hidden bay', 'Day two'], ['City lights', 'Day three'], ['Mountain pass', 'Day four'], ['Quiet morning', 'Day five'], ['Homeward', 'Day six']];

  /* ------------------------------------------------------------------ engine */
  function create(canvas, userCfg) {
    var ctx = canvas.getContext('2d');
    var cfg = Object.assign({}, DEFAULTS), items = [], cache = {}, pxs = 1;
    var listeners = {}, raf = 0, playing = false, t0 = 0, tOff = 0, curT = 0;
    var api = {
      canvas: canvas, get cfg() { return cfg; }, get duration() { return duration(); }, get time() { return curT; }, get playing() { return playing; },
      set: set, render: render, scale: function (v) { if (v === undefined) return pxs; pxs = clamp(v, 0.1, 4); resize(cfg.w, cfg.h); return api; }, play: play, pause: pause, seek: seek, toggle: function () { playing ? pause() : play(); },
      on: function (n, f) { (listeners[n] = listeners[n] || []).push(f); }, resize: resize, scenes: SCENES, destroy: function () { pause(); }
    };
    function emit(n, a) { (listeners[n] || []).forEach(function (f) { f(a); }); }
    function sc() { return SCENES[cfg.scene] || SCENES.road; }
    function col() { var p = sc().pal[0], d = { bg: p[1], ground: p[2], accent: p[3], text: p[4], pole: p[5] }; return Object.assign(d, cfg.colors || {}); }

    function set(patch) {
      var sceneChanged = patch.scene && patch.scene !== cfg.scene, photosChanged = !!patch.photos;
      Object.assign(cfg, patch);
      if (patch.w || patch.h) resize(cfg.w, cfg.h);
      if (photosChanged) syncPhotos();
      if (sceneChanged) cache = {};
      cache.path = null; render(curT); emit('change', cfg); return api;
    }
    function resize(w, h) {
      cfg.w = Math.round(clamp(w, 160, 4096)); cfg.h = Math.round(clamp(h, 160, 4096));
      canvas.width = Math.round(cfg.w * pxs); canvas.height = Math.round(cfg.h * pxs); render(curT);
    }
    function syncPhotos() {
      items = (cfg.photos || []).map(function (p, i) {
        var o = { p: p, img: null, ar: 0.8 };
        if (p.img) { o.img = prep(p.img); }
        else if (p.src) { loadImage(p.src).then(function (im) { o.img = prep(im); o.ar = (im.naturalWidth || im.width) / (im.naturalHeight || im.height); render(curT); }).catch(function (e) { emit('error', e); }); }
        if (o.img) o.ar = (o.img.naturalWidth || o.img.width) / (o.img.naturalHeight || o.img.height);
        return o;
      });
    }

    /* ---- path: heading theta(s) = A sin(2 pi s / P); integrate for x,z */
    function path() {
      if (cache.path) return cache.path;
      var S = sc(), A = S.A * cfg.curve, P = S.P, step = 0.25, s0 = -60, n = Math.ceil((items.length * cfg.spacing + 260) / step);
      var xs = new Float32Array(n), zs = new Float32Array(n), th = new Float32Array(n), x = 0, z = 0;
      for (var i = 0; i < n; i++) { var s = s0 + i * step; th[i] = A * Math.sin(TAU * s / P); xs[i] = x; zs[i] = z; x += Math.sin(th[i]) * step; z += Math.cos(th[i]) * step; }
      var i0 = Math.round(-s0 / step), ox = xs[i0], oz = zs[i0];
      for (var j = 0; j < n; j++) { xs[j] -= ox; zs[j] -= oz; }
      var p = { s0: s0, step: step, n: n, xs: xs, zs: zs, th: th, at: function (s) { var f = clamp((s - s0) / step, 0, n - 1.001), k = f | 0, u = f - k; return { x: lerp(xs[k], xs[k + 1], u), z: lerp(zs[k], zs[k + 1], u), th: lerp(th[k], th[k + 1], u) }; } };
      return cache.path = p;
    }
    function range() {
      var S = sc(), n = Math.max(items.length, 1), first = 6, last = first + (n - 1) * cfg.spacing;
      if (cfg.scene === 'planet') return { a: 0, b: 1, first: 0, last: 1 };
      return { a: first - S.far * 0.9, b: last + 7, first: first, last: last };
    }
    function unitsPerSec() { return cfg.scene === 'planet' ? 1 : 6.2 * cfg.speed; }
    function duration() {
      var r = range(); if (cfg.scene === 'planet') return clamp(items.length * 2.6 / cfg.speed + 3, 6, 120);
      return Math.max(4, (r.b - r.a) / unitsPerSec());
    }

    /* ---- drawing */
    var C, F, HY, camX, camZ, camY, camTh;
    function P3(x, y, z) {
      var dx = x - camX, dz = z - camZ, s = Math.sin(camTh), c = Math.cos(camTh);
      var xc = dx * c - dz * s, zc = dx * s + dz * c;
      if (zc < 0.35) return null;
      var k = F / zc; return { x: cfg.w / 2 + xc * k, y: HY - (y - camY) * k, z: zc, k: k };
    }
    function quad(ctx, TL, TR, BL, W, H) { ctx.setTransform((TR.x - TL.x) / W * pxs, (TR.y - TL.y) / W * pxs, (BL.x - TL.x) / H * pxs, (BL.y - TL.y) / H * pxs, TL.x * pxs, TL.y * pxs); }

    function render(t) {
      curT = t = t || 0;
      var W = cfg.w, H = cfg.h; C = col();
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.setTransform(pxs, 0, 0, pxs, 0, 0);
      var S = sc(), dur = duration();
      if (cfg.scene === 'planet') { drawPlanet(t, dur); }
      else {
        var r = range(), pr = clamp(t / dur, 0, 1), sCam = lerp(r.a, r.b, pr), pa = path();
        F = 1.05 * Math.min(W, 0.9 * H);
        var tilt = lerp(-0.07, 0.08, cfg.tilt); HY = H * (S.horizon + tilt);
        var back = S.back, cp = pa.at(sCam - back), look = pa.at(sCam + 4);
        camX = cp.x; camZ = cp.z; camTh = look.th * 0.9 + cp.th * 0.1; camY = S.camH * cfg.camHeight;
        var roll = (cfg.scene === 'flight') ? -(pa.at(sCam + 6).th - pa.at(sCam - 2).th) * 1.6 + Math.sin(t * 1.3) * 0.006 : 0;
        ctx.fillStyle = mix(C.bg, '#ffffff', 0.3); ctx.fillRect(0, 0, W, H);
        ctx.save();
        if (roll) { ctx.translate(W / 2, H / 2); ctx.rotate(roll); ctx.scale(1.3, 1.3); ctx.translate(-W / 2, -H / 2); }
        var st = { t: t, sCam: sCam, pa: pa, S: S, r: r };
        BG[cfg.scene](st);
        drawItems(st);
        ctx.restore();
        if (cfg.fade) drawFade(st); else if (cfg.scene === 'road' || cfg.scene === 'ocean') { /* hard cut: nothing */ }
        if (cfg.scene === 'flight') drawPlane(t);
      }
      drawOverlay(t, dur);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    }

    /* backgrounds ------------------------------------------------------- */
    function sky(top, bot, hy) { var g = ctx.createLinearGradient(0, 0, 0, hy); g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(-W() * 0.2, -H() * 0.2, W() * 1.4, hy + H() * 0.2); }
    function W() { return cfg.w; } function H() { return cfg.h; }
    function ribbon(pa, s1, s2, step, hw, y, fill, stroke, dash, wob) {
      // strips far -> near
      var k = 0;
      for (var s = s2; s > s1; s -= step, k++) {
        var a = pa.at(s), b = pa.at(s - step);
        var al = Math.cos(a.th), bl = Math.cos(b.th), as = Math.sin(a.th), bs = Math.sin(b.th);
        var w1 = hw, w2 = hw;
        var p1 = P3(a.x - al * w1, y, a.z + as * w1), p2 = P3(a.x + al * w1, y, a.z - as * w1), p3 = P3(b.x + bl * w2, y, b.z - bs * w2), p4 = P3(b.x - bl * w2, y, b.z + bs * w2);
        if (!p1 || !p2 || !p3 || !p4) continue;
        ctx.fillStyle = fill; ctx.strokeStyle = fill; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.lineTo(p3.x, p3.y); ctx.lineTo(p4.x, p4.y); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    }
    function roadEdgeAndDash(st, hw, edgeCol, dashCol, phase) {
      var pa = st.pa, s1 = st.sCam - st.S.back + 0.8, s2 = st.sCam + st.S.far, ds = 0.5;
      // kerbs
      [-1, 1].forEach(function (sd) {
        ctx.beginPath(); var first = true;
        for (var s = s1; s < s2; s += ds) { var a = pa.at(s), p = P3(a.x + Math.cos(a.th) * hw * sd, 0, a.z - Math.sin(a.th) * hw * sd); if (!p) continue; if (first) { ctx.moveTo(p.x, p.y); first = false; } else ctx.lineTo(p.x, p.y); }
        ctx.strokeStyle = edgeCol; ctx.lineWidth = Math.max(1.5, F * 0.0032); ctx.lineJoin = 'round'; ctx.stroke();
      });
      // dashed centre line
      var dl = 2.2, gap = 2.2, off = phase % (dl + gap);
      for (var s = s2; s > s1 - dl; s -= (dl + gap)) {
        var sa = s - off, sb = sa - dl; if (sa < s1) continue; var pts = [];
        for (var q = sa; q >= sb; q -= 0.55) { var a = pa.at(q), p = P3(a.x, 0, a.z); if (p) pts.push(p); }
        if (pts.length < 2) continue; ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
        ctx.strokeStyle = dashCol; ctx.lineWidth = Math.max(1, pts[pts.length - 1].k * 0.11); ctx.lineCap = 'butt'; ctx.stroke();
      }
    }

    var BG = {
      road: function (st) {
        var plane = mix(C.bg, C.ground, 0.14), hy = HY;
        ctx.fillStyle = C.bg; ctx.fillRect(-W() * .2, -H() * .2, W() * 1.4, H() * 1.4);
        ctx.fillStyle = plane; ctx.fillRect(-W() * .2, hy, W() * 1.4, H() * 1.2);
        // land texture: faint verges
        var rw = sc().roadW / 2;
        ribbon(st.pa, st.sCam - st.S.back + 0.4, st.sCam + st.S.far, 1.1, rw + 1.3, 0, mix(plane, C.ground, 0.16));
        ribbon(st.pa, st.sCam - st.S.back + 0.4, st.sCam + st.S.far, 1.1, rw, 0, C.ground);
        roadEdgeAndDash(st, rw - 0.25, rgba(C.accent, 0.95), rgba(mix(C.ground, '#ffffff', 0.7), 0.85), st.t * unitsPerSec());
      },
      ocean: function (st) {
        var hy = HY; sky(C.bg, mix(C.bg, '#ffffff', 0.5), hy);
        // sun
        ctx.fillStyle = rgba('#ffffff', 0.55); ctx.beginPath(); ctx.arc(W() * 0.7, hy - H() * 0.09, W() * 0.07, 0, TAU); ctx.fill();
        var sea = ctx.createLinearGradient(0, hy, 0, H()); sea.addColorStop(0, mix(C.ground, '#ffffff', 0.35)); sea.addColorStop(1, mix(C.ground, '#000000', 0.25));
        ctx.fillStyle = sea; ctx.fillRect(-W() * .2, hy, W() * 1.4, H() * 1.2);
        // waves: rows in perspective
        var ph = (st.t * unitsPerSec() * 0.35) % 1.4;
        for (var k = 1; k < 46; k++) {
          var z = 2.6 + Math.pow(k, 1.55) * 0.55 - ph * (k * 0.12); if (z < 1.2) continue;
          var y = hy + F * camY / z; if (y > H() + 20) continue;
          var amp = F / z * 0.05, len = F / z * 1.4; ctx.beginPath();
          for (var x = -len; x < W() + len; x += len * 0.5) { var yy = y + Math.sin(x / len * 3 + k * 1.7 + st.t * 1.4) * amp * 0.5; if (x === -len) ctx.moveTo(x, yy); else ctx.quadraticCurveTo(x - len * 0.25, yy - amp, x, yy); }
          ctx.strokeStyle = rgba('#ffffff', 0.12 + 0.16 * (1 - k / 46)); ctx.lineWidth = Math.max(1, F / z * 0.012); ctx.stroke();
        }
        // wake
        ribbon(st.pa, st.sCam - st.S.back + 0.4, st.sCam + st.S.far * 0.9, 1.1, 0.55, 0, rgba('#ffffff', 0.16));
        ribbon(st.pa, st.sCam - st.S.back + 0.4, st.sCam + st.S.far * 0.9, 1.1, 0.2, 0, rgba('#ffffff', 0.3));
      },
      flight: function (st) {
        var hy = HY; sky(C.bg, mix(C.bg, '#ffffff', 0.55), hy + H() * 0.04);
        var plane = mix(C.bg, C.ground, 0.35); ctx.fillStyle = mix(C.bg, '#ffffff', 0.55); ctx.fillRect(-W() * .2, hy, W() * 1.4, H() * 1.2);
        var g = ctx.createLinearGradient(0, hy, 0, H()); g.addColorStop(0, mix(C.bg, '#ffffff', 0.55)); g.addColorStop(1, mix(C.bg, '#000000', 0.12)); ctx.fillStyle = g; ctx.fillRect(-W() * .2, hy, W() * 1.4, H() * 1.2);
        cloudField(st, 150, -9, 0.5, 40, 0.95, 11, C.ground);
        // contrail dots
        dotTrail(st, 1.5, C.pole, 0.55);
      },
      clouds: function (st) {
        var hy = HY; sky(C.bg, mix(C.bg, '#ffffff', 0.55), hy);
        var g = ctx.createLinearGradient(0, hy, 0, H()); g.addColorStop(0, mix(C.ground, C.bg, 0.2)); g.addColorStop(1, C.ground); ctx.fillStyle = g; ctx.fillRect(-W() * .2, hy, W() * 1.4, H() * 1.2);
        cloudField(st, 240, -1.5, 0.2, 45, 1, 8, C.ground, true);
        dotTrail(st, 1.4, C.accent, 0.7);
      },
      space: function (st) {
        ctx.fillStyle = C.bg; ctx.fillRect(-W() * .2, -H() * .2, W() * 1.4, H() * 1.4);
        var off = -camTh * F * 0.6, blobs = [[0.2, 0.3, 0.55, C.ground, 0.28], [0.85, 0.65, 0.5, C.accent, 0.16], [0.5, 0.85, 0.6, mix(C.ground, C.accent, 0.5), 0.2]];
        blobs.forEach(function (b) { var x = b[0] * W() + off * (0.4 + b[0]), y = b[1] * H(), r = b[2] * Math.max(W(), H()) * 0.6, gr = ctx.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(b[3], b[4])); gr.addColorStop(1, rgba(b[3], 0)); ctx.fillStyle = gr; ctx.fillRect(0, 0, W(), H()); });
        // planets
        [[-0.55, 0.32, 0.20, C.ground], [0.7, -0.12, 0.09, C.accent]].forEach(function (pl) {
          var x = W() * (0.5 + pl[0]) + off * 0.9, y = H() * (0.5 - pl[1] * 0.5 + 0.05), r = Math.min(W(), H()) * pl[2];
          var gr = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r); gr.addColorStop(0, mix(pl[3], '#ffffff', 0.45)); gr.addColorStop(1, mix(pl[3], '#000000', 0.55));
          ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
        });
        starField(st); dotTrail(st, 0.9, C.accent, 0.9, true);
      }
    };
    function cloudField(st, n, y0, yv, lat, a, size, color, dense) {
      if (!cache.clouds || cache.clouds.n !== n || cache.clouds.sc !== cfg.scene) {
        var r = rng(7), arr = [], span = items.length * cfg.spacing + 260;
        for (var i = 0; i < n; i++) arr.push({ s: -40 + r() * span, l: (r() * 2 - 1) * lat, y: y0 - r() * 5 * (yv * 4) + (dense ? r() * 2 : 0), z: size * (0.6 + r() * 1.1), k: r() });
        cache.clouds = { n: n, sc: cfg.scene, arr: arr };
      }
      var vis = [];
      cache.clouds.arr.forEach(function (c) {
        if (c.s < st.sCam - st.S.back || c.s > st.sCam + st.S.far * 1.1) return;
        var pp = st.pa.at(c.s), x = pp.x + Math.cos(pp.th) * c.l, z = pp.z - Math.sin(pp.th) * c.l;
        if (Math.abs(c.l) < 3.2 && !dense) return;
        var p = P3(x, c.y, z); if (p) vis.push([p, c]);
      });
      vis.sort(function (a, b) { return b[0].z - a[0].z; });
      vis.forEach(function (v) {
        var p = v[0], c = v[1], r = c.z * p.k * 0.5, al = a * (1 - sstep(st.S.far * 0.6, st.S.far, p.z) * (cfg.fade ? cfg.fadeStrength : 0));
        ctx.fillStyle = rgba(color, 0.88 * al);
        [[0, 0, 1], [-0.7, 0.12, 0.72], [0.75, 0.1, 0.8], [0.2, -0.28, 0.7]].forEach(function (b) { ctx.beginPath(); ctx.ellipse(p.x + b[0] * r, p.y + b[1] * r * 0.4, r * b[2], r * b[2] * 0.42, 0, 0, TAU); ctx.fill(); });
      });
    }
    function dotTrail(st, y, color, alpha, glow) {
      var pa = st.pa, ph = (st.t * unitsPerSec()) % 1.6;
      for (var s = st.sCam + st.S.far; s > st.sCam - st.S.back + 1; s -= 1.6) {
        var q = s - ph, a = pa.at(q), p = P3(a.x, y, a.z); if (!p) continue;
        var al = alpha * (1 - sstep(st.S.far * 0.55, st.S.far, p.z) * (cfg.fade ? cfg.fadeStrength : 0) );
        var r = Math.min(Math.max(1.2, p.k * 0.07), Math.min(cfg.w, cfg.h) * 0.012); ctx.fillStyle = rgba(color, al);
        if (glow) { ctx.fillStyle = rgba(color, al * 0.25); ctx.beginPath(); ctx.arc(p.x, p.y, r * 3, 0, TAU); ctx.fill(); ctx.fillStyle = rgba(color, al); }
        ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fill();
      }
    }
    function starField(st) {
      if (!cache.stars) { var r = rng(3), a = [], span = items.length * cfg.spacing + 260; for (var i = 0; i < 520; i++) a.push({ s: -40 + r() * span, x: (r() * 2 - 1) * 46, y: (r() * 2 - 1) * 26, b: r() }); cache.stars = a; }
      var pa = st.pa, v = unitsPerSec();
      cache.stars.forEach(function (o) {
        if (o.s < st.sCam - st.S.back || o.s > st.sCam + st.S.far) return;
        var pp = pa.at(o.s), x = pp.x + Math.cos(pp.th) * o.x, z = pp.z - Math.sin(pp.th) * o.x;
        var p = P3(x, o.y + camY, z), q = P3(x, o.y + camY, z + 0.5 * Math.cos(camTh)); if (!p) return;
        var al = (0.35 + o.b * 0.65) * (1 - sstep(st.S.far * 0.6, st.S.far, p.z) * (cfg.fade ? cfg.fadeStrength : 0.15));
        ctx.strokeStyle = rgba(C.text, al); ctx.lineWidth = Math.max(0.8, p.k * 0.035 * (0.5 + o.b)); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(p.x, p.y); var ex = q ? q.x : p.x, ey = q ? q.y : p.y; ctx.lineTo(p.x + (ex - p.x) * 0.9, p.y + (ey - p.y) * 0.9); ctx.stroke();
      });
    }

    /* items (photos on posts) ------------------------------------------ */
    function layoutSide(i) { return cfg.layout === 'left' ? -1 : cfg.layout === 'right' ? 1 : cfg.layout === 'center' ? 0 : (i % 2 ? 1 : -1); }
    function drawItems(st) {
      var S = st.S, r = st.r, list = [];
      items.forEach(function (it, i) {
        var s = r.first + i * cfg.spacing, pp = st.pa.at(s), side = layoutSide(i);
        var base = 4.1 * cfg.photoSize, pw = base * Math.sqrt(it.ar), ph = base / Math.sqrt(it.ar);
        pw = Math.min(pw, 6 * cfg.photoSize); ph = pw / it.ar;
        var lat = side * (S.roadW / 2 + (cfg.scene === 'road' ? 0.35 : 0.6) + pw * 0.28); if (cfg.scene !== 'road' && side === 0) lat = 0;
        if (cfg.layout === 'center') lat = 0;
        var cx = pp.x + Math.cos(pp.th) * lat, cz = pp.z - Math.sin(pp.th) * lat;
        var rel = s - st.sCam + S.back; var d = P3(cx, 0, cz);
        list.push({ it: it, i: i, cx: cx, cz: cz, th: pp.th, pw: pw, ph: ph, side: side, zc: d ? d.z : -1, rel: rel });
      });
      list.sort(function (a, b) { return b.zc - a.zc; });
      list.forEach(function (o) { if (o.zc > 0.8 && o.zc < S.far * 1.12) drawItem(o, st); });
    }
    function alphaFor(zc, S) {
      var a = sstep(0.9, 5.2, zc);                                  // passing the camera
      if (cfg.fade) a *= 1 - sstep(S.far * (0.9 - cfg.fadeStrength * 0.45), S.far, zc);
      else a *= zc > S.far ? 0 : 1;
      return a;
    }
    function drawItem(o, st) {
      var S = st.S, it = o.it, C2 = C, al = alphaFor(o.zc, S); if (al <= 0.003) return;
      var K = 100, PWl = o.pw * K, PHl = o.ph * K, y0 = cfg.poles === 'none' ? 0.15 : S.poleY, sinT = Math.sin(o.th), cosT = Math.cos(o.th);
      var rx = cosT, rz = -sinT, hw = o.pw / 2;
      var BLw = [o.cx - rx * hw, y0, o.cz - rz * hw], BRw = [o.cx + rx * hw, y0, o.cz + rz * hw];
      var TLw = [BLw[0], y0 + o.ph, BLw[2]], TRw = [BRw[0], y0 + o.ph, BRw[2]];
      var TL = P3.apply(null, TLw), TR = P3.apply(null, TRw), BL = P3.apply(null, BLw), BR = P3.apply(null, BRw);
      if (!TL || !TR || !BL || !BR) return;
      var base = P3(o.cx, 0, o.cz), sw = Math.hypot(TR.x - TL.x, TR.y - TL.y);
      ctx.save(); ctx.globalAlpha = al;
      // ground shadow
      if (cfg.shadow && base && cfg.scene !== 'space' && cfg.scene !== 'flight') { ctx.fillStyle = 'rgba(0,0,0,' + (cfg.scene === 'clouds' ? 0.12 : 0.2) + ')'; ctx.beginPath(); ctx.ellipse(base.x, base.y, sw * 0.42, sw * 0.07, 0, 0, TAU); ctx.fill(); }
      if (cfg.scene === 'ocean' && base) { ctx.strokeStyle = rgba('#ffffff', 0.55 * al); ctx.lineWidth = Math.max(1, sw * 0.01); [0.22, 0.34].forEach(function (k) { ctx.beginPath(); ctx.ellipse(base.x, base.y, sw * k, sw * k * 0.17, 0, 0, TAU); ctx.stroke(); }); }
      // poles
      if (cfg.poles !== 'none' && base) {
        var pw2 = Math.max(2, sw * 0.022), xs = cfg.poles === 'twin' ? [-0.28, 0.28] : [0];
        ctx.fillStyle = C2.pole; ctx.strokeStyle = C2.pole; ctx.lineCap = 'round';
        if (cfg.scene === 'space' || cfg.scene === 'flight') { ctx.globalAlpha = al * 0.55; }
        xs.forEach(function (u) {
          var bx = o.cx + rx * hw * 2 * u, bz = o.cz + rz * hw * 2 * u, a = P3(bx, 0, bz), b = P3(bx, y0 + 0.15, bz); if (!a || !b) return;
          if (cfg.scene === 'space' || cfg.scene === 'flight') { ctx.setLineDash([sw * 0.03, sw * 0.04]); }
          ctx.lineWidth = pw2; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.setLineDash([]);
          if (cfg.scene !== 'space' && cfg.scene !== 'flight') { ctx.beginPath(); ctx.ellipse(a.x, a.y, pw2 * 2.4, pw2 * 0.8, 0, 0, TAU); ctx.fill(); }
        });
        ctx.globalAlpha = al;
      }
      // glow in space
      if (cfg.scene === 'space') { var gx = (TL.x + BR.x) / 2, gy = (TL.y + BR.y) / 2, gr = ctx.createRadialGradient(gx, gy, sw * 0.1, gx, gy, sw * 0.95); gr.addColorStop(0, rgba(C2.accent, 0.35 * al)); gr.addColorStop(1, rgba(C2.accent, 0)); ctx.fillStyle = gr; ctx.fillRect(gx - sw, gy - sw, sw * 2, sw * 2); }
      // photo
      var m = cfg.matte / 100 * Math.min(PWl, PHl), rad = cfg.radius / 100 * Math.min(PWl, PHl);
      quad(ctx, TL, TR, BL, PWl, PHl);
      if (cfg.shadow) { ctx.shadowColor = 'rgba(0,0,0,0.32)'; ctx.shadowBlur = (sw * 0.09) * pxs; ctx.shadowOffsetY = (sw * 0.03) * pxs; }
      rr(ctx, 0, 0, PWl, PHl, rad); ctx.fillStyle = m > 0 ? '#ffffff' : mix(C2.bg, C2.ground, 0.5); ctx.fill(); ctx.shadowColor = 'transparent';
      ctx.save(); rr(ctx, m, m, PWl - 2 * m, PHl - 2 * m, Math.max(0, rad - m * 0.6)); ctx.clip();
      if (it.img) ctx.drawImage(it.img, m, m, PWl - 2 * m, PHl - 2 * m);
      else { ctx.fillStyle = mix(C2.bg, C2.ground, 0.4); ctx.fillRect(0, 0, PWl, PHl); }
      ctx.restore();
      // plate (perspective sign board under the photo)
      var title = it.p.title, sub = it.p.sub, show = it.p.callout !== false && (title || sub);
      if (cfg.labels === 'plate' && show) {
        var plH = Math.max(110, PWl * 0.2), plW = PWl * 0.9, gap = 0.12 * o.ph, plateBLw = [o.cx - rx * plW / K / 2, y0 - gap - plH / K, o.cz - rz * plW / K / 2], plateTLw = [plateBLw[0], y0 - gap, plateBLw[2]];
        var plateTRw = [o.cx + rx * plW / K / 2, y0 - gap, o.cz + rz * plW / K / 2];
        var A1 = P3.apply(null, plateTLw), A2 = P3.apply(null, plateTRw), A3 = P3.apply(null, plateBLw);
        if (A1 && A2 && A3 && cfg.poles === 'none') { /* floating plate hugs the photo */ }
        if (A1 && A2 && A3) {
          quad(ctx, A1, A2, A3, plW, plH); rr(ctx, 0, 0, plW, plH, Math.min(plH * 0.28, 30)); ctx.fillStyle = C2.accent; ctx.fill();
          var fg = onColor(C2.accent), pad = plW * 0.07; ctx.fillStyle = fg; ctx.textBaseline = 'alphabetic';
          var tsz = Math.min(plH * 0.38, plW * 0.12); ctx.font = '700 ' + tsz + 'px "' + cfg.font + '",system-ui,sans-serif'; ctx.textAlign = 'left';
          var mw = ctx.measureText(title || '').width; if (mw > plW - pad * 2) { tsz = Math.max(tsz * 0.62, tsz * (plW - pad * 2) / mw); ctx.font = '700 ' + tsz + 'px "' + cfg.font + '",system-ui,sans-serif'; }
          var tl = wrap(ctx, title || '', plW - pad * 2, 1);
          if (sub) { ctx.fillText(tl[0] || '', pad, plH * 0.47); ctx.globalAlpha = al * 0.8; ctx.font = '500 ' + tsz * 0.62 + 'px "' + cfg.font + '",system-ui,sans-serif'; ctx.fillText(wrap(ctx, sub, plW - pad * 2, 1)[0] || '', pad, plH * 0.8); }
          else ctx.fillText(tl[0] || '', pad, plH * 0.62);
        }
      }
      ctx.restore();
      // bubble (screen-space callout)
      if (cfg.labels === 'bubble' && show && o.zc > 5 && o.zc < S.far * 0.92) bubble(o, TL, TR, sw, al, title, sub);
    }
    function bubble(o, TL, TR, sw, al, title, sub) {
      var W0 = cfg.w, H0 = cfg.h, pop = sstep(S_far() * 0.9, S_far() * 0.62, o.zc), sz = clamp(sw * 0.17, 14, W0 * 0.04);
      if (pop <= 0.01) return;
      ctx.save(); ctx.globalAlpha = al * pop;
      ctx.font = '700 ' + sz + 'px "' + cfg.font + '",system-ui,sans-serif'; var padX = sz * 0.9, padY = sz * 0.62;
      var tl = wrap(ctx, title || '', Math.max(sw * 1.05, sz * 8), 2); var tw = 0; tl.forEach(function (l) { tw = Math.max(tw, ctx.measureText(l).width); });
      ctx.font = '500 ' + sz * 0.78 + 'px "' + cfg.font + '",system-ui,sans-serif'; var sl = sub ? wrap(ctx, sub, Math.max(sw * 1.05, sz * 8), 1) : []; sl.forEach(function (l) { tw = Math.max(tw, ctx.measureText(l).width); });
      var bw = tw + padX * 2, bh = padY * 2 + tl.length * sz * 1.18 + (sl.length ? sz * 0.95 : 0);
      var ax = (TL.x + TR.x) / 2, ay = Math.min(TL.y, TR.y);
      var out = (ax > W0 / 2) ? 1 : -1, bx = clamp(ax + out * sw * 0.55 - (out > 0 ? 0 : bw), W0 * 0.04, W0 * 0.96 - bw), by = clamp(ay - bh - sz * 0.9, H0 * 0.03, H0 * 0.9);
      var sc2 = 0.85 + 0.15 * pop; ctx.translate(bx + bw / 2, by + bh); ctx.scale(sc2, sc2); ctx.translate(-(bx + bw / 2), -(by + bh));
      ctx.shadowColor = 'rgba(0,0,0,0.25)'; ctx.shadowBlur = (sz * 0.9) * pxs; ctx.shadowOffsetY = (sz * 0.25) * pxs;
      var bg = lum(C.bg) > 0.5 ? '#FFFFFF' : mix(C.bg, '#ffffff', 0.16);
      rr(ctx, bx, by, bw, bh, sz * 0.8); ctx.fillStyle = bg; ctx.fill(); ctx.shadowColor = 'transparent';
      var tx = clamp(ax, bx + sz, bx + bw - sz); ctx.beginPath(); ctx.moveTo(tx - sz * 0.5, by + bh - 1); ctx.lineTo(tx + sz * 0.5, by + bh - 1); ctx.lineTo(ax, Math.min(ay + sz * 0.1, by + bh + sz * 0.9)); ctx.closePath(); ctx.fill();
      ctx.fillStyle = C.accent; rr(ctx, bx + padX * 0.55, by + padY * 0.85, sz * 0.22, tl.length * sz * 1.18 + (sl.length ? sz * 0.8 : 0) - padY * 0.1, sz * 0.11); ctx.fill();
      var ink = lum(bg) > 0.5 ? '#10131A' : '#FFFFFF'; ctx.fillStyle = ink; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.font = '700 ' + sz + 'px "' + cfg.font + '",system-ui,sans-serif'; var y = by + padY + sz * 0.92; tl.forEach(function (l) { ctx.fillText(l, bx + padX + sz * 0.2, y); y += sz * 1.18; });
      if (sl.length) { ctx.globalAlpha = al * pop * 0.7; ctx.font = '500 ' + sz * 0.78 + 'px "' + cfg.font + '",system-ui,sans-serif'; ctx.fillText(sl[0], bx + padX + sz * 0.2, y - sz * 0.12); }
      ctx.restore();
    }
    function S_far() { return sc().far; }

    /* soft fade overlay -------------------------------------------------- */
    function drawFade(st) {
      var W0 = cfg.w, H0 = cfg.h, k = cfg.fadeStrength, hz = (cfg.scene === 'space') ? null : HY;
      var haze = mix(C.bg, '#ffffff', cfg.scene === 'road' ? 0 : 0.5);
      if (cfg.scene === 'road') haze = mix(C.bg, C.ground, 0.14);
      if (cfg.scene === 'ocean') haze = mix(C.bg, '#ffffff', 0.5);
      if (cfg.scene === 'flight') haze = mix(C.bg, '#ffffff', 0.55);
      if (cfg.scene === 'clouds') haze = mix(C.ground, C.bg, 0.2);
      if (cfg.scene === 'space') haze = C.bg;
      ctx.save();
      if (hz !== null && cfg.scene !== 'clouds') {
        var g = ctx.createLinearGradient(0, hz - H0 * 0.01, 0, hz + H0 * (0.04 + 0.2 * k)); g.addColorStop(0, rgba(haze, 0.0 + 0.95 * k)); g.addColorStop(0.35, rgba(haze, 0.55 * k)); g.addColorStop(1, rgba(haze, 0)); ctx.fillStyle = g; ctx.fillRect(0, hz - H0 * 0.01, W0, H0 * (0.05 + 0.2 * k));
      }
      var edge = rgba(cfg.scene === 'road' || cfg.scene === 'space' ? C.bg : haze, 1);
      var eb = H0 * 0.07 * (0.4 + k), side = W0 * 0.09 * (0.4 + k);
      var gb = ctx.createLinearGradient(0, H0 - eb, 0, H0); gb.addColorStop(0, rgba(edge === 'x' ? C.bg : (cfg.scene === 'road' ? mix(C.bg, C.ground, 0.14) : haze), 0)); gb.addColorStop(1, rgba(cfg.scene === 'road' ? mix(C.bg, C.ground, 0.14) : haze, 0.0 + 0.9 * k)); ctx.fillStyle = gb; ctx.fillRect(0, H0 - eb, W0, eb);
      var bgc = cfg.scene === 'road' ? mix(C.bg, C.ground, 0.14) : haze;
      var gl = ctx.createLinearGradient(0, 0, side, 0); gl.addColorStop(0, rgba(bgc, 0.85 * k)); gl.addColorStop(1, rgba(bgc, 0)); ctx.fillStyle = gl; ctx.fillRect(0, 0, side, H0);
      var gr2 = ctx.createLinearGradient(W0 - side, 0, W0, 0); gr2.addColorStop(0, rgba(bgc, 0)); gr2.addColorStop(1, rgba(bgc, 0.85 * k)); ctx.fillStyle = gr2; ctx.fillRect(W0 - side, 0, side, H0);
      var gt = ctx.createLinearGradient(0, 0, 0, eb); gt.addColorStop(0, rgba(cfg.scene === 'road' ? C.bg : haze, 0.8 * k)); gt.addColorStop(1, rgba(C.bg, 0)); ctx.fillStyle = gt; ctx.fillRect(0, 0, W0, eb);
      ctx.restore();
    }

    function drawPlane(t) {
      var W0 = cfg.w, H0 = cfg.h, s = Math.min(W0, H0) * 0.055, x = W0 / 2 + Math.sin(t * 1.1) * s * 0.3, y = H0 * 0.86;
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 0.9) * 0.05); ctx.fillStyle = C.text; ctx.globalAlpha = 0.92;
      ctx.beginPath(); ctx.moveTo(0, -s * 1.1); ctx.lineTo(s * 0.9, s * 0.8); ctx.lineTo(0, s * 0.4); ctx.lineTo(-s * 0.9, s * 0.8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = C.accent; ctx.beginPath(); ctx.moveTo(0, -s * 1.1); ctx.lineTo(0, s * 0.4); ctx.lineTo(-s * 0.9, s * 0.8); ctx.closePath(); ctx.globalAlpha = 0.9; ctx.fill(); ctx.restore();
    }

    /* planet --------------------------------------------------------------- */
    function planetDots() {
      if (cache.dots) return cache.dots;
      var r = rng(21), dots = [], N = 9000;
      function noise(x, y, z) { return Math.sin(x * 3.1 + Math.sin(y * 2.3) * 1.7) * Math.sin(y * 2.7 + Math.cos(z * 3.3)) + Math.sin(z * 4.1 + x * 1.3) * 0.5 + Math.sin(x * 7 + y * 5 + z * 3) * 0.25; }
      for (var i = 0; i < N; i++) { var u = r() * 2 - 1, a = r() * TAU, q = Math.sqrt(1 - u * u), x = q * Math.cos(a), y = u, z = q * Math.sin(a); dots.push([x, y, z, noise(x, y, z) > -0.05 ? 1 : 0]); }
      return cache.dots = dots;
    }
    function drawPlanet(t, dur) {
      var W0 = cfg.w, H0 = cfg.h, cx = W0 / 2, cy = H0 * 0.52, R = Math.min(W0, H0) * (0.36 + 0.02 * Math.sin(t * 0.4)), n = Math.max(items.length, 1);
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W0, H0);
      // stars / sky
      var rs = rng(5); ctx.fillStyle = rgba(C.text, 0.5); for (var i = 0; i < 90; i++) { var x = rs() * W0, y = rs() * H0, z = rs(); ctx.globalAlpha = 0.15 + 0.4 * z; ctx.fillRect(x, y, 1 + z * 1.5, 1 + z * 1.5); } ctx.globalAlpha = 1;
      // atmosphere + sphere
      var gl = ctx.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * 1.3); gl.addColorStop(0, rgba(C.ground, 0.45)); gl.addColorStop(1, rgba(C.ground, 0)); ctx.fillStyle = gl; ctx.fillRect(0, 0, W0, H0);
      var sg = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R); sg.addColorStop(0, mix(C.ground, '#ffffff', 0.25)); sg.addColorStop(1, mix(C.ground, '#000000', 0.62));
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill();
      var pr = t / dur, rot = -pr * (n * 0.62 + 0.9) * 1.0 + 0.4, tilt = -0.42;
      function rotp(lat, lon) { var x = Math.cos(lat) * Math.sin(lon + rot), y = Math.sin(lat), z = Math.cos(lat) * Math.cos(lon + rot); var y2 = y * Math.cos(tilt) - z * Math.sin(tilt), z2 = y * Math.sin(tilt) + z * Math.cos(tilt); return { x: x, y: y2, z: z2 }; }
      // land dots
      planetDots().forEach(function (d) {
        var lat = Math.asin(d[1]), lon = Math.atan2(d[0], d[2]), p = rotp(lat, lon); if (p.z < 0.02) return;
        ctx.fillStyle = d[3] ? rgba(mix(C.ground, '#ffffff', 0.7), 0.35 + 0.4 * p.z) : rgba(mix(C.ground, '#000000', 0.2), 0.0); if (!d[3]) return;
        ctx.beginPath(); ctx.arc(cx + p.x * R, cy - p.y * R, Math.max(1.2, R * 0.0085 * (0.4 + p.z)), 0, TAU); ctx.fill();
      });
      // graticule
      ctx.strokeStyle = rgba(C.text, 0.07); ctx.lineWidth = 1;
      for (var la = -60; la <= 60; la += 30) { ctx.beginPath(); var f = true; for (var lo = -Math.PI; lo <= Math.PI + 0.05; lo += 0.08) { var p = rotp(la * Math.PI / 180, lo); if (p.z < 0) { f = true; continue; } var X = cx + p.x * R, Y = cy - p.y * R; if (f) { ctx.moveTo(X, Y); f = false; } else ctx.lineTo(X, Y); } ctx.stroke(); }
      // route
      var route = function (i) { var lon = i * 0.62 + 0.0, lat = Math.sin(i * 0.9 + 0.6) * 0.5; return [lat, lon]; };
      ctx.setLineDash([R * 0.012, R * 0.022]); ctx.lineCap = 'round'; ctx.strokeStyle = rgba(C.accent, 0.9); ctx.lineWidth = Math.max(2, R * 0.009); ctx.beginPath(); var first = true;
      for (var u = -0.6; u <= n - 1 + 0.6; u += 0.04) { var rt = route(u), p = rotp(rt[0], rt[1]); if (p.z < 0.03) { first = true; continue; } var X = cx + p.x * R, Y = cy - p.y * R; if (first) { ctx.moveTo(X, Y); first = false; } else ctx.lineTo(X, Y); }
      ctx.stroke(); ctx.setLineDash([]);
      // photos
      var arr = items.map(function (it, i) { var rt = route(i), p = rotp(rt[0], rt[1]); return { it: it, i: i, p: p }; }).sort(function (a, b) { return a.p.z - b.p.z; });
      arr.forEach(function (o) {
        var p = o.p, vis = cfg.fade ? sstep(0.02, 0.32 + (1 - cfg.fadeStrength) * 0.2, p.z) : (p.z > 0.08 ? 1 : 0); if (vis <= 0.01) return;
        var X = cx + p.x * R, Y = cy - p.y * R, base = R * 0.36 * cfg.photoSize * (0.55 + 0.45 * p.z), ar = o.it.ar, pw = base * Math.sqrt(ar), ph = base / Math.sqrt(ar); pw = Math.min(pw, base * 1.5); ph = pw / ar;
        var lift = (cfg.poles === 'none' ? 0.1 : 0.45) * R * (0.5 + 0.5 * p.z), nx = p.x, ny = -p.y; var len = Math.hypot(nx, ny) || 1;
        var px = X + (nx / len) * lift * 0.35, py = Y - lift - ph * 0.0;
        ctx.save(); ctx.globalAlpha = vis;
        ctx.fillStyle = rgba(C.accent, 0.95); ctx.beginPath(); ctx.arc(X, Y, Math.max(3, R * 0.012), 0, TAU); ctx.fill();
        if (cfg.poles !== 'none') { ctx.strokeStyle = C.pole; ctx.lineWidth = Math.max(2, R * 0.008); ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(px, py); ctx.stroke(); }
        var left = px - pw / 2, top = py - ph, rad = cfg.radius / 100 * Math.min(pw, ph), m = cfg.matte / 100 * Math.min(pw, ph);
        if (cfg.shadow) { ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = (pw * 0.12) * pxs; ctx.shadowOffsetY = (pw * 0.04) * pxs; }
        rr(ctx, left, top, pw, ph, rad); ctx.fillStyle = m > 0 ? '#fff' : mix(C.bg, C.ground, 0.4); ctx.fill(); ctx.shadowColor = 'transparent';
        ctx.save(); rr(ctx, left + m, top + m, pw - 2 * m, ph - 2 * m, Math.max(0, rad - m * 0.6)); ctx.clip(); if (o.it.img) ctx.drawImage(o.it.img, left + m, top + m, pw - 2 * m, ph - 2 * m); ctx.restore();
        var title = o.it.p.title, sub = o.it.p.sub, show = o.it.p.callout !== false && (title || sub);
        if (show && cfg.labels !== 'off') {
          var sz = clamp(pw * 0.13, 12, W0 * 0.03); ctx.font = '700 ' + sz + 'px "' + cfg.font + '",system-ui,sans-serif'; var tw = Math.max(ctx.measureText(title || '').width, 0), padX = sz * 0.8, bw = tw + padX * 2, bh = sz * (sub ? 2.5 : 1.8);
          var bx = clamp(px - bw / 2, 8, W0 - bw - 8), by = top - bh - sz * 0.35;
          if (cfg.labels === 'plate') { by = top + ph + sz * 0.3; rr(ctx, bx, by, bw, bh, sz * 0.5); ctx.fillStyle = C.accent; ctx.fill(); ctx.fillStyle = onColor(C.accent); }
          else { ctx.shadowColor = 'rgba(0,0,0,0.3)'; ctx.shadowBlur = (sz * 0.7) * pxs; rr(ctx, bx, by, bw, bh, sz * 0.7); ctx.fillStyle = lum(C.bg) > 0.5 ? '#fff' : mix(C.bg, '#fff', 0.16); ctx.fill(); ctx.shadowColor = 'transparent'; ctx.fillStyle = lum(C.bg) > 0.5 ? '#10131A' : '#fff'; }
          ctx.textAlign = 'left'; ctx.fillText(title || '', bx + padX, by + sz * (sub ? 1.05 : 1.25));
          if (sub) { ctx.globalAlpha = vis * 0.75; ctx.font = '500 ' + sz * 0.76 + 'px "' + cfg.font + '",system-ui,sans-serif'; ctx.fillText(sub, bx + padX, by + sz * 2.02); }
        }
        ctx.restore();
      });
      if (cfg.fade) { var k = cfg.fadeStrength, v = ctx.createRadialGradient(cx, cy, R * 1.1, cx, cy, Math.max(W0, H0) * 0.75); v.addColorStop(0, rgba(C.bg, 0)); v.addColorStop(1, rgba(C.bg, 0.7 * k)); ctx.fillStyle = v; ctx.fillRect(0, 0, W0, H0); }
    }

    /* title + brand overlay ---------------------------------------------- */
    function drawOverlay(t, dur) {
      var W0 = cfg.w, H0 = cfg.h, u = Math.min(W0, H0) / 1080;
      ctx.save(); ctx.setTransform(pxs, 0, 0, pxs, 0, 0);
      var onDark = lum(C.bg) < 0.5, ink = C.text;
      if (cfg.title || cfg.subtitle) {
        var a = sstep(0, 1.1, t) * (1 - sstep(Math.max(2.5, dur - 1.2), dur, t) * 0); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
        var ts = 76 * u, y = cfg.titlePos === 'bottom' ? H0 * 0.86 : H0 * (H0 > W0 ? 0.13 : 0.14);
        ctx.font = '700 ' + ts + 'px "' + cfg.font + '",system-ui,sans-serif'; ctx.fillStyle = ink;
        var tl = wrap(ctx, cfg.title, W0 * 0.86, 2); tl.forEach(function (l, i) { ctx.fillText(l, W0 / 2, y + i * ts * 1.08); });
        if (cfg.subtitle) { ctx.globalAlpha = a * 0.75; ctx.font = '500 ' + ts * 0.42 + 'px "' + cfg.font + '",system-ui,sans-serif'; ctx.fillText(wrap(ctx, cfg.subtitle, W0 * 0.86, 1)[0], W0 / 2, y + tl.length * ts * 1.08 + ts * 0.1); }
        ctx.globalAlpha = 1;
      }
      if (cfg.brand) {
        var s = 26 * u, bot = cfg.scene === 'road' ? C.ground : cfg.scene === 'ocean' ? mix(C.ground, '#000000', 0.25) : (cfg.scene === 'flight' || cfg.scene === 'clouds') ? mix(C.bg, '#ffffff', 0.4) : C.bg; ink = lum(bot) > 0.55 ? '#10131A' : '#FFFFFF'; ctx.globalAlpha = 0.7;  ctx.fillStyle = ink; ctx.font = '600 ' + s + 'px "Space Grotesk",system-ui,sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('Made with Wayreel', W0 / 2, H0 - Math.max(34 * u, H0 * 0.028)); ctx.globalAlpha = 1;
      }
      ctx.restore();
    }

    /* playback ----------------------------------------------------------- */
    function frame(now) {
      if (!playing) return; var d = duration(), t = (now - t0) / 1000 + tOff;
      if (t >= d) { if (cfg.loop) { t0 = now; tOff = 0; t = 0; } else { render(d); pause(); emit('end'); return; } }
      render(t); emit('tick', t); raf = requestAnimationFrame(frame);
    }
    function play() { if (playing) return; if (curT >= duration() - 0.02) curT = 0; playing = true; tOff = curT; t0 = performance.now(); raf = requestAnimationFrame(frame); emit('state', true); }
    function pause() { playing = false; cancelAnimationFrame(raf); emit('state', false); }
    function seek(t) { var was = playing; if (was) { tOff = t; t0 = performance.now(); } curT = t; render(t); emit('tick', t); }

    cfg = Object.assign(cfg, userCfg || {});
    canvas.width = Math.round(cfg.w * pxs); canvas.height = Math.round(cfg.h * pxs); syncPhotos(); render(0);
    return api;
  }

  /* ------------------------------------------------ declarative embed: <canvas data-wayreel='{...}'> */
  function mountAll() {
    var els = document.querySelectorAll('canvas[data-wayreel]');
    Array.prototype.forEach.call(els, function (el) {
      if (el.__wr) return; var cfg = {}; try { cfg = JSON.parse(el.getAttribute('data-wayreel') || '{}'); } catch (e) { }
      if (!cfg.w) { cfg.w = el.width || 1080; cfg.h = el.height || 1920; }
      var inst = create(el, cfg); el.__wr = inst;
      if (el.hasAttribute('data-autoplay') || cfg.autoplay !== false) {
        if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { e[0].isIntersecting ? inst.play() : inst.pause(); }, { threshold: 0.15 }).observe(el); else inst.play();
      }
    });
  }
  if (typeof document !== 'undefined') { if (document.readyState !== 'loading') setTimeout(mountAll); else document.addEventListener('DOMContentLoaded', mountAll); }

  g.Wayreel = { create: create, mount: mountAll, scenes: SCENES, defaults: DEFAULTS, sample: sample, sampleText: SAMPLE_TEXT, loadImage: loadImage, util: { mix: mix, rgba: rgba, lum: lum, onColor: onColor }, version: '1.0.0' };
})(typeof window !== 'undefined' ? window : this);
