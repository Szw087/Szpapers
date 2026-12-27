(() => {
  "use strict";

  /* ----------------------------------------------------------------------
     1. Mobile Drawer & Theme Accent Switcher
     ---------------------------------------------------------------------- */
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

  document.querySelectorAll(".swatch-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.documentElement.setAttribute("data-theme", btn.dataset.preset);
      document.querySelectorAll(".swatch-btn").forEach((b) => {
        b.classList.toggle("is-active", b === btn);
      });
    });
  });

  /* ----------------------------------------------------------------------
     2. Flat Interactive App Tour (11 Real Screens + Lightbox)
     ---------------------------------------------------------------------- */
  const TOUR_SCREENS = [
    {
      key: "home",
      title: "Início",
      src: "assets/screen_home.webp",
      desc: "Painel principal com o wallpaper em uso, atalhos rápidos para cursores, widgets, barra de tarefas e prateleiras da biblioteca.",
    },
    {
      key: "explore",
      title: "Explorar",
      src: "assets/screen_explore.webp",
      desc: "Galeria local paginada com busca por nome, filtros por coleção, cor, resolução e prévia lateral em monitor.",
    },
    {
      key: "library",
      title: "Downloads",
      src: "assets/screen_library.webp",
      desc: "Importe arquivos ou pastas arrastando para a janela e ajuste alinhamento, zoom e posição antes de aplicar.",
    },
    {
      key: "upscale",
      title: "Melhorar IA",
      src: "assets/screen_upscale.webp",
      desc: "Upscale em GPU Vulkan via Real-ESRGAN com modelos Foto e Anime, lupa 1x / 2x / 4x e comparador antes e depois.",
    },
    {
      key: "widgets",
      title: "Widgets",
      src: "assets/screen_widgets.webp",
      desc: "Widgets transparentes de relógio, data, clima, CPU/RAM/GPU, rede e música com 5 formatos e grade 3x3 de posição.",
    },
    {
      key: "cursors",
      title: "Cursores",
      src: "assets/screen_cursors.webp",
      desc: "Cinco pacotes minimalistas autorais do SZpapers Studio e suporte a pacotes open-source com restauração em um clique.",
    },
    {
      key: "taskbar",
      title: "Barra de tarefas",
      src: "assets/screen_taskbar.webp",
      desc: "Transparência, blur, acrílico ou cor sólida na barra do Windows 10 e 11 sem injetar DLL no Explorer, mais Dock opcional.",
    },
    {
      key: "monitors",
      title: "Monitores",
      src: "assets/screen_monitors.webp",
      desc: "Mapa visual dos monitores conectados com controle independente por tela ou modo clonado.",
    },
    {
      key: "login",
      title: "Tela de Login",
      src: "assets/screen_login.webp",
      desc: "Acesso local protegido por PBKDF2-HMAC-SHA256 (600.000 iterações), sessão opcional Windows DPAPI e chave de recuperação offline.",
    },
    {
      key: "security",
      title: "Conta e segurança",
      src: "assets/screen_security.webp",
      desc: "Bloqueio imediato, login obrigatório ao abrir, troca de senha, rotação da chave de recuperação e registro local de eventos.",
    },
    {
      key: "about",
      title: "Sobre e termos",
      src: "assets/screen_about.webp",
      desc: "Cartão oficial do criador Sz no Discord e leitor integrado com documentação, Termos de Uso, LGPD, DMCA e licenças.",
    },
  ];

  let tourIndex = 0;
  const tourImage = document.getElementById("tourImage");
  const tourDesc = document.getElementById("tourDesc");
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxTitle = document.getElementById("lightboxTitle");

  function renderTour(idx) {
    tourIndex = (idx + TOUR_SCREENS.length) % TOUR_SCREENS.length;
    const item = TOUR_SCREENS[tourIndex];
    if (tourImage) {
      tourImage.src = item.src;
      tourImage.alt = `Tela ${item.title} do SZpapers`;
    }
    if (tourDesc) tourDesc.textContent = item.desc;
    document.querySelectorAll("#tourTabs .tour-tab").forEach((btn) => {
      const active = btn.dataset.tour === item.key;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    if (lightboxImg) lightboxImg.src = item.src;
    if (lightboxTitle) lightboxTitle.textContent = item.title;
  }

  document.querySelectorAll("#tourTabs .tour-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = TOUR_SCREENS.findIndex((s) => s.key === btn.dataset.tour);
      if (idx >= 0) renderTour(idx);
    });
  });

  function openLightbox() {
    if (!lightbox) return;
    renderTour(tourIndex);
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
  }

  document.getElementById("openLightboxBtn")?.addEventListener("click", openLightbox);
  tourImage?.addEventListener("click", openLightbox);
  document.getElementById("lightboxClose")?.addEventListener("click", closeLightbox);
  document.getElementById("lightboxBackdrop")?.addEventListener("click", closeLightbox);
  document.getElementById("lightboxPrev")?.addEventListener("click", () => renderTour(tourIndex - 1));
  document.getElementById("lightboxNext")?.addEventListener("click", () => renderTour(tourIndex + 1));

  renderTour(0);

  /* ----------------------------------------------------------------------
     3. Interactive Simulator Tabs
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
     4. Lab 1 — Live Desktop (Draggable Widgets, Taskbar, Cursors)
     ---------------------------------------------------------------------- */
  const desktopStage = document.getElementById("desktopStage");
  const desktopBgImg = document.getElementById("desktopBgImg");
  const widgetsCanvas = document.getElementById("widgetsCanvas");
  const simTaskbar = document.getElementById("simTaskbar");
  const BG_LIST = ["assets/demo_wallpaper_night.webp", "assets/demo_wallpaper_dusk.webp"];
  let bgIdx = 0;

  const DEFAULT_WIDGET_POS = {
    clock:   { x: 50, y: 24 },
    weather: { x: 84, y: 18 },
    system:  { x: 84, y: 72 },
    media:   { x: 16, y: 74 },
  };

  let dragState = null;
  widgetsCanvas?.querySelectorAll(".sim-widget").forEach((el) => {
    el.addEventListener("pointerdown", (e) => {
      e.preventDefault();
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
    el.addEventListener("pointerup", () => {
      dragState = null;
    });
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
      }
    });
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
     5. Lab 2 — Real-ESRGAN 4x Before/After Comparator
     ---------------------------------------------------------------------- */
  const compareStage = document.getElementById("compareStage");
  const compareBeforeLayer = document.getElementById("compareBeforeLayer");
  const compareDivider = document.getElementById("compareDivider");
  const upscaleReadout = document.getElementById("upscaleReadout");
  let splitPct = 50;
  let upscaleZoom = 1;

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

  let comparing = false;
  function updateSplit(clientX) {
    if (!compareStage) return;
    const rect = compareStage.getBoundingClientRect();
    splitPct = Math.max(4, Math.min(96, ((clientX - rect.left) / rect.width) * 100));
    applyUpscaleView();
  }

  compareStage?.addEventListener("pointerdown", (e) => {
    comparing = true;
    compareStage.setPointerCapture(e.pointerId);
    updateSplit(e.clientX);
  });
  compareStage?.addEventListener("pointermove", (e) => {
    if (comparing) updateSplit(e.clientX);
  });
  compareStage?.addEventListener("pointerup", () => {
    comparing = false;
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
     6. Lab 3 — Monitors
     ---------------------------------------------------------------------- */
  const monState = {
    mode: "independent",
    selected: 1,
    1: { wall: "assets/demo_wallpaper_night.webp", fit: "cover", zoom: 100 },
    2: { wall: "assets/demo_wallpaper_dusk.webp", fit: "cover", zoom: 100 },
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
      mon1Img.src = m1.wall;
      mon1Img.style.objectFit = m1.fit;
      mon1Img.style.transform = `scale(${m1.zoom / 100})`;
    }
    if (mon2Img) {
      mon2Img.src = m2.wall;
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
  document.getElementById("monResetBtn")?.addEventListener("click", () => {
    monState[monState.selected].fit = "cover";
    monState[monState.selected].zoom = 100;
    renderMonitors();
  });
  renderMonitors();

  /* ----------------------------------------------------------------------
     7. Focused Legal & Documentation Modal Reader (Safe Escaped Markdown)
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
    if (e.target && ["INPUT", "TEXTAREA"].includes(e.target.tagName)) return;
    if (e.key === "Escape") {
      if (docModal && !docModal.hidden) closeDocModal();
      else if (lightbox && !lightbox.hidden) closeLightbox();
    } else if (e.key === "ArrowRight") {
      renderTour(tourIndex + 1);
    } else if (e.key === "ArrowLeft") {
      renderTour(tourIndex - 1);
    }
  });

  /* ----------------------------------------------------------------------
     8. Clipboard Helpers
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
