/* Wayreel Studio – editor UI. Everything runs in the browser; photos never leave the device.
   Created by Rakhesh Karnati · https://rakhesh-design.vercel.app */
(function () {
  'use strict';
  var W = window.Wayreel, $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var clamp = function (x, a, b) { return Math.max(a, Math.min(b, x)); };
  var PRESETS = [
    { n: 'Reel · Story · Short', s: '9:16', w: 1080, h: 1920 }, { n: 'Instagram portrait', s: '4:5', w: 1080, h: 1350 },
    { n: 'Square post', s: '1:1', w: 1080, h: 1080 }, { n: 'YouTube · landscape', s: '16:9', w: 1920, h: 1080 },
    { n: 'X / Twitter', s: '16:9', w: 1600, h: 900 }, { n: 'LinkedIn feed', s: '1.91:1', w: 1200, h: 627 },
    { n: 'Pinterest', s: '2:3', w: 1000, h: 1500 }, { n: 'Website hero', s: '21:9', w: 2100, h: 900 }
  ];
  var LOOKS = [
    { id: 'drive', n: 'Drive', cfg: { poles: 'none', labels: 'caption', toe: 0.45, radius: 14, matte: 0, shadow: true } },
    { id: 'signs', n: 'Sign boards', cfg: { poles: 'single', labels: 'plate', toe: 0, radius: 10, matte: 0, shadow: true } },
    { id: 'bubbles', n: 'Bubbles', cfg: { poles: 'none', labels: 'bubble', toe: 0.3, radius: 18, matte: 2, shadow: true } }
  ];
  var FONTS = ['Space Grotesk', 'Inter', 'Instrument Serif', 'JetBrains Mono'];
  var S = { photos: [], pool: {}, samples: true, expScale: 1, fps: 30, laps: 1, music: null, tab: 'look', exporting: false, cancel: false, outUrl: null, cur: -1 };
  var cv = $('#cv'), frame = $('#frame'), view = $('#view');
  var isMobile = function () { return window.matchMedia('(max-width:1100px)').matches; };
  var eng = W.create(cv, { scene: 'road', w: 1080, h: 1920, photos: [] });
  var ICON = {
    grip: '<svg viewBox="0 0 14 20" fill="currentColor"><circle cx="4" cy="4" r="1.7"/><circle cx="10" cy="4" r="1.7"/><circle cx="4" cy="10" r="1.7"/><circle cx="10" cy="10" r="1.7"/><circle cx="4" cy="16" r="1.7"/><circle cx="10" cy="16" r="1.7"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
    text: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 7V5h14v2M12 5v14M9 19h6"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>'
  };

  /* ------------------------------------------------------------ utilities */
  function toast(msg) { var t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(function () { t.classList.remove('on'); }, 3200); }
  function fmtT(t) { t = Math.max(0, t); var m = Math.floor(t / 60), s = Math.floor(t % 60); return m + ':' + String(s).padStart(2, '0'); }
  function cleanName(n) { n = n.replace(/\.[a-z0-9]+$/i, '').replace(/[-_]+/g, ' ').trim(); if (/^(img|dsc|pxl|photo|image|screenshot|whatsapp|mvimg|wp)[\s]?\d*/i.test(n) || /^\d+$/.test(n)) return ''; return n.length > 30 ? n.slice(0, 30) : n; }
  function thumbOf(img) { var c = document.createElement('canvas'), w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, k = 130 / Math.max(w, h); c.width = Math.round(w * k); c.height = Math.round(h * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', 0.72); }
  function shrink(img, max) { var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, k = Math.min(1, max / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c; }
  function curCols() { var p = W.scenes[eng.cfg.scene].pal[0]; return Object.assign({ bg: p[1], ground: p[2], accent: p[3], text: p[4], pole: p[5] }, eng.cfg.colors || {}); }
  function previewScale() { var w = eng.cfg.w, h = eng.cfg.h, cap = isMobile() ? 900 : 1280; return clamp(cap / Math.max(w, h), 0.3, 1); }
  function reg(p) { S.pool[p.id] = p; return p; }

  /* ------------------------------------------------------------ photos */
  function samplePhotos() {
    S.samples = true; S.photos = [];
    W.samples().forEach(function (s, i) { S.photos.push(reg({ id: 's' + i, src: s.src, title: s.title, sub: s.sub, callout: true, thumb: s.src, sample: true })); });
  }
  function applyPhotos(keepTime) { eng.set({ photos: S.photos }); if (!keepTime) eng.seek(0); updateTime(); renderPhotoList(); syncControls(); }
  function addFiles(files) {
    files = Array.prototype.slice.call(files || []);
    var imgs = files.filter(function (f) { return /^image\//.test(f.type) || /\.(jpe?g|png|webp|gif|avif|heic|heif)$/i.test(f.name); });
    if (!imgs.length) { toast('Please choose image files (JPG, PNG, WebP).'); return; }
    if (S.samples) { S.photos = []; S.samples = false; }
    var chain = Promise.resolve(), added = 0;
    imgs.forEach(function (f) {
      chain = chain.then(function () {
        if (S.photos.length >= 24) return;
        var url = URL.createObjectURL(f);
        return W.loadImage(url).then(function (im) {
          var c = shrink(im, 1600); URL.revokeObjectURL(url);
          S.photos.push(reg({ id: 'u' + Date.now() + Math.random().toString(16).slice(2, 6), img: c, title: cleanName(f.name), sub: '', callout: true, thumb: thumbOf(c) })); added++;
        }).catch(function () { URL.revokeObjectURL(url); toast('Could not read ' + f.name + (/hei[cf]$/i.test(f.name) ? ' (HEIC is not supported by this browser – export as JPG first)' : '')); });
      });
    });
    chain.then(function () { if (added) { if (S.photos.length >= 24) toast('Maximum of 24 photos reached.'); applyPhotos(); } else if (!S.photos.length) { samplePhotos(); applyPhotos(); } });
  }
  function card(p, i) {
    return '<div class="ph" data-i="' + i + '"><button class="grip" aria-label="Drag to reorder photo ' + (i + 1) + '. Use arrow up or down keys." data-a="grip">' + ICON.grip + '</button><img class="th" alt="Photo ' + (i + 1) + ' – tap to preview" data-a="go" src="' + esc(p.thumb || p.src || '') + '">' +
      '<div class="f"><input type="text" data-f="title" maxlength="60" placeholder="Caption" value="' + esc(p.title) + '" aria-label="Caption for photo ' + (i + 1) + '"><input class="s" type="text" data-f="sub" maxlength="60" placeholder="Small line (optional)" value="' + esc(p.sub) + '" aria-label="Small line for photo ' + (i + 1) + '"></div>' +
      '<div class="b"><button data-a="co" class="' + (p.callout !== false ? 'on' : '') + '" title="Show caption for this photo" aria-label="Show caption">' + ICON.text + '</button><button data-a="rm" title="Remove photo" aria-label="Remove photo ' + (i + 1) + '">' + ICON.trash + '</button></div></div>';
  }
  function renderPhotoList() {
    var box = $('#plist'); if (!box) return;
    box.innerHTML = S.photos.map(card).join(''); S.cur = -1; markCur();
    $('#pcount').textContent = S.samples ? 'Sample photos. Add yours to replace them.' : S.photos.length + ' photo' + (S.photos.length === 1 ? '' : 's') + ' · drag the handle to reorder';
  }
  function markCur() {
    if (!S.photos.length) return; var i = eng.indexAt(eng.time); if (i === S.cur) return; S.cur = i;
    $$('#plist .ph').forEach(function (r, k) { r.classList.toggle('cur', k === i); });
  }
  function photosUI() {
    return '<div id="photosUI"><div class="h">Your photos</div><label class="drop" id="drop">' + ICON.plus + '<span><b>Add photos</b><br>Choose, or drop images here</span><input id="file" type="file" accept="image/*" multiple hidden></label><p class="note" id="pcount"></p><div class="pl" id="plist" style="margin-top:12px"></div></div>';
  }
  function move(from, to) { if (to < 0 || to >= S.photos.length || from === to) return; S.photos.splice(to, 0, S.photos.splice(from, 1)[0]); applyPhotos(true); eng.seek(eng.timeOf(to)); }
  function wirePhotos() {
    var root = $('#photosUI'), list = $('#plist', root);
    $('#file', root).addEventListener('change', function (e) { addFiles(e.target.files); e.target.value = ''; });
    var drop = $('#drop', root);
    ['dragenter', 'dragover'].forEach(function (n) { drop.addEventListener(n, function (e) { e.preventDefault(); drop.classList.add('over'); }); });
    ['dragleave', 'drop'].forEach(function (n) { drop.addEventListener(n, function (e) { e.preventDefault(); drop.classList.remove('over'); }); });
    drop.addEventListener('drop', function (e) { addFiles(e.dataTransfer.files); });
    list.addEventListener('input', function (e) { var r = e.target.closest('.ph'); if (!r || !e.target.dataset.f) return; S.photos[+r.dataset.i][e.target.dataset.f] = e.target.value; eng.render(eng.time); save(); });
    list.addEventListener('click', function (e) {
      var b = e.target.closest('[data-a]'); if (!b) return; var r = b.closest('.ph'), i = +r.dataset.i, a = b.dataset.a;
      if (a === 'rm') { S.photos.splice(i, 1); if (!S.photos.length) samplePhotos(); applyPhotos(true); }
      else if (a === 'co') { S.photos[i].callout = S.photos[i].callout === false; b.classList.toggle('on', S.photos[i].callout !== false); eng.render(eng.time); save(); }
      else if (a === 'go') { eng.seek(eng.timeOf(i)); }
    });
    list.addEventListener('keydown', function (e) { var g = e.target.closest('[data-a="grip"]'); if (!g) return; var i = +g.closest('.ph').dataset.i; if (e.key === 'ArrowUp') { e.preventDefault(); move(i, i - 1); var n = $$('#plist .grip')[i - 1]; if (n) n.focus(); } else if (e.key === 'ArrowDown') { e.preventDefault(); move(i, i + 1); var m2 = $$('#plist .grip')[i + 1]; if (m2) m2.focus(); } });
    /* drag to reorder (mouse, pen and touch) */
    list.addEventListener('pointerdown', function (e) {
      var g = e.target.closest('[data-a="grip"]'); if (!g || (e.button && e.button !== 0)) return; e.preventDefault();
      var rows = $$('.ph', list), row = g.closest('.ph'), from = rows.indexOf(row), rects = rows.map(function (r) { return r.getBoundingClientRect(); }), h = rects[from].height + 8, y0 = e.clientY, to = from;
      row.classList.add('drag'); g.setPointerCapture(e.pointerId);
      function mv(ev) {
        var dy = ev.clientY - y0; row.style.transform = 'translateY(' + dy + 'px)';
        var c = rects[from].top + rects[from].height / 2 + dy; to = 0; rects.forEach(function (r, k) { if (k !== from && r.top + r.height / 2 < c) to++; });
        rows.forEach(function (r, k) { if (k === from) return; var sh = 0; if (from < to && k > from && k <= to) sh = -h; else if (from > to && k < from && k >= to) sh = h; r.style.transition = 'transform .18s'; r.style.transform = sh ? 'translateY(' + sh + 'px)' : ''; });
      }
      function up() { g.removeEventListener('pointermove', mv); g.removeEventListener('pointerup', up); g.removeEventListener('pointercancel', up); rows.forEach(function (r) { r.style.transform = ''; r.style.transition = ''; r.classList.remove('drag'); }); if (to !== from) move(from, to); }
      g.addEventListener('pointermove', mv); g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
    });
    window.addEventListener('dragover', function (e) { e.preventDefault(); }); window.addEventListener('drop', function (e) { if (e.target.closest && e.target.closest('#drop')) return; e.preventDefault(); if (e.dataTransfer && e.dataTransfer.files.length) addFiles(e.dataTransfer.files); });
    renderPhotoList();
  }

  /* ------------------------------------------------------------ panes */
  function rg(k, label, min, max, step, fmt) { return '<div class="row"><label for="r_' + k + '">' + label + '</label><output id="o_' + k + '"></output><input type="range" id="r_' + k + '" data-k="' + k + '" min="' + min + '" max="' + max + '" step="' + step + '" data-fmt="' + (fmt || '') + '"></div>'; }
  function sg(k, opts) { return '<div class="seg" data-seg="' + k + '">' + opts.map(function (o) { return '<button data-v="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>'; }
  function tg(k, label) { return '<div class="sw"><span>' + label + '</span><button class="tg" data-tg="' + k + '" aria-label="' + label + '"></button></div>'; }
  function cp(k, label) { return '<label class="cp"><input type="color" data-c="' + k + '" aria-label="' + label + '"><span>' + label + '</span><code id="h_' + k + '"></code></label>'; }
  var PANES = {
    look: function () { return '<div class="h">Look</div><div class="looks" id="looks"></div><div class="h">Scene</div><div class="scn" id="scn"></div><p class="blurb" id="blurb"></p><div class="h">Colours</div><div class="pal" id="pal"></div><details><summary>Custom colours</summary><div><div class="cols">' + cp('bg', 'Background') + cp('ground', 'Surface') + cp('accent', 'Accent') + cp('text', 'Text') + cp('pole', 'Posts') + '<button class="btn sm" id="resetCols">Reset</button></div></div></details>'; },
    style: function () { return '<div class="h">Photos</div>' + rg('photoSize', 'Size', 0.6, 1.7, 0.05, 'x') + rg('radius', 'Rounded corners', 0, 50, 1, '%') + rg('matte', 'White border', 0, 8, 0.5, '%') + tg('shadow', 'Soft shadow') +
      '<div class="h">Caption</div>' + sg('labels', [['caption', 'Bottom'], ['plate', 'Sign'], ['bubble', 'Bubble'], ['off', 'None']]) + tg('counter', 'Show “01 / 08” counter') + '<p class="note">Edit each photo’s caption in the photo list.</p>' +
      '<div class="h">Layout</div>' + sg('layout', [['alternate', 'Zig-zag'], ['left', 'Left'], ['right', 'Right'], ['center', 'Centre']]) + sg('poles', [['none', 'No post'], ['single', 'One post'], ['twin', 'Two posts']]) +
      '<div class="h">Edges</div>' + sg('fade', [['0', 'Hard cut'], ['1', 'Soft fade']]) + rg('fadeStrength', 'Fade strength', 0.1, 1, 0.05, '%1') +
      '<div class="h">Title</div><input type="text" id="title" maxlength="70" placeholder="Title (optional)"><div style="height:8px"></div><input type="text" id="subtitle" maxlength="90" placeholder="Subtitle (optional)">' + sg('titlePos', [['top', 'Top'], ['bottom', 'Bottom']]) +
      '<label class="row" style="display:block"><span style="font-size:14px;color:var(--ink2)">Font</span><select id="font" style="margin-top:6px">' + FONTS.map(function (f) { return '<option>' + f + '</option>'; }).join('') + '</select></label>'; },
    motion: function () { return '<div class="h">Camera</div>' + rg('speed', 'Speed', 0.4, 2.5, 0.05, 'x') + rg('ease', 'Slow down near photos', 0, 0.6, 0.02, '%1') + rg('spacing', 'Distance between photos', 7, 22, 0.5, '') + rg('toe', 'Photos turn toward the road', 0, 0.8, 0.02, '%1') + rg('curve', 'Curviness', 0, 1.8, 0.05, 'x') + rg('camHeight', 'Camera height', 0.5, 1.8, 0.05, 'x') + rg('tilt', 'Camera tilt', 0, 1, 0.05, '%1') + '<p class="note" id="durNote"></p>'; },
    size: function () { return '<div class="h">Frame size</div><div class="sz" id="sz">' + PRESETS.map(function (p, i) { return '<button data-p="' + i + '">' + p.n + '<small>' + p.s + ' · ' + p.w + '×' + p.h + '</small></button>'; }).join('') + '</div><div class="h">Custom size</div><div class="wh"><input type="number" id="cw" min="160" max="4096" inputmode="numeric" aria-label="Width"><span>×</span><input type="number" id="ch" min="160" max="4096" inputmode="numeric" aria-label="Height"></div><button class="btn sm" id="applyWH" style="margin-top:10px;width:100%">Apply size</button><p class="note">Tip: turn on safe zones (the phone icon under the preview) to keep text clear of app buttons.</p>'; },
    export: function () { return '<div class="h">Your video</div><div class="sum" id="sum"></div>' +
      '<div class="h">Length</div>' + sg('laps', [['1', '1 loop'], ['2', '2 loops'], ['3', '3 loops']]) + '<p class="note">The reel repeats seamlessly. More loops just make the file longer.</p>' +
      '<div class="h">Quality</div>' + sg('expScale', [['1', 'Full size'], ['0.75', '75%'], ['0.5', '50%']]) + sg('fps', [['30', '30 fps'], ['60', '60 fps']]) +
      '<div class="h">Music <small>optional</small></div><label class="btn sm" style="display:flex"><span id="musicName">Add a music file</span><input id="music" type="file" accept="audio/*" hidden></label><button class="btn sm" id="musicRm" style="display:none;margin-top:8px;width:100%">Remove music</button>' +
      '<button class="btn pri" id="expBtn" style="width:100%;margin-top:20px;min-height:54px">Export video</button><div class="prog" id="prog"><i></i></div><p class="note" id="expNote">Records in real time in your browser, so a 20 second reel takes about 20 seconds. Keep this tab open.</p><div class="out" id="out"><video id="outv" controls playsinline loop></video><a class="btn pri" id="dl" style="width:100%;margin-top:10px">Download</a><p class="note" id="fmtNote"></p></div>' +
      '<div class="h">More</div><button class="btn sm" id="pngBtn" style="width:100%;margin-bottom:8px">Download current frame (PNG)</button><div class="cols"><button class="btn sm" id="saveBtn">Save project</button><label class="btn sm" style="display:flex">Open project<input id="openFile" type="file" accept=".json,application/json" hidden></label><button class="btn sm" id="linkBtn">Copy style link</button><button class="btn sm" id="embedBtn">Copy embed code</button></div><button class="btn sm" id="newBtn" style="width:100%;margin-top:8px">Start over</button>'; }
  };
  var TABS = [['photos', 'Photos', 'mobonly'], ['look', 'Look'], ['style', 'Style'], ['motion', 'Motion'], ['size', 'Size'], ['export', 'Export']];

  function buildPanes() {
    var tabs = $('#tabs'), panes = $('#panes');
    tabs.innerHTML = TABS.map(function (t) { return '<button role="tab" data-t="' + t[0] + '" class="' + (t[2] || '') + '">' + t[1] + '</button>'; }).join('');
    var h = '<div class="pane" data-pane="photos" id="paneP"></div>';
    ['look', 'style', 'motion', 'size', 'export'].forEach(function (k) { h += '<div class="pane" data-pane="' + k + '">' + PANES[k]() + '</div>'; });
    panes.innerHTML = h;
    $('#leftCol').innerHTML = photosUI(); wirePhotos();
    tabs.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) showTab(b.dataset.t, true); });
    panes.addEventListener('input', onInput); panes.addEventListener('click', onClick); panes.addEventListener('change', onInput);
    layoutPhotos(); matchMedia('(max-width:1100px)').addEventListener('change', function () { layoutPhotos(); fit(); eng.scale(previewScale()); });
    buildThumbs(); wireMisc();
  }
  function layoutPhotos() {
    var ui = $('#photosUI'), mob = isMobile(), target = mob ? $('#paneP') : $('#leftCol');
    if (ui.parentNode !== target) target.appendChild(ui);
    if (!mob && S.tab === 'photos') S.tab = 'look'; showTab(mob && !S.shown ? 'photos' : S.tab); S.shown = true;
  }
  function showTab(t, scroll) {
    S.tab = t; $$('#tabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.t === t); }); $$('.pane').forEach(function (p) { p.classList.toggle('on', p.dataset.pane === t); });
    if (t === 'export') summary();
    if (scroll && isMobile()) { var tb = $('#tabs'); window.scrollTo({ top: Math.max(0, tb.getBoundingClientRect().top + window.scrollY - $('.stage').offsetHeight - 70), behavior: 'smooth' }); }
  }
  function fmtVal(el, v) { var f = el.dataset.fmt; if (f === '%') return Math.round(v) + '%'; if (f === '%1') return Math.round(v * 100) + '%'; if (f === 'x') return (+v).toFixed(2).replace(/\.?0+$/, '') + '×'; return String(+(+v).toFixed(2)); }
  function lenNote() { var d = eng.duration; return 'Loop length: ' + Math.round(d) + ' s for ' + S.photos.length + ' photo' + (S.photos.length === 1 ? '' : 's') + '. Photos are spaced evenly around the loop, so the gap is rounded to fit. Speed and distance change the length.'; }
  function summary() {
    var box = $('#sum'); if (!box) return; var mime = pickMime(), ext = !mime ? '–' : mime.indexOf('mp4') > -1 ? 'MP4' : 'WebM', c = eng.cfg, d = eng.duration * S.laps;
    box.innerHTML = '<div><small>Format</small><b>' + ext + '</b></div><div><small>Size</small><b>' + Math.round(c.w * S.expScale) + '×' + Math.round(c.h * S.expScale) + '</b></div><div><small>Length</small><b>' + fmtT(d) + ' (' + Math.round(d) + ' s)</b></div><div><small>Photos</small><b>' + S.photos.length + '</b></div>';
  }
  function syncControls() {
    var c = eng.cfg;
    $$('[data-k]').forEach(function (el) { el.value = c[el.dataset.k]; var o = $('#o_' + el.dataset.k); if (o) o.textContent = fmtVal(el, c[el.dataset.k]); });
    $$('[data-seg]').forEach(function (g) { var k = g.dataset.seg, v = k === 'fade' ? (c.fade ? '1' : '0') : k === 'fps' ? String(S.fps) : k === 'expScale' ? String(S.expScale) : k === 'laps' ? String(S.laps) : String(c[k]); $$('button', g).forEach(function (b) { b.classList.toggle('on', b.dataset.v === v); }); });
    $$('[data-tg]').forEach(function (b) { b.classList.toggle('on', !!c[b.dataset.tg]); });
    var cc = curCols(); $$('[data-c]').forEach(function (i) { i.value = cc[i.dataset.c]; var h = $('#h_' + i.dataset.c); if (h) h.textContent = cc[i.dataset.c].toUpperCase(); });
    $$('#scn button').forEach(function (b) { b.classList.toggle('on', b.dataset.s === c.scene); });
    $$('#looks button').forEach(function (b) { var l = LOOKS[+b.dataset.l], on = Object.keys(l.cfg).every(function (k) { return c[k] === l.cfg[k]; }); b.classList.toggle('on', on); });
    var sc = W.scenes[c.scene]; if ($('#blurb')) $('#blurb').textContent = sc.blurb;
    var pal = $('#pal'); if (pal) pal.innerHTML = sc.pal.map(function (p, i) { var on = p[1] === cc.bg && p[2] === cc.ground && p[3] === cc.accent && p[4] === cc.text; return '<button data-pal="' + i + '" class="' + (on ? 'on' : '') + '"><span class="chip"><i style="background:' + p[1] + '"></i><i style="background:' + p[2] + '"></i><i style="background:' + p[3] + '"></i></span>' + p[0] + '</button>'; }).join('');
    $$('#sz button').forEach(function (b) { var p = PRESETS[+b.dataset.p]; b.classList.toggle('on', p.w === c.w && p.h === c.h); });
    if ($('#cw')) { $('#cw').value = c.w; $('#ch').value = c.h; }
    if ($('#title')) { $('#title').value = c.title; $('#subtitle').value = c.subtitle; $('#font').value = c.font; }
    if ($('#r_fadeStrength')) $('#r_fadeStrength').disabled = !c.fade;
    if ($('#r_toe')) $('#r_toe').disabled = c.layout === 'center';
    if ($('#durNote')) $('#durNote').textContent = lenNote();
    summary(); updateTime(); save();
  }
  function onInput(e) {
    var t = e.target;
    if (t.dataset.k) { var v = +t.value, k = t.dataset.k, p = {}; p[k] = v; eng.set(p); var o = $('#o_' + k); if (o) o.textContent = fmtVal(t, v); updateTime(); if ($('#durNote')) $('#durNote').textContent = lenNote(); save(); }
    else if (t.dataset.c) { var cc = Object.assign({}, curCols()); cc[t.dataset.c] = t.value; eng.set({ colors: cc }); var h = $('#h_' + t.dataset.c); if (h) h.textContent = t.value.toUpperCase(); $$('#pal button').forEach(function (b) { b.classList.remove('on'); }); save(); }
    else if (t.id === 'title' || t.id === 'subtitle') { var q = {}; q[t.id] = t.value; eng.set(q); save(); }
    else if (t.id === 'font') { loadFont(t.value).then(function () { eng.set({ font: t.value }); save(); }); }
    else if (t.id === 'music' && t.files[0]) { var f = t.files[0]; var r = new FileReader(); r.onload = function () { S.music = { name: f.name, buf: r.result }; $('#musicName').textContent = f.name.length > 28 ? f.name.slice(0, 26) + '…' : f.name; $('#musicRm').style.display = 'flex'; toast('Music added. It plays in the exported video.'); }; r.readAsArrayBuffer(f); }
    else if (t.id === 'openFile' && t.files[0]) { openProject(t.files[0]); t.value = ''; }
  }
  function onClick(e) {
    var b = e.target.closest('button'); if (!b) return;
    var seg = b.closest('[data-seg]');
    if (seg) { var k = seg.dataset.seg, v = b.dataset.v; if (k === 'fade') eng.set({ fade: v === '1' }); else if (k === 'fps') S.fps = +v; else if (k === 'expScale') S.expScale = +v; else if (k === 'laps') S.laps = +v; else { var p = {}; p[k] = v; eng.set(p); } syncControls(); return; }
    if (b.dataset.tg) { var q = {}; q[b.dataset.tg] = !eng.cfg[b.dataset.tg]; eng.set(q); syncControls(); return; }
    if (b.dataset.pal != null) { var pl = W.scenes[eng.cfg.scene].pal[+b.dataset.pal]; eng.set({ colors: { bg: pl[1], ground: pl[2], accent: pl[3], text: pl[4], pole: pl[5] } }); syncControls(); return; }
    if (b.dataset.s) { setScene(b.dataset.s); return; }
    if (b.dataset.l != null) { eng.set(Object.assign({}, LOOKS[+b.dataset.l].cfg)); syncControls(); return; }
    if (b.dataset.p != null) { var pr = PRESETS[+b.dataset.p]; setSize(pr.w, pr.h); return; }
    if (b.id === 'resetCols') { eng.set({ colors: null }); syncControls(); }
    else if (b.id === 'applyWH') { setSize(+$('#cw').value || 1080, +$('#ch').value || 1920); }
    else if (b.id === 'expBtn') exportVideo();
    else if (b.id === 'pngBtn') exportPNG();
    else if (b.id === 'saveBtn') saveProject();
    else if (b.id === 'linkBtn') copyLink();
    else if (b.id === 'embedBtn') copyEmbed();
    else if (b.id === 'newBtn') { if (confirm('Start over? Your photos and settings will be cleared.')) { try { localStorage.removeItem('wayreel.v2'); } catch (e2) { } location.href = '/studio'; } }
    else if (b.id === 'musicRm') { S.music = null; $('#musicName').textContent = 'Add a music file'; b.style.display = 'none'; }
  }
  function setScene(s) { eng.set({ scene: s, colors: null }); eng.seek(0); syncControls(); lookThumbs(); }
  function setSize(w, h) { w = clamp(Math.round(w), 160, 4096); h = clamp(Math.round(h), 160, 4096); eng.set({ w: w, h: h }); eng.scale(previewScale()); fit(); syncControls(); }

  /* thumbnails for scenes and looks, drawn by the engine itself with real sample photos */
  var mini = null;
  function buildThumbs() {
    var keys = Object.keys(W.scenes), box = $('#scn'), lb = $('#looks');
    box.innerHTML = keys.map(function (k) { return '<button data-s="' + k + '"><img alt="" width="216" height="384" id="th_' + k + '">' + W.scenes[k].name + '</button>'; }).join('');
    lb.innerHTML = LOOKS.map(function (l, i) { return '<button data-l="' + i + '"><img alt="" width="216" height="384" id="lk_' + l.id + '">' + l.n + '</button>'; }).join('');
    mini = W.create(document.createElement('canvas'), { w: 216, h: 384, photos: W.samples(5) });
    mini.ready().then(function () {
      var i = 0; (function next() { if (i >= keys.length) { lookThumbs(); return; } var k = keys[i++]; mini.set({ scene: k, colors: null, poles: 'none', labels: 'plate', toe: 0.45 }); mini.render(mini.timeOf(2)); var im = $('#th_' + k); if (im) im.src = mini.canvas.toDataURL('image/jpeg', 0.8); setTimeout(next, 16); })();
    });
  }
  function lookThumbs() {
    if (!mini) return; mini.ready().then(function () {
      LOOKS.forEach(function (l) { mini.set(Object.assign({ scene: eng.cfg.scene, colors: eng.cfg.colors }, l.cfg)); mini.render(mini.timeOf(2)); var im = $('#lk_' + l.id); if (im) im.src = mini.canvas.toDataURL('image/jpeg', 0.8); });
    });
  }

  /* ------------------------------------------------------------ transport + fit */
  var PLAY = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>', PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
  function updateTime() { var d = eng.duration, t = Math.min(eng.time, d); $('#time').textContent = fmtT(t) + ' / ' + fmtT(d); if (!S.scrubbing) $('#scrub').value = Math.round(t / d * 1000); markCur(); }
  function fit() {
    var r = view.getBoundingClientRect(), cs = getComputedStyle(view), pw = r.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), ph = r.height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    var ar = eng.cfg.w / eng.cfg.h, w = Math.min(pw, ph * ar), h = w / ar; frame.style.width = Math.max(40, w) + 'px'; frame.style.height = Math.max(40, h) + 'px'; var st = $('.stage'); if (st) document.documentElement.style.setProperty('--stageH', isMobile() ? (st.offsetHeight + 74) + 'px' : '0px');
  }
  function step(dir) { if (!S.photos.length) return; eng.seek(eng.timeOf(eng.indexAt(eng.time) + dir)); }
  function wireMisc() {
    $('#play').innerHTML = PLAY;
    $('#play').addEventListener('click', function () { eng.toggle(); });
    eng.on('state', function (p) { $('#play').innerHTML = p ? PAUSE : PLAY; });
    eng.on('tick', updateTime); eng.on('error', function (e) { toast(e.message); });
    var sc = $('#scrub'); sc.addEventListener('input', function () { S.scrubbing = true; eng.seek(sc.value / 1000 * eng.duration); S.scrubbing = false; });
    $('#safeBtn').addEventListener('click', function () { this.classList.toggle('on'); $('#safe').classList.toggle('on'); });
    $('#topExport').addEventListener('click', function () { showTab('export', true); });
    $('#undo').addEventListener('click', undo); $('#redo').addEventListener('click', redo);
    document.addEventListener('keydown', function (e) {
      var tag = (e.target.tagName || '');
      if ((e.metaKey || e.ctrlKey) && e.code === 'KeyZ' && !/INPUT|TEXTAREA|SELECT/.test(tag)) { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
      if (/INPUT|TEXTAREA|SELECT|BUTTON/.test(tag) || e.metaKey || e.ctrlKey) return;
      if (e.code === 'Space') { e.preventDefault(); eng.toggle(); } else if (e.code === 'ArrowRight') step(1); else if (e.code === 'ArrowLeft') step(-1);
    });
    if ('ResizeObserver' in window) new ResizeObserver(fit).observe(view); window.addEventListener('resize', fit);
  }

  /* ------------------------------------------------------------ undo / redo */
  var HS = { stack: [], i: -1, lock: false, t: 0 };
  function snap() { return JSON.stringify({ cfg: pickCfg(), ph: S.photos.map(function (p) { return { id: p.id, title: p.title, sub: p.sub, callout: p.callout !== false }; }), samples: S.samples }); }
  function commit() {
    if (HS.lock || HS.i < 0) return; clearTimeout(HS.t);
    HS.t = setTimeout(function () { var s = snap(); if (HS.stack[HS.i] === s) return; HS.stack = HS.stack.slice(0, HS.i + 1); HS.stack.push(s); if (HS.stack.length > 60) HS.stack.shift(); HS.i = HS.stack.length - 1; histBtns(); }, 400);
  }
  function histBtns() { $('#undo').disabled = HS.i <= 0; $('#redo').disabled = HS.i >= HS.stack.length - 1; }
  function applySnap(s) {
    var o = JSON.parse(s); HS.lock = true;
    S.photos = o.ph.map(function (q) { var p = S.pool[q.id]; p.title = q.title; p.sub = q.sub; p.callout = q.callout; return p; }); S.samples = o.samples;
    var c = Object.assign({ colors: null }, o.cfg); eng.set(Object.assign(c, { photos: S.photos }));
    eng.scale(previewScale()); fit(); renderPhotoList(); syncControls(); lookThumbs(); HS.lock = false; histBtns();
  }
  function undo() { clearTimeout(HS.t); var s = snap(); if (HS.stack[HS.i] !== s) { HS.stack = HS.stack.slice(0, HS.i + 1); HS.stack.push(s); HS.i++; } if (HS.i > 0) { HS.i--; applySnap(HS.stack[HS.i]); } }
  function redo() { if (HS.i < HS.stack.length - 1) { HS.i++; applySnap(HS.stack[HS.i]); } }

  /* ------------------------------------------------------------ fonts */
  function loadFont(f) { if (!document.fonts || !document.fonts.load) return Promise.resolve(); return Promise.all(['500 40px "' + f + '"', '700 40px "' + f + '"'].map(function (s) { return document.fonts.load(s); })).catch(function () { }); }

  /* ------------------------------------------------------------ export */
  function pickMime() { var c = ['video/mp4;codecs=avc1.640028', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm']; for (var i = 0; i < c.length; i++) { if (window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(c[i])) return c[i]; } return ''; }
  function exportPNG() { loadFont(eng.cfg.font).then(function () { eng.scale(1); eng.render(eng.time); cv.toBlob(function (b) { eng.scale(previewScale()); if (!b) { toast('Could not create the image. If you used photo links from other sites, upload the photos instead.'); return; } dl(b, 'wayreel-' + eng.cfg.scene + '-' + eng.cfg.w + 'x' + eng.cfg.h + '.png'); }, 'image/png'); }); }
  function dl(blob, name) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000); }
  function setProg(p) { var pr = $('#prog'); pr.style.display = 'block'; $('i', pr).style.width = Math.round(p * 100) + '%'; }
  async function exportVideo() {
    var btn = $('#expBtn');
    if (S.exporting) { S.cancel = true; return; }
    if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) { toast('This browser cannot record video. Try Chrome, Edge, Safari 16+ or Firefox on a computer.'); return; }
    S.exporting = true; S.cancel = false; btn.textContent = 'Stop'; $('#out').style.display = 'none'; setProg(0);
    var wasPlaying = eng.playing, prevT = eng.time; eng.pause();
    await loadFont(eng.cfg.font); await loadFont('Space Grotesk'); await eng.ready();
    eng.scale(S.expScale); var one = eng.duration, dur = one * S.laps, fps = S.fps, mime = pickMime(), chunks = [], ac = null, src = null, stream;
    try {
      stream = cv.captureStream(fps);
      if (S.music) {
        var AC = window.AudioContext || window.webkitAudioContext; ac = new AC(); var buf = await ac.decodeAudioData(S.music.buf.slice(0)), dest = ac.createMediaStreamDestination(), gain = ac.createGain();
        src = ac.createBufferSource(); src.buffer = buf; src.loop = true; src.connect(gain); gain.connect(dest); gain.gain.setValueAtTime(1, ac.currentTime + Math.max(0, dur - 0.6)); gain.gain.linearRampToValueAtTime(0, ac.currentTime + dur);
        dest.stream.getAudioTracks().forEach(function (t) { stream.addTrack(t); });
      }
      var opts = { videoBitsPerSecond: Math.round(clamp(eng.canvas.width * eng.canvas.height * fps * 0.14, 3e6, 24e6)) }; if (mime) opts.mimeType = mime;
      var rec = new MediaRecorder(stream, opts), done = new Promise(function (r) { rec.onstop = r; }); rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
      eng.render(0); rec.start(250); if (src) src.start();
      var t0 = performance.now();
      await new Promise(function (res) { (function stp(now) { var t = (now - t0) / 1000; if (S.cancel || t >= dur) { res(); return; } eng.render(t); setProg(t / dur); btn.textContent = 'Stop · ' + Math.max(0, Math.ceil(dur - t)) + 's left'; requestAnimationFrame(stp); })(t0); });
      eng.render(dur - 0.02); await new Promise(function (r) { setTimeout(r, 250); }); rec.stop(); await done; if (src) { try { src.stop(); } catch (e) { } } if (ac) ac.close();
      if (!S.cancel) {
        var type = (mime || 'video/webm').split(';')[0], ext = type.indexOf('mp4') > -1 ? 'mp4' : 'webm', blob = new Blob(chunks, { type: type }); if (S.outUrl) URL.revokeObjectURL(S.outUrl); S.outUrl = URL.createObjectURL(blob);
        var v = $('#outv'); v.src = S.outUrl; $('#out').style.display = 'block'; var a = $('#dl'); a.href = S.outUrl; a.download = 'wayreel-' + eng.cfg.scene + '-' + eng.cfg.w + 'x' + eng.cfg.h + '.' + ext; a.textContent = 'Download ' + ext.toUpperCase() + ' (' + (blob.size / 1048576).toFixed(1) + ' MB)';
        $('#fmtNote').textContent = ext === 'mp4' ? 'MP4 works on Instagram, LinkedIn, TikTok and YouTube. Turn on loop in your player to see the seamless repeat.' : 'This browser saved WebM. Instagram wants MP4: convert it free with CloudConvert or HandBrake, or export from Chrome/Safari for direct MP4.';
        toast('Done. Your video is ready below.');
      } else toast('Export stopped.');
    } catch (err) { toast(/tainted|insecure|security/i.test(String(err)) ? 'A photo came from another website and blocks export. Upload the photos instead.' : 'Export failed: ' + (err.message || err)); }
    eng.scale(previewScale()); eng.seek(prevT); if (wasPlaying) eng.play();
    S.exporting = false; btn.textContent = 'Export video'; $('#prog').style.display = 'none';
  }

  /* ------------------------------------------------------------ project / share / embed */
  var KEYS = ['scene', 'w', 'h', 'colors', 'radius', 'photoSize', 'matte', 'shadow', 'poles', 'labels', 'counter', 'layout', 'fade', 'fadeStrength', 'toe', 'ease', 'speed', 'curve', 'camHeight', 'tilt', 'spacing', 'font', 'title', 'subtitle', 'titlePos'];
  function pickCfg() { var o = {}, c = eng.cfg; KEYS.forEach(function (k) { if (c[k] !== undefined && c[k] !== null) o[k] = c[k]; }); return o; }
  function save() { try { localStorage.setItem('wayreel.v2', JSON.stringify({ cfg: pickCfg(), fps: S.fps, scale: S.expScale, laps: S.laps })); } catch (e) { } commit(); }
  function restore(obj) { if (!obj) return; var c = {}; KEYS.forEach(function (k) { if (obj[k] !== undefined) c[k] = obj[k]; }); if (c.colors && typeof c.colors !== 'object') delete c.colors; eng.set(c); if (obj.fps) S.fps = obj.fps; if (obj.scale) S.expScale = obj.scale; if (obj.laps) S.laps = obj.laps; }
  function saveProject() { var photos = S.photos.map(function (p) { var d = null; if (p.img) d = shrink(p.img, 900).toDataURL('image/jpeg', 0.78); return { title: p.title, sub: p.sub, callout: p.callout !== false, data: d, src: p.src }; }); dl(new Blob([JSON.stringify({ wayreel: 2, cfg: pickCfg(), photos: photos })], { type: 'application/json' }), 'my-journey.wayreel.json'); toast('Project saved.'); }
  function openProject(f) {
    var r = new FileReader(); r.onload = function () {
      try { var j = JSON.parse(r.result); if (!j.wayreel) throw 0; restore(j.cfg); loadPhotoSpecs(j.photos || []); toast('Project opened.'); } catch (e) { toast('That file is not a Wayreel project.'); }
    }; r.readAsText(f);
  }
  function loadPhotoSpecs(list) {
    var chain = Promise.resolve(), out = [];
    list.slice(0, 24).forEach(function (p) { chain = chain.then(function () { var s = p.data || p.src; if (!s) return; return W.loadImage(s).then(function (im) { out.push(reg({ id: 'l' + Date.now() + out.length, img: im, title: p.title || '', sub: p.sub || '', callout: p.callout !== false, thumb: thumbOf(im) })); }).catch(function () { }); }); });
    return chain.then(function () { if (out.length) { S.photos = out; S.samples = false; } if (!S.photos.length) samplePhotos(); applyPhotos(); fit(); eng.scale(previewScale()); lookThumbs(); });
  }
  function b64(o) { return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function unb64(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return JSON.parse(decodeURIComponent(escape(atob(s)))); }
  function copy(text, msg) { (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { toast(msg); }).catch(function () { var t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); toast(msg); } catch (e) { toast('Copy failed'); } t.remove(); }); }
  function copyLink() { var o = pickCfg(); o.photos = S.photos.map(function (p) { return { title: p.title, sub: p.sub }; }); copy(location.origin + '/studio#cfg=' + b64(o), 'Style link copied. Photos are not included.'); }
  function copyEmbed() {
    var o = pickCfg(); o.photos = S.photos.map(function (p, i) { return { src: 'https://YOUR-SITE.com/photo-' + (i + 1) + '.jpg', title: p.title, sub: p.sub }; });
    var code = '<script src="' + location.origin + '/assets/wayreel.js" async></' + 'script>\n<canvas data-wayreel=\'' + JSON.stringify(o).replace(/'/g, '&#39;') + '\' width="' + o.w + '" height="' + o.h + '" style="width:100%;height:auto;border-radius:16px"></canvas>';
    copy(code, 'Embed code copied. Replace the photo links with your own.');
  }

  /* ------------------------------------------------------------ boot */
  samplePhotos(); buildPanes();
  try { var st = JSON.parse(localStorage.getItem('wayreel.v2') || 'null'); if (st) restore(st); } catch (e) { }
  var m = /#cfg=([\w-]+)/.exec(location.hash);
  if (m) { try { var o = unb64(m[1]); restore(o); if (o.photos && o.photos.some(function (p) { return p.src; })) loadPhotoSpecs(o.photos); else if (o.photos) o.photos.forEach(function (p, i) { if (S.photos[i]) { S.photos[i].title = p.title || ''; S.photos[i].sub = p.sub || ''; } }); } catch (e) { } }
  var qs = new URLSearchParams(location.search); if (qs.get('scene') && W.scenes[qs.get('scene')]) eng.set({ scene: qs.get('scene'), colors: null });
  Promise.all(FONTS.map(loadFont)).then(function () { eng.render(eng.time); });
  eng.set({ photos: S.photos }); eng.scale(previewScale()); fit(); renderPhotoList(); syncControls();
  eng.ready().then(function () { eng.seek(eng.timeOf(0)); renderPhotoList(); });
  setTimeout(function () { var s = snap(); HS.stack = [s]; HS.i = 0; histBtns(); }, 600);
  if (!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) eng.play();
  window.WayreelStudio = { engine: eng, state: S };
})();
