(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var SELF = d.currentScript;
  var VER = (SELF && SELF.src.split('?v=')[1]) || '';
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = !!window.gsap;
  var EASE = 'cubic-bezier(.2,.7,.2,1)';
  root.classList.add('js');
  if (hasGsap && !RM) { root.classList.add('hero-wait'); setTimeout(function () { root.classList.remove('hero-wait'); }, 4000); }

  function rng(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function shuffled(n, seed) {
    var r = rng(seed), a = [], i, j, t;
    for (i = 0; i < n; i++) a.push(i);
    for (i = n - 1; i > 0; i--) { j = Math.floor(r() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function inView(els, cb, opts) {
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { cb(e, true); }); return; }
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (en) { cb(en.target, en.isIntersecting, io); });
    }, opts || { threshold: 0.25 });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------- язык ---------- */
  var WA = 'https://wa.me/77764488899?text=';
  var i18nEls = $$('[data-i18n]'), phEls = $$('[data-i18n-ph]'), ariaEls = $$('[data-i18n-aria]');
  var RU = {}, RU_PH = {}, RU_ARIA = {};
  i18nEls.forEach(function (el) { var k = el.getAttribute('data-i18n'); if (!(k in RU)) RU[k] = el.innerHTML; });
  phEls.forEach(function (el) { RU_PH[el.getAttribute('data-i18n-ph')] = el.getAttribute('placeholder'); });
  ariaEls.forEach(function (el) { RU_ARIA[el.getAttribute('data-i18n-aria')] = el.getAttribute('aria-label'); });
  var RU_TITLE = d.title;
  var curLang = 'ru', h1Split = null, langHooks = [];

  function applyLang(lang) {
    var dict = lang === 'kk' ? (window.SITE_KK || {}) : null;
    if (h1Split) { h1Split.revert(); h1Split = null; }
    i18nEls.forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      el.innerHTML = dict && dict[k] != null ? dict[k] : RU[k];
    });
    phEls.forEach(function (el) {
      var k = el.getAttribute('data-i18n-ph');
      el.setAttribute('placeholder', dict && dict[k] != null ? dict[k] : RU_PH[k]);
    });
    ariaEls.forEach(function (el) {
      var k = el.getAttribute('data-i18n-aria');
      el.setAttribute('aria-label', dict && dict[k] != null ? dict[k] : RU_ARIA[k]);
    });
    d.title = dict && dict['meta.title'] ? dict['meta.title'] : RU_TITLE;
    root.lang = lang === 'kk' ? 'kk' : 'ru';
    curLang = lang;
    $$('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang)); });
    langHooks.forEach(function (f) { f(); });
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  }
  function setLang(lang, save) {
    return new Promise(function (res) {
      if (save) { try { localStorage.setItem('bm-lang', lang); } catch (e) {} }
      if (lang !== 'kk' || window.SITE_KK) { applyLang(lang); res(); return; }
      var s = d.createElement('script');
      s.src = 'assets/lang/kk.js' + (VER ? '?v=' + VER : '');
      s.onload = function () { applyLang('kk'); res(); };
      s.onerror = function () { res(); };
      d.head.appendChild(s);
    });
  }
  $$('.lang button').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.getAttribute('data-lang'), true); });
  });
  var startLang = (function () {
    var p = new URLSearchParams(location.search).get('lang');
    if (p === 'ru' || p === 'kk') return p;
    try { return localStorage.getItem('bm-lang') === 'kk' ? 'kk' : 'ru'; } catch (e) { return 'ru'; }
  })();

  /* ---------- плавная прокрутка ---------- */
  var lenis = null;
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);
  if (hasGsap && window.Lenis && !RM) {
    lenis = new Lenis({ duration: 1.05, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  function hdrH() { return $('#hdr').offsetHeight; }
  function goTo(id) {
    var t = d.getElementById(id); if (!t) return;
    if (lenis) lenis.scrollTo(t, { offset: -(hdrH() + 12), duration: 1.1 });
    else window.scrollTo({ top: t.getBoundingClientRect().top + window.pageYOffset - hdrH() - 12, behavior: RM ? 'auto' : 'smooth' });
  }
  d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    if (!id || !d.getElementById(id)) return;
    e.preventDefault(); closeMenu(); goTo(id);
    history.replaceState(null, '', '#' + id);
  });

  /* ---------- шапка и меню ---------- */
  var hdr = $('#hdr'), burger = $('.burger'), mmenu = $('#mmenu');
  function closeMenu() {
    if (mmenu.hidden) return;
    mmenu.hidden = true; d.body.classList.remove('menu-open'); burger.setAttribute('aria-expanded', 'false');
    if (lenis) lenis.start();
  }
  burger.addEventListener('click', function () {
    if (!mmenu.hidden) { closeMenu(); return; }
    mmenu.hidden = false; d.body.classList.add('menu-open'); burger.setAttribute('aria-expanded', 'true');
    if (lenis) lenis.stop();
  });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !mmenu.hidden) { closeMenu(); burger.focus(); } });
  window.addEventListener('resize', function () { if (window.innerWidth > 1320) closeMenu(); });

  /* ---------- герой: документы и лист ---------- */
  function docSvg(kind, seed) {
    var r = rng(seed), s = '<svg viewBox="0 0 212 282" aria-hidden="true">', i, w, h, x;
    s += '<rect class="dk" x="18" y="20" width="' + (54 + Math.floor(r() * 30)) + '" height="7" rx="1.5"/><rect class="dl" x="18" y="34" width="46" height="4" rx="1"/>';
    if (kind === 'ledger' || kind === 'plain') {
      for (i = 0; i < 9; i++) {
        w = 50 + Math.floor(r() * 62); h = 22 + Math.floor(r() * 24);
        s += '<rect class="dl" x="18" y="' + (64 + i * 22) + '" width="' + w + '" height="5" rx="1"/>';
        s += '<rect class="dd" x="' + (194 - h) + '" y="' + (64 + i * 22) + '" width="' + h + '" height="5" rx="1"/>';
      }
    } else if (kind === 'periods') {
      for (i = 0; i < 12; i++) {
        s += '<rect class="' + (r() > .3 ? 'dd' : 'dl') + '" x="' + (18 + (i % 4) * 46) + '" y="' + (62 + Math.floor(i / 4) * 46) + '" width="34" height="34" rx="3"/>';
      }
      s += '<rect class="dl" x="18" y="214" width="120" height="5" rx="1"/><rect class="dl" x="18" y="230" width="84" height="5" rx="1"/>';
    } else if (kind === 'bars') {
      for (i = 0; i < 8; i++) {
        h = 26 + Math.floor(r() * 30) + i * 9;
        s += '<rect class="' + (i > 5 ? 'dk' : 'dd') + '" x="' + (20 + i * 22) + '" y="' + (196 - h) + '" width="13" height="' + h + '" rx="1.5"/>';
      }
      s += '<rect class="dl" x="18" y="200" width="176" height="1.5"/><rect class="dl" x="18" y="222" width="130" height="5" rx="1"/><rect class="dl" x="18" y="238" width="90" height="5" rx="1"/>';
    } else if (kind === 'cert') {
      s += '<rect class="ds" x="10" y="52" width="192" height="218" rx="4"/><circle class="ds" cx="106" cy="112" r="28"/><circle class="ds" cx="106" cy="112" r="18"/>';
      s += '<rect class="dk" x="62" y="160" width="88" height="6" rx="1"/><rect class="dl" x="42" y="180" width="128" height="5" rx="1"/><rect class="dl" x="54" y="196" width="104" height="5" rx="1"/><rect class="dl" x="42" y="236" width="52" height="5" rx="1"/><rect class="dd" x="128" y="236" width="42" height="5" rx="1"/>';
    }
    s += '<rect class="dscan" x="0" y="20" width="212" height="18"/></svg>';
    return s;
  }
  var docs = $$('.sc-docs .doc');
  docs.forEach(function (el, i) { el.innerHTML = docSvg(el.getAttribute('data-kind'), 11 + i * 7); });
  var mainDocs = $$('.sc-docs .doc[data-doc]');
  var sheet = $('#sheet'), rows = $$('.sh-row', sheet), beam = $('.beam', sheet);
  rows.forEach(function (row) {
    var c = $('.sh-cells', row), h = '';
    for (var i = 0; i < 8; i++) h += '<i style="--i:' + i + '"></i>';
    c.innerHTML = h;
  });

  function heroFinal() {
    rows.forEach(function (r) { r.setAttribute('data-state', 'ok'); });
    mainDocs.forEach(function (x) { x.classList.add('is-ok'); });
    var sq = $('.stamp-sq'); sq.style.opacity = 1; sq.style.transform = 'none';
    $('.stamp-sq svg').style.strokeDashoffset = 0;
  }

  function heroIntro() {
    if (!hasGsap || RM) { root.classList.remove('hero-wait'); heroFinal(); return; }
    var mm = window.matchMedia('(max-width:960px)').matches;
    var rest = mm ? { rotationY: -5, rotationX: 4, rotationZ: 0 } : { rotationY: -13, rotationX: 7, rotationZ: .6 };
    var scMain = $('.sc-main'), scDocs = $('.sc-docs');
    var intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
    /* на телефоне заголовок не прячем: он главный элемент LCP, интро идёт вокруг него */
    var phone = window.matchMedia('(max-width:760px)').matches;

    if (window.SplitText && !phone) {
      h1Split = new SplitText('.h1-a', { type: 'lines', linesClass: 'split-in' });
      h1Split.lines.forEach(function (l) {
        var w = d.createElement('div'); w.className = 'split-line';
        l.parentNode.insertBefore(w, l); w.appendChild(l);
      });
      var _rev = h1Split.revert.bind(h1Split);
      h1Split.revert = function () {
        $$('.h1-a .split-line').forEach(function (w) { while (w.firstChild) w.parentNode.insertBefore(w.firstChild, w); w.remove(); });
        _rev();
      };
      intro.from(h1Split.lines, { yPercent: 110, duration: 1, stagger: .09 }, 0);
      intro.add(function () { if (h1Split) { h1Split.revert(); h1Split = null; } }, 1.5);
    }
    if (!phone) intro.from('.h1-b', { opacity: 0, y: 18, duration: .8 }, .35);
    intro.from('.kicker--hero', { opacity: 0, y: 12, duration: .6 }, 0)
      .from('.hero-lead', { opacity: 0, y: 18, duration: .8 }, .45)
      .from('.hero-btns .btn', { opacity: 0, y: 18, duration: .7, stagger: .08, clearProps: 'transform,opacity' }, .55)
      .from('.hero-floor', { opacity: 0, duration: 1.4 }, 0)
      .from(docs, { opacity: 0, '--fy': '90px', duration: 1.2, stagger: .07 }, .1)
      .fromTo(sheet, { opacity: 0, y: 70, rotationY: rest.rotationY - 10, rotationX: rest.rotationX + 16, rotationZ: rest.rotationZ },
        { opacity: 1, y: 0, rotationY: rest.rotationY, rotationX: rest.rotationX, rotationZ: rest.rotationZ, duration: 1.3 }, .2)
      .from(rows, { opacity: 0, x: -14, duration: .6, stagger: .07 }, .7);
    root.classList.remove('hero-wait');

    /* проверка строк */
    var rowsBox = $('.sh-rows', sheet);
    var tl = gsap.timeline({ delay: 1.5 });
    tl.set(beam, { opacity: 1, y: rowsBox.offsetTop });
    rows.forEach(function (row, i) {
      var cells = $$('.sh-cells i', row), doc = mainDocs[i];
      var top = rowsBox.offsetTop + row.offsetTop, hgt = row.offsetHeight;
      var dir = (i === 0 || i === 3) ? -1 : 1;
      tl.add(function () { row.setAttribute('data-state', 'wait'); if (doc) doc.classList.add('is-scan'); })
        .to(beam, { y: top, duration: .3, ease: 'power2.out' }, '<')
        .to(doc, { '--out': dir * 26 + 'px', duration: .6, ease: 'power3.out' }, '<')
        .to(beam, { y: top + hgt - 2, duration: 1.15, ease: 'none' })
        .to({}, { duration: 1.15, onUpdate: function () {
          var n = Math.ceil(this.progress() * cells.length);
          cells.forEach(function (c, k) { c.classList.toggle('w', k < n); });
        } }, '<')
        .add(function () {
          row.setAttribute('data-state', 'ok');
          cells.forEach(function (c) { c.classList.remove('w'); });
          if (doc) { doc.classList.remove('is-scan'); doc.classList.add('is-ok'); }
        })
        .to(doc, { '--out': '0px', duration: .7, ease: 'power3.out' }, '<')
        .to({}, { duration: .28 });
    });
    var sq = $('.stamp-sq'), ring = $('.stamp-ring');
    tl.to(beam, { opacity: 0, duration: .3 })
      .to(sq, { opacity: 1, scale: 1, rotation: 0, duration: .32, ease: 'power4.in' })
      .to(sheet, { z: -22, duration: .08, ease: 'power2.out' })
      .to(sheet, { z: 0, duration: .7, ease: 'elastic.out(1,.5)' })
      .fromTo(ring, { opacity: .9, scale: 1 }, { opacity: 0, scale: 2.2, duration: .8, ease: 'power2.out', immediateRender: false }, '<')
      .to($('svg', sq), { strokeDashoffset: 0, duration: .4, ease: 'power2.out' }, '<.05')
      .add(function () {
        gsap.set(beam, { y: rowsBox.offsetTop });
        idle.to(beam, { keyframes: [{ opacity: .5, duration: .4 }, { y: rowsBox.offsetTop + rowsBox.offsetHeight - 2, duration: 3.6, ease: 'sine.inOut' }, { opacity: 0, duration: .4 }], repeat: -1, repeatDelay: 2.4 }, idle.time());
      });

    /* тихая жизнь сцены */
    var idle = gsap.timeline();
    docs.forEach(function (doc, i) {
      idle.to(doc, { '--fy': (i % 2 ? -1 : 1) * (8 + i * 2) + 'px', duration: 4 + i * .7, ease: 'sine.inOut', yoyo: true, repeat: -1 }, 1.4 + i * .2);
    });
    ScrollTrigger.create({ trigger: '.hero', start: 'top bottom', end: 'bottom top', onToggle: function (st) { st.isActive ? idle.play() : idle.pause(); } });

    /* глубина по курсору */
    if (window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
      var qRy = gsap.quickTo(scMain, 'rotationY', { duration: .9, ease: 'power3.out' });
      var qRx = gsap.quickTo(scMain, 'rotationX', { duration: .9, ease: 'power3.out' });
      var qDx = gsap.quickTo(scDocs, 'x', { duration: 1.2, ease: 'power3.out' });
      var qDy = gsap.quickTo(scDocs, 'y', { duration: 1.2, ease: 'power3.out' });
      $('.hero').addEventListener('pointermove', function (e) {
        var nx = e.clientX / window.innerWidth - .5, ny = e.clientY / window.innerHeight - .5;
        qRy(nx * 7); qRx(-ny * 6); qDx(-nx * 34); qDy(-ny * 22);
      });
    }
    /* уход сцены при прокрутке */
    gsap.to('.scene', { y: -70, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero-floor', { yPercent: 14, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  }

  /* ---------- матрицы ---------- */
  function fillMx(el, cols, rowsN) {
    el.style.setProperty('--cols', cols);
    var h = ''; for (var i = 0; i < cols * rowsN; i++) h += '<i></i>';
    el.innerHTML = h; return $$('i', el);
  }
  (function buyMatrix() {
    var el = $('#mxBuy'); if (!el) return;
    var small = window.innerWidth < 760, cols = small ? 14 : 18, rN = 5;
    var cells = fillMx(el, cols, rN), scan = $('.mx-scan'), art = el.parentNode;
    if (!hasGsap || RM) { shuffled(cells.length, 5).slice(0, 12).forEach(function (i) { cells[i].classList.add('hit'); }); return; }
    var round = 0, tl = null;
    function cycle() {
      var order = shuffled(cells.length, 31 + round++), hits = {};
      order.slice(0, 13).forEach(function (i) { hits[i] = 1; });
      var pick = order[Math.floor(cols * rN / 2) % 13];
      cells.forEach(function (c) { c.className = ''; });
      var w = art.clientWidth, last = -1;
      tl = gsap.timeline({ onComplete: cycle });
      tl.set(scan, { x: 0, opacity: 0 })
        .to(scan, { opacity: 1, duration: .3 }, .5)
        .to(scan, { x: w, duration: 2.6, ease: 'none', onUpdate: function () {
          var col = Math.floor((gsap.getProperty(scan, 'x') - el.offsetLeft) / (el.offsetWidth / cols));
          if (col === last) return; last = col;
          for (var c2 = 0; c2 <= col && c2 < cols; c2++) for (var r2 = 0; r2 < rN; r2++) {
            var idx = r2 * cols + c2; if (cells[idx].className) continue;
            cells[idx].className = hits[idx] ? 'hit' : 'off';
          }
        } }, .5)
        .to(scan, { opacity: 0, duration: .3 })
        .add(function () { cells[pick].className = 'pick'; cells.forEach(function (c, i) { if (hits[i] && i !== pick) c.className = 'hit'; }); }, '+=.5')
        .to({}, { duration: 3 });
    }
    var started = false;
    inView([art], function (e, on) { if (on && !started) { started = true; cycle(); } else if (tl) { on ? tl.play() : tl.pause(); } }, { threshold: .2 });
  })();
  inView($$('.ecard-art--sell'), function (e, on) { e.classList.toggle('is-play', on); }, { threshold: .3 });

  /* ---------- проверка: схемы ---------- */
  function artSvg(kind) {
    var s = '<svg class="art" viewBox="0 0 520 360" preserveAspectRatio="xMidYMid meet">', i, x, y, pts = '';
    var head = '<rect class="fk a" x="40" y="34" width="124" height="9" rx="2"/><rect class="fm a" style="--i:1" x="40" y="52" width="76" height="6" rx="2"/>';
    if (kind === 'ledger') {
      var w1 = [150, 196, 128, 172, 144], w2 = [70, 54, 82, 60, 66];
      s += head;
      for (i = 0; i < 5; i++) {
        y = 100 + i * 46;
        s += '<g class="a" style="--i:' + (i + 2) + '"><rect class="fm" x="40" y="' + (y - 4) + '" width="' + w1[i] + '" height="8" rx="2"/><rect class="fm" x="' + (400 - w2[i]) + '" y="' + (y - 4) + '" width="' + w2[i] + '" height="8" rx="2"/><rect class="m" x="452" y="' + (y - 11) + '" width="22" height="22" rx="4"/></g>';
        s += '<path class="g d" pathLength="1" style="--i:' + (i * 4 + 6) + '" d="M457.500 ' + y + 'l4.500 4.500 8-9"/>';
        s += '<path class="m d" pathLength="1" style="--i:' + i + '" d="M40 ' + (y + 23) + 'H480"/>';
      }
    } else if (kind === 'periods') {
      s += head;
      for (i = 0; i < 3; i++) {
        x = 54 + i * 148;
        s += '<path class="m d" pathLength="1" style="--i:' + (i * 2) + '" d="M' + (x - 12) + ' 150v-12H' + (x + 124) + 'v12"/><rect class="fm a" style="--i:' + (i + 2) + '" x="' + (x + 34) + '" y="112" width="44" height="6" rx="2"/>';
      }
      s += '<path class="d" pathLength="1" d="M34 236H486"/>';
      for (i = 0; i < 12; i++) {
        x = 54 + i * 36 + Math.floor(i / 4) * 4;
        s += '<path class="m" d="M' + (x + 11) + ' 230v12"/><rect class="m a" style="--i:' + i + '" x="' + x + '" y="172" width="22" height="42" rx="4"/><rect class="' + (i === 11 ? 'fw' : 'fk') + ' p" style="--i:' + i + '" x="' + (x + 5) + '" y="' + (177 + (i * 7) % 12) + '" width="12" height="' + (32 - (i * 7) % 12) + '" rx="2"/>';
      }
      s += '<rect class="fm a" style="--i:8" x="40" y="280" width="210" height="7" rx="2"/><rect class="fm a" style="--i:9" x="40" y="298" width="150" height="7" rx="2"/>';
    } else if (kind === 'bars') {
      var hs = [58, 82, 70, 108, 94, 130, 118, 156, 144, 182];
      s += head + '<path class="d" pathLength="1" d="M40 300H480"/>';
      for (i = 0; i < 10; i++) {
        x = 56 + i * 42;
        s += '<rect class="' + (i > 7 ? 'fk' : 'fm') + ' gr" style="--i:' + i + '" x="' + x + '" y="' + (300 - hs[i]) + '" width="24" height="' + hs[i] + '" rx="2"/>';
        pts += (i ? 'L' : 'M') + (x + 12) + ' ' + (300 - hs[i] - 16);
      }
      s += '<path class="g d" pathLength="1" style="--i:8" d="' + pts + '"/>';
      for (i = 0; i < 10; i++) s += '<circle class="fg p" style="--i:' + (i + 4) + '" cx="' + (56 + i * 42 + 12) + '" cy="' + (300 - hs[i] - 16) + '" r="3.500"/>';
    } else {
      s += '<rect class="d" pathLength="1" x="76" y="26" width="368" height="308" rx="8"/><rect class="m d" pathLength="1" style="--i:2" x="88" y="38" width="344" height="284" rx="4"/>';
      s += '<circle class="g a" cx="260" cy="110" r="38"/><circle class="g spin" stroke-dasharray="3 5" cx="260" cy="110" r="29"/><path class="g d" pathLength="1" style="--i:8" d="M248 111l8 8 16-18"/>';
      s += '<rect class="fk a" style="--i:3" x="180" y="170" width="160" height="10" rx="2"/><rect class="fm a" style="--i:4" x="140" y="194" width="240" height="6" rx="2"/><rect class="fm a" style="--i:5" x="164" y="210" width="192" height="6" rx="2"/>';
      s += '<path class="m d" pathLength="1" style="--i:6" d="M120 272H400"/>';
      for (i = 0; i < 8; i++) s += '<path class="m" d="M' + (120 + i * 40) + ' 266v12"/>';
      s += '<rect class="fg a" style="--i:7" x="120" y="269" width="186" height="6" rx="2"/><rect class="fw p" style="--i:6" x="298" y="263" width="18" height="18" rx="4"/>';
      s += '<rect class="fm a" style="--i:8" x="120" y="294" width="60" height="6" rx="2"/><rect class="fm a" style="--i:9" x="340" y="294" width="60" height="6" rx="2"/>';
    }
    return s + '</svg>';
  }
  var pvRows = $$('.pv-row'), pvStage = $('#pvStage'), pvDots = $$('.pv-dots i'), pvSvgs = [];
  pvRows.forEach(function (row) {
    var k = row.getAttribute('data-art'), tmp = d.createElement('div');
    tmp.innerHTML = artSvg(k); pvStage.appendChild(tmp.firstChild);
    $('.pv-art', row).innerHTML = artSvg(k);
    $('.tag', row).setAttribute('data-state', 'idle');
  });
  pvSvgs = $$('svg', pvStage);
  function pvSet(cur, allDone) {
    pvRows.forEach(function (row, k) {
      var done = allDone || k < cur, isCur = !allDone && k === cur;
      row.classList.toggle('is-done', done); row.classList.toggle('is-cur', isCur);
      $('.tag', row).setAttribute('data-state', done ? 'ok' : isCur ? 'wait' : 'idle');
      if (pvDots[k]) { pvDots[k].classList.toggle('done', done); pvDots[k].classList.toggle('cur', isCur); }
    });
    var show = allDone ? pvRows.length - 1 : Math.max(cur, 0);
    pvSvgs.forEach(function (s, k) { s.classList.toggle('is-on', k === show && (cur >= 0 || allDone)); });
  }
  if (hasGsap) {
    pvRows.forEach(function (row, i) {
      ScrollTrigger.create({
        trigger: row, start: 'top 62%', end: 'bottom 62%',
        onEnter: function () { pvSet(i); }, onEnterBack: function () { pvSet(i); },
        onLeave: function () { if (i === pvRows.length - 1) pvSet(i, true); },
        onLeaveBack: function () { if (i === 0) pvSet(-1); }
      });
    });
    pvSet(-1);
  } else pvSet(0, true);
  inView($$('.pv-art svg'), function (e, on, io) { if (on) { e.classList.add('is-on'); io.unobserve(e); } }, { threshold: .35 });

  /* ---------- подбор по требованиям ---------- */
  (function picker() {
    var box = $('#pick'); if (!box) return;
    var BASE = 'Здравствуйте. Нужно готовое ТОО. Требования:';
    var chips = $$('.chip', box), msg = $('#reqMsg'), out = $('#reqText'), btn = $('#reqBtn');
    var mxCols = window.innerWidth < 760 ? 16 : 22, mx = fillMx($('#mxReq'), mxCols, 4), order = shuffled(mx.length, 77);
    var shown = '', target = '', timer = null;
    function sub(ch) { var k = ch.getAttribute('data-sub'); return k ? $('.chip-x[data-for="' + k + '"]', box) : null; }
    function type() {
      if (shown === target) { clearInterval(timer); timer = null; return; }
      var p = 0; while (p < shown.length && p < target.length && shown[p] === target[p]) p++;
      if (shown.length > p) shown = shown.slice(0, Math.max(p, shown.length - 6));
      else shown = target.slice(0, shown.length + 3);
      out.textContent = shown;
    }
    function build() {
      var parts = [];
      chips.forEach(function (ch) {
        if (ch.getAttribute('aria-pressed') !== 'true') return;
        var t = ch.getAttribute('data-msg'), x = sub(ch), v;
        if (x) {
          var inp = $('input', x), seg = $('.seg button[aria-pressed="true"]', x);
          if (inp && (v = inp.value.trim())) t += ': ' + (ch.getAttribute('data-pre') || '') + v;
          if (seg) t += ' ' + seg.getAttribute('data-val');
        }
        parts.push(t);
      });
      var n = parts.length;
      target = n ? BASE + ' ' + parts.join(', ') + '.' : '';
      msg.classList.toggle('is-empty', !n);
      btn.href = WA + encodeURIComponent(n ? target : BASE + ' ');
      if (RM) { shown = target; out.textContent = shown; } else if (!timer) timer = setInterval(type, 16);
      var lit = n ? Math.max(3, Math.round(mx.length * Math.pow(.72, n))) : mx.length;
      order.forEach(function (idx, k) { mx[idx].className = !n ? '' : k < lit ? 'hit' : 'off'; });
    }
    chips.forEach(function (ch) {
      ch.addEventListener('click', function () {
        var on = ch.getAttribute('aria-pressed') !== 'true';
        ch.setAttribute('aria-pressed', String(on));
        var x = sub(ch);
        if (x) { x.hidden = !on; var inp = $('input', x); if (on && inp) inp.focus({ preventScroll: true }); }
        build();
      });
    });
    $$('.chip-in', box).forEach(function (i) { i.addEventListener('input', build); });
    $$('.chip-x .seg button', box).forEach(function (b) {
      b.addEventListener('click', function () {
        var was = b.getAttribute('aria-pressed') === 'true';
        $$('button', b.parentNode).forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', String(!was)); build();
      });
    });
    build();
  })();

  /* ---------- появления ---------- */
  $$('.plist').forEach(function (ul) { $$('li', ul).forEach(function (li, i) { li.style.setProperty('--i', i); }); });
  $$('.offer-rows li').forEach(function (li, i) { $('.offer-bar', li).style.setProperty('--i', i); });
  $$('.fact-art--y i').forEach(function (b, i) { b.style.setProperty('--n', i); });
  inView($$('.plist, .lic-art, .offer, .fact'), function (e, on, io) { if (on) { e.classList.add('is-in'); if (io) io.unobserve(e); } }, { threshold: .3 });
  if (hasGsap && !RM) {
    ScrollTrigger.batch('.rv', { start: 'top 88%', once: true, onEnter: function (els) { gsap.to(els, { opacity: 1, y: 0, duration: .9, ease: 'power3.out', stagger: .09 }); } });
    $$('.sec-h, .lic-t, .val-t, .faq-h').forEach(function (h) {
      var kids = $$('.kicker, .h2, .lead', h);
      gsap.from(kids, { opacity: 0, y: 26, duration: .9, ease: 'power3.out', stagger: .09, scrollTrigger: { trigger: h, start: 'top 86%', once: true } });
    });
    gsap.from('.val', { scale: .955, borderRadius: 56, ease: 'none', scrollTrigger: { trigger: '.val', start: 'top 96%', end: 'top 46%', scrub: true } });
    gsap.fromTo('.lic-stack', { rotationY: -26, rotationX: 14 }, { rotationY: -8, rotationX: 4, ease: 'none', scrollTrigger: { trigger: '.lic-art', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.fromTo('.pv-frame', { rotationY: 12 }, { rotationY: 3, ease: 'none', scrollTrigger: { trigger: '.pv', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from('.qa', { opacity: 0, y: 18, duration: .7, ease: 'power3.out', stagger: .05, scrollTrigger: { trigger: '.faq-l', start: 'top 86%', once: true } });
    gsap.from('.form, .cnt', { opacity: 0, y: 30, duration: .9, ease: 'power3.out', stagger: .1, scrollTrigger: { trigger: '.cta', start: 'top 86%', once: true } });
  } else { $$('.rv').forEach(function (e) { e.style.opacity = 1; e.style.transform = 'none'; }); }

  /* лицензия: перебор категорий */
  (function () {
    var cats = $$('.lic-cat'), i = 0, t = null;
    if (!cats.length) return;
    cats[0].classList.add('cur');
    inView([$('.lic-art')], function (e, on) {
      clearInterval(t); t = null;
      if (on && !RM) t = setInterval(function () { cats[i].classList.remove('cur'); i = (i + 1) % cats.length; cats[i].classList.add('cur'); }, 1700);
    }, { threshold: .2 });
  })();

  /* шаги */
  (function () {
    var steps = $$('.step'), line = $('.steps-line i');
    if (!hasGsap || RM) { steps.forEach(function (s) { s.classList.add('is-on'); }); if (line) line.style.transform = 'none'; return; }
    if (window.innerWidth > 960) {
      gsap.to(line, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.steps', start: 'top 78%', end: 'top 28%', scrub: .4, onUpdate: function (st) {
        steps.forEach(function (s, k) { s.classList.toggle('is-on', st.progress > k / steps.length + .04); });
      } } });
    } else {
      steps.forEach(function (s) { ScrollTrigger.create({ trigger: s, start: 'top 72%', onEnter: function () { s.classList.add('is-on'); }, onLeaveBack: function () { s.classList.remove('is-on'); } }); });
    }
  })();

  /* доверие */
  (function () {
    var g = $('#factGrid'); if (!g) return;
    var h = '', i; for (i = 0; i < 17 * 5; i++) h += '<i></i>'; g.innerHTML = h;
    var cells = $$('i', g), ord = shuffled(cells.length, 9);
    inView([g], function (e, on, io) {
      if (!on) return; if (io) io.unobserve(e);
      ord.forEach(function (idx, k) { setTimeout(function () { cells[idx].classList.add('hit'); }, RM ? 0 : 200 + k * 22); });
    }, { threshold: .4 });
    var ticks = $('#clTicks'), t = '';
    for (i = 0; i < 24; i++) { var a = i * 15 * Math.PI / 180, r1 = i % 6 ? 44 : 40; t += '<path d="M' + (60 + Math.sin(a) * r1).toFixed(1) + ' ' + (60 - Math.cos(a) * r1).toFixed(1) + 'L' + (60 + Math.sin(a) * 47).toFixed(1) + ' ' + (60 - Math.cos(a) * 47).toFixed(1) + '"/>'; }
    ticks.innerHTML = t;
    var tc = $$('.tcell');
    if (hasGsap && !RM) ScrollTrigger.create({ trigger: '.tgrid', start: 'top 80%', once: true, onEnter: function () { tc.forEach(function (c, k) { setTimeout(function () { c.classList.add('is-on'); }, k * 130); }); } });
    else tc.forEach(function (c) { c.classList.add('is-on'); });
  })();

  /* вопросы */
  $$('.qa').forEach(function (qa) {
    var sm = $('summary', qa), body = $('.qa-a', qa);
    sm.addEventListener('click', function (e) {
      if (!hasGsap || RM) return;
      e.preventDefault();
      if (qa.open) {
        gsap.to(body, { height: 0, opacity: 0, duration: .35, ease: 'power3.inOut', onComplete: function () { qa.open = false; gsap.set(body, { clearProps: 'height,opacity' }); ScrollTrigger.refresh(); } });
      } else {
        qa.open = true;
        gsap.fromTo(body, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: .45, ease: 'power3.out', onComplete: function () { gsap.set(body, { clearProps: 'height,opacity' }); ScrollTrigger.refresh(); } });
      }
    });
  });

  /* ---------- форма ---------- */
  (function () {
    var f = $('#zayavka'); if (!f) return;
    var ok = $('#formOk');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var ph = f.elements.phone, digits = ph.value.replace(/\D/g, '');
      if (digits.length < 10) { ph.classList.add('is-err'); ph.focus(); return; }
      ph.classList.remove('is-err');
      var name = f.elements.name.value.trim(), need = f.elements.need.value, cm = f.elements.comment.value.trim();
      var t = 'Здравствуйте. Заявка с сайта BIZMARKET.' + (name ? ' Имя: ' + name + '.' : '') + ' Телефон: ' + ph.value.trim() + '. Требуется: ' + need + '.' + (cm ? ' Комментарий: ' + cm + (/[.!?]$/.test(cm) ? '' : '.') : '');
      window.open(WA + encodeURIComponent(t), '_blank');
      ok.hidden = false;
    });
    f.elements.phone.addEventListener('input', function () { this.classList.remove('is-err'); });
  })();

  /* ---------- рельс проверки и линия прогресса ---------- */
  (function () {
    var secs = $$('[data-rail]'), rail = $('#rail'), list = $('.rail-l', rail), fill = $('.rail-line i', rail), top = $('.topline i');
    var navA = $$('.nav a');
    secs.forEach(function () { var li = d.createElement('li'); li.innerHTML = '<i class="rail-n"></i><span class="rail-t"></span>'; list.appendChild(li); });
    var items = $$('li', list);
    function labels() { secs.forEach(function (s, i) { var k = $('.kicker', s); $('.rail-t', items[i]).textContent = k ? k.textContent : ''; }); }
    langHooks.push(labels); labels();
    var ticking = false;
    function upd() {
      ticking = false;
      var vh = window.innerHeight, mid = vh * .5, n = secs.length, prog = 0, curId = '';
      secs.forEach(function (s, i) {
        var r = s.getBoundingClientRect(), done = r.bottom < mid, cur = r.top <= mid && r.bottom >= mid;
        items[i].classList.toggle('done', done); items[i].classList.toggle('cur', cur);
        if (done) prog = Math.max(prog, Math.min(1, (i + 1) / (n - 1)));
        if (cur) { prog = Math.max(prog, (i + Math.min(1, (mid - r.top) / r.height)) / (n - 1)); curId = s.id; }
      });
      fill.style.transform = 'scaleY(' + Math.min(1, prog).toFixed(4) + ')';
      rail.classList.toggle('is-on', secs[0].getBoundingClientRect().top < vh * .7);
      var max = d.documentElement.scrollHeight - vh, y = window.pageYOffset;
      top.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0).toFixed(4) + ')';
      hdr.classList.toggle('is-stuck', y > 8);
      var map = { uslugi: '#kupit', proverka: '#proverka', ocenka: '#ocenka', voprosy: '#voprosy', kontakty: '#kontakty' };
      navA.forEach(function (a) { a.classList.toggle('is-cur', map[curId] === a.getAttribute('href')); });
    }
    function req() { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', req);
    upd();
  })();

  /* ---------- старт ---------- */
  /* SplitText режет строки по реальному шрифту: ждём загрузку шрифтов, но не дольше 1.5 с */
  var fontsReady = (d.fonts && d.fonts.load) ? Promise.race([
    new Promise(function (r) {
      /* стили шрифтов грузятся без блокировки (media=print -> all): сначала дождаться их */
      var l = d.querySelector('link[rel="stylesheet"][href*="fonts.googleapis"]');
      if (!l || l.media === 'all') { r(); return; }
      l.addEventListener('load', function () { r(); }); l.addEventListener('error', function () { r(); });
    }).then(function () { return Promise.all([d.fonts.load('600 40px "Inter Tight"'), d.fonts.load('500 12px "IBM Plex Mono"')]); }).then(function () { return d.fonts.ready; }),
    new Promise(function (r) { setTimeout(r, 2000); })
  ]).catch(function () {}) : Promise.resolve();
  Promise.all([startLang === 'kk' ? setLang('kk', false) : Promise.resolve(), fontsReady]).then(function () {
    heroIntro();
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  });
})();
