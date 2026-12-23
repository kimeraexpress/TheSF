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
    banner.setAttribute("aria-label", "Buone Feste da The Smoke Farm Details - Stay Tuned");
    banner.innerHTML = `
      <div class="tsf-details-holiday-banner__bg" aria-hidden="true"></div>
      <img
        src="assets/banner-details.jpg?v=1"
        alt="Buone Feste da The Smoke Farm Details - Stay Tuned"
        class="tsf-details-holiday-banner__img"
      />
    `;
    document.body.prepend(banner);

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
