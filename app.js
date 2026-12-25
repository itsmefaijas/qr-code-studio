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
        QR.draw(cv, payload, { ecc: ecc, scale: 10, dark: $('dark').value, light: $('light').value });
        var ctx = cv.getContext && cv.getContext('2d');
        if (ctx && logo) { var s = cv.width * 0.22, x = (cv.width - s) / 2; ctx.fillStyle = $('light').value; ctx.fillRect(x - 6, x - 6, s + 12, s + 12); ctx.drawImage(logo, x, x, s, s); }
      } catch (e) { warn.push('Too much data for one QR code.'); payload = ''; }
    }
    $('payload').textContent = payload;
    $('warn').textContent = warn.join(' ');
  }
  function dl(href, name) { var a = el('a'); a.href = href; a.download = name; a.click(); }
  $('png').onclick = function () { if (payload) dl($('cv').toDataURL('image/png'), 'qr-' + type + '.png'); };
  $('svg').onclick = function () { if (payload) dl(URL.createObjectURL(new Blob([QR.svg(payload, { ecc: $('ecc').value, dark: $('dark').value, light: $('light').value })], { type: 'image/svg+xml' })), 'qr-' + type + '.svg'); };
  $('logo').onchange = function () {
    var f = $('logo').files[0]; if (!f) { logo = null; draw(); return; }
    var img = new Image(); img.onload = function () { logo = img; draw(); }; img.src = URL.createObjectURL(f);
  };
  ['dark', 'light', 'ecc'].forEach(function (id) { $(id).addEventListener('input', draw); $(id).addEventListener('change', draw); });
  tabs(); fields(); draw();
})();
