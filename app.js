(function () {
  const appEl = document.getElementById("app");
  const searchEl = document.getElementById("chapterSearch");
  const btnCover = document.getElementById("btnCover");
  const btnStart = document.getElementById("btnStart");
  const btnIndex = document.getElementById("btnIndex");

  const GLOSSARY = [
    { term: "Mise en place", def: "Preparación, limpieza y organización previa de insumos, herramientas, hielo y cristalería antes de abrir la estación." },
    { term: "Jigger", def: "Dosificador metálico de doble medida para estandarizar onzas o mililitros, proteger el costeo y evitar variaciones entre rondas." },
    { term: "Shake (Batido)", def: "Agitación firme y controlada en coctelera para enfriar rápido, diluir y emulsionar cítricos, jarabes, cremas o destilados." },
    { term: "Stir (Refrescado)", def: "Rotación suave con cuchara de bar en vaso mezclador para enfriar y diluir sin airear ni enturbiar mezclas de perfil sedoso." },
    { term: "Double Strain (Doble colado)", def: "Uso simultáneo de colador de barra y malla fina para retener pulpa, semillas, hierbas trituradas o astillas de hielo." },
    { term: "FIFO", def: "Rotación de inventario donde lo primero en entrar es lo primero en salir; obligatoria en jugos, jarabes, lácteos y guarniciones." },
    { term: "Build (Directo)", def: "Armado del trago directamente en el vaso de servicio respetando orden de hielo, destilado, modificadores y completamento." },
    { term: "Twist / Zest", def: "Corte de piel cítrica expresado sobre la superficie para liberar aceites esenciales antes del primer sorbo." }
  ];

  function ensureExtrasNav() {
    const nav = document.querySelector(".header-actions");
    if (!nav || document.getElementById("btnCalc")) return;

    const btnCalc = document.createElement("button");
    btnCalc.id = "btnCalc";
    btnCalc.className = "btn btn-dark";
    btnCalc.type = "button";
    btnCalc.textContent = "Calculadora";

    const btnGlossary = document.createElement("button");
    btnGlossary.id = "btnGlossary";
    btnGlossary.className = "btn btn-dark";
    btnGlossary.type = "button";
    btnGlossary.textContent = "Glosario";

    const btnFarewell = document.createElement("button");
    btnFarewell.id = "btnFarewell";
    btnFarewell.className = "btn btn-wine";
    btnFarewell.type = "button";
    btnFarewell.textContent = "Despedida";

    nav.appendChild(btnCalc);
    nav.appendChild(btnGlossary);
    nav.appendChild(btnFarewell);

    btnCalc.addEventListener("click", renderCalculator);
    btnGlossary.addEventListener("click", renderGlossary);
    btnFarewell.addEventListener("click", renderFarewell);
  }

  function getChapters() {
    if (Array.isArray(window.CHAPTERS) && window.CHAPTERS.length) return window.CHAPTERS;
    if (Array.isArray(window.chapters) && window.chapters.length) return window.chapters;
    return [];
  }

  const chapters = getChapters();
  let currentIndex = null;

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getChapterBodyHtml(ch) {
    if (Array.isArray(ch.paragraphs) && ch.paragraphs.length) {
      return ch.paragraphs
        .map((p) => `<p class="chapter-p">${escapeHtml(p)}</p>`)
        .join("");
    }
    const fallback = ch.content || ch.body || ch.text || ch.summary || "";
    if (!fallback) {
      return `<p class="chapter-p">Contenido en preparación para este capítulo.</p>`;
    }
    return fallback
      .split(/\n+/)
      .map((p) => `<p class="chapter-p">${escapeHtml(p)}</p>`)
      .join("");
  }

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

    document.getElementById("btnChapter1")?.addEventListener("click", () => renderChapter(0));
    document.getElementById("btnGlassware")?.addEventListener("click", () => renderIndex(""));
  }

  function renderChapter(index) {
    if (!chapters.length) {
      appEl.innerHTML = `
        <section class="chapter-card">
          <h2>Sin capítulos cargados</h2>
          <p class="chapter-p">Verifica que chapters.js defina window.CHAPTERS sin errores de sintaxis.</p>
        </section>
      `;
      return;
    }

    const safeIndex = Math.max(0, Math.min(chapters.length - 1, index));
    currentIndex = safeIndex;
    const ch = chapters[safeIndex];
    const num = ch.num || ch.number || safeIndex + 1;
    const title = ch.title || `Capítulo ${num}`;
    const stage = ch.stage ? ` · ${ch.stage}` : "";
    const bodyHtml = getChapterBodyHtml(ch);

    appEl.innerHTML = `
      <article class="chapter-card">
        <div class="cover-badge">Capítulo ${num} de ${chapters.length}${escapeHtml(stage)}</div>
        <h2>${escapeHtml(title)}</h2>
        <div class="chapter-body">${bodyHtml}</div>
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
        const pText = Array.isArray(ch.paragraphs) ? ch.paragraphs.join(" ") : "";
        const haystack = `${ch.num || idx + 1} ${ch.stage || ""} ${ch.title || ""} ${pText}`.toLowerCase();
        return haystack.includes(q);
      });

    const itemsHtml = filtered
      .map(({ ch, idx }) => {
        const num = ch.num || ch.number || idx + 1;
        const title = ch.title || `Capítulo ${num}`;
        const stage = ch.stage ? `<small class="chapter-stage">${escapeHtml(ch.stage)}</small>` : "";
        return `
          <button class="chapter-item" type="button" data-idx="${idx}">
            <strong>Capítulo ${num}</strong>
            <span>${escapeHtml(title)}</span>
            ${stage}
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

  function renderCalculator() {
    currentIndex = null;
    appEl.innerHTML = `
      <section class="chapter-card">
        <div class="cover-badge">Herramienta Técnica · Estimación de Alcohol</div>
        <h2>Calculadora de Consumo y Unidades</h2>
        <p class="chapter-p">
          Calcula los gramos de etanol puro y las unidades estándar servidas a partir del volumen (ml), la graduación alcohólica (% ABV) y el número de copas.
        </p>
        <div class="chapter-body">
          <p class="chapter-p">
            <label for="calcMl">Volumen por servicio (ml): </label>
            <input id="calcMl" class="search-input" type="number" min="1" step="1" value="60" />
          </p>
          <p class="chapter-p">
            <label for="calcAbv">Graduación (% vol): </label>
            <input id="calcAbv" class="search-input" type="number" min="0" max="100" step="0.5" value="40" />
          </p>
          <p class="chapter-p">
            <label for="calcDrinks">Cantidad de copas / tragos: </label>
            <input id="calcDrinks" class="search-input" type="number" min="1" step="1" value="1" />
          </p>
          <button id="btnCalcRun" class="btn btn-gold" type="button">Calcular Etanol</button>
          <div id="calcResult" class="chapter-body"></div>
        </div>
      </section>
    `;

    const runCalc = () => {
      const ml = Math.max(0, Number(document.getElementById("calcMl")?.value || 0));
      const abv = Math.max(0, Math.min(100, Number(document.getElementById("calcAbv")?.value || 0)));
      const drinks = Math.max(0, Number(document.getElementById("calcDrinks")?.value || 0));
      const pureMl = ml * (abv / 100) * drinks;
      const grams = pureMl * 0.789;
      const units = grams / 10;

      const out = document.getElementById("calcResult");
      if (out) {
        out.innerHTML = `
          <p class="chapter-p"><strong>Alcohol puro estimado:</strong> ${pureMl.toFixed(1)} ml (${grams.toFixed(1)} g de etanol).</p>
          <p class="chapter-p"><strong>Unidades estándar (10 g):</strong> ${units.toFixed(2)} unidades.</p>
          <p class="chapter-p"><strong>Criterio de barra:</strong> Usa este dato para orientar ritmos de servicio, hidratación y consumo responsable.</p>
        `;
      }
    };

    document.getElementById("btnCalcRun")?.addEventListener("click", runCalc);
    runCalc();
  }

  function renderGlossary() {
    currentIndex = null;
    const rows = GLOSSARY.map(
      (item) => `
        <div class="chapter-card">
          <div class="cover-badge">Término de Barra</div>
          <h2>${escapeHtml(item.term)}</h2>
          <p class="chapter-p">${escapeHtml(item.def)}</p>
        </div>
      `
    ).join("");

    appEl.innerHTML = `
      <section class="index-box">
        <div class="cover-badge">Referencia Rápida</div>
        <h2>Glosario del Códice</h2>
        <div class="chapter-body">${rows}</div>
      </section>
    `;
  }

  function renderFarewell() {
    currentIndex = null;
    appEl.innerHTML = `
      <section class="chapter-card">
        <div class="cover-badge">Cierre y Legado</div>
        <h2>Palabra Final de la Cohorte</h2>
        <p class="chapter-p">
          Un buen bartender no se mide por el ruido de la estación ni por la prisa del despacho, sino por la dignidad con la que sostiene su uniforme, su medida y el respeto hacia quien se sienta a su barra.
        </p>
        <p class="chapter-p">
          Que este códice acompañe cada práctica, cada servicio y cada nueva generación formada bajo el sello de Los Cócteles de Willian.
        </p>
        <p class="chapter-p">
          <strong>Los Cócteles de Willian · Emprendimiento Willian Campos · RIF: J-50833687-9</strong>
        </p>
      </section>
    `;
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

  ensureExtrasNav();
  renderCover();
})();
