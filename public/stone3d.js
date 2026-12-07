/* PAXAL: floating stone slabs (hero) and the collection viewer */
import * as THREE from "./vendor/three.module.min.js";
import { RoomEnvironment } from "./vendor/RoomEnvironment.js";

const PX = window.PX || {};
const touchy = !!PX.touchy, reduce = !!PX.reduce;
const DPR = Math.min(devicePixelRatio || 1, touchy ? 1.5 : 2);
const loader = new THREE.TextureLoader(); loader.crossOrigin = "anonymous";
const cache = {};

/* real stone close-up photos from Pexels — photographic realism for the 3D scenes.
   Fall back to the local procedural tex if Pexels blocks or fails. */
const REMOTE = {
  "statuario":        "14583331", // white marble veins
  "black-galaxy":     "6788584",  // dark granite
  "kashmir-white":    "2455119",  // light granite
  "calacatta-quartz": "11949659", // marble-like soft veins
  "portoro":          "36327398", // black with veins
  "tan-brown":        "29252871", // warm granite
  "verde":            "30920043", // green marble
  "honey-onyx":       "11285520"  // amber onyx
};
function loadURL(url) {
  return new Promise((res) => loader.load(url, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; res(t); }, undefined, () => res(null)));
}
function tex(k, small) {
  const key = k + (small ? "-s" : "");
  if (!cache[key]) {
    cache[key] = (async () => {
      // try the real photo first (unless we want the small swatch variant)
      if (!small && REMOTE[k]) {
        const w = 1200;
        const t = await loadURL("https://images.pexels.com/photos/" + REMOTE[k] + "/pexels-photo-" + REMOTE[k] + ".jpeg?auto=compress&cs=tinysrgb&w=" + w);
        if (t) return t;
      }
      // fall back to the local procedural texture
      return loadURL("tex/" + key + ".jpg");
    })();
  }
  return cache[key];
}
function glOK() { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (e) { return false; } }
function makeRenderer(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  r.setPixelRatio(DPR); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  return r;
}
function stoneMat(map, rough) {
  const m = new THREE.MeshPhysicalMaterial({
    map, roughness: rough ?? .18, metalness: .02,
    clearcoat: 1, clearcoatRoughness: .04,
    envMapIntensity: 1.6,
    reflectivity: .55,
    sheen: .15, sheenColor: new THREE.Color(0xffe8c4), sheenRoughness: .4
  });
  if (map) { m.bumpMap = map; m.bumpScale = .035; }
  return m;
}
function edgeMat(map) {
  const m = new THREE.MeshPhysicalMaterial({ map, roughness: .55, metalness: .02, clearcoat: .4, envMapIntensity: .9 });
  m.color = new THREE.Color(0xb9b2a8);
  return m;
}
function slabGeo(w, h, d) {
  // a slab with softly rounded corners, extruded
  const r = Math.min(w, h) * .04, s = new THREE.Shape();
  s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2);
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: d * .18, bevelSize: d * .18, bevelSegments: 3, curveSegments: 8 });
  g.translate(0, 0, -d / 2);
  // planar UVs from x/y so the face shows the whole texture
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + w / 2) / w, (p.getY(i) + h / 2) / h);
  uv.needsUpdate = true; g.computeVertexNormals();
  return g;
}

/* =========================================================
   HERO: stones floating in a dark room
   ========================================================= */
async function initHero() {
  const canvas = document.getElementById("hero-3d"), hero = document.querySelector(".hero");
  const renderer = makeRenderer(canvas);
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), .03).texture;
  const cam = new THREE.PerspectiveCamera(34, 1, .1, 100); cam.position.set(0, 0, 14);
  const key = new THREE.DirectionalLight(0xfff1dc, 2.8); key.position.set(-4, 6, 8); scene.add(key);
  const rim = new THREE.DirectionalLight(0xc8a46a, 2.4); rim.position.set(6, -2, -6); scene.add(rim);
  const fill = new THREE.PointLight(0xffdca8, 1.2, 30); fill.position.set(0, -3, 6); scene.add(fill);
  scene.add(new THREE.AmbientLight(0xffffff, .18));

  const LAYOUT = [
    // key, kind, x, y, z, rx, ry, rz, scale
    ["statuario", "slab", 3.2, .9, 0, -.25, -.55, .12, 1.15],
    ["black-galaxy", "slab", 5.6, -1.6, -2.2, .35, -.9, -.2, .95],
    ["portoro", "slab", 1.6, -2.7, 1.4, -.6, .4, .3, .7],
    ["calacatta-quartz", "slab", 6.2, 2.6, -3.5, .2, -.3, -.4, .8],
    ["verde", "sphere", .6, 2.6, -1.2, 0, 0, 0, .62],
    ["honey-onyx", "sphere", 4.6, -3.4, .6, 0, 0, 0, .5],
    ["kashmir-white", "slab", -1.2, -3.6, -3.4, .9, .2, .5, .6],
    ["tan-brown", "sphere", 7.8, .2, -1, 0, 0, 0, .55]
  ];
  const NAMES = Object.fromEntries((PX.STONES || []).map((s) => [s.k, s.name + " " + s.fam]));
  const slabG = slabGeo(3.2, 2, .14), sphG = new THREE.SphereGeometry(1, 64, 48);
  const group = new THREE.Group(); scene.add(group);
  const items = [];
  const maps = await Promise.all(LAYOUT.map((l) => tex(l[0], l[1] === "sphere" || touchy)));
  LAYOUT.forEach((l, i) => {
    const [k, kind, x, y, z, rx, ry, rz, s] = l;
    const mesh = new THREE.Mesh(kind === "slab" ? slabG : sphG, kind === "slab" ? [stoneMat(maps[i]), edgeMat(maps[i])] : stoneMat(maps[i], .16));
    mesh.position.set(x, y, z); mesh.rotation.set(rx, ry, rz); mesh.scale.setScalar(s);
    mesh.userData = { k, base: new THREE.Vector3(x, y, z), rot: new THREE.Euler(rx, ry, rz), ph: Math.random() * 6.28, spin: new THREE.Vector2(), drag: new THREE.Vector2(), name: NAMES[k] || k };
    group.add(mesh); items.push(mesh);
  });
  // a soft floor glow catches the stones
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshBasicMaterial({ color: 0xc8a46a, transparent: true, opacity: .05 }));
  glow.position.z = -8; scene.add(glow);

  let W = 1, H = 1, intro = 0, mx = 0, my = 0, cx = 0, cy = 0, scrollP = 0;
  function size() {
    W = hero.clientWidth; H = hero.clientHeight; renderer.setSize(W, H, false); cam.aspect = W / H;
    const narrow = W < 900;
    const tall = W / H < .8;
    cam.position.set(narrow ? 3.4 : 0, 0, tall ? 25 : narrow ? 21 : 14); cam.fov = narrow ? 40 : 34; cam.updateProjectionMatrix();
    group.position.set(narrow ? -.6 : 0, tall ? 6.2 : narrow ? 2.2 : 0, 0);
  }
  size(); addEventListener("resize", size);
  PX.heroIntro = () => { if (window.gsap) gsap.fromTo({ v: 0 }, { v: 0 }, { v: 1, duration: 2.4, ease: "power3.out", onUpdate() { intro = this.targets()[0].v; } }); else intro = 1; };
  if (reduce) intro = 1;

  // hover a stone to read its name, drag to spin it
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), tag = document.getElementById("hero-tag"), tagTxt = tag.querySelector("span");
  let hot = null, drag = null;
  const pick = (e) => { const r = canvas.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ndc, cam); const h = ray.intersectObjects(items, false)[0]; return h ? h.object : null; };
  hero.addEventListener("pointermove", (e) => {
    mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5;
    if (drag) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      drag.m.userData.spin.set(dy * .004, dx * .004);
      drag.m.userData.kick.x = dx * .02; drag.m.userData.kick.y = -dy * .02;
      drag.vx = dx; drag.vy = dy; drag.x = e.clientX; drag.y = e.clientY;
      return;
    }
    if (e.pointerType !== "mouse") return;
    const h = pick(e); if (h !== hot) { hot = h; canvas.style.cursor = h ? "grab" : ""; tag.classList.toggle("is-on", !!h); if (h) tagTxt.textContent = h.userData.name; }
    if (hot) tag.style.transform = `translate3d(${e.clientX + 18}px,${e.clientY + 14}px,0)`;
  });
  canvas.addEventListener("pointerdown", (e) => { const h = pick(e); if (h) { drag = { m: h, x: e.clientX, y: e.clientY, vx: 0, vy: 0 }; canvas.style.cursor = "grabbing"; } });
  addEventListener("pointerup", () => {
    if (drag) {
      // on release, carry spin forward (throw)
      drag.m.userData.spin.set(drag.vy * .004, drag.vx * .004);
    }
    drag = null; canvas.style.cursor = hot ? "grab" : "";
  });
  hero.addEventListener("pointerleave", () => { hot = null; tag.classList.remove("is-on"); mx = my = 0; });

  // init kick vectors on items
  items.forEach((m) => { m.userData.kick = new THREE.Vector2(); m.userData.kickV = new THREE.Vector2(); });

  // device orientation tilt hook (from script.js)
  let tiltX = 0, tiltY = 0;
  PX.heroTilt = (g, b) => { tiltX = g; tiltY = b; };

  let vis = true;
  new IntersectionObserver((e) => { vis = e[0].isIntersecting; if (vis) loop(); }).observe(hero);
  const clock = new THREE.Clock();
  let running = false;
  function loop() {
    if (running) return; running = true;
    (function f() {
      if (!vis) { running = false; return; }
      const t = clock.getElapsedTime();
      scrollP = Math.min(1, Math.max(0, scrollY / (H || 1)));
      cx += (mx - cx) * .05; cy += (my - cy) * .05;
      items.forEach((m, i) => {
        const u = m.userData, k = 1 - intro;
        // kick: gets pushed by drag, springs back
        u.kickV.x += (u.kick.x - 0) * .14; u.kickV.y += (u.kick.y - 0) * .14;
        u.kickV.multiplyScalar(.82); u.kick.multiplyScalar(.9);
        // intro: stones rise from below and fan out; scroll: they drift apart and away
        m.position.set(
          u.base.x * (1 + scrollP * .35) + Math.sin(t * .4 + u.ph) * .12 + u.kickV.x,
          u.base.y - k * (6 + i) + Math.sin(t * .6 + u.ph) * .22 + scrollP * (u.base.y > 0 ? 2.5 : -2.5) + u.kickV.y,
          u.base.z + scrollP * (2 + i * .4)
        );
        u.drag.x += u.spin.x; u.drag.y += u.spin.y; u.spin.multiplyScalar(.95);
        m.rotation.set(u.rot.x + u.drag.x + Math.sin(t * .3 + u.ph) * .08 + k * 1.2 + scrollP * .8, u.rot.y + u.drag.y + t * .06 * (i % 2 ? 1 : -1) + k * 2, u.rot.z + k * .6);
      });
      group.rotation.y = cx * .25 + tiltX * .3; group.rotation.x = cy * .15 + tiltY * .2;
      renderer.render(scene, cam);
      requestAnimationFrame(f);
    })();
  }
  loop();
  if (PX.onReady) PX.onReady();
}

/* =========================================================
   COLLECTION: one slab, turning; changing stone flips it
   ========================================================= */
async function initViewer() {
  const canvas = document.getElementById("viewer-3d"), box = canvas.parentElement;
  const renderer = makeRenderer(canvas);
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
  const cam = new THREE.PerspectiveCamera(30, 1, .1, 50); cam.position.set(0, .4, 9);
  const key = new THREE.DirectionalLight(0xfff1dc, 2.2); key.position.set(-3, 5, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0xc8a46a, 1.6); rim.position.set(4, -1, -5); scene.add(rim);
  const front = stoneMat(null), edge = edgeMat(null);
  const slab = new THREE.Mesh(slabGeo(3.6, 2.25, .16), [front, edge]); scene.add(slab);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(2.2, 48), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .35 }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -1.9; shadow.scale.set(1, .25, 1); scene.add(shadow);
  let W = 1, H = 1;
  function size() { W = box.clientWidth; H = box.clientHeight; renderer.setSize(W, H, false); cam.aspect = W / H; cam.position.z = W < 520 ? 11 : 9; cam.updateProjectionMatrix(); }
  size(); addEventListener("resize", size);
  let flip = 0, pending = null, curK = null, yaw = 0, vy = 0, drag = null;
  PX.viewerSet = async (k) => {
    const t = await tex(k, false); if (!t) return;
    if (!curK) { front.map = edge.map = t; front.needsUpdate = edge.needsUpdate = true; curK = k; return; }
    pending = t; curK = k; flip = 1;
  };
  canvas.addEventListener("pointerdown", (e) => { drag = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointermove", (e) => { if (drag === null) return; vy = (e.clientX - drag) * .006; drag = e.clientX; });
  canvas.addEventListener("pointerup", () => { drag = null; });
  let vis = false;
  new IntersectionObserver((e) => { vis = e[0].isIntersecting; if (vis) loop(); }).observe(box);
  const clock = new THREE.Clock(); let running = false;
  function loop() {
    if (running) return; running = true;
    (function f() {
      if (!vis) { running = false; return; }
      const t = clock.getElapsedTime();
      if (flip > 0) {
        flip -= .035; const a = Math.sin((1 - Math.max(flip, 0)) * Math.PI);
        if (pending && flip < .5) { front.map = edge.map = pending; front.needsUpdate = edge.needsUpdate = true; pending = null; }
        slab.rotation.x = -.18 + a * Math.PI * .5;
      } else slab.rotation.x += (-.18 - slab.rotation.x) * .08;
      yaw += vy; vy *= .94;
      slab.rotation.y = Math.sin(t * .35) * .45 + yaw;
      slab.position.y = Math.sin(t * .8) * .08;
      renderer.render(scene, cam);
      requestAnimationFrame(f);
    })();
  }
  if (PX.STONES) PX.viewerSet(PX.STONES[0].k);
}

/* =========================================================
   ABOUT: four stones (one per family) slowly turning
   ========================================================= */
async function initAbout() {
  const canvas = document.getElementById("about-3d"); if (!canvas) return;
  const box = canvas.parentElement;
  const renderer = makeRenderer(canvas);
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), .03).texture;
  const cam = new THREE.PerspectiveCamera(32, 1, .1, 60); cam.position.set(0, .4, 11);
  const key = new THREE.DirectionalLight(0xfff1dc, 2.6); key.position.set(-4, 5, 7); scene.add(key);
  const rim = new THREE.DirectionalLight(0xc8a46a, 2.0); rim.position.set(5, -2, -5); scene.add(rim);
  scene.add(new THREE.AmbientLight(0xffffff, .22));

  const KEYS = ["statuario", "black-galaxy", "calacatta-quartz", "honey-onyx"];
  const slabG = slabGeo(2.2, 2.8, .18);
  const items = [];
  const maps = await Promise.all(KEYS.map((k) => tex(k, false)));
  KEYS.forEach((k, i) => {
    const m = new THREE.Mesh(slabG, [stoneMat(maps[i]), edgeMat(maps[i])]);
    const x = (i - 1.5) * 3.2;
    m.position.set(x, 0, 0); m.rotation.set(-.08, .18, -.03);
    m.userData = { k, baseX: x, baseY: 0, ph: i * 1.2, spin: 0, focus: 0 };
    scene.add(m); items.push(m);
  });

  // shadow pad
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(14, 3), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .4 }));
  shadow.position.y = -2.1; shadow.rotation.x = -Math.PI / 2; scene.add(shadow);

  let W = 1, H = 1;
  function size() {
    W = box.clientWidth; H = box.clientHeight; renderer.setSize(W, H, false); cam.aspect = W / H;
    cam.position.z = W < 700 ? 15 : 11; cam.updateProjectionMatrix();
  }
  size(); addEventListener("resize", size);

  // focus a stone
  let focusIdx = 0, focusT = 0;
  PX.aboutFocus = (k) => {
    const n = KEYS.indexOf(k); if (n < 0) return;
    focusIdx = n;
    items.forEach((m, i) => { m.userData.focus = (i === n ? 1 : 0); });
  };

  // drag spin on the whole row
  let drag = null, groupSpin = 0, groupVel = 0;
  canvas.addEventListener("pointerdown", (e) => { drag = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointermove", (e) => {
    if (drag === null) return;
    const d = e.clientX - drag; groupVel = d * .003; drag = e.clientX;
  });
  canvas.addEventListener("pointerup", () => { drag = null; });
  canvas.addEventListener("click", (e) => {
    const r = canvas.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
    const n = Math.max(0, Math.min(3, Math.floor(x * 4)));
    const btn = document.querySelectorAll("#cells-list button")[n]; if (btn) btn.click();
  });

  let vis = false;
  new IntersectionObserver((e) => { vis = e[0].isIntersecting; if (vis) loop(); }).observe(box);
  const clock = new THREE.Clock(); let running = false;
  function loop() {
    if (running) return; running = true;
    (function f() {
      if (!vis) { running = false; return; }
      const t = clock.getElapsedTime();
      groupSpin += groupVel; groupVel *= .93;
      items.forEach((m, i) => {
        const u = m.userData;
        const scale = 1 + u.focus * .18;
        m.scale.setScalar(scale + (m.scale.x - (scale)) * .85);
        m.position.x = u.baseX + Math.sin(t * .3 + u.ph) * .06 + u.focus * (-u.baseX * .2);
        m.position.y = u.baseY + Math.sin(t * .5 + u.ph) * .14 + u.focus * .2;
        m.position.z = u.focus * 1.5;
        m.rotation.x = -.08 + Math.sin(t * .35 + u.ph) * .05;
        m.rotation.y = .18 + groupSpin + Math.sin(t * .22 + u.ph) * .25 + u.focus * .15;
        m.rotation.z = -.03 + Math.sin(t * .4 + u.ph) * .03;
      });
      renderer.render(scene, cam);
      requestAnimationFrame(f);
    })();
  }
}

if (glOK()) {
  initHero().catch((e) => { console.warn(e); if (PX.onReady) PX.onReady(); });
  initViewer().catch((e) => console.warn(e));
  initAbout().catch((e) => console.warn(e));
} else {
  document.body.classList.add("no-gl");
  if (PX.onReady) PX.onReady();
}
