/* PAXAL Marbles & Granites */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var touchy = matchMedia("(pointer: coarse)").matches || innerWidth < 760;
  var WA = "919000000000"; /* placeholder number: swap for the showroom's WhatsApp */
  var PX = window.PX = { touchy: touchy, reduce: reduce };
  $("#yr").textContent = new Date().getFullYear();

  var PX_IMG = "https://images.pexels.com/photos/";
  var px = function (id, w) { return PX_IMG + id + "/pexels-photo-" + id + ".jpeg?auto=compress&cs=tinysrgb&w=" + (w || 1600); };

  var STONES = PX.STONES = [
    { k: "statuario", name: "Statuario", fam: "Marble", desc: "Bright white with bold grey veining. The classic for floors and feature walls.", spec: [["Finish", "Polished, honed"], ["Best for", "Flooring, walls, vanities"], ["Look", "White, grey veins"], ["Care", "Seal yearly"]] },
    { k: "black-galaxy", name: "Black Galaxy", fam: "Granite", desc: "Deep black granite flecked with gold, tough enough for the busiest kitchen.", spec: [["Finish", "Polished, leather"], ["Best for", "Kitchen counters, steps"], ["Look", "Black, gold flecks"], ["Care", "Very low"]] },
    { k: "kashmir-white", name: "Kashmir White", fam: "Granite", desc: "Soft white granite with grey and garnet specks. Light, calm and hard-wearing.", spec: [["Finish", "Polished, honed"], ["Best for", "Counters, flooring"], ["Look", "White, grey specks"], ["Care", "Low"]] },
    { k: "calacatta-quartz", name: "Calacatta Quartz", fam: "Quartz", desc: "Engineered quartz with soft, wide veins. Stain resistant and easy to live with.", spec: [["Finish", "Polished"], ["Best for", "Kitchen islands, counters"], ["Look", "White, soft veins"], ["Care", "No sealing"]] },
    { k: "portoro", name: "Nero Portoro", fam: "Marble", desc: "Black marble with golden veins. A statement for a wall, a vanity or a table top.", spec: [["Finish", "Polished"], ["Best for", "Feature walls, vanities"], ["Look", "Black, gold veins"], ["Care", "Seal yearly"]] },
    { k: "tan-brown", name: "Tan Brown", fam: "Granite", desc: "A warm brown and black granite that hides crumbs and daily wear.", spec: [["Finish", "Polished, leather"], ["Best for", "Kitchen counters"], ["Look", "Brown, black grains"], ["Care", "Very low"]] },
    { k: "verde", name: "Verde Guatemala", fam: "Marble", desc: "Deep green marble with white veins. Rich in a bathroom or a staircase.", spec: [["Finish", "Polished"], ["Best for", "Bathrooms, accents"], ["Look", "Green, white veins"], ["Care", "Seal yearly"]] },
    { k: "honey-onyx", name: "Honey Onyx", fam: "Onyx", desc: "Banded amber stone that glows when it is backlit. For bars, panels and lighting.", spec: [["Finish", "Polished"], ["Best for", "Backlit panels, bars"], ["Look", "Amber, banded"], ["Care", "Handle with care"]] }
  ];

  if (!window.gsap) { document.body.classList.remove("is-loading"); return; }
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  PX.ST = ScrollTrigger;

  /* ---------- smooth scroll (desktop) ---------- */
  var lenis = null;
  if (!reduce && !touchy && window.Lenis) {
    lenis = new Lenis({ lerp: .1, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  PX.lenis = lenis;

  /* ---------- menu jumps: fade, cut, fade ---------- */
  var veil = $("#veil"), jumping = false;
  function jump(target) {
    if (jumping) return; jumping = true; veil.classList.add("is-on");
    setTimeout(function () {
      var y = target === 0 ? 0 : target.getBoundingClientRect().top + (lenis ? lenis.scroll : scrollY) - 60;
      if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else scrollTo({ top: y, behavior: "instant" });
      ScrollTrigger.update();
      requestAnimationFrame(function () { requestAnimationFrame(function () { veil.classList.remove("is-on"); jumping = false; }); });
    }, reduce ? 0 : 260);
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
    var id = a.getAttribute("href"); if (id.length < 2) return;
    e.preventDefault(); closeMenu();
    if (id === "#top") { jump(0); return; }
    var t = $(id); if (t) jump(t);
  });

  /* ---------- nav ---------- */
  var nav = $("#nav"), prog = $("#nav-prog"), solid = null;
  function onScroll() {
    var y = lenis ? lenis.scroll : scrollY, s = y > 40;
    if (s !== solid) { solid = s; nav.classList.toggle("is-solid", s); }
    var max = document.documentElement.scrollHeight - innerHeight;
    prog.style.transform = "scaleX(" + (max > 0 ? y / max : 0).toFixed(4) + ")";
  }
  if (lenis) lenis.on("scroll", onScroll);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  var burger = $("#burger"), mnav = $("#mnav");
  function closeMenu() { mnav.hidden = true; burger.setAttribute("aria-expanded", "false"); nav.classList.remove("is-menu"); }
  burger.addEventListener("click", function () { var o = mnav.hidden; mnav.hidden = !o; burger.setAttribute("aria-expanded", String(o)); nav.classList.toggle("is-menu", o); });

  /* ---------- loader ---------- */
  var loader = $("#loader"), lN = $("#loader-n"), lBar = $("#loader-bar"), word = $("#loader-word");
  word.innerHTML = word.textContent.split("").map(function (c) { return "<span>" + c + "</span>"; }).join("");
  var L = { p: 0 }, ready = false;
  PX.onReady = function () { ready = true; };
  var tl = gsap.timeline({ onComplete: openSite });
  tl.from("#loader-word span", { yPercent: 110, opacity: 0, duration: .9, stagger: .07, ease: "power4.out" })
    .to(L, { p: .85, duration: 1.4, ease: "power1.inOut", onUpdate: paintL }, 0)
    .add(function () { if (!ready) { tl.pause(); var w = setInterval(function () { if (ready) { clearInterval(w); tl.resume(); } }, 60); setTimeout(function () { ready = true; }, 3500); } })
    .to(L, { p: 1, duration: .4, ease: "power1.out", onUpdate: paintL })
    .to(".loader__in", { opacity: 0, duration: .4 }, "+=.1")
    .to(".loader__half--t", { yPercent: -100, duration: 1, ease: "power4.inOut" }, "<.1")
    .to(".loader__half--b", { yPercent: 100, duration: 1, ease: "power4.inOut" }, "<");
  function paintL() { lN.textContent = String(Math.round(L.p * 100)).padStart(2, "0"); lBar.style.transform = "scaleX(" + L.p.toFixed(3) + ")"; }
  if (reduce) tl.progress(1);
  function openSite() {
    loader.classList.add("is-gone"); document.body.classList.remove("is-loading");
    if (lenis) lenis.start();
    gsap.fromTo(".hero__t .ln > span", { yPercent: 105 }, { yPercent: 0, duration: 1.3, stagger: .12, ease: "power4.out" });
    gsap.fromTo(".hero .kicker,.hero__sub,.hero__cta,.hero__hint,.hero__side", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1, stagger: .08, delay: .35, ease: "power3.out" });
    if (PX.heroIntro) PX.heroIntro();
    ScrollTrigger.refresh();
  }

  /* ---------- hero copy drifts on scroll ---------- */
  gsap.to(".hero__copy", { y: -120, opacity: 0, ease: "none", scrollTrigger: { trigger: ".hero", start: "30% top", end: "bottom top", scrub: true } });

  /* ---------- marquee ---------- */
  var mq = $("#mq"), span = mq.firstElementChild; mq.appendChild(span.cloneNode(true)); mq.appendChild(span.cloneNode(true));
  var mx = 0, mw = span.offsetWidth; addEventListener("resize", function () { mw = span.offsetWidth; });
  gsap.ticker.add(function (t, dt) { var v = lenis ? Math.abs(lenis.velocity) : 0; mx -= (0.5 + Math.min(v, 30) * .25) * dt / 16; if (mx <= -mw) mx += mw; mq.style.transform = "translate3d(" + mx + "px,0,0)"; });

  /* ---------- headings: split into letters, rise ---------- */
  $$(".h2").forEach(function (h) {
    if (h.dataset.split === "1") return; h.dataset.split = "1";
    var html = "";
    Array.prototype.forEach.call(h.childNodes, function (n) {
      if (n.nodeType === 3) {
        html += n.nodeValue.split("").map(function (c) { return c === " " ? "<span class='sp'>&nbsp;</span>" : "<span class='ch'><span>" + c + "</span></span>"; }).join("");
      } else if (n.nodeType === 1) {
        if (n.tagName === "BR") { html += "<br>"; }
        else {
          var inner = (n.textContent || "").split("").map(function (c) { return c === " " ? "<span class='sp'>&nbsp;</span>" : "<span class='ch'><span>" + c + "</span></span>"; }).join("");
          html += "<" + n.tagName.toLowerCase() + ">" + inner + "</" + n.tagName.toLowerCase() + ">";
        }
      }
    });
    h.innerHTML = html;
    gsap.from(h.querySelectorAll(".ch > span"), {
      yPercent: 115, opacity: 0, duration: 1.1, ease: "power4.out", stagger: .025,
      scrollTrigger: { trigger: h, start: "top 88%", once: true }
    });
  });
  ScrollTrigger.batch(".rv", { start: "top 90%", once: true, onEnter: function (els) { gsap.fromTo(els, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 1, stagger: .1, ease: "power3.out" }); } });

  /* ---------- break-the-stone game: custom hammer cursor + info card ---------- */
  var breakSt = $(".break__stage"), bCursor = $("#break-cursor"), bCard = $("#break-card");
  var STONE_SPECS = {
    "statuario":        { hard: "3 / 10 Mohs", density: "2.7 g/cc", origin: "Carrara, Italy", porosity: "Low" },
    "black-galaxy":     { hard: "6.5 / 10 Mohs", density: "2.8 g/cc", origin: "Andhra Pradesh", porosity: "Very low" },
    "calacatta-quartz": { hard: "7 / 10 Mohs", density: "2.4 g/cc", origin: "Engineered", porosity: "None" },
    "honey-onyx":       { hard: "7 / 10 Mohs", density: "2.5 g/cc", origin: "Pakistan / Iran", porosity: "Medium" }
  };
  PX.STONE_SPECS = STONE_SPECS;
  function showBreakCard(k) {
    var s = STONES.filter(function (x) { return x.k === k; })[0]; if (!s) return;
    var sp = STONE_SPECS[k] || { hard: "—", density: "—", origin: "—", porosity: "—" };
    $("#bc-fam").textContent = s.fam;
    $("#bc-name").textContent = s.name;
    $("#bc-dl").innerHTML = "<div><dt>Hardness</dt><dd>" + sp.hard + "</dd></div><div><dt>Density</dt><dd>" + sp.density + "</dd></div><div><dt>Origin</dt><dd>" + sp.origin + "</dd></div><div><dt>Porosity</dt><dd>" + sp.porosity + "</dd></div>";
    bCard.classList.add("is-on");
    clearTimeout(bCard._t); bCard._t = setTimeout(function () { bCard.classList.remove("is-on"); }, 4200);
  }
  PX.breakHit = showBreakCard;
  if (breakSt && !touchy) {
    breakSt.addEventListener("pointermove", function (e) {
      bCursor.style.left = e.clientX + "px"; bCursor.style.top = e.clientY + "px";
      bCursor.classList.add("is-on");
    });
    breakSt.addEventListener("pointerleave", function () { bCursor.classList.remove("is-on"); });
    breakSt.addEventListener("pointerdown", function () {
      bCursor.classList.add("is-hit"); setTimeout(function () { bCursor.classList.remove("is-hit"); }, 260);
    });
  }
  gsap.from(".break__head > *", { y: 30, opacity: 0, duration: 1, stagger: .12, ease: "power3.out", scrollTrigger: { trigger: ".break", start: "top 85%", once: true } });
  gsap.from(".break__stage", { opacity: 0, duration: 1.2, ease: "power3.out", scrollTrigger: { trigger: ".break", start: "top 85%", once: true } });

  /* ---------- collection ---------- */
  var sph = $("#spheres"), cur = -1;
  STONES.forEach(function (s, i) {
    var li = document.createElement("li"); li.dataset.fam = s.fam;
    li.innerHTML = '<button type="button" aria-label="' + s.name + " " + s.fam.toLowerCase() + '"><span class="ball" style="--tx:url(tex/' + s.k + '-s.jpg)"></span><b>' + s.name + "</b><small>" + s.fam + "</small></button>";
    li.firstChild.addEventListener("click", function () { setStone(i); });
    sph.appendChild(li);
  });
  var balls = $$("li", sph);
  function setStone(i) {
    if (i === cur) return; cur = i;
    var s = STONES[i];
    balls.forEach(function (b, k) { b.classList.toggle("is-on", k === i); });
    $("#viewer-lbl").textContent = String(i + 1).padStart(2, "0") + " / 08 · " + s.fam;
    var spec = $("#spec");
    gsap.to(spec, { opacity: 0, y: 10, duration: .2, onComplete: function () {
      $("#spec-fam").textContent = s.fam; $("#spec-name").textContent = s.name; $("#spec-desc").textContent = s.desc;
      $("#spec-dl").innerHTML = s.spec.map(function (r) { return "<div><dt>" + r[0] + "</dt><dd>" + r[1] + "</dd></div>"; }).join("");
      gsap.to(spec, { opacity: 1, y: 0, duration: .45, ease: "power3.out" });
    } });
    var sel = $("#f-stone"); if (sel) sel.value = s.fam === "Onyx" ? "Onyx" : s.fam;
    if (PX.viewerSet) PX.viewerSet(s.k);
    if (PX.specStone) PX.specStone(s.k);
  }
  PX.setStone = setStone;
  setStone(0);
  $$("#coll-filters button").forEach(function (b) {
    b.addEventListener("click", function () {
      var f = b.dataset.f, wasOn = b.getAttribute("aria-selected") === "true";
      $$("#coll-filters button").forEach(function (x) { x.setAttribute("aria-selected", "false"); });
      if (wasOn) { // click again to clear filter
        balls.forEach(function (li) { li.classList.remove("is-dim"); });
        return;
      }
      b.setAttribute("aria-selected", "true");
      var first = -1;
      balls.forEach(function (li, k) { var on = li.dataset.fam === f; li.classList.toggle("is-dim", !on); if (on && first < 0) first = k; });
      if (first >= 0 && balls[cur].classList.contains("is-dim")) setStone(first);
    });
  });
  gsap.from(".spheres li", { y: 60, opacity: 0, duration: 1, stagger: .06, ease: "power3.out", scrollTrigger: { trigger: ".spheres", start: "top 92%", once: true } });

  /* ---------- viewer: cursor-follow light ---------- */
  if (!touchy) {
    var vs = $("#viewer-stage"), vl = $("#viewer-light");
    vs.addEventListener("pointermove", function (e) {
      var r = vs.getBoundingClientRect();
      vl.style.setProperty("--x", ((e.clientX - r.left) / r.width * 100).toFixed(1) + "%");
      vl.style.setProperty("--y", ((e.clientY - r.top) / r.height * 100).toFixed(1) + "%");
      vl.style.opacity = "1";
    });
    vs.addEventListener("pointerleave", function () { vl.style.opacity = "0"; });
  }

  /* ---------- applications: horizontal track with real interior photos ---------- */
  var APPS = [
    ["Kitchen countertops", "Granite and quartz that take heat, knives and spills, with clean cut-outs for the sink and hob.", "black-galaxy", px("11282200", 1600)],
    ["Flooring",            "Large-format marble and granite floors, laid flat, polished in place and finished edge to edge.", "statuario",    px("29917956", 1600)],
    ["Bathrooms & vanities","Vanity tops, shower walls and floors in stone that handles water every day.",                     "verde",        px("6587859",  1600)],
    ["Staircases",          "Treads and risers cut to the step, with bullnose or chamfered edges.",                            "kashmir-white",px("13821521", 1600)],
    ["Wall cladding",       "Feature walls, TV walls and facades in book-matched slabs.",                                      "portoro",      px("6957081",  1600)],
    ["Sink installation",   "Undermount and top-mount sinks fitted into the counter we install.",                              "tan-brown",    px("3214064",  1600)]
  ];
  var track = $("#apps-track");
  track.innerHTML = APPS.map(function (a, i) {
    return '<article class="app">' +
      '<img class="app__ph" loading="lazy" decoding="async" alt="" src="' + a[3] + '">' +
      '<div class="app__tex" style="background-image:url(tex/' + a[2] + '.jpg)"></div>' +
      '<div class="app__shade"></div>' +
      '<p class="app__n mono">0' + (i + 1) + ' / 06</p>' +
      '<h3>' + a[0] + '</h3>' +
      '<p class="app__p">' + a[1] + '</p>' +
      '</article>';
  }).join("");
  var mm = gsap.matchMedia();
  mm.add("(min-width: 900px)", function () {
    var dist = function () { return Math.max(0, track.scrollWidth - innerWidth + 80); };
    gsap.to(track, { x: function () { return -dist(); }, ease: "none", scrollTrigger: { trigger: ".apps__pin", start: "top top", end: function () { return "+=" + dist(); }, pin: ".apps__pin", scrub: .8, invalidateOnRefresh: true, onUpdate: function (st) { $("#apps-bar").style.transform = "scaleX(" + st.progress.toFixed(3) + ")"; } } });
    $$(".app__ph").forEach(function (im) {
      gsap.fromTo(im, { scale: 1.12, xPercent: -4 }, { scale: 1, xPercent: 4, ease: "none", scrollTrigger: { trigger: ".apps__pin", start: "top top", end: function () { return "+=" + dist(); }, scrub: true } });
    });
  });
  mm.add("(max-width: 899px)", function () {
    $$(".app").forEach(function (a) { gsap.from(a, { y: 50, opacity: 0, duration: .9, ease: "power3.out", scrollTrigger: { trigger: a, start: "top 90%", once: true } }); });
  });

  /* ---------- interiors reel: clip-path reveals, parallax, hover tilt ---------- */
  $$("#int-reel .int__fig").forEach(function (fig, i) {
    var img = fig.querySelector("img");
    gsap.fromTo(fig, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "power3.out", scrollTrigger: { trigger: fig, start: "top 85%", once: true } });
    gsap.fromTo(img, { yPercent: -10 }, { yPercent: 10, ease: "none", scrollTrigger: { trigger: fig, start: "top bottom", end: "bottom top", scrub: true } });
    gsap.from(fig.querySelector("figcaption"), { y: 20, opacity: 0, duration: 1, delay: .3, ease: "power3.out", scrollTrigger: { trigger: fig, start: "top 85%", once: true } });
    if (!touchy) {
      fig.addEventListener("pointermove", function (e) {
        var r = fig.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        fig.style.setProperty("--rry", (x * 6).toFixed(2) + "deg");
        fig.style.setProperty("--rrx", (-y * 6).toFixed(2) + "deg");
      });
      fig.addEventListener("pointerleave", function () { fig.style.removeProperty("--rry"); fig.style.removeProperty("--rrx"); });
    }
  });

  /* ---------- yard strip: idle drift + hover-to-pause ---------- */
  var yard = $("#yard-strip");
  if (yard) {
    gsap.from("#yard-strip .yard__card", { x: 50, opacity: 0, duration: .9, stagger: .07, ease: "power3.out", scrollTrigger: { trigger: ".yard", start: "top 85%", once: true } });
    var yx = 0, ym = yard.scrollWidth, paused = false;
    yard.addEventListener("pointerenter", function () { paused = true; });
    yard.addEventListener("pointerleave", function () { paused = false; });
    gsap.ticker.add(function (t, dt) {
      if (paused || !yard.isConnected) return;
      var rect = yard.getBoundingClientRect(); if (rect.top > innerHeight || rect.bottom < 0) return;
      yx -= 3.2 * dt / 16; var half = ym / 2; if (yx <= -half) yx += half;
      yard.style.transform = "translate3d(" + yx + "px,0,0)";
    });
    // double the cards so the loop is seamless
    Array.prototype.forEach.call(yard.children, function (c) { var cl = c.cloneNode(true); cl.setAttribute("aria-hidden", "true"); cl.setAttribute("tabindex", "-1"); yard.appendChild(cl); });
  }

  /* ---------- parallax pull-quote band ---------- */
  gsap.fromTo("#pan-media img", { yPercent: -18, scale: 1.15 }, { yPercent: 18, scale: 1.15, ease: "none", scrollTrigger: { trigger: ".pan", start: "top bottom", end: "bottom top", scrub: true } });
  gsap.from(".pan__q", { yPercent: 40, opacity: 0, duration: 1.2, ease: "power3.out", scrollTrigger: { trigger: ".pan", start: "top 70%", once: true } });

  /* ---------- finishes ---------- */
  var slab = $("#fin-slab");
  $$("#fin-tabs button").forEach(function (b) {
    b.addEventListener("click", function () {
      $$("#fin-tabs button").forEach(function (x) { x.setAttribute("aria-selected", String(x === b)); });
      slab.dataset.fin = b.dataset.fin; $("#fin-name").textContent = b.querySelector("b").textContent;
      slab.classList.remove("is-sweep"); void slab.offsetWidth; slab.classList.add("is-sweep");
    });
  });
  if (!touchy) {
    var fs = $(".fin__stage");
    fs.addEventListener("pointermove", function (e) { var r = fs.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; slab.style.setProperty("--rx", (-y * 14).toFixed(2) + "deg"); slab.style.setProperty("--ry", (x * 18).toFixed(2) + "deg"); slab.style.setProperty("--gx", ((x + .5) * 100).toFixed(1) + "%"); slab.style.setProperty("--gy", ((y + .5) * 100).toFixed(1) + "%"); });
    fs.addEventListener("pointerleave", function () { slab.style.removeProperty("--rx"); slab.style.removeProperty("--ry"); });
  }
  /* finishes: click the slab to spin it */
  slab.addEventListener("click", function () {
    if (slab.classList.contains("is-flip")) return;
    slab.classList.add("is-flip"); setTimeout(function () { slab.classList.remove("is-flip"); }, 1400);
  });
  gsap.fromTo(slab, { rotateX: 40, y: 80, opacity: 0 }, { rotateX: 0, y: 0, opacity: 1, duration: 1.4, ease: "power3.out", scrollTrigger: { trigger: ".fin__stage", start: "top 85%", once: true } });

  /* ---------- process ---------- */
  gsap.fromTo("#proc-line", { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: ".proc__list", start: "top 80%", end: "bottom 50%", scrub: .6 } });
  $$("#proc-list li").forEach(function (li, i) {
    gsap.from(li, { y: 40, opacity: 0, duration: 1, delay: i * .08, ease: "power3.out", scrollTrigger: { trigger: ".proc__list", start: "top 82%", once: true } });
  });

  /* ---------- reviews ---------- */
  var qs = $$("#quotes .quote"), bars = $$("#rev-bars button"), qi = 0, qt = null;
  function showQ(n) {
    qi = (n + qs.length) % qs.length;
    qs.forEach(function (q, i) { q.classList.toggle("is-on", i === qi); });
    bars.forEach(function (b, i) { var f = b.firstChild; gsap.killTweensOf(f); gsap.set(f, { scaleX: i < qi ? 1 : 0 }); });
    var stoneK = qs[qi].getAttribute("data-stone");
    if (stoneK && PX.revStone) PX.revStone(stoneK);
    qt = gsap.fromTo(bars[qi].firstChild, { scaleX: 0 }, { scaleX: 1, duration: 5.5, ease: "none", onComplete: function () { showQ(qi + 1); } });
  }
  bars.forEach(function (b, i) { b.addEventListener("click", function () { showQ(i); }); });
  ScrollTrigger.create({ trigger: ".rev", start: "top 80%", once: true, onEnter: function () { showQ(0); } });

  /* ---------- footer ---------- */
  gsap.fromTo(".foot__big", { backgroundPosition: "0% 30%" }, { backgroundPosition: "100% 70%", ease: "none", scrollTrigger: { trigger: ".foot", start: "top bottom", end: "bottom bottom", scrub: true } });
  gsap.from(".foot__big", { yPercent: 40, opacity: 0, duration: 1.4, ease: "power3.out", scrollTrigger: { trigger: ".foot", start: "top 90%", once: true } });

  /* ---------- device orientation tilt (mobile hero) ---------- */
  if (touchy && window.DeviceOrientationEvent) {
    var hero3d = $("#hero-3d"); if (hero3d) {
      addEventListener("deviceorientation", function (e) {
        if (e.gamma == null || e.beta == null) return;
        var g = Math.max(-25, Math.min(25, e.gamma)) / 25, b = Math.max(-25, Math.min(25, e.beta - 30)) / 25;
        if (PX.heroTilt) PX.heroTilt(g, b);
      });
    }
  }

  /* ---------- quote form to WhatsApp ---------- */
  var form = $("#quote"), st = $("#form-status");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = form.name.value.trim(), ph = form.phone.value.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "").replace(/^0(?=\d{10}$)/, "");
    form.name.closest(".fld").classList.toggle("has-err", name.length < 2);
    form.phone.closest(".fld").classList.toggle("has-err", !/^[6-9]\d{9}$/.test(ph));
    if (name.length < 2 || !/^[6-9]\d{9}$/.test(ph)) { st.className = "form__status err"; st.textContent = "Please add your name and a 10 digit mobile number."; return; }
    var lines = ["Hi PAXAL, I'd like a quote.", "", "Name: " + name, "Mobile: " + ph, "Stone: " + form.stone.value, "For: " + form.use.value];
    if (form.area.value.trim()) lines.push("Area: " + form.area.value.trim());
    if (form.note.value.trim()) lines.push("Note: " + form.note.value.trim());
    st.className = "form__status ok"; st.textContent = "Opening WhatsApp with your message. Press send there.";
    location.href = "https://wa.me/" + WA + "?text=" + encodeURIComponent(lines.join("\n"));
  });
})();
