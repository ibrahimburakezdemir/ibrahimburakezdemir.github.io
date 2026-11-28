// Flicklane sayfası — açılışta pistten fırlayan iki araba, arka planda oyunun kendisi:
// dört şerit aşağı akar, yeşil ışıklar ve kırmızı kıymıklar düşer, camgöbeği ve pembe
// arabalar kendi yarılarında ışıkları toplayıp kıymıklardan kaçar. Sayfayı kaydırmak
// pisti hızlandırır. "Hareketi azalt" açık cihazlarda açılış yok, pist tek kare olarak durur.
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var CYAN = '0,229,255', PINK = '255,45,135', GOOD = '184,255,92', BAD = '255,51,85';

  // ---- Açılış ----
  function intro() {
    if (reduce) return;
    var o = document.createElement('div');
    o.className = 'fl-intro';
    o.setAttribute('aria-hidden', 'true');
    o.innerHTML = '<span class="line"></span><span class="car car-l"></span><span class="car car-r"></span>';
    document.body.appendChild(o);
    document.documentElement.classList.remove('fl-pending');
    var gone = false;
    function finish() {
      if (gone) return; gone = true;
      o.classList.add('is-gone');
      setTimeout(function () { o.remove(); }, 500);
    }
    setTimeout(finish, 1450);
    o.addEventListener('click', finish);
    window.addEventListener('keydown', finish, { once: true });
  }

  // ---- Pist ----
  function track() {
    var c = document.createElement('canvas');
    c.className = 'fl-track';
    c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c);
    var x = c.getContext('2d');
    var W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var items = [], sparks = [], cars = [], dist = 0, boost = 0, last = 0, running = false;
    var spawnIn = [0, 0];
    var lastScroll = window.scrollY;

    function laneX(i) { return W * (0.125 + 0.25 * i); }      // 0-1 sol araba, 2-3 sağ araba
    function scale() { return W < 700 ? 0.72 : 1; }
    function carY() { return H - Math.max(70, H * 0.11); }
    function rnd(a, b) { return a + Math.random() * (b - a); }

    function size() {
      W = window.innerWidth; H = window.innerHeight;
      c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      cars = [
        { lane: 0, x: laneX(0), rgb: CYAN, half: 0 },
        { lane: 3, x: laneX(3), rgb: PINK, half: 1 }
      ].map(function (n, i) { return cars[i] ? Object.assign(cars[i], { x: laneX(cars[i].lane) }) : n; });
    }

    function spawn(half) {
      var lane = half * 2 + (Math.random() < 0.5 ? 0 : 1);
      var good = Math.random() < 0.6;
      items.push({ lane: lane, y: -30, good: good, ph: rnd(0, 6.3) });
      // Bazen iki şeridi birden kapatmamak için aynı yarıya kısa bir boşluk bırak.
      spawnIn[half] = rnd(0.55, 1.25) * H * (W < 700 ? 1.25 : 1);
    }

    // Otomatik pilot: arabanın önündeki en yakın nesneye göre şerit seç.
    function steer(car) {
      var y0 = carY(), look = H * 0.42, best = [0, 0];
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        if ((it.lane >> 1) !== car.half || it.y > y0 + 10 || it.y < y0 - look) continue;
        var k = it.lane & 1, d = y0 - it.y;
        // En yakın olan önemli: kıymık kaçınılmaz cezadır, ışık uzaktaysa küçük ödüldür.
        var v = it.good ? 1 - d / look * 0.5 : -3;
        if (!best[k] || d < best[k].d) best[k] = { d: d, v: v };
      }
      var cur = car.lane & 1, val = [best[0] ? best[0].v : 0, best[1] ? best[1].v : 0];
      if (val[1 - cur] > val[cur] + 0.2) car.lane = car.half * 2 + (1 - cur);
    }

    function burst(px, py, rgb, n) {
      for (var i = 0; i < n; i++) {
        var a = rnd(0, 6.283), s = rnd(1, 4);
        sparks.push({ x: px, y: py, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1, life: rnd(350, 700), age: 0, rgb: rgb });
      }
    }

    function drawLanes() {
      var dash = 34, gap = 30, off = dist % (dash + gap);
      x.lineWidth = 2;
      x.strokeStyle = 'rgba(255,255,255,0.12)';
      x.setLineDash([dash, gap]); x.lineDashOffset = -off;
      [0.25, 0.75].forEach(function (f) { x.beginPath(); x.moveTo(W * f, 0); x.lineTo(W * f, H); x.stroke(); });
      x.setLineDash([]);
      var g = x.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, 'rgba(' + CYAN + ',0.08)'); g.addColorStop(1, 'rgba(' + PINK + ',0.32)');
      x.strokeStyle = g; x.beginPath(); x.moveTo(W / 2, 0); x.lineTo(W / 2, H); x.stroke();
    }

    function drawItem(it) {
      var s = 9 * scale(), px = laneX(it.lane), a = 0.6;
      x.save(); x.translate(px, it.y);
      x.shadowBlur = 16;
      if (it.good) {
        x.rotate(Math.PI / 4);
        x.shadowColor = 'rgba(' + GOOD + ',0.9)'; x.fillStyle = 'rgba(' + GOOD + ',' + a + ')';
      } else {
        x.rotate(Math.sin(it.ph) * 0.12);
        x.shadowColor = 'rgba(' + BAD + ',0.9)'; x.fillStyle = 'rgba(' + BAD + ',' + a + ')';
      }
      x.fillRect(-s, -s, s * 2, s * 2);
      x.restore();
    }

    function drawCar(car) {
      var s = scale(), w = 26 * s, h = 44 * s, y = carY(), px = car.x;
      var t = x.createLinearGradient(0, y + h / 2, 0, y + h / 2 + 150 * s);
      t.addColorStop(0, 'rgba(' + car.rgb + ',0.35)'); t.addColorStop(1, 'rgba(' + car.rgb + ',0)');
      x.fillStyle = t; x.fillRect(px - w * 0.36, y + h / 2 - 4, w * 0.72, 150 * s);
      x.save();
      x.shadowColor = 'rgba(' + car.rgb + ',0.95)'; x.shadowBlur = 24;
      x.fillStyle = 'rgba(' + car.rgb + ',0.92)';
      x.beginPath();
      if (x.roundRect) x.roundRect(px - w / 2, y - h / 2, w, h, 8 * s); else x.rect(px - w / 2, y - h / 2, w, h);
      x.fill();
      x.shadowBlur = 0; x.fillStyle = 'rgba(6,6,17,0.55)';   // ön cam
      x.fillRect(px - w * 0.3, y - h * 0.22, w * 0.6, h * 0.18);
      x.restore();
    }

    function frame(now) {
      if (!running) return;
      var dt = Math.min(48, now - (last || now)); last = now;
      var k = dt / 16.7;
      boost *= Math.pow(0.94, k);
      var v = (H * 0.0062 + boost) * k;
      dist += v;
      x.clearRect(0, 0, W, H);
      drawLanes();

      for (var h = 0; h < 2; h++) { spawnIn[h] -= v; if (spawnIn[h] <= 0) spawn(h); }

      var y0 = carY(), reach = 30 * scale();
      for (var i = items.length - 1; i >= 0; i--) {
        var it = items[i];
        it.y += v; it.ph += 0.05 * k;
        var car = cars[it.lane >> 1];
        if (Math.abs(it.y - y0) < reach && Math.abs(laneX(it.lane) - car.x) < 22 * scale()) {
          burst(laneX(it.lane), it.y, it.good ? GOOD : BAD, it.good ? 14 : 22);
          items.splice(i, 1); continue;
        }
        if (it.y > H + 40) { items.splice(i, 1); continue; }
        drawItem(it);
      }

      cars.forEach(function (car) {
        steer(car);
        car.x += (laneX(car.lane) - car.x) * Math.min(1, 0.28 * k);
        drawCar(car);
      });

      x.globalCompositeOperation = 'lighter';
      for (var j = sparks.length - 1; j >= 0; j--) {
        var p = sparks[j]; p.age += dt;
        var a = 1 - p.age / p.life;
        if (a <= 0) { sparks.splice(j, 1); continue; }
        p.x += p.vx * k; p.y += (p.vy + v / k * 0.4) * k; p.vx *= 0.96; p.vy *= 0.96;
        x.fillStyle = 'rgba(' + p.rgb + ',' + a + ')';
        x.fillRect(p.x - 1.5, p.y - 1.5, 3, 3);
      }
      x.globalCompositeOperation = 'source-over';
      requestAnimationFrame(frame);
    }

    function still() {   // hareketi azalt: tek kare
      drawLanes();
      [[0, 0.28, true], [1, 0.52, false], [2, 0.4, false], [3, 0.2, true], [3, 0.62, true], [0, 0.7, false]]
        .forEach(function (s) { drawItem({ lane: s[0], y: H * s[1], good: s[2], ph: 0 }); });
      cars.forEach(drawCar);
    }

    function start() { if (running) return; running = true; last = 0; requestAnimationFrame(frame); }
    function stop() { running = false; }

    size();
    window.addEventListener('resize', function () { size(); if (reduce) still(); });
    if (reduce) { still(); return; }
    window.addEventListener('scroll', function () {
      var y = window.scrollY;
      boost = Math.min(H * 0.02, boost + Math.abs(y - lastScroll) * 0.05);
      lastScroll = y;
    }, { passive: true });
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
    start();
  }

  function init() { intro(); track(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
