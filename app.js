(function () {
  const DEFAULT_API_ENDPOINTS = ["https://api.descondrop.com"];
  const AMAZON_TAG = "descondrop-20";
  const GOOGLE_ADS_OUTBOUND_SEND_TO = "AW-18641721657/dCY4CN2w8s4dELmyiLlF";
  const GOOGLE_ADS_RETENTION_SEND_TO = "AW-18641721657/08b0CKSxv9EdELmyiLlF";
  const EDGE_EXTENSION_URL =
    "https://microsoftedge.microsoft.com/addons/detail/ejifabgcjnmlibonbahcldfiohmpihen";
  const FIREFOX_EXTENSION_URL =
    "https://addons.mozilla.org/pt-BR/firefox/addon/descondrop/";
  const EDGE_INVITE_DISMISS_KEY = "dd_edge_invite_dismissed_v1";
  const FIREFOX_INVITE_DISMISS_KEY = "dd_firefox_invite_dismissed_v1";
  const RECENT_SEARCHES_KEY = "dd_recent_searches_v1";
  const PAGE_SIZE = 24;
  const MAX_PAGINATION_OFFSET = 5000;

  const POPULAR_SEARCH_TERMS = [
    { label: "RTX 4060", cat: "pc", tag: "GPU" },
    { label: "RTX 5060", cat: "pc", tag: "GPU" },
    { label: "RTX 5070", cat: "pc", tag: "GPU" },
    { label: "RX 7600", cat: "pc", tag: "GPU" },
    { label: "Ryzen 5 5500", cat: "pc", tag: "CPU" },
    { label: "Ryzen 5 5600", cat: "pc", tag: "CPU" },
    { label: "Ryzen 7 5700X", cat: "pc", tag: "CPU" },
    { label: "Ryzen 7 7700X", cat: "pc", tag: "CPU" },
    { label: "Intel Core i5", cat: "pc", tag: "CPU" },
    { label: "SSD NVMe 1TB", cat: "pc", tag: "SSD" },
    { label: "Memória RAM DDR4 16GB", cat: "pc", tag: "RAM" },
    { label: "Memória RAM DDR5", cat: "pc", tag: "RAM" },
    { label: "Placa-Mãe B550", cat: "pc", tag: "Placa-Mãe" },
    { label: "Fonte 650W", cat: "pc", tag: "Fonte" },
    { label: "Water Cooler 240mm", cat: "pc", tag: "Cooling" },
    { label: "Monitor Gamer 144Hz", cat: "pc", tag: "Monitor" },
    { label: "Teclado Mecânico", cat: "pc", tag: "Periférico" },
    { label: "Mouse Gamer Sem Fio", cat: "pc", tag: "Periférico" },
    { label: "Headset Gamer", cat: "pc", tag: "Áudio" },
    { label: "One Piece", cat: "manga", tag: "Mangá" },
    { label: "Berserk", cat: "manga", tag: "Mangá" },
    { label: "Vagabond", cat: "manga", tag: "Mangá" },
    { label: "Demon Slayer", cat: "manga", tag: "Mangá" },
    { label: "Jujutsu Kaisen", cat: "manga", tag: "Mangá" },
    { label: "Chainsaw Man", cat: "manga", tag: "Mangá" },
    { label: "Death Note", cat: "manga", tag: "Mangá" },
    { label: "Naruto", cat: "manga", tag: "Mangá" },
    { label: "Dragon Ball", cat: "manga", tag: "Mangá" },
    { label: "Overlord", cat: "manga", tag: "Mangá" },
    { label: "Box Mangá", cat: "manga", tag: "Coleção" },
  ];

  const VALID_CATEGORIES = new Set(["all", "pc", "manga", "coupons"]);
  const PC_NICHES = [
    { id: "gpu", label: "Placas de Vídeo", group: "pc" },
    { id: "cpu", label: "Processadores", group: "pc" },
    { id: "storage", label: "SSDs & RAM", group: "pc" },
    { id: "monitor", label: "Monitores", group: "pc" },
    { id: "peripherals", label: "Periféricos", group: "pc" },
    { id: "setup", label: "Setup & Áudio", group: "pc" },
    { id: "consoles", label: "Consoles & Controles", group: "pc" },
    { id: "hardware_other", label: "Placas-Mãe & Fontes", group: "pc" },
  ];
  const MANGA_NICHES = [
    { id: "shonen", label: "Shonen Hits", group: "manga" },
    { id: "seinen", label: "Seinen & Clássicos", group: "manga" },
    { id: "manga_editions", label: "Boxes & Edições", group: "manga" },
  ];
  const ALL_NICHES = [...PC_NICHES, ...MANGA_NICHES];
  const NICHE_MAP = Object.fromEntries(ALL_NICHES.map((n) => [n.id, n]));
  const VALID_NICHES = new Set(["all", ...ALL_NICHES.map((n) => n.id)]);

  const PLATFORMS = [
    { id: "all", label: "Todas", provider: "all", store: "" },
    { id: "kabum", label: "KaBuM!", provider: "awin", store: "KaBuM!" },
    { id: "gigantec", label: "Gigantec", provider: "awin", store: "Gigantec" },
    { id: "shopee", label: "Shopee BR", provider: "shopee", store: "" },
    { id: "aliexpress", label: "AliExpress", provider: "aliexpress", store: "" },
    { id: "lomadee", label: "Lojas BR", provider: "lomadee", store: "" },
    { id: "amazon", label: "Amazon BR", provider: "amazon", store: "" },
  ];
  const PLATFORM_MAP = Object.fromEntries(PLATFORMS.map((p) => [p.id, p]));
  const PROVIDER_LABELS = {
    all: "Todas",
    awin: "KaBuM! & Gigantec",
    shopee: "Shopee BR",
    aliexpress: "AliExpress",
    lomadee: "Lojas BR",
    amazon: "Amazon BR",
  };
  const VALID_PROVIDERS = new Set(["all", "awin", "shopee", "aliexpress", "lomadee", "amazon"]);
  const VALID_ORIGINS = new Set(["all", "br", "intl"]);

  const SORT_OPTIONS = [
    { id: "default", label: "🔥 Ofertas Brabas" },
    { id: "discount", label: "📉 Maior desconto" },
    { id: "price_asc", label: "💰 Menor preço" },
    { id: "price_desc", label: "💎 Maior preço" },
  ];
  const SORT_MAP = Object.fromEntries(SORT_OPTIONS.map((s) => [s.id, s.label]));
  const VALID_SORTS = new Set(SORT_OPTIONS.map((s) => s.id));

  const bodyDataset = document.body?.dataset || {};
  const inferredAssetPrefix = /(?:^|\/)(?:categorias|cupons|ofertas)\//i.test(
    window.location.pathname || ""
  )
    ? "../"
    : "";
  const assetPrefix =
    typeof bodyDataset.assetPrefix === "string" && bodyDataset.assetPrefix !== ""
      ? bodyDataset.assetPrefix
      : inferredAssetPrefix;
  const initialCouponStore = String(bodyDataset.couponStore || "").trim();
  const skipBootFeed = bodyDataset.noBootFeed === "1";
  const rawInitialCat = String(
    bodyDataset.initialCat || bodyDataset.initialCategory || ""
  )
    .trim()
    .toLowerCase();
  const baseCategory = VALID_CATEGORIES.has(rawInitialCat) ? rawInitialCat : "all";
  const baseNiche = VALID_NICHES.has(bodyDataset.initialNiche)
    ? bodyDataset.initialNiche
    : "all";
  const rawInitialProvider = String(bodyDataset.initialProvider || "")
    .trim()
    .toLowerCase();
  const baseProvider = VALID_PROVIDERS.has(rawInitialProvider)
    ? rawInitialProvider
    : "all";
  const baseStore = String(bodyDataset.initialStore || "").trim();
  const rawInitialOrigin = String(bodyDataset.initialOrigin || "")
    .trim()
    .toLowerCase();
  const baseOrigin = VALID_ORIGINS.has(rawInitialOrigin)
    ? rawInitialOrigin
    : "all";
  const fallbackIconUrl = `${assetPrefix}assets/icon128.png`;

  function isLoopbackHost(hostname) {
    return hostname === "127.0.0.1" || hostname === "localhost";
  }

  function resolveApiConfig() {
    const params = new URLSearchParams(window.location.search);
    const rawApi = params.get("api");
    if (rawApi && isLoopbackHost(window.location.hostname)) {
      try {
        const parsed = new URL(rawApi);
        if (
          (parsed.protocol === "http:" || parsed.protocol === "https:") &&
          isLoopbackHost(parsed.hostname)
        ) {
          return {
            endpoints: [`${parsed.protocol}//${parsed.host}${parsed.pathname.replace(/\/+$/, "")}`],
            loopbackApiParam: rawApi,
          };
        }
      } catch (_err) {
        // ignore invalid loopback api override
      }
    }
    return { endpoints: DEFAULT_API_ENDPOINTS, loopbackApiParam: null };
  }

  const { endpoints: API_ENDPOINTS, loopbackApiParam } = resolveApiConfig();

  const state = {
    category: baseCategory,
    niche: baseNiche,
    provider: baseProvider,
    store: baseStore,
    origin: baseOrigin,
    minPrice: "",
    maxPrice: "",
    minDiscount: "",
    couponOnly: false,
    multiStoreOnly: false,
    sort: "default",
    query: "",
    view: "grid",
    offset: 0,
    total: 0,
    hasMore: false,
    loading: false,
    availableStores: [],
    tickerPopulated: false,
    tickerCategory: null,
    heroPopulated: false,
    activeCouponsCount: 0,
    verifiedCatalogTotal: 0,
  };

  let heroSlides = [];
  let heroSlideIdx = 0;
  let heroAutoTimer = null;
  let heroPaused = false;
  let heroControlsBound = false;
  let heroRenderSeq = 0;

  const HERO_ENTERPRISE_RE = /\b(enterprise|dc600|datacenter|data center|para servidor|servidor de ia|servidor gpu|rackmount)\b/i;

  const HERO_NICHE_LABELS = {
    gpu: "🎮 Placa de Vídeo",
    cpu: "⚡ Processador",
    monitor: "🖥️ Monitor Gamer",
    storage: "💾 SSD & Memória",
    peripherals: "⌨️ Periférico",
    setup: "🎙️ Setup & Áudio",
    consoles: "🎮 Consoles & Controles",
    hardware_other: "🔧 Placas-Mãe & Fontes",
    seinen: "📚 Mangá Seinen",
    shonen: "📚 Mangá Shonen",
    manga_editions: "📚 Mangá",
  };

  const HERO_FILLER_RE = /\b(semi[\s-]?mecanico|membrana|adaptador|cabo|conector|extensor|hub usb|pasta termica|suporte|braco articulado|microfone de lapela|lapela|lightbar|barra de luz|mousepad|mouse pad|adesivo|pelicula|capa|case|keycap|tecla avulsa|chaveiro|caneca|funko|pelucia|camiseta|almofada|poster|quadro|kit teclado e mouse|cooler fan|ventoinha|fan \d+mm|knup|exbom|multilaser|bright|hoopson|lehmox|hayom|tomate|k-mex)\b/i;

  const HERO_HEAVYWEIGHT_RE = /\b(rtx\s?\d{3,4}|rx\s?\d{3,4}|radeon|geforce|ryzen\s?[579]|core\s?i[579]|ssd\s?nvme|m\.2|pcie|ddr[45]|monitor\s?gamer|144hz|165hz|180hz|240hz|oled|ips|water\s?cooler|fonte\s?\d{3,4}w|80\s?plus|placa[\s-]?mae|b550|b650|x670|z790|box\s?manga|edicao de luxo|berserk|vagabond|one piece|akira|monster|vinland saga|death note)\b/i;

  let requestSeq = 0;
  let activeAbortController = null;
  let priceDebounceTimer = null;
  const loadedTitleSuggestions = new Map();

  // Utilities
  function safeHttpUrl(raw, fallback = null) {
    if (typeof raw !== "string") return fallback;
    const trimmed = raw.trim();
    if (!trimmed) return fallback;
    try {
      const parsed = new URL(trimmed);
      if ((parsed.protocol === "https:" || parsed.protocol === "http:") && parsed.hostname) {
        return parsed.href;
      }
    } catch (_err) {
      // Reject malformed, relative, javascript:, data:, vbscript:, etc.
    }
    return fallback;
  }

  function cleanDisplayTitle(raw) {
    let text = String(raw || "");
    if (!text) return "";
    for (let i = 0; i < 2; i += 1) {
      const decoded = text
        .replace(/&quot;/gi, '"')
        .replace(/&#0*34;/gi, '"')
        .replace(/&#x0*22;/gi, '"')
        .replace(/&apos;/gi, "'")
        .replace(/&#0*39;/gi, "'")
        .replace(/&#x0*27;/gi, "'")
        .replace(/&nbsp;/gi, " ")
        .replace(/&#0*160;/gi, " ")
        .replace(/&amp;/gi, "&");
      if (decoded === text) break;
      text = decoded;
    }
    return text.replace(/\u00A0/g, " ").replace(/\s+/g, " ").trim();
  }

  function buildGoFallbackQuery(rawTitle) {
    const clean = cleanDisplayTitle(rawTitle);
    if (!clean) return "";
    if (clean.length <= 60) return clean;
    const cut = clean.slice(0, 60);
    const lastSpace = cut.lastIndexOf(" ");
    return (lastSpace >= 15 ? cut.slice(0, lastSpace) : cut).trim();
  }

  function resolveOutboundUrl(item, fallback = null) {
    const src = String(item?.source || "").trim().toLowerCase();
    if (item && (src === "aliexpress" || src === "aliexpress_promo")) {
      const base = API_ENDPOINTS[0] || "https://api.descondrop.com";
      const qVal = buildGoFallbackQuery(item.title);
      const appendQ = (urlStr) => {
        if (!qVal) return urlStr;
        try {
          const parsed = new URL(urlStr);
          if (!parsed.searchParams.has("q")) parsed.searchParams.set("q", qVal);
          return parsed.href;
        } catch (_err) {
          return urlStr;
        }
      };
      if (typeof item.go_url === "string" && item.go_url.trim()) {
        const goPath = item.go_url.trim();
        const candidate = goPath.startsWith("/go/") ? `${base}${goPath}` : goPath;
        const safeGo = safeHttpUrl(candidate, null);
        if (safeGo) return appendQ(safeGo);
      }
      const rawId = item.id !== undefined && item.id !== null ? item.id : item.offer_id;
      const numId = Number(rawId);
      if (Number.isInteger(numId) && numId > 0) {
        const safeIdGo = safeHttpUrl(`${base}/go/${numId}`, null);
        if (safeIdGo) return appendQ(safeIdGo);
      }
    }
    return safeHttpUrl(item?.affiliate_url, fallback);
  }

  function getCardFallbackSpec(item) {
    const t = normalizeText(item?.title);
    const n = String(item?.niche || "");
    const cat = String(item?.category || "");
    if (cat === "manga" || n === "shonen" || n === "seinen" || n === "manga_editions") {
      return {
        label: "Mangá & Coleção",
        svg: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v17H6.5A2.5 2.5 0 0 0 4 22V5.5z"/><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H12v17h5.5A2.5 2.5 0 0 1 20 22V5.5z"/>',
      };
    }
    if (n === "gpu" || /\b(rtx|rx\s?\d|radeon|geforce|placa de video)\b/.test(t)) {
      return {
        label: "Placa de Vídeo",
        svg: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="9" cy="12" r="2.6"/><circle cx="15.5" cy="12" r="2.6"/>',
      };
    }
    if (n === "cpu" || /\b(ryzen|processador|core i[3579])\b/.test(t)) {
      return {
        label: "Processador",
        svg: '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
      };
    }
    if (n === "monitor" || /\b(monitor|144hz|165hz|180hz|240hz|odyssey)\b/.test(t)) {
      return {
        label: "Monitor Gamer",
        svg: '<rect x="2.5" y="4" width="19" height="12.5" rx="2"/><path d="M9 20h6M12 16.5V20"/>',
      };
    }
    if (n === "storage" || /\b(ssd|nvme|memoria|ddr4|ddr5|ram)\b/.test(t)) {
      return {
        label: "SSD & Memória",
        svg: '<rect x="4" y="6" width="16" height="12" rx="2"/><path d="M8 10h8M8 14h5"/>',
      };
    }
    if (n === "setup" || /\b(microfone|fifine|webcam|stream|soundbar|caixa de som|cadeira|mesa)\b/.test(t)) {
      return {
        label: "Setup & Áudio",
        svg: '<rect x="9" y="3" width="6" height="10" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v4M8 21h8"/>',
      };
    }
    if (n === "consoles" || /\b(controle|gamepad|joystick|ps5|xbox|nintendo|switch|dualsense)\b/.test(t)) {
      return {
        label: "Consoles & Controles",
        svg: '<rect x="2.5" y="7" width="19" height="10" rx="4"/><path d="M7.5 10v4M5.5 12h4"/><circle cx="15.5" cy="11" r="0.9"/><circle cx="17.5" cy="13" r="0.9"/>',
      };
    }
    if (n === "peripherals" || /\b(teclado|mouse|headset|fone)\b/.test(t)) {
      return {
        label: "Periféricos Gamer",
        svg: '<rect x="2.5" y="6.5" width="19" height="11" rx="2"/><path d="M6 10.5h.01M9.5 10.5h.01M13 10.5h.01M16.5 10.5h.01M7.5 14h9"/>',
      };
    }
    if (n === "hardware_other" || /\b(placa[\s-]?mae|fonte|water\s?cooler|gabinete|cooler|b550|b650|a520)\b/.test(t)) {
      return {
        label: "Placas-Mãe & Fontes",
        svg: '<path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5M2 12l10 5 10-5"/>',
      };
    }
    return {
      label: "Hardware Oficial",
      svg: '<path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5M2 12l10 5 10-5"/>',
    };
  }

  function renderCardFallbackInner(item) {
    const spec = getCardFallbackSpec(item);
    const originText = item?.is_local_br === false ? "Importado" : "Estoque BR";
    return (
      `<div class="dd-hw-fallback">` +
      `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${spec.svg}</svg>` +
      `<span class="dd-hw-fallback-cat">${escapeHtml(spec.label)}</span>` +
      `<span class="dd-hw-fallback-store">${escapeHtml(item?.store || "Loja Oficial")} · ${originText}</span>` +
      `</div>`
    );
  }

  function isBlockedCrossOriginImageHost(hostname) {
    const h = String(hostname || "").toLowerCase();
    return (
      h === "gigantec.com.br" ||
      h.endsWith(".gigantec.com.br") ||
      h === "images.awin.com" ||
      h.endsWith(".awin.com") ||
      h === "awin1.com" ||
      h.endsWith(".awin1.com") ||
      h === "productserve.com" ||
      h.endsWith(".productserve.com") ||
      h === "shopinfo.vteximg.com.br"
    );
  }

  function safeRenderableImageUrl(raw, fallback = null) {
    const safe = safeHttpUrl(raw, null);
    if (!safe) return fallback;
    try {
      const parsed = new URL(safe);
      if (isBlockedCrossOriginImageHost(parsed.hostname)) return fallback;
      const p = parsed.pathname.toLowerCase();
      if (p.endsWith(".gif") || p.includes("placeholder") || p.includes("no-image") || p.includes("noimage")) {
        return fallback;
      }
    } catch (_err) {
      return fallback;
    }
    return safe;
  }

  function collectCardImageUrls(item) {
    const out = [];
    const seen = new Set();
    const pushUrl = (raw) => {
      const safe = safeRenderableImageUrl(raw, null);
      if (!safe || seen.has(safe)) return;
      seen.add(safe);
      out.push(safe);
    };
    pushUrl(item?.image_url);
    if (Array.isArray(item?.offers)) {
      for (const off of item.offers) {
        pushUrl(off?.image_url);
      }
    }
    return out;
  }

  function resolveCardImageUrl(item) {
    const urls = collectCardImageUrls(item);
    return urls.length > 0 ? urls[0] : null;
  }
  function prefersReducedMotion() {
    return (
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  function formatBRL(v) {
    return Number(v || 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  function formatSales(n) {
    const num = Number(n || 0);
    if (num >= 1000) return `${(num / 1000).toFixed(1).replace(".", ",")}k`;
    return String(num);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function normalizeText(value) {
    return String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  function sanitizePriceBound(raw) {
    const str = String(raw ?? "").trim();
    if (!str) return "";
    const num = Number(str.replace(",", "."));
    if (!Number.isFinite(num) || num < 0) return "";
    return String(num);
  }

  const BR_FLAG_SVG_INNER =
    '<svg viewBox="0 0 28 20" fill="none" xmlns="http://www.w3.org/2000/svg" focusable="false">' +
    '<rect width="28" height="20" rx="2.5" fill="#009c3b"/>' +
    '<polygon points="14,2.2 25.2,10 14,17.8 2.8,10" fill="#ffdf00"/>' +
    '<circle cx="14" cy="10" r="4.75" fill="#002776"/>' +
    '<path d="M9.42 8.75Q14.35 7.95 18.72 10.55A4.75 4.75 0 0 1 18.37 11.85Q14.15 9.35 9.25 10.05A4.75 4.75 0 0 1 9.42 8.75Z" fill="#fff"/>' +
    "</svg>";

  function renderBrFlagSvg(cls = "dd-flag-br") {
    return `<span class="${cls}" aria-hidden="true">${BR_FLAG_SVG_INNER}</span>`;
  }

  const STORE_BRANDS = {
    kabum: {
      id: "kabum",
      label: "KaBuM!",
      accent: "#FF6500",
      img: "assets/stores/kabum.png",
    },
    gigantec: {
      id: "gigantec",
      label: "Gigantec",
      accent: "#38BDF8",
      img: "assets/stores/gigantec.png",
      lightBg: true,
    },
    shopee: {
      id: "shopee",
      label: "Shopee",
      accent: "#EE4D2D",
      img: "assets/stores/shopee.png",
    },
    aliexpress: {
      id: "aliexpress",
      label: "AliExpress",
      accent: "#FF4747",
      img: "assets/stores/aliexpress.png",
    },
    amazon: {
      id: "amazon",
      label: "Amazon BR",
      accent: "#FF9900",
      img: "assets/stores/amazon.png",
    },
    pichau: {
      id: "pichau",
      label: "Pichau",
      accent: "#E11D48",
      img: "assets/stores/pichau.png",
      lightBg: true,
    },
    terabyte: {
      id: "terabyte",
      label: "Terabyte",
      accent: "#F97316",
      img: "assets/stores/terabyte.png",
      lightBg: true,
    },
    magalu: {
      id: "magalu",
      label: "Magalu",
      accent: "#0086FF",
      img: "assets/stores/magalu.png",
    },
    livrariascuritiba: {
      id: "livrariascuritiba",
      label: "Livrarias Curitiba",
      accent: "#0284C7",
      img: "assets/stores/livrariascuritiba.png",
      lightBg: true,
    },
    mundosinfinitos: {
      id: "mundosinfinitos",
      label: "Mundos Infinitos",
      accent: "#38BDF8",
      img: "assets/stores/mundosinfinitos.png",
    },
    bookstore: {
      id: "bookstore",
      label: "Livraria",
      accent: "#BE185D",
      svg:
        '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" focusable="false">' +
        '<rect width="24" height="24" rx="5.5" fill="#BE185D"/>' +
        '<path d="M4.8 7.4C4.8 6.8 5.3 6.3 5.9 6.3H9.2C10.5 6.3 11.6 7 12 8C12.4 7 13.5 6.3 14.8 6.3H18.1C18.7 6.3 19.2 6.8 19.2 7.4V16.6C19.2 17.1 18.7 17.6 18.2 17.6H14.6C13.4 17.6 12.4 18.1 12 18.9C11.6 18.1 10.6 17.6 9.4 17.6H5.8C5.3 17.6 4.8 17.1 4.8 16.6V7.4Z" fill="#FFFFFF"/>' +
        '<path d="M12 8V18.6" stroke="#BE185D" stroke-width="1.35" stroke-linecap="round"/>' +
        '<path d="M14.6 6.3H16.8V10.6L15.7 9.7L14.6 10.6V6.3Z" fill="#F59E0B"/>' +
        "</svg>",
    },
    generic: {
      id: "generic",
      label: "Loja",
      accent: "#64748B",
      svg:
        '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" focusable="false">' +
        '<rect width="24" height="24" rx="5.5" fill="#1E293B"/>' +
        '<rect x="0.75" y="0.75" width="22.5" height="22.5" rx="4.75" stroke="#475569" stroke-width="1.2"/>' +
        '<path d="M5.5 9.5L6.7 6H17.3L18.5 9.5C18.5 10.7 17.5 11.6 16.3 11.6C15.5 11.6 14.8 11.2 14.4 10.6C14 11.2 13.3 11.6 12.5 11.6H11.5C10.7 11.6 10 11.2 9.6 10.6C9.2 11.2 8.5 11.6 7.7 11.6C6.5 11.6 5.5 10.7 5.5 9.5Z" fill="#A3E635"/>' +
        '<path d="M7 12.6H17V18H7V12.6ZM10.6 14.4V18H13.4V14.4H10.6Z" fill="#E2E8F0"/>' +
        "</svg>",
    },
  };

  function getStoreBrandMeta(storeName, source = "") {
    const st = normalizeText(storeName);
    const src = normalizeText(source);

    const detectDirectBrand = (text) => {
      if (!text) return null;
      if (text.includes("kabum")) return STORE_BRANDS.kabum;
      if (text.includes("gigantec")) return STORE_BRANDS.gigantec;
      if (text.includes("pichau")) return STORE_BRANDS.pichau;
      if (text.includes("terabyte")) return STORE_BRANDS.terabyte;
      if (text.includes("magalu") || text.includes("magazine luiza")) return STORE_BRANDS.magalu;
      if (text.includes("amazon")) return STORE_BRANDS.amazon;
      if (text.includes("aliexpress") || text.includes("ali express")) return STORE_BRANDS.aliexpress;
      if (text.includes("livrarias curitiba") || text.includes("livraria curitiba")) {
        return STORE_BRANDS.livrariascuritiba;
      }
      if (text.includes("mundos infinitos")) {
        return STORE_BRANDS.mundosinfinitos;
      }
      if (
        text.includes("leitura") ||
        text.includes("panini") ||
        text.includes("newpop") ||
        text.includes("comix") ||
        text.includes("martins fontes") ||
        /\bjbc\b/.test(text)
      ) {
        return STORE_BRANDS.bookstore;
      }
      if (text.includes("shopee")) return STORE_BRANDS.shopee;
      return null;
    };

    const isShopeeOrigin = src === "shopee" || st.includes("shopee");
    if (isShopeeOrigin) {
      const subText = st.replace(/\bshopee\b/g, " ").trim();
      const subBrand = detectDirectBrand(subText);
      if (subBrand && subBrand.id !== "shopee") {
        return {
          ...STORE_BRANDS.shopee,
          subBrand,
          label: `${STORE_BRANDS.shopee.label} • ${subBrand.label}`,
        };
      }
      return STORE_BRANDS.shopee;
    }

    const direct = detectDirectBrand(st);
    if (direct) return direct;

    if (src === "aliexpress") return STORE_BRANDS.aliexpress;
    if (src === "amazon") return STORE_BRANDS.amazon;

    return STORE_BRANDS.generic;
  }

  function renderBrandMarkInner(brand) {
    if (brand.img) {
      return `<img class="dd-store-logo-img" src="${escapeHtml(assetPrefix + brand.img)}" alt="" width="20" height="20" loading="lazy" decoding="async" />`;
    }
    return brand.svg || "";
  }

  function renderStoreLogo(storeName, source = "", size = "sm") {
    const meta = getStoreBrandMeta(storeName, source);
    const sz = size === "xs" || size === "md" ? size : "sm";
    const mainLight = meta.lightBg ? " is-light-bg" : "";
    if (meta.subBrand) {
      const subLight = meta.subBrand.lightBg ? " is-light-bg" : "";
      return (
        `<span class="dd-store-logo-dual is-${sz}" aria-hidden="true">` +
        `<span class="dd-store-logo is-${sz} brand-${meta.id}${mainLight}">${renderBrandMarkInner(meta)}</span>` +
        `<span class="dd-store-logo is-${sz} brand-${meta.subBrand.id}${subLight} is-sub">${renderBrandMarkInner(meta.subBrand)}</span>` +
        `</span>`
      );
    }
    return `<span class="dd-store-logo is-${sz} brand-${meta.id}${mainLight}" aria-hidden="true">${renderBrandMarkInner(meta)}</span>`;
  }

  const toastEl = document.getElementById("dd-toast");
  let toastTimer = null;
  function showToast(msg, durationMs = 2300) {
    if (!toastEl || !msg) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), durationMs);
  }

  function syncExecCopy(text) {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "0";
      ta.style.left = "-9999px";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.focus({ preventScroll: true });
      ta.select();
      ta.setSelectionRange(0, text.length);
      const copied = document.execCommand("copy");
      document.body.removeChild(ta);
      return Boolean(copied);
    } catch (_err) {
      return false;
    }
  }

  function showCopyFeedback(text, toastMsg, btnEl, succeeded) {
    if (btnEl && !btnEl.dataset.origLabel) {
      btnEl.dataset.origLabel = btnEl.textContent || "Copiar";
    }
    const orig = btnEl?.dataset.origLabel || "";
    if (!succeeded) {
      showToast(`Não foi possível copiar automaticamente — código: ${text}`, 3200);
      return;
    }
    showToast(toastMsg || "✓ Copiado!");
    if (!btnEl) return;
    clearTimeout(Number(btnEl.dataset.copyTimer || 0));
    btnEl.textContent = "✓ Copiado!";
    btnEl.classList.add("copied");
    const timerId = setTimeout(() => {
      btnEl.textContent = orig;
      btnEl.classList.remove("copied");
    }, 1700);
    btnEl.dataset.copyTimer = String(timerId);
  }

  function copyText(text, toastMsg, btnEl) {
    if (!text) return Promise.resolve(false);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard
        .writeText(text)
        .then(() => {
          showCopyFeedback(text, toastMsg, btnEl, true);
          return true;
        })
        .catch(() => {
          const ok = syncExecCopy(text);
          showCopyFeedback(text, toastMsg, btnEl, ok);
          return ok;
        });
    }
    const ok = syncExecCopy(text);
    showCopyFeedback(text, toastMsg, btnEl, ok);
    return Promise.resolve(ok);
  }

  function copyAndOpenOffer(code, toastMsg, btnEl, rawUrl, meta) {
    const safeGoUrl = safeHttpUrl(rawUrl, null);
    const openOffer = () => {
      if (safeGoUrl) {
        trackOutboundConversion(meta);
        window.open(safeGoUrl, "_blank", "noopener,noreferrer");
      }
    };
    if (code) {
      if (syncExecCopy(code)) {
        showCopyFeedback(code, toastMsg, btnEl, true);
        openOffer();
        return;
      }
      copyText(code, toastMsg, btnEl).finally(openOffer);
      return;
    }
    openOffer();
  }

  async function apiFetchJson(path, signal) {
    let lastErr = null;
    for (const base of API_ENDPOINTS) {
      try {
        const resp = await fetch(`${base}${path}`, {
          method: "GET",
          headers: { "X-DD-Client": "web-v1" },
          signal,
        });
        if (resp.ok) return await resp.json();
        lastErr = new Error(`HTTP ${resp.status}`);
      } catch (err) {
        if (err && err.name === "AbortError") throw err;
        lastErr = err;
      }
    }
    throw lastErr || new Error("API indisponível");
  }

  // Mount the custom-dark 2-column sidebar controls dynamically (100% DRY across Home + 6 SEO pages!)
  const sidebarMount = document.getElementById("filter-sidebar");
  if (sidebarMount && !sidebarMount.dataset.mounted) {
    sidebarMount.dataset.mounted = "1";
    sidebarMount.innerHTML = `
      <div class="sidebar-handle" aria-hidden="true"></div>
      <div class="sidebar-top">
        <div class="sidebar-title">🎛️ Filtros do Radar</div>
        <div style="display:flex;align-items:center;gap:6px;">
          <button type="button" id="sidebar-clear-btn" class="btn-link-clear hidden">Limpar</button>
          <button type="button" id="sidebar-close-btn" class="sidebar-close" aria-label="Fechar filtros">×</button>
        </div>
      </div>

      <div class="f-block">
        <div class="f-label">Categoria</div>
        <div class="cat-grid-pills" id="web-tabs" role="tablist">
          <button type="button" class="seg-btn active" data-category="all" role="tab" aria-selected="true">🔥 Todos</button>
          <button type="button" class="seg-btn" data-category="pc" role="tab" aria-selected="false">🖥️ PC Gamer</button>
          <button type="button" class="seg-btn" data-category="manga" role="tab" aria-selected="false">📚 Mangás</button>
          <button type="button" class="seg-btn seg-coupons" data-category="coupons" role="tab" aria-selected="false">🎟️ Cupons</button>
        </div>
      </div>

      <div class="f-block" data-hide-on-coupons="1">
        <div class="f-label">Envio &amp; Taxas</div>
        <div class="origin-bar" id="web-origin">
          <button type="button" class="origin-btn active" data-origin="all">Todas</button>
          <button type="button" class="origin-btn" data-origin="br">${renderBrFlagSvg()}<span>Brasil</span></button>
          <button type="button" class="origin-btn" data-origin="intl">🌍 Import.</button>
        </div>
      </div>

      <div class="f-block" data-hide-on-coupons="1">
        <div class="f-label">Nicho</div>
        <div class="niche-list" id="web-niches" role="group" aria-label="Filtrar por nicho">
          <button type="button" class="niche-chip active" data-niche="all" data-niche-group="all">Todos</button>
          ${ALL_NICHES.map(
            (n) =>
              `<button type="button" class="niche-chip" data-niche="${n.id}" data-niche-group="${n.group}"><span class="n-dot"></span>${n.label}</button>`
          ).join("")}
        </div>
      </div>

      <div class="f-block" data-hide-on-coupons="1">
        <div class="f-label">Plataforma</div>
        <div class="platform-pills" id="web-provider-pills">
          ${PLATFORMS.map((p) => {
            const iconHtml =
              p.id === "all"
                ? ""
                : p.id === "lomadee"
                ? renderBrFlagSvg("dd-flag-br is-xs")
                : renderStoreLogo(p.store || p.label, p.provider, "xs");
            return `<button type="button" class="plat-pill${p.id === "all" ? " active" : ""}" data-platform="${p.id}" data-provider="${p.provider}" data-store="${escapeHtml(p.store)}">${iconHtml}<span>${p.label}</span></button>`;
          }).join("")}
        </div>
      </div>

      <div class="f-block" data-hide-on-coupons="1">
        <div class="f-label">
          <span>Loja específica</span>
          <span class="f-label-count hidden" id="store-count-pill"></span>
        </div>
        <div class="dd-popover-wrap" id="store-popover-wrap">
          <button type="button" class="dd-trigger" id="store-trigger" aria-expanded="false" aria-haspopup="listbox">
            <span class="dd-trigger-label" id="store-trigger-label">Todas as lojas</span>
            <svg class="dd-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
          </button>
          <div class="dd-menu hidden" id="store-menu" role="listbox">
            <input type="search" class="dd-menu-search" id="store-search-input" placeholder="Filtrar loja disponível..." autocomplete="off" />
            <div class="dd-menu-list" id="store-menu-list"></div>
          </div>
        </div>
      </div>

      <div class="f-block" data-hide-on-coupons="1">
        <div class="f-label">Faixa de preço</div>
        <div class="price-grid">
          <label class="price-box"><span>R$</span><input id="web-price-min" type="number" min="0" step="10" inputmode="decimal" placeholder="Mín" aria-label="Preço mínimo" /></label>
          <span class="price-dash">—</span>
          <label class="price-box"><span>R$</span><input id="web-price-max" type="number" min="0" step="10" inputmode="decimal" placeholder="Máx" aria-label="Preço máximo" /></label>
        </div>
        <div class="price-presets" id="price-presets">
          <button type="button" class="preset-btn" data-max="100">≤ R$100</button>
          <button type="button" class="preset-btn" data-max="300">≤ R$300</button>
          <button type="button" class="preset-btn" data-max="1000">≤ R$1k</button>
        </div>
      </div>

      <div class="f-block" data-hide-on-coupons="1">
        <div class="f-label">Desconto mínimo</div>
        <div class="discount-bar" id="web-discount-pills">
          <button type="button" class="disc-pill active" data-disc="">Todos</button>
          <button type="button" class="disc-pill" data-disc="15">15%+</button>
          <button type="button" class="disc-pill" data-disc="25">25%+</button>
          <button type="button" class="disc-pill" data-disc="40">40%+</button>
        </div>
      </div>

      <div class="f-block" data-hide-on-coupons="1">
        <button type="button" class="switch-row" id="multi-store-switch" role="switch" aria-checked="false">
          <span class="switch-label">⚖️ Comparado em 2+ lojas</span>
          <span class="switch-track"><span class="switch-thumb"></span></span>
        </button>
        <button type="button" class="switch-row" id="coupon-switch" role="switch" aria-checked="false">
          <span class="switch-label">🎟️ Só com cupom</span>
          <span class="switch-track"><span class="switch-thumb"></span></span>
        </button>
      </div>

      <div class="sidebar-mobile-footer">
        <button type="button" id="sidebar-apply-btn" class="btn btn-primary">Ver ofertas filtradas</button>
      </div>
    `;
  }

  // DOM References
  const resultsEl = document.getElementById("web-results");
  const subtitleEl = document.getElementById("results-subtitle");
  const counterEl = document.getElementById("live-counter");
  const statusPillEl = document.getElementById("api-status-pill");
  const statusTextEl = document.getElementById("api-status-text");
  const comparatorEl = document.getElementById("comparador");

  const headerSearchForm = document.getElementById("header-search-form");
  const headerSearchInput = document.getElementById("header-search-input");
  const headerSearchClear = document.getElementById("header-search-clear");

  const mobileSearchForm = document.getElementById("mobile-search-form");
  const mobileSearchInput = document.getElementById("mobile-search-input");
  const mobileSearchClear = document.getElementById("mobile-search-clear");

  const tabsEl = document.getElementById("web-tabs");
  const originEl = document.getElementById("web-origin");
  const nichesEl = document.getElementById("web-niches");
  const homeNichesEl = document.getElementById("home-niche-chips");
  const providerPillsEl = document.getElementById("web-provider-pills");
  const discountPillsEl = document.getElementById("web-discount-pills");
  const multiStoreSwitchEl = document.getElementById("multi-store-switch");
  const couponSwitchEl = document.getElementById("coupon-switch");
  const priceMinInput = document.getElementById("web-price-min");
  const priceMaxInput = document.getElementById("web-price-max");
  const pricePresetsEl = document.getElementById("price-presets");

  const storeTrigger = document.getElementById("store-trigger");
  const storeTriggerLabel = document.getElementById("store-trigger-label");
  const storeCountPill = document.getElementById("store-count-pill");
  const storeMenu = document.getElementById("store-menu");
  const storeSearchInput = document.getElementById("store-search-input");
  const storeMenuList = document.getElementById("store-menu-list");

  const sortTrigger = document.getElementById("sort-trigger");
  const sortTriggerLabel = document.getElementById("sort-trigger-label");
  const sortMenu = document.getElementById("sort-menu");

  const viewGridBtn = document.getElementById("view-grid-btn");
  const viewListBtn = document.getElementById("view-list-btn");

  const activeBarEl = document.getElementById("web-active-bar");
  const activeChipsEl = document.getElementById("web-active-chips");
  const resetFiltersBtn = document.getElementById("web-reset-filters");
  const sidebarClearBtn = document.getElementById("sidebar-clear-btn");

  const filterBackdrop = document.getElementById("filter-backdrop");
  const mobileFilterTrigger = document.getElementById("mobile-filter-trigger");
  const mobileFilterBadge = document.getElementById("mobile-filter-badge");
  const sidebarCloseBtn = document.getElementById("sidebar-close-btn");
  const sidebarApplyBtn = document.getElementById("sidebar-apply-btn");

  const chipsEl = document.getElementById("quick-chips");
  const amazonSearchBtn = document.getElementById("amazon-search-btn");
  const loadMoreWrap = document.getElementById("web-load-more-wrap");
  const loadMoreBtn = document.getElementById("web-load-more-btn");

  const mobileBottomNav = document.getElementById("mobile-bottom-nav");
  const mobileMenuToggle = document.getElementById("mobile-menu-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const scrollTopBtn = document.getElementById("scroll-top-btn");
  const tickerStrip = document.getElementById("live-ticker");
  const tickerTrack = document.getElementById("ticker-track");

  // Filter Drawer (Mobile Slide-Up Sheet)
  function openFilterSheet() {
    if (!sidebarMount) return;
    closeAllPopovers();
    closeNavDrawer();
    sidebarMount.classList.add("is-open");
    filterBackdrop?.classList.add("is-open");
    document.body.classList.add("drawer-open");
  }

  function closeFilterSheet() {
    sidebarMount?.classList.remove("is-open");
    filterBackdrop?.classList.remove("is-open");
    document.body.classList.remove("drawer-open");
  }

  mobileFilterTrigger?.addEventListener("click", openFilterSheet);
  sidebarCloseBtn?.addEventListener("click", closeFilterSheet);
  sidebarApplyBtn?.addEventListener("click", closeFilterSheet);
  filterBackdrop?.addEventListener("click", closeFilterSheet);

  // Mobile Top Nav Drawer
  function closeNavDrawer() {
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

  document.querySelectorAll(".drawer-link").forEach((l) => l.addEventListener("click", closeNavDrawer));

  // Popovers (Custom Dark Sort, Store Search & Search Autocomplete)
  let closeAllAutocomplete = () => {};

  function closeAllPopovers() {
    if (storeMenu) storeMenu.classList.add("hidden");
    if (storeTrigger) storeTrigger.setAttribute("aria-expanded", "false");
    if (sortMenu) sortMenu.classList.add("hidden");
    if (sortTrigger) sortTrigger.setAttribute("aria-expanded", "false");
  }

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".dd-popover-wrap")) {
      closeAllPopovers();
    }
    if (!e.target.closest("#header-search-form") && !e.target.closest("#mobile-search-form")) {
      closeAllAutocomplete();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeAllAutocomplete();
      closeAllPopovers();
      closeNavDrawer();
      closeFilterSheet();
      return;
    }
    // Keyboard shortcut "/" focuses header search
    if (
      e.key === "/" &&
      document.activeElement?.tagName !== "INPUT" &&
      document.activeElement?.tagName !== "TEXTAREA"
    ) {
      e.preventDefault();
      if (window.innerWidth > 768 && headerSearchInput) {
        headerSearchInput.focus();
      } else if (mobileSearchInput) {
        mobileSearchInput.focus();
      }
    }
  });

  // Sort Popover Wiring
  if (sortMenu) {
    sortMenu.innerHTML = SORT_OPTIONS.map(
      (opt) => `
        <button type="button" class="dd-option${opt.id === state.sort ? " selected" : ""}" data-sort="${opt.id}" role="option">
          <span>${opt.label}</span>
          <span class="dd-check">✓</span>
        </button>
      `
    ).join("");
  }

  sortTrigger?.addEventListener("click", (e) => {
    e.stopPropagation();
    const opening = sortMenu.classList.contains("hidden");
    closeAllPopovers();
    if (opening) {
      sortMenu.classList.remove("hidden");
      sortTrigger.setAttribute("aria-expanded", "true");
    }
  });

  sortMenu?.addEventListener("click", (e) => {
    const opt = e.target.closest(".dd-option");
    if (!opt) return;
    state.sort = VALID_SORTS.has(opt.dataset.sort) ? opt.dataset.sort : "default";
    syncAllControlStates();
    closeAllPopovers();
    fetchItems({ append: false });
  });

  // Store Search Popover Wiring (Dynamic Active-Context Stores)
  function renderStoreList(filterTerm = "") {
    if (!storeMenuList) return;
    const norm = normalizeText(filterTerm);
    const selectedNorm = normalizeText(state.store);
    let items = state.availableStores.filter((st) => !norm || normalizeText(st.name).includes(norm));
    let hiddenNoiseCount = 0;

    if (!norm && items.length > 20) {
      const curated = items.filter(
        (st) =>
          st.is_official ||
          (typeof st.count === "number" && st.count >= 3) ||
          Boolean(selectedNorm && normalizeText(st.name) === selectedNorm)
      );
      if (curated.length >= 4) {
        hiddenNoiseCount = items.length - curated.length;
        items = curated;
      }
    }

    const rows = [
      `<button type="button" class="dd-option${!state.store ? " selected" : ""}" data-store="" role="option" aria-selected="${!state.store}">
         <span class="dd-option-name">Todas as lojas</span>
         <span class="dd-option-right">
           ${state.availableStores.length ? `<span class="dd-opt-count">${state.availableStores.length}</span>` : ""}
           <span class="dd-check">✓</span>
         </span>
       </button>`,
    ];

    if (items.length) {
      items.slice(0, 80).forEach((st) => {
        const isSel = Boolean(selectedNorm && normalizeText(st.name) === selectedNorm);
        const officialMark = st.is_official ? ` <span class="official-store-tag" title="Loja Oficial">✓</span>` : "";
        const countBadge =
          typeof st.count === "number" && st.count > 0
            ? `<span class="dd-opt-count">${st.count}</span>`
            : "";
        rows.push(`
          <button type="button" class="dd-option${isSel ? " selected" : ""}" data-store="${escapeHtml(st.name)}" role="option" aria-selected="${isSel}">
            <span class="dd-option-name">${renderStoreLogo(st.name, "", "xs")}<span class="dd-option-text">${escapeHtml(st.name)}</span>${officialMark}</span>
            <span class="dd-option-right">
              ${countBadge}
              <span class="dd-check">✓</span>
            </span>
          </button>`);
      });
      if (hiddenNoiseCount > 0) {
        rows.push(
          `<div class="dd-menu-empty">Digite acima para buscar mais ${hiddenNoiseCount} lojas menores</div>`
        );
      }
    } else {
      const emptyMsg = norm
        ? `Nenhuma loja para "${escapeHtml(filterTerm)}"`
        : "Nenhuma loja disponível neste filtro";
      rows.push(`<div class="dd-menu-empty">${emptyMsg}</div>`);
    }

    storeMenuList.innerHTML = rows.join("");
  }

  storeTrigger?.addEventListener("click", (e) => {
    e.stopPropagation();
    const opening = storeMenu.classList.contains("hidden");
    closeAllPopovers();
    if (opening) {
      renderStoreList(storeSearchInput?.value || "");
      storeMenu.classList.remove("hidden");
      storeTrigger.setAttribute("aria-expanded", "true");
      if (window.innerWidth > 1040) {
        setTimeout(() => storeSearchInput?.focus(), 20);
      } else {
        setTimeout(() => {
          storeMenu.scrollIntoView({
            behavior: prefersReducedMotion() ? "auto" : "smooth",
            block: "nearest",
          });
        }, 20);
      }
    }
  });

  storeSearchInput?.addEventListener("input", () => {
    renderStoreList(storeSearchInput.value);
  });

  storeMenuList?.addEventListener("click", (e) => {
    const opt = e.target.closest(".dd-option");
    if (!opt) return;
    state.store = opt.dataset.store || "";
    if (storeSearchInput) storeSearchInput.value = "";
    syncAllControlStates();
    closeAllPopovers();
    fetchItems({ append: false });
  });

  // View Switcher (Grid Showcase vs List)
  function applyViewMode(mode) {
    state.view = mode === "list" ? "list" : "grid";
    resultsEl?.classList.toggle("view-list", state.view === "list");
    viewGridBtn?.classList.toggle("active", state.view === "grid");
    viewListBtn?.classList.toggle("active", state.view === "list");
  }

  viewGridBtn?.addEventListener("click", () => applyViewMode("grid"));
  viewListBtn?.addEventListener("click", () => applyViewMode("list"));

  // Sync Search Inputs (Header & Mobile stay mirrored)
  function setSearchValue(val) {
    if (headerSearchInput) headerSearchInput.value = val;
    if (mobileSearchInput) mobileSearchInput.value = val;
    syncClearButtons();
  }

  function syncClearButtons() {
    const hasVal = Boolean((headerSearchInput?.value || mobileSearchInput?.value || "").trim());
    headerSearchClear?.classList.toggle("hidden", !hasVal);
    mobileSearchClear?.classList.toggle("hidden", !hasVal);
  }

  function scrollToRadar(focusMobileSearch = false) {
    comparatorEl?.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "start",
    });
    if (focusMobileSearch && mobileSearchInput) {
      setTimeout(() => mobileSearchInput.focus({ preventScroll: true }), 260);
    }
  }

  // URL State Synchronization (preserva 100% dos parâmetros de atribuição do Google Ads / UTMs)
  const PRESERVED_TRACKING_PARAMS = [
    "gclid",
    "gbraid",
    "wbraid",
    "gad_source",
    "gad_campaignid",
    "gclsrc",
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "utm_term",
    "utm_content",
    "fbclid",
    "msclkid",
  ];

  function syncUrlState() {
    if (!window.history || typeof window.history.replaceState !== "function") return;
    const currentParams = new URLSearchParams(window.location.search);
    const params = new URLSearchParams();
    for (const key of PRESERVED_TRACKING_PARAMS) {
      const val = currentParams.get(key);
      if (val) params.set(key, val);
    }
    if (loopbackApiParam) params.set("api", loopbackApiParam);
    if (state.query) params.set("q", state.query);
    if (state.category !== baseCategory) params.set("cat", state.category);
    if (state.niche !== baseNiche && state.category !== "coupons") params.set("niche", state.niche);
    if (state.provider !== baseProvider && state.category !== "coupons") params.set("provider", state.provider);
    if (normalizeText(state.store) !== normalizeText(baseStore) && state.category !== "coupons") {
      if (state.store) params.set("store", state.store);
      else if (baseStore && state.provider === baseProvider) params.set("store", "all");
    }
    if (state.origin !== baseOrigin && state.category !== "coupons") params.set("origin", state.origin);
    if (state.minPrice && state.category !== "coupons") params.set("min_price", state.minPrice);
    if (state.maxPrice && state.category !== "coupons") params.set("max_price", state.maxPrice);
    if (state.minDiscount && state.category !== "coupons") params.set("min_discount", state.minDiscount);
    if (state.multiStoreOnly && state.category !== "coupons") params.set("multi_store", "1");
    if (state.couponOnly && state.category !== "coupons") params.set("coupon_only", "1");
    if (state.sort !== "default" && state.category !== "coupons") params.set("sort", state.sort);

    const qs = params.toString();
    const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash || ""}`;
    const currentUrl = `${window.location.pathname}${window.location.search || ""}${window.location.hash || ""}`;
    if (nextUrl === currentUrl) return;
    try {
      window.history.replaceState(null, "", nextUrl);
    } catch (_err) {
      // ignore
    }
  }

  function resolveActivePlatformId() {
    if (state.provider === "awin") {
      const st = normalizeText(state.store);
      if (st === "kabum!" || st === "kabum") return "kabum";
      if (st === "gigantec") return "gigantec";
      return "";
    }
    return state.provider;
  }

  function getActiveFiltersList() {
    const chips = [];
    if (state.query) chips.push({ key: "query", label: `Busca: "${state.query}"` });
    if (state.category !== baseCategory && state.category !== "coupons") {
      chips.push({ key: "category", label: state.category === "pc" ? "PC Gamer" : state.category === "manga" ? "Mangás" : "Todos" });
    }
    if (state.niche !== "all" && state.niche !== baseNiche) {
      chips.push({ key: "niche", label: NICHE_MAP[state.niche]?.label || state.niche });
    }
    const activePlatId = resolveActivePlatformId();
    const isBasePlatformStore =
      state.provider === baseProvider &&
      normalizeText(state.store) === normalizeText(baseStore);
    if ((activePlatId === "kabum" || activePlatId === "gigantec") && !isBasePlatformStore) {
      chips.push({
        key: "platform_store",
        label: PLATFORM_MAP[activePlatId].label,
        iconHtml: renderStoreLogo(PLATFORM_MAP[activePlatId].store, "awin", "xs"),
      });
    } else if (!isBasePlatformStore) {
      if (state.provider !== baseProvider) {
        if (state.provider === "all") {
          chips.push({ key: "provider", label: "Todas as plataformas" });
        } else {
          const provLabel = PROVIDER_LABELS[state.provider] || state.provider;
          const provIcon =
            state.provider === "lomadee"
              ? renderBrFlagSvg("dd-flag-br is-xs")
              : renderStoreLogo(provLabel, state.provider, "xs");
          chips.push({ key: "provider", label: provLabel, iconHtml: provIcon });
        }
      }
      if (state.store && normalizeText(state.store) !== normalizeText(baseStore)) {
        chips.push({
          key: "store",
          label: `Loja: ${state.store}`,
          iconHtml: renderStoreLogo(state.store, "", "xs"),
        });
      }
    }
    if (state.origin !== baseOrigin) {
      chips.push(
        state.origin === "br"
          ? { key: "origin", label: "Brasil (Sem taxa)", iconHtml: renderBrFlagSvg("dd-flag-br is-xs") }
          : state.origin === "intl"
          ? { key: "origin", label: "🌍 Importados" }
          : { key: "origin", label: "Todas as origens" }
      );
    }
    if (state.minPrice || state.maxPrice) {
      if (state.minPrice && state.maxPrice) chips.push({ key: "price", label: `R$ ${state.minPrice} – R$ ${state.maxPrice}` });
      else if (state.minPrice) chips.push({ key: "price", label: `A partir de R$ ${state.minPrice}` });
      else chips.push({ key: "price", label: `Até R$ ${state.maxPrice}` });
    }
    if (state.minDiscount) chips.push({ key: "discount", label: `${state.minDiscount}%+ OFF` });
    if (state.multiStoreOnly) chips.push({ key: "multi_store", label: "⚖️ Comparado em 2+ lojas" });
    if (state.couponOnly) chips.push({ key: "coupon", label: "🎟️ Só com cupom" });
    if (state.sort !== "default") chips.push({ key: "sort", label: SORT_MAP[state.sort] || state.sort });
    return chips;
  }

  function syncAmazonLink() {
    if (!amazonSearchBtn) return;
    const q = state.query.trim();
    let label = "Ofertas Amazon BR ↗";
    if (q) {
      amazonSearchBtn.href = safeHttpUrl(
        `https://www.amazon.com.br/s?k=${encodeURIComponent(q)}&tag=${AMAZON_TAG}`,
        "https://www.amazon.com.br/"
      );
      label = `Amazon BR: "${q.slice(0, 16)}${q.length > 16 ? "…" : ""}" ↗`;
    } else if (state.category === "manga") {
      amazonSearchBtn.href = safeHttpUrl(
        `https://www.amazon.com.br/s?k=manga&tag=${AMAZON_TAG}`,
        "https://www.amazon.com.br/"
      );
      label = "Mangás na Amazon BR ↗";
    } else if (state.category === "pc") {
      amazonSearchBtn.href = safeHttpUrl(
        `https://www.amazon.com.br/s?k=pc+gamer+hardware&tag=${AMAZON_TAG}`,
        "https://www.amazon.com.br/"
      );
      label = "PC Gamer na Amazon BR ↗";
    } else {
      amazonSearchBtn.href = safeHttpUrl(
        `https://www.amazon.com.br/gp/goldbox?tag=${AMAZON_TAG}`,
        "https://www.amazon.com.br/"
      );
    }
    amazonSearchBtn.innerHTML = `${renderStoreLogo("Amazon BR", "amazon", "sm")}<span>${escapeHtml(label)}</span>`;
  }

  function renderActiveFilterSummaryText(chipCount) {
    const fLabel = `${chipCount} ${chipCount === 1 ? "filtro ativo" : "filtros ativos"}`;
    if (state.loading) return fLabel;
    if (state.total > 0) {
      return `${fLabel} · ${state.total.toLocaleString("pt-BR")} ${state.total === 1 ? "oferta" : "ofertas"}`;
    }
    return fLabel;
  }

  function updateActiveFiltersSummary() {
    const summaryEl = document.getElementById("active-filter-summary");
    if (!summaryEl) return;
    const isCoupons = state.category === "coupons";
    const activeChips = isCoupons ? [] : getActiveFiltersList();
    if (!activeChips.length) return;
    summaryEl.textContent = renderActiveFilterSummaryText(activeChips.length);
  }

  function syncAllControlStates() {
    const isCoupons = state.category === "coupons";

    // Hide product filters when on Cupons tab
    sidebarMount?.querySelectorAll("[data-hide-on-coupons='1']").forEach((el) => {
      el.classList.toggle("hidden", isCoupons);
    });
    sortTrigger?.closest(".dd-popover-wrap")?.classList.toggle("hidden", isCoupons);

    // Category tabs
    tabsEl?.querySelectorAll(".seg-btn").forEach((b) => {
      const on = b.dataset.category === state.category;
      b.classList.toggle("active", on);
      b.setAttribute("aria-selected", String(on));
    });
    mobileBottomNav?.querySelectorAll("[data-bnav-cat]").forEach((b) => {
      b.classList.toggle("active", b.dataset.bnavCat === state.category);
    });

    // Origin
    originEl?.querySelectorAll(".origin-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.origin === state.origin);
    });

    // Niches visibility + active (sidebar + top horizontal niche bar)
    nichesEl?.querySelectorAll(".niche-chip").forEach((b) => {
      const g = b.dataset.nicheGroup || "all";
      const visible =
        g === "all" ||
        state.category === "all" ||
        (state.category === "pc" && g === "pc") ||
        (state.category === "manga" && g === "manga");
      b.classList.toggle("hidden", !visible);
      b.classList.toggle("active", b.dataset.niche === state.niche);
    });
    if (homeNichesEl) {
      homeNichesEl.classList.toggle("hidden", isCoupons);
      homeNichesEl.querySelectorAll("[data-niche]").forEach((b) => {
        const g = b.dataset.nicheGroup || "all";
        const visible =
          g === "all" ||
          state.category === "all" ||
          (state.category === "pc" && g === "pc") ||
          (state.category === "manga" && g === "manga");
        const isActive = b.dataset.niche === state.niche;
        b.classList.toggle("hidden", !visible);
        b.classList.toggle("active", isActive);
        b.setAttribute("aria-pressed", String(isActive));
      });
    }

    // Platforms
    const activePlatId = resolveActivePlatformId();
    providerPillsEl?.querySelectorAll(".plat-pill").forEach((b) => {
      b.classList.toggle("active", Boolean(activePlatId) && b.dataset.platform === activePlatId);
    });

    // Store trigger label
    if (storeTriggerLabel) {
      if (state.store) {
        storeTriggerLabel.innerHTML = `${renderStoreLogo(state.store, state.provider !== "all" ? state.provider : "", "xs")}<span class="dd-trigger-text">${escapeHtml(state.store)}</span>`;
      } else {
        storeTriggerLabel.textContent = "Todas as lojas";
      }
    }

    // Price inputs & presets
    if (priceMinInput && priceMinInput.value !== state.minPrice) priceMinInput.value = state.minPrice;
    if (priceMaxInput && priceMaxInput.value !== state.maxPrice) priceMaxInput.value = state.maxPrice;
    pricePresetsEl?.querySelectorAll(".preset-btn").forEach((b) => {
      b.classList.toggle("active", !state.minPrice && state.maxPrice === b.dataset.max);
    });

    // Discount pills
    discountPillsEl?.querySelectorAll(".disc-pill").forEach((b) => {
      b.classList.toggle("active", (b.dataset.disc || "") === state.minDiscount);
    });

    // Multi-store & Coupon switches
    if (multiStoreSwitchEl) {
      multiStoreSwitchEl.classList.toggle("is-on", state.multiStoreOnly);
      multiStoreSwitchEl.setAttribute("aria-checked", String(state.multiStoreOnly));
    }
    if (couponSwitchEl) {
      couponSwitchEl.classList.toggle("is-on", state.couponOnly);
      couponSwitchEl.setAttribute("aria-checked", String(state.couponOnly));
    }

    // Sort label & menu checkmarks
    if (sortTriggerLabel) sortTriggerLabel.textContent = SORT_MAP[state.sort] || SORT_OPTIONS[0].label;
    sortMenu?.querySelectorAll(".dd-option").forEach((opt) => {
      opt.classList.toggle("selected", opt.dataset.sort === state.sort);
    });

    // Active chips & mobile count badge
    const activeChips = isCoupons ? [] : getActiveFiltersList();
    if (mobileFilterBadge) {
      mobileFilterBadge.textContent = String(activeChips.length);
      mobileFilterBadge.classList.toggle("hidden", activeChips.length === 0);
    }
    sidebarClearBtn?.classList.toggle("hidden", activeChips.length === 0);

    if (activeBarEl && activeChipsEl) {
      if (!activeChips.length) {
        activeBarEl.classList.add("hidden");
        activeChipsEl.innerHTML = "";
      } else {
        activeBarEl.classList.remove("hidden");
        const summaryHtml = `<span class="active-filter-summary" id="active-filter-summary">${escapeHtml(renderActiveFilterSummaryText(activeChips.length))}</span>`;
        activeChipsEl.innerHTML =
          summaryHtml +
          activeChips
            .map(
              (c) =>
                `<span class="active-chip">${c.iconHtml || ""}<span>${escapeHtml(c.label)}</span><button type="button" data-remove-filter="${c.key}" aria-label="Remover filtro ${escapeHtml(c.label)}">×</button></span>`
            )
            .join("");
      }
    }

    syncAmazonLink();
  }

  function isVerifiedOfficialStore(item) {
    if (!item || typeof item !== "object") return false;
    if (typeof item.store_trust_tier === "string" && item.store_trust_tier.trim() !== "") {
      const tier = item.store_trust_tier.trim().toLowerCase();
      return tier === "official_1p" || tier === "shopee_mall";
    }
    return item.is_official_store === true;
  }

  function updateAvailableStores(data, fallbackItems = []) {
    const rawList =
      (Array.isArray(data?.available_stores) && data.available_stores) ||
      (Array.isArray(data?.facets?.available_stores) && data.facets.available_stores) ||
      (Array.isArray(data?.facets?.stores) && data.facets.stores) ||
      null;

    const byNorm = new Map();

    const addStore = (name, count = null, isOfficial = false) => {
      const clean = String(name || "").trim();
      if (!clean) return;
      if (typeof count === "number" && count <= 0) return;
      const key = normalizeText(clean);
      const prev = byNorm.get(key);
      if (prev) {
        if (typeof count === "number") {
          prev.count = (prev.count || 0) + count;
        }
        prev.is_official = prev.is_official || Boolean(isOfficial);
      } else {
        byNorm.set(key, {
          name: clean,
          count: typeof count === "number" ? count : null,
          is_official: Boolean(isOfficial),
        });
      }
    };

    if (rawList && rawList.length) {
      rawList.forEach((entry) => {
        if (typeof entry === "string") {
          addStore(entry, null, false);
        } else if (entry && typeof entry === "object") {
          const name = entry.name || entry.store;
          const cnt = entry.count !== undefined && entry.count !== null ? Number(entry.count) : null;
          let isOff = false;
          if (typeof entry.store_trust_tier === "string" && entry.store_trust_tier.trim() !== "") {
            const tier = entry.store_trust_tier.trim().toLowerCase();
            isOff = tier === "official_1p" || tier === "shopee_mall";
          } else {
            isOff = Boolean(entry.is_official || entry.is_official_store);
          }
          addStore(name, Number.isFinite(cnt) ? cnt : null, isOff);
        }
      });
    } else if (Array.isArray(fallbackItems) && fallbackItems.length) {
      fallbackItems.forEach((item) => {
        const seenInCard = new Set();
        const push = (stName, officialFlag) => {
          const clean = String(stName || "").trim();
          const norm = normalizeText(clean);
          if (!clean || seenInCard.has(norm)) return;
          seenInCard.add(norm);
          addStore(clean, 1, officialFlag);
        };
        push(item.store, isVerifiedOfficialStore(item));
        if (Array.isArray(item.offers)) {
          item.offers.forEach((o) => push(o.store, isVerifiedOfficialStore(o)));
        }
      });
    }

    state.availableStores = Array.from(byNorm.values()).sort((a, b) => {
      const ca = typeof a.count === "number" ? a.count : -1;
      const cb = typeof b.count === "number" ? b.count : -1;
      if (cb !== ca) return cb - ca;
      return a.name.localeCompare(b.name, "pt-BR");
    });

    if (storeCountPill) {
      if (state.availableStores.length > 0) {
        storeCountPill.textContent = `${state.availableStores.length} ${state.availableStores.length === 1 ? "loja" : "lojas"}`;
        storeCountPill.classList.remove("hidden");
      } else {
        storeCountPill.classList.add("hidden");
      }
    }

    if (storeMenu && !storeMenu.classList.contains("hidden")) {
      renderStoreList(storeSearchInput?.value || "");
    }
  }

  function scoreHeroCandidate(item) {
    if (!item) return -9999;
    const price = Number(item.best_price || 0);
    const pct = Number(item.savings_percent || 0);
    const ref = Number(item.reference_price || 0);
    const savedBrl = Number(item.savings_brl || (ref > price ? ref - price : 0));
    const sales = Number(item.sales_count || 0);
    const official = isVerifiedOfficialStore(item);
    const normTitle = normalizeText(cleanDisplayTitle(item.title));
    const isFiller = HERO_FILLER_RE.test(normTitle);
    const isEnterprise = HERO_ENTERPRISE_RE.test(normTitle);
    const isHeavy = HERO_HEAVYWEIGHT_RE.test(normTitle);
    const hasImg = Boolean(resolveCardImageUrl(item));
    const niche = String(item.niche || "");
    const isManga = item.category === "manga";

    let score = Math.min(pct, 55) * 1.15;
    if (isEnterprise) score -= 120;

    // Incorporate backend hero_score signal if provided
    if (typeof item.hero_score === "number" && Number.isFinite(item.hero_score)) {
      score += item.hero_score * 0.45;
    } else if (typeof item.quality_score === "number" && Number.isFinite(item.quality_score)) {
      score += Math.min(item.quality_score, 100) * 0.14;
    }

    // Heavyweight category & ticket value curation
    if (niche === "gpu") score += price >= 800 ? 52 : 18;
    else if (niche === "cpu" || niche === "monitor") score += price >= 400 ? 40 : 14;
    else if (niche === "storage" || niche === "hardware_other") score += price >= 180 ? 28 : 8;
    else if (niche === "peripherals" || niche === "setup" || niche === "consoles") {
      if (price >= 160 && !isFiller) score += 22;
      else if (price < 90) score -= 28;
    } else if (isManga) {
      if (price >= 55) score += 26;
      else if (price >= 28) score += 10;
      else score -= 12;
    }

    if (!isManga) {
      if (price >= 700 && price <= 5500) score += 28;
      else if (price >= 220 && price < 700) score += 18;
      else if (price >= 120 && price < 220) score += 8;
      else if (price < 80) score -= 54;
    }

    if (savedBrl >= 300) score += 24;
    else if (savedBrl >= 120) score += 16;
    else if (savedBrl >= 45) score += 9;

    if (official) score += 32;
    if (item.is_local_br) score += 16;
    if (Number(item.stores_compared || 1) > 1) score += 14;
    if (sales >= 200) score += 10;
    else if (sales >= 30) score += 5;
    if (isHeavy) score += 18;
    score += hasImg ? 22 : -45;
    if (isFiller) score -= 75;

    return score;
  }

  function rankHeroCandidates(items, featuredDeal = null) {
    const pool = [];
    const seen = new Set();
    const pushCand = (c) => {
      if (!c || typeof c !== "object") return;
      const key = c.canonical_key || `${c.title}|${c.store}|${c.best_price}`;
      if (seen.has(key)) return;
      seen.add(key);
      pool.push(c);
    };
    pushCand(featuredDeal);
    if (Array.isArray(items)) items.forEach(pushCand);
    if (!pool.length) return [];

    const withImgPool = pool.filter((c) => Boolean(resolveCardImageUrl(c)));
    const qualityPool = withImgPool.filter((c) => {
      const price = Number(c.best_price || 0);
      const isFiller = HERO_FILLER_RE.test(normalizeText(c.title));
      const minTicket = c.category === "manga" ? 40 : 95;
      return !isFiller && price >= minTicket;
    });

    const candidates = qualityPool.length ? qualityPool : withImgPool.length ? withImgPool : pool;
    candidates.sort((a, b) => scoreHeroCandidate(b) - scoreHeroCandidate(a));
    return candidates;
  }

  function extractDealCoupon(d) {
    const pci = d?.promo_code_info;
    if (pci && typeof pci === "object") {
      const code = String(pci.code || pci.promo_code || "").trim();
      if (code) {
        const discountText = String(pci.discount_text || pci.code_value || "").trim();
        const minSpendText = String(pci.min_spend_text || pci.code_mini_spend || "").trim();
        const parts = [];
        if (discountText) parts.push(discountText);
        if (minSpendText) parts.push(minSpendText);
        const srcNorm = String(d?.source || "").toLowerCase();
        const storeClean = String(d?.store || "").trim();
        const defaultCouponMeta =
          srcNorm === "awin"
            ? storeClean
              ? `Cupom ${storeClean}`
              : "Cupom Loja Oficial"
            : srcNorm === "aliexpress"
            ? "Cupom AliExpress"
            : "Cupom ativo verificado";
        const meta = parts.join(" · ") || String(pci.raw_text || defaultCouponMeta).trim();
        return {
          code,
          meta,
          title: `Cupom ${code}${meta ? ` — ${meta}` : ""}`,
        };
      }
    }

    if (d?.coupon && typeof d.coupon === "object" && d.coupon.code) {
      const code = String(d.coupon.code).trim();
      if (code) {
        const discountText = String(d.coupon.discount_text || "").trim();
        const minSpendVal = d.coupon.min_spend_text || (d.coupon.min_spend ? `acima de ${formatBRL(d.coupon.min_spend)}` : "");
        const parts = [];
        if (discountText) parts.push(discountText);
        if (minSpendVal) parts.push(String(minSpendVal));
        const meta = parts.join(" · ") || String(d.coupon.title || "").trim();
        return {
          code,
          meta,
          title: d.coupon.title || `Cupom ${code}`,
        };
      }
    }

    if (d?.coupon_code && String(d.coupon_code).trim()) {
      const code = String(d.coupon_code).trim();
      return {
        code,
        meta: "Cupom ativo verificado",
        title: `Cupom ${code}`,
      };
    }

    return null;
  }

  function getPixCouponHintText(d) {
    if (!d || typeof d.pix_coupon_hint !== "string") return "";
    return d.pix_coupon_hint.trim();
  }

  function hasDirectPixPrice(d) {
    return Boolean(d && d.is_pix_price === true);
  }

  function formatCouponExpiry(raw) {
    if (!raw) return "Ativo verificado";
    const s = String(raw).trim();
    const iso = /^\d{4}-\d{2}-\d{2}$/.test(s) ? `${s}T12:00:00` : s.replace(" ", "T");
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return "Ativo verificado";
    return `Até ${dt.toLocaleDateString("pt-BR")}`;
  }

  function getStoresComparedCount(d) {
    const explicit = Number(d?.stores_compared);
    if (Number.isFinite(explicit) && explicit >= 0) {
      return Math.floor(explicit);
    }
    return 1;
  }

  function matchesMultiStoreFilter(item) {
    if (!item || getStoresComparedCount(item) < 2) return false;
    const allOffers = [item, ...(Array.isArray(item.offers) ? item.offers : [])];
    if (state.provider !== "all") {
      const hasProv = allOffers.some(
        (o) => String(o?.source || "").trim().toLowerCase() === state.provider
      );
      if (!hasProv) return false;
    }
    if (state.store) {
      const stNorm = normalizeText(state.store);
      const hasStore = allOffers.some((o) => {
        const matchStore = normalizeText(o?.store).includes(stNorm);
        if (!matchStore) return false;
        if (state.provider !== "all") {
          return String(o?.source || "").trim().toLowerCase() === state.provider;
        }
        return true;
      });
      if (!hasStore) return false;
    }
    return true;
  }

  function buildSafeQueryFromTitle(rawTitle) {
    const cleaned = String(rawTitle || "")
      .replace(/[\u0000-\u001F\u007F<>[\](){}]/g, " ")
      .replace(/\.{2,}|-{2,}|[/\\|;,+]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (!cleaned) return "";
    const words = cleaned.split(" ").filter((w) => w.length >= 2);
    return words.slice(0, 6).join(" ").slice(0, 64).trim();
  }

  function rememberLoadedDeals(items, featuredDeal = null) {
    const pushItem = (d) => {
      if (!d || typeof d !== "object") return;
      const title = cleanDisplayTitle(d.title);
      if (title.length < 4) return;
      const key = String(d.canonical_key || normalizeText(title));
      if (!key) return;
      const query = buildSafeQueryFromTitle(title);
      if (query.length < 2) return;
      if (!loadedTitleSuggestions.has(key) && loadedTitleSuggestions.size >= 260) {
        const oldestKey = loadedTitleSuggestions.keys().next().value;
        if (oldestKey !== undefined) loadedTitleSuggestions.delete(oldestKey);
      }
      const storesCount = getStoresComparedCount(d);
      const priceTag = Number(d.best_price) > 0 ? formatBRL(d.best_price) : "No radar";
      const tag = storesCount >= 2 ? `${priceTag} · ${storesCount} lojas` : priceTag;
      loadedTitleSuggestions.set(key, {
        label: title,
        query,
        cat: d.category || "all",
        tag,
        isDynamic: true,
        norm: normalizeText(title),
      });
    };
    if (featuredDeal) pushItem(featuredDeal);
    if (Array.isArray(items)) items.forEach(pushItem);
  }

  // Live Marquee Ticker (prefers backend data.ticker_deals with safe client-side fallback from current deals)
  function populateTicker(items, targetCategory = "all") {
    if (!tickerTrack || !Array.isArray(items) || !items.length) return false;
    const hot = items.filter((d) => Boolean(resolveOutboundUrl(d))).slice(0, 12);
    if (!hot.length) return false;
    const rowHtml = hot
      .map((d) => {
        const displayTitle = cleanDisplayTitle(d.title);
        const safeUrl = resolveOutboundUrl(d, "#comparador");
        const roundedPct = Math.round(Number(d.savings_percent || 0));
        const drop = roundedPct >= 5 ? `-${roundedPct}%` : "DROP";
        return `
          <a class="ticker-item" href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer" data-track-store="${escapeHtml(d.store || "")}" data-track-provider="${escapeHtml(d.source || "")}" data-track-title="${escapeHtml(displayTitle)}" data-track-price="${Number(d.best_price || 0)}">
            <span class="ticker-drop">${drop}</span>
            <span class="ticker-name">${escapeHtml(displayTitle)}</span>
            <span class="ticker-price">${formatBRL(d.best_price)}</span>
            <span class="ticker-store">${renderStoreLogo(d.store, d.source, "xs")}<span>${escapeHtml(d.store)}</span></span>
          </a>
        `;
      })
      .join("");
    // Duplicate track for seamless infinite marquee loop
    tickerTrack.innerHTML = rowHtml + rowHtml;
    tickerStrip?.classList.remove("hidden", "is-loading");
    state.tickerPopulated = true;
    state.tickerCategory = targetCategory;
    return true;
  }

  function updateTickerFromResponse(respData, pageItems) {
    if (!tickerTrack) return;
    const targetCat = state.category === "manga" ? "manga" : state.category === "pc" ? "pc" : "all";
    if (state.tickerPopulated && state.tickerCategory === targetCat) return;

    const backendTicker = Array.isArray(respData?.ticker_deals) ? respData.ticker_deals : [];
    if (backendTicker.length > 0) {
      const validBackend = backendTicker.filter(
        (d) =>
          d &&
          Boolean(resolveOutboundUrl(d)) &&
          Boolean(resolveCardImageUrl(d)) &&
          !HERO_ENTERPRISE_RE.test(normalizeText(cleanDisplayTitle(d.title)))
      );
      if (validBackend.length > 0) {
        populateTicker(validBackend.slice(0, 12), targetCat);
        return;
      }
    }

    // Safe client-side fallback from current /api/deals payload without secondary raw discount fetches
    const sourceDeals = Array.isArray(respData?.deals)
      ? respData.deals
      : Array.isArray(pageItems)
      ? pageItems
      : [];
    const qualified = sourceDeals.filter((d) => {
      if (!d || typeof d !== "object") return false;
      const price = Number(d.best_price || d.price || 0);
      const pct = Number(d.savings_percent || 0);
      if (!resolveCardImageUrl(d)) return false;
      if (pct < 8 || price < 49.9) return false;
      if (HERO_ENTERPRISE_RE.test(normalizeText(cleanDisplayTitle(d.title)))) return false;
      return Boolean(resolveOutboundUrl(d));
    });
    if (qualified.length > 0) {
      populateTicker(qualified.slice(0, 12), targetCat);
    }
  }

  // Featured Bento Drop Card
  function syncHeroDotsAndNav() {
    const navWrap = document.getElementById("hero-nav");
    const dotsWrap = document.getElementById("hero-dots");
    const counterNode = document.getElementById("hero-counter");
    const hasMulti = heroSlides.length > 1;
    navWrap?.classList.toggle("hidden", !hasMulti);
    if (counterNode && heroSlides.length > 0) {
      counterNode.textContent = `${heroSlideIdx + 1}/${heroSlides.length}`;
    }
    if (dotsWrap) {
      dotsWrap.classList.toggle("hidden", !hasMulti);
      dotsWrap.innerHTML = hasMulti
        ? heroSlides
            .map((slide, idx) => {
              const titleText = cleanDisplayTitle(slide.title);
              return `<button type="button" class="feat-dot${idx === heroSlideIdx ? " active" : ""}" data-hero-idx="${idx}" role="tab" aria-selected="${idx === heroSlideIdx ? "true" : "false"}" aria-label="Ver destaque ${idx + 1}: ${escapeHtml(titleText.slice(0, 42))}"></button>`;
            })
            .join("")
        : "";
    }
  }

  function updateHeroHighlight(item, fallbackQueue = [], { onSlideFailed = null } = {}) {
    if (!item) return;
    const cardEl = document.getElementById("hero-highlight");
    if (!cardEl) return;
    const myRenderToken = ++heroRenderSeq;
    const displayTitle = cleanDisplayTitle(item.title);
    const imgEl = document.getElementById("hero-highlight-img");
    const thumbWrap = imgEl?.closest(".feat-thumb");
    const titleEl = document.getElementById("hero-highlight-title");
    const nicheEl = document.getElementById("hero-niche-badge");
    const heroOriginEl = document.getElementById("hero-origin-badge");
    const heroPerksEl = document.getElementById("hero-highlight-perks");
    const nowEl = document.getElementById("hero-highlight-now");
    const oldEl = document.getElementById("hero-highlight-old");
    const storeEl = document.getElementById("hero-highlight-store");
    const pillEl = document.getElementById("hero-highlight-pill");

    if (nicheEl) {
      const nLabel = HERO_NICHE_LABELS[String(item.niche || "")] || (item.category === "manga" ? "📚 Mangá" : "🔥 PC Gamer");
      nicheEl.textContent = nLabel;
      nicheEl.classList.remove("hidden");
    }
    if (heroOriginEl) {
      const isLocalBr =
        item.is_local_br !== undefined ? Boolean(item.is_local_br) : item.source !== "aliexpress";
      heroOriginEl.className = `feat-origin-pill ${isLocalBr ? "br" : "intl"}`;
      heroOriginEl.innerHTML =
        isLocalBr && item.source === "aliexpress"
          ? `${renderBrFlagSvg("dd-flag-br is-xs")}<span>Estoque BR</span>`
          : isLocalBr
          ? `${renderBrFlagSvg("dd-flag-br is-xs")}<span>Sem taxa</span>`
          : `<span>🌍 Importado</span>`;
    }
    if (titleEl) titleEl.textContent = displayTitle;
    if (nowEl) nowEl.textContent = formatBRL(item.best_price);
    const roundedPct = Math.round(Number(item.savings_percent || 0));
    if (oldEl) {
      if (item.reference_price && item.reference_price > item.best_price && roundedPct >= 5) {
        oldEl.textContent = formatBRL(item.reference_price);
        oldEl.classList.remove("hidden");
      } else {
        oldEl.classList.add("hidden");
      }
    }
    if (heroPerksEl) {
      const coupon = extractDealCoupon(item);
      const pixHintText = getPixCouponHintText(item);
      const perkParts = [];
      if (coupon) {
        perkParts.push(
          `<button type="button" class="feat-coupon-pill" data-hero-copy="${escapeHtml(coupon.code)}" title="Clique para copiar o cupom ${escapeHtml(coupon.code)}"><span aria-hidden="true">🎟️</span><span>Cupom</span><strong>${escapeHtml(coupon.code)}</strong><span class="feat-coupon-copy-lbl">Copiar</span></button>`
        );
      } else if (pixHintText) {
        perkParts.push(
          `<span class="feat-pix-pill" title="${escapeHtml(pixHintText)}"><span aria-hidden="true">⚡</span><span>${escapeHtml(pixHintText)}</span></span>`
        );
      }
      if (perkParts.length) {
        heroPerksEl.innerHTML = perkParts.join("");
        heroPerksEl.classList.remove("hidden");
      } else {
        heroPerksEl.innerHTML = "";
        heroPerksEl.classList.add("hidden");
      }
    }
    if (storeEl) {
      const ratingTxt = item.rating ? ` • ⭐ ${escapeHtml(item.rating)}` : "";
      const officialBadge = isVerifiedOfficialStore(item)
        ? `<span class="official-store-tag">✓ Oficial</span>`
        : "";
      const storesCount = getStoresComparedCount(item);
      const multiBadge =
        storesCount >= 2
          ? `<span class="stores-pill stores-pill-multi">🏆 ${storesCount} lojas</span>`
          : "";
      const low30dBadge =
        item.is_lowest_30d === true
          ? `<span class="lowest-30d-pill" title="Menor preço registrado nos últimos 30 dias">📉 Menor 30d</span>`
          : "";
      storeEl.innerHTML = `<span class="feat-store-brand">${renderStoreLogo(item.store, item.source, "sm")}<span class="feat-store-text">${escapeHtml(item.store)}${ratingTxt}</span></span>${officialBadge}${multiBadge}${low30dBadge}`;
    }
    if (pillEl) {
      pillEl.textContent = roundedPct >= 5 ? `-${roundedPct}% DROP` : "OFERTA DESTAQUE";
    }
    if (imgEl) {
      const heroImgs = collectCardImageUrls(item);
      const safeHeroImg = heroImgs[0] || null;
      const altHeroImgs = heroImgs.slice(1);
      let altCursor = 0;
      const triedUrls = new Set(safeHeroImg ? [safeHeroImg] : []);
      imgEl.onerror = null;
      imgEl.onload = null;
      if (safeHeroImg) {
        thumbWrap?.classList.remove("is-fallback");
        let heroFbApplied = false;
        const handleHeroImgFail = () => {
          if (heroFbApplied || myRenderToken !== heroRenderSeq) return;
          while (altCursor < altHeroImgs.length) {
            const nextImg = altHeroImgs[altCursor++];
            const safeNext = safeRenderableImageUrl(nextImg, null);
            if (safeNext && !triedUrls.has(safeNext)) {
              triedUrls.add(safeNext);
              imgEl.src = safeNext;
              return;
            }
          }
          heroFbApplied = true;
          imgEl.onerror = null;
          imgEl.onload = null;
          if (typeof onSlideFailed === "function") {
            onSlideFailed();
            return;
          }
          if (Array.isArray(fallbackQueue) && fallbackQueue.length > 0) {
            updateHeroHighlight(fallbackQueue[0], fallbackQueue.slice(1));
            return;
          }
          imgEl.src = fallbackIconUrl;
          thumbWrap?.classList.add("is-fallback");
        };
        imgEl.onerror = handleHeroImgFail;
        imgEl.onload = () => {
          if (myRenderToken !== heroRenderSeq) return;
          if (imgEl.naturalWidth <= 80 || imgEl.naturalHeight <= 80) {
            handleHeroImgFail();
          }
        };
        imgEl.src = safeHeroImg;
        imgEl.alt = displayTitle || "Oferta em destaque";
        if (imgEl.complete && (imgEl.naturalWidth === 0 || imgEl.naturalWidth <= 80 || imgEl.naturalHeight <= 80)) {
          handleHeroImgFail();
        }
      } else if (typeof onSlideFailed === "function") {
        onSlideFailed();
        return;
      } else if (Array.isArray(fallbackQueue) && fallbackQueue.length > 0) {
        updateHeroHighlight(fallbackQueue[0], fallbackQueue.slice(1));
        return;
      } else {
        imgEl.src = fallbackIconUrl;
        thumbWrap?.classList.add("is-fallback");
      }
    }
    const safeHeroHref = resolveOutboundUrl(item);
    if (safeHeroHref) {
      cardEl.href = safeHeroHref;
      cardEl.target = "_blank";
      cardEl.rel = "noopener noreferrer";
    } else {
      cardEl.href = "#comparador";
      cardEl.removeAttribute("target");
      cardEl.removeAttribute("rel");
    }
    cardEl.dataset.trackStore = String(item.store || "");
    cardEl.dataset.trackProvider = String(item.source || "");
    cardEl.dataset.trackTitle = displayTitle;
    cardEl.dataset.trackPrice = String(Number(item.best_price || 0));
    state.heroPopulated = true;
  }

  function renderHeroCarouselFrame(index) {
    if (!heroSlides.length) return;
    heroSlideIdx = ((index % heroSlides.length) + heroSlides.length) % heroSlides.length;
    const activeIdx = heroSlideIdx;
    const current = heroSlides[activeIdx];

    syncHeroDotsAndNav();
    updateHeroHighlight(current, [], {
      onSlideFailed: () => {
        if (heroSlides[activeIdx] === current) {
          heroSlides.splice(activeIdx, 1);
        } else {
          const pos = heroSlides.indexOf(current);
          if (pos >= 0) heroSlides.splice(pos, 1);
        }
        if (heroSlides.length > 0) {
          heroSlideIdx = activeIdx % heroSlides.length;
          renderHeroCarouselFrame(heroSlideIdx);
          startHeroAutoRotate();
        } else {
          syncHeroDotsAndNav();
          const imgEl = document.getElementById("hero-highlight-img");
          const thumbWrap = imgEl?.closest(".feat-thumb");
          if (imgEl) imgEl.src = fallbackIconUrl;
          thumbWrap?.classList.add("is-fallback");
        }
      },
    });
  }

  function startHeroAutoRotate() {
    if (heroAutoTimer) {
      clearInterval(heroAutoTimer);
      heroAutoTimer = null;
    }
    if (heroSlides.length <= 1 || prefersReducedMotion()) return;
    heroAutoTimer = setInterval(() => {
      if (!heroPaused && !document.hidden) {
        renderHeroCarouselFrame(heroSlideIdx + 1);
      }
    }, 8000);
  }

  function bindHeroCarouselControls() {
    if (heroControlsBound) return;
    heroControlsBound = true;
    const cardWrap = document.getElementById("hero-highlight-card");
    const prevBtn = document.getElementById("hero-prev");
    const nextBtn = document.getElementById("hero-next");
    const dotsWrap = document.getElementById("hero-dots");

    prevBtn?.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      renderHeroCarouselFrame(heroSlideIdx - 1);
      startHeroAutoRotate();
    });
    nextBtn?.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      renderHeroCarouselFrame(heroSlideIdx + 1);
      startHeroAutoRotate();
    });
    dotsWrap?.addEventListener("click", (e) => {
      const dot = e.target.closest(".feat-dot");
      if (!dot) return;
      e.preventDefault();
      e.stopPropagation();
      const idx = Number(dot.dataset.heroIdx || 0);
      renderHeroCarouselFrame(idx);
      startHeroAutoRotate();
    });
    cardWrap?.addEventListener("mouseenter", () => {
      heroPaused = true;
    });
    cardWrap?.addEventListener("mouseleave", () => {
      heroPaused = false;
    });
    cardWrap?.addEventListener("focusin", () => {
      heroPaused = true;
    });
    cardWrap?.addEventListener("focusout", () => {
      heroPaused = false;
    });
  }

  function initHeroCarousel(apiFeaturedDeals, items, featuredDeal) {
    const rawPool = [];
    const seen = new Set();
    const pushUnique = (item) => {
      if (!item || typeof item !== "object") return;
      if (!resolveCardImageUrl(item)) return;
      const normTitle = normalizeText(cleanDisplayTitle(item.title));
      if (HERO_ENTERPRISE_RE.test(normTitle)) return;
      // ALWAYS apply HERO_FILLER_RE safety filter even when backend returns >= 3 items
      if (HERO_FILLER_RE.test(normTitle)) return;
      const key = item.canonical_key || `${item.title}|${item.store}|${item.best_price}`;
      if (seen.has(key)) return;
      seen.add(key);
      rawPool.push(item);
    };

    if (Array.isArray(apiFeaturedDeals) && apiFeaturedDeals.length) {
      apiFeaturedDeals.forEach(pushUnique);
    }
    if (rawPool.length < 3) {
      const ranked = rankHeroCandidates(items, featuredDeal);
      const seenNiches = new Set(rawPool.map((c) => (c.category === "manga" ? "manga" : String(c.niche || ""))));
      ranked.forEach((c) => {
        if (rawPool.length >= 6) return;
        const nKey = c.category === "manga" ? "manga" : String(c.niche || "");
        if (!seenNiches.has(nKey)) {
          seenNiches.add(nKey);
          pushUnique(c);
        }
      });
      ranked.forEach((c) => {
        if (rawPool.length < 5) pushUnique(c);
      });
    }

    if (!rawPool.length) {
      const fallback = rankHeroCandidates(items, featuredDeal);
      if (fallback.length) updateHeroHighlight(fallback[0], fallback.slice(1, 5));
      return;
    }

    heroSlides = rawPool.slice(0, 6);
    heroSlideIdx = 0;
    bindHeroCarouselControls();
    renderHeroCarouselFrame(0);
    startHeroAutoRotate();
  }

  // Build AAA Vertical Showcase Product Card
  function buildCardHtml(d, idx) {
    const displayTitle = cleanDisplayTitle(d.title);
    const roundedPct = Math.round(Number(d.savings_percent || 0));
    const hotClass = roundedPct >= 25 ? " hot-drop" : "";
    const dropBadgeHtml =
      roundedPct >= 5
        ? `<span class="drop-badge${hotClass}">-${roundedPct}% DROP</span>`
        : "";
    const storesCount = getStoresComparedCount(d);
    const isMultiStore = storesCount >= 2;
    const safeDealUrl = resolveOutboundUrl(d, "#comparador");
    const dealTargetAttrs =
      safeDealUrl !== "#comparador" ? ' target="_blank" rel="noopener noreferrer"' : "";
    const cardImgs = collectCardImageUrls(d);
    const safeImgUrl = cardImgs[0] || null;
    const altImgsJson = cardImgs.length > 1 ? escapeHtml(JSON.stringify(cardImgs.slice(1))) : "";
    const safeShareAttrUrl = resolveOutboundUrl(d, "");

    const isLocalBr = d.is_local_br !== undefined ? Boolean(d.is_local_br) : d.source !== "aliexpress";
    const originHtml =
      isLocalBr && d.source === "aliexpress"
        ? `<span class="origin-badge br">${renderBrFlagSvg()}<span>Estoque BR</span></span>`
        : isLocalBr
        ? `<span class="origin-badge br">${renderBrFlagSvg()}<span>Sem taxa</span></span>`
        : `<span class="origin-badge intl" title="Sujeito a impostos de importação">🌍 Importado</span>`;

    const hasDirectPix = hasDirectPixPrice(d);
    const isOfficial = isVerifiedOfficialStore(d);
    const promoTagClean = String(d.promo_tag || "").trim();
    const promoTagNorm = normalizeText(promoTagClean);
    const isSuppressedPromoTag =
      !promoTagClean ||
      promoTagNorm === "estoque br" ||
      promoTagNorm === "loja oficial" ||
      promoTagNorm === "oficial" ||
      promoTagNorm === "big save" ||
      promoTagNorm === "pix" ||
      promoTagNorm === "preco no pix" ||
      promoTagNorm.includes("loja oficial") ||
      promoTagNorm.includes("pix");
    const promoHtml = !isSuppressedPromoTag
      ? `<span class="promo-pill">🔥 ${escapeHtml(promoTagClean)}</span>`
      : `<span></span>`;

    const nicheKey = d.niche || "";
    const nicheMeta = NICHE_MAP[nicheKey];
    const nicheLabel = nicheMeta
      ? nicheMeta.label
      : d.category === "pc"
      ? "PC Gamer"
      : d.category === "manga"
      ? "Mangá"
      : "Oferta";
    const nicheClass =
      d.category === "pc" ? "niche-pc" : d.category === "manga" ? "niche-manga" : "niche-other";

    const socialParts = [];
    if (d.rating) socialParts.push(`⭐ ${escapeHtml(d.rating)}`);
    if (Number(d.sales_count || 0) >= 10) socialParts.push(`${formatSales(d.sales_count)} vend.`);
    const socialHtml = socialParts.length
      ? `<span class="deal-social">${socialParts.join(" · ")}</span>`
      : "";

    const officialTagHtml = isOfficial
      ? `<span class="official-store-tag" title="Loja Oficial Verificada">✓ Loja Oficial</span>`
      : "";

    const others = (d.offers || [])
      .slice(1)
      .filter((o) => o && Boolean(resolveOutboundUrl(o)));
    const subOffersHtml = others.length
      ? `
        <div class="deal-subs">
          <div class="deal-sub-label">Mesmo modelo em outras lojas:</div>
          ${others
            .map((o) => {
              const safeSubUrl = resolveOutboundUrl(o, "#comparador");
              const subTitle = cleanDisplayTitle(o.title || displayTitle);
              return `
                <div class="deal-sub-row">
                  <a href="${escapeHtml(safeSubUrl)}" target="_blank" rel="noopener noreferrer" data-track-store="${escapeHtml(o.store || "")}" data-track-provider="${escapeHtml(o.source || "")}" data-track-title="${escapeHtml(subTitle)}" data-track-price="${Number(o.price || 0)}">${renderStoreLogo(o.store, o.source, "xs")}<span class="deal-sub-store-name">${escapeHtml(o.store)} ↗</span></a>
                  <strong>${formatBRL(o.price)}</strong>
                </div>`;
            })
            .join("")}
        </div>`
      : "";

    // Strictly cap card perk/signal badges to 1 clean fixed-height slot (priority: coupon > lowest 30d > multi-store > pix_coupon_hint)
    const coupon = extractDealCoupon(d);
    const pixHintText = getPixCouponHintText(d);
    let perkSlotInner = "";
    if (coupon) {
      perkSlotInner = `
        <div class="deal-coupon" data-coupon-code="${escapeHtml(coupon.code)}" title="${escapeHtml(coupon.title)}">
          <div class="deal-coupon-info">
            <span class="deal-coupon-code-line">🎟️ <strong>${escapeHtml(coupon.code)}</strong></span>
            ${coupon.meta ? `<span class="deal-coupon-meta">${escapeHtml(coupon.meta)}</span>` : ""}
          </div>
          <button type="button" class="btn-copy-mini" data-copy="${escapeHtml(coupon.code)}" aria-label="Copiar cupom ${escapeHtml(coupon.code)}">Copiar</button>
        </div>`;
    } else if (d.is_lowest_30d === true) {
      const low30dTitle = d.avg_price_30d
        ? `Menor preço registrado nos últimos 30 dias (${Number(d.price_samples_30d || 5)} verificações · média ${formatBRL(d.avg_price_30d)})`
        : "Menor preço registrado nos últimos 30 dias no radar DesconDrop";
      perkSlotInner = `<span class="lowest-30d-pill" title="${escapeHtml(low30dTitle)}">📉 Menor preço 30d</span>`;
    } else if (isMultiStore) {
      let multiBadgeHtml = `<span class="stores-pill stores-pill-multi" title="Menor preço verificado entre ${storesCount} lojas diferentes">🏆 Melhor entre ${storesCount} lojas</span>`;
      if (normalizeText(d.store) === "gigantec") {
        const kabSibling = others.find(
          (o) => normalizeText(o.store).includes("kabum") && Number(o.price || 0) > Number(d.best_price || 0)
        );
        if (kabSibling) {
          const diffVal = Math.round(Number(kabSibling.price) - Number(d.best_price));
          const pctDiff = (Number(kabSibling.price) - Number(d.best_price)) / Number(kabSibling.price);
          if (diffVal >= 40 && pctDiff >= 0.05 && pctDiff <= 0.65) {
            multiBadgeHtml = `<span class="stores-pill stores-pill-gig-win" title="Economia real verificada na Gigantec comparada à KaBuM!">⚡ ${formatBRL(diffVal)} abaixo da KaBuM!</span>`;
          }
        }
      }
      perkSlotInner = multiBadgeHtml;
    } else if (pixHintText) {
      perkSlotInner = `<span class="shopee-pix-badge" title="${escapeHtml(pixHintText)}"><span aria-hidden="true">⚡</span><span>${escapeHtml(pixHintText)}</span></span>`;
    }
    const perkSlotHtml = perkSlotInner
      ? `<div class="deal-perk-slot">${perkSlotInner}</div>`
      : `<div class="deal-perk-slot is-empty" aria-hidden="true"></div>`;

    const directPixHtml = hasDirectPix
      ? `<span class="pix-price-tag" title="Valor à vista no Pix informado pela loja oficial">Preço no Pix</span>`
      : "";

    const hasOld = d.reference_price && d.reference_price > d.best_price && roundedPct >= 5;
    const savedVal = hasOld ? Math.round(d.reference_price - d.best_price) : 0;
    const oldRowHtml = hasOld
      ? `<div class="price-old-row">
           <span class="deal-old">${formatBRL(d.reference_price)}</span>
           ${savedVal >= 5 ? `<span class="deal-save-tag">-${formatBRL(savedVal)}</span>` : ""}
         </div>`
      : "";

    const staggerMs = Math.min(idx, 7) * 38;
    const shareTitle = `${displayTitle} por ${formatBRL(d.best_price)} na ${d.store}`;

    const mediaInnerHtml = safeImgUrl
      ? `<a class="deal-stage-link" href="${escapeHtml(safeDealUrl)}"${dealTargetAttrs}>
           <img class="deal-img" src="${escapeHtml(safeImgUrl)}" alt="${escapeHtml(displayTitle)}" loading="lazy" referrerpolicy="no-referrer"${altImgsJson ? ` data-alt-imgs="${altImgsJson}"` : ""} />
         </a>`
      : `<a class="deal-stage-link" href="${escapeHtml(safeDealUrl)}"${dealTargetAttrs}>${renderCardFallbackInner(d)}</a>`;

    return `
      <article class="deal-card${isMultiStore ? " is-multi-store" : ""}" data-stores-compared="${storesCount}" data-category="${escapeHtml(d.category || "")}" data-niche="${escapeHtml(nicheKey)}" data-is-local-br="${isLocalBr ? "1" : "0"}" data-source="${escapeHtml(d.source || "")}" data-track-store="${escapeHtml(d.store || "")}" data-track-title="${escapeHtml(displayTitle)}" data-track-price="${Number(d.best_price || 0)}" style="--stagger:${staggerMs}ms">
        <div class="deal-media${safeImgUrl ? "" : " is-hw-fallback"}">
          <div class="deal-stage">
            <div class="media-overlay-top">
              ${dropBadgeHtml}
              ${originHtml}
            </div>
            ${mediaInnerHtml}
            <div class="media-overlay-bottom">
              ${promoHtml}
              <button type="button" class="btn-share-icon" data-share-text="${escapeHtml(shareTitle)}" data-share-url="${escapeHtml(safeShareAttrUrl)}" title="Compartilhar oferta" aria-label="Compartilhar oferta">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>
              </button>
            </div>
          </div>
        </div>

        <div class="deal-body">
          <div class="deal-body-main">
            <div class="deal-meta-top">
              <span class="niche-tag ${nicheClass}">${escapeHtml(nicheLabel)}</span>
              ${socialHtml}
            </div>
            <h3 class="deal-title" title="${escapeHtml(displayTitle)}">
              <a href="${escapeHtml(safeDealUrl)}"${dealTargetAttrs}>${escapeHtml(displayTitle)}</a>
            </h3>
            <div class="deal-store-row">
              <span class="deal-store-wrap">
                ${renderStoreLogo(d.store, d.source, "sm")}
                <span class="deal-store-name">${escapeHtml(d.store)}</span>
                ${officialTagHtml}
              </span>
            </div>
            ${perkSlotHtml}
          </div>

          ${subOffersHtml}

          <div class="deal-footer">
            <div class="price-block">
              <div>
                ${oldRowHtml}
                <div class="price-now-row">
                  <div class="deal-now">${formatBRL(d.best_price)}</div>
                  ${directPixHtml}
                </div>
              </div>
            </div>
            <a class="btn btn-primary deal-cta" href="${escapeHtml(safeDealUrl)}"${dealTargetAttrs}>Ver oferta ↗</a>
          </div>
        </div>
      </article>
    `;
  }

  function getCouponScopeBadge(c) {
    const t = normalizeText(`${c?.code || ""} ${c?.title || ""}`);
    if (/\b(vga|placa de video|gpu)\b/.test(t)) return { label: "🎮 Placas de Vídeo", isList: true };
    if (/\b(periferico|perifericos|peri\d+)\b/.test(t)) return { label: "⌨️ Periféricos", isList: true };
    if (/\bmonitor\b/.test(t)) return { label: "🖥️ Monitor", isList: true };
    if (/\bhyperx\b/.test(t)) return { label: "🎧 Marca HyperX", isList: true };
    if (/\belgato\b/.test(t)) return { label: "🎥 Marca Elgato", isList: true };
    if (/\bedifier\b/.test(t)) return { label: "🔊 Marca Edifier", isList: true };
    if (/\bjbl\b/.test(t)) return { label: "🔊 Marca JBL", isList: true };
    if (/\basrock\b/.test(t)) return { label: "🔧 Marca ASRock", isList: true };
    if (/\bajazz\b/.test(t)) return { label: "⌨️ Marca Ajazz", isList: true };
    if (/\b(playninja|sacy)\b/.test(t)) return { label: "🔥 Linha Parceira", isList: true };
    if (t.includes("selecionad") || t.includes("campanha") || t.includes("promocao")) {
      return { label: "📋 Lista da campanha", isList: true };
    }
    return { label: "⚡ Oferta oficial", isList: false };
  }

  const KABUM_DIRECT_AWIN_OFFERS_URL =
    "https://www.awin1.com/cread.php?awinmid=17729&awinaffid=3184066&ued=https%3A%2F%2Fwww.kabum.com.br%2Fpromocao%2Fofertasdodia";

  let cachedCouponsList = [];
  let activeCouponFilter = "all";

  function rankCouponsList(list) {
    return [...list].sort((a, b) => {
      const score = (c) => {
        const t = normalizeText(c?.title || "");
        const code = normalizeText(c?.code || "");
        let s = 0;
        if (normalizeText(c?.store || "").includes("kabum")) s += 30;
        // Prioriza cupons amplos (não restritos a 1 modelo ou marca de nicho) mesmo quando códigos mudam
        const isBroad =
          !t.includes("selecionad") &&
          !t.includes("husky") &&
          !t.includes("elgato") &&
          !t.includes("sacy") &&
          !t.includes("playninja") &&
          !t.includes("jbl") &&
          !t.includes("hyperx") &&
          !t.includes("asrock");
        if (isBroad) s += 26;
        if (t.includes("10% off") && !t.includes("selecionad")) s += 44;
        else if (t.includes("150 off") || t.includes("100 de desconto")) s += 38;
        else if (t.includes("25% off")) s += 30;
        else if (t.includes("15% off")) s += 32;
        else if (t.includes("10% off")) s += 28;
        else if (t.includes("8%")) s += 26;
        else if (t.includes("5%")) s += 16;
        if (t.includes("placa de video") || t.includes("vga") || t.includes("periferico") || t.includes("hardware")) s += 12;
        if (code === "energia10" || code === "zafadinho10" || code === "play150" || code === "vga8" || code === "peri10" || code === "insanos") s += 14;
        if (t.includes("monitor") && t.includes("husky")) s -= 10;
        return s;
      };
      return score(b) - score(a);
    });
  }

  function matchesCouponFilter(c, filterKey) {
    if (!filterKey || filterKey === "all") return true;
    const t = normalizeText(`${c?.title || ""} ${c?.code || ""}`);
    if (filterKey === "top") {
      return (
        !t.includes("husky") &&
        (t.includes("10% off") || t.includes("5% off") || t.includes("150 off") || t.includes("vga") || t.includes("peri"))
      );
    }
    if (filterKey === "hardware") {
      return (
        t.includes("vga") ||
        t.includes("placa") ||
        t.includes("asrock") ||
        t.includes("hardware") ||
        t.includes("processador") ||
        t.includes("ssd") ||
        t.includes("fonte")
      );
    }
    if (filterKey === "peripherals") {
      return (
        t.includes("peri") ||
        t.includes("hyperx") ||
        t.includes("jbl") ||
        t.includes("teclado") ||
        t.includes("mouse") ||
        t.includes("headset") ||
        t.includes("fone") ||
        t.includes("audio") ||
        t.includes("elgato")
      );
    }
    if (filterKey === "monitors") {
      return t.includes("monitor") || t.includes("husky") || t.includes("oled") || t.includes("tv") || t.includes("tela");
    }
    if (filterKey === "brands") {
      return (
        t.includes("jbl") ||
        t.includes("hyperx") ||
        t.includes("asrock") ||
        t.includes("husky") ||
        t.includes("playninja") ||
        t.includes("sacy") ||
        t.includes("elgato")
      );
    }
    return true;
  }

  function buildKabumDirectFallbackCardHtml() {
    const safeUrl = safeHttpUrl(KABUM_DIRECT_AWIN_OFFERS_URL, "");
    if (!safeUrl) return "";
    return `
      <article class="coupon-card kabum-direct-fallback-card" data-source="awin" data-track-store="KaBuM!" data-track-title="Ofertas do Dia KaBuM! com Desconto no Pix">
        <div class="coupon-top">
          <span class="coupon-store">${renderStoreLogo("KaBuM!", "awin", "md")}<span class="coupon-store-name">KaBuM!</span><span class="official-store-tag">⚡ Pix &amp; Ofertas</span></span>
          <span class="coupon-exp">Ativo hoje</span>
        </div>
        <h3 class="coupon-title">Não achou cupom pro seu item? Ative até 15% OFF direto no Pix nas Ofertas do Dia</h3>
        <div class="coupon-code-row">
          <span class="coupon-direct-note">Válido p/ hardware, notebooks e 1ª compra</span>
          <a class="btn btn-primary btn-sm" href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer" data-outbound="1" data-track-store="KaBuM!" data-track-provider="awin" data-track-title="Ofertas do Dia KaBuM! com Desconto no Pix">
            Ativar Desconto no Pix ↗
          </a>
        </div>
      </article>
    `;
  }

  function buildCouponCardHtml(c, idx) {
    const expStr = formatCouponExpiry(c.expires_at);
    const src = String(c.source || "").toLowerCase();
    const displayTitle = cleanDisplayTitle(c.title);
    const officialMark = isVerifiedOfficialStore(c)
      ? `<span class="official-store-tag" title="Cupom de Loja Oficial">✓ Oficial</span>`
      : "";
    const scope = getCouponScopeBadge(c);
    const offBadge = extractShortCouponBadge(displayTitle);
    const btnLabel = scope.isList ? "Copiar e abrir lista ↗" : "Copiar e ativar ↗";
    const safeCouponUrl = safeHttpUrl(c.affiliate_url, "");
    const staggerMs = Math.min(idx, 7) * 35;
    return `
      <article class="coupon-card" data-source="${escapeHtml(src)}" data-track-store="${escapeHtml(c.store || "")}" data-track-title="${escapeHtml(displayTitle)}" style="--stagger:${staggerMs}ms">
        <div class="coupon-top">
          <span class="coupon-store">${renderStoreLogo(c.store, c.source, "md")}<span class="coupon-store-name">${escapeHtml(c.store)}</span>${officialMark}</span>
          <span class="coupon-exp">${escapeHtml(expStr)}</span>
        </div>
        <div class="coupon-scope-row">
          <span class="coupon-off-pill">${escapeHtml(offBadge)}</span>
          <span class="coupon-scope-pill">${escapeHtml(scope.label)}</span>
        </div>
        <h3 class="coupon-title">${escapeHtml(displayTitle)}</h3>
        <div class="coupon-code-row">
          <code class="coupon-code">${escapeHtml(c.code)}</code>
          <button type="button" class="btn btn-primary btn-sm btn-copy-go" data-copy="${escapeHtml(c.code)}" data-url="${escapeHtml(safeCouponUrl)}">
            ${btnLabel}
          </button>
        </div>
      </article>
    `;
  }

  function renderCouponsGrid() {
    if (!resultsEl) return;
    const filtered = cachedCouponsList.filter((c) => matchesCouponFilter(c, activeCouponFilter));
    const listToShow = filtered.length ? filtered : cachedCouponsList;
    if (subtitleEl) {
      subtitleEl.textContent = initialCouponStore
        ? `${listToShow.length} cupons verificados ativos (clique pra copiar e abrir a lista oficial)`
        : `${listToShow.length} cupons verificados ativos em lojas oficiais (clique pra copiar e abrir)`;
    }
    if (counterEl && (state.category === "coupons" || baseCategory === "coupons")) {
      counterEl.textContent = `${cachedCouponsList.length} cupons ativos`;
    }
    const cardsHtml = listToShow.map((c, i) => buildCouponCardHtml(c, i));
    if (initialCouponStore === "kabum") {
      const fallbackHtml = buildKabumDirectFallbackCardHtml();
      if (fallbackHtml) {
        const insertAt = Math.min(3, cardsHtml.length);
        cardsHtml.splice(insertAt, 0, fallbackHtml);
      }
    }
    resultsEl.innerHTML = cardsHtml.join("") + buildInlineRetentionBannerHtml("coupons");
  }

  function renderAmazonCompanion() {
    const q = state.query.trim();
    const rawUrl = q
      ? `https://www.amazon.com.br/s?k=${encodeURIComponent(q)}&tag=${AMAZON_TAG}`
      : state.category === "manga"
      ? `https://www.amazon.com.br/s?k=manga&tag=${AMAZON_TAG}`
      : state.category === "pc"
      ? `https://www.amazon.com.br/s?k=pc+gamer+hardware&tag=${AMAZON_TAG}`
      : `https://www.amazon.com.br/gp/goldbox?tag=${AMAZON_TAG}`;
    const safeAmzUrl = safeHttpUrl(rawUrl, "https://www.amazon.com.br/");

    if (subtitleEl) subtitleEl.textContent = "Acesso direto às ofertas oficiais da Amazon Brasil";
    if (resultsEl) {
      resultsEl.innerHTML = `
        <div class="amazon-companion">
          <div>
            <h3>${renderStoreLogo("Amazon BR", "amazon", "md")}<span>Buscar direto na Amazon Brasil</span></h3>
            <p>A Amazon BR ainda usa links oficiais do programa Associados sem feed de preço em tempo real. Clique ao lado pra abrir a busca verificada já com o seu termo ou categoria.</p>
          </div>
          <a class="btn btn-primary" href="${escapeHtml(safeAmzUrl)}" target="_blank" rel="noopener noreferrer" data-source="amazon" data-track-store="Amazon BR" data-track-provider="amazon" data-track-title="${escapeHtml(q ? `Busca Amazon: ${q}` : "Ofertas Amazon BR")}">Abrir na Amazon BR ↗</a>
        </div>
      `;
    }
    loadMoreWrap?.classList.add("hidden");
  }

  function showSkeletons(count = 6) {
    if (!resultsEl) return;
    resultsEl.innerHTML = Array.from({ length: count })
      .map(() => `<div class="skeleton-card"></div>`)
      .join("");
    loadMoreWrap?.classList.add("hidden");
  }

  function bindImageFallbacks(root = resultsEl) {
    root?.querySelectorAll("img.deal-img:not([data-bound]), img.alt-card-img:not([data-bound])").forEach((img) => {
      img.dataset.bound = "1";
      const mediaWrap = img.closest(".deal-media, .alt-card-media");
      if (mediaWrap?.classList.contains("is-fallback")) {
        img.dataset.fbApplied = "1";
        return;
      }
      const applyFinalFallback = () => {
        if (img.dataset.fbApplied === "1") return;
        img.dataset.fbApplied = "1";
        const stageLink = img.closest(".deal-stage-link");
        const card = img.closest(".deal-card");
        if (stageLink && mediaWrap && mediaWrap.classList.contains("deal-media")) {
          mediaWrap.classList.remove("is-fallback");
          mediaWrap.classList.add("is-hw-fallback");
          stageLink.innerHTML = renderCardFallbackInner({
            title: card?.dataset?.trackTitle || img.alt || "",
            store: card?.dataset?.trackStore || "Loja Oficial",
            niche: card?.dataset?.niche || "",
            category: card?.dataset?.category || "",
            is_local_br: card?.dataset?.isLocalBr !== "0",
          });
          return;
        }
        img.src = fallbackIconUrl;
        mediaWrap?.classList.add("is-fallback");
      };
      let altImgs = [];
      try {
        const parsed = img.dataset.altImgs ? JSON.parse(img.dataset.altImgs) : [];
        if (Array.isArray(parsed)) altImgs = parsed;
      } catch (_err) {
        altImgs = [];
      }
      let altCursor = 0;
      const triedUrls = new Set([img.currentSrc || img.getAttribute("src") || ""]);

      const tryNextOrFallback = () => {
        if (img.dataset.fbApplied === "1") return;
        while (altCursor < altImgs.length) {
          const next = altImgs[altCursor++];
          const safeNext = safeRenderableImageUrl(next, null);
          if (safeNext && !triedUrls.has(safeNext)) {
            triedUrls.add(safeNext);
            img.src = safeNext;
            return;
          }
        }
        applyFinalFallback();
      };
      img.addEventListener("error", tryNextOrFallback);
      img.addEventListener("load", () => {
        if (img.dataset.fbApplied === "1") return;
        if (img.naturalWidth <= 80 || img.naturalHeight <= 80) {
          tryNextOrFallback();
        }
      });
      if (img.complete && (img.naturalWidth === 0 || img.naturalWidth <= 80 || img.naturalHeight <= 80)) {
        tryNextOrFallback();
      }
    });
  }

  function updateLoadMore() {
    if (!loadMoreWrap || !loadMoreBtn) return;
    if (!state.hasMore || state.offset >= MAX_PAGINATION_OFFSET) {
      loadMoreWrap.classList.add("hidden");
      return;
    }
    const cappedTotal = state.total > 0 ? Math.min(state.total, MAX_PAGINATION_OFFSET) : 0;
    const remaining = cappedTotal > 0 ? Math.max(0, cappedTotal - state.offset) : 0;
    const nextBatch = Math.min(PAGE_SIZE, remaining || PAGE_SIZE);
    loadMoreBtn.disabled = false;
    loadMoreBtn.textContent =
      remaining > 0 ? `Carregar mais (+${nextBatch} • restam ${remaining})` : "Carregar mais ofertas";
    loadMoreWrap.classList.remove("hidden");
  }

  function syncVerifiedCounters(catalogCount, couponsCount = state.activeCouponsCount) {
    const cleanOffers = Number(catalogCount || 0);
    const cleanCoupons = Number(couponsCount || 0);
    if (cleanOffers > 0) state.verifiedCatalogTotal = cleanOffers;
    if (cleanCoupons >= 0) state.activeCouponsCount = cleanCoupons;

    const displayOffers = state.verifiedCatalogTotal;
    const displayCoupons = state.activeCouponsCount;
    if (statusTextEl && displayOffers > 0) {
      statusTextEl.textContent = `${displayOffers.toLocaleString("pt-BR")} drops`;
    }
    if (counterEl && displayOffers > 0) {
      if (state.category === "coupons" || baseCategory === "coupons") {
        if (displayCoupons > 0) {
          counterEl.textContent = `${displayCoupons} cupons ativos`;
        }
      } else {
        counterEl.textContent =
          displayCoupons > 0
            ? `${displayOffers.toLocaleString("pt-BR")} ofertas · ${displayCoupons} cupons`
            : `${displayOffers.toLocaleString("pt-BR")} ofertas`;
      }
    }
  }

  // API Requests
  async function checkHealth() {
    try {
      const data = await apiFetchJson("/health");
      const catalogCount = Number(data?.catalog_deals || data?.cached_offers?.live || 0);
      const couponsCount = Number(data?.active_coupons || 0);
      if (statusTextEl && catalogCount <= 0) {
        statusTextEl.textContent = "Ao vivo";
      }
      statusPillEl?.classList.remove("offline");
      statusPillEl?.classList.add("online");
      syncVerifiedCounters(catalogCount, couponsCount);
    } catch (_err) {
      if (statusTextEl) statusTextEl.textContent = "Reconectando";
      statusPillEl?.classList.remove("online");
      statusPillEl?.classList.add("offline");
    }
  }

  function extractShortCouponBadge(title) {
    const raw = String(title || "").trim();
    const mPct = raw.match(/(\d+(?:[.,]\d+)?\s*%\s*OFF)/i);
    if (mPct) return mPct[1].toUpperCase();
    const mBrl = raw.match(/(R\$\s*\d+(?:[.,]\d+)?\s*(?:OFF|de desconto)?)/i);
    if (mBrl) return mBrl[1].replace(/\s+/g, " ").toUpperCase();
    return "CUPOM ATIVO";
  }

  async function loadHomeCouponsStrip() {
    const sectionEl = document.getElementById("home-coupons-strip");
    const railEl = document.getElementById("home-coupons-rail");
    const moreLink = document.getElementById("home-coupons-all-link");
    if (!sectionEl || !railEl) return;

    try {
      const data = await apiFetchJson("/api/coupons");
      const list = Array.isArray(data?.coupons) ? data.coupons : [];
      if (!list.length) return;

      syncVerifiedCounters(state.verifiedCatalogTotal, list.length);
      if (moreLink) {
        moreLink.textContent = `Ver todos (${list.length}) →`;
      }

      const scored = rankCouponsList(list);
      const topCoupons = scored.slice(0, 5);
      railEl.innerHTML = topCoupons
        .map((c) => {
          const displayTitle = cleanDisplayTitle(c.title);
          const badge = extractShortCouponBadge(displayTitle);
          const safeUrl = safeHttpUrl(c.affiliate_url, "");
          const shortDesc = displayTitle
            .replace(/aproveite a oferta especial por tempo limitado/gi, "")
            .replace(/usando o cupom\s+[a-z0-9_-]+/gi, "")
            .replace(/\s{2,}/g, " ")
            .trim();
          const src = String(c.source || "").toLowerCase();
          return `
            <div class="coupon-pill-card" data-source="${escapeHtml(src)}" data-track-store="${escapeHtml(c.store || "")}" data-track-provider="${escapeHtml(src)}" data-track-title="${escapeHtml(displayTitle)}">
              <div class="coupon-pill-meta">
                <span class="coupon-pill-store">${renderStoreLogo(c.store, c.source, "xs")}<span class="coupon-pill-store-name">${escapeHtml(c.store)}</span></span>
                <span class="coupon-pill-off">${escapeHtml(badge)}</span>
              </div>
              <div class="coupon-pill-desc" title="${escapeHtml(displayTitle)}">${escapeHtml(shortDesc || displayTitle)}</div>
              <div class="coupon-pill-foot">
                <code class="coupon-pill-code">${escapeHtml(c.code)}</code>
                <button type="button" class="coupon-pill-btn btn-copy-go" data-copy="${escapeHtml(c.code)}" data-url="${escapeHtml(safeUrl)}" data-source="${escapeHtml(src)}" data-track-store="${escapeHtml(c.store || "")}" data-track-provider="${escapeHtml(src)}" data-track-title="${escapeHtml(displayTitle)}">
                  Copiar e ir ↗
                </button>
              </div>
            </div>
          `;
        })
        .join("");

      if (!railEl.dataset.bound) {
        railEl.dataset.bound = "1";
        railEl.addEventListener("click", (e) => {
          const go = e.target.closest(".btn-copy-go");
          if (!go) return;
          e.preventDefault();
          const meta = extractTrackMeta(go);
          sendTrackEvent("coupon_copy", { ...meta, coupon_code: go.dataset.copy });
          copyAndOpenOffer(
            go.dataset.copy,
            `✓ Cupom ${go.dataset.copy} copiado! Finalize na aba oficial da loja que abriu.`,
            go,
            go.dataset.url,
            meta
          );
        });
      }

      sectionEl.classList.remove("hidden");
    } catch (_err) {
      // Keep hidden silently if coupons endpoint fails
    }
  }

  function buildInlineRetentionBannerHtml(context = "search") {
    const safeEdge = safeHttpUrl(EDGE_EXTENSION_URL, "#extensao");
    const safeFx = safeHttpUrl(FIREFOX_EXTENSION_URL, "#extensao");
    const heading =
      context === "coupons"
        ? "Ative cupons e comparador automático direto na loja"
        : context === "empty"
        ? "Não encontrou agora? Deixe o radar avisar você automaticamente"
        : "Não achou o preço ideal ainda? Ative o radar automático";
    const sub =
      context === "coupons"
        ? "A Extensão DesconDrop (Edge &amp; Firefox) avisa na hora se há cupom ou preço menor enquanto você navega na KaBuM!, Gigantec, Amazon e Shopee."
        : "Instale a extensão grátis no Edge ou Firefox pra comparar preços direto na loja, ou entre no @descondrop no Telegram para drops em tempo real.";
    return `
      <aside class="inline-retention-card" aria-label="Ative o radar automático DesconDrop">
        <div class="inline-retention-copy">
          <span class="inline-retention-kicker">⚡ 100% Grátis · Sem cadastro</span>
          <h3>${heading}</h3>
          <p>${sub}</p>
        </div>
        <div class="inline-retention-actions">
          <a class="btn-ret-pill is-edge" href="${escapeHtml(safeEdge)}" target="_blank" rel="noopener noreferrer" data-track-ext="edge">Edge Grátis ↗</a>
          <a class="btn-ret-pill is-firefox" href="${escapeHtml(safeFx)}" target="_blank" rel="noopener noreferrer" data-track-ext="firefox">Firefox Grátis ↗</a>
          <a class="btn-ret-pill is-tg" href="https://t.me/descondrop" target="_blank" rel="noopener noreferrer" data-track-tg="inline">✈ Telegram ↗</a>
        </div>
      </aside>
    `;
  }

  async function fetchCoupons() {
    if (!resultsEl) return;
    const seq = ++requestSeq;
    activeAbortController?.abort();
    activeAbortController = new AbortController();
    state.loading = true;
    syncAllControlStates();
    syncUrlState();
    showSkeletons(6);
    if (subtitleEl) {
      subtitleEl.textContent = initialCouponStore
        ? `Buscando cupons verificados ativos (${initialCouponStore.toUpperCase()})...`
        : "Buscando cupons verificados ativos...";
    }

    try {
      const qs = new URLSearchParams();
      if (initialCouponStore) qs.set("store", initialCouponStore);
      const endpoint = qs.toString() ? `/api/coupons?${qs.toString()}` : "/api/coupons";
      const data = await apiFetchJson(endpoint, activeAbortController.signal);
      if (seq !== requestSeq) return;
      const rawList = Array.isArray(data.coupons) ? data.coupons : [];
      const list = rankCouponsList(rawList);
      cachedCouponsList = list;
      if (!list.length) {
        if (subtitleEl) subtitleEl.textContent = "Nenhum cupom ativo no momento.";
        resultsEl.innerHTML = `<div class="empty-state"><p>Nenhum cupom ativo agora.</p></div>${buildInlineRetentionBannerHtml("coupons")}`;
        return;
      }
      const couponFilterWrap = document.getElementById("coupon-filter-chips");
      if (couponFilterWrap && !couponFilterWrap.dataset.bound) {
        couponFilterWrap.dataset.bound = "1";
        couponFilterWrap.addEventListener("click", (ev) => {
          const btn = ev.target.closest("[data-coupon-filter]");
          if (!btn) return;
          activeCouponFilter = btn.dataset.couponFilter || "all";
          couponFilterWrap.querySelectorAll("[data-coupon-filter]").forEach((el) => {
            el.classList.toggle("active", el === btn);
          });
          renderCouponsGrid();
        });
      }
      renderCouponsGrid();
    } catch (err) {
      if (seq !== requestSeq || (err && err.name === "AbortError")) return;
      if (subtitleEl) subtitleEl.textContent = "Erro ao carregar cupons.";
      resultsEl.innerHTML = `<div class="empty-state"><p>Não foi possível carregar os cupons agora.</p></div>`;
    } finally {
      if (seq === requestSeq) state.loading = false;
    }
  }

  async function fetchItems({ append = false, autoResetGuard = false } = {}) {
    if (state.category === "coupons") {
      await fetchCoupons();
      return;
    }
    if (state.provider === "amazon") {
      // Increment monotonic token & abort any in-flight request so rapid store switches never overwrite Amazon BR view
      requestSeq += 1;
      activeAbortController?.abort();
      activeAbortController = null;
      state.loading = false;
      state.offset = 0;
      state.total = 0;
      state.hasMore = false;
      syncAllControlStates();
      syncUrlState();
      renderAmazonCompanion();
      return;
    }

    if (append && state.offset >= MAX_PAGINATION_OFFSET) {
      state.hasMore = false;
      updateLoadMore();
      return;
    }

    const seq = ++requestSeq;
    activeAbortController?.abort();
    activeAbortController = new AbortController();
    state.loading = true;
    syncAllControlStates();
    syncUrlState();

    if (!append) {
      state.offset = 0;
      state.total = 0;
      state.hasMore = false;
      showSkeletons(6);
    } else if (loadMoreBtn) {
      loadMoreBtn.disabled = true;
      loadMoreBtn.textContent = "Carregando mais...";
    }

    try {
      let items = [];
      let total = 0;
      let hasMore = false;
      let featuredDeal = null;
      let featuredDeals = [];
      let respData = null;

      const qs = new URLSearchParams({
        offset: String(state.offset),
        limit: String(PAGE_SIZE),
        origin: state.origin,
        sort: state.sort,
      });
      if (state.niche !== "all") qs.set("niche", state.niche);
      if (state.provider !== "all") qs.set("provider", state.provider);
      if (state.store) qs.set("store", state.store);
      if (state.minPrice) qs.set("min_price", state.minPrice);
      if (state.maxPrice) qs.set("max_price", state.maxPrice);
      if (state.minDiscount) qs.set("min_discount", state.minDiscount);
      if (state.couponOnly) qs.set("coupon_only", "true");
      if (state.multiStoreOnly) qs.set("multi_store", "true");

      if (state.query) {
        qs.set("q", state.query);
        if (state.category !== "all") qs.set("category", state.category);
        if (!append && subtitleEl) {
          subtitleEl.textContent = state.multiStoreOnly
            ? `Buscando "${state.query}" comparado em 2+ lojas...`
            : `Buscando "${state.query}" no radar...`;
        }
        respData = await apiFetchJson(`/api/compare?${qs.toString()}`, activeAbortController.signal);
        if (seq !== requestSeq) return;
        items = Array.isArray(respData.products) ? respData.products : [];
        total = Number(respData.total_products || items.length);
        hasMore = Boolean(respData.has_more);
      } else {
        qs.set("category", state.category);
        respData = await apiFetchJson(`/api/deals?${qs.toString()}`, activeAbortController.signal);
        if (seq !== requestSeq) return;
        items = Array.isArray(respData.deals) ? respData.deals : [];
        total = Number(respData.total || items.length);
        hasMore = Boolean(respData.has_more);
        featuredDeal = respData.featured_deal || null;
        featuredDeals =
          Array.isArray(respData.hero_deals) && respData.hero_deals.length
            ? respData.hero_deals
            : Array.isArray(respData.featured_deals)
            ? respData.featured_deals
            : [];
      }

      rememberLoadedDeals(items, featuredDeal);

      if (!append) {
        updateAvailableStores(respData, items);

        // Auto-reset stale store cleanly so user is NEVER trapped at 0 results when switching niche/category/search
        // Keep explicit KaBuM! / Gigantec platform pill selections strictly isolated so stores never mix!
        const isDedicatedAwinStorePill =
          state.provider === "awin" &&
          (normalizeText(state.store) === "kabum!" ||
            normalizeText(state.store) === "kabum" ||
            normalizeText(state.store) === "gigantec");
        if (state.store && !autoResetGuard && !isDedicatedAwinStorePill) {
          const selNorm = normalizeText(state.store);
          const stillAvailable = state.availableStores.some(
            (st) => normalizeText(st.name) === selNorm
          );
          if (!stillAvailable && (state.availableStores.length > 0 || !items.length)) {
            const oldStore = state.store;
            state.store = "";
            if (storeSearchInput) storeSearchInput.value = "";
            showToast(`"${oldStore}" sem ofertas aqui — exibindo todas as lojas`);
            state.loading = false;
            await fetchItems({ append: false, autoResetGuard: true });
            return;
          }
        }
      }

      if (!append && !items.length) {
        state.loading = false;
        state.total = 0;
        updateActiveFiltersSummary();
        if (subtitleEl) {
          subtitleEl.textContent = state.query
            ? `Nenhum resultado para "${state.query}" com esses filtros.`
            : "Nenhuma oferta encontrada com essa combinação de filtros.";
        }
        resultsEl.innerHTML = `
          <div class="empty-state">
            <p>Nenhuma oferta encontrada com os filtros selecionados.</p>
            <p class="empty-hint">Experimente limpar algum filtro ou trocar a origem para <strong>Todas</strong>.</p>
            <div style="margin-top:16px;">
              <button type="button" class="btn btn-ghost btn-sm" data-empty-reset="1">Limpar filtros</button>
            </div>
          </div>
          ${buildInlineRetentionBannerHtml("empty")}
        `;
        loadMoreWrap?.classList.add("hidden");
        return;
      }

      if (subtitleEl) {
        const providerScope = (() => {
          if (state.provider === "aliexpress") {
            if (state.origin === "br") return "AliExpress Estoque BR (Sem taxa)";
            if (state.origin === "intl") return "AliExpress Importados";
            return "AliExpress";
          }
          if (state.provider === "shopee") {
            if (state.origin === "br") return "Shopee Brasil (Sem taxa)";
            if (state.origin === "intl") return "Shopee Importados";
            return "Shopee Brasil";
          }
          if (state.provider === "awin") {
            return state.store || "KaBuM! & Gigantec";
          }
          if (state.provider === "lomadee") {
            return "Lojas Oficiais BR (Sem taxa)";
          }
          if (state.provider !== "all") {
            return PROVIDER_LABELS[state.provider] || state.provider;
          }
          return "";
        })();

        if (state.multiStoreOnly) {
          const knownCount = total > 0 ? total : state.offset + items.length;
          const countLabel = knownCount.toLocaleString("pt-BR");
          if (state.query) {
            subtitleEl.textContent =
              knownCount === 1
                ? `1 produto comparado em 2+ lojas para "${state.query}"`
                : `${countLabel} produtos comparados em 2+ lojas para "${state.query}"`;
          } else {
            subtitleEl.textContent =
              knownCount === 1
                ? `1 oferta comparada em 2+ lojas no radar`
                : `${countLabel} ofertas comparadas em 2+ lojas no radar`;
          }
        } else if (state.query) {
          const scopeSuffix = providerScope ? ` em ${providerScope}` : "";
          subtitleEl.textContent =
            total === 1
              ? `1 produto encontrado para "${state.query}"${scopeSuffix}`
              : `${total.toLocaleString("pt-BR")} produtos encontrados para "${state.query}"${scopeSuffix}`;
        } else {
          const nicheLabel = state.niche !== "all" ? NICHE_MAP[state.niche]?.label : null;
          const explicitCatLabel =
            nicheLabel ||
            (state.category === "pc"
              ? "PC Gamer & Hardware"
              : state.category === "manga"
              ? "Mangás & Coleções"
              : null);
          let targetLabel;
          if (providerScope) {
            const storePrefix =
              state.store && state.provider !== "awin" ? `${state.store} · ` : "";
            targetLabel = explicitCatLabel
              ? `${explicitCatLabel} · ${storePrefix}${providerScope}`
              : `${storePrefix}${providerScope}`;
          } else {
            targetLabel = explicitCatLabel || "PC Gamer e Mangás";
          }
          subtitleEl.textContent =
            total === 1
              ? `1 oferta verificada em ${targetLabel}`
              : `${total.toLocaleString("pt-BR")} ofertas verificadas em ${targetLabel}`;
        }
      }

      if (!append && (items.length || featuredDeal || featuredDeals.length)) {
        const isDefaultHomeFeed =
          state.category === "all" &&
          state.niche === "all" &&
          state.origin === "all" &&
          state.provider === "all" &&
          !state.store &&
          !state.query &&
          !state.minPrice &&
          !state.maxPrice &&
          !state.minDiscount &&
          !state.couponOnly &&
          !state.multiStoreOnly;
        if (isDefaultHomeFeed && total > 0) {
          syncVerifiedCounters(total, state.activeCouponsCount);
        }
        if (isDefaultHomeFeed || !state.heroPopulated) {
          initHeroCarousel(featuredDeals, items, featuredDeal);
        }
        updateTickerFromResponse(respData, items);
      }

      const startIdx = append ? state.offset : 0;
      const cardParts = items.map((item, i) => buildCardHtml(item, append ? i : startIdx + i));
      if (!append && state.query && cardParts.length >= 6) {
        cardParts.splice(6, 0, buildInlineRetentionBannerHtml("search"));
      }
      const html = cardParts.join("");
      if (!append) resultsEl.innerHTML = html;
      else resultsEl.insertAdjacentHTML("beforeend", html);

      state.offset += items.length;
      state.total = total;
      state.hasMore = Boolean(hasMore) && state.offset < MAX_PAGINATION_OFFSET;
      state.loading = false;
      updateActiveFiltersSummary();
      bindImageFallbacks();
      updateLoadMore();
    } catch (err) {
      if (seq !== requestSeq || (err && err.name === "AbortError")) return;
      if (!append) {
        if (subtitleEl) subtitleEl.textContent = "Não foi possível carregar as ofertas agora.";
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
      if (seq === requestSeq) state.loading = false;
    }
  }

  function switchCategory(cat, { scroll = false } = {}) {
    const nextCat = VALID_CATEGORIES.has(cat) ? cat : "all";
    const prevCat = state.category;
    state.category = nextCat;
    if (state.category === "pc" && NICHE_MAP[state.niche]?.group === "manga") {
      state.niche = "all";
    } else if (state.category === "manga" && NICHE_MAP[state.niche]?.group === "pc") {
      state.niche = "all";
    } else if (state.category === "coupons") {
      state.niche = "all";
    }
    if (prevCat !== nextCat && state.query) {
      clearDeeplinkCompactMode();
      state.query = "";
      setSearchValue("");
    }
    if (prevCat !== nextCat && nextCat !== "coupons") {
      state.tickerCategory = null;
      state.tickerPopulated = false;
    }
    fetchItems({ append: false });
    if (scroll) scrollToRadar(false);
  }

  const catHeroH1El = document.querySelector(".cat-hero-card h1");
  const origCatHeroH1Html = catHeroH1El ? catHeroH1El.innerHTML : "";

  function clearDeeplinkCompactMode() {
    document.body.classList.remove("is-deeplink-q");
    if (catHeroH1El && origCatHeroH1Html) {
      catHeroH1El.innerHTML = origCatHeroH1Html;
    }
  }

  function runSearch(q, { scroll = false } = {}) {
    const clean = String(q || "").trim().slice(0, 160);
    closeAllAutocomplete();
    if (clean.length === 1) {
      showToast("Digite pelo menos 2 caracteres para buscar.");
      return;
    }
    if (!resultsEl) {
      if (clean.length >= 2) {
        const currentParams = new URLSearchParams(window.location.search);
        const nextParams = new URLSearchParams();
        for (const key of PRESERVED_TRACKING_PARAMS) {
          const val = currentParams.get(key);
          if (val) nextParams.set(key, val);
        }
        nextParams.set("q", clean);
        window.location.href = `${assetPrefix}index.html?${nextParams.toString()}#comparador`;
      }
      return;
    }
    if (!clean) {
      clearDeeplinkCompactMode();
    }
    state.query = clean;
    setSearchValue(clean);
    if (clean.length >= 2 && state.niche !== "all") {
      // Avoid 0-result trap when searching e.g. "Monitor 144Hz" on /categorias/perifericos-gamer.html
      state.niche = "all";
    }
    if (state.category === "coupons" && clean) state.category = "all";
    if (clean.length >= 2) {
      saveRecentSearch(clean);
      sendTrackEvent("search", { query: clean });
    }
    fetchItems({ append: false });
    if (scroll) scrollToRadar(false);
  }

  function resetAllFilters() {
    closeAllAutocomplete();
    clearDeeplinkCompactMode();
    state.category = baseCategory;
    state.niche = baseNiche;
    state.provider = baseProvider;
    state.store = baseStore;
    state.origin = baseOrigin;
    state.minPrice = "";
    state.maxPrice = "";
    state.minDiscount = "";
    state.multiStoreOnly = false;
    state.couponOnly = false;
    state.sort = "default";
    state.query = "";
    setSearchValue("");
    fetchItems({ append: false });
  }

  // Smart Rich Autocomplete (Hybrid Instant + Live /api/suggest with Product Thumbnails, Prices & Recent History)
  const suggestResultCache = new Map();

  function loadRecentSearches() {
    try {
      const raw = window.localStorage?.getItem(RECENT_SEARCHES_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) return [];
      return parsed
        .map((s) => String(s || "").trim())
        .filter((s) => s.length >= 2 && s.length <= 80)
        .slice(0, 4);
    } catch (_err) {
      return [];
    }
  }

  function saveRecentSearch(term) {
    const clean = String(term || "").trim();
    if (clean.length < 2 || clean.length > 80) return;
    try {
      const prev = loadRecentSearches();
      const normClean = normalizeText(clean);
      const next = [clean, ...prev.filter((x) => normalizeText(x) !== normClean)].slice(0, 4);
      window.localStorage?.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
    } catch (_err) {
      // ignore storage quota/privacy mode errors
    }
  }

  function removeRecentSearch(term) {
    try {
      const normTerm = normalizeText(term);
      const next = loadRecentSearches().filter((x) => normalizeText(x) !== normTerm);
      window.localStorage?.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
    } catch (_err) {
      // ignore
    }
  }

  function highlightMatchHtml(label, rawInput) {
    const text = cleanDisplayTitle(label);
    const q = String(rawInput || "").trim();
    if (!q) return escapeHtml(text);
    const tokens = Array.from(
      new Set(
        normalizeText(q)
          .split(/\s+/)
          .filter((tk) => tk.length >= 2)
      )
    );
    if (!tokens.length) return escapeHtml(text);

    const origIdxMap = [];
    let builtNorm = "";
    for (let i = 0; i < text.length; i += 1) {
      const chNorm = text[i]
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
      for (let k = 0; k < chNorm.length; k += 1) {
        origIdxMap.push(i);
        builtNorm += chNorm[k];
      }
    }
    if (!builtNorm || !origIdxMap.length) return escapeHtml(text);

    const ranges = [];
    tokens.forEach((tk) => {
      let from = 0;
      while (from < builtNorm.length) {
        const pos = builtNorm.indexOf(tk, from);
        if (pos < 0 || pos >= origIdxMap.length) break;
        const startOrig = origIdxMap[pos];
        const endNormPos = Math.min(origIdxMap.length - 1, pos + tk.length - 1);
        const endOrig = origIdxMap[endNormPos] + 1;
        ranges.push([startOrig, endOrig]);
        from = pos + tk.length;
        if (ranges.length >= 8) break;
      }
    });
    if (!ranges.length) return escapeHtml(text);

    ranges.sort((a, b) => a[0] - b[0]);
    const merged = [ranges[0]];
    for (let i = 1; i < ranges.length; i += 1) {
      const last = merged[merged.length - 1];
      if (ranges[i][0] <= last[1]) {
        last[1] = Math.max(last[1], ranges[i][1]);
      } else {
        merged.push(ranges[i]);
      }
    }

    let htmlOut = "";
    let cursor = 0;
    merged.forEach(([s, e]) => {
      if (s > cursor) htmlOut += escapeHtml(text.slice(cursor, s));
      htmlOut += `<mark class="ac-mark">${escapeHtml(text.slice(s, e))}</mark>`;
      cursor = e;
    });
    if (cursor < text.length) htmlOut += escapeHtml(text.slice(cursor));
    return htmlOut;
  }

  function computeLocalTermSuggestions(rawInput) {
    const norm = normalizeText(rawInput);
    const tokens = norm.split(/\s+/).filter(Boolean);
    const activeCat = state.category === "pc" || state.category === "manga" ? state.category : "all";

    if (!tokens.length) {
      const orderedPopular =
        activeCat === "pc"
          ? POPULAR_SEARCH_TERMS.filter((t) => t.cat === "pc")
          : activeCat === "manga"
          ? POPULAR_SEARCH_TERMS.filter((t) => t.cat === "manga")
          : [
              POPULAR_SEARCH_TERMS[0],
              POPULAR_SEARCH_TERMS[19],
              POPULAR_SEARCH_TERMS[5],
              POPULAR_SEARCH_TERMS[20],
              POPULAR_SEARCH_TERMS[9],
              POPULAR_SEARCH_TERMS[22],
              POPULAR_SEARCH_TERMS[15],
              POPULAR_SEARCH_TERMS[29],
            ].filter(Boolean);
      return orderedPopular.slice(0, 6).map((t) => ({
        kind: "term",
        label: t.label,
        query: t.label,
        cat: t.cat,
        tag: t.tag,
        isDynamic: false,
      }));
    }

    const scored = [];
    const seenLabels = new Set();

    POPULAR_SEARCH_TERMS.forEach((t) => {
      const tNorm = normalizeText(t.label);
      if (!tokens.every((tk) => tNorm.includes(tk))) return;
      let rank = 100;
      if (tNorm === norm) rank += 80;
      else if (tNorm.startsWith(norm)) rank += 55;
      else if (tNorm.split(/\s+/).some((w) => w.startsWith(tokens[0]))) rank += 35;
      if (activeCat !== "all" && t.cat === activeCat) rank += 15;
      seenLabels.add(tNorm);
      scored.push({
        kind: "term",
        label: t.label,
        query: t.label,
        cat: t.cat,
        tag: t.tag,
        isDynamic: false,
        rank,
      });
    });

    loadedTitleSuggestions.forEach((entry) => {
      if (!tokens.every((tk) => entry.norm.includes(tk))) return;
      if (seenLabels.has(entry.norm)) return;
      seenLabels.add(entry.norm);
      let rank = 40;
      if (entry.norm.startsWith(norm)) rank += 28;
      else if (entry.norm.split(/\s+/).some((w) => w.startsWith(tokens[0]))) rank += 16;
      if (activeCat !== "all" && entry.cat === activeCat) rank += 10;
      scored.push({
        kind: "term",
        label: entry.label,
        query: entry.query,
        cat: entry.cat,
        tag: entry.tag,
        isDynamic: true,
        rank,
      });
    });

    scored.sort((a, b) => b.rank - a.rank || a.label.localeCompare(b.label, "pt-BR"));
    return scored.slice(0, 4);
  }

  function attachAutocomplete(formEl, inputEl, listboxId, { scrollOnSelect = false } = {}) {
    if (!formEl || !inputEl) return () => {};
    let listbox = document.getElementById(listboxId);
    if (!listbox) {
      listbox = document.createElement("div");
      listbox.id = listboxId;
      listbox.className = "search-suggest hidden";
      listbox.setAttribute("role", "listbox");
      listbox.setAttribute("aria-label", "Sugestões inteligentes de busca");
      formEl.appendChild(listbox);
    }

    inputEl.setAttribute("role", "combobox");
    inputEl.setAttribute("aria-autocomplete", "list");
    inputEl.setAttribute("aria-expanded", "false");
    inputEl.setAttribute("aria-controls", listboxId);

    let navItems = [];
    let activeIdx = -1;
    let debounceTimer = null;
    let liveStageTimer = null;
    let suggestAbort = null;
    let suggestReqSeq = 0;

    function clearTimers() {
      if (debounceTimer) {
        clearTimeout(debounceTimer);
        debounceTimer = null;
      }
      if (liveStageTimer) {
        clearTimeout(liveStageTimer);
        liveStageTimer = null;
      }
    }

    function closeBox() {
      clearTimers();
      suggestAbort?.abort();
      suggestAbort = null;
      suggestReqSeq += 1;
      listbox.classList.add("hidden");
      listbox.classList.remove("is-rich");
      inputEl.setAttribute("aria-expanded", "false");
      inputEl.removeAttribute("aria-activedescendant");
      activeIdx = -1;
    }

    function syncActiveOption() {
      const opts = listbox.querySelectorAll(".ac-option");
      opts.forEach((el, i) => {
        const isOn = i === activeIdx;
        el.classList.toggle("is-active", isOn);
        el.setAttribute("aria-selected", String(isOn));
        if (isOn) {
          inputEl.setAttribute("aria-activedescendant", el.id);
          el.scrollIntoView({ block: "nearest" });
        }
      });
      if (activeIdx < 0) inputEl.removeAttribute("aria-activedescendant");
    }

    function bindThumbFallbacks() {
      listbox.querySelectorAll("img.ac-prod-img:not([data-bound])").forEach((img) => {
        img.dataset.bound = "1";
        const thumb = img.closest(".ac-prod-thumb");
        const markReady = () => thumb?.classList.add("is-loaded");
        if (thumb?.classList.contains("is-fallback")) {
          img.dataset.fbApplied = "1";
          markReady();
          return;
        }
        const applyThumbFallback = () => {
          if (img.dataset.fbApplied === "1") return;
          img.dataset.fbApplied = "1";
          img.src = fallbackIconUrl;
          thumb?.classList.add("is-fallback", "is-loaded");
        };
        let altImgs = [];
        try {
          const parsed = img.dataset.altImgs ? JSON.parse(img.dataset.altImgs) : [];
          if (Array.isArray(parsed)) altImgs = parsed;
        } catch (_err) {
          altImgs = [];
        }
        let altCursor = 0;
        const triedUrls = new Set([img.currentSrc || img.getAttribute("src") || ""]);

        const tryNextOrFallback = () => {
          if (img.dataset.fbApplied === "1") return;
          while (altCursor < altImgs.length) {
            const next = altImgs[altCursor++];
            const safeNext = safeRenderableImageUrl(next, null);
            if (safeNext && !triedUrls.has(safeNext)) {
              triedUrls.add(safeNext);
              img.src = safeNext;
              return;
            }
          }
          applyThumbFallback();
        };
        img.addEventListener("error", tryNextOrFallback);
        img.addEventListener("load", () => {
          if (img.dataset.fbApplied === "1") {
            markReady();
            return;
          }
          if (img.naturalWidth <= 80 || img.naturalHeight <= 80) {
            tryNextOrFallback();
            return;
          }
          markReady();
        });
        if (img.complete) {
          if (img.naturalWidth === 0 || img.naturalWidth <= 80 || img.naturalHeight <= 80) {
            tryNextOrFallback();
          } else {
            markReady();
          }
        }
      });
    }

    function buildProductRowHtml(p, idx, rawVal, isLiveFetched = false) {
      const optId = `${listboxId}-opt-${idx}`;
      const displayTitle = cleanDisplayTitle(p.title);
      const safeUrl = resolveOutboundUrl(p, "");
      const thumbImgs = collectCardImageUrls(p);
      const resolvedImg = thumbImgs[0] || null;
      const altThumbImgsJson = thumbImgs.length > 1 ? escapeHtml(JSON.stringify(thumbImgs.slice(1))) : "";
      const safeImg = resolvedImg || fallbackIconUrl;
      const roundedPct = Math.round(Number(p.savings_percent || 0));
      const discHtml = roundedPct >= 5 ? `<span class="ac-prod-drop">-${roundedPct}%</span>` : "";
      const storesCount = getStoresComparedCount(p);
      const multiHtml =
        storesCount >= 2 ? `<span class="ac-prod-multi">⚖️ ${storesCount} lojas</span>` : "";
      const showLiveBadge = Boolean(isLiveFetched || p.live_fetched);
      const liveHtml = showLiveBadge ? `<span class="ac-prod-live">⚡ Ao vivo</span>` : "";
      const officialHtml = isVerifiedOfficialStore(p)
        ? `<span class="ac-prod-official" title="Loja Oficial">✓</span>`
        : "";
      const originFlag =
        p.is_local_br === false
          ? `<span aria-hidden="true">🌍</span>`
          : renderBrFlagSvg("dd-flag-br is-xs");
      const originTitle = p.is_local_br === false ? "Importado" : "Brasil · Sem taxa";
      const isFallback = !resolvedImg || safeImg === fallbackIconUrl;
      const targetAttrs = safeUrl ? ' target="_blank" rel="noopener noreferrer"' : "";

      return `
        <a
          id="${optId}"
          class="ac-option ac-product-opt${idx === activeIdx ? " is-active" : ""}"
          role="option"
          aria-selected="${idx === activeIdx}"
          href="${escapeHtml(safeUrl || "#comparador")}"${targetAttrs}
          data-idx="${idx}"
          data-kind="product"
          data-has-outbound="${safeUrl ? "1" : "0"}"
          data-fallback-query="${escapeHtml(displayTitle || rawVal || "")}"
          data-track-store="${escapeHtml(p.store || "")}"
          data-track-provider="${escapeHtml(p.source || "")}"
          data-track-title="${escapeHtml(displayTitle)}"
          data-track-price="${Number(p.best_price || 0)}"
        >
          <span class="ac-prod-thumb${isFallback ? " is-fallback" : ""}">
            <img class="ac-prod-img" src="${escapeHtml(safeImg)}" alt="" loading="eager" referrerpolicy="no-referrer"${altThumbImgsJson ? ` data-alt-imgs="${altThumbImgsJson}"` : ""} />
          </span>
          <span class="ac-prod-info">
            <span class="ac-prod-title">${highlightMatchHtml(displayTitle, rawVal)}</span>
            <span class="ac-prod-meta">
              <span class="ac-prod-store">${renderStoreLogo(p.store, p.source, "xs")}<span class="ac-prod-store-name">${escapeHtml(p.store || "Loja parceira")}</span>${officialHtml}</span>
              <span class="ac-prod-origin" title="${originTitle}">${originFlag}</span>
              ${multiHtml}
              ${liveHtml}
            </span>
          </span>
          <span class="ac-prod-price-col">
            <span class="ac-prod-price">${formatBRL(p.best_price)}</span>
            <span class="ac-prod-subrow">${discHtml}<span class="ac-prod-go" aria-hidden="true">↗</span></span>
          </span>
        </a>
      `;
    }

    function buildLoadingSkeletonHtml(isLiveFetchStage) {
      const statusHtml = isLiveFetchStage
        ? `<div class="ac-head ac-head-products ac-head-live-fetching" role="status">
             <span class="ac-live-fetching-text">
               <i class="pulse-dot" aria-hidden="true"></i>
               <span>Buscando ofertas ao vivo na Shopee &amp; AliExpress...</span>
             </span>
             <span class="ac-live-pill">⚡ Ao vivo</span>
           </div>`
        : `<div class="ac-head ac-head-products" aria-hidden="true">
             <span>⚡ Buscando produtos no radar...</span>
           </div>`;

      const rowCount = isLiveFetchStage ? 3 : 2;
      const rows = Array.from({ length: rowCount })
        .map(
          () => `
            <div class="ac-loading-row" aria-hidden="true">
              <span class="ac-skel-thumb"></span>
              <span class="ac-skel-lines">
                <span class="ac-skel-line w75"></span>
                <span class="ac-skel-line w45"></span>
              </span>
              <span class="ac-skel-price"></span>
            </div>`
        )
        .join("");
      return statusHtml + rows;
    }

    function renderBox({ remoteData = null, loadingRemote = false, liveFetchStage = false } = {}) {
      const rawVal = inputEl.value || "";
      const cleanVal = rawVal.trim();
      const normVal = normalizeText(cleanVal);
      navItems = [];

      // Case 1: Empty input -> Recent Searches + Popular Searches
      if (!cleanVal) {
        const recents = loadRecentSearches();
        const popular = computeLocalTermSuggestions("");
        const parts = [];

        if (recents.length) {
          parts.push(`<div class="ac-head" aria-hidden="true">🕒 Buscas recentes</div>`);
          recents.forEach((term) => {
            const idx = navItems.length;
            navItems.push({ kind: "term", query: term });
            parts.push(`
              <div
                id="${listboxId}-opt-${idx}"
                class="ac-option${idx === activeIdx ? " is-active" : ""}"
                role="option"
                aria-selected="${idx === activeIdx}"
                data-idx="${idx}"
                data-kind="term"
                data-query="${escapeHtml(term)}"
              >
                <span class="ac-opt-left">
                  <span class="ac-opt-ico" aria-hidden="true">🕒</span>
                  <span class="ac-opt-label">${escapeHtml(term)}</span>
                </span>
                <button type="button" class="ac-recent-del" data-del-recent="${escapeHtml(term)}" aria-label="Remover busca recente" title="Remover">×</button>
              </div>
            `);
          });
        }

        if (popular.length) {
          parts.push(`<div class="ac-head" aria-hidden="true">🔥 Buscas populares</div>`);
          popular.forEach((item) => {
            const idx = navItems.length;
            navItems.push({ kind: "term", query: item.query });
            const icon = item.cat === "manga" ? "📚" : "🖥️";
            const tagClass = item.cat === "manga" ? "ac-tag-manga" : "ac-tag-pc";
            parts.push(`
              <div
                id="${listboxId}-opt-${idx}"
                class="ac-option${idx === activeIdx ? " is-active" : ""}"
                role="option"
                aria-selected="${idx === activeIdx}"
                data-idx="${idx}"
                data-kind="term"
                data-query="${escapeHtml(item.query)}"
              >
                <span class="ac-opt-left">
                  <span class="ac-opt-ico" aria-hidden="true">${icon}</span>
                  <span class="ac-opt-label">${escapeHtml(item.label)}</span>
                </span>
                <span class="ac-opt-tag ${tagClass}">${escapeHtml(item.tag)}</span>
              </div>
            `);
          });
        }

        if (!parts.length) {
          closeBox();
          return;
        }
        listbox.classList.remove("is-rich");
        listbox.innerHTML = parts.join("");
        listbox.classList.remove("hidden");
        inputEl.setAttribute("aria-expanded", "true");
        return;
      }

      // Case 2: Typed query -> Merge dynamic API terms + local terms + visual product cards + live CTA
      const localTerms = computeLocalTermSuggestions(cleanVal);
      const apiTerms = Array.isArray(remoteData?.terms) ? remoteData.terms : [];
      const apiProducts = Array.isArray(remoteData?.products) ? remoteData.products : [];
      const totalMatches = Number(remoteData?.total_matches || 0);
      const isLiveFetched = Boolean(remoteData?.live_fetched);

      const mergedTerms = [];
      const seenTermNorm = new Set();
      const pushTerm = (tObj) => {
        const tNorm = normalizeText(tObj.query || tObj.label);
        if (!tNorm || seenTermNorm.has(tNorm)) return;
        seenTermNorm.add(tNorm);
        mergedTerms.push(tObj);
      };

      // Prioritize dynamic catalog terms when remote returned them, blended with matching curated terms
      localTerms.slice(0, 2).forEach(pushTerm);
      apiTerms.forEach((t) =>
        pushTerm({
          kind: "term",
          label: t.label,
          query: t.query || t.label,
          cat: t.category || "pc",
          tag:
            t.category === "manga"
              ? "Mangá"
              : isLiveFetched
              ? "⚡ Ao vivo"
              : "No radar",
          isDynamic: true,
        })
      );
      localTerms.slice(2).forEach(pushTerm);
      const finalTerms = mergedTerms.slice(0, 3);

      const parts = [];

      if (finalTerms.length) {
        parts.push(`<div class="ac-head" aria-hidden="true">🔎 Sugestões inteligentes</div>`);
        finalTerms.forEach((item) => {
          const idx = navItems.length;
          navItems.push({ kind: "term", query: item.query });
          const icon = item.cat === "manga" ? "📚" : item.isDynamic ? "⚡" : "🖥️";
          const tagClass =
            item.cat === "manga" ? "ac-tag-manga" : item.isDynamic ? "ac-tag-live" : "ac-tag-pc";
          parts.push(`
            <div
              id="${listboxId}-opt-${idx}"
              class="ac-option${idx === activeIdx ? " is-active" : ""}"
              role="option"
              aria-selected="${idx === activeIdx}"
              data-idx="${idx}"
              data-kind="term"
              data-query="${escapeHtml(item.query)}"
            >
              <span class="ac-opt-left">
                <span class="ac-opt-ico" aria-hidden="true">${icon}</span>
                <span class="ac-opt-label">${highlightMatchHtml(item.label, cleanVal)}</span>
              </span>
              <span class="ac-opt-tag ${tagClass}">${escapeHtml(item.tag)}</span>
            </div>
          `);
        });
      }

      if (apiProducts.length) {
        const fuzzyNote = !isLiveFetched && remoteData?.fuzzy_used ? " · busca aproximada" : "";
        const countLabel = totalMatches > apiProducts.length ? ` (${totalMatches} encontrados)` : "";
        const headLabel = isLiveFetched
          ? `⚡ Ofertas encontradas ao vivo${countLabel}`
          : `⚡ Produtos no radar${countLabel}${fuzzyNote}`;
        const livePillHtml = isLiveFetched
          ? `<span class="ac-live-pill"><i class="pulse-dot" aria-hidden="true"></i>⚡ Ao vivo</span>`
          : "";
        parts.push(
          `<div class="ac-head ac-head-products" aria-hidden="true"><span>${headLabel}</span>${livePillHtml}</div>`
        );
        apiProducts.slice(0, 5).forEach((p) => {
          const idx = navItems.length;
          navItems.push({ kind: "product", product: p });
          parts.push(buildProductRowHtml(p, idx, cleanVal, isLiveFetched));
        });
      } else if (loadingRemote && normVal.length >= 2) {
        const showLiveFetchStatus =
          Boolean(liveFetchStage) || (normVal.length >= 3 && localTerms.length === 0);
        parts.push(buildLoadingSkeletonHtml(showLiveFetchStatus));
      }

      // Always offer a direct full live-search action (handles ANY query, even outside pre-indexed catalog!)
      if (cleanVal.length >= 2) {
        const ctaIdx = navItems.length;
        navItems.push({ kind: "live_search", query: cleanVal });
        const ctaLabel =
          apiProducts.length > 0
            ? `Ver todos os resultados para "${cleanVal}"`
            : `Buscar "${cleanVal}" ao vivo em todas as lojas`;
        const ctaBadge = apiProducts.length > 0 ? "Comparar →" : "Busca ao vivo →";
        parts.push(`
          <div
            id="${listboxId}-opt-${ctaIdx}"
            class="ac-option ac-live-cta${ctaIdx === activeIdx ? " is-active" : ""}"
            role="option"
            aria-selected="${ctaIdx === activeIdx}"
            data-idx="${ctaIdx}"
            data-kind="live_search"
            data-query="${escapeHtml(cleanVal)}"
          >
            <span class="ac-opt-left">
              <span class="ac-opt-ico" aria-hidden="true">🚀</span>
              <span class="ac-opt-label">${escapeHtml(ctaLabel)}</span>
            </span>
            <span class="ac-cta-badge">${ctaBadge}</span>
          </div>
        `);
      }

      if (!parts.length) {
        closeBox();
        return;
      }

      if (activeIdx >= navItems.length) activeIdx = -1;
      listbox.classList.toggle("is-rich", apiProducts.length > 0 || (loadingRemote && normVal.length >= 2));
      listbox.innerHTML = parts.join("");
      bindThumbFallbacks();
      listbox.classList.remove("hidden");
      inputEl.setAttribute("aria-expanded", "true");
    }

    function scheduleRemoteSuggest() {
      clearTimers();
      suggestAbort?.abort();
      suggestAbort = null;
      const mySeq = ++suggestReqSeq;

      const cleanVal = (inputEl.value || "").trim();
      const normVal = normalizeText(cleanVal);
      if (normVal.length < 2) {
        renderBox();
        return;
      }

      const activeCat = state.category === "pc" || state.category === "manga" ? state.category : "all";
      const cacheKey = `${activeCat}|${normVal}`;
      if (suggestResultCache.has(cacheKey)) {
        renderBox({ remoteData: suggestResultCache.get(cacheKey), loadingRemote: false });
        return;
      }

      const hasLocalPreview = computeLocalTermSuggestions(cleanVal).length > 0;
      const initialLiveStage = normVal.length >= 3 && !hasLocalPreview;

      // Render local terms + shimmer immediately (0ms perceived latency)
      renderBox({ remoteData: null, loadingRemote: true, liveFetchStage: initialLiveStage });

      debounceTimer = setTimeout(async () => {
        debounceTimer = null;
        if (mySeq !== suggestReqSeq || normalizeText(inputEl.value || "") !== normVal) return;

        const controller = new AbortController();
        suggestAbort = controller;

        if (!initialLiveStage && normVal.length >= 3) {
          liveStageTimer = setTimeout(() => {
            liveStageTimer = null;
            if (mySeq !== suggestReqSeq || normalizeText(inputEl.value || "") !== normVal) return;
            if (!listbox.classList.contains("hidden")) {
              renderBox({ remoteData: null, loadingRemote: true, liveFetchStage: true });
            }
          }, 140);
        }

        try {
          const qs = new URLSearchParams({ q: cleanVal, limit: "5" });
          if (activeCat !== "all") qs.set("category", activeCat);
          const data = await apiFetchJson(`/api/suggest?${qs.toString()}`, controller.signal);
          if (liveStageTimer) {
            clearTimeout(liveStageTimer);
            liveStageTimer = null;
          }
          if (mySeq !== suggestReqSeq || normalizeText(inputEl.value || "") !== normVal) return;

          if (Array.isArray(data?.products) && data.products.length) {
            rememberLoadedDeals(data.products);
          }

          if (suggestResultCache.size >= 80) {
            const firstKey = suggestResultCache.keys().next().value;
            if (firstKey !== undefined) suggestResultCache.delete(firstKey);
          }
          suggestResultCache.set(cacheKey, data);

          if (!listbox.classList.contains("hidden") || document.activeElement === inputEl) {
            renderBox({ remoteData: data, loadingRemote: false });
          }
        } catch (err) {
          if (liveStageTimer) {
            clearTimeout(liveStageTimer);
            liveStageTimer = null;
          }
          if (err && err.name === "AbortError") return;
          if (
            mySeq === suggestReqSeq &&
            normalizeText(inputEl.value || "") === normVal &&
            !listbox.classList.contains("hidden")
          ) {
            renderBox({ remoteData: null, loadingRemote: false });
          }
        }
      }, 155);
    }

    inputEl.addEventListener("focus", () => {
      scheduleRemoteSuggest();
    });

    inputEl.addEventListener("input", () => {
      activeIdx = -1;
      scheduleRemoteSuggest();
    });

    inputEl.addEventListener("keydown", (e) => {
      const isOpen = !listbox.classList.contains("hidden");
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (!isOpen) scheduleRemoteSuggest();
        if (!navItems.length) return;
        activeIdx = activeIdx + 1 >= navItems.length ? 0 : activeIdx + 1;
        syncActiveOption();
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        if (!isOpen) scheduleRemoteSuggest();
        if (!navItems.length) return;
        activeIdx = activeIdx <= 0 ? navItems.length - 1 : activeIdx - 1;
        syncActiveOption();
        return;
      }
      if (e.key === "Enter" && isOpen && activeIdx >= 0 && navItems[activeIdx]) {
        e.preventDefault();
        const chosen = navItems[activeIdx];
        closeBox();
        if (chosen.kind === "product" && chosen.product) {
          const safeUrl = resolveOutboundUrl(chosen.product, "");
          if (safeUrl) {
            trackOutboundConversion({
              store: chosen.product.store || "",
              provider: chosen.product.source || "",
              title: chosen.product.title || "",
              price: Number(chosen.product.best_price || 0),
            });
            window.open(safeUrl, "_blank", "noopener,noreferrer");
          } else {
            runSearch(chosen.product.title || inputEl.value || "", { scroll: scrollOnSelect });
          }
        } else if (chosen.query) {
          runSearch(chosen.query, { scroll: scrollOnSelect });
        }
        return;
      }
      if (e.key === "Escape" && isOpen) {
        e.preventDefault();
        e.stopPropagation();
        closeBox();
      }
    });

    listbox.addEventListener("mousedown", (e) => {
      if (e.target.closest(".ac-option") || e.target.closest(".ac-recent-del")) {
        e.preventDefault();
      }
    });

    listbox.addEventListener("click", (e) => {
      const delBtn = e.target.closest(".ac-recent-del");
      if (delBtn) {
        e.preventDefault();
        e.stopPropagation();
        removeRecentSearch(delBtn.dataset.delRecent || "");
        renderBox();
        return;
      }
      const prodOpt = e.target.closest(".ac-product-opt");
      if (prodOpt) {
        if (prodOpt.dataset.hasOutbound !== "1") {
          e.preventDefault();
          const fbQ = prodOpt.dataset.fallbackQuery || inputEl.value || "";
          closeBox();
          if (fbQ) runSearch(fbQ, { scroll: scrollOnSelect });
          return;
        }
        const meta = extractTrackMeta(prodOpt);
        trackOutboundConversion(meta);
        closeBox();
        return;
      }
      const opt = e.target.closest(".ac-option");
      if (!opt) return;
      const q = opt.dataset.query || "";
      closeBox();
      if (q) runSearch(q, { scroll: scrollOnSelect });
    });

    return closeBox;
  }

  const closeHeaderAc = attachAutocomplete(
    headerSearchForm,
    headerSearchInput,
    "header-search-listbox",
    { scrollOnSelect: true }
  );
  const closeMobileAc = attachAutocomplete(
    mobileSearchForm,
    mobileSearchInput,
    "mobile-search-listbox",
    { scrollOnSelect: false }
  );
  closeAllAutocomplete = () => {
    closeHeaderAc();
    closeMobileAc();
  };

  // Event Wiring
  [headerSearchInput, mobileSearchInput].forEach((inp) => {
    inp?.addEventListener("input", () => {
      const v = inp.value;
      if (headerSearchInput && headerSearchInput !== inp) headerSearchInput.value = v;
      if (mobileSearchInput && mobileSearchInput !== inp) mobileSearchInput.value = v;
      syncClearButtons();
    });
  });

  [headerSearchClear, mobileSearchClear].forEach((btn) => {
    btn?.addEventListener("click", () => {
      closeAllAutocomplete();
      clearDeeplinkCompactMode();
      state.query = "";
      setSearchValue("");
      fetchItems({ append: false });
    });
  });

  headerSearchForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    runSearch(headerSearchInput?.value || "", { scroll: true });
  });

  mobileSearchForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    runSearch(mobileSearchInput?.value || "", { scroll: false });
  });

  tabsEl?.addEventListener("click", (e) => {
    const btn = e.target.closest(".seg-btn");
    if (!btn) return;
    switchCategory(btn.dataset.category || "all");
  });

  originEl?.addEventListener("click", (e) => {
    const btn = e.target.closest(".origin-btn");
    if (!btn) return;
    state.origin = VALID_ORIGINS.has(btn.dataset.origin) ? btn.dataset.origin : "all";
    fetchItems({ append: false });
  });

  function selectNicheFilter(rawNiche, { clearQuery = false } = {}) {
    const n = VALID_NICHES.has(rawNiche) ? rawNiche : "all";
    const prevCat = state.category;
    state.niche = n;
    if (n !== "all" && NICHE_MAP[n]) {
      const targetGroup = NICHE_MAP[n].group;
      if (state.category === "coupons" || (state.category !== "all" && state.category !== targetGroup)) {
        state.category = targetGroup;
      }
    }
    if (clearQuery && state.query) {
      clearDeeplinkCompactMode();
      state.query = "";
      setSearchValue("");
    }
    if (state.category !== prevCat && state.category !== "coupons") {
      state.tickerCategory = null;
      state.tickerPopulated = false;
    }
    fetchItems({ append: false });
  }

  nichesEl?.addEventListener("click", (e) => {
    const btn = e.target.closest(".niche-chip");
    if (!btn) return;
    selectNicheFilter(btn.dataset.niche || "all", { clearQuery: false });
  });

  homeNichesEl?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-niche]");
    if (!btn) return;
    selectNicheFilter(btn.dataset.niche || "all", { clearQuery: true });
  });

  providerPillsEl?.addEventListener("click", (e) => {
    const btn = e.target.closest(".plat-pill");
    if (!btn) return;
    const plat = PLATFORM_MAP[btn.dataset.platform];
    if (plat) {
      state.provider = plat.provider;
      state.store = plat.store;
    } else {
      state.provider = VALID_PROVIDERS.has(btn.dataset.provider) ? btn.dataset.provider : "all";
      state.store = btn.dataset.store || "";
    }
    if (storeSearchInput) storeSearchInput.value = "";
    fetchItems({ append: false });
  });

  function schedulePriceFetch() {
    clearTimeout(priceDebounceTimer);
    priceDebounceTimer = setTimeout(() => {
      state.minPrice = sanitizePriceBound(priceMinInput?.value);
      state.maxPrice = sanitizePriceBound(priceMaxInput?.value);
      fetchItems({ append: false });
    }, 340);
  }

  priceMinInput?.addEventListener("input", schedulePriceFetch);
  priceMaxInput?.addEventListener("input", schedulePriceFetch);

  pricePresetsEl?.addEventListener("click", (e) => {
    const btn = e.target.closest(".preset-btn");
    if (!btn) return;
    const val = btn.dataset.max || "";
    if (!state.minPrice && state.maxPrice === val) {
      state.maxPrice = "";
    } else {
      state.minPrice = "";
      state.maxPrice = val;
    }
    fetchItems({ append: false });
  });

  discountPillsEl?.addEventListener("click", (e) => {
    const btn = e.target.closest(".disc-pill");
    if (!btn) return;
    state.minDiscount = btn.dataset.disc || "";
    fetchItems({ append: false });
  });

  multiStoreSwitchEl?.addEventListener("click", () => {
    state.multiStoreOnly = !state.multiStoreOnly;
    fetchItems({ append: false });
  });

  couponSwitchEl?.addEventListener("click", () => {
    state.couponOnly = !state.couponOnly;
    fetchItems({ append: false });
  });

  resetFiltersBtn?.addEventListener("click", resetAllFilters);
  sidebarClearBtn?.addEventListener("click", resetAllFilters);

  activeChipsEl?.addEventListener("click", (e) => {
    const rm = e.target.closest("[data-remove-filter]");
    if (!rm) return;
    const k = rm.dataset.removeFilter;
    if (k === "query") { clearDeeplinkCompactMode(); state.query = ""; setSearchValue(""); }
    else if (k === "category") state.category = baseCategory;
    else if (k === "niche") state.niche = baseNiche;
    else if (k === "platform_store") { state.provider = baseProvider; state.store = baseStore; }
    else if (k === "provider") { state.provider = baseProvider; state.store = baseStore; }
    else if (k === "store") state.store = baseStore;
    else if (k === "origin") state.origin = baseOrigin;
    else if (k === "price") { state.minPrice = ""; state.maxPrice = ""; }
    else if (k === "discount") state.minDiscount = "";
    else if (k === "multi_store") state.multiStoreOnly = false;
    else if (k === "coupon") state.couponOnly = false;
    else if (k === "sort") state.sort = "default";
    fetchItems({ append: false });
  });

  chipsEl?.addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    runSearch(chip.dataset.query || "", { scroll: false });
  });

  document.querySelectorAll("[data-open-coupons='true']").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      closeNavDrawer();
      switchCategory("coupons", { scroll: true });
    });
  });

  document.querySelectorAll("[data-jump-niche]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      closeNavDrawer();
      const targetNiche = VALID_NICHES.has(el.dataset.jumpNiche) ? el.dataset.jumpNiche : "all";
      const explicitCat = el.dataset.jumpCat;
      const prevCat = state.category;
      if (explicitCat && VALID_CATEGORIES.has(explicitCat)) {
        state.category = explicitCat;
      } else if (targetNiche !== "all" && NICHE_MAP[targetNiche]) {
        state.category = NICHE_MAP[targetNiche].group;
      }
      state.niche = targetNiche;
      if (state.query) {
        clearDeeplinkCompactMode();
        state.query = "";
        setSearchValue("");
      }
      if (state.category !== prevCat && state.category !== "coupons") {
        state.tickerCategory = null;
        state.tickerPopulated = false;
      }
      fetchItems({ append: false });
      scrollToRadar(false);
    });
  });

  document.querySelectorAll("[data-jump-cat]").forEach((el) => {
    if (el.dataset.jumpNiche) return;
    el.addEventListener("click", (e) => {
      if (el.tagName === "A" && el.getAttribute("href")?.endsWith(".html")) return;
      e.preventDefault();
      switchCategory(el.dataset.jumpCat, { scroll: true });
    });
  });

  mobileBottomNav?.addEventListener("click", (e) => {
    const btn = e.target.closest(".bnav-btn");
    if (!btn) return;
    if (btn.dataset.bnavAction === "filters") {
      openFilterSheet();
      return;
    }
    if (btn.dataset.bnavAction === "search") {
      scrollToRadar(true);
      return;
    }
    const cat = btn.dataset.bnavCat;
    if (cat) switchCategory(cat, { scroll: true });
  });

  function detectTrafficChannel() {
    try {
      const qs = new URLSearchParams(window.location.search);
      const utmSource = (qs.get("utm_source") || "").toLowerCase();
      const utmMedium = (qs.get("utm_medium") || "").toLowerCase();
      const saveSessionChannel = (ch) => {
        try {
          if (ch && ch !== "direct") window.sessionStorage.setItem("dd_traffic_channel", ch);
        } catch (_err) {
          // ignore storage quota/privacy mode
        }
        return ch;
      };
      const ref = (document.referrer || "").toLowerCase();
      const ua = (navigator.userAgent || "").toLowerCase();
      const hasFbclid = qs.has("fbclid");
      const isPaidMedium = utmMedium === "paid" || utmMedium === "cpc" || utmMedium === "ppc";
      const isInstagramParam = utmSource.includes("instagram") || utmSource === "ig" || hasFbclid;
      if (isInstagramParam) {
        if (isPaidMedium || hasFbclid || utmSource === "instagram_paid") {
          return saveSessionChannel("instagram_paid");
        }
        return saveSessionChannel("instagram");
      }
      if (
        qs.has("gclid") ||
        qs.has("gad_source") ||
        qs.has("gbraid") ||
        qs.has("wbraid") ||
        utmSource === "google_ads" ||
        utmSource.includes("google") ||
        isPaidMedium
      ) {
        return saveSessionChannel("google_ads");
      }
      if (utmSource.includes("telegram") || ref.includes("t.me/") || ref.includes("telegram")) {
        return saveSessionChannel("telegram");
      }
      if (
        ref.includes("instagram.com") ||
        ref.includes("l.instagram.com") ||
        ua.includes("instagram")
      ) {
        return saveSessionChannel("instagram");
      }
      if (utmSource.includes("whatsapp") || utmSource === "wpp" || ref.includes("wa.me") || ref.includes("whatsapp")) {
        return saveSessionChannel("whatsapp");
      }
      if (
        ref.includes("google.") ||
        ref.includes("bing.com") ||
        ref.includes("duckduckgo.com") ||
        ref.includes("search.yahoo.") ||
        ref.includes("ecosia.org")
      ) {
        return saveSessionChannel("organic");
      }
      // Preserva o canal da sessão (ex.: visitante do Google Ads que navega entre páginas internas)
      try {
        const stored = window.sessionStorage.getItem("dd_traffic_channel");
        if (stored && stored !== "direct") return stored;
      } catch (_err) {
        // ignore
      }
      if (!ref) return "direct";
      try {
        const refHost = new URL(ref).hostname.toLowerCase();
        if (refHost === window.location.hostname.toLowerCase() || refHost.endsWith(".descondrop.com")) {
          return "direct";
        }
      } catch (_err) {
        return "direct";
      }
      return saveSessionChannel("referral");
    } catch (_err) {
      return "direct";
    }
  }

  const TRAFFIC_CHANNEL = detectTrafficChannel();

  function sendTrackEvent(eventType, details = {}) {
    try {
      const endpoint = `${API_ENDPOINTS[0]}/api/track`;
      const payload = {
        event: eventType,
        page: String(window.location.pathname || "/").slice(0, 120),
        channel: TRAFFIC_CHANNEL,
      };
      if (details.query) payload.query = String(details.query).slice(0, 100);
      if (details.store) payload.store = String(details.store).slice(0, 60);
      if (details.provider) payload.provider = String(details.provider).slice(0, 32);
      if (details.title) payload.title = String(details.title).slice(0, 140);
      if (details.coupon_code) payload.coupon_code = String(details.coupon_code).slice(0, 40);
      const numPrice = Number(details.price);
      if (Number.isFinite(numPrice) && numPrice > 0) payload.price = numPrice;

      const body = JSON.stringify(payload);
      if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
        const sent = navigator.sendBeacon(endpoint, new Blob([body], { type: "text/plain;charset=UTF-8" }));
        if (sent) return;
      }
      fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=UTF-8" },
        body,
        keepalive: true,
        credentials: "omit",
      }).catch(() => {});
    } catch (_err) {
      // Never impact UX on telemetry errors
    }
  }

  function extractTrackMeta(el) {
    if (!el) return {};
    const directStore = el.dataset?.trackStore;
    if (directStore || el.dataset?.trackTitle) {
      return {
        store: el.dataset.trackStore || "",
        provider: el.dataset.trackProvider || el.dataset.source || "",
        title: el.dataset.trackTitle || "",
        price: el.dataset.trackPrice ? Number(el.dataset.trackPrice) : undefined,
      };
    }
    const card = el.closest?.(".deal-card, .coupon-card, .coupon-pill-card");
    if (card) {
      return {
        store: card.dataset.trackStore || "",
        provider: card.dataset.trackProvider || card.dataset.source || "",
        title: card.dataset.trackTitle || "",
        price: card.dataset.trackPrice ? Number(card.dataset.trackPrice) : undefined,
      };
    }
    return {};
  }

  let lastConversionAt = 0;
  function computeOutboundConversionValue(meta = {}) {
    const p = Number(meta?.price);
    if (Number.isFinite(p) && p > 0) {
      if (p >= 500) return 3.0;
      if (p >= 250) return 1.5;
      if (p < 120) return 0.25;
      return 1.0;
    }
    return 1.0;
  }

  function trackOutboundConversion(meta = {}) {
    const now = Date.now();
    if (now - lastConversionAt < 400) return;
    lastConversionAt = now;
    sendTrackEvent("outbound_click", meta);
    if (typeof window.gtag === "function") {
      try {
        window.gtag("event", "conversion", {
          send_to: GOOGLE_ADS_OUTBOUND_SEND_TO,
          value: computeOutboundConversionValue(meta),
          currency: "BRL",
          transport_type: "beacon",
        });
      } catch (_err) {
        // ignore tracking errors
      }
    }
  }

  let lastRetentionAt = 0;
  function trackRetentionConversion(kind = "extension") {
    const now = Date.now();
    if (now - lastRetentionAt < 400) return;
    lastRetentionAt = now;
    if (typeof window.gtag === "function") {
      try {
        window.gtag("event", "conversion", {
          send_to: GOOGLE_ADS_RETENTION_SEND_TO,
          value: 5.0,
          currency: "BRL",
          event_category: "retention",
          event_label: String(kind || "extension"),
          transport_type: "beacon",
        });
      } catch (_err) {
        // ignore tracking errors
      }
    }
  }

  // Delegated clicks inside results (Copy coupon, Share deal, Outbound conversion, Empty reset)
  resultsEl?.addEventListener("click", (e) => {
    const resetEmpty = e.target.closest("[data-empty-reset]");
    if (resetEmpty) {
      resetAllFilters();
      return;
    }
    const mini = e.target.closest(".btn-copy-mini");
    if (mini) {
      e.preventDefault();
      e.stopPropagation();
      const meta = extractTrackMeta(mini);
      sendTrackEvent("coupon_copy", { ...meta, coupon_code: mini.dataset.copy });
      if (typeof window.__ddNotifyCouponCopy === "function") window.__ddNotifyCouponCopy(mini.dataset.copy, meta.title);
      copyText(mini.dataset.copy, `✓ Cupom ${mini.dataset.copy} copiado! Dica: use nossa extensão grátis pra alertas na loja.`, mini);
      return;
    }
    const couponPill = e.target.closest(".deal-coupon[data-coupon-code]");
    if (couponPill) {
      e.preventDefault();
      e.stopPropagation();
      const code = couponPill.dataset.couponCode;
      const btn = couponPill.querySelector(".btn-copy-mini");
      const meta = extractTrackMeta(couponPill);
      sendTrackEvent("coupon_copy", { ...meta, coupon_code: code });
      if (typeof window.__ddNotifyCouponCopy === "function") window.__ddNotifyCouponCopy(code, meta.title);
      copyText(code, `✓ Cupom ${code} copiado! Dica: a extensão testa e avisa preços menores direto na loja.`, btn);
      return;
    }
    const go = e.target.closest(".btn-copy-go");
    if (go) {
      const meta = extractTrackMeta(go);
      sendTrackEvent("coupon_copy", { ...meta, coupon_code: go.dataset.copy });
      if (typeof window.__ddNotifyCouponCopy === "function") window.__ddNotifyCouponCopy(go.dataset.copy, meta.title);
      copyAndOpenOffer(
        go.dataset.copy,
        `✓ Cupom ${go.dataset.copy} copiado! Finalize na aba oficial da loja que abriu.`,
        go,
        go.dataset.url,
        meta
      );
      return;
    }
    const share = e.target.closest(".btn-share-icon");
    if (share) {
      const txt = share.dataset.shareText || "Oferta no DesconDrop";
      const fallbackLocUrl = safeHttpUrl(window.location.href, "https://descondrop.com/");
      const url = safeHttpUrl(share.dataset.shareUrl, fallbackLocUrl);
      if (navigator.share) {
        navigator.share({ title: "DesconDrop", text: txt, url }).catch(() => {});
      } else {
        copyText(`🔥 ${txt}\n${url}`, "✓ Oferta copiada pra compartilhar!");
      }
      return;
    }
    const outLink = e.target.closest('a[target="_blank"]');
    if (outLink) {
      if (outLink.matches("[data-track-ext]") || /t\.me\/descondrop/i.test(outLink.getAttribute("href") || "")) {
        return;
      }
      trackOutboundConversion(extractTrackMeta(outLink));
    }
  });

  document.getElementById("hero-highlight")?.addEventListener("click", (e) => {
    const heroCopyBtn = e.target.closest(".feat-coupon-pill[data-hero-copy]");
    if (heroCopyBtn) {
      e.preventDefault();
      e.stopPropagation();
      const code = heroCopyBtn.dataset.heroCopy || "";
      if (!code) return;
      const meta = extractTrackMeta(e.currentTarget);
      sendTrackEvent("coupon_copy", { ...meta, coupon_code: code });
      const lblEl = heroCopyBtn.querySelector(".feat-coupon-copy-lbl");
      copyText(code, `✓ Cupom ${code} copiado!`).then((ok) => {
        if (!ok) return;
        clearTimeout(Number(heroCopyBtn.dataset.copyTimer || 0));
        heroCopyBtn.classList.add("copied");
        if (lblEl) lblEl.textContent = "Copiado!";
        const tid = setTimeout(() => {
          heroCopyBtn.classList.remove("copied");
          if (lblEl) lblEl.textContent = "Copiar";
        }, 1800);
        heroCopyBtn.dataset.copyTimer = String(tid);
      });
      return;
    }
    const href = e.currentTarget?.getAttribute("href") || "";
    if (safeHttpUrl(href)) trackOutboundConversion(extractTrackMeta(e.currentTarget));
  });

  tickerTrack?.addEventListener("click", (e) => {
    const item = e.target.closest("a.ticker-item");
    if (item && safeHttpUrl(item.getAttribute("href"))) {
      trackOutboundConversion(extractTrackMeta(item));
    }
  });

  amazonSearchBtn?.addEventListener("click", () => {
    trackOutboundConversion({
      store: "Amazon BR",
      provider: "amazon",
      title: state.query ? `Busca Amazon: ${state.query}` : "Ofertas Amazon BR",
    });
  });

  document.addEventListener("click", (e) => {
    const extBtn = e.target.closest?.("[data-track-ext]");
    if (extBtn) {
      const extKind = String(extBtn.dataset.trackExt || "").trim().toLowerCase();
      if (extKind === "firefox") {
        sendTrackEvent("outbound_click", {
          store: "Mozilla Firefox Add-ons",
          provider: "extension_firefox",
          title: "Extensão DesconDrop - Mozilla Firefox",
        });
        trackRetentionConversion("extension_firefox");
      } else if (extKind === "edge") {
        sendTrackEvent("outbound_click", {
          store: "Microsoft Edge Add-ons",
          provider: "extension_edge",
          title: "Extensão DesconDrop - Microsoft Edge",
        });
        trackRetentionConversion("extension_edge");
      }
      return;
    }

    const tgLink = e.target.closest?.('a[href*="t.me/descondrop"]');
    if (tgLink) {
      trackRetentionConversion("telegram");
    }
  });

  // Tasteful Desktop Cursor Spotlight on Deal Cards
  if (!prefersReducedMotion() && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    resultsEl?.addEventListener("pointermove", (e) => {
      const card = e.target.closest(".deal-card");
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${Math.round(e.clientX - rect.left)}px`);
      card.style.setProperty("--my", `${Math.round(e.clientY - rect.top)}px`);
    });
  }

  loadMoreBtn?.addEventListener("click", () => fetchItems({ append: true }));

  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTopBtn) return;
      scrollTopBtn.classList.toggle("hidden", window.scrollY < 720);
    },
    { passive: true }
  );
  scrollTopBtn?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  });

  // Restore Initial URL Query State
  const urlParams = new URLSearchParams(window.location.search);
  const pCat = urlParams.get("cat");
  const pNiche = urlParams.get("niche");
  const pProvRaw = (urlParams.get("provider") || "").trim().toLowerCase();
  const pStoreRaw = (urlParams.get("store") || "").trim();
  const pOrig = urlParams.get("origin");
  const pMin = sanitizePriceBound(urlParams.get("min_price"));
  const pMax = sanitizePriceBound(urlParams.get("max_price"));
  const pDisc = urlParams.get("min_discount");
  const pMulti = urlParams.get("multi_store");
  const pCoup = urlParams.get("coupon_only");
  const pSort = urlParams.get("sort");
  const pQ = urlParams.get("q");

  if (pCat && VALID_CATEGORIES.has(pCat)) state.category = pCat;
  if (pNiche && VALID_NICHES.has(pNiche)) state.niche = pNiche;
  if (pProvRaw === "kabum" || pProvRaw === "kabum!") {
    state.provider = "awin";
    state.store = "KaBuM!";
  } else if (pProvRaw === "gigantec") {
    state.provider = "awin";
    state.store = "Gigantec";
  } else if (pProvRaw && VALID_PROVIDERS.has(pProvRaw)) {
    state.provider = pProvRaw;
    if (pProvRaw !== baseProvider && !pStoreRaw) {
      state.store = "";
    }
  }
  if (pStoreRaw) {
    const stNorm = normalizeText(pStoreRaw);
    if (stNorm === "all") state.store = "";
    else if (stNorm === "kabum" || stNorm === "kabum!") state.store = "KaBuM!";
    else if (stNorm === "gigantec") state.store = "Gigantec";
    else state.store = pStoreRaw;
  }
  if (pOrig && VALID_ORIGINS.has(pOrig)) state.origin = pOrig;
  if (pMin) state.minPrice = pMin;
  if (pMax) state.maxPrice = pMax;
  if (pDisc && ["15", "25", "40"].includes(pDisc)) state.minDiscount = pDisc;
  if (pMulti === "1" || pMulti === "true") state.multiStoreOnly = true;
  if (pCoup === "1" || pCoup === "true") state.couponOnly = true;
  if (pSort && VALID_SORTS.has(pSort)) state.sort = pSort;
  if (pQ && pQ.trim().length >= 2) {
    state.query = pQ.trim().slice(0, 160);
    setSearchValue(state.query);
    document.body.classList.add("is-deeplink-q");
    if (catHeroH1El && state.category !== "coupons") {
      const safeLabel = state.query.slice(0, 48);
      catHeroH1El.textContent =
        normalizeText(baseStore) === "gigantec"
          ? `"${safeLabel}" na Gigantec — Estoque BR`
          : `Ofertas de "${safeLabel}" — Estoque BR`;
    }
  }

  if (urlParams.get("fallback") === "expired") {
    showToast("Oferta anterior esgotou — exibindo alternativas verificadas!", 4200);
  }

  // PWA Install Prompt
  const navInstallBtn = document.getElementById("nav-install-btn");
  const heroInstallBtn = document.getElementById("hero-install-btn");
  const drawerInstallBtn = document.getElementById("drawer-install-btn");
  const iosTipEl = document.getElementById("ios-install-tip");
  const iosTipClose = document.getElementById("ios-tip-close");

  let deferredPrompt = null;
  const isStandalone =
    window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  const isIOS = /iphone|ipad|ipod/i.test(window.navigator.userAgent || "") && !window.MSStream;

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
    closeNavDrawer();
    if (deferredPrompt) {
      deferredPrompt.prompt();
      try {
        const res = await deferredPrompt.userChoice;
        if (res?.outcome === "accepted") hideInstallButtons();
      } catch (_err) {
        // ignore
      }
      deferredPrompt = null;
      return;
    }
    if (isIOS) {
      if (iosTipEl) {
        iosTipEl.classList.remove("hidden");
      } else {
        showToast("No Safari: toque em Compartilhar ↑ e depois em 'Adicionar à Tela de Início'", 4500);
      }
    }
  }

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    showInstallButtons();
  });
  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    hideInstallButtons();
    showToast("✓ App DesconDrop instalado!");
  });
  if (isIOS && !isStandalone) showInstallButtons();

  navInstallBtn?.addEventListener("click", triggerInstall);
  heroInstallBtn?.addEventListener("click", triggerInstall);
  drawerInstallBtn?.addEventListener("click", triggerInstall);
  iosTipClose?.addEventListener("click", () => iosTipEl?.classList.add("hidden"));

  // Subtle Desktop Extension Invite for Microsoft Edge & Mozilla Firefox (Desktop >= 960px only, dismissible via localStorage)
  function detectDesktopExtensionBrowser(uaRaw) {
    const ua = String(uaRaw || "");
    if (!ua) return null;
    if (/EdgA\/|EdgiOS\/|FxiOS\/|Android|webOS|iPhone|iPad|iPod|Mobile|Tablet|Windows Phone/i.test(ua)) {
      return null;
    }
    if (/\bEdg\//.test(ua)) return "edge";
    if (/\bFirefox\//.test(ua) && !/Seamonkey\//i.test(ua)) return "firefox";
    return null;
  }

  function initBrowserExtensionInvite() {
    if (isStandalone) return;
    const browserKind = detectDesktopExtensionBrowser(window.navigator?.userAgent || "");
    if (!browserKind) return;

    const isFirefox = browserKind === "firefox";
    const dismissKey = isFirefox ? FIREFOX_INVITE_DISMISS_KEY : EDGE_INVITE_DISMISS_KEY;
    try {
      if (window.localStorage?.getItem(dismissKey) === "1") return;
    } catch (_err) {
      // continue if storage restricted
    }

    const headerEl = document.querySelector(".cmd-header");
    if (!headerEl) return;

    const safeExtUrl = safeHttpUrl(isFirefox ? FIREFOX_EXTENSION_URL : EDGE_EXTENSION_URL);
    if (!safeExtUrl) return;

    const browserLabel = isFirefox ? "Mozilla Firefox" : "Microsoft Edge";
    const bar = document.createElement("div");
    bar.id = "browser-desktop-invite";
    bar.className = `edge-invite-bar browser-invite-bar${isFirefox ? " is-firefox" : ""}${window.innerWidth >= 960 ? "" : " hidden"}`;
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", `Convite da extensão DesconDrop para ${browserLabel}`);
    bar.innerHTML = `
      <div class="shell edge-invite-inner">
        <div class="edge-invite-pill">
          <span class="edge-invite-badge">
            <i class="pulse-dot" aria-hidden="true"></i>
            ${escapeHtml(browserLabel)} detectado
          </span>
          <span class="edge-invite-text">
            Compare preços automaticamente direto na página da <strong>KaBuM!</strong>, <strong>Gigantec</strong>, <strong>Amazon</strong> e <strong>Shopee</strong>.
          </span>
          <a
            class="edge-invite-cta"
            href="${escapeHtml(safeExtUrl)}"
            target="_blank"
            rel="noopener noreferrer"
            data-track-ext="${escapeHtml(browserKind)}"
          >
            Instalar extensão grátis ↗
          </a>
          <button type="button" class="edge-invite-close" aria-label="Dispensar convite da extensão">×</button>
        </div>
      </div>
    `;
    headerEl.insertAdjacentElement("afterend", bar);

    let dismissed = false;
    bar.querySelector(".edge-invite-close")?.addEventListener("click", () => {
      dismissed = true;
      bar.classList.add("hidden");
      try {
        window.localStorage?.setItem(dismissKey, "1");
      } catch (_err) {
        // ignore storage errors
      }
    });

    window.addEventListener(
      "resize",
      () => {
        if (dismissed) return;
        bar.classList.toggle("hidden", window.innerWidth < 960);
      },
      { passive: true }
    );
  }

  function initKabumAlternativesModule() {
    const sec = document.getElementById("kabum-alternatives");
    if (!sec) return;

    const gridEl = document.getElementById("alt-deals-grid");
    const tabsEl = document.getElementById("alt-tabs");
    const moreLinkEl = document.getElementById("alt-more-link");
    const searchForm = document.getElementById("alt-compare-form");
    const searchInput = document.getElementById("alt-compare-input");
    const nudgeEl = document.getElementById("coupon-fatigue-nudge");
    const nudgeGoBtn = document.getElementById("coupon-fatigue-go");
    const nudgeCloseBtn = document.getElementById("coupon-fatigue-close");
    if (!gridEl) return;

    let loaded = false;
    let activeTab = "mix";
    let cache = { mix: null, gigantec: null, shopee: null, aliexpress: null };
    let sessionCouponCopies = 0;
    let leftAfterCopyAt = 0;
    let nudgeDismissed = false;
    let preferredTabOnFatigue = "mix";

    function renderMiniCard(d) {
      const displayTitle = cleanDisplayTitle(d?.title);
      const safeUrl = resolveOutboundUrl(d, "#comparador");
      const miniImgs = collectCardImageUrls(d);
      const imgUrl = miniImgs[0] || null;
      const altImgsJson = miniImgs.length > 1 ? escapeHtml(JSON.stringify(miniImgs.slice(1))) : "";
      const disc = Math.round(Number(d?.savings_percent || 0));
      const storeLabel = String(d?.store || "Loja Oficial");
      const badgeText = disc >= 5 ? `-${disc}%` : "Estoque BR";
      return `
        <article class="alt-card">
          <a class="alt-card-media${imgUrl ? "" : " is-fallback"}" href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer nofollow sponsored" data-track-store="${escapeHtml(storeLabel)}" data-track-provider="${escapeHtml(d?.source || "")}" data-track-title="${escapeHtml(displayTitle)}" data-track-price="${Number(d?.best_price || 0)}">
            <span class="alt-card-badge">${escapeHtml(badgeText)}</span>
            <img class="alt-card-img" src="${escapeHtml(imgUrl || fallbackIconUrl)}" alt="${escapeHtml(displayTitle)}" loading="lazy" referrerpolicy="no-referrer"${altImgsJson ? ` data-alt-imgs="${altImgsJson}"` : ""} />
          </a>
          <div class="alt-card-body">
            <div class="alt-card-store">${renderStoreLogo(storeLabel, d?.source || "", "xs")}<span>${escapeHtml(storeLabel)}</span></div>
            <h3 class="alt-card-title" title="${escapeHtml(displayTitle)}">${escapeHtml(displayTitle)}</h3>
            <div class="alt-card-foot">
              <strong class="alt-card-price">${formatBRL(d?.best_price || 0)}</strong>
              <a class="btn btn-primary btn-sm alt-card-cta" href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer nofollow sponsored" data-track-store="${escapeHtml(storeLabel)}" data-track-provider="${escapeHtml(d?.source || "")}" data-track-title="${escapeHtml(displayTitle)}" data-track-price="${Number(d?.best_price || 0)}">Ver ↗</a>
            </div>
          </div>
        </article>
      `;
    }

    function pickTopVisual(deals, maxCount) {
      const list = Array.isArray(deals) ? deals : [];
      const withImg = list.filter((d) => Boolean(resolveCardImageUrl(d)));
      const noImg = list.filter((d) => !resolveCardImageUrl(d));
      return [...withImg, ...noImg].slice(0, maxCount);
    }

    async function fetchAltEndpoint(path) {
      try {
        const data = await apiFetchJson(path);
        return Array.isArray(data?.deals) ? data.deals : Array.isArray(data?.products) ? data.products : [];
      } catch (_err) {
        return null;
      }
    }

    function updateMoreLink(tab) {
      if (!moreLinkEl) return;
      if (tab === "gigantec") {
        moreLinkEl.href = "../ofertas/gigantec.html";
        moreLinkEl.textContent = "Ver +2.400 ofertas Gigantec →";
      } else if (tab === "shopee") {
        moreLinkEl.href = "../ofertas/shopee.html";
        moreLinkEl.textContent = "Ver todas na Shopee Brasil →";
      } else if (tab === "aliexpress") {
        moreLinkEl.href = "../ofertas/aliexpress-brasil.html";
        moreLinkEl.textContent = "Ver tudo no AliExpress BR →";
      } else {
        moreLinkEl.href = "../categorias/perifericos-gamer.html?origin=br";
        moreLinkEl.textContent = "Abrir comparador completo BR →";
      }
    }

    function renderItems(items, emptyMsg) {
      if (!items || !items.length) {
        gridEl.innerHTML = `<p class="alt-empty">${escapeHtml(emptyMsg || "Nenhuma oferta encontrada para esse filtro agora.")}</p>`;
        return;
      }
      gridEl.innerHTML = items.map(renderMiniCard).join("");
      bindImageFallbacks(gridEl);
    }

    async function loadTab(tab) {
      activeTab = tab;
      tabsEl?.querySelectorAll("[data-alt-tab]").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.altTab === tab);
      });
      updateMoreLink(tab);
      if (Array.isArray(cache[tab]) && cache[tab].length > 0) {
        renderItems(cache[tab]);
        return;
      }
      gridEl.innerHTML = `<div class="alt-skel"></div><div class="alt-skel"></div><div class="alt-skel"></div>`;
      const errMsg = "Erro temporário ao buscar ofertas. Toque na aba novamente para tentar de novo.";
      if (tab === "mix") {
        const [gig, shp, ali] = await Promise.all([
          fetchAltEndpoint("/api/deals?category=pc&provider=awin&store=Gigantec&origin=br&min_price=120&limit=6"),
          fetchAltEndpoint("/api/deals?category=pc&provider=shopee&origin=br&min_price=120&limit=6"),
          fetchAltEndpoint("/api/deals?category=pc&provider=aliexpress&origin=br&min_price=120&limit=6"),
        ]);
        if (gig === null && shp === null && ali === null) {
          renderItems([], errMsg);
          return;
        }
        if (Array.isArray(gig) && gig.length > 0) cache.gigantec = pickTopVisual(gig, 6);
        if (Array.isArray(shp) && shp.length > 0) cache.shopee = pickTopVisual(shp, 6);
        if (Array.isArray(ali) && ali.length > 0) cache.aliexpress = pickTopVisual(ali, 6);
        const mixItems = [
          ...pickTopVisual(gig || [], 2),
          ...pickTopVisual(shp || [], 2),
          ...pickTopVisual(ali || [], 2),
        ];
        if (mixItems.length > 0 && gig !== null && shp !== null && ali !== null) {
          cache.mix = mixItems;
        }
        renderItems(mixItems);
      } else if (tab === "gigantec") {
        const gig = await fetchAltEndpoint("/api/deals?category=pc&provider=awin&store=Gigantec&origin=br&min_price=120&limit=8");
        if (gig === null) {
          renderItems([], errMsg);
          return;
        }
        const picked = pickTopVisual(gig, 6);
        if (picked.length > 0) cache.gigantec = picked;
        renderItems(picked);
      } else if (tab === "shopee") {
        const shp = await fetchAltEndpoint("/api/deals?category=pc&provider=shopee&origin=br&min_price=120&limit=8");
        if (shp === null) {
          renderItems([], errMsg);
          return;
        }
        const picked = pickTopVisual(shp, 6);
        if (picked.length > 0) cache.shopee = picked;
        renderItems(picked);
      } else if (tab === "aliexpress") {
        const ali = await fetchAltEndpoint("/api/deals?category=pc&provider=aliexpress&origin=br&min_price=120&limit=8");
        if (ali === null) {
          renderItems([], errMsg);
          return;
        }
        const picked = pickTopVisual(ali, 6);
        if (picked.length > 0) cache.aliexpress = picked;
        renderItems(picked);
      }
    }

    function ensureLoaded() {
      if (loaded) return;
      loaded = true;
      loadTab(activeTab);
    }

    tabsEl?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-alt-tab]");
      if (!btn) return;
      loaded = true;
      loadTab(btn.dataset.altTab || "mix");
    });

    searchForm?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const q = String(searchInput?.value || "").trim();
      if (q.length < 2) return;
      loaded = true;
      gridEl.innerHTML = `<div class="alt-skel"></div><div class="alt-skel"></div><div class="alt-skel"></div>`;
      sendTrackEvent("search", { query: q });
      const items = await fetchAltEndpoint(`/api/compare?q=${encodeURIComponent(q)}&origin=br&limit=6`);
      if (items === null) {
        renderItems([], "Erro temporário ao buscar ofertas agora. Tente novamente em instantes.");
        return;
      }
      renderItems(items, `Sem resultados em Estoque BR para "${q}". Tente um termo mais curto (ex: RTX 5060, SSD 1TB, Fifine).`);
    });

    // Full outbound tracking on every cross-sell click
    sec.addEventListener("click", (e) => {
      const outLink = e.target.closest('a[target="_blank"]');
      if (outLink) {
        trackOutboundConversion(extractTrackMeta(outLink));
      }
    });

    function showFatigueNudge() {
      if (!nudgeEl || nudgeDismissed) return;
      nudgeEl.classList.remove("hidden");
    }

    window.__ddNotifyCouponCopy = function (code, title) {
      sessionCouponCopies += 1;
      const t = normalizeText(`${code || ""} ${title || ""}`);
      if (/\b(vga|asrock|gpu|rtx|rx|ssd|memoria|monitor|obrab|telinha)\b/.test(t)) {
        preferredTabOnFatigue = "gigantec";
      } else if (/\b(peri|hyperx|jbl|audio|headset|mouse|teclado)\b/.test(t)) {
        preferredTabOnFatigue = "mix";
      }
      if (sessionCouponCopies >= 2) {
        showFatigueNudge();
      }
    };

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden" && sessionCouponCopies >= 1) {
        leftAfterCopyAt = Date.now();
      } else if (document.visibilityState === "visible" && leftAfterCopyAt > 0) {
        if (Date.now() - leftAfterCopyAt >= 12000) {
          showFatigueNudge();
        }
        leftAfterCopyAt = 0;
      }
    });

    nudgeGoBtn?.addEventListener("click", () => {
      nudgeEl?.classList.add("hidden");
      loaded = true;
      loadTab(preferredTabOnFatigue);
      sec.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
    });

    nudgeCloseBtn?.addEventListener("click", () => {
      nudgeDismissed = true;
      nudgeEl?.classList.add("hidden");
    });

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          if (entries.some((en) => en.isIntersecting)) {
            io.disconnect();
            ensureLoaded();
          }
        },
        { rootMargin: "320px" }
      );
      io.observe(sec);
    } else {
      window.setTimeout(ensureLoaded, 1200);
    }
  }

  initBrowserExtensionInvite();
  initKabumAlternativesModule();

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register(`${assetPrefix}sw.js`, { updateViaCache: "none" }).catch(() => {});
    });
  }

  // Boot
  sendTrackEvent("pageview");
  checkHealth();
  loadHomeCouponsStrip();
  if (!skipBootFeed && resultsEl) {
    fetchItems({ append: false });
  }
})();
