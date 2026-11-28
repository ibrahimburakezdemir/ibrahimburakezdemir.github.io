// Hourwell sayfası — açılışta akıp dönen bir kum saati, arka planda uygulamanın canlı
// çöl gecesi: göz kırpan yıldızlar, ara sıra kayan bir yıldız, kum tepelerinin üstünde
// rüzgârla savrulan kum. Sayfa aşağı kaydıkça gece şafağa döner (--p).
// "Hareketi azalt" açık cihazlarda açılış yok, gökyüzü durağan çizilir.
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  var p = 0;

  // ---- Açılış ----
  function intro() {
    if (reduce) return;
    var o = document.createElement('div');
    o.className = 'hw-intro';
    o.setAttribute('aria-hidden', 'true');
    o.innerHTML =
      '<svg viewBox="0 0 90 130">' +
      '<defs><clipPath id="hw-top"><path d="M16 12H74L47 63H43Z"/></clipPath>' +
      '<clipPath id="hw-bot"><path d="M43 67H47L74 118H16Z"/></clipPath></defs>' +
      '<path class="glass" d="M16 12H74L47 63V67L74 118H16L43 67V63Z"/>' +
      '<g clip-path="url(#hw-top)"><rect class="sand top-sand" x="10" y="22" width="70" height="44"/></g>' +
      '<line class="stream" x1="45" y1="63" x2="45" y2="117"/>' +
      '<g clip-path="url(#hw-bot)"><rect class="sand bottom-sand" x="10" y="118" width="70" height="60"/></g>' +
      '<rect class="bar" x="8" y="4" width="74" height="8" rx="3"/>' +
      '<rect class="bar" x="8" y="118" width="74" height="8" rx="3"/>' +
      '</svg>';
    document.body.appendChild(o);
    root.classList.remove('hw-pending');
    var gone = false;
    function finish() {
      if (gone) return; gone = true;
      o.classList.add('is-gone');
      setTimeout(function () { o.remove(); }, 650);
    }
    setTimeout(finish, 1750);
    o.addEventListener('click', finish);
    window.addEventListener('keydown', finish, { once: true });
  }

  // ---- Kaydırma: gece → şafak ----
  function dawn() {
    var queued = false;
    function update() {
      queued = false;
      var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      p = Math.min(1, Math.max(0, window.scrollY / max));
      root.style.setProperty('--p', p.toFixed(3));
    }
    window.addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  // ---- Gökyüzü ve kum ----
  function sky() {
    var c = document.createElement('canvas');
    c.className = 'hw-sky';
    c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c);
    var x = c.getContext('2d');
    var W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var stars = [], sand = [], shoot = null, nextShoot = 0, last = 0, running = false;
    function rnd(a, b) { return a + Math.random() * (b - a); }

    function size() {
      W = window.innerWidth; H = window.innerHeight;
      c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Yıldızlar yalnız gökte: kum tepelerinin (en fazla 240 px, ekranın %24'ü) üstünde.
      var top = H - Math.min(240, Math.max(120, H * 0.24)) * 0.74;
      var n = Math.min(260, Math.round(W * top / 5200));
      stars = [];
      for (var i = 0; i < n; i++) stars.push({ x: rnd(0, W), y: rnd(0, top), r: rnd(0.4, 1.5), a: rnd(0.3, 0.95), ph: rnd(0, 6.3), sp: rnd(0.0008, 0.0026) });
      var m = W > 900 ? 70 : 34;
      sand = [];
      for (var j = 0; j < m; j++) sand.push(grain(true));
    }
    function grain(anywhere) {
      return { x: anywhere ? rnd(0, W) : rnd(-40, -4), y: rnd(H * 0.7, H * 0.98), r: rnd(0.7, 1.8), vx: rnd(0.35, 1.1), ph: rnd(0, 6.3), a: rnd(0.25, 0.7) };
    }

    function drawStars(t) {
      var fade = 1 - p * 0.85;
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        var tw = reduce ? 1 : 0.65 + 0.35 * Math.sin(t * s.sp + s.ph);
        x.fillStyle = 'rgba(251,241,226,' + (s.a * tw * fade) + ')';
        x.beginPath(); x.arc(s.x, s.y, s.r, 0, 6.283); x.fill();
      }
    }

    function frame(now) {
      if (!running) return;
      var dt = Math.min(48, now - (last || now)); last = now;
      var k = dt / 16.7;
      x.clearRect(0, 0, W, H);
      drawStars(now);

      // Kayan yıldız: birkaç saniyede bir, kısa ve ince bir iz.
      if (!shoot && now > nextShoot && p < 0.8) {
        shoot = { x: rnd(W * 0.15, W * 0.85), y: rnd(H * 0.04, H * 0.3), vx: rnd(-9, -6) * (Math.random() < 0.5 ? -1 : 1), vy: rnd(3, 5), age: 0, life: 900 };
      }
      if (shoot) {
        shoot.age += dt; shoot.x += shoot.vx * k; shoot.y += shoot.vy * k;
        var a = Math.sin(Math.PI * Math.min(1, shoot.age / shoot.life));
        var g = x.createLinearGradient(shoot.x, shoot.y, shoot.x - shoot.vx * 14, shoot.y - shoot.vy * 14);
        g.addColorStop(0, 'rgba(255,248,230,' + a + ')'); g.addColorStop(1, 'rgba(255,248,230,0)');
        x.strokeStyle = g; x.lineWidth = 1.6; x.beginPath();
        x.moveTo(shoot.x, shoot.y); x.lineTo(shoot.x - shoot.vx * 14, shoot.y - shoot.vy * 14); x.stroke();
        if (shoot.age > shoot.life) { shoot = null; nextShoot = now + rnd(5000, 11000); }
      }

      // Rüzgârda savrulan kum taneleri.
      for (var i = 0; i < sand.length; i++) {
        var s = sand[i];
        s.ph += 0.04 * k; s.x += s.vx * k; s.y += Math.sin(s.ph) * 0.35 * k;
        if (s.x > W + 10) sand[i] = s = grain(false);
        x.fillStyle = 'rgba(232,179,106,' + s.a + ')';
        x.fillRect(s.x, s.y, s.r, s.r);
      }
      requestAnimationFrame(frame);
    }

    function start() { if (running) return; running = true; last = 0; requestAnimationFrame(frame); }
    function stop() { running = false; }
    function still() { x.clearRect(0, 0, W, H); drawStars(0); }

    size();
    if (reduce) {
      still();
      window.addEventListener('resize', function () { size(); still(); });
      window.addEventListener('scroll', function () { requestAnimationFrame(still); }, { passive: true });
      return;
    }
    nextShoot = performance.now() + 2500;
    window.addEventListener('resize', size);
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
    start();
  }

  function init() { intro(); dawn(); sky(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
