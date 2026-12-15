(function () {
  function heroEntrance() {
    const root = document.documentElement,
      waits = root.classList.contains("pintro");
    root.classList.remove("hero-pending");
    const tweens = [
      gsap.from(".hero-content > .btns", {
        y: 35,
        opacity: 0,
        duration: 0.9,
        ease: "power3.out",
        delay: 0.85,
        paused: waits,
      }),
      gsap.from(".hero-content > .hero-type", {
        y: 20,
        opacity: 0,
        duration: 0.7,
        ease: "power3.out",
        delay: 0.15,
        paused: waits,
      }),
    ];
    let entered = !waits;
    window.__heroEnter = () => {
      if (entered) return;
      entered = true;
      root.classList.add("hero-in");
      tweens.forEach((t) => t.restart(true));
    };
    const heroContent = document.querySelector(".hero-content");
    if (waits && heroContent)
      new IntersectionObserver(
        (es, observer) => {
          if (es.some((entry) => entry.isIntersecting)) {
            observer.disconnect();
            window.__heroEnter();
          }
        },
        { threshold: 0.35 },
      ).observe(heroContent);
  }

  function startHeroTypewriter() {
    const el = document.querySelector(".hero-type");
    if (!el) return;
    const wordEl = el.querySelector(".hero-type-word");
    const words = (el.dataset.totype || "")
      .split(",")
      .map((word) => word.trim())
      .filter(Boolean);
    if (!wordEl || !words.length) return;

    let wordIndex = 0;
    let charIndex = 0;
    let deleting = false;

    function tick() {
      const current = words[wordIndex];
      if (!deleting) {
        charIndex++;
        wordEl.textContent = current.slice(0, charIndex);
        if (charIndex === current.length) {
          deleting = true;
          setTimeout(tick, 1200);
          return;
        }
        setTimeout(tick, 90);
      } else {
        charIndex--;
        wordEl.textContent = current.slice(0, charIndex);
        if (charIndex === 0) {
          deleting = false;
          wordIndex = (wordIndex + 1) % words.length;
          setTimeout(tick, 250);
          return;
        }
        setTimeout(tick, 45);
      }
    }

    tick();
  }

  function initButtonHoverPositions(selector) {
    document.querySelectorAll(selector).forEach((button) => {
      if (button.dataset.hoverPositionReady) return;
      const hoverBg = button.querySelector(".hover-bg");
      if (!hoverBg) return;

      button.dataset.hoverPositionReady = "true";
      const place = (event) => {
        const rect = button.getBoundingClientRect();
        hoverBg.style.left = event.clientX - rect.left + "px";
        hoverBg.style.top = event.clientY - rect.top + "px";
      };
      button.addEventListener("mouseenter", place);
      button.addEventListener("mouseleave", place);
    });
  }

  window.initButtonHoverPositions = initButtonHoverPositions;

  function startPage() {
    heroEntrance();
    startHeroTypewriter();
    initButtonHoverPositions(".navcta, .btn, .social-btn");
    initPage();
    ScrollTrigger.refresh();
    if (document.readyState !== "complete") {
      window.addEventListener(
        "load",
        () => ScrollTrigger.refresh(),
        { once: true },
      );
    }
  }

  requestAnimationFrame(() =>
    setTimeout(() => {
      if (window.gsap && window.ScrollTrigger) {
        startPage();
      } else {
        document.addEventListener("DOMContentLoaded", startPage, { once: true });
      }
    }, 0),
  );
})();
