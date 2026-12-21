const express = require('express');
const nodemailer = require('nodemailer');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const astrologerController = require('../controllers/astrologerController');
const prokeralaController = require('../controllers/prokeralaController');

const router = express.Router();

// ─── Public Forgot / Reset Password via 6-Digit Email OTP ─────────────────────
const otpStore = new Map(); // email -> { otp, expiresAt, attempts }

function createMailTransporter() {
  const user = process.env.SMTP_USER || process.env.EMAIL_USER;
  const pass = process.env.SMTP_PASS || process.env.EMAIL_PASS;
  if (!user || !pass) return null;

  if (process.env.SMTP_HOST) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587', 10),
      secure: process.env.SMTP_SECURE === 'true',
      auth: { user, pass },
    });
  }
  return nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass },
  });
}

router.post('/forgot-password', async (req, res) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    if (!email) {
      return res.status(400).json({ message: 'Please enter your registered email address.' });
    }

    const user = await User.findOne({ email, role: 'astrologer' });
    if (!user) {
      return res.status(404).json({ message: 'No astrologer account found with this email.' });
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000));
    otpStore.set(email, {
      otp,
      expiresAt: Date.now() + 10 * 60 * 1000, // 10 minutes
      attempts: 0,
    });

    const transporter = createMailTransporter();
    if (transporter) {
      try {
        await transporter.sendMail({
          from: process.env.EMAIL_FROM || process.env.SMTP_USER || process.env.EMAIL_USER,
          to: email,
          subject: 'AstroConsult — Astrologer Password Reset OTP',
          html: `
            <div style="font-family:sans-serif;max-width:480px;margin:auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px;">
              <h2 style="color:#4f46e5;margin-top:0;">Password Reset OTP</h2>
              <p>Hello ${user.name || 'Astrologer'},</p>
              <p>Use the 6-digit OTP below to reset your Astrologer Portal password. It is valid for <strong>10 minutes</strong>:</p>
              <div style="font-size:28px;font-weight:bold;letter-spacing:6px;text-align:center;padding:14px;background:#f8fafc;border-radius:8px;color:#0f172a;margin:18px 0;">
                ${otp}
              </div>
              <p style="font-size:12px;color:#64748b;">If you did not request this, you can safely ignore this email.</p>
            </div>
          `,
        });
        return res.json({ message: '6-digit OTP sent to your registered email.' });
      } catch (mailErr) {
        console.error('[OTP MAIL ERROR]:', mailErr.message);
      }
    }

    // Fallback when SMTP is not configured locally
    console.log(`[ASTROLOGER OTP] Email: ${email} | OTP: ${otp} (valid 10 min)`);
    return res.json({
      message: 'OTP generated! Check your email (or backend terminal in local dev).',
    });
  } catch (err) {
    console.error('Forgot password error:', err);
    return res.status(500).json({ message: 'Failed to send OTP. Please try again.' });
  }
});

router.post('/reset-password', async (req, res) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    const otp = String(req.body.otp || '').trim();
    const newPassword = String(req.body.newPassword || '');

    if (!email || !otp || !newPassword) {
      return res.status(400).json({ message: 'Email, OTP, and new password are required.' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const record = otpStore.get(email);
    if (!record) {
      return res.status(400).json({ message: 'No active OTP found. Please request a new OTP.' });
    }
    if (Date.now() > record.expiresAt) {
      otpStore.delete(email);
      return res.status(400).json({ message: 'OTP has expired. Please request a new OTP.' });
    }
    if (record.attempts >= 5) {
      otpStore.delete(email);
      return res.status(429).json({ message: 'Too many wrong attempts. Please request a new OTP.' });
    }
    if (record.otp !== otp) {
      record.attempts += 1;
      return res.status(400).json({ message: 'Invalid OTP. Please check and try again.' });
    }

    const user = await User.findOne({ email, role: 'astrologer' });
    if (!user) {
      return res.status(404).json({ message: 'Account not found.' });
    }

    user.password = newPassword;
    await user.save();
    otpStore.delete(email);

    return res.json({ message: 'Password updated successfully! You can now sign in.' });
  } catch (err) {
    console.error('Reset password error:', err);
    return res.status(500).json({ message: 'Failed to reset password.' });
  }
});

// All routes below require authentication
router.use(protect);

// Profile routes
router.get('/profile', astrologerController.getProfile);
router.put('/profile', astrologerController.updateProfile);

// Appointment routes
router.get('/appointments', astrologerController.getMyAppointments);
router.get('/appointments/:id', astrologerController.getAppointmentById);
router.put('/appointments/:id', astrologerController.updateAppointment);

// Dashboard routes
router.get('/upcoming-appointments', astrologerController.getUpcomingAppointments);

// Prokerala Astro Tools
router.get('/astro/kundli-advanced', prokeralaController.getAdvancedKundli);
router.get('/astro/chart', prokeralaController.getChart);
router.get('/astro/sade-sati-advanced', prokeralaController.getAdvancedSadesati);
router.get('/astro/dasha-periods', prokeralaController.getDashaPeriods);
router.get('/astro/matching-advanced', prokeralaController.getAdvancedMatching);
router.post('/astro/personal-report', prokeralaController.getPersonalReport);
router.get('/astro/kaal-sarp-dosha', prokeralaController.getKaalSarpDosha);
router.get('/astro/mangal-dosha-advanced', prokeralaController.getMangalDoshaAdvanced);
router.get('/astro/planet-position', prokeralaController.getPlanetPosition);
router.get('/astro/daily-prediction-advanced', prokeralaController.getDailyPredictionAdvanced);
router.get('/astro/panchang-advanced', prokeralaController.getAdvancedPanchang);

module.exports = router;