/* =========================================================
   ДЖЕНТЛЬМЕНЫ — анимации лонгрида
   GSAP + ScrollTrigger: скролл-анимации в духе Tilda Zero Block
   (появления, проявление текста по словам, закреплённые сцены,
   перетасовка полароидов, субтитры, «переписка», горизонтальная лента)
   ========================================================= */
(function () {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGsap = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";

  /* ---------- интерфейс: прогресс, меню, «наверх» ---------- */
  const bar = $(".progress");
  const toTop = $(".to-top");
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
      toTop.classList.toggle("show", scrollY > innerHeight);
      ticking = false;
    });
  }
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  toTop.addEventListener("click", () => scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }));

  const burger = $(".burger");
  function setMenu(open) {
    document.body.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Закрыть оглавление" : "Открыть оглавление");
  }
  burger.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
  $$(".menu a").forEach(a => a.addEventListener("click", () => setMenu(false)));
  addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });

  /* ---------- карточки сленга: тап на мобильных ---------- */
  $$(".card").forEach(c => c.addEventListener("click", () => c.classList.toggle("flip")));

  /* ---------- раскрыть второстепенных персонажей ---------- */
  const tgl = $("[data-toggle='minor']");
  const panel = $("#minor");
  tgl.addEventListener("click", () => {
    const open = panel.classList.toggle("open");
    tgl.setAttribute("aria-expanded", String(open));
    tgl.textContent = open ? "Скрыть персонажей" : "Раскрыть персонажей";
    if (hasGsap) setTimeout(() => ScrollTrigger.refresh(), 950);
  });

  /* ---------- раскладка полароидов (нужна и без GSAP) ---------- */
  const stage = $(".shuffle-stage");
  const polys = $$(".polaroid", stage);
  const L = {};
  function rnd(i, k) { // детерминированный «рандом», чтобы раскладка не прыгала
    const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
    return x - Math.floor(x);
  }
  function layout() {
    const w = stage.clientWidth, h = stage.clientHeight;
    const cols = w < 620 ? 3 : 5;
    const rows = Math.ceil(polys.length / cols);
    const gap = w < 620 ? 10 : 22, gapY = w < 620 ? 18 : 30;
    let pw = Math.min((w - gap * (cols - 1)) / cols, ((h - gapY * (rows - 1)) / rows - 22) / 0.99, 230);
    pw = Math.max(pw, 80);
    stage.style.setProperty("--pw", pw + "px");
    const ph = pw * 0.99 + 22;
    const offX = (w - (cols * pw + gap * (cols - 1))) / 2;
    const offY = Math.max(0, (h - (rows * ph + gapY * (rows - 1))) / 2);
    const pos = i => ({ x: offX + (i % cols) * (pw + gap), y: offY + Math.floor(i / cols) * (ph + gapY) });
    Object.assign(L, { w, h, pw, ph, pos });
  }
  const chrono = el => L.pos(+el.dataset.c);
  const fletch = el => L.pos(+el.dataset.f);
  const scatter = (el, i) => ({ x: rnd(i, 1) * Math.max(0, L.w - L.pw), y: rnd(i, 2) * Math.max(0, L.h - L.ph) });
  layout();

  /* ---------- субтитры и «переписка»: переключение по прогрессу ---------- */
  function stepper(section, items, onStep) {
    let last = -2;
    return p => {
      const idx = onStep(p);
      if (idx === last) return;
      last = idx;
      items.forEach((it, i) => it.classList.toggle("on", section === "subs" ? i === idx : i <= idx));
    };
  }

  /* =========================================================
     БЕЗ GSAP (нет сети) или reduce-motion — статичная версия
     ========================================================= */
  if (!hasGsap || reduce) {
    const place = () => { layout(); polys.forEach(el => { const p = chrono(el); el.style.transform = `translate(${p.x}px, ${p.y}px)`; }); };
    place();
    addEventListener("resize", place);
    $$(".split .w").forEach(w => (w.style.opacity = 1));
    // субтитры и пузыри — по скроллу, без анимации движения
    const subs = $$("#subs .sub-line"), subImg = $("#subs img");
    const bChat = $$("#chat .bubble"), bFinal = $$("#final .bubble");
    const prog = el => { const r = el.getBoundingClientRect(); return Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))); };
    const s1 = stepper("subs", subs, p => Math.min(subs.length - 1, Math.floor(p * subs.length)));
    const s2 = stepper("chat", bChat, p => Math.floor(p * (bChat.length + 0.5)) - 0);
    const s3 = stepper("chat", bFinal, p => Math.floor(p * (bFinal.length + 0.5)) - 0);
    const upd = () => {
      s1(prog($("#subs")));
      const a = subs.find(s => s.classList.contains("on"));
      if (a) subImg.style.objectPosition = a.dataset.focus;
      s2(prog($("#chat"))); s3(prog($("#final")));
    };
    addEventListener("scroll", upd, { passive: true });
    upd();
    $$(".draw").forEach(p => (p.style.strokeDasharray = "none"));
    return;
  }

  /* =========================================================
     GSAP
     ========================================================= */
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: "power3.out" });

  /* ---------- HERO ---------- */
  const big = $("[data-letters]");
  big.innerHTML = big.textContent.split("").map(c => `<span class="ch">${c}</span>`).join("");
  const intro = gsap.timeline({ delay: .2 });
  intro
    .from(".hero-bg", { scale: 1.25, opacity: 0, duration: 2.2, ease: "power2.out" }, 0)
    .from(".hero .afilm", { y: 30, opacity: 0, duration: 1 }, .4)
    .from(".hero .the", { opacity: 0, letterSpacing: "1.4em", duration: 1.4 }, .6)
    .from(".hero .ch", { yPercent: 110, opacity: 0, rotate: 6, duration: 1.1, stagger: .05, ease: "back.out(1.6)" }, .7)
    .from(".hero .sub", { y: 20, opacity: 0, duration: 1 }, 1.5)
    .from(".cast span", { y: 16, opacity: 0, duration: .7, stagger: .05 }, 1.7)
    .from(".note-hero .hand", { opacity: 0, rotate: -6, duration: .6 }, 2.3);

  gsap.to(".hero-bg", { yPercent: 16, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  gsap.to(".hero-inner", { y: -120, opacity: 0, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

  /* ---------- рукописные стрелки: прорисовка ---------- */
  $$(".draw").forEach(p => {
    const len = p.getTotalLength();
    gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
    const inHero = p.closest(".hero");
    gsap.to(p, {
      strokeDashoffset: 0, duration: 1.1, ease: "power2.inOut",
      delay: inHero ? 2.5 : .2,
      scrollTrigger: inHero ? null : { trigger: p.closest(".note") || p, start: "top 80%", once: true }
    });
  });
  $$(".note:not(.note-hero) .hand").forEach(h =>
    gsap.from(h, { opacity: 0, y: 14, rotate: -4, duration: .8, scrollTrigger: { trigger: h, start: "top 85%", once: true } }));

  /* ---------- проявление текста по словам ---------- */
  $$(".split").forEach(el => {
    el.innerHTML = el.textContent.trim().split(/(\s+)/).map(t => /^\s+$/.test(t) ? t : `<span class="w">${t}</span>`).join("");
    gsap.to($$(".w", el), {
      opacity: 1, ease: "none", stagger: .08,
      scrollTrigger: { trigger: el, start: "top 82%", end: "bottom 48%", scrub: true }
    });
  });

  /* ---------- появление блоков ---------- */
  gsap.set(".reveal", { opacity: 0, y: 50 });
  ScrollTrigger.batch(".reveal", {
    start: "top 90%",
    once: true,
    onEnter: batch => gsap.to(batch, { opacity: 1, y: 0, duration: 1.1, stagger: .1, overwrite: true })
  });
  // фото в мозаиках — приближение (zoom-in, как в референсе)
  $$(".mosaic img, .code-img img").forEach(img =>
    gsap.fromTo(img, { scale: 1.25 }, { scale: 1, ease: "none", scrollTrigger: { trigger: img, start: "top bottom", end: "bottom 40%", scrub: true } }));

  /* ---------- экраны глав ---------- */
  $$(".chapter").forEach(ch => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: ch, start: "top 85%", end: "center center", scrub: 1 } });
    tl.fromTo($("h2", ch), { scale: .7, opacity: 0, letterSpacing: "0.12em", filter: "blur(10px)" },
      { scale: 1, opacity: 1, letterSpacing: "-0.01em", filter: "blur(0px)", ease: "none" }, 0)
      .fromTo($(".kicker", ch), { opacity: 0, y: 30 }, { opacity: .7, y: 0, ease: "none" }, .2);
    gsap.fromTo($(".ghost", ch), { yPercent: 20, scale: .9 }, { yPercent: -20, scale: 1.1, ease: "none", scrollTrigger: { trigger: ch, start: "top bottom", end: "bottom top", scrub: true } });
  });

  /* ---------- дерринджер выезжает по скроллу ---------- */
  gsap.fromTo(".derringer", { x: () => -innerWidth * .5, rotate: -14 }, {
    x: () => innerWidth * .32, rotate: 4, ease: "none",
    scrollTrigger: { trigger: ".derringer-track", start: "top bottom", end: "bottom top", scrub: 1, invalidateOnRefresh: true }
  });

  /* ---------- перетасовка полароидов ---------- */
  ScrollTrigger.addEventListener("refreshInit", layout);
  const shuffle = gsap.timeline({
    scrollTrigger: { trigger: "#shuffle", pin: true, start: "top top", end: "+=260%", scrub: 1, invalidateOnRefresh: true }
  });
  shuffle
    .fromTo(polys,
      { x: (i, el) => chrono(el).x, y: (i, el) => chrono(el).y, rotation: i => (rnd(i, 3) - .5) * 6 },
      { x: (i, el) => scatter(el, i).x, y: (i, el) => scatter(el, i).y, rotation: i => (rnd(i, 4) - .5) * 36, duration: 1, stagger: .03, ease: "power2.inOut", delay: .35 })
    .to(".lab-1", { opacity: 0, y: -10, duration: .3 }, .5)
    .to(".lab-2", { opacity: 1, duration: .3 }, 1.1)
    .to(polys, { x: (i, el) => fletch(el).x, y: (i, el) => fletch(el).y, rotation: i => (rnd(i, 5) - .5) * 6, duration: 1, stagger: .03, ease: "power2.inOut" }, 1.2)
    .to({}, { duration: .4 });

  /* ---------- римские цифры и зум фона ---------- */
  gsap.fromTo(".acts-bg", { scale: 1.2 }, { scale: 1, ease: "none", scrollTrigger: { trigger: ".acts", start: "top bottom", end: "bottom top", scrub: true } });
  $$("[data-float]").forEach(n =>
    gsap.fromTo(n, { y: 0, opacity: 0 }, { y: +n.dataset.float * 2.5, opacity: 1, ease: "none", scrollTrigger: { trigger: ".acts", start: "top 70%", end: "bottom 30%", scrub: true } }));

  /* ---------- плёнка: две ленты в разные стороны ---------- */
  $$("[data-strip]").forEach(s => {
    const dir = +s.dataset.strip;
    const dist = () => Math.max(0, s.scrollWidth - innerWidth);
    gsap.fromTo(s, { x: () => dir < 0 ? 0 : -dist() }, {
      x: () => dir < 0 ? -dist() : 0, ease: "none",
      scrollTrigger: { trigger: ".bookends", start: "top bottom", end: "bottom top", scrub: true, invalidateOnRefresh: true }
    });
  });

  /* ---------- субтитры (закреплённый кадр) ---------- */
  const subs = $$("#subs .sub-line"), subImg = $("#subs img");
  const stepSubs = stepper("subs", subs, p => Math.min(subs.length - 1, Math.floor(p * subs.length)));
  ScrollTrigger.create({
    trigger: "#subs", start: "top top", end: "bottom bottom",
    onUpdate: self => {
      stepSubs(self.progress);
      const a = subs.find(s => s.classList.contains("on"));
      if (a) subImg.style.objectPosition = a.dataset.focus;
    },
    onEnter: () => stepSubs(0)
  });
  gsap.fromTo(subImg, { scale: 1.25 }, { scale: 1.05, ease: "none", scrollTrigger: { trigger: "#subs", start: "top top", end: "bottom bottom", scrub: true } });

  /* ---------- «переписка» ---------- */
  [["#chat", ".chat-bg"], ["#final", ".final-bg"]].forEach(([sec, bg]) => {
    const items = $$(`${sec} .bubble`);
    const step = stepper("chat", items, p => Math.floor(p * (items.length + 0.6)) - 0);
    ScrollTrigger.create({ trigger: sec, start: "top top", end: "bottom bottom", onUpdate: self => step(self.progress), onLeaveBack: () => step(-1) });
    gsap.fromTo(`${sec} ${bg}`, { scale: 1.15 }, { scale: 1, ease: "none", scrollTrigger: { trigger: sec, start: "top top", end: "bottom bottom", scrub: true } });
  });

  /* ---------- горизонтальная лента фильмов ---------- */
  const track = $(".htrack");
  const hdist = () => Math.max(0, track.scrollWidth - innerWidth);
  gsap.to(track, {
    x: () => -hdist(), ease: "none",
    scrollTrigger: { trigger: "#films", pin: true, start: "top top", end: () => "+=" + hdist(), scrub: 1, invalidateOnRefresh: true }
  });

  /* ---------- пластинка крутится от скролла ---------- */
  gsap.to("[data-spin]", { rotation: 540, ease: "none", scrollTrigger: { trigger: ".music", start: "top bottom", end: "bottom top", scrub: true } });

  /* ---------- пересчёт после загрузки шрифтов и картинок ---------- */
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
  addEventListener("load", () => ScrollTrigger.refresh());
  // ленивые картинки догружаются при скролле — пересчитываем позиции (с задержкой)
  let rt;
  $$("img").forEach(img => {
    if (!img.complete) img.addEventListener("load", () => { clearTimeout(rt); rt = setTimeout(() => ScrollTrigger.refresh(), 300); }, { once: true });
  });
})();
