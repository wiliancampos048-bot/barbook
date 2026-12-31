(function () {
  const appEl = document.getElementById("app");
  const searchEl = document.getElementById("chapterSearch");
  const btnCover = document.getElementById("btnCover");
  const btnStart = document.getElementById("btnStart");
  const btnIndex = document.getElementById("btnIndex");

  function getChapters() {
    if (Array.isArray(window.CHAPTERS) && window.CHAPTERS.length) return window.CHAPTERS;
    if (Array.isArray(window.chapters) && window.chapters.length) return window.chapters;
    return Array.from({ length: 42 }, (_, i) => ({
      number: i + 1,
      title: `Capítulo ${i + 1}`,
      summary: "Contenido modular de formación del Códice del Bartender.",
      content:
        "Capítulo cargado desde la estructura modular. Verifica que chapters.js exporte window.CHAPTERS con el texto completo de este módulo."
    }));
  }

  const chapters = getChapters();
  let currentIndex = null;

  function renderCover() {
    currentIndex = null;
    appEl.innerHTML = `
      <section class="cover-hero">
        <div class="cover-badge">
          Los Cócteles de Willian · Emprendimiento Willian Campos
        </div>
        <h2>Códice del Bartender</h2>
        <p class="cover-lead">
          Manual práctico y modular de formación a Bartender Integral, servicio de salón, técnicas de barra y repertorio clásico (${chapters.length} capítulos).
        </p>
        <div class="cover-actions">
          <button id="btnChapter1" class="btn btn-gold" type="button">Comenzar Capítulo 1</button>
          <button id="btnGlassware" class="btn btn-wine" type="button">Ver Índice de Capítulos</button>
        </div>
      </section>
    `;

    const btnChapter1 = document.getElementById("btnChapter1");
    const btnGlassware = document.getElementById("btnGlassware");
    if (btnChapter1) btnChapter1.addEventListener("click", () => renderChapter(0));
    if (btnGlassware) btnGlassware.addEventListener("click", () => renderIndex(""));
  }

  function renderChapter(index) {
    const safeIndex = Math.max(0, Math.min(chapters.length - 1, index));
    currentIndex = safeIndex;
    const ch = chapters[safeIndex];
    const num = ch.number || safeIndex + 1;
    const title = ch.title || `Capítulo ${num}`;
    const body = ch.content || ch.body || ch.text || ch.summary || "";

    appEl.innerHTML = `
      <article class="chapter-card">
        <div class="cover-badge">Capítulo ${num} de ${chapters.length}</div>
        <h2>${escapeHtml(title)}</h2>
        <div class="chapter-body">${escapeHtml(body)}</div>
        <div class="chapter-nav">
          <button id="prevChapter" class="btn btn-dark" type="button" ${safeIndex === 0 ? "disabled" : ""}>Anterior</button>
          <button id="backIndex" class="btn btn-wine" type="button">Índice</button>
          <button id="nextChapter" class="btn btn-gold" type="button" ${safeIndex === chapters.length - 1 ? "disabled" : ""}>Siguiente</button>
        </div>
      </article>
    `;

    document.getElementById("prevChapter")?.addEventListener("click", () => renderChapter(safeIndex - 1));
    document.getElementById("nextChapter")?.addEventListener("click", () => renderChapter(safeIndex + 1));
    document.getElementById("backIndex")?.addEventListener("click", () => renderIndex(searchEl?.value || ""));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderIndex(query = "") {
    currentIndex = null;
    const q = query.trim().toLowerCase();
    const filtered = chapters
      .map((ch, idx) => ({ ch, idx }))
      .filter(({ ch, idx }) => {
        if (!q) return true;
        const haystack = `${idx + 1} ${ch.title || ""} ${ch.summary || ""} ${ch.content || ""}`.toLowerCase();
        return haystack.includes(q);
      });

    const itemsHtml = filtered
      .map(({ ch, idx }) => {
        const num = ch.number || idx + 1;
        const title = ch.title || `Capítulo ${num}`;
        return `
          <button class="chapter-item" type="button" data-idx="${idx}">
            <strong>Capítulo ${num}</strong>
            <span>${escapeHtml(title)}</span>
          </button>
        `;
      })
      .join("");

    appEl.innerHTML = `
      <section class="index-box">
        <div class="cover-badge">Índice General (${filtered.length} de ${chapters.length})</div>
        <h2>Capítulos del Códice</h2>
        <div class="index-list">
          ${itemsHtml || "<p>No se encontraron capítulos con ese término.</p>"}
        </div>
      </section>
    `;

    appEl.querySelectorAll(".chapter-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-idx"));
        renderChapter(idx);
      });
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  btnCover?.addEventListener("click", renderCover);
  btnStart?.addEventListener("click", () => renderChapter(0));
  btnIndex?.addEventListener("click", () => renderIndex(searchEl?.value || ""));

  searchEl?.addEventListener("input", (e) => {
    const val = e.target.value;
    if (val.trim().length > 0 || currentIndex === null) {
      renderIndex(val);
    }
  });

  renderCover();
})();
