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
  const filtersGroupEl = document.getElementById("web-filters-group");
  const originEl = document.getElementById("web-origin");
  const sortSelect = document.getElementById("web-sort");
  const chipsEl = document.getElementById("quick-chips");
  const amazonSearchBtn = document.getElementById("amazon-search-btn");
  const loadMoreWrap = document.getElementById("web-load-more-wrap");
  const loadMoreBtn = document.getElementById("web-load-more-btn");
  const comparatorEl = document.getElementById("comparador");
  const mobileBottomNav = document.getElementById("mobile-bottom-nav");
  const mobileMenuToggle = document.getElementById("mobile-menu-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const scrollTopBtn = document.getElementById("scroll-top-btn");
  const toastEl = document.getElementById("dd-toast");

  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl || !msg) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 2400);
  }

  function scrollToComparator(focusSearch = false) {
    if (comparatorEl) {
      comparatorEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    if (focusSearch && searchInput) {
      setTimeout(() => {
        searchInput.focus({ preventScroll: true });
      }, 320);
    }
  }

  function syncCategoryUI(category) {
    tabsEl?.querySelectorAll(".tab-btn").forEach((b) => {
      const isActive = b.dataset.category === category;
      b.classList.toggle("active", isActive);
      b.setAttribute("aria-selected", String(isActive));
    });
    mobileBottomNav?.querySelectorAll("[data-bnav-cat]").forEach((b) => {
      b.classList.toggle("active", b.dataset.bnavCat === category);
    });
  }

  function switchCategory(category, { scroll = false } = {}) {
    state.category = category || "all";
    state.query = "";
    if (searchInput) searchInput.value = "";
    syncClearButton();
    syncCategoryUI(state.category);
    if (state.category === "coupons") {
      filtersGroupEl?.classList.add("hidden");
      loadMoreWrap?.classList.add("hidden");
      fetchCoupons();
    } else {
      filtersGroupEl?.classList.remove("hidden");
      fetchItems({ append: false });
    }
    if (scroll) scrollToComparator(false);
  }

  function runQuickSearch(query, { scroll = false } = {}) {
    const q = String(query || "").trim();
    if (!q) return;
    if (searchInput) searchInput.value = q;
    state.query = q;
    if (state.category === "coupons") {
      state.category = "all";
      syncCategoryUI("all");
      filtersGroupEl?.classList.remove("hidden");
    }
    syncClearButton();
    fetchItems({ append: false });
    if (scroll) scrollToComparator(false);
  }

  function syncAmazonLink() {
    if (!amazonSearchBtn) return;
    const q = state.query.trim();
    if (q) {
      amazonSearchBtn.href = `https://www.amazon.com.br/s?k=${encodeURIComponent(q)}&tag=${AMAZON_TAG}`;
      amazonSearchBtn.textContent = `Ver "${q.slice(0, 20)}${q.length > 20 ? "…" : ""}" na Amazon BR ↗`;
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

  function formatSales(n) {
    const num = Number(n || 0);
    if (num >= 1000) return `${(num / 1000).toFixed(1).replace(".", ",")}k vendas`;
    return `${num} vendas`;
  }

  function copyCodeText(code, btnEl) {
    if (!code) return;
    const origText = btnEl?.textContent || "";
    const done = () => {
      showToast(`✓ Cupom ${code} copiado!`);
      if (!btnEl) return;
      btnEl.textContent = "✓ Copiado!";
      btnEl.classList.add("copied");
      setTimeout(() => {
        btnEl.textContent = origText;
        btnEl.classList.remove("copied");
      }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).then(done).catch(done);
    } else {
      done();
    }
  }

  function buildCardHtml(d) {
    const dropText = d.savings_percent > 0 ? `-${d.savings_percent}% DROP` : "MENOR PREÇO";
    const oldHtml =
      d.reference_price && d.reference_price > d.best_price
        ? `<span class="deal-old">${formatBRL(d.reference_price)}</span>`
        : "";

    const isLocalBr = d.is_local_br !== undefined ? Boolean(d.is_local_br) : d.source !== "aliexpress";
    let originBadge = "";
    if (isLocalBr && d.source === "aliexpress") {
      originBadge = `<span class="origin-tag br">🇧🇷 Estoque BR • Sem taxa</span>`;
    } else if (isLocalBr) {
      originBadge = `<span class="origin-tag br">🇧🇷 Brasil</span>`;
    } else {
      originBadge = `<span class="origin-tag intl" title="Sujeito a impostos de importação no checkout do AliExpress">🌍 Importado (+ taxas)</span>`;
    }

    const promoBadge =
      d.promo_tag && d.promo_tag !== "Estoque BR"
        ? `<span class="promo-tag">🔥 ${escapeHtml(d.promo_tag)}</span>`
        : "";

    const socialParts = [];
    if (d.rating) socialParts.push(`⭐ ${escapeHtml(d.rating)}`);
    if (Number(d.sales_count || 0) >= 10) socialParts.push(formatSales(d.sales_count));
    const socialHtml = socialParts.length
      ? `<div class="deal-social">${socialParts.join(" • ")}</div>`
      : "";

    const couponHtml = d.coupon
      ? `
        <div class="deal-coupon">
          <span class="deal-coupon-info" title="${escapeHtml(d.coupon.title)}">🎟️ Cupom: <strong>${escapeHtml(d.coupon.code)}</strong></span>
          <button type="button" class="btn-copy-mini" data-copy="${escapeHtml(d.coupon.code)}">Copiar</button>
        </div>
      `
      : "";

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
              ${promoBadge}
            </div>
            <h3 class="deal-title" title="${escapeHtml(d.title)}">
              <a href="${escapeHtml(d.affiliate_url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(d.title)}</a>
            </h3>
            <div class="deal-meta">
              <span class="deal-store">${escapeHtml(d.store)}</span>
              <span>${d.stores_compared > 1 ? `${d.stores_compared} lojas comparadas` : "Verificada"}</span>
            </div>
            ${socialHtml}
          </div>
        </div>
        ${couponHtml}
        <div class="deal-bottom">
          <div class="deal-prices">
            ${oldHtml}
            <span class="deal-now">${formatBRL(d.best_price)}</span>
          </div>
          <a class="btn btn-primary btn-xs" href="${escapeHtml(d.affiliate_url)}" target="_blank" rel="noopener noreferrer">Ver oferta ↗</a>
        </div>
        ${subOffersHtml}
      </article>
    `;
  }

  function buildCouponCardHtml(c) {
    const expStr = c.expires_at
      ? `Válido até ${new Date(c.expires_at).toLocaleDateString("pt-BR")}`
      : "Cupom ativo verificado";
    return `
      <article class="coupon-card">
        <div class="coupon-top">
          <span class="coupon-store">🏪 ${escapeHtml(c.store)}</span>
          <span class="coupon-exp">${escapeHtml(expStr)}</span>
        </div>
        <h3 class="coupon-title">${escapeHtml(c.title)}</h3>
        <div class="coupon-code-row">
          <code class="coupon-code">${escapeHtml(c.code)}</code>
          <button type="button" class="btn btn-primary btn-xs btn-copy-go" data-copy="${escapeHtml(c.code)}" data-url="${escapeHtml(c.affiliate_url)}">
            Copiar e ir ↗
          </button>
        </div>
      </article>
    `;
  }

  async function fetchCoupons() {
    if (state.loading) return;
    state.loading = true;
    showSkeletons(6);
    subtitleEl.textContent = "Buscando cupons verificados ativos nas lojas parceiras...";
    try {
      const data = await apiFetchJson("/api/coupons");
      const list = Array.isArray(data.coupons) ? data.coupons : [];
      if (!list.length) {
        subtitleEl.textContent = "Nenhum cupom ativo no momento.";
        resultsEl.innerHTML = `
          <div class="empty-state">
            <p>Nenhum cupom ativo encontrado agora.</p>
            <p class="empty-hint">Volte em breve — atualizamos os cupons automaticamente.</p>
          </div>
        `;
        return;
      }
      subtitleEl.textContent = `${list.length} cupons verificados ativos (toque pra copiar o código e abrir a loja)`;
      resultsEl.innerHTML = list.map(buildCouponCardHtml).join("");
    } catch (_err) {
      subtitleEl.textContent = "Erro ao carregar cupons.";
      resultsEl.innerHTML = `<div class="empty-state"><p>Não foi possível carregar os cupons agora.</p></div>`;
    } finally {
      state.loading = false;
    }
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
      imgEl.parentElement?.classList.add("has-product");
      imgEl.addEventListener(
        "error",
        () => {
          imgEl.src = "assets/icon128.png";
          imgEl.parentElement?.classList.remove("has-product");
        },
        { once: true }
      );
    }
    if (cardEl && item.affiliate_url) {
      cardEl.href = item.affiliate_url;
      cardEl.target = "_blank";
      cardEl.rel = "noopener noreferrer";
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
      const liveCount = Number(data?.cached_offers?.live || 0);
      const couponsCount = Number(data?.active_coupons || 0);
      const isMobile = window.innerWidth <= 480;
      statusTextEl.textContent =
        liveCount > 0
          ? isMobile
            ? `${liveCount.toLocaleString("pt-BR")} drops`
            : `Ao vivo • ${liveCount.toLocaleString("pt-BR")} ofertas`
          : "Ao vivo";
      statusPillEl.classList.add("online");
      if (liveCount > 0) {
        counterEl.textContent =
          couponsCount > 0
            ? `${liveCount.toLocaleString("pt-BR")} ofertas • ${couponsCount} cupons`
            : `${liveCount.toLocaleString("pt-BR")} ofertas ativas`;
      }
    } catch (_err) {
      statusTextEl.textContent = "Reconectando...";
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
              <p class="empty-hint">Tente limpar o filtro de origem ou buscar termos como <em>placa de video</em>, <em>SSD NVMe</em>, <em>teclado mecanico</em> ou <em>One Piece</em>.</p>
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
              <p class="empty-hint">Experimente mudar o filtro para <strong>Todas</strong>.</p>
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

  // Mobile Menu Drawer
  function closeDrawer() {
    if (!mobileDrawer || !mobileMenuToggle) return;
    mobileDrawer.hidden = true;
    mobileMenuToggle.setAttribute("aria-expanded", "false");
    mobileMenuToggle.classList.remove("is-open");
  }

  mobileMenuToggle?.addEventListener("click", () => {
    if (!mobileDrawer) return;
    const isOpen = !mobileDrawer.hidden;
    mobileDrawer.hidden = isOpen;
    mobileMenuToggle.setAttribute("aria-expanded", String(!isOpen));
    mobileMenuToggle.classList.toggle("is-open", !isOpen);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeDrawer();
  });

  document.querySelectorAll(".drawer-link").forEach((link) => {
    link.addEventListener("click", () => closeDrawer());
  });

  document.querySelectorAll("[data-open-coupons='true']").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      closeDrawer();
      switchCategory("coupons", { scroll: true });
    });
  });

  // Mobile Bottom Bar Navigation
  mobileBottomNav?.addEventListener("click", (e) => {
    const btn = e.target.closest(".bnav-btn");
    if (!btn) return;
    if (btn.dataset.bnavAction === "search") {
      scrollToComparator(true);
      return;
    }
    const cat = btn.dataset.bnavCat;
    if (cat) {
      switchCategory(cat, { scroll: true });
    }
  });

  // Clickable Category Tags in #categorias
  document.querySelectorAll(".tag-btn[data-query]").forEach((btn) => {
    btn.addEventListener("click", () => {
      runQuickSearch(btn.dataset.query, { scroll: true });
    });
  });

  // Scroll to top button
  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTopBtn) return;
      scrollTopBtn.classList.toggle("hidden", window.scrollY < 720);
    },
    { passive: true }
  );

  scrollTopBtn?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // Search & Filter Events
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
    if (!q) {
      state.query = "";
      fetchItems({ append: false });
      return;
    }
    runQuickSearch(q, { scroll: false });
  });

  chipsEl.addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    runQuickSearch(chip.dataset.query || "", { scroll: false });
  });

  tabsEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".tab-btn");
    if (!btn) return;
    switchCategory(btn.dataset.category || "all", { scroll: false });
  });

  resultsEl.addEventListener("click", (e) => {
    const mini = e.target.closest(".btn-copy-mini");
    if (mini) {
      copyCodeText(mini.dataset.copy, mini);
      return;
    }
    const go = e.target.closest(".btn-copy-go");
    if (go) {
      copyCodeText(go.dataset.copy, go);
      if (go.dataset.url) {
        window.open(go.dataset.url, "_blank", "noopener,noreferrer");
      }
    }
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

  // URL params (?q=termo ou ?cat=pc|manga|coupons)
  const urlParams = new URLSearchParams(window.location.search);
  const initialQ = urlParams.get("q");
  const initialCat = urlParams.get("cat");
  if (initialCat && ["all", "pc", "manga", "coupons"].includes(initialCat)) {
    state.category = initialCat;
    syncCategoryUI(initialCat);
  }
  if (initialQ && initialQ.trim().length >= 2) {
    searchInput.value = initialQ.trim();
    state.query = initialQ.trim();
    syncClearButton();
  }

  // --- PWA: Service Worker + Botão "Instalar App" em 1 clique ---
  const navInstallBtn = document.getElementById("nav-install-btn");
  const heroInstallBtn = document.getElementById("hero-install-btn");
  const drawerInstallBtn = document.getElementById("drawer-install-btn");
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
    drawerInstallBtn?.classList.remove("hidden");
  }

  function hideInstallButtons() {
    navInstallBtn?.classList.add("hidden");
    heroInstallBtn?.classList.add("hidden");
    drawerInstallBtn?.classList.add("hidden");
    iosTipEl?.classList.add("hidden");
  }

  async function triggerInstall() {
    closeDrawer();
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
      iosTipEl.scrollIntoView({ behavior: "smooth", block: "center" });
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
    showToast("✓ App DesconDrop instalado!");
  });

  if (isIOS && !isStandalone) {
    showInstallButtons();
  }

  navInstallBtn?.addEventListener("click", triggerInstall);
  heroInstallBtn?.addEventListener("click", triggerInstall);
  drawerInstallBtn?.addEventListener("click", triggerInstall);
  iosTipClose?.addEventListener("click", () => iosTipEl?.classList.add("hidden"));

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }

  checkHealth();
  if (state.category === "coupons") {
    filtersGroupEl?.classList.add("hidden");
    fetchCoupons();
  } else {
    fetchItems({ append: false });
  }
})();
