/* Home page effects: fly-through, snow, Santa, rainbow trail, music, tile lift.
   Plain canvas and Web Audio. No libraries, no outside requests, nothing is tracked.
   The only thing saved is the visitor's sound on/off choice.

   To turn an effect down, change these numbers. */
(function () {
  'use strict';

  var SETTINGS = {
    snowDesktop: 64,      // flakes on screen
    snowTablet: 40,
    snowPhone: 22,
    tripSnowDesktop: 90,  // flakes in the fly-through
    tripSnowPhone: 40,
    santaFirst: 9,        // seconds before the first flight
    santaEvery: [30, 45], // seconds between flights
    musicVolume: 0.14,    // background music, 0 to 1
    trailLife: 0.42       // seconds a piece of rainbow lasts
  };

  var root = document.documentElement;
  // Both are set in the page head
  var winter = root.classList.contains('winter');   // snow, until 6 January 2027
  var festive = root.classList.contains('festive'); // Santa and music, until 26 December 2026
  var calmQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var calm = calmQuery.matches;
  var $ = function (s) { return document.querySelector(s); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var span = function (v, a, b) { return clamp((v - a) / (b - a), 0, 1); };
  var rand = function (a, b) { return a + Math.random() * (b - a); };

  var W = 0, H = 0, small = false, quality = 1;

  function fit(canvas, w, h) {
    var d = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.25);
    var cw = Math.round(w * d), ch = Math.round(h * d);
    if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
    return d;
  }

  /* ---------- Snow pictures, drawn once ---------- */
  function picture(size, draw) {
    var c = document.createElement('canvas');
    c.width = c.height = size;
    var g = c.getContext('2d');
    g.translate(size / 2, size / 2);
    draw(g, size / 2);
    return c;
  }
  var flake = picture(40, function (g, r) {
    g.beginPath(); g.arc(0, 0, r - 4, 0, 7);
    g.fillStyle = '#fff'; g.fill();
    g.lineWidth = 3; g.strokeStyle = '#a9d8f7'; g.stroke();
  });
  function crystal(twigs, tip) {
    return picture(72, function (g, r) {
      var arms = function () {
        for (var i = 0; i < 6; i++) {
          g.save(); g.rotate(i * Math.PI / 3);
          g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r + 6);
          twigs.forEach(function (t) {
            var y = -r * t[0], l = r * t[1];
            g.moveTo(-l, y - l * 0.75); g.lineTo(0, y); g.lineTo(l, y - l * 0.75);
          });
          g.stroke();
          if (tip) { g.beginPath(); g.arc(0, -r + 7, 2.6, 0, 7); g.stroke(); }
          g.restore();
        }
      };
      g.lineCap = g.lineJoin = 'round';
      g.lineWidth = 8; g.strokeStyle = '#8cc9f2'; arms();
      g.lineWidth = 3.8; g.strokeStyle = '#fff'; arms();
    });
  }
  var crystals = [
    crystal([[0.34, 0.2], [0.6, 0.2]], false),
    crystal([[0.48, 0.28]], true),
    crystal([[0.26, 0.15], [0.46, 0.2], [0.68, 0.15]], false)
  ];

  /* ---------- Falling snow ---------- */
  function Snow(canvas) {
    this.canvas = canvas; this.g = canvas.getContext('2d'); this.flakes = []; this.w = this.h = 0;
  }
  Snow.prototype.size = function (w, h) {
    this.d = fit(this.canvas, w, h); this.w = w; this.h = h;
    var want = Math.round((small ? SETTINGS.snowPhone : W < 1100 ? SETTINGS.snowTablet : SETTINGS.snowDesktop) * quality);
    while (this.flakes.length < want) {
      var star = this.flakes.length % 3 === 0;
      this.flakes.push({
        x: Math.random(), y: rand(-0.1, 1), r: star ? rand(13, small ? 20 : 27) : rand(4, 10),
        pic: star ? crystals[(this.flakes.length / 3 | 0) % 3] : flake,
        fall: rand(26, 62), sway: rand(8, 26), turn: rand(0, 6.28), spin: star ? rand(-0.7, 0.7) : 0
      });
    }
    this.flakes.length = want;
  };
  Snow.prototype.draw = function (dt, t) {
    var g = this.g, d = this.d, i, f, s;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, this.canvas.width, this.canvas.height);
    for (i = 0; i < this.flakes.length; i++) {
      f = this.flakes[i];
      f.y += f.fall * dt / this.h;
      f.turn += f.spin * dt;
      if (f.y > 1.04) { f.y = -0.05; f.x = Math.random(); }
      var x = f.x * this.w + Math.sin(t * 0.7 + f.sway) * f.sway, y = f.y * this.h;
      s = f.r / f.pic.width;
      var c = Math.cos(f.turn) * s * d, n = Math.sin(f.turn) * s * d;
      g.setTransform(c, n, -n, c, x * d, y * d);
      g.drawImage(f.pic, -f.pic.width / 2, -f.pic.width / 2);
    }
  };
  Snow.prototype.clear = function () {
    this.g.setTransform(1, 0, 0, 1, 0, 0);
    this.g.clearRect(0, 0, this.canvas.width, this.canvas.height);
  };

  var hero = $('.hero'), heroSnow = new Snow($('.snow-hero')), pageSnow = new Snow($('.snow-page'));

  /* ---------- Fly-through ---------- */
  var trip = $('.trip'), tripCanvas = $('.trip canvas'), tg = tripCanvas.getContext('2d');
  var dusk = $('.trip .dusk'), tripWords = $('.trip-words'), tripTop = $('.trip-top');
  var stage = $('.stage'), heroText = $('.hero-text'), heroTop = $('.hero > .top'), landing = $('#top');
  var flying = false, landAt = 1, at = 0, tripD = 1, tripDone = false;
  var DEPTH = 13;

  var bubble = picture(220, function (g, r) {
    var b = g.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.05, 0, 0, r);
    b.addColorStop(0, 'rgba(255,255,255,.95)'); b.addColorStop(0.22, 'rgba(255,255,255,.5)');
    b.addColorStop(0.75, 'rgba(255,255,255,.26)'); b.addColorStop(1, 'rgba(255,255,255,.62)');
    g.beginPath(); g.arc(0, 0, r - 4, 0, 7); g.fillStyle = b; g.fill();
    g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,.95)'; g.stroke();
  });
  // what, x, y, distance, size, in a bubble
  var things = [
    ['a', -0.7, -0.84, 2.6, 0.5, 1], ['n1', 0.68, 0.98, 3.1, 0.42], ['', 0.3, -1.12, 3.5, 0.22],
    ['star', 0.98, -0.98, 4.0, 0.44], ['cloud', -1.0, 1.2, 4.4, 0.9], ['circle', -0.6, 0.56, 4.9, 0.38],
    ['b', 0.56, 0.52, 5.5, 0.52, 1], ['', -0.42, -0.66, 5.8, 0.26], ['n2', -0.72, -0.18, 6.3, 0.46],
    ['cloud', 1.0, -0.52, 6.8, 1.1], ['square', 0.7, 0.08, 7.3, 0.4], ['tile-letters', -0.5, 0.6, 7.8, 0.52],
    ['', 0.34, 0.68, 8.2, 0.24], ['c', -0.64, -0.48, 8.7, 0.52, 1], ['n3', 0.6, -0.5, 9.3, 0.46],
    ['cloud', -1.0, 0.1, 9.8, 1.0], ['star', -0.56, 0.34, 10.3, 0.4], ['', 0.7, 0.3, 10.7, 0.26],
    ['circle', 0.5, 0.6, 11.3, 0.4], ['a', 0.58, -0.22, 11.9, 0.5, 1], ['n2', -0.54, -0.54, 12.4, 0.44]
  ].map(function (o) {
    var pic = null;
    if (o[0]) { pic = new Image(); pic.decoding = 'async'; pic.dataset.name = o[0]; }
    return { pic: pic, x: o[1], y: o[2], z: o[3], s: o[4], round: o[5] || !o[0], turn: rand(0, 6) };
  });
  var drift = [];
  function loadThings() {
    things.forEach(function (o) { if (o.pic && !o.pic.src) o.pic.src = 'assets/home/' + o.pic.dataset.name + '.webp'; });
  }

  function tripSize() {
    tripD = fit(tripCanvas, W, trip.offsetHeight || H);
    landAt = Math.max(1, landing.offsetTop);
    var want = winter ? Math.round((small ? SETTINGS.tripSnowPhone : SETTINGS.tripSnowDesktop) * quality) : 0;
    while (drift.length < want) {
      drift.push({ x: rand(-1.5, 1.5), y: rand(-1.4, 1.4), z: rand(0, DEPTH), pic: drift.length % 4 ? flake : crystals[drift.length % 3], s: drift.length % 4 ? rand(0.02, 0.045) : rand(0.08, 0.13), turn: rand(0, 6) });
    }
    drift.length = want;
  }

  function place(pic, x, y, w, h, turn, alpha) {
    var c = Math.cos(turn) * tripD, n = Math.sin(turn) * tripD;
    tg.globalAlpha = alpha;
    tg.setTransform(c, n, -n, c, x * tripD, y * tripD);
    tg.drawImage(pic, -w / 2, -h / 2, w, h);
  }

  function tripDraw(dt, t) {
    var goal = clamp(window.scrollY / landAt, 0, 1);
    at += (goal - at) * (1 - Math.exp(-dt * 10));
    if (Math.abs(goal - at) < 0.0008) at = goal;

    // Momo comes closer, then the words appear
    var near = span(at, 0.66, 1), ease = 1 - Math.pow(1 - near, 3);
    stage.style.scale = at < 1 ? (0.22 + 0.78 * ease).toFixed(4) : '';
    heroText.style.opacity = heroTop.style.opacity = at < 1 ? span(at, 0.84, 0.98).toFixed(3) : '';
    trip.style.opacity = (1 - span(at, 0.7, 0.93)).toFixed(3);
    dusk.style.opacity = (1 - span(at, 0.1, 0.7)).toFixed(3);
    tripWords.style.opacity = (1 - span(at, 0.03, 0.13)).toFixed(3);
    tripWords.style.visibility = at > 0.13 ? 'hidden' : '';
    tripTop.style.visibility = at > 0.9 ? 'hidden' : '';

    var over = at >= 0.93;
    if (over !== tripDone) { tripDone = over; trip.style.visibility = over ? 'hidden' : ''; }
    if (over) return;

    var h = tripCanvas.height / tripD, cam = at * (DEPTH - 0.4), cx = W / 2, cy = h / 2;
    var fx = Math.max(W, h * 0.62) * 0.95, fy = h * 0.95, fs = Math.min(W, h) * 0.95, i, o, dz, a, x, y, s;
    tg.setTransform(1, 0, 0, 1, 0, 0);
    tg.clearRect(0, 0, tripCanvas.width, tripCanvas.height);

    for (i = things.length - 1; i >= 0; i--) {
      o = things[i]; dz = o.z - cam;
      if (dz < 0.3 || dz > 9.5) continue;
      a = span(dz, 0.3, 0.8) * (1 - span(dz, 6.5, 9.5));
      if (o.z > 4.5) a *= span(at, 0.07, 0.18); // keep the sky clear behind the first words
      x = cx + o.x * fx / dz; y = cy + (o.y + Math.sin(t * 0.9 + o.turn) * 0.04) * fy / dz;
      s = o.s * fs / dz;
      if (x < -s || x > W + s || y < -s || y > h + s) continue;
      var tilt = Math.sin(t * 0.6 + o.turn) * 0.14;
      if (o.round) place(bubble, x, y, s * 1.25, s * 1.25, 0, a);
      if (o.pic && o.pic.complete && o.pic.naturalWidth) {
        var k = (o.round ? 0.72 : 1) * s / Math.max(o.pic.naturalWidth, o.pic.naturalHeight);
        place(o.pic, x, y, o.pic.naturalWidth * k, o.pic.naturalHeight * k, tilt, a);
      }
    }
    for (i = 0; i < drift.length; i++) {
      o = drift[i]; o.y += dt * 0.12; if (o.y > 1.5) o.y = -1.5;
      dz = ((o.z - cam) % DEPTH + DEPTH) % DEPTH * 0.6 + 0.35;
      a = span(dz, 0.35, 0.7) * (1 - span(dz, 5.5, 8));
      s = Math.min(o.s * fs / dz, 64);
      place(o.pic, cx + o.x * fx / dz, cy + o.y * fy / dz, s, s, o.turn + t * 0.3, a);
    }
    tg.globalAlpha = 1;
  }

  function tripReset() {
    [stage, heroText, heroTop, trip].forEach(function (e) { e.style.cssText = ''; });
    tripDone = false;
  }

  // Just short of the end, so the next frame puts everything in its final place
  function arrive() { at = 0.998; wake(); }

  $('.skip').addEventListener('click', function (e) {
    e.preventDefault();
    window.scrollTo({ top: landAt, behavior: 'instant' });
    arrive();
    landing.focus({ preventScroll: true });
  });
  // Keyboard users never land on something hidden behind the sky
  hero.addEventListener('focusin', function (e) {
    if (flying && !trip.contains(e.target) && window.scrollY < landAt - 2) {
      window.scrollTo({ top: landAt, behavior: 'instant' }); arrive();
    }
  });

  /* ---------- Santa ---------- */
  var santa = $('.santa'), heroLane = $('.hero .sky-lane'), pageLane = $('body > .sky-lane'), santaWait = SETTINGS.santaFirst;
  santa.addEventListener('animationend', function (e) {
    if (e.target === santa) santa.classList.remove('go');
  });
  function santaTick(dt) {
    santaWait -= dt;
    if (santaWait > 0) return;
    santaWait = rand(SETTINGS.santaEvery[0], SETTINGS.santaEvery[1]);
    // Over the first picture he crosses the open sky under the words, elsewhere the top of the screen
    var atHero = heroOn && window.scrollY < (flying ? landAt : 0) + H * 0.5;
    (atHero ? heroLane : pageLane).appendChild(santa);
    santa.style.setProperty('--high', atHero ? Math.round(heroText.offsetTop + $('.hero-body').offsetTop + heroText.offsetHeight + rand(2, 16)) + 'px' : rand(4, 12).toFixed(1) + 'vh');
    santa.classList.add('go');
  }

  /* ---------- Rainbow trail ---------- */
  var trail = $('.trail'), rg = trail.getContext('2d'), dots = [], trailD = 1, trailClean = true;
  var BANDS = ['#ff4d6d', '#ff9f1c', '#ffd60a', '#38c172', '#2fa4ff', '#9b5de5'];
  function trailAdd(x, y) {
    if (calm) return;
    var last = dots[dots.length - 1];
    if (last && Math.hypot(x - last.x, y - last.y) < 4) return;
    dots.push({ x: x, y: y, age: 0 });
    if (dots.length > 40) dots.shift();
    wake();
  }
  function trailDraw(dt) {
    if (!dots.length && trailClean) return;
    rg.setTransform(1, 0, 0, 1, 0, 0);
    rg.clearRect(0, 0, trail.width, trail.height);
    trailClean = !dots.length;
    var i, b;
    for (i = 0; i < dots.length; i++) dots[i].age += dt;
    while (dots.length && dots[0].age > SETTINGS.trailLife) dots.shift();
    if (dots.length < 2) return;
    rg.setTransform(trailD, 0, 0, trailD, 0, 0);
    rg.lineCap = 'round';
    for (i = 1; i < dots.length; i++) {
      var p = dots[i - 1], q = dots[i], l = Math.hypot(q.x - p.x, q.y - p.y) || 1;
      var left = 1 - q.age / SETTINGS.trailLife, w = 2.8 * left;
      var nx = -(q.y - p.y) / l * w, ny = (q.x - p.x) / l * w;
      rg.globalAlpha = left * 0.9; rg.lineWidth = w + 0.5;
      for (b = 0; b < 6; b++) {
        rg.strokeStyle = BANDS[b];
        rg.beginPath();
        rg.moveTo(p.x + nx * (b - 2.5), p.y + ny * (b - 2.5));
        rg.lineTo(q.x + nx * (b - 2.5), q.y + ny * (b - 2.5));
        rg.stroke();
      }
    }
    rg.globalAlpha = 1;
  }

  /* ---------- Music ---------- */
  var soundButton = $('.sound'), soundLabel = $('.sound span'), audio = null, soundOn = true;
  // People who ask for less motion start with the sound off and have their own saved choice.
  function soundKey() { return calm ? 'home-sound-calm' : 'home-sound'; }
  function soundLoad() {
    var saved = null;
    try { saved = localStorage.getItem(soundKey()); } catch (e) { /* storage blocked */ }
    soundOn = saved ? saved === 'on' : !calm;
    soundShow();
  }
  function soundShow() {
    soundButton.setAttribute('aria-pressed', String(soundOn));
    soundLabel.textContent = soundOn ? 'Sound on' : 'Sound off';
  }
  function soundStart() {
    if (!festive || !soundOn || document.hidden) return;
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audio) audio = new Ctx();
    if (audio.state !== 'running') audio.resume();
    musicLoad(); musicPlay();
  }

  // The file is fetched once, after the page has loaded, and only if the sound is on.
  var musicFile = null, musicOn = false, pageReady = document.readyState === 'complete';
  function musicLoad() {
    if (!festive || !soundOn || !pageReady || musicFile) return;
    musicFile = fetch('assets/home/jingle.mp3').then(function (r) {
      if (!r.ok) throw new Error('no music');
      return r.arrayBuffer();
    });
    musicFile.then(musicPlay, function () { /* no music, the page works without it */ });
  }
  function musicPlay() {
    if (!audio || !musicFile || musicOn) return;
    musicOn = true;
    musicFile.then(function (data) { return audio.decodeAudioData(data); }).then(function (tune) {
      // Loop where the tune ends, not after the silence at the end of the file
      var left = tune.getChannelData(0), end = left.length - 1;
      while (end > 0 && Math.abs(left[end]) < 0.004) end--;
      var player = audio.createBufferSource(), volume = audio.createGain(), now = audio.currentTime;
      player.buffer = tune; player.loop = true;
      player.loopEnd = Math.min(tune.duration, end / tune.sampleRate + 0.25);
      volume.gain.setValueAtTime(0, now);
      volume.gain.linearRampToValueAtTime(SETTINGS.musicVolume, now + 1.5);
      player.connect(volume); volume.connect(audio.destination);
      player.start();
    }).catch(function () { /* no music, the page works without it */ });
  }
  ['click', 'keydown', 'touchend', 'pointerup'].forEach(function (n) {
    window.addEventListener(n, soundStart, { passive: true });
  });
  soundButton.addEventListener('click', function () {
    soundOn = !soundOn;
    try { localStorage.setItem(soundKey(), soundOn ? 'on' : 'off'); } catch (e) { /* storage blocked */ }
    soundShow();
    if (soundOn) soundStart();
    else if (audio) audio.suspend();
  });

  /* ---------- Pointer ---------- */
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return; // fingers are followed below, also while scrolling
    trailAdd(e.clientX, e.clientY);
  }, { passive: true });
  function finger(e) {
    var p = e.touches[0]; if (!p) return;
    if (e.type === 'touchstart') dots.length = 0;
    trailAdd(p.clientX, p.clientY);
  }
  window.addEventListener('touchstart', finger, { passive: true });
  window.addEventListener('touchmove', finger, { passive: true });

  /* ---------- Feature tiles ---------- */
  document.querySelectorAll('.card').forEach(function (card) {
    var timer;
    var lift = function () {
      if (card.classList.contains('lift')) return;
      card.classList.add('lift');
      timer = setTimeout(function () { card.classList.remove('lift'); }, 1500);
    };
    card.addEventListener('pointerenter', lift);
    card.addEventListener('pointerdown', lift);
    card.addEventListener('focus', lift);
  });

  /* ---------- One loop for everything ---------- */
  var running = false, before = 0, clock = 0, slow = 0, frames = 0, heroOn = true, pageOn = false, past = false;

  function wake() {
    if (running || document.hidden) return;
    running = true; before = 0;
    requestAnimationFrame(tick);
  }
  function tick(now) {
    if (document.hidden) { running = false; return; }
    var raw = before ? (now - before) / 1000 : 0.016, dt = Math.min(raw, 0.05);
    before = now; clock += dt;

    var y = window.scrollY, snowing = winter && !calm;
    if (past !== (y > (flying ? landAt : 0) + 60)) { past = !past; root.classList.toggle('past', past); }
    if (flying && (at < 1 || y < landAt)) tripDraw(dt, clock);

    if (snowing) {
      var covered = flying && !tripDone, heroEnds = (flying ? landAt : 0) + hero.offsetHeight;
      heroOn = !covered && y < heroEnds; pageOn = y + H > heroEnds;
      if (heroOn) heroSnow.draw(dt, clock);
      if (pageOn) pageSnow.draw(dt, clock);
      if (festive) santaTick(dt);
      ease(raw);
    }
    trailDraw(dt);

    if (snowing || dots.length || !trailClean || (flying && (y < landAt || at < 1))) requestAnimationFrame(tick);
    else running = false;
  }
  // If the device cannot keep up for a while, use fewer flakes.
  function ease(raw) {
    if (raw > 0.2) return;
    frames++; slow += raw;
    if (slow < 2) return;
    if (frames / slow < 40 && quality > 0.3) { quality *= 0.6; resize(); }
    frames = slow = 0;
  }

  function resize() {
    W = root.clientWidth; H = window.innerHeight; small = W < 720;
    trailD = fit(trail, W, H);
    if (winter && !calm) { heroSnow.size(W, hero.offsetHeight); pageSnow.size(W, H); }
    if (flying) tripSize();
  }
  function mode() {
    calm = calmQuery.matches;
    flying = !calm;
    root.classList.toggle('fly', flying);
    if (flying) loadThings(); else { tripReset(); at = 0; dots.length = 0; }
    if (calm) { santa.classList.remove('go'); heroSnow.clear(); pageSnow.clear(); trailDraw(0); }
    soundLoad(); resize(); wake();
  }

  var lastW = 0, lastH = 0;
  window.addEventListener('resize', function () {
    // A phone's address bar sliding away is not a real resize
    if (root.clientWidth === lastW && Math.abs(window.innerHeight - lastH) < 130) return;
    lastW = root.clientWidth; lastH = window.innerHeight; resize(); wake();
  });
  window.addEventListener('load', function () { resize(); pageReady = true; musicLoad(); });
  window.addEventListener('scroll', wake, { passive: true });
  document.addEventListener('visibilitychange', function () {
    root.classList.toggle('asleep', document.hidden);
    if (document.hidden) { if (audio) audio.suspend(); }
    else { if (audio && soundOn) audio.resume(); wake(); }
  });
  calmQuery.addEventListener('change', mode);
  lastW = root.clientWidth; lastH = window.innerHeight;
  mode();
  if (flying) at = clamp(window.scrollY / landAt, 0, 0.998);
})();
