(() => {
  const study = document.querySelector('.study');
  const art = study.querySelector('.study-art');
  const playback = study.querySelector('#playback');
  const views = study.querySelectorAll('[data-view]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 760px)');
  const plot = study.querySelector('#plot');
  const probe = study.querySelector('#probe');
  const strands = study.querySelectorAll('path[id^="strand-"]');
  const counts = document.querySelectorAll('[data-count]');
  const clamp = x => Math.max(0, Math.min(1, x));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = t => t * t * (3 - 2 * t);

  function add(parent, tag, attrs) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
    parent.append(el);
    return el;
  }

  // Both drawings share the same horizontal samples. Prices are illustrative.
  const samples = Array.from({length: 121}, (_, i) => {
    const trend = 149 - i * .74 + 14 * Math.sin(i / 10) - 7 * Math.sin(i / 4);
    const price = trend + 10 * Math.sin(i / 2) + 6 * Math.sin(i * 1.8);
    return {x: 26 + i * 428 / 120, price, trend};
  });
  for (const y of [52, 100, 148, 203]) {
    add(plot, 'path', {d: 'M26 ' + y + 'H454', stroke: 'var(--ink-20)', 'stroke-dasharray': '3 5'});
  }
  add(plot, 'path', {d: 'M26 32V203H454', fill: 'none', stroke: 'var(--ink-40)'});
  add(plot, 'text', {x: 26, y: 20}).textContent = 'Illustrative data';
  samples.forEach(({x}, i) => {
    if (i % 2) return;
    const h = 6 + 20 * Math.pow(Math.sin(i * 3.4), 2);
    add(plot, 'rect', {x: x - 2, y: 203 - h, width: 4, height: h, fill: 'var(--accent)', opacity: .32});
  });
  const bonds = study.querySelector('#bonds');
  const atoms = study.querySelector('#atoms');
  const rungs = samples.map(({x}, i) => {
    if (i % 4) return null;
    return {
      line: add(bonds, 'line', {x1: x, x2: x, stroke: 'var(--ink-40)', 'stroke-width': 1.3}),
      ends: ['var(--accent)', 'var(--accent-warm)'].map(fill =>
        add(atoms, 'circle', {cx: x, fill, stroke: 'var(--bg)', 'stroke-width': 1}))
    };
  });

  let time = 0, previous = 0, frame = 0, visible = false;
  let paused = reduced.matches, tilt = 0, view = 0;
  let countTime = paused ? 1600 : 0;
  let assembled = paused || mobile.matches;
  function draw() {
    const t = time % 12000;
    if (time >= 1000) assembled = true;
    const assembly = assembled ? 1 : ease(time / 1000);
    const morph = ease(clamp((t - 3000) / 2000)) - ease(clamp((t - 9000) / 3000));
    view = Number(morph >= .5);
    views.forEach((button, i) => button.setAttribute('aria-pressed', String(i === view)));
    plot.setAttribute('opacity', morph);
    bonds.setAttribute('opacity', assembly * (1 - morph));
    if (morph < 1) probe.setAttribute('visibility', 'hidden');
    const paths = ['', ''];
    samples.forEach(({x, price, trend}, i) => {
      const angle = i * Math.PI / 24 + time * Math.PI / 6000 + tilt;
      const center = 115 - (x - 240) * .19;
      const wave = Math.sin(angle) * 62;
      const rung = rungs[i];
      for (let side = 0; side < 2; side++) {
        const sign = side ? -1 : 1;
        const y = mix(center + sign * wave, side ? trend : price, morph);
        paths[side] += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
        if (!rung) continue;
        rung.line.setAttribute(side ? 'y2' : 'y1', y);
        const dot = rung.ends[side];
        const depth = sign * Math.cos(angle);
        dot.setAttribute('cx', mix(240 + 210 * Math.sin(i * 7 + side), x, assembly));
        dot.setAttribute('cy', mix(115 + 95 * Math.cos(i * 2 + side), y, assembly));
        dot.setAttribute('r', mix(1.5 + assembly * (3.2 + 2 * depth), !side && i % 20 === 0 ? 4 : 0, morph));
        dot.setAttribute('opacity', mix(.78 + depth * .22, 1, morph));
      }
    });
    strands.forEach((path, i) => {
      path.setAttribute('opacity', assembly);
      path.setAttribute('d', paths[i]);
    });
  }

  function updateCounts() {
    const progress = 1 - Math.pow(1 - clamp((countTime - 550) / 1050), 3);
    counts.forEach(el => {
      const value = el.dataset.count;
      el.textContent = (Number(value) * progress).toFixed(value.includes('.') ? 2 : 0);
    });
  }

  function tick(now) {
    const dt = previous ? Math.min(100, now - previous) : 0;
    if (!previous || dt >= (mobile.matches ? 32 : 16)) {
      previous = now;
      time += dt * (12 / 9); // Play the 12-second sequence in 9 seconds.
      if (countTime < 1600) {
        countTime = Math.min(1600, countTime + dt);
        updateCounts();
      }
      draw();
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    previous = 0;
    playback.textContent = paused ? 'Play' : 'Pause';
    playback.classList.toggle('stopped', paused);
    if (paused) {
      countTime = 1600;
      updateCounts();
    } else if (visible && !document.hidden) frame = requestAnimationFrame(tick);
  }
  function select(i) {
    assembled = true;
    time = i ? 6000 : 0;
    tilt = 0;
    draw();
  }
  views.forEach((button, i) => button.addEventListener('click', () => select(i)));
  art.addEventListener('click', () => select(1 - view));
  playback.addEventListener('click', () => {
    paused = !paused;
    sync();
  });
  art.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const box = art.getBoundingClientRect();
    const x = (e.clientX - box.left) * 480 / box.width;
    if (!paused) tilt = (x / 480 - .5) * .9;
    if (+plot.getAttribute('opacity') !== 1) return;
    const point = samples[Math.round(clamp((x - 26) / 428) * 120)];
    probe.setAttribute('transform', 'translate(' + point.x + ' 0)');
    probe.querySelector('circle').setAttribute('cy', point.price);
    probe.querySelector('text').textContent = (200 - point.price).toFixed(1);
    probe.setAttribute('visibility', 'visible');
  });
  art.addEventListener('pointerleave', () => {
    tilt = 0;
    probe.setAttribute('visibility', 'hidden');
  });
  reduced.addEventListener('change', () => {
    paused = reduced.matches;
    if (paused) select(view);
    sync();
  });
  document.addEventListener('visibilitychange', sync);
  study.hidden = false;
  draw();
  sync();
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(study);
})();
