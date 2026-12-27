(() => {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ----------------------------------------------------------------------
     1. Scroll Progress, Reveal Observer & Theme Accent Sync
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
      { threshold: 0.1 }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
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

  function applyTheme(preset) {
    document.documentElement.setAttribute("data-theme", preset);
    document.querySelectorAll(".swatch-btn").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.preset === preset);
    });
  }
  document.querySelectorAll(".swatch-btn").forEach((btn) => {
    btn.addEventListener("click", () => applyTheme(btn.dataset.preset));
  });

  /* ----------------------------------------------------------------------
     2. Interactive Hero Frame (Subtle 3D Tilt + Quick Preview Switcher)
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
      heroFrame.style.transform = `perspective(1400px) rotateX(${(-ny * 2.2).toFixed(2)}deg) rotateY(${(nx * 2.8).toFixed(2)}deg)`;
    });
    heroFrame.addEventListener("pointerleave", () => {
      heroFrame.style.transform = "";
    });
  }

  document.querySelectorAll(".hero-dock-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".hero-dock-pill").forEach((b) => b.classList.toggle("is-active", b === btn));
      if (heroPreviewImg && btn.dataset.heroSrc) {
        heroPreviewImg.style.opacity = "0.4";
        setTimeout(() => {
          heroPreviewImg.src = btn.dataset.heroSrc;
          heroPreviewImg.style.opacity = "1";
        }, 120);
      }
    });
  });

  /* ----------------------------------------------------------------------
     3. Interactive App Tour (11 Real Screens + Auto-tour + Swipe + Lightbox)
     ---------------------------------------------------------------------- */
  const TOUR_SCREENS = [
    { key: "home", title: "Início", src: "assets/screen_home.webp", desc: "Painel principal com o wallpaper em uso, atalhos rápidos para cursores, widgets, barra de tarefas e prateleiras da biblioteca." },
    { key: "explore", title: "Explorar", src: "assets/screen_explore.webp", desc: "Galeria local paginada com busca por nome, filtros por coleção, cor, resolução e prévia lateral em monitor." },
    { key: "library", title: "Downloads", src: "assets/screen_library.webp", desc: "Importe arquivos ou pastas arrastando para a janela e ajuste alinhamento, zoom e posição antes de aplicar." },
    { key: "upscale", title: "Melhorar IA", src: "assets/screen_upscale.webp", desc: "Upscale em GPU Vulkan via Real-ESRGAN com modelos Foto e Anime, lupa 1x / 2x / 4x e comparador antes e depois." },
    { key: "widgets", title: "Widgets", src: "assets/screen_widgets.webp", desc: "Widgets transparentes de relógio, data, clima, CPU/RAM/GPU, rede e música com 5 formatos e grade 3x3 de posição." },
    { key: "cursors", title: "Cursores", src: "assets/screen_cursors.webp", desc: "Cinco pacotes minimalistas autorais do SZpapers Studio e suporte a pacotes open-source com restauração em um clique." },
    { key: "taskbar", title: "Barra de tarefas", src: "assets/screen_taskbar.webp", desc: "Transparência, blur, acrílico ou cor sólida na barra do Windows 10 e 11 sem injetar DLL no Explorer, mais Dock opcional." },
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
        }, 90);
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
     4. Interactive Simulator Tabs (4 Labs)
     ---------------------------------------------------------------------- */
  document.querySelectorAll("[data-lab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.lab;
      document.querySelectorAll("[data-lab]").forEach((b) => {
        const active = b.dataset.lab === key;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      document.querySelectorAll(".lab-panel").forEach((p) => {
        p.hidden = p.id !== `lab-${key}`;
      });
    });
  });

  /* ----------------------------------------------------------------------
     5. Lab 1 — Interactive Desktop (Drag, Resize, 3x3 Snap, Media, Taskbar)
     ---------------------------------------------------------------------- */
  const desktopStage = document.getElementById("desktopStage");
  const desktopBgImg = document.getElementById("desktopBgImg");
  const widgetsCanvas = document.getElementById("widgetsCanvas");
  const simTaskbar = document.getElementById("simTaskbar");
  const simTrayPopover = document.getElementById("simTrayPopover");
  const selectedWidgetName = document.getElementById("selectedWidgetName");
  const BG_LIST = ["assets/demo_wallpaper_night.webp", "assets/demo_wallpaper_dusk.webp"];
  let bgIdx = 0;

  const WIDGET_NAMES = {
    clock: "Relógio",
    weather: "Clima",
    system: "Sistema",
    media: "Música",
    note: "Nota",
  };

  const DEFAULT_WIDGET_POS = {
    clock:   { x: 50, y: 24, s: 1 },
    weather: { x: 84, y: 18, s: 1 },
    system:  { x: 84, y: 72, s: 1 },
    media:   { x: 16, y: 74, s: 1 },
    note:    { x: 16, y: 32, s: 1 },
  };

  let selectedWidgetKey = "clock";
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

  // 3x3 Snap Grid (auto-swaps if another visible widget occupies the target cell)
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
          other.style.left = `${prevX}%`;
          other.style.top = `${prevY}%`;
        }
      });

      el.hidden = false;
      document.querySelector(`#widgetToggleBtns .pill[data-wtog="${selectedWidgetKey}"]`)?.classList.add("is-active");
      el.style.left = `${sx}%`;
      el.style.top = `${sy}%`;
    });
  });

  // Toggle individual widgets ON/OFF
  function toggleWidgetKey(key) {
    const el = widgetsCanvas?.querySelector(`.sim-widget[data-wkey="${key}"]`);
    const pill = document.querySelector(`#widgetToggleBtns .pill[data-wtog="${key}"]`);
    if (!el) return;
    el.hidden = !el.hidden;
    pill?.classList.toggle("is-active", !el.hidden);
    if (!el.hidden) selectWidget(key);
  }

  document.querySelectorAll("#widgetToggleBtns .pill").forEach((btn) => {
    btn.addEventListener("click", () => toggleWidgetKey(btn.dataset.wtog));
  });

  // Live Interactive Media Widget & Animated Equalizer
  const TRACKS = [
    { title: "Midnight Drive", artist: "SZ Studio Sessions" },
    { title: "Neon Horizon", artist: "Late Night Lo-Fi" },
    { title: "Rain Over Tokyo", artist: "Ambient Desk" },
  ];
  let trackIdx = 0;
  let mediaPlaying = true;
  const simMediaPlayBtn = document.getElementById("simMediaPlayBtn");
  const simMediaState = document.getElementById("simMediaState");
  const simMediaTitle = document.getElementById("simMediaTitle");
  const simMediaArtist = document.getElementById("simMediaArtist");
  const simEq = document.getElementById("simEq");

  function syncMediaUI() {
    const tr = TRACKS[trackIdx];
    if (simMediaTitle) simMediaTitle.textContent = tr.title;
    if (simMediaArtist) simMediaArtist.textContent = tr.artist;
    if (simMediaState) simMediaState.textContent = mediaPlaying ? "Tocando" : "Pausado";
    if (simMediaPlayBtn) simMediaPlayBtn.textContent = mediaPlaying ? "❚❚" : "▶";
  }

  simMediaPlayBtn?.addEventListener("click", () => {
    mediaPlaying = !mediaPlaying;
    syncMediaUI();
  });
  document.getElementById("simMediaNextBtn")?.addEventListener("click", () => {
    trackIdx = (trackIdx + 1) % TRACKS.length;
    mediaPlaying = true;
    syncMediaUI();
  });

  setInterval(() => {
    if (!simEq) return;
    simEq.querySelectorAll("span").forEach((bar, i) => {
      const h = mediaPlaying ? 25 + ((Math.sin(Date.now() / 190 + i * 1.1) + 1) * 37) : 14;
      bar.style.height = `${Math.round(h)}%`;
    });
  }, 180);

  // Subtle realistic telemetry oscillation
  setInterval(() => {
    const cpu = 11 + Math.round((Math.sin(Date.now() / 2300) + 1) * 6);
    const gpu = 18 + Math.round((Math.cos(Date.now() / 2900) + 1) * 7);
    const cpuVal = document.getElementById("simCpuVal");
    const cpuBar = document.getElementById("simCpuBar");
    const gpuVal = document.getElementById("simGpuVal");
    const gpuBar = document.getElementById("simGpuBar");
    if (cpuVal) cpuVal.textContent = `${cpu}%`;
    if (cpuBar) cpuBar.style.width = `${cpu}%`;
    if (gpuVal) gpuVal.textContent = `${gpu}%`;
    if (gpuBar) gpuBar.style.width = `${gpu}%`;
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
    bgIdx = (bgIdx + 1) % BG_LIST.length;
    if (desktopBgImg) desktopBgImg.src = BG_LIST[bgIdx];
    if (simTrayPopover) simTrayPopover.hidden = true;
  });
  document.getElementById("popToggleNote")?.addEventListener("click", () => {
    toggleWidgetKey("note");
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

  document.getElementById("swapBgBtn")?.addEventListener("click", () => {
    bgIdx = (bgIdx + 1) % BG_LIST.length;
    if (desktopBgImg) desktopBgImg.src = BG_LIST[bgIdx];
  });

  document.getElementById("resetWidgetsBtn")?.addEventListener("click", () => {
    Object.entries(DEFAULT_WIDGET_POS).forEach(([key, pos]) => {
      const el = widgetsCanvas?.querySelector(`.sim-widget[data-wkey="${key}"]`);
      if (el) {
        el.style.left = `${pos.x}%`;
        el.style.top = `${pos.y}%`;
        el.style.setProperty("--w-scale", String(pos.s));
        el.hidden = key === "note";
        document.querySelector(`#widgetToggleBtns .pill[data-wtog="${key}"]`)?.classList.toggle("is-active", key !== "note");
      }
    });
    selectWidget("clock");
  });

  function tickClock() {
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const c = document.getElementById("simClockTime");
    const t = document.getElementById("simTrayTime");
    const d = document.getElementById("simClockDate");
    if (c) c.textContent = timeStr;
    if (t) t.textContent = timeStr;
    if (d) {
      const fmt = now.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
      d.textContent = fmt.charAt(0).toUpperCase() + fmt.slice(1);
    }
  }
  tickClock();
  setInterval(tickClock, 15000);

  /* ----------------------------------------------------------------------
     6. Lab 2 — Real-ESRGAN 4x Before/After Comparator + Auto-Sweep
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
      stopSweep();
      splitPct = Math.max(4, splitPct - 5);
      applyUpscaleView();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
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
     7. Lab 3 — Monitors + Identify Flash + Per-Monitor Wallpaper Swap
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
     8. Lab 4 — Interactive Local Security Vault Simulator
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
     9. Focused Legal & Documentation Modal Reader (Safe Escaped Markdown)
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
      renderTour(tourIndex + 1);
    } else if (e.key === "ArrowLeft") {
      renderTour(tourIndex - 1);
    }
  });

  /* ----------------------------------------------------------------------
     10. Clipboard Helpers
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

  const copyShaBtn = document.getElementById("copyShaBtn");
  copyShaBtn?.addEventListener("click", async () => {
    const sha = copyShaBtn.dataset.sha || "";
    if (!sha) return;
    await copyText(sha);
    const prev = copyShaBtn.textContent;
    copyShaBtn.textContent = "SHA-256 copiado";
    setTimeout(() => { copyShaBtn.textContent = prev; }, 2000);
  });

  const copyCmdBtn = document.getElementById("copyCmdBtn");
  copyCmdBtn?.addEventListener("click", async () => {
    const txt = document.getElementById("installCmd")?.textContent || "";
    await copyText(txt);
    copyCmdBtn.textContent = "Copiado";
    setTimeout(() => { copyCmdBtn.textContent = "Copiar"; }, 1800);
  });
})();
