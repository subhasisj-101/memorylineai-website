'use strict';

/* The eight systems, clockwise from 12 o'clock, as printed on the card.
   Edit names and text here: the wheel, the list, the AR tiles and the sheet all read from this. */
const SYSTEMS = [
  { name: 'Patient',            color: '#6C9CF2', text: 'Appointments, patient records and billing for clinics' },
  { name: 'Showroom',           color: '#A08CF5', text: 'Stock, sales and customer follow-ups' },
  { name: 'Student',            color: '#3CC9A8', text: 'Admissions, attendance, fees and results' },
  { name: 'Event',              color: '#8ED36B', text: 'Registrations, ticketing and check-in' },
  { name: 'Membership',         color: '#F0CF55', text: 'Members, renewals and payments' },
  { name: 'Online voting',      color: '#EF8B5A', text: 'Secure ballots and instant results' },
  { name: 'Hostel',             color: '#F07AA3', text: 'Rooms, residents, fees and complaints' },
  { name: 'Hotel & Restaurant', color: '#5FD6EC', text: 'Orders, tables, kitchen and billing' },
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

// Units: 1 = width of the card target. Everything sits around the printed wheel's centre.
const WHEEL_X = -0.194;
const CARD_LEFT = -0.5;
const TILE_W = 0.16;
const TILE_H = 0.07;
const RING_Y = 0.42;
// A round 0.42 ring would push the left tiles 0.16 past the card's edge, and off a phone held
// upright. Squeeze it sideways until the outermost tile stops exactly at that edge.
const WIDEST = Math.max(...SYSTEMS.map((_, i) => Math.abs(Math.sin(midAngle(i)))));
const RING_X = Math.min(RING_Y, (WHEEL_X - CARD_LEFT - TILE_W / 2) / WIDEST);

// Milliseconds
const SPIN_END = 1200;
const HUB_END = 2000;
const STAGGER = 80;
const INTRO_END = 3200;
const TILE_TIME = INTRO_END - HUB_END - STAGGER * (SYSTEMS.length - 1);

function midAngle(i) { return (i + 0.5) * STEP * Math.PI / 180; }   // clockwise from 12 o'clock
const easeOut = (v) => 1 - (1 - Math.min(1, Math.max(0, v))) ** 3;

let introPlayed = false;   // the intro runs once per page visit
let tracking = false;      // the card is in view

// Labels are drawn on canvas: A-Frame's own text would fetch a font from another server.
function canvasLabel(width, height, lines, size, color, background) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const c = canvas.getContext('2d');
  if (background) {
    c.fillStyle = background;
    c.fillRect(0, 0, width, height);
  }
  c.fillStyle = color;
  c.font = `600 ${size}px "Space Grotesk", sans-serif`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  lines.forEach((line, i) => {
    c.fillText(line, width / 2, height / 2 + (i - (lines.length - 1) / 2) * size * 1.02 + size * 0.04);
  });
  return canvas;
}

function tileCanvases() {
  const width = 512;
  const height = Math.round(width * TILE_H / TILE_W);
  const c = document.createElement('canvas').getContext('2d');
  c.font = '600 100px "Space Grotesk", sans-serif';
  const labels = SYSTEMS.map((s) => {
    // Break at the last space, so "Hotel & Restaurant" becomes "Hotel &" / "Restaurant".
    const cut = s.name.lastIndexOf(' ');
    return cut < 0 ? [s.name] : [s.name.slice(0, cut), s.name.slice(cut + 1)];
  });
  // One size for all tiles: the largest at which the longest line still fits.
  const longest = Math.max(...labels.flat().map((line) => c.measureText(line).width));
  const size = Math.floor(Math.min(96, 100 * (width - 40) / longest));
  return SYSTEMS.map((s, i) => canvasLabel(width, height, labels[i], size, NAVY, s.color));
}

function make(tag, attributes, parent) {
  const el = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) el.setAttribute(name, value);
  if (parent) parent.append(el);
  return el;
}

function registerWheel() {
  if (AFRAME.components['konark-wheel']) return;
  AFRAME.registerComponent('konark-wheel', {
    init() {
      this.time = 0;
      this.playing = false;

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

      this.hub = make('a-entity', {}, this.el);
      make('a-cylinder', {
        radius: 0.075, height: 0.02, rotation: '90 0 0', material: `shader: flat; color: ${NAVY}`,
      }, this.hub);
      make('a-torus', {
        radius: 0.074, 'radius-tubular': 0.005, 'segments-tubular': 48, material: `shader: flat; color: ${SAFFRON}`,
      }, this.hub);
      // "AI" on both faces, so it still reads as the hub turns.
      const ai = canvasLabel(256, 256, ['AI'], 170, SAFFRON);
      [[0.0115, 0], [-0.0115, 180]].forEach(([z, turn]) => {
        make('a-plane', { width: 0.11, height: 0.11, position: `0 0 ${z}`, rotation: `0 ${turn} 0` }, this.hub)
          .setAttribute('material', { shader: 'flat', src: ai, transparent: true });
      });

      const canvases = tileCanvases();
      this.tiles = SYSTEMS.map((s, i) => {
        const tile = make('a-plane', { class: 'clickable', width: TILE_W, height: TILE_H }, this.el);
        tile.setAttribute('material', { shader: 'flat', src: canvases[i], anisotropy: 4 });
        // Invisible, larger touch area: on a phone the tile itself is only about 25px tall.
        make('a-plane', {
          class: 'clickable', width: 0.18, height: 0.15, position: '0 0 -0.002',
          material: 'shader: flat; transparent: true; opacity: 0; depthWrite: false',
        }, tile);
        tile.addEventListener('click', () => {
          if (tracking && this.time >= INTRO_END) openSheet(s);
        });
        return tile;
      });
      this.pose();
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
      if (!reducedMotion.matches || this.time < INTRO_END) this.time += Math.min(delta, 100);
      this.pose();
    },

    pose() {
      const t = this.time;
      const lift = easeOut(t / SPIN_END);
      this.ring.object3D.position.z = 0.04 * lift;
      this.ring.object3D.rotation.z = -2 * Math.PI * lift;

      const hub = this.hub.object3D;
      const idle = reducedMotion.matches ? 0 : Math.max(0, t - HUB_END);
      hub.visible = t > SPIN_END;
      hub.position.z = 0.18 * easeOut((t - SPIN_END) / (HUB_END - SPIN_END))
        + 0.01 * Math.sin(idle / 3000 * 2 * Math.PI);
      hub.rotation.y = idle / 12000 * 2 * Math.PI;

      this.tiles.forEach((tile, i) => {
        const p = easeOut((t - HUB_END - i * STAGGER) / TILE_TIME);
        const a = midAngle(i);
        const from = 0.14;   // middle of the segment
        tile.object3D.visible = p > 0;
        tile.object3D.scale.setScalar(Math.max(0.001, p));
        tile.object3D.position.set(
          Math.sin(a) * (from + (RING_X - from) * p),
          Math.cos(a) * (from + (RING_Y - from) * p),
          0.05,
        );
      });
      if (t >= INTRO_END && this.playing) $('ar-bar').classList.add('up');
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
document.addEventListener('visibilitychange', () => {
  // iPhones pause the camera picture when the visitor comes back from a call or WhatsApp.
  if (!document.hidden && live) scene.systems['mindar-image-system'].video.play().catch(() => {});
});
