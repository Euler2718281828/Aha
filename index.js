/*
Replit Proxy Loader (Express app)

See README.md for setup and security notes.
*/

const express = require('express');
const bodyParser = require('body-parser');
const { URL } = require('url');

const fetch = global.fetch || require('node-fetch');

const app = express();
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

const PORT = process.env.PORT || 3000;
const PROXY_BASE = process.env.PROXY_BASE || '';
const PROXY_API_KEY = process.env.PROXY_API_KEY || '';
const PROXY_API_KEY_HEADER = process.env.PROXY_API_KEY_HEADER || 'Authorization';

// Simple HTML template served at '/'
function htmlTemplate(bodyHtml) {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Replit Proxy Loader</title>
    <style>
      body { font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial; padding: 20px; }
      input[type=text] { width: 70%; padding: 8px; }
      button { padding: 8px 12px; }
      iframe { width: 100%; height: 80vh; border: 1px solid #ddd; }
      .note { color: #666; font-size: 0.9rem; }
      pre { background:#f6f8fa; padding:10px; border-radius:6px; }
    </style>
  </head>
  <body>
    ${bodyHtml}
  </body>
</html>`;
}

app.get('/', (req, res) => {
  const body = `
    <h1>Replit Proxy Loader</h1>
    <form method="GET" action="/view">
      <label>URL to load: <input type="text" name="url" placeholder="https://example.com" required></label>
      <button type="submit">Load</button>
    </form>
    <p class="note">This server will fetch the page and display it inside an iframe. If you want to use an external proxy service, set PROXY_BASE in environment variables.</p>
    <hr />
    <h3>Configured Proxy</h3>
    <p class="note">PROXY_BASE = ${PROXY_BASE ? PROXY_BASE : '<em>not set (direct fetch)</em>'}</p>
  `;
  res.send(htmlTemplate(body));
});

app.get('/view', (req, res) => {
  const target = req.query.url || '';
  if (!target) return res.redirect('/');
  const safeUrl = encodeURIComponent(target);
  const body = `
    <h1>Viewing: ${escapeHtml(target)}</h1>
    <p><a href="/">← Back</a></p>
    <iframe src="/fetch?url=${safeUrl}" sandbox="allow-same-origin allow-scripts allow-forms"></iframe>
  `;
  res.send(htmlTemplate(body));
});

app.get('/fetch', async (req, res) => {
  const encoded = req.query.url || '';
  if (!encoded) return res.status(400).send('Missing url parameter');

  let targetUrl;
  try {
    targetUrl = decodeURIComponent(encoded);
  } catch (e) {
    return res.status(400).send('Invalid url encoding');
  }

  // Basic validation - only allow http(s)
  try {
    const parsed = new URL(targetUrl);
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return res.status(400).send('Only http and https URLs are allowed');
    }
  } catch (e) {
    return res.status(400).send('Invalid URL');
  }

  try {
    // Build the request URL depending on PROXY_BASE
    let requestUrl = '';
    if (PROXY_BASE) {
      if (PROXY_BASE.includes('{url}')) {
        requestUrl = PROXY_BASE.replace('{url}', encodeURIComponent(targetUrl));
      } else {
        requestUrl = PROXY_BASE.endsWith('/') ? `${PROXY_BASE}${encodeURIComponent(targetUrl)}` : `${PROXY_BASE}${encodeURIComponent(targetUrl)}`;
      }
    } else {
      requestUrl = targetUrl;
    }

    const fetchOptions = { method: 'GET', redirect: 'follow', headers: {} };
    if (PROXY_API_KEY) {
      fetchOptions.headers[PROXY_API_KEY_HEADER] = PROXY_API_KEY;
    }

    const response = await fetch(requestUrl, fetchOptions);

    const contentType = response.headers.get('content-type') || 'text/html; charset=utf-8';
    res.status(response.status);
    res.set('Content-Type', contentType);
    res.set('Cache-Control', 'no-store');

    const buffer = await response.arrayBuffer();
    return res.send(Buffer.from(buffer));
  } catch (err) {
    console.error('Fetch error', err);
    return res.status(502).send('Error fetching target URL: ' + String(err.message || err));
  }
});

// Helper to escape user-provided text in HTML
function escapeHtml(unsafe) {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
