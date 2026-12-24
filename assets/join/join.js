// The join page, join.html?code=7KM4QX. It never calls a server; the app
// checks whether the code belongs to a partner.
(function () {
  var byId = function (id) { return document.getElementById(id); };

  // The code comes from the address, so anyone can write anything there. Only
  // a code in our exact format goes on; the letters are those of the app's
  // functions/src/codes.ts. Small letters count as the same code.
  var codes = new URLSearchParams(location.search).getAll('code');
  var good = codes.length === 1 && /^[23456789BCDFGHJKMNPQRSTVWXYZ]{6}$/i.test(codes[0]);
  if (!good) {
    byId('title').textContent = "This invite link isn't complete";
    byId('broken').hidden = false;
    return;
  }
  var code = codes[0].toUpperCase();

  byId('code').textContent = code;
  byId('with-code').hidden = false;
  copyButton();

  // Many Android tablets ask for the computer version of a page and then call
  // themselves Linux; their touch screen gives them away.
  var android = /Android/i.test(navigator.userAgent) ||
    (/Linux/.test(navigator.userAgent) && navigator.maxTouchPoints > 0);
  if (android) {
    // Google Play hands this to the app after the install; the app looks for
    // exactly "partner_code=" and a code.
    byId('play').href += '&referrer=' + encodeURIComponent('partner_code=' + code);
    byId('fills-in').hidden = false;
  } else {
    byId('get').hidden = true;
    byId('not-android').hidden = false;
    var script = document.createElement('script');
    script.src = 'assets/join/qrcode.js';
    script.onload = drawQr;
    document.body.appendChild(script);
  }

  function drawQr() {
    var qr = window.qrcode(0, 'M');
    qr.addData('https://memorylineai.com/join?code=' + code);
    qr.make();
    var count = qr.getModuleCount(), path = '';
    for (var row = 0; row < count; row++) {
      for (var col = 0; col < count; col++) {
        if (qr.isDark(row, col)) path += 'M' + col + ' ' + row + 'h1v1h-1z';
      }
    }
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    // Four empty squares around it, which scanners need.
    svg.setAttribute('viewBox', '-4 -4 ' + (count + 8) + ' ' + (count + 8));
    svg.setAttribute('shape-rendering', 'crispEdges');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'QR code of this invite link');
    var squares = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    squares.setAttribute('d', path);
    svg.appendChild(squares);
    byId('qr').appendChild(svg);
  }

  function copyButton() {
    var button = byId('copy'), text = byId('copy-text'), timer;
    function say(words, done) {
      clearTimeout(timer);
      text.textContent = words;
      button.classList.toggle('done', done);
      timer = setTimeout(function () {
        text.textContent = 'Copy';
        button.classList.remove('done');
      }, 2500);
    }
    // For browsers inside other apps, which may not allow the newer way.
    function oldWay() {
      getSelection().selectAllChildren(byId('code'));
      var copied = false;
      try { copied = document.execCommand('copy'); } catch (e) {}
      if (copied) {
        getSelection().removeAllRanges();
        say('Copied!', true);
      } else {
        say('Hold the code to copy', false);
      }
    }
    button.addEventListener('click', function () {
      if (!navigator.clipboard) return oldWay();
      navigator.clipboard.writeText(code).then(function () { say('Copied!', true); }, oldWay);
    });
  }
})();
