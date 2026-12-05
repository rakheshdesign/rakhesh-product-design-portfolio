/*! Wayreel engine v2.0 — turn photos into a seamless, endless journey. Plain canvas, no dependencies.
 *  Usage:  const w = Wayreel.create(canvas, {scene:'road', photos:[{src:'a.jpg', title:'Hello'}]});  w.play();
 *  The reel is one perfect loop: the last frame flows into the first, so there is no start and no end.
 *  Created by Rakhesh Karnati · https://rakhesh-design.vercel.app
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
  var BASE = (function () { try { var s = document.currentScript && document.currentScript.src; return s ? s.replace(/[^\/]*$/, '') : '/assets/'; } catch (e) { return '/assets/'; } })();

  /* ------------------------------------------------------------------ scenes */
  // pal: [name, bg, ground, accent, text, pole]
  var SCENES = {
    road: {
      name: 'Road', blurb: 'A soft, winding road. Photos stand beside it as you drive past.',
      A: 0.44, P: 54, roadW: 4.4, camH: 2.5, back: 7.5, horizon: 0.4, far: 58, poleY: 1.5,
      pal: [
        ['Portfolio', '#F7F9FC', '#DDE2E9', '#0F7A4D', '#101318', '#5B6879'],
        ['Portfolio dark', '#07090D', '#1B212B', '#66F5B2', '#F5F7FA', '#8491A3'],
        ['Sunset', '#FFEDE3', '#F2D3C4', '#E2502F', '#2A1A24', '#8A5A58'],
        ['Mint', '#E9FBF4', '#CBEBDD', '#0B8450', '#0D2A22', '#4E7F70'],
        ['Violet', '#F0EEFF', '#D9D5F5', '#4B54D6', '#1B1740', '#6A68A8']
      ]
    },
    ocean: {
      name: 'Ocean', blurb: 'Sail a bright sea. Photos float above a foam wake.',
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
    poles: 'none',                // none | single | twin
    labels: 'caption',            // caption | plate | bubble | off
    counter: true,                // "03 / 08" above the caption
    layout: 'alternate',          // alternate | left | right | center
    fade: false,                  // false = clean hard cut (default) · true = soft haze fade
    fadeStrength: 0.7,            // 0-1
    toe: 0.45,                    // photos turn toward the road, radians (0-0.8)
    ease: 0.3,                    // slow down gently near each photo (0-0.6)
    speed: 1, curve: 1, camHeight: 1, tilt: 0.5, spacing: 11,
    font: 'Space Grotesk',
    title: '', subtitle: '', titlePos: 'top',
    loop: true, safe: false
  };

  /* ---------------------------------------------------------------- samples (real photos) */
  var SAMPLES = [
    ['s1.jpg', 'Canal corner', 'Old town'], ['s2.jpg', 'Misty meadow', 'First light'],
    ['s3.jpg', 'Park in autumn', 'Golden afternoon'], ['s4.jpg', 'Footbridge', 'Over the water'],
    ['s5.jpg', 'Cable stays', 'City crossing'], ['s6.jpg', 'Yellow house', 'Quiet street'],
    ['s7.jpg', 'Empty beach', 'Early morning'], ['s8.jpg', 'Open water', 'Last light']
  ];
  function samples(n) {
    var out = [], c = Math.min(n || SAMPLES.length, SAMPLES.length);
    for (var i = 0; i < c; i++) out.push({ src: BASE + 'samples/' + SAMPLES[i][0], title: SAMPLES[i][1], sub: SAMPLES[i][2] });
    return out;
  }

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
  function blurOf(it) {                   // tiny copy, scaled up = soft blur without ctx.filter (Safari-safe)
    if (it.blur || !it.img) return it.blur;
    var w = it.img.naturalWidth || it.img.width, h = it.img.naturalHeight || it.img.height, k = 30 / Math.max(w, h), c = document.createElement('canvas');
    c.width = Math.max(2, Math.round(w * k)); c.height = Math.max(2, Math.round(h * k));
    c.getContext('2d').drawImage(it.img, 0, 0, c.width, c.height);
    return it.blur = c;
  }

  /* ------------------------------------------------------------------ engine */
  function create(canvas, userCfg) {
    var ctx = canvas.getContext('2d');
    var cfg = Object.assign({}, DEFAULTS), items = [], cache = {}, pxs = 1, pending = [];
    var listeners = {}, raf = 0, playing = false, t0 = 0, tOff = 0, curT = 0, HEAD = 0.6;
    var api = {
      canvas: canvas, get cfg() { return cfg; }, get duration() { return duration(); }, get time() { return curT; }, get playing() { return playing; },
      set: set, render: render, scale: function (v) { if (v === undefined) return pxs; pxs = clamp(v, 0.1, 4); resize(cfg.w, cfg.h); return api; }, play: play, pause: pause, seek: seek, toggle: function () { playing ? pause() : play(); },
      on: function (n, f) { (listeners[n] = listeners[n] || []).push(f); }, resize: resize, scenes: SCENES, destroy: function () { pause(); },
      ready: function () { return Promise.all(pending.slice()).then(function () { return api; }); },
      info: function () { var q = geo(); return { duration: duration(), photos: items.length, spacing: q.e, laps: q.k }; },
      indexAt: function (t) { return indexAt(t); },
      timeOf: function (i) { return timeOf(i); }
    };
    function emit(n, a) { (listeners[n] || []).forEach(function (f) { f(a); }); }
    function sc() { return SCENES[cfg.scene] || SCENES.road; }
    function col() { var p = sc().pal[0], d = { bg: p[1], ground: p[2], accent: p[3], text: p[4], pole: p[5] }; return Object.assign(d, cfg.colors || {}); }
    function N() { return Math.max(items.length, 1); }

    function set(patch) {
      var sceneChanged = patch.scene && patch.scene !== cfg.scene, photosChanged = !!patch.photos;
      Object.assign(cfg, patch);
      if (patch.w || patch.h) resize(cfg.w, cfg.h);
      if (photosChanged) syncPhotos();
      if (sceneChanged) cache = {};
      cache.clouds = cache.stars = null; render(curT); emit('change', cfg); return api;
    }
    function resize(w, h) {
      cfg.w = Math.round(clamp(w, 160, 4096)); cfg.h = Math.round(clamp(h, 160, 4096));
      canvas.width = Math.round(cfg.w * pxs); canvas.height = Math.round(cfg.h * pxs); render(curT);
    }
    function syncPhotos() {
      pending = [];
      items = (cfg.photos || []).map(function (p) {
        var o = { p: p, img: null, ar: 0.8, blur: null };
        if (p.img) { o.img = prep(p.img); }
        else if (p.src) { pending.push(loadImage(p.src).then(function (im) { o.img = prep(im); o.ar = (im.naturalWidth || im.width) / (im.naturalHeight || im.height); render(curT); emit('photo', o); }).catch(function (e) { emit('error', e); })); }
        if (o.img) o.ar = (o.img.naturalWidth || o.img.width) / (o.img.naturalHeight || o.img.height);
        return o;
      });
    }

    /* ---- loop geometry: the world repeats every D units, D = k whole road periods */
    function geo() {
      var S = sc(), n = N();
      if (cfg.scene === 'planet') return { n: n, k: 1, D: 1, e: 1, P: 1 };
      var k = Math.max(1, Math.round(n * cfg.spacing / S.P)), D = k * S.P;
      return { n: n, k: k, D: D, e: D / n, P: S.P };
    }
    /* ---- path: heading theta(s) = A sin(2 pi s / P). x repeats every P, z advances by Zp. Works for any s. */
    function path() {
      var S = sc(), A = S.A * cfg.curve, P = S.P, key = cfg.scene + '|' + cfg.curve;
      if (cache.path && cache.path.key === key) return cache.path;
      var nP = Math.round(P / 0.1), st = P / nP, xs = new Float32Array(nP + 2), zs = new Float32Array(nP + 2), x = 0, z = 0, i;
      for (i = 0; i <= nP + 1; i++) { var th = A * Math.sin(TAU * i * st / P); xs[i] = x; zs[i] = z; x += Math.sin(th) * st; z += Math.cos(th) * st; }
      var xe = xs[nP], Zp = zs[nP];
      for (i = 0; i <= nP; i++) xs[i] -= xe * i / nP;
      xs[nP + 1] = xs[1]; zs[nP + 1] = zs[1] + Zp;
      return cache.path = { key: key, at: function (s) { var c = Math.floor(s / P), f = (s - c * P) / st, k = Math.min(f | 0, nP), u = f - k; return { x: lerp(xs[k], xs[k + 1], u), z: lerp(zs[k], zs[k + 1], u) + c * Zp, th: A * Math.sin(TAU * s / P) }; } };
    }
    /* ---- camera speed: gentle slow-down as each photo approaches; table built once per cycle */
    function prof(q) {
      var key = q.e.toFixed(4) + '|' + cfg.speed + '|' + cfg.ease;
      if (cache.prof && cache.prof.key === key) return cache.prof;
      var M = 240, cum = new Float32Array(M + 1), v0 = 6.2 * cfg.speed;
      for (var j = 0; j < M; j++) { var dn = (((HEAD - (j + 0.5) / M) % 1) + 1) % 1, f = 1 - cfg.ease * Math.pow(Math.sin(Math.PI * dn), 2); cum[j + 1] = cum[j] + (q.e / M) / (v0 * f); }
      return cache.prof = { key: key, cum: cum, M: M, Tc: cum[M] };
    }
    function sAt(t, q) {
      var p = prof(q), T = p.Tc * q.n; t = ((t % T) + T) % T;
      var cy = Math.floor(t / p.Tc), r = t - cy * p.Tc, lo = 0, hi = p.M;
      while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (p.cum[mid] <= r) lo = mid; else hi = mid; }
      var fr = (r - p.cum[lo]) / (p.cum[lo + 1] - p.cum[lo]);
      return -HEAD * q.e + cy * q.e + (lo + fr) * q.e / p.M;
    }
    function duration() {
      if (cfg.scene === 'planet') return clamp(N() * 2.6 / cfg.speed, 6, 240);
      var q = geo(); return clamp(prof(q).Tc * q.n, 3, 900);
    }
    function timeOf(i) {                  // time at which photo i is framed nicely
      var n = N(); i = ((i % n) + n) % n;
      if (cfg.scene === 'planet') return duration() * i / n;
      var q = geo(), p = prof(q), fp = 0.15 * p.M, j = fp | 0;
      return i * p.Tc + p.cum[j] + (p.cum[j + 1] - p.cum[j]) * (fp - j);
    }
    function focusX(t) {                  // continuous "which photo" position
      var n = N();
      if (cfg.scene === 'planet') return (((t / duration()) % 1) + 1) % 1 * n;
      var q = geo(); return sAt(t, q) / q.e + 0.35;
    }
    function indexAt(t) { var x = focusX(t), n = N(); return (((Math.round(x)) % n) + n) % n; }
    function cyc(rate, dur, u) { return TAU * u * Math.max(1, Math.round(dur * rate / TAU)); }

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
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.setTransform(pxs, 0, 0, pxs, 0, 0);
      var S = sc(), dur = duration(), u = (((t / dur) % 1) + 1) % 1, st = { t: t, u: u, dur: dur, S: S };
      if (cfg.scene === 'planet') { drawPlanet(st); }
      else {
        var q = geo(), sCam = sAt(t, q), pa = path();
        F = 1.05 * Math.min(W, 0.9 * H);
        var tilt = lerp(-0.07, 0.08, cfg.tilt); HY = H * (S.horizon + tilt);
        var cp = pa.at(sCam - S.back), look = pa.at(sCam + 4);
        camX = cp.x; camZ = cp.z; camTh = look.th * 0.9 + cp.th * 0.1;
        camY = S.camH * cfg.camHeight * (1 + 0.012 * Math.sin(TAU * u * q.n));
        var kap = (pa.at(sCam + 3).th - pa.at(sCam - 3).th) / 6, roll = cfg.scene === 'flight' ? -kap * 12 + Math.sin(cyc(1.3, dur, u)) * 0.006 : -kap * (cfg.scene === 'road' ? 1.6 : 2.6);
        ctx.fillStyle = mix(C.bg, '#ffffff', 0.3); ctx.fillRect(0, 0, W, H);
        ctx.save();
        if (roll) { ctx.translate(W / 2, H / 2); ctx.rotate(roll); if (cfg.scene === 'flight') ctx.scale(1.3, 1.3); ctx.translate(-W / 2, -H / 2); }
        st.g = q; st.sCam = sCam; st.pa = pa;
        BG[cfg.scene](st);
        drawItems(st);
        ctx.restore();
        if (cfg.fade) drawFade(st);
        if (cfg.scene === 'flight') drawPlane(st);
      }
      drawOverlay(st);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    }

    /* backgrounds ------------------------------------------------------- */
    function W() { return cfg.w; } function H() { return cfg.h; }
    function sky(top, bot, hy) { var g2 = ctx.createLinearGradient(0, 0, 0, hy); g2.addColorStop(0, top); g2.addColorStop(1, bot); ctx.fillStyle = g2; ctx.fillRect(-W() * 0.2, -H() * 0.2, W() * 1.4, hy + H() * 0.2); }
    function ribbon(st, s1, s2, base, hw, y, fill) {
      var pa = st.pa;
      for (var s = s2; s > s1;) {
        var step = Math.max(base, (s - st.sCam) * 0.05), a = pa.at(s), b = pa.at(s - step);
        var al = Math.cos(a.th), bl = Math.cos(b.th), as = Math.sin(a.th), bs = Math.sin(b.th);
        var p1 = P3(a.x - al * hw, y, a.z + as * hw), p2 = P3(a.x + al * hw, y, a.z - as * hw), p3 = P3(b.x + bl * hw, y, b.z - bs * hw), p4 = P3(b.x - bl * hw, y, b.z + bs * hw);
        s -= step;
        if (!p1 || !p2 || !p3 || !p4) continue;
        ctx.fillStyle = fill; ctx.strokeStyle = fill; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.lineTo(p3.x, p3.y); ctx.lineTo(p4.x, p4.y); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    }
    function roadDash(st, dashCol) {      // dashes sit at fixed road positions that divide the loop, so they never jump
      var pa = st.pa, S = st.S, Pd = S.P / Math.round(S.P / 4.4), s1 = st.sCam - S.back + 0.8, s2 = st.sCam + S.far;
      for (var m = Math.floor(s1 / Pd); m * Pd < s2; m++) {
        var sa = m * Pd + Pd * 0.5, sb = m * Pd, pts = [];
        if (sa < s1) continue;
        for (var q = sa; q >= sb - 0.001; q -= 0.5) { var a = pa.at(q), p = P3(a.x, 0, a.z); if (p) pts.push(p); }
        if (pts.length < 2) continue; ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
        ctx.strokeStyle = dashCol; ctx.lineWidth = Math.max(1, pts[pts.length - 1].k * 0.11); ctx.lineCap = 'butt'; ctx.stroke();
      }
    }

    var BG = {
      road: function (st) {
        var plane = mix(C.bg, C.ground, 0.14), hy = HY, S = st.S, rw = S.roadW / 2;
        ctx.fillStyle = C.bg; ctx.fillRect(-W() * .2, -H() * .2, W() * 1.4, H() * 1.4);
        ctx.fillStyle = plane; ctx.fillRect(-W() * .2, hy, W() * 1.4, H() * 1.2);
        var g2 = ctx.createLinearGradient(0, hy - H() * 0.002, 0, hy + H() * 0.06); g2.addColorStop(0, rgba(C.bg, 0.9)); g2.addColorStop(1, rgba(C.bg, 0)); ctx.fillStyle = g2; ctx.fillRect(-W() * .2, hy - H() * 0.002, W() * 1.4, H() * 0.062);
        var far = st.sCam + S.far * 3.2, near = st.sCam - S.back + 0.4;
        ribbon(st, near, far, 1.1, rw + 1.3, 0, mix(plane, C.ground, 0.16));
        ribbon(st, near, far, 1.1, rw, 0, C.ground);
        roadDash(st, rgba(mix(C.ground, C.text, 0.25), 0.9));
      },
      ocean: function (st) {
        var hy = HY, S = st.S, q = st.g; sky(C.bg, mix(C.bg, '#ffffff', 0.5), hy);
        ctx.fillStyle = rgba('#ffffff', 0.55); ctx.beginPath(); ctx.arc(W() * 0.7, hy - H() * 0.09, W() * 0.07, 0, TAU); ctx.fill();
        var sea = ctx.createLinearGradient(0, hy, 0, H()); sea.addColorStop(0, mix(C.ground, '#ffffff', 0.35)); sea.addColorStop(1, mix(C.ground, '#000000', 0.25));
        ctx.fillStyle = sea; ctx.fillRect(-W() * .2, hy, W() * 1.4, H() * 1.2);
        // wave rows sit at fixed positions that divide the loop, then stream past the camera
        var gap = S.P / Math.round(S.P / 1.9), M = Math.round(q.D / gap), nw = cyc(1.4, st.dur, st.u), camS = st.sCam - S.back;
        for (var m = Math.ceil((camS + 1.2) / gap), m1 = Math.floor((camS + S.far * 1.1) / gap); m <= m1; m++) {
          var z = m * gap - camS, y = hy + F * camY / z; if (y > H() + 20 || z < 1.2) continue;
          var idx = ((m % M) + M) % M, ph = idx * TAU * 7 / M, amp = F / z * 0.05, len = F / z * 1.4; ctx.beginPath();
          for (var x = -len; x < W() + len; x += len * 0.5) { var yy = y + Math.sin(x / len * 3 + ph + nw) * amp * 0.5; if (x === -len) ctx.moveTo(x, yy); else ctx.quadraticCurveTo(x - len * 0.25, yy - amp, x, yy); }
          ctx.strokeStyle = rgba('#ffffff', 0.12 + 0.16 * (1 - z / S.far)); ctx.lineWidth = Math.max(1, F / z * 0.012); ctx.stroke();
        }
        ribbon(st, st.sCam - S.back + 0.4, st.sCam + S.far * 0.9, 1.1, 0.55, 0, rgba('#ffffff', 0.16));
        ribbon(st, st.sCam - S.back + 0.4, st.sCam + S.far * 0.9, 1.1, 0.2, 0, rgba('#ffffff', 0.3));
      },
      flight: function (st) {
        var hy = HY; sky(C.bg, mix(C.bg, '#ffffff', 0.55), hy + H() * 0.04);
        ctx.fillStyle = mix(C.bg, '#ffffff', 0.55); ctx.fillRect(-W() * .2, hy, W() * 1.4, H() * 1.2);
        var g2 = ctx.createLinearGradient(0, hy, 0, H()); g2.addColorStop(0, mix(C.bg, '#ffffff', 0.55)); g2.addColorStop(1, mix(C.bg, '#000000', 0.12)); ctx.fillStyle = g2; ctx.fillRect(-W() * .2, hy, W() * 1.4, H() * 1.2);
        cloudField(st, 0.46, -9, 0.5, 40, 0.95, 11, C.ground);
        dotTrail(st, 1.5, C.pole, 0.55);
      },
      clouds: function (st) {
        var hy = HY; sky(C.bg, mix(C.bg, '#ffffff', 0.55), hy);
        var g2 = ctx.createLinearGradient(0, hy, 0, H()); g2.addColorStop(0, mix(C.ground, C.bg, 0.2)); g2.addColorStop(1, C.ground); ctx.fillStyle = g2; ctx.fillRect(-W() * .2, hy, W() * 1.4, H() * 1.2);
        cloudField(st, 0.74, -1.5, 0.2, 45, 1, 8, C.ground, true);
        dotTrail(st, 1.4, C.accent, 0.7);
      },
      space: function (st) {
        ctx.fillStyle = C.bg; ctx.fillRect(-W() * .2, -H() * .2, W() * 1.4, H() * 1.4);
        var off = -camTh * F * 0.6, blobs = [[0.2, 0.3, 0.55, C.ground, 0.28], [0.85, 0.65, 0.5, C.accent, 0.16], [0.5, 0.85, 0.6, mix(C.ground, C.accent, 0.5), 0.2]];
        blobs.forEach(function (b) { var x = b[0] * W() + off * (0.4 + b[0]), y = b[1] * H(), r = b[2] * Math.max(W(), H()) * 0.6, gr = ctx.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(b[3], b[4])); gr.addColorStop(1, rgba(b[3], 0)); ctx.fillStyle = gr; ctx.fillRect(0, 0, W(), H()); });
        [[-0.55, 0.32, 0.20, C.ground], [0.7, -0.12, 0.09, C.accent]].forEach(function (pl) {
          var x = W() * (0.5 + pl[0]) + off * 0.9, y = H() * (0.5 - pl[1] * 0.5 + 0.05), r = Math.min(W(), H()) * pl[2];
          var gr = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r); gr.addColorStop(0, mix(pl[3], '#ffffff', 0.45)); gr.addColorStop(1, mix(pl[3], '#000000', 0.55));
          ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
        });
        starField(st); dotTrail(st, 0.9, C.accent, 0.9, true);
      }
    };
    function eachCopy(st, s0, lo, hi, fn) { var D = st.g.D; for (var s = s0 + Math.ceil((lo - s0) / D) * D; s <= hi; s += D) fn(s); }
    function cloudField(st, dens, y0, yv, lat, a, size, color, dense) {
      var q = st.g, key = cfg.scene + '|' + q.D;
      if (!cache.clouds || cache.clouds.key !== key) {
        var r = rng(7), arr = [], n = Math.round(dens * q.D);
        for (var i = 0; i < n; i++) arr.push({ s: r() * q.D, l: (r() * 2 - 1) * lat, y: y0 - r() * 5 * (yv * 4) + (dense ? r() * 2 : 0), z: size * (0.6 + r() * 1.1) });
        cache.clouds = { key: key, arr: arr };
      }
      var vis = [], lo = st.sCam - st.S.back, hi = st.sCam + st.S.far * 1.1;
      cache.clouds.arr.forEach(function (c) {
        if (Math.abs(c.l) < 3.2 && !dense) return;
        eachCopy(st, c.s, lo, hi, function (s) { var pp = st.pa.at(s), p = P3(pp.x + Math.cos(pp.th) * c.l, c.y, pp.z - Math.sin(pp.th) * c.l); if (p) vis.push([p, c]); });
      });
      vis.sort(function (a2, b2) { return b2[0].z - a2[0].z; });
      vis.forEach(function (v) {
        var p = v[0], c = v[1], r = c.z * p.k * 0.5, al = a * (1 - sstep(st.S.far * 0.6, st.S.far, p.z) * (cfg.fade ? cfg.fadeStrength : 0));
        ctx.fillStyle = rgba(color, 0.88 * al);
        [[0, 0, 1], [-0.7, 0.12, 0.72], [0.75, 0.1, 0.8], [0.2, -0.28, 0.7]].forEach(function (b) { ctx.beginPath(); ctx.ellipse(p.x + b[0] * r, p.y + b[1] * r * 0.4, r * b[2], r * b[2] * 0.42, 0, 0, TAU); ctx.fill(); });
      });
    }
    function dotTrail(st, y, color, alpha, glow) {
      var pa = st.pa, S = st.S, dd = S.P / Math.round(S.P / 1.6), lo = st.sCam - S.back + 1, hi = st.sCam + S.far;
      for (var m = Math.floor(lo / dd); m * dd < hi; m++) {
        var a = pa.at(m * dd), p = P3(a.x, y, a.z); if (!p) continue;
        var al = alpha * (1 - sstep(S.far * 0.55, S.far, p.z) * (cfg.fade ? cfg.fadeStrength : 0));
        var r = Math.min(Math.max(1.2, p.k * 0.07), Math.min(cfg.w, cfg.h) * 0.012); ctx.fillStyle = rgba(color, al);
        if (glow) { ctx.fillStyle = rgba(color, al * 0.25); ctx.beginPath(); ctx.arc(p.x, p.y, r * 3, 0, TAU); ctx.fill(); ctx.fillStyle = rgba(color, al); }
        ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fill();
      }
    }
    function starField(st) {
      var q = st.g, key = q.D;
      if (!cache.stars || cache.stars.key !== key) { var r = rng(3), a = [], n = Math.min(4000, Math.round(1.6 * q.D)); for (var i = 0; i < n; i++) a.push({ s: r() * q.D, x: (r() * 2 - 1) * 46, y: (r() * 2 - 1) * 26, b: r() }); cache.stars = { key: key, a: a }; }
      var pa = st.pa, lo = st.sCam - st.S.back, hi = st.sCam + st.S.far;
      cache.stars.a.forEach(function (o) {
        eachCopy(st, o.s, lo, hi, function (s) {
          var pp = pa.at(s), x = pp.x + Math.cos(pp.th) * o.x, z = pp.z - Math.sin(pp.th) * o.x;
          var p = P3(x, o.y + camY, z), q2 = P3(x, o.y + camY, z + 0.5 * Math.cos(camTh)); if (!p) return;
          var al = (0.35 + o.b * 0.65) * (1 - sstep(st.S.far * 0.6, st.S.far, p.z) * (cfg.fade ? cfg.fadeStrength : 0.15));
          ctx.strokeStyle = rgba(C.text, al); ctx.lineWidth = Math.max(0.8, p.k * 0.035 * (0.5 + o.b)); ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(p.x, p.y); var ex = q2 ? q2.x : p.x, ey = q2 ? q2.y : p.y; ctx.lineTo(p.x + (ex - p.x) * 0.9, p.y + (ey - p.y) * 0.9); ctx.stroke();
        });
      });
    }

    /* items (photos) ----------------------------------------------------- */
    function layoutSide(i) { return cfg.layout === 'left' ? -1 : cfg.layout === 'right' ? 1 : cfg.layout === 'center' ? 0 : (i % 2 ? 1 : -1); }
    function drawItems(st) {
      var S = st.S, q = st.g, list = [], toeA = cfg.layout === 'center' ? 0 : cfg.toe, lo = st.sCam - S.back - 2, hi = st.sCam + S.far * 1.15;
      items.forEach(function (it, i) {
        var base = 4.1 * cfg.photoSize, pw = Math.min(base * Math.sqrt(it.ar), 6 * cfg.photoSize), ph = pw / it.ar, side = layoutSide(i);
        var lat = side * (S.roadW / 2 + pw / 2 * Math.cos(toeA) + (cfg.scene === 'road' ? -0.25 : 0.1));
        var s0 = i * q.e;
        eachCopy(st, s0, lo, hi, function (s) {
          var pp = st.pa.at(s), cx = pp.x + Math.cos(pp.th) * lat, cz = pp.z - Math.sin(pp.th) * lat, d = P3(cx, 0, cz);
          list.push({ it: it, i: i, cx: cx, cz: cz, th: pp.th + side * toeA, pw: pw, ph: ph, side: side, zc: d ? d.z : -1 });
        });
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
      var base = P3(o.cx, 0, o.cz), sw = Math.hypot(TR.x - TL.x, TR.y - TL.y), blurAmt = 1 - sstep(1.3, 8.5, o.zc);
      ctx.save(); ctx.globalAlpha = al;
      if (cfg.shadow && base && cfg.scene !== 'space' && cfg.scene !== 'flight') { ctx.fillStyle = 'rgba(16,19,24,' + (cfg.scene === 'clouds' ? 0.12 : 0.13) + ')'; ctx.beginPath(); ctx.ellipse(base.x, base.y, sw * 0.46, sw * 0.075, 0, 0, TAU); ctx.fill(); }
      if (cfg.scene === 'ocean' && base) { ctx.strokeStyle = rgba('#ffffff', 0.55 * al); ctx.lineWidth = Math.max(1, sw * 0.01); [0.22, 0.34].forEach(function (k) { ctx.beginPath(); ctx.ellipse(base.x, base.y, sw * k, sw * k * 0.17, 0, 0, TAU); ctx.stroke(); }); }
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
      if (cfg.scene === 'space') { var gx = (TL.x + BR.x) / 2, gy = (TL.y + BR.y) / 2, gr = ctx.createRadialGradient(gx, gy, sw * 0.1, gx, gy, sw * 0.95); gr.addColorStop(0, rgba(C2.accent, 0.35 * al)); gr.addColorStop(1, rgba(C2.accent, 0)); ctx.fillStyle = gr; ctx.fillRect(gx - sw, gy - sw, sw * 2, sw * 2); }
      var m = cfg.matte / 100 * Math.min(PWl, PHl), rad = cfg.radius / 100 * Math.min(PWl, PHl);
      quad(ctx, TL, TR, BL, PWl, PHl);
      if (cfg.shadow) { ctx.shadowColor = 'rgba(16,19,24,0.24)'; ctx.shadowBlur = (sw * 0.1) * pxs; ctx.shadowOffsetY = (sw * 0.035) * pxs; }
      rr(ctx, 0, 0, PWl, PHl, rad); ctx.fillStyle = m > 0 ? '#ffffff' : mix(C2.bg, C2.ground, 0.5); ctx.fill(); ctx.shadowColor = 'transparent';
      ctx.save(); rr(ctx, m, m, PWl - 2 * m, PHl - 2 * m, Math.max(0, rad - m * 0.6)); ctx.clip();
      if (it.img) {
        var bl = blurAmt > 0.02 ? blurOf(it) : null;
        if (bl) { ctx.drawImage(bl, m, m, PWl - 2 * m, PHl - 2 * m); ctx.globalAlpha = al * (1 - blurAmt); }
        ctx.drawImage(it.img, m, m, PWl - 2 * m, PHl - 2 * m); ctx.globalAlpha = al;
      } else { ctx.fillStyle = mix(C2.bg, C2.ground, 0.4); ctx.fillRect(0, 0, PWl, PHl); }
      ctx.restore();
      var title = it.p.title, sub = it.p.sub, show = it.p.callout !== false && (title || sub);
      if (cfg.labels === 'plate' && show) {
        var plH = Math.max(110, PWl * 0.2), plW = PWl * 0.9, gap = 0.12 * o.ph, plateBLw = [o.cx - rx * plW / K / 2, y0 - gap - plH / K, o.cz - rz * plW / K / 2], plateTLw = [plateBLw[0], y0 - gap, plateBLw[2]];
        var plateTRw = [o.cx + rx * plW / K / 2, y0 - gap, o.cz + rz * plW / K / 2];
        var A1 = P3.apply(null, plateTLw), A2 = P3.apply(null, plateTRw), A3 = P3.apply(null, plateBLw);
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
      if (cfg.labels === 'bubble' && show && o.zc > 5 && o.zc < S.far * 0.92) bubble(o, TL, TR, sw, al, title, sub);
    }
    function bubble(o, TL, TR, sw, al, title, sub) {
      var W0 = cfg.w, H0 = cfg.h, far = sc().far, pop = sstep(far * 0.9, far * 0.62, o.zc), sz = clamp(sw * 0.17, 14, W0 * 0.04);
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

    /* soft fade overlay (only when fade is on) ---------------------------- */
    function drawFade(st) {
      var W0 = cfg.w, H0 = cfg.h, k = cfg.fadeStrength, hz = (cfg.scene === 'space') ? null : HY;
      var haze = mix(C.bg, '#ffffff', 0.5);
      if (cfg.scene === 'road') haze = mix(C.bg, C.ground, 0.14);
      if (cfg.scene === 'flight') haze = mix(C.bg, '#ffffff', 0.55);
      if (cfg.scene === 'clouds') haze = mix(C.ground, C.bg, 0.2);
      if (cfg.scene === 'space') haze = C.bg;
      ctx.save();
      if (hz !== null && cfg.scene !== 'clouds') {
        var g2 = ctx.createLinearGradient(0, hz - H0 * 0.01, 0, hz + H0 * (0.04 + 0.2 * k)); g2.addColorStop(0, rgba(haze, 0.95 * k)); g2.addColorStop(0.35, rgba(haze, 0.55 * k)); g2.addColorStop(1, rgba(haze, 0)); ctx.fillStyle = g2; ctx.fillRect(0, hz - H0 * 0.01, W0, H0 * (0.05 + 0.2 * k));
      }
      var eb = H0 * 0.07 * (0.4 + k), side = W0 * 0.09 * (0.4 + k);
      var gb = ctx.createLinearGradient(0, H0 - eb, 0, H0); gb.addColorStop(0, rgba(haze, 0)); gb.addColorStop(1, rgba(haze, 0.9 * k)); ctx.fillStyle = gb; ctx.fillRect(0, H0 - eb, W0, eb);
      var gl = ctx.createLinearGradient(0, 0, side, 0); gl.addColorStop(0, rgba(haze, 0.85 * k)); gl.addColorStop(1, rgba(haze, 0)); ctx.fillStyle = gl; ctx.fillRect(0, 0, side, H0);
      var gr2 = ctx.createLinearGradient(W0 - side, 0, W0, 0); gr2.addColorStop(0, rgba(haze, 0)); gr2.addColorStop(1, rgba(haze, 0.85 * k)); ctx.fillStyle = gr2; ctx.fillRect(W0 - side, 0, side, H0);
      var gt = ctx.createLinearGradient(0, 0, 0, eb); gt.addColorStop(0, rgba(haze, 0.8 * k)); gt.addColorStop(1, rgba(haze, 0)); ctx.fillStyle = gt; ctx.fillRect(0, 0, W0, eb);
      ctx.restore();
    }

    function drawPlane(st) {
      var W0 = cfg.w, H0 = cfg.h, s = Math.min(W0, H0) * 0.055, x = W0 / 2 + Math.sin(cyc(1.1, st.dur, st.u)) * s * 0.3, y = H0 * 0.8;
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(cyc(0.9, st.dur, st.u)) * 0.05); ctx.fillStyle = C.text; ctx.globalAlpha = 0.92;
      ctx.beginPath(); ctx.moveTo(0, -s * 1.1); ctx.lineTo(s * 0.9, s * 0.8); ctx.lineTo(0, s * 0.4); ctx.lineTo(-s * 0.9, s * 0.8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = C.accent; ctx.beginPath(); ctx.moveTo(0, -s * 1.1); ctx.lineTo(0, s * 0.4); ctx.lineTo(-s * 0.9, s * 0.8); ctx.closePath(); ctx.globalAlpha = 0.9; ctx.fill(); ctx.restore();
    }

    /* planet ---------------------------------------------------------------- */
    function planetDots() {
      if (cache.dots) return cache.dots;
      var r = rng(21), dots = [], Nn = 9000;
      function noise(x, y, z) { return Math.sin(x * 3.1 + Math.sin(y * 2.3) * 1.7) * Math.sin(y * 2.7 + Math.cos(z * 3.3)) + Math.sin(z * 4.1 + x * 1.3) * 0.5 + Math.sin(x * 7 + y * 5 + z * 3) * 0.25; }
      for (var i = 0; i < Nn; i++) { var u = r() * 2 - 1, a = r() * TAU, q = Math.sqrt(1 - u * u), x = q * Math.cos(a), y = u, z = q * Math.sin(a); dots.push([x, y, z, noise(x, y, z) > -0.05 ? 1 : 0]); }
      return cache.dots = dots;
    }
    function drawPlanet(st) {
      var t = st.t, u = st.u, W0 = cfg.w, H0 = cfg.h, cx = W0 / 2, cy = H0 * 0.5, R = Math.min(W0, H0) * (0.36 + 0.02 * Math.sin(cyc(0.4, st.dur, u))), n = Math.max(items.length, 1);
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W0, H0);
      var rs = rng(5); ctx.fillStyle = rgba(C.text, 0.5); for (var i = 0; i < 90; i++) { var x = rs() * W0, y = rs() * H0, z = rs(); ctx.globalAlpha = 0.15 + 0.4 * z; ctx.fillRect(x, y, 1 + z * 1.5, 1 + z * 1.5); } ctx.globalAlpha = 1;
      var gl = ctx.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * 1.3); gl.addColorStop(0, rgba(C.ground, 0.45)); gl.addColorStop(1, rgba(C.ground, 0)); ctx.fillStyle = gl; ctx.fillRect(0, 0, W0, H0);
      var sg = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R); sg.addColorStop(0, mix(C.ground, '#ffffff', 0.25)); sg.addColorStop(1, mix(C.ground, '#000000', 0.62));
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill();
      var rot = -u * TAU, tilt = -0.42;
      function rotp(lat, lon) { var x = Math.cos(lat) * Math.sin(lon + rot), y = Math.sin(lat), z = Math.cos(lat) * Math.cos(lon + rot); var y2 = y * Math.cos(tilt) - z * Math.sin(tilt), z2 = y * Math.sin(tilt) + z * Math.cos(tilt); return { x: x, y: y2, z: z2 }; }
      planetDots().forEach(function (d) {
        if (!d[3]) return; var lat = Math.asin(d[1]), lon = Math.atan2(d[0], d[2]), p = rotp(lat, lon); if (p.z < 0.02) return;
        ctx.fillStyle = rgba(mix(C.ground, '#ffffff', 0.7), 0.35 + 0.4 * p.z);
        ctx.beginPath(); ctx.arc(cx + p.x * R, cy - p.y * R, Math.max(1.2, R * 0.0085 * (0.4 + p.z)), 0, TAU); ctx.fill();
      });
      ctx.strokeStyle = rgba(C.text, 0.07); ctx.lineWidth = 1;
      for (var la = -60; la <= 60; la += 30) { ctx.beginPath(); var f = true; for (var lo = -Math.PI; lo <= Math.PI + 0.05; lo += 0.08) { var p = rotp(la * Math.PI / 180, lo); if (p.z < 0) { f = true; continue; } var X = cx + p.x * R, Y = cy - p.y * R; if (f) { ctx.moveTo(X, Y); f = false; } else ctx.lineTo(X, Y); } ctx.stroke(); }
      var mm = n >= 5 ? 2 : 1, route = function (i) { return [0.5 * Math.sin(TAU * i * mm / n + 0.6), TAU * i / n]; };
      ctx.setLineDash([R * 0.012, R * 0.022]); ctx.lineCap = 'round'; ctx.strokeStyle = rgba(C.accent, 0.9); ctx.lineWidth = Math.max(2, R * 0.009); ctx.beginPath(); var first = true;
      for (var uu = 0; uu <= n + 0.001; uu += 0.04) { var rt = route(uu), p2 = rotp(rt[0], rt[1]); if (p2.z < 0.03) { first = true; continue; } var X2 = cx + p2.x * R, Y2 = cy - p2.y * R; if (first) { ctx.moveTo(X2, Y2); first = false; } else ctx.lineTo(X2, Y2); }
      ctx.stroke(); ctx.setLineDash([]);
      var arr = items.map(function (it, i) { var rt = route(i), p = rotp(rt[0], rt[1]); return { it: it, i: i, p: p }; }).sort(function (a, b) { return a.p.z - b.p.z; });
      arr.forEach(function (o) {
        var p = o.p, vis = cfg.fade ? sstep(0.02, 0.32 + (1 - cfg.fadeStrength) * 0.2, p.z) : (p.z > 0.08 ? 1 : 0); if (vis <= 0.01) return;
        var X = cx + p.x * R, Y = cy - p.y * R, base = R * 0.36 * cfg.photoSize * (0.55 + 0.45 * p.z), ar = o.it.ar, pw = base * Math.sqrt(ar), ph = base / Math.sqrt(ar); pw = Math.min(pw, base * 1.5); ph = pw / ar;
        var lift = (cfg.poles === 'none' ? 0.1 : 0.45) * R * (0.5 + 0.5 * p.z), nx = p.x, ny = -p.y; var len = Math.hypot(nx, ny) || 1;
        var px = X + (nx / len) * lift * 0.35, py = Y - lift;
        ctx.save(); ctx.globalAlpha = vis;
        ctx.fillStyle = rgba(C.accent, 0.95); ctx.beginPath(); ctx.arc(X, Y, Math.max(3, R * 0.012), 0, TAU); ctx.fill();
        if (cfg.poles !== 'none') { ctx.strokeStyle = C.pole; ctx.lineWidth = Math.max(2, R * 0.008); ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(px, py); ctx.stroke(); }
        var left = px - pw / 2, top = py - ph, rad = cfg.radius / 100 * Math.min(pw, ph), m = cfg.matte / 100 * Math.min(pw, ph);
        if (cfg.shadow) { ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = (pw * 0.12) * pxs; ctx.shadowOffsetY = (pw * 0.04) * pxs; }
        rr(ctx, left, top, pw, ph, rad); ctx.fillStyle = m > 0 ? '#fff' : mix(C.bg, C.ground, 0.4); ctx.fill(); ctx.shadowColor = 'transparent';
        ctx.save(); rr(ctx, left + m, top + m, pw - 2 * m, ph - 2 * m, Math.max(0, rad - m * 0.6)); ctx.clip(); if (o.it.img) ctx.drawImage(o.it.img, left + m, top + m, pw - 2 * m, ph - 2 * m); ctx.restore();
        var title = o.it.p.title, sub = o.it.p.sub, show = o.it.p.callout !== false && (title || sub);
        if (show && (cfg.labels === 'plate' || cfg.labels === 'bubble')) {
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

    /* caption (bottom, follows the photo you are passing) + title ----------- */
    function drawCaption(st) {
      if (cfg.labels !== 'caption' || !items.length) return;
      var W0 = cfg.w, H0 = cfg.h, u = Math.min(W0, H0) / 1080, x = focusX(st.t), m0 = Math.floor(x), a1 = sstep(0.4, 0.6, x - m0), n = items.length;
      var yb = H0 - Math.max(150 * u, H0 * 0.075) - (cfg.safe ? H0 * 0.06 : 0);
      var sc0 = ctx.createLinearGradient(0, yb - 260 * u, 0, H0), sbg = cfg.scene === 'road' ? mix(C.bg, C.ground, 0.14) : (lum(C.bg) > 0.5 ? mix(C.bg, '#ffffff', 0.3) : C.bg);
      sc0.addColorStop(0, rgba(sbg, 0)); sc0.addColorStop(0.55, rgba(sbg, 0.82)); sc0.addColorStop(1, rgba(sbg, 0.96)); ctx.fillStyle = sc0; ctx.fillRect(0, yb - 260 * u, W0, H0 - yb + 260 * u);
      [[m0, 1 - a1, -1], [m0 + 1, a1, 1]].forEach(function (e) {
        var al = e[1]; if (al <= 0.01) return;
        var idx = ((e[0] % n) + n) % n, it = items[idx], p = it.p; if (p.callout === false || !(p.title || p.sub)) return;
        var dy = (1 - al) * 30 * u * e[2];
        ctx.save(); ctx.globalAlpha = al; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
        var y = yb + dy;
        if (cfg.counter) { ctx.font = '600 ' + 26 * u + 'px "' + cfg.font + '",system-ui,sans-serif'; ctx.fillStyle = C.accent; ctx.fillText(String(idx + 1).padStart(2, '0') + '  /  ' + String(n).padStart(2, '0'), W0 / 2, y - 70 * u); }
        ctx.font = '700 ' + 62 * u + 'px "' + cfg.font + '",system-ui,sans-serif'; ctx.fillStyle = C.text;
        var tl = wrap(ctx, p.title || '', W0 * 0.86, 1); ctx.fillText(tl[0] || '', W0 / 2, y);
        if (p.sub) { ctx.globalAlpha = al * 0.68; ctx.font = '500 ' + 32 * u + 'px "' + cfg.font + '",system-ui,sans-serif'; ctx.fillText(wrap(ctx, p.sub, W0 * 0.86, 1)[0] || '', W0 / 2, y + 48 * u); }
        ctx.restore();
      });
    }
    function drawOverlay(st) {
      var W0 = cfg.w, H0 = cfg.h, u = Math.min(W0, H0) / 1080;
      ctx.save(); ctx.setTransform(pxs, 0, 0, pxs, 0, 0);
      drawCaption(st);
      if (cfg.title || cfg.subtitle) {              // constant: a loop has no intro
        ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
        var ts = 76 * u, y = cfg.titlePos === 'bottom' ? H0 * 0.86 : H0 * (H0 > W0 ? 0.13 : 0.14);
        ctx.font = '700 ' + ts + 'px "' + cfg.font + '",system-ui,sans-serif'; ctx.fillStyle = C.text;
        var tl = wrap(ctx, cfg.title, W0 * 0.86, 2); tl.forEach(function (l, i) { ctx.fillText(l, W0 / 2, y + i * ts * 1.08); });
        if (cfg.subtitle) { ctx.globalAlpha = 0.75; ctx.font = '500 ' + ts * 0.42 + 'px "' + cfg.font + '",system-ui,sans-serif'; ctx.fillText(wrap(ctx, cfg.subtitle, W0 * 0.86, 1)[0], W0 / 2, y + tl.length * ts * 1.08 + ts * 0.1); }
        ctx.globalAlpha = 1;
      }
      ctx.restore();
    }

    /* playback ----------------------------------------------------------- */
    function frame(now) {
      if (!playing) return; var d = duration(), t = (now - t0) / 1000 + tOff;
      if (t >= d) { if (cfg.loop) { t = t % d; t0 = now; tOff = t; } else { render(d); pause(); emit('end'); return; } }
      render(t); emit('tick', t); raf = requestAnimationFrame(frame);
    }
    function play() { if (playing) return; if (curT >= duration() - 0.02 && !cfg.loop) curT = 0; playing = true; tOff = curT; t0 = performance.now(); raf = requestAnimationFrame(frame); emit('state', true); }
    function pause() { playing = false; cancelAnimationFrame(raf); emit('state', false); }
    function seek(t) { var d = duration(); t = cfg.loop ? ((t % d) + d) % d : clamp(t, 0, d); if (playing) { tOff = t; t0 = performance.now(); } curT = t; render(t); emit('tick', t); }

    cfg = Object.assign(cfg, userCfg || {}); delete cfg.brand;
    canvas.width = Math.round(cfg.w * pxs); canvas.height = Math.round(cfg.h * pxs); syncPhotos(); render(0);
    return api;
  }

  /* ------------------------------------------------ declarative embed: <canvas data-wayreel='{...}'> */
  function mountAll() {
    var els = document.querySelectorAll('canvas[data-wayreel]');
    Array.prototype.forEach.call(els, function (el) {
      if (el.__wr) return; var cfg = {}; try { cfg = JSON.parse(el.getAttribute('data-wayreel') || '{}'); } catch (e) { }
      if (!cfg.w) { cfg.w = el.width || 1080; cfg.h = el.height || 1920; }
      if (cfg.samples) { cfg.photos = samples(cfg.samples === true ? undefined : +cfg.samples); }
      var inst = create(el, cfg); el.__wr = inst;
      if (el.hasAttribute('data-autoplay') || cfg.autoplay !== false) {
        if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { e[0].isIntersecting ? inst.play() : inst.pause(); }, { threshold: 0.15 }).observe(el); else inst.play();
      }
    });
  }
  if (typeof document !== 'undefined') { if (document.readyState !== 'loading') setTimeout(mountAll); else document.addEventListener('DOMContentLoaded', mountAll); }

  g.Wayreel = { create: create, mount: mountAll, scenes: SCENES, defaults: DEFAULTS, samples: samples, loadImage: loadImage, util: { mix: mix, rgba: rgba, lum: lum, onColor: onColor }, version: '2.0.0' };
})(typeof window !== 'undefined' ? window : this);
