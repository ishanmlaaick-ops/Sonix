(() => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const GH_REPO = 'ishanmlaaick-ops/Sonix';
  const FALLBACK_RELEASE = {
    tag: 'v2.0.0',
    sizeMb: '23.0 MB',
    downloads: 0,
    apkUrl: 'https://github.com/ishanmlaaick-ops/Sonix/releases/download/v2.0.0/Sonix.apk',
    releaseUrl: 'https://github.com/ishanmlaaick-ops/Sonix/releases/tag/v2.0.0',
    published: 'Dec 31, 2026'
  };

  // Original sample catalog for the interactive demo player & search lab
  const TRACKS = [
    { id: 0, title: 'Midnight Glass', artist: 'Aria Sen', word: 'GLASS', genre: 'Chill', source: 'JioSaavn', duration: 214, kbps: '320 kbps' },
    { id: 1, title: 'Mint Horizon', artist: 'Kabir Rao', word: 'FLOW', genre: 'Electronic', source: 'Audius', duration: 198, kbps: '320 kbps' },
    { id: 2, title: 'Quiet Frequency', artist: 'Meera Das', word: 'PULSE', genre: 'Lo-Fi', source: 'Jamendo', duration: 242, kbps: '192 kbps' },
    { id: 3, title: 'Velvet Static', artist: 'Dev Malhotra', word: 'ECHO', genre: 'Indie', source: 'NewPipe', duration: 186, kbps: '320 kbps' }
  ];

  const DISCOVERY_ITEMS = [
    { title: 'Midnight Glass', sub: 'Aria Sen • 3:34', genre: 'Chill', source: 'JioSaavn' },
    { title: 'Mint Horizon', sub: 'Kabir Rao • 3:18', genre: 'Electronic', source: 'Audius' },
    { title: 'Quiet Frequency', sub: 'Meera Das • 4:02', genre: 'Lo-Fi', source: 'Jamendo' },
    { title: 'Monsoon Signal', sub: 'Rohan Iyer • 3:45', genre: 'Indie', source: 'NewPipe' },
    { title: 'Late Night Ghazals', sub: 'Curated Archive • Live', genre: 'Poetry', source: 'Archive' },
    { title: 'Emerald FM Radio', sub: 'Worldwide Stream • 24/7', genre: 'Radio', source: 'RadioBrowser' },
    { title: 'Glass Rain Study', sub: 'Tanya Bose • 2:56', genre: 'Lo-Fi', source: 'Piped' },
    { title: 'Neon Transit', sub: 'Vikram Nair • 3:29', genre: 'Electronic', source: 'Deezer' },
    { title: 'Local FLAC Vault', sub: 'Device Storage • Offline', genre: 'Offline', source: 'Room DB' }
  ];

  // ---------- Toast ----------
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  // ---------- Mobile drawer ----------
  const burgerBtn = document.getElementById('burgerBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  if (burgerBtn && mobileDrawer) {
    burgerBtn.addEventListener('click', () => {
      const open = mobileDrawer.classList.toggle('open');
      burgerBtn.setAttribute('aria-expanded', String(open));
    });
    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileDrawer.classList.remove('open');
        burgerBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // ---------- Ambient reactive canvas ----------
  const canvas = document.getElementById('ambientCanvas');
  if (canvas && !prefersReduced) {
    const ctx = canvas.getContext('2d');
    let w = 0;
    let h = 0;
    let tick = 0;
    let rafId = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const draw = () => {
      tick += 0.012;
      ctx.clearRect(0, 0, w, h);
      const activeHex = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#24FB5D';
      // Soft diagonal soundwave ribbons tinted dynamically by active accent
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath();
        const baseY = h * (0.46 + i * 0.11);
        for (let x = 0; x <= w; x += 28) {
          const y = baseY + Math.sin(x * 0.0045 + tick * (1.2 + i * 0.35) + i * 1.4) * (26 + i * 10);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.globalAlpha = 0.11 - i * 0.025;
        ctx.strokeStyle = activeHex;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(draw);
    };
    resize();
    draw();
    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) cancelAnimationFrame(rafId);
      else rafId = requestAnimationFrame(draw);
    });
  }

  // ---------- 3D Coverflow Player Deck ----------
  const deckStage = document.getElementById('deckStage');
  const cards = Array.from(document.querySelectorAll('.glass-card-3d'));
  const watermark = document.getElementById('deckWatermark');
  let activeIdx = 0;
  let isPlaying = true;
  let progressPct = 36;
  const likedSet = new Set([0]);

  function fmtTime(sec) {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  function updateDeck() {
    const total = cards.length;
    cards.forEach((card, i) => {
      const diff = (i - activeIdx + total) % total;
      let pos = 'back';
      if (diff === 0) pos = 'center';
      else if (diff === 1) pos = 'right';
      else if (diff === total - 1) pos = 'left';
      card.dataset.pos = pos;
      card.setAttribute('aria-hidden', pos === 'back' ? 'true' : 'false');
      const artFrame = card.querySelector('.art-frame');
      if (artFrame) artFrame.classList.toggle('is-playing', pos === 'center' && isPlaying);
      const fill = card.querySelector('.scrubber-fill');
      const elapsed = card.querySelector('[data-elapsed]');
      const t = TRACKS[i];
      if (fill) fill.style.width = `${pos === 'center' ? progressPct : 28}%`;
      if (elapsed && t) elapsed.textContent = fmtTime(pos === 'center' ? (t.duration * progressPct) / 100 : t.duration * 0.28);
      const playIcon = card.querySelector('.play-btn use');
      if (playIcon) playIcon.setAttribute('href', pos === 'center' && isPlaying ? '#ic-pause' : '#ic-play');
      const likeBtn = card.querySelector('.like-btn');
      if (likeBtn) likeBtn.classList.toggle('liked', likedSet.has(i));
    });
    if (watermark && TRACKS[activeIdx]) {
      watermark.textContent = TRACKS[activeIdx].word;
    }
  }

  cards.forEach((card, i) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
      card.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
    });
    card.addEventListener('click', (e) => {
      if (e.target.closest('button') || e.target.closest('.scrubber-track')) return;
      if (activeIdx !== i) {
        activeIdx = i;
        progressPct = 18;
        updateDeck();
      }
    });
    card.querySelector('.play-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (activeIdx !== i) activeIdx = i;
      isPlaying = !isPlaying;
      updateDeck();
    });
    card.querySelector('[data-prev]')?.addEventListener('click', (e) => {
      e.stopPropagation();
      activeIdx = (activeIdx - 1 + cards.length) % cards.length;
      progressPct = 14;
      updateDeck();
    });
    card.querySelector('[data-next]')?.addEventListener('click', (e) => {
      e.stopPropagation();
      activeIdx = (activeIdx + 1) % cards.length;
      progressPct = 14;
      updateDeck();
    });
    card.querySelector('.like-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (likedSet.has(i)) {
        likedSet.delete(i);
        showToast(`Removed ${TRACKS[i].title} from Favorites`);
      } else {
        likedSet.add(i);
        showToast(`Saved ${TRACKS[i].title} to Favorites`);
      }
      updateDeck();
    });
    card.querySelector('.scrubber-track')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const r = e.currentTarget.getBoundingClientRect();
      progressPct = Math.max(2, Math.min(99, ((e.clientX - r.left) / r.width) * 100));
      updateDeck();
    });
  });

  // Keyboard navigation + touch swipe
  const deckViewport = document.querySelector('.deck-viewport');
  if (deckViewport) {
    let startX = 0;
    deckViewport.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
    deckViewport.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 48) {
        activeIdx = dx < 0 ? (activeIdx + 1) % cards.length : (activeIdx - 1 + cards.length) % cards.length;
        progressPct = 16;
        updateDeck();
      }
    }, { passive: true });
  }
  document.addEventListener('keydown', (e) => {
    if (document.activeElement?.tagName === 'INPUT') return;
    if (e.key === 'ArrowRight') {
      activeIdx = (activeIdx + 1) % cards.length;
      updateDeck();
    } else if (e.key === 'ArrowLeft') {
      activeIdx = (activeIdx - 1 + cards.length) % cards.length;
      updateDeck();
    }
  });

  // Skin switcher
  document.querySelectorAll('[data-skin-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const skin = btn.dataset.skinBtn;
      if (deckStage) deckStage.dataset.skin = skin;
      document.querySelectorAll('[data-skin-btn]').forEach((b) => b.classList.toggle('active', b === btn));
      showToast(`Previewing skin: ${btn.textContent.trim()}`);
    });
  });

  // Gentle live progress tick
  if (!prefersReduced) {
    setInterval(() => {
      if (!isPlaying) return;
      progressPct = progressPct >= 99 ? 0 : progressPct + 0.45;
      updateDeck();
    }, 500);
  }
  updateDeck();

  // ---------- Scroll-linked Motion (rail + orbital arc + night/day polarity) ----------
  const arcRing = document.getElementById('arcRing');
  const polarityBand = document.getElementById('polarityBand');
  let scrollQueued = false;
  function applyScrollEffects() {
    scrollQueued = false;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const p = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    document.documentElement.style.setProperty('--scroll-p', p.toFixed(4));

    if (arcRing && !prefersReduced) {
      const r = arcRing.getBoundingClientRect();
      const progress = Math.max(-1, Math.min(1, (window.innerHeight * 0.5 - (r.top + r.height * 0.5)) / window.innerHeight));
      arcRing.style.setProperty('--arc-shift', `${(progress * 18).toFixed(2)}deg`);
    }

    if (polarityBand) {
      const r = polarityBand.getBoundingClientRect();
      const inDayZone = r.top < window.innerHeight * 0.65 && r.bottom > window.innerHeight * 0.2;
      polarityBand.dataset.mode = inDayZone ? 'day' : 'night';
    }
  }
  window.addEventListener('scroll', () => {
    if (!scrollQueued) {
      scrollQueued = true;
      requestAnimationFrame(applyScrollEffects);
    }
  }, { passive: true });
  applyScrollEffects();

  // Reveal observer
  const reveals = document.querySelectorAll('.reveal');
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

  // ---------- Interactive Discovery Search Lab ----------
  const searchInput = document.getElementById('labSearch');
  const searchChip = document.getElementById('searchChip');
  const resultsGrid = document.getElementById('resultsGrid');
  let activeGenre = 'All';

  function renderResults() {
    if (!resultsGrid) return;
    const q = (searchInput?.value || '').trim().toLowerCase();
    if (searchChip) searchChip.textContent = q ? q.toUpperCase().slice(0, 12) : activeGenre.toUpperCase();
    const filtered = DISCOVERY_ITEMS.filter((item) => {
      const matchGenre = activeGenre === 'All' || item.genre === activeGenre;
      const matchQuery = !q || `${item.title} ${item.sub} ${item.genre} ${item.source}`.toLowerCase().includes(q);
      return matchGenre && matchQuery;
    });
    resultsGrid.replaceChildren();
    if (!filtered.length) {
      const empty = document.createElement('div');
      empty.className = 'result-tile';
      empty.style.gridColumn = '1 / -1';
      empty.style.justifyContent = 'center';
      const msg = document.createElement('span');
      msg.textContent = 'No sample matches found. Try "Lo-Fi", "JioSaavn", or "Offline".';
      empty.appendChild(msg);
      resultsGrid.appendChild(empty);
      return;
    }
    filtered.forEach((item) => {
      const tile = document.createElement('div');
      tile.className = 'result-tile';
      const info = document.createElement('div');
      const strong = document.createElement('strong');
      strong.textContent = item.title;
      const sub = document.createElement('span');
      sub.textContent = item.sub;
      info.append(strong, sub);
      const tag = document.createElement('span');
      tag.className = 'source-tag';
      tag.textContent = item.source;
      tile.append(info, tag);
      resultsGrid.appendChild(tile);
    });
  }

  searchInput?.addEventListener('input', renderResults);
  document.querySelectorAll('[data-genre]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeGenre = btn.dataset.genre;
      document.querySelectorAll('[data-genre]').forEach((b) => b.classList.toggle('active', b === btn));
      renderResults();
    });
  });
  renderResults();

  // ---------- Quality selector ----------
  const qualitySpec = document.getElementById('qualitySpec');
  document.querySelectorAll('[data-quality]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-quality]').forEach((b) => b.classList.toggle('active', b === btn));
      if (qualitySpec) qualitySpec.textContent = btn.dataset.quality;
      showToast(`Audio target set to ${btn.dataset.quality}`);
    });
  });

  // ---------- Install Guide Modal & Copy Actions ----------
  const modal = document.getElementById('installModal');
  const openModalBtns = document.querySelectorAll('[data-open-install]');
  const closeModalBtn = document.getElementById('closeModalBtn');
  openModalBtns.forEach((btn) => btn.addEventListener('click', () => modal?.classList.add('open')));
  closeModalBtn?.addEventListener('click', () => modal?.classList.remove('open'));
  modal?.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('open'); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') modal?.classList.remove('open'); });

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const val = btn.dataset.copy || '';
      try {
        await navigator.clipboard.writeText(val);
        showToast('Copied to clipboard');
      } catch {
        showToast('Copy unavailable on this browser');
      }
    });
  });

  // ---------- Dynamic Accent Preview Swatches (matches in-app Settings) ----------
  function hexToRgba(hex, alpha) {
    const clean = hex.replace('#', '');
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  document.querySelectorAll('[data-accent]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const col = btn.dataset.accent;
      if (!col) return;
      const root = document.documentElement.style;
      root.setProperty('--accent', col);
      root.setProperty('--accent-dim', hexToRgba(col, 0.14));
      root.setProperty('--accent-faint', hexToRgba(col, 0.06));
      root.setProperty('--accent-edge', hexToRgba(col, 0.34));
      document.querySelectorAll('[data-accent]').forEach((b) => b.classList.toggle('active', b === btn));
      const metaTheme = document.querySelector('meta[name="theme-color"]');
      if (metaTheme) metaTheme.setAttribute('content', '#040705');
      showToast(`Accent switched to ${btn.title || col}`);
    });
  });

  // ---------- Live GitHub Release Sync (non-blocking, safe fallback) ----------
  function applyRelease(info) {
    document.querySelectorAll('[data-rel-tag]').forEach((el) => { el.textContent = info.tag; });
    document.querySelectorAll('[data-rel-size]').forEach((el) => { el.textContent = info.sizeMb; });
    if (info.downloads > 0) {
      document.querySelectorAll('[data-rel-dl]').forEach((el) => { el.textContent = `${info.downloads} downloads`; });
    } else {
      document.querySelectorAll('[data-rel-dl]').forEach((el) => { el.textContent = 'Direct GitHub CDN'; });
    }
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
