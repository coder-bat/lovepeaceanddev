import { createSky, type Sky } from './sky';
import { initWork } from './work';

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


/* ───────── sky ───────── */
let sky: Sky | null = null;
const skyCanvas = $<HTMLCanvasElement>('#sky');
if (skyCanvas) {
  try { sky = createSky(skyCanvas, !motion); } catch { sky = null; }
}

/* ───────── the sky follows the real sun over Newcastle ───────── */
const LAT = (-32.93 * Math.PI) / 180, LON = 151.78;
const nclMinutes = (d: Date) => {
  try {
    const parts = new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Sydney', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(d);
    const g = (t: string) => Number(parts.find((p) => p.type === t)!.value);
    return (g('hour') % 24) * 60 + g('minute');
  } catch { return d.getHours() * 60 + d.getMinutes(); }
};
const solarHour = (d: Date) => (d.getUTCHours() + d.getUTCMinutes() / 60 + LON / 15) % 24;
function elevation(d: Date) {
  const doy = (d.getTime() - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5;
  const decl = ((-23.44 * Math.PI) / 180) * Math.cos((2 * Math.PI * (doy + 10)) / 365);
  const H = ((solarHour(d) - 12) * 15 * Math.PI) / 180;
  return Math.asin(Math.sin(LAT) * Math.sin(decl) + Math.cos(LAT) * Math.cos(decl) * Math.cos(H));
}
let skyPick: number | null = null; // minutes past midnight chosen on the dial, or null for "now"
let skySun = 0.03;
function skyState() {
  const now = new Date();
  const nowMin = nclMinutes(now);
  const min = skyPick ?? nowMin;
  const d = new Date(now.getTime() + (min - nowMin) * 60000);
  const el = elevation(d), deg = (el * 180) / Math.PI, rising = solarHour(d) < 12;
  const phase = deg < -8 ? 'night' : deg < 0 ? (rising ? 'first light' : 'dusk') : deg < 10 ? (rising ? 'sunrise' : 'sunset') : 'daytime';
  const h = Math.floor(min / 60), m = min % 60;
  const time = `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
  return { min, sun: clamp(Math.sin(el) * 0.62, -0.25, 0.56), phase, time };
}
function applySky() {
  const s = skyState();
  skySun = s.sun;
  const text = `Newcastle ${s.time} · ${s.phase}`;
  const tcEl = $('.hud__tc');
  if (tcEl) tcEl.textContent = text;
  const lab = $('[data-sky-label]');
  if (lab) lab.textContent = text;
  const range = $<HTMLInputElement>('#sky-time');
  if (range && document.activeElement !== range) range.value = String(s.min);
  onScroll();
}
setInterval(() => { if (skyPick === null) applySky(); }, 60000);

/* ───────── confetti in the three brand colours ───────── */
const fx = $<HTMLCanvasElement>('#fx');
function burst(x: number, y: number) {
  if (!fx || !motion) return;
  const ctx = fx.getContext('2d');
  if (!ctx) return;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  fx.width = innerWidth * dpr; fx.height = innerHeight * dpr;
  const cols = ['#00dbe7', '#ff6fe0', '#e6eef2', '#ffd08a'];
  const ps = Array.from({ length: 34 }, (_, i) => {
    const a = Math.random() * Math.PI * 2, v = 5 + Math.random() * 9;
    return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 5, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.5, c: cols[i % 4], w: 5 + Math.random() * 5, h: 12 + Math.random() * 12 };
  });
  const t0 = performance.now();
  const tick = (now: number) => {
    const life = (now - t0) / 1100;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    if (life >= 1) return;
    ctx.globalAlpha = 1 - life * life;
    for (const p of ps) {
      p.vy += 0.45; p.x += p.vx; p.y += p.vy; p.vx *= 0.985; p.r += p.vr;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
      ctx.beginPath(); (ctx as any).roundRect(-p.w / 2, -p.h / 2, p.w, p.h, p.w / 2); ctx.fill(); ctx.restore();
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
document.addEventListener('click', (e) => {
  const b = (e.target as Element).closest?.('.btn--hot');
  if (b) burst(e.clientX, e.clientY);
}, true);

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
const sceneEl = $('.hud__scene');
const bar = $('.hud__bar');
globalScroll.push((y, vh) => {
  const max = Math.max(1, document.documentElement.scrollHeight - vh);
  const p = clamp(y / max);
  bar?.style.setProperty('--p', p.toFixed(4));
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
    const fixed = main.hasAttribute('data-sun-fixed');
    scrollFns.push((y, vh) => sky!.setSun((fixed ? pageSun : skySun) + clamp(y / vh) * 0.035));
    const dial = $('[data-skydial]', main);
    if (dial) {
      dial.hidden = false;
      const range = $<HTMLInputElement>('#sky-time', dial)!;
      range.addEventListener('input', () => { skyPick = Number(range.value); applySky(); });
      $('[data-sky-now]', dial)!.addEventListener('click', () => { skyPick = null; applySky(); });
    }
  }
  applySky();

  // a pile of things you can throw
  $$('[data-pit]', main).forEach((pit) => {
    if (!motion) return;
    const els = $$('.pill', pit);
    type B = { el: HTMLElement; w: number; h: number; x: number; y: number; vx: number; vy: number; held: boolean };
    let bodies: B[] = [], raf = 0, quiet = 0, inView = false, started = false;
    const start = () => {
      pit.classList.add('is-live');
      const W = pit.clientWidth;
      bodies = els.map((el, i) => {
        const w = el.offsetWidth, h = el.offsetHeight;
        return { el, w, h, x: Math.random() * Math.max(1, W - w), y: -h - i * 90, vx: (Math.random() - 0.5) * 6, vy: 0, held: false };
      });
      started = true;
      wake();
    };
    const step = () => {
      raf = 0;
      const W = pit.clientWidth, H = pit.clientHeight;
      let energy = 0;
      for (const b of bodies) {
        if (b.held) continue;
        b.vy += 0.7; b.vx *= 0.99; b.x += b.vx; b.y += b.vy;
        if (b.x < 0) { b.x = 0; b.vx = Math.abs(b.vx) * 0.5; }
        if (b.x + b.w > W) { b.x = W - b.w; b.vx = -Math.abs(b.vx) * 0.5; }
        if (b.y + b.h > H) { b.y = H - b.h; b.vy = -b.vy * 0.28; b.vx *= 0.86; if (Math.abs(b.vy) < 1.2) b.vy = 0; }
      }
      for (let it = 0; it < 4; it++)
        for (let i = 0; i < bodies.length; i++)
          for (let j = i + 1; j < bodies.length; j++) {
            const a = bodies[i], b = bodies[j];
            const ox = Math.min(a.x + a.w - b.x, b.x + b.w - a.x), oy = Math.min(a.y + a.h - b.y, b.y + b.h - a.y);
            if (ox <= 0 || oy <= 0) continue;
            const ma = a.held ? 0 : 1, mb = b.held ? 0 : 1;
            if (!ma && !mb) continue;
            const sa = ma / (ma + mb), sb = mb / (ma + mb);
            if (ox < oy) {
              const dir = a.x + a.w / 2 < b.x + b.w / 2 ? -1 : 1;
              a.x += dir * ox * sa; b.x -= dir * ox * sb;
              const v = (a.vx + b.vx) / 2; a.vx = v + dir * 0.4 * ma; b.vx = v - dir * 0.4 * mb;
            } else {
              const dir = a.y + a.h / 2 < b.y + b.h / 2 ? -1 : 1;
              a.y += dir * oy * sa; b.y -= dir * oy * sb;
              if (dir < 0) { a.vy = Math.min(a.vy, 0) * 0.3; a.vx *= 0.9; } else { b.vy = Math.min(b.vy, 0) * 0.3; b.vx *= 0.9; }
            }
          }
      for (const b of bodies) {
        if (b.y + b.h > H) b.y = H - b.h;
        b.x = clamp(b.x, 0, Math.max(0, W - b.w));
        energy += Math.abs(b.vx) + Math.abs(b.vy) + (b.held ? 10 : 0);
        b.el.style.transform = `translate3d(${b.x.toFixed(1)}px,${b.y.toFixed(1)}px,0) rotate(${clamp(b.vx * 1.6, -14, 14).toFixed(1)}deg)`;
      }
      quiet = energy < bodies.length * 1.6 ? quiet + 1 : 0;
      if (quiet < 90 && inView) raf = requestAnimationFrame(step);
    };
    const wake = () => { quiet = 0; if (!raf && started) raf = requestAnimationFrame(step); };
    const io = new IntersectionObserver((es) => {
      inView = es[0].isIntersecting;
      if (inView && !started) start(); else if (inView) wake();
    }, { threshold: 0.25 });
    io.observe(pit);
    els.forEach((el, i) => {
      let ox = 0, oy = 0, lx = 0, ly = 0, lt = 0;
      el.addEventListener('pointerdown', (e) => {
        const b = bodies[i]; if (!b) return;
        const r = pit.getBoundingClientRect();
        b.held = true; ox = e.clientX - r.left - b.x; oy = e.clientY - r.top - b.y; lx = e.clientX; ly = e.clientY; lt = performance.now();
        b.vx = b.vy = 0;
        el.setPointerCapture(e.pointerId); el.classList.add('is-held'); wake();
      });
      el.addEventListener('pointermove', (e) => {
        const b = bodies[i]; if (!b?.held) return;
        const r = pit.getBoundingClientRect(), now = performance.now(), dt = Math.max(8, now - lt);
        b.x = e.clientX - r.left - ox; b.y = e.clientY - r.top - oy;
        b.vx = ((e.clientX - lx) / dt) * 16; b.vy = ((e.clientY - ly) / dt) * 16;
        lx = e.clientX; ly = e.clientY; lt = now; wake();
      });
      const drop = () => { const b = bodies[i]; if (!b) return; b.held = false; b.vx = clamp(b.vx, -40, 40); b.vy = clamp(b.vy, -40, 40); el.classList.remove('is-held'); wake(); };
      el.addEventListener('pointerup', drop);
      el.addEventListener('pointercancel', drop);
    });
    const onResize = () => wake();
    addEventListener('resize', onResize);
    disposers.push(() => { io.disconnect(); cancelAnimationFrame(raf); removeEventListener('resize', onResize); });
  });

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

  initWork(main, (d) => disposers.push(d));
  onScroll();
}

/* ───────── router with a hard cut ───────── */
const cut = $('.cut')!;
async function cutOut() {
  cut.classList.add('is-off');
  cut.classList.remove('is-on');
  await wait(motion ? 520 : 0);
  cut.classList.add('is-reset');
  cut.classList.remove('is-off');
  html.classList.remove('boot');
  void cut.offsetWidth;
  cut.classList.remove('is-reset');
}
// first visit of the session: show the logo loader until fonts are in, then wipe it away
if (html.classList.contains('boot')) {
  const fontsIn = (document as any).fonts?.ready ?? Promise.resolve();
  Promise.all([Promise.race([fontsIn, wait(2500)]), wait(850)]).then(() => {
    try { sessionStorage.setItem('lpd-boot', '1'); } catch {}
    cutOut();
  });
}
const live = $('#route-live')!;
let busy = false;
const fileFor = (path: string) => (PREVIEW ? '.' + path + 'index.html' : path);

async function go(url: URL, push = true) {
  if (busy) return;
  busy = true;
  setMenu(false);
  cut.classList.add('is-on');
  try {
    const [text] = await Promise.all([
      fetch(fileFor(url.pathname)).then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status))))),
      wait(motion ? 780 : 0),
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
  await cutOut();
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
