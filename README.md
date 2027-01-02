# QR Code Studio

Free QR codes for small businesses and everyone else, made **in your browser**: website links, **Wi-Fi passwords** for your café, **WhatsApp** chats, phone, SMS, email, map locations, **contact cards** and **calendar events**.

**Live demo:** https://itsmefaijas.github.io/qr-code-studio/

- Ten types with correct payload formats (`WIFI:` with escaping, `SMSTO:`, `mailto:`, `geo:`, `wa.me`)
- Colours with a contrast warning, error-correction level, optional logo in the middle (switches to High correction automatically)
- PNG and SVG download, UTF-8 so Arabic text works
- **Words under the code** such as "Scan for our menu", in both PNG and SVG
- **A sheet of many codes**: one link per line with an optional label (for example one code per table), ready to print
- **Recent codes** on this device so you can make the same one again in one tap
- No sign-up, no tracking, codes never expire because nothing goes through a server

Scan every code with your phone before printing.

## Tests

```bash
node --test
```

QR encoding uses [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (MIT), see `THIRD_PARTY.md`.

## License

MIT © Faijas · AutoTechServe
