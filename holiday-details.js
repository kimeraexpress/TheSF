// ============================================================================
// TEMPORARY HOLIDAY BANNER MODE — THE SMOKE FARM DETAILS
// Per disattivare il banner e ripristinare il sito esattamente com'era:
// impostare DETAILS_HOLIDAY_MODE = false (o rimuovere l'inclusione di questo file).
// ============================================================================
(function () {
  const DETAILS_HOLIDAY_MODE = true;
  if (!DETAILS_HOLIDAY_MODE) return;

  // Attiva subito la classe su <html> per evitare flash del sito sottostante
  document.documentElement.classList.add("tsf-details-holiday-mode");

  function stopVideo(video) {
    try {
      video.removeAttribute("autoplay");
      video.preload = "none";
      video.pause();
    } catch (e) {}
  }

  // Blocca anche eventuali video caricati dinamicamente via fetch dietro al banner
  document.addEventListener(
    "play",
    function (event) {
      if (event.target && event.target.tagName === "VIDEO") {
        stopVideo(event.target);
      }
    },
    true
  );

  function startHolidaySnow(canvas) {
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
      window.requestAnimationFrame(tick);
    }

    resize();
    window.addEventListener("resize", resize);
    tick();
  }

  function renderDetailsHolidayBanner() {
    document.documentElement.classList.add("tsf-details-holiday-mode");

    // Ferma eventuali video gia presenti in pagina
    document.querySelectorAll("video").forEach(stopVideo);

    // Ferma in modo pulito il loop canvas dell'intro americana se presente
    if (typeof window.dismissAmericanIntro === "function") {
      try {
        window.dismissAmericanIntro();
      } catch (e) {}
    }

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
    `;
    document.body.prepend(banner);
    startHolidaySnow(banner.querySelector(".tsf-details-holiday-snow"));

    // Osserva il DOM per bloccare subito video aggiunti dopo il fetch del catalogo
    if ("MutationObserver" in window) {
      const observer = new MutationObserver(function (mutations) {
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
      observer.observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderDetailsHolidayBanner);
  } else {
    renderDetailsHolidayBanner();
  }
})();
