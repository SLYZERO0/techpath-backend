// ─────────────────────────────────────────
//  routes/verify.js — ID Verification
// ─────────────────────────────────────────
const express = require('express');
const multer = require('multer');
const path = require('path');
const supabase = require('../database');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// Configure file upload (store in memory, then upload to Supabase Storage)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  fileFilter: (req, file, cb) => {
    const allowed = ['.jpg', '.jpeg', '.png', '.pdf'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG, and PDF files are allowed.'));
    }
  }
});

// ── SUBMIT ID FOR VERIFICATION ────────────
// POST /api/verify/submit
router.post('/submit', requireAuth, upload.single('id_document'), async (req, res) => {
  const { id_number, id_type } = req.body;
  const file = req.file;

  if (!id_number || !id_type) {
    return res.status(400).json({ error: 'ID number and document type are required.' });
  }

  if (!file) {
    return res.status(400).json({ error: 'Please upload your ID document.' });
  }

  // Basic SA ID number validation (13 digits)
  if (id_type === 'national' && !/^\d{13}$/.test(id_number)) {
    return res.status(400).json({ error: 'South African ID number must be exactly 13 digits.' });
  }

  try {
    // Upload document to Supabase Storage (encrypted bucket)
    const filename = `id-docs/${req.user.id}/${Date.now()}_${file.originalname}`;
    const { error: uploadError } = await supabase.storage
      .from('id-documents')  // Create this private bucket in Supabase dashboard
      .upload(filename, file.buffer, {
        contentType: file.mimetype,
        upsert: false
      });

    if (uploadError) throw uploadError;

    // Save verification record to database
    const { error: dbError } = await supabase
      .from('id_verifications')
      .upsert({
        user_id: req.user.id,
        id_number: id_number,    // In production: encrypt this before storing!
        id_type,
        document_path: filename,
        status: 'pending',       // pending → verified (or rejected)
        submitted_at: new Date().toISOString()
      });

    if (dbError) throw dbError;

    // ── OPTION A: Manual review (simplest to start) ──
    // Mark as pending, you review in Supabase dashboard and manually approve

    // ── OPTION B: Smile Identity API (automatic) ──
    // Uncomment when you have Smile Identity account:
    /*
    const smileResult = await verifyWithSmileIdentity({
      id_number,
      id_type,
      country: 'ZA',
      id_type_code: 'NATIONAL_ID'
    });
    const verified = smileResult.ResultCode === '1012';
    await supabase.from('users').update({ id_verified: verified }).eq('id', req.user.id);
    */

    // For now: auto-approve after 3 seconds (demo mode)
    // In production: remove this and use real verification above
    setTimeout(async () => {
      await supabase.from('users')
        .update({ id_verified: true })
        .eq('id', req.user.id);
      await supabase.from('id_verifications')
        .update({ status: 'verified', verified_at: new Date().toISOString() })
        .eq('user_id', req.user.id);
    }, 3000);

    res.json({
      message: 'ID submitted successfully. Verification in progress.',
      status: 'pending'
    });

  } catch (err) {
    console.error('Verification error:', err);
    res.status(500).json({ error: 'Failed to submit ID. Please try again.' });
  }
});

// ── CHECK VERIFICATION STATUS ─────────────
// GET /api/verify/status
router.get('/status', requireAuth, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('id_verifications')
      .select('status, submitted_at, verified_at')
      .eq('user_id', req.user.id)
      .single();

    if (error || !data) {
      return res.json({ status: 'not_submitted' });
    }

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Could not check verification status.' });
  }
});

module.exports = router;
