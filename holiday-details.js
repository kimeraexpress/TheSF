// ============================================================================
// TEMPORARY HOLIDAY BANNER + VIEW-ONLY MENU PREVIEW — THE SMOKE FARM DETAILS
// Per disattivare completamente la modalita festiva e ripristinare il sito:
// impostare DETAILS_HOLIDAY_MODE = false (o rimuovere l'inclusione di questo file).
// ============================================================================
(function () {
  const DETAILS_HOLIDAY_MODE = true;
  if (!DETAILS_HOLIDAY_MODE) return;

  const SESSION_KEY = "tsf_details_holiday_menu_unlocked";
  let snowRafId = null;
  let snowResizeHandler = null;
  let videoObserver = null;

  function isMenuUnlocked() {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get("menu") === "1") {
        sessionStorage.setItem(SESSION_KEY, "1");
      }
      return sessionStorage.getItem(SESSION_KEY) === "1";
    } catch (e) {
      return false;
    }
  }

  function applyRootModeClass() {
    if (isMenuUnlocked()) {
      document.documentElement.classList.remove("tsf-details-holiday-mode");
      document.documentElement.classList.add("tsf-details-holiday-preview");
    } else {
      document.documentElement.classList.remove("tsf-details-holiday-preview");
      document.documentElement.classList.add("tsf-details-holiday-mode");
    }
  }

  // Esegui subito in <head> prima del rendering del <body> per evitare flash
  applyRootModeClass();

  function stopVideo(video) {
    try {
      video.removeAttribute("autoplay");
      video.preload = "none";
      video.pause();
    } catch (e) {}
  }

  function resumePreviewVideos() {
    const videos = document.querySelectorAll("video");
    videos.forEach(function (v) {
      try {
        v.muted = true;
        v.defaultMuted = true;
        v.playsInline = true;
        v.setAttribute("playsinline", "");
        v.setAttribute("webkit-playsinline", "");
        v.setAttribute("muted", "");
        v.preload = "metadata";
        const p = v.play();
        if (p && typeof p.catch === "function") {
          p.catch(function () {});
        }
      } catch (e) {}
    });
  }

  // Blocca i video in background solo finche il banner fullscreen e' chiuso sopra al sito
  document.addEventListener(
    "play",
    function (event) {
      if (
        document.documentElement.classList.contains("tsf-details-holiday-mode") &&
        event.target &&
        event.target.tagName === "VIDEO"
      ) {
        stopVideo(event.target);
      }
    },
    true
  );

  // Blocca qualsiasi submit dal form contatti finche siamo in modalita festiva
  document.addEventListener(
    "submit",
    function (event) {
      if (
        event.target &&
        event.target.closest &&
        event.target.closest("#sezLasciaContatto")
      ) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    },
    true
  );

  function stopHolidaySnow() {
    if (snowRafId !== null) {
      window.cancelAnimationFrame(snowRafId);
      snowRafId = null;
    }
    if (snowResizeHandler) {
      window.removeEventListener("resize", snowResizeHandler);
      snowResizeHandler = null;
    }
  }

  function startHolidaySnow(canvas) {
    stopHolidaySnow();
    if (!canvas || !canvas.getContext) return;
    if (
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let flakes = [];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = width > 768 ? 58 : 38;
      if (flakes.length !== targetCount) {
        flakes = Array.from({ length: targetCount }, function () {
          return {
            x: Math.random() * width,
            y: Math.random() * height,
            r: 0.9 + Math.random() * 2.2,
            vy: 0.35 + Math.random() * 0.9,
            swayAmp: 0.25 + Math.random() * 0.65,
            swaySpeed: 0.005 + Math.random() * 0.009,
            phase: Math.random() * Math.PI * 2,
            alpha: 0.24 + Math.random() * 0.56
          };
        });
      }
    }

    function tick() {
      if (!document.getElementById("tsfDetailsHolidayBanner")) {
        snowRafId = null;
        return;
      }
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
      snowRafId = window.requestAnimationFrame(tick);
    }

    snowResizeHandler = resize;
    resize();
    window.addEventListener("resize", snowResizeHandler);
    tick();
  }

  function unlockMenuPreview() {
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch (e) {}

    if (videoObserver) {
      videoObserver.disconnect();
      videoObserver = null;
    }

    const banner = document.getElementById("tsfDetailsHolidayBanner");
    document.documentElement.classList.remove("tsf-details-holiday-mode");
    document.documentElement.classList.add("tsf-details-holiday-preview");

    mountMenuPreviewUI();

    if (banner) {
      banner.classList.add("is-closing");
      window.setTimeout(function () {
        stopHolidaySnow();
        if (banner.parentNode) banner.parentNode.removeChild(banner);
        resumePreviewVideos();
      }, 360);
    } else {
      stopHolidaySnow();
      resumePreviewVideos();
    }
  }

  function reopenHolidayBanner() {
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch (e) {}

    document.documentElement.classList.remove("tsf-details-holiday-preview");
    document.documentElement.classList.add("tsf-details-holiday-mode");
    renderDetailsHolidayBanner();
  }

  function mountMenuPreviewUI() {
    const pageContainer = document.querySelector(".page-container");
    if (!pageContainer) return;

    // 1. Barra compatta di sola consultazione in cima a tutte le pagine del menu
    if (!document.getElementById("tsfHolidayPreviewBar")) {
      const bar = document.createElement("div");
      bar.id = "tsfHolidayPreviewBar";
      bar.className = "tsf-details-holiday-preview-bar";
      bar.innerHTML = `
        <span class="tsf-details-holiday-preview-bar__info">
          <span class="tsf-details-holiday-cta__dot" aria-hidden="true"></span>
          <span>Modalit&agrave; Feste &bull; Solo Anteprima Menu</span>
        </span>
        <button type="button" class="tsf-details-holiday-preview-bar__btn" id="btnReopenHolidayBanner">
          Banner Natale
        </button>
      `;
      pageContainer.prepend(bar);
      const reopenBtn = document.getElementById("btnReopenHolidayBanner");
      if (reopenBtn) {
        reopenBtn.addEventListener("click", reopenHolidayBanner);
      }
    }

    // 2. Su Homepage (details.html): aggiorna badge stato e inserisci mini-card banner animato
    const statusBadgeText = document.querySelector(".quick-top-nav .status-badge span:last-child");
    if (statusBadgeText) {
      statusBadgeText.textContent = "CHIUSO PER LE FESTE • SOLO MENU";
    }
    const statusDot = document.querySelector(".quick-top-nav .status-dot");
    if (statusDot) {
      statusDot.style.background = "#f59e0b";
      statusDot.style.boxShadow = "0 0 8px #f59e0b";
    }

    const categoriesSection = document.getElementById("sezCategorie");
    if (categoriesSection && !document.getElementById("tsfHolidayHomeCard")) {
      const card = document.createElement("div");
      card.id = "tsfHolidayHomeCard";
      card.className = "tsf-details-holiday-home-card";
      card.innerHTML = `
        <div class="tsf-details-holiday-home-card__thumb" id="btnThumbReopenHoliday" title="Guarda Banner Natale animato">
          <img src="assets/banner-details.jpg?v=1" alt="Buone Feste da The Smoke Farm Details" />
        </div>
        <div class="tsf-details-holiday-home-card__body">
          <span class="tsf-details-holiday-home-card__badge">Chiusura Festiva</span>
          <div class="tsf-details-holiday-home-card__title">Solo Consultazione Menu</div>
          <p class="tsf-details-holiday-home-card__desc">
            Ordini e contatti sono sospesi per le feste. Sfoglia liberamente le categorie e guarda tutti i video per scegliere i tuoi prodotti alla riapertura.
          </p>
          <div class="tsf-details-holiday-home-card__actions">
            <button type="button" class="tsf-details-holiday-home-card__btn" id="btnCardReopenHoliday">
              Rivedi Animazione Natale
            </button>
          </div>
        </div>
      `;
      categoriesSection.parentNode.insertBefore(card, categoriesSection);

      const thumbBtn = document.getElementById("btnThumbReopenHoliday");
      const cardBtn = document.getElementById("btnCardReopenHoliday");
      if (thumbBtn) thumbBtn.addEventListener("click", reopenHolidayBanner);
      if (cardBtn) cardBtn.addEventListener("click", reopenHolidayBanner);
    }

    // 3. Su Scheda Prodotto (details-product.html / product.html): sostituisci CTA ordine con avviso
    const ctaOrderSection = document.querySelector(".cta-order-section");
    if (ctaOrderSection && !document.getElementById("tsfHolidayOrderNotice")) {
      const notice = document.createElement("div");
      notice.id = "tsfHolidayOrderNotice";
      notice.className = "tsf-details-holiday-order-notice";
      notice.innerHTML = `
        <div class="tsf-details-holiday-order-notice__title">
          Ordini Sospesi per le Festivit&agrave;
        </div>
        <p class="tsf-details-holiday-order-notice__desc">
          Puoi guardare il video e tutte le specifiche del prodotto in anteprima. Appena finiscono le feste e sblocchiamo il sito, potrai ordinarlo direttamente su Telegram o Signal.
        </p>
      `;
      ctaOrderSection.parentNode.insertBefore(notice, ctaOrderSection);
    }
  }

  function renderDetailsHolidayBanner() {
    applyRootModeClass();

    // Ferma sempre il loop canvas americano (intro big american drop) in modalita festiva
    if (typeof window.dismissAmericanIntro === "function") {
      try {
        window.dismissAmericanIntro();
      } catch (e) {}
    }

    // Se l'utente ha gia sbloccato l'anteprima menu in questa sessione, non bloccare la pagina
    if (isMenuUnlocked()) {
      mountMenuPreviewUI();
      return;
    }

    // Ferma eventuali video gia presenti in pagina finche il banner fullscreen e' attivo
    document.querySelectorAll("video").forEach(stopVideo);

    if (!document.body || document.getElementById("tsfDetailsHolidayBanner")) {
      return;
    }

    const banner = document.createElement("section");
    banner.id = "tsfDetailsHolidayBanner";
    banner.className = "tsf-details-holiday-banner";
    banner.setAttribute(
      "aria-label",
      "Buone Feste da The Smoke Farm Details - Stay Tuned"
    );
    banner.innerHTML = `
      <div class="tsf-details-holiday-banner__bg" aria-hidden="true"></div>
      <canvas class="tsf-details-holiday-snow" aria-hidden="true"></canvas>
      <div class="tsf-details-holiday-stage">
        <div class="tsf-details-holiday-halo" aria-hidden="true"></div>
        <img
          src="assets/banner-details.jpg?v=1"
          alt="Buone Feste da The Smoke Farm Details - Stay Tuned"
          class="tsf-details-holiday-layer tsf-details-holiday-layer--top"
        />
        <img
          src="assets/banner-details.jpg?v=1"
          alt=""
          aria-hidden="true"
          class="tsf-details-holiday-layer tsf-details-holiday-layer--mid"
        />
        <img
          src="assets/banner-details.jpg?v=1"
          alt=""
          aria-hidden="true"
          class="tsf-details-holiday-layer tsf-details-holiday-layer--bot"
        />
        <div class="tsf-details-holiday-glow" aria-hidden="true"></div>
      </div>
      <div class="tsf-details-holiday-cta">
        <button type="button" class="tsf-details-holiday-cta__btn" id="btnUnlockHolidayMenu">
          <span class="tsf-details-holiday-cta__dot" aria-hidden="true"></span>
          <span>Visualizza il Menu in Anteprima</span>
          <span aria-hidden="true">&rarr;</span>
        </button>
        <span class="tsf-details-holiday-cta__note">Chiusi per le feste &bull; Solo visione prodotti</span>
      </div>
    `;
    document.body.prepend(banner);
    startHolidaySnow(banner.querySelector(".tsf-details-holiday-snow"));

    const unlockBtn = document.getElementById("btnUnlockHolidayMenu");
    if (unlockBtn) {
      unlockBtn.addEventListener("click", unlockMenuPreview);
    }

    // Osserva il DOM per tenere fermi i video finche il banner fullscreen e' attivo
    if ("MutationObserver" in window && !videoObserver) {
      videoObserver = new MutationObserver(function (mutations) {
        if (!document.documentElement.classList.contains("tsf-details-holiday-mode")) {
          return;
        }
        mutations.forEach(function (mutation) {
          mutation.addedNodes.forEach(function (node) {
            if (!node || node.nodeType !== 1) return;
            if (node.tagName === "VIDEO") {
              stopVideo(node);
            } else if (node.querySelectorAll) {
              node.querySelectorAll("video").forEach(stopVideo);
            }
          });
        });
      });
      videoObserver.observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderDetailsHolidayBanner);
  } else {
    renderDetailsHolidayBanner();
  }
})();
