
(() => {
  const chapters = Array.isArray(window.CHAPTERS) ? window.CHAPTERS : [];
  const state = {
    mode: "cover",
    index: 0,
    query: ""
  };

  let deferredPrompt = null;

  const viewContainer = document.getElementById("viewContainer");
  const navList = document.getElementById("navList");
  const searchInput = document.getElementById("searchInput");
  const searchResults = document.getElementById("searchResults");
  const installBtn = document.getElementById("installBtn");
  const installBanner = document.getElementById("installBanner");

  function escapeHtml(text) {
    return String(text || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderNav() {
    if (!navList) return;
    navList.innerHTML = chapters
      .map((ch, idx) => {
        const active = state.mode === "chapter" && state.index === idx ? "active" : "";
        return `<li><button class="nav-btn ${active}" type="button" data-chapter="${idx}">${ch.num}. ${escapeHtml(ch.title)}</button></li>`;
      })
      .join("");
  }

  function renderCover() {
    if (!viewContainer) return;
    state.mode = "cover";
    renderNav();

    const cards = chapters
      .map(
        (ch, idx) => `
          <button class="chapter-card" type="button" data-chapter="${idx}">
            <div class="chapter-num">Capítulo ${ch.num} · ${escapeHtml(ch.stage || "Formación")}</div>
            <div class="chapter-name">${escapeHtml(ch.title)}</div>
            <div class="chapter-excerpt">${escapeHtml((ch.paragraphs && ch.paragraphs[0]) || "")}</div>
          </button>
        `
      )
      .join("");

    viewContainer.innerHTML = `
      <section class="cover-hero">
        <span class="cover-kicker">Los Cócteles de Willian · Emprendimiento Willian Campos</span>
        <h1 class="cover-title">Códice del Bartender</h1>
        <p class="cover-sub">
          Manual práctico y modular de formación a Bartender Integral, servicio de salón, técnicas de barra y repertorio clásico.
        </p>
        <div class="top-actions">
          <button class="btn btn-gold" type="button" data-chapter="0">Comenzar Capítulo 1</button>
          <button class="btn btn-wine" type="button" data-chapter="3">Ir a Cristalería y Técnica</button>
        </div>
      </section>

      <div class="stats-grid">
        <div class="stat-box">
          <div class="stat-num">${chapters.length}</div>
          <div class="stat-label">Capítulos estructurados</div>
        </div>
        <div class="stat-box">
          <div class="stat-num">6</div>
          <div class="stat-label">Etapas progresivas</div>
        </div>
        <div class="stat-box">
          <div class="stat-num">PWA</div>
          <div class="stat-label">Listo sin conexión</div>
        </div>
      </div>

      <div class="sec-label">Índice General de Capítulos</div>
      <div class="chapter-grid">${cards}</div>
    `;
  }

  function renderChapter(idx) {
    if (!viewContainer || !chapters.length) return;
    const safeIdx = Math.max(0, Math.min(chapters.length - 1, Number(idx) || 0));
    const ch = chapters[safeIdx];
    state.mode = "chapter";
    state.index = safeIdx;
    renderNav();

    const bodyHtml = (ch.paragraphs || [])
      .map((p) => `<p>${escapeHtml(p)}</p>`)
      .join("");

    const prevDisabled = safeIdx === 0 ? "disabled" : "";
    const nextDisabled = safeIdx === chapters.length - 1 ? "disabled" : "";

    viewContainer.innerHTML = `
      <article>
        <div class="reader-head">
          <div>
            <div class="chapter-num">Capítulo ${ch.num} de ${chapters.length} · ${escapeHtml(ch.stage || "")}</div>
            <h1 class="reader-title">${escapeHtml(ch.title)}</h1>
          </div>
          <button class="btn" type="button" data-action="cover">Volver a portada</button>
        </div>
        <div class="reader-body">${bodyHtml}</div>
        <div class="reader-nav">
          <button class="btn" type="button" data-chapter="${safeIdx - 1}" ${prevDisabled}>← Anterior</button>
          <button class="btn btn-gold" type="button" data-chapter="${safeIdx + 1}" ${nextDisabled}>Siguiente →</button>
        </div>
      </article>
    `;

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderSearch(query) {
    if (!searchResults) return;
    const q = String(query || "").trim().toLowerCase();
    if (!q) {
      searchResults.classList.remove("show");
      searchResults.innerHTML = "";
      return;
    }

    const matches = chapters
      .map((ch, idx) => ({ ch, idx }))
      .filter(({ ch }) => {
        const hay = `${ch.num} ${ch.title} ${ch.stage || ""} ${(ch.paragraphs || []).join(" ")}`.toLowerCase();
        return hay.includes(q);
      });

    searchResults.classList.add("show");
    if (!matches.length) {
      searchResults.innerHTML = `<div class="stat-box"><div class="stat-label">Sin resultados para "${escapeHtml(query)}".</div></div>`;
      return;
    }

    searchResults.innerHTML = `
      <div class="sec-label">Resultados (${matches.length})</div>
      <div class="chapter-grid">
        ${matches
          .slice(0, 12)
          .map(
            ({ ch, idx }) => `
              <button class="chapter-card" type="button" data-chapter="${idx}" data-clear-search="1">
                <div class="chapter-num">Capítulo ${ch.num}</div>
                <div class="chapter-name">${escapeHtml(ch.title)}</div>
                <div class="chapter-excerpt">${escapeHtml((ch.paragraphs && ch.paragraphs[0]) || "")}</div>
              </button>
            `
          )
          .join("")}
      </div>
    `;
  }

  async function triggerInstall() {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice.catch(() => null);
    deferredPrompt = null;
    if (installBtn) installBtn.style.display = "none";
    if (installBanner) installBanner.classList.remove("show");
  }

  document.addEventListener("click", (event) => {
    const target = event.target.closest("[data-chapter], [data-action]");
    if (!target) return;

    if (target.dataset.clearSearch === "1" && searchInput) {
      searchInput.value = "";
      renderSearch("");
    }

    if (target.hasAttribute("data-chapter")) {
      const idx = Number(target.dataset.chapter);
      renderChapter(idx);
      return;
    }

    const action = target.dataset.action;
    if (action === "cover") {
      renderCover();
    } else if (action === "install") {
      triggerInstall();
    }
  });

  if (searchInput) {
    searchInput.addEventListener("input", (e) => renderSearch(e.target.value));
  }

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    if (installBtn) installBtn.style.display = "inline-flex";
    if (installBanner) installBanner.classList.add("show");
  });

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => null);
    });
  }

  renderCover();
})();
