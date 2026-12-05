/* Wayreel Studio – editor UI. Everything runs in the browser; photos never leave the device. */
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
  var FONTS = ['Space Grotesk', 'Inter', 'Instrument Serif', 'JetBrains Mono'];
  var S = { photos: [], samples: true, expScale: 1, fps: 30, music: null, tab: 'scene', exporting: false, cancel: false, outUrl: null };
  var cv = $('#cv'), frame = $('#frame'), view = $('#view');
  var isMobile = function () { return window.matchMedia('(max-width:1100px)').matches; };
  var eng = W.create(cv, { scene: 'road', w: 1080, h: 1920, photos: [] });

  /* ------------------------------------------------------------ utilities */
  function toast(msg) { var t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(function () { t.classList.remove('on'); }, 3200); }
  function fmtT(t) { t = Math.max(0, t); var m = Math.floor(t / 60), s = Math.floor(t % 60); return m + ':' + String(s).padStart(2, '0'); }
  function cleanName(n) { n = n.replace(/\.[a-z0-9]+$/i, '').replace(/[-_]+/g, ' ').trim(); if (/^(img|dsc|pxl|photo|image|screenshot|whatsapp|mvimg|wp)[\s]?\d*/i.test(n) || /^\d+$/.test(n)) return ''; return n.length > 30 ? n.slice(0, 30) : n; }
  function thumbOf(img) { var c = document.createElement('canvas'), w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, k = 120 / Math.max(w, h); c.width = Math.round(w * k); c.height = Math.round(h * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', 0.7); }
  function shrink(img, max) { var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, k = Math.min(1, max / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c; }
  function curCols() { var p = W.scenes[eng.cfg.scene].pal[0]; return Object.assign({ bg: p[1], ground: p[2], accent: p[3], text: p[4], pole: p[5] }, eng.cfg.colors || {}); }
  function previewScale() { var w = eng.cfg.w, h = eng.cfg.h, cap = isMobile() ? 900 : 1280; return clamp(cap / Math.max(w, h), 0.3, 1); }

  /* ------------------------------------------------------------ photos */
  function samplePhotos() {
    S.samples = true; S.photos = [];
    for (var i = 0; i < 6; i++) { var c = W.sample(i, i % 3 === 1); S.photos.push({ id: 'p' + i, img: c, title: W.sampleText[i][0], sub: W.sampleText[i][1], callout: true, thumb: thumbOf(c), sample: true }); }
  }
  function applyPhotos(keepTime) { eng.set({ photos: S.photos }); if (!keepTime) eng.seek(0); updateTime(); renderPhotoList(); }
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
          S.photos.push({ id: 'u' + Date.now() + Math.random().toString(16).slice(2, 6), img: c, title: cleanName(f.name), sub: '', callout: true, thumb: thumbOf(c) }); added++;
        }).catch(function () { URL.revokeObjectURL(url); toast('Could not read ' + f.name + (/hei[cf]$/i.test(f.name) ? ' (HEIC is not supported by this browser – export as JPG first)' : '')); });
      });
    });
    chain.then(function () { if (added) { applyPhotos(); if (S.photos.length >= 24) toast('Maximum of 24 photos reached.'); } });
  }
  function renderPhotoList() {
    var box = $('#plist'); if (!box) return;
    box.innerHTML = S.photos.map(function (p, i) {
      return '<div class="ph" data-i="' + i + '"><img alt="" src="' + esc(p.thumb || p.src || '') + '"><div class="f"><input type="text" data-f="title" maxlength="60" placeholder="Callout title" value="' + esc(p.title) + '" aria-label="Title for photo ' + (i + 1) + '"><input class="s" type="text" data-f="sub" maxlength="60" placeholder="Small line (optional)" value="' + esc(p.sub) + '" aria-label="Subtitle for photo ' + (i + 1) + '"></div><div class="b"><button data-a="up" title="Move earlier" aria-label="Move earlier">↑</button><button data-a="dn" title="Move later" aria-label="Move later">↓</button><button data-a="co" class="' + (p.callout !== false ? 'on' : '') + '" title="Show callout for this photo" aria-label="Toggle callout">Aa</button><button data-a="rm" title="Remove" aria-label="Remove photo">✕</button></div></div>';
    }).join('');
    $('#pcount').textContent = S.samples ? 'Sample photos – add yours to replace them' : S.photos.length + ' photo' + (S.photos.length === 1 ? '' : 's') + ' · drag the order with ↑ ↓';
  }
  function photosUI() {
    return '<div id="photosUI"><div class="h">Your photos</div><label class="drop" id="drop"><b>+ Add photos</b><span>Tap to choose, or drop images here</span><input id="file" type="file" accept="image/*" multiple hidden></label><p class="note" id="pcount"></p><div class="pl" id="plist" style="margin-top:12px"></div><div class="sw" style="margin-top:16px"><span>Show callouts</span><button class="tg" data-labels-toggle aria-label="Show callouts"></button></div><p class="note">Photos stay on your device. Nothing is uploaded.</p></div>';
  }
  function wirePhotos() {
    var root = $('#photosUI');
    $('#file', root).addEventListener('change', function (e) { addFiles(e.target.files); e.target.value = ''; });
    var drop = $('#drop', root);
    ['dragenter', 'dragover'].forEach(function (n) { drop.addEventListener(n, function (e) { e.preventDefault(); drop.classList.add('over'); }); });
    ['dragleave', 'drop'].forEach(function (n) { drop.addEventListener(n, function (e) { e.preventDefault(); drop.classList.remove('over'); }); });
    drop.addEventListener('drop', function (e) { addFiles(e.dataTransfer.files); });
    $('#plist', root).addEventListener('input', function (e) { var r = e.target.closest('.ph'); if (!r) return; S.photos[+r.dataset.i][e.target.dataset.f] = e.target.value; eng.render(eng.time); });
    $('#plist', root).addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var r = b.closest('.ph'), i = +r.dataset.i, a = b.dataset.a;
      if (a === 'rm') { S.photos.splice(i, 1); if (!S.photos.length) { samplePhotos(); } applyPhotos(true); }
      else if (a === 'up' && i > 0) { S.photos.splice(i - 1, 0, S.photos.splice(i, 1)[0]); applyPhotos(true); }
      else if (a === 'dn' && i < S.photos.length - 1) { S.photos.splice(i + 1, 0, S.photos.splice(i, 1)[0]); applyPhotos(true); }
      else if (a === 'co') { S.photos[i].callout = S.photos[i].callout === false; b.classList.toggle('on', S.photos[i].callout !== false); eng.render(eng.time); }
    });
    $('[data-labels-toggle]', root).addEventListener('click', function () { eng.set({ labels: eng.cfg.labels === 'off' ? 'plate' : 'off' }); syncControls(); });
    window.addEventListener('dragover', function (e) { e.preventDefault(); }); window.addEventListener('drop', function (e) { if (e.target.closest && e.target.closest('#drop')) return; e.preventDefault(); if (e.dataTransfer && e.dataTransfer.files.length) addFiles(e.dataTransfer.files); });
    renderPhotoList();
  }

  /* ------------------------------------------------------------ panes */
  function rg(k, label, min, max, step, fmt) { return '<div class="row"><label for="r_' + k + '">' + label + '</label><output id="o_' + k + '"></output><input type="range" id="r_' + k + '" data-k="' + k + '" min="' + min + '" max="' + max + '" step="' + step + '" data-fmt="' + (fmt || '') + '"></div>'; }
  function sg(k, opts) { return '<div class="seg" data-seg="' + k + '">' + opts.map(function (o) { return '<button data-v="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>'; }
  function tg(k, label) { return '<div class="sw"><span>' + label + '</span><button class="tg" data-tg="' + k + '" aria-label="' + label + '"></button></div>'; }
  function cp(k, label) { return '<label class="cp"><input type="color" data-c="' + k + '" aria-label="' + label + '"><span>' + label + '</span><code id="h_' + k + '"></code></label>'; }
  var PANES = {
    scene: function () { return '<div class="h">Scene</div><div class="scn" id="scn"></div><p class="blurb" id="blurb"></p><div class="h">Suggested colours</div><div class="pal" id="pal"></div><div class="h">Your colours</div><div class="cols">' + cp('bg', 'Background') + cp('ground', 'Surface') + cp('accent', 'Accent') + cp('text', 'Text') + cp('pole', 'Posts') + '<button class="btn sm" id="resetCols" style="min-height:44px">Reset</button></div>'; },
    style: function () { return '<div class="h">Photos</div>' + rg('radius', 'Rounding', 0, 50, 1, '%') + rg('photoSize', 'Photo size', 0.6, 1.7, 0.05, 'x') + rg('matte', 'White border', 0, 8, 0.5, '%') + tg('shadow', 'Soft shadow') +
      '<div class="h">Posts</div>' + sg('poles', [['none', 'None'], ['single', 'One post'], ['twin', 'Two posts']]) +
      '<div class="h">Callouts</div>' + sg('labels', [['plate', 'Sign plate'], ['bubble', 'Bubble'], ['off', 'Off']]) + '<p class="note">Edit the callout text under each photo in the Photos list.</p>' +
      '<div class="h">Layout</div>' + sg('layout', [['alternate', 'Zig-zag'], ['left', 'Left'], ['right', 'Right'], ['center', 'Centre']]) +
      '<div class="h">Edges</div>' + sg('fade', [['1', 'Soft fade'], ['0', 'Hard cut']]) + rg('fadeStrength', 'Fade strength', 0.1, 1, 0.05, '%1') + '<p class="note">Soft fade melts photos, road and edges into the background. Hard cut keeps everything crisp until it leaves the frame.</p>' +
      '<div class="h">Text</div><input type="text" id="title" maxlength="70" placeholder="Title (optional)"><div style="height:8px"></div><input type="text" id="subtitle" maxlength="90" placeholder="Subtitle (optional)">' + sg('titlePos', [['top', 'Title at top'], ['bottom', 'Title at bottom']]) +
      '<label class="row" style="display:block"><span style="font-size:14px;color:var(--ink2)">Font</span><select id="font" style="margin-top:6px">' + FONTS.map(function (f) { return '<option>' + f + '</option>'; }).join('') + '</select></label>' + tg('brand', 'Show "Made with Wayreel"'); },
    frame: function () { return '<div class="h">Frame size</div><div class="sz" id="sz">' + PRESETS.map(function (p, i) { return '<button data-p="' + i + '">' + p.n + '<small>' + p.s + ' · ' + p.w + '×' + p.h + '</small></button>'; }).join('') + '</div><div class="h">Custom size</div><div class="wh"><input type="number" id="cw" min="160" max="4096" inputmode="numeric" aria-label="Width"><span>×</span><input type="number" id="ch" min="160" max="4096" inputmode="numeric" aria-label="Height"></div><button class="btn sm" id="applyWH" style="margin-top:10px">Apply size</button><p class="note">Pixels, between 160 and 4096. Tip: use the safe-zone button under the preview to see where Instagram and TikTok cover the frame.</p>'; },
    motion: function () { return '<div class="h">Camera</div>' + rg('speed', 'Speed', 0.4, 2.5, 0.05, 'x') + rg('spacing', 'Distance between photos', 7, 22, 0.5, '') + rg('curve', 'Curviness', 0, 1.8, 0.05, 'x') + rg('camHeight', 'Camera height', 0.5, 1.8, 0.05, 'x') + rg('tilt', 'Camera tilt', 0, 1, 0.05, '%1') + tg('loop', 'Loop the preview') + '<p class="note" id="durNote"></p>'; },
    export: function () { return '<div class="h">Video</div>' + sg('fps', [['30', '30 fps'], ['60', '60 fps']]) + '<div class="row" style="grid-template-columns:1fr"><label>Quality</label></div>' + sg('expScale', [['1', 'Full size'], ['0.75', '75%'], ['0.5', '50%']]) + '<div class="h">Music (optional)</div><label class="btn sm" style="display:flex"><span id="musicName">Add a music file</span><input id="music" type="file" accept="audio/*" hidden></label><button class="btn sm" id="musicRm" style="margin-top:8px;display:none">Remove music</button>' +
      '<button class="btn pri" id="expBtn" style="width:100%;margin-top:18px;min-height:52px">Export video</button><div class="prog" id="prog"><i></i></div><p class="note" id="expNote">Records in real time in your browser, so a 20 second reel takes about 20 seconds. Keep this tab open.</p><div class="out" id="out"><video id="outv" controls playsinline></video><a class="btn pri" id="dl" style="width:100%;margin-top:10px">Download</a><p class="note" id="fmtNote"></p></div>' +
      '<div class="h">Other</div><button class="btn sm" id="pngBtn" style="width:100%;margin-bottom:8px">Download current frame (PNG)</button><div class="cols"><button class="btn sm" id="saveBtn">Save project</button><label class="btn sm" style="display:flex">Open project<input id="openFile" type="file" accept=".json,application/json" hidden></label><button class="btn sm" id="linkBtn">Copy style link</button><button class="btn sm" id="embedBtn">Copy embed code</button></div><p class="note">Project files include your photos (resized). Style links contain settings only.</p>'; }
  };
  var TABS = [['photos', 'Photos', 'mobonly'], ['scene', 'Scene'], ['style', 'Style'], ['frame', 'Frame'], ['motion', 'Motion'], ['export', 'Export']];

  function buildPanes() {
    var tabs = $('#tabs'), panes = $('#panes');
    tabs.innerHTML = TABS.map(function (t) { return '<button role="tab" data-t="' + t[0] + '" class="' + (t[2] || '') + '">' + t[1] + '</button>'; }).join('');
    var h = '<div class="pane" data-pane="photos" id="paneP"></div>';
    ['scene', 'style', 'frame', 'motion', 'export'].forEach(function (k) { h += '<div class="pane" data-pane="' + k + '">' + PANES[k]() + '</div>'; });
    panes.innerHTML = h;
    $('#leftCol').innerHTML = photosUI(); wirePhotos();
    tabs.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) showTab(b.dataset.t, true); });
    panes.addEventListener('input', onInput); panes.addEventListener('click', onClick); panes.addEventListener('change', onInput);
    layoutPhotos(); matchMedia('(max-width:1100px)').addEventListener('change', function () { layoutPhotos(); fit(); eng.scale(previewScale()); });
    buildSceneCards(); wireMisc();
  }
  function layoutPhotos() {
    var ui = $('#photosUI'), mob = isMobile(), target = mob ? $('#paneP') : $('#leftCol');
    if (ui.parentNode !== target) target.appendChild(ui);
    if (!mob && S.tab === 'photos') S.tab = 'scene'; showTab(mob && !S.shown ? 'photos' : S.tab); S.shown = true;
  }
  function showTab(t, scroll) {
    S.tab = t; $$('#tabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.t === t); }); $$('.pane').forEach(function (p) { p.classList.toggle('on', p.dataset.pane === t); });
    if (scroll && isMobile()) { var tb = $('#tabs'); window.scrollTo({ top: Math.max(0, tb.getBoundingClientRect().top + window.scrollY - $('.stage').offsetHeight), behavior: 'smooth' }); }
  }
  function fmtVal(el, v) { var f = el.dataset.fmt; if (f === '%') return Math.round(v) + '%'; if (f === '%1') return Math.round(v * 100) + '%'; if (f === 'x') return (+v).toFixed(2).replace(/\.?0+$/, '') + '×'; return String(+(+v).toFixed(2)); }
  function syncControls() {
    var c = eng.cfg;
    $$('[data-k]').forEach(function (el) { el.value = c[el.dataset.k]; var o = $('#o_' + el.dataset.k); if (o) o.textContent = fmtVal(el, c[el.dataset.k]); });
    $$('[data-seg]').forEach(function (g) { var k = g.dataset.seg, v = k === 'fade' ? (c.fade ? '1' : '0') : k === 'fps' ? String(S.fps) : k === 'expScale' ? String(S.expScale) : String(c[k]); $$('button', g).forEach(function (b) { b.classList.toggle('on', b.dataset.v === v); }); });
    $$('[data-tg]').forEach(function (b) { b.classList.toggle('on', !!c[b.dataset.tg]); });
    var lt = $('[data-labels-toggle]'); if (lt) lt.classList.toggle('on', c.labels !== 'off');
    var cc = curCols(); $$('[data-c]').forEach(function (i) { i.value = cc[i.dataset.c]; var h = $('#h_' + i.dataset.c); if (h) h.textContent = cc[i.dataset.c].toUpperCase(); });
    $$('#scn button').forEach(function (b) { b.classList.toggle('on', b.dataset.s === c.scene); });
    var sc = W.scenes[c.scene]; if ($('#blurb')) $('#blurb').textContent = sc.blurb;
    var pal = $('#pal'); if (pal) pal.innerHTML = sc.pal.map(function (p, i) { var on = p[1] === cc.bg && p[2] === cc.ground && p[3] === cc.accent && p[4] === cc.text; return '<button data-pal="' + i + '" class="' + (on ? 'on' : '') + '"><span class="chip"><i style="background:' + p[1] + '"></i><i style="background:' + p[2] + '"></i><i style="background:' + p[3] + '"></i></span>' + p[0] + '</button>'; }).join('');
    $$('#sz button').forEach(function (b) { var p = PRESETS[+b.dataset.p]; b.classList.toggle('on', p.w === c.w && p.h === c.h); });
    if ($('#cw')) { $('#cw').value = c.w; $('#ch').value = c.h; }
    if ($('#title')) { $('#title').value = c.title; $('#subtitle').value = c.subtitle; $('#font').value = c.font; }
    if ($('#r_fadeStrength')) $('#r_fadeStrength').disabled = !c.fade;
    if ($('#durNote')) $('#durNote').textContent = 'Video length: ' + fmtT(eng.duration) + ' (' + Math.round(eng.duration) + ' s) with ' + S.photos.length + ' photos.';
    updateTime(); save();
  }
  function onInput(e) {
    var t = e.target;
    if (t.dataset.k) { var v = +t.value, k = t.dataset.k, p = {}; p[k] = v; if (k === 'spacing' || k === 'curve') { eng.set(p); } else eng.set(p); var o = $('#o_' + k); if (o) o.textContent = fmtVal(t, v); updateTime(); if (k === 'spacing' || k === 'speed' || k === 'curve') $('#durNote').textContent = 'Video length: ' + fmtT(eng.duration) + ' (' + Math.round(eng.duration) + ' s) with ' + S.photos.length + ' photos.'; save(); }
    else if (t.dataset.c) { var cc = Object.assign({}, curCols()); cc[t.dataset.c] = t.value; eng.set({ colors: cc }); var h = $('#h_' + t.dataset.c); if (h) h.textContent = t.value.toUpperCase(); var pal = $('#pal'); $$('button', pal).forEach(function (b) { b.classList.remove('on'); }); save(); }
    else if (t.id === 'title' || t.id === 'subtitle') { var q = {}; q[t.id] = t.value; eng.set(q); save(); }
    else if (t.id === 'font') { loadFont(t.value).then(function () { eng.set({ font: t.value }); save(); }); }
    else if (t.id === 'music' && t.files[0]) { var f = t.files[0]; var r = new FileReader(); r.onload = function () { S.music = { name: f.name, buf: r.result }; $('#musicName').textContent = f.name.length > 28 ? f.name.slice(0, 26) + '…' : f.name; $('#musicRm').style.display = 'flex'; toast('Music added. It plays in the exported video.'); }; r.readAsArrayBuffer(f); }
    else if (t.id === 'openFile' && t.files[0]) { openProject(t.files[0]); t.value = ''; }
  }
  function onClick(e) {
    var b = e.target.closest('button'); if (!b) return;
    var seg = b.closest('[data-seg]');
    if (seg) { var k = seg.dataset.seg, v = b.dataset.v; if (k === 'fade') eng.set({ fade: v === '1' }); else if (k === 'fps') S.fps = +v; else if (k === 'expScale') S.expScale = +v; else { var p = {}; p[k] = v; eng.set(p); } syncControls(); return; }
    if (b.dataset.tg) { var q = {}; q[b.dataset.tg] = !eng.cfg[b.dataset.tg]; eng.set(q); syncControls(); return; }
    if (b.dataset.pal != null) { var pl = W.scenes[eng.cfg.scene].pal[+b.dataset.pal]; eng.set({ colors: { bg: pl[1], ground: pl[2], accent: pl[3], text: pl[4], pole: pl[5] } }); syncControls(); return; }
    if (b.dataset.s) { setScene(b.dataset.s); return; }
    if (b.dataset.p != null) { var pr = PRESETS[+b.dataset.p]; setSize(pr.w, pr.h); return; }
    if (b.id === 'resetCols') { eng.set({ colors: null }); syncControls(); }
    else if (b.id === 'applyWH') { setSize(+$('#cw').value || 1080, +$('#ch').value || 1920); }
    else if (b.id === 'expBtn') exportVideo();
    else if (b.id === 'pngBtn') exportPNG();
    else if (b.id === 'saveBtn') saveProject();
    else if (b.id === 'linkBtn') copyLink();
    else if (b.id === 'embedBtn') copyEmbed();
    else if (b.id === 'musicRm') { S.music = null; $('#musicName').textContent = 'Add a music file'; b.style.display = 'none'; }
  }
  function setScene(s) { eng.set({ scene: s, colors: null }); eng.seek(0); syncControls(); }
  function setSize(w, h) { w = clamp(Math.round(w), 160, 4096); h = clamp(Math.round(h), 160, 4096); eng.set({ w: w, h: h }); eng.scale(previewScale()); fit(); syncControls(); }
  function buildSceneCards() {
    var box = $('#scn'), keys = Object.keys(W.scenes);
    box.innerHTML = keys.map(function (k) { return '<button data-s="' + k + '"><img alt="" width="270" height="480" id="th_' + k + '">' + W.scenes[k].name + '</button>'; }).join('');
    var oc = document.createElement('canvas'), ph = []; for (var i = 0; i < 4; i++) ph.push({ img: W.sample(i, i % 3 === 1), title: W.sampleText[i][0], sub: W.sampleText[i][1] });
    var mini = W.create(oc, { w: 270, h: 480, photos: ph, brand: false, labels: 'plate' });
    var i2 = 0; (function next() { if (i2 >= keys.length) return; var k = keys[i2++]; mini.set({ scene: k, colors: null }); mini.render(mini.duration * (k === 'planet' ? 0.3 : 0.36)); $('#th_' + k).src = oc.toDataURL('image/jpeg', 0.8); setTimeout(next, 16); })();
  }

  /* ------------------------------------------------------------ transport + fit */
  var PLAY = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>', PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
  function updateTime() { var d = eng.duration, t = Math.min(eng.time, d); $('#time').textContent = fmtT(t) + ' / ' + fmtT(d); if (!S.scrubbing) $('#scrub').value = Math.round(t / d * 1000); }
  function fit() {
    var r = view.getBoundingClientRect(), cs = getComputedStyle(view), pw = r.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), ph = r.height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    var ar = eng.cfg.w / eng.cfg.h, w = Math.min(pw, ph * ar), h = w / ar; frame.style.width = Math.max(40, w) + 'px'; frame.style.height = Math.max(40, h) + 'px'; var st = $('.stage'); if (st) document.documentElement.style.setProperty('--stageH', isMobile() ? st.offsetHeight + 'px' : '0px');
  }
  function wireMisc() {
    $('#play').innerHTML = PLAY;
    $('#play').addEventListener('click', function () { eng.toggle(); });
    eng.on('state', function (p) { $('#play').innerHTML = p ? PAUSE : PLAY; });
    eng.on('tick', updateTime); eng.on('error', function (e) { toast(e.message); });
    var sc = $('#scrub'); sc.addEventListener('input', function () { S.scrubbing = true; eng.seek(sc.value / 1000 * eng.duration); S.scrubbing = false; });
    $('#loopBtn').addEventListener('click', function () { eng.set({ loop: !eng.cfg.loop }); this.classList.toggle('on', eng.cfg.loop); });
    $('#safeBtn').addEventListener('click', function () { this.classList.toggle('on'); $('#safe').classList.toggle('on'); });
    $('#topExport').addEventListener('click', function () { showTab('export', true); });
    $('#newBtn').addEventListener('click', function () { if (confirm('Start over? Your photos and settings will be cleared.')) { try { localStorage.removeItem('wayreel.v1'); } catch (e) { } location.href = '/studio'; } });
    document.addEventListener('keydown', function (e) { if (/INPUT|TEXTAREA|SELECT/.test((e.target.tagName || '')) || e.metaKey || e.ctrlKey) return; if (e.code === 'Space') { e.preventDefault(); eng.toggle(); } else if (e.code === 'ArrowRight') eng.seek(Math.min(eng.duration, eng.time + 1)); else if (e.code === 'ArrowLeft') eng.seek(Math.max(0, eng.time - 1)); });
    if ('ResizeObserver' in window) new ResizeObserver(fit).observe(view); window.addEventListener('resize', fit);
  }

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
    await loadFont(eng.cfg.font); await loadFont('Space Grotesk');
    eng.scale(S.expScale); var dur = eng.duration, fps = S.fps, mime = pickMime(), chunks = [], ac = null, src = null, stream;
    try {
      stream = cv.captureStream(fps);
      if (S.music) {
        var AC = window.AudioContext || window.webkitAudioContext; ac = new AC(); var buf = await ac.decodeAudioData(S.music.buf.slice(0)), dest = ac.createMediaStreamDestination(), gain = ac.createGain();
        src = ac.createBufferSource(); src.buffer = buf; src.loop = true; src.connect(gain); gain.connect(dest); gain.gain.setValueAtTime(1, ac.currentTime + Math.max(0, dur - 1.4)); gain.gain.linearRampToValueAtTime(0, ac.currentTime + dur);
        dest.stream.getAudioTracks().forEach(function (t) { stream.addTrack(t); });
      }
      var opts = { videoBitsPerSecond: Math.round(clamp(eng.canvas.width * eng.canvas.height * fps * 0.14, 3e6, 24e6)) }; if (mime) opts.mimeType = mime;
      var rec = new MediaRecorder(stream, opts), done = new Promise(function (r) { rec.onstop = r; }); rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
      eng.render(0); rec.start(250); if (src) src.start();
      var t0 = performance.now();
      await new Promise(function (res) { (function step(now) { var t = (now - t0) / 1000; if (S.cancel || t >= dur) { res(); return; } eng.render(t); setProg(t / dur); btn.textContent = 'Stop · ' + Math.max(0, Math.ceil(dur - t)) + 's left'; requestAnimationFrame(step); })(t0); });
      eng.render(Math.min(dur, eng.duration)); await new Promise(function (r) { setTimeout(r, 250); }); rec.stop(); await done; if (src) { try { src.stop(); } catch (e) { } } if (ac) ac.close();
      if (!S.cancel) {
        var type = (mime || 'video/webm').split(';')[0], ext = type.indexOf('mp4') > -1 ? 'mp4' : 'webm', blob = new Blob(chunks, { type: type }); if (S.outUrl) URL.revokeObjectURL(S.outUrl); S.outUrl = URL.createObjectURL(blob);
        var v = $('#outv'); v.src = S.outUrl; $('#out').style.display = 'block'; var a = $('#dl'); a.href = S.outUrl; a.download = 'wayreel-' + eng.cfg.scene + '-' + eng.cfg.w + 'x' + eng.cfg.h + '.' + ext; a.textContent = 'Download ' + ext.toUpperCase() + ' (' + (blob.size / 1048576).toFixed(1) + ' MB)';
        $('#fmtNote').textContent = ext === 'mp4' ? 'MP4 works on Instagram, LinkedIn, TikTok and YouTube.' : 'This browser saved WebM. Instagram wants MP4: convert it free with CloudConvert or HandBrake, or export from Chrome/Safari for direct MP4.';
        toast('Done. Your video is ready below.');
      } else toast('Export stopped.');
    } catch (err) { toast(/tainted|insecure|security/i.test(String(err)) ? 'A photo came from another website and blocks export. Upload the photos instead.' : 'Export failed: ' + (err.message || err)); }
    eng.scale(previewScale()); eng.seek(prevT); if (wasPlaying) eng.play();
    S.exporting = false; btn.textContent = 'Export video'; $('#prog').style.display = 'none';
  }

  /* ------------------------------------------------------------ project / share / embed */
  var KEYS = ['scene', 'w', 'h', 'colors', 'radius', 'photoSize', 'matte', 'shadow', 'poles', 'labels', 'layout', 'fade', 'fadeStrength', 'speed', 'curve', 'camHeight', 'tilt', 'spacing', 'font', 'title', 'subtitle', 'titlePos', 'brand', 'loop'];
  function pickCfg() { var o = {}, c = eng.cfg; KEYS.forEach(function (k) { if (c[k] !== undefined && c[k] !== null) o[k] = c[k]; }); return o; }
  function save() { try { localStorage.setItem('wayreel.v1', JSON.stringify({ cfg: pickCfg(), fps: S.fps, scale: S.expScale })); } catch (e) { } }
  function restore(obj) { if (!obj) return; var c = {}; KEYS.forEach(function (k) { if (obj[k] !== undefined) c[k] = obj[k]; }); if (c.colors && typeof c.colors !== 'object') delete c.colors; eng.set(c); if (obj.fps) S.fps = obj.fps; if (obj.scale) S.expScale = obj.scale; }
  function saveProject() { var photos = S.photos.map(function (p) { var d = null; if (p.img) d = shrink(p.img, 900).toDataURL('image/jpeg', 0.78); return { title: p.title, sub: p.sub, callout: p.callout !== false, data: d, src: p.src }; }); dl(new Blob([JSON.stringify({ wayreel: 1, cfg: pickCfg(), photos: photos })], { type: 'application/json' }), 'my-journey.wayreel.json'); toast('Project saved.'); }
  function openProject(f) {
    var r = new FileReader(); r.onload = function () {
      try { var j = JSON.parse(r.result); if (!j.wayreel) throw 0; restore(j.cfg); loadPhotoSpecs(j.photos || []); toast('Project opened.'); } catch (e) { toast('That file is not a Wayreel project.'); }
    }; r.readAsText(f);
  }
  function loadPhotoSpecs(list) {
    var chain = Promise.resolve(), out = [];
    list.slice(0, 24).forEach(function (p) { chain = chain.then(function () { var s = p.data || p.src; if (!s) { out.push({ id: 'x' + out.length, title: p.title || '', sub: p.sub || '', callout: p.callout !== false, img: null }); return; } return W.loadImage(s).then(function (im) { out.push({ id: 'l' + out.length, img: im, title: p.title || '', sub: p.sub || '', callout: p.callout !== false, thumb: thumbOf(im) }); }).catch(function () { }); }); });
    return chain.then(function () { if (out.length) { S.photos = out.filter(function (o) { return o.img; }); S.samples = false; if (!S.photos.length) samplePhotos(); } applyPhotos(); syncControls(); fit(); eng.scale(previewScale()); });
  }
  function b64(o) { return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function unb64(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return JSON.parse(decodeURIComponent(escape(atob(s)))); }
  function copy(text, msg) { (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { toast(msg); }).catch(function () { var t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); toast(msg); } catch (e) { toast('Copy failed'); } t.remove(); }); }
  function copyLink() { var o = pickCfg(); o.photos = S.photos.map(function (p) { return { title: p.title, sub: p.sub }; }); copy(location.origin + '/studio#cfg=' + b64(o), 'Style link copied. Photos are not included.'); }
  function copyEmbed() {
    var o = pickCfg(); o.photos = S.photos.map(function (p, i) { return { src: 'https://YOUR-SITE.com/photo-' + (i + 1) + '.jpg', title: p.title, sub: p.sub }; }); o.brand = o.brand !== false;
    var code = '<script src="' + location.origin + '/assets/wayreel.js" async></' + 'script>\n<canvas data-wayreel=\'' + JSON.stringify(o).replace(/'/g, '&#39;') + '\' width="' + o.w + '" height="' + o.h + '" style="width:100%;height:auto;border-radius:16px"></canvas>';
    copy(code, 'Embed code copied. Replace the photo links with your own.');
  }

  /* ------------------------------------------------------------ boot */
  samplePhotos(); buildPanes();
  try { var st = JSON.parse(localStorage.getItem('wayreel.v1') || 'null'); if (st) restore(st); } catch (e) { }
  var m = /#cfg=([\w-]+)/.exec(location.hash);
  if (m) { try { var o = unb64(m[1]); restore(o); if (o.photos && o.photos.some(function (p) { return p.src; })) loadPhotoSpecs(o.photos); else if (o.photos) o.photos.forEach(function (p, i) { if (S.photos[i]) { S.photos[i].title = p.title || ''; S.photos[i].sub = p.sub || ''; } }); } catch (e) { } }
  var qs = new URLSearchParams(location.search); if (qs.get('scene') && W.scenes[qs.get('scene')]) eng.set({ scene: qs.get('scene'), colors: null });
  Promise.all(FONTS.map(loadFont)).then(function () { eng.render(eng.time); });
  eng.set({ photos: S.photos }); eng.scale(previewScale()); fit(); renderPhotoList(); syncControls(); $('#loopBtn').classList.toggle('on', eng.cfg.loop);
  if (!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) eng.play(); else eng.render(1);
  window.WayreelStudio = { engine: eng, state: S };
})();
