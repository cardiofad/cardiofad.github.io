/* CardioFAD: progressive enhancement of the Nerfies publication layout. */
(() => {
  "use strict";
  const config = window.CARDIOFAD || {};

  // Count document loads on the public site. Local previews keep a separate tally.
  function countPageView() {
    const counter = document.querySelector(".visitor-count");
    if (!counter) return;
    const pageId = "cardiofad.github.io.project-page";
    if (location.origin !== "https://cardiofad.github.io" || !["/", "/index.html"].includes(location.pathname)) {
      counter.querySelector(".visitor-scope").textContent = "Local preview only";
      counter.title = "Page views in this browser only";
      try {
        const key = pageId + ".preview";
        const views = (Number(localStorage.getItem(key)) || 0) + 1;
        localStorage.setItem(key, String(views));
        counter.querySelector(".visitor-value").textContent = views.toLocaleString("en-US");
      } catch {
        counter.title = "Local view count unavailable";
      }
      return;
    }

    const badge = counter.querySelector("img");
    const url = new URL("https://visitor-badge.laobi.icu/badge");
    url.search = new URLSearchParams({
      page_id: pageId, left_text: "visitors", left_color: "#454d6c", right_color: "#5767b5", radius: "5"
    });
    badge.addEventListener("load", () => { badge.hidden = false; }, { once: true });
    badge.addEventListener("error", () => { counter.title = "Page view count unavailable"; }, { once: true });
    badge.src = url.href;
  }
  countPageView();

  for (const [id, url] of [["paper-link", config.paperUrl], ["arxiv-link", config.arxivUrl]]) {
    if (!url || !url.trim()) continue;
    const link = document.getElementById(id);
    link.href = url.trim();
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.classList.remove("unavailable");
    link.removeAttribute("aria-disabled");
    link.removeAttribute("tabindex");
    link.removeAttribute("title");
  }
  if (config.limaScholarUrl && config.limaScholarUrl.trim()) {
    const author = document.getElementById("lima-scholar");
    author.href = config.limaScholarUrl.trim();
    author.title = "Joao A. C. Lima on Google Scholar";
  }

  document.querySelectorAll("[data-image]").forEach(slot => {
    const src = config.images?.[slot.dataset.image]?.trim();
    if (!src) return;
    const img = new Image();
    img.alt = slot.dataset.alt;
    img.decoding = "async";
    const button = document.createElement("button");
    button.type = "button";
    button.className = "figure-open";
    button.setAttribute("aria-label", `Expand ${img.alt}`);
    img.addEventListener("load", () => {
      button.append(img);
      slot.replaceChildren(button);
      slot.classList.add("has-media");
    }, { once: true });
    img.addEventListener("error", () => slot.classList.add("load-error"), { once: true });
    img.src = src;
  });

  document.querySelectorAll("[data-video]").forEach(slot => {
    const example = config.videos?.[slot.dataset.video]?.[Number(slot.dataset.example)];
    // The paired viewer owns lazy loading, observed inputs and shared playback.
    if ((slot.dataset.video === "cmr" && example?.sliceDirectory) ||
        (slot.dataset.video === "echo" && example?.observed)) return;
    const src = example?.[slot.dataset.side]?.trim();
    if (!src) return;
    const placeholder = slot.firstElementChild;
    const video = document.createElement("video");
    video.controls = true;
    video.autoplay = true;
    video.defaultMuted = true;
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = "auto";
    video.setAttribute("aria-label", slot.dataset.alt);
    video.addEventListener("error", () => {
      slot.replaceChildren(placeholder);
      slot.classList.remove("has-media");
      slot.classList.add("load-error");
    }, { once: true });
    video.src = src;
    slot.replaceChildren(video);
    slot.classList.add("has-media");
    // Start offscreen examples too; keep native controls if the browser blocks playback.
    video.play().catch(() => {});
  });

  const carouselElement = document.getElementById("qualitative-carousel");
  if (carouselElement && window.bulmaCarousel) {
    // Match the referenced template, with one slide at every width and manual playback.
    const [carousel] = window.bulmaCarousel.attach("#qualitative-carousel", {
      slidesToScroll: 1,
      slidesToShow: 1,
      loop: true,
      infinite: false,
      autoplay: false,
      navigation: true,
      navigationKeys: false,
      pagination: true,
      breakpoints: [],
      duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 300
    });
    const slider = carouselElement.querySelector(".slider");
    const slides = [...carouselElement.querySelectorAll(".slider-item")];
    const status = document.getElementById("qualitative-status");
    const enhancedButtons = new WeakSet();
    const makeButton = (element, label) => {
      if (enhancedButtons.has(element)) return;
      enhancedButtons.add(element);
      element.setAttribute("role", "button");
      element.setAttribute("tabindex", "0");
      element.setAttribute("aria-label", label);
      element.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          element.click();
        }
      });
    };
    const syncSlideAccessibility = () => {
      // Bulma Carousel rebuilds pagination when the browser is resized.
      makeButton(carouselElement.querySelector(".slider-navigation-previous"), "Previous qualitative result");
      makeButton(carouselElement.querySelector(".slider-navigation-next"), "Next qualitative result");
      const pages = [...carouselElement.querySelectorAll(".slider-page")];
      const activeIndex = ((carousel.state.next % slides.length) + slides.length) % slides.length;
      slides.forEach((slide, index) => {
        const active = index === activeIndex;
        slide.setAttribute("aria-hidden", String(!active));
        slide.inert = !active;
      });
      pages.forEach((page, index) => {
        makeButton(page, `Show qualitative result ${index + 1} of ${slides.length}`);
        page.classList.toggle("is-active", index === activeIndex);
        if (index === activeIndex) page.setAttribute("aria-current", "true");
        else page.removeAttribute("aria-current");
      });
      status.textContent = `${activeIndex + 1} of ${slides.length}: ${slides[activeIndex].querySelector("figcaption").textContent}`;
    };
    carousel.on("show", syncSlideAccessibility);
    carousel.on("transition:end", syncSlideAccessibility);
    syncSlideAccessibility();
    let carouselWidth = carouselElement.getBoundingClientRect().width;
    const refreshAfterResize = () => requestAnimationFrame(() => {
      const width = carouselElement.getBoundingClientRect().width;
      if (Math.abs(width - carouselWidth) > 0.5) {
        carouselWidth = width;
        // The upstream library only recalculates sizes when its breakpoint changes.
        // Keep a single slide at all widths and preserve the currently selected image.
        carousel.options.initialSlide = ((carousel.state.next % slides.length) + slides.length) % slides.length;
        slider.querySelectorAll(".slider-navigation,.slider-navigation-previous,.slider-navigation-next,.slider-pagination").forEach(control => control.remove());
        carousel.reset();
      }
      syncSlideAccessibility();
    });
    window.addEventListener("resize", refreshAfterResize);
    window.addEventListener("orientationchange", refreshAfterResize);
    if ("ResizeObserver" in window) new ResizeObserver(refreshAfterResize).observe(carouselElement);
    slider.addEventListener("keydown", event => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      if (event.key === "ArrowLeft") carousel.previous();
      else carousel.next();
    });
    // Preserve click-to-expand while preventing a swipe from opening the figure.
    let pointerStart;
    let wasDragged = false;
    carouselElement.addEventListener("pointerdown", event => {
      pointerStart = { x: event.clientX, y: event.clientY };
      wasDragged = false;
    });
    carouselElement.addEventListener("pointermove", event => {
      if (pointerStart && Math.hypot(event.clientX - pointerStart.x, event.clientY - pointerStart.y) > 8) wasDragged = true;
    });
    carouselElement.addEventListener("pointerup", () => { pointerStart = null; });
    carouselElement.addEventListener("pointercancel", () => { pointerStart = null; });
    carouselElement.addEventListener("click", event => {
      if (wasDragged && event.target.closest(".figure-open")) {
        event.preventDefault();
        event.stopPropagation();
      }
    }, true);
  }

  const methodDetails = document.getElementById("method-details");
  if (methodDetails) {
    // Existing method cards and direct section links reveal the folded text.
    const revealMethodTarget = () => {
      const target = document.getElementById(window.location.hash.slice(1));
      if (!target || target === methodDetails || !methodDetails.contains(target)) return;
      methodDetails.open = true;
      target.scrollIntoView({ block: "start" });
    };
    document.querySelectorAll(".method-overview a").forEach(link => {
      link.addEventListener("click", () => { methodDetails.open = true; });
    });
    window.addEventListener("hashchange", revealMethodTarget);
    revealMethodTarget();
  }

  const bibtex = (config.bibtex || "").trim();
  const bibtexCode = document.getElementById("bibtex-code");
  bibtexCode.textContent = bibtex;
  const copyBibtex = document.getElementById("copy-bibtex");
  const copyStatus = document.getElementById("bibtex-copy-status");
  copyBibtex.disabled = !bibtex;
  copyBibtex.title = bibtex ? "Copy citation to clipboard" : "BibTeX is not available yet.";
  if (!bibtex) copyStatus.textContent = "BibTeX is not available yet.";
  let copyFeedbackTimer;
  copyBibtex.addEventListener("click", async () => {
    const citation = bibtexCode.textContent.trim();
    if (!citation) return;
    clearTimeout(copyFeedbackTimer);
    copyBibtex.disabled = true;
    let copied = false;
    try {
      await navigator.clipboard.writeText(citation);
      copied = true;
    } catch {
      // Report denied or unavailable clipboard access without claiming a successful copy.
    }
    copyBibtex.disabled = false;
    copyBibtex.focus({ preventScroll: true });
    copyBibtex.textContent = copied ? "Copied!" : "Copy failed";
    copyStatus.textContent = copied ? "BibTeX citation copied to clipboard." : "Copy failed. Please select and copy the citation manually.";
    copyFeedbackTimer = setTimeout(() => {
      copyBibtex.textContent = "Copy BibTeX";
      copyStatus.textContent = "";
    }, 2000);
  });

  const backToTop = document.querySelector(".back-to-top");
  if (backToTop) {
    // The native #top link uses the page's smooth / reduced-motion scrolling.
    const syncBackToTop = () => backToTop.classList.toggle("is-inactive", window.scrollY <= 700);
    window.addEventListener("scroll", syncBackToTop, { passive: true });
    syncBackToTop();
  }

  const navigation = document.querySelector(".site-nav");
  const navigationLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')];
  const sections = navigationLinks.map(link => document.getElementById(link.hash.slice(1))).filter(Boolean);
  let navigationFrame = 0;
  let activeSection;

  function updateNavigation() {
    navigationFrame = 0;
    const navBottom = navigation?.getBoundingClientRect().bottom || 0;
    const anchorOffset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const activationLine = Math.max(anchorOffset, navBottom + 16);
    let nextSection = "";

    // Keep long sections current and recalculate after figures change the layout.
    for (const section of sections) {
      const rect = section.getBoundingClientRect();
      if (rect.height && rect.top <= activationLine + 2) nextSection = section.id;
    }
    const scroller = document.scrollingElement || document.documentElement;
    const viewportHeight = document.documentElement.clientHeight;
    const lastSection = sections[sections.length - 1];
    const atBottom = scroller.scrollTop > 0 && Math.ceil(scroller.scrollTop + viewportHeight) >= scroller.scrollHeight - 3;
    if (atBottom && lastSection && lastSection.getBoundingClientRect().top < viewportHeight) nextSection = lastSection.id;

    if (nextSection === activeSection) return;
    activeSection = nextSection;
    navigationLinks.forEach(link => {
      if (activeSection && link.hash === `#${activeSection}`) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  function scheduleNavigationUpdate() {
    if (!navigationFrame) navigationFrame = requestAnimationFrame(updateNavigation);
  }

  window.addEventListener("scroll", scheduleNavigationUpdate, { passive: true });
  window.addEventListener("resize", scheduleNavigationUpdate, { passive: true });
  window.addEventListener("hashchange", scheduleNavigationUpdate);
  window.addEventListener("pageshow", scheduleNavigationUpdate);
  window.addEventListener("load", scheduleNavigationUpdate);
  document.addEventListener("load", scheduleNavigationUpdate, true);
  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(scheduleNavigationUpdate);
    [document.body, navigation, ...sections].filter(Boolean).forEach(element => observer.observe(element));
  }
  document.fonts?.ready.then(scheduleNavigationUpdate);
  scheduleNavigationUpdate();

  const researchDropdown = document.querySelector(".research-dropdown");
  researchDropdown.querySelector(".research-close").addEventListener("click", () => {
    researchDropdown.open = false;
    researchDropdown.querySelector("summary").focus({ preventScroll: true });
  });
  researchDropdown.addEventListener("focusout", event => {
    if (event.relatedTarget && !researchDropdown.contains(event.relatedTarget)) researchDropdown.open = false;
  });
  document.addEventListener("click", event => {
    if (!researchDropdown?.open || !(event.target instanceof Node)) return;
    const selectedLink = event.target instanceof Element && event.target.closest("a[href]");
    if (!researchDropdown.contains(event.target) || selectedLink) researchDropdown.open = false;
  });
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape" || !researchDropdown?.open) return;
    const ownsFocus = researchDropdown.contains(document.activeElement);
    researchDropdown.open = false;
    if (ownsFocus) {
      researchDropdown.querySelector("summary").focus({ preventScroll: true });
      event.preventDefault();
    }
  });
})();
