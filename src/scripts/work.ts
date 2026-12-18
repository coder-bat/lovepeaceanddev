// Work showcase interactions. initWork runs on every page change.
type Body = { el: HTMLElement; x: number; y: number; r: number; vx: number; vy: number; vr: number; w: number; h: number; held: boolean };

export function initWork(main: HTMLElement, add: (dispose: () => void) => void) {
  const desk = main.querySelector<HTMLElement>('[data-desk]');
  const root = document.documentElement;
  if (!desk) { root.classList.remove('can-loose'); return; }
  const cards = Array.from(desk.querySelectorAll<HTMLElement>('.wk'));
  const count = main.querySelector<HTMLElement>('[data-wcount]');
  const filters = Array.from(main.querySelectorAll<HTMLButtonElement>('[data-wfilter]'));
  const tidyBtn = main.querySelector<HTMLButtonElement>('[data-wtidy]');
  const shuffleBtn = main.querySelector<HTMLButtonElement>('[data-wshuffle]');
  const canLoose = matchMedia('(min-width: 900px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  const total = cards.length;
  let filter = 'all', tidy = false, loose = false, z = 10, raf = 0, dealt = false, dealTimer = 0;
  let bodies: Body[] = [];
  const shown = () => cards.filter((c) => !c.classList.contains('is-out'));
  const rand = (a: number) => (Math.random() - 0.5) * 2 * a;
  const paint = (b: Body) => { b.el.style.transform = `translate3d(${b.x.toFixed(1)}px,${b.y.toFixed(1)}px,0) rotate(${b.r.toFixed(2)}deg)`; };

  const layout = (shuffle: boolean, pile = false) => {
    const live = bodies.filter((b) => !b.el.classList.contains('is-out'));
    live.forEach((b) => { b.w = b.el.offsetWidth; b.h = b.el.offsetHeight; });
    const W = desk.clientWidth;
    const cols = Math.max(2, Math.floor(W / 318));
    const cw = W / cols;
    const ch = Math.max(360, ...live.map((b) => b.h)) * 0.99;
    const rows = Math.max(1, Math.ceil(live.length / cols));
    const H = rows * ch + 120;
    desk.style.height = `${H}px`;
    const order = live.map((_, i) => i);
    if (shuffle) for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    live.forEach((b, n) => {
      const k = order[n], c = k % cols, r = Math.floor(k / cols);
      b.vx = b.vy = b.vr = 0;
      if (pile) { b.x = (W - b.w) / 2 + rand(20); b.y = 40 + rand(14); b.r = rand(16); }
      else {
        b.x = Math.min(Math.max(0, c * cw + (cw - b.w) / 2 + rand(Math.max(0, (cw - b.w) / 2))), W - b.w);
        b.y = Math.min(Math.max(0, r * ch + 30 + rand(26)), H - b.h);
        b.r = rand(6.5);
      }
      paint(b);
    });
  };
  const deal = (shuffle: boolean) => {
    desk.classList.add('is-dealing');
    layout(shuffle);
    clearTimeout(dealTimer);
    dealTimer = window.setTimeout(() => desk.classList.remove('is-dealing'), 900 + total * 35);
  };

  const setLoose = (on: boolean) => {
    if (on === loose) return;
    loose = on;
    cancelAnimationFrame(raf); raf = 0;
    desk.classList.toggle('is-loose', on);
    if (on) {
      bodies = cards.map((el) => ({ el, x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0, w: 0, h: 0, held: false }));
      if (dealt) deal(false); else layout(false, true);
    } else {
      desk.classList.remove('is-dealing');
      desk.style.height = '';
      cards.forEach((c) => { c.style.transform = ''; c.style.zIndex = ''; });
      bodies = [];
    }
  };
  const sync = () => {
    root.classList.toggle('can-loose', canLoose.matches);
    setLoose(canLoose.matches && !tidy);
  };

  const step = () => {
    raf = 0;
    const W = desk.clientWidth, H = desk.clientHeight;
    let moving = false;
    for (const b of bodies) {
      if (b.held || (Math.abs(b.vx) < 0.08 && Math.abs(b.vy) < 0.08)) continue;
      b.x += b.vx; b.y += b.vy; b.r += b.vr;
      b.vx *= 0.94; b.vy *= 0.94; b.vr *= 0.9;
      if (b.x < 0) { b.x = 0; b.vx = Math.abs(b.vx) * 0.6; b.vr = -b.vr; }
      if (b.x + b.w > W) { b.x = W - b.w; b.vx = -Math.abs(b.vx) * 0.6; b.vr = -b.vr; }
      if (b.y < 0) { b.y = 0; b.vy = Math.abs(b.vy) * 0.6; }
      if (b.y + b.h > H) { b.y = H - b.h; b.vy = -Math.abs(b.vy) * 0.6; }
      b.r = Math.max(-18, Math.min(18, b.r));
      paint(b); moving = true;
    }
    if (moving) raf = requestAnimationFrame(step);
  };

  // drag and throw
  let drag: { b: Body; ox: number; oy: number; sx: number; sy: number; lx: number; ly: number; lt: number; on: boolean; id: number } | null = null;
  let suppress = false;
  const down = (e: PointerEvent) => {
    if (!loose || e.button !== 0) return;
    const el = (e.target as HTMLElement).closest<HTMLElement>('.wk');
    const b = bodies.find((x) => x.el === el);
    if (!b) return;
    b.el.style.zIndex = String(++z);
    drag = { b, ox: e.clientX - b.x, oy: e.clientY - b.y, sx: e.clientX, sy: e.clientY, lx: e.clientX, ly: e.clientY, lt: performance.now(), on: false, id: e.pointerId };
  };
  const move = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag, b = d.b;
    if (!d.on) {
      if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 6) return;
      d.on = true; b.held = true; b.el.classList.add('is-held'); desk.classList.remove('is-dealing');
      window.getSelection()?.removeAllRanges();
    }
    const now = performance.now(), dt = Math.max(8, now - d.lt);
    b.vx = ((e.clientX - d.lx) / dt) * 16; b.vy = ((e.clientY - d.ly) / dt) * 16;
    d.lx = e.clientX; d.ly = e.clientY; d.lt = now;
    b.x = Math.min(Math.max(-b.w * 0.3, e.clientX - d.ox), desk.clientWidth - b.w * 0.7);
    b.y = Math.min(Math.max(-b.h * 0.2, e.clientY - d.oy), desk.clientHeight - b.h * 0.8);
    b.r = Math.max(-14, Math.min(14, b.r * 0.85 + b.vx * 0.12));
    paint(b);
    e.preventDefault();
  };
  const up = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null;
    if (!d.on) return;
    const b = d.b;
    b.held = false; b.el.classList.remove('is-held');
    if (performance.now() - d.lt > 90) b.vx = b.vy = 0;
    b.vx = Math.max(-60, Math.min(60, b.vx)); b.vy = Math.max(-60, Math.min(60, b.vy));
    b.vr = b.vx * 0.05;
    suppress = true; setTimeout(() => { suppress = false; }, 0);
    if (!raf) raf = requestAnimationFrame(step);
  };
  const click = (e: MouseEvent) => { if (suppress) { e.preventDefault(); e.stopPropagation(); } };
  const noDrag = (e: Event) => { if (loose) e.preventDefault(); };
  const focusIn = (e: FocusEvent) => { const el = (e.target as HTMLElement).closest<HTMLElement>('.wk'); if (loose && el) el.style.zIndex = String(++z); };

  desk.addEventListener('pointerdown', down);
  window.addEventListener('pointermove', move, { passive: false });
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
  desk.addEventListener('click', click, true);
  desk.addEventListener('dragstart', noDrag);
  desk.addEventListener('focusin', focusIn);

  const say = () => {
    if (!count) return;
    const n = shown().length;
    count.textContent = n === total ? `${total} things on the desk` : `Showing ${n} of ${total}`;
  };
  filters.forEach((btn) => btn.addEventListener('click', () => {
    filter = btn.dataset.wfilter || 'all';
    filters.forEach((f) => f.setAttribute('aria-pressed', String(f === btn)));
    cards.forEach((c) => c.classList.toggle('is-out', filter !== 'all' && c.dataset.group !== filter));
    say();
    if (loose) deal(false);
  }));
  shuffleBtn?.addEventListener('click', () => { if (tidy) { tidy = false; tidyBtn?.setAttribute('aria-pressed', 'false'); if (tidyBtn) tidyBtn.textContent = 'Tidy up'; sync(); } if (loose) deal(true); });
  tidyBtn?.addEventListener('click', () => {
    tidy = !tidy;
    tidyBtn.setAttribute('aria-pressed', String(tidy));
    tidyBtn.textContent = tidy ? 'Mess it up' : 'Tidy up';
    sync();
  });

  // the cards start as one pile and get dealt out when the desk comes into view
  const io = new IntersectionObserver((es) => {
    if (!es[0].isIntersecting || dealt) return;
    dealt = true; io.disconnect();
    if (loose) requestAnimationFrame(() => deal(false));
  }, { threshold: 0.12 });
  io.observe(desk);

  let rt = 0;
  const resize = () => { clearTimeout(rt); rt = window.setTimeout(() => { sync(); if (loose && dealt) deal(false); }, 180); };
  window.addEventListener('resize', resize);
  canLoose.addEventListener('change', sync);
  sync();

  add(() => {
    cancelAnimationFrame(raf); clearTimeout(dealTimer); clearTimeout(rt); io.disconnect();
    window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
    window.removeEventListener('resize', resize); canLoose.removeEventListener('change', sync);
    root.classList.remove('can-loose');
  });
}
