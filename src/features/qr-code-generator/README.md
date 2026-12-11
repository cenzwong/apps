# QRlink

This React feature is served at `/apps/qr-code-generator/`; the former `/tools/tools/qr-code-generator.html` URL redirects here. It retains the original MIT-licensed Kazuhiko Arase encoder as a local vendor module, UTF-8 byte handling, 2,200-byte limit, link fragments, edit and viewer modes, clipboard fallback and PNG export. QR content is stored in the shared URL, not in application storage or a remote service. The former stylesheet URL remains available.

Browser tests compare generated PNG pixels with the original for ASCII and Unicode inputs and exercise fragment restoration, viewing, size limits and the PNG download. Physical-device scanning, clipboard permissions and assistive technology remain unverified. Anyone with a shared link can read its content.
