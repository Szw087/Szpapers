(() => {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ----------------------------------------------------------------------
     0. Theme Presets (8 Curated Studio Themes + Live Custom Color Picker)
     ---------------------------------------------------------------------- */
  const THEME_HEX = {
    azul: "#1D9BF0",
    ciano: "#06B6D4",
    aurora: "#10B981",
    ambar: "#F59E0B",
    coral: "#FB7185",
    rubi: "#EF4444",
    indigo: "#6366F1",
    prata: "#CBD5E1",
  };

  function hexToRgb(hex) {
    const clean = String(hex || "#1D9BF0").replace("#", "").trim();
    const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
    const num = parseInt(full, 16);
    if (Number.isNaN(num)) return [29, 155, 240];
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }

  const canvasColor = {
    cur: [29, 155, 240],
    target: [29, 155, 240],
  };

  const customAccentPicker = document.getElementById("customAccentPicker");
  const headerAccentPicker = document.getElementById("headerAccentPicker");
  const customColorHex = document.getElementById("customColorHex");
  const customColorChip = customAccentPicker?.closest(".custom-color-chip");
  const headerSwatchPicker = headerAccentPicker?.closest(".swatch-picker");

  function setRootAccentVars(hex) {
    const [r, g, b] = hexToRgb(hex);
    const root = document.documentElement.style;
    root.setProperty("--accent", hex);
    root.setProperty("--accent-rgb", `${r}, ${g}, ${b}`);
    root.setProperty("--accent-soft", `rgba(${r}, ${g}, ${b}, 0.14)`);
    root.setProperty("--accent-glow", `rgba(${r}, ${g}, ${b}, 0.34)`);
    root.setProperty("--accent-border", `rgba(${r}, ${g}, ${b}, 0.42)`);
    canvasColor.target = [r, g, b];
    const upper = hex.toUpperCase();
    if (customAccentPicker) customAccentPicker.value = hex;
    if (headerAccentPicker) headerAccentPicker.value = hex;
    if (customColorHex) customColorHex.textContent = upper;
  }

  function applyTheme(preset) {
    const hex = THEME_HEX[preset] || THEME_HEX.azul;
    document.documentElement.setAttribute("data-theme", preset);
    setRootAccentVars(hex);
    document.querySelectorAll(".swatch-btn[data-preset]").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.preset === preset);
    });
    customColorChip?.classList.remove("is-active");
    headerSwatchPicker?.classList.remove("is-active");
    try {
      localStorage.setItem("szpapers_theme", preset);
      localStorage.removeItem("szpapers_custom_hex");
    } catch {
      /* storage unavailable */
    }
  }

  function applyCustomColor(hex) {
    if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return;
    document.documentElement.setAttribute("data-theme", "custom");
    setRootAccentVars(hex);
    document.querySelectorAll(".swatch-btn[data-preset]").forEach((b) => b.classList.remove("is-active"));
    customColorChip?.classList.add("is-active");
    headerSwatchPicker?.classList.add("is-active");
    try {
      localStorage.setItem("szpapers_theme", "custom");
      localStorage.setItem("szpapers_custom_hex", hex);
    } catch {
      /* storage unavailable */
    }
  }

  document.querySelectorAll(".swatch-btn[data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => applyTheme(btn.dataset.preset));
  });
  customAccentPicker?.addEventListener("input", (e) => applyCustomColor(e.target.value));
  headerAccentPicker?.addEventListener("input", (e) => applyCustomColor(e.target.value));

  try {
    const savedTheme = localStorage.getItem("szpapers_theme");
    const savedHex = localStorage.getItem("szpapers_custom_hex");
    if (savedTheme === "custom" && savedHex) {
      applyCustomColor(savedHex);
      canvasColor.cur = [...canvasColor.target];
    } else if (savedTheme && THEME_HEX[savedTheme]) {
      applyTheme(savedTheme);
      canvasColor.cur = [...canvasColor.target];
    }
  } catch {
    /* ignore */
  }

  /* ----------------------------------------------------------------------
     1. Ambient Live Canvas (Flowing Luminous Ribbons + Soft Drifting Halos)
     ---------------------------------------------------------------------- */
  const ambientCanvas = document.getElementById("ambientCanvas");
  if (ambientCanvas) {
    const ctx2d = ambientCanvas.getContext("2d");
    let cw = 0;
    let ch = 0;
    let dpr = 1;
    let rafId = null;
    let pointerX = 0.5;
    let pointerY = 0.35;
    let smoothPx = 0.5;
    let smoothPy = 0.35;
    let smoothScroll = 0;

    function resizeAmbient() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      cw = window.innerWidth;
      ch = window.innerHeight;
      ambientCanvas.width = Math.max(1, Math.floor(cw * dpr));
      ambientCanvas.height = Math.max(1, Math.floor(ch * dpr));
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function drawAmbientFrame(nowMs) {
      if (!ctx2d) return;
      const t = nowMs * 0.00038;

      // Smoothly lerp active theme tint & pointer/scroll parallax
      for (let i = 0; i < 3; i += 1) {
        canvasColor.cur[i] += (canvasColor.target[i] - canvasColor.cur[i]) * 0.07;
      }
      smoothPx += (pointerX - smoothPx) * 0.04;
      smoothPy += (pointerY - smoothPy) * 0.04;
      const scrollNorm = Math.min(1, window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight));
      smoothScroll += (scrollNorm - smoothScroll) * 0.06;

      const r = Math.round(canvasColor.cur[0]);
      const g = Math.round(canvasColor.cur[1]);
      const b = Math.round(canvasColor.cur[2]);

      ctx2d.clearRect(0, 0, cw, ch);

      // Soft drifting ambient light halos
      const halo1X = cw * (0.22 + Math.sin(t * 0.7) * 0.08 + (smoothPx - 0.5) * 0.06);
      const halo1Y = ch * (0.18 + Math.cos(t * 0.5) * 0.06 - smoothScroll * 0.08);
      const g1 = ctx2d.createRadialGradient(halo1X, halo1Y, 0, halo1X, halo1Y, Math.max(cw, ch) * 0.48);
      g1.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.12)`);
      g1.addColorStop(0.55, `rgba(${r}, ${g}, ${b}, 0.03)`);
      g1.addColorStop(1, "rgba(6, 9, 16, 0)");
      ctx2d.fillStyle = g1;
      ctx2d.fillRect(0, 0, cw, ch);

      const halo2X = cw * (0.82 + Math.cos(t * 0.6) * 0.07 - (smoothPx - 0.5) * 0.05);
      const halo2Y = ch * (0.68 + Math.sin(t * 0.45) * 0.07 + (smoothPy - 0.5) * 0.05);
      const g2 = ctx2d.createRadialGradient(halo2X, halo2Y, 0, halo2X, halo2Y, Math.max(cw, ch) * 0.42);
      g2.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.085)`);
      g2.addColorStop(0.6, `rgba(${r}, ${g}, ${b}, 0.02)`);
      g2.addColorStop(1, "rgba(6, 9, 16, 0)");
      ctx2d.fillStyle = g2;
      ctx2d.fillRect(0, 0, cw, ch);

      // Silky flowing luminous ribbon waves inspired by SZpapers SceneBackdrop
      const ribbons = [
        { baseY: 0.28, amp: 44, freq: 0.0021, speed: 1.0, alpha: 0.16, width: 1.4 },
        { baseY: 0.46, amp: 58, freq: 0.0017, speed: -0.78, alpha: 0.11, width: 1.1 },
        { baseY: 0.66, amp: 38, freq: 0.0024, speed: 0.62, alpha: 0.09, width: 1.0 },
      ];

      ctx2d.save();
      for (let k = 0; k < ribbons.length; k += 1) {
        const rb = ribbons[k];
        const yOffset = ch * rb.baseY - smoothScroll * (75 + k * 28) + (smoothPy - 0.5) * (24 + k * 10);
        const grad = ctx2d.createLinearGradient(0, yOffset, cw, yOffset);
        grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0)`);
        grad.addColorStop(0.25, `rgba(${r}, ${g}, ${b}, ${rb.alpha})`);
        grad.addColorStop(0.55, `rgba(${r}, ${g}, ${b}, ${rb.alpha * 1.25})`);
        grad.addColorStop(0.82, `rgba(${r}, ${g}, ${b}, ${rb.alpha * 0.7})`);
        grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

        ctx2d.beginPath();
        const step = Math.max(24, Math.floor(cw / 42));
        for (let x = -step; x <= cw + step; x += step) {
          const phase = x * rb.freq + t * rb.speed * 2.1 + k * 1.9 + (smoothPx - 0.5) * 1.4;
          const y = yOffset + Math.sin(phase) * rb.amp + Math.cos(phase * 0.55 + k) * (rb.amp * 0.42);
          if (x <= -step) ctx2d.moveTo(x, y);
          else ctx2d.lineTo(x, y);
        }
        ctx2d.strokeStyle = grad;
        ctx2d.lineWidth = rb.width;
        ctx2d.stroke();
      }
      ctx2d.restore();
    }

    function loopAmbient(now) {
      drawAmbientFrame(now);
      rafId = requestAnimationFrame(loopAmbient);
    }

    function startAmbient() {
      if (reducedMotion || document.hidden || rafId !== null) return;
      rafId = requestAnimationFrame(loopAmbient);
    }

    function stopAmbient() {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    resizeAmbient();
    window.addEventListener("resize", () => {
      resizeAmbient();
      if (reducedMotion) drawAmbientFrame(0);
    }, { passive: true });

    if (!reducedMotion) {
      window.addEventListener("pointermove", (e) => {
        if (cw > 0 && ch > 0) {
          pointerX = e.clientX / cw;
          pointerY = e.clientY / ch;
        }
      }, { passive: true });
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) stopAmbient();
        else startAmbient();
      });
      startAmbient();
    } else {
      drawAmbientFrame(0);
    }
  }

  /* ----------------------------------------------------------------------
     2. Scroll Progress, Staggered Reveal, Spotlight Surfaces & Mobile Menu
     ---------------------------------------------------------------------- */
  const scrollBar = document.getElementById("scrollProgress");
  function updateScrollBar() {
    if (!scrollBar) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
    scrollBar.style.width = `${pct.toFixed(1)}%`;
  }
  window.addEventListener("scroll", updateScrollBar, { passive: true });
  updateScrollBar();

  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reducedMotion) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  if (!reducedMotion) {
    document.querySelectorAll(".spotlight-surface").forEach((surface) => {
      surface.addEventListener("pointermove", (e) => {
        const rect = surface.getBoundingClientRect();
        surface.style.setProperty("--mx", `${(e.clientX - rect.left).toFixed(1)}px`);
        surface.style.setProperty("--my", `${(e.clientY - rect.top).toFixed(1)}px`);
        surface.classList.add("is-spot-active");
      });
      surface.addEventListener("pointerleave", () => {
        surface.classList.remove("is-spot-active");
      });
    });
  }

  const menuToggle = document.getElementById("menuToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");
  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", () => {
      const open = mobileDrawer.hidden;
      mobileDrawer.hidden = !open;
      menuToggle.setAttribute("aria-expanded", String(open));
    });
    mobileDrawer.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        mobileDrawer.hidden = true;
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ----------------------------------------------------------------------
     3. Interactive Hero Frame (Subtle 3D Tilt + Smooth Screen Switcher)
     ---------------------------------------------------------------------- */
  const heroFrame = document.getElementById("heroFrame");
  const heroPreviewImg = document.getElementById("heroPreviewImg");

  if (heroFrame && !reducedMotion) {
    heroFrame.addEventListener("pointermove", (e) => {
      if (e.target.closest(".hero-quick-dock")) {
        heroFrame.style.transform = "";
        return;
      }
      const r = heroFrame.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
      heroFrame.style.transform = `perspective(1400px) rotateX(${(-ny * 2.1).toFixed(2)}deg) rotateY(${(nx * 2.6).toFixed(2)}deg)`;
    });
    heroFrame.addEventListener("pointerleave", () => {
      heroFrame.style.transform = "";
    });
  }

  document.querySelectorAll(".hero-dock-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".hero-dock-pill").forEach((b) => b.classList.toggle("is-active", b === btn));
      if (heroPreviewImg && btn.dataset.heroSrc) {
        heroPreviewImg.classList.add("is-swapping");
        setTimeout(() => {
          heroPreviewImg.src = btn.dataset.heroSrc;
          heroPreviewImg.classList.remove("is-swapping");
        }, 120);
      }
    });
  });

  /* ----------------------------------------------------------------------
     4. Interactive App Tour (11 Real Screens + Auto-tour + Swipe + Lightbox)
     ---------------------------------------------------------------------- */
  const TOUR_SCREENS = [
    { key: "home", title: "Início", src: "assets/screen_home.webp", desc: "Painel principal com o wallpaper em uso, atalhos rápidos para cursores, widgets, barra de tarefas e prateleiras da biblioteca." },
    { key: "explore", title: "Explorar", src: "assets/screen_explore.webp", desc: "Galeria local paginada com busca por nome, filtros por coleção, cor, resolução e prévia lateral em monitor." },
    { key: "library", title: "Downloads", src: "assets/screen_library.webp", desc: "Importe arquivos ou pastas arrastando para a janela e ajuste alinhamento, zoom e posição antes de aplicar." },
    { key: "upscale", title: "Melhorar IA", src: "assets/screen_upscale.webp", desc: "Upscale em GPU Vulkan via Real-ESRGAN com modelos Foto e Anime, lupa 1x / 2x / 4x e comparador antes e depois." },
    { key: "widgets", title: "Widgets", src: "assets/screen_widgets.webp", desc: "Widgets combinados e transparentes (Dia e Relógio, Data e Relógio, Relógio + Clima, Música + Barras, Sistema Completo e Relógio + Nota) com 5 formatos e grade 3x3." },
    { key: "cursors", title: "Cursores", src: "assets/screen_cursors.webp", desc: "Dez pacotes minimalistas autorais do SZpapers Studio e suporte a pacotes open-source com restauração em um clique." },
    { key: "taskbar", title: "Barra de tarefas", src: "assets/screen_taskbar.webp", desc: "Transparência, blur, acrílico ou cor sólida na barra do Windows 10 e 11 sem injetar DLL no Explorer, com restauração imediata." },
    { key: "monitors", title: "Monitores", src: "assets/screen_monitors.webp", desc: "Mapa visual dos monitores conectados com controle independente por tela ou modo clonado." },
    { key: "login", title: "Tela de Login", src: "assets/screen_login.webp", desc: "Acesso local protegido por PBKDF2-HMAC-SHA256 (600.000 iterações), sessão opcional Windows DPAPI e chave de recuperação offline." },
    { key: "security", title: "Conta e segurança", src: "assets/screen_security.webp", desc: "Bloqueio imediato, login obrigatório ao abrir, troca de senha, rotação da chave de recuperação e registro local de eventos." },
    { key: "about", title: "Sobre e termos", src: "assets/screen_about.webp", desc: "Cartão oficial do criador Sz no Discord e leitor integrado com documentação, Termos de Uso, LGPD, DMCA e licenças." },
  ];

  let tourIndex = 0;
  let tourAutoTimer = null;
  const tourImage = document.getElementById("tourImage");
  const tourStage = document.getElementById("tourStage");
  const tourDesc = document.getElementById("tourDesc");
  const tourCounter = document.getElementById("tourCounter");
  const tourAutoBtn = document.getElementById("tourAutoBtn");
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxTitle = document.getElementById("lightboxTitle");

  function renderTour(idx, animate = true) {
    tourIndex = (idx + TOUR_SCREENS.length) % TOUR_SCREENS.length;
    const item = TOUR_SCREENS[tourIndex];
    if (tourImage) {
      if (animate && !reducedMotion) {
        tourImage.classList.add("is-swapping");
        setTimeout(() => {
          tourImage.src = item.src;
          tourImage.alt = `Tela ${item.title} do SZpapers`;
          tourImage.classList.remove("is-swapping");
        }, 105);
      } else {
        tourImage.src = item.src;
        tourImage.alt = `Tela ${item.title} do SZpapers`;
      }
    }
    if (tourDesc) tourDesc.textContent = item.desc;
    if (tourCounter) {
      tourCounter.textContent = `${String(tourIndex + 1).padStart(2, "0")} / ${String(TOUR_SCREENS.length).padStart(2, "0")}`;
    }
    document.querySelectorAll("#tourTabs .tour-tab").forEach((btn) => {
      const active = btn.dataset.tour === item.key;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    if (lightboxImg) lightboxImg.src = item.src;
    if (lightboxTitle) lightboxTitle.textContent = item.title;
  }

  function stopAutoTour() {
    if (tourAutoTimer) {
      clearInterval(tourAutoTimer);
      tourAutoTimer = null;
    }
    if (tourAutoBtn) {
      tourAutoBtn.setAttribute("aria-pressed", "false");
      tourAutoBtn.textContent = "Auto-tour";
    }
  }

  tourAutoBtn?.addEventListener("click", () => {
    if (tourAutoTimer) {
      stopAutoTour();
    } else {
      tourAutoBtn.setAttribute("aria-pressed", "true");
      tourAutoBtn.textContent = "Pausar tour";
      tourAutoTimer = setInterval(() => renderTour(tourIndex + 1), 3200);
    }
  });

  document.getElementById("tourPrevBtn")?.addEventListener("click", () => { stopAutoTour(); renderTour(tourIndex - 1); });
  document.getElementById("tourNextBtn")?.addEventListener("click", () => { stopAutoTour(); renderTour(tourIndex + 1); });

  document.querySelectorAll("#tourTabs .tour-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      stopAutoTour();
      const idx = TOUR_SCREENS.findIndex((s) => s.key === btn.dataset.tour);
      if (idx >= 0) renderTour(idx);
    });
  });

  let swipeStartX = null;
  tourStage?.addEventListener("pointerdown", (e) => { swipeStartX = e.clientX; });
  tourStage?.addEventListener("pointerup", (e) => {
    if (swipeStartX == null) return;
    const dx = e.clientX - swipeStartX;
    swipeStartX = null;
    if (Math.abs(dx) > 45) {
      stopAutoTour();
      renderTour(tourIndex + (dx < 0 ? 1 : -1));
    }
  });

  function openLightbox() {
    if (!lightbox) return;
    stopAutoTour();
    renderTour(tourIndex, false);
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
  }

  document.getElementById("openLightboxBtn")?.addEventListener("click", openLightbox);
  tourImage?.addEventListener("dblclick", openLightbox);
  document.getElementById("lightboxClose")?.addEventListener("click", closeLightbox);
  document.getElementById("lightboxBackdrop")?.addEventListener("click", closeLightbox);
  document.getElementById("lightboxPrev")?.addEventListener("click", () => renderTour(tourIndex - 1, false));
  document.getElementById("lightboxNext")?.addEventListener("click", () => renderTour(tourIndex + 1, false));

  renderTour(0, false);

  /* ----------------------------------------------------------------------
     5. Ambient Lo-Fi Web Audio Synthesizer (Strictly Scoped to #simulador Lab 1)
     ---------------------------------------------------------------------- */
  const TRACKS = [
    {
      title: "Midnight Drive",
      artist: "SZ Studio Sessions",
      bpm: 76,
      mode: "rhodes",
      chords: [
        { notes: [50, 53, 57, 60, 64], bass: 38, melody: [69, 67, 64, 62] }, // Dm9
        { notes: [47, 53, 57, 60, 64], bass: 31, melody: [67, 65, 64, 62] }, // G13
        { notes: [48, 52, 55, 59, 62], bass: 36, melody: [67, 64, 62, 59] }, // Cmaj9
        { notes: [49, 55, 58, 61, 65], bass: 33, melody: [64, 61, 58, 57] }, // A7alt
      ],
    },
    {
      title: "Neon Horizon",
      artist: "Late Night Lo-Fi",
      bpm: 82,
      mode: "synthpad",
      chords: [
        { notes: [53, 56, 60, 63, 67], bass: 41, arp: [67, 72, 75, 79, 75, 72, 68, 72] }, // Fm9
        { notes: [49, 53, 56, 60, 65], bass: 37, arp: [65, 68, 72, 77, 72, 68, 65, 68] }, // DbMaj7
        { notes: [48, 51, 55, 56, 63], bass: 44, arp: [67, 72, 75, 79, 75, 72, 67, 70] }, // AbMaj7
        { notes: [51, 55, 58, 60, 63], bass: 39, arp: [67, 70, 72, 75, 72, 70, 67, 63] }, // Eb6
      ],
    },
    {
      title: "Rain Over Tokyo",
      artist: "Ambient Desk",
      bpm: 70,
      mode: "rainpiano",
      chords: [
        { notes: [52, 55, 59, 62, 66], bass: 40, drops: [71, 74, 78, 76] }, // Em9
        { notes: [48, 52, 55, 59, 64], bass: 36, drops: [71, 76, 79, 74] }, // Cmaj7
        { notes: [47, 50, 54, 59, 62], bass: 43, drops: [74, 78, 83, 79] }, // Gmaj7
        { notes: [50, 54, 57, 59, 62], bass: 38, drops: [74, 76, 81, 78] }, // D6
      ],
    },
  ];

  let activeLab = "desktop";
  let isSimulatorInView = false;
  let trackIdx = 0;
  let mediaPlaying = true;
  let audioMuted = false;

  const simMediaPlayBtn = document.getElementById("simMediaPlayBtn");
  const simMediaState = document.getElementById("simMediaState");
  const simMediaTitle = document.getElementById("simMediaTitle");
  const simMediaArtist = document.getElementById("simMediaArtist");
  const simEq = document.getElementById("simEq");
  const simAudioToggleBtn = document.getElementById("simAudioToggleBtn");
  const simAudioBtnLabel = document.getElementById("simAudioBtnLabel");
  const simAudioStatusBtn = document.getElementById("simAudioStatusBtn");
  const simAudioStatusText = document.getElementById("simAudioStatusText");

  const eqBars = simEq ? Array.from(simEq.querySelectorAll("span")) : [];
  const eqSmooth = new Array(eqBars.length).fill(18);

  const synth = {
    ctx: null,
    masterGain: null,
    musicBus: null,
    delaySend: null,
    analyser: null,
    freqData: null,
    noiseBuffer: null,
    rainBuffer: null,
    rainNode: null,
    rainGain: null,
    schedulerTimer: null,
    suspendTimer: null,
    lastUnlockAt: 0,
    nextNoteTime: 0,
    step: 0,
    isRunning: false,
  };

  function midiToHz(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function ensureAudioGraph() {
    if (synth.ctx) return synth.ctx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    const musicBus = ctx.createGain();
    musicBus.gain.value = 0.85;

    const warmFilter = ctx.createBiquadFilter();
    warmFilter.type = "lowpass";
    warmFilter.frequency.value = 3600;
    warmFilter.Q.value = 0.6;

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -16;
    compressor.knee.value = 18;
    compressor.ratio.value = 3.2;
    compressor.attack.value = 0.012;
    compressor.release.value = 0.22;

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 128;
    analyser.smoothingTimeConstant = 0.76;

    const masterGain = ctx.createGain();
    masterGain.gain.value = 0;

    // Gentle stereo-feel lo-fi feedback delay send
    const delayNode = ctx.createDelay(1.0);
    delayNode.delayTime.value = 0.34;
    const delayFeedback = ctx.createGain();
    delayFeedback.gain.value = 0.26;
    const delayTone = ctx.createBiquadFilter();
    delayTone.type = "lowpass";
    delayTone.frequency.value = 1750;
    const delayWet = ctx.createGain();
    delayWet.gain.value = 0.22;

    musicBus.connect(warmFilter);
    musicBus.connect(delayNode);
    delayNode.connect(delayTone);
    delayTone.connect(delayFeedback);
    delayFeedback.connect(delayNode);
    delayTone.connect(delayWet);
    delayWet.connect(warmFilter);

    warmFilter.connect(compressor);
    compressor.connect(analyser);
    analyser.connect(masterGain);
    masterGain.connect(ctx.destination);

    // Pre-generate short white noise buffer (hi-hats)
    const hatLen = Math.floor(ctx.sampleRate * 0.14);
    const hatBuf = ctx.createBuffer(1, hatLen, ctx.sampleRate);
    const hatCh = hatBuf.getChannelData(0);
    for (let i = 0; i < hatLen; i += 1) {
      hatCh[i] = Math.random() * 2 - 1;
    }

    // Pre-generate 4-second looping pink-ish rain noise buffer
    const rainLen = Math.floor(ctx.sampleRate * 4);
    const rainBuf = ctx.createBuffer(1, rainLen, ctx.sampleRate);
    const rainCh = rainBuf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < rainLen; i += 1) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      rainCh[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
      b6 = white * 0.115926;
    }

    const rainGain = ctx.createGain();
    rainGain.gain.value = 0;
    const rainBand = ctx.createBiquadFilter();
    rainBand.type = "bandpass";
    rainBand.frequency.value = 1150;
    rainBand.Q.value = 0.45;
    const rainShelf = ctx.createBiquadFilter();
    rainShelf.type = "highshelf";
    rainShelf.frequency.value = 3200;
    rainShelf.gain.value = -7;
    rainBand.connect(rainShelf);
    rainShelf.connect(rainGain);
    rainGain.connect(warmFilter);

    synth.ctx = ctx;
    synth.masterGain = masterGain;
    synth.musicBus = musicBus;
    synth.analyser = analyser;
    synth.freqData = new Uint8Array(analyser.frequencyBinCount);
    synth.noiseBuffer = hatBuf;
    synth.rainBuffer = rainBuf;
    synth.rainGain = rainGain;
    synth.rainInput = rainBand;

    return ctx;
  }

  function ensureRainBed(active) {
    if (!synth.ctx || !synth.rainGain) return;
    const now = synth.ctx.currentTime;
    if (active) {
      if (!synth.rainNode) {
        const src = synth.ctx.createBufferSource();
        src.buffer = synth.rainBuffer;
        src.loop = true;
        src.connect(synth.rainInput);
        src.start(now);
        synth.rainNode = src;
      }
      synth.rainGain.gain.cancelScheduledValues(now);
      synth.rainGain.gain.setValueAtTime(synth.rainGain.gain.value, now);
      synth.rainGain.gain.linearRampToValueAtTime(0.42, now + 0.65);
    } else {
      synth.rainGain.gain.cancelScheduledValues(now);
      synth.rainGain.gain.setValueAtTime(synth.rainGain.gain.value, now);
      synth.rainGain.gain.linearRampToValueAtTime(0, now + 0.3);
    }
  }

  function playRhodes(time, freq, duration, velocity = 0.16) {
    const ctx = synth.ctx;
    if (!ctx) return;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const tine = ctx.createOscillator();
    const gain = ctx.createGain();
    const tineGain = ctx.createGain();
    const lp = ctx.createBiquadFilter();

    osc1.type = "sine";
    osc1.frequency.setValueAtTime(freq, time);
    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(freq * 1.0016, time);
    tine.type = "sine";
    tine.frequency.setValueAtTime(freq * 3.0, time);

    lp.type = "lowpass";
    lp.frequency.setValueAtTime(2100, time);
    lp.frequency.exponentialRampToValueAtTime(780, time + duration);

    const osc2Mix = ctx.createGain();
    osc2Mix.gain.value = 0.17;

    tineGain.gain.setValueAtTime(0.0001, time);
    tineGain.gain.linearRampToValueAtTime(velocity * 0.14, time + 0.01);
    tineGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.11);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(velocity, time + 0.022);
    gain.gain.exponentialRampToValueAtTime(velocity * 0.48, time + duration * 0.45);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc1.connect(lp);
    osc2.connect(osc2Mix);
    osc2Mix.connect(lp);
    tine.connect(tineGain);
    tineGain.connect(lp);
    lp.connect(gain);
    gain.connect(synth.musicBus);

    osc1.start(time);
    osc2.start(time);
    tine.start(time);
    osc1.stop(time + duration + 0.04);
    osc2.stop(time + duration + 0.04);
    tine.stop(time + 0.14);
  }

  function playPadChord(time, midiNotes, duration, velocity = 0.085) {
    const ctx = synth.ctx;
    if (!ctx) return;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(420, time);
    filter.frequency.linearRampToValueAtTime(1450, time + duration * 0.42);
    filter.frequency.linearRampToValueAtTime(580, time + duration);
    filter.Q.value = 1.1;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(velocity, time + 0.48);
    gain.gain.setValueAtTime(velocity * 0.85, time + duration * 0.72);
    gain.gain.linearRampToValueAtTime(0.0001, time + duration + 0.25);

    filter.connect(gain);
    gain.connect(synth.musicBus);

    midiNotes.forEach((m, idx) => {
      const freq = midiToHz(m);
      const oA = ctx.createOscillator();
      const oB = ctx.createOscillator();
      oA.type = idx % 2 === 0 ? "triangle" : "sawtooth";
      oB.type = "sine";
      oA.frequency.setValueAtTime(freq * 0.9985, time);
      oB.frequency.setValueAtTime(freq * 1.0022, time);
      const oAGain = ctx.createGain();
      oAGain.gain.value = oA.type === "sawtooth" ? 0.14 : 0.34;
      const oBGain = ctx.createGain();
      oBGain.gain.value = 0.32;
      oA.connect(oAGain);
      oAGain.connect(filter);
      oB.connect(oBGain);
      oBGain.connect(filter);
      oA.start(time);
      oB.start(time);
      oA.stop(time + duration + 0.3);
      oB.stop(time + duration + 0.3);
    });
  }

  function playBass(time, freq, duration, velocity = 0.28) {
    const ctx = synth.ctx;
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const sub = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, time);
    sub.type = "sine";
    sub.frequency.setValueAtTime(freq, time);

    lp.type = "lowpass";
    lp.frequency.setValueAtTime(240, time);

    const oscMix = ctx.createGain();
    oscMix.gain.value = 0.32;

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(velocity, time + 0.02);
    gain.gain.exponentialRampToValueAtTime(velocity * 0.55, time + duration * 0.6);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(oscMix);
    oscMix.connect(lp);
    sub.connect(lp);
    lp.connect(gain);
    gain.connect(synth.musicBus);

    osc.start(time);
    sub.start(time);
    osc.stop(time + duration + 0.04);
    sub.stop(time + duration + 0.04);
  }

  function playKick(time, velocity = 0.18) {
    const ctx = synth.ctx;
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(108, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.11);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(velocity, time + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.17);
    osc.connect(gain);
    gain.connect(synth.musicBus);
    osc.start(time);
    osc.stop(time + 0.19);
  }

  function playHat(time, velocity = 0.04, open = false) {
    const ctx = synth.ctx;
    if (!ctx || !synth.noiseBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = synth.noiseBuffer;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 6800;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 9600;
    bp.Q.value = 0.9;
    const gain = ctx.createGain();
    const dur = open ? 0.085 : 0.036;
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(velocity, time + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    src.connect(hp);
    hp.connect(bp);
    bp.connect(gain);
    gain.connect(synth.musicBus);
    src.start(time);
    src.stop(time + dur + 0.015);
  }

  function playBellNote(time, freq, duration, velocity = 0.08) {
    const ctx = synth.ctx;
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const over = ctx.createOscillator();
    const gain = ctx.createGain();
    const overGain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, time);
    over.type = "triangle";
    over.frequency.setValueAtTime(freq * 2, time);
    overGain.gain.value = 0.12;
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(velocity, time + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
    osc.connect(gain);
    over.connect(overGain);
    overGain.connect(gain);
    gain.connect(synth.musicBus);
    osc.start(time);
    over.start(time);
    osc.stop(time + duration + 0.03);
    over.stop(time + duration + 0.03);
  }

  function scheduleStep(stepIndex, time) {
    const tr = TRACKS[trackIdx];
    const stepDur = 60 / tr.bpm / 4; // 16th note duration
    const bar = Math.floor(stepIndex / 16) % tr.chords.length;
    const beatStep = stepIndex % 16;
    const chord = tr.chords[bar];
    const swing = beatStep % 2 === 1 ? stepDur * 0.12 : 0;
    const t = time + swing;

    if (tr.mode === "rhodes") {
      // Warm Rhodes chord strum on beat 1 & soft ghost re-strike on step 10
      if (beatStep === 0) {
        chord.notes.forEach((n, idx) => {
          playRhodes(t + idx * 0.022, midiToHz(n), stepDur * 11.5, 0.115);
        });
        playBass(t, midiToHz(chord.bass), stepDur * 8.5, 0.28);
        playKick(t, 0.17);
      } else if (beatStep === 10) {
        chord.notes.slice(1).forEach((n, idx) => {
          playRhodes(t + idx * 0.018, midiToHz(n), stepDur * 5.2, 0.072);
        });
        playBass(t, midiToHz(chord.bass + 12), stepDur * 4.5, 0.16);
        playKick(t, 0.12);
      }
      // Subtle melodic rhodes accents
      if (beatStep === 6 || beatStep === 14) {
        const note = chord.melody[(bar + (beatStep === 14 ? 2 : 0)) % chord.melody.length];
        playRhodes(t, midiToHz(note), stepDur * 3.8, 0.075);
      }
      // Gentle lo-fi hi-hat shimmer
      if (beatStep % 4 === 2) {
        playHat(t, 0.042, beatStep === 14);
      } else if (beatStep === 7 || beatStep === 15) {
        playHat(t, 0.022, false);
      }
    } else if (tr.mode === "synthpad") {
      // Dreamy synth-pad swell + mellow arpeggio
      if (beatStep === 0) {
        playPadChord(t, chord.notes, stepDur * 15.5, 0.09);
        playBass(t, midiToHz(chord.bass), stepDur * 14.0, 0.24);
        playKick(t, 0.14);
      }
      if (beatStep === 8) {
        playKick(t, 0.1);
      }
      if (beatStep % 2 === 0) {
        const arpNote = chord.arp[(beatStep / 2) % chord.arp.length];
        playBellNote(t, midiToHz(arpNote), stepDur * 3.4, 0.068);
      }
      if (beatStep % 4 === 2) {
        playHat(t, 0.028, false);
      }
    } else if (tr.mode === "rainpiano") {
      // Calm rolled electric piano + delicate high raindrop chimes
      if (beatStep === 0) {
        chord.notes.forEach((n, idx) => {
          playRhodes(t + idx * 0.036, midiToHz(n), stepDur * 14.5, 0.105);
        });
        playBass(t, midiToHz(chord.bass), stepDur * 13.0, 0.22);
      }
      if (beatStep === 6 || beatStep === 12) {
        const dropNote = chord.drops[(bar + (beatStep === 12 ? 1 : 0)) % chord.drops.length];
        playBellNote(t, midiToHz(dropNote), stepDur * 5.2, 0.062);
      }
      if (beatStep === 14) {
        const hi = chord.notes[chord.notes.length - 1];
        playRhodes(t, midiToHz(hi), stepDur * 3.2, 0.06);
      }
    }
  }

  function runScheduler() {
    if (!synth.isRunning || !synth.ctx || synth.ctx.state !== "running") return;
    const tr = TRACKS[trackIdx];
    const stepDur = 60 / tr.bpm / 4;
    const lookAhead = 0.24;
    while (synth.nextNoteTime < synth.ctx.currentTime + lookAhead) {
      scheduleStep(synth.step, synth.nextNoteTime);
      synth.nextNoteTime += stepDur;
      synth.step = (synth.step + 1) % 64;
    }
  }

  function shouldPlayAudio() {
    return (
      isSimulatorInView &&
      activeLab === "desktop" &&
      mediaPlaying &&
      !audioMuted &&
      document.visibilityState === "visible"
    );
  }

  function startSynthEngine() {
    if (synth.suspendTimer) {
      clearTimeout(synth.suspendTimer);
      synth.suspendTimer = null;
    }
    const ctx = ensureAudioGraph();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      ctx.resume().then(() => {
        if (shouldPlayAudio()) startSynthEngine();
        syncAudioUI();
      }).catch(() => {
        syncAudioUI();
      });
      return;
    }
    if (ctx.state !== "running") return;

    const now = ctx.currentTime;
    if (!synth.isRunning) {
      synth.isRunning = true;
      synth.nextNoteTime = now + 0.04;
      if (synth.schedulerTimer) clearInterval(synth.schedulerTimer);
      synth.schedulerTimer = setInterval(runScheduler, 75);
      runScheduler();
    }

    // Smoothly ramp master gain from current level to 0.24 over 0.5s
    synth.masterGain.gain.cancelScheduledValues(now);
    synth.masterGain.gain.setValueAtTime(synth.masterGain.gain.value, now);
    synth.masterGain.gain.linearRampToValueAtTime(0.24, now + 0.5);

    ensureRainBed(TRACKS[trackIdx].mode === "rainpiano");
    syncAudioUI();
  }

  function stopSynthEngine() {
    if (synth.schedulerTimer) {
      clearInterval(synth.schedulerTimer);
      synth.schedulerTimer = null;
    }
    synth.isRunning = false;
    if (synth.ctx && synth.masterGain) {
      const now = synth.ctx.currentTime;
      synth.masterGain.gain.cancelScheduledValues(now);
      synth.masterGain.gain.setValueAtTime(synth.masterGain.gain.value, now);
      synth.masterGain.gain.linearRampToValueAtTime(0, now + 0.3);
      ensureRainBed(false);
      if (synth.suspendTimer) clearTimeout(synth.suspendTimer);
      synth.suspendTimer = setTimeout(() => {
        synth.suspendTimer = null;
        if (!synth.isRunning && synth.ctx) {
          if (synth.rainNode) {
            try { synth.rainNode.stop(); } catch { /* already stopped */ }
            synth.rainNode.disconnect();
            synth.rainNode = null;
          }
          if (synth.ctx.state === "running") {
            synth.ctx.suspend().catch(() => {});
          }
        }
      }, 360);
    }
    syncAudioUI();
  }

  function reconcileAudio() {
    if (shouldPlayAudio()) {
      startSynthEngine();
    } else {
      stopSynthEngine();
    }
  }

  function syncAudioUI() {
    const isLive = Boolean(synth.isRunning && synth.ctx && synth.ctx.state === "running" && shouldPlayAudio());
    const needsUnlock = shouldPlayAudio() && (!synth.ctx || synth.ctx.state !== "running");

    // Top-right subtle status pill
    if (simAudioStatusBtn && simAudioStatusText) {
      simAudioStatusBtn.classList.toggle("is-live", isLive);
      const icoOn = simAudioStatusBtn.querySelector(".audio-ico-on");
      const icoOff = simAudioStatusBtn.querySelector(".audio-ico-off");
      if (icoOn) icoOn.hidden = audioMuted || !mediaPlaying;
      if (icoOff) icoOff.hidden = !(audioMuted || !mediaPlaying);

      if (isLive) {
        simAudioStatusText.textContent = "Som ambiente ativo nesta tela";
      } else if (audioMuted) {
        simAudioStatusText.textContent = "Som silenciado · Clique para ativar";
      } else if (!mediaPlaying) {
        simAudioStatusText.textContent = "Música pausada";
      } else if (needsUnlock) {
        simAudioStatusText.textContent = "Clique para ouvir a música desta tela";
      } else {
        simAudioStatusText.textContent = "Som ambiente disponível nesta tela";
      }
    }

    // Compact toggle inside Lab 1 Media widget
    if (simAudioToggleBtn) {
      const sndOn = simAudioToggleBtn.querySelector(".w-snd-on");
      const sndOff = simAudioToggleBtn.querySelector(".w-snd-off");
      const mutedVisual = audioMuted || needsUnlock;
      if (sndOn) sndOn.hidden = mutedVisual;
      if (sndOff) sndOff.hidden = !mutedVisual;
      simAudioToggleBtn.classList.toggle("is-active", isLive);
      if (simAudioBtnLabel) {
        simAudioBtnLabel.textContent = isLive ? "Som" : (audioMuted ? "Mudo" : "Ouvir");
      }
    }
  }

  function syncMediaUI() {
    const tr = TRACKS[trackIdx];
    if (simMediaTitle) simMediaTitle.textContent = tr.title;
    if (simMediaArtist) simMediaArtist.textContent = tr.artist;
    if (simMediaState) simMediaState.textContent = mediaPlaying ? "Tocando" : "Pausado";
    if (simMediaPlayBtn) simMediaPlayBtn.textContent = mediaPlaying ? "❚❚" : "▶";
    syncAudioUI();
  }

  function handleUserAudioToggle() {
    const ctx = ensureAudioGraph();
    if (performance.now() - synth.lastUnlockAt < 400) {
      audioMuted = false;
      mediaPlaying = true;
      syncMediaUI();
      reconcileAudio();
      return;
    }
    if (ctx && ctx.state === "suspended" && !audioMuted && mediaPlaying) {
      audioMuted = false;
      mediaPlaying = true;
      ctx.resume().then(() => {
        syncMediaUI();
        reconcileAudio();
      }).catch(() => syncAudioUI());
      return;
    }
    if (!mediaPlaying) {
      mediaPlaying = true;
      audioMuted = false;
    } else {
      audioMuted = !audioMuted;
    }
    syncMediaUI();
    reconcileAudio();
  }

  simAudioToggleBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    handleUserAudioToggle();
  });

  simAudioStatusBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    handleUserAudioToggle();
  });

  simMediaPlayBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    mediaPlaying = !mediaPlaying;
    syncMediaUI();
    reconcileAudio();
  });

  document.getElementById("simMediaNextBtn")?.addEventListener("click", (e) => {
    e.stopPropagation();
    trackIdx = (trackIdx + 1) % TRACKS.length;
    synth.step = 0;
    mediaPlaying = true;
    syncMediaUI();
    if (shouldPlayAudio()) {
      const ctx = ensureAudioGraph();
      if (ctx && ctx.state === "running") {
        synth.nextNoteTime = ctx.currentTime + 0.04;
        ensureRainBed(TRACKS[trackIdx].mode === "rainpiano");
      }
    }
    reconcileAudio();
  });

  // One-time passive unlock listener so first user gesture activates sound if #simulador is in view
  function onFirstUserGesture(e) {
    window.removeEventListener("pointerdown", onFirstUserGesture);
    window.removeEventListener("keydown", onFirstUserGesture);
    window.removeEventListener("click", onFirstUserGesture);
    const wasLocked = !synth.ctx || synth.ctx.state !== "running";
    if (wasLocked) synth.lastUnlockAt = performance.now();
    const ctx = ensureAudioGraph();
    if (!ctx) return;
    if (e && e.target && e.target.closest && e.target.closest("#simAudioToggleBtn, #simAudioStatusBtn")) {
      return;
    }
    if (ctx.state === "suspended") {
      ctx.resume().then(() => {
        reconcileAudio();
      }).catch(() => {
        syncAudioUI();
      });
    } else {
      reconcileAudio();
    }
  }
  window.addEventListener("pointerdown", onFirstUserGesture, { passive: true });
  window.addEventListener("keydown", onFirstUserGesture, { passive: true });
  window.addEventListener("click", onFirstUserGesture, { passive: true });

  // Strict IntersectionObserver watching "Experimente agora" section (#simulador / #testar)
  const simSection = document.getElementById("simulador") || document.getElementById("testar");
  if (simSection && "IntersectionObserver" in window) {
    const audioObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isSimulatorInView =
            entry.isIntersecting &&
            (entry.intersectionRatio >= 0.25 || entry.intersectionRect.height >= window.innerHeight * 0.45);
          reconcileAudio();
        });
      },
      { threshold: [0, 0.1, 0.25, 0.4, 0.6] }
    );
    audioObserver.observe(simSection);
  }

  document.addEventListener("visibilitychange", () => {
    reconcileAudio();
  });

  // Real-time 7-bar Equalizer driven by Web Audio AnalyserNode
  const EQ_BINS = [1, 2, 4, 7, 11, 16, 22];
  function updateEqualizerLoop() {
    if (eqBars.length > 0 && !document.hidden) {
      const liveAudio = Boolean(synth.isRunning && synth.analyser && synth.freqData && synth.ctx && synth.ctx.state === "running" && shouldPlayAudio());
      if (liveAudio) {
        synth.analyser.getByteFrequencyData(synth.freqData);
        for (let i = 0; i < eqBars.length; i += 1) {
          const binIdx = Math.min(synth.freqData.length - 1, EQ_BINS[i] || i + 1);
          const raw = synth.freqData[binIdx] || 0;
          const targetH = Math.max(16, Math.min(100, 14 + (raw / 255) * 118));
          eqSmooth[i] += (targetH - eqSmooth[i]) * 0.34;
          eqBars[i].style.height = `${Math.round(eqSmooth[i])}%`;
        }
      } else {
        const t = performance.now() / 240;
        for (let i = 0; i < eqBars.length; i += 1) {
          const targetH = mediaPlaying && !audioMuted ? 18 + ((Math.sin(t + i * 0.95) + 1) * 16) : 14;
          eqSmooth[i] += (targetH - eqSmooth[i]) * 0.2;
          eqBars[i].style.height = `${Math.round(eqSmooth[i])}%`;
        }
      }
    }
    requestAnimationFrame(updateEqualizerLoop);
  }
  syncMediaUI();
  requestAnimationFrame(updateEqualizerLoop);

  /* ----------------------------------------------------------------------
     6. Interactive Simulator Tabs (4 Labs)
     ---------------------------------------------------------------------- */
  document.querySelectorAll("[data-lab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.lab;
      activeLab = key;
      document.querySelectorAll("[data-lab]").forEach((b) => {
        const active = b.dataset.lab === key;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      document.querySelectorAll(".lab-panel").forEach((p) => {
        p.hidden = p.id !== `lab-${key}`;
      });
      reconcileAudio();
    });
  });

  /* ----------------------------------------------------------------------
     7. Lab 1 — Interactive Desktop (6 Combined Widgets, 10 Studio Cursors, 3x3 Snap)
     ---------------------------------------------------------------------- */
  const desktopStage = document.getElementById("desktopStage");
  const desktopBgImg = document.getElementById("desktopBgImg");
  const widgetsCanvas = document.getElementById("widgetsCanvas");
  const stagePulseLayer = document.getElementById("stagePulseLayer");
  const simTaskbar = document.getElementById("simTaskbar");
  const simTrayPopover = document.getElementById("simTrayPopover");
  const selectedWidgetName = document.getElementById("selectedWidgetName");
  const BG_LIST = ["assets/demo_wallpaper_night.webp", "assets/demo_wallpaper_dusk.webp"];
  let bgIdx = 0;

  const WIDGET_NAMES = {
    day_clock: "Dia e Relógio",
    date_clock: "Data e Relógio",
    clock_weather: "Relógio + Clima",
    media_eq: "Música + Barras",
    system_full: "Sistema Completo",
    clock_note: "Relógio + Nota",
  };

  const DEFAULT_WIDGET_POS = {
    day_clock:     { x: 50, y: 24, s: 1, hidden: false },
    date_clock:    { x: 50, y: 50, s: 1, hidden: true },
    clock_weather: { x: 83, y: 20, s: 1, hidden: false },
    media_eq:      { x: 17, y: 73, s: 1, hidden: false },
    system_full:   { x: 83, y: 71, s: 1, hidden: false },
    clock_note:    { x: 17, y: 26, s: 1, hidden: true },
  };

  function spawnPulseRing(xPct, yPct, wide = false) {
    if (!stagePulseLayer || reducedMotion) return;
    const ring = document.createElement("span");
    ring.className = wide ? "stage-pulse-ring is-wide" : "stage-pulse-ring";
    ring.style.left = `${xPct}%`;
    ring.style.top = `${yPct}%`;
    stagePulseLayer.appendChild(ring);
    setTimeout(() => ring.remove(), wide ? 680 : 560);
  }

  function swapDesktopWallpaper() {
    bgIdx = (bgIdx + 1) % BG_LIST.length;
    if (desktopBgImg) {
      desktopBgImg.classList.add("is-swapping");
      setTimeout(() => {
        desktopBgImg.src = BG_LIST[bgIdx];
        desktopBgImg.classList.remove("is-swapping");
      }, 150);
    }
    spawnPulseRing(50, 50, true);
  }

  let selectedWidgetKey = "day_clock";
  function selectWidget(key) {
    selectedWidgetKey = key;
    widgetsCanvas?.querySelectorAll(".sim-widget").forEach((w) => {
      w.classList.toggle("is-selected", w.dataset.wkey === key);
    });
    if (selectedWidgetName) selectedWidgetName.textContent = WIDGET_NAMES[key] || key;
  }

  let dragState = null;
  widgetsCanvas?.querySelectorAll(".sim-widget").forEach((el) => {
    const key = el.dataset.wkey;
    el.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button") || e.target.closest("[contenteditable='true']")) {
        selectWidget(key);
        return;
      }
      e.preventDefault();
      el.classList.remove("is-snapping");
      selectWidget(key);
      const rect = widgetsCanvas.getBoundingClientRect();
      dragState = { el, rect };
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener("pointermove", (e) => {
      if (!dragState || dragState.el !== el) return;
      const nx = Math.max(8, Math.min(92, ((e.clientX - dragState.rect.left) / dragState.rect.width) * 100));
      const ny = Math.max(12, Math.min(86, ((e.clientY - dragState.rect.top) / dragState.rect.height) * 100));
      el.style.left = `${nx.toFixed(1)}%`;
      el.style.top = `${ny.toFixed(1)}%`;
    });
    el.addEventListener("pointerup", () => { dragState = null; });
    el.addEventListener("wheel", (e) => {
      e.preventDefault();
      selectWidget(key);
      const cur = parseFloat(el.style.getPropertyValue("--w-scale") || "1");
      const next = Math.max(0.75, Math.min(1.4, cur + (e.deltaY < 0 ? 0.06 : -0.06)));
      el.style.setProperty("--w-scale", next.toFixed(2));
    }, { passive: false });
  });

  // 3x3 Snap Grid with auto-swap + smooth glide + pulse ring feedback
  document.querySelectorAll("#snapGrid button").forEach((btn) => {
    btn.addEventListener("click", () => {
      const el = widgetsCanvas?.querySelector(`.sim-widget[data-wkey="${selectedWidgetKey}"]`);
      if (!el) return;
      const sx = Number(btn.dataset.sx);
      const sy = Number(btn.dataset.sy);
      const prevX = parseFloat(el.style.left) || DEFAULT_WIDGET_POS[selectedWidgetKey]?.x || 50;
      const prevY = parseFloat(el.style.top) || DEFAULT_WIDGET_POS[selectedWidgetKey]?.y || 50;

      widgetsCanvas?.querySelectorAll(".sim-widget").forEach((other) => {
        if (other === el || other.hidden) return;
        const ox = parseFloat(other.style.left) || 0;
        const oy = parseFloat(other.style.top) || 0;
        if (Math.abs(ox - sx) < 14 && Math.abs(oy - sy) < 14) {
          other.classList.add("is-snapping");
          other.style.left = `${prevX}%`;
          other.style.top = `${prevY}%`;
          setTimeout(() => other.classList.remove("is-snapping"), 320);
        }
      });

      el.hidden = false;
      document.querySelector(`#widgetToggleBtns .pill[data-wtog="${selectedWidgetKey}"]`)?.classList.add("is-active");
      el.classList.add("is-snapping");
      el.style.left = `${sx}%`;
      el.style.top = `${sy}%`;
      setTimeout(() => el.classList.remove("is-snapping"), 320);
      spawnPulseRing(sx, sy, false);
    });
  });

  // Toggle individual combined widgets ON/OFF
  function toggleWidgetKey(key) {
    const el = widgetsCanvas?.querySelector(`.sim-widget[data-wkey="${key}"]`);
    const pill = document.querySelector(`#widgetToggleBtns .pill[data-wtog="${key}"]`);
    if (!el) return;
    el.hidden = !el.hidden;
    pill?.classList.toggle("is-active", !el.hidden);
    if (!el.hidden) {
      selectWidget(key);
      const px = parseFloat(el.style.left) || 50;
      const py = parseFloat(el.style.top) || 50;
      spawnPulseRing(px, py, false);
    }
  }

  document.querySelectorAll("#widgetToggleBtns .pill").forEach((btn) => {
    btn.addEventListener("click", () => toggleWidgetKey(btn.dataset.wtog));
  });

  // Subtle realistic telemetry oscillation for Sistema Completo
  setInterval(() => {
    const now = Date.now();
    const cpu = 11 + Math.round((Math.sin(now / 2300) + 1) * 6);
    const ram = 39 + Math.round((Math.sin(now / 4100 + 1.2) + 1) * 4);
    const gpu = 18 + Math.round((Math.cos(now / 2900) + 1) * 7);
    const net = 8 + Math.round((Math.sin(now / 1700) + 1) * 6);

    const cpuVal = document.getElementById("simCpuVal");
    const cpuBar = document.getElementById("simCpuBar");
    const ramVal = document.getElementById("simRamVal");
    const ramBar = document.getElementById("simRamBar");
    const gpuVal = document.getElementById("simGpuVal");
    const gpuBar = document.getElementById("simGpuBar");
    const sysFoot = document.getElementById("simSysFoot");

    if (cpuVal) cpuVal.textContent = `${cpu}%`;
    if (cpuBar) cpuBar.style.width = `${cpu}%`;
    if (ramVal) ramVal.textContent = `${ram}%`;
    if (ramBar) ramBar.style.width = `${ram}%`;
    if (gpuVal) gpuVal.textContent = `${gpu}%`;
    if (gpuBar) gpuBar.style.width = `${gpu}%`;
    if (sysFoot) sysFoot.textContent = `NVMe 58% · ${net} MB/s`;
  }, 1800);

  // Taskbar SZ icon mini-popover + alignment toggle
  const tbAlignBtn = document.getElementById("tbAlignBtn");
  function toggleTaskbarAlign() {
    if (!simTaskbar) return;
    const next = simTaskbar.dataset.align === "center" ? "left" : "center";
    simTaskbar.dataset.align = next;
    if (simTrayPopover) simTrayPopover.dataset.align = next;
    if (tbAlignBtn) tbAlignBtn.textContent = `Alinhar: ${next === "center" ? "Centro" : "Esquerda"}`;
  }
  tbAlignBtn?.addEventListener("click", toggleTaskbarAlign);

  document.getElementById("simSzTaskbarBtn")?.addEventListener("click", (e) => {
    e.stopPropagation();
    if (simTrayPopover) simTrayPopover.hidden = !simTrayPopover.hidden;
  });
  desktopStage?.addEventListener("click", (e) => {
    if (simTrayPopover && !simTrayPopover.hidden && !e.target.closest("#simTrayPopover") && !e.target.closest("#simSzTaskbarBtn")) {
      simTrayPopover.hidden = true;
    }
  });
  document.getElementById("popNextBg")?.addEventListener("click", () => {
    swapDesktopWallpaper();
    if (simTrayPopover) simTrayPopover.hidden = true;
  });
  document.getElementById("popToggleNote")?.addEventListener("click", () => {
    toggleWidgetKey("clock_note");
    if (simTrayPopover) simTrayPopover.hidden = true;
  });
  document.getElementById("popToggleTbAlign")?.addEventListener("click", () => {
    toggleTaskbarAlign();
    if (simTrayPopover) simTrayPopover.hidden = true;
  });

  document.querySelectorAll("#widgetShapeBtns .pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#widgetShapeBtns .pill").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      if (widgetsCanvas) widgetsCanvas.dataset.shape = btn.dataset.shape;
    });
  });

  document.getElementById("toggleTransparentBg")?.addEventListener("change", (e) => {
    if (widgetsCanvas) widgetsCanvas.dataset.transparent = e.target.checked ? "true" : "false";
  });

  document.querySelectorAll("#taskbarModeBtns .pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#taskbarModeBtns .pill").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      if (simTaskbar) simTaskbar.dataset.mode = btn.dataset.tbmode;
    });
  });

  document.querySelectorAll("#cursorBtns .pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#cursorBtns .pill").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      if (desktopStage) desktopStage.dataset.cursor = btn.dataset.cursor;
    });
  });

  document.getElementById("swapBgBtn")?.addEventListener("click", swapDesktopWallpaper);

  document.getElementById("resetWidgetsBtn")?.addEventListener("click", () => {
    Object.entries(DEFAULT_WIDGET_POS).forEach(([key, pos]) => {
      const el = widgetsCanvas?.querySelector(`.sim-widget[data-wkey="${key}"]`);
      if (el) {
        el.classList.add("is-snapping");
        el.style.left = `${pos.x}%`;
        el.style.top = `${pos.y}%`;
        el.style.setProperty("--w-scale", String(pos.s));
        el.hidden = pos.hidden;
        setTimeout(() => el.classList.remove("is-snapping"), 320);
        document.querySelector(`#widgetToggleBtns .pill[data-wtog="${key}"]`)?.classList.toggle("is-active", !pos.hidden);
      }
    });
    selectWidget("day_clock");
    spawnPulseRing(50, 24, false);
  });

  function tickClock() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    const ss = String(now.getSeconds()).padStart(2, "0");
    const timeStr = `${hh}:${mm}`;
    const fullTimeStr = `${hh}:${mm}:${ss}`;

    const dayEl = document.getElementById("simDayName");
    const clockEl = document.getElementById("simClockTime");
    const dateFullEl = document.getElementById("simDateFull");
    const dateClockEl = document.getElementById("simDateClockTime");
    const cwTimeEl = document.getElementById("simCwTime");
    const noteTimeEl = document.getElementById("simNoteTime");
    const trayEl = document.getElementById("simTrayTime");

    if (dayEl) {
      dayEl.textContent = now.toLocaleDateString("pt-BR", { weekday: "long" }).toUpperCase();
    }
    if (clockEl) clockEl.textContent = timeStr;
    if (dateClockEl) dateClockEl.textContent = fullTimeStr;
    if (cwTimeEl) cwTimeEl.textContent = timeStr;
    if (noteTimeEl) noteTimeEl.textContent = timeStr;
    if (trayEl) trayEl.textContent = timeStr;
    if (dateFullEl) {
      const fmt = now.toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" });
      dateFullEl.textContent = fmt;
    }
  }
  tickClock();
  setInterval(tickClock, 1000);

  /* ----------------------------------------------------------------------
     8. Lab 2 — Real-ESRGAN 4x Before/After Comparator + Auto-Sweep
     ---------------------------------------------------------------------- */
  const compareStage = document.getElementById("compareStage");
  const compareBeforeLayer = document.getElementById("compareBeforeLayer");
  const compareDivider = document.getElementById("compareDivider");
  const upscaleReadout = document.getElementById("upscaleReadout");
  const upscaleSweepBtn = document.getElementById("upscaleSweepBtn");
  let splitPct = 50;
  let upscaleZoom = 1;
  let sweepRaf = null;

  function applyUpscaleView() {
    if (compareBeforeLayer) compareBeforeLayer.style.clipPath = `inset(0 ${100 - splitPct}% 0 0)`;
    if (compareDivider) {
      compareDivider.style.left = `${splitPct}%`;
      compareDivider.setAttribute("aria-valuenow", String(Math.round(splitPct)));
    }
    document.querySelectorAll("#compareStage .compare-layer img").forEach((img) => {
      img.style.transform = `scale(${upscaleZoom})`;
    });
    if (upscaleReadout) {
      upscaleReadout.textContent = `Divisória ${Math.round(splitPct)}% · Zoom ${upscaleZoom}x · Real-ESRGAN Vulkan`;
    }
  }

  function stopSweep() {
    if (sweepRaf) {
      cancelAnimationFrame(sweepRaf);
      sweepRaf = null;
    }
    if (upscaleSweepBtn) upscaleSweepBtn.textContent = "Animar varredura";
  }

  upscaleSweepBtn?.addEventListener("click", () => {
    if (sweepRaf) {
      stopSweep();
      return;
    }
    upscaleSweepBtn.textContent = "Parar varredura";
    const start = performance.now();
    const tick = (now) => {
      const phase = ((now - start) / 2600) * Math.PI * 2;
      splitPct = 50 + Math.sin(phase) * 42;
      applyUpscaleView();
      sweepRaf = requestAnimationFrame(tick);
    };
    sweepRaf = requestAnimationFrame(tick);
  });

  let comparing = false;
  function updateSplit(clientX) {
    if (!compareStage) return;
    stopSweep();
    const rect = compareStage.getBoundingClientRect();
    splitPct = Math.max(4, Math.min(96, ((clientX - rect.left) / rect.width) * 100));
    applyUpscaleView();
  }

  compareStage?.addEventListener("pointerdown", (e) => {
    comparing = true;
    compareStage.setPointerCapture(e.pointerId);
    updateSplit(e.clientX);
  });
  compareStage?.addEventListener("pointermove", (e) => { if (comparing) updateSplit(e.clientX); });
  compareStage?.addEventListener("pointerup", () => { comparing = false; });

  compareDivider?.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      e.stopPropagation();
      stopSweep();
      splitPct = Math.max(4, splitPct - 5);
      applyUpscaleView();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      e.stopPropagation();
      stopSweep();
      splitPct = Math.min(96, splitPct + 5);
      applyUpscaleView();
    }
  });

  document.querySelectorAll("#upscaleZoomBtns .pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#upscaleZoomBtns .pill").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      upscaleZoom = Number(btn.dataset.zoom) || 1;
      applyUpscaleView();
    });
  });

  /* ----------------------------------------------------------------------
     9. Lab 3 — Monitors + Identify Flash + Per-Monitor Wallpaper Swap
     ---------------------------------------------------------------------- */
  const monState = {
    mode: "independent",
    selected: 1,
    1: { wallIdx: 0, fit: "cover", zoom: 100 },
    2: { wallIdx: 1, fit: "cover", zoom: 100 },
  };
  const mon1Btn = document.getElementById("mon1Btn");
  const mon2Btn = document.getElementById("mon2Btn");
  const mon1Img = document.getElementById("mon1Img");
  const mon2Img = document.getElementById("mon2Img");
  const monZoom = document.getElementById("monZoom");
  const monZoomVal = document.getElementById("monZoomVal");

  function renderMonitors() {
    const m1 = monState[1];
    const m2 = monState.mode === "clone" ? monState[1] : monState[2];
    const cur = monState[monState.selected];
    if (mon1Img) {
      mon1Img.src = BG_LIST[m1.wallIdx];
      mon1Img.style.objectFit = m1.fit;
      mon1Img.style.transform = `scale(${m1.zoom / 100})`;
    }
    if (mon2Img) {
      mon2Img.src = BG_LIST[m2.wallIdx];
      mon2Img.style.objectFit = m2.fit;
      mon2Img.style.transform = `scale(${m2.zoom / 100})`;
    }
    mon1Btn?.classList.toggle("is-selected", monState.selected === 1);
    mon2Btn?.classList.toggle("is-selected", monState.selected === 2);
    if (monZoom) monZoom.value = String(cur.zoom);
    if (monZoomVal) monZoomVal.textContent = `${cur.zoom}%`;
    document.querySelectorAll("#monFitBtns .pill").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.fit === cur.fit);
    });
  }

  mon1Btn?.addEventListener("click", () => { monState.selected = 1; renderMonitors(); });
  mon2Btn?.addEventListener("click", () => { monState.selected = 2; renderMonitors(); });
  document.querySelectorAll("#monModeBtns .pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#monModeBtns .pill").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      monState.mode = btn.dataset.monmode;
      if (monState.mode === "clone") monState.selected = 1;
      renderMonitors();
    });
  });
  document.querySelectorAll("#monFitBtns .pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      monState[monState.selected].fit = btn.dataset.fit;
      renderMonitors();
    });
  });
  monZoom?.addEventListener("input", (e) => {
    monState[monState.selected].zoom = Number(e.target.value);
    renderMonitors();
  });
  document.getElementById("monSwapWallBtn")?.addEventListener("click", () => {
    monState[monState.selected].wallIdx = (monState[monState.selected].wallIdx + 1) % BG_LIST.length;
    renderMonitors();
  });
  document.getElementById("monIdentifyBtn")?.addEventListener("click", () => {
    const b1 = document.getElementById("mon1Badge");
    const b2 = document.getElementById("mon2Badge");
    if (b1) b1.hidden = false;
    if (b2) b2.hidden = false;
    setTimeout(() => {
      if (b1) b1.hidden = true;
      if (b2) b2.hidden = true;
    }, 1800);
  });
  document.getElementById("monResetBtn")?.addEventListener("click", () => {
    monState[monState.selected].fit = "cover";
    monState[monState.selected].zoom = 100;
    renderMonitors();
  });
  renderMonitors();

  /* ----------------------------------------------------------------------
     10. Lab 4 — Interactive Local Security Vault Simulator
     ---------------------------------------------------------------------- */
  const secTestPass = document.getElementById("secTestPass");
  const secMeterFill = document.getElementById("secMeterFill");
  const secMeterLabel = document.getElementById("secMeterLabel");
  const secHashPreview = document.getElementById("secHashPreview");
  const secKeyPreview = document.getElementById("secKeyPreview");
  const secFailCount = document.getElementById("secFailCount");
  const secLockState = document.getElementById("secLockState");
  let failTries = 0;

  function evalStrength(pw) {
    if (!pw) return { score: 0, label: "Digite uma senha", color: "transparent" };
    if (pw.length < 8) return { score: 1, label: "Muito curta (mínimo 8 caracteres)", color: "#ef4444" };
    const classes = [/[a-z]/.test(pw), /[A-Z]/.test(pw), /\d/.test(pw), /[^A-Za-z0-9]/.test(pw)].filter(Boolean).length;
    let score = 1;
    if (pw.length >= 8 && classes >= 2) score = 2;
    if (pw.length >= 10 && classes >= 3) score = 3;
    if (pw.length >= 12 && classes >= 3) score = 4;
    const labels = { 1: "Fraca — adicione letras e números", 2: "Razoável", 3: "Forte", 4: "Excelente" };
    const colors = { 1: "#ef4444", 2: "#f59e0b", 3: "#22c55e", 4: "var(--accent)" };
    return { score, label: labels[score], color: colors[score] };
  }

  async function digestPreview(text) {
    if (!text) return "Aguardando entrada...";
    try {
      const data = new TextEncoder().encode(`SZpapers-salt::${text}`);
      const buf = await crypto.subtle.digest("SHA-256", data);
      const hex = Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
      return `pbkdf2_sha256$600000$${hex.slice(0, 12)}...${hex.slice(-12)}`;
    } catch {
      return "pbkdf2_sha256$600000$local_vault_preview";
    }
  }

  secTestPass?.addEventListener("input", async (e) => {
    const pw = e.target.value;
    const res = evalStrength(pw);
    if (secMeterFill) {
      secMeterFill.style.width = `${res.score * 25}%`;
      secMeterFill.style.backgroundColor = res.color;
    }
    if (secMeterLabel) secMeterLabel.textContent = res.label;
    if (secHashPreview) secHashPreview.textContent = await digestPreview(pw);
  });

  document.getElementById("secGenKeyBtn")?.addEventListener("click", () => {
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const arr = new Uint8Array(16);
    crypto.getRandomValues(arr);
    const s = Array.from(arr, (b) => alphabet[b % alphabet.length]).join("");
    if (secKeyPreview) secKeyPreview.textContent = `SZ-${s.slice(0, 4)}-${s.slice(4, 8)}-${s.slice(8, 12)}-${s.slice(12, 16)}`;
  });

  function updateFailUI() {
    if (secFailCount) secFailCount.textContent = String(failTries);
    if (!secLockState) return;
    if (failTries < 5) {
      secLockState.textContent = failTries === 0 ? "Livre (0 falhas consecutivas)" : `Atenção (${5 - failTries} tentativa(s) antes do bloqueio)`;
      secLockState.style.color = "";
    } else {
      const secs = Math.min(900, 30 * Math.pow(2, failTries - 5));
      secLockState.textContent = `Bloqueio exponencial ativo (${secs}s de espera)`;
      secLockState.style.color = "#f59e0b";
    }
  }

  document.getElementById("secFailBtn")?.addEventListener("click", () => { failTries += 1; updateFailUI(); });
  document.getElementById("secResetFailBtn")?.addEventListener("click", () => { failTries = 0; updateFailUI(); });

  /* ----------------------------------------------------------------------
     11. Focused Legal & Documentation Modal Reader (Safe Escaped Markdown)
     ---------------------------------------------------------------------- */
  const docModal = document.getElementById("docModal");
  const docsReader = document.getElementById("docsReader");
  const docModalTitle = document.getElementById("docModalTitle");

  function escapeHtml(raw) {
    return String(raw).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function formatInline(text) {
    let out = escapeHtml(text);
    out = out.replace(/`([^`]+)`/g, "<code>$1</code>");
    out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    out = out.replace(/\*([^*]+)\*/g, "$1");
    out = out.replace(/(https?:\/\/[^\s<)]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>');
    return out;
  }

  function renderMarkdownSafe(md) {
    const lines = String(md || "").replace(/\r\n/g, "\n").split("\n");
    const html = [];
    let inCode = false;
    let inUl = false;
    let inOl = false;
    const closeLists = () => {
      if (inUl) { html.push("</ul>"); inUl = false; }
      if (inOl) { html.push("</ol>"); inOl = false; }
    };
    for (const line of lines) {
      if (line.trim().startsWith("```")) {
        closeLists();
        html.push(inCode ? "</code></pre>" : "<pre><code>");
        inCode = !inCode;
        continue;
      }
      if (inCode) { html.push(escapeHtml(line) + "\n"); continue; }
      const t = line.trim();
      if (!t || /^---+$/.test(t)) { closeLists(); continue; }
      if (t.startsWith("### ")) { closeLists(); html.push(`<h3>${formatInline(t.slice(4))}</h3>`); }
      else if (t.startsWith("## ")) { closeLists(); html.push(`<h2>${formatInline(t.slice(3))}</h2>`); }
      else if (t.startsWith("# ")) { closeLists(); html.push(`<h1>${formatInline(t.slice(2))}</h1>`); }
      else if (/^[-*]\s+/.test(t)) {
        if (inOl) { html.push("</ol>"); inOl = false; }
        if (!inUl) { html.push("<ul>"); inUl = true; }
        html.push(`<li>${formatInline(t.replace(/^[-*]\s+/, ""))}</li>`);
      } else if (/^\d+\.\s+/.test(t)) {
        if (inUl) { html.push("</ul>"); inUl = false; }
        if (!inOl) { html.push("<ol>"); inOl = true; }
        html.push(`<li>${formatInline(t.replace(/^\d+\.\s+/, ""))}</li>`);
      } else {
        closeLists();
        html.push(`<p>${formatInline(t)}</p>`);
      }
    }
    closeLists();
    if (inCode) html.push("</code></pre>");
    return html.join("\n");
  }

  function openDocModal(key) {
    const store = window.SZPAPERS_DOCS || {};
    const doc = store[key] || store.docs;
    if (!doc || !docModal) return;
    document.querySelectorAll("#docModalTabs .pill").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.doc === key);
    });
    if (docModalTitle) docModalTitle.textContent = doc.filename;
    if (docsReader) {
      docsReader.innerHTML = renderMarkdownSafe(doc.markdown);
      docsReader.scrollTop = 0;
    }
    docModal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeDocModal() {
    if (!docModal) return;
    docModal.hidden = true;
    document.body.style.overflow = "";
  }

  document.querySelectorAll("[data-open-doc]").forEach((btn) => {
    btn.addEventListener("click", () => openDocModal(btn.dataset.openDoc));
  });
  document.querySelectorAll("#docModalTabs .pill").forEach((btn) => {
    btn.addEventListener("click", () => openDocModal(btn.dataset.doc));
  });
  document.getElementById("docModalClose")?.addEventListener("click", closeDocModal);
  document.getElementById("docModalBackdrop")?.addEventListener("click", closeDocModal);

  document.addEventListener("keydown", (e) => {
    if (e.target && (["INPUT", "TEXTAREA"].includes(e.target.tagName) || e.target.isContentEditable)) return;
    if (e.key === "Escape") {
      if (docModal && !docModal.hidden) closeDocModal();
      else if (lightbox && !lightbox.hidden) closeLightbox();
      else if (simTrayPopover && !simTrayPopover.hidden) simTrayPopover.hidden = true;
    } else if (e.key === "ArrowRight") {
      if (document.activeElement === compareDivider) return;
      stopAutoTour();
      renderTour(tourIndex + 1);
    } else if (e.key === "ArrowLeft") {
      if (document.activeElement === compareDivider) return;
      stopAutoTour();
      renderTour(tourIndex - 1);
    }
  });

  /* ----------------------------------------------------------------------
     12. Clipboard Helper (Creator Profile)
     ---------------------------------------------------------------------- */
  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
  }

  const copyFeedback = document.getElementById("copyFeedback");
  document.getElementById("copyCreatorBtn")?.addEventListener("click", async () => {
    await copyText("Sz (Discord)");
    if (copyFeedback) {
      copyFeedback.textContent = "Copiado";
      setTimeout(() => { copyFeedback.textContent = ""; }, 2000);
    }
  });
})();
