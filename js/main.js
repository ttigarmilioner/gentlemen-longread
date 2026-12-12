/* =========================================================
   «Джентльмены» — анимации досье
   GSAP + ScrollTrigger. Каждая сцена привязана к миру фильма:
   видоискатель Флетчера, табло с перекидными буквами, маркер-
   цензура, папки с делами, доска с красной ниткой, правки
   в сценарии, кольцо плёнки, прослушка, ролодекс, проявка фото,
   опознание, автофокус, ткацкий станок, хлопушки, проигрыватель.
   ========================================================= */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const root = document.documentElement;
  const hasGsap = typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const motion = hasGsap && !reduce;
  if (!motion) root.classList.remove("js-motion");
  const isTouch = matchMedia("(hover: none)").matches;
  const rnd = (i, k) => (Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1; // детерминированный «шум» −1…1

  /* ---------- меню, наверх ---------- */
  const burger = $(".burger"), menu = $(".menu");
  const setMenu = open => {
    menu.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Закрыть оглавление" : "Открыть оглавление");
  };
  burger.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
  menu.addEventListener("click", e => { if (e.target === menu || e.target.closest("a")) setMenu(false); });
  addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });
  const toTop = $(".to-top");
  toTop.addEventListener("click", () => scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }));

  /* ---------- таймкод = прогресс чтения (хронометраж фильма 113 минут) ---------- */
  const tcTime = $(".tc-time"), tcCh = $(".tc-ch");
  const RUNTIME = 113 * 60;
  const p2 = n => String(n).padStart(2, "0");
  const onScroll = () => {
    const max = root.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    const s = Math.round(p * RUNTIME);
    tcTime.textContent = `${p2(Math.floor(s / 3600))}:${p2(Math.floor(s / 60) % 60)}:${p2(s % 60)}`;
    toTop.classList.toggle("show", scrollY > innerHeight);
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) tcCh.textContent = en.target.dataset.ch; }), { rootMargin: "-50% 0px -50% 0px" });
  $$("[data-ch]").forEach(s => io.observe(s));

  /* ---------- второстепенные персонажи ---------- */
  const tg = $("[data-toggle='minor']"), panel = $("#minor");
  tg.addEventListener("click", () => {
    const open = !panel.classList.contains("open");
    panel.classList.toggle("open", open);
    tg.setAttribute("aria-expanded", String(open));
    tg.textContent = open ? "Закрыть досье" : "Открыть досье";
    if (motion) setTimeout(() => ScrollTrigger.refresh(), 950);
  });

  /* ---------- табло с перекидными буквами ---------- */
  const flap = $(".flap"), word = flap.dataset.flap;
  const cells = [...word].map(ch => {
    const c = document.createElement("span");
    c.className = "cell";
    c.setAttribute("aria-hidden", "true");
    const s = document.createElement("span");
    s.textContent = ch;
    c.appendChild(s);
    flap.appendChild(c);
    return c;
  });
  const flick = (c, ch) => { c.firstChild.textContent = ch; c.classList.remove("flip"); void c.offsetWidth; c.classList.add("flip"); };
  const runFlap = () => {
    const pool = "АБВГДЕЖЗИКЛМНОПРСТУФХЧШЭЮЯ";
    cells.forEach((c, i) => {
      let n = 7 + i * 2;
      const tick = () => {
        if (n-- <= 0) return flick(c, word[i]);
        flick(c, pool[Math.floor(Math.random() * pool.length)]);
        setTimeout(tick, 52);
      };
      setTimeout(tick, i * 45);
    });
  };

  if (!motion) {
    $(".hero-hint").hidden = true;
    return;
  }

  /* =========================================================
     ДАЛЬШЕ — ТОЛЬКО С GSAP
     ========================================================= */
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: "power2.out" });
  const clamp = gsap.utils.clamp;

  /* ---------- HERO: объектив-фонарик ---------- */
  const hero = $(".hero");
  const lens = { x: innerWidth * .64, y: innerHeight * .42, r: 200 };
  const applyLens = () => {
    hero.style.setProperty("--mx", lens.x + "px");
    hero.style.setProperty("--my", lens.y + "px");
    hero.style.setProperty("--r", lens.r + "px");
  };
  const sizeLens = () => { lens.r = Math.max(150, Math.min(hero.clientWidth, hero.clientHeight) * .3); applyLens(); };
  sizeLens();
  addEventListener("resize", sizeLens);
  // пока посетитель не двигает мышь, объектив сам «ищет героя»
  const wander = gsap.timeline({ repeat: -1, yoyo: true, delay: 1.6, onUpdate: applyLens });
  [[.7, .38], [.42, .5], [.58, .3], [.8, .55]].forEach(([fx, fy]) =>
    wander.to(lens, { x: () => hero.clientWidth * fx, y: () => hero.clientHeight * fy, duration: 2.4, ease: "sine.inOut" }));
  if (!isTouch) {
    hero.addEventListener("pointermove", e => {
      wander.pause();
      const r = hero.getBoundingClientRect();
      gsap.to(lens, { x: e.clientX - r.left, y: e.clientY - r.top, duration: .55, ease: "power3.out", overwrite: true, onUpdate: applyLens });
    });
  } else {
    $(".hero-hint").textContent = "Объектив ищет героя";
  }

  // загрузка: шторки кадра раскрываются, буквы табло перебираются
  const heroArrow = $(".note-hero .draw");
  const heroLen = heroArrow.getTotalLength();
  gsap.set(heroArrow, { strokeDasharray: heroLen, strokeDashoffset: heroLen });
  gsap.timeline({ defaults: { ease: "power3.out" } })
    .from(".hero .bar", { height: "50.5vh", duration: 1.5, ease: "power4.inOut" })
    .from(".vf .c", { scale: 1.8, opacity: 0, duration: .8, stagger: .05 }, .9)
    .from(".vf .cross, .vf-meta", { opacity: 0, duration: .6 }, 1.2)
    .from(".afilm", { y: 20, opacity: 0, duration: .8 }, 1.1)
    .from(".hero .the", { letterSpacing: "1.4em", opacity: 0, duration: 1 }, 1.15)
    .from(".flap .cell", { rotationX: -90, opacity: 0, transformOrigin: "50% 0%", duration: .5, stagger: .04, onStart: runFlap }, 1.2)
    .from(".hero .sub", { y: 20, opacity: 0, duration: .8 }, 2)
    .from(".cast span, .hero-hint", { opacity: 0, duration: .8, stagger: .05 }, 1.6)
    .from(".note-hero .hand", { opacity: 0, x: 20, duration: .6 }, 2.3)
    .to(heroArrow, { strokeDashoffset: 0, duration: .9, ease: "power2.inOut" }, 2.4);

  // скролл: кадр превращается в фотографию из дела
  gsap.timeline({ scrollTrigger: { trigger: hero, start: "top top", end: "+=75%", pin: true, scrub: .6 } })
    .to(".hero-inner, .note-hero, .cast, .hero-hint", { opacity: 0, y: -40, duration: .4, ease: "none" }, 0)
    .to(".vf", { opacity: 0, duration: .3, ease: "none" }, 0)
    .to(".hero .bar", { height: 0, duration: .4, ease: "none" }, 0)
    .to(hero, { backgroundColor: "rgba(15,34,25,0)", duration: .5, ease: "none" }, .2)
    .to(".hero-frame", { scale: .58, rotation: -4, boxShadow: "0 0 0 14px #f6f2e8, 0 50px 90px rgba(0,0,0,.6)", duration: 1, ease: "power1.inOut" }, 0)
    .to(".hero-img.color", { "--r": "2000px", duration: .8, ease: "none" }, .1);

  /* ---------- цензура: чёрные плашки сходят со слов ---------- */
  $$(".redact").forEach(el => {
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = "";
    const bars = [];
    words.forEach((w, i) => {
      const s = document.createElement("span");
      s.className = "rw";
      s.textContent = w;
      const b = document.createElement("i");
      b.className = "bar-r";
      s.appendChild(b);
      bars.push(b);
      el.appendChild(s);
      if (i < words.length - 1) el.appendChild(document.createTextNode(" "));
    });
    gsap.set(bars, { rotation: (i) => rnd(i, 3) * 1.4 });
    gsap.to(bars, {
      scaleX: 0, ease: "power1.inOut", stagger: .12,
      scrollTrigger: { trigger: el, start: "top 82%", end: "bottom 42%", scrub: .5 }
    });
  });

  /* ---------- обычные появления ---------- */
  gsap.set(".reveal", { opacity: 0, y: 26 });
  ScrollTrigger.batch(".reveal", {
    start: "top 90%", once: true,
    onEnter: b => gsap.to(b, { opacity: 1, y: 0, duration: .9, stagger: .08, overwrite: true })
  });

  /* ---------- улика: фото падает на стол, бирка качается от скорости скролла ---------- */
  gsap.from(".evidence-photo", { y: -120, rotation: -16, opacity: 0, duration: 1.1, ease: "back.out(1.4)", scrollTrigger: { trigger: ".evidence", start: "top 80%" } });
  gsap.from(".evidence .note", { opacity: 0, x: -20, duration: .8, delay: .5, scrollTrigger: { trigger: ".evidence", start: "top 80%" } });
  const tag = $(".tag");
  ScrollTrigger.create({
    trigger: ".evidence", start: "top bottom", end: "bottom top",
    onUpdate: s => {
      const v = clamp(-28, 28, s.getVelocity() / 55);
      gsap.to(tag, { rotation: v, duration: .3, overwrite: true, onComplete: () => gsap.to(tag, { rotation: 0, duration: 1.8, ease: "elastic.out(1, .25)" }) });
    }
  });

  /* ---------- главы: папка открывается, падает штамп ---------- */
  $$(".chapter").forEach(ch => {
    const folder = $(".folder", ch);
    gsap.timeline({ scrollTrigger: { trigger: ch, start: "top top", end: "+=110%", pin: true, scrub: .6 } })
      .from(folder, { y: 90, rotation: 3, scale: .9, opacity: .4, duration: .18, ease: "power2.out" }, 0)
      .to($(".folder-front", ch), { rotationY: -168, duration: .4, ease: "power2.inOut" }, .16)
      .from($(".sheet", ch), { y: 50, duration: .3 }, .38)
      .fromTo($(".stamp", ch), { scale: 2.8, rotation: -26, opacity: 0 }, { scale: 1, rotation: -11, opacity: .92, duration: .1, ease: "power4.in" }, .66)
      .to(folder, { x: 6, duration: .02, yoyo: true, repeat: 3, ease: "none" }, .76)
      .to({}, { duration: .2 });
  });

  /* ---------- доска: сцены → порядок Флетчера, затем красная нитка ---------- */
  const board = $("#board"), stage = $(".board-stage", board), scards = $$(".scard", board);
  const poly = $(".thread polyline", board);
  let posC = [], posF = [], threadLen = 3000;
  const layoutBoard = () => {
    const W = stage.clientWidth, H = stage.clientHeight;
    const cols = W < 640 ? 2 : W < 1000 ? 4 : 5;
    const rows = Math.ceil(scards.length / cols);
    const top = W < 640 ? 140 : 120, bottom = 30, side = W < 640 ? 16 : Math.max(40, W * .06);
    const cellW = (W - side * 2) / cols, cellH = (H - top - bottom) / rows;
    const cw = Math.max(80, Math.min(cellW * .8, (cellH - 66) * 4 / 3, 230));
    const chh = cw * .75 + 62;
    stage.style.setProperty("--cw", cw + "px");
    const pos = i => ({ x: side + (i % cols) * cellW + (cellW - cw) / 2, y: top + Math.floor(i / cols) * cellH + (cellH - chh) / 2 });
    posC = scards.map(el => pos(+el.dataset.c));
    posF = scards.map((el, i) => { const p = pos(+el.dataset.f); return { x: p.x + rnd(i, 1) * cellW * .07, y: p.y + rnd(i, 2) * cellH * .06 }; });
    const order = scards.map((el, i) => i).sort((a, b) => scards[a].dataset.f - scards[b].dataset.f);
    poly.setAttribute("points", order.map(i => `${(posF[i].x + cw / 2).toFixed(1)},${(posF[i].y + 1).toFixed(1)}`).join(" "));
    threadLen = poly.getTotalLength();
    poly.style.strokeDasharray = threadLen;
  };
  layoutBoard();
  ScrollTrigger.addEventListener("refreshInit", layoutBoard);
  gsap.set(".scard .fn", { scale: 0 });
  gsap.set(".lab-2", { opacity: 0, y: 14 });
  gsap.timeline({ scrollTrigger: { trigger: board, start: "top top", end: "+=260%", pin: true, scrub: .8, invalidateOnRefresh: true } })
    .fromTo(scards, { x: i => posC[i].x, y: i => posC[i].y, rotation: i => rnd(i, 4) * 2 }, { x: i => posC[i].x, y: i => posC[i].y, duration: .12 }, 0)
    .to(scards, { x: i => posF[i].x, y: i => posF[i].y, rotation: i => rnd(i, 5) * 7, duration: .4, ease: "power2.inOut", stagger: .015 }, .14)
    .to(".lab-1", { opacity: 0, y: -14, duration: .08 }, .16)
    .to(".lab-2", { opacity: 1, y: 0, duration: .1 }, .3)
    .to(".scard .fn", { scale: 1, duration: .08, stagger: .012, ease: "back.out(3)" }, .5)
    .fromTo(poly, { strokeDashoffset: () => threadLen }, { strokeDashoffset: 0, duration: .36, ease: "none" }, .6)
    .to({}, { duration: .06 });

  /* ---------- черновик: правки красным карандашом ---------- */
  gsap.set(".strike", { "--s": 0 });
  gsap.set(".sp-fix .hand", { clipPath: "inset(0 100% 0 0)" });
  const actsTl = gsap.timeline({ scrollTrigger: { trigger: ".script-page", start: "top 75%", end: "bottom 45%", scrub: .6 } })
    .from(".script-page", { rotation: 7, y: 70, duration: .3 }, 0);
  $$(".strike").forEach((s, i) => {
    const fix = $$(".sp-fix .hand")[i];
    actsTl.to(s, { "--s": 1, duration: .25, ease: "none" }, .25 + i * .5)
          .to(fix, { clipPath: "inset(0 0% 0 0)", duration: .25, ease: "none" }, .5 + i * .5);
  });

  /* ---------- кольцо кадров ---------- */
  const ring = $(".ring"), frames = $$(".rf", ring), N = frames.length;
  let R = 600;
  const layoutRing = () => {
    const fw = innerWidth < 560 ? 150 : innerWidth < 900 ? 190 : 240;
    ring.style.setProperty("--fw", fw + "px");
    ring.style.setProperty("--fh", Math.round(fw * 2 / 3 + 24) + "px");
    R = Math.round((fw + 16) / 2 / Math.tan(Math.PI / N));
    // сначала поворот, потом вынос вперёд — GSAP сам ставит перенос первым, поэтому пишем строкой
    frames.forEach((f, i) => { f.style.transform = `rotateY(${i * 360 / N}deg) translateZ(${R}px)`; });
    gsap.set(ring, { z: -R });
  };
  layoutRing();
  ScrollTrigger.addEventListener("refreshInit", layoutRing);
  const shadeRing = () => {
    const a = gsap.getProperty(ring, "rotationY");
    frames.forEach((f, i) => { const c = Math.cos((i * 360 / N + a) * Math.PI / 180); f.style.opacity = (.25 + .75 * Math.max(0, c)).toFixed(3); });
  };
  shadeRing();
  gsap.timeline({ scrollTrigger: { trigger: "#ring", start: "top top", end: "+=230%", pin: true, scrub: .8 }, onUpdate: shadeRing })
    .to(ring, { rotationY: -360, duration: 1, ease: "none" }, 0)
    .to(".ring-done", { opacity: 1, scale: 1.08, duration: .08 }, .92)
    .to({}, { duration: .1 });

  /* ---------- субтитры + звуковая волна ---------- */
  const subs = $("#subs"), subImg = $("img", subs), lines = $$(".sub-line", subs), wave = $(".wave", subs);
  const bars = Array.from({ length: 96 }, (_, i) => {
    const b = document.createElement("i");
    b.style.height = (14 + Math.abs(Math.sin(i * .71) * Math.cos(i * .23 + 1)) * 86) + "%";
    wave.appendChild(b);
    return b;
  });
  let lastSub = -1, lastBar = -1;
  ScrollTrigger.create({
    trigger: subs, start: "top top", end: "bottom bottom",
    onUpdate: s => {
      const idx = Math.min(lines.length - 1, Math.floor(s.progress * lines.length));
      if (idx !== lastSub) {
        lines.forEach((l, i) => l.classList.toggle("on", i === idx));
        subImg.style.objectPosition = lines[idx].dataset.focus;
        lastSub = idx;
      }
      const on = Math.round(s.progress * bars.length);
      if (on !== lastBar) { bars.forEach((b, i) => b.classList.toggle("on", i < on)); lastBar = on; }
    }
  });
  lines[0].classList.add("on");

  /* ---------- посимвольная «печать» ---------- */
  const splitChars = els => {
    const out = [];
    els.forEach(el => {
      const txt = el.textContent;
      el.textContent = "";
      el.setAttribute("aria-label", txt);
      [...txt].forEach(ch => {
        const s = document.createElement("span");
        s.className = "ch";
        s.setAttribute("aria-hidden", "true");
        s.textContent = ch;
        el.appendChild(s);
        out.push(s);
      });
    });
    return out;
  };
  const typer = chars => {
    let shown = 0;
    return p => {
      const n = Math.round(clamp(0, 1, p) * chars.length);
      if (n > shown) for (let i = shown; i < n; i++) chars[i].classList.add("on");
      else for (let i = n; i < shown; i++) chars[i].classList.remove("on");
      shown = n;
    };
  };

  /* ---------- прослушка ---------- */
  const tap = $("#tap"), reels = $$(".reel", tap), counter = $(".rec-counter", tap);
  const typeTap = typer(splitChars($$(".transcript .t", tap)));
  ScrollTrigger.create({
    trigger: tap, start: "top top", end: "bottom bottom",
    onUpdate: s => {
      gsap.set(reels, { rotation: s.progress * 1800 });
      counter.textContent = String(Math.floor(s.progress * 999)).padStart(3, "0");
      typeTap(s.progress * 1.15 - .05);
    }
  });

  /* ---------- ролодекс ---------- */
  const rcards = $$(".rcard"), curEl = $(".slang-count .cur");
  rcards.forEach((c, i) => gsap.set(c, { zIndex: rcards.length - i, z: -i * 6, y: -i * 3 }));
  const rolo = gsap.timeline({
    scrollTrigger: {
      trigger: "#slang", start: "top top", end: "bottom bottom", scrub: .5,
      onUpdate: s => { curEl.textContent = Math.min(rcards.length, Math.floor(s.progress * (rcards.length - 1) + .5) + 1); }
    }
  });
  // карточка непрозрачна, пока падает, и исчезает только в самом конце — следующая не просвечивает
  rcards.slice(0, -1).forEach((c, i) => rolo
    .to(c, { rotationX: -110, duration: 1, ease: "power1.in" }, i)
    .to(c, { opacity: 0, duration: .2, ease: "none" }, i + .8));
  rolo.to({}, { duration: .4 });

  /* ---------- сначала чай, потом пистолет ---------- */
  gsap.timeline({ scrollTrigger: { trigger: "#tea", start: "top top", end: "bottom bottom", scrub: .6 } })
    .fromTo(".tea-frame img", { scale: 2.7 }, { scale: 1, duration: 1, ease: "power2.inOut" }, .15)
    .fromTo(".tea-cap.one", { opacity: 1 }, { opacity: 0, duration: .15 }, .35)
    .fromTo(".tea-cap.two", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .15 }, 1)
    .to({}, { duration: .2 });

  /* ---------- персонажи: проявка, падение досье, фигура ---------- */
  $$(".char").forEach((sec, k) => {
    const dir = sec.classList.contains("flip") ? -1 : 1;
    gsap.fromTo($(".dossier", sec), { y: 140, rotation: 6 * dir, opacity: 0 }, { y: 0, rotation: dir * .8, opacity: 1, ease: "power2.out", scrollTrigger: { trigger: sec, start: "top 85%", end: "top 30%", scrub: .6 } });
    gsap.from($(".piece", sec), { y: 90, scale: .6, opacity: 0, duration: .9, ease: "back.out(2)", scrollTrigger: { trigger: $(".dossier", sec), start: "top 60%", toggleActions: "play none none reverse" } });
    $$(".dev img", sec).forEach((img, i) => {
      gsap.fromTo(img,
        { filter: "sepia(1) hue-rotate(-50deg) saturate(4) brightness(.32) contrast(.7) blur(5px)", scale: 1.12 },
        { filter: "sepia(0) hue-rotate(0deg) saturate(1) brightness(1) contrast(1) blur(0px)", scale: 1, ease: "none",
          scrollTrigger: { trigger: img.parentElement, start: `top ${92 - i * 4}%`, end: "top 38%", scrub: .6 } });
    });
  });

  /* ---------- опознание ---------- */
  gsap.fromTo(".suspect", { x: 160, opacity: 0 }, { x: 0, opacity: 1, duration: 1, stagger: .18, ease: "power3.out", scrollTrigger: { trigger: ".lineup", start: "top 80%" } });
  gsap.from(".lineup", { backgroundColor: "#4c4f49", duration: .25, delay: .1, repeat: 1, yoyo: true, scrollTrigger: { trigger: ".lineup", start: "top 80%" } });

  /* ---------- VHS-обложки: 3D-наклон за курсором ---------- */
  $$("[data-tilt]").forEach(el => {
    const card = $(".vhs-in", el), glare = $(".glare", el);
    gsap.from(card, { rotationY: el === $$("[data-tilt]")[0] ? -70 : 70, opacity: 0, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 82%" } });
    if (isTouch) return;
    el.addEventListener("pointermove", e => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      gsap.to(card, { rotationY: (x - .5) * 22, rotationX: (.5 - y) * 16, duration: .4, overwrite: "auto" });
      glare.style.setProperty("--gx", x * 100 + "%");
      glare.style.setProperty("--gy", y * 100 + "%");
    });
    el.addEventListener("pointerleave", () => gsap.to(card, { rotationY: 0, rotationX: 0, duration: .8, ease: "elastic.out(1, .4)" }));
  });

  /* ---------- автофокус ---------- */
  $$(".focus").forEach(f => {
    gsap.timeline({ scrollTrigger: { trigger: f, start: "top 85%", end: "center 50%", scrub: .5 } })
      .fromTo($("img", f), { filter: "blur(12px)", scale: 1.14 }, { filter: "blur(0px)", scale: 1, duration: 1, ease: "none" }, 0)
      .fromTo($(".af", f), { scale: 1.6, opacity: .3 }, { scale: 1, opacity: 1, duration: .9, ease: "none" }, 0)
      .to($(".af", f), { "--afc": "#63e57a", duration: .1 }, .9);
  });

  /* ---------- ткацкий станок: тартан собирается из нитей ---------- */
  const loom = $(".loom"), warp = $(".warp", loom), weft = $(".weft", loom);
  const PAT = [["#7d1a24", 34], ["#170709", 10], ["#e2b23a", 4], ["#170709", 10], ["#1f4133", 26], ["#0e1a14", 6], ["#7d1a24", 34], ["#efe0b8", 3], ["#1d2a4a", 18]];
  const fill = (box, prop, total) => {
    let sum = 0, i = 0;
    while (sum < total) {
      const [c, w] = PAT[i % PAT.length];
      const t = document.createElement("i");
      t.style.background = c;
      t.style[prop] = w + "px";
      box.appendChild(t);
      sum += w; i++;
    }
    return $$("i", box);
  };
  const warpT = fill(warp, "width", 2600), weftT = fill(weft, "height", 420);
  gsap.timeline({ scrollTrigger: { trigger: loom, start: "top 92%", end: "bottom 35%", scrub: .6 } })
    .from(warpT, { scaleY: 0, transformOrigin: "50% 0%", duration: .5, stagger: { each: .006, from: "start" }, ease: "none" }, 0)
    .from(weftT, { scaleX: 0, transformOrigin: i => (i % 2 ? "100% 50%" : "0% 50%"), duration: .4, stagger: .02, ease: "none" }, .35);
  gsap.from(".swatch .ph", { clipPath: "inset(100% 0 0 0)", duration: 1.1, stagger: .15, ease: "power3.inOut", scrollTrigger: { trigger: ".tartans", start: "top 85%" } });

  /* ---------- хлопушки: горизонтальная лента ---------- */
  const track = $(".htrack"), hs = $("#films");
  const dist = () => Math.max(0, track.scrollWidth - innerWidth);
  const skewTo = gsap.quickTo(track, "skewX", { duration: .5, ease: "power3" });
  const hTween = gsap.to(track, {
    x: () => -dist(), ease: "none",
    scrollTrigger: {
      trigger: hs, start: "top top", end: () => "+=" + dist(), pin: true, scrub: .6, invalidateOnRefresh: true,
      onUpdate: s => skewTo(clamp(-7, 7, s.getVelocity() / -350))
    }
  });
  ScrollTrigger.addEventListener("scrollEnd", () => skewTo(0));
  $$(".slate").forEach(sl => {
    const stick = $(".sticks i", sl);
    gsap.set(stick, { "--open": "-15deg" });
    ScrollTrigger.create({
      trigger: sl, containerAnimation: hTween, start: "center 62%",
      onEnter: () => gsap.timeline()
        .to(stick, { "--open": "-26deg", duration: .14 })
        .to(stick, { "--open": "0deg", duration: .1, ease: "power4.in" })
        .to(sl, { y: 5, duration: .05, yoyo: true, repeat: 1 }),
      onLeaveBack: () => gsap.to(stick, { "--open": "-15deg", duration: .3 })
    });
  });

  /* ---------- проигрыватель ---------- */
  const record = $(".record");
  const spin = gsap.to(record, { rotation: 360, repeat: -1, duration: 1.8, ease: "none", paused: true });
  let armDown = false;
  ScrollTrigger.create({
    trigger: ".turntable", start: "top 70%",
    onEnter: () => gsap.to(".tonearm", { "--arm": "6deg", duration: 1.4, ease: "power2.inOut", onComplete: () => { armDown = true; spin.play(); } }),
    onLeaveBack: () => { armDown = false; spin.pause(); gsap.to(".tonearm", { "--arm": "-24deg", duration: .8 }); }
  });
  ScrollTrigger.create({
    trigger: ".music", start: "top bottom", end: "bottom top",
    onToggle: s => { if (!s.isActive) spin.pause(); else if (armDown) spin.play(); },
    onUpdate: s => {
      if (!armDown) return;
      gsap.to(spin, { timeScale: 1 + Math.min(5, Math.abs(s.getVelocity()) / 450), duration: .2, overwrite: true,
        onComplete: () => gsap.to(spin, { timeScale: 1, duration: 1.4 }) });
    }
  });

  /* ---------- финал: сценарий допечатывается, кадр затемняется ---------- */
  const typeFinal = typer(splitChars($$(".final-page .type")));
  gsap.set(".sp-fade", { opacity: 0 });
  gsap.timeline({
    scrollTrigger: { trigger: "#final", start: "top top", end: "bottom bottom", scrub: .4, onUpdate: s => typeFinal(s.progress / .66) }
  })
    .from(".final-page", { y: 60, rotation: 3, opacity: 0, duration: .12 }, 0)
    .to(".sp-fade", { opacity: 1, duration: .06 }, .7)
    .to(".final-sticky .bar", { height: "50.5vh", duration: .2, ease: "power2.in" }, .8);

  /* ---------- порядок и пересчёт ---------- */
  // пересчитываем триггеры строго в порядке документа, иначе закрепления
  // ниже по странице не учитывают отступы от закреплений выше
  const elOf = t => t.pin || t.trigger;
  ScrollTrigger.getAll()
    .sort((a, b) => elOf(a) === elOf(b) ? 0 : (elOf(a).compareDocumentPosition(elOf(b)) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
    .forEach((t, i, arr) => { t.vars.refreshPriority = arr.length - i; });
  ScrollTrigger.sort();
  ScrollTrigger.refresh();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
  addEventListener("load", () => ScrollTrigger.refresh());
  let rt;
  $$("img").forEach(img => {
    if (!img.complete) img.addEventListener("load", () => { clearTimeout(rt); rt = setTimeout(() => ScrollTrigger.refresh(), 300); }, { once: true });
  });
})();
