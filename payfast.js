// ═══════════════════════════════════════
//  PayFast Payment Integration (ZAR)
//  techpath/backend/payfast.js
// ═══════════════════════════════════════

const crypto = require('crypto');

const PAYFAST = {
  merchantId:  process.env.PAYFAST_MERCHANT_ID,
  merchantKey: process.env.PAYFAST_MERCHANT_KEY,
  passphrase:  process.env.PAYFAST_PASSPHRASE,
  // Use sandbox for testing:
  url: process.env.NODE_ENV === 'production'
    ? 'https://www.payfast.co.za/eng/process'
    : 'https://sandbox.payfast.co.za/eng/process'
};

const PLANS = {
  daily:   { amount: '16.00',  name: 'TechPath Daily Access'   },
  monthly: { amount: '100.00', name: 'TechPath Monthly Plan'   },
  yearly:  { amount: '500.00', name: 'TechPath Yearly Plan'    }
};

// Build the PayFast payment URL for redirect
function buildPaymentURL(userId, plan, userEmail, userName) {
  const planInfo = PLANS[plan];
  if (!planInfo) throw new Error('Invalid plan');

  const [firstName, ...rest] = userName.split(' ');

  const params = {
    merchant_id:   PAYFAST.merchantId,
    merchant_key:  PAYFAST.merchantKey,
    return_url:    'https://techpathlearn.netlify.app/success',
    cancel_url:    'https://techpathlearn.netlify.app/cancel',
    notify_url:    'https://techpath-backend-1.onrender.com/api/payment/notify',
    name_first:    firstName,
    name_last:     rest.join(' ') || '-',
    email_address: userEmail,
    amount:        planInfo.amount,
    item_name:     planInfo.name,
    custom_str1:   userId,   // so we know who paid
    custom_str2:   plan,
  };

  // Generate MD5 signature
  const paramString = Object.entries(params)
    .map(([k, v]) => `${k}=${encodeURIComponent(v.trim())}`)
    .join('&');

  const signatureString = PAYFAST.passphrase
    ? `${paramString}&passphrase=${encodeURIComponent(PAYFAST.passphrase)}`
    : paramString;

  params.signature = crypto
    .createHash('md5')
    .update(signatureString)
    .digest('hex');

  const query = new URLSearchParams(params).toString();
  return `${PAYFAST.url}?${query}`;
}

module.exports = { buildPaymentURL, PLANS };
