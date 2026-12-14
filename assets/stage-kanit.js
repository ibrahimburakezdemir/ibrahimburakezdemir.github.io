// Kanıt Zinciri sayfası — açılışta kule saatinin akrep ve yelkovanı 11:47'ye ilerler ve orada
// takılır (saat çatlar, sarsılır). Arka planda yağmur yağar, köşelerde pirinç dişliler yavaşça döner,
// arada uzakta şimşek çakar. "Hareketi azalt" açık cihazlarda açılış yok, tuval tek kare çizilir.
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NS = 'http://www.w3.org/2000/svg';

  // ---- Açılış: 11:32 → 11:47, sonra takılma ----
  function intro() {
    if (reduce) return;
    var o = document.createElement('div');
    o.className = 'kz-intro';
    o.setAttribute('aria-hidden', 'true');
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '-60 -60 120 120');
    function el(tag, attrs, parent) {
      var e = document.createElementNS(NS, tag);
      for (var k in attrs) e.setAttribute(k, attrs[k]);
      (parent || svg).appendChild(e);
      return e;
    }
    el('circle', { 'class': 'rim', r: 56 });
    el('circle', { 'class': 'face', r: 50 });
    for (var i = 0; i < 60; i++) {   // rakamsız kadran: yalnız çizgiler (oyundaki saatler gibi)
      var a = i * Math.PI / 30, big = i % 5 === 0, r1 = big ? 40 : 45;
      el('line', { 'class': big ? 'tick big' : 'tick', x1: (r1 * Math.sin(a)).toFixed(2), y1: (-r1 * Math.cos(a)).toFixed(2),
                   x2: (48 * Math.sin(a)).toFixed(2), y2: (-48 * Math.cos(a)).toFixed(2) });
    }
    el('path', { 'class': 'crack', d: 'M18 -46 L10 -30 L16 -22 L4 -8 M10 -30 L-2 -26 M16 -22 L30 -18' });
    var hh = el('line', { 'class': 'hand h', x1: 0, y1: 6, x2: 0, y2: -26 });
    var mh = el('line', { 'class': 'hand m', x1: 0, y1: 8, x2: 0, y2: -40 });
    var sh = el('line', { 'class': 'hand s', x1: 0, y1: 10, x2: 0, y2: -44 });
    el('circle', { 'class': 'hub', r: 3.4 });
    o.appendChild(svg);
    document.body.appendChild(o);
    document.documentElement.classList.remove('kz-pending');

    var t0 = performance.now(), gone = false, stuck = false;
    function set(m, s) {   // m: 11:00'dan sonraki dakika, s: saniye ibresi açısı
      mh.setAttribute('transform', 'rotate(' + (m * 6).toFixed(2) + ')');
      hh.setAttribute('transform', 'rotate(' + ((11 * 60 + m) * 0.5).toFixed(2) + ')');
      sh.setAttribute('transform', 'rotate(' + s.toFixed(2) + ')');
    }
    (function tick(now) {
      if (gone) return;
      var k = Math.min(1, Math.max(0, (now - t0 - 120) / 950));
      var e = 1 - Math.pow(1 - k, 3);
      set(32 + 15 * e, 720 * e + 30);   // saniye ibresi iki tur atıp 11:47:05'te durur
      if (k < 1) requestAnimationFrame(tick);
      else if (!stuck) { stuck = true; o.classList.add('is-stuck'); }
    })(t0);
    function finish() {
      if (gone) return; gone = true;
      o.classList.add('is-gone');
      setTimeout(function () { o.remove(); }, 550);
    }
    setTimeout(finish, 1700);
    o.addEventListener('click', finish);
    window.addEventListener('keydown', finish, { once: true });
  }

  // ---- Yağmur, dişliler, şimşek ----
  function rain() {
    var c = document.createElement('canvas');
    c.className = 'kz-rain';
    c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c);
    var x = c.getContext('2d');
    var W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var drops = [], gears = [], last = 0, running = false, flash = 0, nextFlash = 0;
    function rnd(a, b) { return a + Math.random() * (b - a); }

    function size() {
      W = window.innerWidth; H = window.innerHeight;
      c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      var small = W < 700, n = small ? 70 : 160;
      drops = [];
      for (var i = 0; i < n; i++) drops.push(drop(true));
      var g = Math.min(W, H);
      gears = small
        ? [{ x: W * 0.92, y: H * 0.18, r: g * 0.22, t: 14, v: 0.05, a: 0 }]
        : [{ x: W * 0.95, y: H * 0.16, r: g * 0.26, t: 16, v: 0.04, a: 0 },
           { x: W * 0.95 - g * 0.47, y: H * 0.16 + g * 0.13, r: g * 0.15, t: 10, v: -0.068, a: 0.2 },
           { x: W * 0.03, y: H * 0.9, r: g * 0.2, t: 12, v: -0.05, a: 0 }];
    }
    function drop(anywhere) {
      return { x: rnd(-60, W + 20), y: anywhere ? rnd(-H, H) : rnd(-120, -10), l: rnd(10, 26), v: rnd(620, 1000), a: rnd(0.12, 0.32) };
    }

    function drawGear(g) {   // dişli dış hattı ve göbek deliği
      var n = g.t, ro = g.r, ri = g.r * 0.84, step = Math.PI * 2 / n;
      x.save(); x.translate(g.x, g.y); x.rotate(g.a);
      x.beginPath();
      for (var i = 0; i < n; i++) {
        var a = i * step;
        x.lineTo(ri * Math.cos(a), ri * Math.sin(a));
        x.lineTo(ro * Math.cos(a + step * 0.18), ro * Math.sin(a + step * 0.18));
        x.lineTo(ro * Math.cos(a + step * 0.5), ro * Math.sin(a + step * 0.5));
        x.lineTo(ri * Math.cos(a + step * 0.68), ri * Math.sin(a + step * 0.68));
      }
      x.closePath();
      x.moveTo(ro * 0.3, 0); x.arc(0, 0, ro * 0.3, 0, Math.PI * 2);
      x.strokeStyle = 'rgba(217,164,65,0.09)'; x.lineWidth = 2; x.stroke();
      x.restore();
    }

    function draw(dt) {
      x.clearRect(0, 0, W, H);
      if (flash > 0) { x.fillStyle = 'rgba(200,214,240,' + (0.09 * flash).toFixed(3) + ')'; x.fillRect(0, 0, W, H); }
      gears.forEach(function (g) { g.a += g.v * dt; drawGear(g); });
      x.lineWidth = 1; x.lineCap = 'round';
      for (var i = 0; i < drops.length; i++) {
        var d = drops[i];
        d.y += d.v * dt; d.x += d.v * 0.16 * dt;
        if (d.y > H + 30 || d.x > W + 40) drops[i] = d = drop(false);
        x.strokeStyle = 'rgba(176,192,220,' + d.a + ')';
        x.beginPath(); x.moveTo(d.x, d.y); x.lineTo(d.x - d.l * 0.16, d.y - d.l); x.stroke();
      }
    }

    function frame(now) {
      if (!running) return;
      var dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
      if (!nextFlash) nextFlash = now + rnd(6000, 11000);
      if (now > nextFlash) { flash = 1; nextFlash = now + rnd(9000, 16000); setTimeout(function () { flash = 0.7; }, 160); }
      flash = Math.max(0, flash - dt * 2.4);
      draw(dt);
      requestAnimationFrame(frame);
    }
    function start() { if (running) return; running = true; last = 0; requestAnimationFrame(frame); }
    function stop() { running = false; }

    size();
    if (reduce) { draw(0); window.addEventListener('resize', function () { size(); draw(0); }); return; }
    window.addEventListener('resize', size);
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
    start();
  }

  function init() { intro(); rain(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
