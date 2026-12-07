// ŞarjWatch sayfası — açılışta harita iğnesindeki şimşek dolar (%0 → %100), arka planda
// uygulamanın haritası: soluk ızgara ve yollar, nabız atan şarj istasyonları ve şarj
// duraklarıyla kendini çizen bir yolculuk rotası. Rota bitince başka bir yolda yenisi başlar.
// "Hareketi azalt" açık cihazlarda açılış yok, harita tamamlanmış bir rotayla durağan çizilir.
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var GREEN = '52,211,153';

  // ---- Açılış ----
  function intro() {
    if (reduce) return;
    var bolt = '57,14 31,54 48,54 42,84 69,40 52,40';
    var o = document.createElement('div');
    o.className = 'sw-intro';
    o.setAttribute('aria-hidden', 'true');
    o.innerHTML =
      '<svg viewBox="0 0 100 124">' +
      '<defs><clipPath id="sw-bolt"><polygon points="' + bolt + '"/></clipPath></defs>' +
      '<path class="pin" d="M50 118 L19 76 A39 39 0 1 1 81 76 Z"/>' +
      '<g clip-path="url(#sw-bolt)"><rect class="bolt-fill level" x="20" y="10" width="60" height="80" transform="translate(0 70)"/></g>' +
      '<polygon class="bolt-outline" points="' + bolt + '"/>' +
      '</svg><span class="pct">%0</span>';
    document.body.appendChild(o);
    document.documentElement.classList.remove('sw-pending');
    var pct = o.querySelector('.pct'), level = o.querySelector('.level'), t0 = performance.now(), gone = false;
    var pre = document.documentElement.lang === 'tr' ? '%' : '';
    var post = pre ? '' : '%';
    (function count(now) {
      if (gone) return;
      var k = Math.min(1, Math.max(0, (now - t0 - 150) / 1100));
      var v = 1 - Math.pow(1 - k, 2);   // şimşeğin dolma oranı yüzdeyle aynı
      level.setAttribute('transform', 'translate(0 ' + (70 * (1 - v)).toFixed(2) + ')');
      pct.textContent = pre + Math.round(100 * v) + post;
      if (k < 1) requestAnimationFrame(count);
    })(t0);
    function finish() {
      if (gone) return; gone = true;
      o.classList.add('is-gone');
      setTimeout(function () { o.remove(); }, 550);
    }
    setTimeout(finish, 1600);
    o.addEventListener('click', finish);
    window.addEventListener('keydown', finish, { once: true });
  }

  // ---- Harita ----
  function map() {
    var c = document.createElement('canvas');
    c.className = 'sw-map';
    c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c);
    var x = c.getContext('2d');
    var W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var roads = [], stations = [], route = null, last = 0, running = false;
    var STOPS = [0.3, 0.6, 0.86];
    function rnd(a, b) { return a + Math.random() * (b - a); }

    // Kenardan kenara uzanan, hafif kıvrımlı bir yol: örneklenmiş noktalar ve birikimli uzunluk.
    function road() {
      var horiz = Math.random() < 0.6;
      var p0 = horiz ? [-20, rnd(0.1, 0.9) * H] : [rnd(0.1, 0.9) * W, -20];
      var p3 = horiz ? [W + 20, rnd(0.1, 0.9) * H] : [rnd(0.1, 0.9) * W, H + 20];
      var p1 = [rnd(0.15, 0.5) * W, rnd(0.1, 0.9) * H], p2 = [rnd(0.5, 0.85) * W, rnd(0.1, 0.9) * H];
      var pts = [], len = [0];
      for (var i = 0; i <= 140; i++) {
        var t = i / 140, u = 1 - t;
        var px = u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0];
        var py = u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1];
        if (i) len.push(len[i - 1] + Math.hypot(px - pts[i - 1][0], py - pts[i - 1][1]));
        pts.push([px, py]);
      }
      return { pts: pts, len: len, total: len[len.length - 1] };
    }
    function at(r, f) {   // yolun f (0-1) kesrindeki nokta
      var d = f * r.total, i = 1;
      while (i < r.len.length - 1 && r.len[i] < d) i++;
      var a = r.pts[i - 1], b = r.pts[i], s = (d - r.len[i - 1]) / Math.max(0.001, r.len[i] - r.len[i - 1]);
      return [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s];
    }

    function size() {
      W = window.innerWidth; H = window.innerHeight;
      c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      var small = W < 700;
      roads = [];
      for (var i = 0; i < (small ? 4 : 7); i++) roads.push(road());
      stations = [];
      for (var j = 0; j < (small ? 22 : 44); j++) {
        var p = at(roads[j % roads.length], rnd(0.04, 0.96));
        stations.push({ x: p[0], y: p[1], ph: rnd(0, 1) });
      }
      route = newRoute(reduce ? 1 : 0);
    }
    function newRoute(prog) { return { r: roads[Math.floor(Math.random() * roads.length)], prog: prog, hold: 0, fade: 1 }; }

    function drawBase(t) {
      var g = 56;
      x.strokeStyle = 'rgba(148,163,184,0.05)'; x.lineWidth = 1; x.beginPath();
      for (var gx = (W % g) / 2; gx < W; gx += g) { x.moveTo(gx, 0); x.lineTo(gx, H); }
      for (var gy = 0; gy < H; gy += g) { x.moveTo(0, gy); x.lineTo(W, gy); }
      x.stroke();
      x.strokeStyle = 'rgba(148,163,184,0.12)'; x.lineWidth = 2;
      roads.forEach(function (r) {
        x.beginPath(); x.moveTo(r.pts[0][0], r.pts[0][1]);
        for (var i = 1; i < r.pts.length; i++) x.lineTo(r.pts[i][0], r.pts[i][1]);
        x.stroke();
      });
      stations.forEach(function (s) {
        var k = reduce ? 0.6 : ((t / 3200 + s.ph) % 1);
        if (!reduce) {
          x.strokeStyle = 'rgba(' + GREEN + ',' + (0.4 * (1 - k)) + ')'; x.lineWidth = 1.5;
          x.beginPath(); x.arc(s.x, s.y, 3 + 13 * k, 0, 6.283); x.stroke();
        }
        x.fillStyle = 'rgba(' + GREEN + ',0.55)';
        x.beginPath(); x.arc(s.x, s.y, 2.6, 0, 6.283); x.fill();
      });
    }

    function stopPin(px, py, s, a) {   // şarj durağı: yeşil daire içinde şimşek
      x.save(); x.translate(px, py); x.scale(s, s); x.globalAlpha = a;
      x.shadowColor = 'rgba(' + GREEN + ',0.9)'; x.shadowBlur = 16;
      x.fillStyle = '#34d399'; x.beginPath(); x.arc(0, 0, 10, 0, 6.283); x.fill();
      x.shadowBlur = 0; x.fillStyle = '#062018'; x.beginPath();
      x.moveTo(1.5, -6.5); x.lineTo(-4, 1); x.lineTo(-0.5, 1); x.lineTo(-1.5, 6.5); x.lineTo(4, -1); x.lineTo(0.5, -1); x.closePath(); x.fill();
      x.restore();
    }

    function drawRoute() {
      var r = route.r, end = route.prog * r.total, a = route.fade;
      x.save(); x.globalAlpha = a;
      x.strokeStyle = 'rgba(' + GREEN + ',0.85)'; x.lineWidth = 3; x.lineCap = 'round'; x.lineJoin = 'round';
      x.shadowColor = 'rgba(' + GREEN + ',0.8)'; x.shadowBlur = 12;
      x.beginPath(); x.moveTo(r.pts[0][0], r.pts[0][1]);
      for (var i = 1; i < r.pts.length && r.len[i] <= end; i++) x.lineTo(r.pts[i][0], r.pts[i][1]);
      var head = at(r, route.prog); x.lineTo(head[0], head[1]); x.stroke();
      x.shadowBlur = 0;
      if (route.prog < 1) { x.fillStyle = '#eafff6'; x.beginPath(); x.arc(head[0], head[1], 4, 0, 6.283); x.fill(); }
      x.restore();
      STOPS.forEach(function (f) {
        if (route.prog < f) return;
        var p = at(r, f), since = Math.min(1, (route.prog - f) / 0.05);
        var pop = reduce ? 1 : 1 + 0.35 * Math.sin(Math.PI * since) ;
        stopPin(p[0], p[1], pop, a);
      });
    }

    function frame(now) {
      if (!running) return;
      var dt = Math.min(48, now - (last || now)); last = now;
      x.clearRect(0, 0, W, H);
      drawBase(now);
      if (route.prog < 1) route.prog = Math.min(1, route.prog + dt / 7500);
      else if (route.hold < 2200) route.hold += dt;
      else if ((route.fade -= dt / 900) <= 0) route = newRoute(0);
      drawRoute();
      requestAnimationFrame(frame);
    }

    function start() { if (running) return; running = true; last = 0; requestAnimationFrame(frame); }
    function stop() { running = false; }
    function still() { x.clearRect(0, 0, W, H); drawBase(0); drawRoute(); }

    size();
    if (reduce) { still(); window.addEventListener('resize', function () { size(); still(); }); return; }
    window.addEventListener('resize', size);
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
    start();
  }

  function init() { intro(); map(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
