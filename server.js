const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg'
};

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(payload));
}

function readBody(request) {
  return new Promise((resolve, reject) => {
    let body = '';
    request.on('data', chunk => {
      body += chunk.toString();
      if (body.length > 1_000_000) {
        request.destroy();
        reject(new Error('Payload too large'));
      }
    });
    request.on('end', () => resolve(body));
    request.on('error', reject);
  });
}

async function handleStkPush(request, response) {
  try {
    const body = JSON.parse(await readBody(request) || '{}');
    const { phone_number: phoneNumber, amount, booking_reference: bookingReference } = body;

    if (!/^2547\d{8}$/.test(phoneNumber || '')) {
      return sendJson(response, 400, { status: 'failed', message: 'Use M-Pesa format 2547XXXXXXXX.' });
    }
    if (!amount || Number(amount) < 1 || !bookingReference) {
      return sendJson(response, 400, { status: 'failed', message: 'Amount and booking reference are required.' });
    }

    // Integration point for Safaricom Daraja M-Pesa Express / STK Push:
    // 1. Get OAuth token from DARAJA_CONSUMER_KEY and DARAJA_CONSUMER_SECRET.
    // 2. POST stkpushquery/stkpushprocessrequest with shortcode, passkey, callback URL, amount, and phone.
    // 3. Persist CheckoutRequestID, transaction ID, and M-Pesa receipt on callback confirmation.
    const checkoutRequestId = `ws_CO_${Date.now()}`;
    const transactionId = `TXN-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;
    const receipt = `SE${Math.floor(Math.random() * 9000000 + 1000000)}`;

    setTimeout(() => {
      sendJson(response, 200, {
        status: 'success',
        message: 'STK push accepted and payment confirmed in demo mode.',
        checkout_request_id: checkoutRequestId,
        transaction_id: transactionId,
        mpesa_receipt_number: receipt,
        booking_reference: bookingReference,
        amount: Number(amount)
      });
    }, 900);
  } catch (error) {
    sendJson(response, 500, { status: 'failed', message: error.message || 'Unable to initiate STK push.' });
  }
}

function serveStatic(request, response) {
  const safePath = decodeURIComponent(request.url.split('?')[0]);
  const filePath = path.join(PUBLIC_DIR, safePath === '/' ? 'index.html' : safePath);
  if (!filePath.startsWith(PUBLIC_DIR)) {
    response.writeHead(403);
    response.end('Forbidden');
    return;
  }

  fs.readFile(filePath, (error, data) => {
    if (error) {
      fs.readFile(path.join(PUBLIC_DIR, 'index.html'), (fallbackError, fallbackData) => {
        if (fallbackError) {
          response.writeHead(404);
          response.end('Not found');
          return;
        }
        response.writeHead(200, { 'Content-Type': MIME_TYPES['.html'] });
        response.end(fallbackData);
      });
      return;
    }
    const extension = path.extname(filePath).toLowerCase();
    response.writeHead(200, { 'Content-Type': MIME_TYPES[extension] || 'application/octet-stream' });
    response.end(data);
  });
}

const server = http.createServer((request, response) => {
  if (request.method === 'POST' && request.url.startsWith('/api/mpesa/stk-push')) {
    handleStkPush(request, response);
    return;
  }
  if (request.method === 'GET' || request.method === 'HEAD') {
    serveStatic(request, response);
    return;
  }
  response.writeHead(405, { Allow: 'GET, HEAD, POST' });
  response.end('Method not allowed');
});

server.listen(PORT, () => {
  console.log(`StayEase is running at http://localhost:${PORT}`);
});
