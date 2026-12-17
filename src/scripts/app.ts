import { createSky, type Sky } from './sky';

const html = document.documentElement;
const motion = html.classList.contains('js-motion');
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const PREVIEW = !!(window as any).__PREVIEW__;
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

// virtual route (the artifact preview cannot use the address bar)
let route = { path: PREVIEW ? '/' : location.pathname, search: PREVIEW ? '' : location.search };

/* ───────── per-page lifecycle ───────── */
let disposers: (() => void)[] = [];
let scrollFns: ((y: number, vh: number) => void)[] = [];
let ticking = false;
const onScroll = () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    ticking = false;
    const y = scrollY, vh = innerHeight;
    for (const f of globalScroll) f(y, vh);
    for (const f of scrollFns) f(y, vh);
  });
};
const globalScroll: ((y: number, vh: number) => void)[] = [];
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);

/* ───────── intro ───────── */
if (motion && !html.classList.contains('seen')) {
  setTimeout(() => {
    html.classList.add('seen');
    try { sessionStorage.setItem('lpd-seen', '1'); } catch {}
  }, 1900);
}

/* ───────── sky ───────── */
let sky: Sky | null = null;
const skyCanvas = $<HTMLCanvasElement>('#sky');
if (skyCanvas) {
  try { sky = createSky(skyCanvas, !motion); } catch { sky = null; }
}

/* ───────── header ───────── */
const top = $('.top')!;
const burger = $<HTMLButtonElement>('.burger')!;
const menu = $('.menu')!;
let lastY = 0;
globalScroll.push((y) => {
  top.classList.toggle('is-stuck', y > 40);
  const down = y > lastY && y > 500;
  if (Math.abs(y - lastY) > 6) {
    top.classList.toggle('is-hidden', down && !menu.classList.contains('is-open'));
    lastY = y;
  }
});
const setMenu = (open: boolean) => {
  menu.classList.toggle('is-open', open);
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  menu.toggleAttribute('inert', !open);
  document.body.style.overflow = open ? 'hidden' : '';
};
burger.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

/* ───────── HUD ───────── */
const tc = $('.hud__tc');
const sceneEl = $('.hud__scene');
const bar = $('.hud__bar');
globalScroll.push((y, vh) => {
  const max = Math.max(1, document.documentElement.scrollHeight - vh);
  const p = clamp(y / max);
  bar?.style.setProperty('--p', p.toFixed(4));
  if (tc) {
    const f = Math.round(p * 24 * 150);
    const pad = (n: number) => String(n).padStart(2, '0');
    tc.textContent = `TC 00:${pad(Math.floor(f / 1440))}:${pad(Math.floor(f / 24) % 60)}:${pad(f % 24)}`;
  }
});

/* ───────── cursor ───────── */
if (motion && fine) {
  const cur = $('.cur')!;
  const ring = $('.cur__ring', cur)!;
  const dot = $('.cur__dot', cur)!;
  const label = $('span', ring)!;
  let tx = -100, ty = -100, rx = -100, ry = -100, run = false;
  const step = () => {
    rx += (tx - rx) * 0.2;
    ry += (ty - ry) * 0.2;
    ring.style.setProperty('--x', rx.toFixed(1) + 'px');
    ring.style.setProperty('--y', ry.toFixed(1) + 'px');
    if (Math.abs(tx - rx) + Math.abs(ty - ry) > 0.2) requestAnimationFrame(step);
    else run = false;
  };
  addEventListener('pointermove', (e) => {
    tx = e.clientX; ty = e.clientY;
    dot.style.setProperty('--x', tx + 'px');
    dot.style.setProperty('--y', ty + 'px');
    if (!run) { run = true; requestAnimationFrame(step); }
  }, { passive: true });
  document.addEventListener('pointerover', (e) => {
    const t = e.target as Element;
    const lab = t.closest?.('[data-cursor]') as HTMLElement | null;
    const link = t.closest?.('a,button,summary,label,input,select,textarea');
    cur.classList.toggle('is-label', !!lab);
    cur.classList.toggle('is-link', !lab && !!link);
    if (lab) label.textContent = lab.dataset.cursor || '';
  });
  addEventListener('pointerdown', () => cur.classList.add('is-down'));
  addEventListener('pointerup', () => cur.classList.remove('is-down'));
  document.addEventListener('pointerleave', () => { tx = ty = -100; });
}

/* ───────── helpers ───────── */
function splitWords(el: HTMLElement, cls: string, wrapInner: boolean) {
  if (el.dataset.done) return;
  el.dataset.done = '1';
  let i = 0;
  const walk = (node: Node) => {
    for (const child of [...node.childNodes]) {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        for (const part of (child.textContent || '').split(/(\s+)/)) {
          if (!part) continue;
          if (/^\s+$/.test(part)) { frag.append(' '); continue; }
          const w = document.createElement('span');
          w.className = cls;
          w.style.setProperty('--i', String(i++));
          if (wrapInner) { const inner = document.createElement('span'); inner.textContent = part; w.append(inner); }
          else w.textContent = part;
          frag.append(w);
        }
        child.replaceWith(frag);
      } else if (child.nodeType === 1 && !(child as Element).classList.contains(cls)) walk(child);
    }
  };
  walk(el);
}
const GLYPHS = 'ABCDEFGHJKLMNPRSTUVWXYZ0123456789/·';
function scramble(el: HTMLElement) {
  const txt = (el.dataset.t ||= el.textContent || '');
  let f = 0;
  const total = 18;
  const tick = () => {
    f++;
    const shown = Math.floor((f / total) * txt.length);
    el.textContent = [...txt].map((c, i) => (c === ' ' || i < shown ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join('');
    if (f < total) setTimeout(tick, 34);
    else el.textContent = txt;
  };
  tick();
}
function countUp(el: HTMLElement) {
  const to = Number(el.dataset.count);
  const t0 = performance.now();
  const dur = 1300;
  const tick = (now: number) => {
    const p = clamp((now - t0) / dur);
    el.textContent = String(Math.round(to * (1 - Math.pow(1 - p, 4))));
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* ───────── page init ───────── */
function initPage() {
  const main = $('main')!;
  const isHome = document.body.dataset.page === 'home';
  const pageSun = Number(main.dataset.sun || 0.13);

  // reveals
  if (motion) {
    $$('[data-split]', main).forEach((el) => splitWords(el, 'w', true));
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const el = e.target as HTMLElement;
        el.classList.add('in');
        if (el.dataset.count) countUp(el);
        if (el.hasAttribute('data-scan')) el.classList.add('is-scanning');
        $$('[data-scramble]', el).forEach(scramble);
        if (el.hasAttribute('data-scramble')) scramble(el);
        io.unobserve(el);
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    $$('[data-reveal],[data-split],[data-count],[data-scan],.slate,.cells', main).forEach((el) => io.observe(el));
    disposers.push(() => io.disconnect());
  }

  // sky windows
  if (sky) {
    const vis = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) e.isIntersecting ? vis.add(e.target) : vis.delete(e.target);
      sky!.setActive(vis.size > 0);
    });
    $$('[data-sky]', main).forEach((el) => io.observe(el));
    disposers.push(() => io.disconnect());
    sky.setDim(isHome ? 1 : 0.9);
    const sun = (y: number, vh: number) => {
      const max = Math.max(1, document.documentElement.scrollHeight - vh);
      const near = clamp(y / vh);
      sky!.setSun(isHome ? 0.02 + near * 0.13 + clamp(y / max) * 0.2 : pageSun + near * 0.06);
    };
    scrollFns.push(sun);
  }

  // HUD scene label
  if (sceneEl) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) sceneEl.textContent = (e.target as HTMLElement).dataset.scene || '';
    }, { rootMargin: '-45% 0px -45% 0px' });
    $$('[data-scene]', main).forEach((el) => io.observe(el));
    disposers.push(() => io.disconnect());
  }

  // hero word rotator
  const rot = $('.rot', main);
  if (rot && motion) {
    const words = $$('span', rot);
    let i = 0;
    words[0].classList.add('is-on');
    const id = setInterval(() => {
      const prev = words[i];
      i = (i + 1) % words.length;
      prev.classList.remove('is-on');
      prev.classList.add('is-out');
      words[i].classList.remove('is-out');
      words[i].classList.add('is-on');
      setTimeout(() => { prev.style.transition = 'none'; prev.classList.remove('is-out'); void prev.offsetWidth; prev.style.transition = ''; }, 820);
    }, 2100);
    disposers.push(() => clearInterval(id));
  }

  // reel
  $$('.reelwrap', main).forEach((wrap) => {
    const reel = $('.reel', wrap)!;
    const items = $$('.poster', reel);
    const counter = $('.reelnav .mono', wrap);
    const stepW = () => (items[1] ? items[1].offsetLeft - items[0].offsetLeft : reel.clientWidth);
    const pad = (n: number) => String(n).padStart(2, '0');
    const upd = () => {
      const atEnd = reel.scrollLeft + reel.clientWidth >= reel.scrollWidth - 8;
      const i = atEnd ? items.length : Math.round(reel.scrollLeft / stepW()) + 1;
      if (counter) counter.textContent = `${pad(Math.min(items.length, i))} / ${pad(items.length)}`;
    };
    reel.addEventListener('scroll', upd, { passive: true });
    upd();
    $$('button[data-dir]', wrap).forEach((b) =>
      b.addEventListener('click', () => reel.scrollBy({ left: Number(b.dataset.dir) * stepW(), behavior: motion ? 'smooth' : 'auto' })),
    );
    reel.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') reel.scrollBy({ left: stepW(), behavior: 'smooth' });
      if (e.key === 'ArrowLeft') reel.scrollBy({ left: -stepW(), behavior: 'smooth' });
    });
    // drag with a mouse
    let down = false, sx = 0, sl = 0, moved = false;
    reel.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = reel.scrollLeft; });
    addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - sx;
      if (Math.abs(dx) > 6 && !moved) { moved = true; reel.classList.add('is-drag'); }
      if (moved) reel.scrollLeft = sl - dx;
    });
    const up = () => {
      if (!down) return;
      down = false;
      if (moved) setTimeout(() => reel.classList.remove('is-drag'), 30);
    };
    addEventListener('pointerup', up);
    reel.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    disposers.push(() => removeEventListener('pointerup', up));
  });

  if (motion && fine) {
    // poster tilt
    $$('.poster', main).forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.classList.add('is-tilt');
        el.style.setProperty('--rx', ((0.5 - y) * 11).toFixed(2) + 'deg');
        el.style.setProperty('--ry', ((x - 0.5) * 13).toFixed(2) + 'deg');
        el.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
        el.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      });
      el.addEventListener('pointerleave', () => {
        el.classList.remove('is-tilt');
        el.style.setProperty('--rx', '0deg');
        el.style.setProperty('--ry', '0deg');
      });
    });
    // glow follows pointer on tiles
    $$('.tile', main).forEach((el) =>
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', e.clientX - r.left + 'px');
        el.style.setProperty('--my', e.clientY - r.top + 'px');
      }),
    );
  }

  // lit statement
  $$('.say[data-lit]', main).forEach((el) => {
    if (!motion) return;
    splitWords(el, 'lw', false);
    el.classList.add('is-lit');
    const words = $$('.lw', el);
    scrollFns.push((_, vh) => {
      const r = el.getBoundingClientRect();
      const p = clamp((vh * 0.88 - r.top) / (r.height + vh * 0.4));
      const n = Math.round(p * words.length * 1.05);
      words.forEach((w, i) => w.classList.toggle('on', i < n));
    });
  });

  // kinetic word wall
  $$('.wall', main).forEach((wall) => {
    if (!motion) return;
    const rows = $$('.wall__row', wall);
    scrollFns.push((_, vh) => {
      const r = wall.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      const d = (vh - r.top) * 0.22;
      rows.forEach((row, i) => { row.style.transform = `translate3d(${i % 2 ? -360 + d : -d}px,0,0)`; });
    });
  });

  // finale countdown
  const count = $('.count', main);
  if (count && motion) {
    const bs = $$('b', count);
    const io = new IntersectionObserver((es) => {
      if (!es[0].isIntersecting) return;
      bs.forEach((b, i) => setTimeout(() => b.classList.add('on'), 250 + i * 420));
      io.disconnect();
    }, { threshold: 0.6 });
    io.observe(count);
    disposers.push(() => io.disconnect());
  }

  // forms
  $$<HTMLFormElement>('form[data-form]', main).forEach((form) => {
    const want = new URLSearchParams(route.search).get('service');
    const sel = $<HTMLSelectElement>('select[name=interest]', form);
    if (want && sel) {
      const opt = [...sel.options].find((o) => o.dataset.slug === want);
      if (opt) sel.value = opt.value;
    }
    form.addEventListener('submit', (e) => {
      const btn = $<HTMLButtonElement>('button[type=submit]', form)!;
      if (PREVIEW) {
        e.preventDefault();
        let note = $('.form__note', form);
        if (!note) {
          note = document.createElement('p');
          note.className = 'form__note';
          note.setAttribute('role', 'status');
          btn.before(note);
        }
        note.textContent = 'This is a design preview, so nothing was sent. On the live site this form goes to the studio inbox.';
        return;
      }
      const lab = $('.btn__t', btn);
      if (lab) lab.textContent = 'Sending…';
    });
  });

  onScroll();
}

/* ───────── router with a hard cut ───────── */
const cut = $('.cut')!;
const cutLabel = $('span', cut)!;
const live = $('#route-live')!;
let busy = false;
const fileFor = (path: string) => (PREVIEW ? '.' + path + 'index.html' : path);
const nameFor = (path: string) => (path === '/' ? 'Home' : path.split('/').filter(Boolean).pop()!.replace(/-/g, ' '));

async function go(url: URL, push = true) {
  if (busy) return;
  busy = true;
  setMenu(false);
  cutLabel.textContent = 'Cut to: ' + nameFor(url.pathname);
  cut.classList.add('is-on');
  try {
    const [text] = await Promise.all([
      fetch(fileFor(url.pathname)).then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status))))),
      wait(motion ? 470 : 0),
    ]);
    const doc = new DOMParser().parseFromString(text, 'text/html');
    const next = doc.querySelector('main');
    if (!next) throw new Error('no main');
    disposers.forEach((d) => d());
    disposers = [];
    scrollFns = [];
    $('main')!.replaceWith(document.adoptNode(next));
    document.title = doc.title;
    document.body.dataset.page = doc.body.dataset.page || '';
    const d1 = $('meta[name=description]'), d2 = doc.querySelector('meta[name=description]');
    if (d1 && d2) d1.setAttribute('content', d2.getAttribute('content') || '');
    route = { path: url.pathname, search: url.search };
    if (push && !PREVIEW) history.pushState(null, '', url.href);
    $$('.nav a, .menu a').forEach((a) => {
      const href = a.getAttribute('href')!;
      const on = href !== '/' && url.pathname.startsWith(href);
      on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
    });
    scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    top.classList.remove('is-hidden');
    initPage();
    if (url.hash) document.getElementById(url.hash.slice(1))?.scrollIntoView({ behavior: 'instant' as ScrollBehavior });
    live.textContent = document.title;
    const m = $('main')!;
    m.setAttribute('tabindex', '-1');
    m.focus({ preventScroll: true });
    await wait(60);
  } catch {
    if (!PREVIEW) { location.href = url.href; return; }
  }
  cut.classList.remove('is-on');
  busy = false;
}

document.addEventListener('click', (e) => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = (e.target as Element).closest?.('a[href]') as HTMLAnchorElement | null;
  if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
  const raw = a.getAttribute('href')!;
  if (!raw.startsWith('/') || raw.startsWith('//')) return;
  const url = new URL(raw, location.origin);
  if (/\.[a-z0-9]{2,5}$/i.test(url.pathname)) return;
  if (url.pathname === route.path && url.hash) {
    e.preventDefault();
    document.getElementById(url.hash.slice(1))?.scrollIntoView({ behavior: motion ? 'smooth' : 'auto' });
    return;
  }
  e.preventDefault();
  if (url.pathname === route.path && url.search === route.search) { scrollTo({ top: 0, behavior: motion ? 'smooth' : 'auto' }); setMenu(false); return; }
  go(url);
});
if (!PREVIEW) addEventListener('popstate', () => { if (location.pathname !== route.path) go(new URL(location.href), false); });

$('.rewind')?.addEventListener('click', () => scrollTo({ top: 0, behavior: motion ? 'smooth' : 'auto' }));

initPage();
