'use strict';

/* The eight systems, clockwise from 12 o'clock, as printed on the card.
   Edit names and text here: the wheel, the list, the AR tiles, the menu and the sheet all read from this.
   Add productName and demoUrl once a system has a live demo. */
const SYSTEMS = [
  { name: 'Patient',            color: '#6C9CF2', text: 'Appointments, patient records and billing for clinics',
    productName: 'Konark Care', demoUrl: 'https://demo.memorylineai.com/care' },
  { name: 'Showroom',           color: '#A08CF5', text: 'Stock, sales and customer follow-ups' },
  { name: 'Student',            color: '#3CC9A8', text: 'Admissions, attendance, fees and results',
    productName: 'Konark Learn', demoUrl: 'https://demo.memorylineai.com/learn' },
  { name: 'Event',              color: '#8ED36B', text: 'Registrations, ticketing and check-in' },
  { name: 'Membership',         color: '#F0CF55', text: 'Members, renewals and payments' },
  { name: 'Online voting',      color: '#EF8B5A', text: 'Secure ballots and instant results' },
  { name: 'Hostel',             color: '#F07AA3', text: 'Rooms, residents, fees and complaints',
    productName: 'Konark Stay', demoUrl: 'https://demo.memorylineai.com/stay' },
  { name: 'Hotel & Restaurant', color: '#5FD6EC', text: 'Orders, tables, kitchen and billing' },
];

// Line icons on a 24 x 24 grid, in the same order as SYSTEMS.
const ICONS = [
  'M3 12h4l2-5 4 10 2-5h6',
  'M4 10v10h16V10M3 10l2-6h14l2 6zM10 20v-5h4v5',
  'M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5M22 9v5',
  'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM3 10h18M8 3v4M16 3v4M8 14h3v3H8z',
  'M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM6.8 11a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0-4.4 0M5.8 16c1-2 5.4-2 6.4 0M14.5 10h4M14.5 13.5h4',
  'M4 12h16v8H4zM7 12V4h10v8M9.5 8l2 2 3-3.5',
  'M3 19V7M3 15h18v4M21 15v-3a3 3 0 0 0-3-3h-7v6M5.2 12a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0-3.6 0',
  'M6 3v7a2 2 0 0 0 4 0V3M8 12v9M13 9h7v4a3.5 3.5 0 0 1-7 0zM16.5 16.5V21M14 21h5',
];

const WHATSAPP = 'https://wa.me/919348008139';
const TARGET = './assets/targets.mind';
const LIBRARIES = [
  'https://aframe.io/releases/1.5.0/aframe.min.js',
  'https://cdn.jsdelivr.net/npm/mind-ar@1.2.5/dist/mindar-image-aframe.prod.js',
];
const NAVY = '#0F1B33';
const SAFFRON = '#F2A541';
const STEP = 360 / SYSTEMS.length;   // degrees per segment
const GAP = 4;                       // degrees between segments

const $ = (id) => document.getElementById(id);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- Landing ---------- */

function drawWheel() {
  // Angles are clockwise from 12 o'clock. Radii are the AR ones scaled to a rim of 100.
  const at = (deg, r) => {
    const a = deg * Math.PI / 180;
    return `${(r * Math.sin(a)).toFixed(2)} ${(-r * Math.cos(a)).toFixed(2)}`;
  };
  let svg = `<circle r="98" fill="${NAVY}" stroke="#F5EBDD" stroke-width="2"/><g class="wheel-turn">`;
  for (let i = 0; i < 32; i++) {
    const [x, y] = at(i * 360 / 32, 92).split(' ');
    svg += `<circle cx="${x}" cy="${y}" r="1.6" fill="${SAFFRON}"/>`;
  }
  SYSTEMS.forEach((s, i) => {
    const a = i * STEP + GAP / 2;
    const b = (i + 1) * STEP - GAP / 2;
    svg += `<path fill="${s.color}" d="M${at(a, 86)}A86 86 0 0 1 ${at(b, 86)}L${at(b, 34)}A34 34 0 0 0 ${at(a, 34)}Z"/>`;
  });
  svg += `</g><circle r="28" fill="${NAVY}" stroke="${SAFFRON}" stroke-width="3"/>`
       + `<text y="8.5" text-anchor="middle" fill="${SAFFRON}" font-family="Space Grotesk, sans-serif" font-weight="600" font-size="25">AI</text>`;
  $('wheel').innerHTML = svg;
  // Spin on page load only, not each time the visitor comes back from AR.
  const turning = $('wheel').querySelector('.wheel-turn');
  turning.addEventListener('animationend', () => turning.classList.remove('wheel-turn'));
}

function demoBadge() {
  const badge = document.createElement('span');
  badge.className = 'badge';
  badge.textContent = 'Live demo';
  return badge;
}

function drawList() {
  SYSTEMS.forEach((s) => {
    const li = document.createElement('li');
    const button = document.createElement('button');
    const chip = document.createElement('span');
    button.type = 'button';
    button.setAttribute('aria-haspopup', 'dialog');
    chip.className = 'chip';
    chip.style.setProperty('--c', s.color);
    button.append(chip, s.name);
    if (s.demoUrl) {
      // Name and badge share one line, and the badge drops below the name on narrow phones.
      const label = document.createElement('span');
      label.append(s.name, ' ', demoBadge());
      button.replaceChildren(chip, label);
      button.classList.add('demo');
    }
    button.addEventListener('click', () => openSheet(s));
    li.append(button);
    $('systems').append(li);
  });
}

/* ---------- Bottom sheet ---------- */

let sheetOpenedAt = 0;

function openSheet(system) {
  const sheet = $('sheet');
  if (sheet.open) return;
  $('sheet-name').textContent = system.name;
  $('sheet-text').textContent = system.text;
  $('sheet-chip').style.setProperty('--c', system.color);
  $('sheet-whatsapp').href = `${WHATSAPP}?text=${encodeURIComponent(
    `Hi Subhasis, I'm interested in your ${system.name} management system.`)}`;
  // One solid button per sheet: the demo if there is one, otherwise WhatsApp.
  $('sheet-whatsapp').classList.toggle('btn-main', !system.demoUrl);
  $('sheet-whatsapp').classList.toggle('btn-line', !!system.demoUrl);
  $('sheet-demo').hidden = !system.demoUrl;
  if (system.demoUrl) {
    $('sheet-product').textContent = system.productName;
    $('sheet-demo-link').href = system.demoUrl;
  }
  sheetOpenedAt = performance.now();
  if (sheet.showModal) sheet.showModal();
  else sheet.setAttribute('open', '');
}

function closeSheet() {
  const sheet = $('sheet');
  if (sheet.close) sheet.close();
  else sheet.removeAttribute('open');
}

/* ---------- AR: the reveal ---------- */

// Units: 1 = width of the card target. The wheel lies on the card around the printed wheel's centre:
// x is right and y is up along the card, z is off the card towards the viewer.
const WHEEL_X = -0.194;
const WHEEL_R = 0.215;         // printed size, rim included
const WHEEL_SCALE = 1.5;
const WHEEL_Z = 0.06;
const BADGE_Z = 0.12;
const BADGE_R = 0.17;
const TILE_W = 0.36;
const TILE_H = 0.19;
const ORBIT_X = 0.4;
const ORBIT_Y = 0.7;           // taller than wide, like a phone screen
const ORBIT_DEPTH = 0.2;       // the lower tiles swing nearer, the upper ones further away

// Milliseconds
const SPIN_END = 1200;
const BADGE_END = 2000;
const ORBIT_END = 4000;
const FLY_TIME = 800;
const FLY_STAGGER = 20;
const EMERGE_TIME = 700;
const EMERGE_STAGGER = 40;
const GLOW_TIME = 2400;        // as in card.css
const LOST_TIME = 2500;        // card gone this long during the reveal: go on to the menu without it

const clamp = (v, low = 0, high = 1) => Math.min(high, Math.max(low, v));
const easeOut = (v) => 1 - (1 - clamp(v)) ** 3;
const easeInOut = (v) => (1 - Math.cos(Math.PI * clamp(v))) / 2;
const easeOutBack = (v) => 1 + 2.70158 * (clamp(v) - 1) ** 3 + 1.70158 * (clamp(v) - 1) ** 2;
const wave = (ms, period) => Math.sin(ms / period * 2 * Math.PI);

let introPlayed = false;   // the reveal runs once per page visit, then only from Replay
let tracking = false;      // the card is in view

function make(tag, attributes, parent) {
  const el = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) el.setAttribute(name, value);
  if (parent) parent.append(el);
  return el;
}

/* Everything written in the scene is drawn on canvas:
   A-Frame's own text would fetch a font from another server. */

function newCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const c = canvas.getContext('2d');
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  return c;
}

function roundRect(x, y, w, h, r) {
  return new Path2D(`M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}z`);
}

function wheelCanvas() {
  const size = 1024;
  const c = newCanvas(size, size);
  const k = size / 2 / WHEEL_R;   // pixels per unit
  c.translate(size / 2, size / 2);
  c.fillStyle = NAVY;
  c.beginPath();
  c.arc(0, 0, size / 2 - 3, 0, 2 * Math.PI);
  c.fill();
  c.strokeStyle = SAFFRON;
  c.lineWidth = 5;
  c.stroke();
  SYSTEMS.forEach((s, i) => {
    // Canvas angles go clockwise from 3 o'clock; the card goes clockwise from 12.
    const a = (i * STEP + GAP / 2 - 90) * Math.PI / 180;
    const b = ((i + 1) * STEP - GAP / 2 - 90) * Math.PI / 180;
    c.fillStyle = s.color;
    c.beginPath();
    c.arc(0, 0, 0.203 * k, a, b);
    c.arc(0, 0, 0.08 * k, b, a, true);
    c.fill();
  });
  return c.canvas;
}

function badgeCanvas() {
  const size = 1024;
  const c = newCanvas(size, size);
  c.translate(size / 2, size / 2);
  c.fillStyle = NAVY;
  c.strokeStyle = SAFFRON;
  c.lineWidth = 44;
  c.beginPath();
  c.arc(0, 0, size / 2 - 26, 0, 2 * Math.PI);
  c.fill();
  c.stroke();
  c.fillStyle = SAFFRON;
  c.shadowColor = SAFFRON;
  c.shadowBlur = 60;
  c.font = '600 520px "Space Grotesk", sans-serif';
  const box = c.measureText('AI');
  c.textBaseline = 'alphabetic';
  c.lineWidth = 14;   // a touch bolder than the font's heaviest weight here
  c.lineJoin = 'round';
  const y = c.measureText('AI').actualBoundingBoxAscent / 2;
  c.strokeText('AI', 0, y, Math.min(box.width, 720));
  c.shadowBlur = 0;
  c.fillText('AI', 0, y, Math.min(box.width, 720));
  return c.canvas;
}

function haloCanvas() {
  const c = newCanvas(256, 256);
  const glow = c.createRadialGradient(128, 128, 60, 128, 128, 128);
  glow.addColorStop(0, 'rgb(242 165 65 / .85)');
  glow.addColorStop(0.35, 'rgb(242 165 65 / .3)');
  glow.addColorStop(1, 'rgb(242 165 65 / 0)');
  c.fillStyle = glow;
  c.fillRect(0, 0, 256, 256);
  return c.canvas;
}

// Tiles are drawn 640 wide with a margin around them for the "Live demo" tag and the glow.
const TILE_PX = 640;
const TILE_MARGIN = 80;
const TILE_RADIUS = 60;

function tileCanvases() {
  const w = TILE_PX;
  const h = Math.round(w * TILE_H / TILE_W);
  const labels = SYSTEMS.map((s) => {
    // Break at the last space, so "Hotel & Restaurant" becomes "Hotel &" / "Restaurant".
    const cut = s.name.lastIndexOf(' ');
    return cut < 0 ? [s.name] : [s.name.slice(0, cut), s.name.slice(cut + 1)];
  });
  // One text size for all tiles: the largest at which the longest line still fits.
  const ruler = newCanvas(1, 1);
  ruler.font = '600 100px "Space Grotesk", sans-serif';
  const longest = Math.max(...labels.flat().map((line) => ruler.measureText(line).width));
  const size = Math.floor(Math.min(100, 100 * (w - 56) / longest));

  return SYSTEMS.map((s, i) => {
    const c = newCanvas(w + 2 * TILE_MARGIN, h + 2 * TILE_MARGIN);
    c.translate(TILE_MARGIN, TILE_MARGIN);
    c.fillStyle = s.color;
    c.fill(roundRect(0, 0, w, h, TILE_RADIUS));

    // Icon above the name, the pair centred on the tile.
    const lines = labels[i];
    const line = size * 0.94;
    const icon = lines.length > 1 ? 104 : 140;
    const top = (h - icon - 6 - lines.length * line) / 2;
    c.save();
    c.translate((w - icon) / 2, top);
    c.scale(icon / 24, icon / 24);
    c.strokeStyle = NAVY;
    c.lineWidth = 2.2;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.stroke(new Path2D(ICONS[i]));
    c.restore();
    c.fillStyle = NAVY;
    c.font = `600 ${size}px "Space Grotesk", sans-serif`;
    lines.forEach((text, n) => c.fillText(text, w / 2, top + icon + 6 + (n + 0.54) * line));

    if (s.demoUrl) {
      // On the top edge at the right, as in the menu.
      const tagW = 330;
      const tag = roundRect(w - tagW + 20, -56, tagW, 92, 28);
      c.fillStyle = NAVY;
      c.fill(tag);
      c.strokeStyle = SAFFRON;
      c.lineWidth = 5;
      c.stroke(tag);
      c.fillStyle = SAFFRON;
      c.font = '500 60px Inter, sans-serif';
      c.fillText('Live demo', w - tagW / 2 + 20, -7);
    }
    return c.canvas;
  });
}

function tileGlowCanvas() {
  const w = TILE_PX;
  const h = Math.round(w * TILE_H / TILE_W);
  const c = newCanvas(w + 2 * TILE_MARGIN, h + 2 * TILE_MARGIN);
  c.translate(TILE_MARGIN, TILE_MARGIN);
  c.strokeStyle = SAFFRON;
  c.shadowColor = SAFFRON;
  c.lineWidth = 22;
  [70, 36, 0].forEach((blur) => {
    c.shadowBlur = blur;
    c.stroke(roundRect(-9, -9, w + 18, h + 18, TILE_RADIUS + 9));
  });
  return c.canvas;
}

function registerWheel() {
  if (AFRAME.components['konark-wheel']) return;
  AFRAME.registerComponent('konark-wheel', {
    init() {
      const { THREE } = AFRAME;
      const { renderer } = this.el.sceneEl;
      this.time = 0;
      this.playing = false;
      this.handedOff = false;
      this.turn = new THREE.Quaternion();
      this.cameraTurn = new THREE.Quaternion();
      this.point = new THREE.Vector3();
      this.scale = new THREE.Vector3();

      // Flat layers painted in a fixed order instead of by depth, so nothing can flicker.
      const layer = (canvas, width, height, order) => {
        const map = new THREE.CanvasTexture(canvas);
        map.colorSpace = THREE.SRGBColorSpace;
        map.anisotropy = 4;
        renderer.initTexture(map);   // send it to the graphics chip now, not in the middle of the reveal
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({
          map, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
        }));
        mesh.renderOrder = order;
        this.el.object3D.add(mesh);
        return mesh;
      };
      this.ring = layer(wheelCanvas(), 2 * WHEEL_R, 2 * WHEEL_R, 1);
      this.halo = layer(haloCanvas(), 4 * BADGE_R, 4 * BADGE_R, 2);
      this.badge = layer(badgeCanvas(), 2 * BADGE_R, 2 * BADGE_R, 3);
      const full = 1 + 2 * TILE_MARGIN / TILE_PX;
      const width = TILE_W * full;
      const height = TILE_H + TILE_W * (full - 1);
      const glow = tileGlowCanvas();
      const canvases = tileCanvases();
      this.tiles = SYSTEMS.map((s, i) => ({
        card: layer(canvases[i], width, height, 10),
        glow: s.demoUrl && layer(glow, width, height, 10),
      }));
      this.pose();
    },

    // From the start of the reveal, or from its end with only the wheel and badge showing.
    set(revealed) {
      this.handedOff = revealed;
      this.time = revealed ? ORBIT_END + FLY_TIME + 200 : 0;
      this.pose();
    },

    // Not named play and pause: A-Frame calls those itself, before the card has been found.
    go() {
      this.playing = true;
      this.pose();
    },

    halt() { this.playing = false; },

    tick(_, delta) {
      if (!this.playing) return;
      // A slow frame stretches the reveal instead of skipping part of it.
      if (!reducedMotion.matches || !this.handedOff) this.time += Math.min(delta, 100);
      this.pose();
      if (!this.handedOff && this.time >= ORBIT_END) {
        this.handedOff = true;
        showMenu(this.tiles.map((tile) => this.onScreen(tile.card)));
      }
    },

    // Where a tile is on the screen, in CSS pixels, without the margin of its canvas.
    onScreen(mesh) {
      const { camera, canvas } = this.el.sceneEl;
      mesh.updateWorldMatrix(true, false);
      const corner = (x, y) => {
        this.point.set(x, y, 0).applyMatrix4(mesh.matrixWorld).project(camera);
        return [(this.point.x + 1) / 2 * canvas.clientWidth, (1 - this.point.y) / 2 * canvas.clientHeight];
      };
      const [left, top] = corner(-TILE_W / 2, TILE_H / 2);
      const [right, bottom] = corner(TILE_W / 2, -TILE_H / 2);
      return { x: (left + right) / 2, y: (top + bottom) / 2, width: right - left, height: bottom - top };
    },

    // Puts a billboard at a screen position (CSS pixels), at a distance z in front of the camera.
    place(mesh, x, y, z, size) {
      const { camera, canvas } = this.el.sceneEl;
      const p = camera.projectionMatrix.elements;
      this.point.set(
        (x / canvas.clientWidth * 2 - 1) * z / p[0],
        (1 - y / canvas.clientHeight * 2) * z / p[5],
        -z,
      ).applyMatrix4(camera.matrixWorld);
      mesh.position.copy(this.el.object3D.worldToLocal(this.point));
      mesh.quaternion.copy(this.turn);
      mesh.scale.setScalar(Math.max(0.001, size));
    },

    pose() {
      const { camera, canvas } = this.el.sceneEl;
      const t = this.time;
      const still = reducedMotion.matches;
      const after = t - ORBIT_END;
      // Softer once the menu is in front. Dimmed, not see-through: the printed wheel would show under it.
      const calm = 1 - 0.45 * clamp(after / FLY_TIME);

      const lift = easeOut(t / SPIN_END);
      this.ring.position.z = WHEEL_Z * lift;
      this.ring.rotation.z = -2 * Math.PI * lift;
      this.ring.scale.setScalar(1 + (WHEEL_SCALE - 1) * lift);
      this.ring.material.color.setScalar(calm);

      const rise = (t - SPIN_END) / (BADGE_END - SPIN_END);
      this.badge.visible = rise > 0;
      this.halo.visible = rise > 0;
      this.tiles.forEach(({ card, glow }) => { card.visible = false; if (glow) glow.visible = false; });
      if (rise <= 0 || !camera) return;

      // Billboard: undo the printed card's own turn, then take the camera's.
      this.el.object3D.updateWorldMatrix(true, false);
      this.el.object3D.getWorldQuaternion(this.turn).invert();
      this.turn.multiply(camera.getWorldQuaternion(this.cameraTurn));

      // The badge's anchor above the hub: its screen position, distance, and pixels per unit there.
      this.point.set(0, 0, BADGE_Z * easeOut(rise));
      this.el.object3D.localToWorld(this.point).applyMatrix4(camera.matrixWorldInverse);
      const p = camera.projectionMatrix.elements;
      const z = -this.point.z;
      if (z <= 0) return;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const hubX = (this.point.x * p[0] / z + 1) / 2 * w;
      const hubY = (1 - this.point.y * p[5] / z) / 2 * h;
      const worldUnit = this.scale.setFromMatrixScale(this.el.object3D.matrixWorld).x;
      const unit = worldUnit * p[5] / z * h / 2;

      const float = still ? 0 : wave(t - BADGE_END, 3000) * clamp((t - BADGE_END) / 500);
      const pop = easeOutBack(rise);
      this.place(this.badge, hubX, hubY - 0.014 * unit * float, z, pop);
      this.place(this.halo, hubX, hubY - 0.014 * unit * float, z, pop * (1 + 0.05 * float));
      this.badge.material.color.setScalar(calm);
      this.halo.material.opacity = calm * clamp(rise);

      const orbit = t - BADGE_END;
      if (orbit <= 0 || after >= FLY_TIME) return;

      // Tiles are laid out in screen pixels: readable however far away the card is, and never off
      // the edge. If the badge is near an edge, the orbit narrows first and then shifts over.
      const size = clamp(unit, Math.min(0.62 * Math.min(w, h), 420), 0.83 * w);
      const halfW = TILE_W / 2 * size * 1.08 + 8;
      const halfH = TILE_H / 2 * size * 1.08 + 8;
      const top = 64;   // below Close and the sound button
      const rx = Math.min(clamp(Math.min(hubX, w - hubX) - halfW, 0.36 * size, ORBIT_X * size), w / 2 - halfW);
      const ry = Math.min(ORBIT_Y * size, (h - top) / 2 - halfH);
      const midX = clamp(hubX, rx + halfW, w - rx - halfW);
      const midY = clamp(hubY, top + ry + halfH, h - ry - halfH);
      const turned = easeInOut(orbit / (ORBIT_END - BADGE_END));   // one full turn
      const pulse = still ? 0.8 : 0.35 + 0.325 * (1 - Math.cos(t / GLOW_TIME * 2 * Math.PI));
      const angles = evenAngles(rx, ry);

      this.tiles.forEach(({ card, glow }, i) => {
        const out = easeOut((orbit - i * EMERGE_STAGGER) / EMERGE_TIME);
        const shown = 1 - clamp((after - 60 - i * FLY_STAGGER) / 160);   // its HTML twin has taken over
        if (out <= 0 || shown <= 0) return;
        const a = angles((i + 0.5) / SYSTEMS.length + turned);
        const x = midX + rx * Math.sin(a);
        const y = midY - ry * Math.cos(a);
        const depth = z + ORBIT_DEPTH * Math.cos(a) * worldUnit * out;
        for (const mesh of [glow, card]) {
          if (!mesh) continue;
          mesh.visible = true;
          mesh.renderOrder = 100 - Math.round(50 * Math.cos(a)) + (mesh === card ? 0.5 : 0);
          mesh.material.opacity = shown * clamp(out * 3) * (mesh === glow ? pulse : 1);
          this.place(mesh, hubX + (x - hubX) * out, hubY + (y - hubY) * out, depth, out * size / unit);
        }
      });
    },
  });
}

// Equal steps along the edge of an ellipse. Equal angles would crowd the tiles at its narrow ends.
function evenAngles(rx, ry) {
  const steps = 96;
  const length = [0];
  for (let k = 0; k < steps; k++) {
    const a = (k + 0.5) / steps * 2 * Math.PI;
    length.push(length[k] + Math.hypot(rx * Math.cos(a), ry * Math.sin(a)));
  }
  return (turns) => {
    const goal = (turns % 1) * length[steps];
    let k = 1;
    while (k < steps && length[k] < goal) k++;
    return (k - 1 + (goal - length[k - 1]) / (length[k] - length[k - 1])) / steps * 2 * Math.PI;
  };
}

function buildScene() {
  registerWheel();
  const scene = make('a-scene', {
    /* autoStart is off so that Close and Start AR can stop and restart the camera cleanly.
       Steadiness, measured on a noisy hand-held recording of the card:
       - filterMinCF sets the smoothing. At 0.0001 content trailed the card by about 28px in a quick
         move and took over 3s to settle. 0.0008 shakes no more to the eye (0.3px) and settles at once.
       - filterBeta loosens the smoothing during fast moves. MindAR applies it to each number of the
         pose separately, so larger values let the parts drift apart and bring the shake back.
       - missTolerance: frames without the card before the content is hidden, so a blurred frame or a
         passing finger does not make it flicker. MindAR's own default is 5.
       - warmupTolerance: good frames needed before it shows. The first pose is already steady. */
    'mindar-image': `imageTargetSrc: ${TARGET}; uiScanning: no; uiLoading: no; uiError: no; filterMinCF: 0.0008; filterBeta: 0.001; missTolerance: 12; warmupTolerance: 3; autoStart: false`,
    embedded: '',
    'vr-mode-ui': 'enabled: false',
    'xr-mode-ui': 'enabled: false',   // the name A-Frame 1.5 uses
    'device-orientation-permission-ui': 'enabled: false',
    'loading-screen': 'enabled: false',
    light: 'defaultLightsEnabled: false',
    renderer: 'colorManagement: true; alpha: true; antialias: true',
  });
  make('a-camera', { position: '0 0 0', 'look-controls': 'enabled: false', 'wasd-controls': 'enabled: false' }, scene);
  const target = make('a-entity', { 'mindar-image-target': 'targetIndex: 0' }, scene);
  wheel = make('a-entity', { 'konark-wheel': '', position: `${WHEEL_X} 0 0` }, target);

  target.addEventListener('targetFound', () => {
    if (!live) return;
    tracking = true;
    clearTimeout(hintTimer);
    setStatus('');
    $('ar-guide').hidden = true;
    const scenery = wheel.components['konark-wheel'];
    if (!menuOpen && (reducedMotion.matches || (introPlayed && !revealing))) showMenu();
    if (!menuOpen) introPlayed = revealing = true;
    scenery.go();
  });
  target.addEventListener('targetLost', () => {
    if (!live) return;
    tracking = false;
    wheel.components['konark-wheel'].halt();
    if (menuOpen) return;   // the menu does not need the card
    setStatus(HOLD_FLAT);
    hintTimer = setTimeout(showMenu, LOST_TIME);
  });
  return scene;
}

/* ---------- AR: the menu ---------- */

let wheel = null;
let menuOpen = false;
let revealing = false;     // the reveal has started, or Replay is waiting for the card
let confettiDone = false;  // one burst per page visit
let landTimer = 0;
let flights = [];

function drawMenu() {
  SYSTEMS.forEach((s, i) => {
    const li = document.createElement('li');
    const button = make('button', { type: 'button', 'aria-haspopup': 'dialog', class: 'tile' }, li);
    button.style.setProperty('--c', s.color);
    button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[i]}"/></svg>`;
    button.append(s.name);
    if (s.demoUrl) {
      button.classList.add('demo');
      button.append(' ', demoBadge());
    }
    button.addEventListener('click', () => openSheet(s));
    $('menu-grid').append(li);
  });
}

// from: where each AR tile is on the screen. Without it the menu just fades in.
function showMenu(from) {
  clearTimeout(hintTimer);
  setStatus('');
  $('ar-guide').hidden = true;
  introPlayed = menuOpen = true;
  revealing = false;
  if (!from) wheel.components['konark-wheel'].set(true);
  $('ar-menu').hidden = false;
  $('ar-bar').classList.add('up');
  if (reducedMotion.matches) return;

  const stage = $('ar-stage').getBoundingClientRect();
  const slots = [...$('menu-grid').children].map((li) => [li, li.getBoundingClientRect()]);
  flights = slots.flatMap(([li, slot], i) => {
    if (!from) return li.animate({ opacity: [0, 1] }, { duration: 400, easing: 'ease-out' });
    const start = from[i];
    const x = stage.left + start.x - (slot.left + slot.width / 2);
    const y = stage.top + start.y - (slot.top + slot.height / 2);
    const delay = i * FLY_STAGGER;
    return [
      li.animate(
        { transform: [`translate(${x}px, ${y}px) scale(${start.width / slot.width}, ${start.height / slot.height})`, 'none'] },
        { duration: FLY_TIME - FLY_STAGGER * (SYSTEMS.length - 1), delay, easing: 'cubic-bezier(.5, 0, .2, 1)', fill: 'backwards' },
      ),
      li.animate({ opacity: [0, 1] }, { duration: 120, delay, fill: 'backwards' }),
    ];
  });
  landTimer = setTimeout(celebrate, from ? FLY_TIME : 400);
}

function hideMenu() {
  clearTimeout(landTimer);
  flights.forEach((flight) => flight.cancel());
  flights = [];
  menuOpen = false;
  $('ar-menu').hidden = true;
  $('ar-bar').classList.remove('up');
}

function replay() {
  hideMenu();
  $('ar-close').focus({ preventScroll: true });
  revealing = true;
  const scenery = wheel.components['konark-wheel'];
  scenery.set(false);
  if (tracking) return scenery.go();
  $('ar-guide').hidden = false;
  setStatus('Point at the wheel side of the card');
  hintTimer = setTimeout(showMenu, 10000);   // no card: bring the menu back
}

/* ---------- Confetti ---------- */

function celebrate() {
  if (confettiDone || reducedMotion.matches) return;
  confettiDone = true;
  if (music) music.chime();

  const canvas = make('canvas', { class: 'confetti', 'aria-hidden': 'true' }, $('ar'));
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  const dpr = Math.min(2, window.devicePixelRatio);
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const c = canvas.getContext('2d');
  const colors = [...SYSTEMS.map((s) => s.color), SAFFRON];
  const any = (low, high) => low + Math.random() * (high - low);
  const pieces = Array.from({ length: 72 }, (_, i) => ({
    color: colors[i % colors.length],
    x: w * any(0.3, 0.7),
    y: h * any(0.3, 0.4),
    vx: w * any(-0.55, 0.55),
    vy: h * any(-0.6, -0.15),
    size: any(6, 11),
    spin: any(-7, 7),
    phase: any(0, 6),
    life: any(1.9, 2.4),
  }));
  const start = performance.now();
  requestAnimationFrame(function draw(now) {
    const t = Math.max(0, now - start) / 1000;
    if (t > 2.4 || $('ar').hidden) return canvas.remove();
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, w, h);
    for (const p of pieces) {
      if (t >= p.life) continue;
      const drag = (1 - Math.exp(-2 * t)) / 2;   // the push fades, then the pieces drift down
      c.save();
      c.globalAlpha = Math.min(1, (p.life - t) / 0.8);
      c.translate(p.x + p.vx * drag + 10 * Math.sin(3 * t + p.phase), p.y + p.vy * drag + 0.13 * h * t * t);
      c.rotate(p.phase + p.spin * t);
      c.scale(1, Math.cos(p.phase + 5 * t));     // tumbling
      c.fillStyle = p.color;
      c.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
      c.restore();
    }
    requestAnimationFrame(draw);
  });
}

/* ---------- Music ---------- */

// Four slow chords, as frequencies in Hz: Fmaj9, Am7, Cmaj9, G6.
const CHORDS = [
  [174.61, 220, 261.63, 392],
  [220, 261.63, 329.63, 392],
  [130.81, 196, 293.66, 329.63],
  [196, 246.94, 293.66, 329.63],
];
const CHORD_TIME = 7;      // seconds
const VOLUME = 0.06;
let music = null;          // exists only while AR is open with the sound on

// Everything is computed from oscillators and noise: there are no sound files.
function makeMusic(context) {
  const out = context.createGain();
  out.gain.setValueAtTime(0, context.currentTime);
  out.gain.linearRampToValueAtTime(VOLUME, context.currentTime + 2);
  out.connect(context.destination);

  // Gentle reverb: three seconds of fading noise as the echo of a soft room.
  const length = 3 * context.sampleRate;
  const echo = context.createBuffer(2, length, context.sampleRate);
  for (let side = 0; side < 2; side++) {
    const data = echo.getChannelData(side);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3;
  }
  const reverb = context.createConvolver();
  reverb.buffer = echo;
  const wet = context.createGain();
  wet.gain.value = 0.6;
  reverb.connect(wet).connect(out);

  const soften = context.createBiquadFilter();
  soften.type = 'lowpass';
  soften.frequency.value = 900;
  soften.connect(out);
  soften.connect(reverb);

  function note(type, frequency, start, attack, hold, release, level, to) {
    const tone = context.createOscillator();
    const gain = context.createGain();
    tone.type = type;
    tone.frequency.value = frequency;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(level, start + attack);
    gain.gain.setValueAtTime(level, start + attack + hold);
    gain.gain.setTargetAtTime(0, start + attack + hold, release / 4);
    tone.connect(gain).connect(to);
    tone.start(start);
    tone.stop(start + attack + hold + release * 1.5);
  }

  return {
    context,
    out,
    next: context.currentTime + 0.1,
    count: 0,
    // Adds chords until a little beyond `until`, in seconds on the context's own clock.
    schedule(until) {
      while (this.next < until) {
        for (const f of CHORDS[this.count++ % CHORDS.length]) {
          note('triangle', f * 0.9985, this.next, 3, 2.5, 5, 0.13, soften);
          note('sine', f * 1.0015, this.next, 3, 2.5, 5, 0.13, soften);
        }
        this.next += CHORD_TIME;
      }
    },
    chime() {
      [1046.5, 1318.5, 1568, 2093].forEach((f, i) => {
        const at = context.currentTime + 0.02 + i * 0.09;
        note('sine', f, at, 0.006, 0, 1.8, 0.22, out);
        note('sine', f, at, 0.006, 0, 1.8, 0.2, reverb);
        note('sine', f * 2.76, at, 0.004, 0, 0.5, 0.04, reverb);   // the glint of a small bell
      });
    },
  };
}

const soundWanted = () => {
  try { return localStorage.getItem('card-sound') !== 'off'; } catch { return soundChoice; }
};
let soundChoice = true;    // used where the browser blocks storage

// Browsers allow sound only from a tap, so this runs directly in the click handlers.
function startMusic() {
  const Context = window.AudioContext || window.webkitAudioContext;
  if (music || !Context) return;
  try {
    const mine = music = makeMusic(new Context());
    mine.context.resume();
    mine.schedule(mine.context.currentTime + 2);
    mine.timer = setInterval(() => mine.schedule(mine.context.currentTime + 2), 1000);
  } catch (error) {
    console.error(error);   // silence is fine
    music = null;
  }
}

function stopMusic() {
  if (!music) return;
  const { context, out, timer } = music;
  music = null;
  clearInterval(timer);
  out.gain.cancelScheduledValues(context.currentTime);
  out.gain.setTargetAtTime(0, context.currentTime, 0.08);   // a short fade, so it does not click
  setTimeout(() => context.close(), 400);
}

function showSound() {
  const on = soundWanted();
  $('ar-sound').setAttribute('aria-label', on ? 'Turn sound off' : 'Turn sound on');
  $('ar-sound').querySelector('use').setAttribute('href', on ? '#i-sound' : '#i-mute');
}

function toggleSound() {
  soundChoice = !soundWanted();
  try { localStorage.setItem('card-sound', soundChoice ? 'on' : 'off'); } catch { /* remembered until reload */ }
  if (soundChoice) startMusic(); else stopMusic();
  showSound();
}

/* ---------- AR: start and stop ---------- */

const HOLD_FLAT = 'Hold the card flat and in good light';
let scene = null;
let live = false;          // camera and tracking are running
let attempt = 0;           // goes up on every start and close, so stale async work can tell
let settling = null;       // resolves when MindAR has finished starting up
let hintTimer = 0;
const libraries = new Map();   // script address -> promise

function setStatus(text) { $('ar-status').textContent = text; }

class ArError extends Error {}

function loadLibraries() {
  return Promise.all(LIBRARIES.map(loadScript)).catch((error) => {
    console.error(error);
    // MindAR needs A-Frame, so if A-Frame failed, fetch both again on the next tap.
    if (!window.AFRAME) libraries.clear();
    throw new ArError('The AR view could not load. Check your internet connection and tap Start AR again.');
  });
}

function loadScript(src) {
  if (!libraries.has(src)) {
    libraries.set(src, new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.async = false;   // download together, run in order
      script.onload = resolve;
      script.onerror = () => {
        script.remove();
        libraries.delete(src);   // let the next tap try again
        reject(new Error(`Could not load ${src}`));
      };
      document.head.append(script);
    }));
  }
  return libraries.get(src);
}

async function checkTarget() {
  const response = await fetch(TARGET, { method: 'HEAD' }).catch(() => null);
  if (!response) throw new ArError('The AR view could not load. Check your internet connection and tap Start AR again.');
  if (!response.ok) {
    console.error(`AR target missing: put the compiled file at card/${TARGET.slice(2)}`);
    throw new ArError('AR isn\'t available right now. You can still call, message or save my contact below.');
  }
}

function startCamera() {
  const system = scene.systems['mindar-image-system'];
  return new Promise((resolve, reject) => {
    const done = (event) => {
      scene.removeEventListener('arReady', done);
      scene.removeEventListener('arError', done);
      if (event.type === 'arReady') resolve();
      else {
        system.video.remove();
        reject(new ArError('The camera didn\'t open. Allow camera access for this site in your browser settings, then tap Start AR again. Everything else on this page works without it.'));
      }
    };
    scene.addEventListener('arReady', done);
    scene.addEventListener('arError', done);
    system.start();
    // Runs before MindAR's own listener. If the visitor closed AR while the permission prompt
    // was open, switch the camera straight off and never start tracking.
    const mine = attempt;
    system.video.addEventListener('loadedmetadata', (event) => {
      if (mine === attempt) return;
      event.stopImmediatePropagation();
      stopTracks(system.video);
      system.video.remove();
      resolve();
    });
  });
}

function stopTracks(video) {
  if (video && video.srcObject) video.srcObject.getTracks().forEach((track) => track.stop());
}

async function startAR() {
  $('ar-error').textContent = '';
  if (!window.isSecureContext) {
    return showError('The camera only works on a secure page. Open https://memorylineai.com/card and try again.');
  }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    return showError('This browser can\'t open the camera. Open memorylineai.com/card in Chrome or Safari.');
  }

  if (soundWanted()) startMusic();
  const mine = ++attempt;
  const stale = () => mine !== attempt;
  $('landing').hidden = true;
  $('ar').hidden = false;
  $('ar-guide').hidden = true;
  $('ar-close').focus({ preventScroll: true });
  setStatus('Starting the camera…');
  hintTimer = setTimeout(() => setStatus('Still starting. This can take a little longer on a slow connection.'), 12000);

  try {
    await Promise.all([
      loadLibraries(),
      checkTarget(),
      document.fonts.load('600 100px "Space Grotesk"').catch(() => {}),   // for the canvas labels
      document.fonts.load('500 60px Inter').catch(() => {}),
    ]);
    if (settling) await settling.catch(() => {});
    if (stale()) return;

    if (scene) {
      scene.renderer.setAnimationLoop(scene.render);
      scene.resize();
    } else {
      scene = buildScene();
      const started = new Promise((resolve) => scene.addEventListener('renderstart', resolve, { once: true }));
      $('ar-stage').append(scene);
      await started;
      scene.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));   // sharper costs frames, not looks
      if (stale()) return;
    }

    settling = startCamera();
    await settling;
    settling = null;
    if (stale()) return;

    forgetCard();
    live = true;
    clearTimeout(hintTimer);
    $('ar-guide').hidden = false;
    setStatus('Point at the wheel side of the card');
    hintTimer = setTimeout(() => setStatus(HOLD_FLAT), 12000);
  } catch (error) {
    settling = null;
    if (stale()) return;
    console.error(error);
    closeAR();
    showError(error instanceof ArError ? error.message : 'AR could not start on this phone. Everything else on this page still works.');
  }
}

// MindAR can report one last "found" just after it is stopped. Left alone, it would think the card
// is already in view on the next start and never announce it.
function forgetCard() {
  const target = scene.querySelector('[mindar-image-target]').components['mindar-image-target'];
  if (target) target.updateWorldMatrix(null);
  tracking = false;
}

function closeAR() {
  attempt++;
  clearTimeout(hintTimer);
  stopMusic();
  const system = scene && scene.systems['mindar-image-system'];
  if (live) {
    system.stop();
  } else if (settling) {
    // MindAR's stop() fails until start-up is over: turn the camera off now, finish the rest later.
    stopTracks(system.video);
    settling.then(() => { if (system.controller) system.controller.dispose(); system.video.remove(); }, () => {});
  }
  live = false;
  if (scene) forgetCard();
  if (scene && scene.renderer) scene.renderer.setAnimationLoop(null);   // no drawing behind the landing view
  if ($('sheet').open) closeSheet();
  setStatus('');
  hideMenu();
  revealing = false;
  if (wheel) wheel.components['konark-wheel'].halt();
  $('ar').hidden = true;
  $('landing').hidden = false;
  $('start-ar').focus({ preventScroll: true });
}

function showError(message) {
  $('ar-error').textContent = message;
  $('ar-error').scrollIntoView({ block: 'nearest' });
}

/* ---------- Wire up ---------- */

drawWheel();
drawList();
drawMenu();
showSound();
const barContacts = $('contacts').cloneNode(true);
barContacts.removeAttribute('id');
$('ar-bar').append(barContacts);

$('start-ar').addEventListener('click', startAR);
$('ar-close').addEventListener('click', closeAR);
$('ar-replay').addEventListener('click', replay);
$('ar-sound').addEventListener('click', toggleSound);
$('sheet-close').addEventListener('click', closeSheet);
$('sheet').addEventListener('click', (event) => {
  // A tap on the dimmed area closes the sheet, but not the same tap that opened it.
  if (event.target === $('sheet') && performance.now() - sheetOpenedAt > 400) closeSheet();
});
document.addEventListener('visibilitychange', () => {
  if (music) music.context[document.hidden ? 'suspend' : 'resume']();
  // iPhones pause the camera picture when the visitor comes back from a call or WhatsApp.
  if (!document.hidden && live) scene.systems['mindar-image-system'].video.play().catch(() => {});
});
