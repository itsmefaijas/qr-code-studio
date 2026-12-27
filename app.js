(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var FORMS = {
    url: ['Website', [['url', 'Link', 'text', 'example.com']]],
    wifi: ['Wi-Fi', [['ssid', 'Network name', 'text'], ['password', 'Password', 'text'], ['security', 'Security', 'select', 'WPA,WEP,nopass'], ['hidden', 'Hidden network', 'checkbox']]],
    whatsapp: ['WhatsApp', [['phone', 'Number with country code', 'tel', '968…'], ['message', 'Message', 'textarea']]],
    tel: ['Phone', [['phone', 'Phone number', 'tel']]],
    sms: ['SMS', [['phone', 'Phone number', 'tel'], ['message', 'Message', 'textarea']]],
    email: ['Email', [['to', 'To', 'email'], ['subject', 'Subject', 'text'], ['body', 'Message', 'textarea']]],
    geo: ['Location', [['lat', 'Latitude', 'number', '24.3643'], ['lng', 'Longitude', 'number', '56.7465']]],
    vcard: ['Contact', [['name', 'Name', 'text'], ['org', 'Company', 'text'], ['phone', 'Phone', 'tel'], ['email', 'Email', 'email'], ['url', 'Website', 'text']]],
    event: ['Event', [['title', 'Event name', 'text'], ['start', 'Starts', 'datetime-local'], ['end', 'Ends', 'datetime-local'], ['place', 'Place', 'text']]],
    text: ['Text', [['text', 'Text', 'textarea']]]
  };
  var type = 'url', values = { url: { url: 'example.com' } }, logo = null, payload = '';
  function el(tag, text) { var e = document.createElement(tag); if (text != null) e.textContent = text; return e; }
  function tabs() {
    var t = $('tabs'); t.innerHTML = '';
    Object.keys(FORMS).forEach(function (k) { var b = el('button', FORMS[k][0]); b.type = 'button'; b.setAttribute('aria-pressed', k === type); b.dataset.type = k; b.onclick = function () { type = k; tabs(); fields(); draw(); }; t.appendChild(b); });
  }
  function fields() {
    var box = $('fields'); box.innerHTML = ''; values[type] = values[type] || {};
    FORMS[type][1].forEach(function (f) {
      var lab = el('label'); lab.className = 'field'; lab.appendChild(el('span', f[1])); var inp;
      if (f[2] === 'select') { inp = el('select'); f[3].split(',').forEach(function (o) { var op = el('option', o === 'nopass' ? 'None (open)' : o); op.value = o; inp.appendChild(op); }); }
      else if (f[2] === 'textarea') inp = el('textarea');
      else { inp = el('input'); inp.type = f[2]; if (f[3]) inp.placeholder = f[3]; if (f[2] === 'number') inp.step = 'any'; }
      inp.id = 'f-' + f[0];
      if (f[2] === 'checkbox') { inp.style.width = 'auto'; inp.checked = !!values[type][f[0]]; inp.onchange = function () { values[type][f[0]] = inp.checked; draw(); }; }
      else { if (values[type][f[0]] != null) inp.value = values[type][f[0]]; inp.oninput = inp.onchange = function () { values[type][f[0]] = inp.value; draw(); }; }
      lab.appendChild(inp); box.appendChild(lab);
    });
  }
  function draw() {
    var warn = [];
    try { payload = Payloads.build(type, values[type]); } catch (e) { payload = ''; warn.push(e.message); }
    var ecc = logo ? 'H' : $('ecc').value;
    if (logo && $('ecc').value !== 'H') warn.push('Error correction set to High so the code still scans with a logo.');
    if (Payloads.contrast($('dark').value, $('light').value) < 4) warn.push('Low contrast: some phones may not read this code.');
    var cv = $('cv');
    if (!payload) { var c0 = cv.getContext && cv.getContext('2d'); if (c0) c0.clearRect(0, 0, cv.width, cv.height); }
    else {
      try {
        var tmp = QR.draw(document.createElement('canvas'), payload, { ecc: ecc, scale: 10, dark: $('dark').value, light: $('light').value });
        var cap = $('caption').value.trim(), capH = cap ? Math.round(tmp.width * 0.14) : 0;
        cv.width = tmp.width; cv.height = tmp.width + capH;
        var ctx = cv.getContext && cv.getContext('2d');
        if (ctx) {
          ctx.fillStyle = $('light').value; ctx.fillRect(0, 0, cv.width, cv.height); ctx.drawImage(tmp, 0, 0);
          if (logo) { var s = cv.width * 0.22, x = (cv.width - s) / 2; ctx.fillStyle = $('light').value; ctx.fillRect(x - 6, x - 6, s + 12, s + 12); ctx.drawImage(logo, x, x, s, s); }
          if (cap) { ctx.fillStyle = $('dark').value; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '700 ' + Math.round(capH * 0.45) + 'px system-ui,Arial,sans-serif'; ctx.fillText(cap, cv.width / 2, tmp.width + capH * 0.35, cv.width - 40); }
        }
        remember();
      } catch (e) { warn.push('Too much data for one QR code.'); payload = ''; }
    }
    $('payload').textContent = payload;
    $('warn').textContent = warn.join(' ');
  }
  function dl(href, name) { var a = el('a'); a.href = href; a.download = name; a.click(); }
  $('png').onclick = function () { if (payload) dl($('cv').toDataURL('image/png'), 'qr-' + type + '.png'); };
  function captioned(svg, cap) {
    if (!cap) return svg;
    var m = /viewBox="0 0 (\d+) (\d+)"/.exec(svg), n = +m[1], h = Math.round(n * 0.14);
    var esc = cap.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
    return svg.replace('viewBox="0 0 ' + n + ' ' + n + '"', 'viewBox="0 0 ' + n + ' ' + (n + h) + '"').replace('<rect width="100%" height="100%"', '<rect width="' + n + '" height="' + (n + h) + '"')
      .replace('</svg>', '<text x="' + n / 2 + '" y="' + (n + h * 0.35) + '" text-anchor="middle" dominant-baseline="middle" font-family="Arial,sans-serif" font-weight="700" font-size="' + (h * 0.45).toFixed(1) + '" fill="' + $('dark').value + '">' + esc + '</text></svg>');
  }
  $('svg').onclick = function () { if (payload) dl(URL.createObjectURL(new Blob([captioned(QR.svg(payload, { ecc: $('ecc').value, dark: $('dark').value, light: $('light').value }), $('caption').value.trim())], { type: 'image/svg+xml' })), 'qr-' + type + '.svg'); };
  var recent = []; try { recent = JSON.parse(localStorage.getItem('qrs-recent') || '[]'); } catch (_) { recent = []; }
  var remTimer = null;
  function remember() {
    clearTimeout(remTimer);
    remTimer = setTimeout(function () {
      if (!payload) return;
      var label = FORMS[type][0] + ': ' + (type === 'wifi' ? values.wifi.ssid : payload).slice(0, 50);
      recent = recent.filter(function (r) { return r.payload !== payload; });
      recent.unshift({ type: type, values: JSON.parse(JSON.stringify(values[type])), payload: payload, label: label });
      recent = recent.slice(0, 8);
      try { localStorage.setItem('qrs-recent', JSON.stringify(recent)); } catch (_) {}
      renderRecent();
    }, 1500);
  }
  function renderRecent() {
    var box = $('recent'); box.innerHTML = ''; $('recentCard').hidden = !recent.length;
    recent.forEach(function (r) {
      var b = el('button', r.label); b.type = 'button';
      b.onclick = function () { type = r.type; values[type] = JSON.parse(JSON.stringify(r.values)); tabs(); fields(); draw(); };
      box.appendChild(b);
    });
  }
  $('clearRecent').onclick = function () { recent = []; try { localStorage.removeItem('qrs-recent'); } catch (_) {} renderRecent(); };
  $('makeSheet').onclick = function () {
    var items = Payloads.batch($('batch').value, $('batchType').value), sh = $('sheet'); sh.innerHTML = '';
    items.forEach(function (it) {
      var cell = el('figure'), q = el('div'); q.className = 'q';
      try { q.innerHTML = QR.svg(it.payload, { ecc: 'M', dark: $('dark').value, light: $('light').value }); } catch (e) { q.textContent = 'Too long'; }
      cell.appendChild(q); cell.appendChild(el('figcaption', it.label)); sh.appendChild(cell);
    });
    $('sheetMsg').textContent = items.length ? items.length + ' codes ready.' : 'Add one link per line.';
    $('printSheet').hidden = !items.length;
  };
  $('printSheet').onclick = function () { document.body.classList.add('print-sheet'); window.print(); setTimeout(function () { document.body.classList.remove('print-sheet'); }, 500); };
  $('logo').onchange = function () {
    var f = $('logo').files[0]; if (!f) { logo = null; draw(); return; }
    var img = new Image(); img.onload = function () { logo = img; draw(); }; img.src = URL.createObjectURL(f);
  };
  ['dark', 'light', 'ecc', 'caption'].forEach(function (id) { $(id).addEventListener('input', draw); $(id).addEventListener('change', draw); });
  tabs(); fields(); draw(); renderRecent();
})();
