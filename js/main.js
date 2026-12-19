(function () {
  const CFG = window.KONOHA_CONFIG || {};
  const BN = window.KONOHA_BN || {};
  const EN_MSG = window.KONOHA_EN_MSG || {};
  const nodes = document.querySelectorAll("[data-i18n]");
  const EN = {};
  nodes.forEach(n => { EN[n.dataset.i18n] = n.innerHTML; });
  Object.assign(EN, EN_MSG);

  let lang = "en";
  const t = key => (lang === "bn" ? BN[key] : EN[key]) || EN[key] || key;

  function setLang(next) {
    lang = next === "bn" ? "bn" : "en";
    document.documentElement.lang = lang;
    nodes.forEach(n => {
      const k = n.dataset.i18n;
      const val = lang === "bn" ? BN[k] : EN[k];
      if (val !== undefined) n.innerHTML = val;
    });
    document.querySelectorAll(".lang-toggle button").forEach(b =>
      b.classList.toggle("active", b.dataset.lang === lang));
    renderCalendlyPlaceholder();
    try { localStorage.setItem("konoha-lang", lang); } catch (e) {}
  }

  document.querySelectorAll(".lang-toggle button").forEach(b =>
    b.addEventListener("click", () => setLang(b.dataset.lang)));

  /* ---------- nav ---------- */
  const nav = document.querySelector(".nav");
  const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 20);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const menuBtn = document.getElementById("menuBtn");
  const navLinks = document.getElementById("navLinks");
  menuBtn.addEventListener("click", () => navLinks.classList.toggle("open"));
  navLinks.querySelectorAll("a").forEach(a => a.addEventListener("click", () => navLinks.classList.remove("open")));

  /* ---------- business tabs ---------- */
  document.querySelectorAll(".tab").forEach(tab => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach(x => x.classList.remove("active"));
      document.querySelectorAll(".tab-panel").forEach(p => p.classList.remove("active"));
      tab.classList.add("active");
      const panel = document.getElementById("panel-" + tab.dataset.tab);
      panel.classList.add("active");
      panel.querySelectorAll(".reveal").forEach(el => el.classList.add("in"));
    });
  });

  /* ---------- contact switch ---------- */
  document.querySelectorAll(".cs-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".cs-btn").forEach(x => x.classList.remove("active"));
      document.querySelectorAll(".cs-panel").forEach(p => p.classList.remove("active"));
      btn.classList.add("active");
      document.querySelector('.cs-panel[data-panel="' + btn.dataset.cs + '"]').classList.add("active");
      if (btn.dataset.cs === "cal") loadCalendly();
    });
  });
  // Any "Book a call" link opens the calendar tab
  document.querySelectorAll('a[href="#contact"][data-i18n="nav.cta"]').forEach(a =>
    a.addEventListener("click", () => document.querySelector('.cs-btn[data-cs="cal"]').click()));

  /* ---------- Calendly ---------- */
  const mount = document.getElementById("calendlyMount");
  let calLoaded = false;
  function renderCalendlyPlaceholder() {
    if (CFG.CALENDLY_URL) return;
    mount.innerHTML = '<div class="cal-placeholder"><div><strong>' + t("cal.t") + "</strong>" + t("cal.d") + "</div></div>";
  }
  function loadCalendly() {
    if (!CFG.CALENDLY_URL || calLoaded) return;
    calLoaded = true;
    mount.innerHTML = "";
    const widget = document.createElement("div");
    widget.className = "calendly-inline-widget";
    widget.style.cssText = "min-width:280px;height:680px";
    widget.dataset.url = CFG.CALENDLY_URL + (CFG.CALENDLY_URL.includes("?") ? "&" : "?") +
      "hide_gdpr_banner=1&primary_color=123b29";
    mount.appendChild(widget);
    const s = document.createElement("script");
    s.src = "https://assets.calendly.com/assets/external/widget.js";
    s.async = true;
    document.body.appendChild(s);
  }
  renderCalendlyPlaceholder();

  /* ---------- contact form (Web3Forms) ---------- */
  const form = document.getElementById("contactForm");
  const status = document.getElementById("formStatus");
  const setStatus = (msg, cls) => { status.textContent = msg; status.className = "form-status " + (cls || ""); };

  form.addEventListener("submit", async e => {
    e.preventDefault();
    const data = new FormData(form);
    if (data.get("botcheck")) return;
    const email = (data.get("email") || "").trim();
    if (!data.get("name").trim() || !/^\S+@\S+\.\S+$/.test(email) || !data.get("message").trim()) {
      setStatus(t("msg.invalid"), "err"); return;
    }
    if (!CFG.WEB3FORMS_ACCESS_KEY || CFG.WEB3FORMS_ACCESS_KEY.startsWith("YOUR_")) {
      setStatus(t("msg.nokey"), "err"); return;
    }
    const payload = Object.fromEntries(data.entries());
    delete payload.botcheck;
    payload.access_key = CFG.WEB3FORMS_ACCESS_KEY;
    payload.subject = (CFG.EMAIL_SUBJECT || "New enquiry") + " · " + payload.client_type;
    payload.from_name = "KONOHA Website";
    payload.replyto = email;
    payload.site_language = lang === "bn" ? "Bangla" : "English";

    const btn = form.querySelector("button[type=submit]");
    btn.disabled = true;
    setStatus(t("msg.sending"));
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload)
      });
      const json = await res.json();
      if (json.success) { form.reset(); setStatus(t("msg.ok"), "ok"); }
      else setStatus(t("msg.err"), "err");
    } catch (err) {
      setStatus(t("msg.err"), "err");
    } finally {
      btn.disabled = false;
    }
  });

  /* ---------- reveal on scroll ---------- */
  const io = "IntersectionObserver" in window ? new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
  }, { threshold: 0.12 }) : null;
  document.querySelectorAll(".reveal").forEach(el => io ? io.observe(el) : el.classList.add("in"));

  document.getElementById("year").textContent = new Date().getFullYear();

  /* ---------- initial language ---------- */
  let saved = null;
  try { saved = localStorage.getItem("konoha-lang"); } catch (e) {}
  if (saved === "bn") setLang("bn");
})();
