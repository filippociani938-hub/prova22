const CALENDLY_URL = "https://calendly.com/INSERISCI-TUO-LINK"; // <-- cambia qui

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

document.addEventListener("DOMContentLoaded", () => {
  // Year
  const y = document.getElementById("year");
  if (y) y.textContent = String(new Date().getFullYear());

  setupMobileMenu();
  setupCalendlyLinks();
  setupRevealOnScroll();
  setupCounters();
  setupFAQ();
  setupForm();
  setupBackToTop();
  setupVideoToggle();
});

/* --- Mobile menu --- */
function setupMobileMenu(){
  const burger = document.querySelector(".nav__burger");
  const panel = document.getElementById("navPanel");
  if (!burger || !panel) return;

  const open = () => {
    panel.hidden = false;
    burger.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
  };
  const close = () => {
    panel.hidden = true;
    burger.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  };

  burger.addEventListener("click", () => {
    const expanded = burger.getAttribute("aria-expanded") === "true";
    expanded ? close() : open();
  });

  panel.addEventListener("click", (e) => {
    if (e.target === panel) close();
  });

  panel.querySelectorAll("a").forEach(a => a.addEventListener("click", () => close()));

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && burger.getAttribute("aria-expanded") === "true") close();
  });
}

/* --- Calendly links --- */
function setupCalendlyLinks(){
  document.querySelectorAll("[data-calendly]").forEach(el => {
    el.setAttribute("href", CALENDLY_URL);
    el.setAttribute("target", "_blank");
    el.setAttribute("rel", "noopener noreferrer");
  });
}

/* --- Reveal on scroll --- */
function setupRevealOnScroll(){
  const els = document.querySelectorAll(".reveal");
  if (!els.length || prefersReducedMotion) {
    els.forEach(el => el.classList.add("is-visible"));
    return;
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting){
        entry.target.classList.add("is-visible");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  els.forEach(el => io.observe(el));
}

/* --- Counter formatting --- */
function formatValue(n, opts){
  const prefix = opts.prefix || "";
  const suffix = opts.suffix || "";
  const fmt = opts.format || "plain";

  if (fmt === "compact"){
    // 120000 -> 120k, 1200000 -> 1.2M (IT style)
    if (n >= 1_000_000){
      const v = Math.round((n / 100_000)) / 10; // 1 decimal
      return `${prefix}${v}M${suffix}`;
    }
    if (n >= 1_000){
      const v = Math.round(n / 100) / 10; // 1 decimal
      const clean = String(v).endsWith(".0") ? String(Math.round(v)) : String(v);
      return `${prefix}${clean}k${suffix}`;
    }
    return `${prefix}${n}${suffix}`;
  }

  return `${prefix}${n}${suffix}`;
}

/* --- Counters --- */
function setupCounters(){
  const counters = document.querySelectorAll("[data-counter]");
  if (!counters.length) return;

  const animate = (el) => {
    const target = Number(el.dataset.target || "0");
    const out = el.querySelector("[data-count]");
    if (!out) return;

    const opts = {
      prefix: el.dataset.prefix || "",
      suffix: el.dataset.suffix || "",
      format: el.dataset.format || "plain"
    };

    if (prefersReducedMotion){
      out.textContent = formatValue(target, opts);
      return;
    }

    const duration = 1100;
    const start = performance.now();
    const from = 0;

    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const value = Math.round(from + (target - from) * eased);
      out.textContent = formatValue(value, opts);
      if (t < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  };

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting){
        animate(entry.target);
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.25 });

  counters.forEach(c => io.observe(c));
}

/* --- FAQ accordion (se presente) --- */
function setupFAQ(){
  const items = document.querySelectorAll(".faq__item");
  if (!items.length) return;

  items.forEach((item) => {
    const q = item.querySelector(".faq__q");
    const a = item.querySelector(".faq__a");
    if (!q || !a) return;

    q.addEventListener("click", () => {
      const open = item.getAttribute("data-open") === "true";

      items.forEach(i => {
        if (i !== item){
          i.setAttribute("data-open", "false");
          const iq = i.querySelector(".faq__q");
          const ia = i.querySelector(".faq__a");
          if (iq) iq.setAttribute("aria-expanded", "false");
          if (ia) ia.hidden = true;
        }
      });

      item.setAttribute("data-open", String(!open));
      q.setAttribute("aria-expanded", String(!open));
      a.hidden = open;
    });
  });
}

/* --- Form validation placeholder --- */
function setupForm(){
  const form = document.getElementById("leadForm");
  if (!form) return;
  const status = form.querySelector(".form__status");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (status) status.textContent = "";

    const data = Object.fromEntries(new FormData(form).entries());
    const errors = [];
    if (!data.name || String(data.name).trim().length < 2) errors.push("Inserisci un nome valido.");
    if (!data.email || !String(data.email).includes("@")) errors.push("Inserisci un’email valida.");
    if (!data.goal || String(data.goal).trim().length < 3) errors.push("Inserisci un obiettivo.");
    if (!data.budget) errors.push("Seleziona un budget.");
    if (!data.message || String(data.message).trim().length < 6) errors.push("Scrivi un messaggio più dettagliato.");

    if (errors.length){
      if (status) status.textContent = errors[0];
      return;
    }

    form.reset();
    if (status) status.textContent = "Richiesta inviata. Ti contatteremo a breve.";
  });
}

/* --- Back to top --- */
function setupBackToTop(){
  const btn = document.querySelector("[data-backtop]");
  if (!btn) return;

  const onScroll = () => { btn.hidden = !(window.scrollY > 600); };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  btn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
  });
}

/* --- Video toggle --- */
function setupVideoToggle(){
  const btn = document.querySelector("[data-video-toggle]");
  const video = document.querySelector(".video-card__video");
  if (!btn || !video) return;

  const icon = btn.querySelector(".icon");
  btn.addEventListener("click", async () => {
    if (video.paused){
      try { await video.play(); } catch(_) {}
      btn.setAttribute("aria-label", "Pausa video");
      if (icon) icon.textContent = "⏸";
    } else {
      video.pause();
      btn.setAttribute("aria-label", "Riproduci video");
      if (icon) icon.textContent = "▶";
    }
  });
}