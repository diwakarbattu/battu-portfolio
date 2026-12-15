(function () {
  function initMobileNotice() {
    const notice = document.getElementById("mobileNotice");
    const closeButton = document.getElementById("mobileNoticeClose");
    if (!notice) return;

    try {
      if (sessionStorage.getItem("mobileNoticeDismissed") === "1") {
        notice.classList.add("is-dismissed");
      }
    } catch (error) {}

    const syncHeight = () => {
      const height = notice.classList.contains("is-dismissed")
        ? 0
        : notice.offsetHeight;
      document.documentElement.style.setProperty(
        "--mobile-notice-h",
        height + "px",
      );
    };

    syncHeight();
    closeButton?.addEventListener("click", () => {
      notice.classList.add("is-dismissed");
      try {
        sessionStorage.setItem("mobileNoticeDismissed", "1");
      } catch (error) {}
      syncHeight();
    });

    if ("ResizeObserver" in window) {
      new ResizeObserver(syncHeight).observe(notice);
    } else {
      window.addEventListener("resize", syncHeight, { passive: true });
    }
  }

  function initParticleIntroLoader() {
    if (!document.documentElement.classList.contains("pintro")) return;
    const script = document.createElement("script");
    script.src = "js/particle-story.js?v=51";
    script.async = true;
    document.body.appendChild(script);
  }

  function initLazyEmbeds() {
    const scripts = document.querySelectorAll("script[data-lazy-src]");
    if (!scripts.length) return;

    const load = (placeholder) => {
      if (placeholder.dataset.loaded) return;
      placeholder.dataset.loaded = "1";
      const script = document.createElement("script");
      script.src = placeholder.dataset.lazySrc;
      script.async = true;
      placeholder.parentNode.insertBefore(script, placeholder.nextSibling);
    };

    if (!("IntersectionObserver" in window)) {
      scripts.forEach(load);
      return;
    }

    const owners = new Map();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const placeholder = owners.get(entry.target);
          if (placeholder) load(placeholder);
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "1200px 0px" },
    );

    const phone = window.matchMedia("(max-width:850px)").matches;
    scripts.forEach((placeholder) => {
      if (phone && placeholder.closest(".hubspot-form-wrap")) return;
      const target =
        placeholder.previousElementSibling ||
        placeholder.nextElementSibling ||
        placeholder.parentNode;
      owners.set(target, placeholder);
      observer.observe(target);
    });
  }

  function initLazyBackgrounds() {
    const elements = document.querySelectorAll("[data-lazy-bg]");
    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("bg-in"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("bg-in");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "1000px 0px" },
    );
    elements.forEach((element) => observer.observe(element));
  }

  function initSmoothAnchorLinks() {
    document.addEventListener("click", (event) => {
      const link = event.target.closest?.('a[href^="#"]');
      if (
        !link ||
        event.defaultPrevented ||
        event.button ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey
      ) {
        return;
      }

      const id = link.getAttribute("href").slice(1);
      const target = id ? document.getElementById(id) : null;
      if (!target) return;

      event.preventDefault();
      target.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
      });
      if (history.pushState) history.pushState(null, "", "#" + id);
    });
  }

  function initCallTracking() {
    const button = document.querySelector(".call-fab");
    button?.addEventListener("click", () => {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({
        event: "call_click",
        send_to: "G-DQBPK8FQXH",
        transport_type: "beacon",
      });
    });
  }

  initMobileNotice();
  initParticleIntroLoader();
  initLazyEmbeds();
  initLazyBackgrounds();
  initSmoothAnchorLinks();
  initCallTracking();
})();
(function () {
  const form = document.getElementById("contact-form");
  if (!form) return;

  const status = document.getElementById("contactFormStatus");

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const name = document.getElementById("full-name").value.trim();
    const email = document.getElementById("email").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const message = document.getElementById("message").value.trim();
    const subject = encodeURIComponent("Portfolio inquiry from " + name);
    const body = encodeURIComponent(
      "Name: " +
        name +
        "\nEmail: " +
        email +
        "\nPhone: " +
        phone +
        "\n\nMessage:\n" +
        message,
    );
    const mailtoUrl =
      "mailto:info@3anomaly.com?cc=diwakarbattu@gmail.com&subject=" +
      subject +
      "&body=" +
      body;

    if (status) {
      status.textContent =
        "Opening your email app with the message ready to send.";
    }
    window.location.href = mailtoUrl;
  });
})();
