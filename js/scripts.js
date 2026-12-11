(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wide = window.matchMedia("(min-width: 1001px)");
  const skills = [...document.querySelectorAll(".skill")];
  let skillTimer;
  let userPicked = false;

  const pick = (index) => {
    skills.forEach((skill, skillIndex) => {
      const active = index === skillIndex;
      skill.classList.toggle("on", active);
      skill
        .querySelector(".skill-name")
        .setAttribute("aria-expanded", active ? "true" : "false");
    });
  };

  skills.forEach((skill, index) => {
    const button = skill.querySelector(".skill-name");
    const choose = () => {
      if (!wide.matches) return;
      userPicked = true;
      clearInterval(skillTimer);
      pick(index);
    };
    button.addEventListener("mouseenter", choose);
    button.addEventListener("focus", choose);
    button.addEventListener("click", choose);
  });

  const skillsEl = document.querySelector("#skills");
  if (skillsEl && "IntersectionObserver" in window && !reduce) {
    new IntersectionObserver(
      ([entry]) => {
        clearInterval(skillTimer);
        if (entry.isIntersecting && !userPicked && wide.matches) {
          skillTimer = setInterval(() => {
            const current = skills.findIndex((skill) =>
              skill.classList.contains("on"),
            );
            pick((current + 1) % skills.length);
          }, 4200);
        }
      },
      { threshold: 0.4 },
    ).observe(skillsEl);
  }

  document.querySelectorAll(".viz[data-steps]").forEach((visual) => {
    const steps = Number(visual.dataset.steps);
    let step = 0;

    if (reduce) {
      visual.dataset.step = String(steps - 1);
      return;
    }

    setInterval(() => {
      const panel = visual.closest(".skill");
      const open =
        !panel ||
        panel.classList.contains("on") ||
        getComputedStyle(panel).display === "block";
      if (!open || document.hidden) return;
      step = (step + 1) % steps;
      visual.dataset.step = String(step);
    }, 2400);
  });
})();

(function (w, d, s, l, i) {
  w[l] = w[l] || [];
  w[l].push({
    "gtm.start": new Date().getTime(),
    event: "gtm.js",
  });
  var f = d.getElementsByTagName(s)[0],
    j = d.createElement(s),
    dl = l != "dataLayer" ? "&l=" + l : "";
  j.async = true;
  j.src = "https://www.googletagmanager.com/gtm.js?id=" + i + dl;
  f.parentNode.insertBefore(j, f);
})(window, document, "script", "dataLayer", "GTM-K5S233WZ");

document.documentElement.classList.add("hero-pending");
setTimeout(function () {
  document.documentElement.classList.remove("hero-pending");
}, 4000);
if (
  window.matchMedia(
    "(min-width:851px) and (prefers-reduced-motion:no-preference)",
  ).matches &&
  "IntersectionObserver" in window
)
  document.documentElement.classList.add("pintro");

// Desktop particle intro: start loading straight away; hidden on mobile and for reduced motion
(function () {
  if (!document.documentElement.classList.contains("pintro")) return;
  var t = document.createElement("script");
  t.src = "js/particle-story.js?v=51";
  t.async = true;
  document.body.appendChild(t);
})();

// Hero entrance: runs as soon as GSAP (deferred) is available; until then the buttons and
// typewriter are held hidden by html.hero-pending. With the desktop particle intro in front
// of the hero, it waits until the hero is reached.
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
      (es, o) => {
        if (es.some((e) => e.isIntersecting)) {
          o.disconnect();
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
    .map((w) => w.trim())
    .filter(Boolean);
  if (!wordEl || !words.length) return;
  let wordIndex = 0,
    charIndex = 0,
    deleting = false;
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
// Everything else is set up just after the first paint, so the hero can render
// before the rest of the page's animations and widgets are initialised.
function initPage() {
  // Mobile-only entry sequence: a full-screen paper-colored overlay opens on a
  // slight zoom, the "Diwakar Battu" wordmark shrinks into the "AP" badge, then
  // the overlay itself shrinks and travels up into the nav's top-center slot
  // (revealing the hero underneath as it goes) before the real nav slides left
  // to its resting spot. Skipped for reduced-motion visitors and never runs on
  // desktop, where the nav keeps its full-width layout and no overlay exists.
  if (window.matchMedia("(max-width:850px)").matches) {
    const navEl = document.querySelector(".nav");
    const introEl = document.querySelector("#mobileIntro");
    const introName = document.querySelector("#mobileIntroName");
    const introBadge = document.querySelector("#mobileIntroBadge");
    if (navEl) {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches || !introEl) {
        gsap.set(navEl, { left: "16px", xPercent: 0 });
        if (introEl) introEl.style.display = "none";
      } else {
        // Nav rests at left:16px; it starts centred via a transform and slides with x (no layout shift)
        gsap.set(navEl, { left: "16px", xPercent: 0, x: 0, opacity: 0 });
        const restRect = navEl.getBoundingClientRect();
        const centreX =
          (window.innerWidth - restRect.width) / 2 - restRect.left;
        gsap.set(navEl, { x: centreX });
        const navRect = navEl.getBoundingClientRect();
        const box = introEl.getBoundingClientRect();
        const from = { l: 0, t: 0, r: box.width, b: box.height },
          to = {
            l: navRect.left,
            t: navRect.top,
            r: navRect.right,
            b: navRect.bottom,
          };
        const clip = (p) => {
          const l = from.l + (to.l - from.l) * p,
            t = from.t + (to.t - from.t) * p,
            r = from.r + (to.r - from.r) * p,
            b = from.b + (to.b - from.b) * p;
          const rad = (Math.min(r - l, b - t) / 2) * Math.min(1, p * 1.4);
          return `inset(${t}px ${box.width - r}px ${box.height - b}px ${l}px round ${rad}px)`;
        };
        const collapse = { p: 0 };
        gsap.set(introEl, { clipPath: clip(0) });
        gsap
          .timeline({ delay: 0.1 })
          .to(introEl, { scale: 1, duration: 0.45, ease: "power2.out" })
          .to(
            introName,
            { opacity: 0, scale: 0.6, duration: 0.3, ease: "power2.in" },
            "shrink",
          )
          .to(
            introBadge,
            { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(1.7)" },
            "shrink",
          )
          .add("collapse", "+=0.05")
          .to(
            collapse,
            {
              p: 1,
              duration: 0.65,
              ease: "power3.inOut",
              onUpdate: () => {
                introEl.style.clipPath = clip(collapse.p);
              },
            },
            "collapse",
          )
          .to(
            introBadge,
            {
              x: navRect.left + navRect.width / 2 - box.width / 2,
              y: navRect.top + navRect.height / 2 - box.height / 2,
              duration: 0.65,
              ease: "power3.inOut",
            },
            "collapse",
          )
          .add(() => {
            gsap.set(navEl, { opacity: 1 });
            introEl.style.display = "none";
          })
          .to(navEl, { x: 0, duration: 0.6, ease: "power3.inOut" }, "+=0.1");
      }
    }
  }
  (function () {
    const notice = document.getElementById("mobileNotice");
    const closeBtn = document.getElementById("mobileNoticeClose");
    if (!notice || !closeBtn) return;
    function syncNoticeHeight() {
      const h = notice.classList.contains("is-dismissed")
        ? 0
        : notice.offsetHeight;
      document.documentElement.style.setProperty("--mobile-notice-h", h + "px");
    }
    if (sessionStorage.getItem("mobileNoticeDismissed") === "1") {
      notice.classList.add("is-dismissed");
    } else {
      closeBtn.addEventListener("click", () => {
        notice.classList.add("is-dismissed");
        sessionStorage.setItem("mobileNoticeDismissed", "1");
        syncNoticeHeight();
      });
    }
    // ResizeObserver reports the notice height after layout, avoiding a forced synchronous reflow on load
    if ("ResizeObserver" in window) {
      new ResizeObserver(syncNoticeHeight).observe(notice);
    } else {
      syncNoticeHeight();
      window.addEventListener("resize", syncNoticeHeight);
    }
  })();

  // Chatbot — rule-based Q&A sourced from Diwakar's resume, plus a lead-capture form
  (function () {
    const DIWAKAR_EMAIL = "diwakarbattu@gmail.com";
    const LEAD_TO = "info@3anomaly.com";
    const LEAD_CC = DIWAKAR_EMAIL;

    const root = document.getElementById("chatbot");
    const toggle = document.getElementById("chatbotToggle");
    const panel = document.getElementById("chatbotPanel");
    const messagesEl = document.getElementById("chatbotMessages");
    const quickEl = document.getElementById("chatbotQuick");
    const form = document.getElementById("chatbotForm");
    const input = document.getElementById("chatbotInput");
    const leadForm = document.getElementById("chatbotLeadForm");
    if (!root || !toggle || !panel) return;

    const KB = [
      {
        keywords: [
          "who is",
          "about diwakar",
          "tell me about",
          "yourself",
          "introduce",
        ],
        answer:
          "Diwakar Battu is a Sr. UX/UI Designer with 8+ years of experience designing complex enterprise-grade SaaS platforms and digital ecosystems. He's based in Pune, India, and currently works at Robosoft Technologies.",
      },
      {
        keywords: [
          "experience",
          "years",
          "work history",
          "career",
          "background",
          "job history",
        ],
        answer:
          "Diwakar has 8+ years of experience: Sr. UX/UI Designer at Robosoft Technologies (Oct 2022–present), Sr. UI/UX Designer at GO MO Group (Jul 2021–Oct 2022), and Visual Designer at Vidushi Infotech (Aug 2018–Jul 2021).",
      },
      {
        keywords: [
          "current role",
          "robosoft",
          "current job",
          "working now",
          "present role",
        ],
        answer:
          "He's currently a Sr. UX/UI Designer at Robosoft Technologies — he's helped lift client retention to 90%, led adoption of a customer-facing design system, and improved WCAG A/AA/AAA accessibility for a major banking client.",
      },
      {
        keywords: [
          "skill",
          "expertise",
          "good at",
          "strength",
          "specialise",
          "specialize",
        ],
        answer:
          "Core skills: User Research &amp; Strategy, Experience Design (IA, user flows), Design Systems &amp; Consistency, Accessibility &amp; Compliance (WCAG A/AA/AAA), and cross-functional Collaboration &amp; Delivery.",
      },
      {
        keywords: ["tool", "software", "figma", "adobe", "invision", "framer"],
        answer:
          "Diwakar works in Figma, Adobe Creative Suite, InVision, Framer and AI design tools, and manages delivery through Jira, Azure DevOps and Aha.",
      },
      {
        keywords: [
          "education",
          "degree",
          "study",
          "college",
          "university",
          "mba",
        ],
        answer:
          "He holds an MBA in Marketing from Pune University (2016–2018) and a B.A. in Animation from IGNOU University (2012–2015).",
      },
      {
        keywords: ["certificate", "certification", "course"],
        answer:
          "Certifications: Figma by UXtoast, Designing Microinteractions with Figma, Conduct UX Research and Test Early Concepts, Start the UX Design Process, and Design Thinking: Customer Experience.",
      },
      {
        keywords: [
          "project",
          "portfolio",
          "case study",
          "sample",
          "work",
          "audit",
          "compliance",
        ],
        answer:
          "Featured case study: <b>A clearer path through complex audits</b> - a checklist-to-report audit experience across desktop and mobile for a confidential global standards organisation (Enterprise SaaS, compliance &amp; risk management). Open it in the Work section and use <i>Read the full case study</i> for the complete presentation.",
      },
      {
        keywords: [
          "location",
          "where",
          "based",
          "Hyderabad",
          "city",
          "country",
        ],
        answer: "Diwakar is based in Hyderabad, India.",
      },
      {
        keywords: ["resume", "cv", "download"],
        answer:
          'You can download his full resume <a href="assets/docs/Diwakar_Battu_Resume.pdf" target="_blank" rel="noopener">here</a>.',
      },
      {
        keywords: [
          "contact",
          "email",
          "phone",
          "hire",
          "reach",
          "connect",
          "talk",
          "get in touch",
          "work with",
          "available",
        ],
        answer:
          "I'd love to connect you directly — pop your name, email and phone number in below and I'll pass it straight to Diwakar.",
        isLead: true,
      },
    ];

    function matchKB(text) {
      const t = text.toLowerCase();
      let best = null,
        bestScore = 0;
      KB.forEach((entry) => {
        let score = 0;
        entry.keywords.forEach((k) => {
          if (t.includes(k)) score++;
        });
        if (score > bestScore) {
          bestScore = score;
          best = entry;
        }
      });
      return bestScore > 0 ? best : null;
    }

    function addMessage(role, html) {
      const div = document.createElement("div");
      div.className = "chatbot-msg " + role;
      div.innerHTML = html;
      messagesEl.appendChild(div);
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    function showLeadForm() {
      leadForm.hidden = false;
      leadForm.scrollIntoView({ block: "nearest" });
    }

    function respondTo(text) {
      addMessage("user", text.replace(/</g, "&lt;"));
      const hit = matchKB(text);
      if (hit) {
        addMessage("bot", hit.answer);
        if (hit.isLead) showLeadForm();
      } else {
        addMessage(
          "bot",
          "I don't have that in Diwakar's resume, but you can reach him directly at <a href=\"mailto:" +
            DIWAKAR_EMAIL +
            '">' +
            DIWAKAR_EMAIL +
            "</a> for more information — or leave your details below and I'll pass them along.",
        );
        showLeadForm();
      }
    }

    let greeted = false;
    function openPanel() {
      panel.hidden = false;
      root.classList.add("is-open");
      toggle.setAttribute("aria-expanded", "true");
      if (!greeted) {
        greeted = true;
        addMessage(
          "bot",
          "Hi! I'm Diwakar's assistant. Ask me about his experience, skills or projects — or leave your details and I'll pass them along.",
        );
      }
    }
    function closePanel() {
      panel.hidden = true;
      root.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    }
    toggle.addEventListener("click", () => {
      if (panel.hidden) openPanel();
      else closePanel();
      hideHint();
    });

    const hint = document.getElementById("chatbotHint");
    function hideHint() {
      if (hint) hint.classList.remove("is-visible");
    }
    if (hint) {
      setTimeout(() => hint.classList.add("is-visible"), 400);
      setTimeout(hideHint, 3400);
    }

    quickEl.querySelectorAll("button").forEach((btn) => {
      btn.addEventListener("click", () => respondTo(btn.dataset.q));
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = input.value.trim();
      if (!val) return;
      respondTo(val);
      input.value = "";
    });

    leadForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("leadName").value.trim();
      const email = document.getElementById("leadEmail").value.trim();
      const phone = document.getElementById("leadPhone").value.trim();
      if (!name || !email || !phone) return;
      const subject = encodeURIComponent("New inquiry from portfolio chatbot");
      const body = encodeURIComponent(
        "Name: " +
          name +
          "\nEmail: " +
          email +
          "\nPhone: " +
          phone +
          "\n\nSent via the chatbot on battu-portfolio.vercel.app",
      );
      const mailtoUrl =
        "mailto:" +
        LEAD_TO +
        "?cc=" +
        LEAD_CC +
        "&subject=" +
        subject +
        "&body=" +
        body;
      const link = document.createElement("a");
      link.href = mailtoUrl;
      link.click();
      addMessage(
        "bot",
        "Thanks " +
          name.replace(/</g, "&lt;") +
          "! I've opened your email app with these details ready to send to Diwakar.",
      );
      leadForm.hidden = true;
      leadForm.reset();
    });
  })();

  gsap.registerPlugin(ScrollTrigger);

  // Scroll progress bar embedded in the nav pill
  gsap.to("#scrollProgress", {
    width: "100%",
    ease: "none",
    scrollTrigger: {
      trigger: document.body,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
    },
  });

  // Apple-style magnifying dock nav
  (function () {
    const dock = document.getElementById("navDock");
    if (!dock) return;
    const items = Array.from(dock.querySelectorAll(".dock-item"));
    const maxScale = 1.28,
      influence = 70;
    dock.addEventListener("mousemove", (e) => {
      items.forEach((item) => {
        const rect = item.getBoundingClientRect();
        const center = rect.left + rect.width / 2;
        const dist = Math.abs(e.clientX - center);
        const scale = 1 + Math.max(0, 1 - dist / influence) * (maxScale - 1);
        gsap.to(item, {
          scale,
          duration: 0.25,
          ease: "power2.out",
          overwrite: "auto",
        });
      });
    });
    dock.addEventListener("mouseleave", () => {
      gsap.to(items, {
        scale: 1,
        duration: 0.35,
        ease: "power2.out",
        overwrite: "auto",
      });
    });
  })();

  // Hero zoom + text drift
  gsap.to(".hero-media", {
    scale: 1.45,
    yPercent: 0,
    ease: "none",
    scrollTrigger: {
      trigger: ".hero",
      start: "top top",
      end: "bottom top",
      scrub: true,
    },
  });
  gsap.to(".hero-content", {
    y: -90,
    opacity: 0.15,
    ease: "none",
    scrollTrigger: {
      trigger: ".hero",
      start: "top top",
      end: "85% top",
      scrub: true,
    },
  });

  // Generic reveal
  gsap.utils.toArray(".section h2, .eyebrow").forEach((el) => {
    gsap.from(el, {
      y: 35,
      opacity: 0,
      duration: 0.8,
      ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 86%" },
    });
  });

  // Stats
  gsap.from(".stat", {
    y: 90,
    opacity: 0,
    stagger: 0.12,
    duration: 0.9,
    ease: "power3.out",
    scrollTrigger: { trigger: ".stat-grid", start: "top 80%" },
  });
  document.querySelectorAll(".stat").forEach((card) => {
    card.addEventListener("mouseenter", () =>
      gsap.to(card, { y: -6, duration: 0.3, ease: "power2.out" }),
    );
    card.addEventListener("mouseleave", () =>
      gsap.to(card, { y: 0, duration: 0.3, ease: "power2.out" }),
    );
  });

  // About scraps
  gsap.from(".collage .main", {
    scale: 0.9,
    opacity: 0,
    duration: 1,
    scrollTrigger: { trigger: ".collage", start: "top 76%" },
  });

  // Skills hover
  const isMobileViewport = () => window.matchMedia("(max-width:850px)").matches;
  document.querySelectorAll(".skill-row").forEach((row) => {
    const strip = row.querySelector(".skill-strip");
    const points = row.querySelectorAll(".skill-points li");
    function openRow() {
      row.classList.add("is-open");
      gsap.to(strip, { scaleX: 1, duration: 0.35, ease: "power2.out" });
      gsap.to(row.querySelector(".skill-title"), {
        x: 18,
        color: "#111",
        duration: 0.3,
      });
      gsap.fromTo(
        points,
        { opacity: 0, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: 0.4,
          stagger: 0.06,
          ease: "power2.out",
          delay: 0.12,
          overwrite: true,
        },
      );
    }
    function closeRow() {
      row.classList.remove("is-open");
      gsap.to(strip, { scaleX: 0, duration: 0.35, ease: "power2.inOut" });
      gsap.to(row.querySelector(".skill-title"), {
        x: 0,
        color: "#fff",
        duration: 0.3,
      });
      gsap.to(points, { opacity: 0, y: 6, duration: 0.18, overwrite: true });
    }
    row.addEventListener("mouseenter", () => {
      if (!isMobileViewport()) openRow();
    });
    row.addEventListener("mouseleave", () => {
      if (!isMobileViewport()) closeRow();
    });
    row.addEventListener("click", (e) => {
      if (!isMobileViewport()) return;
      const willOpen = !row.classList.contains("is-open");
      // on touch, the first tap opens the row; the title link works once it is open
      if (willOpen && e.target.closest("a")) e.preventDefault();
      else if (e.target.closest("a")) return;
      document.querySelectorAll(".skill-row.is-open").forEach((r) => {
        if (r !== row) r.dispatchEvent(new Event("mobileclose"));
      });
      if (willOpen) openRow();
      else closeRow();
    });
    row.addEventListener("mobileclose", closeRow);
  });

  // Achievement interactivity
  const achievements = [
    [
      "Understand Users",
      "Good design starts with real curiosity about the person on the other end - their goals, frustrations and context, not just their clicks.",
    ],
    [
      "Design, Build, Collaborate",
      "The best work happens in the overlap between design, engineering and product - built together, not handed off.",
    ],
    [
      "Always Curious",
      "Whether it's a new trail or a new tool, staying curious outside work keeps the thinking sharp inside it.",
    ],
    [
      "Explore More",
      "Some of the clearest thinking happens away from the screen - a new place, a new perspective, a reset.",
    ],
    [
      "Small Details, Big Experiences",
      "The gap between good and great usually lives in details most people never consciously notice.",
    ],
    [
      "Research, Listen, Learn",
      "Before reaching for a solution, I make sure I actually understand the problem - through research, interviews and honest listening.",
    ],
    [
      "Fuel for Ideas",
      "A good idea and a good cup of coffee tend to show up together - most breakthroughs happen outside the meeting room.",
    ],
    [
      "From Ideas to Impact",
      "A sketch is worth nothing until it becomes something real that people actually use - that journey is the job.",
    ],
  ];
  let needleAngle = 0;
  const achButtons = document.querySelectorAll(".achievement-points button");
  const wheelIcons = document.querySelectorAll(".wheel-icon");
  const wheelIconsWrap = document.querySelector(".wheel-icons");
  const wheelNeedle = document.querySelector(".wheel-needle");
  function selectAchievement(i) {
    document.querySelector("#achTitle").textContent = achievements[i][0];
    document.querySelector("#achText").textContent = achievements[i][1];
    gsap.fromTo(
      ".ach-panel",
      { y: 10, opacity: 0.4 },
      { y: 0, opacity: 1, duration: 0.35 },
    );
    achButtons.forEach((b) => b.classList.toggle("active", +b.dataset.i === i));
    wheelIcons.forEach((w) =>
      w.classList.toggle("active", +w.dataset.ach === i),
    );
    const target = i * 45;
    const diff = ((target - (needleAngle % 360) + 540) % 360) - 180;
    needleAngle += diff;
    gsap.to(wheelNeedle, {
      rotate: needleAngle,
      duration: 0.5,
      ease: "power3.out",
    });
  }
  achButtons.forEach((btn) => {
    btn.addEventListener("mouseenter", () => selectAchievement(+btn.dataset.i));
    btn.addEventListener("click", () => selectAchievement(+btn.dataset.i));
  });

  // Wheel icons: magnify hovered icon, shrink the rest
  gsap.set(".wheel-icon", { xPercent: -50, yPercent: -50 });
  function magnifyWheelIcon(target) {
    wheelIcons.forEach((icon) => {
      const isTarget = icon === target;
      gsap.to(icon, {
        scale: isTarget ? 1.7 : 0.8,
        opacity: isTarget ? 1 : 0.65,
        zIndex: isTarget ? 5 : 1,
        duration: 0.4,
        ease: "power3.out",
      });
    });
  }
  function resetWheelIcons() {
    gsap.to(wheelIcons, {
      scale: 1,
      opacity: 1,
      zIndex: 1,
      duration: 0.4,
      ease: "power3.out",
    });
  }
  const achievementGrid = document.querySelector(".ach-grid");
  function clearWheelIdle() {
    achievementGrid?.classList.remove("idle");
  }
  let idleClearTimer = null;
  function scheduleIdleClear() {
    clearTimeout(idleClearTimer);
    idleClearTimer = setTimeout(clearWheelIdle, 500);
  }
  function cancelIdleClear() {
    clearTimeout(idleClearTimer);
  }
  wheelIcons.forEach((icon) => {
    icon.addEventListener("mouseenter", () => {
      scheduleIdleClear();
      magnifyWheelIcon(icon);
      if (icon.dataset.ach !== undefined) selectAchievement(+icon.dataset.ach);
    });
    icon.addEventListener("mouseleave", cancelIdleClear);
    icon.addEventListener("click", () => {
      cancelIdleClear();
      clearWheelIdle();
      if (icon.dataset.ach !== undefined) selectAchievement(+icon.dataset.ach);
    });
  });
  wheelIconsWrap.addEventListener("mouseleave", resetWheelIcons);

  // Wheel entrance
  gsap.from(".achievement-stage", {
    scale: 0.92,
    opacity: 0,
    duration: 1,
    ease: "power3.out",
    scrollTrigger: { trigger: ".achievement-stage", start: "top 78%" },
  });

  // Process section - a scroll-driven stacked card deck on desktop (below), a
  // reading list on mobile, short screens and for reduced motion.
  const processSection = document.querySelector(".process");
  const processCardCount = document.querySelectorAll(".process-card").length;
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const isMobileProcess = window.matchMedia("(max-width:850px)").matches;

  // Mobile-only stat card focus: instead of the desktop hover-blur (which sticks
  // "on" after a tap since touchscreens fake :hover), the card nearest the
  // viewport center stays sharp while scrolling and the rest blur, so focus
  // follows scroll position instead of touch.
  if (window.matchMedia("(max-width:850px)").matches) {
    const statCards = document.querySelectorAll(".stat");
    if (statCards.length) {
      let statTicking = false;
      function updateActiveStat() {
        statTicking = false;
        const viewportCenter = window.innerHeight / 2;
        let closest = null,
          closestDist = Infinity;
        statCards.forEach((card) => {
          const rect = card.getBoundingClientRect();
          const dist = Math.abs(rect.top + rect.height / 2 - viewportCenter);
          if (dist < closestDist) {
            closestDist = dist;
            closest = card;
          }
        });
        statCards.forEach((card) =>
          card.classList.toggle("is-blurred", card !== closest),
        );
      }
      function onStatScroll() {
        if (!statTicking) {
          statTicking = true;
          requestAnimationFrame(updateActiveStat);
        }
      }
      updateActiveStat();
      window.addEventListener("scroll", onStatScroll, { passive: true });
      window.addEventListener("resize", onStatScroll);
    }
  }

  // Give the vertically stacked mobile process the same scroll-focus treatment as
  // the impact stats: the milestone closest to the viewport center stays crisp.
  if (window.matchMedia("(max-width:850px)").matches) {
    const processCards = document.querySelectorAll(".process-card");
    if (processCards.length) {
      let processFocusTicking = false;
      function updateProcessFocus() {
        processFocusTicking = false;
        const viewportCenter = window.innerHeight / 2;
        let closest = null,
          closestDist = Infinity;
        processCards.forEach((card) => {
          const rect = card.getBoundingClientRect();
          const dist = Math.abs(rect.top + rect.height / 2 - viewportCenter);
          if (dist < closestDist) {
            closestDist = dist;
            closest = card;
          }
        });
        processCards.forEach((card) =>
          card.classList.toggle("is-blurred", card !== closest),
        );
      }
      function onProcessFocusScroll() {
        if (!processFocusTicking) {
          processFocusTicking = true;
          requestAnimationFrame(updateProcessFocus);
        }
      }
      updateProcessFocus();
      window.addEventListener("scroll", onProcessFocusScroll, {
        passive: true,
      });
      window.addEventListener("resize", onProcessFocusScroll);
    }
  }

  // Desktop process: the section is tall and its stage is sticky; scroll position
  // alone drives the cards (no scroll-jacking), so the page scrolls natively and
  // each card glides up over the last with an ease-out, while cards beneath shrink,
  // lift and dim and the incoming card's text and number trail it (parallax).
  // Short screens, mobile and reduced motion get the plain list instead.
  const processDeck = document.getElementById("processDeck");
  const processCards = processDeck
    ? [...processDeck.querySelectorAll(".process-card")]
    : [];
  let processPinned = null;
  processCards.forEach((card, i) => {
    card.style.setProperty("--i", i);
    card.style.zIndex = i + 1;
    const dim = document.createElement("span");
    dim.className = "process-dim";
    dim.setAttribute("aria-hidden", "true");
    card.appendChild(dim);
  });
  function processFrame() {
    if (!processPinned) return;
    const r = processSection.getBoundingClientRect(),
      span = processSection.offsetHeight - innerHeight,
      N = processCardCount;
    if (r.bottom < -50 || r.top > innerHeight + 50) return;
    const p = Math.min(1, Math.max(0, -r.top / span)),
      f = p * (N - 1),
      H = processCards[0].offsetHeight || 360;
    processCards.forEach((card, i) => {
      const t = i === 0 ? 1 : Math.min(1, Math.max(0, f - (i - 1))); // 0 = waiting below, 1 = landed
      const e = 1 - Math.pow(1 - t, 3);
      const depth = Math.min(3, Math.max(0, f - i)); // cards now resting on top of this one
      card.style.transform =
        "translate3d(0," +
        ((1 - e) * (H + 80) - depth * 16).toFixed(1) +
        "px,0) scale(" +
        (1 - depth * 0.045).toFixed(3) +
        ")";
      card.style.opacity = t <= 0 ? "0" : "1";
      card.lastElementChild.style.opacity = (
        Math.min(depth, 2.5) * 0.26
      ).toFixed(3);
      card.querySelector(".body").style.transform =
        "translate3d(0," + ((1 - e) * 70).toFixed(1) + "px,0)";
      card.querySelector(".process-num").style.transform =
        "translate3d(0," + ((1 - e) * 120 - depth * 8).toFixed(1) + "px,0)";
    });
  }
  let processTick = 0;
  const processOnScroll = () => {
    if (!processTick)
      processTick = requestAnimationFrame(() => {
        processTick = 0;
        processFrame();
      });
  };
  function processCheck() {
    const want =
      !prefersReducedMotion && innerWidth > 850 && innerHeight >= 620;
    if (want === processPinned) return;
    processPinned = want;
    processSection.classList.toggle("pinned", want);
    processSection.classList.toggle("list-view", !want);
    if (!want)
      processCards.forEach((card) => {
        card.style.transform = "";
        card.style.opacity = "";
        card.querySelector(".body").style.transform = "";
        card.querySelector(".process-num").style.transform = "";
      });
    ScrollTrigger.refresh();
    processFrame();
  }
  processCheck();
  processFrame();
  window.addEventListener("scroll", processOnScroll, { passive: true });
  window.addEventListener("resize", () => {
    processCheck();
    processOnScroll();
  });

  // Career scroll sequence - 290-frame aerial drone sequence of a single rider on a
  // winding mountain road (landscape 1920x1080). Scroll controls which frame is painted
  // to a pinned canvas; consecutive frames are close enough together that hard cuts
  // between them read as continuous motion, so no cross-fade blending is needed.
  // On mobile (<=850px, matches the layout breakpoint) the full ~14MB sequence is
  // too heavy for cellular connections, so every 3rd frame is used instead
  // (290->97 frames, ~5MB) - still reads as smooth scroll motion, just a little
  // less granular. Desktop is untouched and keeps all 290 frames.
  const isMobileCareer = window.matchMedia("(max-width:850px)").matches;
  if (!isMobileCareer) {
    const careerFrameStep = isMobileCareer ? 3 : 1;
    const careerFrames = Array.from(
      { length: Math.ceil(290 / careerFrameStep) },
      (_, i) =>
        `assets/final/career_timeline/ezgif-frame-${String(Math.min(i * careerFrameStep + 1, 290)).padStart(3, "0")}.jpg`,
    );

    const careerSection = document.querySelector(".career");
    const careerCanvas = document.querySelector("#careerCanvas");
    const careerCtx = careerCanvas.getContext("2d", { alpha: false });
    const careerLoader = document.querySelector("#careerLoader");
    const careerItems = gsap.utils.toArray(".career-item");
    const careerProgressFill = document.querySelector(".career-progress-fill");
    const careerProgressDots = gsap.utils.toArray(".career-progress-dot");
    const careerProgressLabels = gsap.utils.toArray(
      ".career-progress-labels span",
    );
    const careerImages = [];
    const careerBlurred = [];
    let careerLoaded = 0;
    let careerCurrentFrame = -1;
    let careerFrameIndex = 0;

    // Pre-bake the blurred backdrop once per frame at a small resolution, instead of
    // running an expensive canvas blur filter on every scroll-driven redraw.
    function makeBlurredThumb(img) {
      const targetW = 480;
      const scale = targetW / img.naturalWidth;
      const w = Math.max(1, Math.round(img.naturalWidth * scale));
      const h = Math.max(1, Math.round(img.naturalHeight * scale));
      const off = document.createElement("canvas");
      off.width = w;
      off.height = h;
      const octx = off.getContext("2d");
      octx.filter = "blur(6px) brightness(.58) saturate(.78)";
      octx.drawImage(img, 0, 0, w, h);
      return off;
    }

    // High-DPI canvas sizing. The frame itself remains untouched; only the viewport crop changes.
    function sizeCareerCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = careerCanvas.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (careerCanvas.width !== w || careerCanvas.height !== h) {
        careerCanvas.width = w;
        careerCanvas.height = h;
      }
      drawCareerFrame(careerCurrentFrame < 0 ? 0 : careerCurrentFrame);
    }

    // Paint like CSS background-size: cover on every screen - full-bleed, cropping
    // whichever side needs it. On narrow/portrait screens that means cropping the
    // sides fairly tight since the source is a wide 16:9 frame, but it reads as a
    // proper vertical shot instead of a letterboxed strip with blurred padding.
    function drawCareerFrame(index) {
      const img = careerImages[index];
      if (!img || !img.complete || !img.naturalWidth) return;
      const cw = careerCanvas.width,
        ch = careerCanvas.height;
      careerCtx.clearRect(0, 0, cw, ch);

      const bgScale =
        Math.max(cw / img.naturalWidth, ch / img.naturalHeight) * 1.05;
      const bgW = img.naturalWidth * bgScale,
        bgH = img.naturalHeight * bgScale;
      const blurred =
        careerBlurred[index] || (careerBlurred[index] = makeBlurredThumb(img));
      careerCtx.drawImage(blurred, (cw - bgW) / 2, (ch - bgH) / 2, bgW, bgH);

      const sharpScale = Math.max(
        cw / img.naturalWidth,
        ch / img.naturalHeight,
      );
      const dw = img.naturalWidth * sharpScale,
        dh = img.naturalHeight * sharpScale;
      const dx = (cw - dw) / 2,
        dy = (ch - dh) / 2;
      careerCtx.imageSmoothingEnabled = true;
      careerCtx.imageSmoothingQuality = "high";
      careerCtx.drawImage(img, dx, dy, dw, dh);
      careerCurrentFrame = index;
    }

    // Draw only when the target frame actually changes - GSAP's ticker already
    // batches this to one call per animation frame, so no extra RAF queue is needed.
    function setCareerFrame(index) {
      index = Math.max(0, Math.min(careerFrames.length - 1, index));
      careerFrameIndex = index;
      if (index !== careerCurrentFrame) drawCareerFrame(index);
    }

    // 290 frames (~21MB) is too much to fetch on initial page load, so loading only
    // starts once the user scrolls within reach of the section.
    // On mobile, frames are fetched in small batches rather than all at once, so
    // this section's images don't saturate the connection and starve other
    // in-flight page resources on a slower cellular link. Desktop still fires all
    // requests together as before.
    let careerLoadStarted = false;
    // Blurred backdrops are baked in idle time (after an off-thread decode), so the
    // frames arriving in the background never stall whatever is animating on screen.
    // drawCareerFrame bakes any frame it needs that the queue hasn't reached yet.
    const careerThumbQueue = [];
    let careerThumbBusy = false;
    const careerIdle =
      window.requestIdleCallback ||
      ((cb) => setTimeout(() => cb({ timeRemaining: () => 8 }), 60));
    function bakeCareerThumbs(deadline) {
      while (careerThumbQueue.length && deadline.timeRemaining() > 6) {
        const i = careerThumbQueue.shift(),
          img = careerImages[i];
        if (!careerBlurred[i] && img && img.naturalWidth)
          careerBlurred[i] = makeBlurredThumb(img);
      }
      if (careerThumbQueue.length)
        careerIdle(bakeCareerThumbs, { timeout: 2000 });
      else careerThumbBusy = false;
    }
    function queueCareerThumb(i, img) {
      const add = () => {
        careerThumbQueue.push(i);
        if (!careerThumbBusy) {
          careerThumbBusy = true;
          careerIdle(bakeCareerThumbs, { timeout: 2000 });
        }
      };
      (img.decode ? img.decode() : Promise.resolve()).then(add, add);
    }
    function careerFramesReady() {
      careerLoader?.classList.add("is-ready");
      drawCareerFrame(careerFrameIndex);
      careerIdle(() => ScrollTrigger.refresh(), { timeout: 1500 });
    }
    const CAREER_MOBILE_BATCH_SIZE = 12;
    function loadOneCareerFrame(src, i, onDone) {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        queueCareerThumb(i, img);
        careerLoaded++;
        if (i === 0) {
          sizeCareerCanvas();
          drawCareerFrame(0);
        }
        if (careerLoaded === careerFrames.length) careerFramesReady();
        onDone?.();
      };
      img.onerror = () => onDone?.();
      img.src = src;
      careerImages[i] = img;
    }
    function loadCareerFramesInBatches() {
      let next = 0;
      function loadBatch() {
        const end = Math.min(
          next + CAREER_MOBILE_BATCH_SIZE,
          careerFrames.length,
        );
        let remaining = end - next;
        if (remaining <= 0) return;
        for (let i = next; i < end; i++) {
          loadOneCareerFrame(careerFrames[i], i, () => {
            remaining--;
            if (remaining === 0) {
              next = end;
              if (next < careerFrames.length) loadBatch();
            }
          });
        }
      }
      loadBatch();
    }
    function loadCareerFrames() {
      if (careerLoadStarted) return;
      careerLoadStarted = true;
      if (isMobileCareer) {
        loadCareerFramesInBatches();
        return;
      }
      careerFrames.forEach((src, i) => {
        const img = new Image();
        img.decoding = "async";
        img.onload = () => {
          queueCareerThumb(i, img);
          careerLoaded++;
          if (i === 0) {
            sizeCareerCanvas();
            drawCareerFrame(0);
          }
          if (careerLoaded === careerFrames.length) careerFramesReady();
        };
        img.src = src;
        careerImages[i] = img;
      });
    }
    // Start fetching the 290 frames as soon as the visitor scrolls past the hero,
    // rather than waiting until they're nearly at the career section - the sequence
    // is ~14MB, so it needs a head start to finish downloading in the background
    // before they actually reach the pinned scroll-through.
    const heroSection = document.querySelector(".hero");
    if (heroSection) {
      new IntersectionObserver((entries, obs) => {
        if (
          entries.some((e) => !e.isIntersecting && e.boundingClientRect.top < 0)
        ) {
          loadCareerFrames();
          obs.disconnect();
        }
      }).observe(heroSection);
    }
    // Fallback in case the hero trigger is ever missed (e.g. a direct #career link).
    new IntersectionObserver(
      (entries, obs) => {
        if (entries.some((e) => e.isIntersecting)) {
          loadCareerFrames();
          obs.disconnect();
        }
      },
      { rootMargin: "1500px 0px" },
    ).observe(careerSection);

    window.addEventListener("resize", () =>
      requestAnimationFrame(sizeCareerCanvas),
    );

    // A single scrubbed progress value drives both the road frame and the timeline
    // cards, so the bike's position on the road always matches the active card -
    // two separate scrubs could each lag the raw scroll slightly differently and
    // drift apart during fast scrolling.
    const careerCardCenters = [0.18, 0.5, 0.82];
    const careerPlayhead = { progress: 0 };
    gsap.to(careerPlayhead, {
      progress: 1,
      ease: "none",
      scrollTrigger: {
        trigger: careerSection,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        invalidateOnRefresh: true,
        anticipatePin: 1,
      },
      onUpdate: () => {
        const p = careerPlayhead.progress;
        setCareerFrame(Math.round(p * (careerFrames.length - 1)));
        careerItems.forEach((item, i) => {
          const d = Math.abs(p - careerCardCenters[i]);
          const visible = gsap.utils.clamp(0, 1, 1 - d / 0.17);
          gsap.set(item, {
            opacity: visible,
            y: (1 - visible) * 24,
            scale: 0.99 + visible * 0.01,
          });
        });
        if (careerProgressFill) careerProgressFill.style.width = p * 100 + "%";
        let nearest = 0,
          best = Infinity;
        careerCardCenters.forEach((c, i) => {
          const d = Math.abs(p - c);
          if (d < best) {
            best = d;
            nearest = i;
          }
        });
        careerProgressDots.forEach((el, i) =>
          el.classList.toggle("active", i === nearest),
        );
        careerProgressLabels.forEach((el, i) =>
          el.classList.toggle("active", i === nearest),
        );
        careerItems.forEach((el, i) =>
          el.classList.toggle("active", i === nearest),
        );
      },
    });
  }

  // Work: vertical case list. On desktop the selected case shows in the right column and one is always open;
  // on mobile a case opens right under its own title and closes when tapped again.
  const caseLayout = document.querySelector(".case-layout");
  const caseItems = [...document.querySelectorAll(".case-item")];
  const caseMobile = window.matchMedia("(max-width:850px)");
  const casePanel = (item) =>
    document.getElementById(
      item.querySelector(".case-tab").getAttribute("aria-controls"),
    );
  function showCase(item, animate) {
    caseItems.forEach((it) => {
      const on = it === item,
        panel = casePanel(it);
      it.classList.toggle("is-active", on);
      it.querySelector(".case-tab").setAttribute("aria-expanded", String(on));
      if (!on) {
        panel.querySelectorAll("video").forEach((v) => v.pause());
        panel
          .querySelectorAll("iframe")
          .forEach(
            (f) =>
              f.contentWindow &&
              f.contentWindow.postMessage(
                '{"event":"command","func":"pauseVideo","args":""}',
                "*",
              ),
          );
        panel.hidden = true;
        return;
      }
      if (caseMobile.matches) it.after(panel);
      else caseLayout.append(panel);
      panel.hidden = false;
      if (animate && !prefersReducedMotion)
        gsap.fromTo(
          panel.querySelectorAll(
            ".case-hero,.case-story>*,.case-facts>*,.case-cta",
          ),
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.05,
            ease: "power2.out",
            clearProps: "transform,opacity",
          },
        );
    });
    ScrollTrigger.refresh();
  }
  const firstCase = () => caseItems.find((it) => !it.hidden);
  const activeCase = () =>
    caseItems.find((it) => it.classList.contains("is-active"));
  caseItems.forEach((item) =>
    item.querySelector(".case-tab").addEventListener("click", () => {
      if (item.classList.contains("is-active")) {
        if (caseMobile.matches) showCase(null);
        return;
      }
      showCase(item, true);
      const behavior = prefersReducedMotion ? "auto" : "smooth";
      if (caseMobile.matches) item.scrollIntoView({ block: "start", behavior });
      else if (caseLayout.getBoundingClientRect().top < 0)
        caseLayout.scrollIntoView({ block: "start", behavior });
    }),
  );
  document.querySelectorAll(".case-filter").forEach((btn) =>
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      document
        .querySelectorAll(".case-filter")
        .forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      caseItems.forEach((it) => {
        it.hidden = !(filter === "all" || it.dataset.category === filter);
      });
      document.querySelectorAll(".case-empty").forEach((el) => {
        el.hidden = !!firstCase();
      });
      const active = activeCase();
      if (active && active.hidden)
        showCase(caseMobile.matches ? null : firstCase(), true);
      else if (!active && !caseMobile.matches) showCase(firstCase(), false);
      else ScrollTrigger.refresh();
    }),
  );
  document
    .querySelectorAll(".case-empty-back")
    .forEach((b) =>
      b.addEventListener("click", () =>
        document.querySelector('.case-filter[data-filter="all"]').click(),
      ),
    );
  caseMobile.addEventListener("change", () =>
    showCase(activeCase() || (caseMobile.matches ? null : firstCase()), false),
  );
  if (!caseMobile.matches) showCase(firstCase(), false);

  // About chips
  document.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const wasActive = chip.classList.contains("active");
      document
        .querySelectorAll(".chip")
        .forEach((c) => c.classList.remove("active"));
      if (!wasActive) chip.classList.add("active");
    });
  });

  // Floating tools stay upright on mobile; desktop keeps its wider drifting cloud.
  // The drift only runs while the cloud is near the viewport, so the page isn't
  // animating every frame while visitors are elsewhere.
  const toolButtons = document.querySelectorAll(".tool");
  const toolFloats = [];
  if (window.matchMedia("(max-width:850px)").matches) {
    toolButtons.forEach((el, i) => {
      el.tabIndex = -1;
      toolFloats.push(
        gsap.to(el, {
          y: i % 2 ? 10 : -12,
          x: i % 3 ? 6 : -5,
          duration: 2.4 + i * 0.18,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          paused: true,
        }),
      );
    });
  } else {
    toolButtons.forEach((el, i) => {
      toolFloats.push(
        gsap.to(el, {
          y: i % 2 ? 28 : -24,
          x: i % 3 ? 12 : -10,
          rotation: i % 2 ? 3 : -3,
          duration: 2.6 + i * 0.2,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          paused: true,
        }),
      );
    });
  }
  const toolCloud = document.querySelector(".tool-cloud");
  if (toolCloud && toolFloats.length && "IntersectionObserver" in window) {
    new IntersectionObserver(
      (entries) => {
        const on = entries[entries.length - 1].isIntersecting;
        toolFloats.forEach((t) => (on ? t.play() : t.pause()));
      },
      { rootMargin: "200px 0px" },
    ).observe(toolCloud);
  } else {
    toolFloats.forEach((t) => t.play());
  }

  // Tic Tac Toe vs CPU (medium difficulty: wins/blocks when it can, otherwise a
  // weighted-random pick favoring center/corners, so it's beatable but not dumb)
  (function () {
    const boardEl = document.getElementById("tttBoard");
    const statusEl = document.getElementById("tttStatus");
    const resetBtn = document.getElementById("tttReset");
    if (!boardEl) return;
    const cells = Array.from(boardEl.querySelectorAll(".ttt-cell"));
    const LINES = [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8],
      [0, 3, 6],
      [1, 4, 7],
      [2, 5, 8],
      [0, 4, 8],
      [2, 4, 6],
    ];
    let state, gameOver, locked;

    function checkResult(b) {
      for (const line of LINES) {
        const [a, c, d] = line;
        if (b[a] && b[a] === b[c] && b[a] === b[d])
          return { winner: b[a], line };
      }
      if (b.every((v) => v)) return { winner: "draw", line: null };
      return null;
    }

    function findWinningMove(mark) {
      for (const line of LINES) {
        const vals = line.map((i) => state[i]);
        const marks = vals.filter((v) => v === mark).length;
        const empties = line.filter((i) => !state[i]);
        if (marks === 2 && empties.length === 1) return empties[0];
      }
      return null;
    }

    function cpuChooseMove() {
      let move = findWinningMove("O");
      if (move == null) move = findWinningMove("X");
      if (move == null) {
        const empties = state
          .map((v, i) => (v ? null : i))
          .filter((v) => v !== null);
        const ranked = [4, 0, 2, 6, 8, 1, 3, 5, 7].filter((i) =>
          empties.includes(i),
        );
        move =
          Math.random() < 0.7
            ? ranked[0]
            : empties[Math.floor(Math.random() * empties.length)];
      }
      return move;
    }

    function render() {
      cells.forEach((cell, i) => {
        cell.textContent = state[i] || "";
        cell.className =
          "ttt-cell" + (state[i] === "X" ? " x" : state[i] === "O" ? " o" : "");
        cell.disabled = !!state[i] || gameOver || locked;
      });
    }

    function settle() {
      const result = checkResult(state);
      if (result) {
        gameOver = true;
        render();
        statusEl.classList.remove("is-win", "is-lose", "is-draw");
        if (result.winner === "draw") {
          statusEl.textContent = "It's a draw. Rematch?";
          statusEl.classList.add("is-draw");
        } else if (result.winner === "X") {
          result.line.forEach((i) => cells[i].classList.add("win"));
          statusEl.textContent = "You win! 🎉";
          statusEl.classList.add("is-win");
        } else {
          result.line.forEach((i) => cells[i].classList.add("lose-line"));
          boardEl.classList.add("lose");
          boardEl.addEventListener(
            "animationend",
            () => boardEl.classList.remove("lose"),
            { once: true },
          );
          statusEl.textContent = "CPU wins this one. Try again?";
          statusEl.classList.add("is-lose");
        }
        resetBtn.classList.add("invite");
        return true;
      }
      return false;
    }

    function playerMove(i) {
      if (gameOver || locked || state[i]) return;
      state[i] = "X";
      render();
      if (settle()) return;
      locked = true;
      render();
      statusEl.textContent = "CPU is thinking…";
      setTimeout(() => {
        state[cpuChooseMove()] = "O";
        locked = false;
        render();
        if (settle()) return;
        statusEl.textContent = "Your move (X)";
      }, 450);
    }

    function reset() {
      state = Array(9).fill(null);
      gameOver = false;
      locked = false;
      statusEl.textContent = "Your move (X)";
      statusEl.classList.remove("is-win", "is-lose", "is-draw");
      resetBtn.classList.remove("invite");
      render();
    }

    cells.forEach((cell, i) =>
      cell.addEventListener("click", () => playerMove(i)),
    );
    resetBtn.addEventListener("click", reset);
    reset();
  })();

  // Contact on mobile: the HubSpot form moves into a pop-up sheet opened by a "Send a message" button
  if (window.matchMedia("(max-width:850px)").matches) {
    const wrap = document.querySelector(".contact .hubspot-form-wrap"),
      book = document.querySelector(".mobile-book-cta");
    if (wrap && book) {
      const cta = document.createElement("button");
      cta.type = "button";
      cta.className = "btn mobile-msg-cta";
      cta.innerHTML =
        '<span class="hover-bg"></span><span class="btn-text">Send a message</span>';
      cta.setAttribute("aria-haspopup", "dialog");
      book.after(cta);
      const sheet = document.createElement("div");
      sheet.className = "hs-sheet";
      sheet.innerHTML =
        '<div class="hs-sheet-backdrop"></div><div class="hs-sheet-panel" role="dialog" aria-modal="true" aria-labelledby="hsSheetTitle"><div class="hs-sheet-grip" aria-hidden="true"></div><div class="hs-sheet-head"><div><h3 id="hsSheetTitle">Send a message</h3><p>Tell me what you are building, fixing or trying to understand.</p></div><button type="button" class="hs-sheet-close" aria-label="Close">✕</button></div></div>';
      sheet.querySelector(".hs-sheet-panel").appendChild(wrap);
      document.body.appendChild(sheet);
      const loadForm = () => {
        const t = wrap.querySelector("script[data-lazy-src]");
        if (t && !t.getAttribute("data-loaded")) {
          t.setAttribute("data-loaded", "1");
          const n = document.createElement("script");
          n.src = t.getAttribute("data-lazy-src");
          n.async = true;
          t.after(n);
        }
      };
      const open = () => {
        loadForm();
        sheet.classList.add("open");
        document.documentElement.classList.add("hs-sheet-open");
        setTimeout(() => sheet.querySelector(".hs-sheet-close").focus(), 350);
      };
      const close = () => {
        sheet.classList.remove("open");
        document.documentElement.classList.remove("hs-sheet-open");
        cta.focus();
      };
      cta.addEventListener("click", open);
      sheet.querySelector(".hs-sheet-close").addEventListener("click", close);
      sheet
        .querySelector(".hs-sheet-backdrop")
        .addEventListener("click", close);
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && sheet.classList.contains("open")) close();
      });
      // swipe the sheet down to close
      const panel = sheet.querySelector(".hs-sheet-panel");
      let y0 = null;
      panel.addEventListener(
        "touchstart",
        (e) => {
          y0 = panel.scrollTop <= 0 ? e.touches[0].clientY : null;
        },
        { passive: true },
      );
      panel.addEventListener(
        "touchend",
        (e) => {
          if (y0 !== null && e.changedTouches[0].clientY - y0 > 90) close();
          y0 = null;
        },
        { passive: true },
      );
    }
  }

  // Kind words: two rows drifting in opposite directions; long quotes open in full
  {
    const rows = document.querySelector(".rec-rows"),
      modal = document.querySelector(".rec-modal"),
      pause = document.querySelector(".rec-pause");
    // const originals = [...rows.querySelectorAll(".rec-card")];
    // // "Read more" only where the quote is cut off
    // const markLong = () => rows.querySelectorAll(".rec-card").forEach(c => {
    //     const q = c.querySelector(".rec-quote"), long = q.scrollHeight > q.clientHeight + 2; let more = c.querySelector(".rec-more");
    //     if (long && !more) { more = document.createElement("button"); more.type = "button"; more.className = "rec-more"; more.textContent = "Read more"; more.setAttribute("aria-label", "Read more from " + c.querySelector("strong").textContent); c.append(more); }
    //     if (more) { more.hidden = !long; if (c.hasAttribute("aria-hidden")) more.tabIndex = -1; }
    // });
    if (!prefersReducedMotion) {
      // A second copy of each row makes the loop seamless; it's hidden from keyboard and screen readers
      originals.forEach((c) => {
        const copy = c.cloneNode(true);
        copy.setAttribute("aria-hidden", "true");
        copy.querySelectorAll("a").forEach((l) => (l.tabIndex = -1));
        c.parentNode.append(copy);
      });
      rows.classList.add("is-moving");
      pause.hidden = false;
      pause.addEventListener("click", () => {
        const on = rows.classList.toggle("is-paused");
        pause.setAttribute("aria-pressed", String(on));
        pause.textContent = on ? "Play" : "Pause";
      });
      // Tabbing can scroll a row to reach a card; put it back once focus leaves
      rows.addEventListener("focusout", (e) => {
        if (!rows.contains(e.relatedTarget))
          rows.querySelectorAll(".rec-row").forEach((r) => {
            r.scrollLeft = 0;
          });
      });
    }
    document.fonts.ready.then(markLong);
    window.addEventListener("resize", markLong);
    rows.addEventListener("click", (e) => {
      const more = e.target.closest(".rec-more");
      if (!more) return;
      // const c = more.closest(".rec-card"), full = modal.querySelector(".rec-full");
      full.replaceChildren(
        c.querySelector(".rec-person").cloneNode(true),
        c.querySelector(".rec-quote").cloneNode(true),
      );
      full.querySelectorAll("a").forEach((l) => l.removeAttribute("tabindex"));
      modal.showModal();
    });
    modal
      .querySelector(".rec-close")
      .addEventListener("click", () => modal.close());
    modal.addEventListener("click", (e) => {
      if (e.target !== modal) return;
      const r = modal.getBoundingClientRect();
      if (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      )
        modal.close();
    });
  }

  // Section parallax (desktop): headings, images and background layers drift at
  // different depths as a section passes. Uses the CSS translate property via
  // --py, so it never fights the transform-based reveal animations.
  if (window.matchMedia("(min-width:851px)").matches && !prefersReducedMotion) {
    [
      [".stats-bg", -110],
      [".stats .wrap", 24],
      [".about .collage .main", -36],
      [".about-grid > :not(.collage)", 22],
      [".slogan-bg", -70],
      [".slogan .inner", 34],
      [".skills-head", 28],
      [".achievement-stage", -40],
      [".projects-header", 26],
      [".recommendations .eyebrow", 30],
      [".recommendations h2", 30],
      [".tools .eyebrow", 30],
      [".tools h2", 30],
      [".tool-cloud", -30],
      [".contact-card", 24],
    ].forEach(([sel, amp]) => {
      document.querySelectorAll(sel).forEach((el) => {
        el.setAttribute("data-px", "");
        gsap.fromTo(
          el,
          { "--py": amp + "px" },
          {
            "--py": -amp + "px",
            ease: "none",
            scrollTrigger: {
              trigger: el.closest("section,.contact-footer-scene") || el,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.6,
            },
          },
        );
      });
    });
  }

  // Slogan parallax
  gsap.from(".slogan blockquote", {
    y: 80,
    opacity: 0,
    scrollTrigger: {
      trigger: ".slogan",
      start: "top 65%",
      end: "center center",
      scrub: true,
    },
  });

  // CTAs — position-aware hover: a circle expands from wherever the cursor enters/leaves
  document.querySelectorAll(".navcta, .btn, .social-btn").forEach((button) => {
    const hoverBg = button.querySelector(".hover-bg");
    if (!hoverBg) return;
    const place = (e) => {
      const rect = button.getBoundingClientRect();
      hoverBg.style.left = e.clientX - rect.left + "px";
      hoverBg.style.top = e.clientY - rect.top + "px";
    };
    button.addEventListener("mouseenter", place);
    button.addEventListener("mouseleave", place);
  });

  // Live visitor counter, shared across everyone via a free public hit-counter API
  // (no backend of our own needed). BASE_OFFSET keeps continuity with the number
  // already shown to visitors before this switched from a per-browser localStorage
  // tally to a real shared count. Falls back to the old per-browser approach if the
  // request fails, so the widget never shows nothing.
  (function () {
    const el = document.getElementById("visitorCount");
    if (!el) return;
    const BASE_OFFSET = 1000;
    const key = "battu_portfolio_visitor_count";
    function showFallback() {
      let count = parseInt(localStorage.getItem(key), 10);
      if (!count || isNaN(count)) count = BASE_OFFSET;
      count += 1;
      try {
        localStorage.setItem(key, count);
      } catch (e) {}
      el.textContent = count.toLocaleString();
    }
    fetch(
      "https://abacus.jasoncameron.dev/hit/battu-portfolio.vercel.app/visitors",
    )
      .then((r) => (r.ok ? r.json() : Promise.reject(r)))
      .then((data) => {
        if (typeof data.value !== "number")
          throw new Error("Unexpected response");
        el.textContent = (BASE_OFFSET + data.value).toLocaleString();
      })
      .catch(showFallback);
  })();

  // Morphing-dialog style lightbox — used by the Process step cards
  (function () {
    const lightbox = document.getElementById("lightbox");
    const inner = document.getElementById("lightboxInner");
    const img = document.getElementById("lightboxImg");
    const titleEl = document.getElementById("lightboxTitle");
    const textEl = document.getElementById("lightboxText");
    const closeBtn = document.getElementById("lightboxClose");
    const backdrop = document.getElementById("lightboxBackdrop");
    if (!lightbox) return;

    function openLightbox({ src, title, text }) {
      img.src = src;
      img.alt = title || "";
      img.title = title || "";
      titleEl.textContent = title || "";
      textEl.textContent = text || "";
      lightbox.classList.add("open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      gsap.fromTo(
        lightbox,
        { opacity: 0 },
        { opacity: 1, duration: 0.25, ease: "power2.out" },
      );
      gsap.fromTo(
        inner,
        { scale: 0.88, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.35, ease: "power2.out" },
      );
    }
    function closeLightbox() {
      gsap.to(inner, {
        scale: 0.92,
        opacity: 0,
        duration: 0.2,
        ease: "power2.in",
      });
      gsap.to(lightbox, {
        opacity: 0,
        duration: 0.25,
        ease: "power2.in",
        onComplete: () => {
          lightbox.classList.remove("open");
          lightbox.setAttribute("aria-hidden", "true");
          document.body.style.overflow = "";
        },
      });
    }
    closeBtn.addEventListener("click", closeLightbox);
    backdrop.addEventListener("click", closeLightbox);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && lightbox.classList.contains("open"))
        closeLightbox();
    });

    // Process step cards — click the body copy (not the photo, which links to Instagram) for full detail
    document.querySelectorAll(".process-card").forEach((card) => {
      const body = card.querySelector(".body");
      const cardImg = card.querySelector("img");
      if (!body || !cardImg) return;
      body.style.cursor = "pointer";
      body.addEventListener("click", () => {
        openLightbox({
          src: cardImg.src,
          title: card.querySelector("h3")?.textContent,
          text: card.querySelector("p")?.textContent,
        });
      });
    });
  })();
}
// Smooth scrolling for in-page links. Done here rather than with CSS scroll-behavior:smooth,
// because the CSS rule makes ScrollTrigger mis-measure positions when it refreshes mid-page.
document.addEventListener("click", function (e) {
  const a = e.target.closest && e.target.closest('a[href^="#"]');
  if (
    !a ||
    e.defaultPrevented ||
    e.button ||
    e.metaKey ||
    e.ctrlKey ||
    e.shiftKey
  )
    return;
  const id = a.getAttribute("href").slice(1),
    el = id ? document.getElementById(id) : null;
  if (!el) return;
  e.preventDefault();
  el.scrollIntoView({
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth",
  });
  if (history.pushState) history.pushState(null, "", "#" + id);
});
// GSAP loads with defer, so it is ready by DOMContentLoaded; start just after the first paint
// After setup, measure every scroll trigger against the page as it is now. GSAP's own on-load
// refresh may already have run (GSAP is deferred), and if the page opened scrolled (a #link, a
// reload mid-page) positions taken during setup would be off by that scroll distance.
function startPage() {
  heroEntrance();
  startHeroTypewriter();
  initPage();
  ScrollTrigger.refresh();
  if (document.readyState !== "complete")
    window.addEventListener("load", () => ScrollTrigger.refresh(), {
      once: true,
    });
}
requestAnimationFrame(() =>
  setTimeout(() => {
    if (window.gsap && window.ScrollTrigger) startPage();
    else
      document.addEventListener("DOMContentLoaded", startPage, { once: true });
  }, 0),
);

// Load third-party embeds (HubSpot form, Calendly) only when their section is near the viewport
(function () {
  var tags = document.querySelectorAll("script[data-lazy-src]");
  if (!tags.length) return;
  function load(s) {
    if (s.getAttribute("data-loaded")) return;
    s.setAttribute("data-loaded", "1");
    var n = document.createElement("script");
    n.src = s.getAttribute("data-lazy-src");
    n.async = true;
    s.parentNode.insertBefore(n, s.nextSibling);
  }
  if (!("IntersectionObserver" in window)) {
    tags.forEach(load);
    return;
  }
  // Watch the embed's own element (a display:none widget, e.g. Calendly on mobile, never loads)
  var owners = new Map();
  var io = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        load(owners.get(e.target));
        io.unobserve(e.target);
      });
    },
    { rootMargin: "1200px 0px" },
  );
  var phone = window.matchMedia("(max-width:850px)").matches;
  tags.forEach(function (s) {
    if (phone && s.closest(".hubspot-form-wrap")) return; // mobile: loads when "Send a message" opens the form
    var target =
      s.previousElementSibling || s.nextElementSibling || s.parentNode;
    owners.set(target, s);
    io.observe(target);
  });
})();

// Large decorative background photos load when their section comes within ~1000px of the viewport
(function () {
  var els = document.querySelectorAll("[data-lazy-bg]");
  if (!("IntersectionObserver" in window)) {
    els.forEach(function (e) {
      e.classList.add("bg-in");
    });
    return;
  }
  var io = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("bg-in");
          io.unobserve(e.target);
        }
      });
    },
    { rootMargin: "1000px 0px" },
  );
  els.forEach(function (e) {
    io.observe(e);
  });
})();

document.querySelector(".call-fab").addEventListener("click", function () {
  window.dataLayer = window.dataLayer || [];
  (function () {
    dataLayer.push(arguments);
  })("event", "call_click", {
    send_to: "G-DQBPK8FQXH",
    transport_type: "beacon",
  });
});
