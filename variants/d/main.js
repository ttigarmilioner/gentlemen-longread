// Вариант D — «олд мани». Альбом с тёмными страницами.
{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  let seed = 5;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const SVG = "http://www.w3.org/2000/svg";
  const el = (tag, attrs, parent) => { const n = document.createElementNS(SVG, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; };

  /* ---------- подготовка разметки (нужна и без анимации) ---------- */

  // неровный край фотобумаги
  const pts = [], N = 48, j = () => (rnd() * 2.2).toFixed(2), at = i => (i / N * 100).toFixed(2) + "%";
  for (let i = 0; i <= N; i++) pts.push(`${at(i)} ${j()}px`);
  for (let i = 0; i <= N; i++) pts.push(`calc(100% - ${j()}px) ${at(i)}`);
  for (let i = N; i >= 0; i--) pts.push(`${at(i)} calc(100% - ${j()}px)`);
  for (let i = N; i >= 0; i--) pts.push(`${j()}px ${at(i)}`);
  $(".print").style.clipPath = `polygon(${pts.join(",")})`;

  // заголовок по буквам; не шире страницы
  const hero = $(".hero"), h1 = $("h1"), word = $("h1 .word");
  word.innerHTML = [...word.textContent].map(c => `<span class="l">${c}</span>`).join("");
  const fit = () => {
    h1.style.fontSize = "";
    const cs = getComputedStyle(hero), avail = hero.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), w = word.offsetWidth;
    if (w > avail) h1.style.fontSize = parseFloat(getComputedStyle(h1).fontSize) * avail / w * .98 + "px";
  };
  fit();
  addEventListener("resize", fit);

  // крупные фразы — по словам
  $$(".statement").forEach(st => { st.innerHTML = st.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(" "); });

  // кольцо: снимки по окружности, эпилог встаёт рядом с прологом
  const rfs = $$(".rf");
  rfs.forEach((f, i) => {
    const a = (-90 + i * 360 / rfs.length) * Math.PI / 180;
    f.style.left = (50 + 40 * Math.cos(a)) + "%";
    f.style.top = (50 + 40 * Math.sin(a)) + "%";
  });

  // карманные часы
  const ticks = $(".watch .ticks"), roman = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
  for (let i = 0; i < 60; i++) {
    const a = i * 6 * Math.PI / 180, r1 = i % 5 ? 82 : 78;
    el("line", { class: "tick", x1: (Math.sin(a) * r1).toFixed(2), y1: (-Math.cos(a) * r1).toFixed(2), x2: (Math.sin(a) * 86).toFixed(2), y2: (-Math.cos(a) * 86).toFixed(2) }, ticks);
  }
  roman.forEach((t, i) => {
    const a = i * 30 * Math.PI / 180;
    el("text", { class: "num", x: (Math.sin(a) * 66).toFixed(2), y: (-Math.cos(a) * 66 + 5).toFixed(2), "text-anchor": "middle" }, ticks).textContent = t;
  });

  // бороздки пластинки
  const grooves = $(".grooves");
  for (let r = 58; r <= 142; r += 3.5) el("circle", { class: "groove", r }, grooves);

  // станок: клетка из нитей основы и утка
  const loomSvg = $(".loom svg"), W = 1200, H = 300;
  loomSvg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  const sett = [["#ece5d6", 5], ["#23432f", 26], ["#9fbfad", 3], ["#23432f", 26], ["#4a2026", 12], ["#121a26", 16]];
  const warp = el("g", { class: "warp" }, loomSvg), weft = el("g", { class: "weft" }, loomSvg);
  for (let x = 0, k = 0; x < W; k++) { const [c, w] = sett[k % sett.length]; el("rect", { x, y: 0, width: w, height: H, fill: c, opacity: .9 }, warp); x += w; }
  for (let y = 0, k = 2; y < H; k++) { const [c, w] = sett[k % sett.length]; el("rect", { x: 0, y, width: W, height: w, fill: c, opacity: .55 }, weft); y += w; }

  // финальная сцена — по буквам, как на машинке
  $$(".type").forEach(p => { p.innerHTML = [...p.textContent].map(c => `<span class="ch">${c}</span>`).join(""); });

  // оглавление
  const toc = document.createElement("nav");
  toc.className = "toc"; toc.setAttribute("aria-label", "Главы");
  const openers = $$(".opener");
  toc.innerHTML = `<button class="toc-btn" type="button" aria-expanded="false" aria-controls="tocList"><span class="toc-num">—</span><span class="toc-title">Пролог</span></button>
    <ul class="toc-list" id="tocList" hidden><li><a href="#top"><b>—</b>Пролог</a></li>${openers.map(o => `<li><a href="#${o.id}"><b>${o.dataset.n}</b>${o.dataset.title}</a></li>`).join("")}</ul>`;
  document.body.appendChild(toc);
  const tocBtn = $(".toc-btn", toc), tocList = $(".toc-list", toc);
  const setToc = open => { tocList.hidden = !open; tocBtn.setAttribute("aria-expanded", open); };
  tocBtn.addEventListener("click", () => setToc(tocList.hidden));
  tocList.addEventListener("click", e => { if (e.target.closest("a")) setToc(false); });
  addEventListener("keydown", e => { if (e.key === "Escape") setToc(false); });
  const titles = Object.fromEntries(openers.map(o => [o.dataset.n, o.dataset.title]));
  let curN = null;
  const setChapter = n => {
    if (n === curN) return; curN = n;
    $(".toc-num", toc).textContent = n || "—";
    $(".toc-title", toc).textContent = n ? titles[n] : "Пролог";
  };

  // досье второстепенных героев
  const btn = $(".minor .btn"), panel = $("#minor");
  btn.addEventListener("click", () => {
    const open = !panel.classList.contains("open");
    panel.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", open);
    btn.textContent = open ? "Закрыть досье" : "Открыть досье";
  });

  // слепое тиснение: блик к свету, тень от него
  const embossers = $$(".seal, .opener .emb").map(svg => {
    const L = $(".e-light", svg), S = $(".e-shadow", svg), d = svg.classList.contains("seal") ? 2.2 : 3;
    return (x, y) => {
      const m = Math.hypot(x, y) || 1, dx = x / m * d, dy = y / m * d;
      L.setAttribute("transform", `translate(${dx.toFixed(2)} ${dy.toFixed(2)})`);
      S.setAttribute("transform", `translate(${(-dx).toFixed(2)} ${(-dy).toFixed(2)})`);
    };
  });
  const setSeal = embossers[0], light = { x: -1, y: -.5 };
  const setLight = () => setSeal(light.x, light.y);
  embossers.forEach(f => f(-1, -.5));
  const seal = $(".seal");
  if (matchMedia("(pointer: fine)").matches) {
    addEventListener("pointermove", e => {
      const r = seal.getBoundingClientRect();
      if (r.bottom < 0) return;
      light.x = e.clientX - (r.left + r.width / 2);
      light.y = e.clientY - (r.top + r.height / 2);
      setLight();
    });
  }

  const motion = document.documentElement.classList.contains("motion") && window.gsap && window.ScrollTrigger;
  if (!motion) {
    document.documentElement.classList.remove("motion");
    const io = "IntersectionObserver" in window && new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setChapter(e.target.dataset.n || null); }), { rootMargin: "-50% 0px -50% 0px" });
    if (io) $$("section").forEach(s => io.observe(s));
    if (document.fonts) document.fonts.ready.then(fit);
  } else {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    const mm = gsap.matchMedia();

    /* ---------- пролог ---------- */
    gsap.timeline({ defaults: { ease: "power2.out" } })
      .from(seal, { opacity: 0, duration: 1 }, 0)
      .fromTo(light, { x: -1, y: -.2 }, { x: 1, y: -.6, duration: 1.8, ease: "sine.inOut", onUpdate: setLight }, 0)
      .from(".credit", { opacity: 0, letterSpacing: ".7em", duration: 1.1 }, .3)
      .from("h1 .the", { opacity: 0, y: 8, duration: .8 }, .5)
      .from("h1 .l", { opacity: 0, y: 14, filter: "blur(6px)", duration: .9, stagger: .05 }, .6)
      .from(".sub", { opacity: 0, y: 10, duration: .8 }, 1.3)
      .from(".print-wrap", { opacity: 0, y: 34, rotation: -3, duration: 1.2, ease: "power3.out" }, 1)
      .from(".corner", { scale: 0, duration: .45, stagger: .08, ease: "back.out(2)" }, 1.6)
      .from(".cast.left li", { opacity: 0, x: -14, duration: .6, stagger: .07 }, 1.5)
      .from(".cast.right li", { opacity: 0, x: 14, duration: .6, stagger: .07 }, 1.5)
      .from(".note", { opacity: 0, duration: .5 }, 2.3)
      .fromTo(".note path", { strokeDasharray: 60, strokeDashoffset: 60 }, { strokeDashoffset: 0, duration: .6 }, 2.4);

    // калька поднимается, снимок становится чётким
    const lift = st => gsap.timeline({ scrollTrigger: st })
      .to(".glassine", { rotationX: -100, transformPerspective: 1800, duration: 1, ease: "power1.inOut" }, 0)
      .to(".glassine", { opacity: 0, duration: .4, ease: "none" }, .45)
      .fromTo(".photo", { filter: "grayscale(1) sepia(.14) contrast(.9)" }, { filter: "grayscale(1) sepia(.14) contrast(1.06)", duration: 1, ease: "none" }, 0);
    mm.add("(min-width: 861px)", () => { lift({ trigger: ".hero", start: "top top", end: "+=80%", pin: true, scrub: .6 }); });
    mm.add("(max-width: 860px)", () => { lift({ trigger: ".print-wrap", start: 0, end: "bottom top+=120", scrub: .6 }); });

    gsap.from(".rule i", { scaleX: 0, transformOrigin: i => i ? "0% 50%" : "100% 50%", duration: 1.1, ease: "power2.inOut", scrollTrigger: { trigger: ".rule", start: "top 85%" } });
    gsap.from(".rule b", { scale: 0, rotation: -45, duration: .7, ease: "power2.out", scrollTrigger: { trigger: ".rule", start: "top 85%" } });
    const vitrine = $(".vitrine");
    gsap.timeline({ scrollTrigger: { trigger: vitrine, start: "top 80%", end: "center 45%", scrub: .6 } })
      .to(".velvet", { xPercent: 115, rotation: 5, skewX: -6, duration: 1, ease: "power1.in" })
      .from(".heirloom figcaption > *", { opacity: 0, y: 10, duration: .3, stagger: .1 }, .65);
    gsap.from(".intro .text p", { opacity: 0, y: 24, duration: .9, stagger: .15, ease: "power2.out", scrollTrigger: { trigger: ".intro .text", start: "top 85%" } });

    /* ---------- Глава I ---------- */
    // доска: снимки пересортировывают в порядке рассказа Флетчера
    const pcs = $$(".pc");
    let slots = [];
    const measure = () => { slots = pcs.map(c => ({ x: c.offsetLeft, y: c.offsetTop })); };
    measure();
    ScrollTrigger.addEventListener("refreshInit", measure);
    const tilt = pcs.map(() => (rnd() - .5) * 9);
    gsap.timeline({ scrollTrigger: { trigger: ".board", start: "top top", end: "+=170%", pin: true, scrub: .6, invalidateOnRefresh: true } })
      .to(pcs, { scale: .9, rotation: i => tilt[i], duration: .14, stagger: .008 }, .05)
      .to(pcs, { x: (i, c) => slots[+c.dataset.f].x - slots[i].x, y: (i, c) => slots[+c.dataset.f].y - slots[i].y, duration: .5, ease: "power2.inOut", stagger: .025 }, .2)
      .to(pcs, { scale: 1, rotation: i => tilt[i] * .25, duration: .14 }, .8)
      .to(".board-lab .l1", { opacity: 0, duration: .08 }, .32)
      .to(".board-lab .l2", { opacity: 1, duration: .08 }, .4)
      .to(".pc-f", { opacity: 1, scale: 1, duration: .1, stagger: .012, ease: "back.out(2)" }, .86);

    // черновик: вычёркивание и правка рукой Рэймонда
    const strikes = $$(".leaf .strike"), fixes = $$(".leaf .fix");
    const acts = gsap.timeline({ scrollTrigger: { trigger: ".leaf", start: "top 65%" } });
    strikes.forEach((s, i) => acts.to(s, { backgroundSize: "100% 2px", duration: .7, ease: "power1.inOut" }, i * 1.3).to(fixes[i], { clipPath: "inset(0 0% 0 0)", duration: .7, ease: "power1.out" }, i * 1.3 + .6));

    // кольцо: чернила обходят круг, и эпилог встаёт рядом с прологом
    rfs.forEach(f => { f.style.transform = "none"; });
    gsap.set(rfs, { xPercent: -50, yPercent: -50 });
    const ink = $(".ring-svg .ink");
    gsap.set(ink, { strokeDasharray: 1, strokeDashoffset: 1 });
    const ring = gsap.timeline({ scrollTrigger: { trigger: ".ring-sec", start: "top top", end: "+=170%", pin: true, scrub: .6 } })
      .to(ink, { strokeDashoffset: 0, duration: 1, ease: "none" }, 0)
      .from(".ring-cap.l", { opacity: 0, x: -20, duration: .1 }, 0)
      .from(".ring-mid", { opacity: 0, duration: .1 }, .05)
      .to(".ring-mid", { opacity: 0, duration: .06 }, .95)
      .to(".ring-done", { opacity: 1, duration: .06 }, 1)
      .from(".ring-cap.r", { opacity: 0, x: 20, duration: .1 }, .92);
    rfs.forEach((f, i) => ring.from(f, { opacity: 0, scale: .5, duration: .06, ease: "back.out(2)" }, i / rfs.length));

    /* ---------- Глава II ---------- */
    // кухня: реплики по одной, кадр поворачивается к говорящему
    const lines = $$(".lines li"), kimg = $(".kitchen img");
    gsap.set(lines, { opacity: 0, y: 12 });
    const subs = gsap.timeline({ scrollTrigger: { trigger: ".subs", start: "top top", end: "+=180%", pin: true, scrub: .5 } });
    lines.forEach((l, i) => {
      subs.to(l, { opacity: 1, y: 0, duration: .5 }, i)
        .to(kimg, { objectPosition: l.dataset.focus, scale: 1.08, duration: .8, ease: "power1.inOut" }, i);
      if (i) subs.to(lines[i - 1], { opacity: .38, duration: .4 }, i);
    });
    subs.to({}, { duration: .6 });

    // протокол: часы идут вместе с расшифровкой
    gsap.timeline({ scrollTrigger: { trigger: ".proto", start: "top 70%", end: "bottom 45%", scrub: .5 } })
      .fromTo(".watch .hand-s", { rotation: 24 }, { rotation: 210, svgOrigin: "0 0", ease: "none", duration: 1 }, 0)
      .fromTo(".watch .hand-m", { rotation: 300 }, { rotation: 312, svgOrigin: "0 0", ease: "none", duration: 1 }, 0);
    $$(".proto li").forEach(li => gsap.from(li, { opacity: 0, x: -16, duration: .7, ease: "power2.out", scrollTrigger: { trigger: li, start: "top 82%" } }));

    // визитница: верхняя карточка уходит, под ней следующая
    const cc = $$(".ccard"), cur = $(".slang-count .cur");
    cc.forEach((c, i) => gsap.set(c, { zIndex: cc.length - i, rotation: i ? (i % 2 ? 1.6 : -1.4) : 0, y: Math.min(i, 3) * 5 }));
    const deal = gsap.timeline({ scrollTrigger: { trigger: ".slang", start: "top top", end: () => "+=" + (cc.length - 1) * 55 + "%", pin: true, scrub: .5,
      onUpdate: s => { cur.textContent = Math.min(cc.length, Math.floor(s.progress * (cc.length - 1) + .5) + 1); } } });
    cc.slice(0, -1).forEach((c, i) => deal
      .to(c, { xPercent: 125, yPercent: -12, rotation: 14, opacity: 0, duration: .7, ease: "power2.in" }, i)
      .to(cc[i + 1], { rotation: 0, y: 0, duration: .4 }, i + .4));

    // чай и пистолет: кадр отъезжает от чашек
    gsap.timeline({ scrollTrigger: { trigger: ".tea", start: "top top", end: "+=130%", pin: true, scrub: .6 } })
      .fromTo(".tea-in img", { scale: 2.1 }, { scale: 1, duration: 1, ease: "power2.inOut" }, 0)
      .from(".tea-cap.two", { opacity: 0, y: 10, duration: .15 }, .85);

    /* ---------- Глава III ---------- */
    $$(".album").forEach(a => gsap.from($$(".snap", a), { opacity: 0, y: -46, rotation: i => (i % 2 ? 9 : -8), duration: .9, stagger: .18, ease: "power3.out", scrollTrigger: { trigger: a, start: "top 75%" } }));
    $$(".snote").forEach(n => gsap.from(n, { opacity: 0, duration: .6, delay: .7, scrollTrigger: { trigger: n, start: "top 90%" } }));
    $$(".dossier").forEach(d => gsap.timeline({ scrollTrigger: { trigger: d, start: "top 72%" } })
      .from($(".piece", d), { opacity: 0, scale: .85, duration: 1.2, ease: "power2.out" }, 0)
      .from($$(".move, .role, .nm-first, .nm-last, .nm-as, .desc, .fact", d), { opacity: 0, y: 16, duration: .7, stagger: .08, ease: "power2.out" }, .1));
    gsap.from(".mini", { opacity: 0, y: 24, duration: .8, stagger: .1, ease: "power2.out", scrollTrigger: { trigger: ".minis", start: "top 80%" } });
    panel.addEventListener("transitionend", e => { if (e.target === panel) ScrollTrigger.refresh(); });

    /* ---------- Глава IV ---------- */
    $$(".shelf .vol").forEach(v => gsap.from(v, { yPercent: 102, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: v.parentNode, start: "top 78%" } }));
    $$(".ref .devel img").forEach(img => gsap.fromTo(img, { filter: "blur(10px) grayscale(1)" }, { filter: "blur(0px) grayscale(0)", ease: "none", scrollTrigger: { trigger: img, start: "top 95%", end: "center 55%", scrub: .5 } }));
    gsap.timeline({ scrollTrigger: { trigger: ".loom", start: "top 85%", end: "bottom 35%", scrub: .6 } })
      .from(".warp rect", { scaleY: 0, transformOrigin: "50% 0%", duration: .5, stagger: { each: .004, from: "start" } }, 0)
      .from(".weft rect", { scaleX: 0, transformOrigin: "0% 50%", duration: .5, stagger: .02 }, .4);

    // вселенная Ричи: лента едет вбок, центральная карточка светлеет
    const track = $(".track"), fcards = $$(".fcard");
    const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    const lightUp = () => {
      const c = innerWidth / 2;
      let best = null, bd = 1e9;
      fcards.forEach(f => { const r = f.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - c); if (d < bd) { bd = d; best = f; } });
      fcards.forEach(f => f.classList.toggle("on", f === best));
    };
    gsap.to(track, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: ".films", start: "top top", end: () => "+=" + dist(), pin: true, scrub: .5, invalidateOnRefresh: true, onUpdate: lightUp, onRefresh: lightUp } });

    /* ---------- Глава V ---------- */
    gsap.fromTo(".record .spin", { rotation: 0 }, { rotation: 540, svgOrigin: "0 0", ease: "none", scrollTrigger: { trigger: ".music", start: "top bottom", end: "bottom top", scrub: .6 } });
    gsap.from(".program a", { opacity: 0, y: 14, duration: .6, stagger: .06, ease: "power2.out", scrollTrigger: { trigger: ".program", start: "top 80%" } });

    /* ---------- финал ---------- */
    const fin = gsap.timeline({ scrollTrigger: { trigger: ".final", start: "top top", end: "+=220%", pin: true, scrub: .5 } });
    $$(".final .fl").forEach((fl, i) => {
      const chs = $$(".ch", fl);
      fin.from($(".sp-char", fl), { opacity: 0, duration: .1 }, i).to(chs, { opacity: 1, duration: .02, stagger: .8 / chs.length, ease: "none" }, i + .1);
    });
    fin.from(".fade", { opacity: 0, duration: .3 }, 4.1)
      .to(".bars i", { height: "50.5%", duration: .9, ease: "power2.in" }, 4.5);

    /* ---------- общее (после всех закреплений, чтобы позиции учитывали их) ---------- */
    // крупные фразы проступают по словам
    $$(".statement").forEach(st => gsap.fromTo($$(".w", st), { opacity: .12, y: 10 }, { opacity: 1, y: 0, ease: "none", stagger: .08, scrollTrigger: { trigger: st, start: "top 82%", end: "bottom 52%", scrub: .5 } }));
    // остальной текст — спокойно
    $$(".after, .lead, .big, .body, .h3, .kick, .quote blockquote, .quote cite, .proto-note, .prog-hint").forEach(n => {
      if (n.closest(".intro, .board, .ring-sec, .slang, .films, .subs")) return;
      gsap.from(n, { opacity: 0, y: 18, duration: .9, ease: "power2.out", scrollTrigger: { trigger: n, start: "top 88%" } });
    });

    // разделы глав: свет проходит по тиснению цифры
    openers.forEach((o, i) => {
      const set = embossers[i + 1];
      ScrollTrigger.create({ trigger: o, start: "top bottom", end: "bottom top", onUpdate: s => set(-1.2 + s.progress * 2.4, -.6) });
      gsap.timeline({ scrollTrigger: { trigger: o, start: "top 75%", end: "center 55%", scrub: .5 } })
        .from($(".emb", o), { opacity: 0, scale: .94, duration: 1 }, 0)
        .from($(".op-kicker", o), { opacity: 0, y: 12, duration: .6 }, .3)
        .from($("h2", o), { opacity: 0, y: 18, letterSpacing: ".18em", duration: .8 }, .35)
        .from($(".op-rule", o), { scaleX: 0, duration: .6 }, .7);
    });

    // оглавление: появляется после пролога, следит за главой
    ScrollTrigger.create({ trigger: ".intro", start: "top 40%", end: "max", onToggle: s => { toc.classList.toggle("on", s.isActive); if (!s.isActive) setToc(false); } });
    // какая глава под серединой экрана (у закреплённых разделов меряем их «распорку»)
    const secs = $$("section");
    const pick = () => {
      const c = innerHeight / 2;
      for (const s of secs) {
        const r = (s.parentNode.classList.contains("pin-spacer") ? s.parentNode : s).getBoundingClientRect();
        if (r.top <= c && r.bottom > c) { setChapter(s.dataset.n || null); return; }
      }
    };
    ScrollTrigger.create({ start: 0, end: "max", onUpdate: pick, onRefresh: pick });
    gsap.fromTo(".ribbon", { height: 64 }, { height: () => innerHeight * .62, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: .4, invalidateOnRefresh: true } });

    ScrollTrigger.sort();

    if (document.fonts) document.fonts.ready.then(() => { fit(); ScrollTrigger.refresh(); });
    addEventListener("load", () => ScrollTrigger.refresh());
  }
}
