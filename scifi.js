/* =============================================================
   Sci-Fi Skin — 星域背景动画
   依赖 layout.ejs 中的 <canvas id="scifi-bg">
   特性：星点闪烁 / 缓慢漂移 / 鼠标视差 / 偶发流星 / 支持减弱动效
   ============================================================= */
(function () {
  'use strict';

  var canvas = document.getElementById('scifi-bg');
  if (!canvas || !canvas.getContext) return;

  var ctx = canvas.getContext('2d');
  var reduceMotion = window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var W = 0, H = 0, dpr = 1;
  var stars = [];
  var shooter = null;
  var nextShootAt = 0;
  var rafId = 0;
  var lastTime = 0;
  var running = false;

  /* 视差：目标值与当前值 */
  var parX = 0, parY = 0, targetX = 0, targetY = 0;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildStars();
  }

  function buildStars() {
    var count = Math.min(320, Math.round((W * H) / 7000));
    stars = [];
    for (var i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: Math.random() * 1.6 + 0.4,
        alpha: Math.random() * 0.6 + 0.3,
        phase: Math.random() * Math.PI * 2,
        twinkle: Math.random() * 0.02 + 0.004,
        vy: Math.random() * 0.15 + 0.02,
        vx: (Math.random() - 0.5) * 0.05,
        depth: Math.random() * 0.8 + 0.2,
        warm: Math.random() < 0.12
      });
    }
  }

  function drawStars() {
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      var a = s.alpha * (0.62 + 0.38 * Math.sin(s.phase));
      var x = s.x + parX * s.depth;
      var y = s.y + parY * s.depth;
      var light = s.warm ? 72 : 86;
      var hue = s.warm ? 275 : 195;

      ctx.beginPath();
      ctx.fillStyle = 'hsla(' + hue + ',100%,' + light + '%,' + a + ')';
      ctx.arc(x, y, s.r, 0, Math.PI * 2);
      ctx.fill();

      if (s.r > 1.1) {
        ctx.beginPath();
        ctx.fillStyle = 'hsla(' + hue + ',100%,80%,' + (a * 0.12) + ')';
        ctx.arc(x, y, s.r * 3.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawShooter() {
    if (!shooter) return;
    var t = shooter.life / shooter.maxLife;
    var alpha = Math.sin(Math.PI * t) * 0.85;
    var tailX = shooter.x - shooter.len * Math.cos(shooter.angle);
    var tailY = shooter.y - shooter.len * Math.sin(shooter.angle);

    var g = ctx.createLinearGradient(shooter.x, shooter.y, tailX, tailY);
    g.addColorStop(0, 'rgba(220,250,255,' + alpha + ')');
    g.addColorStop(0.35, 'rgba(94,234,255,' + (alpha * 0.45) + ')');
    g.addColorStop(1, 'rgba(94,234,255,0)');

    ctx.beginPath();
    ctx.strokeStyle = g;
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.moveTo(shooter.x, shooter.y);
    ctx.lineTo(tailX, tailY);
    ctx.stroke();
  }

  function spawnShooter() {
    var startX = Math.random() * W * 0.7 + W * 0.15;
    shooter = {
      x: startX,
      y: Math.random() * H * 0.4,
      len: 90 + Math.random() * 120,
      speed: 6 + Math.random() * 6,
      angle: Math.PI * (0.16 + Math.random() * 0.12),
      life: 0,
      maxLife: 60 + Math.random() * 40
    };
  }

  function step(dt) {
    var k = dt / 16.67;

    /* 视差缓动 */
    parX += (targetX - parX) * 0.06 * k;
    parY += (targetY - parY) * 0.06 * k;

    /* 星点漂移与闪烁 */
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      s.phase += s.twinkle * k;
      s.y -= s.vy * k;
      s.x += s.vx * k;
      if (s.y < -8) { s.y = H + 8; s.x = Math.random() * W; }
      if (s.x < -8) s.x = W + 8;
      if (s.x > W + 8) s.x = -8;
    }

    /* 流星 */
    if (!shooter && performance.now() > nextShootAt) {
      if (Math.random() < 0.5) spawnShooter();
      nextShootAt = performance.now() + 4000 + Math.random() * 8000;
    }
    if (shooter) {
      shooter.x += shooter.speed * Math.cos(shooter.angle) * k;
      shooter.y += shooter.speed * Math.sin(shooter.angle) * k;
      shooter.life += k;
      if (shooter.life >= shooter.maxLife) shooter = null;
    }
  }

  function render() {
    ctx.clearRect(0, 0, W, H);
    drawStars();
    drawShooter();
  }

  function frame(now) {
    if (!running) return;
    rafId = window.requestAnimationFrame(frame);
    if (!lastTime) lastTime = now;
    var dt = Math.min(now - lastTime, 40);
    lastTime = now;
    step(dt);
    render();
  }

  function start() {
    if (reduceMotion) { render(); return; }
    if (running) return;
    running = true;
    lastTime = 0;
    rafId = window.requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    if (rafId) window.cancelAnimationFrame(rafId);
    rafId = 0;
  }

  /* 交互：鼠标 / 触摸视差 */
  window.addEventListener('pointermove', function (e) {
    targetX = (e.clientX / W - 0.5) * 46;
    targetY = (e.clientY / H - 0.5) * 32;
  }, { passive: true });

  /* 尺寸变化：节流重建 */
  var resizeTimer = 0;
  window.addEventListener('resize', function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () {
      resize();
      if (reduceMotion) render();
    }, 180);
  }, { passive: true });

  /* 页面隐藏时暂停，省电 */
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      stop();
    } else {
      lastTime = 0;
      start();
    }
  });

  /* 尊重“减少动态效果”：只画静态星空，不跑动画 */
  if (reduceMotion) {
    resize();
    render();
  } else {
    resize();
    start();
  }
})();
