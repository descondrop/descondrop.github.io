(function () {
  const API_ENDPOINTS = [
    "https://api.descondrop.com",
    "https://43.157.187.122.sslip.io",
  ];
  const AMAZON_TAG = "descondrop-20";
  const PAGE_SIZE = 12;

  const state = {
    category: "all",
    origin: "all",
    sort: "default",
    query: "",
    offset: 0,
    total: 0,
    hasMore: false,
    loading: false,
  };

  const resultsEl = document.getElementById("web-results");
  const subtitleEl = document.getElementById("results-subtitle");
  const counterEl = document.getElementById("live-counter");
  const statusPillEl = document.getElementById("api-status-pill");
  const statusTextEl = document.getElementById("api-status-text");
  const searchForm = document.getElementById("web-search-form");
  const searchInput = document.getElementById("web-search-input");
  const searchClearBtn = document.getElementById("web-search-clear");
  const tabsEl = document.getElementById("web-tabs");
  const originEl = document.getElementById("web-origin");
  const sortSelect = document.getElementById("web-sort");
  const chipsEl = document.getElementById("quick-chips");
  const amazonSearchBtn = document.getElementById("amazon-search-btn");
  const loadMoreWrap = document.getElementById("web-load-more-wrap");
  const loadMoreBtn = document.getElementById("web-load-more-btn");

  function syncAmazonLink() {
    if (!amazonSearchBtn) return;
    const q = state.query.trim();
    if (q) {
      amazonSearchBtn.href = `https://www.amazon.com.br/s?k=${encodeURIComponent(q)}&tag=${AMAZON_TAG}`;
      amazonSearchBtn.textContent = `Ver "${q.slice(0, 22)}${q.length > 22 ? "…" : ""}" na Amazon BR ↗`;
      amazonSearchBtn.classList.remove("hidden");
    } else if (state.category === "manga") {
      amazonSearchBtn.href = `https://www.amazon.com.br/s?k=manga&tag=${AMAZON_TAG}`;
      amazonSearchBtn.textContent = "Ver Mangás na Amazon BR ↗";
      amazonSearchBtn.classList.remove("hidden");
    } else if (state.category === "pc") {
      amazonSearchBtn.href = `https://www.amazon.com.br/s?k=pc+gamer+hardware&tag=${AMAZON_TAG}`;
      amazonSearchBtn.textContent = "Ver PC Gamer na Amazon BR ↗";
      amazonSearchBtn.classList.remove("hidden");
    } else {
      amazonSearchBtn.href = `https://www.amazon.com.br/gp/goldbox?tag=${AMAZON_TAG}`;
      amazonSearchBtn.textContent = "Ofertas na Amazon BR ↗";
      amazonSearchBtn.classList.remove("hidden");
    }
  }

  function formatBRL(v) {
    return Number(v || 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  async function apiFetchJson(path) {
    let lastErr = null;
    for (const base of API_ENDPOINTS) {
      try {
        const resp = await fetch(`${base}${path}`, { method: "GET" });
        if (resp.ok) {
          return await resp.json();
        }
        lastErr = new Error(`HTTP ${resp.status}`);
      } catch (err) {
        lastErr = err;
      }
    }
    throw lastErr || new Error("API indisponível");
  }

  function showSkeletons(count = 6) {
    resultsEl.innerHTML = Array.from({ length: count })
      .map(() => `<div class="skeleton-card"></div>`)
      .join("");
    loadMoreWrap.classList.add("hidden");
  }

  function buildCardHtml(d) {
    const dropText = d.savings_percent > 0 ? `-${d.savings_percent}% DROP` : "MENOR PREÇO";
    const oldHtml =
      d.reference_price && d.reference_price > d.best_price
        ? `<span class="deal-old">${formatBRL(d.reference_price)}</span>`
        : "";
    const originBadge =
      d.source === "aliexpress"
        ? `<span class="origin-tag intl">Importado</span>`
        : `<span class="origin-tag br">Brasil</span>`;

    const thumbHtml = d.image_url
      ? `
        <a class="deal-thumb" href="${escapeHtml(d.affiliate_url)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(d.title)}">
          <img class="deal-img" src="${escapeHtml(d.image_url)}" alt="${escapeHtml(d.title)}" loading="lazy" referrerpolicy="no-referrer" />
        </a>
      `
      : `
        <a class="deal-thumb deal-thumb-fallback" href="${escapeHtml(d.affiliate_url)}" target="_blank" rel="noopener noreferrer">
          <img src="assets/icon128.png" alt="DesconDrop" />
        </a>
      `;

    const others = (d.offers || []).slice(1);
    const subOffersHtml = others.length
      ? `
        <div class="deal-subs">
          <div class="deal-sub-label">Mesmo modelo em outras lojas:</div>
          ${others
            .map(
              (o) => `
                <div class="deal-sub-row">
                  <a href="${escapeHtml(o.affiliate_url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(o.store)} ↗</a>
                  <strong>${formatBRL(o.price)}</strong>
                </div>
              `
            )
            .join("")}
        </div>
      `
      : "";

    return `
      <article class="deal-card">
        <div class="deal-top">
          ${thumbHtml}
          <div class="deal-info">
            <div class="deal-badges">
              <span class="pill-drop pill-sm">${dropText}</span>
              ${originBadge}
            </div>
            <h3 class="deal-title" title="${escapeHtml(d.title)}">
              <a href="${escapeHtml(d.affiliate_url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(d.title)}</a>
            </h3>
            <div class="deal-meta">
              <span class="deal-store">${escapeHtml(d.store)}</span>
              <span>${d.stores_compared > 1 ? `${d.stores_compared} lojas comparadas` : "Oferta verificada"}</span>
            </div>
          </div>
        </div>
        <div class="deal-bottom">
          <div class="deal-prices">
            <span class="deal-now">${formatBRL(d.best_price)}</span>
            ${oldHtml}
          </div>
          <a class="btn btn-primary btn-xs" href="${escapeHtml(d.affiliate_url)}" target="_blank" rel="noopener noreferrer">Ver oferta ↗</a>
        </div>
        ${subOffersHtml}
      </article>
    `;
  }

  function bindImageFallbacks() {
    resultsEl.querySelectorAll("img.deal-img:not([data-bound])").forEach((img) => {
      img.dataset.bound = "1";
      img.addEventListener("error", () => {
        img.src = "assets/icon128.png";
        img.parentElement?.classList.add("deal-thumb-fallback");
      });
    });
  }

  function updateHeroHighlight(item) {
    if (!item) return;
    const titleEl = document.getElementById("hero-highlight-title");
    const subEl = document.getElementById("hero-highlight-sub");
    const pillEl = document.getElementById("hero-highlight-pill");
    const imgEl = document.getElementById("hero-highlight-img");
    const cardEl = document.getElementById("hero-highlight");

    if (titleEl) titleEl.textContent = item.title;
    if (subEl) {
      const oldPart =
        item.reference_price > item.best_price
          ? ` (de ${formatBRL(item.reference_price)})`
          : "";
      subEl.textContent = `${formatBRL(item.best_price)}${oldPart} • ${item.store}`;
    }
    if (pillEl) {
      pillEl.textContent = item.savings_percent > 0 ? `-${item.savings_percent}% DROP` : "MENOR PREÇO";
    }
    if (imgEl && item.image_url) {
      imgEl.src = item.image_url;
      imgEl.classList.add("is-product");
      imgEl.addEventListener("error", () => {
        imgEl.src = "assets/icon128.png";
        imgEl.classList.remove("is-product");
      }, { once: true });
    }
    if (cardEl && item.affiliate_url) {
      cardEl.style.cursor = "pointer";
      cardEl.onclick = () => window.open(item.affiliate_url, "_blank", "noopener,noreferrer");
    }
  }

  function updateLoadMore() {
    if (!state.hasMore) {
      loadMoreWrap.classList.add("hidden");
      return;
    }
    const remaining = Math.max(0, state.total - state.offset);
    const nextBatch = Math.min(PAGE_SIZE, remaining || PAGE_SIZE);
    loadMoreBtn.disabled = false;
    loadMoreBtn.textContent =
      remaining > 0
        ? `Mostrar mais (+${nextBatch} • restam ${remaining})`
        : "Mostrar mais ofertas";
    loadMoreWrap.classList.remove("hidden");
  }

  async function checkHealth() {
    try {
      const data = await apiFetchJson("/health");
      const liveCount = data?.cached_offers?.live || 0;
      const providers = Array.isArray(data?.providers) ? data.providers.join(" + ") : "live";
      statusTextEl.textContent = `Online • ${providers}`;
      statusPillEl.classList.add("online");
      if (liveCount > 0) {
        counterEl.textContent = `${liveCount} ofertas monitoradas`;
      }
    } catch (_err) {
      statusTextEl.textContent = "API instável";
      statusPillEl.classList.add("offline");
    }
  }

  async function fetchItems({ append = false } = {}) {
    if (state.loading) return;
    state.loading = true;
    syncAmazonLink();

    if (!append) {
      state.offset = 0;
      state.total = 0;
      state.hasMore = false;
      showSkeletons(6);
    } else {
      loadMoreBtn.disabled = true;
      loadMoreBtn.textContent = "Carregando mais...";
    }

    try {
      let items = [];
      let total = 0;
      let hasMore = false;

      if (state.query) {
        subtitleEl.textContent = `Buscando ofertas para "${state.query}"...`;
        const qs = new URLSearchParams({
          q: state.query,
          offset: String(state.offset),
          limit: String(PAGE_SIZE),
          origin: state.origin,
          sort: state.sort,
        });
        const data = await apiFetchJson(`/api/compare?${qs.toString()}`);
        items = Array.isArray(data.products) ? data.products : [];
        total = Number(data.total_products || items.length);
        hasMore = Boolean(data.has_more);

        if (!append && !items.length) {
          subtitleEl.textContent = `Nenhuma oferta encontrada para "${state.query}" com os filtros atuais.`;
          resultsEl.innerHTML = `
            <div class="empty-state">
              <p>Nenhum produto encontrado para <strong>"${escapeHtml(state.query)}"</strong>.</p>
              <p class="empty-hint">Tente limpar o filtro de loja ou buscar termos como <em>placa de video</em>, <em>SSD NVMe</em>, <em>teclado mecanico</em> ou <em>One Piece</em>.</p>
            </div>
          `;
          loadMoreWrap.classList.add("hidden");
          return;
        }
        subtitleEl.textContent =
          total === 1
            ? `1 produto encontrado para "${state.query}"`
            : `${total} produtos encontrados para "${state.query}"`;
      } else {
        const qs = new URLSearchParams({
          category: state.category,
          offset: String(state.offset),
          limit: String(PAGE_SIZE),
          origin: state.origin,
          sort: state.sort,
        });
        const data = await apiFetchJson(`/api/deals?${qs.toString()}`);
        items = Array.isArray(data.deals) ? data.deals : [];
        total = Number(data.total || items.length);
        hasMore = Boolean(data.has_more);

        if (!append && !items.length) {
          subtitleEl.textContent = "Nenhuma oferta disponível com essa combinação de filtros.";
          resultsEl.innerHTML = `
            <div class="empty-state">
              <p>Nenhuma oferta encontrada nessa categoria/origem agora.</p>
              <p class="empty-hint">Experimente mudar o filtro para <strong>Todas as lojas</strong>.</p>
            </div>
          `;
          loadMoreWrap.classList.add("hidden");
          return;
        }

        const catLabel =
          state.category === "pc"
            ? "PC Gamer & Hardware"
            : state.category === "manga"
            ? "Mangás & Colecionáveis"
            : "PC Gamer e Mangás";
        subtitleEl.textContent = `Mostrando melhores drops de ${catLabel} (${total} ofertas disponíveis)`;

        if (!append && state.category === "all" && state.origin === "all" && items[0]) {
          updateHeroHighlight(items[0]);
        }
      }

      const html = items.map(buildCardHtml).join("");
      if (!append) {
        resultsEl.innerHTML = html;
      } else {
        resultsEl.insertAdjacentHTML("beforeend", html);
      }

      state.offset += items.length;
      state.total = total;
      state.hasMore = hasMore;
      bindImageFallbacks();
      updateLoadMore();
    } catch (_err) {
      if (!append) {
        subtitleEl.textContent = "Não foi possível carregar as ofertas agora.";
        resultsEl.innerHTML = `
          <div class="empty-state">
            <p>Erro ao conectar na API do DesconDrop.</p>
            <p class="empty-hint">Tente recarregar a página em alguns segundos.</p>
          </div>
        `;
      } else {
        updateLoadMore();
      }
    } finally {
      state.loading = false;
    }
  }

  function syncClearButton() {
    if (searchInput.value.trim()) {
      searchClearBtn.classList.remove("hidden");
    } else {
      searchClearBtn.classList.add("hidden");
    }
  }

  searchInput.addEventListener("input", syncClearButton);

  searchClearBtn.addEventListener("click", () => {
    searchInput.value = "";
    state.query = "";
    syncClearButton();
    fetchItems({ append: false });
    searchInput.focus();
  });

  searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = searchInput.value.trim();
    state.query = q;
    syncClearButton();
    fetchItems({ append: false });
  });

  chipsEl.addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    const q = chip.dataset.query || "";
    searchInput.value = q;
    state.query = q;
    syncClearButton();
    fetchItems({ append: false });
  });

  tabsEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".tab-btn");
    if (!btn) return;
    tabsEl.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.category = btn.dataset.category || "all";
    state.query = "";
    searchInput.value = "";
    syncClearButton();
    fetchItems({ append: false });
  });

  originEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".pill-toggle");
    if (!btn) return;
    originEl.querySelectorAll(".pill-toggle").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.origin = btn.dataset.origin || "all";
    fetchItems({ append: false });
  });

  sortSelect.addEventListener("change", () => {
    state.sort = sortSelect.value || "default";
    fetchItems({ append: false });
  });

  loadMoreBtn.addEventListener("click", () => {
    fetchItems({ append: true });
  });

  // Permite abrir links diretos com ?q=termo ou ?cat=pc|manga (usado pelos atalhos do PWA)
  const urlParams = new URLSearchParams(window.location.search);
  const initialQ = urlParams.get("q");
  const initialCat = urlParams.get("cat");
  if (initialCat && ["all", "pc", "manga"].includes(initialCat)) {
    state.category = initialCat;
    tabsEl.querySelectorAll(".tab-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.category === initialCat);
    });
  }
  if (initialQ && initialQ.trim().length >= 2) {
    searchInput.value = initialQ.trim();
    state.query = initialQ.trim();
    syncClearButton();
  }

  // --- PWA: Service Worker + Botão "Instalar App" em 1 clique ---
  const navInstallBtn = document.getElementById("nav-install-btn");
  const heroInstallBtn = document.getElementById("hero-install-btn");
  const iosTipEl = document.getElementById("ios-install-tip");
  const iosTipClose = document.getElementById("ios-tip-close");

  let deferredInstallPrompt = null;
  const isStandalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;
  const isIOS =
    /iphone|ipad|ipod/i.test(window.navigator.userAgent || "") && !window.MSStream;

  function showInstallButtons() {
    if (isStandalone) return;
    navInstallBtn?.classList.remove("hidden");
    heroInstallBtn?.classList.remove("hidden");
  }

  function hideInstallButtons() {
    navInstallBtn?.classList.add("hidden");
    heroInstallBtn?.classList.add("hidden");
    iosTipEl?.classList.add("hidden");
  }

  async function triggerInstall() {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      try {
        const choice = await deferredInstallPrompt.userChoice;
        if (choice && choice.outcome === "accepted") {
          hideInstallButtons();
        }
      } catch (_err) {
        // Ignora cancelamento
      }
      deferredInstallPrompt = null;
      return;
    }
    if (isIOS && iosTipEl) {
      iosTipEl.classList.remove("hidden");
    }
  }

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    showInstallButtons();
  });

  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    hideInstallButtons();
  });

  if (isIOS && !isStandalone) {
    showInstallButtons();
  }

  navInstallBtn?.addEventListener("click", triggerInstall);
  heroInstallBtn?.addEventListener("click", triggerInstall);
  iosTipClose?.addEventListener("click", () => iosTipEl?.classList.add("hidden"));

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }

  checkHealth();
  fetchItems({ append: false });
})();
