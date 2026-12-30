const http = require('http');
const os = require('os');

const PORT = process.env.PORT || 3000;

const server = http.createServer((req, res) => {
  const requestUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = requestUrl.pathname;
  const method = req.method;

  // Common custom headers
  res.setHeader('X-Powered-By', 'Node.js-HTTP-Module');
  res.setHeader('X-Request-Timestamp', new Date().toISOString());

  if (method === 'GET' && pathname === '/') {
    res.writeHead(200, {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=60',
      'X-Custom-Route': 'home-text'
    });
    res.end('Welcome to the Node.js Static File & Custom Header Server!\nAvailable routes: GET /, GET /about, GET /info');
    return;
  }

  if (method === 'GET' && pathname === '/about') {
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'X-Custom-Header': 'About-Page-Response',
      'X-Author': 'Node-HTTP-Assignment-3'
    });
    res.end(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>About - Node.js HTTP Server</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 680px; margin: 3rem auto; padding: 0 1.25rem; line-height: 1.6; color: #0f172a; }
    h1 { color: #0369a1; }
    code { background: #f1f5f9; padding: 0.15rem 0.4rem; border-radius: 4px; }
    .card { background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 10px; padding: 1.25rem; margin-top: 1rem; }
  </style>
</head>
<body>
  <h1>About This Server</h1>
  <p>This HTML page is served directly using Node.js built-in <code>http.createServer()</code> with custom response headers.</p>
  <div class="card">
    <strong>Custom Headers Included:</strong>
    <ul>
      <li><code>Content-Type: text/html; charset=utf-8</code></li>
      <li><code>Cache-Control: no-cache, no-store, must-revalidate</code></li>
      <li><code>X-Custom-Header: About-Page-Response</code></li>
      <li><code>X-Author: Node-HTTP-Assignment-3</code></li>
    </ul>
  </div>
</body>
</html>`);
    return;
  }

  if (method === 'GET' && pathname === '/info') {
    const metadata = {
      status: 'ok',
      server: {
        nodeVersion: process.version,
        platform: process.platform,
        hostname: os.hostname(),
        uptimeSeconds: Math.round(process.uptime()),
        port: PORT
      },
      request: {
        method,
        url: req.url,
        pathname,
        headers: req.headers
      },
      timestamp: new Date().toISOString()
    };

    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-cache',
      'X-Custom-Route': 'server-info-json'
    });
    res.end(JSON.stringify(metadata, null, 2));
    return;
  }

  // ANY /* -> 404 Not Found
  res.writeHead(404, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Error-Reason': 'Route-Not-Found'
  });
  res.end(
    JSON.stringify(
      {
        statusCode: 404,
        error: 'Not Found',
        message: `Cannot ${method} ${pathname}`
      },
      null,
      2
    )
  );
});

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT} (Port: ${PORT})`);
  });
}

module.exports = server;
