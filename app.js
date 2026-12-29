/**
 * THE SMOKE FARM — Official Interactive Vault Script
 */

// ============================================================================
// CONFIGURATION: Customize links easily here
// ============================================================================
const CONFIG = {
  brandName: "THE SMOKE FARM ITALY",
  telegramChannelUrl: "https://t.me/+cSfo892HRlo4ODhk",
  telegramChatUrl: "https://t.me/smokeitalybulk",
  signalUrl: "https://signal.me/#eu/TheSmokeFarm"
};

// ============================================================================
// DEFAULT VIDEO DATABASE: Fallback if JSON fetch is offline
// ============================================================================
const DEFAULT_PRODUCTS = [];

let productsDatabase = {};
let allProductsList = [];

function registerProducts(list) {
  allProductsList = list;
  productsDatabase = {};
  list.forEach((item) => {
    productsDatabase[item.id] = item;
  });
}

// Inizializza con i prodotti di default
registerProducts(DEFAULT_PRODUCTS);

// ============================================================================
// DOM ELEMENTS
// ============================================================================
const catalogModal = document.getElementById("catalogModal");
const catalogModalClose = document.getElementById("catalogModalClose");
const vaultBackBtn = document.getElementById("vaultBackBtn");
const vaultCategoryTitle = document.getElementById("vaultCategoryTitle");
const vaultTabs = document.querySelectorAll(".vault-tab");
const videoGrid = document.getElementById("videoGrid");

const videoDrawer = document.getElementById("videoDrawer");
const drawerBackdrop = document.getElementById("drawerBackdrop");
const drawerClose = document.getElementById("drawerClose");
const drawerMediaWrap = document.getElementById("drawerMediaWrap");
const drawerBadge = document.getElementById("drawerBadge");
const drawerAvailText = document.getElementById("drawerAvailText");
const drawerTitle = document.getElementById("drawerTitle");
const drawerDescription = document.getElementById("drawerDescription");
const drawerTags = document.getElementById("drawerTags");
const drawerTelegramBtn = document.getElementById("drawerTelegramBtn");
const drawerSignalBtn = document.getElementById("drawerSignalBtn");

// ============================================================================
// DYNAMIC PRODUCTS LOADER
// ============================================================================
async function loadDynamicProducts() {
  try {
    const res = await fetch("data/products.json?v=" + Date.now());
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) {
        registerProducts(data);
      }
    }
  } catch (err) {
    // offline o fallback locale
  }

  // Controlla se l'admin dell'ingrosso ha salvato drop recenti in localStorage
  try {
    const custom = localStorage.getItem("tsf_ingrosso_products");
    if (custom) {
      const parsed = JSON.parse(custom);
      if (Array.isArray(parsed)) {
        registerProducts(parsed);
      }
    }
  } catch (e) {}

  renderCategoryGrid();
}

/**
 * Renderizza le card video nella pagina di categoria
 */
function renderCategoryGrid() {
  if (!videoGrid) return;
  const targetCategory = videoGrid.getAttribute("data-category");
  if (!targetCategory) return; // Non è una pagina categoria (es. index.html)

  const filtered = allProductsList.filter(
    (item) => item.category && item.category.toLowerCase() === targetCategory.toLowerCase()
  );

  if (!filtered.length) {
    videoGrid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 50px 20px; color: var(--bone-muted); background: rgba(255,255,255,0.02); border-radius: 16px; border: 1px dashed rgba(255,255,255,0.1);">
        <p style="font-size: 15px; font-weight: 700; color: var(--gold); text-transform: uppercase;">Nessun lotto disponibile al momento</p>
        <p style="font-size: 12px; margin-top: 6px;">I nuovi drop per l'ingrosso verranno comunicati tramite i canali ufficiali.</p>
      </div>
    `;
    return;
  }

  videoGrid.innerHTML = filtered
    .map((item) => {
      const isVideo = Boolean(item.videoSrc);
      const catUpper = item.category.toUpperCase();
      let badgeClass = "badge-" + item.category.toLowerCase();
      let emoji = catUpper === "ASH" ? "🔥" : catUpper === "WEED" ? "🌿" : "❄️";

      let mediaHtml = "";
      if (isVideo) {
        mediaHtml = `
          <video src="${item.videoSrc}" muted loop playsinline preload="metadata"></video>
          <div class="video-card__badge ${badgeClass}">${catUpper}</div>
        `;
      } else {
        let bgClass = catUpper === "WEED" ? "weed-bg" : "ice-bg";
        mediaHtml = `
          <div class="placeholder-visual ${bgClass}">
            <span class="placeholder-label">${item.availability || "DROP IN ARRIVO"}</span>
          </div>
          <div class="video-card__badge ${badgeClass}">${catUpper}</div>
        `;
      }

      const tagsHtml = (item.tags || [])
        .map((tag) => `<span>${tag}</span>`)
        .join("");

      return `
        <article class="video-card" data-video-id="${item.id}" role="button" tabindex="0">
          <div class="video-card__media ${isVideo ? "" : "placeholder-media"}">
            ${mediaHtml}
          </div>
          <div class="video-card__body">
            <div class="video-card__meta">
              ${tagsHtml}
            </div>
            <h3 class="video-card__title">${item.title}</h3>
            <p class="video-card__desc">${item.description}</p>
          </div>
        </article>
      `;
    })
    .join("");

  bindVideoCardEvents();
  initPreviewObserver();
}

function bindVideoCardEvents() {
  document.querySelectorAll(".video-card").forEach((card) => {
    card.addEventListener("click", () => {
      const videoId = card.getAttribute("data-video-id");
      openDrawer(videoId);
    });

    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        const videoId = card.getAttribute("data-video-id");
        openDrawer(videoId);
      }
    });

    // Hover play
    const video = card.querySelector("video");
    if (video) {
      card.addEventListener("mouseenter", () => {
        video.play().catch(() => {});
      });
    }
  });
}

// ============================================================================
// INTERSECTION OBSERVER FOR PREVIEW VIDEOS
// ============================================================================
let previewObserver = null;

function initPreviewObserver() {
  const videos = document.querySelectorAll(".video-card__media video");
  if (!videos.length) return;

  if (previewObserver) {
    previewObserver.disconnect();
  }

  previewObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const video = entry.target;
        if (entry.isIntersecting && !video.closest(".video-card.is-hidden")) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      });
    },
    {
      root: null, // Natural document viewport scroll
      threshold: 0.2
    }
  );

  videos.forEach((video) => previewObserver.observe(video));
}

// ============================================================================
// VIDEO DRAWER / DETAIL MODAL
// ============================================================================
function openDrawer(videoId) {
  const item = productsDatabase[videoId];
  if (!item) return;

  // Set Media
  if (item.videoSrc) {
    drawerMediaWrap.innerHTML = `
      <video src="${item.videoSrc}" controls autoplay playsinline loop></video>
    `;
    const video = drawerMediaWrap.querySelector("video");
    if (video) video.play().catch(() => {});
  } else {
    // Coming soon placeholder
    const cat = (item.category || "").toUpperCase();
    const emoji = cat === "WEED" ? "🌿" : cat === "ICE" ? "❄️" : "🔥";
    const bgClass = cat === "WEED" ? "weed-bg" : "ice-bg";
    drawerMediaWrap.innerHTML = `
      <div class="placeholder-visual ${bgClass}">
        <span class="placeholder-label">${item.availability || "DROP IN ARRIVO"}</span>
      </div>
    `;
  }

  // Set Info
  drawerBadge.textContent = (item.category || "").toUpperCase();
  drawerAvailText.textContent = isHolidayMenuActive()
    ? "Solo Visualizzazione • Ordini Sospesi per le Feste"
    : item.availability || "Disponibile su Lista Privata";
  drawerTitle.textContent = item.title;
  drawerDescription.textContent = item.description;

  // Set Tags
  drawerTags.innerHTML = (item.tags || []).map((tag) => `<span>${tag}</span>`).join("");

  // Set Direct Contact Link Parameters (solo quando gli ordini sono sbloccati)
  if (!isHolidayMenuActive()) {
    const message = encodeURIComponent(`Ciao, vorrei maggiori dettagli su: ${item.title}`);
    if (drawerTelegramBtn) {
      drawerTelegramBtn.href = `${CONFIG.telegramChatUrl}?text=${message}`;
    }
    if (drawerSignalBtn) {
      drawerSignalBtn.href = CONFIG.signalUrl;
    }
  }

  videoDrawer.classList.add("is-open");
  videoDrawer.setAttribute("aria-hidden", "false");
}

function closeDrawer() {
  if (!videoDrawer) return;
  videoDrawer.classList.remove("is-open");
  videoDrawer.setAttribute("aria-hidden", "true");

  setTimeout(() => {
    if (!videoDrawer.classList.contains("is-open")) {
      drawerMediaWrap.innerHTML = "";
    }
  }, 250);
}

// Close drawer listeners
if (drawerClose) drawerClose.addEventListener("click", closeDrawer);
if (drawerBackdrop) drawerBackdrop.addEventListener("click", closeDrawer);

// Keyboard Escape
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && videoDrawer && videoDrawer.classList.contains("is-open")) {
    closeDrawer();
  }
});

// ============================================================================
// TEMPORARY HOLIDAY BANNER MODE
// Valori possibili:
// - "lock"      : sito bloccato a tutto schermo (solo banner natalizio)
// - "menu-only" : banner natalizio animato sempre fisso sopra al menu + sola
//                 visualizzazione catalogo e video (ordini/contatti nascosti)
// - false       : sito sbloccato al 100% come prima delle feste
// ============================================================================
const HOLIDAY_MODE = "menu-only";

function isIngrossoHost() {
  return !window.location.hostname.includes("details");
}

function isHolidayLockActive() {
  return isIngrossoHost() && (HOLIDAY_MODE === true || HOLIDAY_MODE === "lock");
}

function isHolidayMenuActive() {
  return isIngrossoHost() && HOLIDAY_MODE === "menu-only";
}

function applyRootHolidayClass() {
  if (isHolidayLockActive()) {
    document.documentElement.classList.remove("tsf-holiday-menu-mode");
    document.documentElement.classList.add("tsf-holiday-mode");
  } else if (isHolidayMenuActive()) {
    document.documentElement.classList.remove("tsf-holiday-mode");
    document.documentElement.classList.add("tsf-holiday-menu-mode");
  } else {
    document.documentElement.classList.remove("tsf-holiday-mode", "tsf-holiday-menu-mode");
  }
}

function renderHolidayBanner(includeScrollHint) {
  if (document.getElementById("tsfHolidayBanner") || !document.body) return;

  const banner = document.createElement("section");
  banner.id = "tsfHolidayBanner";
  banner.className = "tsf-holiday-banner";
  banner.setAttribute("aria-label", "Buone Feste da The Smoke Farm Italy");
  banner.innerHTML = `
    <div class="tsf-holiday-stage">
      <img
        src="assets/banner-tsf.jpg?v=1"
        alt="Buone Feste da The Smoke Farm Italy"
        class="tsf-holiday-layer tsf-holiday-layer--top"
      />
      <img
        src="assets/banner-tsf.jpg?v=1"
        alt=""
        aria-hidden="true"
        class="tsf-holiday-layer tsf-holiday-layer--mid"
      />
      <img
        src="assets/banner-tsf.jpg?v=1"
        alt=""
        aria-hidden="true"
        class="tsf-holiday-layer tsf-holiday-layer--bot"
      />
    </div>
    <div class="tsf-holiday-glow" aria-hidden="true"></div>
    <canvas class="tsf-holiday-snow" aria-hidden="true"></canvas>
    ${
      includeScrollHint
        ? `
      <button type="button" class="tsf-holiday-scroll-hint" id="btnScrollToMenu">
        <span class="tsf-holiday-scroll-dot" aria-hidden="true"></span>
        <span>SCORRI PER IL MENU • SOLO VISIONE</span>
        <svg class="tsf-holiday-scroll-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M12 5v14"></path>
          <path d="m19 12-7 7-7-7"></path>
        </svg>
      </button>
    `
        : ""
    }
  `;
  document.body.prepend(banner);
  startHolidaySnow(banner.querySelector(".tsf-holiday-snow"), banner);

  if (includeScrollHint) {
    const scrollBtn = document.getElementById("btnScrollToMenu");
    if (scrollBtn) {
      scrollBtn.addEventListener("click", () => {
        const target = document.getElementById("siteHeader") || document.querySelector(".main-content");
        if (target) {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    }
  }
}

function mountHolidayReadOnlyMenu() {
  applyRootHolidayClass();
  const isCategoryPage = Boolean(document.getElementById("videoGrid"));

  // Sulla Home (e Classic): lascia il banner animato full-size fisso in cima sopra al menu
  if (!isCategoryPage) {
    renderHolidayBanner(true);
  }

  // Header: sostituisci i link Telegram/Signal nascosti con il badge "Menu Solo Visione"
  const header = document.getElementById("siteHeader");
  if (header && !document.getElementById("tsfHeaderHolidayPill")) {
    const pill = document.createElement("div");
    pill.id = "tsfHeaderHolidayPill";
    pill.className = "tsf-header-holiday-pill";
    pill.innerHTML = `
      <span class="tsf-holiday-scroll-dot" aria-hidden="true"></span>
      <span>MENU SOLO VISIONE</span>
    `;
    header.appendChild(pill);
  }

  // Home Hero: pill informativo subito sopra alle categorie ASH / WEED
  const heroTitles = document.querySelector(".hero-titles");
  if (heroTitles && !document.getElementById("tsfHeroHolidayPill")) {
    const heroPill = document.createElement("span");
    heroPill.id = "tsfHeroHolidayPill";
    heroPill.className = "tsf-hero-holiday-pill";
    heroPill.textContent = "ORDINI SOSPESI PER LE FESTE • SOLO CONSULTAZIONE";
    heroTitles.appendChild(heroPill);
  }

  // Pagine Categorie (ASH / WEED): mini banner natalizio animato fisso in cima al catalogo
  const vaultContainer = document.querySelector(".vault-container");
  const vaultTopBar = document.querySelector(".vault-top-bar");
  if (vaultContainer && vaultTopBar && !document.getElementById("tsfHolidayVaultCard")) {
    const vaultCard = document.createElement("div");
    vaultCard.id = "tsfHolidayVaultCard";
    vaultCard.className = "tsf-holiday-vault-card";
    vaultCard.innerHTML = `
      <a href="index.html" class="tsf-holiday-vault-card__thumb" aria-label="Rivedi il banner animato di Natale">
        <img src="assets/banner-tsf.jpg?v=1" alt="Buone Feste da The Smoke Farm Italy" />
      </a>
      <div class="tsf-holiday-vault-card__body">
        <span class="tsf-holiday-vault-card__badge">CHIUSURA FESTIVA • SOLO VISIONE</span>
        <div class="tsf-holiday-vault-card__title">Menu in Anteprima — Ordini Sospesi per le Feste</div>
        <p class="tsf-holiday-vault-card__desc">
          Puoi sfogliare liberamente tutti i prodotti e guardare i video per scegliere cosa ordinare appena sbloccheremo il sito dopo le feste.
        </p>
        <a href="index.html" class="tsf-holiday-vault-card__link">Vedi Banner Natale</a>
      </div>
    `;
    vaultContainer.insertBefore(vaultCard, vaultTopBar);
  }

  // Sostituisci i box contatti Telegram/Signal con avviso festivo di sola consultazione
  document.querySelectorAll(".contact-box").forEach((box, idx) => {
    if (box.querySelector(".tsf-holiday-notice")) return;
    const notice = document.createElement("div");
    notice.id = "tsfHolidayNotice-" + idx;
    notice.className = "tsf-holiday-notice";
    notice.innerHTML = `
      <span class="tsf-holiday-notice__kicker">
        <span class="tsf-holiday-scroll-dot" aria-hidden="true"></span>
        <span>CHIUSURA FESTIVA • SOLO VISUALIZZAZIONE</span>
      </span>
      <h3 class="tsf-holiday-notice__title">Ordini e Contatti Sospesi per le Festività</h3>
      <p class="tsf-holiday-notice__desc">
        Il catalogo resta consultabile per farti vedere prodotti, strain e video disponibili. Appena finiscono le feste riattiveremo ordini e contatti Telegram &amp; Signal.
      </p>
    `;
    box.appendChild(notice);
  });

  // Nel Drawer video prodotto: nascondi bottoni ordine e mostra avviso
  const drawerInfo = document.querySelector(".drawer-info");
  if (drawerInfo && !document.getElementById("tsfDrawerHolidayNotice")) {
    const drawerNotice = document.createElement("div");
    drawerNotice.id = "tsfDrawerHolidayNotice";
    drawerNotice.className = "tsf-drawer-holiday-notice";
    drawerNotice.innerHTML = `
      <span class="tsf-holiday-notice__kicker">
        <span class="tsf-holiday-scroll-dot" aria-hidden="true"></span>
        <span>SOLO CONSULTAZIONE</span>
      </span>
      <h4 class="tsf-holiday-notice__title">Ordini Sospesi per le Feste</h4>
      <p class="tsf-holiday-notice__desc">
        Puoi guardare il video e gli strain disponibili in anteprima. Potrai ordinare questo lotto appena sblocchiamo il sito al termine delle feste.
      </p>
    `;
    drawerInfo.appendChild(drawerNotice);
  }
}

function startHolidaySnow(canvas, container) {
  if (!canvas || !canvas.getContext) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  const ctx = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  let flakes = [];
  let rafId = null;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = (container && container.clientWidth) || window.innerWidth;
    height = (container && container.clientHeight) || window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const targetCount = width > 768 ? 56 : 36;
    if (flakes.length !== targetCount) {
      flakes = Array.from({ length: targetCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.9 + Math.random() * 2.1,
        vy: 0.35 + Math.random() * 0.85,
        swayAmp: 0.25 + Math.random() * 0.65,
        swaySpeed: 0.004 + Math.random() * 0.008,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.22 + Math.random() * 0.55
      }));
    }
  }

  function tick() {
    if (!document.hidden) {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.phase += f.swaySpeed;
        f.y += f.vy;
        f.x += Math.sin(f.phase) * f.swayAmp;

        if (f.y > height + 8) {
          f.y = -8;
          f.x = Math.random() * width;
        }
        if (f.x < -8) f.x = width + 8;
        if (f.x > width + 8) f.x = -8;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 255, 255, " + f.alpha.toFixed(2) + ")";
        ctx.fill();
      }
    }
    rafId = window.requestAnimationFrame(tick);
  }

  resize();
  window.addEventListener("resize", resize);
  tick();
}

// ============================================================================
// INITIALIZATION
// ============================================================================
function startApp() {
  applyRootHolidayClass();

  if (isHolidayLockActive()) {
    document.querySelectorAll("video").forEach((video) => {
      try {
        video.pause();
      } catch (e) {}
    });
    renderHolidayBanner(false);
    return;
  }

  if (isHolidayMenuActive()) {
    mountHolidayReadOnlyMenu();
  }

  bindVideoCardEvents();
  loadDynamicProducts();
}

if (document.readyState === "loading") {
  applyRootHolidayClass();
  document.addEventListener("DOMContentLoaded", startApp);
} else {
  startApp();
}
