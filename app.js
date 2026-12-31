(() => {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const GH_REPO = 'ishanmlaaick-ops/Sonix';
  const FALLBACK_RELEASE = {
    tag: 'v2.1.1',
    sizeMb: '23.0 MB',
    downloads: 0,
    apkUrl: 'https://github.com/ishanmlaaick-ops/Sonix/releases/download/v2.1.1/Sonix.apk',
    releaseUrl: 'https://github.com/ishanmlaaick-ops/Sonix/releases/tag/v2.1.1'
  };

  let activeAccentHex = '#24FB5D';

  // Exact R2 12-ray Harmonic Sunburst geometry (matches Android launcher icon & SonixSunburstLoader)
  const RAY_RATIOS = [1.00, 0.73, 0.89, 0.68, 1.00, 0.77, 0.98, 0.71, 0.91, 0.75, 1.00, 0.69];
  const PENTATONIC_HZ = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25, 783.99, 880.00, 1046.50, 1174.66];
  const NOTE_NAMES = ['C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6'];

  // Curated demo tracks mirroring Sonix v2.1.1 Home showcase
  const DEMO_TRACKS = [
    { title: 'Midnight Drive', artist: 'Arijit & Echo', c1: '#1d4d2c', c2: '#06150c', tag: '#1 PICK' },
    { title: 'Neon Monsoon', artist: 'Kabir Rao', c1: '#114742', c2: '#051513', tag: 'TRENDING' },
    { title: 'Quiet Frequency', artist: 'Meera Das', c1: '#1e3f27', c2: '#06120a', tag: 'LATE NIGHT' },
    { title: 'Velvet Static', artist: 'Dev Malhotra', c1: '#1a3846', c2: '#061015', tag: 'DISCOVER' },
    { title: 'Amber Horizon', artist: 'Rohan Iyer', c1: '#4d3716', c2: '#160f04', tag: 'CHILL' },
    { title: 'Emerald Pulse', artist: 'Aria Sen', c1: '#12542b', c2: '#05180c', tag: 'SMART MIX' }
  ];

  const SVG_NS = 'http://www.w3.org/2000/svg';
  function elSvg(tag, attrs = {}) {
    const node = document.createElementNS(SVG_NS, tag);
    Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, String(v)));
    return node;
  }

  function renderSunburstInto(svgEl, { box = 64, interactive = false } = {}) {
    if (!svgEl) return [];
    svgEl.replaceChildren();
    const c = box * 0.5;
    const innerR = box * 0.145;
    const maxSpan = box * 0.315;
    const g = elSvg('g');
    svgEl.appendChild(g);
    const rays = [];

    for (let i = 0; i < 12; i += 1) {
      const isMain = i % 2 === 0;
      const len = maxSpan * RAY_RATIOS[i];
      const sw = Math.max(2, box * (isMain ? 0.068 : 0.056));
      const ang = i * 30 - 90;
      const rad = (ang * Math.PI) / 180;
      const x1 = c + innerR * Math.cos(rad);
      const y1 = c + innerR * Math.sin(rad);
      const x2 = c + (innerR + len) * Math.cos(rad);
      const y2 = c + (innerR + len) * Math.sin(rad);

      const line = elSvg('line', {
        x1: x1.toFixed(2),
        y1: y1.toFixed(2),
        x2: x2.toFixed(2),
        y2: y2.toFixed(2),
        stroke: isMain ? '#F5FBF6' : 'var(--accent)',
        'stroke-width': sw.toFixed(2),
        'stroke-linecap': 'round',
        class: interactive ? 'play-ray' : 'sb-ray',
        style: `--ri:${i};transform-origin:${c}px ${c}px`
      });
      if (interactive) {
        line.dataset.idx = String(i);
        line.setAttribute('role', 'button');
        line.setAttribute('aria-label', `Play chime ${NOTE_NAMES[i]}`);
      }
      g.appendChild(line);
      rays.push(line);
    }
    return rays;
  }

  // Render all Sunburst icons across the page
  const preloaderSvg = document.getElementById('preloaderSunburst');
  const preloaderRays = renderSunburstInto(preloaderSvg, { box: 120 });
  if (preloaderSvg) preloaderSvg.classList.add('sb-breathing');
  document.querySelectorAll('[data-sunburst="mini"]').forEach((s) => renderSunburstInto(s, { box: 64 }));
  document.querySelectorAll('[data-sunburst="pill"]').forEach((s) => renderSunburstInto(s, { box: 64 }));
  document.querySelectorAll('[data-sunburst="card"]').forEach((s) => renderSunburstInto(s, { box: 64 }));
  document.querySelectorAll('[data-sunburst="hero"]').forEach((s) => {
    renderSunburstInto(s, { box: 120 });
    s.classList.add('sb-breathing');
  });
  const interactiveSvg = document.getElementById('interactiveSunburst');
  const interactiveRays = renderSunburstInto(interactiveSvg, { box: 360, interactive: true });

  // ---------- Toast ----------
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
  }

  // ---------- ACT 0: Preloader ----------
  const preloader = document.getElementById('preloader');
  function dismissPreloader() {
    if (!preloader || preloader.classList.contains('done')) return;
    preloader.classList.add('done');
    document.body.classList.remove('intro-locked');
    document.body.classList.add('ready');
    setTimeout(() => preloader.remove(), 800);
  }
  if (preloader && !prefersReduced) {
    document.body.classList.add('intro-locked');
    requestAnimationFrame(() => preloaderSvg?.classList.add('bloomed'));
    preloaderRays.forEach((ray, i) => {
      ray.style.opacity = '0';
      ray.style.transform = 'scale(0.32)';
      setTimeout(() => {
        ray.style.opacity = '1';
        ray.style.transform = 'scale(1)';
      }, 40 + i * 28);
    });
    preloader.addEventListener('click', dismissPreloader);
    preloader.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') dismissPreloader();
    });
    setTimeout(dismissPreloader, 920);
  } else {
    document.body.classList.add('ready');
    preloader?.remove();
  }

  // ---------- Optional Web Audio Ambient Synth & Ray Chimes ----------
  let audioCtx = null;
  let ambientGain = null;
  let ambientOscs = [];
  let soundOn = false;

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function playChime(freq, gainPeak = 0.08, dur = 0.9) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(gainPeak, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.05);
  }

  function setAmbient(enable) {
    soundOn = enable;
    const btn = document.getElementById('soundToggle');
    const lbl = document.getElementById('soundLabel');
    const ico = document.querySelector('#soundIcon use');
    btn?.classList.toggle('on', enable);
    btn?.setAttribute('aria-pressed', String(enable));
    if (lbl) lbl.textContent = enable ? 'Sound On' : 'Sound Off';
    if (ico) ico.setAttribute('href', enable ? '#ic-volume' : '#ic-mute');

    if (enable) {
      const ctx = ensureAudio();
      if (!ctx) return;
      ambientGain = ctx.createGain();
      ambientGain.gain.setValueAtTime(0.0001, ctx.currentTime);
      ambientGain.gain.exponentialRampToValueAtTime(0.028, ctx.currentTime + 0.8);
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 440;
      ambientGain.connect(filter).connect(ctx.destination);
      // Warm lush major-9th drone pad
      ambientOscs = [130.81, 196.00, 246.94, 293.66].map((f) => {
        const o = ctx.createOscillator();
        o.type = 'triangle';
        o.frequency.value = f;
        o.connect(ambientGain);
        o.start();
        return o;
      });
      showToast('Live ambient synth active');
    } else if (ambientGain && audioCtx) {
      const now = audioCtx.currentTime;
      ambientGain.gain.cancelScheduledValues(now);
      ambientGain.gain.setTargetAtTime(0.0001, now, 0.18);
      const old = ambientOscs;
      setTimeout(() => old.forEach((o) => { try { o.stop(); } catch {} }), 500);
      ambientOscs = [];
    }
  }
  document.getElementById('soundToggle')?.addEventListener('click', () => setAmbient(!soundOn));

  // Interactive 12-Ray Sunburst Instrument
  const spReadout = document.getElementById('spReadout');
  interactiveRays.forEach((ray, i) => {
    const hit = () => {
      playChime(PENTATONIC_HZ[i], 0.09, 1.15);
      if (spReadout) spReadout.textContent = `Ray ${String(i + 1).padStart(2, '0')} · ${NOTE_NAMES[i]} · ${PENTATONIC_HZ[i].toFixed(0)} Hz`;
      // Ripple outward across neighboring rays
      [-2, -1, 0, 1, 2].forEach((offset) => {
        const idx = (i + offset + 12) % 12;
        const target = interactiveRays[idx];
        setTimeout(() => {
          target.classList.add('hit');
          setTimeout(() => target.classList.remove('hit'), 260);
        }, Math.abs(offset) * 55);
      });
    };
    ray.addEventListener('click', hit);
    ray.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse' && soundOn) hit();
    });
  });

  // ---------- ACT 1: Dot-Matrix Perspective Stage Canvas ----------
  const canvas = document.getElementById('stageCanvas');
  const heroSection = canvas?.closest('.hero');
  let pointerX = 0.5;
  let pointerY = 0.4;
  if (canvas && !prefersReduced) {
    const ctx = canvas.getContext('2d');
    let w = 0;
    let h = 0;
    let t = 0;
    let raf = 0;
    let heroVisible = true;
    const stopCanvas = () => {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };
    const startCanvas = () => {
      if (!raf && heroVisible && !document.hidden) raf = requestAnimationFrame(draw);
    };
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const draw = () => {
      raf = 0;
      if (!heroVisible || document.hidden) return;
      t += soundOn ? 0.022 : 0.012;
      ctx.clearRect(0, 0, w, h);
      const accent = activeAccentHex || '#24FB5D';

      // Batched architectural dot matrix matching Sonix app backdrop
      const gap = w < 720 ? 34 : 28;
      ctx.fillStyle = 'rgba(232, 250, 239, 0.11)';
      for (let y = gap * 0.5; y < h * 0.92; y += gap) {
        for (let x = gap * 0.5; x < w; x += gap) {
          const dx = x - pointerX * w;
          const dy = y - pointerY * h;
          const dist = Math.hypot(dx, dy);
          const boost = dist < 190 ? (1 - dist / 190) * 1.4 : 0;
          const r = 1.05 + boost;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 3 calm harmonic ribbons reacting gently to sound toggle
      const ampMult = soundOn ? 1.65 : 1.0;
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath();
        const baseY = h * (0.50 + i * 0.11);
        for (let x = 0; x <= w; x += 26) {
          const y = baseY + Math.sin(x * 0.0042 + t * (1.1 + i * 0.35) + i * 1.5) * (22 + i * 8) * ampMult;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.globalAlpha = 0.13 - i * 0.028;
        ctx.strokeStyle = accent;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };
    resize();
    startCanvas();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', (e) => {
      pointerX = e.clientX / Math.max(1, window.innerWidth);
      pointerY = e.clientY / Math.max(1, window.innerHeight);
    }, { passive: true });
    if ('IntersectionObserver' in window && heroSection) {
      new IntersectionObserver((entries) => {
        heroVisible = Boolean(entries[0]?.isIntersecting);
        if (heroVisible) startCanvas();
        else stopCanvas();
      }, { threshold: 0.02 }).observe(heroSection);
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopCanvas();
      else startCanvas();
    });
  }

  // ---------- 3D Phone Tilt Parallax + Magnetic Buttons + Spotlight Cards ----------
  const phoneFrame = document.getElementById('phoneFrame');
  const heroWrap = document.getElementById('heroDeviceWrap');
  if (phoneFrame && heroWrap && !prefersReduced) {
    heroWrap.addEventListener('pointermove', (e) => {
      const r = heroWrap.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
      phoneFrame.style.transform = `rotateY(${(nx * 9).toFixed(2)}deg) rotateX(${(-ny * 6).toFixed(2)}deg)`;
    });
    heroWrap.addEventListener('pointerleave', () => {
      phoneFrame.style.transform = 'rotateY(0deg) rotateX(0deg)';
    });
  }

  document.querySelectorAll('.magnetic').forEach((btn) => {
    if (prefersReduced) return;
    btn.addEventListener('pointermove', (e) => {
      const r = btn.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width * 0.5)) * 0.16;
      const dy = (e.clientY - (r.top + r.height * 0.5)) * 0.22;
      btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
    });
    btn.addEventListener('pointerleave', () => {
      btn.style.transform = '';
    });
  });

  document.querySelectorAll('.spotlight-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
      card.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
    });
  });

  // ---------- Interactive 3-Mode Top Songs Showcase inside Phone ----------
  const showcaseEl = document.getElementById('phoneShowcase');
  const cardsContainer = document.getElementById('phoneCards');
  const phModeBtn = document.getElementById('phModeBtn');
  const phModeLabel = document.getElementById('phModeLabel');
  const phModeIcon = document.querySelector('#phModeIcon use');
  const phCapTitle = document.getElementById('phCapTitle');
  const phCapArtist = document.getElementById('phCapArtist');
  const mpTitle = document.getElementById('mpTitle');
  const mpSub = document.getElementById('mpSub');
  const mpArt = document.getElementById('mpArt');
  const mpBars = document.getElementById('mpBars');
  const mpPlayBtn = document.getElementById('mpPlayBtn');
  const phProgressFill = document.getElementById('phProgressFill');

  const MODES = ['orbit', 'arc', 'big'];
  const MODE_META = {
    orbit: { label: 'Orbit', icon: '#ic-orbit' },
    arc: { label: 'Arc', icon: '#ic-arc' },
    big: { label: 'Big', icon: '#ic-cards' }
  };
  let modeIdx = 0;
  let orbitAngle = 0;
  let orbitVel = 0;
  let isDragging = false;
  let didDrag = false;
  let dragStartX = 0;
  let lastDragX = 0;
  let activeTrackIdx = 0;
  let previewPlaying = true;
  let previewProgress = 38;
  const count = DEMO_TRACKS.length;
  const stepRad = (Math.PI * 2) / count;

  const phCards = DEMO_TRACKS.map((tr, i) => {
    const d = document.createElement('div');
    d.className = 'ph-card';
    d.style.background = `linear-gradient(155deg, ${tr.c1}, ${tr.c2})`;
    const tag = document.createElement('span');
    tag.className = 'ph-c-tag';
    tag.textContent = tr.tag;
    const ttl = document.createElement('span');
    ttl.className = 'ph-c-title';
    ttl.textContent = tr.title;
    d.append(tag, ttl);
    d.addEventListener('click', () => {
      if (didDrag) return;
      const target = -i * stepRad;
      const twoPi = Math.PI * 2;
      let delta = (target - orbitAngle) % twoPi;
      if (delta > Math.PI) delta -= twoPi;
      if (delta < -Math.PI) delta += twoPi;
      orbitAngle += delta;
      orbitVel = 0;
      activeTrackIdx = i;
      updatePreviewTrack();
      layoutPhoneCards();
      if (soundOn) playChime(PENTATONIC_HZ[i % PENTATONIC_HZ.length], 0.05, 0.55);
    });
    cardsContainer?.appendChild(d);
    return d;
  });

  function updatePreviewTrack() {
    const tr = DEMO_TRACKS[activeTrackIdx];
    if (!tr) return;
    if (phCapTitle) phCapTitle.textContent = tr.title;
    if (phCapArtist) phCapArtist.textContent = `${tr.artist} · Drag to spin`;
    if (mpTitle) mpTitle.textContent = tr.title;
    if (mpArt) mpArt.style.background = `linear-gradient(140deg, ${tr.c1}, var(--accent))`;
  }

  function layoutPhoneCards() {
    const mode = MODES[modeIdx];
    if (showcaseEl) showcaseEl.dataset.mode = mode;
    const front = (((-Math.round(orbitAngle / stepRad)) % count) + count) % count;
    if (front !== activeTrackIdx) {
      activeTrackIdx = front;
      updatePreviewTrack();
    }

    phCards.forEach((card, i) => {
      card.classList.toggle('front', i === front);
      card.classList.toggle('big-mode', mode === 'big');

      if (mode === 'orbit') {
        const theta = i * stepRad + orbitAngle;
        const sinT = Math.sin(theta);
        const cosT = Math.cos(theta);
        const depth = (cosT + 1) * 0.5;
        const x = sinT * 98;
        const y = cosT * 26 - 6;
        const sc = 0.56 + depth * 0.50;
        card.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${sc.toFixed(3)})`;
        card.style.opacity = (0.48 + depth * 0.52).toFixed(2);
        card.style.zIndex = String(Math.round(depth * 20));
      } else if (mode === 'arc') {
        let rel = i - front;
        if (rel > count / 2) rel -= count;
        if (rel < -count / 2) rel += count;
        const norm = Math.max(-2.6, Math.min(2.6, rel));
        const x = norm * 48;
        const y = Math.abs(norm) * Math.abs(norm) * 8 - 4;
        const rot = norm * 12;
        const sc = Math.max(0.72, 1.04 - Math.abs(norm) * 0.11);
        card.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${rot.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
        card.style.opacity = Math.abs(norm) > 2.2 ? '0.2' : '1';
        card.style.zIndex = String(20 - Math.round(Math.abs(norm) * 4));
      } else {
        // Big editorial card pager
        let rel = i - front;
        if (rel > count / 2) rel -= count;
        if (rel < -count / 2) rel += count;
        const x = rel * 212;
        const sc = i === front ? 1 : 0.88;
        card.style.transform = `translate(${x.toFixed(1)}px, 0px) scale(${sc})`;
        card.style.opacity = Math.abs(rel) > 1 ? '0' : (i === front ? '1' : '0.42');
        card.style.zIndex = i === front ? '20' : '10';
      }
    });
  }

  // Momentum drag spin on showcase (razor-sharp 1:1 tracking while dragging)
  const endShowcaseDrag = () => {
    if (!isDragging) return;
    isDragging = false;
    showcaseEl?.classList.remove('is-dragging');
    if (didDrag && !prefersReduced) {
      const coast = () => {
        if (isDragging) return;
        if (Math.abs(orbitVel) < 0.002) {
          orbitAngle = Math.round(orbitAngle / stepRad) * stepRad;
          layoutPhoneCards();
          return;
        }
        orbitAngle += orbitVel;
        orbitVel *= 0.92;
        layoutPhoneCards();
        requestAnimationFrame(coast);
      };
      requestAnimationFrame(coast);
    }
    setTimeout(() => { didDrag = false; }, 0);
  };
  showcaseEl?.addEventListener('pointerdown', (e) => {
    isDragging = true;
    didDrag = false;
    dragStartX = e.clientX;
    lastDragX = e.clientX;
    orbitVel = 0;
    showcaseEl.classList.add('is-dragging');
  });
  window.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - lastDragX;
    if (Math.abs(e.clientX - dragStartX) > 6) didDrag = true;
    lastDragX = e.clientX;
    orbitAngle += dx * 0.011;
    orbitVel = dx * 0.011;
    layoutPhoneCards();
  });
  window.addEventListener('pointerup', endShowcaseDrag);
  window.addEventListener('pointercancel', endShowcaseDrag);

  phModeBtn?.addEventListener('click', () => {
    modeIdx = (modeIdx + 1) % MODES.length;
    const m = MODE_META[MODES[modeIdx]];
    if (phModeLabel) phModeLabel.textContent = m.label;
    if (phModeIcon) phModeIcon.setAttribute('href', m.icon);
    layoutPhoneCards();
    showToast(`Showcase mode: ${m.label}`);
  });

  document.getElementById('phoneSmartMix')?.addEventListener('click', (e) => {
    const btn = e.currentTarget;
    btn.classList.add('active');
    const txt = document.getElementById('smartMixText');
    if (txt) txt.textContent = 'Vibe Radio';
    if (mpSub) mpSub.textContent = 'Vibe Radio · Mixed for you';
    activeTrackIdx = (activeTrackIdx + 1) % count;
    orbitAngle = -activeTrackIdx * stepRad;
    previewPlaying = true;
    syncPreviewPlayState();
    updatePreviewTrack();
    layoutPhoneCards();
    if (soundOn) playChime(523.25, 0.08, 0.9);
    showToast('Smart Mix shuffled a fresh vibe queue');
  });

  document.querySelectorAll('[data-ph-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-ph-filter]').forEach((b) => b.classList.toggle('active', b === btn));
    });
  });

  document.getElementById('phPlayAll')?.addEventListener('click', () => {
    previewPlaying = true;
    syncPreviewPlayState();
    activeTrackIdx = Math.floor(Math.random() * count);
    orbitAngle = -activeTrackIdx * stepRad;
    updatePreviewTrack();
    layoutPhoneCards();
  });

  function syncPreviewPlayState() {
    mpBars?.classList.toggle('playing', previewPlaying);
    const ico = mpPlayBtn?.querySelector('use');
    if (ico) ico.setAttribute('href', previewPlaying ? '#ic-pause' : '#ic-play');
  }
  mpPlayBtn?.addEventListener('click', () => {
    previewPlaying = !previewPlaying;
    syncPreviewPlayState();
  });
  setInterval(() => {
    if (!previewPlaying || prefersReduced) return;
    previewProgress = previewProgress >= 99 ? 4 : previewProgress + 0.7;
    if (phProgressFill) phProgressFill.style.width = `${previewProgress}%`;
  }, 350);
  syncPreviewPlayState();
  updatePreviewTrack();
  layoutPhoneCards();

  // ---------- Dynamic 8-Accent Theme Switcher (Website + Day Band + Phone together!) ----------
  function hexToRgba(hex, alpha) {
    const clean = hex.replace('#', '');
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  function hexToDayInk(hex) {
    const clean = hex.replace('#', '');
    const r = Math.round(parseInt(clean.slice(0, 2), 16) * 0.44);
    const g = Math.round(parseInt(clean.slice(2, 4), 16) * 0.44);
    const b = Math.round(parseInt(clean.slice(4, 6), 16) * 0.44);
    return `rgb(${r}, ${g}, ${b})`;
  }
  document.querySelectorAll('[data-accent]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const col = btn.dataset.accent;
      if (!col) return;
      activeAccentHex = col;
      const root = document.documentElement.style;
      root.setProperty('--accent', col);
      root.setProperty('--accent-dim', hexToRgba(col, 0.14));
      root.setProperty('--accent-faint', hexToRgba(col, 0.06));
      root.setProperty('--accent-edge', hexToRgba(col, 0.36));
      root.setProperty('--accent-day', col.toUpperCase() === '#E8F0EC' ? '#203128' : hexToDayInk(col));
      document.querySelectorAll('[data-accent]').forEach((b) => b.classList.toggle('active', b === btn));
      if (soundOn) playChime(659.25, 0.05, 0.45);
      showToast(`Theme accent: ${btn.title || col}`);
    });
  });

  // ---------- ACT 2B: Story Step Switching + Chunk Animation + Lyric Auto-Cycle ----------
  const storySteps = Array.from(document.querySelectorAll('.story-step'));
  const stagePanels = Array.from(document.querySelectorAll('.stage-panel'));
  const chunkItems = Array.from(document.querySelectorAll('#chunkGrid i'));
  const speedCounter = document.getElementById('speedCounter');
  const lyricLines = Array.from(document.querySelectorAll('#lyricDemo p'));
  let activeStep = 0;

  function setStoryStep(idx) {
    if (idx === activeStep && stagePanels[idx]?.classList.contains('is-active')) return;
    activeStep = idx;
    storySteps.forEach((s, i) => s.classList.toggle('is-active', i === idx));
    stagePanels.forEach((p, i) => p.classList.toggle('is-active', i === idx));
  }
  storySteps.forEach((s, i) => s.addEventListener('click', () => setStoryStep(i)));

  // Animate download chunks + speed readout smoothly
  let chunkTick = 0;
  setInterval(() => {
    if (activeStep !== 1) return;
    chunkTick = (chunkTick + 1) % 30;
    chunkItems.forEach((c, i) => {
      c.classList.toggle('filled', i < Math.min(24, chunkTick));
    });
    if (speedCounter) {
      const spd = (8.4 + Math.sin(chunkTick * 0.55) * 3.1 + 1.2).toFixed(1);
      speedCounter.textContent = spd;
    }
  }, 190);

  // Synced lyric lines demo
  let lyricIdx = 1;
  setInterval(() => {
    if (activeStep !== 2) return;
    lyricIdx = (lyricIdx + 1) % lyricLines.length;
    lyricLines.forEach((p, i) => p.classList.toggle('active', i === lyricIdx));
  }, 1850);

  // ---------- Scroll-Linked Effects (Nav, Progress rail, Marquee, Story, Polarity, Counters, Curve Dot) ----------
  const siteNav = document.getElementById('siteNav');
  const polaritySection = document.getElementById('polaritySection');
  const curvePath = document.getElementById('curvePath');
  const curveDot = document.getElementById('curveDot');
  const curveDotGlow = document.getElementById('curveDotGlow');
  const curveLen = curvePath && typeof curvePath.getTotalLength === 'function' ? curvePath.getTotalLength() : 320;
  let curveRaf = 0;
  let curvePlayed = false;
  let countersPlayed = false;
  let scrollQueued = false;

  if (curvePath) {
    curvePath.style.strokeDasharray = String(curveLen);
    curvePath.style.strokeDashoffset = prefersReduced ? '0' : String(curveLen);
    if (prefersReduced && curveDot && curveDotGlow) {
      curveDot.setAttribute('cx', '276');
      curveDot.setAttribute('cy', '24');
      curveDotGlow.setAttribute('cx', '276');
      curveDotGlow.setAttribute('cy', '24');
    }
  }

  function playCurveAnimation() {
    if (!curvePath) return;
    if (curveRaf) cancelAnimationFrame(curveRaf);
    if (prefersReduced) {
      curvePath.style.strokeDashoffset = '0';
      return;
    }
    const dur = 1280;
    const start = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - start) / dur);
      // Matches cubic-bezier(0.16, 1, 0.3, 1) expo-out attack
      const eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
      const dist = curveLen * eased;
      curvePath.style.strokeDashoffset = String(Math.max(0, curveLen - dist));
      if (typeof curvePath.getPointAtLength === 'function' && curveDot && curveDotGlow) {
        const pt = curvePath.getPointAtLength(dist);
        const cx = pt.x.toFixed(1);
        const cy = pt.y.toFixed(1);
        curveDot.setAttribute('cx', cx);
        curveDot.setAttribute('cy', cy);
        curveDotGlow.setAttribute('cx', cx);
        curveDotGlow.setAttribute('cy', cy);
      }
      if (p < 1) curveRaf = requestAnimationFrame(step);
      else curveRaf = 0;
    };
    curveRaf = requestAnimationFrame(step);
  }

  function playCounters() {
    if (countersPlayed) return;
    countersPlayed = true;
    document.querySelectorAll('[data-count]').forEach((node) => {
      const target = parseInt(node.dataset.count || '0', 10);
      const start = performance.now();
      const dur = 820;
      const tick = (now) => {
        const p = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - p, 4);
        const val = Math.round(target * eased);
        node.textContent = String(val).padStart(2, '0');
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  function updateScroll() {
    scrollQueued = false;
    siteNav?.classList.toggle('scrolled', window.scrollY > 24);
    const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const prog = Math.max(0, Math.min(1, window.scrollY / maxS));
    document.documentElement.style.setProperty('--scroll-p', prog.toFixed(4));
    const mShift = -((window.scrollY * 0.24) % 520);
    document.documentElement.style.setProperty('--marquee-x', `${mShift.toFixed(1)}px`);

    // Auto-select active story step on scroll
    let bestIdx = activeStep;
    let bestDist = Infinity;
    storySteps.forEach((s, i) => {
      const r = s.getBoundingClientRect();
      const center = r.top + r.height * 0.5;
      const dist = Math.abs(center - window.innerHeight * 0.45);
      if (r.bottom > 80 && r.top < window.innerHeight * 0.85 && dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    });
    if (bestIdx !== activeStep) setStoryStep(bestIdx);

    // Night-to-Day polarity flip
    if (polaritySection) {
      const r = polaritySection.getBoundingClientRect();
      const inDay = r.top < window.innerHeight * 0.58 && r.bottom > window.innerHeight * 0.25;
      polaritySection.dataset.mode = inDay ? 'day' : 'night';
      if (r.top < window.innerHeight * 0.8) playCounters();
    }

    // Play curve stroke draw + travelling dot once visible
    if (curvePath && !curvePlayed) {
      const r = curvePath.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.9) {
        curvePlayed = true;
        playCurveAnimation();
      }
    }
  }
  window.addEventListener('scroll', () => {
    if (!scrollQueued) {
      scrollQueued = true;
      requestAnimationFrame(updateScroll);
    }
  }, { passive: true });
  updateScroll();

  document.getElementById('curveReplayBtn')?.addEventListener('click', () => {
    curvePlayed = true;
    playCurveAnimation();
  });

  // Reveal observer
  const reveals = document.querySelectorAll('.reveal-up');
  if ('IntersectionObserver' in window && !prefersReduced) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('in'));
  }

  // ---------- ACT 5: Live Peak Design Lyric Quote Card Studio + Real PNG Export ----------
  const quoteInput = document.getElementById('quoteInput');
  const qcpText = document.getElementById('qcpText');
  function syncQuote(val) {
    const txt = (val || '').trim() || 'Music hits harder when nothing interrupts it.';
    if (qcpText) qcpText.textContent = txt;
  }
  quoteInput?.addEventListener('input', (e) => syncQuote(e.target.value));
  document.querySelectorAll('[data-quote]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-quote]').forEach((b) => b.classList.toggle('active', b === btn));
      if (quoteInput) quoteInput.value = btn.dataset.quote || '';
      syncQuote(btn.dataset.quote);
    });
  });

  document.getElementById('exportCardBtn')?.addEventListener('click', () => {
    const c = document.createElement('canvas');
    c.width = 1080;
    c.height = 1080;
    const ctx = c.getContext('2d');
    const bg = ctx.createLinearGradient(0, 0, 1080, 1080);
    bg.addColorStop(0, '#0a1810');
    bg.addColorStop(0.6, '#040906');
    bg.addColorStop(1, '#020503');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1080, 1080);

    const drawRoundedRect = (x, y, w, h, r) => {
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(x, y, w, h, r);
        return;
      }
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    };

    ctx.strokeStyle = activeAccentHex;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 4;
    ctx.beginPath();
    drawRoundedRect(48, 48, 984, 984, 64);
    ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.fillStyle = activeAccentHex;
    ctx.beginPath();
    drawRoundedRect(112, 132, 92, 10, 5);
    ctx.fill();
    ctx.font = '700 28px monospace';
    ctx.fillText('SONIX · LYRICS', 228, 146);

    // Wrap quote cleanly
    ctx.fillStyle = '#F5FBF6';
    ctx.font = '700 58px sans-serif';
    const words = (quoteInput?.value || 'Music hits harder when nothing interrupts it.').split(/\s+/);
    const lines = [];
    let line = '';
    words.forEach((wd) => {
      const test = line ? `${line} ${wd}` : wd;
      if (ctx.measureText(test).width > 820) {
        if (line) lines.push(line);
        line = wd;
      } else line = test;
    });
    if (line) lines.push(line);
    const startY = 540 - (lines.length - 1) * 38;
    lines.slice(0, 6).forEach((ln, i) => ctx.fillText(ln, 112, startY + i * 76));

    ctx.fillStyle = '#F5FBF6';
    ctx.font = '700 34px sans-serif';
    ctx.fillText('Sonix Studio Session', 112, 916);
    ctx.fillStyle = '#98ACA0';
    ctx.font = '400 26px monospace';
    ctx.fillText('v2.1.1 · Generated live', 112, 960);

    // Draw mini R2 Harmonic Sunburst mark
    const cx = 918;
    const cy = 930;
    for (let i = 0; i < 12; i += 1) {
      const rad = ((i * 30 - 90) * Math.PI) / 180;
      const len = 34 * RAY_RATIOS[i];
      ctx.strokeStyle = i % 2 === 0 ? '#F5FBF6' : activeAccentHex;
      ctx.lineWidth = i % 2 === 0 ? 7 : 5.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx + 15 * Math.cos(rad), cy + 15 * Math.sin(rad));
      ctx.lineTo(cx + (15 + len) * Math.cos(rad), cy + (15 + len) * Math.sin(rad));
      ctx.stroke();
    }

    const link = document.createElement('a');
    link.download = 'sonix-lyric-card.png';
    link.href = c.toDataURL('image/png');
    link.click();
    showToast('Downloaded 1080×1080 lyric card PNG');
  });

  // ---------- Mobile Drawer, Modal & Clipboard ----------
  const burgerBtn = document.getElementById('burgerBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  burgerBtn?.addEventListener('click', () => {
    const open = mobileDrawer?.classList.toggle('open');
    burgerBtn.setAttribute('aria-expanded', String(Boolean(open)));
  });
  mobileDrawer?.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      mobileDrawer.classList.remove('open');
      burgerBtn?.setAttribute('aria-expanded', 'false');
    });
  });

  const modal = document.getElementById('installModal');
  document.querySelectorAll('[data-open-install]').forEach((btn) => btn.addEventListener('click', () => modal?.classList.add('open')));
  document.getElementById('closeModalBtn')?.addEventListener('click', () => modal?.classList.remove('open'));
  modal?.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('open'); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') modal?.classList.remove('open'); });

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy || '');
        showToast('Copied to clipboard');
      } catch {
        showToast('Copy unavailable on this browser');
      }
    });
  });

  // ---------- Live GitHub Release Sync ----------
  function applyRelease(info) {
    document.querySelectorAll('[data-rel-tag]').forEach((el) => { el.textContent = info.tag; });
    document.querySelectorAll('[data-rel-size]').forEach((el) => { el.textContent = info.sizeMb; });
    document.querySelectorAll('[data-rel-dl]').forEach((el) => {
      el.textContent = info.downloads > 0 ? `${info.downloads} downloads` : 'Direct GitHub CDN';
    });
    document.querySelectorAll('[data-rel-apk]').forEach((el) => { el.href = info.apkUrl; });
    document.querySelectorAll('[data-rel-page]').forEach((el) => { el.href = info.releaseUrl; });
  }
  applyRelease(FALLBACK_RELEASE);

  if (navigator.onLine) {
    fetch(`https://api.github.com/repos/${GH_REPO}/releases/latest`, { headers: { Accept: 'application/vnd.github+json' } })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data || !data.tag_name) return;
        const apk = (data.assets || []).find((a) => /\.apk$/i.test(a.name || ''));
        applyRelease({
          tag: data.tag_name,
          sizeMb: apk ? `${(apk.size / (1024 * 1024)).toFixed(1)} MB` : FALLBACK_RELEASE.sizeMb,
          downloads: apk ? apk.download_count : FALLBACK_RELEASE.downloads,
          apkUrl: apk ? apk.browser_download_url : FALLBACK_RELEASE.apkUrl,
          releaseUrl: data.html_url || FALLBACK_RELEASE.releaseUrl
        });
      })
      .catch(() => { /* Keep verified fallback */ });
  }
})();
