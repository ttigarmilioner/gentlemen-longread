/* Вариант B — поместье. Анимации лонгрида. */
{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, attrs, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };
  const motion = document.documentElement.classList.contains("motion") && window.gsap && window.ScrollTrigger;

  // ---------- подготовка разметки (нужна и без анимаций) ----------
  const word = $("h1 .word");
  word.innerHTML = [...word.textContent].map(c => `<span class="l">${c}</span>`).join("");
  $$(".say").forEach(p => { p.innerHTML = p.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(" "); });

  // циферблат карманных часов
  const ticks = $(".pocket .ticks");
  for (let i = 0; i < 60; i++) {
    const a = i * 6 * Math.PI / 180, big = i % 5 === 0, r1 = big ? 66 : 72, r2 = 78;
    el("line", { x1: 100 + r1 * Math.sin(a), y1: 146 - r1 * Math.cos(a), x2: 100 + r2 * Math.sin(a), y2: 146 - r2 * Math.cos(a), class: big ? "big" : "" }, ticks);
  }

  // кадры по кругу циферблата
  const frames = $$(".cf");
  frames.forEach((f, i) => {
    const a = (-90 + i * 360 / frames.length) * Math.PI / 180;
    f.style.left = `${50 + 40 * Math.cos(a)}%`;
    f.style.top = `${50 + 40 * Math.sin(a)}%`;
  });

  // досье второстепенных персонажей
  const btn = $(".minor .btn"), panel = $("#minor");
  btn.addEventListener("click", () => {
    const open = !panel.classList.contains("open");
    panel.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", open);
    btn.textContent = open ? "Закрыть досье" : "Открыть досье";
    if (open && motion) gsap.fromTo(".minor-card", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .6, stagger: .1, ease: "power2.out", delay: .15 });
  });

  // панель меняет высоту страницы — пересчитываем позиции анимаций, когда она раскрылась
  panel.addEventListener("transitionend", e => { if (e.target === panel && motion) ScrollTrigger.refresh(); });

  if (!motion) {
    document.documentElement.classList.remove("motion");
  } else {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    const mm = gsap.matchMedia();

    /* ===== подвал под поместьем: сводчатый коридор и стальная дверь ===== */
    const W = $(".vworld"), cx = 800, vy = 520, S = [1, .72, .52, .38, .28, .21];
    const geo = s => ({ w: 820 * s, floor: vy + 520 * s, spring: vy - 120 * s, ry: 380 * s, crown: vy - 500 * s });
    const mix = (a, b, t) => "#" + [0, 2, 4].map(i => Math.round(parseInt(a.substr(i + 1, 2), 16) * (1 - t) + parseInt(b.substr(i + 1, 2), 16) * t).toString(16).padStart(2, "0")).join("");
    S.forEach((s, k) => {
      const g = geo(s), t = k / (S.length - 1);
      el("path", { d: `M${cx - g.w} ${g.floor}V${g.spring}A${g.w} ${g.ry} 0 0 1 ${cx + g.w} ${g.spring}V${g.floor}Z`, fill: mix("#2c1913", "#120a08", t), stroke: mix("#5a3424", "#22140f", t), "stroke-width": 16 * s }, W);
      // кирпичная кладка: ряды по своду
      for (let r = 1; r < 6; r++) {
        const yy = g.spring + (g.floor - g.spring) * r / 6;
        el("path", { d: `M${cx - g.w + 10 * s} ${yy}H${cx - g.w * .86}M${cx + g.w * .86} ${yy}H${cx + g.w - 10 * s}`, stroke: "rgba(0,0,0,.35)", "stroke-width": 2 * s }, W);
      }
    });
    const g0 = geo(1), g5 = geo(S[5]);
    el("path", { d: `M${cx - g0.w} ${g0.floor}L${cx + g0.w} ${g0.floor}L${cx + g5.w} ${g5.floor}L${cx - g5.w} ${g5.floor}Z`, fill: "#0f0907" }, W);
    for (let t = -4; t <= 4; t++) el("path", { d: `M${cx + t * 205} ${g0.floor}L${cx + t * 205 * S[5]} ${g5.floor}`, stroke: "rgba(240,229,204,.06)", "stroke-width": 2 }, W);
    S.forEach(s => { const g = geo(s); el("path", { d: `M${cx - g.w} ${g.floor}H${cx + g.w}`, stroke: "rgba(240,229,204,.05)", "stroke-width": 2 * s }, W); });
    // в глубине — комната фермы: фиолетовые лампы над пустыми лотками, за дубовой дверью
    const dw = g5.w * .72, dTop = g5.spring - 30 * S[5], wy = (dTop + g5.floor) / 2, dH = g5.floor - dTop;
    const defs = $(".vault defs");
    const clip = el("clipPath", { id: "doorClip" }, defs);
    el("rect", { x: cx - dw, y: dTop, width: 2 * dw, height: dH }, clip);
    const room = el("g", { "clip-path": "url(#doorClip)" }, W);
    el("rect", { x: cx - dw, y: dTop, width: 2 * dw, height: dH, fill: "url(#roomBg)" }, room);
    // ряды ламп и лотков уходят вглубь к точке схода
    const vx = cx, vyy = dTop + dH * .42;
    for (let k = 0; k < 5; k++) {
      const z = 1 - k * .19, half = dw * .95 * z;
      const ly = vyy - (vyy - dTop - 8) * z, ty = vyy + (g5.floor - vyy - 6) * z;
      for (const side of [-1, 1]) {
        const x0 = vx + side * half * .12, x1 = vx + side * half;
        el("path", { d: `M${x0} ${ty}L${x1} ${ty}L${x1} ${ty - 16 * z}L${x0} ${ty - 16 * z}Z`, fill: "#12061c", stroke: "#4a2268", "stroke-width": 1 }, room);
        el("path", { d: `M${x0} ${ly}H${x1}`, stroke: "#f0c8ff", "stroke-width": 7 * z + 1.5, "stroke-linecap": "round", class: "glamp" }, room);
        el("path", { d: `M${(x0 + x1) / 2} ${dTop}V${ly}`, stroke: "#2a1238", "stroke-width": 1.2 }, room);
      }
    }
    el("rect", { x: cx - dw, y: dTop, width: 2 * dw, height: dH, fill: "url(#roomGlow)" }, room);
    el("rect", { x: cx - dw - 8, y: dTop - 8, width: 2 * dw + 16, height: 8, fill: "#151110" }, W);
    [cx - dw - 8, cx + dw].forEach(x => el("rect", { x, y: dTop - 8, width: 8, height: dH + 8, fill: "#151110" }, W));
    // фиолетовый свет, который выливается в коридор
    const spill = el("g", { class: "spill" }, W);
    el("ellipse", { cx, cy: g5.floor + 60, rx: 760, ry: 260, fill: "url(#spillFloor)" }, spill);
    el("circle", { cx, cy: wy, r: 900, fill: "url(#spillAir)" }, spill);
    // дубовая дверь с коваными полосами
    const leaf = el("g", { class: "leaf" }, W);
    el("rect", { x: cx - dw, y: dTop, width: 2 * dw, height: dH, fill: "#3a2416", stroke: "#0b0706", "stroke-width": 4 }, leaf);
    for (let i = 1; i < 6; i++) el("path", { d: `M${cx - dw + i * dw / 3} ${dTop}V${g5.floor}`, stroke: "rgba(0,0,0,.45)", "stroke-width": 2 }, leaf);
    [dTop + dH * .2, g5.floor - dH * .2].forEach(yy => el("rect", { x: cx - dw, y: yy - 5, width: 2 * dw, height: 10, fill: "#1c1714" }, leaf));
    el("circle", { cx: cx + dw * .72, cy: wy, r: 9, fill: "none", stroke: "#cfa84e", "stroke-width": 3 }, leaf);
    const glamps = $$(".glamp", W);
    // лампы под сводом: каждая со своим пятном света
    const bulbs = S.slice(0, 5).map(s => {
      const g = geo(s), by = g.crown + 80 * s, b = el("g", { class: "bulb" }, W);
      el("ellipse", { cx, cy: g.floor - 20 * s, rx: 380 * s, ry: 80 * s, fill: "url(#floorPool)" }, b);
      el("circle", { cx, cy: by, r: 320 * s, fill: "url(#pool)" }, b);
      el("path", { d: `M${cx} ${g.crown}V${by - 12 * s}`, stroke: "#2a201a", "stroke-width": 3 * s }, W);
      el("circle", { cx, cy: by, r: 11 * s, fill: "#ffe6bd" }, b);
      return b;
    });
    gsap.set(bulbs, { opacity: 0 });

    /* ===== створки-приглашение ===== */
    const left = $(".door.l"), right = left.cloneNode(true);
    right.className = "door r";
    right.setAttribute("aria-hidden", "true");
    left.after(right);
    gsap.set(left, { clipPath: "inset(0 50% 0 0)" });
    gsap.set(right, { clipPath: "inset(0 0 0 50%)" });

    const lines = $$(".crest .ln"), arrows = $$(".arr");
    lines.concat(arrows).forEach(p => { const l = p.getTotalLength(); gsap.set(p, { strokeDasharray: l, strokeDashoffset: l }); });

    gsap.timeline({ defaults: { ease: "power3.out" } })
      .from(".frame .t, .frame .b", { scaleX: 0, duration: 1.1, ease: "power2.inOut" }, 0)
      .from(".frame .l, .frame .r", { scaleY: 0, duration: 1.1, ease: "power2.inOut" }, .1)
      .to(lines, { strokeDashoffset: 0, duration: 1.3, stagger: .15, ease: "power1.inOut" }, .3)
      .from(".estate .credit", { opacity: 0, letterSpacing: "1em", duration: .9 }, .9)
      .from("h1 .the", { opacity: 0, y: 10, duration: .6 }, 1.1)
      .from("h1 .l", { yPercent: 60, opacity: 0, filter: "blur(8px)", stagger: .05, duration: .8 }, 1.15)
      .from(".rule", { scaleX: 0, duration: .8 }, 1.8)
      .from(".estate .sub", { opacity: 0, y: 12, duration: .7 }, 1.9)
      .from(".guests h2", { opacity: 0, duration: .5 }, 2.1)
      .from(".guests li", { opacity: 0, x: -14, stagger: .06, duration: .45 }, 2.2)
      .from(".guests .dots", { scaleX: 0, stagger: .06, duration: .5 }, 2.25)
      .from(".note span", { opacity: 0, duration: .5 }, 2.9)
      .to(arrows, { strokeDashoffset: 0, duration: .7 }, 3);

    gsap.to(".crest .steam", { y: -3, opacity: .55, duration: 1.6, ease: "sine.inOut", repeat: -1, yoyo: true, stagger: .4, delay: 2.4 });

    // скролл: створки расходятся, в коридоре загораются лампы, дверь в конце открывается — и всё заливает фиолетовым
    gsap.set(".descend", { opacity: 0, y: 20 });
    gsap.set(spill, { opacity: 0 });
    gsap.set(glamps, { opacity: .25 });
    const tl = gsap.timeline({ scrollTrigger: { trigger: "#estate", start: "top top", end: "+=150%", pin: true, scrub: .7 } })
      .to(".door.l .face, .door.r .face", { scale: .96, duration: .1, ease: "none" }, 0)
      .to(left, { xPercent: -54, rotationY: 14, transformPerspective: 1600, transformOrigin: "0% 50%", duration: .45, ease: "power2.in" }, .08)
      .to(right, { xPercent: 54, rotationY: -14, transformPerspective: 1600, transformOrigin: "100% 50%", duration: .45, ease: "power2.in" }, .08)
      .fromTo(W, { scale: 1.3, svgOrigin: "800 520" }, { scale: 1, svgOrigin: "800 520", duration: .45, ease: "none" }, .12)
      .to(leaf, { scaleX: .06, skewY: -8, svgOrigin: `${cx - dw} ${wy}`, duration: .14, ease: "power2.in" }, .58)
      .to(glamps, { opacity: 1, duration: .1, stagger: .008, ease: "none" }, .64)
      .to(spill, { opacity: 1, duration: .16, ease: "power1.in" }, .66)
      .to(bulbs, { opacity: .35, duration: .14 }, .7)
      .to(W, { scale: 2.3, svgOrigin: `${cx} ${wy}`, duration: .3, ease: "power1.inOut" }, .7)
      .to(".descend", { opacity: 1, y: 0, duration: .12 }, .82)
      .to({}, { duration: .06 });
    bulbs.forEach((b, i) => {
      tl.to(b, { keyframes: [{ opacity: .9, duration: .01 }, { opacity: .15, duration: .015 }, { opacity: 1, duration: .01 }, { opacity: .45, duration: .01 }, { opacity: 1, duration: .02 }] }, .2 + i * .06);
    });

    /* ===== экран 2: дерринджер под лампой ===== */
    gsap.timeline({ scrollTrigger: { trigger: ".gun", start: "top 85%", end: "center 45%", scrub: .6 } })
      .fromTo(".gun img", { filter: "brightness(.2) sepia(.4)" }, { filter: "brightness(1) sepia(0)", duration: .7, ease: "none" }, 0)
      .to(".lamp-light", { opacity: 1, duration: .5, ease: "none" }, .2)
      .from(".gun figcaption", { opacity: 0, x: -20, duration: .3 }, .6);
    gsap.from(".text p", { opacity: 0, y: 30, stagger: .15, duration: .9, ease: "power2.out", scrollTrigger: { trigger: ".intro .text", start: "top 85%" } });
    gsap.from(".menu-card", { opacity: 0, y: 40, rotation: -2, duration: 1, ease: "power2.out", scrollTrigger: { trigger: ".menu-card", start: "top 88%" } });

    /* ===== общие приёмы: слова золотятся при чтении, абзацы проявляются ===== */
    $$(".say").forEach(p => {
      const ws = $$(".w", p), to = getComputedStyle(p).color;
      gsap.fromTo(ws, { color: "#6f5a4d" }, { color: to, ease: "none", stagger: .1, scrollTrigger: { trigger: p, start: "top 85%", end: "bottom 50%", scrub: .5 } });
    });
    gsap.set(".rv", { opacity: 0, y: 26 });
    ScrollTrigger.batch(".rv", { start: "top 90%", once: true, onEnter: b => gsap.to(b, { opacity: 1, y: 0, duration: .9, stagger: .12, ease: "power2.out" }) });

    /* ===== главы: бархатная крышка поднимается, на карточку ложится сургуч ===== */
    $$(".chapter").forEach(ch => {
      const lid = $(".inv-lid", ch), seal = $(".seal", ch), card = $(".inv-in", ch);
      gsap.timeline({ scrollTrigger: { trigger: ch, start: "top 65%" } })
        .from(card, { y: 50, opacity: 0, duration: .8, ease: "power2.out" })
        .to(lid, { rotationX: -115, duration: 1.1, ease: "power2.inOut" }, .4)
        .to(lid, { opacity: 0, duration: .35 }, 1.15)
        .from($("h2", ch), { opacity: 0, y: 16, duration: .7, ease: "power2.out" }, 1)
        .from(seal, { scale: 1.9, opacity: 0, rotation: -28, duration: .45, ease: "back.out(2)" }, 1.45)
        .to(card, { y: 4, duration: .07, yoyo: true, repeat: 1, ease: "power1.inOut" }, 1.72);
    });

    /* ===== глава I: рассадка гостей переставляется по рассказу Флетчера ===== */
    const pcs = $$(".pc");
    const st = gsap.timeline({ scrollTrigger: { trigger: "#seating", start: "top top", end: "+=170%", pin: true, scrub: .6, invalidateOnRefresh: true } })
      .to({}, { duration: .15 })
      .to(".sh-1", { opacity: 0, y: -14, duration: .1 }, .18)
      .fromTo(".sh-2", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .1 }, .24);
    pcs.forEach((c, i) => {
      const f = pcs[+c.dataset.f];
      st.to(c, { x: () => f.offsetLeft - c.offsetLeft, y: () => f.offsetTop - c.offsetTop, duration: .45, ease: "power2.inOut" }, .26 + i * .012)
        .to(c, { rotation: i % 2 ? 3 : -3, duration: .2, yoyo: true, repeat: 1, ease: "sine.inOut" }, .3 + i * .012);
    });
    st.to(".pc .no i:first-child", { opacity: 0, duration: .06 }, .74)
      .to(".pc .no i + i", { opacity: 1, duration: .06 }, .76)
      .to(".seat-key .k1", { opacity: 0, duration: .06 }, .74)
      .to(".seat-key .k2", { opacity: 1, duration: .06 }, .76)
      .to({}, { duration: .1 });

    /* ===== письмо: Рэймонд вычёркивает выдумки Флетчера ===== */
    $$(".strike").forEach((s, i) => {
      const tlS = gsap.timeline({ scrollTrigger: { trigger: s, start: "top 75%" } });
      tlS.fromTo(s, { "--sx": 0 }, { "--sx": 1, duration: .6, ease: "power2.inOut", delay: i * .2 });
    });
    $$(".sp-fix .hand").forEach(h => gsap.from(h, { clipPath: "inset(0 100% 0 0)", duration: .9, ease: "power1.inOut", scrollTrigger: { trigger: h, start: "top 75%" }, delay: .5 }));

    /* ===== кольцо: золотая стрелка обходит циферблат и возвращается к началу ===== */
    gsap.set(".d-arc", { strokeDashoffset: 100 });
    gsap.set(frames.slice(1), { opacity: .22, filter: "grayscale(1)" });
    gsap.set(".done", { opacity: 0, y: 10 });
    gsap.set(".cap.r", { opacity: 0 });
    const ct = gsap.timeline({ scrollTrigger: { trigger: "#ring", start: "top top", end: "+=180%", pin: true, scrub: .6 } })
      .to(".d-arc", { strokeDashoffset: 0, duration: .85, ease: "none" }, 0);
    frames.slice(1).forEach((f, i) => ct.to(f, { opacity: 1, filter: "grayscale(0)", duration: .04 }, (i + 1) / frames.length * .85));
    ct.to(".cap.r", { opacity: 1, duration: .06 }, .84)
      .to(".cf.start", { scale: 1.12, duration: .06, yoyo: true, repeat: 1 }, .86)
      .to(".done", { opacity: 1, y: 0, duration: .08 }, .9)
      .to({}, { duration: .05 });

    /* ===== глава II: кухня как сцена, реплики идут титрами над ней ===== */
    const sts = $$(".st"), seg = .7 / sts.length;
    const ot = gsap.timeline({ scrollTrigger: { trigger: "#subs", start: "top top", end: "+=260%", pin: true, scrub: .6 } })
      .to(".stage-frame .curtain", { scaleX: 0, duration: .18, ease: "power2.inOut" }, 0);
    // кто говорит — тот крупнее и в свете; второй отступает в тень
    const spk = $$(".spk");
    gsap.set(spk, { scale: .84, opacity: .45, filter: "grayscale(.7) brightness(.7)" });
    sts.forEach((s, i) => {
      const t0 = .2 + i * seg;
      ot.fromTo(s, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .04 }, t0);
      spk.forEach(p => {
        const on = p.dataset.who === s.dataset.who;
        ot.to(p, on ? { scale: 1.18, opacity: 1, filter: "grayscale(0) brightness(1)", duration: .05 } : { scale: .84, opacity: .45, filter: "grayscale(.7) brightness(.7)", duration: .05 }, t0);
      });
      if (i < sts.length - 1) ot.to(s, { opacity: 0, y: -12, duration: .04 }, t0 + seg - .04);
    });
    ot.to({}, { duration: .1 });

    /* ===== протокол и карманные часы: секундная стрелка идёт по таймкодам ===== */
    const lis = $$(".transcript li"), hs = $(".hand-s"), hm = $(".hand-m");
    gsap.set(hs, { rotation: 0, svgOrigin: "100 146" });
    gsap.set(hm, { rotation: -60, svgOrigin: "100 146" });
    gsap.set(lis, { opacity: .18 });
    mm.add("(min-width: 861px)", () => {
      const wt = gsap.timeline({ scrollTrigger: { trigger: "#tap", start: "top top", end: "+=200%", pin: true, scrub: .6 } });
      lis.forEach((li, i) => {
        wt.to(hs, { rotation: +li.dataset.s * 6, duration: .12, ease: "power1.inOut" }, i * .15)
          .to(li, { opacity: 1, duration: .05 }, i * .15 + .08);
      });
      wt.to(hm, { rotation: -54, duration: .9, ease: "none" }, 0).to({}, { duration: .1 });
    });
    mm.add("(max-width: 860px)", () => {
      lis.forEach(li => {
        gsap.to(li, { opacity: 1, duration: .4, scrollTrigger: { trigger: li, start: "top 75%", toggleActions: "play none none reverse" } });
        ScrollTrigger.create({ trigger: li, start: "top 75%", onEnter: () => gsap.to(hs, { rotation: +li.dataset.s * 6, duration: .5, svgOrigin: "100 146" }) });
      });
    });

    /* ===== словарь: визитные карточки уходят с подноса одна за другой ===== */
    const vcs = $$(".vcard"), cur = $(".count .cur");
    vcs.forEach((c, i) => gsap.set(c, { zIndex: vcs.length - i, rotation: [-2, 3, -4, 2, -3, 1][i], y: i * 3 }));
    const kt = gsap.timeline({ scrollTrigger: { trigger: "#slang", start: "top top", end: "+=240%", pin: true, scrub: .6,
      onUpdate: self => { cur.textContent = Math.min(vcs.length, 1 + Math.floor(Math.max(0, self.progress - .06) / .16)); } } });
    vcs.slice(0, -1).forEach((c, i) => {
      kt.to(c, { xPercent: i % 2 ? -125 : 125, y: -40, rotation: i % 2 ? -16 : 16, opacity: 0, duration: .12, ease: "power2.in" }, .1 + i * .16);
    });
    kt.to({}, { duration: .1 });

    /* ===== сначала чай, потом пистолет ===== */
    gsap.set(".tea-cap.one", { opacity: 1 });
    gsap.timeline({ scrollTrigger: { trigger: "#tea", start: "top top", end: "+=130%", pin: true, scrub: .6 } })
      .fromTo(".tea-frame img", { scale: 2.1, transformOrigin: "36% 74%" }, { scale: 1, duration: .7, ease: "power2.inOut" }, .1)
      .to(".tea-cap.one", { opacity: 0, duration: .08 }, .4)
      .to(".tea-cap.two", { opacity: 1, duration: .08 }, .7)
      .to({}, { duration: .2 });

    /* ===== портреты: над картиной включается подсветка ===== */
    $$(".port").forEach(p => {
      const g = $(".gallery", p);
      gsap.timeline({ scrollTrigger: { trigger: g, start: "top 85%", end: "center 50%", scrub: .6 } })
        .fromTo($$(".oil img", g), { filter: "brightness(.18) saturate(.4)" }, { filter: "brightness(1) saturate(1)", duration: 1, stagger: .08, ease: "none" }, 0)
        .from($(".glow", g), { opacity: 0, duration: .6, ease: "none" }, .3);
      gsap.from($(".plaque", p), { opacity: 0, y: 40, duration: 1, ease: "power2.out", scrollTrigger: { trigger: p, start: "top 70%" } });
      const n = $(".pnote", p);
      if (n) gsap.from(n, { opacity: 0, rotation: 20, duration: .6, ease: "back.out(2)", scrollTrigger: { trigger: n, start: "top 80%" }, delay: .8 });
    });
    gsap.from(".cameo", { opacity: 0, y: 30, scale: .9, duration: .7, stagger: .12, ease: "power2.out", scrollTrigger: { trigger: ".cameos", start: "top 85%" } });

    /* ===== глава IV ===== */
    $$(".book").forEach((b, i) => gsap.fromTo($(".cover", b), { rotationY: i ? -62 : 62, transformPerspective: 900 },
      { rotationY: 0, ease: "power1.out", scrollTrigger: { trigger: b, start: "top 95%", end: "center 70%", scrub: .6 } }));
    $$(".theatre").forEach(t => gsap.to($$(".curtain", t), { scaleX: 0, ease: "power2.inOut", scrollTrigger: { trigger: t, start: "top 80%", end: "center 50%", scrub: .6 } }));
    gsap.from(".sw", { rotation: 0, y: 30, ease: "power2.out", stagger: .04, scrollTrigger: { trigger: ".fan", start: "top 85%", end: "bottom 60%", scrub: .6 } });
    gsap.from(".swatch", { opacity: 0, y: 40, duration: .8, stagger: .12, ease: "power2.out", scrollTrigger: { trigger: ".tartans", start: "top 85%" } });

    // галерея приглашений едет вбок; последнее — с печатью
    const track = $(".track"), dist = () => Math.max(0, track.scrollWidth - innerWidth);
    const ht = gsap.to(track, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: "#films", start: "top top", end: () => "+=" + dist(), pin: true, scrub: .6, invalidateOnRefresh: true } });
    gsap.from(".icard.now .seal", { scale: 2, opacity: 0, rotation: -30, duration: .45, ease: "back.out(2)", scrollTrigger: { trigger: ".icard.now", containerAnimation: ht, start: "center 88%", toggleActions: "play none none reverse" } });
    gsap.from(".icard", { rotation: (i) => (i % 2 ? 2 : -2), ease: "none", scrollTrigger: { trigger: "#films", start: "top top", end: () => "+=" + dist(), scrub: true } });

    /* ===== глава V ===== */
    gsap.from(".gramophone .horn, .gramophone .horn-in", { scale: .85, transformOrigin: "0% 100%", opacity: 0, duration: 1, ease: "back.out(1.6)", scrollTrigger: { trigger: ".gramophone", start: "top 80%" } });
    gsap.from(".gramophone .arm", { rotation: -25, svgOrigin: "196 158", duration: .8, ease: "power2.out", delay: .4, scrollTrigger: { trigger: ".gramophone", start: "top 80%" } });
    gsap.from(".programme li", { opacity: 0, x: -16, duration: .5, stagger: .07, ease: "power2.out", scrollTrigger: { trigger: ".programme", start: "top 80%" } });

    /* ===== финал: последние реплики печатаются, как в сценарии ===== */
    const fls = $$(".fin-page .fl");
    const ft = gsap.timeline({ scrollTrigger: { trigger: "#final", start: "top top", end: "+=140%", pin: true, scrub: .6 } })
      .from(".fin-page .sp-head", { opacity: 0, duration: .05 }, 0);
    fls.forEach((f, i) => {
      ft.from($(".sp-char", f), { opacity: 0, duration: .03 }, .05 + i * .12)
        .fromTo($(".sp-line", f), { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: .1, ease: "steps(24)" }, .07 + i * .12);
    });
    ft.to({}, { duration: .12 });

    // цифры: под ними проводится маркер, счётчики добегают до значения
    $$("mark.num").forEach(m => gsap.to(m, { backgroundSize: "100% .42em", duration: .9, ease: "power2.inOut", scrollTrigger: { trigger: m, start: "top 82%" } }));
    $$(".facts .cnt").forEach(n => {
      const to = +n.dataset.to, from = +(n.dataset.from || 0), o = { v: from };
      n.textContent = from;
      gsap.to(o, { v: to, duration: 1.6, ease: "power2.out", onUpdate: () => { n.textContent = Math.round(o.v); }, scrollTrigger: { trigger: ".facts", start: "top 85%" } });
    });

    gsap.from(".logo", { opacity: 0, y: 30, duration: 1, ease: "power2.out", scrollTrigger: { trigger: ".footer", start: "top 90%" } });

    if (document.fonts) document.fonts.ready.then(() => ScrollTrigger.refresh());
    addEventListener("load", () => ScrollTrigger.refresh());
  }
}
