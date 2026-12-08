const revealEls = document.querySelectorAll('.reveal, .reveal-fade, .reveal-left, .photo-wrap, .doodle');

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
  revealEls.forEach(el => observer.observe(el));
} else {
  revealEls.forEach(el => el.classList.add('visible'));
}

const nav = document.querySelector('nav');
const progressBar = document.querySelector('.nav-progress-bar');

const handleNavScroll = () => {
  if (nav) nav.classList.toggle('scrolled', window.scrollY > 40);
  if (progressBar) {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
    progressBar.style.width = pct + '%';
  }
};
window.addEventListener('scroll', handleNavScroll, { passive: true });
window.addEventListener('resize', handleNavScroll);
handleNavScroll();

document.querySelectorAll('.copy-btn').forEach(btn => {
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.copy);
      btn.textContent = 'Copied';
      btn.classList.add('copied');
    } catch (e) {
      btn.textContent = 'Press Ctrl+C';
    }
    setTimeout(() => { btn.textContent = 'Copy'; btn.classList.remove('copied'); }, 1800);
  });
});


/* ---------- Shared motion setup ---------- */
document.documentElement.classList.add('js');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Opening: page slides up over the pinned opener (home only) ---------- */
const opening = document.querySelector('.opening');
const headline = document.querySelector('.headline');

if (opening && !reduceMotion) {
  // The opener stays pinned and recedes while the page slides up over it.
  let ticking = false;
  const updateOpening = () => {
    ticking = false;
    const h = opening.offsetHeight || 1;
    const p = Math.min(Math.max(window.scrollY / h, 0), 1);
    opening.style.setProperty('--p', p.toFixed(3));
    opening.style.visibility = p >= 1 ? 'hidden' : '';
  };
  const onScroll = () => {
    if (!ticking) { ticking = true; requestAnimationFrame(updateOpening); }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  updateOpening();
}

/* ---------- Hero: keep the head just in front of the name at every size ---------- */
const photoWrap = document.querySelector('.photo-wrap');
const heroPhoto = document.querySelector('.hero-photo');
if (photoWrap && heroPhoto && headline) {
  // In angelee-photo.png (1467 x 2048) the top of the head sits 605px down.
  const IMG_W = 1467, IMG_H = 2048, HEAD_TOP = 605;
  const OVERLAP = 0.84; // where the head lands, as a share of the name's height
  const placePhoto = () => {
    const w = photoWrap.offsetWidth, h = photoWrap.offsetHeight;
    if (!w || !h) return;
    const scale = Math.min(w / IMG_W, h / IMG_H);
    const headInWrap = (h - IMG_H * scale) / 2 + HEAD_TOP * scale;
    // The photo sits right under the name; pull it up so the head lands OVERLAP of the way down the name.
    const pull = headInWrap + headline.offsetHeight * (1 - OVERLAP);
    photoWrap.style.setProperty('--photo-pull', (-pull) + 'px');
  };
  placePhoto();
  window.addEventListener('resize', placePhoto);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(placePhoto);
}


/* ---------- Gentle parallax for decorative pieces ---------- */
const parallaxEls = document.querySelectorAll('[data-parallax]');
if (!reduceMotion && parallaxEls.length) {
  const updateParallax = () => {
    const vh = window.innerHeight;
    parallaxEls.forEach(el => {
      const r = el.parentElement.getBoundingClientRect();
      const off = r.top + r.height / 2 - vh / 2;
      el.style.translate = `0 ${(-off * parseFloat(el.dataset.parallax)).toFixed(1)}px`;
    });
  };
  window.addEventListener('scroll', updateParallax, { passive: true });
  updateParallax();
}



/* ---------- Footer signature: drawn stroke by stroke like a pen ----------
   signature-strokes.svg holds the traced center line of each stroke of the signature.
   If it can't load, the original signature image simply stays. */
{
  const sigs = document.querySelectorAll('.sig');
  const write = (sig) => sig.classList.add('writing');
  const watch = (sig) => {
    if (!('IntersectionObserver' in window)) return write(sig);
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => { if (entry.isIntersecting) { write(sig); io.disconnect(); } });
    }, { threshold: 0.8 });
    io.observe(sig);
  };
  if (sigs.length && !reduceMotion && window.fetch) {
    fetch('signature-strokes.svg')
      .then(r => { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(svgText => {
        sigs.forEach(sig => {
          const holder = document.createElement('div');
          holder.innerHTML = svgText;
          const svg = holder.querySelector('svg');
          if (!svg) return;
          const paths = [...svg.querySelectorAll('path')];
          sig.appendChild(svg);
          const lengths = paths.map(p => p.getTotalLength());
          const total = lengths.reduce((a, b) => a + b, 0) || 1;
          const TOTAL_MS = 1600;
          let t = 0;
          paths.forEach((p, i) => {
            const dur = Math.max(60, TOTAL_MS * lengths[i] / total);
            p.style.setProperty('--len', lengths[i].toFixed(1));
            p.style.setProperty('--dur', dur.toFixed(0) + 'ms');
            p.style.setProperty('--delay', t.toFixed(0) + 'ms');
            t += dur;
          });
          sig.classList.add('has-strokes');
          watch(sig);
        });
      })
      .catch(() => sigs.forEach(write));
  } else {
    sigs.forEach(write);
  }
}


/* ---------- Tagline: each word shows the real result behind it ----------
   Every line is always in the page (stacked in one spot), so switching never shifts the layout. */
{
  const words = document.querySelectorAll('.pillars .w[data-key]');
  const lines = document.querySelectorAll('.proof-stack .proof');
  if (words.length && lines.length) {
    let current = '';
    const show = (key) => {
      current = key;
      words.forEach(w => w.classList.toggle('on', w.dataset.key === key));
      lines.forEach(l => l.classList.toggle('is-on', l.dataset.key === key));
    };
    words.forEach(w => {
      const k = w.dataset.key;
      w.addEventListener('mouseenter', () => show(k));
      w.addEventListener('mouseleave', () => show(''));
      w.addEventListener('focus', () => show(k));
      w.addEventListener('blur', () => show(''));
      w.addEventListener('click', () => show(current === k ? '' : k));
    });
  }
}


/* ---------- Hero note: written in like real handwriting ----------
   Each stroke eases in and out like a pen, with short lifts between strokes,
   longer pauses between words, and a beat before the underline and the arrow. */
{
  const note = document.querySelector('.hero-note');
  if (note) {
    const paths = [...note.querySelectorAll('path')];
    const lengths = paths.map(p => p.getTotalLength());
    const DRAW_MS = 1150;            // time spent actually drawing
    const LIFT_MS = 14, WORD_MS = 90, BEAT_MS = 150;
    // short strokes get relatively more time per pixel than long sweeps, like a real hand
    const weights = lengths.map(l => Math.pow(l, 0.8));
    const wsum = weights.reduce((a, b) => a + b, 0) || 1;
    const arrowStart = paths.length - 3, underline = paths.length - 4;
    // pauses after each stroke: a beat before the underline and arrow, longer gaps between words,
    // tiny pen lifts between letters, scaled so all the pauses together stay short
    const gaps = paths.map((p, i) => {
      const next = paths[i + 1];
      if (!next) return 0;
      if (i + 1 === underline || i + 1 === arrowStart) return BEAT_MS;
      const end = p.getPointAtLength(lengths[i]), start = next.getPointAtLength(0);
      const jump = Math.hypot(start.x - end.x, start.y - end.y);
      return jump > 140 ? WORD_MS : jump > 6 ? LIFT_MS : 0;
    });
    const gapSum = gaps.reduce((a, b) => a + b, 0) || 1;
    const gapScale = Math.min(1, 420 / gapSum);
    let t = 0;
    paths.forEach((p, i) => {
      const dur = Math.max(22, DRAW_MS * weights[i] / wsum);
      p.style.setProperty('--len', lengths[i].toFixed(1));
      p.style.setProperty('--dur', dur.toFixed(0) + 'ms');
      p.style.setProperty('--delay', t.toFixed(0) + 'ms');
      t += dur + gaps[i] * gapScale;
    });
    paths[underline].classList.add('underline');
    // Hover effects wait until the note has finished writing; a click or tap rewrites it
    const finishMs = t + 50;
    let doneTimer;
    const startWriting = () => {
      note.classList.remove('done');
      note.classList.add('writing');
      clearTimeout(doneTimer);
      doneTimer = setTimeout(() => note.classList.add('done'), finishMs);
    };
    note.addEventListener('click', () => {
      if (reduceMotion) return;
      note.classList.remove('writing', 'done');
      void note.offsetWidth;
      startWriting();
    });
    if (reduceMotion || !('IntersectionObserver' in window)) {
      note.classList.add('writing', 'done');
    } else {
      const noteObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            setTimeout(startWriting, 500);
            noteObserver.disconnect();
          }
        });
      }, { threshold: 0.6 });
      noteObserver.observe(note);
    }
  }
}


/* ---------- Designer mode: "Show the build" ----------
   Reveals the page's blueprint: a 12-column grid, outlines, inspector labels with real
   font and size values read from the page, spacing between sections, and a style card. */
{
  const root = document.documentElement;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'bp-toggle';
  btn.setAttribute('aria-pressed', 'false');
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18"/></svg><span>Show the build</span>';
  document.body.appendChild(btn);

  const card = document.createElement('aside');
  card.className = 'bp-card';
  card.setAttribute('aria-label', 'Style guide');
  card.innerHTML =
    '<p class="bp-card-title">Style guide</p>' +
    '<ul class="bp-swatches">' +
      '<li><i style="background:#1a1a1a"></i>Ink <code>#1A1A1A</code></li>' +
      '<li><i style="background:#d9432e"></i>Dress red <code>#D9432E</code></li>' +
      '<li><i style="background:#fafaf9;box-shadow:inset 0 0 0 1px #ccc"></i>Paper <code>#FAFAF9</code></li>' +
    '</ul>' +
    '<p class="bp-type"><b style="font-family:\'Hanken Grotesk\',sans-serif;font-weight:900">Hanken Grotesk</b> for everything</p>' +
    '<p class="bp-type"><i style="font-family:\'Cormorant Garamond\',Georgia,serif;font-size:17px">Cormorant Garamond</i> for quiet accents</p>' +
    '<p class="bp-type bp-dim">Built by hand: HTML, CSS, JavaScript. 12-column grid, 1240px max.</p>';
  document.body.appendChild(card);

  const grid = document.createElement('div');
  grid.className = 'bp-grid';
  grid.setAttribute('aria-hidden', 'true');
  grid.innerHTML = '<div>' + '<span></span>'.repeat(12) + '</div>';
  document.body.appendChild(grid);

  const layer = document.createElement('div');
  layer.className = 'bp-layer';
  layer.setAttribute('aria-hidden', 'true');
  document.body.appendChild(layer);

  // Everything worth inspecting: assets, type, controls and the frames that hold them
  const LABEL_TARGETS = [
    'img', '.note-draw', '.sig-draw',
    '.headline', '.pillars', '.hero-intro', 'h1', 'h2', 'h3', 'h4', '.people-line', 'section.about p',
    '.about-cta', '.chip', '.copy-btn', '.rs-chip', '.contact-links a', '.home-work-link', '.skill',
    '.project-stage', '.tl-card', '.edu-card', '.sticky-note', '.software-desktop', '.chat', '.rs-stat', '.about-arch'
  ].join(',');
  const KIND = [
    ['img', 'img'], ['.note-draw, .sig-draw', 'svg'],
    ['.about-cta, .chip, .copy-btn, .rs-chip, .contact-links a, .home-work-link, .skill', 'button'],
    ['.project-stage, .tl-card, .edu-card, .sticky-note, .software-desktop, .chat, .rs-stat, .about-arch', 'frame']
  ];

  const hex = (rgb) => {
    const m = rgb.match(/\d+(\.\d+)?/g);
    if (!m || (m[3] !== undefined && +m[3] === 0)) return null;
    return '#' + m.slice(0, 3).map(n => (+n).toString(16).padStart(2, '0')).join('').toUpperCase();
  };
  const size = (el) => { const r = el.getBoundingClientRect(); return Math.round(r.width) + '\u00d7' + Math.round(r.height); };
  const typeOf = (el) => {
    const cs = getComputedStyle(el);
    const family = cs.fontFamily.split(',')[0].replace(/["']/g, '').trim();
    const c = hex(cs.color);
    return family + ' ' + cs.fontWeight + ' \u00b7 ' + Math.round(parseFloat(cs.fontSize)) + 'px' + (c ? ' \u00b7 ' + c : '');
  };
  const describe = (el) => {
    const kind = (KIND.find(([sel]) => el.matches(sel)) || [, 'text'])[1];
    if (kind === 'img') {
      const file = decodeURIComponent((el.currentSrc || el.src || '').split('/').pop().split('?')[0]) || 'img';
      return file + ' \u00b7 ' + size(el);
    }
    if (kind === 'svg') return (el.classList.contains('note-draw') ? 'handwriting.svg' : 'signature.svg') + ' \u00b7 ' + el.querySelectorAll('path').length + ' strokes';
    if (kind === 'frame') return 'frame \u00b7 ' + size(el);
    if (kind === 'button') return 'button \u00b7 ' + typeOf(el);
    return typeOf(el);
  };
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) return false;
    if (el.closest('nav, dialog, [hidden], .bp-card, .bp-layer, .bp-toggle')) return false;
    if (el.matches('.sig-image') && el.closest('.has-strokes')) return false;   // the drawn version is labeled instead
    const cs = getComputedStyle(el);
    return cs.visibility !== 'hidden' && cs.display !== 'none' && parseFloat(cs.opacity) > 0.05;
  };

  const draw = () => {
    layer.innerHTML = '';
    const sx = window.scrollX, sy = window.scrollY;
    // Inspector labels
    document.querySelectorAll(LABEL_TARGETS).forEach(el => {
      if (!visible(el)) return;
      const r = el.getBoundingClientRect();
      const box = document.createElement('div');
      box.className = 'bp-box';
      box.style.cssText = `left:${r.left + sx}px;top:${r.top + sy}px;width:${r.width}px;height:${r.height}px`;
      const kind = (KIND.find(([sel]) => el.matches(sel)) || [, 'text'])[1];
      box.classList.add('kind-' + kind);
      if (r.top + sy < 30 || (r.width < 90 && r.height < 90)) box.classList.add('small');
      const tag = document.createElement('span');
      tag.className = 'bp-tag';
      tag.textContent = describe(el);
      box.appendChild(tag);
      layer.appendChild(box);
    });
    // Spacing between the main stacked sections
    const containers = [document.querySelector('.site-shell'), document.querySelector('main')].filter(Boolean);
    containers.forEach(c => {
      const kids = [...c.children].filter(k => k.offsetHeight > 0 && !['NAV', 'DIALOG', 'SCRIPT'].includes(k.tagName));
      for (let i = 0; i < kids.length - 1; i++) {
        const a = kids[i].getBoundingClientRect(), b = kids[i + 1].getBoundingClientRect();
        const gap = Math.round(b.top - a.bottom);
        if (gap < 8) continue;
        const m = document.createElement('div');
        m.className = 'bp-gap';
        m.style.cssText = `left:${window.innerWidth / 2 + sx}px;top:${a.bottom + sy}px;height:${gap}px`;
        m.innerHTML = '<span></span>';
        m.firstChild.textContent = gap + 'px';
        layer.appendChild(m);
      }
    });
    layer.style.height = document.documentElement.scrollHeight + 'px';
  };

  let on = false, raf;
  const redraw = () => { if (!on) return; cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); };
  const set = (value) => {
    on = value;
    root.classList.toggle('blueprint', on);
    btn.setAttribute('aria-pressed', String(on));
    btn.querySelector('span').textContent = on ? 'Hide the build' : 'Show the build';
    if (on) draw(); else layer.innerHTML = '';
    try { localStorage.setItem('blueprint', on ? '1' : '0'); } catch (e) {}
  };
  btn.addEventListener('click', () => set(!on));
  window.addEventListener('resize', redraw);
  window.addEventListener('load', redraw);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(redraw);
  // Things that change size or position after load (reveals, the hero photo) get re-measured
  let settle;
  window.addEventListener('scroll', () => { if (on) { clearTimeout(settle); settle = setTimeout(redraw, 120); } }, { passive: true });
  try { if (localStorage.getItem('blueprint') === '1') set(true); } catch (e) {}
}


/* ---------- A note for anyone who opens the console ---------- */
try {
  console.log(
    '%cAngelee%c Marshall\n%cBuilt by hand with HTML, CSS and JavaScript.\nLike what you see? Say hi: pbangelee@gmail.com',
    'font:900 28px "Hanken Grotesk",Helvetica,Arial,sans-serif;color:#d9432e;letter-spacing:-1px',
    'font:900 28px "Hanken Grotesk",Helvetica,Arial,sans-serif;color:#1a1a1a;letter-spacing:-1px',
    'font:14px/1.6 "Hanken Grotesk",Helvetica,Arial,sans-serif;color:#555'
  );
} catch (e) {}
