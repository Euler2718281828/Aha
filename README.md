# Replit Proxy App

This repository contains a simple Node.js + Express app that:

1. Accepts a URL from the user.
2. Optionally uses an external proxy service to fetch that URL.
3. Returns the fetched page to the browser inside an iframe.

## Files

- `index.js` - main server file.
- `package.json` - project manifest.
- `README.md` - this file.
- `.gitignore` - common ignores.
- `LICENSE` - MIT license.

## Quick start

1. Install dependencies:

```bash
npm install
```

2. (Optional) Set environment variables:

- `PROXY_BASE` - optional. Examples:
  - `https://api.allorigins.win/raw?url={{url}}`
  - `https://thingproxy.freeboard.io/fetch/{{url}}`
  If `PROXY_BASE` contains `{{url}}` it will be replaced with the encoded target URL. Otherwise the encoded URL will be appended.

- `PROXY_API_KEY` - optional API key for your proxy.
- `PROXY_API_KEY_HEADER` - header name to send the API key in (default: `Authorization`).
- `PORT` - port to listen on (default: 3000).

3. Start:

```bash
npm start
```

4. Open `http://localhost:3000` and enter a URL.

## Security notes

- This server will fetch arbitrary URLs and may be used to probe internal networks (SSRF). Do not expose it publicly without additional protections.
- Add an allowlist or authentication before using in production.
- Free public proxies may be rate-limited or unreliable.

## Deploying to Replit

- Create a new Node.js Repl and upload these files.
- In the Replit Secrets panel, set `PROXY_BASE` / `PROXY_API_KEY` as needed.
- Click Run.

## License

MIT
