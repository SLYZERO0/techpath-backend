// ─────────────────────────────────────────
//  middleware/auth.js — JWT verification
// ─────────────────────────────────────────
const jwt = require('jsonwebtoken');

function requireAuth(req, res, next) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided. Please log in.' });
  }

  const token = header.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;  // { id, email, name }
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token. Please log in again.' });
  }
}

function requireActiveSubscription(req, res, next) {
  const user = req.user;
  // Check subscription status from token or DB
  if (!user.subscription_active) {
    return res.status(403).json({
      error: 'No active subscription.',
      redirect: '/pricing'
    });
  }
  next();
}

module.exports = { requireAuth, requireActiveSubscription };
