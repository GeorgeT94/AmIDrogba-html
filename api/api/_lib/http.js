'use strict';
// Tiny helpers shared by the endpoints. Files starting with "_" are not exposed as routes by Vercel.

function send(res, status, obj) {
  res.setHeader('Cache-Control', 'no-store');
  res.status(status).json(obj);
}

// Vercel parses JSON bodies for us when Content-Type is application/json; be forgiving if it arrives as a string.
function readBody(req) {
  let b = req.body;
  if (typeof b === 'string') {
    try { b = JSON.parse(b); } catch { return null; }
  }
  return b && typeof b === 'object' && !Array.isArray(b) ? b : null;
}

function allow(req, res, method) {
  if (req.method === method) return true;
  res.setHeader('Allow', method);
  send(res, 405, { error: 'method not allowed' });
  return false;
}

module.exports = { send, readBody, allow };
