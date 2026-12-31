/* Jamie Shih — portfolio interactions. Plain JS, no build step. */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const css = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

  /* ---------- Mobile menu ---------- */
  const toggle = $('.nav__toggle');
  const links = $('#nav-links');
  toggle.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
  });
  $$('a', links).forEach(a => a.addEventListener('click', () => {
    links.classList.remove('open'); toggle.setAttribute('aria-expanded', false);
  }));

  /* ---------- Theme toggle ---------- */
  $('.theme-toggle').addEventListener('click', () => {
    const root = document.documentElement;
    const isDark = root.dataset.theme ? root.dataset.theme === 'dark'
      : matchMedia('(prefers-color-scheme: dark)').matches;
    root.dataset.theme = isDark ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
  });

  /* ---------- Scroll progress + active nav link ---------- */
  const bar = $('.progress span');
  const onScroll = () => {
    const h = document.documentElement;
    const p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
    bar.style.transform = `scaleX(${p})`;
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const navLinks = $$('.nav__links a[href^="#"]');
  if ('IntersectionObserver' in window) {
    const sio = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
    }), { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach(a => { const s = $(a.getAttribute('href')); if (s) sio.observe(s); });
  }

  /* ---------- Reveal on scroll ---------- */
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: 0.1 });
    $$('.section, .card, .job').forEach(el => { el.classList.add('reveal'); io.observe(el); });
  }

  /* ---------- Video previews play only on screen ---------- */
  if (!reduce && 'IntersectionObserver' in window) {
    const vio = new IntersectionObserver(entries => entries.forEach(e => {
      const v = e.target;
      if (e.isIntersecting) { v.preload = 'auto'; v.play().catch(() => {}); } else { v.pause(); }
    }), { threshold: 0.35 });
    $$('.reel video').forEach(v => vio.observe(v));
  }

  $('#year').textContent = new Date().getFullYear();

  /* ---------- Hero photo stack ---------- */
  const stack = $('.stack');
  if (stack) {
    let order = $$('.polaroid', stack);
    const layout = () => order.forEach((p, i) => { p.dataset.pos = i; p.setAttribute('aria-hidden', i !== 0); });
    const shuffle = () => { order.push(order.shift()); layout(); };
    layout();
    order.forEach(p => p.addEventListener('click', () => { if (p.dataset.pos === '0') shuffle(); }));
    $('.stack__btn', stack).addEventListener('click', shuffle);
  }

  /* ---------- Hero oscilloscope background ---------- */
  const heroWrap = $('.hero-wrap');
  const bg = $('.scope-bg');
  if (heroWrap && bg) {
    const ctx = bg.getContext('2d');
    const fOut = $('[data-f]'), vOut = $('[data-v]');
    let w = 0, h = 0, dpr = 1, t = 0, running = false;
    const state = { f: 3, a: .35, tf: 3, ta: .35 };
    const size = () => {
      dpr = Math.min(2, devicePixelRatio || 1);
      w = bg.clientWidth; h = bg.clientHeight;
      bg.width = w * dpr; bg.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size(); addEventListener('resize', size);

    heroWrap.addEventListener('pointermove', e => {
      const r = heroWrap.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      state.tf = 1.2 + x * 9;           // cycles across the screen
      state.ta = .12 + (1 - y) * .7;    // fraction of half-height
    });
    heroWrap.addEventListener('pointerleave', () => { state.tf = 3; state.ta = .35; });

    const draw = () => {
      state.f += (state.tf - state.f) * .06;
      state.a += (state.ta - state.a) * .06;
      ctx.clearRect(0, 0, w, h);
      // graticule
      ctx.strokeStyle = css('--line'); ctx.lineWidth = 1; ctx.globalAlpha = .7;
      ctx.beginPath();
      for (let x = 0; x <= w; x += w / 12) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
      for (let y = 0; y <= h; y += h / 6) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
      ctx.stroke(); ctx.globalAlpha = 1;
      // trace
      const mid = h * .8, amp = state.a * h * .22;
      const grad = ctx.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, css('--accent')); grad.addColorStop(1, css('--accent-2'));
      ctx.strokeStyle = grad; ctx.lineWidth = 2.2; ctx.shadowColor = css('--accent'); ctx.shadowBlur = 12;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 3) {
        const ph = (x / w) * state.f * Math.PI * 2 - t;
        const y = mid - amp * (Math.sin(ph) + .18 * Math.sin(3 * ph));
        x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke(); ctx.shadowBlur = 0;
      fOut.textContent = (state.f / 3).toFixed(2) + ' kHz';
      vOut.textContent = (state.a * 2.86).toFixed(1) + ' Vpp';
      t += .04;
      if (running) requestAnimationFrame(draw);
    };
    if (reduce) { draw(); addEventListener('resize', () => requestAnimationFrame(draw)); addEventListener('load', () => requestAnimationFrame(draw)); }
    else if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => {
        const was = running; running = e.isIntersecting;
        if (running && !was) requestAnimationFrame(draw);
      }).observe(heroWrap);
    } else { running = true; draw(); }
  }

  /* ---------- Project filters ---------- */
  const filters = $$('.filter');
  const cards = $$('.projects .card');
  const applyFilter = f => {
    filters.forEach(b => b.setAttribute('aria-pressed', b.dataset.filter === f));
    cards.forEach(c => {
      const show = f === 'all' || c.dataset.tags.split(' ').includes(f);
      c.hidden = !show;
      if (show) c.classList.add('in');
    });
  };
  filters.forEach(b => {
    const f = b.dataset.filter;
    const n = f === 'all' ? cards.length : cards.filter(c => c.dataset.tags.split(' ').includes(f)).length;
    $('.filter__n', b).textContent = n;
    b.addEventListener('click', () => applyFilter(f));
  });
  $$('[data-goto-filter]').forEach(a => a.addEventListener('click', () => applyFilter(a.dataset.gotoFilter)));

  /* ---------- Lightbox ---------- */
  const lb = $('.lightbox');
  $$('[data-lightbox]').forEach(btn => btn.addEventListener('click', () => {
    const img = $('img', lb);
    img.src = btn.dataset.lightbox; img.alt = $('img', btn)?.alt || '';
    $('.lightbox__cap', lb).textContent = btn.dataset.caption || '';
    if (lb.showModal) lb.showModal(); else window.open(btn.dataset.lightbox, '_blank');
  }));
  lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });

  /* ---------- Piano + oscilloscope ---------- */
  const pianoEl = $('.piano');
  if (!pianoEl) return;
  const NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
  const WHITE_KEYS = ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';'];       // C4 … E5
  const BLACK_KEYS = { 'w': 61, 'e': 63, 't': 66, 'y': 68, 'u': 70, 'o': 73, 'p': 75 };
  const keyToMidi = {};
  const freq = m => 440 * Math.pow(2, (m - 69) / 12);
  const label = m => NAMES[m % 12] + (Math.floor(m / 12) - 1);

  // Build two octaves, C4 (60) to B5 (83)
  let whiteIndex = 0;
  const keyEls = {};
  for (let m = 60; m <= 83; m++) {
    const black = [1, 3, 6, 8, 10].includes(m % 12);
    const k = document.createElement('button');
    k.type = 'button';
    k.className = 'key ' + (black ? 'key--black' : 'key--white');
    k.dataset.midi = m;
    k.setAttribute('aria-label', label(m));
    if (black) {
      k.style.setProperty('--i', whiteIndex);  // sits on the boundary before this white index
    } else {
      const letter = WHITE_KEYS[whiteIndex];
      if (letter) { keyToMidi[letter] = m; k.innerHTML = `<kbd>${letter.toUpperCase()}</kbd>`; }
      if (m % 12 === 0) k.insertAdjacentHTML('beforeend', `<small>${label(m)}</small>`);
      whiteIndex++;
    }
    keyEls[m] = k;
    pianoEl.appendChild(k);
  }
  Object.entries(BLACK_KEYS).forEach(([l, m]) => { keyToMidi[l] = m; keyEls[m].innerHTML = `<kbd>${l.toUpperCase()}</kbd>`; });
  pianoEl.style.setProperty('--whites', whiteIndex);

  let ac, master, analyser;
  const voices = {};
  const ensureAudio = () => {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    master = ac.createGain(); master.gain.value = .55;
    const comp = ac.createDynamicsCompressor();
    analyser = ac.createAnalyser(); analyser.fftSize = 4096; analyser.smoothingTimeConstant = .7;
    master.connect(comp); comp.connect(analyser); analyser.connect(ac.destination);
  };

  const noteName = $('.scope-screen__note');
  const noteOn = m => {
    ensureAudio(); if (!ac || voices[m]) return;
    const f = freq(m), now = ac.currentTime;
    const env = ac.createGain();
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = Math.min(9000, f * 8); lp.Q.value = .5;
    // Simple piano-ish tone: a few harmonics with decaying amplitude
    const partials = [[1, 1], [2, .42], [3, .18], [4, .08], [5, .04]];
    const oscs = partials.map(([n, g]) => {
      const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = f * n * (1 + .0007 * n * n);
      const og = ac.createGain(); og.gain.value = g;
      o.connect(og); og.connect(lp); o.start(now); return o;
    });
    lp.connect(env); env.connect(master);
    const decay = Math.max(1.2, 4.2 - (m - 60) * .1);
    env.gain.setValueAtTime(0, now);
    env.gain.linearRampToValueAtTime(.32, now + .006);
    env.gain.exponentialRampToValueAtTime(.12, now + .25);
    env.gain.exponentialRampToValueAtTime(.0008, now + decay);
    oscs.forEach(o => o.stop(now + decay + .05));
    voices[m] = { env, oscs };
    if (take && !playing) take.push([performance.now() - takeStart, m, 1]);
    keyEls[m].classList.add('down');
    noteName.textContent = `${label(m)} · ${f.toFixed(1)} Hz`;
    startScope();
  };
  const noteOff = m => {
    const v = voices[m]; if (!v) return;
    const now = ac.currentTime;
    v.env.gain.cancelScheduledValues(now);
    v.env.gain.setValueAtTime(Math.max(v.env.gain.value, .0008), now);
    v.env.gain.exponentialRampToValueAtTime(.0008, now + .35);   // the damper comes down
    v.oscs.forEach(o => { try { o.stop(now + .4); } catch (e) {} });
    delete voices[m];
    if (take && !playing) take.push([performance.now() - takeStart, m, 0]);
    keyEls[m].classList.remove('down');
  };

  // Record a melody and play it back
  let take = null, takeStart = 0, playing = false, lastTake = [], recTimer;
  const recBtn = $('[data-rec]'), playBtn = $('[data-play]'), recStatus = $('.rec__status');
  const stopRec = () => {
    clearTimeout(recTimer);
    lastTake = take || []; take = null;
    recBtn.textContent = '● Record'; recBtn.classList.remove('on');
    const n = lastTake.filter(e => e[2]).length;
    playBtn.disabled = n === 0;
    recStatus.textContent = n ? `Got it, ${n} note${n > 1 ? 's' : ''}. Hit play.` : 'Nothing recorded. Try again?';
  };
  recBtn.addEventListener('click', () => {
    if (take) return stopRec();
    ensureAudio();
    take = []; takeStart = performance.now();
    recBtn.textContent = '■ Stop'; recBtn.classList.add('on');
    recStatus.textContent = 'Recording… play something.';
    recTimer = setTimeout(stopRec, 30000);
  });
  playBtn.addEventListener('click', () => {
    if (playing || !lastTake.length) return;
    ensureAudio(); playing = true; recBtn.disabled = playBtn.disabled = true;
    recStatus.textContent = 'Playing it back…';
    const t0 = lastTake[0][0];
    lastTake.forEach(([t, m, on]) => setTimeout(() => (on ? noteOn(m) : noteOff(m)), t - t0));
    const end = lastTake[lastTake.length - 1][0] - t0 + 400;
    setTimeout(() => {
      Object.keys(voices).forEach(m => noteOff(+m));
      playing = false; recBtn.disabled = playBtn.disabled = false;
      recStatus.textContent = 'Want to hear it again, or record a new one?';
    }, end);
  });

  // Pointer: press, glide across keys, release
  let pointerDown = false, current = null;
  pianoEl.addEventListener('pointerdown', e => {
    const k = e.target.closest('.key'); if (!k) return;
    e.preventDefault(); pointerDown = true; current = +k.dataset.midi; noteOn(current);
  });
  pianoEl.addEventListener('pointerover', e => {
    if (!pointerDown) return;
    const k = e.target.closest('.key'); if (!k || +k.dataset.midi === current) return;
    if (current !== null) noteOff(current);
    current = +k.dataset.midi; noteOn(current);
  });
  const release = () => { if (current !== null) noteOff(current); pointerDown = false; current = null; };
  addEventListener('pointerup', release); addEventListener('pointercancel', release);
  pianoEl.addEventListener('keydown', e => {   // Enter / Space on a focused key
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('key') && !e.repeat) {
      e.preventDefault(); const m = +e.target.dataset.midi; noteOn(m); setTimeout(() => noteOff(m), 500);
    }
  });

  // Computer keyboard: only while the music section is on screen
  let musicVisible = false;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { musicVisible = e.isIntersecting; }, { threshold: .25 }).observe($('#music'));
  }
  addEventListener('keydown', e => {
    if (!musicVisible || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target.closest('input, textarea, select, [contenteditable]')) return;
    const m = keyToMidi[e.key.toLowerCase()];
    if (m !== undefined) { e.preventDefault(); noteOn(m); }
  });
  addEventListener('keyup', e => {
    const m = keyToMidi[e.key.toLowerCase()];
    if (m !== undefined) noteOff(m);
  });

  // Scope display
  const sc = $('.scope-screen__canvas'), sctx = sc.getContext('2d');
  let mode = 'wave', scopeRunning = false, idleFrames = 0;
  $$('.scope-screen__modes button').forEach(b => b.addEventListener('click', () => {
    mode = b.dataset.mode;
    $$('.scope-screen__modes button').forEach(x => x.setAttribute('aria-pressed', x === b));
    startScope(); if (!ac) drawIdle();
  }));
  const fit = () => {
    const d = Math.min(2, devicePixelRatio || 1);
    sc.width = sc.clientWidth * d; sc.height = sc.clientHeight * d;
    sctx.setTransform(d, 0, 0, d, 0, 0);
  };
  const grid = (W, H) => {
    sctx.fillStyle = '#0d0c14'; sctx.fillRect(0, 0, W, H);
    sctx.strokeStyle = 'rgba(169,140,246,.13)'; sctx.lineWidth = 1; sctx.beginPath();
    for (let x = 0; x <= W; x += W / 10) { sctx.moveTo(x, 0); sctx.lineTo(x, H); }
    for (let y = 0; y <= H; y += H / 6) { sctx.moveTo(0, y); sctx.lineTo(W, y); }
    sctx.stroke();
  };
  const drawIdle = () => {
    fit(); const W = sc.clientWidth, H = sc.clientHeight; grid(W, H);
    sctx.strokeStyle = '#a98cf6'; sctx.lineWidth = 2; sctx.beginPath();
    if (mode === 'wave') { sctx.moveTo(0, H / 2); sctx.lineTo(W, H / 2); }
    else { sctx.moveTo(0, H - 2); sctx.lineTo(W, H - 2); }
    sctx.stroke();
  };
  const td = new Float32Array(4096), fd = new Uint8Array(2048);
  const drawScope = () => {
    const W = sc.clientWidth, H = sc.clientHeight; grid(W, H);
    sctx.lineWidth = 2; sctx.shadowColor = '#a98cf6'; sctx.shadowBlur = 8;
    let energy = 0;
    if (mode === 'wave') {
      analyser.getFloatTimeDomainData(td);
      let start = 0;   // trigger on a rising zero crossing so the trace holds still
      for (let i = 1; i < td.length / 2; i++) if (td[i - 1] < 0 && td[i] >= 0) { start = i; break; }
      const span = 1024;
      sctx.strokeStyle = '#b9a2ff'; sctx.beginPath();
      for (let i = 0; i < span; i++) {
        const v = td[start + i] || 0; energy += v * v;
        const x = (i / span) * W, y = H / 2 - v * H * 1.6;
        i ? sctx.lineTo(x, y) : sctx.moveTo(x, y);
      }
      sctx.stroke();
    } else {
      analyser.getByteFrequencyData(fd);
      const maxHz = 4200, binHz = ac.sampleRate / analyser.fftSize, bins = Math.floor(maxHz / binHz);
      sctx.strokeStyle = '#7eaaf0'; sctx.fillStyle = 'rgba(126,170,240,.18)'; sctx.beginPath(); sctx.moveTo(0, H);
      for (let i = 0; i < bins; i++) {
        const v = fd[i] / 255; energy += v * v;
        sctx.lineTo((i / bins) * W, H - v * (H - 8));
      }
      sctx.lineTo(W, H); sctx.closePath(); sctx.fill(); sctx.stroke();
      sctx.shadowBlur = 0; sctx.fillStyle = 'rgba(255,255,255,.45)'; sctx.font = '10px JetBrains Mono, monospace';
      [1000, 2000, 3000, 4000].forEach(hz => sctx.fillText(hz / 1000 + 'k', (hz / maxHz) * W - 8, H - 4));
      energy /= 20;
    }
    sctx.shadowBlur = 0;
    idleFrames = energy < 1e-4 ? idleFrames + 1 : 0;
    if (idleFrames > 90) { scopeRunning = false; return; }   // stop drawing once it's quiet
    requestAnimationFrame(drawScope);
  };
  function startScope() {
    if (!analyser || scopeRunning) return;
    fit(); scopeRunning = true; idleFrames = 0; requestAnimationFrame(drawScope);
  }
  drawIdle();
  addEventListener('resize', () => { if (!scopeRunning) drawIdle(); });
})();
