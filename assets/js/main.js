/* =========================================================
   JAVI | Your Style Vault
   Motion: GSAP (ScrollTrigger, SplitText, Flip) + Lenis
   ========================================================= */
(function () {
  "use strict";

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const WA = window.JAVI_WHATSAPP || "919036288679";
  const waLink = (msg) => "https://wa.me/" + WA + "?text=" + encodeURIComponent(msg);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.scrollTo(0, 0);

  renderCatalogue();

  if (!window.gsap) {
    document.body.classList.remove("is-loading");
    const l = $(".loader");
    if (l) l.style.display = "none";
    return;
  }

  gsap.registerPlugin(ScrollTrigger, SplitText, Flip);
  ScrollTrigger.config({ ignoreMobileResize: true });

  /* ---------------------------------------------------------
     Smooth scroll
     --------------------------------------------------------- */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 1, touchMultiplier: 1.4 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }

  /* ---------------------------------------------------------
     Catalogue
     --------------------------------------------------------- */
  function renderCatalogue() {
    const grid = $("#grid");
    if (!grid) return;
    const items = window.JAVI_CATALOGUE || [];
    grid.innerHTML = items
      .map((p) => {
        const label = p.cat === "saree" ? "Saree" : "Jewellery";
        const price = p.price ? p.price : "Ask for price";
        const href = waLink("Hi JAVI, I am interested in the " + p.name + " (" + p.code + "). Please share the price and availability.");
        return (
          '<a class="card" data-cat="' + p.cat + '" href="' + href + '" target="_blank" rel="noopener" data-cursor="Enquire">' +
            '<div class="card__media">' +
              '<img src="' + p.img + '" alt="' + p.name + '" loading="lazy">' +
              '<span class="card__tag">' + label + "</span>" +
              '<span class="card__enquire">Enquire on WhatsApp</span>' +
            "</div>" +
            '<div class="card__info">' +
              '<div><h3 class="card__name">' + p.name + '</h3><p class="card__meta">' + p.type + " &middot; " + p.code + "</p></div>" +
              '<span class="card__price">' + price + "</span>" +
            "</div>" +
          "</a>"
        );
      })
      .join("");
    layoutOffsets();
  }

  // staggered editorial grid: push the middle column down, based on visible cards only
  function layoutOffsets() {
    const cols = window.innerWidth <= 1100 ? 2 : 3;
    $$(".card:not(.is-hidden)").forEach((c, i) => {
      c.classList.toggle("is-offset", cols === 3 ? i % 3 === 1 : i % 2 === 1);
    });
  }

  /* ---------------------------------------------------------
     Collection filter (Flip)
     --------------------------------------------------------- */
  let currentFilter = "all";
  function applyFilter(f) {
    if (f === currentFilter) return;
    currentFilter = f;
    $$(".filter").forEach((b) => {
      const on = b.dataset.filter === f;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
    const cards = $$(".card");
    const state = Flip.getState(cards);
    cards.forEach((c) => c.classList.toggle("is-hidden", !(f === "all" || c.dataset.cat === f)));
    layoutOffsets();
    Flip.from(state, {
      duration: reduce ? 0 : 0.9,
      ease: "expo.inOut",
      absolute: true,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.8, delay: 0.35, ease: "expo.out" }),
      onLeave: (els) => gsap.to(els, { opacity: 0, y: -20, duration: 0.4 }),
      onComplete: () => ScrollTrigger.refresh(),
    });
  }
  $$(".filter").forEach((b) => b.addEventListener("click", () => applyFilter(b.dataset.filter)));
  window.addEventListener("resize", debounce(layoutOffsets, 150));

  /* ---------------------------------------------------------
     Menu (mobile)
     --------------------------------------------------------- */
  const burger = $(".nav__burger");
  const menu = $(".menu");
  const menuTl = gsap.timeline({ paused: true })
    .set(menu, { visibility: "visible" })
    .fromTo(menu, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, ease: "expo.inOut" })
    .fromTo(".menu__links span", { yPercent: 110 }, { yPercent: 0, duration: 0.9, stagger: 0.07, ease: "expo.out" }, "-=0.35")
    .fromTo(".menu__foot", { opacity: 0, y: 20 }, { opacity: 0.75, y: 0, duration: 0.6 }, "-=0.6");

  function openMenu() {
    document.body.classList.add("menu-open");
    burger.setAttribute("aria-expanded", "true");
    menu.setAttribute("aria-hidden", "false");
    if (lenis) lenis.stop();
    menuTl.timeScale(1).play();
  }
  function closeMenu() {
    if (!document.body.classList.contains("menu-open")) return;
    document.body.classList.remove("menu-open");
    burger.setAttribute("aria-expanded", "false");
    menu.setAttribute("aria-hidden", "true");
    if (lenis) lenis.start();
    menuTl.timeScale(1.6).reverse();
  }
  burger.addEventListener("click", () => (document.body.classList.contains("menu-open") ? closeMenu() : openMenu()));
  window.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });

  /* ---------------------------------------------------------
     Anchor links
     --------------------------------------------------------- */
  $$("[data-scroll]").forEach((a) =>
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (!id || id.charAt(0) !== "#") return;
      const target = id === "#top" ? 0 : $(id);
      if (target === null) return;
      e.preventDefault();
      closeMenu();
      if (a.dataset.filterLink) applyFilter(a.dataset.filterLink);
      if (lenis) lenis.scrollTo(target, { duration: 1.8, easing: (t) => 1 - Math.pow(1 - t, 4) });
      else if (target === 0) window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      else target.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    })
  );

  /* ---------------------------------------------------------
     Nav state, dark sections, floating button
     --------------------------------------------------------- */
  const nav = $(".nav");
  ScrollTrigger.create({
    start: 0,
    end: "max",
    refreshPriority: -1,
    onUpdate: (self) => {
      const y = self.scroll();
      nav.classList.toggle("is-scrolled", y > 40);
      if (document.body.classList.contains("menu-open")) return;
      if (self.direction === 1 && y > 400) nav.classList.add("is-hidden");
      else if (self.direction === -1) nav.classList.remove("is-hidden");
    },
  });
  $$('[data-theme="dark"], .stitch').forEach((sec) =>
    ScrollTrigger.create({
      trigger: sec,
      start: "top top+=40",
      end: "bottom top+=40",
      refreshPriority: -1,
      onToggle: (s) => nav.classList.toggle("is-dark", s.isActive),
    })
  );
  ScrollTrigger.create({
    trigger: ".marquee",
    start: "top bottom",
    refreshPriority: -1,
    onEnter: () => $(".float-wa").classList.add("is-visible"),
    onLeaveBack: () => $(".float-wa").classList.remove("is-visible"),
  });

  // keep the floating button out of the way of the footer
  ScrollTrigger.create({
    trigger: ".footer",
    start: "top 75%",
    refreshPriority: -1,
    onEnter: () => $(".float-wa").classList.add("is-away"),
    onLeaveBack: () => $(".float-wa").classList.remove("is-away"),
  });

  // copy the site link
  const copyBtn = $("[data-copy]");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const url = window.location.href.split("#")[0];
      try {
        await navigator.clipboard.writeText(url);
        copyBtn.textContent = "Link copied";
      } catch (err) {
        copyBtn.textContent = url;
      }
      setTimeout(() => (copyBtn.textContent = "Copy link"), 2200);
    });
  }

  /* ---------------------------------------------------------
     Reduced motion: keep everything readable and stop here
     --------------------------------------------------------- */
  if (reduce) {
    gsap.set(".loader", { display: "none" });
    document.body.classList.remove("is-loading");
    setupSteps(false);
    return;
  }

  /* ---------------------------------------------------------
     Cursor + magnetic buttons
     --------------------------------------------------------- */
  if (finePointer) {
    const cursor = $(".cursor");
    const label = $(".cursor__label");
    const cx = gsap.quickTo(cursor, "x", { duration: 0.45, ease: "power3" });
    const cy = gsap.quickTo(cursor, "y", { duration: 0.45, ease: "power3" });
    window.addEventListener("pointermove", (e) => {
      cx(e.clientX);
      cy(e.clientY);
      cursor.classList.add("is-visible");
    });
    document.documentElement.addEventListener("pointerleave", () => cursor.classList.remove("is-visible"));
    document.addEventListener("pointerover", (e) => {
      const t = e.target.closest("[data-cursor]");
      const l = e.target.closest("a, button");
      if (t) {
        label.textContent = t.dataset.cursor || "View";
        cursor.classList.add("is-hover");
        cursor.classList.remove("is-link");
      } else {
        cursor.classList.remove("is-hover");
        cursor.classList.toggle("is-link", !!l);
      }
    });

    $$(".magnetic").forEach((el) => {
      const inner = el.querySelector("span");
      const xTo = gsap.quickTo(el, "x", { duration: 0.8, ease: "elastic.out(1, 0.4)" });
      const yTo = gsap.quickTo(el, "y", { duration: 0.8, ease: "elastic.out(1, 0.4)" });
      const ixTo = inner ? gsap.quickTo(inner, "x", { duration: 0.8, ease: "elastic.out(1, 0.4)" }) : null;
      const iyTo = inner ? gsap.quickTo(inner, "y", { duration: 0.8, ease: "elastic.out(1, 0.4)" }) : null;
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        xTo(dx * 0.22); yTo(dy * 0.3);
        if (ixTo) { ixTo(dx * 0.1); iyTo(dy * 0.14); }
      });
      el.addEventListener("pointerleave", () => {
        xTo(0); yTo(0);
        if (ixTo) { ixTo(0); iyTo(0); }
      });
    });
  }

  /* ---------------------------------------------------------
     Loader
     --------------------------------------------------------- */
  const counter = $(".loader__count");
  function trackProgress() {
    const imgs = $$("img[data-preload]");
    const total = imgs.length + 1;
    let done = 0;
    const state = { p: 0 };
    return new Promise((resolve) => {
      const tick = () => {
        done++;
        gsap.to(state, {
          p: done / total,
          duration: 0.7,
          ease: "power2.out",
          overwrite: true,
          onUpdate: () => (counter.textContent = String(Math.round(state.p * 100)).padStart(3, "0")),
          onComplete: () => { if (done >= total) resolve(); },
        });
      };
      imgs.forEach((img) => {
        if (img.complete) tick();
        else {
          img.addEventListener("load", tick, { once: true });
          img.addEventListener("error", tick, { once: true });
        }
      });
      (document.fonts ? document.fonts.ready : Promise.resolve()).then(tick);
    });
  }

  $$(".loader__lotus path").forEach((p) => {
    const len = p.getTotalLength();
    gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
  });
  gsap.timeline()
    .to(".loader__lotus path", { strokeDashoffset: 0, duration: 1.6, stagger: 0.09, ease: "power2.inOut" }, 0)
    .from(".loader__word span", { yPercent: 110, duration: 1.2, stagger: 0.07, ease: "expo.out" }, 0.35)
    .from(".loader__tag", { opacity: 0, y: 10, duration: 0.9 }, 0.8);

  Promise.race([Promise.all([trackProgress(), wait(1900)]), wait(7000)]).then(() => {
    counter.textContent = "100";
    initSplits();
    gsap.timeline()
      .to(".loader__center", { yPercent: -40, opacity: 0, duration: 0.8, ease: "power3.in" })
      .to(".loader__foot", { opacity: 0, duration: 0.4 }, "<")
      .to(".loader__panel--front", { yPercent: -100, duration: 1.15, ease: "expo.inOut" }, "-=0.15")
      .to(".loader__panel--back", { yPercent: -100, duration: 1.15, ease: "expo.inOut" }, "-=1")
      .add(heroIntro(), "-=0.75")
      .set(".loader", { display: "none" });
  });

  /* ---------------------------------------------------------
     Text splitting (after fonts are ready)
     --------------------------------------------------------- */
  let heroSplits = {};
  function initSplits() {
    heroSplits.l = SplitText.create(".hero__word--l", { type: "chars", mask: "lines" });
    heroSplits.r = SplitText.create(".hero__word--r", { type: "chars", mask: "lines" });
    heroSplits.cap = SplitText.create(".hero__caption-text", { type: "lines", mask: "lines" });
    gsap.set(heroSplits.cap.lines, { yPercent: 110 });

    $$("[data-split]").forEach((el) => {
      SplitText.create(el, {
        type: "lines",
        mask: "lines",
        linesClass: "split-line",
        autoSplit: true,
        onSplit: (self) =>
          gsap.from(self.lines, {
            yPercent: 105,
            duration: 1.3,
            stagger: 0.1,
            ease: "expo.out",
            scrollTrigger: { trigger: el, start: "top 86%", once: true, refreshPriority: -1 },
          }),
      });
    });

    const quote = $("[data-words]");
    if (quote) {
      SplitText.create(quote, {
        type: "words",
        autoSplit: true,
        onSplit: (self) =>
          gsap.fromTo(self.words, { opacity: 0.14 }, {
            opacity: 1,
            stagger: 0.1,
            ease: "none",
            scrollTrigger: { trigger: quote, start: "top 78%", end: "bottom 42%", scrub: true, refreshPriority: -1 },
          }),
      });
    }
  }

  /* ---------------------------------------------------------
     Hero: arch window opens into a full drape
     --------------------------------------------------------- */
  const heroMedia = $(".hero__media");
  const heroImg = $(".hero__media img");

  function archGeom() {
    const W = window.innerWidth, H = window.innerHeight;
    let w, top, bottom;
    if (H < 520 && W > H) { w = 0.22; top = 16; bottom = 6; }          // phone held sideways
    else if (W < 900) { w = 0.62; top = 38; bottom = W <= 420 ? 25 : 17; } // phones and portrait tablets
    else if (W <= 1200) { w = 0.25; top = 18; bottom = 16; }            // small laptops, landscape tablets
    else { w = 0.25; top = 18; bottom = 10; }                           // desktop
    const side = Math.round(((1 - w) / 2) * 1000) / 10;
    return { side, top, bottom, r: Math.round((W * w) / 2) };
  }
  const archClip = () => { const a = archGeom(); return "inset(" + a.top + "% " + a.side + "% " + a.bottom + "% " + a.side + "% round " + a.r + "px " + a.r + "px 0px 0px)"; };
  const closedClip = () => { const a = archGeom(); return "inset(" + (100 - a.bottom) + "% " + a.side + "% " + a.bottom + "% " + a.side + "% round " + a.r + "px " + a.r + "px 0px 0px)"; };
  const fullClip = "inset(0% 0% 0% 0% round 0px 0px 0px 0px)";

  function heroIntro() {
    const fade = [".hero__eyebrow", ".hero__bottom", ".hero__scroll"];
    return gsap.timeline({
      onComplete: () => {
        document.body.classList.remove("is-loading");
        heroScroll();
        initScrollScenes();
        if (lenis) lenis.start();
        ScrollTrigger.refresh();
      },
    })
      .fromTo(heroMedia, { clipPath: closedClip() }, { clipPath: archClip(), duration: 1.7, ease: "expo.inOut" }, 0)
      .fromTo(heroImg, { scale: 1.55 }, { scale: 1.18, duration: 2.4, ease: "expo.out" }, 0)
      .fromTo([heroSplits.l.chars, heroSplits.r.chars], { yPercent: 115 }, { yPercent: 0, duration: 1.5, stagger: 0.035, ease: "expo.out" }, 0.55)
      .fromTo(".hero__float", { opacity: 0, y: 80 }, { opacity: 1, y: 0, duration: 1.5, stagger: 0.14, ease: "expo.out" }, 0.85)
      .fromTo(fade, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1.1, stagger: 0.08, ease: "power3.out" }, 1.15)
      .fromTo(nav, { autoAlpha: 0, y: -20 }, { autoAlpha: 1, y: 0, duration: 1.1, ease: "power3.out" }, 1.15);
  }

  function heroScroll() {
    gsap.timeline({
      scrollTrigger: { trigger: ".hero", start: "top top", end: "+=170%", pin: true, scrub: 1, invalidateOnRefresh: true },
    })
      .fromTo(heroMedia, { clipPath: archClip }, { clipPath: fullClip, duration: 1, ease: "power2.inOut", immediateRender: false }, 0)
      .fromTo(heroImg, { scale: 1.18 }, { scale: 1, duration: 1.3, ease: "none", immediateRender: false }, 0)
      .to(".hero__word--l", { xPercent: -35, opacity: 0, duration: 0.7, ease: "power2.in" }, 0)
      .to(".hero__word--r", { xPercent: 35, opacity: 0, duration: 0.7, ease: "power2.in" }, 0)
      .to(".hero__float--l", { yPercent: -70, opacity: 0, duration: 0.6 }, 0)
      .to(".hero__float--r", { yPercent: -110, opacity: 0, duration: 0.6 }, 0)
      .to([".hero__eyebrow", ".hero__bottom", ".hero__scroll"], { opacity: 0, y: -30, duration: 0.35 }, 0)
      .to(".hero__veil", { opacity: 1, duration: 0.5 }, 0.6)
      .to(heroSplits.cap.lines, { yPercent: 0, stagger: 0.1, duration: 0.5, ease: "power3.out" }, 0.85)
      .to({}, { duration: 0.35 });

    // floating images drift with the pointer
    if (finePointer) {
      const fl = $(".hero__float--l"), fr = $(".hero__float--r");
      const lx = gsap.quickTo(fl, "x", { duration: 1.2, ease: "power3" }), ly = gsap.quickTo(fl, "y", { duration: 1.2, ease: "power3" });
      const rx = gsap.quickTo(fr, "x", { duration: 1.2, ease: "power3" }), ry = gsap.quickTo(fr, "y", { duration: 1.2, ease: "power3" });
      $(".hero").addEventListener("pointermove", (e) => {
        const nx = e.clientX / window.innerWidth - 0.5, ny = e.clientY / window.innerHeight - 0.5;
        lx(nx * -26); ly(ny * -20); rx(nx * 34); ry(ny * 26);
      });
    }
  }

  /* ---------------------------------------------------------
     Everything below the hero
     --------------------------------------------------------- */
  function initScrollScenes() {
    // simple fade ups
    $$("[data-reveal]").forEach((el) =>
      gsap.from(el, { y: 40, opacity: 0, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } })
    );

    // marquee, speeds up with scroll velocity
    const mInner = $(".marquee__inner");
    let groupW = $(".marquee__group").offsetWidth;
    window.addEventListener("resize", debounce(() => (groupW = $(".marquee__group").offsetWidth), 150));
    const badgeSpin = gsap.to(".badge svg", { rotation: 360, duration: 20, repeat: -1, ease: "none" });
    let mx = 0, speed = 1, dir = 1;
    gsap.ticker.add((t, dt) => {
      const v = lenis ? lenis.velocity : 0;
      if (v > 0.5) dir = 1; else if (v < -0.5) dir = -1;
      const target = 1 + Math.min(Math.abs(v) * 0.12, 7);
      speed += (target - speed) * 0.08;
      mx -= speed * dt * 0.06 * dir;
      if (mx <= -groupW) mx += groupW;
      if (mx > 0) mx -= groupW;
      gsap.set(mInner, { x: mx });
      badgeSpin.timeScale(speed * dir);
    });

    const mm = gsap.matchMedia();

    // The Vault: horizontal gallery on desktop
    mm.add("(min-width: 901px)", () => {
      const track = $(".vault__track");
      const dist = () => track.scrollWidth - window.innerWidth;
      const h = gsap.to(track, {
        x: () => -dist(),
        ease: "none",
        scrollTrigger: { trigger: ".vault__pin", start: "top top", end: () => "+=" + dist(), pin: true, scrub: 1, invalidateOnRefresh: true },
      });
      $$(".panel__img img").forEach((img) =>
        gsap.fromTo(img, { xPercent: -9 }, {
          xPercent: 9,
          ease: "none",
          scrollTrigger: { trigger: img.parentElement, containerAnimation: h, start: "left right", end: "right left", scrub: true },
        })
      );
      $$(".panel__body").forEach((b) =>
        gsap.from(b.children, {
          y: 50, opacity: 0, stagger: 0.08, duration: 1.1, ease: "expo.out",
          scrollTrigger: { trigger: b, containerAnimation: h, start: "left 85%", once: true },
        })
      );
    });
    mm.add("(max-width: 900px)", () => {
      $$(".panel__img").forEach((p) =>
        gsap.fromTo(p, { clipPath: "inset(100% 0% 0% 0%)" }, {
          clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "expo.inOut",
          scrollTrigger: { trigger: p, start: "top 85%", once: true },
        })
      );
    });

    // Chapter: slow background drift
    gsap.fromTo(".chapter__bg", { yPercent: -8 }, {
      yPercent: 8, ease: "none",
      scrollTrigger: { trigger: ".chapter", start: "top bottom", end: "bottom top", scrub: true },
    });
    gsap.from(".chapter__meta i", { scaleX: 0, transformOrigin: "left", duration: 1.4, ease: "expo.inOut", scrollTrigger: { trigger: ".chapter", start: "top 60%", once: true } });

    // Collection cards
    ScrollTrigger.batch(".card", {
      start: "top 92%",
      once: true,
      onEnter: (els) => gsap.fromTo(els, { y: 70, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, stagger: 0.1, ease: "expo.out", clearProps: "transform,opacity" }),
    });
    gsap.set(".card", { opacity: 0 });

    // Blouse stitching steps
    setupSteps(true);
    gsap.fromTo(".steps__thread", { clipPath: "inset(0% 0% 100% 0%)" }, {
      clipPath: "inset(0% 0% 0% 0%)", ease: "none",
      scrollTrigger: { trigger: ".steps", start: "top 65%", end: "bottom 65%", scrub: true },
    });
    gsap.from(".promises li", { y: 30, opacity: 0, stagger: 0.1, duration: 1, ease: "expo.out", scrollTrigger: { trigger: ".promises", start: "top 90%", once: true } });

    // Visit: framed photo opens to full bleed
    mm.add({ desktop: "(min-width: 901px)", mobile: "(max-width: 900px)" }, (ctx) => {
      const from = ctx.conditions.desktop ? "inset(14% 18% 14% 18% round 24px)" : "inset(6% 5% 6% 5% round 16px)";
      gsap.fromTo(".visit__frame", { clipPath: from }, {
        clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none",
        scrollTrigger: { trigger: ".visit", start: "top 80%", end: "top top", scrub: 1 },
      });
    });
    gsap.fromTo(".visit__frame img", { scale: 1.25 }, {
      scale: 1, ease: "none",
      scrollTrigger: { trigger: ".visit", start: "top bottom", end: "bottom bottom", scrub: true },
    });

    // Instagram rows move in opposite directions
    gsap.fromTo(".gram__row--a", { xPercent: 0 }, { xPercent: -22, ease: "none", scrollTrigger: { trigger: ".gram", start: "top bottom", end: "bottom top", scrub: true } });
    gsap.fromTo(".gram__row--b", { xPercent: -16 }, { xPercent: 4, ease: "none", scrollTrigger: { trigger: ".gram", start: "top bottom", end: "bottom top", scrub: true } });

    // Footer
    gsap.from(".footer__grid-lines i", {
      scaleY: 0, duration: 1.8, stagger: 0.1, ease: "expo.inOut",
      scrollTrigger: { trigger: ".footer", start: "top 85%", once: true },
    });
    gsap.from(".emblem", {
      scale: 0.6, opacity: 0, rotation: -40, duration: 1.6, ease: "expo.out",
      scrollTrigger: { trigger: ".footer__cta", start: "top 85%", once: true },
    });
    gsap.from(".footer__cta-row > *", {
      y: 30, opacity: 0, duration: 1.1, stagger: 0.1, ease: "expo.out",
      scrollTrigger: { trigger: ".footer__cta-row", start: "top 92%", once: true },
    });
    gsap.from(".fcol", {
      y: 40, opacity: 0, duration: 1.2, stagger: 0.08, ease: "expo.out",
      scrollTrigger: { trigger: ".footer__cols", start: "top 90%", once: true },
    });
    gsap.from(".footer__utility > *", {
      y: 30, opacity: 0, duration: 1.1, stagger: 0.08, ease: "expo.out",
      scrollTrigger: { trigger: ".footer__utility", start: "top 92%", once: true },
    });
    gsap.from(".footer__mark span", {
      yPercent: 100, duration: 1.5, stagger: 0.08, ease: "expo.out",
      scrollTrigger: { trigger: ".footer__mark", start: "top 98%", once: true },
    });
    // emblem keeps turning, faster while scrolling
    const emblemSpin = gsap.to(".emblem__ring", { rotation: 360, duration: 26, repeat: -1, ease: "none" });
    gsap.ticker.add(() => emblemSpin.timeScale(speed * dir));
    // warm light follows the pointer inside the footer
    if (finePointer) {
      const card = $(".footer__card");
      const gx = gsap.quickTo(".footer__glow", "x", { duration: 1.4, ease: "power3" });
      const gy = gsap.quickTo(".footer__glow", "y", { duration: 1.4, ease: "power3" });
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        gx((e.clientX - r.left - r.width / 2) * 0.35);
        gy((e.clientY - r.top) * 0.25);
      });
      card.addEventListener("pointerleave", () => { gx(0); gy(0); });
    }
  }

  /* ---------------------------------------------------------
     Stitching steps: image stack follows the active step
     --------------------------------------------------------- */
  function setupSteps(animate) {
    const imgs = $$(".stitch__img");
    const steps = $$(".step");
    const count = $(".stitch__count b");
    let active = -1;
    gsap.set(imgs, { clipPath: (j) => (j === 0 ? "inset(0% 0% 0% 0%)" : "inset(100% 0% 0% 0%)") });
    function setStep(i) {
      if (i === active) return;
      active = i;
      steps.forEach((s, j) => s.classList.toggle("is-active", j === i));
      count.textContent = String(i + 1).padStart(2, "0");
      imgs.forEach((im, j) => {
        gsap.to(im, { clipPath: j <= i ? "inset(0% 0% 0% 0%)" : "inset(100% 0% 0% 0%)", duration: animate ? 1.2 : 0, ease: "expo.inOut", overwrite: true });
        if (animate) gsap.to(im.querySelector("img"), { scale: j === i ? 1 : 1.12, duration: 1.6, ease: "expo.out", overwrite: true });
      });
    }
    setStep(0);
    steps.forEach((s, i) =>
      ScrollTrigger.create({ trigger: s, start: "top 62%", end: "bottom 62%", onToggle: (self) => self.isActive && setStep(i) })
    );
  }

  function debounce(fn, ms) {
    let t;
    return function () { clearTimeout(t); t = setTimeout(fn, ms); };
  }
})();
