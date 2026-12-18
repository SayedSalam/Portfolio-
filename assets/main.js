(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const yr = $("#yr");
  if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- reels data ---------- */
  const reels = [
    ["reel5", "Real estate: construction progress and location", "Roya · Badr City", "Real estate"],
    ["reel1", "Logistics and warehouses on one ERP system", "B2B / ERP · Saudi Arabia", "B2B"],
    ["reel2", "Retail and wholesale go digital", "B2B / ERP · Saudi Arabia", "B2B"],
    ["reel3", "Retail analytics and BI dashboards", "Fikrity · Saudi Arabia", "B2B"],
    ["reel4", "Fleet and shipment tracking", "Fikrity · Saudi Arabia", "B2B"],
    ["reel6", "Seasonal promo reel", "Saudi market", "Promo"],
    ["reel7", "Saudi restaurant reel", "Concept pitch · Food & hospitality", "Food"]
  ];
  const esc = s => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const grid = $("#reels");
  grid.innerHTML = reels.map(([f, t, s, tag], i) => `
    <figure class="reel reveal${i === 0 || i === reels.length - 1 ? " wide" : ""}" style="--d:${(i % 3) * 0.1}s" data-src="media/${f}.mp4" data-title="${esc(t)}" tabindex="0" role="button" aria-label="Play: ${esc(t)}">
      <div class="media">
        <img src="media/${f}.jpg" alt="" loading="lazy">
        <video muted loop playsinline preload="none"></video>
        <span class="tag">${esc(tag)}</span>
        <span class="play" aria-hidden="true"></span>
      </div>
      <figcaption><b>${esc(t)}</b><span>${esc(s)}</span></figcaption>
    </figure>`).join("");

  /* hover preview */
  $$(".reel").forEach(card => {
    const v = $("video", card);
    if (finePointer && !reduce) {
      card.addEventListener("mouseenter", () => {
        if (!v.src) v.src = card.dataset.src;
        v.currentTime = 0;
        v.play().then(() => card.classList.add("playing")).catch(() => {});
      });
      card.addEventListener("mouseleave", () => { v.pause(); card.classList.remove("playing"); });
    }
    const open = () => openLightbox(card.dataset.src, card.dataset.title);
    card.addEventListener("click", open);
    card.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
  });

  /* lightbox */
  const lb = $("#lb"), lbv = $("#lbv"), lbt = $("#lbt");
  let lastFocus = null;
  function openLightbox(src, title) {
    lastFocus = document.activeElement;
    lbv.src = src; lbt.textContent = title;
    lb.hidden = false;
    requestAnimationFrame(() => lb.classList.add("open"));
    lbv.play().catch(() => {});
    document.body.style.overflow = "hidden";
    $("#lbx").focus();
  }
  function closeLightbox() {
    lb.classList.remove("open");
    lbv.pause();
    setTimeout(() => { lb.hidden = true; lbv.removeAttribute("src"); lbv.load(); }, 350);
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }
  $("#lbx").addEventListener("click", closeLightbox);
  lb.addEventListener("click", e => { if (e.target === lb) closeLightbox(); });
  addEventListener("keydown", e => { if (e.key === "Escape" && !lb.hidden) closeLightbox(); });

  /* ---------- split heading ---------- */
  $$(".split").forEach(h => {
    const text = h.textContent;
    h.setAttribute("aria-label", text);
    let i = 0;
    h.innerHTML = text.split(" ").map(word =>
      `<span class="w" aria-hidden="true">${[...word].map(c => `<span class="ch" style="transition-delay:${0.15 + (i++) * 0.04}s">${c}</span>`).join("")}</span>`).join(" ");
    requestAnimationFrame(() => setTimeout(() => h.classList.add("in"), 60));
  });

  /* ---------- typed role ---------- */
  const typed = $(".typed");
  if (typed && !reduce) {
    const words = typed.dataset.words.split("|");
    let w = 0, c = words[0].length, del = true;
    const tick = () => {
      const word = words[w];
      typed.textContent = word.slice(0, c);
      if (del) {
        if (c > 0) { c--; setTimeout(tick, 45); }
        else { del = false; w = (w + 1) % words.length; setTimeout(tick, 250); }
      } else {
        if (c < words[w].length) { c++; setTimeout(tick, 85); }
        else { del = true; setTimeout(tick, 2200); }
      }
    };
    setTimeout(tick, 2600);
  }

  /* ---------- reveal + counters ---------- */
  const countUp = el => {
    const end = +el.dataset.count;
    if (reduce) { el.textContent = end.toLocaleString("en"); return; }
    const dur = 1600, t0 = performance.now();
    const step = now => {
      const p = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(end * e).toLocaleString("en");
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if (!reduce) $$("[data-count]").forEach(el => { el.textContent = "0"; });
  const io = new IntersectionObserver(entries => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      en.target.classList.add("in");
      $$("[data-count]", en.target).forEach(countUp);
      io.unobserve(en.target);
    }
  }, { threshold: 0.15, rootMargin: "0px 0px -60px 0px" });
  // stagger siblings
  $$(".grid2,.brands,.tools,.ct,.links2").forEach(g => $$(".reveal", g).forEach((el, i) => el.style.setProperty("--d", `${i * 0.12}s`)));
  const heroItems = $$(".hero .reveal");
  heroItems.forEach((el, i) => {
    el.style.setProperty("--d", `${0.5 + i * 0.12}s`);
    requestAnimationFrame(() => setTimeout(() => {
      el.classList.add("in");
      $$("[data-count]", el).forEach(countUp);
    }, 30));
  });
  $$(".reveal, .big-stat, .stats").forEach(el => { if (!heroItems.includes(el)) io.observe(el); });

  /* ---------- nav, progress, active link ---------- */
  const nav = $("#nav"), bar = $(".progress");
  const links = $$(".links a");
  const sections = links.map(a => $(a.getAttribute("href")));
  let ticking = false;
  const onScroll = () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    nav.classList.toggle("scrolled", y > 30);
    bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    let idx = -1;
    sections.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * 0.4) idx = i; });
    links.forEach((a, i) => a.classList.toggle("active", i === idx));
    ticking = false;
  };
  addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  onScroll();

  if (!finePointer || reduce) return; /* the rest is mouse-only */

  /* ---------- custom cursor ---------- */
  const dot = $(".cursor-dot"), ring = $(".cursor-ring");
  let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
  document.body.classList.add("has-cursor");
  addEventListener("mousemove", e => { mx = e.clientX; my = e.clientY; dot.style.transform = `translate(${mx}px,${my}px)`; }, { passive: true });
  addEventListener("mousedown", () => document.body.classList.add("pressing"));
  addEventListener("mouseup", () => document.body.classList.remove("pressing"));
  document.documentElement.addEventListener("mouseleave", () => document.body.classList.remove("has-cursor"));
  document.documentElement.addEventListener("mouseenter", () => document.body.classList.add("has-cursor"));
  const follow = () => {
    rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16;
    ring.style.transform = `translate(${rx}px,${ry}px)`;
    requestAnimationFrame(follow);
  };
  follow();
  document.addEventListener("mouseover", e => {
    if (e.target.closest("a,button,.reel,.card,.wk,.brand,.kpi,.tags span,.chips span")) document.body.classList.add("hovering");
  });
  document.addEventListener("mouseout", e => {
    if (e.target.closest("a,button,.reel,.card,.wk,.brand,.kpi,.tags span,.chips span")) document.body.classList.remove("hovering");
  });

  /* ---------- spotlight on cards ---------- */
  $$(".spot").forEach(el => {
    el.addEventListener("mousemove", e => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });

  /* ---------- 3D tilt ---------- */
  const tilt = (el, max) => {
    el.addEventListener("mousemove", e => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      el.style.transform = `perspective(900px) rotateX(${(0.5 - py) * max}deg) rotateY(${(px - 0.5) * max}deg) translateY(-4px)`;
      el.style.setProperty("--gx", `${px * 100}%`);
      el.style.setProperty("--gy", `${py * 100}%`);
    });
    el.addEventListener("mouseleave", () => { el.style.transform = ""; });
  };
  $$(".tilt").forEach(el => tilt(el, 14));
  $$(".tilt-soft").forEach(el => tilt(el, 6));

  /* ---------- magnetic buttons ---------- */
  $$("[data-magnetic]").forEach(el => {
    el.addEventListener("mousemove", e => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      el.style.transform = `translate(${x * 0.3}px,${y * 0.4}px)`;
    });
    el.addEventListener("mouseleave", () => { el.style.transform = ""; });
  });

  /* ---------- hero parallax orbs ---------- */
  const hero = $(".hero"), orbs = $$(".hero .orb");
  hero.addEventListener("mousemove", e => {
    const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
    orbs.forEach(o => { const d = +o.dataset.depth || 10; o.style.transform = `translate(${x * d * 2}px,${y * d * 2}px)`; });
  });
})();
