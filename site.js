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
