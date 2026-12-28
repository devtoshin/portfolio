// Md Toshin Islam Sagor — Dual-Profile Portfolio + Full Sveltia CMS Hydration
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

  // Smooth fade when switching pages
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
      }, 170);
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
    { threshold: 0.08 }
  );
  document.querySelectorAll(".reveal").forEach((el, idx) => {
    el.style.transitionDelay = (idx % 4) * 50 + "ms";
    io.observe(el);
  });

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
        const dur = 1100;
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

  // Project filters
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

  // Video auto-pause (ignores ambient muted background videos)
  const bindVideos = () => {
    const playerVideos = [...document.querySelectorAll("video[controls]")];
    playerVideos.forEach((vid) => {
      vid.onplay = () => {
        playerVideos.forEach((other) => {
          if (other !== vid && !other.paused) other.pause();
        });
      };
    });
  };
  bindVideos();

  // Lightbox (event delegation so dynamically added certificates/gallery photos work automatically)
  const lb = document.getElementById("lightbox");
  const lbImg = document.getElementById("lbImg");
  const lbCap = document.getElementById("lbCap");
  if (lb && lbImg) {
    const close = () => {
      lb.classList.remove("open");
      lb.setAttribute("aria-hidden", "true");
    };
    document.addEventListener("click", (e) => {
      const trigger = e.target.closest("[data-full]");
      if (!trigger) return;
      lbImg.src = trigger.dataset.full;
      const alt = trigger.querySelector("img")?.alt || "";
      lbImg.alt = alt;
      if (lbCap) lbCap.textContent = alt;
      lb.classList.add("open");
      lb.setAttribute("aria-hidden", "false");
    });
    lb.addEventListener("click", (e) => {
      if (e.target !== lbImg) close();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") close();
    });
  }

  // Shared binder for data-cms* attributes
  const bindSimpleFields = (data) => {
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
  };

  // =========================================================
  // 1. MARINE ENGINEERING PAGE HYDRATION
  // =========================================================
  const hydrateMarine = async () => {
    try {
      const [profRes, mediaRes] = await Promise.all([
        fetch("./data/marine-profile.json", { cache: "no-store" }),
        fetch("./data/marine-media.json", { cache: "no-store" }),
      ]);

      if (profRes.ok) {
        const data = await profRes.json();
        bindSimpleFields(data);

        const phonesEl = document.getElementById("marinePhones");
        if (phonesEl && (data.phone_primary || data.phone_secondary)) {
          phonesEl.textContent = [data.phone_primary, data.phone_secondary].filter(Boolean).join(" · ");
        }
        const waEl = document.getElementById("marineWaLabel");
        if (waEl && data.phone_secondary) {
          waEl.textContent = `${data.phone_secondary} · in/toshinislam`;
        }

        const metricsEl = document.getElementById("marineMetrics");
        if (metricsEl && Array.isArray(data.metrics)) {
          metricsEl.innerHTML = data.metrics
            .map((m) => `<div class="hero-metric"><b>${esc(m.value)}</b><span>${esc(m.label)}</span></div>`)
            .join("");
        }

        const seaWrap = document.getElementById("seaRecords");
        if (seaWrap && Array.isArray(data.sea_services) && data.sea_services.length) {
          seaWrap.innerHTML = data.sea_services
            .map(
              (ss) => `
              <div class="sea-record reveal visible">
                <div class="sea-record__head">
                  <h3>${esc(ss.vessel)} <span class="muted mono" style="font-size:0.82rem;font-weight:500;">(${esc(ss.engine)})</span></h3>
                  <span class="status-pill">${esc(ss.status)}</span>
                </div>
                <div class="sea-record__grid">
                  <div class="sea-cell"><small>Rank</small><b>${esc(ss.rank)}</b><span>${esc(ss.department)}</span></div>
                  <div class="sea-cell"><small>Ship Manager</small><b>${esc(ss.manager)}</b><span>${esc(ss.manager_sub || "")}</span></div>
                  <div class="sea-cell"><small>Vessel Type &amp; Flag</small><b>${esc(ss.type_flag)}</b><span>${esc(ss.grt)}</span></div>
                  <div class="sea-cell"><small>Duration Onboard</small><b>${esc(ss.duration)}</b><span>${esc(ss.dates)}</span></div>
                </div>
              </div>`
            )
            .join("");
        }

        const machEl = document.getElementById("machineryChips");
        if (machEl && Array.isArray(data.machinery)) {
          machEl.innerHTML = data.machinery.map((s) => `<span class="chip">${esc(s)}</span>`).join("");
        }

        const docEl = document.getElementById("docList");
        if (docEl && Array.isArray(data.documents)) {
          docEl.innerHTML = data.documents
            .map(
              (d) => `
              <div class="doc-row">
                <div><b>${esc(d.name)}</b><small>${esc(d.meta)}</small></div>
                <span class="doc-valid">${esc(d.valid)}</span>
              </div>`
            )
            .join("");
        }

        const tlEl = document.getElementById("marineTimeline");
        if (tlEl && Array.isArray(data.timeline)) {
          tlEl.innerHTML = data.timeline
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
      }

      if (mediaRes.ok) {
        const media = await mediaRes.json();

        const vidWrap = document.getElementById("marineVideos");
        if (vidWrap && Array.isArray(media.videos) && media.videos.length) {
          const [first, ...rest] = media.videos;
          const renderCard = (v, showDesc) => `
            <article class="video-card reveal visible">
              <div class="video-wrap">
                <video controls preload="metadata" poster="${esc(v.thumbnail)}" playsinline>
                  <source src="${esc(v.video_url)}" type="video/mp4" />
                </video>
              </div>
              <div class="video-card__body">
                <span class="video-card__tag">${esc(v.tag)}</span>
                <h4>${esc(v.title)}</h4>
                ${showDesc && v.description ? `<p>${esc(v.description)}</p>` : ""}
              </div>
            </article>`;
          vidWrap.innerHTML =
            renderCard(first, true) +
            (rest.length ? `<div class="video-stack">${rest.map((v) => renderCard(v, false)).join("")}</div>` : "");
          bindVideos();
        }

        const stcwEl = document.getElementById("stcwGrid");
        if (stcwEl && Array.isArray(media.stcw)) {
          stcwEl.innerHTML = media.stcw
            .map(
              (c) => `
              <div class="stcw__item reveal visible">
                <span class="stcw__num">${esc(c.code)}</span>
                <div>${esc(c.title)}<small>${esc(c.meta)}</small></div>
              </div>`
            )
            .join("");
        }

        const certsEl = document.getElementById("marineCerts");
        if (certsEl && Array.isArray(media.certificates)) {
          certsEl.innerHTML = media.certificates
            .map(
              (c) => `
              <button class="cert-card reveal visible" data-full="${esc(c.image)}">
                <img src="${esc(c.image)}" alt="${esc(c.title)}" loading="lazy" />
                <div class="cert-card__body"><b>${esc(c.title)}</b><small>${esc(c.meta)}</small></div>
              </button>`
            )
            .join("");
        }

        const galEl = document.getElementById("marineGallery");
        if (galEl && Array.isArray(media.gallery)) {
          galEl.innerHTML = media.gallery
            .map(
              (g) => `
              <button class="g reveal visible" data-full="${esc(g.image)}">
                <img src="${esc(g.image)}" alt="${esc(g.caption)}" loading="lazy" />
              </button>`
            )
            .join("");
        }
      }
    } catch {
      // Static HTML fallback remains visible when opened via file://
    }
  };

  // =========================================================
  // 2. DIGITAL MARKETING PAGE HYDRATION
  // =========================================================
  const hydrateMarketing = async () => {
    try {
      const [profRes, projRes, certRes] = await Promise.all([
        fetch("./data/marketing-profile.json", { cache: "no-store" }),
        fetch("./data/projects.json", { cache: "no-store" }),
        fetch("./data/marketing-certs.json", { cache: "no-store" }),
      ]);

      if (profRes.ok) {
        const data = await profRes.json();
        bindSimpleFields(data);

        const expEl = document.getElementById("expList");
        if (expEl && Array.isArray(data.experience)) {
          expEl.innerHTML = data.experience
            .map(
              (ex) => `
              <article class="exp-card reveal visible">
                <div class="exp-card__top">
                  <div><h4>${esc(ex.role)}</h4><p class="exp-card__org">${esc(ex.org)}</p></div>
                  <span class="exp-card__date mono">${esc(ex.period)}</span>
                </div>
                <ul>${(ex.bullets || []).map((b) => `<li>${esc(b)}</li>`).join("")}</ul>
              </article>`
            )
            .join("");
        }

        const platEl = document.getElementById("livePlatforms");
        if (platEl && Array.isArray(data.live_platforms)) {
          platEl.innerHTML = data.live_platforms
            .map((p) => `<a href="${esc(p.url)}" target="_blank" rel="noopener" class="live-pill">${esc(p.label)} ↗</a>`)
            .join("");
        }

        const testiEl = document.getElementById("marketingTestimonials");
        if (testiEl && Array.isArray(data.testimonials)) {
          testiEl.innerHTML = data.testimonials
            .map(
              (t) => `
              <figure class="testi reveal visible">
                <blockquote>“${esc(t.quote)}”</blockquote>
                <figcaption><img src="${esc(t.avatar)}" alt="${esc(t.author)}" /><div><b>${esc(t.author)}</b><small>${esc(t.role)}</small></div></figcaption>
              </figure>`
            )
            .join("");
        }
      }

      if (projRes.ok) {
        const grid = document.getElementById("projects");
        const data = await projRes.json();
        const items = Array.isArray(data.items) ? data.items : Array.isArray(data) ? data : [];
        if (grid && items.length) {
          grid.innerHTML = items
            .map((p) => {
              const cats = Array.isArray(p.category) ? p.category.join(" ") : String(p.category || "web");
              const hasLive = Boolean(p.live_link && p.live_link.trim());
              const hasGh = Boolean(p.github_link && p.github_link.trim());
              const liveLabel = p.link_label && p.link_label.trim() ? p.link_label : "Live Demo ↗";
              const linksHtml =
                hasLive || hasGh
                  ? `<div class="project__links">
                      ${hasLive ? `<a href="${esc(p.live_link)}" target="_blank" rel="noopener">${esc(liveLabel)}</a>` : ""}
                      ${hasGh ? `<a href="${esc(p.github_link)}" target="_blank" rel="noopener" class="project__gh">GitHub ↗</a>` : ""}
                    </div>`
                  : "";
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
        }
      }

      if (certRes.ok) {
        const certsEl = document.getElementById("marketingCerts");
        const data = await certRes.json();
        const items = Array.isArray(data.items) ? data.items : [];
        if (certsEl && items.length) {
          certsEl.innerHTML = items
            .map(
              (c) => `
              <button class="cert-card reveal visible" data-full="${esc(c.image)}">
                <img src="${esc(c.image)}" alt="${esc(c.title)}" loading="lazy" />
                <div class="cert-card__body"><b>${esc(c.title)}</b><small>${esc(c.meta)}</small></div>
              </button>`
            )
            .join("");
        }
      }
    } catch {
      // Static HTML fallback remains visible when opened via file://
    }
  };

  if (document.body.classList.contains("theme-marine")) hydrateMarine();
  if (document.body.classList.contains("theme-marketing")) hydrateMarketing();
})();
