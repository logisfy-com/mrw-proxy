const http = require('http');
const https = require('https');

const SECRET = process.env.PROXY_SECRET || 'cambiar-esto';

http.createServer((req, res) => {
  if (req.headers['x-proxy-token'] !== SECRET) {
    res.writeHead(401);
    return res.end('Unauthorized');
  }

  let body = [];
  req.on('data', chunk => body.push(chunk));
  req.on('end', () => {
    body = Buffer.concat(body);

    const options = {
      hostname: 'sagec.mrw.es',
      port: 443,
      path: req.url || '/MRWEnvio.asmx',
      method: req.method,
      headers: {
        ...req.headers,
        host: 'sagec.mrw.es',
        'content-length': body.length,
      },
    };

    const proxy = https.request(options, (r) => {
      res.writeHead(r.statusCode, r.headers);
      r.pipe(res);
    });

    proxy.on('error', (e) => {
      res.writeHead(502);
      res.end('Proxy error: ' + e.message);
    });

    proxy.write(body);
    proxy.end();
  });

}).listen(process.env.PORT || 3000, () => {
  console.log('MRW Proxy running on port', process.env.PORT || 3000);
});