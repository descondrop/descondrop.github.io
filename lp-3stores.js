(function () {
  "use strict";

  const DEFAULT_API_ENDPOINTS = ["https://api.descondrop.com"];
  const GOOGLE_ADS_OUTBOUND_SEND_TO = "AW-18641721657/dCY4CN2w8s4dELmyiLlF";
  const GOOGLE_ADS_RETENTION_SEND_TO = "AW-18641721657/08b0CKSxv9EdELmyiLlF";
  const PAGE_STEP = 16;
  const BATCH_LIMIT = 48;
  const MAX_SERVER_OFFSET = 5000;
  const VALID_LP_NICHES = new Set([
    "all",
    "gpu",
    "cpu",
    "storage",
    "monitor",
    "peripherals",
    "setup",
    "consoles",
    "hardware_other",
  ]);
  const LP_NICHE_LABELS = {
    all: "Todos",
    gpu: "Placas de Vídeo",
    cpu: "Processadores",
    storage: "SSDs & RAM",
    monitor: "Monitores",
    peripherals: "Periféricos",
    setup: "Setup & Áudio",
    consoles: "Consoles & Controles",
    hardware_other: "Placas-Mãe & Fontes",
  };

  const assetPrefix = String(document.body?.dataset?.assetPrefix || "../");
  const fallbackIconUrl = `${assetPrefix}assets/icon128.png`;

  function isLoopbackHost(hostname) {
    return hostname === "127.0.0.1" || hostname === "localhost";
  }

  function resolveApiEndpoints() {
    const params = new URLSearchParams(window.location.search);
    const rawApi = params.get("api");
    if (rawApi && isLoopbackHost(window.location.hostname)) {
      try {
        const parsed = new URL(rawApi);
        if (
          (parsed.protocol === "http:" || parsed.protocol === "https:") &&
          isLoopbackHost(parsed.hostname)
        ) {
          return [`${parsed.protocol}//${parsed.host}${parsed.pathname.replace(/\/+$/, "")}`];
        }
      } catch (_err) {
        // ignore invalid loopback api override
      }
    }
    return DEFAULT_API_ENDPOINTS;
  }

  const API_ENDPOINTS = resolveApiEndpoints();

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
      // reject malformed or non-http URLs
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

  function isVerifiedOfficialStore(item) {
    if (!item || typeof item !== "object") return false;
    if (typeof item.store_trust_tier === "string" && item.store_trust_tier.trim() !== "") {
      const tier = item.store_trust_tier.trim().toLowerCase();
      return tier === "official_1p" || tier === "shopee_mall";
    }
    return item.is_official_store === true;
  }

  function getPixCouponHintText(item) {
    if (!item || typeof item.pix_coupon_hint !== "string") return "";
    return item.pix_coupon_hint.trim();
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

  function formatExpiry(raw) {
    if (!raw) return "Ativo hoje";
    const s = String(raw).trim();
    const iso = /^\d{4}-\d{2}-\d{2}$/.test(s) ? `${s}T12:00:00` : s.replace(" ", "T");
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return "Ativo hoje";
    return `Até ${dt.toLocaleDateString("pt-BR")}`;
  }

  function prefersReducedMotion() {
    return (
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  // Strict 3-store filtering & hard KaBuM! exclusion
  function isKabumText(str) {
    return normalizeText(str).includes("kabum");
  }

  function isKabumUrl(url) {
    const u = String(url || "").toLowerCase();
    return u.includes("kabum.com.br") || u.includes("awinmid=17729");
  }

  const EXCLUDED_NOISE_RE =
    /\b(enterprise|dc600|datacenter|data center|para servidor|servidor de ia|surveillance|purple pro|smarttag|rastreador|find my|aputure|luz de video|sokani|ulanzi|tripe|drone|filamento|impressao 3d|tomada inteligente|moldura digital|i5[- ]?3470|i7[- ]?3770|i5[- ]?2400|lga\s?1155|gt\s?210|rx\s?580\s?2048sp|2048sp|recondicionad[oa]|windows 10 trial|ls perfumes|perfumaria|magazine mateus)\b/i;

  const BLOCKED_IMG_HOSTS = [
    "gigantec.com.br",
    "images.awin.com",
    "productserve.com",
    "awin1.com",
    "shopinfo.vteximg.com.br",
  ];

  function isBlockedOrPlaceholderImgUrl(raw) {
    const safe = safeHttpUrl(raw, null);
    if (!safe) return true;
    try {
      const parsed = new URL(safe);
      const h = parsed.hostname.toLowerCase();
      if (BLOCKED_IMG_HOSTS.some((bad) => h === bad || h.endsWith(`.${bad}`))) {
        return true;
      }
      const p = parsed.pathname.toLowerCase();
      if (p.endsWith(".gif") || p.includes("placeholder") || p.includes("no-image") || p.includes("noimage")) {
        return true;
      }
      return false;
    } catch (_err) {
      return true;
    }
  }

  function collectCandidateImageUrls(item) {
    const out = [];
    const seen = new Set();
    const pushUrl = (raw) => {
      const safe = safeHttpUrl(raw, null);
      if (!safe || seen.has(safe) || isBlockedOrPlaceholderImgUrl(safe)) return;
      seen.add(safe);
      out.push(safe);
    };
    pushUrl(item?.image_url);
    if (Array.isArray(item?.offers)) {
      item.offers.forEach((off) => pushUrl(off?.image_url));
    }
    return out;
  }

  function isAllowedThreeStoreOffer(off, { requireLocalBr = true } = {}) {
    if (!off || typeof off !== "object") return false;
    const src = String(off.source || "").trim().toLowerCase();
    const st = normalizeText(off.store);
    const url = String(off.affiliate_url || "");
    if (!safeHttpUrl(url, null)) return false;
    if (isKabumText(st) || isKabumText(off.title) || isKabumUrl(url)) return false;
    if (requireLocalBr && off.is_local_br === false) return false;
    if (src === "shopee" || src === "aliexpress") return true;
    if (src === "awin") return st.includes("gigantec");
    return false;
  }

  function isNoiseItem(title, store) {
    return EXCLUDED_NOISE_RE.test(normalizeText(`${title || ""} ${store || ""}`));
  }

  function sanitizeAndReproject(item, { allowSearchNoise = false, requireLocalBr = true } = {}) {
    if (!item || typeof item !== "object") return null;
    if (isKabumText(item.title)) return null;
    if (!allowSearchNoise && isNoiseItem(item.title, item.store)) return null;

    // Extract clean HD images BEFORE stripping non-3-store sibling links
    const hdImgs = collectCandidateImageUrls(item);

    const rawOffers = Array.isArray(item.offers) ? item.offers : [];
    const primaryAllowed = isAllowedThreeStoreOffer(item, { requireLocalBr });
    const eligibleOffers = [];
    if (primaryAllowed) {
      eligibleOffers.push({
        ...item,
        price: Number(item.best_price || item.price || 0),
        _isPrimary: true,
      });
    }
    rawOffers.forEach((off) => {
      const candidate = { ...off, title: off?.title || item.title };
      if (
        isAllowedThreeStoreOffer(candidate, { requireLocalBr }) &&
        !isNoiseItem(candidate.title, candidate.store)
      ) {
        eligibleOffers.push({
          ...off,
          price: Number(off.price || off.best_price || 0),
          _isPrimary: false,
        });
      }
    });

    if (!eligibleOffers.length) return null;

    eligibleOffers.sort((a, b) => {
      const brDiff = (b.is_local_br !== false ? 1 : 0) - (a.is_local_br !== false ? 1 : 0);
      if (brDiff !== 0) return brDiff;
      return (Number(a.price) || 999999) - (Number(b.price) || 999999);
    });

    const chosen = eligibleOffers[0];
    const fromPrimary = Boolean(primaryAllowed && chosen._isPrimary);
    const chosenStoreNorm = normalizeText(chosen.store);
    const distinctSiblings = [];
    const seenStores = new Set([chosenStoreNorm]);
    eligibleOffers.forEach((o) => {
      const sn = normalizeText(o.store);
      if (!sn || seenStores.has(sn)) return;
      seenStores.add(sn);
      const { _isPrimary: _discard, ...cleanSibling } = o;
      distinctSiblings.push(cleanSibling);
    });

    const price = Number(chosen.price || chosen.best_price || (fromPrimary ? item.best_price : 0) || 0);
    if (!Number.isFinite(price) || price <= 0) return null;

    const refPrice = fromPrimary
      ? Number(chosen.original_price || chosen.reference_price || item.reference_price || 0)
      : Number(chosen.original_price || chosen.reference_price || 0);
    const savingsPct =
      refPrice > price
        ? Math.min(85, Math.round(((refPrice - price) / refPrice) * 100))
        : fromPrimary
        ? Number(chosen.savings_percent ?? item.savings_percent ?? 0)
        : Number(chosen.savings_percent || 0);

    const srcNorm = String(chosen.source || (fromPrimary ? item.source : "") || "").toLowerCase();
    const chosenIsLocalBr =
      chosen.is_local_br !== undefined
        ? Boolean(chosen.is_local_br)
        : fromPrimary
        ? item.is_local_br !== false
        : requireLocalBr
        ? true
        : srcNorm !== "aliexpress";

    const chosenTrustTier =
      typeof chosen.store_trust_tier === "string" && chosen.store_trust_tier.trim() !== ""
        ? chosen.store_trust_tier.trim()
        : fromPrimary && typeof item.store_trust_tier === "string" && item.store_trust_tier.trim() !== ""
        ? item.store_trust_tier.trim()
        : "";
    const chosenIsOfficial = chosenTrustTier
      ? chosenTrustTier.toLowerCase() === "official_1p" || chosenTrustTier.toLowerCase() === "shopee_mall"
      : fromPrimary
      ? Boolean(chosen.is_official_store ?? item.is_official_store)
      : Boolean(chosen.is_official_store);
    const chosenIsPixPrice = fromPrimary
      ? chosen.is_pix_price === true || (chosen.is_pix_price === undefined && item.is_pix_price === true)
      : chosen.is_pix_price === true;
    const chosenPixHint =
      typeof chosen.pix_coupon_hint === "string" && chosen.pix_coupon_hint.trim()
        ? chosen.pix_coupon_hint.trim()
        : fromPrimary && typeof item.pix_coupon_hint === "string" && item.pix_coupon_hint.trim()
        ? item.pix_coupon_hint.trim()
        : null;
    const rawCompared = Number(item.stores_compared);
    const localCompared = 1 + distinctSiblings.length;
    const storesCompared =
      Number.isFinite(rawCompared) && rawCompared >= 1
        ? Math.min(Math.floor(rawCompared), localCompared)
        : localCompared;

    return {
      id: chosen.id ?? (fromPrimary ? item.id : null) ?? null,
      canonical_key: item.canonical_key || "",
      category: item.category || "pc",
      niche: item.niche || "",
      title: cleanDisplayTitle(chosen.title || item.title || ""),
      store: chosen.store || (fromPrimary ? item.store : "") || "",
      source: srcNorm,
      best_price: price,
      reference_price: refPrice > price ? refPrice : 0,
      savings_percent: savingsPct,
      affiliate_url: chosen.affiliate_url || (fromPrimary ? item.affiliate_url : "") || "",
      go_url: chosen.go_url || (fromPrimary ? item.go_url : null) || null,
      promo_code_info: fromPrimary
        ? chosen.promo_code_info || item.promo_code_info || null
        : chosen.promo_code_info || null,
      coupon: fromPrimary ? chosen.coupon || item.coupon || null : chosen.coupon || null,
      coupon_code: fromPrimary ? chosen.coupon_code || item.coupon_code || null : chosen.coupon_code || null,
      promo_tag: fromPrimary ? chosen.promo_tag || item.promo_tag || "" : chosen.promo_tag || "",
      store_trust_tier: chosenTrustTier,
      is_official_store: chosenIsOfficial,
      is_pix_price: chosenIsPixPrice,
      pix_coupon_hint: chosenPixHint,
      stores_compared: storesCompared,
      is_lowest_30d: fromPrimary
        ? chosen.is_lowest_30d === true || (chosen.is_lowest_30d === undefined && item.is_lowest_30d === true)
        : chosen.is_lowest_30d === true,
      avg_price_30d: fromPrimary ? chosen.avg_price_30d ?? item.avg_price_30d ?? null : chosen.avg_price_30d ?? null,
      is_local_br: chosenIsLocalBr,
      rating: fromPrimary ? chosen.rating || item.rating || "" : chosen.rating || "",
      sales_count: fromPrimary ? Number(chosen.sales_count ?? item.sales_count ?? 0) : Number(chosen.sales_count || 0),
      offers: distinctSiblings,
      _hdImgs: hdImgs,
      _storeBucket:
        srcNorm === "shopee" ? "shopee" : srcNorm === "aliexpress" ? "aliexpress" : "gigantec",
    };
  }

  function extractDealCoupon(d) {
    const pci = d?.promo_code_info;
    if (pci && typeof pci === "object") {
      const code = String(pci.code || pci.promo_code || "").trim();
      if (code) {
        const discountText = String(pci.discount_text || pci.code_value || "").trim();
        const minSpendText = String(pci.min_spend_text || pci.code_mini_spend || "").trim();
        const expiresAt = pci.expires_at || "";
        return {
          code,
          discountText: discountText || "CUPOM ATIVO",
          minSpendText,
          expiresAt,
          meta: [discountText, minSpendText].filter(Boolean).join(" · ") || "Válido neste item",
        };
      }
    }
    if (d?.coupon && typeof d.coupon === "object" && d.coupon.code) {
      const code = String(d.coupon.code).trim();
      if (code) {
        const discountText = String(d.coupon.discount_text || "").trim();
        const minSpendText =
          d.coupon.min_spend_text ||
          (d.coupon.min_spend ? `acima de ${formatBRL(d.coupon.min_spend)}` : "");
        return {
          code,
          discountText: discountText || "CUPOM ATIVO",
          minSpendText: String(minSpendText || ""),
          expiresAt: d.coupon.expires_at || "",
          meta: [discountText, minSpendText].filter(Boolean).join(" · ") || "Válido neste item",
        };
      }
    }
    if (d?.coupon_code && String(d.coupon_code).trim()) {
      return {
        code: String(d.coupon_code).trim(),
        discountText: "CUPOM ATIVO",
        minSpendText: "",
        expiresAt: "",
        meta: "Válido neste item",
      };
    }
    return null;
  }

  // Brand icons & SVGs
  const BR_FLAG_SVG =
    '<span class="dd-flag-br is-xs" aria-hidden="true"><svg viewBox="0 0 28 20" fill="none" xmlns="http://www.w3.org/2000/svg" focusable="false">' +
    '<rect width="28" height="20" rx="2.5" fill="#009c3b"/>' +
    '<polygon points="14,2.2 25.2,10 14,17.8 2.8,10" fill="#ffdf00"/>' +
    '<circle cx="14" cy="10" r="4.75" fill="#002776"/>' +
    '<path d="M9.42 8.75Q14.35 7.95 18.72 10.55A4.75 4.75 0 0 1 18.37 11.85Q14.15 9.35 9.25 10.05A4.75 4.75 0 0 1 9.42 8.75Z" fill="#fff"/>' +
    "</svg></span>";

  const STORE_LOGOS = {
    shopee: { id: "shopee", img: "assets/stores/shopee.png", lightBg: false },
    aliexpress: { id: "aliexpress", img: "assets/stores/aliexpress.png", lightBg: false },
    gigantec: { id: "gigantec", img: "assets/stores/gigantec.png", lightBg: true },
    pichau: { id: "pichau", img: "assets/stores/pichau.png", lightBg: true },
    terabyte: { id: "terabyte", img: "assets/stores/terabyte.png", lightBg: true },
  };

  function renderStoreLogo(storeName, source = "", size = "xs") {
    const st = normalizeText(storeName);
    const src = String(source || "").toLowerCase();
    let main = STORE_LOGOS.gigantec;
    let sub = null;
    if (src === "shopee" || st.includes("shopee")) {
      main = STORE_LOGOS.shopee;
      if (st.includes("pichau")) sub = STORE_LOGOS.pichau;
      else if (st.includes("terabyte")) sub = STORE_LOGOS.terabyte;
    } else if (src === "aliexpress" || st.includes("aliexpress")) {
      main = STORE_LOGOS.aliexpress;
    } else {
      main = STORE_LOGOS.gigantec;
    }

    const mk = (b, extra = "") =>
      `<span class="dd-store-logo is-${size} brand-${b.id}${b.lightBg ? " is-light-bg" : ""}${extra}" aria-hidden="true">` +
      `<img class="dd-store-logo-img" src="${escapeHtml(assetPrefix + b.img)}" alt="" width="18" height="18" loading="lazy" decoding="async" />` +
      `</span>`;

    if (sub) {
      return `<span class="dd-store-logo-dual is-${size}" aria-hidden="true">${mk(main)}${mk(sub, " is-sub")}</span>`;
    }
    return mk(main);
  }

  function getHardwareFallbackSpec(item) {
    const t = normalizeText(item?.title);
    const n = String(item?.niche || "");
    if (n === "gpu" || /\b(rtx|rx\s?\d|radeon|geforce|placa de video)\b/.test(t)) {
      return { label: "Placa de Vídeo", svg: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="9" cy="12" r="2.6"/><circle cx="15.5" cy="12" r="2.6"/>' };
    }
    if (n === "cpu" || /\b(ryzen|processador|core i[3579])\b/.test(t)) {
      return { label: "Processador", svg: '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>' };
    }
    if (n === "monitor" || /\b(monitor|144hz|165hz|180hz|240hz|odyssey)\b/.test(t)) {
      return { label: "Monitor Gamer", svg: '<rect x="2.5" y="4" width="19" height="12.5" rx="2"/><path d="M9 20h6M12 16.5V20"/>' };
    }
    if (n === "storage" || /\b(ssd|nvme|memoria|ddr4|ddr5|ram)\b/.test(t)) {
      return { label: "SSD & Memória", svg: '<rect x="4" y="6" width="16" height="12" rx="2"/><path d="M8 10h8M8 14h5"/>' };
    }
    if (n === "setup" || /\b(microfone|fifine|webcam|stream|soundbar|caixa de som|cadeira|mesa)\b/.test(t)) {
      return { label: "Setup & Áudio", svg: '<rect x="9" y="3" width="6" height="10" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v4M8 21h8"/>' };
    }
    if (n === "consoles" || /\b(controle|gamepad|joystick|ps5|xbox|nintendo|switch|dualsense)\b/.test(t)) {
      return { label: "Consoles & Controles", svg: '<rect x="2.5" y="7" width="19" height="10" rx="4"/><path d="M7.5 10v4M5.5 12h4"/><circle cx="15.5" cy="11" r="0.9"/><circle cx="17.5" cy="13" r="0.9"/>' };
    }
    if (n === "peripherals" || /\b(teclado|mouse|headset|fone)\b/.test(t)) {
      return { label: "Periféricos Gamer", svg: '<rect x="2.5" y="6.5" width="19" height="11" rx="2"/><path d="M6 10.5h.01M9.5 10.5h.01M13 10.5h.01M16.5 10.5h.01M7.5 14h9"/>' };
    }
    if (n === "hardware_other" || /\b(placa[\s-]?mae|fonte|water\s?cooler|gabinete|cooler|b550|b650|a520)\b/.test(t)) {
      return { label: "Placas-Mãe & Fontes", svg: '<path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5M2 12l10 5 10-5"/>' };
    }
    return { label: "Hardware Oficial", svg: '<path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5M2 12l10 5 10-5"/>' };
  }

  function renderHwFallbackInner(item) {
    const spec = getHardwareFallbackSpec(item);
    const originText = item?.is_local_br === false ? "Envio Internacional" : "Estoque BR";
    return (
      `<div class="lp3-hw-fallback">` +
      `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${spec.svg}</svg>` +
      `<span class="lp3-hw-fallback-cat">${escapeHtml(spec.label)}</span>` +
      `<span class="lp3-hw-fallback-store">${escapeHtml(item?.store || "Loja Oficial BR")} · ${originText}</span>` +
      `</div>`
    );
  }

  // Telemetry & Google Ads Conversion Tracking (zero preflight CORS via sendBeacon)
  function detectTrafficChannel() {
    try {
      const qs = new URLSearchParams(window.location.search);
      const utmSource = (qs.get("utm_source") || "").toLowerCase();
      const utmMedium = (qs.get("utm_medium") || "").toLowerCase();
      const save = (ch) => {
        try {
          if (ch && ch !== "direct") window.sessionStorage.setItem("dd_traffic_channel", ch);
        } catch (_err) {}
        return ch;
      };
      if (
        qs.has("gclid") ||
        qs.has("gad_source") ||
        qs.has("gbraid") ||
        qs.has("wbraid") ||
        utmMedium === "cpc" ||
        utmMedium === "paid" ||
        utmSource === "google_ads"
      ) {
        return save("google_ads");
      }
      const ref = (document.referrer || "").toLowerCase();
      const ua = (navigator.userAgent || "").toLowerCase();
      if (utmSource.includes("telegram") || ref.includes("t.me/") || ref.includes("telegram")) return save("telegram");
      if (
        utmSource.includes("instagram") ||
        utmSource === "ig" ||
        ref.includes("instagram.com") ||
        ref.includes("l.instagram.com") ||
        ua.includes("instagram")
      ) {
        return save("instagram");
      }
      if (
        utmSource.includes("whatsapp") ||
        utmSource === "wpp" ||
        ref.includes("wa.me") ||
        ref.includes("whatsapp")
      ) {
        return save("whatsapp");
      }
      if (
        ref.includes("google.") ||
        ref.includes("bing.com") ||
        ref.includes("duckduckgo.com") ||
        ref.includes("search.yahoo.") ||
        ref.includes("ecosia.org")
      ) {
        return save("organic");
      }
      try {
        const stored = window.sessionStorage.getItem("dd_traffic_channel");
        if (stored && stored !== "direct") return stored;
      } catch (_err) {}
      if (!ref) return "direct";
      try {
        const refHost = new URL(ref).hostname.toLowerCase();
        if (refHost === window.location.hostname.toLowerCase() || refHost.endsWith(".descondrop.com")) {
          return "direct";
        }
      } catch (_err) {
        return "direct";
      }
      return save("referral");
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
        page: String(window.location.pathname || "/ofertas/pc-gamer-br.html").slice(0, 120),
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
        const ok = navigator.sendBeacon(endpoint, new Blob([body], { type: "text/plain;charset=UTF-8" }));
        if (ok) return;
      }
      // No custom X-DD-Client header on POST /api/track to avoid CORS OPTIONS preflight during app-switch
      fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=UTF-8" },
        body,
        keepalive: true,
        credentials: "omit",
      }).catch(() => {});
    } catch (_err) {}
  }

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

  let lastConvAt = 0;
  function trackOutboundConversion(meta = {}) {
    const now = Date.now();
    if (now - lastConvAt < 350) return;
    lastConvAt = now;
    sendTrackEvent("outbound_click", meta);
    if (typeof window.gtag === "function") {
      try {
        window.gtag("event", "conversion", {
          send_to: GOOGLE_ADS_OUTBOUND_SEND_TO,
          value: computeOutboundConversionValue(meta),
          currency: "BRL",
          transport_type: "beacon",
        });
      } catch (_err) {}
    }
  }

  let lastRetentionAt = 0;
  function trackRetentionConversion(kind = "extension") {
    const now = Date.now();
    if (now - lastRetentionAt < 350) return;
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
      } catch (_err) {}
    }
  }

  function extractTrackMeta(el) {
    if (!el) return {};
    if (el.dataset?.trackStore || el.dataset?.trackTitle) {
      return {
        store: el.dataset.trackStore || "",
        provider: el.dataset.trackProvider || el.dataset.source || "",
        title: el.dataset.trackTitle || "",
        price: el.dataset.trackPrice ? Number(el.dataset.trackPrice) : undefined,
      };
    }
    const card = el.closest?.(".deal-card, .lp3-coupon-card");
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

  // Toast & Copy helper
  const toastEl = document.getElementById("dd-toast");
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl || !msg) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2500);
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
      showToast(`Não foi possível copiar automaticamente — use o código: ${text}`);
      return;
    }
    showToast(toastMsg || `✓ Cupom ${text} copiado!`);
    if (!btnEl) return;
    clearTimeout(Number(btnEl.dataset.copyTimer || 0));
    btnEl.textContent = "✓ Copiado!";
    btnEl.classList.add("copied");
    const timerId = setTimeout(() => {
      btnEl.textContent = orig;
      btnEl.classList.remove("copied");
    }, 1800);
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

  // Store-specific CRO scoring
  const SHOPEE_TOP_SELLERS_RE =
    /\b(bringit|123 comprou|tntinfo|concordia|attack[\s_]?shark|bettdow|pichau|terabyte|setup ninja|ozzix|titorion|distribuidor ryzen|belmicro|itx-gamer|dismatic|gamemax|cooler master|aoc|redragon|logitech)\b/i;
  const PC_HEAVY_RE =
    /\b(cooler master|aoc|concordia|odyssey|arzopa|ryzen\s?[579]|rtx\s?\d{3,4}|rx\s?\d{3,4}|144hz|165hz|180hz|240hz|650w|750w|850w|80\s?plus|water\s?cooler|fifine|akko|8bitdo|gamesir|attack shark|magnetico|hall effect|teclado mecanico|ssd\s?nvme|nvme|sn850x|990 evo|sandisk|lexar|ddr4|ddr5|b550|b650|b850|x870)\b/i;
  const FILLER_LOW_RE =
    /\b(semi[\s-]?mecanico|membrana|adaptador|cabo|conector|extensor|pasta termica|suporte|mousepad|mouse pad|adesivo|pelicula|capa|keycap|chaveiro|knup|exbom|multilaser|bright|hoopson|lehmox|hayom|tomate|k-mex)\b/i;

  function scoreShopee(item) {
    const t = normalizeText(item.title);
    const st = normalizeText(item.store);
    const price = Number(item.best_price || 0);
    const pct = Number(item.savings_percent || 0);
    const sales = Number(item.sales_count || 0);
    let s = Math.min(pct, 55) * 0.85;
    if (SHOPEE_TOP_SELLERS_RE.test(st)) s += 46;
    if (isVerifiedOfficialStore(item)) s += 22;
    if (PC_HEAVY_RE.test(t)) s += 26;
    if (sales >= 300) s += 20;
    else if (sales >= 80) s += 12;
    if (price >= 110 && price <= 1800) s += 18;
    else if (price > 3000) s -= 15;
    if (item._hdImgs.length > 0) s += 25;
    else s -= 50;
    if (FILLER_LOW_RE.test(t)) s -= 70;
    return s;
  }

  function scoreAliBr(item) {
    const t = normalizeText(item.title);
    const price = Number(item.best_price || 0);
    const pct = Number(item.savings_percent || 0);
    const sales = Number(item.sales_count || 0);
    let s = Math.min(pct, 55) * 0.7;
    if (extractDealCoupon(item)) s += 55;
    if (PC_HEAVY_RE.test(t) || /\b(ugreen|kootion|movespeed|x99|mouse|teclado|microfone|fone|headset|monitor|controle|hub usb-c|dock)\b/.test(t)) {
      s += 28;
    }
    if (sales >= 200) s += 18;
    else if (sales >= 50) s += 10;
    if (price >= 95 && price <= 1800) s += 14;
    if (item._hdImgs.length > 0) s += 24;
    else s -= 50;
    if (FILLER_LOW_RE.test(t)) s -= 65;
    return s;
  }

  function scoreGigantec(item) {
    const t = normalizeText(item.title);
    const price = Number(item.best_price || 0);
    const pct = Number(item.savings_percent || 0);
    let s = Math.min(pct, 70) * 0.9;
    // Heavily prioritize verified HD images inherited from CDN
    s += item._hdImgs.length > 0 ? 140 : -40;
    if (PC_HEAVY_RE.test(t)) s += 30;
    if (item.is_lowest_30d) s += 16;
    if (price >= 120 && price <= 4800) s += 14;
    if (FILLER_LOW_RE.test(t)) s -= 55;
    return s;
  }

  function interleaveThreeStores(shopeeList, aliList, gigList) {
    // Keep ALL valid Gigantec offers (HD images prioritized first, never discarding gigRest!)
    const gigHd = gigList.filter((d) => d._hdImgs.length > 0);
    const gigRest = gigList.filter((d) => d._hdImgs.length === 0);
    const gPool = [...gigHd, ...gigRest];
    const queues = [shopeeList, aliList, gPool];
    const idx = [0, 0, 0];
    const out = [];
    const seenKeys = new Set();

    const maxRounds = shopeeList.length + aliList.length + gPool.length + 10;
    let guard = 0;
    while (guard < maxRounds) {
      guard += 1;
      let progressed = false;
      for (let q = 0; q < 3; q += 1) {
        while (idx[q] < queues[q].length) {
          const cand = queues[q][idx[q]++];
          const key = String(cand.canonical_key || `${cand.store}|${cand.title}|${cand.best_price}`);
          if (!seenKeys.has(key)) {
            seenKeys.add(key);
            out.push(cand);
            progressed = true;
            break;
          }
        }
      }
      if (!progressed) break;
    }
    return out;
  }

  // DOM References
  const couponsStripSec = document.getElementById("lp-coupons-strip");
  const couponsRailEl = document.getElementById("lp-coupons-rail");
  const couponsCountEl = document.getElementById("lp-coupons-count");
  const tabsWrap = document.getElementById("lp-store-tabs");
  const nicheWrap = document.getElementById("lp-niche-chips");
  const sortWrap = document.getElementById("lp-sort-pills");
  const quickChipsWrap = document.getElementById("lp-quick-chips");
  const searchForm = document.getElementById("lp-search-form");
  const searchInput = document.getElementById("lp-search-input");
  const searchClear = document.getElementById("lp-search-clear");
  const headerSearchForm = document.getElementById("lp-header-search-form");
  const headerSearchInput = document.getElementById("lp-header-search-input");
  const headerSearchClear = document.getElementById("lp-header-search-clear");
  const activeSearchBar = document.getElementById("lp-active-search");
  const activeSearchLabel = document.getElementById("lp-active-search-label");
  const clearSearchBtn = document.getElementById("lp-clear-search-btn");
  const subtitleEl = document.getElementById("lp-results-subtitle");
  const statusTextEl = document.getElementById("lp-status-text");
  const gridEl = document.getElementById("lp-deals-grid");
  const loadMoreWrap = document.getElementById("lp-load-more-wrap");
  const loadMoreBtn = document.getElementById("lp-load-more-btn");
  const heroH1 = document.getElementById("lp-hero-h1");
  const origHeroH1Html = heroH1 ? heroH1.innerHTML : "";
  const scrollTopBtn = document.getElementById("scroll-top-btn");
  const mobileMenuToggle = document.getElementById("mobile-menu-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");

  const lpState = {
    tab: "all",
    niche: "all",
    sort: "default",
    query: "",
    shown: PAGE_STEP,
    renderedCount: 0,
    pools: { all: [], shopee: [], aliexpress: [], gigantec: [] },
    paging: {
      shopee: { offset: 0, hasMore: false, total: 0 },
      aliexpress: { offset: 0, hasMore: false, total: 0 },
      gigantec: { offset: 0, hasMore: false, total: 0 },
    },
    searchResults: null,
    searchPaging: { offset: 0, hasMore: false, origin: "br", total: 0 },
    loadingSearch: false,
    loadingMore: false,
    feedSeq: 0,
  };

  let searchAbort = null;
  let feedAbort = null;

  function syncSearchInputs(val) {
    if (searchInput && searchInput.value !== val) searchInput.value = val;
    if (headerSearchInput && headerSearchInput.value !== val) headerSearchInput.value = val;
    const hasVal = Boolean(String(val || "").trim());
    searchClear?.classList.toggle("hidden", !hasVal);
    headerSearchClear?.classList.toggle("hidden", !hasVal);
  }

  // Mobile Menu Drawer
  mobileMenuToggle?.addEventListener("click", () => {
    if (!mobileDrawer) return;
    const isOpen = !mobileDrawer.hidden;
    mobileDrawer.hidden = isOpen;
    mobileMenuToggle.setAttribute("aria-expanded", String(!isOpen));
    mobileMenuToggle.classList.toggle("is-open", !isOpen);
  });

  // Render Live Promo Code Strip (strictly eligible PC Gamer BR offers + non-KaBuM coupons)
  function renderPromoStrip(promoItems) {
    if (!couponsStripSec || !couponsRailEl) return;
    if (!promoItems || !promoItems.length) {
      couponsStripSec.classList.add("hidden");
      return;
    }

    if (couponsCountEl) {
      couponsCountEl.textContent = `${promoItems.length} ${promoItems.length === 1 ? "oferta com cupom" : "ofertas com cupom"}`;
    }

    couponsRailEl.innerHTML = promoItems
      .map((entry) => {
        const safeUrl = safeHttpUrl(entry.affiliate_url, "");
        if (!safeUrl) return "";
        const priceLabel = entry.price > 0 ? ` · ${formatBRL(entry.price)}` : "";
        return `
          <article class="lp3-coupon-card" data-source="${escapeHtml(entry.source)}" data-track-store="${escapeHtml(entry.store)}" data-track-provider="${escapeHtml(entry.source)}" data-track-title="${escapeHtml(entry.title)}" data-track-price="${Number(entry.price || 0)}">
            <div class="lp3-coupon-top">
              <span class="lp3-coupon-store">${renderStoreLogo(entry.store, entry.source, "xs")}<span>${escapeHtml(entry.store)}</span></span>
              <span class="lp3-coupon-off">${escapeHtml(entry.discountText)}</span>
            </div>
            <div class="lp3-coupon-item" title="${escapeHtml(entry.title)}">${escapeHtml(entry.shortTitle)}${escapeHtml(priceLabel)}</div>
            <div class="lp3-coupon-rules">Válido neste item${entry.minSpendText ? ` · ${escapeHtml(entry.minSpendText)}` : ""} · ${escapeHtml(formatExpiry(entry.expiresAt))}</div>
            <div class="lp3-coupon-foot">
              <code class="lp3-coupon-code">${escapeHtml(entry.code)}</code>
              <button type="button" class="btn btn-primary btn-sm lp3-copy-go-btn" data-copy="${escapeHtml(entry.code)}" data-url="${escapeHtml(safeUrl)}" data-track-store="${escapeHtml(entry.store)}" data-track-provider="${escapeHtml(entry.source)}" data-track-title="${escapeHtml(entry.title)}" data-track-price="${Number(entry.price || 0)}">Copiar e ir ↗</button>
            </div>
          </article>
        `;
      })
      .join("");

    couponsStripSec.classList.remove("hidden");
  }

  function buildDealCardHtml(d, idx) {
    const displayTitle = cleanDisplayTitle(d.title);
    const safeUrl = resolveOutboundUrl(d, "#ofertas");
    const targetAttrs = safeUrl !== "#ofertas" ? ' target="_blank" rel="noopener noreferrer nofollow sponsored"' : "";
    const roundedPct = Math.round(Number(d.savings_percent || 0));
    const isLocalBr = d.is_local_br !== false;
    const hotClass = roundedPct >= 25 ? " hot-drop" : "";
    const dropBadgeHtml =
      roundedPct >= 5
        ? `<span class="drop-badge${hotClass}">-${roundedPct}%</span>`
        : "";
    const firstImg = d._hdImgs[0] || null;
    const altImgsJson = d._hdImgs.length > 1 ? escapeHtml(JSON.stringify(d._hdImgs.slice(1))) : "";

    const mediaInnerHtml = firstImg
      ? `<a class="deal-stage-link" href="${escapeHtml(safeUrl)}"${targetAttrs}>
           <img class="deal-img lp3-deal-img" src="${escapeHtml(firstImg)}" alt="${escapeHtml(displayTitle)}" loading="${idx < 4 ? "eager" : "lazy"}" referrerpolicy="no-referrer" ${altImgsJson ? `data-alt-imgs="${altImgsJson}"` : ""} />
         </a>`
      : `<a class="deal-stage-link" href="${escapeHtml(safeUrl)}"${targetAttrs}>${renderHwFallbackInner(d)}</a>`;

    const coupon = extractDealCoupon(d);
    const pixHintText = getPixCouponHintText(d);
    const storesCount = Number(d.stores_compared || 1);
    let perkInnerHtml = "";
    if (coupon) {
      perkInnerHtml = `
        <button type="button" class="lp3-deal-coupon" data-copy="${escapeHtml(coupon.code)}" data-url="${escapeHtml(safeUrl)}" title="Copiar cupom ${escapeHtml(coupon.code)} e abrir oferta">
          <span class="lp3-deal-coupon-left">
            <strong>🎟️ ${escapeHtml(coupon.code)}</strong>
            <span>${escapeHtml(coupon.discountText)}${coupon.minSpendText ? ` · ${escapeHtml(coupon.minSpendText)}` : ""}</span>
          </span>
          <span class="lp3-deal-coupon-cta">Copiar ↗</span>
        </button>`;
    } else if (d.is_lowest_30d === true) {
      perkInnerHtml = `<span class="lowest-30d-pill">📉 Menor preço 30d</span>`;
    } else if (storesCount >= 2) {
      perkInnerHtml = `<span class="stores-pill stores-pill-multi">🏆 Melhor entre ${storesCount} lojas</span>`;
    } else if (pixHintText) {
      perkInnerHtml = `<span class="shopee-pix-badge"><span aria-hidden="true">⚡</span><span>${escapeHtml(pixHintText)}</span></span>`;
    }
    const perkHtml = perkInnerHtml
      ? `<div class="deal-perk-slot">${perkInnerHtml}</div>`
      : `<div class="deal-perk-slot is-empty" aria-hidden="true"></div>`;

    const hasOld = d.reference_price && d.reference_price > d.best_price && roundedPct >= 5;
    const oldHtml = hasOld ? `<span class="deal-old">${formatBRL(d.reference_price)}</span>` : "";
    const directPixHtml =
      d.is_pix_price === true
        ? `<span class="pix-price-tag" title="Valor à vista no Pix informado pela loja oficial">Preço no Pix</span>`
        : "";

    const socialParts = [];
    if (d.rating) socialParts.push(`⭐ ${escapeHtml(d.rating)}`);
    if (Number(d.sales_count || 0) >= 20) socialParts.push(`${formatSales(d.sales_count)} vend.`);
    const socialHtml = socialParts.length ? `<span class="lp3-social">${socialParts.join(" · ")}</span>` : "";

    const officialBadge = isVerifiedOfficialStore(d)
      ? `<span class="official-store-tag">✓ Oficial</span>`
      : "";
    const brLabel = d.source === "aliexpress" ? "Estoque BR" : "Sem taxa";
    const originBadgeHtml = isLocalBr
      ? `<span class="origin-badge br">${BR_FLAG_SVG}<span>${brLabel}</span></span>`
      : `<span class="origin-badge intl" title="Envio internacional — sujeito a impostos de importação"><span>🌐 Envio Internacional</span></span>`;

    return `
      <article class="deal-card lp3-card" data-source="${escapeHtml(d.source)}" data-niche="${escapeHtml(d.niche || "")}" data-is-local-br="${isLocalBr ? "1" : "0"}" data-track-store="${escapeHtml(d.store)}" data-track-provider="${escapeHtml(d.source)}" data-track-title="${escapeHtml(displayTitle)}" data-track-price="${Number(d.best_price || 0)}" style="--stagger:${Math.min(idx, 7) * 28}ms">
        <div class="deal-media${firstImg ? "" : " is-hw-fallback"}">
          <div class="deal-stage">
            <div class="media-overlay-top">
              ${dropBadgeHtml}
              ${originBadgeHtml}
            </div>
            ${mediaInnerHtml}
          </div>
        </div>
        <div class="deal-body">
          <div class="deal-body-main">
            <div class="lp3-store-line">
              <span class="deal-store-wrap">
                ${renderStoreLogo(d.store, d.source, "xs")}
                <span class="deal-store-name">${escapeHtml(d.store)}</span>
              </span>
              ${officialBadge}
            </div>
            <h3 class="deal-title" title="${escapeHtml(displayTitle)}">
              <a href="${escapeHtml(safeUrl)}"${targetAttrs}>${escapeHtml(displayTitle)}</a>
            </h3>
            ${socialHtml}
            ${perkHtml}
          </div>
          <div class="lp3-card-foot">
            <div class="lp3-price-col">
              ${oldHtml}
              <div class="price-now-row">
                <div class="deal-now">${formatBRL(d.best_price)}</div>
                ${directPixHtml}
              </div>
            </div>
            <a class="btn lp3-cta-lime deal-cta" href="${escapeHtml(safeUrl)}"${targetAttrs}>Ver oferta ↗</a>
          </div>
        </div>
      </article>
    `;
  }

  function bindCardImages() {
    gridEl?.querySelectorAll("img.lp3-deal-img:not([data-bound])").forEach((img) => {
      img.dataset.bound = "1";
      let altImgs = [];
      try {
        const parsed = img.dataset.altImgs ? JSON.parse(img.dataset.altImgs) : [];
        if (Array.isArray(parsed)) altImgs = parsed;
      } catch (_err) {
        altImgs = [];
      }
      let altCursor = 0;
      const triedUrls = new Set([img.currentSrc || img.getAttribute("src") || ""]);

      const swapOrFallback = () => {
        if (img.dataset.fbApplied === "1") return;
        while (altCursor < altImgs.length) {
          const next = altImgs[altCursor++];
          const safeNext = safeHttpUrl(next, null);
          if (safeNext && !isBlockedOrPlaceholderImgUrl(safeNext) && !triedUrls.has(safeNext)) {
            triedUrls.add(safeNext);
            img.src = safeNext;
            return;
          }
        }
        img.dataset.fbApplied = "1";
        const media = img.closest(".deal-media");
        const link = img.closest(".deal-stage-link");
        const card = img.closest(".deal-card");
        if (media) media.classList.add("is-hw-fallback");
        if (link) {
          link.innerHTML = renderHwFallbackInner({
            title: card?.dataset?.trackTitle || "",
            store: card?.dataset?.trackStore || "Loja Oficial BR",
            niche: card?.dataset?.niche || "",
            is_local_br: card?.dataset?.isLocalBr !== "0",
          });
        }
      };

      img.addEventListener("error", swapOrFallback);
      img.addEventListener("load", () => {
        if (img.dataset.fbApplied === "1") return;
        if (img.naturalWidth < 110 || img.naturalHeight < 110) {
          swapOrFallback();
        }
      });
      if (img.complete && (img.naturalWidth === 0 || img.naturalWidth < 110 || img.naturalHeight < 110)) {
        swapOrFallback();
      }
    });
  }

  function getActiveList() {
    let list;
    if (lpState.searchResults !== null) {
      list =
        lpState.tab === "all"
          ? [...lpState.searchResults]
          : lpState.searchResults.filter((d) => d._storeBucket === lpState.tab);
      if (lpState.sort === "discount") {
        list.sort((a, b) => Number(b.savings_percent || 0) - Number(a.savings_percent || 0));
      } else if (lpState.sort === "price_asc") {
        list.sort((a, b) => Number(a.best_price || 0) - Number(b.best_price || 0));
      }
    } else {
      list = [...(lpState.pools[lpState.tab] || [])];
    }
    return list;
  }

  const TAB_ALIAS_MAP = {
    all: "all",
    oficiais: "shopee",
    "estoque-br": "aliexpress",
    "hardware-br": "gigantec",
    shopee: "shopee",
    aliexpress: "aliexpress",
    gigantec: "gigantec",
  };

  function resolveTabKey(raw) {
    return TAB_ALIAS_MAP[String(raw || "").trim().toLowerCase()] || "all";
  }

  function getActiveServerBuckets() {
    if (lpState.tab === "all") return ["shopee", "aliexpress", "gigantec"];
    return [lpState.tab];
  }

  function hasServerMoreForActiveView() {
    if (lpState.searchResults !== null) {
      return Boolean(lpState.searchPaging.hasMore && lpState.searchPaging.offset < MAX_SERVER_OFFSET);
    }
    return getActiveServerBuckets().some(
      (b) => Boolean(lpState.paging[b]?.hasMore) && Number(lpState.paging[b]?.offset || 0) < MAX_SERVER_OFFSET
    );
  }

  function updateLoadMoreControls(list, visibleCount) {
    const tabLabels = {
      all: "3 lojas verificadas · Estoque BR",
      shopee: "Lojas Oficiais BR · Sem taxa",
      aliexpress: "Estoque BR + Cupons ativos",
      gigantec: "Hardware Nacional · Garantia BR",
    };
    const nicheSuffix =
      lpState.niche !== "all" && LP_NICHE_LABELS[lpState.niche]
        ? ` · ${LP_NICHE_LABELS[lpState.niche]}`
        : "";
    const serverMore = hasServerMoreForActiveView();

    if (subtitleEl && list.length > 0) {
      const countText = serverMore ? `${list.length}+` : `${list.length}`;
      subtitleEl.textContent = lpState.query
        ? `${countText} ${list.length === 1 ? "oferta encontrada" : "ofertas encontradas"} para "${lpState.query}"`
        : `${countText} ofertas verificadas${nicheSuffix} · ${tabLabels[lpState.tab] || "Estoque BR"}`;
    }

    if (loadMoreWrap && loadMoreBtn) {
      const bufferedRemaining = Math.max(0, list.length - visibleCount);
      if (lpState.loadingMore) {
        loadMoreBtn.disabled = true;
        loadMoreBtn.textContent = "Carregando mais ofertas...";
        loadMoreWrap.classList.remove("hidden");
      } else if (bufferedRemaining > 0 || serverMore) {
        loadMoreBtn.disabled = false;
        loadMoreBtn.textContent = serverMore
          ? `Carregar mais ofertas (+${PAGE_STEP})`
          : `Carregar mais (+${Math.min(PAGE_STEP, bufferedRemaining)} • restam ${bufferedRemaining})`;
        loadMoreWrap.classList.remove("hidden");
      } else {
        loadMoreWrap.classList.add("hidden");
      }
    }
  }

  function renderGrid({ append = false } = {}) {
    if (!gridEl) return;

    tabsWrap?.querySelectorAll("[data-lp-tab]").forEach((btn) => {
      const active = resolveTabKey(btn.dataset.lpTab) === lpState.tab;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    nicheWrap?.querySelectorAll("[data-lp-niche]").forEach((btn) => {
      const active = String(btn.dataset.lpNiche || "all") === lpState.niche;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    sortWrap?.querySelectorAll("[data-lp-sort]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.lpSort === lpState.sort);
    });

    const list = getActiveList();
    const hasIntl = list.some((d) => d.is_local_br === false);
    const hasBr = list.some((d) => d.is_local_br !== false);

    if (lpState.query) {
      activeSearchBar?.classList.remove("hidden");
      if (activeSearchLabel) {
        activeSearchLabel.textContent = !hasIntl
          ? `Resultados em Estoque BR para "${lpState.query}"`
          : hasBr
          ? `Resultados em Estoque BR + Envio Internacional para "${lpState.query}"`
          : `Resultados com Envio Internacional para "${lpState.query}"`;
      }
    } else {
      activeSearchBar?.classList.add("hidden");
    }

    if (!list.length) {
      lpState.renderedCount = 0;
      if (subtitleEl) {
        subtitleEl.textContent = lpState.query
          ? `Nenhum item em Estoque BR encontrado para "${lpState.query}".`
          : "Nenhuma oferta encontrada neste filtro agora.";
      }
      gridEl.innerHTML = `
        <div class="empty-state lp3-empty">
          <p>${escapeHtml(lpState.query ? `Sem resultados para "${lpState.query}" nesta aba.` : "Nenhuma oferta disponível neste filtro agora.")}</p>
          <p class="empty-hint">Tente um termo mais curto (ex: Monitor 144Hz, SSD 1TB, Ryzen, Teclado, Fifine) ou troque para <strong>Melhores Hoje (3 Lojas)</strong>.</p>
          <div style="margin-top:12px;">
            <button type="button" class="btn btn-primary btn-sm" data-lp-reset="1">Ver todas as ofertas BR</button>
          </div>
        </div>
      `;
      loadMoreWrap?.classList.add("hidden");
      return;
    }

    const visible = list.slice(0, lpState.shown);
    const canAppend =
      append &&
      lpState.renderedCount > 0 &&
      gridEl.children.length === lpState.renderedCount &&
      visible.length >= lpState.renderedCount;

    if (canAppend) {
      if (visible.length > lpState.renderedCount) {
        const delta = visible.slice(lpState.renderedCount);
        const appendHtml = delta.map((item, i) => buildDealCardHtml(item, i)).join("");
        gridEl.insertAdjacentHTML("beforeend", appendHtml);
        lpState.renderedCount = visible.length;
        bindCardImages();
      }
      updateLoadMoreControls(list, lpState.renderedCount);
      return;
    }

    gridEl.innerHTML = visible.map((item, idx) => buildDealCardHtml(item, idx)).join("");
    lpState.renderedCount = visible.length;
    bindCardImages();
    updateLoadMoreControls(list, visible.length);
  }

  async function runSearch(rawQuery) {
    const q = String(rawQuery || "").trim().slice(0, 160);
    lpState.query = q;
    lpState.shown = PAGE_STEP;
    lpState.renderedCount = 0;
    lpState.searchPaging = { offset: 0, hasMore: false, origin: "br", total: 0 };
    syncSearchInputs(q);

    if (q.length < 2) {
      lpState.searchResults = null;
      document.body.classList.remove("is-deeplink-q");
      if (heroH1 && origHeroH1Html) {
        heroH1.innerHTML = origHeroH1Html;
      }
      renderGrid();
      return;
    }

    searchAbort?.abort();
    searchAbort = new AbortController();
    lpState.loadingSearch = true;
    sendTrackEvent("search", { query: q });

    if (subtitleEl) subtitleEl.textContent = `Comparando "${q}" nas 3 lojas BR...`;
    if (gridEl) {
      gridEl.innerHTML = `<div class="lp3-skel"></div><div class="lp3-skel"></div><div class="lp3-skel"></div><div class="lp3-skel"></div>`;
    }
    loadMoreWrap?.classList.add("hidden");

    try {
      const data = await apiFetchJson(
        `/api/compare?q=${encodeURIComponent(q)}&origin=br&limit=36&offset=0`,
        searchAbort.signal
      );
      let rawProducts = Array.isArray(data?.products) ? data.products : [];
      let clean = rawProducts
        .map((p) => sanitizeAndReproject(p, { allowSearchNoise: true, requireLocalBr: true }))
        .filter(Boolean);
      let searchOrigin = "br";
      let searchOffset = rawProducts.length;
      let searchHasMore = Boolean(data?.has_more) && rawProducts.length > 0;
      let searchTotal = Number(data?.total_products || rawProducts.length);

      if (clean.length < 4) {
        const dataAll = await apiFetchJson(
          `/api/compare?q=${encodeURIComponent(q)}&origin=all&limit=24&offset=0`,
          searchAbort.signal
        );
        const rawAll = Array.isArray(dataAll?.products) ? dataAll.products : [];
        const extra = rawAll
          .map((p) => sanitizeAndReproject(p, { allowSearchNoise: true, requireLocalBr: false }))
          .filter(Boolean);
        const seen = new Set(clean.map((c) => `${c.store}|${c.title}`));
        extra.forEach((e) => {
          const k = `${e.store}|${e.title}`;
          if (!seen.has(k)) {
            seen.add(k);
            clean.push(e);
          }
        });
        searchOrigin = "all";
        searchOffset = rawAll.length;
        searchHasMore = Boolean(dataAll?.has_more) && rawAll.length > 0;
        searchTotal = Number(dataAll?.total_products || rawAll.length);
      }

      // Prioritize BR items first, then items with valid HD photos, then lowest price
      clean.sort((a, b) => {
        const brDiff = (b.is_local_br !== false ? 1 : 0) - (a.is_local_br !== false ? 1 : 0);
        if (brDiff !== 0) return brDiff;
        const imgDiff = (b._hdImgs.length > 0 ? 1 : 0) - (a._hdImgs.length > 0 ? 1 : 0);
        if (imgDiff !== 0) return imgDiff;
        return Number(a.best_price || 0) - Number(b.best_price || 0);
      });

      lpState.searchResults = clean;
      lpState.searchPaging = {
        offset: searchOffset,
        hasMore: searchHasMore,
        origin: searchOrigin,
        total: searchTotal,
      };
      lpState.loadingSearch = false;
      renderGrid();
    } catch (err) {
      if (err && err.name === "AbortError") return;
      lpState.loadingSearch = false;
      lpState.searchResults = [];
      lpState.searchPaging = { offset: 0, hasMore: false, origin: "br", total: 0 };
      renderGrid();
    }
  }

  function buildStoreFeedPath(bucket, offset) {
    const qs = new URLSearchParams({
      category: "pc",
      origin: "br",
      sort: lpState.sort,
      limit: String(BATCH_LIMIT),
      offset: String(offset),
    });
    if (lpState.niche !== "all") {
      qs.set("niche", lpState.niche);
    }
    if (bucket === "shopee") {
      qs.set("provider", "shopee");
      qs.set("min_price", "95");
    } else if (bucket === "aliexpress") {
      qs.set("provider", "aliexpress");
      qs.set("min_price", "85");
    } else {
      qs.set("provider", "awin");
      qs.set("store", "Gigantec");
      qs.set("min_price", "100");
    }
    return `/api/deals?${qs.toString()}`;
  }

  function scoreBucketItem(bucket, item) {
    if (bucket === "shopee") return scoreShopee(item);
    if (bucket === "aliexpress") return scoreAliBr(item);
    return scoreGigantec(item);
  }

  function mergeBucketDeals(bucket, rawDeals, { reset = false } = {}) {
    const existing = reset ? [] : lpState.pools[bucket] || [];
    const seen = new Set(
      existing.map((d) => String(d.canonical_key || `${d.store}|${d.title}|${d.best_price}`))
    );
    const additions = [];
    for (const raw of rawDeals) {
      const clean = sanitizeAndReproject(raw);
      if (!clean || clean._storeBucket !== bucket) continue;
      const key = String(clean.canonical_key || `${clean.store}|${clean.title}|${clean.best_price}`);
      if (seen.has(key)) continue;
      seen.add(key);
      additions.push(clean);
    }
    if (lpState.sort === "default") {
      additions.sort((a, b) => scoreBucketItem(bucket, b) - scoreBucketItem(bucket, a));
    } else if (lpState.sort === "discount") {
      additions.sort((a, b) => Number(b.savings_percent || 0) - Number(a.savings_percent || 0));
    } else if (lpState.sort === "price_asc") {
      additions.sort((a, b) => Number(a.best_price || 0) - Number(b.best_price || 0));
    }
    lpState.pools[bucket] = reset ? additions : [...existing, ...additions];
    return additions;
  }

  function rebuildCombinedPool() {
    let combined = interleaveThreeStores(
      lpState.pools.shopee,
      lpState.pools.aliexpress,
      lpState.pools.gigantec
    );
    if (lpState.sort === "discount") {
      combined.sort((a, b) => Number(b.savings_percent || 0) - Number(a.savings_percent || 0));
    } else if (lpState.sort === "price_asc") {
      combined.sort((a, b) => Number(a.best_price || 0) - Number(b.best_price || 0));
    }
    lpState.pools.all = combined;
  }

  function appendToCombinedPool(shopeeAdd, aliAdd, gigAdd) {
    const existing = lpState.pools.all || [];
    const seenKeys = new Set(
      existing.map((d) => String(d.canonical_key || `${d.store}|${d.title}|${d.best_price}`))
    );
    let delta = interleaveThreeStores(shopeeAdd || [], aliAdd || [], gigAdd || []).filter((d) => {
      const key = String(d.canonical_key || `${d.store}|${d.title}|${d.best_price}`);
      if (seenKeys.has(key)) return false;
      seenKeys.add(key);
      return true;
    });
    if (lpState.sort === "discount") {
      delta.sort((a, b) => Number(b.savings_percent || 0) - Number(a.savings_percent || 0));
    } else if (lpState.sort === "price_asc") {
      delta.sort((a, b) => Number(a.best_price || 0) - Number(b.best_price || 0));
    }
    if (delta.length) {
      lpState.pools.all = [...existing, ...delta];
    }
  }

  async function fetchBucketPage(bucket, offset, signal) {
    const data = await apiFetchJson(buildStoreFeedPath(bucket, offset), signal);
    const rawDeals = Array.isArray(data?.deals) ? data.deals : [];
    const nextOffset = offset + rawDeals.length;
    const total = Number(data?.total || nextOffset);
    const hasMore = Boolean(data?.has_more) && rawDeals.length > 0 && nextOffset < MAX_SERVER_OFFSET;
    return { rawDeals, nextOffset, total, hasMore };
  }

  async function loadFeeds({ includePromoStrip = false } = {}) {
    feedAbort?.abort();
    feedAbort = new AbortController();
    const signal = feedAbort.signal;
    const mySeq = ++lpState.feedSeq;

    lpState.shown = PAGE_STEP;
    lpState.renderedCount = 0;
    lpState.loadingMore = false;
    lpState.pools = { all: [], shopee: [], aliexpress: [], gigantec: [] };
    lpState.paging = {
      shopee: { offset: 0, hasMore: false, total: 0 },
      aliexpress: { offset: 0, hasMore: false, total: 0 },
      gigantec: { offset: 0, hasMore: false, total: 0 },
    };

    if (!lpState.query) {
      if (subtitleEl) {
        const nicheLabel = lpState.niche !== "all" ? LP_NICHE_LABELS[lpState.niche] : "PC Gamer BR";
        subtitleEl.textContent = `Carregando ofertas verificadas de ${nicheLabel}...`;
      }
      if (gridEl) {
        gridEl.innerHTML = `<div class="lp3-skel"></div><div class="lp3-skel"></div><div class="lp3-skel"></div><div class="lp3-skel"></div><div class="lp3-skel"></div><div class="lp3-skel"></div>`;
      }
      loadMoreWrap?.classList.add("hidden");
    }

    try {
      const reqs = [
        fetchBucketPage("shopee", 0, signal),
        fetchBucketPage("aliexpress", 0, signal),
        fetchBucketPage("gigantec", 0, signal),
      ];
      if (includePromoStrip) {
        reqs.push(
          apiFetchJson("/api/deals?category=pc&provider=aliexpress&origin=br&coupon_only=true&limit=24", signal),
          apiFetchJson("/api/coupons", signal)
        );
      }

      const settled = await Promise.allSettled(reqs);
      if (mySeq !== lpState.feedSeq) return;

      const [shopeeRes, aliRes, gigRes, aliPromoResp, couponsResp] = settled;
      const buckets = [
        ["shopee", shopeeRes],
        ["aliexpress", aliRes],
        ["gigantec", gigRes],
      ];

      let aliRawForPromo = [];
      for (const [bName, res] of buckets) {
        if (res.status === "fulfilled" && res.value) {
          if (bName === "aliexpress") aliRawForPromo = res.value.rawDeals;
          mergeBucketDeals(bName, res.value.rawDeals, { reset: true });
          lpState.paging[bName] = {
            offset: res.value.nextOffset,
            hasMore: res.value.hasMore,
            total: res.value.total,
          };
        }
      }

      rebuildCombinedPool();

      const totalKnown =
        Number(lpState.paging.shopee.total || lpState.pools.shopee.length) +
        Number(lpState.paging.aliexpress.total || lpState.pools.aliexpress.length) +
        Number(lpState.paging.gigantec.total || lpState.pools.gigantec.length);
      if (includePromoStrip && statusTextEl && totalKnown > 0) {
        statusTextEl.textContent = `${totalKnown.toLocaleString("pt-BR")} drops BR`;
      }

      if (includePromoStrip) {
        // Build clean Live PC Gamer Promo Code Strip (strictly non-KaBuM, non-noise!)
        const promoEntries = [];
        const seenPromoKeys = new Set();

        // 1) Future-proof non-KaBuM coupons from /api/coupons
        if (couponsResp && couponsResp.status === "fulfilled" && Array.isArray(couponsResp.value?.coupons)) {
          couponsResp.value.coupons.forEach((c) => {
            if (!c?.code || isKabumText(c.store) || isKabumText(c.title) || isKabumUrl(c.affiliate_url)) return;
            const safeUrl = safeHttpUrl(c.affiliate_url, null);
            if (!safeUrl) return;
            const st = normalizeText(c.store);
            if (!st.includes("gigantec") && !st.includes("shopee") && !st.includes("aliexpress")) return;
            const key = `${c.code}|${c.store}`;
            if (seenPromoKeys.has(key)) return;
            seenPromoKeys.add(key);
            const cleanTitle = cleanDisplayTitle(c.title || `Cupom ${c.code}`);
            promoEntries.push({
              code: String(c.code).trim(),
              store: c.store,
              source: String(c.source || "awin").toLowerCase(),
              title: cleanTitle,
              shortTitle: cleanTitle.slice(0, 48),
              discountText: "CUPOM ATIVO",
              minSpendText: "",
              expiresAt: c.expires_at || "",
              affiliate_url: safeUrl,
              price: 0,
            });
          });
        }

        // 2) Live PC Gamer AliExpress Estoque BR offers with verified promo codes
        const aliPromoDeals =
          aliPromoResp && aliPromoResp.status === "fulfilled" && Array.isArray(aliPromoResp.value?.deals)
            ? aliPromoResp.value.deals
            : [];
        const promoDealsPool = [...aliPromoDeals, ...aliRawForPromo];
        promoDealsPool.forEach((raw) => {
          const clean = sanitizeAndReproject(raw);
          if (!clean || clean._storeBucket !== "aliexpress") return;
          const coup = extractDealCoupon(clean);
          if (!coup || !coup.code) return;
          const key = `${coup.code}|${clean.canonical_key || clean.title}`;
          if (seenPromoKeys.has(key)) return;
          seenPromoKeys.add(key);
          const shortTitle = String(clean.title || "")
            .replace(/^\[.*?\]\s*/g, "")
            .slice(0, 44)
            .trim();
          promoEntries.push({
            code: coup.code,
            store: clean.store || "AliExpress BR",
            source: "aliexpress",
            title: clean.title,
            shortTitle: shortTitle.length < String(clean.title || "").length ? `${shortTitle}…` : shortTitle,
            discountText: coup.discountText,
            minSpendText: coup.minSpendText,
            expiresAt: coup.expiresAt,
            affiliate_url: resolveOutboundUrl(clean, clean.affiliate_url),
            price: Number(clean.best_price || 0),
          });
        });

        renderPromoStrip(promoEntries.slice(0, 5));
      }

      if (!lpState.query) {
        renderGrid();
      }
    } catch (err) {
      if (err && err.name === "AbortError") return;
      if (subtitleEl) subtitleEl.textContent = "Não foi possível carregar as ofertas agora.";
      if (gridEl) {
        gridEl.innerHTML = `<div class="empty-state lp3-empty"><p>Erro temporário ao conectar no radar. Recarregue a página em alguns segundos.</p></div>`;
      }
    }
  }

  async function fetchMoreFromServer() {
    if (lpState.loadingMore || !hasServerMoreForActiveView()) return;
    lpState.loadingMore = true;
    updateLoadMoreControls(getActiveList(), lpState.renderedCount);

    try {
      if (lpState.searchResults !== null) {
        const sp = lpState.searchPaging;
        const data = await apiFetchJson(
          `/api/compare?q=${encodeURIComponent(lpState.query)}&origin=${encodeURIComponent(sp.origin)}&limit=36&offset=${sp.offset}`
        );
        const rawProducts = Array.isArray(data?.products) ? data.products : [];
        const extra = rawProducts
          .map((p) =>
            sanitizeAndReproject(p, {
              allowSearchNoise: true,
              requireLocalBr: sp.origin === "br",
            })
          )
          .filter(Boolean);
        const seen = new Set(lpState.searchResults.map((c) => `${c.store}|${c.title}|${c.best_price}`));
        extra.forEach((e) => {
          const k = `${e.store}|${e.title}|${e.best_price}`;
          if (!seen.has(k)) {
            seen.add(k);
            lpState.searchResults.push(e);
          }
        });
        sp.offset += rawProducts.length;
        sp.hasMore = Boolean(data?.has_more) && rawProducts.length > 0 && sp.offset < MAX_SERVER_OFFSET;
      } else {
        const mySeq = lpState.feedSeq;
        const targetBuckets = getActiveServerBuckets().filter(
          (b) => lpState.paging[b]?.hasMore && lpState.paging[b].offset < MAX_SERVER_OFFSET
        );
        if (targetBuckets.length) {
          const results = await Promise.allSettled(
            targetBuckets.map((b) => fetchBucketPage(b, lpState.paging[b].offset))
          );
          if (mySeq !== lpState.feedSeq) return;
          const addedByBucket = { shopee: [], aliexpress: [], gigantec: [] };
          targetBuckets.forEach((b, idx) => {
            const res = results[idx];
            if (res.status === "fulfilled" && res.value) {
              addedByBucket[b] = mergeBucketDeals(b, res.value.rawDeals, { reset: false });
              lpState.paging[b] = {
                offset: res.value.nextOffset,
                hasMore: res.value.hasMore,
                total: res.value.total,
              };
            } else {
              lpState.paging[b].hasMore = false;
            }
          });
          appendToCombinedPool(addedByBucket.shopee, addedByBucket.aliexpress, addedByBucket.gigantec);
        }
      }
    } catch (_err) {
      // Keep already-loaded cards visible cleanly on network hiccup
    } finally {
      lpState.loadingMore = false;
      renderGrid({ append: true });
    }
  }

  // Event Wiring
  tabsWrap?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-lp-tab]");
    if (!btn) return;
    lpState.tab = resolveTabKey(btn.dataset.lpTab);
    lpState.shown = PAGE_STEP;
    renderGrid();
  });

  nicheWrap?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-lp-niche]");
    if (!btn) return;
    const rawNiche = String(btn.dataset.lpNiche || "all").trim().toLowerCase();
    const nextNiche = VALID_LP_NICHES.has(rawNiche) ? rawNiche : "all";
    if (nextNiche === lpState.niche && !lpState.query) return;
    lpState.niche = nextNiche;
    if (lpState.query) {
      lpState.query = "";
      lpState.searchResults = null;
      syncSearchInputs("");
      document.body.classList.remove("is-deeplink-q");
      if (heroH1 && origHeroH1Html) heroH1.innerHTML = origHeroH1Html;
    }
    loadFeeds({ includePromoStrip: false });
  });

  sortWrap?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-lp-sort]");
    if (!btn) return;
    const nextSort = ["default", "discount", "price_asc"].includes(btn.dataset.lpSort)
      ? btn.dataset.lpSort
      : "default";
    if (nextSort === lpState.sort) return;
    lpState.sort = nextSort;
    if (lpState.searchResults !== null) {
      renderGrid();
    } else {
      loadFeeds({ includePromoStrip: false });
    }
  });

  quickChipsWrap?.addEventListener("click", (e) => {
    const chip = e.target.closest("[data-lp-query]");
    if (!chip) return;
    runSearch(chip.dataset.lpQuery || "");
  });

  [searchInput, headerSearchInput].forEach((inp) => {
    inp?.addEventListener("input", () => syncSearchInputs(inp.value));
  });

  [searchClear, headerSearchClear, clearSearchBtn].forEach((btn) => {
    btn?.addEventListener("click", () => runSearch(""));
  });

  searchForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    runSearch(searchInput?.value || "");
  });

  headerSearchForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    runSearch(headerSearchInput?.value || "");
  });

  loadMoreBtn?.addEventListener("click", async () => {
    if (lpState.loadingMore) return;
    const list = getActiveList();
    lpState.shown += PAGE_STEP;
    if (list.length >= lpState.shown) {
      renderGrid({ append: true });
      // Proactively prefetch next server page when buffer gets low
      if (list.length - lpState.shown < PAGE_STEP && hasServerMoreForActiveView()) {
        fetchMoreFromServer();
      }
      return;
    }
    if (hasServerMoreForActiveView()) {
      await fetchMoreFromServer();
    } else {
      renderGrid({ append: true });
    }
  });

  // 1-Click Coupon Copy + Affiliate Cookie Drop + Google Ads Conversion (Top Strip & Card Pills)
  function handleCopyAndGo(btn) {
    const code = btn.dataset.copy || "";
    const meta = extractTrackMeta(btn);
    const safeUrl = safeHttpUrl(btn.dataset.url, null);
    const openOffer = () => {
      if (safeUrl) {
        trackOutboundConversion(meta);
        window.open(safeUrl, "_blank", "noopener,noreferrer");
      }
    };
    if (code) {
      sendTrackEvent("coupon_copy", { ...meta, coupon_code: code });
      const msg = `✓ Cupom ${code} copiado! Cole no checkout da loja que abriu.`;
      if (syncExecCopy(code)) {
        showCopyFeedback(code, msg, btn, true);
        openOffer();
        return;
      }
      copyText(code, msg, btn).finally(openOffer);
      return;
    }
    openOffer();
  }

  couponsRailEl?.addEventListener("click", (e) => {
    const btn = e.target.closest(".lp3-copy-go-btn");
    if (!btn) return;
    e.preventDefault();
    handleCopyAndGo(btn);
  });

  gridEl?.addEventListener("click", (e) => {
    const resetBtn = e.target.closest("[data-lp-reset]");
    if (resetBtn) {
      const needReload = lpState.niche !== "all";
      lpState.tab = "all";
      lpState.niche = "all";
      if (needReload) {
        lpState.query = "";
        lpState.searchResults = null;
        syncSearchInputs("");
        document.body.classList.remove("is-deeplink-q");
        if (heroH1 && origHeroH1Html) heroH1.innerHTML = origHeroH1Html;
        loadFeeds({ includePromoStrip: false });
      } else {
        runSearch("");
      }
      return;
    }
    const couponBtn = e.target.closest(".lp3-deal-coupon");
    if (couponBtn) {
      e.preventDefault();
      e.stopPropagation();
      handleCopyAndGo(couponBtn);
      return;
    }
    const outLink = e.target.closest('a[target="_blank"]');
    if (outLink && safeHttpUrl(outLink.getAttribute("href"), null)) {
      trackOutboundConversion(extractTrackMeta(outLink));
    }
  });

  // Retention clicks (Telegram & Extension)
  document.addEventListener("click", (e) => {
    const extBtn = e.target.closest?.("[data-track-ext]");
    if (extBtn) {
      const kind = String(extBtn.dataset.trackExt || "").toLowerCase();
      if (kind === "firefox" || kind === "edge") {
        sendTrackEvent("outbound_click", {
          store: kind === "firefox" ? "Mozilla Firefox Add-ons" : "Microsoft Edge Add-ons",
          provider: `extension_${kind}`,
          title: `Extensão DesconDrop - ${kind}`,
        });
        trackRetentionConversion(`extension_${kind}`);
      }
      return;
    }
    const tgLink = e.target.closest?.('a[href*="t.me/descondrop"]');
    if (tgLink) {
      trackRetentionConversion("telegram");
    }
  });

  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTopBtn) return;
      scrollTopBtn.classList.toggle("hidden", window.scrollY < 620);
    },
    { passive: true }
  );
  scrollTopBtn?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  });

  // Read initial URL params (?tab=, ?niche= and ?q=) WITHOUT modifying window.location (preserves 100% gclid/gbraid/wbraid/utm)
  const qs = new URLSearchParams(window.location.search);
  const initTab = resolveTabKey(qs.get("tab"));
  if (initTab !== "all") {
    lpState.tab = initTab;
  }
  const initNiche = String(qs.get("niche") || "").trim().toLowerCase();
  if (initNiche && VALID_LP_NICHES.has(initNiche)) {
    lpState.niche = initNiche;
  }
  const initQ = String(qs.get("q") || "").trim().slice(0, 160);
  if (initQ.length >= 2) {
    lpState.query = initQ;
    syncSearchInputs(initQ);
    document.body.classList.add("is-deeplink-q");
    if (heroH1) {
      heroH1.textContent = `Ofertas de "${initQ.slice(0, 46)}" — Estoque BR`;
    }
  }

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register(`${assetPrefix}sw.js`, { updateViaCache: "none" }).catch(() => {});
    });
  }

  sendTrackEvent("pageview");
  loadFeeds({ includePromoStrip: true });
  if (initQ.length >= 2) {
    runSearch(initQ);
  }
})();
