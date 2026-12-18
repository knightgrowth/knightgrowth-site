{
  const b = document.querySelector('.burger');
  const m = document.querySelector('.menu');
  if (b && m) {
    b.addEventListener('click', () => {
      const open = m.classList.toggle('open');
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    m.querySelectorAll('a').forEach(a => a.addEventListener('click', () => m.classList.remove('open')));
  }

  if ('IntersectionObserver' in window) {
    document.documentElement.classList.add('js');
    const io = new IntersectionObserver(es => {
      es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: .1, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.rv').forEach((el, i) => { el.style.transitionDelay = (i % 3 * 90) + 'ms'; io.observe(el); });
  }

  const f = document.getElementById('lead-form');
  if (f) {
    f.addEventListener('submit', e => {
      e.preventDefault();
      const v = id => (document.getElementById(id).value || '').trim();
      const body = [
        'Name: ' + v('f-name'),
        'Business: ' + v('f-biz'),
        'Phone: ' + v('f-phone'),
        'Type of business: ' + v('f-type'),
        'Current website: ' + v('f-site'),
        '',
        v('f-msg')
      ].join('\n');
      const subject = 'Free sample homepage request: ' + (v('f-biz') || v('f-name'));
      window.location.href = 'mailto:joshua@knightgrowth.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      const n = document.getElementById('f-note');
      if (n) n.textContent = 'Your email app should open with your details filled in. If it doesn\'t, email joshua@knightgrowth.com or call 321-261-9184.';
    });
  }

  const y = document.getElementById('yr');
  if (y) y.textContent = new Date().getFullYear();
}
{
  // scale live concept previews to fit their frames
  const fit = () => document.querySelectorAll('.live').forEach(el => {
    const w = +el.dataset.w || 1280, f = el.querySelector('iframe'), s = el.clientWidth / w;
    f.style.width = w + 'px'; f.style.height = (el.clientHeight / s) + 'px'; f.style.transform = 'scale(' + s + ')';
  });
  fit(); addEventListener('resize', fit); addEventListener('load', fit);
}
{
  // hero laptop and phone: fit each live concept site, scroll it, then swap to the next
  const sites = {'coastal-pro-wash':['Coastal Pro Wash','coastalprowash.com'],'spacecoast-roofing':['Spacecoast Roofing','spacecoastroofing.com'],'sunline-lawn-co':['Sunline Lawn Co.','sunlinelawn.com'],'brevard-air':['Brevard Air','brevardair.com']};
  const screens = [...document.querySelectorAll('.devices .scr')];
  const fitScr = scr => {
    const w = +scr.dataset.w, s = scr.clientWidth / w, vh = scr.clientHeight / s;
    scr.querySelectorAll('iframe').forEach(f => {
      f.style.width = w + 'px'; f.style.height = (vh * 3) + 'px'; f.style.transform = 'scale(' + s + ')';
      f.parentNode.style.height = (vh * 3 * s) + 'px';
    });
    scr.style.setProperty('--travel', (scr.clientHeight * 1.55) + 'px');
  };
  const show = (scr, i) => {
    const slides = scr.querySelectorAll('.slide');
    slides.forEach((sl, k) => { sl.classList.toggle('on', k === i); });
    const roll = slides[i].querySelector('.roll'); roll.style.animation = 'none'; void roll.offsetWidth; roll.style.animation = '';
    const m = slides[i].querySelector('iframe').getAttribute('src').match(/concepts\/([^/]+)/), info = m && sites[m[1]];
    if (info) {
      scr.querySelectorAll('.n').forEach(el => { el.textContent = info[0]; });
      scr.querySelectorAll('.u').forEach(el => { el.textContent = info[1]; });
    }
  };
  const fitAll = () => screens.forEach(fitScr);
  // tap a device screen to open the sample site it is showing
  screens.forEach(scr => {
    scr.style.cursor = 'pointer'; scr.setAttribute('role', 'link'); scr.tabIndex = 0;
    scr.setAttribute('aria-label', 'Open this sample site');
    const go = () => { const on = scr.querySelector('.slide.on iframe') || scr.querySelector('iframe'); if (on) location.href = on.getAttribute('src').replace(/\?embed=1$/, ''); };
    scr.addEventListener('click', go);
    scr.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
  });
  fitAll(); addEventListener('resize', fitAll); addEventListener('load', fitAll);
  if (screens.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const pos = screens.map(() => 0); let tick = 0;
    setInterval(() => { tick++; screens.forEach((scr, n) => {
      const c = scr.querySelectorAll('.slide').length; if (c < 2) return;
      if (n === 1 && tick % 2) return; // the phone swaps half as often
      pos[n] = (pos[n] + 1) % c; show(scr, pos[n]);
    }); }, 9000);
  }
}
{
  // scroll flair: every section below the top gets its own night-sky touch
  const secs = [...document.querySelectorAll('main section, body > section')].filter((s, i, a) => !s.classList.contains('hero') && a.indexOf(s) === i);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = matchMedia('(max-width: 700px)').matches;
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const ns = 'http://www.w3.org/2000/svg';
  const starSvg = (n, w, h) => {
    let c = '';
    for (let k = 0; k < n; k++) {
      const r = [0.7, 0.9, 1.1, 1.5][Math.floor(rnd() * 4)], o = [0.25, 0.4, 0.6, 0.85][Math.floor(rnd() * 4)];
      c += '<circle cx="' + Math.round(rnd() * w) + '" cy="' + Math.round(rnd() * h) + '" r="' + r + '" fill="#fff" opacity="' + o + '"/>';
    }
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="xMidYMid slice">' + c + '</svg>';
  };
  const trailSvg = flip => '<svg viewBox="0 0 1440 600" preserveAspectRatio="none"><defs><linearGradient id="kgt' + flip + '" x1="' + (flip ? 1 : 0) + '" y1="1" x2="' + (flip ? 0 : 1) + '" y2="0"><stop offset="0" stop-color="#FFC72C" stop-opacity="0"/><stop offset=".6" stop-color="#FFC72C" stop-opacity=".35"/><stop offset="1" stop-color="#FFF2C4" stop-opacity=".9"/></linearGradient></defs><path class="tp" pathLength="1" d="' + (flip ? 'M1480 620 C 1040 560, 640 360, 300 40' : 'M-40 620 C 400 560, 800 360, 1140 40') + '" stroke="url(#kgt' + flip + ')" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle class="tdot" cx="' + (flip ? 300 : 1140) + '" cy="40" r="4" fill="#FFF6D6"/></svg>';
  const layers = [];
  secs.forEach((s, i) => {
    s.classList.add('fxs');
    const fx = document.createElement('div');
    fx.className = 'fx'; fx.setAttribute('aria-hidden', 'true');
    const kind = s.classList.contains('final') ? 'launch' : s.classList.contains('phero') ? 'sky' : ['stars', 'trail', 'embers'][i % 3];
    s.dataset.fx = kind;
    let html = '<span class="fx-line"></span>';
    const many = small ? 0.5 : 1;
    if (kind === 'stars' || kind === 'sky' || kind === 'launch') html += '<div class="fx-par fx-stars">' + starSvg(Math.round((kind === 'stars' ? 70 : 90) * many), 1440, 700) + '</div><div class="fx-stars fx-twinkle">' + starSvg(Math.round(26 * many), 1440, 700) + '</div><span class="fx-shoot"></span>';
    if (kind === 'trail' || kind === 'launch' || kind === 'sky') html += '<div class="fx-trail">' + trailSvg(i % 2) + '</div>' + '<div class="fx-par fx-stars fx-faint">' + starSvg(Math.round(36 * many), 1440, 700) + '</div>';
    if (kind === 'embers' || kind === 'launch') {
      let e = '';
      const n = Math.round((kind === 'launch' ? 16 : 14) * many);
      for (let k = 0; k < n; k++) e += '<i style="left:' + (rnd() * 100).toFixed(1) + '%;animation-delay:-' + (rnd() * 14).toFixed(1) + 's;animation-duration:' + (10 + rnd() * 8).toFixed(1) + 's;--sz:' + (2 + rnd() * 3).toFixed(1) + 'px;--dx:' + Math.round(rnd() * 80 - 40) + 'px"></i>';
      html += '<div class="fx-embers">' + e + '</div>';
    }
    html += '<span class="fx-orb" style="left:' + (i % 2 ? 8 : 72) + '%"></span>';
    fx.innerHTML = html;
    s.prepend(fx);
    layers.push([s, fx.querySelectorAll('.fx-par'), fx.querySelector('.fx-orb')]);
  });
  // auto-reveal cards and headings that have no reveal yet, so each section animates in
  if ('IntersectionObserver' in window && !calm) {
    const sel = '.sec h2, .sec .card, .sec .step, .sec .wk, .sec .val, .sec .incl, .sec li, .final h2, .final .ctas, .sec .faq details, .sec details';
    const add = [];
    document.querySelectorAll(sel).forEach(el => { if (!el.closest('.rv') && !el.querySelector('.rv') && !el.closest('.hero')) { el.classList.add('rv'); add.push(el); } });
    const io2 = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io2.unobserve(e.target); } }), { threshold: .1, rootMargin: '0px 0px -40px 0px' });
    add.forEach((el, k) => { el.style.transitionDelay = (k % 4 * 70) + 'ms'; io2.observe(el); });
    const io3 = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('fx-on', e.isIntersecting)), { threshold: .12 });
    secs.forEach(s => io3.observe(s));
  } else {
    secs.forEach(s => s.classList.add('fx-on'));
  }
  // gentle parallax on desktop
  if (!calm && !small && layers.length) {
    let ticking = false;
    const run = () => {
      ticking = false;
      const vh = innerHeight;
      layers.forEach(([s, pars, orb]) => {
        const r = s.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        const p = (r.top + r.height / 2 - vh / 2) / vh;
        pars.forEach((el, k) => { el.style.transform = 'translate3d(0,' + (p * (k ? 18 : 40)).toFixed(1) + 'px,0)'; });
        if (orb) orb.style.transform = 'translate3d(0,' + (p * -60).toFixed(1) + 'px,0)';
      });
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } }, { passive: true });
    run();
  }
}
