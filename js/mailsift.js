// MailSift Web Engine (ported from Toshin's Python engine.py) + Window Controls + Snowfall
(() => {
  // ---------- Mobile Nav Toggle ----------
  const nav = document.getElementById("nav");
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");
  if (nav && navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      navLinks.classList.toggle("open");
      nav.classList.toggle("menu-open");
    });
  }

  // ---------- Window Controls (Minimize / Maximize / Close) ----------
  const win = document.getElementById("appWindow");
  const btnMin = document.getElementById("btnMin");
  const btnMax = document.getElementById("btnMax");
  const btnClose = document.getElementById("btnClose");

  btnMin?.addEventListener("click", () => {
    win.classList.remove("is-maximized");
    win.classList.toggle("is-minimized");
  });
  btnMax?.addEventListener("click", () => {
    win.classList.remove("is-minimized");
    win.classList.toggle("is-maximized");
  });
  btnClose?.addEventListener("click", () => {
    window.location.href = "marketing.html";
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && win.classList.contains("is-maximized")) {
      win.classList.remove("is-maximized");
    }
  });

  // ---------- Subtle Atmospheric Snowfall Effect ----------
  const canvas = document.getElementById("snowCanvas");
  const snowToggle = document.getElementById("snowToggle");
  let snowOn = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let flakes = [];
  let rafId = null;

  if (canvas) {
    const ctx = canvas.getContext("2d");
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const count = Math.min(85, Math.max(32, Math.floor(window.innerWidth / 18)));
      flakes = Array.from({ length: count }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 2.1 + 0.7,
        vy: Math.random() * 0.55 + 0.25,
        vx: (Math.random() - 0.5) * 0.35,
        o: Math.random() * 0.45 + 0.15,
        phase: Math.random() * Math.PI * 2,
      }));
    };
    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (!snowOn) return;
      for (const f of flakes) {
        f.phase += 0.012;
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.phase) * 0.28;
        if (f.y > canvas.height + 6) { f.y = -6; f.x = Math.random() * canvas.width; }
        if (f.x > canvas.width + 6) f.x = -6;
        if (f.x < -6) f.x = canvas.width + 6;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(224, 242, 254, ${f.o})`;
        ctx.fill();
      }
      rafId = requestAnimationFrame(draw);
    };

    if (snowOn) draw();
    else snowToggle?.classList.add("is-off");

    snowToggle?.addEventListener("click", () => {
      snowOn = !snowOn;
      snowToggle.classList.toggle("is-off", !snowOn);
      if (snowOn) draw();
      else {
        if (rafId) cancelAnimationFrame(rafId);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    });
  }

  // ---------- MailSift Verification Rules (from Toshin's engine.py) ----------
  const THROWAWAY = new Set([
    "10minutemail.com","10minutemail.net","10minmail.com","20minutemail.com","airmail.cc","anonbox.net",
    "binkmail.com","bobmail.info","burnermail.io","crazymailing.com","deadaddress.com","discard.email",
    "dispostable.com","dodgeit.com","emailondeck.com","fakeinbox.com","fakemail.net","fakemailgenerator.com",
    "fastacura.com","filzmail.com","getairmail.com","getnada.com","grr.la","guerrillamail.biz","guerrillamail.com",
    "guerrillamail.de","guerrillamail.info","guerrillamail.net","guerrillamail.org","guerrillamailblock.com",
    "harakirimail.com","inboxalias.com","incognitomail.org","jetable.org","koszmail.pl","mailcatch.com",
    "maildrop.cc","mailexpire.com","mailforspam.com","mailinator.com","mailinator.net","mailinator.org",
    "mailinator2.com","mailmoat.com","mailnesia.com","mailnull.com","mailscrap.com","mailshell.com",
    "mailsiphon.com","mailtemp.info","mintemail.com","mohmal.com","mt2015.com","mytemp.email","nada.email",
    "nobulk.com","nospam.ze.tc","nowmymail.com","owlpic.com","pookmail.com","proxymail.eu","rcpt.at",
    "sharklasers.com","shieldemail.com","spam4.me","spamavert.com","spambox.us","spamcero.com",
    "spamcorptastic.com","spamex.com","spamfree24.org","spamgourmet.com","spamherelots.com","spamhole.com",
    "spaml.com","spammotel.com","spamobox.com","temp-mail.io","temp-mail.org","tempail.com","tempalias.com",
    "tempe-mail.com","tempemail.co.za","tempemail.com","tempemail.net","tempinbox.com","tempmail.com",
    "tempmail.de","tempmail.eu","tempmail.net","tempmail.org","tempmailaddress.com","tempmailo.com",
    "throwaway.email","throwawaymail.com","tmail.ws","tmpmail.net","tmpmail.org","trash-mail.at",
    "trash-mail.com","trash2009.com","trashmail.at","trashmail.com","trashmail.de","trashmail.me",
    "trashmail.net","trashmail.org","trbvm.com","wegwerfmail.de","wegwerfmail.net","yopmail.com",
    "yopmail.fr","yopmail.net"
  ]);

  const FREE_PROVIDERS = new Set([
    "gmail.com","googlemail.com","yahoo.com","yahoo.co.uk","yahoo.co.in","yahoo.fr","yahoo.de","ymail.com",
    "rocketmail.com","hotmail.com","hotmail.co.uk","hotmail.fr","outlook.com","live.com","msn.com",
    "icloud.com","me.com","mac.com","aol.com","proton.me","protonmail.com","zoho.com","gmx.com","gmx.net",
    "mail.com","yandex.com","yandex.ru","fastmail.com","tutanota.com","tuta.io","hey.com","rediffmail.com"
  ]);

  const TEAM = new Set([
    "info","support","admin","sales","contact","careers","career","hr","office","ops","jobs",
    "recruitment","recruiters","crewing","corporate","enquiries","inquiries","billing","accounts",
    "marketing","hello","team","help","press","media","legal","security","noreply","no-reply","postmaster"
  ]);

  const TYPOS = {
    "gmial.com":"gmail.com","gmai.com":"gmail.com","gamil.com":"gmail.com","gmail.con":"gmail.com",
    "gmail.co":"gmail.com","gmail.cm":"gmail.com","gnail.com":"gmail.com","gmal.com":"gmail.com",
    "gmaill.com":"gmail.com","hotmial.com":"hotmail.com","hotmal.com":"hotmail.com","hotmail.con":"hotmail.com",
    "hotmali.com":"hotmail.com","htomail.com":"hotmail.com","yaho.com":"yahoo.com","yahoo.con":"yahoo.com",
    "yahooo.com":"yahoo.com","yhoo.com":"yahoo.com","yaoo.com":"yahoo.com","outlok.com":"outlook.com",
    "outloo.com":"outlook.com","outlook.con":"outlook.com","icoud.com":"icloud.com","iclud.com":"icloud.com",
    "icloud.con":"icloud.com","protonmial.com":"protonmail.com","live.con":"live.com"
  };

  const SYNTAX = /^[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*@[^@\s]+\.[^@\s]{2,}$/;
  const mxCache = new Map();

  const checkMX = async (domain) => {
    if (mxCache.has(domain)) return mxCache.get(domain);
    try {
      const res = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(domain)}&type=MX`, {
        headers: { Accept: "application/dns-json" },
      });
      const data = await res.json();
      const answers = (data.Answer || []).filter((a) => a.type === 15);
      const result = answers.length > 0 ? answers[0].data.split(" ").pop().replace(/\.$/, "") : null;
      mxCache.set(domain, result);
      return result;
    } catch {
      return null;
    }
  };

  const verifyOne = async (raw) => {
    const email = raw.trim().toLowerCase();
    if (!SYNTAX.test(email)) {
      return { email, status: "invalid", detail: "Invalid email syntax" };
    }
    const [local, domain] = email.split("@");
    if (TYPOS[domain]) {
      return { email, status: "risky", detail: `Possible typo → did you mean ${local}@${TYPOS[domain]}?` };
    }
    if (THROWAWAY.has(domain)) {
      return { email, status: "invalid", detail: "Disposable / throwaway domain" };
    }
    const mx = await checkMX(domain);
    if (!mx) {
      return { email, status: "invalid", detail: "No valid MX mail server found" };
    }
    const words = local.split(/[._+-]/);
    const isRole = words.some((w) => TEAM.has(w) || w.includes("recruit"));
    const providerType = FREE_PROVIDERS.has(domain) ? "Free provider" : "Business domain";
    if (isRole) {
      return { email, status: "risky", detail: `Role/Team account · ${providerType} · MX: ${mx}` };
    }
    return { email, status: "valid", detail: `${providerType} · MX: ${mx}` };
  };

  // ---------- UI Wiring ----------
  const input = document.getElementById("emailInput");
  const verifyBtn = document.getElementById("verifyBtn");
  const clearBtn = document.getElementById("clearBtn");
  const loadSampleBtn = document.getElementById("loadSampleBtn");
  const fileUpload = document.getElementById("fileUpload");
  const fileNameLabel = document.getElementById("fileNameLabel");
  const progressWrap = document.getElementById("progressWrap");
  const progressBar = document.getElementById("progressBar");
  const progressText = document.getElementById("progressText");
  const resultsBody = document.getElementById("resultsBody");
  const exportBtn = document.getElementById("exportBtn");
  const engineStatus = document.querySelector("#engineStatus span");

  let results = [];
  let activeTab = "all";

  const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  const render = () => {
    const valid = results.filter((r) => r.status === "valid").length;
    const risky = results.filter((r) => r.status === "risky").length;
    const invalid = results.filter((r) => r.status === "invalid").length;
    document.getElementById("stTotal").textContent = results.length;
    document.getElementById("stValid").textContent = valid;
    document.getElementById("stRisky").textContent = risky;
    document.getElementById("stInvalid").textContent = invalid;
    exportBtn.disabled = valid + risky === 0;

    const filtered = activeTab === "all" ? results : results.filter((r) => r.status === activeTab);
    if (!filtered.length) {
      resultsBody.innerHTML = `<tr><td colspan="3" class="ms-empty">No emails in this category.</td></tr>`;
      return;
    }
    resultsBody.innerHTML = filtered
      .map(
        (r) => `
        <tr>
          <td class="mono">${esc(r.email)}</td>
          <td><span class="pill pill--${r.status}">${r.status}</span></td>
          <td class="muted">${esc(r.detail)}</td>
        </tr>`
      )
      .join("");
  };

  document.getElementById("resultTabs")?.addEventListener("click", (e) => {
    const tab = e.target.closest("[data-tab]");
    if (!tab) return;
    document.querySelectorAll(".ms-tab").forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    activeTab = tab.dataset.tab;
    render();
  });

  loadSampleBtn?.addEventListener("click", () => {
    input.value = [
      "toshinsagor2020@gmail.com",
      "info@captainscarltd.com",
      "crewing@maersk.com",
      "demo@gmial.com",
      "temp@mailinator.com",
      "bad-email-format@",
      "ghost@nonexistent-domain-xyz123.com",
    ].join("\n");
  });

  clearBtn?.addEventListener("click", () => {
    input.value = "";
    results = [];
    fileNameLabel.textContent = "Upload CSV / TXT";
    progressWrap.classList.remove("show");
    progressText.textContent = "Checks Syntax, Typos, 100+ Disposable Domains, Role/Team tags, and Live DNS MX Records.";
    resultsBody.innerHTML = `<tr><td colspan="3" class="ms-empty">Paste emails or click <strong>Load Sample</strong> and press <strong>Verify Emails</strong>.</td></tr>`;
    document.getElementById("stTotal").textContent = "0";
    document.getElementById("stValid").textContent = "0";
    document.getElementById("stRisky").textContent = "0";
    document.getElementById("stInvalid").textContent = "0";
    exportBtn.disabled = true;
  });

  fileUpload?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    fileNameLabel.textContent = file.name;
    const text = await file.text();
    const found = [...new Set(text.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g) || [])];
    input.value = found.join("\n");
    progressText.textContent = `Extracted ${found.length} unique email(s) from ${file.name}. Click Verify Emails to start.`;
  });

  verifyBtn?.addEventListener("click", async () => {
    const rawList = [...new Set(input.value.split(/[\r\n,;]+/).map((s) => s.trim()).filter(Boolean))];
    if (!rawList.length) {
      progressText.textContent = "Please paste at least one email address first.";
      return;
    }
    results = [];
    verifyBtn.disabled = true;
    verifyBtn.textContent = "Verifying...";
    if (engineStatus) engineStatus.textContent = `Verifying ${rawList.length} email(s)...`;
    progressWrap.classList.add("show");
    progressBar.style.width = "0%";

    const batchSize = 6;
    for (let i = 0; i < rawList.length; i += batchSize) {
      const batch = rawList.slice(i, i + batchSize);
      const out = await Promise.all(batch.map(verifyOne));
      results.push(...out);
      const pct = Math.round((results.length / rawList.length) * 100);
      progressBar.style.width = pct + "%";
      progressText.textContent = `Verified ${results.length} of ${rawList.length} (${pct}%)`;
      render();
    }

    verifyBtn.disabled = false;
    verifyBtn.textContent = "Verify Emails";
    if (engineStatus) engineStatus.textContent = "Live Cloudflare DNS/MX · Complete";
  });

  exportBtn?.addEventListener("click", () => {
    const rows = [["Email", "Status", "Details"], ...results.filter((r) => r.status !== "invalid").map((r) => [r.email, r.status, r.detail])];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "mailsift-verified-emails.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  });
})();
