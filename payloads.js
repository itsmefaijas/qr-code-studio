/* QR payload builders. Browser: window.Payloads. Node: require('./payloads.js'). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Payloads = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  function wifiEsc(s) { return String(s || '').replace(/([\\;,:"])/g, '\\$1'); }
  function digits(p) { return String(p || '').replace(/[^\d+]/g, ''); }
  var B = {
    url: function (d) { var u = String(d.url || '').trim(); if (u && !/^[a-z][a-z0-9+.-]*:/i.test(u)) u = 'https://' + u; return u; },
    text: function (d) { return String(d.text || ''); },
    wifi: function (d) {
      var t = d.security === 'nopass' ? 'nopass' : d.security === 'WEP' ? 'WEP' : 'WPA';
      return 'WIFI:T:' + t + ';S:' + wifiEsc(d.ssid) + ';' + (t !== 'nopass' ? 'P:' + wifiEsc(d.password) + ';' : '') + (d.hidden ? 'H:true;' : '') + ';';
    },
    sms: function (d) { return 'SMSTO:' + digits(d.phone) + ':' + String(d.message || ''); },
    tel: function (d) { return 'tel:' + digits(d.phone); },
    email: function (d) {
      var q = []; if (d.subject) q.push('subject=' + encodeURIComponent(d.subject)); if (d.body) q.push('body=' + encodeURIComponent(d.body));
      return 'mailto:' + String(d.to || '').trim() + (q.length ? '?' + q.join('&') : '');
    },
    geo: function (d) {
      var la = Number(d.lat), lo = Number(d.lng);
      if (!isFinite(la) || !isFinite(lo) || Math.abs(la) > 90 || Math.abs(lo) > 180) throw new Error('Latitude must be -90..90 and longitude -180..180');
      return 'geo:' + la + ',' + lo;
    },
    whatsapp: function (d) { return 'https://wa.me/' + String(d.phone || '').replace(/\D/g, '') + (d.message ? '?text=' + encodeURIComponent(d.message) : ''); }
  };
  function build(type, d) { if (!B[type]) throw new Error('Unknown type'); return B[type](d || {}); }
  /** WCAG relative luminance contrast between two #rrggbb colours. */
  function contrast(a, b) {
    function lum(h) { var c = [1, 3, 5].map(function (i) { var v = parseInt(h.substr(i, 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
    var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  }
  return { build: build, contrast: contrast, TYPES: Object.keys(B) };
});
