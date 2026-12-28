// Md Toshin Islam Sagor — Dual-Profile Portfolio + Sveltia CMS JSON Hydration
(() => {
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const esc = (s) =>
    String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const getPath = (obj, path) =>
    path.split(".").reduce((acc, k) => (acc && acc[k] !== undefined ? acc[k] : undefined), obj);

  // Navbar scroll state
  const nav = document.getElementById("nav");
  if (nav) {
    const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  // Mobile menu
  const toggle = document.getElementById("navToggle");
  const links = document.getElementById("navLinks");
  if (toggle && links && nav) {
    toggle.addEventListener("click", () => {
      links.classList.toggle("open");
      nav.classList.toggle("menu-open");
    });
    links.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => {
        links.classList.remove("open");
        nav.classList.remove("menu-open");
      })
    );
  }

  // Smooth fade when switching between Marine Engineer and Digital Marketer pages
  document.querySelectorAll("[data-switch-page]").forEach((link) => {
    link.addEventListener("click", (e) => {
      if (link.classList.contains("is-active")) {
        e.preventDefault();
        return;
      }
      e.preventDefault();
      const href = link.getAttribute("href");
      document.body.classList.add("page-leaving");
      setTimeout(() => {
        window.location.href = href;
      }, 180);
    });
  });

  // Active section spy
  const sections = [...document.querySelectorAll("section[id]")];
  const navAnchors = links ? [...links.querySelectorAll('a[href^="#"]:not(.btn)')] : [];
  if (sections.length && navAnchors.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            navAnchors.forEach((a) =>
              a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id)
            );
          }
        });
      },
      { rootMargin: "-42% 0px -52% 0px" }
    );
    sections.forEach((s) => spy.observe(s));
  }

  // Reveal on scroll
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("visible");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.1 }
  );
  const observeReveals = (root = document) => {
    root.querySelectorAll(".reveal:not(.visible)").forEach((el, idx) => {
      el.style.transitionDelay = (idx % 4) * 60 + "ms";
      io.observe(el);
    });
  };
  observeReveals();

  // Animated counters
  const countIO = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        const target = parseFloat(el.dataset.count);
        const dec = parseInt(el.dataset.decimals || "0", 10);
        const suffix = el.dataset.suffix || "";
        const start = performance.now();
        const dur = 1200;
        const step = (t) => {
          const p = Math.min((t - start) / dur, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = (target * eased).toFixed(dec) + suffix;
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
        countIO.unobserve(el);
      });
    },
    { threshold: 0.4 }
  );
  document.querySelectorAll("[data-count]").forEach((el) => countIO.observe(el));

  // Project filter (works for both static fallback and JSON-rendered cards)
  const bindProjectFilters = () => {
    const filters = document.querySelectorAll(".filter");
    if (!filters.length) return;
    filters.forEach((btn) => {
      btn.onclick = () => {
        filters.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const f = btn.dataset.filter;
        document.querySelectorAll("#projects .project").forEach((p) => {
          const cats = (p.dataset.cat || "").split(/\s+/);
          const show = f === "all" || cats.includes(f);
          p.classList.toggle("hide", !show);
          if (show) p.classList.add("visible");
        });
      };
    });
  };
  bindProjectFilters();

  // Pause other videos when one starts playing
  const videos = document.querySelectorAll("video");
  videos.forEach((vid) => {
    vid.addEventListener("play", () => {
      videos.forEach((other) => {
        if (other !== vid && !other.paused) other.pause();
      });
    });
  });

  // Lightbox
  const lb = document.getElementById("lightbox");
  const lbImg = document.getElementById("lbImg");
  const lbCap = document.getElementById("lbCap");
  if (lb && lbImg) {
    const close = () => {
      lb.classList.remove("open");
      lb.setAttribute("aria-hidden", "true");
    };
    document.querySelectorAll("[data-full]").forEach((el) =>
      el.addEventListener("click", () => {
        lbImg.src = el.dataset.full;
        const alt = el.querySelector("img")?.alt || "";
        lbImg.alt = alt;
        if (lbCap) lbCap.textContent = alt;
        lb.classList.add("open");
        lb.setAttribute("aria-hidden", "false");
      })
    );
    lb.addEventListener("click", (e) => {
      if (e.target !== lbImg) close();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") close();
    });
  }

  // =========================================================
  // Dynamic CMS Content Hydration (./data/profile.json & ./data/projects.json)
  // =========================================================
  const hydrateProfile = async () => {
    try {
      const res = await fetch("./data/profile.json", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();

      document.querySelectorAll("[data-cms]").forEach((el) => {
        const val = getPath(data, el.dataset.cms);
        if (typeof val === "string" && val.trim()) el.textContent = val;
      });
      document.querySelectorAll("[data-cms-src]").forEach((el) => {
        const val = getPath(data, el.dataset.cmsSrc);
        if (val) el.setAttribute("src", val);
      });
      document.querySelectorAll("[data-cms-href]").forEach((el) => {
        const val = getPath(data, el.dataset.cmsHref);
        if (val) el.setAttribute("href", val);
      });
      document.querySelectorAll("[data-cms-mailto]").forEach((el) => {
        const val = getPath(data, el.dataset.cmsMailto);
        if (val) el.setAttribute("href", "mailto:" + val);
      });

      // Marine metrics
      const metricsEl = document.getElementById("marineMetrics");
      if (metricsEl && Array.isArray(data.marine?.metrics)) {
        metricsEl.innerHTML = data.marine.metrics
          .map((m) => `<div class="hero-metric"><b>${esc(m.value)}</b><span>${esc(m.label)}</span></div>`)
          .join("");
      }

      // Marine sea service record
      const seaEl = document.getElementById("seaRecord");
      const ss = data.marine?.sea_service;
      if (seaEl && ss) {
        seaEl.innerHTML = `
          <div class="sea-record__head">
            <h3>⚓ ${esc(ss.vessel)} &nbsp;<span class="muted" style="font-size:0.9rem;font-weight:500;">(${esc(ss.engine)})</span></h3>
            <span class="status-pill">${esc(ss.status)}</span>
          </div>
          <div class="sea-record__grid">
            <div class="sea-cell"><small>Rank</small><b>${esc(ss.rank)}</b><span>${esc(ss.department)}</span></div>
            <div class="sea-cell"><small>Ship Manager</small><b>${esc(ss.manager)}</b><span>${esc(ss.manager_sub)}</span></div>
            <div class="sea-cell"><small>Vessel Type &amp; Flag</small><b>${esc(ss.type_flag)}</b><span>${esc(ss.grt)}</span></div>
            <div class="sea-cell"><small>Duration Onboard</small><b>${esc(ss.duration)}</b><span>${esc(ss.dates)}</span></div>
          </div>`;
      }

      // Marine machinery chips
      const machEl = document.getElementById("machineryChips");
      if (machEl && Array.isArray(data.marine?.machinery)) {
        machEl.innerHTML = data.marine.machinery.map((s) => `<span class="chip">${esc(s)}</span>`).join("");
      }

      // Marine documents
      const docEl = document.getElementById("docList");
      if (docEl && Array.isArray(data.marine?.documents)) {
        docEl.innerHTML = data.marine.documents
          .map(
            (d) => `
            <div class="doc-row">
              <div><b>${esc(d.name)}</b><small>${esc(d.meta)}</small></div>
              <span class="doc-valid">${esc(d.valid)}</span>
            </div>`
          )
          .join("");
      }

      // Marine timeline
      const tlEl = document.getElementById("marineTimeline");
      if (tlEl && Array.isArray(data.marine?.timeline)) {
        tlEl.innerHTML = data.marine.timeline
          .map(
            (t) => `
            <div class="tl reveal visible">
              <span class="tl__date mono">${esc(t.date)}</span>
              <h4>${esc(t.title)}</h4>
              <p>${esc(t.description)}</p>
            </div>`
          )
          .join("");
      }

      // Marketing experience
      const expEl = document.getElementById("expList");
      if (expEl && Array.isArray(data.marketing?.experience)) {
        expEl.innerHTML = data.marketing.experience
          .map(
            (ex) => `
            <article class="exp-card reveal visible">
              <div class="exp-card__top">
                <div>
                  <h4>${esc(ex.role)}</h4>
                  <p class="exp-card__org">${esc(ex.org)}</p>
                </div>
                <span class="exp-card__date mono">${esc(ex.period)}</span>
              </div>
              <ul>${(ex.bullets || []).map((b) => `<li>${esc(b)}</li>`).join("")}</ul>
            </article>`
          )
          .join("");
      }

      // Marketing live platforms
      const platEl = document.getElementById("livePlatforms");
      if (platEl && Array.isArray(data.marketing?.live_platforms)) {
        platEl.innerHTML = data.marketing.live_platforms
          .map((p) => `<a href="${esc(p.url)}" target="_blank" class="live-pill">${esc(p.label)} ↗</a>`)
          .join("");
      }
    } catch {
      // Static HTML fallback remains visible when opened via file://
    }
  };

  const hydrateProjects = async () => {
    const grid = document.getElementById("projects");
    if (!grid) return;
    try {
      const res = await fetch("./data/projects.json", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      const items = Array.isArray(data.items) ? data.items : Array.isArray(data) ? data : [];
      if (!items.length) return;

      grid.innerHTML = items
        .map((p) => {
          const cats = Array.isArray(p.category) ? p.category.join(" ") : String(p.category || "web");
          const hasLive = Boolean(p.live_link && p.live_link.trim());
          const hasGh = Boolean(p.github_link && p.github_link.trim());
          const liveLabel = p.link_label && p.link_label.trim() ? p.link_label : "Live Demo ↗";

          let linksHtml = "";
          if (hasLive || hasGh) {
            linksHtml = `<div class="project__links">
              ${hasLive ? `<a href="${esc(p.live_link)}" target="_blank" rel="noopener">${esc(liveLabel)}</a>` : ""}
              ${hasGh ? `<a href="${esc(p.github_link)}" target="_blank" rel="noopener" class="project__gh">GitHub ↗</a>` : ""}
            </div>`;
          }

          return `
            <article class="project reveal visible" data-cat="${esc(cats)}">
              <div class="project__img"><img src="${esc(p.image)}" alt="${esc(p.title)}" loading="lazy" /></div>
              <div class="project__body">
                <span class="tag">${esc(p.tag)}</span>
                <h4>${esc(p.title)}</h4>
                <p>${esc(p.description)}</p>
                ${linksHtml}
              </div>
            </article>`;
        })
        .join("");

      bindProjectFilters();
    } catch {
      // Static HTML fallback remains visible when opened via file://
    }
  };

  hydrateProfile();
  hydrateProjects();
})();
