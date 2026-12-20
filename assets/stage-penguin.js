// Yalnız Penguen sayfası — açılışta buz üç kez çatlar (bir, iki, üç…) ve dökülür; arkada kutup ışığı
// ve kar. Sağdaki tahta gerçekten oynanır: 24 tahta oyunun kendi üreticisinden (5×6, 6 kırık buz,
// 1 ayı) alındı ve hepsi tahmin etmeden çözülebilir. Kurallar lib/core/game.dart ile aynıdır.
// "Hareketi azalt" açık cihazlarda açılış yok, gökyüzü tek kare çizilir.
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function rnd(a, b) { return a + Math.random() * (b - a); }

  // ---- Açılış ----
  function intro() {
    var root = document.documentElement;
    if (reduce) { root.classList.remove('lp-pending'); return; }
    var c = document.createElement('canvas'), x = c.getContext('2d');
    c.className = 'lp-intro'; c.setAttribute('aria-hidden', 'true');
    var W = window.innerWidth, H = window.innerHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = W * dpr; c.height = H * dpr; x.scale(dpr, dpr);
    document.body.appendChild(c);

    // Merkezden çıkan ışınlar ve halkalar: hem çatlak çizgileri hem düşen parçalar bu ağdan.
    var cx = W * 0.5, cy = H * 0.52, R = Math.hypot(W, H) * 0.62, N = W < 700 ? 9 : 13;
    var rings = [0, 0.16, 0.42, 1], pts = [], shards = [], i, r;
    for (r = 0; r < rings.length; r++) {
      pts[r] = [];
      for (i = 0; i < N; i++) {
        var a = (i + (r ? rnd(-0.28, 0.28) : 0)) / N * Math.PI * 2, d = rings[r] * R * (r === 3 ? 1 : rnd(0.8, 1.2));
        pts[r].push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]);
      }
    }
    for (r = 0; r < 3; r++) for (i = 0; i < N; i++) {
      var j = (i + 1) % N, p = r ? [pts[r][i], pts[r][j], pts[r + 1][j], pts[r + 1][i]] : [pts[0][0], pts[1][i], pts[1][j]];
      var mx = 0, my = 0; p.forEach(function (q) { mx += q[0] / p.length; my += q[1] / p.length; });
      shards.push({ p: p, x: mx, y: my, ring: r, v: rnd(0.8, 1.5), spin: rnd(-1.4, 1.4), tone: rnd(-9, 9) });
    }
    var T = [0.16, 0.52, 0.88], FALL = 1.2, END = 1.95, t0 = performance.now(), gone = false;

    function path(s) { x.beginPath(); s.p.forEach(function (q, k) { x[k ? 'lineTo' : 'moveTo'](q[0] - s.x, q[1] - s.y); }); x.closePath(); }
    function line(a, b, k) { x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k); x.stroke(); }
    function frame(now) {
      if (gone) return;
      var t = (now - t0) / 1000, f = Math.max(0, t - FALL), n = 0, k;
      x.clearRect(0, 0, W, H);
      shards.forEach(function (s) {
        var g = Math.max(0, f - s.ring * 0.07);
        x.save();
        x.translate(s.x, s.y + g * g * 1500 * s.v); x.rotate(g * s.spin); var z = Math.max(0.1, 1 - g * 0.7); x.scale(z, z);
        path(s);
        x.fillStyle = 'hsl(201,' + 78 + '%,' + (80 + s.tone * (f ? 1 : 0.18)).toFixed(1) + '%)';
        x.fill(); x.strokeStyle = x.fillStyle; x.lineWidth = f ? 0 : 1.5; if (!f) x.stroke();
        x.restore();
      });
      if (!f) {
        x.strokeStyle = '#1b5c8f'; x.lineCap = 'round';
        for (k = 0; k < 3; k++) {
          var q = Math.min(1, Math.max(0, (t - T[k]) / 0.16)); if (!q) continue; n = k + 1;
          x.lineWidth = 5 - k * 1.3;
          for (i = 0; i < N; i++) { line(pts[k][i], pts[k + 1][i], q); if (k && q > 0.4) line(pts[k][i], pts[k][(i + 1) % N], (q - 0.4) / 0.6); }
        }
        if (n) {
          var S = Math.min(W, H) * 0.3, pop = 1 + 0.25 * Math.max(0, 1 - (t - T[n - 1]) / 0.14);
          x.font = '800 ' + S * pop + 'px "Bricolage Grotesque", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
          x.lineWidth = S * 0.14; x.strokeStyle = '#04101f'; x.strokeText(n, cx, cy);
          x.fillStyle = ['#00e676', '#4f93ff', '#ffea00'][n - 1]; x.fillText(n, cx, cy);
        }
      }
      if (t > END) finish(); else requestAnimationFrame(frame);
    }
    function finish() { if (gone) return; gone = true; c.remove(); window.removeEventListener('keydown', finish); }
    frame(t0);
    root.classList.remove('lp-pending');
    requestAnimationFrame(frame);
    setTimeout(finish, 2600);   // sekme arkadaysa çizim durur, örtü yine de kalkar
    c.addEventListener('click', finish);
    window.addEventListener('keydown', finish);
  }

  // ---- Gökyüzü: yıldız, kutup ışığı, kar ----
  function sky() {
    var c = document.createElement('canvas'), x = c.getContext('2d');
    c.className = 'lp-sky'; c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c);
    var au = document.createElement('canvas'), ax = au.getContext('2d'), AW = 160, AH = 90;
    au.width = AW; au.height = AH;
    function strip(rgb) {
      var s = document.createElement('canvas'), g = s.getContext('2d'); s.width = 1; s.height = 64;
      var l = g.createLinearGradient(0, 0, 0, 64);
      l.addColorStop(0, 'rgba(' + rgb + ',0)'); l.addColorStop(0.75, 'rgba(' + rgb + ',0.55)'); l.addColorStop(0.9, 'rgba(' + rgb + ',0.8)'); l.addColorStop(1, 'rgba(' + rgb + ',0)');
      g.fillStyle = l; g.fillRect(0, 0, 1, 64); return s;
    }
    var bands = [
      { s: strip('45,212,191'), y: 34, h: 26, w: 0.045, v: 0.10, p: 0 },
      { s: strip('124,108,240'), y: 26, h: 24, w: 0.038, v: -0.07, p: 2 },
      { s: strip('0,230,150'), y: 42, h: 18, w: 0.06, v: 0.13, p: 4 }
    ];
    var W, H, dpr = Math.min(window.devicePixelRatio || 1, 1.5), stars, snow, last = 0, auLast = -1, running = false, T = 8;
    function size() {
      W = window.innerWidth; H = window.innerHeight;
      c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); x.setTransform(dpr, 0, 0, dpr, 0, 0);
      var small = W < 700, i; stars = []; snow = [];
      for (i = 0; i < (small ? 40 : 90); i++) stars.push([rnd(0, W), rnd(0, H * 0.6), rnd(0.5, 1.4), rnd(0.25, 0.8)]);
      for (i = 0; i < (small ? 34 : 80); i++) { var z = Math.random(); snow.push({ x: rnd(0, W), y: rnd(0, H), r: 0.8 + z * 2.2, v: 14 + z * 34, p: rnd(0, 6.3), a: 0.3 + z * 0.5 }); }
    }
    function aurora(t) {
      ax.clearRect(0, 0, AW, AH); ax.globalCompositeOperation = 'lighter';
      bands.forEach(function (b) {
        for (var i = 0; i < AW; i++) {
          var u = i * b.w + b.p + t * b.v, y = b.y + Math.sin(u) * 8 + Math.sin(u * 2.3 + t * 0.2) * 3;
          ax.globalAlpha = 0.16 + 0.26 * (0.5 + 0.5 * Math.sin(i * 0.11 + t * 0.5 + b.p) * Math.sin(u * 1.7));
          var h = b.h * (0.8 + 0.25 * Math.sin(i * 0.31 + t * 0.7)); ax.drawImage(b.s, i, y - h, 1.5, h);
        }
      });
      ax.globalAlpha = 1;
    }
    function draw(dt) {
      T += dt; x.clearRect(0, 0, W, H);
      stars.forEach(function (s) { x.globalAlpha = s[3]; x.fillStyle = '#dff3ff'; x.fillRect(s[0], s[1], s[2], s[2]); });
      if (T - auLast > 0.08 || auLast < 0) { aurora(T); auLast = T; }
      x.globalAlpha = 1; x.imageSmoothingEnabled = true; x.drawImage(au, 0, 0, W, H * 0.95);
      x.fillStyle = '#fff';
      snow.forEach(function (s) {
        s.y += s.v * dt; if (s.y > H + 4) { s.y = -4; s.x = rnd(0, W); }
        x.globalAlpha = s.a; x.beginPath(); x.arc(s.x + Math.sin(T * 0.6 + s.p) * 12, s.y, s.r, 0, 6.3); x.fill();
      });
      x.globalAlpha = 1;
    }
    function frame(now) {
      if (!running) return;
      var dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; draw(dt); requestAnimationFrame(frame);
    }
    function start() { if (!running) { running = true; last = 0; requestAnimationFrame(frame); } }
    // Aşağıdaki metinler rahat okunsun diye sayfa kaydıkça gökyüzü söner.
    function dim() { c.style.opacity = Math.max(0.38, 1 - window.scrollY / 900).toFixed(2); }
    window.addEventListener('scroll', dim, { passive: true }); dim();
    size();
    if (reduce) { draw(0); window.addEventListener('resize', function () { size(); draw(0); }); return; }
    window.addEventListener('resize', function () { if (window.innerWidth !== W || window.innerHeight > H) size(); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) running = false; else start(); });
    start();
  }

  // ---- Oynanabilir tahta ----
  var BOARDS = [
    'x...x.......x.x...bxx.........', '....xx...x.b.......xx........x', '...x.x........x...xx....x....b',
    '.....x.b..x...x...x.x........x', '...xb.x..x...x..xx............', 'x.....x.x.b.........x...x....x',
    'xb.........xx...x...x....x....', '.x...x...bx....xx...x.........', '............x...x.x.x...xb...x',
    '.....x..xx...xxb.x............', '......x...xx.....x.x....b....x', '....x...bxx...x.....x....x....',
    '.....xb.....xx....x......x...x', 'b.........x....x...xx...x....x', '....x.x..bxx............x....x',
    '......x.xxbx.....x.x..........', '...b..x..x....x..xx.....x.....', '.........x..xx....b.....xx...x',
    '....x.xx...xb...xx............', 'b..x.x...xxx.....x............', 'x....xx.xx.........bx.........',
    '....x..xxx...b...x......x.....', '...x.x..xx......xxb...........', 'xx..x.....x..bxx..............'
  ];
  function game() {
    var host = document.querySelector('.lp-game'); if (!host) return;
    var D = host.dataset, el = host.querySelector('.lp-board'), msg = host.querySelector('.lp-msg'),
        hud = host.querySelector('.lp-lives'), again = host.querySelector('.lp-new');
    var COLS = 5, ROWS = 6, IMG = '/games/lonely-penguin/board/';
    // İzdüşüm: lib/render/projection.dart (squash 0.72, uzak satır 0.80). Konumlar yüzde, tahta esner.
    var SQ = 0.72, SF = 0.8, HEAD = 1, dist = (ROWS - 1) * SQ * SF / (1 - SF);
    function scale(z) { return dist / (dist + z); }
    function zOf(r) { return (ROWS - 1 - r) * SQ; }
    var bw = COLS * scale(-SQ / 2), top = (zOf(0) + SQ / 2) * scale(zOf(0) + SQ / 2) + HEAD, bh = 4.72;
    function at(r, col) { var z = zOf(r), s = scale(z); return { x: bw / 2 + (col - 2) * s, y: top - z * s, s: s }; }
    function pc(v, of) { return (v / of * 100).toFixed(3) + '%'; }

    var order = [], tiles = [], cells, seen, pos, lives = 3, phase = 'play', timer = 0;
    var heart = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C5 15.5 2 12 2 8a5 5 0 0 1 10-1.5A5 5 0 0 1 22 8c0 4-3 7.5-10 13z"/></svg>';
    function img(n, cl) { return '<img src="' + IMG + n + '.webp" alt=""' + (cl ? ' class="' + cl + '"' : '') + ' draggable="false">'; }
    function near(i, j) { var a = Math.abs((i / COLS | 0) - (j / COLS | 0)), b = Math.abs(i % COLS - j % COLS); return i !== j && a < 2 && b < 2; }
    function count(i) { var n = 0; for (var j = 0; j < 30; j++) if (near(i, j) && cells[j] !== '.') n++; return n; }
    function digit(n) { return n ? '<b class="lp-n n' + n + '">' + n + '</b>' : ''; }

    el.textContent = '';
    for (var i = 0; i < 30; i++) {
      var b = document.createElement('button'), r = i / COLS | 0, p = at(r, i % COLS), w = 0.95 * p.s;
      b.type = 'button'; b.className = 'lp-tile'; b.dataset.i = i;
      b.style.cssText = 'left:' + pc(p.x - w / 2, bw) + ';top:' + pc(p.y - 0.36 * p.s, bh) + ';width:' + pc(w, bw) + ';height:' + pc(w * 0.87, bh) + ';z-index:' + r * 10;
      el.appendChild(b); tiles.push(b);
    }
    var kito = document.createElement('div'); kito.className = 'lp-kito'; el.appendChild(kito);

    function paint(all) {
      tiles.forEach(function (b, i) {
        var danger = cells[i] !== '.', open = seen[i] || (all && danger), can = phase === 'play' && near(pos, i);
        var h = open && cells[i] === 'x' ? img('trap') : i === 2 ? img('goal') : open ? img('stepped') : img('closed');
        if (open && cells[i] === 'b') h += img('bear', 'bear');
        if (seen[i] && !danger && i !== pos && i !== 2) h += digit(count(i));
        if (b.innerHTML !== h) b.innerHTML = h;
        b.classList.toggle('can', can); b.classList.toggle('dim', phase === 'play' && !can && !open && i !== 2); b.classList.toggle('goal', i === 2);
        b.tabIndex = can ? 0 : -1; b.setAttribute('aria-disabled', can ? 'false' : 'true');
        var label = D.tile.replace('{r}', (i / COLS | 0) + 1).replace('{c}', i % COLS + 1);
        if (seen[i] && !danger) label += '. ' + (count(i) ? D.num.replace('{n}', count(i)) : D.zero);
        b.setAttribute('aria-label', label);
      });
      hud.innerHTML = ''; for (var k = 0; k < 3; k++) hud.insertAdjacentHTML('beforeend', k < lives ? heart : heart.replace('<svg', '<svg class="off"'));
      hud.setAttribute('aria-label', D.lives.replace('{n}', lives));
    }
    function place(hop) {
      var r = pos / COLS | 0, p = at(r, pos % COLS), w = 0.74 * p.s;
      kito.className = 'lp-kito';
      kito.style.cssText = 'left:' + pc(p.x - w / 2, bw) + ';top:' + pc(p.y + 0.2 * p.s - w * 384 / 336, bh) + ';width:' + pc(w, bw) + ';z-index:' + (r * 10 + 5);
      kito.innerHTML = img('kito') + (cells[pos] === '.' && pos !== 2 ? digit(count(pos)) : '');
      if (hop) { void kito.offsetWidth; kito.classList.add('hop'); }
    }
    function load() {
      clearTimeout(timer);
      if (!order.length) order = BOARDS.slice().sort(function () { return Math.random() - 0.5; });
      var s = order.pop();
      if (Math.random() < 0.5) s = s.replace(/.{5}/g, function (q) { return q.split('').reverse().join(''); });   // ayna: yine çözülebilir
      cells = s; seen = {}; pos = 27; seen[pos] = 1; phase = 'play';
      again.classList.remove('is-next'); paint(); place();
    }
    function step(i) {
      if (phase !== 'play' || !near(pos, i)) return;
      pos = i; seen[i] = 1;
      if (cells[i] !== '.') {
        lives--; phase = lives ? 'hit' : 'over'; paint(!lives); place(true); kito.classList.add('fall');
        msg.textContent = lives ? (cells[i] === 'x' ? D.ice : D.bear) : D.over;
        if (lives) timer = setTimeout(function () { var f = el.contains(document.activeElement); load(); if (f) tiles[22].focus({ preventScroll: true }); }, 1700);
        else again.classList.add('is-next');
      } else if (i === 2) {
        phase = 'win'; paint(true); place(true); msg.textContent = D.win; again.classList.add('is-next');
      } else {
        paint(); place(true); msg.textContent = count(i) ? D.num.replace('{n}', count(i)) : D.zero;
      }
    }
    el.addEventListener('click', function (e) { var b = e.target.closest('.lp-tile'); if (b) step(+b.dataset.i); });
    el.addEventListener('keydown', function (e) {
      var d = { ArrowUp: -5, ArrowDown: 5, ArrowLeft: -1, ArrowRight: 1 }[e.key], b = e.target.closest('.lp-tile');
      if (!d || !b) return;
      var i = +b.dataset.i, j = i + d; e.preventDefault();
      if (j >= 0 && j < 30 && (Math.abs(d) === 5 || (i / COLS | 0) === (j / COLS | 0))) tiles[j].focus({ preventScroll: true });
    });
    again.addEventListener('click', function () { lives = 3; load(); msg.textContent = D.start; });
    load();
  }

  function init() { intro(); sky(); game(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
