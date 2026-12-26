/* Knight Growth site script */
{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // header + floating pill
  const top = $('.top'), pill = $('.pill');
  const onScroll = () => {
    const y = scrollY;
    top && top.classList.toggle('on', y > 30);
    pill && pill.classList.toggle('on', y > 500);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // mobile menu
  const burger = $('.burger');
  if (burger) burger.addEventListener('click', () => {
    const open = document.body.classList.toggle('menu-open');
    burger.setAttribute('aria-expanded', open);
  });
  $$('.mnav a').forEach(a => a.addEventListener('click', () => document.body.classList.remove('menu-open')));

  // reveal on scroll
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('vis'); io.unobserve(e.target); }
  }), { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
  $$('.rv,.hsteps').forEach(el => io.observe(el));

  // counters
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    cio.unobserve(e.target);
    const el = e.target, end = +el.dataset.count, dur = 1600, t0 = performance.now();
    if (calm) { el.textContent = end; return; }
    const tick = t => {
      const k = Math.min(1, (t - t0) / dur), v = Math.round(end * (1 - Math.pow(1 - k, 3)));
      el.textContent = v; if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }), { threshold: 0.6 });
  $$('[data-count]').forEach(el => { el.textContent = '0'; cio.observe(el); });

  // before / after slider
  $$('.ba').forEach(ba => {
    const knob = $('button', ba);
    let drag = false;
    const set = x => {
      const r = ba.getBoundingClientRect();
      const p = Math.max(3, Math.min(97, (x - r.left) / r.width * 100));
      ba.style.setProperty('--p', p + '%'); knob.setAttribute('aria-valuenow', Math.round(p));
    };
    ba.addEventListener('pointerdown', e => { drag = true; ba.setPointerCapture(e.pointerId); set(e.clientX); });
    ba.addEventListener('pointermove', e => drag && set(e.clientX));
    ba.addEventListener('pointerup', () => drag = false);
    ba.addEventListener('pointercancel', () => drag = false);
    knob.addEventListener('keydown', e => {
      const cur = parseFloat(getComputedStyle(ba).getPropertyValue('--p')) || 50;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        const p = Math.max(3, Math.min(97, cur + (e.key === 'ArrowLeft' ? -5 : 5)));
        ba.style.setProperty('--p', p + '%'); knob.setAttribute('aria-valuenow', Math.round(p));
      }
    });
    // a gentle hint sweep the first time it scrolls into view
    if (!calm) {
      const hio = new IntersectionObserver(es => {
        if (!es[0].isIntersecting) return; hio.disconnect();
        let t0 = null;
        const sweep = t => {
          if (drag) return; t0 ??= t; const k = (t - t0) / 1800; if (k > 1) return;
          ba.style.setProperty('--p', (50 + Math.sin(k * Math.PI * 2) * 22) + '%'); requestAnimationFrame(sweep);
        };
        setTimeout(() => requestAnimationFrame(sweep), 500);
      }, { threshold: 0.6 });
      hio.observe(ba);
    }
  });

  // opening: fanned stack of phones cycles through the concept sites
  const stack = $('#stack');
  if (stack) {
    const pcs = $$('.pc', stack), dts = $$('.pdots button'), nm = $('#cname'), lk = $('#clink'), n = pcs.length;
    let cur = 0, timer;
    const go = k => {
      cur = (k + n) % n;
      pcs.forEach((p, j) => { p.className = 'pc s' + ((j - cur + n) % n); p.tabIndex = j === cur ? 0 : -1; });
      dts.forEach((d, j) => { d.classList.toggle('on', j === cur); d.setAttribute('aria-pressed', j === cur); });
      nm.textContent = pcs[cur].dataset.name; lk.href = pcs[cur].getAttribute('href');
    };
    const restart = () => { clearInterval(timer); if (!calm) timer = setInterval(() => go(cur + 1), 3600); };
    pcs.forEach((p, j) => p.addEventListener('click', e => { if (j !== cur) { e.preventDefault(); go(j); restart(); } }));
    dts.forEach((d, j) => d.addEventListener('click', () => { go(j); restart(); }));
    stack.addEventListener('pointerenter', () => clearInterval(timer));
    stack.addEventListener('pointerleave', restart);
    go(0); restart();
  }

  // hero left: spotlight follows the pointer, alert feed cycles, header reading bar
  const hxl = $('.hx');
  if (hxl && !calm && matchMedia('(hover:hover)').matches) {
    hxl.addEventListener('pointermove', e => { const r = hxl.getBoundingClientRect(); hxl.style.setProperty('--mx', (e.clientX - r.left) + 'px'); hxl.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
    hxl.addEventListener('pointerleave', () => { hxl.style.setProperty('--mx', '30%'); hxl.style.setProperty('--my', '40%'); });
  }
  // badge: rotate the trade name
  const rws = $$('.rot .rw');
  if (rws.length && !calm) {
    let rk = 0;
    setInterval(() => {
      const prev = rws[rk]; rk = (rk + 1) % rws.length;
      prev.classList.toggle('on', false); prev.classList.toggle('out', true);
      setTimeout(() => prev.classList.toggle('out', false), 600);
      rws[rk].classList.toggle('on', true);
    }, 2200);
  }
  // keep the rotating word's box as wide as the word showing
  const rot = $('.rot');
  if (rot) {
    const fit = () => { const on = $('.rot .rw.on'); if (on) rot.style.width = on.offsetWidth + 'px'; };
    fit(); setInterval(fit, 200); addEventListener('resize', fit);
  }
  // example card: type a search, flag "You're #1", then the alert lands
  const fis = $$('.fi'), fbar = $('.fbar i'), qt = $('.qt'), qbar = $('.qbar');
  if (fis.length) {
    const qs = qt ? qt.dataset.q.split('|') : [];
    let fk = 0;
    const bar = () => { if (!fbar) return; fbar.classList.toggle('run', false); void fbar.offsetWidth; fbar.classList.toggle('run', true); };
    const show = k => {
      fis.forEach((f, i) => {
        if (i === k) { f.classList.toggle('on', true); f.classList.toggle('out', false); }
        else if (f.classList.contains('on')) { f.classList.toggle('on', false); f.classList.toggle('out', true); setTimeout(() => f.classList.toggle('out', false), 520); }
      });
    };
    if (calm || !qt) { if (qt) { qt.textContent = qs[0]; qbar.classList.toggle('hit', true); } }
    else {
      const cycle = () => {
        const q = qs[fk % qs.length]; let n = 0;
        qbar.classList.toggle('hit', false); qt.textContent = '';
        const ty = setInterval(() => {
          qt.textContent = q.slice(0, ++n);
          if (n >= q.length) {
            clearInterval(ty);
            setTimeout(() => { qbar.classList.toggle('hit', true); show(fk); bar(); }, 350);
            setTimeout(() => { fk = (fk + 1) % fis.length; cycle(); }, 350 + 3400);
          }
        }, 55);
      };
      fis[0].classList.toggle('on', false); cycle();
    }
  }
  if (top) {
    const sp = () => { const h = document.documentElement.scrollHeight - innerHeight; top.style.setProperty('--sp', (h > 0 ? scrollY / h * 100 : 0) + '%'); };
    addEventListener('scroll', sp, { passive: true }); sp();
  }

  // services accordion: one panel open at a time
  const aps = $$('.ap');
  aps.forEach(p => {
    const open = () => aps.forEach(q => { q.classList.toggle('on', q === p); q.setAttribute('aria-expanded', q === p); });
    p.addEventListener('click', open);
    p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { if (e.target === p) { e.preventDefault(); open(); } } });
    if (matchMedia('(hover:hover) and (min-width:1081px)').matches) p.addEventListener('pointerenter', open);
  });

  // services page: mark the section in view
  const sides = $$('.side a[href^="#"]');
  if (sides.length) {
    const sio = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) sides.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
    }), { rootMargin: '-40% 0px -50% 0px' });
    $$('.svc').forEach(s => sio.observe(s));
  }

  // tilt the glass cards toward the pointer on desktop
  if (!calm && matchMedia('(hover:hover)').matches) {
    $$('[data-tilt]').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(900px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg)`;
      });
      el.addEventListener('pointerleave', () => el.style.transform = '');
    });
  }

  // contact form: opens the visitor's email app with the details filled in
  $$('.lead-form').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    const d = new FormData(f), g = k => (d.get(k) || '').toString().trim();
    const wants = d.getAll('want').join(', ');
    const subject = 'Free sample request: ' + (g('business') || g('name'));
    const body = [
      'Name: ' + g('name'), 'Business: ' + g('business'), 'Phone: ' + g('phone'), 'Email: ' + g('email'),
      'Type of business: ' + g('type'), 'Current website: ' + (g('site') || 'None'),
      'Wants more of: ' + (wants || 'Not sure yet'), '', g('notes')
    ].join('\n');
    const sent = $('.sent', f);
    if (sent) sent.style.display = 'block';
    location.href = 'mailto:joshua@knightgrowth.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  }));

  // footer year
  $$('[data-year]').forEach(el => el.textContent = new Date().getFullYear());
}
