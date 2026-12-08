(() => {
  /* Scrapbook: drag the polaroids around (mouse), arrow keys also nudge them */
  const table = document.querySelector('[data-scrap]');
  if (!table) return;
  const desktop = window.matchMedia('(hover:hover) and (pointer:fine) and (min-width:901px)');
  let top = 10;

  table.querySelectorAll('.polaroid, .sticky-note').forEach((card) => {
    let bx = 0, by = 0, lx = 0, ly = 0, pid = null;

    const shift = (ddx, ddy) => {
      const c = card.getBoundingClientRect();
      const t = table.getBoundingClientRect();
      const nl = Math.min(Math.max(c.left + ddx, t.left - c.width * .4), t.right - c.width * .6);
      const nt = Math.min(Math.max(c.top + ddy, t.top - c.height * .2), t.bottom - c.height * .8);
      bx += nl - c.left;
      by += nt - c.top;
      card.style.setProperty('--dx', bx + 'px');
      card.style.setProperty('--dy', by + 'px');
    };

    card.addEventListener('pointerdown', (e) => {
      if (!desktop.matches || e.button !== 0 || e.target.closest('a')) return;
      pid = e.pointerId;
      card.setPointerCapture(pid);
      lx = e.clientX; ly = e.clientY;
      card.classList.add('is-dragging');
      card.style.zIndex = ++top;
      e.preventDefault();
    });
    card.addEventListener('pointermove', (e) => {
      if (pid !== e.pointerId) return;
      shift(e.clientX - lx, e.clientY - ly);
      lx = e.clientX; ly = e.clientY;
    });
    const drop = (e) => {
      if (pid !== e.pointerId) return;
      pid = null;
      card.classList.remove('is-dragging');
    };
    card.addEventListener('pointerup', drop);
    card.addEventListener('pointercancel', drop);

    card.addEventListener('keydown', (e) => {
      const k = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key];
      if (!k || !desktop.matches) return;
      e.preventDefault();
      card.style.zIndex = ++top;
      shift(k[0], k[1]);
    });
  });
})();

/* Angelee's desktop: live Provo clock in the menu bar, and a dock that grows under the pointer */
(() => {
  const clock = document.querySelector('[data-desk-clock]');
  if (clock) {
    const fmt = new Intl.DateTimeFormat('en-US', { weekday: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'America/Denver' });
    const tick = () => { clock.textContent = fmt.format(new Date()); };
    tick(); setInterval(tick, 30000);
  }
  const dock = document.querySelector('.desk-dock');
  if (!dock || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const icons = [...dock.querySelectorAll('.dock-icon')];
  let frame;
  dock.addEventListener('mousemove', (e) => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      icons.forEach(icon => {
        const r = icon.getBoundingClientRect();
        const d = Math.abs(e.clientX - (r.left + r.width / 2));
        const reach = r.width * 2.4;
        const s = d > reach ? 1 : 1 + 0.55 * Math.cos((d / reach) * (Math.PI / 2));
        icon.parentElement.style.setProperty('--s', s.toFixed(3));
      });
    });
  });
  dock.addEventListener('mouseleave', () => icons.forEach(i => i.parentElement.style.setProperty('--s', '1')));
})();

/* Life away from the screen: a pile of prints you toss to flip through */
(() => {
  const stack = document.querySelector('[data-stack]');
  if (!stack) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let order = [...stack.querySelectorAll('.print')];            // order[0] is on top
  const n = order.length;
  const idx = document.querySelector('[data-stack-i]');
  const title = document.querySelector('[data-stack-title]');
  const text = document.querySelector('[data-stack-text]');
  const link = document.querySelector('[data-stack-link]');
  let shown = 0, busy = false;

  const layout = () => {
    order.forEach((card, i) => {
      card.style.zIndex = String(n - i);
      card.classList.toggle('is-top', i === 0);
      card.style.setProperty('--depth', i);
    });
    const top = order[0];
    idx.textContent = String(shown + 1).padStart(2, '0');
    title.textContent = top.dataset.title;
    text.textContent = top.dataset.text;
    if (top.dataset.link) { link.hidden = false; link.href = top.dataset.link; link.textContent = top.dataset.linkText + ' ↗'; }
    else { link.hidden = true; }
  };

  // Throw the top card off in a direction, then tuck it at the bottom of the pile
  const toss = (dir = 1) => {
    if (busy) return;
    const card = order[0];
    const finish = () => {
      card.classList.remove('flying');
      card.style.transform = '';
      order = order.slice(1).concat(card);
      shown = (shown + 1) % n;
      layout();
      busy = false;
    };
    if (reduce) { finish(); return; }
    busy = true;
    card.classList.add('flying');
    card.style.transform = `translate(${dir * 130}%, -6%) rotate(${dir * 24}deg)`;
    setTimeout(finish, 420);
  };
  // Bring the bottom card back to the top
  const back = () => {
    if (busy) return;
    const card = order[n - 1];
    order = [card].concat(order.slice(0, n - 1));
    shown = (shown - 1 + n) % n;
    if (reduce) { layout(); return; }
    busy = true;
    card.classList.add('flying');
    card.style.transform = 'translate(-130%, -6%) rotate(-24deg)';
    card.style.zIndex = String(n + 1);
    void card.offsetWidth;
    layout();
    card.style.transform = '';
    setTimeout(() => { card.classList.remove('flying'); busy = false; }, 420);
  };

  // Dragging the top card
  let startX = 0, startY = 0, dx = 0, dragging = false, pid = null, moved = false;
  stack.addEventListener('pointerdown', (e) => {
    const card = e.target.closest('.print');
    if (!card || card !== order[0] || busy || e.button > 0) return;
    dragging = true; moved = false; pid = e.pointerId; startX = e.clientX; startY = e.clientY; dx = 0;
    card.setPointerCapture(pid);
    card.classList.add('dragging');
  });
  stack.addEventListener('pointermove', (e) => {
    if (!dragging || e.pointerId !== pid) return;
    dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (Math.abs(dx) > 4) moved = true;
    order[0].style.transform = `translate(${dx}px, ${dy * 0.3}px) rotate(${dx / 14}deg)`;
  });
  const release = (e) => {
    if (!dragging || e.pointerId !== pid) return;
    dragging = false;
    const card = order[0];
    card.classList.remove('dragging');
    if (Math.abs(dx) > Math.min(110, stack.offsetWidth * 0.25)) { toss(Math.sign(dx)); }
    else { card.style.transform = ''; if (!moved) toss(1); }   // a simple click flips too
  };
  stack.addEventListener('pointerup', release);
  stack.addEventListener('pointercancel', release);
  stack.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); toss(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); back(); }
  });
  document.querySelector('[data-stack-next]')?.addEventListener('click', () => toss(1));
  document.querySelector('[data-stack-prev]')?.addEventListener('click', back);
  layout();
})();
