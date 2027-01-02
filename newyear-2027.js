/* ==========================================================================
   DesconDrop — Self-Expiring Cinematic New Year 2027 Show (7 Days: Jan 1 – Jan 8, 2027)
   Fullscreen dark translucent backdrop + giant multi-wave fireworks + centered
   "FELIZ 2027" reveal, auto-exits cleanly (~5.4s) & vanishes 100% on Jan 9.
   Isolated, zero-dependency, CSP-safe ('self'), 0 CLS.
   Preview anytime with ?ny2027=1 · Force off with ?ny2027=0
   ========================================================================== */
(function () {
  "use strict";

  try {
    var START_MS = Date.parse("2027-01-01T00:00:00-03:00");
    var END_MS = Date.parse("2027-01-08T23:59:59-03:00");

    var param = null;
    try {
      if (typeof URLSearchParams === "function" && window.location && window.location.search) {
        param = new URLSearchParams(window.location.search).get("ny2027");
      }
    } catch (_e) {}

    if (param === "0") return;

    var forcePreview = param === "1";
    var nowMs = Date.now();
    var inWindow = nowMs >= START_MS && nowMs <= END_MS;

    // 100% zero-footprint no-op outside the active 7-day window unless ?ny2027=1
    if (!inWindow && !forcePreview) return;

    // Guard against double-execution
    if (document.getElementById("dd-ny27-style") || window.__ddNy2027Active) return;
    window.__ddNy2027Active = true;

    var SEEN_STORAGE_KEY = "dd_ny2027_seen_v2";
    var REVEAL_DELAY_MS = 650;
    var SHOW_HOLD_MS = 4650;
    var REDUCED_HOLD_MS = 2700;
    var EXIT_FADE_MS = 720;

    var activeStageCleanup = null;

    function prefersReducedMotion() {
      try {
        return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
      } catch (_e) {
        return false;
      }
    }

    function hasSeenCelebration() {
      try {
        if (window.localStorage && window.localStorage.getItem(SEEN_STORAGE_KEY) === "1") {
          return true;
        }
      } catch (_e) {}
      try {
        if (window.sessionStorage && window.sessionStorage.getItem(SEEN_STORAGE_KEY) === "1") {
          return true;
        }
      } catch (_e) {}
      return false;
    }

    function markSeenCelebration() {
      try {
        if (window.localStorage) {
          window.localStorage.setItem(SEEN_STORAGE_KEY, "1");
        }
      } catch (_e) {}
      try {
        if (window.sessionStorage) {
          window.sessionStorage.setItem(SEEN_STORAGE_KEY, "1");
        }
      } catch (_e) {}
    }

    /* ----------------------------------------------------------------------
       1. Scoped Styles (<style id="dd-ny27-style">)
       ---------------------------------------------------------------------- */
    function injectStyles() {
      if (document.getElementById("dd-ny27-style")) return;
      var style = document.createElement("style");
      style.id = "dd-ny27-style";
      style.textContent = [
        /* Persistent 3-Day Top 2px Gold<->Lime Shimmer Hairline (0 CLS) */
        "#dd-ny27-hairline{",
        "  position:fixed;top:0;left:0;right:0;height:2px;pointer-events:none;z-index:10000;",
        "  background:linear-gradient(90deg,rgba(251,191,36,0.2) 0%,#fbbf24 18%,#fef08a 34%,#a3e635 52%,#f59e0b 72%,#fde68a 86%,rgba(163,230,53,0.2) 100%);",
        "  background-size:240% 100%;",
        "  box-shadow:0 0 14px rgba(251,191,36,0.44),0 0 8px rgba(163,230,53,0.26);",
        "  animation:ddNy27Shimmer 8s linear infinite;",
        "}",
        "@keyframes ddNy27Shimmer{",
        "  0%{background-position:0% 50%;}",
        "  100%{background-position:240% 50%;}",
        "}",

        /* Persistent 3-Day Navbar Replay Pill */
        ".dd-ny27-pill{",
        "  position:relative;display:inline-flex;align-items:center;justify-content:center;gap:5px;",
        "  flex-shrink:0;white-space:nowrap;cursor:pointer;overflow:hidden;",
        "  margin-left:-6px;padding:4px 10px;border-radius:999px;",
        "  border:1px solid rgba(251,191,36,0.48);",
        "  background:linear-gradient(135deg,rgba(251,191,36,0.16) 0%,rgba(11,17,13,0.92) 55%,rgba(163,230,53,0.14) 100%);",
        "  color:#fde68a;",
        "  font-family:var(--font-mono,'JetBrains Mono',ui-monospace,monospace);",
        "  font-size:0.72rem;font-weight:800;line-height:1.15;letter-spacing:0.02em;",
        "  box-shadow:0 0 0 1px rgba(253,230,138,0.08) inset,0 4px 14px rgba(0,0,0,0.34),0 0 16px rgba(251,191,36,0.16);",
        "  transition:transform 0.16s cubic-bezier(0.16,1,0.3,1),border-color 0.18s ease,box-shadow 0.18s ease,color 0.18s ease,background 0.18s ease;",
        "}",
        ".dd-ny27-pill::after{",
        "  content:'';position:absolute;top:-20%;left:-110%;width:55%;height:140%;pointer-events:none;",
        "  background:linear-gradient(105deg,transparent,rgba(253,230,138,0.38),rgba(163,230,53,0.22),transparent);",
        "  transform:skewX(-22deg);",
        "  animation:ddNy27PillSheen 5.5s ease-in-out infinite;",
        "}",
        "@keyframes ddNy27PillSheen{",
        "  0%,72%{left:-110%;opacity:0;}",
        "  77%{opacity:1;}",
        "  94%{left:140%;opacity:0.95;}",
        "  100%{left:140%;opacity:0;}",
        "}",
        ".dd-ny27-pill:hover{",
        "  border-color:rgba(163,230,53,0.72);",
        "  color:#fef9c3;",
        "  background:linear-gradient(135deg,rgba(251,191,36,0.24) 0%,rgba(15,22,18,0.94) 52%,rgba(163,230,53,0.22) 100%);",
        "  box-shadow:0 0 0 1px rgba(163,230,53,0.16) inset,0 6px 20px rgba(0,0,0,0.44),0 0 20px rgba(251,191,36,0.26);",
        "  transform:translateY(-1px);",
        "}",
        ".dd-ny27-pill:active{transform:scale(0.95);}",
        ".dd-ny27-pill:focus-visible{outline:2px solid #fbbf24;outline-offset:2px;}",
        ".dd-ny27-pill-spark{font-size:0.74rem;line-height:1;filter:drop-shadow(0 0 6px rgba(251,191,36,0.65));}",

        /* Persistent 3-Day Subtle Hero Starlight */
        "#dd-ny27-stage-stars{",
        "  position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:0;",
        "}",
        ".dd-ny27-star{",
        "  position:absolute;border-radius:999px;pointer-events:none;opacity:0;",
        "  will-change:opacity,transform;",
        "  animation-name:ddNy27Twinkle;animation-timing-function:ease-in-out;animation-iteration-count:infinite;",
        "}",
        ".dd-ny27-star--gold{background:#fde68a;box-shadow:0 0 8px 1px rgba(251,191,36,0.75);}",
        ".dd-ny27-star--lime{background:#bef264;box-shadow:0 0 8px 1px rgba(163,230,53,0.65);}",
        ".dd-ny27-star--white{background:#fffbeb;box-shadow:0 0 7px 1px rgba(255,251,235,0.6);}",
        "@keyframes ddNy27Twinkle{",
        "  0%,100%{opacity:0.1;transform:scale(0.72);}",
        "  50%{opacity:0.65;transform:scale(1.25);}",
        "}",

        /* ==================================================================
           Fullscreen Cinematic Overlay (Telegram-inspired New Year Splash)
           ================================================================== */
        "#dd-ny27-stage{",
        "  position:fixed;inset:0;z-index:99990;overflow:hidden;",
        "  display:flex;align-items:center;justify-content:center;",
        "  background:radial-gradient(circle at 50% 45%,rgba(10,16,12,0.58) 0%,rgba(5,8,6,0.78) 58%,rgba(3,5,4,0.88) 100%);",
        "  backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);",
        "  opacity:0;transition:opacity 0.34s cubic-bezier(0.22,1,0.36,1);",
        "  cursor:pointer;user-select:none;-webkit-user-select:none;",
        "}",
        "#dd-ny27-stage.is-open{opacity:1;}",
        "#dd-ny27-stage.is-closing{",
        "  opacity:0;pointer-events:none;",
        "  transition:opacity 0.72s cubic-bezier(0.22,1,0.36,1);",
        "}",

        /* Fullscreen HiDPI Fireworks Canvas */
        "#dd-ny27-canvas{",
        "  position:absolute;inset:0;width:100%;height:100%;",
        "  pointer-events:none;z-index:1;",
        "}",

        /* Skip / Close Pill (Top Right) */
        "#dd-ny27-skip{",
        "  position:absolute;top:max(18px,env(safe-area-inset-top));right:max(18px,env(safe-area-inset-right));",
        "  z-index:4;display:inline-flex;align-items:center;gap:6px;",
        "  padding:7px 14px;border-radius:999px;cursor:pointer;",
        "  border:1px solid rgba(255,255,255,0.16);",
        "  background:rgba(9,14,11,0.68);",
        "  backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);",
        "  color:rgba(244,246,244,0.84);",
        "  font-family:var(--font-sans,'Inter',system-ui,sans-serif);",
        "  font-size:0.78rem;font-weight:600;letter-spacing:0.01em;",
        "  transition:background 0.16s ease,border-color 0.16s ease,color 0.16s ease,transform 0.14s ease;",
        "}",
        "#dd-ny27-skip:hover{",
        "  background:rgba(251,191,36,0.18);border-color:rgba(251,191,36,0.52);color:#fef9c3;",
        "}",
        "#dd-ny27-skip:active{transform:scale(0.95);}",
        "#dd-ny27-skip:focus-visible{outline:2px solid #fbbf24;outline-offset:2px;}",

        /* Centerpiece Wrapper */
        "#dd-ny27-center{",
        "  position:relative;z-index:3;pointer-events:none;",
        "  display:flex;flex-direction:column;align-items:center;justify-content:center;",
        "  text-align:center;padding:24px 20px;max-width:min(94vw,860px);",
        "  opacity:0;transform:scale(0.76) translateY(20px);",
        "  transition:opacity 0.65s cubic-bezier(0.16,1,0.3,1),transform 0.85s cubic-bezier(0.16,1,0.3,1);",
        "}",
        "#dd-ny27-stage.is-revealed #dd-ny27-center{",
        "  opacity:1;transform:scale(1) translateY(0);",
        "}",
        "#dd-ny27-stage.is-closing #dd-ny27-center{",
        "  opacity:0;transform:scale(1.06) translateY(-8px);",
        "  transition:opacity 0.55s ease,transform 0.65s cubic-bezier(0.22,1,0.36,1);",
        "}",

        /* Radiant Halo behind Centerpiece */
        ".dd-ny27-halo{",
        "  position:absolute;top:50%;left:50%;width:min(82vw,660px);height:min(82vw,420px);",
        "  transform:translate(-50%,-50%) scale(0.7);",
        "  border-radius:50%;pointer-events:none;z-index:-1;opacity:0;",
        "  background:radial-gradient(ellipse at center,rgba(251,191,36,0.28) 0%,rgba(163,230,53,0.14) 38%,rgba(56,189,248,0.06) 62%,transparent 76%);",
        "  filter:blur(26px);",
        "  transition:opacity 0.9s ease,transform 1.1s cubic-bezier(0.16,1,0.3,1);",
        "}",
        "#dd-ny27-stage.is-revealed .dd-ny27-halo{",
        "  opacity:1;transform:translate(-50%,-50%) scale(1);",
        "  animation:ddNy27HaloPulse 2.8s ease-in-out infinite;",
        "}",
        "@keyframes ddNy27HaloPulse{",
        "  0%,100%{transform:translate(-50%,-50%) scale(0.98);opacity:0.86;}",
        "  50%{transform:translate(-50%,-50%) scale(1.08);opacity:1;}",
        "}",

        /* Eyebrow Brand Pill */
        ".dd-ny27-kicker{",
        "  display:inline-flex;align-items:center;gap:8px;",
        "  padding:6px 16px;margin-bottom:16px;border-radius:999px;",
        "  border:1px solid rgba(251,191,36,0.42);",
        "  background:linear-gradient(135deg,rgba(251,191,36,0.16) 0%,rgba(11,17,13,0.78) 55%,rgba(163,230,53,0.14) 100%);",
        "  color:#fde68a;",
        "  font-family:var(--font-mono,'JetBrains Mono',ui-monospace,monospace);",
        "  font-size:clamp(0.68rem,1.5vw,0.82rem);font-weight:700;letter-spacing:0.16em;text-transform:uppercase;",
        "  box-shadow:0 0 24px rgba(251,191,36,0.2);",
        "}",

        /* Giant "FELIZ" Display Word */
        ".dd-ny27-feliz{",
        "  margin:0;line-height:1;",
        "  font-family:var(--font-display,'Space Grotesk','Inter',system-ui,sans-serif);",
        "  font-size:clamp(2.2rem,5.8vw,4.5rem);font-weight:800;text-transform:uppercase;",
        "  letter-spacing:0.38em;text-indent:0.38em;",
        "  color:#fffbeb;",
        "  text-shadow:0 0 26px rgba(251,191,36,0.58),0 6px 24px rgba(0,0,0,0.68);",
        "  transition:letter-spacing 1.05s cubic-bezier(0.16,1,0.3,1),text-indent 1.05s cubic-bezier(0.16,1,0.3,1);",
        "}",
        "#dd-ny27-stage.is-revealed .dd-ny27-feliz{",
        "  letter-spacing:0.24em;text-indent:0.24em;",
        "}",

        /* Monumental "2027" Metallic Numerals */
        ".dd-ny27-year{",
        "  margin:6px 0 14px;line-height:0.9;",
        "  font-family:var(--font-display,'Space Grotesk','Inter',system-ui,sans-serif);",
        "  font-size:clamp(5.6rem,18vw,12.8rem);font-weight:900;letter-spacing:-0.04em;",
        "  background:linear-gradient(112deg,#f59e0b 0%,#fde68a 24%,#ffffff 44%,#fbbf24 62%,#a3e635 84%,#fde68a 100%);",
        "  background-size:220% 100%;",
        "  -webkit-background-clip:text;background-clip:text;color:transparent;",
        "  filter:drop-shadow(0 0 34px rgba(251,191,36,0.52)) drop-shadow(0 0 14px rgba(163,230,53,0.32)) drop-shadow(0 14px 30px rgba(0,0,0,0.75));",
        "  animation:ddNy27YearShine 3.2s ease-in-out infinite;",
        "}",
        "@keyframes ddNy27YearShine{",
        "  0%{background-position:0% 50%;}",
        "  50%{background-position:100% 50%;}",
        "  100%{background-position:0% 50%;}",
        "}",

        /* Expanding Radiant Divider */
        ".dd-ny27-divider{",
        "  width:0;height:2px;margin:4px auto 16px;border-radius:999px;",
        "  background:linear-gradient(90deg,transparent 0%,#fbbf24 25%,#fffbeb 50%,#a3e635 75%,transparent 100%);",
        "  box-shadow:0 0 16px rgba(251,191,36,0.65),0 0 12px rgba(163,230,53,0.45);",
        "  transition:width 0.9s cubic-bezier(0.16,1,0.3,1) 0.14s;",
        "}",
        "#dd-ny27-stage.is-revealed .dd-ny27-divider{width:min(280px,58vw);}",

        /* Clean Subtitle */
        ".dd-ny27-sub{",
        "  margin:0;max-width:460px;",
        "  font-family:var(--font-sans,'Inter',system-ui,sans-serif);",
        "  font-size:clamp(0.95rem,2vw,1.18rem);font-weight:500;line-height:1.45;",
        "  color:rgba(244,246,244,0.92);",
        "  text-shadow:0 2px 14px rgba(0,0,0,0.85);",
        "}",

        /* Subtle Tap-to-Skip Hint */
        ".dd-ny27-hint{",
        "  position:absolute;left:50%;bottom:max(22px,env(safe-area-inset-bottom));",
        "  transform:translateX(-50%);z-index:4;pointer-events:none;white-space:nowrap;",
        "  font-family:var(--font-sans,'Inter',system-ui,sans-serif);",
        "  font-size:0.76rem;font-weight:500;letter-spacing:0.02em;",
        "  color:rgba(210,220,212,0.58);",
        "  text-shadow:0 2px 10px rgba(0,0,0,0.75);",
        "  opacity:0;transition:opacity 0.6s ease 0.8s;",
        "}",
        "#dd-ny27-stage.is-revealed .dd-ny27-hint{opacity:1;}",

        /* Mobile Tuning */
        "@media (max-width:640px){",
        "  .dd-ny27-pill{margin-left:-4px;padding:3px 7px;gap:3px;font-size:0.65rem;}",
        "  .dd-ny27-pill-spark{font-size:0.66rem;}",
        "  .dd-ny27-kicker{padding:5px 12px;margin-bottom:12px;letter-spacing:0.12em;}",
        "  .dd-ny27-feliz{letter-spacing:0.24em;text-indent:0.24em;}",
        "  #dd-ny27-stage.is-revealed .dd-ny27-feliz{letter-spacing:0.16em;text-indent:0.16em;}",
        "  .dd-ny27-year{font-size:clamp(4.9rem,22vw,7.4rem);margin:4px 0 12px;}",
        "  .dd-ny27-sub{font-size:0.92rem;max-width:86vw;}",
        "  #dd-ny27-skip{padding:6px 12px;font-size:0.74rem;}",
        "}",
        "@media (max-width:380px){",
        "  .dd-ny27-pill{padding:3px 6px;font-size:0.62rem;}",
        "}",

        /* Reduced Motion */
        "@media (prefers-reduced-motion:reduce){",
        "  #dd-ny27-hairline,.dd-ny27-pill::after,.dd-ny27-star,.dd-ny27-halo,.dd-ny27-year{animation:none !important;}",
        "  .dd-ny27-star{opacity:0.28 !important;}",
        "}"
      ].join("\n");

      var target = document.head || document.documentElement;
      if (target) target.appendChild(style);
    }

    /* ----------------------------------------------------------------------
       2. Persistent 3-Day Subtle Decorations (Hairline + Hero Stars + Pill)
       ---------------------------------------------------------------------- */
    function mountTopHairline() {
      if (document.getElementById("dd-ny27-hairline") || !document.body) return;
      var line = document.createElement("div");
      line.id = "dd-ny27-hairline";
      line.setAttribute("aria-hidden", "true");
      document.body.appendChild(line);
    }

    function mountHeroStarlight() {
      var stage = document.querySelector(".bento-stage");
      if (!stage || document.getElementById("dd-ny27-stage-stars")) return;

      var layer = document.createElement("div");
      layer.id = "dd-ny27-stage-stars";
      layer.setAttribute("aria-hidden", "true");

      var specs = [
        { x: "5%", y: "14%", s: 3, c: "gold", d: "0s", t: "4.6s" },
        { x: "13%", y: "42%", s: 2, c: "white", d: "1.1s", t: "5.2s" },
        { x: "21%", y: "11%", s: 3, c: "lime", d: "0.4s", t: "4.8s" },
        { x: "29%", y: "74%", s: 2, c: "gold", d: "2.0s", t: "5.4s" },
        { x: "37%", y: "22%", s: 3, c: "gold", d: "1.4s", t: "4.4s" },
        { x: "47%", y: "8%", s: 2, c: "white", d: "0.7s", t: "5.0s" },
        { x: "55%", y: "84%", s: 3, c: "lime", d: "1.9s", t: "4.7s" },
        { x: "63%", y: "15%", s: 3, c: "gold", d: "0.2s", t: "5.1s" },
        { x: "72%", y: "34%", s: 2, c: "white", d: "2.4s", t: "4.5s" },
        { x: "79%", y: "10%", s: 3, c: "lime", d: "0.9s", t: "5.3s" },
        { x: "86%", y: "62%", s: 3, c: "gold", d: "1.6s", t: "4.8s" },
        { x: "93%", y: "21%", s: 3, c: "gold", d: "0.5s", t: "4.9s" },
        { x: "96%", y: "78%", s: 2, c: "lime", d: "2.2s", t: "5.1s" },
        { x: "9%", y: "82%", s: 2, c: "gold", d: "1.3s", t: "4.7s" },
        { x: "43%", y: "66%", s: 2, c: "white", d: "2.6s", t: "5.5s" }
      ];

      for (var i = 0; i < specs.length; i++) {
        var sp = specs[i];
        var dot = document.createElement("span");
        dot.className = "dd-ny27-star dd-ny27-star--" + sp.c;
        dot.style.left = sp.x;
        dot.style.top = sp.y;
        dot.style.width = sp.s + "px";
        dot.style.height = sp.s + "px";
        dot.style.animationDelay = sp.d;
        dot.style.animationDuration = sp.t;
        layer.appendChild(dot);
      }

      if (stage.firstChild) {
        stage.insertBefore(layer, stage.firstChild);
      } else {
        stage.appendChild(layer);
      }
    }

    function mountNavbarPill() {
      var brand = document.querySelector(".cmd-nav .brand") || document.querySelector(".brand");
      if (!brand || !brand.parentNode) return;
      if (document.querySelector(".dd-ny27-pill")) return;

      var pill = document.createElement("button");
      pill.type = "button";
      pill.className = "dd-ny27-pill";
      pill.setAttribute("aria-label", "Assistir comemoração de Feliz 2027");
      pill.title = "Feliz 2027! Clique para ver os fogos";

      var spark = document.createElement("span");
      spark.className = "dd-ny27-pill-spark";
      spark.setAttribute("aria-hidden", "true");
      spark.textContent = "\u2728";

      var label = document.createElement("span");
      label.textContent = "2027";

      pill.appendChild(spark);
      pill.appendChild(label);

      pill.addEventListener("click", function () {
        try {
          launchCinematicShow();
        } catch (_e) {}
      });

      brand.insertAdjacentElement("afterend", pill);
    }

    /* ----------------------------------------------------------------------
       3. Giant Fullscreen Telegram-Style Fireworks + "FELIZ 2027" Show
       ---------------------------------------------------------------------- */
    function launchCinematicShow() {
      if (!document.body) return;

      if (typeof activeStageCleanup === "function") {
        activeStageCleanup(true);
      }

      var reduced = prefersReducedMotion();
      var closed = false;
      var openedAt = Date.now();
      var rafId = 0;
      var timers = [];

      function addTimer(fn, ms) {
        var id = window.setTimeout(fn, ms);
        timers.push(id);
        return id;
      }

      /* Build Stage Overlay DOM via createElement only */
      var stage = document.createElement("div");
      stage.id = "dd-ny27-stage";
      stage.setAttribute("role", "dialog");
      stage.setAttribute("aria-modal", "false");
      stage.setAttribute("aria-label", "Feliz 2027 DesconDrop");

      var canvas = null;
      var ctx = null;
      if (!reduced) {
        canvas = document.createElement("canvas");
        canvas.id = "dd-ny27-canvas";
        canvas.setAttribute("aria-hidden", "true");
        stage.appendChild(canvas);
      }

      /* Top-Right Skip Button */
      var skipBtn = document.createElement("button");
      skipBtn.id = "dd-ny27-skip";
      skipBtn.type = "button";
      skipBtn.setAttribute("aria-label", "Fechar comemoração de Feliz 2027");
      skipBtn.textContent = "Pular \u00d7";
      stage.appendChild(skipBtn);

      /* Centerpiece Big Typography */
      var center = document.createElement("div");
      center.id = "dd-ny27-center";

      var halo = document.createElement("div");
      halo.className = "dd-ny27-halo";
      halo.setAttribute("aria-hidden", "true");

      var kicker = document.createElement("div");
      kicker.className = "dd-ny27-kicker";
      kicker.textContent = "\u2728 DESCONDROP \u00b7 ANO NOVO";

      var felizEl = document.createElement("div");
      felizEl.className = "dd-ny27-feliz";
      felizEl.textContent = "FELIZ";

      var yearEl = document.createElement("div");
      yearEl.className = "dd-ny27-year";
      yearEl.textContent = "2027";

      var divider = document.createElement("div");
      divider.className = "dd-ny27-divider";
      divider.setAttribute("aria-hidden", "true");

      var subEl = document.createElement("p");
      subEl.className = "dd-ny27-sub";
      subEl.textContent = "Mais FPS, melhores drops e menor pre\u00e7o no Brasil";

      center.appendChild(halo);
      center.appendChild(kicker);
      center.appendChild(felizEl);
      center.appendChild(yearEl);
      center.appendChild(divider);
      center.appendChild(subEl);
      stage.appendChild(center);

      var hint = document.createElement("div");
      hint.className = "dd-ny27-hint";
      hint.textContent = "Toque ou clique para continuar";
      stage.appendChild(hint);

      document.body.appendChild(stage);

      /* Listeners & Cleanup */
      function onKeyDown(ev) {
        if (ev && (ev.key === "Escape" || ev.keyCode === 27)) {
          startClose(false);
        }
      }

      function onStageClick(ev) {
        if (ev && ev.target === skipBtn) return;
        if (Date.now() - openedAt < 260) return;
        startClose(false);
      }

      skipBtn.addEventListener("click", function (ev) {
        if (ev && typeof ev.stopPropagation === "function") ev.stopPropagation();
        startClose(false);
      });
      stage.addEventListener("click", onStageClick);
      window.addEventListener("keydown", onKeyDown);

      /* Canvas Pyrotechnics Engine */
      var width = 0;
      var height = 0;
      var dpr = 1;
      var rockets = [];
      var particles = [];
      var flashes = [];
      var motes = [];
      var resizeBound = false;

      var PALETTES = {
        gold: [
          { r: 254, g: 249, b: 195 },
          { r: 253, g: 230, b: 138 },
          { r: 251, g: 191, b: 36 },
          { r: 245, g: 158, b: 11 }
        ],
        lime: [
          { r: 236, g: 252, b: 203 },
          { r: 190, g: 242, b: 100 },
          { r: 163, g: 230, b: 53 },
          { r: 132, g: 204, b: 22 }
        ],
        cyan: [
          { r: 224, g: 242, b: 254 },
          { r: 125, g: 211, b: 252 },
          { r: 56, g: 189, b: 248 }
        ],
        rose: [
          { r: 255, g: 228, b: 230 },
          { r: 253, g: 164, b: 175 },
          { r: 251, g: 113, b: 133 }
        ]
      };

      function pick(arr) {
        return arr[Math.floor(Math.random() * arr.length)];
      }

      function rgba(c, a) {
        return "rgba(" + c.r + "," + c.g + "," + c.b + "," + a.toFixed(3) + ")";
      }

      function resizeCanvas() {
        if (!canvas || !ctx) return;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth || document.documentElement.clientWidth || 1280;
        height = window.innerHeight || document.documentElement.clientHeight || 720;
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      function spawnBurst(cx, cy, style, scaleMul) {
        var minDim = Math.min(width, height);
        var scale = Math.max(0.68, Math.min(1.45, minDim / 680)) * (scaleMul || 1);
        var isMobile = width <= 640;

        var primaryPal = PALETTES.gold;
        var innerPal = PALETTES.lime;
        if (style === "limeCrown") {
          primaryPal = PALETTES.lime;
          innerPal = PALETTES.gold;
        } else if (style === "festive") {
          primaryPal = PALETTES.gold.concat(PALETTES.cyan, PALETTES.rose);
          innerPal = PALETTES.lime.concat(PALETTES.gold);
        } else if (style === "willow") {
          primaryPal = PALETTES.gold;
          innerPal = PALETTES.gold;
        }

        /* Ambient Screen Bloom + Hot Core Flash (zero concentric ring artifacts) */
        flashes.push({
          x: cx,
          y: cy,
          radius: 210 * scale,
          color: pick(primaryPal),
          life: 1,
          decay: 0.068
        });
        flashes.push({
          x: cx,
          y: cy,
          radius: 64 * scale,
          color: { r: 255, g: 253, b: 242 },
          life: 1,
          decay: 0.13
        });

        /* Outer Giant Starburst */
        var outerCount = Math.round((isMobile ? 54 : 84) * Math.min(1.2, scaleMul || 1));
        var isWillow = style === "willow";
        for (var i = 0; i < outerCount; i++) {
          var angle = (Math.PI * 2 * i) / outerCount + (Math.random() - 0.5) * 0.14;
          var speedBase = (isWillow ? 3.8 + Math.random() * 5.2 : 4.6 + Math.random() * 6.4) * scale;
          var col = pick(primaryPal);
          particles.push({
            x: cx,
            y: cy,
            px: cx,
            py: cy,
            vx: Math.cos(angle) * speedBase,
            vy: Math.sin(angle) * speedBase,
            drag: isWillow ? 0.962 : 0.952,
            gravity: isWillow ? 0.115 : 0.072,
            size: (isWillow ? 2.4 : 2.8) + Math.random() * 2.0,
            color: col,
            life: 1,
            decay: isWillow ? 0.0105 + Math.random() * 0.007 : 0.013 + Math.random() * 0.009,
            twinkle: Math.random() < (isWillow ? 0.72 : 0.45),
            crackle: !isWillow && Math.random() < 0.18
          });
        }

        /* Inner Bright Core Ring */
        var innerCount = Math.round((isMobile ? 22 : 34) * Math.min(1.15, scaleMul || 1));
        for (var j = 0; j < innerCount; j++) {
          var a2 = (Math.PI * 2 * j) / innerCount + (Math.random() - 0.5) * 0.2;
          var sp2 = (1.9 + Math.random() * 2.9) * scale;
          particles.push({
            x: cx,
            y: cy,
            px: cx,
            py: cy,
            vx: Math.cos(a2) * sp2,
            vy: Math.sin(a2) * sp2,
            drag: 0.945,
            gravity: 0.055,
            size: 2.2 + Math.random() * 1.4,
            color: pick(innerPal),
            life: 1,
            decay: 0.018 + Math.random() * 0.011,
            twinkle: true,
            crackle: false
          });
        }
      }

      function launchRocket(startXFrac, targetXFrac, targetYFrac, style, scaleMul) {
        var sx = width * startXFrac;
        var sy = height * 1.02;
        var tx = width * targetXFrac;
        var ty = height * targetYFrac;
        var flightFrames = 22 + Math.floor(Math.random() * 8);
        rockets.push({
          x: sx,
          y: sy,
          px: sx,
          py: sy,
          vx: (tx - sx) / flightFrames,
          vy: (ty - sy) / flightFrames,
          tx: tx,
          ty: ty,
          framesLeft: flightFrames,
          style: style,
          scaleMul: scaleMul || 1,
          color: style === "limeCrown" ? PALETTES.lime[1] : PALETTES.gold[1]
        });
      }

      function seedAmbientMotes() {
        var count = width <= 640 ? 22 : 40;
        for (var i = 0; i < count; i++) {
          motes.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.45,
            vy: 0.25 + Math.random() * 0.55,
            size: 1.2 + Math.random() * 2.0,
            phase: Math.random() * Math.PI * 2,
            color: i % 3 === 0 ? PALETTES.lime[1] : PALETTES.gold[1]
          });
        }
      }

      function startClose(immediate) {
        if (closed) return;
        closed = true;

        for (var i = 0; i < timers.length; i++) {
          window.clearTimeout(timers[i]);
        }
        timers = [];
        window.removeEventListener("keydown", onKeyDown);
        stage.removeEventListener("click", onStageClick);

        function finalTearDown() {
          if (rafId) {
            window.cancelAnimationFrame(rafId);
            rafId = 0;
          }
          if (resizeBound) {
            window.removeEventListener("resize", resizeCanvas);
            resizeBound = false;
          }
          if (canvas) {
            canvas.width = 0;
            canvas.height = 0;
          }
          if (stage && stage.parentNode) {
            stage.parentNode.removeChild(stage);
          }
          if (activeStageCleanup === startClose) {
            activeStageCleanup = null;
          }
        }

        if (immediate) {
          finalTearDown();
          return;
        }

        stage.classList.add("is-closing");
        stage.classList.remove("is-open");
        window.setTimeout(finalTearDown, EXIT_FADE_MS + 40);
      }

      activeStageCleanup = startClose;

      /* Open Stage Backdrop */
      if (typeof window.requestAnimationFrame === "function") {
        window.requestAnimationFrame(function () {
          stage.classList.add("is-open");
        });
      } else {
        stage.classList.add("is-open");
      }

      /* Reveal Big Centered "FELIZ 2027" */
      addTimer(function () {
        if (!closed) stage.classList.add("is-revealed");
      }, reduced ? 80 : REVEAL_DELAY_MS);

      /* Auto-Exit Cleanly After Hold */
      addTimer(function () {
        startClose(false);
      }, reduced ? REDUCED_HOLD_MS : SHOW_HOLD_MS);

      /* Start Fullscreen Pyrotechnics Canvas Loop */
      if (!reduced && canvas && typeof canvas.getContext === "function") {
        ctx = canvas.getContext("2d");
        if (ctx) {
          resizeCanvas();
          window.addEventListener("resize", resizeCanvas, { passive: true });
          resizeBound = true;
          seedAmbientMotes();

          /* Choreographed Multi-Wave Fireworks Show */
          // Instant opening giant burst + twin rising rockets
          spawnBurst(width * 0.24, height * 0.25, "gold", 1.15);
          launchRocket(0.72, 0.77, 0.23, "limeCrown", 1.15);
          launchRocket(0.48, 0.50, 0.21, "willow", 1.32);

          // Wave 1B — Massive center crown just before FELIZ 2027 pops
          addTimer(function () {
            if (!closed) spawnBurst(width * 0.50, height * 0.28, "festive", 1.28);
          }, 420);

          // Wave 2 — Big flanking bursts framing the giant centered text
          addTimer(function () {
            if (!closed) {
              launchRocket(0.14, 0.16, 0.42, "willow", 1.18);
              launchRocket(0.86, 0.84, 0.40, "gold", 1.18);
            }
          }, 760);

          addTimer(function () {
            if (!closed) {
              spawnBurst(width * 0.30, height * 0.18, "limeCrown", 1.05);
              spawnBurst(width * 0.70, height * 0.19, "festive", 1.05);
            }
          }, 1220);

          // Wave 3 — Grand Finale framing all four corners + top crown
          addTimer(function () {
            if (!closed) {
              launchRocket(0.26, 0.20, 0.66, "festive", 1.1);
              launchRocket(0.74, 0.80, 0.64, "willow", 1.15);
            }
          }, 1780);

          addTimer(function () {
            if (!closed) {
              spawnBurst(width * 0.50, height * 0.17, "willow", 1.3);
            }
          }, 2350);

          addTimer(function () {
            if (!closed) {
              spawnBurst(width * 0.15, height * 0.26, "gold", 1.08);
              spawnBurst(width * 0.85, height * 0.26, "limeCrown", 1.08);
            }
          }, 2950);

          addTimer(function () {
            if (!closed) {
              spawnBurst(width * 0.36, height * 0.72, "gold", 0.95);
              spawnBurst(width * 0.64, height * 0.72, "festive", 0.95);
            }
          }, 3550);

          var frameTick = 0;

          function tick() {
            if (!ctx || !canvas || !canvas.parentNode) return;
            frameTick++;

            /* Transparent trail decay — preserves backdrop visibility underneath! */
            ctx.save();
            ctx.globalCompositeOperation = "destination-out";
            ctx.fillStyle = "rgba(0,0,0,0.20)";
            ctx.fillRect(0, 0, width, height);
            ctx.restore();

            ctx.save();
            ctx.globalCompositeOperation = "lighter";

            /* 1. Ambient Shimmering Gold/Lime Motes */
            for (var m = 0; m < motes.length; m++) {
              var mo = motes[m];
              mo.x += mo.vx;
              mo.y += mo.vy;
              if (mo.y > height + 6) {
                mo.y = -6;
                mo.x = Math.random() * width;
              }
              if (mo.x < -6) mo.x = width + 6;
              if (mo.x > width + 6) mo.x = -6;
              var mAlpha = 0.18 + 0.24 * Math.sin(frameTick * 0.08 + mo.phase);
              ctx.fillStyle = rgba(mo.color, Math.max(0.04, mAlpha));
              ctx.beginPath();
              ctx.arc(mo.x, mo.y, mo.size, 0, Math.PI * 2);
              ctx.fill();
            }

            /* 2. Ambient Detonation Blooms */
            for (var f = flashes.length - 1; f >= 0; f--) {
              var fl = flashes[f];
              fl.life -= fl.decay;
              if (fl.life <= 0) {
                flashes.splice(f, 1);
                continue;
              }
              var grad = ctx.createRadialGradient(fl.x, fl.y, 0, fl.x, fl.y, fl.radius);
              grad.addColorStop(0, rgba(fl.color, fl.life * 0.36));
              grad.addColorStop(0.45, rgba(fl.color, fl.life * 0.12));
              grad.addColorStop(1, "rgba(0,0,0,0)");
              ctx.fillStyle = grad;
              ctx.beginPath();
              ctx.arc(fl.x, fl.y, fl.radius, 0, Math.PI * 2);
              ctx.fill();
            }

            /* 3. Rising Comet Rockets */
            for (var rk = rockets.length - 1; rk >= 0; rk--) {
              var r = rockets[rk];
              r.px = r.x;
              r.py = r.y;
              r.x += r.vx;
              r.y += r.vy;
              r.framesLeft--;

              ctx.strokeStyle = rgba(r.color, 0.92);
              ctx.lineWidth = 3;
              ctx.lineCap = "round";
              ctx.beginPath();
              ctx.moveTo(r.px, r.py);
              ctx.lineTo(r.x, r.y);
              ctx.stroke();

              ctx.fillStyle = "rgba(255,255,255,0.95)";
              ctx.beginPath();
              ctx.arc(r.x, r.y, 2.6, 0, Math.PI * 2);
              ctx.fill();

              /* Shed tiny comet embers */
              if (frameTick % 2 === 0) {
                particles.push({
                  x: r.x,
                  y: r.y,
                  px: r.x,
                  py: r.y,
                  vx: (Math.random() - 0.5) * 1.2,
                  vy: 0.6 + Math.random() * 1.0,
                  drag: 0.93,
                  gravity: 0.06,
                  size: 1.5,
                  color: PALETTES.gold[1],
                  life: 0.65,
                  decay: 0.05,
                  twinkle: false,
                  crackle: false
                });
              }

              if (r.framesLeft <= 0) {
                spawnBurst(r.x, r.y, r.style, r.scaleMul);
                rockets.splice(rk, 1);
              }
            }

            /* 4. Pyrotechnic Sparks & Willow Trails */
            for (var i = particles.length - 1; i >= 0; i--) {
              var p = particles[i];
              p.px = p.x;
              p.py = p.y;
              p.vx *= p.drag;
              p.vy = p.vy * p.drag + p.gravity;
              p.x += p.vx;
              p.y += p.vy;
              p.life -= p.decay;

              if (p.life <= 0) {
                /* Secondary glitter crackle pop at end of life */
                if (p.crackle && particles.length < 720) {
                  for (var c = 0; c < 4; c++) {
                    var ca = Math.random() * Math.PI * 2;
                    var cs = 1.2 + Math.random() * 1.8;
                    particles.push({
                      x: p.x,
                      y: p.y,
                      px: p.x,
                      py: p.y,
                      vx: Math.cos(ca) * cs,
                      vy: Math.sin(ca) * cs,
                      drag: 0.91,
                      gravity: 0.05,
                      size: 1.6,
                      color: PALETTES.gold[0],
                      life: 0.55,
                      decay: 0.045,
                      twinkle: true,
                      crackle: false
                    });
                  }
                }
                particles.splice(i, 1);
                continue;
              }

              var alpha = Math.max(0, Math.min(1, p.life));
              if (p.twinkle && frameTick % 4 === (i & 3)) {
                alpha *= 0.35;
              }

              /* Luminous Comet Streak */
              ctx.strokeStyle = rgba(p.color, alpha * 0.92);
              ctx.lineWidth = Math.max(1.0, p.size * alpha);
              ctx.lineCap = "round";
              ctx.beginPath();
              ctx.moveTo(p.px, p.py);
              ctx.lineTo(p.x, p.y);
              ctx.stroke();

              /* Hot Glowing Core Head */
              ctx.fillStyle = "rgba(255,253,240," + (alpha * 0.9).toFixed(3) + ")";
              ctx.beginPath();
              ctx.arc(p.x, p.y, Math.max(0.8, p.size * 0.52 * alpha), 0, Math.PI * 2);
              ctx.fill();
            }

            ctx.restore();

            rafId = window.requestAnimationFrame(tick);
          }

          rafId = window.requestAnimationFrame(tick);
        }
      }
    }

    /* ----------------------------------------------------------------------
       4. Safe Bootstrap
       ---------------------------------------------------------------------- */
    function init() {
      try {
        injectStyles();
        mountTopHairline();
        mountHeroStarlight();
        mountNavbarPill();

        var shouldPlayShow = forcePreview || !hasSeenCelebration();
        if (shouldPlayShow) {
          markSeenCelebration();
          launchCinematicShow();
        }
      } catch (_e) {}
    }

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", init, { once: true });
    } else {
      init();
    }
  } catch (_fatal) {}
})();
