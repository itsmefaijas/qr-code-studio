const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../payloads.js');
const QR = require('../qr.js');

test('url and text', () => {
  assert.equal(P.build('url', { url: 'example.com/menu' }), 'https://example.com/menu');
  assert.equal(P.build('url', { url: 'http://x.co' }), 'http://x.co');
  assert.equal(P.build('text', { text: 'مرحبا' }), 'مرحبا');
});

test('wifi escaping and security', () => {
  assert.equal(P.build('wifi', { ssid: 'Cafe;Net', password: 'a:b"c', security: 'WPA' }), 'WIFI:T:WPA;S:Cafe\\;Net;P:a\\:b\\"c;;');
  assert.equal(P.build('wifi', { ssid: 'Open', security: 'nopass' }), 'WIFI:T:nopass;S:Open;;');
  assert.equal(P.build('wifi', { ssid: 'H', password: 'p', hidden: true }), 'WIFI:T:WPA;S:H;P:p;H:true;;');
});

test('sms, tel, email, geo, whatsapp', () => {
  assert.equal(P.build('sms', { phone: '+968 9000 0000', message: 'Hi' }), 'SMSTO:+96890000000:Hi');
  assert.equal(P.build('tel', { phone: '+968 9000-0000' }), 'tel:+96890000000');
  assert.equal(P.build('email', { to: 'a@b.om', subject: 'Order #1', body: 'Hello there' }), 'mailto:a@b.om?subject=Order%20%231&body=Hello%20there');
  assert.equal(P.build('geo', { lat: '24.3643', lng: '56.7465' }), 'geo:24.3643,56.7465');
  assert.throws(() => P.build('geo', { lat: 100, lng: 0 }));
  assert.equal(P.build('whatsapp', { phone: '+968 9000 0000' }), 'https://wa.me/96890000000');
  assert.throws(() => P.build('nope', {}));
});

test('contrast and QR size grows with data', () => {
  assert.ok(P.contrast('#000000', '#ffffff') > 20);
  assert.ok(P.contrast('#777777', '#888888') < 1.5);
  assert.ok(QR.matrix('x'.repeat(200)).length > QR.matrix('x').length);
});

test('contact card and calendar event', () => {
  const v = P.build('vcard', { name: 'Sara, Co', phone: '+968 9000 0000', url: 'acme.om' });
  assert.ok(v.startsWith('BEGIN:VCARD\nVERSION:3.0\nN:Sara\\, Co;;;;'));
  assert.ok(v.includes('TEL;TYPE=CELL:+96890000000') && v.includes('URL:https://acme.om'));
  assert.throws(() => P.build('vcard', {}));
  const e = P.build('event', { title: 'Open day; free', start: '2027-02-01T10:00', end: '2027-02-01T13:30', place: 'Sohar' });
  assert.equal(e, 'BEGIN:VEVENT\nSUMMARY:Open day\\; free\nDTSTART:20270201T100000\nDTEND:20270201T133000\nLOCATION:Sohar\nEND:VEVENT');
  assert.throws(() => P.build('event', { start: '2027-02-01T10:00', end: '2027-01-01T10:00' }));
});

test('batch makes one code per line with optional labels', () => {
  const b = P.batch('example.com/t1 | Table 1\n\nhttps://x.co', 'url');
  assert.deepEqual(b, [{ label: 'Table 1', payload: 'https://example.com/t1' }, { label: 'https://x.co', payload: 'https://x.co' }]);
});
