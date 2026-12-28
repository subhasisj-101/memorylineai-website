'use strict';

/* The eight systems, clockwise from 12 o'clock, as printed on the card.
   Edit names and text here: the wheel, the list, the AR cards and the sheet all read from this.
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
const MODELS = { ai: './assets/ai.glb', title: './assets/title.glb' };
const NAVY = '#0F1B33';
const SAFFRON = '#F2A541';
const CREAM = '#F5EBDD';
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
      const badge = document.createElement('span');
      badge.className = 'badge';
      badge.textContent = 'Live demo';
      label.append(s.name, ' ', badge);
      button.replaceChildren(chip, label);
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

/* ---------- AR: wheel scene ---------- */

// Units: 1 = width of the card target. Everything sits around the printed wheel's centre:
// x is right and y is up along the card, z is off the card towards the viewer.
const WHEEL_X = -0.194;
const AI_UPRIGHT = 70;         // degrees "AI" stands up from the card
const TITLE_UPRIGHT = 45;      // the title leans back further, so it also reads from straight above
const PEDESTAL_Z = 0.05;
const AI_HEIGHT = 0.22;
const TITLE_WIDTH = 0.9;
const TITLE_UP = 0.31;         // from the foot of "AI" to the foot of the title, along the upright
const TITLE_BACK = 0.03;       // behind "AI"
const TITLE_RIGHT = 0.08;      // keeps the first letters on screen: the wheel is left of the card's centre
const ORBIT = 0.3;
const ORBIT_Z = 0.08;
const CARD_W = 0.17;
const CARD_H = 0.11;

// Milliseconds
const SPIN_END = 1200;
const AI_END = 2000;
const TITLE_END = 2600;
const INTRO_END = 3400;
const STAGGER = 40;
const CARD_TIME = INTRO_END - TITLE_END - STAGGER * (SYSTEMS.length - 1);
const ORBIT_TIME = 18000;

function midAngle(i) { return (i + 0.5) * STEP * Math.PI / 180; }   // clockwise from 12 o'clock
const clamp = (v) => Math.min(1, Math.max(0, v));
const easeOut = (v) => 1 - (1 - clamp(v)) ** 3;
const easeOutBack = (v) => 1 + 2.70158 * (clamp(v) - 1) ** 3 + 1.70158 * (clamp(v) - 1) ** 2;
const wave = (ms, period) => Math.sin(ms / period * 2 * Math.PI);

let introPlayed = false;   // the intro runs once per page visit
let tracking = false;      // the card is in view
let fingerDown = false;    // holds the orbit still while the visitor aims at a card

function make(tag, attributes, parent) {
  const el = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) el.setAttribute(name, value);
  if (parent) parent.append(el);
  return el;
}

/* Everything written in the scene is either a .glb model or drawn on canvas:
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

function cardCanvases() {
  const w = 512;
  const h = Math.round(w * CARD_H / CARD_W);
  const labels = SYSTEMS.map((s) => {
    // Break at the last space, so "Hotel & Restaurant" becomes "Hotel &" / "Restaurant".
    const cut = s.name.lastIndexOf(' ');
    return cut < 0 ? [s.name] : [s.name.slice(0, cut), s.name.slice(cut + 1)];
  });
  // One text size for all cards: the largest at which the longest line still fits.
  const ruler = newCanvas(1, 1);
  ruler.font = '600 100px "Space Grotesk", sans-serif';
  const longest = Math.max(...labels.flat().map((line) => ruler.measureText(line).width));
  const size = Math.floor(Math.min(80, 100 * (w - 48) / longest));

  return SYSTEMS.map((s, i) => {
    const c = newCanvas(w, h);
    const r = 44;
    c.fillStyle = s.color;
    c.fill(new Path2D(`M${r} 0H${w - r}A${r} ${r} 0 0 1 ${w} ${r}V${h - r}A${r} ${r} 0 0 1 ${w - r} ${h}H${r}A${r} ${r} 0 0 1 0 ${h - r}V${r}A${r} ${r} 0 0 1 ${r} 0Z`));

    // Icon above the name, the pair centred on the card.
    const lines = labels[i];
    const icon = lines.length > 1 ? 128 : 160;
    const gap = 10;
    const top = (h - icon - gap - lines.length * size) / 2;
    c.save();
    c.translate((w - icon) / 2, top);
    c.scale(icon / 24, icon / 24);
    c.strokeStyle = NAVY;
    c.lineWidth = 2.3;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.stroke(new Path2D(ICONS[i]));
    c.restore();

    c.fillStyle = NAVY;
    c.font = `600 ${size}px "Space Grotesk", sans-serif`;
    lines.forEach((line, n) => c.fillText(line, w / 2, top + icon + gap + (n + 0.54) * size));
    return c.canvas;
  });
}

// Flat stand-ins with the same size and origin as the models, for when a .glb does not load.
const FLAT = {
  ai(parent) {
    const c = newCanvas(512, 440);
    c.font = '600 600px "Space Grotesk", sans-serif';
    c.textBaseline = 'alphabetic';
    c.fillStyle = SAFFRON;
    c.fillText('AI', 256, 430, 500);
    flatText(parent, c.canvas, 512 / 440, 1);
  },
  title(parent) {
    const c = newCanvas(1024, 150);
    c.textBaseline = 'alphabetic';
    c.fillStyle = SAFFRON;
    c.font = '600 58px "Space Grotesk", sans-serif';
    c.fillText('AI-POWERED'.split('').join('\u200A\u200A'), 512, 52);
    c.fillStyle = CREAM;
    c.font = '600 90px "Space Grotesk", sans-serif';
    c.fillText('MANAGEMENT SYSTEMS', 512, 142, 1016);
    flatText(parent, c.canvas, 1, 150 / 1024);
  },
};

function flatText(parent, canvas, width, height) {
  make('a-plane', { width, height, position: `0 ${height / 2} 0` }, parent)
    .setAttribute('material', { shader: 'flat', side: 'double', src: canvas, transparent: true });
}

// Start AR calls this straight away, so the models download alongside the libraries and camera.
const modelFiles = {};
function fetchModels() {
  for (const [name, src] of Object.entries(MODELS)) {
    modelFiles[name] ||= new Promise((resolve, reject) => {
      setTimeout(() => reject(new Error(`${src} took too long`)), 15000);
      fetch(src).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(`${src}: ${r.status}`)))).then(resolve, reject);
    });
    modelFiles[name].catch(() => { delete modelFiles[name]; });   // so the next tap can try again
  }
}

async function addModel(name, parent) {
  try {
    if (!modelFiles[name]) throw new Error(`${MODELS[name]} did not load`);
    const gltf = await new AFRAME.THREE.GLTFLoader().parseAsync(await modelFiles[name], '');
    parent.setObject3D('mesh', gltf.scene);
  } catch (error) {
    console.error(`3D text replaced by flat text. ${error}`);
    FLAT[name](parent);
  }
}

// A few soft studio lights for the 3D text to reflect. Without them glossy material looks matte.
function studioReflections() {
  const c = newCanvas(256, 128);   // the full surroundings: left to right, sky to floor
  c.fillStyle = '#20242C';
  c.fillRect(0, 0, 256, 128);
  c.fillStyle = '#FFFFFF';   // overhead: picked out by the bevels and top edges
  [[20, 14, 90, 16], [150, 14, 80, 16]].forEach((lamp) => c.fillRect(...lamp));
  c.fillStyle = '#8A8A8A';   // low and dimmer: seen in the letter faces, so they keep their colour
  [[0, 84, 70, 14], [96, 84, 50, 14], [176, 84, 80, 14]].forEach((lamp) => c.fillRect(...lamp));
  const texture = new AFRAME.THREE.CanvasTexture(c.canvas);
  texture.mapping = AFRAME.THREE.EquirectangularReflectionMapping;
  texture.colorSpace = AFRAME.THREE.SRGBColorSpace;
  return texture;
}

function registerWheel() {
  if (AFRAME.components['konark-wheel']) return;
  AFRAME.registerComponent('konark-wheel', {
    init() {
      const { THREE } = AFRAME;
      this.time = 0;
      this.orbit = 0;
      this.playing = false;
      this.parentTurn = new THREE.Quaternion();
      this.cameraTurn = new THREE.Quaternion();

      // Stage: the flat colour wheel
      this.ring = make('a-entity', {}, this.el);
      SYSTEMS.forEach((s, i) => make('a-ring', {
        'radius-inner': 0.08,
        'radius-outer': 0.205,
        // A-Frame measures counter-clockwise from 3 o'clock; the card goes clockwise from 12.
        'theta-start': 90 - (i + 1) * STEP + GAP / 2,
        'theta-length': STEP - GAP,
        'segments-theta': 16,
        material: `shader: flat; side: double; color: ${s.color}`,
      }, this.ring));

      this.pedestal = make('a-entity', {}, this.el);
      make('a-cylinder', {
        radius: 0.075, height: 0.02, rotation: '90 0 0', material: `color: ${NAVY}; roughness: 0.5`,
      }, this.pedestal);
      make('a-torus', {
        radius: 0.075, 'radius-tubular': 0.005, 'segments-tubular': 48, position: '0 0 0.01',
        material: `color: ${SAFFRON}; metalness: 0.3; roughness: 0.35`,
      }, this.pedestal);

      // Two hinges at the foot of "AI". The title swings on its own, longer arm.
      this.aiHinge = make('a-entity', {}, this.el);
      this.ai = make('a-entity', {}, this.aiHinge);
      this.titleHinge = make('a-entity', {}, this.el);
      this.title = make('a-entity', {}, this.titleHinge);
      this.modelsReady = false;
      Promise.all([addModel('ai', this.ai), addModel('title', this.title)])
        .then(() => { this.modelsReady = true; });

      const canvases = cardCanvases();
      this.cards = SYSTEMS.map((s, i) => {
        const card = make('a-plane', { class: 'clickable', width: CARD_W, height: CARD_H }, this.el);
        card.setAttribute('material', { shader: 'flat', src: canvases[i], anisotropy: 4, transparent: true, alphaTest: 0.1 });
        // Larger touch area, never drawn: on a phone the card itself is only about 30px tall.
        make('a-plane', {
          class: 'clickable', width: 0.2, height: 0.17, position: '0 0 -0.002', material: 'shader: flat; visible: false',
        }, card);
        return card;
      });
      this.el.addEventListener('click', (event) => {
        const hit = event.detail.intersection;
        if (hit && tracking && this.time >= INTRO_END) openSheet(SYSTEMS[this.nearestCard(hit.point)]);
      });
      this.pose();
    },

    // Touch areas of neighbouring cards can overlap, so go by the card centre nearest the finger.
    nearestCard(point) {
      const { camera } = this.el.sceneEl;
      const tap = point.clone().project(camera);
      const distances = this.cards.map((card) => {
        const p = card.object3D.getWorldPosition(point.clone()).project(camera);
        return Math.hypot((p.x - tap.x) * camera.aspect, p.y - tap.y);
      });
      return distances.indexOf(Math.min(...distances));
    },

    // First sighting plays the intro; later ones, and reduced motion, go straight to the end.
    show() {
      if (introPlayed || reducedMotion.matches) this.time = Math.max(this.time, INTRO_END);
      introPlayed = true;
      this.playing = true;
      this.pose();
    },

    hide() { this.playing = false; },

    tick(_, delta) {
      if (!this.playing) return;
      // A slow frame stretches the intro instead of skipping part of it.
      const step = Math.min(delta, 100);
      if (!reducedMotion.matches) {
        if (this.time >= INTRO_END && !fingerDown && !$('sheet').open) this.orbit += step / ORBIT_TIME * 2 * Math.PI;
        this.time += step;
        // On a slow connection the wheel waits here until the 3D text has arrived.
        if (!this.modelsReady) this.time = Math.min(this.time, SPIN_END);
      }
      this.pose();
    },

    pose() {
      const t = this.time;
      const idle = reducedMotion.matches ? 0 : Math.max(0, t - AI_END);

      const lift = easeOut(t / SPIN_END);
      this.ring.object3D.position.z = 0.04 * lift;
      this.ring.object3D.rotation.z = -2 * Math.PI * lift;

      const rise = (t - SPIN_END) / (AI_END - SPIN_END);
      this.pedestal.object3D.visible = rise > 0;
      this.pedestal.object3D.position.z = PEDESTAL_Z * easeOut(rise);

      this.hinge(this.aiHinge, AI_UPRIGHT, rise);
      this.aiHinge.object3D.position.z += 0.01 * wave(idle, 3000);
      this.ai.object3D.scale.setScalar(AI_HEIGHT);
      this.ai.object3D.rotation.y = 8 * Math.PI / 180 * wave(idle, 5000);

      this.hinge(this.titleHinge, TITLE_UPRIGHT, (t - AI_END) / (TITLE_END - AI_END));
      this.title.object3D.scale.setScalar(TITLE_WIDTH);
      this.title.object3D.position.set(TITLE_RIGHT, TITLE_UP, -TITLE_BACK);

      // MindAR's near plane is so close that thin edges flicker on phones with coarse depth buffers.
      const { camera } = this.el.sceneEl;
      if (camera && camera.near < 100) {
        camera.near = 100;
        camera.updateProjectionMatrix();
      }

      // Billboard: undo the printed card's own turn, then take the camera's.
      this.el.object3D.updateWorldMatrix(true, false);
      this.el.object3D.getWorldQuaternion(this.parentTurn).invert();
      if (camera) camera.getWorldQuaternion(this.cameraTurn);
      this.cards.forEach((card, i) => {
        const p = easeOut((t - TITLE_END - i * STAGGER) / CARD_TIME);
        const a = midAngle(i) + this.orbit;
        const o = card.object3D;
        o.visible = p > 0;
        o.scale.setScalar(Math.max(0.001, p));
        o.position.set(Math.sin(a) * ORBIT * p, Math.cos(a) * ORBIT * p, PEDESTAL_Z + (ORBIT_Z - PEDESTAL_Z) * p);
        o.quaternion.multiplyQuaternions(this.parentTurn, this.cameraTurn);
      });
      if (t >= INTRO_END && this.playing) $('ar-bar').classList.add('up');
    },

    // From lying flat and tiny (0) to standing at full size (1), with a little overshoot.
    hinge(el, degrees, progress) {
      const p = easeOutBack(progress);
      el.object3D.visible = progress > 0;
      el.object3D.position.z = (PEDESTAL_Z + 0.024) * clamp(p);
      el.object3D.rotation.x = degrees * Math.PI / 180 * p;
      el.object3D.scale.setScalar(Math.max(0.001, p));
    },
  });
}

function buildScene() {
  registerWheel();
  const scene = make('a-scene', {
    // autoStart is off so that Close and Start AR can stop and restart the camera cleanly.
    'mindar-image': `imageTargetSrc: ${TARGET}; uiScanning: no; uiLoading: no; uiError: no; filterMinCF: 0.0001; filterBeta: 0.001; autoStart: false`,
    embedded: '',
    'vr-mode-ui': 'enabled: false',
    'xr-mode-ui': 'enabled: false',   // the name A-Frame 1.5 uses
    'device-orientation-permission-ui': 'enabled: false',
    'loading-screen': 'enabled: false',
    renderer: 'colorManagement: true; alpha: true; antialias: true',
    cursor: 'rayOrigin: mouse',
    // MindAR places the card thousands of units away; the default reach of 1000 would miss it.
    raycaster: 'objects: .clickable; far: 100000',
  });
  make('a-camera', { position: '0 0 0', 'look-controls': 'enabled: false', 'wasd-controls': 'enabled: false' }, scene);
  const target = make('a-entity', { 'mindar-image-target': 'targetIndex: 0' }, scene);
  const wheel = make('a-entity', { 'konark-wheel': '', position: `${WHEEL_X} 0 0` }, target);
  // Lit from above the foot of the card, where the upright text faces.
  make('a-entity', { light: 'type: ambient; intensity: 0.6' }, scene);
  make('a-entity', { id: 'light-aim' }, wheel);
  make('a-entity', { light: 'type: directional; intensity: 0.9; target: #light-aim', position: '0.3 -1 1' }, wheel);

  target.addEventListener('targetFound', () => {
    if (!live) return;
    tracking = true;
    clearTimeout(hintTimer);
    setStatus('');
    $('ar-guide').hidden = true;
    wheel.components['konark-wheel'].show();
  });
  target.addEventListener('targetLost', () => {
    tracking = false;
    wheel.components['konark-wheel'].hide();
    if (live) setStatus(HOLD_FLAT);
  });
  return scene;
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

  const mine = ++attempt;
  const stale = () => mine !== attempt;
  $('landing').hidden = true;
  $('ar').hidden = false;
  $('ar-guide').hidden = true;
  $('ar-close').focus({ preventScroll: true });
  setStatus('Starting the camera…');
  hintTimer = setTimeout(() => setStatus('Still starting. This can take a little longer on a slow connection.'), 12000);

  fetchModels();
  try {
    await Promise.all([
      loadLibraries(),
      checkTarget(),
      document.fonts.load('600 100px "Space Grotesk"').catch(() => {}),   // for the canvas labels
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
      scene.object3D.environment = studioReflections();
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
  $('ar-bar').classList.remove('up');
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
const barContacts = $('contacts').cloneNode(true);
barContacts.removeAttribute('id');
$('ar-bar').append(barContacts);

$('start-ar').addEventListener('click', startAR);
$('ar-close').addEventListener('click', closeAR);
$('sheet-close').addEventListener('click', closeSheet);
$('sheet').addEventListener('click', (event) => {
  // A tap on the dimmed area closes the sheet, but not the same tap that opened it.
  if (event.target === $('sheet') && performance.now() - sheetOpenedAt > 400) closeSheet();
});
$('ar-stage').addEventListener('pointerdown', () => { fingerDown = true; });
['pointerup', 'pointercancel'].forEach((type) => window.addEventListener(type, () => { fingerDown = false; }));
document.addEventListener('visibilitychange', () => {
  // iPhones pause the camera picture when the visitor comes back from a call or WhatsApp.
  if (!document.hidden && live) scene.systems['mindar-image-system'].video.play().catch(() => {});
});
