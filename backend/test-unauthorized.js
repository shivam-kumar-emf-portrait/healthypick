const http = require('http');

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/images/product-main',
  method: 'POST',
};

const req = http.request(options, res => {
  console.log('STATUS:', res.statusCode);
  res.on('data', d => process.stdout.write(d));
});

req.on('error', e => console.error(e));
req.end();
