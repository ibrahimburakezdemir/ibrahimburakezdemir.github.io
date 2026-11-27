// 1899: As Empires Unravel sayfası — açılış kapısı ile alttan yükselen alev, köz ve kül.
// "Hareketi azalt" açık cihazlarda kapı gösterilmez, tuval yalnız durağan bir kor ışığı çizer.
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- Açılış kapısı ----
  function door() {
    if (reduce) return;
    var o = document.createElement('div');
    o.className = 'door-intro';
    o.setAttribute('aria-hidden', 'true');
    o.innerHTML = '<div class="door-light"></div>' +
      '<div class="door door-l"><span class="door-emblem"></span></div>' +
      '<div class="door door-r"><span class="door-emblem"></span></div>';
    document.body.appendChild(o);
    var gone = false;
    document.documentElement.classList.remove('door-pending');
    function finish() {
      if (gone) return; gone = true;
      o.classList.add('is-open', 'is-gone');
      setTimeout(function () { o.remove(); }, 600);
    }
    // İki kare bekle ki kapı kapalı hâlde çizilsin, sonra açılsın.
    requestAnimationFrame(function () { requestAnimationFrame(function () { o.classList.add('is-open'); }); });
    setTimeout(function () { if (!gone) { o.classList.add('is-gone'); setTimeout(function () { o.remove(); }, 600); gone = true; } }, 2500);
    o.addEventListener('click', finish);
    window.addEventListener('keydown', finish, { once: true });
  }

  // ---- Alev, köz ve kül ----
  function embers() {
    var c = document.createElement('canvas');
    c.className = 'embers';
    c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c);
    var x = c.getContext('2d');
    var W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var parts = [], last = 0, running = false, t0 = performance.now();

    function size() {
      W = window.innerWidth; H = window.innerHeight;
      c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function rnd(a, b) { return a + Math.random() * (b - a); }

    // Alttaki kor ışığı: titreyen, geniş bir turuncu yansıma.
    function glow(t) {
      var f = 0.85 + 0.15 * Math.sin(t * 0.0021) * Math.sin(t * 0.0037 + 1);
      var g = x.createLinearGradient(0, H, 0, H - Math.min(260, H * 0.4));
      g.addColorStop(0, 'rgba(255,120,30,' + (0.34 * f) + ')');
      g.addColorStop(0.35, 'rgba(190,50,20,' + (0.14 * f) + ')');
      g.addColorStop(1, 'rgba(120,20,10,0)');
      x.fillStyle = g; x.fillRect(0, H - 260, W, 260);
    }

    var dense = W > 900 ? 1 : 0.5;
    function spawn(dt) {
      var k = dt / 16.7;
      // Alev dilleri: dipte kısa ömürlü, büyüyüp sönen sıcak lekeler.
      for (var i = 0; i < 3 * dense * k; i++) parts.push({ t: 0, x: rnd(-20, W + 20), y: H + rnd(0, 20), vx: rnd(-0.2, 0.2), vy: rnd(-1.4, -0.7), life: rnd(500, 1100), r: rnd(18, 46), age: 0 });
      // Közler: parlak, titreyerek yükselen kıvılcımlar.
      if (Math.random() < 0.55 * dense * k) parts.push({ t: 1, x: rnd(0, W), y: H + 4, vx: rnd(-0.3, 0.3), vy: rnd(-1.6, -0.7), life: rnd(4000, 9000), r: rnd(0.9, 2.4), age: 0, ph: rnd(0, 6.3), sw: rnd(0.4, 1.2) });
      // Kül: gri, dönerek yavaşça süzülen pullar.
      if (Math.random() < 0.3 * dense * k) parts.push({ t: 2, x: rnd(0, W), y: H + 6, vx: rnd(-0.25, 0.25), vy: rnd(-0.7, -0.3), life: rnd(7000, 14000), r: rnd(1.6, 3.6), age: 0, ph: rnd(0, 6.3), rot: rnd(0, 6.3), vr: rnd(-0.02, 0.02) });
    }

    function frame(now) {
      if (!running) return;
      var dt = Math.min(48, now - (last || now)); last = now;
      x.clearRect(0, 0, W, H);
      glow(now - t0);
      spawn(dt);
      x.globalCompositeOperation = 'lighter';
      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i]; p.age += dt;
        var a = 1 - p.age / p.life;
        if (a <= 0 || p.y < -20) { parts.splice(i, 1); continue; }
        if (p.t === 0) {
          p.x += p.vx * dt / 16.7; p.y += p.vy * dt / 16.7;
          var rr = p.r * (0.6 + 0.6 * (1 - a));
          var g = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, rr);
          g.addColorStop(0, 'rgba(255,170,60,' + (0.22 * a) + ')');
          g.addColorStop(1, 'rgba(200,40,10,0)');
          x.fillStyle = g; x.beginPath(); x.arc(p.x, p.y, rr, 0, 6.283); x.fill();
        } else if (p.t === 1) {
          p.ph += 0.03; p.x += (p.vx + Math.sin(p.ph) * p.sw * 0.4) * dt / 16.7; p.y += p.vy * dt / 16.7;
          var fl = 0.6 + 0.4 * Math.sin(p.ph * 5);
          x.fillStyle = 'rgba(255,' + Math.round(150 + 80 * a) + ',70,' + (a * fl) + ')';
          x.shadowColor = 'rgba(255,120,40,0.9)'; x.shadowBlur = 8;
          x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.283); x.fill();
          x.shadowBlur = 0;
        }
      }
      // Kül pulları ışık eklemeden normal karışımla çizilir.
      x.globalCompositeOperation = 'source-over';
      for (var j = 0; j < parts.length; j++) {
        var q = parts[j]; if (q.t !== 2) continue;
        var b = 1 - q.age / q.life;
        q.ph += 0.015; q.rot += q.vr * dt / 16.7;
        q.x += (q.vx + Math.sin(q.ph) * 0.35) * dt / 16.7; q.y += q.vy * dt / 16.7;
        x.save(); x.translate(q.x, q.y); x.rotate(q.rot);
        x.fillStyle = 'rgba(170,160,150,' + (0.42 * Math.min(1, b * 1.5)) + ')';
        x.beginPath(); x.moveTo(-q.r, -q.r * 0.4); x.lineTo(q.r * 0.6, -q.r * 0.7); x.lineTo(q.r, q.r * 0.5); x.lineTo(-q.r * 0.5, q.r * 0.6); x.closePath(); x.fill();
        x.restore();
      }
      if (parts.length > 900) parts.splice(0, parts.length - 900);
      requestAnimationFrame(frame);
    }

    function start() { if (running) return; running = true; last = 0; requestAnimationFrame(frame); }
    function stop() { running = false; }

    size();
    window.addEventListener('resize', function () { size(); dense = W > 900 ? 1 : 0.5; });
    if (reduce) { glow(0); return; }
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
    start();
  }

  function init() { door(); embers(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
