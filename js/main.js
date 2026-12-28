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

  // Lightbox (event delegation + click-to-zoom so spreadsheets/dashboards are easy to read)
  const lb = document.getElementById("lightbox");
  const lbImg = document.getElementById("lbImg");
  const lbCap = document.getElementById("lbCap");
  if (lb && lbImg) {
    const close = () => {
      lb.classList.remove("open");
      lbImg.classList.remove("zoomed");
      lb.setAttribute("aria-hidden", "true");
    };
    document.addEventListener("click", (e) => {
      const trigger = e.target.closest("[data-full]");
      if (!trigger) return;
      lbImg.classList.remove("zoomed");
      lbImg.src = trigger.dataset.full;
      const alt = trigger.querySelector("img")?.alt || trigger.dataset.caption || "";
      lbImg.alt = alt;
      if (lbCap) lbCap.textContent = alt ? `${alt} — Click image to zoom` : "Click image to zoom";
      lb.classList.add("open");
      lb.setAttribute("aria-hidden", "false");
    });
    lbImg.addEventListener("click", (e) => {
      e.stopPropagation();
      lbImg.classList.toggle("zoomed");
    });
    lb.addEventListener("click", (e) => {
      if (e.target !== lbImg) close();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") close();
    });
  }

  // Speed trick: lazy-load background videos only when scrolled near viewport
  const lazyVids = document.querySelectorAll("video[data-lazy-video]");
  if (lazyVids.length) {
    const vidIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const v = e.target;
          const src = v.dataset.lazyVideo;
          if (src && !v.querySelector("source")) {
            const s = document.createElement("source");
            s.src = src;
            s.type = "video/mp4";
            v.appendChild(s);
            v.load();
            v.play().catch(() => {});
          }
          vidIO.unobserve(v);
        });
      },
      { rootMargin: "350px 0px" }
    );
    lazyVids.forEach((v) => vidIO.observe(v));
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
                <video controls preload="none" poster="${esc(v.thumbnail)}" playsinline>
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
              const hasCase = Boolean(p.case_study && (p.case_study.challenge || p.case_study.strategy || p.case_study.result));
              const liveLabel = p.link_label && p.link_label.trim() ? p.link_label : "Live Demo ↗";
              const linksHtml =
                hasLive || hasGh || hasCase
                  ? `<div class="project__links">
                      ${hasCase ? `<button type="button" class="case-btn" data-case-idx="${items.indexOf(p)}">Case Study →</button>` : ""}
                      ${hasLive ? `<a href="${esc(p.live_link)}" target="_blank" rel="noopener">${esc(liveLabel)}</a>` : ""}
                      ${hasGh ? `<a href="${esc(p.github_link)}" target="_blank" rel="noopener" class="project__gh">GitHub ↗</a>` : ""}
                    </div>`
                  : "";
              const mediaHtml = p.video_url
                ? `<div class="project__img"><video controls preload="none" poster="${esc(p.image)}" playsinline style="width:100%;height:100%;object-fit:cover;background:#03060c;"><source src="${esc(p.video_url)}" type="video/mp4" /></video></div>`
                : `<button type="button" class="project__img project__img--zoom" data-full="${esc(p.image)}" data-caption="${esc(p.title)}" aria-label="View ${esc(p.title)} full size"><img src="${esc(p.image)}" alt="${esc(p.title)}" loading="lazy" decoding="async" /><span class="project__zoom-hint">Click to view</span></button>`;
              return `
                <article class="project reveal visible" data-cat="${esc(cats)}">
                  ${mediaHtml}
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
          bindVideos();

          // Bind Case Study Modal
          const modal = document.getElementById("caseModal");
          if (modal) {
            const closeModal = () => {
              modal.classList.remove("open");
              modal.setAttribute("aria-hidden", "true");
            };
            grid.addEventListener("click", (e) => {
              const btn = e.target.closest("[data-case-idx]");
              if (!btn) return;
              const proj = items[Number(btn.dataset.caseIdx)];
              if (!proj || !proj.case_study) return;
              document.getElementById("cmTag").textContent = proj.tag || "";
              document.getElementById("cmTitle").textContent = proj.title || "";
              const met = document.getElementById("cmMetrics");
              met.textContent = proj.case_study.metrics || "";
              met.style.display = proj.case_study.metrics ? "inline-block" : "none";
              document.getElementById("cmChallenge").textContent = proj.case_study.challenge || "";
              document.getElementById("cmStrategy").textContent = proj.case_study.strategy || "";
              document.getElementById("cmResult").textContent = proj.case_study.result || "";
              const linksBox = document.getElementById("cmLinks");
              linksBox.innerHTML =
                (proj.live_link ? `<a href="${esc(proj.live_link)}" target="_blank" rel="noopener" class="btn btn--primary btn--sm">${esc(proj.link_label || "Visit Live Project ↗")}</a>` : "") +
                `<a href="#contact" class="btn btn--ghost btn--sm" data-close-case>Discuss a Similar Project</a>`;
              modal.classList.add("open");
              modal.setAttribute("aria-hidden", "false");
            });
            document.getElementById("cmClose")?.addEventListener("click", closeModal);
            modal.addEventListener("click", (e) => {
              if (e.target === modal || e.target.closest("[data-close-case]")) closeModal();
            });
            document.addEventListener("keydown", (e) => {
              if (e.key === "Escape" && modal.classList.contains("open")) closeModal();
            });
          }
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

  // =========================================================
  // 3. BUILT-IN INQUIRY FORM (FormSubmit AJAX — Zero Backend)
  // =========================================================
  document.querySelectorAll("[data-inquiry-form]").forEach((form) => {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const status = form.querySelector("[data-form-status]");
      const btn = form.querySelector('button[type="submit"]');
      const origText = btn ? btn.textContent : "Send";
      if (btn) { btn.disabled = true; btn.textContent = "Sending..."; }
      if (status) { status.className = "form-status"; status.textContent = "Sending your message..."; }

      const fd = new FormData(form);
      fd.append("_subject", form.dataset.subject || "New Portfolio Inquiry");
      fd.append("_captcha", "false");
      fd.append("_template", "table");

      try {
        const res = await fetch("https://formsubmit.co/ajax/toshinsagor2020@gmail.com", {
          method: "POST",
          headers: { Accept: "application/json" },
          body: fd,
        });
        if (res.ok) {
          form.reset();
          if (status) {
            status.className = "form-status ok";
            status.textContent = "Message sent! I will get back to you shortly.";
          }
        } else {
          throw new Error("Failed");
        }
      } catch {
        if (status) {
          status.className = "form-status err";
          status.textContent = "Could not send right now — please email toshinsagor2020@gmail.com directly.";
        }
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = origText; }
      }
    });
  });

  if (document.body.classList.contains("theme-marine")) hydrateMarine();
  if (document.body.classList.contains("theme-marketing")) hydrateMarketing();
})();
