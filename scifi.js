/* =============================================================
   Sci-Fi Skin — 星域背景动画
   依赖 layout.ejs 中的 <canvas id="scifi-bg">
   特性：星点闪烁 / 缓慢漂移 / 鼠标视差 / 偶发流星 / 支持减弱动效
   ============================================================= */
(function () {
  'use strict';

  /* 极简浅色模式：星空、光晕、云纹、山影全部不创建，省掉 canvas 与大面积合成开销 */
  var MINIMAL = true;
  if (MINIMAL) return;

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

  /* 星点颜色随时段变化：白天偏暖白金，黄昏偏琥珀，凌晨偏粉紫 */
  var STAR_TONE = {
    dawn:  { hue: 312, light: 88, warmHue: 42,  warmLight: 90 },
    day:   { hue: 42,  light: 94, warmHue: 190, warmLight: 90 },
    dusk:  { hue: 26,  light: 88, warmHue: 318, warmLight: 86 },
    night: { hue: 196, light: 88, warmHue: 276, warmLight: 86 }
  };

  function currentTone() {
    var p = document.documentElement.getAttribute('data-period') || 'night';
    return STAR_TONE[p] || STAR_TONE.night;
  }

  function drawStars() {
    var tone = currentTone();
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      var a = s.alpha * (0.62 + 0.38 * Math.sin(s.phase));
      var x = s.x + parX * s.depth;
      var y = s.y + parY * s.depth;
      var light = s.warm ? tone.warmLight : tone.light;
      var hue = s.warm ? tone.warmHue : tone.hue;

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

/* =============================================================
   Sci-Fi Skin — 时间段配色 + 阅读增强
   1) 背景按凌晨/白天/黄昏/深夜四套配色切换
   2) 顶部阅读进度条
   3) 代码块复制按钮
   4) 文章阅读时长
   5) 右侧悬浮目录（宽屏 + 文章页）
   ============================================================= */
(function () {
  'use strict';

  /* ---------- 1. 时间段配色 ---------- */
  var PERIOD_COLOR = { dawn: '#ffffff', day: '#ffffff', dusk: '#ffffff', night: '#ffffff' };

  function periodOf(hour) {
    if (hour >= 5 && hour < 8) return 'dawn';
    if (hour >= 8 && hour < 17) return 'day';
    if (hour >= 17 && hour < 20) return 'dusk';
    return 'night';
  }

  function applyPeriod() {
    var p = periodOf(new Date().getHours());
    document.documentElement.setAttribute('data-period', p);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', PERIOD_COLOR[p]);
  }

  applyPeriod();
  window.setInterval(applyPeriod, 5 * 60 * 1000);

  /* ---------- 1.5 灵气层（玄幻光晕） ---------- */
  function initAura() {
    if (document.querySelector('.scifi-aura')) return;
    var aura = document.createElement('div');
    aura.className = 'scifi-aura';
    var cloud = document.createElement('span');
    cloud.className = 'cloud';
    aura.appendChild(cloud);
    var ray = document.createElement('span');
    ray.className = 'ray';
    aura.appendChild(ray);
    document.body.appendChild(aura);
  }

  /* ---------- 1.6 前景祥云纹 / 山影 ---------- */
  function initVeil() {
    if (document.querySelector('.scifi-veil')) return;
    var veil = document.createElement('div');
    veil.className = 'scifi-veil';
    veil.innerHTML = '<span class="cloud-ink"></span>' +
      '<span class="ridges"><span class="ridge ridge-far"></span>' +
      '<span class="ridge ridge-near"></span></span>';
    document.body.appendChild(veil);
  }

  /* 本主题把滚动放在 #container 上（height:100% + overflow-y:auto），
     所以 window.scrollY 永远是 0，必须同时兼容内部滚动容器 */
  var scroller = document.getElementById('container');

  function metrics() {
    var winMax = document.documentElement.scrollHeight - window.innerHeight;
    var boxMax = scroller ? scroller.scrollHeight - scroller.clientHeight : 0;
    var top = (window.scrollY || window.pageYOffset || 0) + (scroller ? scroller.scrollTop : 0);
    return { top: Math.max(0, top), max: Math.max(winMax, boxMax, 1) };
  }

  function onScroll(fn) {
    window.addEventListener('scroll', fn, { passive: true });
    if (scroller) scroller.addEventListener('scroll', fn, { passive: true });
    window.addEventListener('resize', fn);
  }

  /* ---------- 2. 阅读进度条 ---------- */
  function initProgress() {
    var bar = document.createElement('div');
    bar.id = 'scifi-progress';
    document.body.appendChild(bar);

    function update() {
      var m = metrics();
      var ratio = Math.max(0, Math.min(1, m.top / m.max));
      bar.style.width = (ratio * 100).toFixed(2) + '%';
    }

    onScroll(update);
    update();
  }

  /* ---------- 3. 代码块一键复制 ---------- */
  function initCopy() {
    var blocks = document.querySelectorAll('figure.highlight');
    for (var i = 0; i < blocks.length; i++) {
      (function (fig) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'scifi-copy';
        btn.textContent = '复制';

        btn.addEventListener('click', function () {
          var cell = fig.querySelector('td.code') || fig.querySelector('pre');
          var text = (cell ? cell.innerText : fig.innerText) || '';
          text = text.replace(/\n+$/, '');

          function done(ok) {
            btn.textContent = ok ? '已复制' : '复制失败';
            btn.classList.add('done');
            window.setTimeout(function () {
              btn.textContent = '复制';
              btn.classList.remove('done');
            }, 1600);
          }

          function fallback() {
            var ta = document.createElement('textarea');
            ta.value = text;
            ta.style.position = 'fixed';
            ta.style.left = '-9999px';
            document.body.appendChild(ta);
            ta.select();
            try { document.execCommand('copy'); done(true); } catch (e) { done(false); }
            document.body.removeChild(ta);
          }

          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(function () { done(true); }, fallback);
          } else {
            fallback();
          }
        });

        fig.appendChild(btn);
      })(blocks[i]);
    }
  }

  /* ---------- 4. 阅读时长（仅文章详情页） ---------- */
  var POST_URL = /\/(\d{4})\/(\d{2})\/(\d{2})\//;

  function initReadTime() {
    if (!POST_URL.test(location.pathname)) return;
    var entry = document.querySelector('.article-entry');
    if (!entry) return;

    var chars = (entry.innerText || '').replace(/\s/g, '').length;
    var mins = Math.max(1, Math.ceil(chars / 400));

    var tag = document.createElement('div');
    tag.className = 'scifi-readtime';
    tag.textContent = '◷ 约 ' + mins + ' 分钟读完 · 全文 ' + chars + ' 字';

    var host = entry.parentNode;
    host.insertBefore(tag, entry);
  }

  /* ---------- 5. 悬浮目录 ---------- */
  function initToc() {
    if (!POST_URL.test(location.pathname)) return;
    if (window.innerWidth < 1560) return;

    var entry = document.querySelector('.article-entry');
    if (!entry) return;

    var heads = [];
    var nodes = entry.querySelectorAll('h2, h3');
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i].id) heads.push(nodes[i]);
    }
    if (heads.length < 3) return;

    var nav = document.createElement('nav');
    nav.id = 'scifi-toc';

    var title = document.createElement('div');
    title.className = 'toc-head';
    title.textContent = '目录 / index';
    nav.appendChild(title);

    var links = [];
    heads.forEach(function (h) {
      var a = document.createElement('a');
      a.href = '#' + h.id;
      a.textContent = h.innerText.replace(/\s+/g, ' ').trim();
      a.className = h.tagName === 'H3' ? 'lv3' : 'lv2';
      a.addEventListener('click', function (e) {
        e.preventDefault();
        h.scrollIntoView({ behavior: 'smooth', block: 'start' });
        if (history.replaceState) history.replaceState(null, '', '#' + h.id);
      });
      links.push({ el: a, target: h });
      nav.appendChild(a);
    });

    document.body.appendChild(nav);

    if ('IntersectionObserver' in window) {
      var current = null;
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          if (current && current !== en.target) {
            var prev = links.filter(function (l) { return l.target === current; })[0];
            if (prev) prev.el.classList.remove('active');
          }
          current = en.target;
          var hit = links.filter(function (l) { return l.target === en.target; })[0];
          if (hit) hit.el.classList.add('active');
        });
      }, { rootMargin: '-88px 0px -70% 0px', threshold: 0 });
      heads.forEach(function (h) { io.observe(h); });
    }
  }

  function init() {
    initProgress();
    initCopy();
    initReadTime();
    initToc();
    initTop();
    initSearch();
  }

  /* ---------- 6. 回到顶部 ---------- */
  function initTop() {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'scifi-top';
    btn.title = '回到顶部';
    btn.textContent = '↑';
    btn.addEventListener('click', function () {
      if (scroller) scroller.scrollTo({ top: 0, behavior: 'smooth' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    document.body.appendChild(btn);

    function sync() {
      if (metrics().top > 420) btn.classList.add('on');
      else btn.classList.remove('on');
    }
    onScroll(sync);
    sync();
  }

  /* ---------- 7. 站内搜索（Ctrl / Cmd + K） ---------- */
  var searchIndex = null;
  var searchLoading = false;

  function loadIndex(cb) {
    if (searchIndex) return cb(searchIndex);
    if (searchLoading) return;
    searchLoading = true;

    var root = window.SCIFI_ROOT || '/';
    fetch(root + 'content.json')
      .then(function (r) { return r.json(); })
      .then(function (data) {
        /* content.json 有时是数组，有时是 { posts: [...] }，两种都兼容 */
        var arr = Array.isArray(data) ? data : (data.posts || []);
        searchIndex = arr.map(function (p) {
          var tags = (p.tags || []).map(function (t) { return t.name; }).join(' ');
          var d = new Date(p.date);
          var day = isNaN(d.valueOf())
            ? String(p.date || '').slice(0, 10)
            : d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
          return {
            title: p.title || '',
            path: p.path || '',
            date: day,
            tags: tags,
            text: (p.excerpt || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')
          };
        });
        searchLoading = false;
        cb(searchIndex);
      })
      .catch(function () {
        searchLoading = false;
        cb([]);
      });
  }

  function initSearch() {
    var existing = document.getElementById('scifi-search-btn');
    if (existing) return;

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'scifi-search-btn';
    btn.title = '搜索全文（Ctrl + K）';
    btn.textContent = '⌕';
    document.body.appendChild(btn);

    var modal, input, list, empty;

    function build() {
      modal = document.createElement('div');
      modal.id = 'scifi-search';

      var box = document.createElement('div');
      box.className = 'search-box';

      var head = document.createElement('div');
      head.className = 'search-head';
      head.textContent = '搜索 / search';

      var close = document.createElement('button');
      close.type = 'button';
      close.className = 'search-close';
      close.textContent = '✕';
      close.addEventListener('click', hide);
      head.appendChild(close);

      input = document.createElement('input');
      input.type = 'text';
      input.placeholder = '输入标题、标签关键词…';
      input.autocomplete = 'off';

      list = document.createElement('div');
      list.className = 'search-list';

      empty = document.createElement('div');
      empty.className = 'search-empty';
      empty.textContent = '没有匹配的文章';

      box.appendChild(head);
      box.appendChild(input);
      box.appendChild(list);
      box.appendChild(empty);
      modal.appendChild(box);

      modal.addEventListener('click', function (e) {
        if (e.target === modal) hide();
      });
      input.addEventListener('input', function () { render(input.value); });
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') hide();
        if (e.key === 'Enter') {
          var first = list.querySelector('a');
          if (first) location.href = first.getAttribute('href');
        }
      });

      document.body.appendChild(modal);
    }

    function render(q) {
      q = (q || '').trim().toLowerCase();
      list.innerHTML = '';
      empty.style.display = 'none';
      if (!q || !searchIndex) {
        list.innerHTML = '<div class="search-tip">试试「JDK」「Spring Boot」「Hexo」</div>';
        return;
      }

      var hits = searchIndex.filter(function (p) {
        return (p.title + ' ' + p.tags + ' ' + p.text).toLowerCase().indexOf(q) > -1;
      }).slice(0, 12);

      if (!hits.length) {
        empty.style.display = 'block';
        return;
      }

      hits.forEach(function (p) {
        var a = document.createElement('a');
        a.className = 'search-item';
        a.href = (window.SCIFI_ROOT || '/') + p.path;

        var t = document.createElement('span');
        t.className = 'search-item-title';
        t.textContent = p.title;

        var m = document.createElement('span');
        m.className = 'search-item-meta';
        m.textContent = p.date + (p.tags ? ' · ' + p.tags.replace(/ /g, ' / ') : '');

        a.appendChild(t);
        a.appendChild(m);
        list.appendChild(a);
      });
    }

    function show() {
      if (!modal) build();
      modal.classList.add('on');
      document.body.style.overflow = 'hidden';
      if (scroller) scroller.style.overflowY = 'hidden';
      input.value = '';
      loadIndex(function () {
        render('');
        input.focus();
      });
    }

    function hide() {
      if (!modal) return;
      modal.classList.remove('on');
      document.body.style.overflow = '';
      if (scroller) scroller.style.overflowY = 'auto';
    }

    btn.addEventListener('click', show);

    document.addEventListener('keydown', function (e) {
      var k = e.key ? e.key.toLowerCase() : '';
      if ((e.ctrlKey || e.metaKey) && k === 'k') {
        e.preventDefault();
        if (modal && modal.classList.contains('on')) hide();
        else show();
      }
      if (k === 'escape' && modal && modal.classList.contains('on')) hide();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();


