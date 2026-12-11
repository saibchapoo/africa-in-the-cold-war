// 3D-Globus für Titel und Atlas. Ein Renderer, der zwischen zwei Containern wechselt.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { geoEquirectangular, geoPath, geoContains, geoInterpolate, geoDistance, geoGraticule10 } from 'd3-geo';

const D2R = Math.PI / 180;
export function vec([lon, lat], r = 1) {
  const phi = (lon + 180) * D2R, cl = Math.cos(lat * D2R);
  return new THREE.Vector3(-Math.cos(phi) * cl * r, Math.sin(lat * D2R) * r, Math.sin(phi) * cl * r);
}
function lonLat(v) {
  const n = v.clone().normalize();
  let lon = Math.atan2(n.z, -n.x) / D2R - 180;
  if (lon < -180) lon += 360;
  return [lon, Math.asin(n.y) / D2R];
}

const STYLE = {
  mil: { c: 0xc8372b, r: 0.0062, pat: 'solid' },
  pol: { c: 0x4f86d0, r: 0.0042, pat: 'dash' },
  eco: { c: 0xd9a237, r: 0.0085, pat: 'dot' },
  un: { c: 0x7cc0e0, r: 0.0034, pat: 'dash' },
};

export class Globe {
  constructor({ geo, reduced }) {
    this.geo = geo;
    this.reduced = reduced;
    this.africa = geo.countries.filter(f => f.properties.af);
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.canvas = this.renderer.domElement;
    this.canvas.setAttribute('aria-hidden', 'true');
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    this.timer = new THREE.Timer();

    // Kugel mit Leinwand-Textur
    const big = Math.min(this.renderer.capabilities.maxTextureSize, matchMedia('(max-width: 700px)').matches ? 2048 : 4096);
    this.tex = document.createElement('canvas');
    this.tex.width = big; this.tex.height = big / 2;
    this.ctx = this.tex.getContext('2d');
    this.proj = geoEquirectangular().scale(big / (2 * Math.PI)).translate([big / 2, big / 4]);
    this.path = geoPath(this.proj, this.ctx);
    this.texture = new THREE.CanvasTexture(this.tex);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    this.sphere = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 96), new THREE.MeshStandardMaterial({ map: this.texture, roughness: 0.95, metalness: 0 }));
    this.scene.add(this.sphere);

    // dezenter Rand (Atmosphäre)
    const rim = new THREE.ShaderMaterial({
      transparent: true, side: THREE.BackSide, depthWrite: false,
      uniforms: { c: { value: new THREE.Color(0xe9dcc4) } },
      vertexShader: 'varying vec3 n; void main(){ n = normalize(normalMatrix*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 c; varying vec3 n; void main(){ float a = pow(0.72 - dot(n, vec3(0,0,1.0)), 3.0); gl_FragColor = vec4(c, clamp(a,0.0,0.6)); }',
    });
    this.scene.add(new THREE.Mesh(new THREE.SphereGeometry(1.08, 64, 48), rim));

    this.scene.add(new THREE.AmbientLight(0xffffff, 1.6));
    this.sun = new THREE.DirectionalLight(0xfff4e0, 1.4);
    this.scene.add(this.sun);

    this.arcs = new THREE.Group(); this.scene.add(this.arcs);
    this.pins = new THREE.Group(); this.scene.add(this.pins);
    this.outline = new THREE.Group(); this.scene.add(this.outline);
    this.labels = [];
    this.ray = new THREE.Raycaster();
    this.anim = 0;
    this.active = false;
    this.target = { lon: 20, lat: -5, dist: 3.4 };
    this.loop = this.loop.bind(this);
    this.ro = new ResizeObserver(() => this.resize());
  }

  // ---------- Textur ----------
  draw({ fill, regions = {}, highlight = [] }) {
    const { ctx, path } = this;
    const W = this.tex.width, H = this.tex.height, s = W / 4096;
    ctx.fillStyle = '#0e1d24'; ctx.fillRect(0, 0, W, H);
    ctx.beginPath(); path(geoGraticule10()); ctx.strokeStyle = 'rgba(233,220,196,0.07)'; ctx.lineWidth = 1.2 * s; ctx.stroke();
    for (const f of this.geo.countries) {
      ctx.beginPath(); path(f);
      ctx.fillStyle = fill(f) || '#2b3438'; ctx.fill();
      ctx.strokeStyle = f.properties.af ? 'rgba(20,18,16,0.85)' : 'rgba(10,20,24,0.9)';
      ctx.lineWidth = (f.properties.af ? 1.6 : 1) * s; ctx.stroke();
    }
    for (const r of this.geo.regions) {
      if (regions[r.id] !== 'sec') continue;
      ctx.save(); ctx.beginPath(); path(r); ctx.clip();
      ctx.fillStyle = 'rgba(200,55,43,0.55)'; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(255,240,220,0.55)'; ctx.lineWidth = 2.2 * s;
      for (let x = -H; x < W; x += 14 * s) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + H, H); ctx.stroke(); }
      ctx.restore();
      ctx.beginPath(); path(r); ctx.strokeStyle = '#f3ede2'; ctx.setLineDash([8 * s, 6 * s]); ctx.lineWidth = 2.4 * s; ctx.stroke(); ctx.setLineDash([]);
    }
    for (const id of highlight) {
      const f = this.geo.countries.find(c => c.id === id); if (!f) continue;
      ctx.beginPath(); path(f); ctx.strokeStyle = '#f7f1e6'; ctx.lineWidth = 5 * s; ctx.stroke();
    }
    this.texture.needsUpdate = true;
  }

  // ---------- Bögen ----------
  setArcs(list, places) {
    this.disposeGroup(this.arcs);
    this.arcItems = list.map(a => {
      const A = places[a.from], B = places[a.to], st = STYLE[a.k];
      const interp = geoInterpolate(A, B), dist = geoDistance(A, B);
      const h = 0.04 + 0.32 * dist / Math.PI;
      const pts = Array.from({ length: 65 }, (_, i) => { const t = i / 64; return vec(interp(t), 1.004 + h * Math.sin(Math.PI * t)); });
      const curve = new THREE.CatmullRomCurve3(pts);
      const mat = new THREE.MeshBasicMaterial({ color: st.c, transparent: true, opacity: 0.95 });
      const g = new THREE.Group(); const parts = [];
      if (st.pat === 'solid') {
        const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 120, st.r, 6), mat); g.add(m); parts.push(m);
        const end = curve.getPointAt(1), dir = curve.getTangentAt(1);
        const cone = new THREE.Mesh(new THREE.ConeGeometry(st.r * 3.2, st.r * 9, 10), mat);
        cone.position.copy(end).addScaledVector(dir, -st.r * 3); cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
        g.add(cone); parts.push(cone);
      } else if (st.pat === 'dash') {
        const n = 34;
        for (let i = 0; i < n; i++) {
          const pts2 = Array.from({ length: 5 }, (_, j) => curve.getPointAt(Math.min(1, (i + j * 0.14) / n)));
          const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts2), 4, st.r, 5), mat); g.add(m); parts.push(m);
        }
      } else {
        const n = 30, geom = new THREE.SphereGeometry(st.r, 8, 6);
        for (let i = 0; i <= n; i++) { const m = new THREE.Mesh(geom, mat); m.position.copy(curve.getPointAt(i / n)); g.add(m); parts.push(m); }
      }
      this.arcs.add(g);
      return { g, parts, a };
    });
    this.anim = this.reduced ? 1 : 0;
    this.applyGrow(this.anim);
    this.kick();
  }
  applyGrow(p) {
    for (const it of this.arcItems || []) {
      const k = Math.ceil(it.parts.length * p);
      it.parts.forEach((m, i) => (m.visible = i < k));
    }
  }

  // ---------- Markierungen ----------
  setPins(list) {
    this.disposeGroup(this.pins);
    if (this.pulse) this.pulse.visible = false;
    this.pinItems = list.map((e, i) => {
      const n = vec(e.ll).normalize();
      const g = new THREE.Group();
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.07, 8), new THREE.MeshBasicMaterial({ color: 0xf3ede2 }));
      stem.position.y = 0.035;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.014, 16, 12), new THREE.MeshBasicMaterial({ color: e.kind === 'capital' ? 0x9fb3bb : 0xf3ede2 }));
      head.position.y = 0.072;
      const hit = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
      hit.position.y = 0.06; hit.userData.pin = i;
      g.add(stem, head, hit);
      g.position.copy(n);
      g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
      if (e.kind === 'capital') { stem.visible = false; head.position.y = 0.006; head.scale.setScalar(0.75); }
      this.pins.add(g);
      return { e, g, head, n, top: n.clone().multiplyScalar(1.09) };
    });
    this.kick();
  }
  selectPin(i) {
    (this.pinItems || []).forEach((p, j) => p.head.material.color.set(j === i ? 0xc8372b : (p.e.kind === 'capital' ? 0x9fb3bb : 0xf3ede2)));
    const p = this.pinItems?.[i];
    if (!this.pulse) {
      this.pulse = new THREE.Mesh(new THREE.RingGeometry(0.03, 0.036, 48), new THREE.MeshBasicMaterial({ color: 0xff5a48, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
      this.scene.add(this.pulse);
    }
    this.pulse.visible = !!p;
    if (p) { this.pulse.position.copy(p.n.clone().multiplyScalar(1.003)); this.pulse.lookAt(p.n.clone().multiplyScalar(2)); this.pulseT = 0; }
    this.kick();
  }

  // ---------- Kamera ----------
  view(lon, lat, dist = this.target.dist, instant = false) {
    this.target = { lon, lat, dist };
    if (instant || this.reduced) { this.camera.position.copy(vec([lon, lat], dist)); this.camera.lookAt(0, 0, 0); this.controls?.update(); }
    else this.flyT = 0;
    this.kick();
  }
  nudge(dlon, dlat, dz = 1) {
    const [lon, lat] = lonLat(this.camera.position);
    const dist = THREE.MathUtils.clamp(this.camera.position.length() * dz, 1.8, 5);
    this.view(lon + dlon, THREE.MathUtils.clamp(lat + dlat, -70, 70), dist);
  }

  // ---------- Einbindung ----------
  mount(el, mode) {
    if (this.el === el) return;
    this.ro.disconnect();
    this.el = el; this.mode = mode;
    el.appendChild(this.canvas);
    this.labelLayer?.remove();
    this.labelLayer = document.createElement('div'); this.labelLayer.className = 'g-labels'; this.labelLayer.setAttribute('aria-hidden', 'true');
    el.appendChild(this.labelLayer);
    this.labels.forEach(l => this.labelLayer.appendChild(l.el));
    this.controls?.dispose(); this.controls = null;
    if (mode === 'atlas') {
      this.controls = new OrbitControls(this.camera, this.canvas);
      Object.assign(this.controls, { enableDamping: true, dampingFactor: 0.08, enablePan: false, minDistance: 1.7, maxDistance: 5, rotateSpeed: 0.5, zoomSpeed: 0.6 });
      this.controls.addEventListener('change', () => this.kick());
      this.controls.addEventListener('start', () => { this.flyT = null; });
      this.canvas.style.touchAction = 'none';
    } else this.canvas.style.touchAction = 'auto';
    this.ro.observe(el);
    this.resize();
  }
  setLabels(list) {
    this.labels.forEach(l => l.el.remove());
    this.labels = list.map(l => { const el = document.createElement('span'); el.className = 'g-label ' + (l.cls || ''); el.textContent = l.t; this.labelLayer?.appendChild(el); return { el, p: vec(l.ll, 1.02) }; });
    this.kick();
  }
  resize() {
    if (!this.el) return;
    const w = this.el.clientWidth, h = this.el.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.canvas.style.width = w + 'px'; this.canvas.style.height = h + 'px';
    this.camera.aspect = w / h;
    this.camera.fov = w < h ? 44 : 32;
    if (this.shift) this.camera.setViewOffset(w, h, -this.shift * w, -(this.shiftY || 0) * h, w, h); else this.camera.clearViewOffset();
    this.camera.updateProjectionMatrix();
    this.kick();
  }
  // Globus im Bild verschieben (Anteil der Breite/Höhe), z. B. damit links Platz für Text bleibt
  setShift(x, y = 0) { this.shift = x; this.shiftY = y; this.resize(); }
  setActive(on) { this.active = on; if (on) this.kick(); }
  kick() { if (this.active && !this.raf) this.raf = requestAnimationFrame(this.loop); }

  loop(ts) {
    this.raf = 0;
    this.timer.update(ts);
    const dt = Math.min(this.timer.getDelta(), 0.05);
    let busy = false;
    if (this.flyT != null) {
      this.flyT = Math.min(1, this.flyT + dt * 1.1);
      const cur = this.camera.position.clone(), goal = vec([this.target.lon, this.target.lat], this.target.dist);
      const e = 1 - Math.pow(1 - this.flyT, 3);
      const len = THREE.MathUtils.lerp(cur.length(), goal.length(), e);
      this.camera.position.copy(cur.normalize().lerp(goal.clone().normalize(), e).normalize().multiplyScalar(len));
      this.camera.lookAt(0, 0, 0);
      if (this.flyT >= 1) this.flyT = null; else busy = true;
    }
    if (this.anim < 1) { this.anim = Math.min(1, this.anim + dt * 0.9); this.applyGrow(this.anim); busy = true; }
    if (this.controls) { busy = this.controls.update() || busy; }
    if (this.pulse?.visible) {
      if (this.reduced) { this.pulse.scale.setScalar(1.6); this.pulse.material.opacity = 0.9; }
      else { this.pulseT = (this.pulseT + dt * 0.7) % 1; this.pulse.scale.setScalar(1 + this.pulseT * 3.2); this.pulse.material.opacity = 1 - this.pulseT; busy = true; }
    }
    if (this.spin) { const [lon, lat] = lonLat(this.camera.position); this.camera.position.copy(vec([lon + dt * this.spin, lat], this.camera.position.length())); this.camera.lookAt(0, 0, 0); busy = true; }
    this.sun.position.copy(this.camera.position).add(new THREE.Vector3(2, 3, 1));
    this.renderer.render(this.scene, this.camera);
    this.placeLabels();
    if (busy || this.controls?.enableDamping && this.dragging) this.kick();
  }
  placeLabels() {
    if (!this.labels.length || !this.el) return;
    const w = this.el.clientWidth, h = this.el.clientHeight, cam = this.camera.position.clone().normalize();
    for (const l of this.labels) {
      const facing = l.p.clone().normalize().dot(cam);
      const v = l.p.clone().project(this.camera);
      const show = facing > 0.25 && v.z < 1;
      l.el.style.opacity = show ? Math.min(1, (facing - 0.25) * 4) : 0;
      l.el.style.transform = `translate(${((v.x + 1) / 2 * w).toFixed(1)}px, ${((1 - v.y) / 2 * h).toFixed(1)}px)`;
    }
  }

  // ---------- Auswahl ----------
  pick(clientX, clientY) {
    const r = this.canvas.getBoundingClientRect();
    const p = new THREE.Vector2(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    this.ray.setFromCamera(p, this.camera);
    const hits = this.ray.intersectObjects(this.pins.children, true).filter(h => h.object.userData.pin != null);
    const ps = this.ray.intersectObject(this.sphere)[0];
    if (hits.length && (!ps || hits[0].distance < ps.distance + 0.1)) return { pin: hits[0].object.userData.pin };
    if (!ps) return null;
    const ll = lonLat(ps.point);
    for (const r2 of this.geo.regions) if (geoContains(r2, ll)) { const c = this.africa.find(f => geoContains(f, ll)); return { country: c?.id, region: r2.id, ll }; }
    const c = this.africa.find(f => geoContains(f, ll));
    return c ? { country: c.id, ll } : { ll };
  }

  disposeGroup(g) {
    g.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); });
    g.clear();
  }
}
