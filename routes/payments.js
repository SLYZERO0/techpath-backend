// ─────────────────────────────────────────
//  routes/payments.js — PayFast Integration
// ─────────────────────────────────────────
const express = require('express');
const crypto = require('crypto');
const supabase = require('../database');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// Plan prices in cents (PayFast uses cents)
const PLANS = {
  daily:   { amount: 1600,  label: 'TechPath Daily',   recurring: true,  frequency: 3 }, // 3 = daily
  monthly: { amount: 10000, label: 'TechPath Monthly',  recurring: true,  frequency: 4 }, // 4 = monthly
  yearly:  { amount: 50000, label: 'TechPath Yearly',   recurring: true,  frequency: 6 }, // 6 = yearly
};

// ── CREATE PAYMENT ────────────────────────
// POST /api/payments/create
// Generates PayFast payment data for the frontend to submit
router.post('/create', requireAuth, async (req, res) => {
  const { plan } = req.body;
  const user = req.user;

  if (!PLANS[plan]) {
    return res.status(400).json({ error: 'Invalid plan.' });
  }

  const planDetails = PLANS[plan];
  const isLive = process.env.PAYFAST_SANDBOX !== 'true';
  const baseUrl = process.env.FRONTEND_URL;

  // Build PayFast payment data
  const paymentData = {
    merchant_id: process.env.PAYFAST_MERCHANT_ID,
    merchant_key: process.env.PAYFAST_MERCHANT_KEY,
    return_url: `${baseUrl}/payment-success`,
    cancel_url: `${baseUrl}/payment-cancel`,
    notify_url: `${baseUrl}/api/payments/notify`, // PayFast posts here

    // Buyer info
    name_first: user.name.split(' ')[0],
    name_last: user.name.split(' ').slice(1).join(' ') || 'Student',
    email_address: user.email,

    // Payment info
    m_payment_id: `${user.id}_${plan}_${Date.now()}`,
    amount: (planDetails.amount / 100).toFixed(2),
    item_name: planDetails.label,
    item_description: `TechPath IT Learning - ${plan} subscription`,

    // Subscription settings
    subscription_type: 1,
    billing_date: new Date().toISOString().split('T')[0],
    recurring_amount: (planDetails.amount / 100).toFixed(2),
    frequency: planDetails.frequency,
    cycles: 0, // 0 = indefinite
  };

  // Generate PayFast signature
  const signature = generateSignature(paymentData, process.env.PAYFAST_PASSPHRASE);
  paymentData.signature = signature;

  const payfastUrl = isLive
    ? 'https://www.payfast.co.za/eng/process'
    : 'https://sandbox.payfast.co.za/eng/process';

  res.json({ paymentData, payfastUrl });
});

// ── PAYFAST WEBHOOK (ITN) ─────────────────
// POST /api/payments/notify
// PayFast calls this when payment is made
router.post('/notify', express.urlencoded({ extended: true }), async (req, res) => {
  const data = req.body;

  // Verify the signature
  const receivedSig = data.signature;
  delete data.signature;
  const expectedSig = generateSignature(data, process.env.PAYFAST_PASSPHRASE);

  if (receivedSig !== expectedSig) {
    console.error('PayFast signature mismatch!');
    return res.status(400).send('Invalid signature');
  }

  // Verify it came from PayFast IPs
  const payfastIPs = ['197.97.145.144', '197.97.145.145', '197.97.145.146', '197.97.145.147'];
  const clientIP = req.ip || req.connection.remoteAddress;
  if (!payfastIPs.includes(clientIP) && process.env.PAYFAST_SANDBOX !== 'true') {
    console.error('Request not from PayFast IP:', clientIP);
    return res.status(403).send('Forbidden');
  }

  const { m_payment_id, payment_status, token } = data;
  const userId = m_payment_id.split('_')[0];

  if (payment_status === 'COMPLETE') {
    // Update user subscription in database
    const subscriptionEnds = calculateSubscriptionEnd(m_payment_id.split('_')[1]);

    await supabase
      .from('users')
      .update({
        subscription_active: true,
        payfast_token: token,
        subscription_ends_at: subscriptionEnds,
        updated_at: new Date().toISOString()
      })
      .eq('id', userId);

    // Log the payment
    await supabase.from('payments').insert({
      user_id: userId,
      amount: parseFloat(data.amount_gross),
      plan: m_payment_id.split('_')[1],
      payfast_token: token,
      payment_id: m_payment_id,
      status: 'complete',
      paid_at: new Date().toISOString()
    });

    console.log(`✅ Payment complete for user ${userId}`);
  } else if (payment_status === 'CANCELLED') {
    await supabase
      .from('users')
      .update({ subscription_active: false })
      .eq('id', userId);

    console.log(`❌ Payment cancelled for user ${userId}`);
  }

  res.status(200).send('OK');
});

// ── GET BILLING HISTORY ───────────────────
// GET /api/payments/history
router.get('/history', requireAuth, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('payments')
      .select('*')
      .eq('user_id', req.user.id)
      .order('paid_at', { ascending: false });

    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch billing history.' });
  }
});

// ── HELPERS ───────────────────────────────
function generateSignature(data, passphrase) {
  // Sort keys alphabetically and build query string
  const str = Object.keys(data)
    .sort()
    .filter(k => data[k] !== '' && data[k] !== null && data[k] !== undefined)
    .map(k => `${k}=${encodeURIComponent(data[k]).replace(/%20/g, '+')}`)
    .join('&');

  const toHash = passphrase ? `${str}&passphrase=${encodeURIComponent(passphrase)}` : str;
  return crypto.createHash('md5').update(toHash).digest('hex');
}

function calculateSubscriptionEnd(plan) {
  const d = new Date();
  if (plan === 'daily')   d.setDate(d.getDate() + 1);
  if (plan === 'monthly') d.setMonth(d.getMonth() + 1);
  if (plan === 'yearly')  d.setFullYear(d.getFullYear() + 1);
  return d.toISOString();
}

module.exports = router;
