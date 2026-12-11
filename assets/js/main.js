/* Sasiya SMAIL — interactions matching the Framer site */
(() => {
  const root = document.documentElement;
  root.classList.remove('no-js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Media: local file first, Framer CDN as fallback; hide the frame's broken icon if both fail */
  document.querySelectorAll('img[data-fallback]').forEach((img) => {
    const swap = () => {
      if (img.dataset.fallback) { const f = img.dataset.fallback; img.removeAttribute('data-fallback'); img.src = f; }
      else img.style.visibility = 'hidden';
    };
    if (img.complete && img.naturalWidth === 0) swap();
    img.addEventListener('error', swap);
  });
  document.querySelectorAll('video[data-fallback]').forEach((v) => {
    const fb = v.dataset.fallback;
    v.addEventListener('error', () => { if (v.src !== fb) { v.src = fb; v.play().catch(() => {}); } }, true);
    const src = v.querySelector('source');
    if (src) src.addEventListener('error', () => { v.src = fb; v.play().catch(() => {}); });
  });

  /* Split text into words for Framer's word-by-word effect */
  const split = (el) => {
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(part));
            else { const s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.appendChild(s); }
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    };
    walk(el);
    return [...el.querySelectorAll('.w')];
  };
  const wordGroups = [...document.querySelectorAll('[data-words]')].map((el) => {
    const words = split(el);
    const step = parseFloat(el.dataset.words) || 0.05;
    const delay = parseFloat(el.dataset.delay || 0);
    words.forEach((w, i) => { w.style.transitionDelay = (delay + i * step).toFixed(3) + 's'; });
    return { el, words };
  });

  /* Load animations (hero) */
  const onLoad = () => {
    document.querySelectorAll('[data-load]').forEach((el) => el.classList.add('is-in'));
    wordGroups.filter((g) => g.el.hasAttribute('data-load-words')).forEach((g) => g.words.forEach((w) => w.classList.add('is-in')));
  };
  if (reduce) onLoad(); else requestAnimationFrame(() => setTimeout(onLoad, 80));

  /* Scroll appear */
  const inView = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      e.target.querySelectorAll('.w').forEach((w) => w.classList.add('is-in'));
      inView.unobserve(e.target);
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });
  document.querySelectorAll('[data-appear]:not([data-load]), .feature').forEach((el) => inView.observe(el));
  wordGroups.filter((g) => !g.el.hasAttribute('data-load-words')).forEach((g) => inView.observe(g.el));

  /* Skills accordion (each item opens on its own) */
  document.querySelectorAll('.skill').forEach((item) => {
    const head = item.querySelector('.skill__head');
    const body = item.querySelector('.skill__body');
    const lis = [...body.querySelectorAll('li')];
    head.addEventListener('click', () => {
      const open = !item.classList.contains('is-open');
      head.setAttribute('aria-expanded', open);
      if (open) {
        body.style.height = body.scrollHeight + 'px';
        lis.forEach((li, i) => { li.style.transitionDelay = (0.08 + i * 0.06) + 's'; });
        item.classList.add('is-open');
        body.addEventListener('transitionend', function te(ev) { if (ev.propertyName === 'height') { body.style.height = 'auto'; body.removeEventListener('transitionend', te); } });
      } else {
        body.style.height = body.scrollHeight + 'px';
        lis.forEach((li) => { li.style.transitionDelay = '0s'; });
        requestAnimationFrame(() => { body.style.height = '0px'; });
        item.classList.remove('is-open');
      }
    });
  });

  /* Process accordion (one open at a time) */
  const qas = [...document.querySelectorAll('.qa')];
  const setQa = (qa, open) => {
    const body = qa.querySelector('.qa__body');
    qa.querySelector('.qa__top').setAttribute('aria-expanded', open);
    body.style.height = body.scrollHeight + 'px';
    if (open) qa.classList.add('is-open'); else { requestAnimationFrame(() => { body.style.height = '0px'; }); qa.classList.remove('is-open'); }
  };
  qas.forEach((qa) => qa.querySelector('.qa__top').addEventListener('click', () => {
    const open = !qa.classList.contains('is-open');
    qas.forEach((o) => { if (o !== qa && o.classList.contains('is-open')) setQa(o, false); });
    setQa(qa, open);
  }));

  /* Collage: scale 0.3 → 1 linked to scroll, smoothed like Framer's spring */
  const collage = document.querySelector('.collage');
  if (collage && !reduce) {
    let cur = 0.3, target = 0.3, raf = 0;
    const measure = () => {
      const r = collage.getBoundingClientRect();
      const h = collage.offsetHeight, vh = innerHeight;
      const top = r.top + (r.height - h) / 2; // untransformed top
      const p = Math.min(1, Math.max(0, (vh - top) / (vh + h * 0.8)));
      target = 0.3 + 0.7 * p;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const tick = () => {
      cur += (target - cur) * 0.12;
      if (Math.abs(target - cur) < 0.0005) cur = target;
      collage.style.transform = `scale(${cur.toFixed(4)})`;
      raf = cur !== target ? requestAnimationFrame(tick) : 0;
    };
    addEventListener('scroll', measure, { passive: true });
    addEventListener('resize', measure);
    measure();
  } else if (collage) collage.style.transform = 'none';

  /* Mobile menu */
  const nav = document.querySelector('.nav');
  const burger = document.querySelector('.nav__burger');
  if (burger) burger.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });

  /* Playground videos: only play while visible */
  const vids = document.querySelectorAll('video[autoplay]');
  if ('IntersectionObserver' in window) {
    const vo = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) e.target.play().catch(() => {}); else e.target.pause(); }));
    vids.forEach((v) => vo.observe(v));
  }

  /* Current year */
  document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
