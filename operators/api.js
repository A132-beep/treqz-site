// The operator API's address: the one place to change it. tools/operator_pages.py and publish_operators.py read LIVE from here too.
// Local copy: node ios/server/dev.mjs on :8788 (add ?nosrv to the editor's address to try the no-server mode locally).
// LIVE '' = no server (the site is GitHub Pages only): the builder needs no sign-in, keeps the draft on the device, and sends the finished
// page to Treqz by email through SEND (the Operators.gs web app, social/email/apps-script/SETUP.md). Put a server address in LIVE to get accounts back.
window.TQ_API = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && !/[?&]nosrv\b/.test(location.search) ? 'http://localhost:8788/api/operator' : /* LIVE */ '';
window.TQ_SEND = /* SEND */ 'https://script.google.com/macros/s/AKfycbwMZ_sF3IjZpvlps1LW9uDK56ANJ7-Wok5xXAJKJRmTP9pz8-MdihAo3hvLI69kZFCrtQ/exec';   // Apps Script "Treqz welcome email" project, Operators.gs, deployment "Operator pages"
