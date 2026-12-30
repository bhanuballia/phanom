const express = require('express');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Astrologer = require('../models/Astrologer');
const Review = require('../models/Review');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Register
router.post('/register', async (req, res) => {
  try {
    // Check if database is connected
    if (mongoose.connection.readyState !== 1) {
      if (mongoose.connection.readyState === 2) {
        console.log('DB is connecting... waiting for connection to establish');
        // Wait for connection to establish (max 5 seconds)
        await new Promise((resolve) => {
          let attempts = 0;
          const interval = setInterval(() => {
            attempts++;
            if (mongoose.connection.readyState === 1 || attempts > 50) {
              clearInterval(interval);
              resolve();
            }
          }, 100);
        });
      }

      if (mongoose.connection.readyState !== 1) {
        console.error('DB Connection Error: MongoDB is not connected (readyState: ' + mongoose.connection.readyState + ')');
        return res.status(503).json({ message: 'Service temporarily unavailable: Database connection error' });
      }
    }

    const {
      name,
      email,
      password,
      phone,
      dateOfBirth,
      timeOfBirth,
      placeOfBirth,
      role,
      qualification,
      experience,
      specialization,
      pricing,
      latitude,
      longitude,
      timezone
    } = req.body;

    // Enhanced validation
    if (!name || !email || !password || !phone || !dateOfBirth || !timeOfBirth || !placeOfBirth) {
      return res.status(400).json({ message: 'All fields are required for registration' });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address' });
    }

    // Validate password strength
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    // Validate phone number (basic validation)
    const phoneRegex = /^[+]?[0-9]{10,15}$/;
    if (!phoneRegex.test(phone.replace(/[\s()-]/g, ''))) {
      return res.status(400).json({ message: 'Please enter a valid phone number' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [
        { email: email.toLowerCase() },
        { phone: phone }
      ]
    });

    if (existingUser) {
      if (existingUser.email === email.toLowerCase()) {
        return res.status(400).json({ message: 'User already exists with this email' });
      }
      if (existingUser.phone === phone) {
        return res.status(400).json({ message: 'User already exists with this phone number' });
      }
    }

    // Create new user with enhanced data storage
    const user = new User({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      phone: phone.trim(),
      dateOfBirth: new Date(dateOfBirth),
      timeOfBirth: timeOfBirth.trim(),
      placeOfBirth: placeOfBirth.trim(),
      role: role || 'client',
      isVerified: false, // Email verification can be added later
      profilePicture: '', // Default empty, can be updated later
      latitude: latitude || 0,
      longitude: longitude || 0,
      timezone: timezone || '',
      // Astrologer-specific fields (only if role is astrologer)
      ...(role === 'astrologer' && {
        specialization: specialization ? [specialization] : [],
        experience: experience || 0,
        pricing: pricing || 100,
        // Set default values for other astrologer fields
        languages: ['Hindi', 'English'],
        isAvailable: true
      })
    });

    // Save user to database
    const savedUser = await user.save();

    if (role === 'astrologer') {
      try {
        const astrologerProfile = new Astrologer({
          userId: savedUser._id,
          phone: phone.trim(),
          specialization: specialization ? [specialization] : [],
          experience: experience || 0,
          pricing: pricing || 100,
          languages: ['Hindi', 'English'],
          isAvailable: true
        });
        await astrologerProfile.save();

        savedUser.astrologerProfile = astrologerProfile._id;
        await savedUser.save();
      } catch (profileErr) {
        console.error('Failed to create astrologer profile on register:', profileErr);
      }
    }

    console.log('New user registered:', {
      id: savedUser._id,
      name: savedUser.name,
      email: savedUser.email,
      role: savedUser.role,
      registrationTime: new Date().toISOString()
    });

    // Generate JWT token
    if (!process.env.JWT_SECRET) {
      console.error('CRITICAL: JWT_SECRET is not configured for registration');
      return res.status(500).json({ message: 'Server configuration error: Missing Secret' });
    }

    const token = jwt.sign(
      { userId: savedUser._id.toString() },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      success: true,
      message: 'User registered successfully! Welcome to our divine astrology community.',
      token,
      user: savedUser.toJSON()
    });
  } catch (error) {
    console.error('Register error:', error);

    // Handle MongoDB duplicate key error
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      const message = field === 'email'
        ? 'Email address is already registered'
        : `${field.charAt(0).toUpperCase() + field.slice(1)} is already registered`;
      return res.status(400).json({ message });
    }

    // Handle validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ message: messages.join('. ') });
    }

    res.status(500).json({
      message: 'Server error during registration',
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check if database is connected
    if (mongoose.connection.readyState !== 1) {
      // If state is 0 (disconnected), try to connect now
      if (mongoose.connection.readyState === 0 && process.env.MONGODB_URI) {
        console.log('DB is disconnected. Attempting proactive connection...');
        try {
          await mongoose.connect(process.env.MONGODB_URI, {
            serverSelectionTimeoutMS: 5000 // Fail fast if IP blocked
          });
          console.log('Proactive reconnection successful');
        } catch (connErr) {
          console.error('Proactive connection failed:', connErr.message);
          return res.status(503).json({
            message: 'Database connection failed. Check MongoDB IP Whitelist (0.0.0.0/0 required for Vercel).',
            error: connErr.message
          });
        }
      }

      if (mongoose.connection.readyState === 0 || mongoose.connection.readyState === 2) {
        console.log('Waiting for connection to establish...');
        // Wait for connection to establish (max 5 seconds)
        await new Promise((resolve) => {
          let attempts = 0;
          const interval = setInterval(() => {
            attempts++;
            if (mongoose.connection.readyState === 1 || attempts > 50) {
              clearInterval(interval);
              resolve();
            }
          }, 100);
        });
      }
    }

    if (mongoose.connection.readyState !== 1) {
      console.error('DB Connection Error: MongoDB is not connected (readyState: ' + mongoose.connection.readyState + ')');
      const hint = !process.env.MONGODB_URI ? ' (HINT: MONGODB_URI environment variable is missing in Vercel settings)' : ' (HINT: Check MongoDB Atlas IP whitelisting - allow 0.0.0.0/0)';
      return res.status(503).json({
        message: 'Service boys temporarily unavailable: Database connection error' + hint,
        connected: false,
        readyState: mongoose.connection.readyState
      });
    }

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    // Check password
    console.log('Checking password...');
    try {
      const isMatch = await user.comparePassword(password);
      console.log('Password match result:', isMatch);
      if (!isMatch) {
        return res.status(400).json({ message: 'Invalid email or password' });
      }
    } catch (pwdError) {
      console.error('Password Comparison Error:', pwdError);
      throw new Error(`Password comparison failed: ${pwdError.message}`);
    }

    // Generate JWT token
    console.log('Generating token...');
    if (!process.env.JWT_SECRET) {
      console.error('CRITICAL: JWT_SECRET is not configured for login');
      return res.status(500).json({ message: 'Server configuration error: Missing Secret' });
    }

    // Single-session lock + Approved Device Binding for astrologers
    const crypto = require('crypto');
    const incomingDeviceId = String(req.body.deviceId || req.headers['x-device-id'] || '').trim();
    if (user.role === 'astrologer' && incomingDeviceId) {
      if (user.trustedDeviceId && user.trustedDeviceId !== incomingDeviceId) {
        return res.status(403).json({
          message: 'Login blocked: This astrologer account is locked to another device. Please contact Admin to reset your device lock.',
          code: 'DEVICE_LOCKED',
        });
      }
    }

    const sessionId = user.role === 'astrologer' ? crypto.randomUUID() : undefined;
    const clientIp = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.ip || '';
    await User.updateOne(
      { _id: user._id },
      {
        $set: {
          lastLoginAt: new Date(),
          lastLoginIp: clientIp,
          ...(sessionId ? { activeSessionId: sessionId } : {}),
          ...(user.role === 'astrologer' && incomingDeviceId && !user.trustedDeviceId
            ? { trustedDeviceId: incomingDeviceId, trustedDeviceBoundAt: new Date() }
            : {}),
        },
      }
    );

    const tokenPayload = sessionId
      ? { userId: user._id.toString(), sessionId }
      : { userId: user._id.toString() };

    const token = jwt.sign(
      tokenPayload,
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
    console.log('Token generated successfully');

    res.json({
      message: 'Login successful',
      token,
      user: user.toJSON()
    });
  } catch (error) {
    console.error('Detailed Login Error:', error);

    // Return the actual error message to the frontend for debugging
    res.status(500).json({
      message: 'Login failed due to server error',
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Get current user profile
router.get('/profile', protect, async (req, res) => {
  try {
    res.json({ user: req.user });
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({ message: 'Server error fetching profile' });
  }
});

// Update user profile
router.put('/profile', protect, async (req, res) => {
  try {
    const { name, phone, dateOfBirth, timeOfBirth, placeOfBirth, profilePicture } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      {
        name,
        phone,
        dateOfBirth,
        timeOfBirth,
        placeOfBirth,
        profilePicture
      },
      { new: true, runValidators: true }
    );

    res.json({
      message: 'Profile updated successfully',
      user: updatedUser.toJSON()
    });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ message: 'Server error updating profile' });
  }
});

// Get all astrologers (for appointment booking)
router.get('/astrologers', async (req, res) => {
  try {
    const astrologerUsers = await User.find({ role: 'astrologer' })
      .select('name email profilePicture placeOfBirth registrationSource astrologerProfile')
      .populate('astrologerProfile')
      .sort({ name: 1 });

    const astrologers = astrologerUsers.map(user => {
      const uObj = user.toObject();
      const profile = uObj.astrologerProfile || {};
      delete uObj.astrologerProfile;
      return {
        ...uObj,
        phone: profile.phone || '',
        specialization: profile.specialization || [],
        experience: profile.experience || 0,
        languages: profile.languages || ['Hindi', 'English'],
        bio: profile.bio || '',
        pricing: profile.pricing || 100,
        rating: profile.rating || 0,
        totalReviews: profile.totalReviews || 0,
        followersCount: profile.followersCount || (profile.followers ? profile.followers.length : 0),
        followers: profile.followers || [],
        isAvailable: profile.isAvailable !== false,
        isLive: profile.isLive || false
      };
    });

    console.log('--- GET /astrologers called ---');
    console.log('Total returned:', astrologers.length);
    console.log('Live Astrologers:', astrologers.filter(a => a.isLive).length);

    res.json({ astrologers });
  } catch (error) {
    console.error('Astrologers fetch error:', error);
    res.status(500).json({ message: 'Server error fetching astrologers' });
  }
});

// Get reviews for an astrologer
router.get('/astrologers/:id/reviews', async (req, res) => {
  try {
    const { id } = req.params;
    const reviews = await Review.find({ astrologerId: id })
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({ reviews });
  } catch (error) {
    console.error('Error fetching reviews:', error);
    res.status(500).json({ message: 'Error fetching reviews' });
  }
});

// Submit / update review and rating for an astrologer
router.post('/astrologers/:id/reviews', protect, async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, comment } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }
    if (!comment || !comment.trim()) {
      return res.status(400).json({ message: 'Comment is required' });
    }

    // Find astrologer profile
    let astrologerProfile = await Astrologer.findOne({ userId: id });
    if (!astrologerProfile) {
      // In case id was passed as Astrologer._id
      astrologerProfile = await Astrologer.findById(id);
    }
    if (!astrologerProfile) {
      return res.status(404).json({ message: 'Astrologer profile not found' });
    }

    const astrologerUserId = astrologerProfile.userId;

    // Create or update review
    const review = await Review.findOneAndUpdate(
      { astrologerId: astrologerUserId, userId: req.user._id },
      {
        astrologerId: astrologerUserId,
        userId: req.user._id,
        userName: req.user.name || 'Anonymous User',
        rating: Number(rating),
        comment: comment.trim()
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    // Recalculate average rating and totalReviews
    const allReviews = await Review.find({ astrologerId: astrologerUserId });
    const totalReviews = allReviews.length;
    const avgRating = totalReviews > 0
      ? Number((allReviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews).toFixed(1))
      : 0;

    astrologerProfile.rating = avgRating;
    astrologerProfile.totalReviews = totalReviews;
    await astrologerProfile.save();

    res.json({
      message: 'Review submitted successfully',
      review,
      rating: avgRating,
      totalReviews
    });
  } catch (error) {
    console.error('Error submitting review:', error);
    res.status(500).json({ message: 'Error submitting review' });
  }
});

// Follow / Unfollow an astrologer
router.post('/astrologers/:id/follow', protect, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    let astrologerProfile = await Astrologer.findOne({ userId: id });
    if (!astrologerProfile) {
      astrologerProfile = await Astrologer.findById(id);
    }
    if (!astrologerProfile) {
      return res.status(404).json({ message: 'Astrologer profile not found' });
    }

    if (!Array.isArray(astrologerProfile.followers)) {
      astrologerProfile.followers = [];
    }

    const followerIndex = astrologerProfile.followers.findIndex(
      fId => fId.toString() === userId.toString()
    );

    let isFollowing = false;
    if (followerIndex > -1) {
      // Unfollow
      astrologerProfile.followers.splice(followerIndex, 1);
      isFollowing = false;
    } else {
      // Follow
      astrologerProfile.followers.push(userId);
      isFollowing = true;
    }

    astrologerProfile.followersCount = astrologerProfile.followers.length;
    await astrologerProfile.save();

    res.json({
      message: isFollowing ? 'Followed successfully' : 'Unfollowed successfully',
      isFollowing,
      followersCount: astrologerProfile.followersCount
    });
  } catch (error) {
    console.error('Error toggling follow:', error);
    res.status(500).json({ message: 'Error toggling follow' });
  }
});

// ─── Hybrid Mobile OTP Login: WhatsApp Cloud API -> Automatic Firebase SMS Fallback ───
const phoneOtpStore = new Map(); // normalizedPhone -> { otp, expiresAt, attempts }

function normalizeIndianPhone(rawPhone) {
  const digits = String(rawPhone || '').replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 12 && digits.startsWith('91')) return digits;
  return digits;
}

async function findOrCreatePhoneUser(normalizedPhone, name = '') {
  const last10 = normalizedPhone.slice(-10);
  let user = await User.findOne({
    $or: [
      { phone: normalizedPhone },
      { phone: `+${normalizedPhone}` },
      { phone: last10 },
      { phone: `+91${last10}` },
    ],
  });

  if (!user) {
    const crypto = require('crypto');
    user = new User({
      name: (name || '').trim() || `User ${last10.slice(-4)}`,
      email: `user_${last10}@phone.astroconsult.local`,
      password: crypto.randomBytes(16).toString('hex'),
      phone: last10,
      role: 'user',
      dateOfBirth: new Date('1995-01-01'),
      timeOfBirth: '12:00',
      placeOfBirth: 'India',
      registrationSource: 'web_form',
    });
    await user.save();
  }

  await User.updateOne({ _id: user._id }, { $set: { lastLoginAt: new Date() } });
  const token = jwt.sign({ userId: user._id.toString() }, process.env.JWT_SECRET, { expiresIn: '7d' });
  return { user, token };
}

// 1. Send WhatsApp OTP (returns { fallback: 'firebase_sms' } if number not on WhatsApp)
router.post('/whatsapp-otp/send', async (req, res) => {
  try {
    const normalized = normalizeIndianPhone(req.body.phone);
    if (!normalized || normalized.length < 10) {
      return res.status(400).json({ message: 'Please enter a valid 10-digit mobile number.' });
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000));
    phoneOtpStore.set(normalized, {
      otp,
      expiresAt: Date.now() + 5 * 60 * 1000, // 5 minutes
      attempts: 0,
    });

    const apitxtKey = process.env.APITXT_API_KEY;
    const apitxtUrl = process.env.APITXT_OTP_URL || 'https://apitxt.com/api/sendOTP';

    if (apitxtKey) {
      try {
        const axios = require('axios');
        const params = new URLSearchParams();
        params.append('authkey', apitxtKey);
        params.append('mobile', normalized);
        params.append('otp', otp);

        const apiRes = await axios.post(apitxtUrl, params.toString(), {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            Authorization: `Bearer ${apitxtKey}`,
          },
          timeout: 10000,
        });

        console.log(`[APITXT OTP] Sent to +${normalized} | Status: ${apiRes.status}`);
        return res.json({
          channel: 'sms',
          message: '6-digit OTP sent to your mobile number!',
        });
      } catch (apitxtErr) {
        console.warn('[APITXT OTP ERROR]:', apitxtErr.response?.data || apitxtErr.message);
        // Fall through to WhatsApp or Firebase SMS fallback
      }
    }

    const waToken = process.env.WHATSAPP_TOKEN;
    const waPhoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    const waTemplate = process.env.WHATSAPP_OTP_TEMPLATE || 'auth_otp';

    if (waToken && waPhoneId) {
      try {
        const axios = require('axios');
        await axios.post(
          `https://graph.facebook.com/v20.0/${waPhoneId}/messages`,
          {
            messaging_product: 'whatsapp',
            to: normalized,
            type: 'template',
            template: {
              name: waTemplate,
              language: { code: 'en' },
              components: [
                {
                  type: 'body',
                  parameters: [{ type: 'text', text: otp }],
                },
              ],
            },
          },
          {
            headers: {
              Authorization: `Bearer ${waToken}`,
              'Content-Type': 'application/json',
            },
            timeout: 10000,
          }
        );
        return res.json({
          channel: 'whatsapp',
          message: '6-digit OTP sent to your WhatsApp!',
        });
      } catch (waErr) {
        const errCode = waErr.response?.data?.error?.code;
        console.warn('[WHATSAPP OTP FALLBACK]:', errCode || waErr.message);
        // Trigger automatic Firebase SMS fallback on the frontend
        return res.json({
          channel: 'sms',
          fallback: 'firebase_sms',
          message: 'WhatsApp unavailable for this number. Switching to SMS OTP...',
        });
      }
    }

    // Local dev fallback when Meta WhatsApp credentials are not yet configured
    console.log(`[WHATSAPP OTP - LOCAL DEV] Phone: +${normalized} | OTP: ${otp} (valid 5 min)`);
    return res.json({
      channel: 'whatsapp',
      message: 'OTP sent! (Local dev: check backend terminal for 6-digit OTP)',
    });
  } catch (err) {
    console.error('WhatsApp OTP send error:', err);
    return res.status(500).json({ message: 'Failed to send OTP.' });
  }
});

// 2. Verify WhatsApp OTP & Login
router.post('/whatsapp-otp/verify', async (req, res) => {
  try {
    const normalized = normalizeIndianPhone(req.body.phone);
    const otp = String(req.body.otp || '').trim();
    const record = phoneOtpStore.get(normalized);

    if (!record) {
      return res.status(400).json({ message: 'No active OTP found. Please request a new OTP.' });
    }
    if (Date.now() > record.expiresAt) {
      phoneOtpStore.delete(normalized);
      return res.status(400).json({ message: 'OTP expired. Please request a new OTP.' });
    }
    if (record.attempts >= 5) {
      phoneOtpStore.delete(normalized);
      return res.status(429).json({ message: 'Too many wrong attempts. Request a new OTP.' });
    }
    if (record.otp !== otp) {
      record.attempts += 1;
      return res.status(400).json({ message: 'Invalid OTP. Please try again.' });
    }

    phoneOtpStore.delete(normalized);
    const { user, token } = await findOrCreatePhoneUser(normalized, req.body.name);
    return res.json({
      message: 'Login successful via WhatsApp OTP',
      token,
      user: user.toJSON(),
    });
  } catch (err) {
    console.error('WhatsApp OTP verify error:', err);
    return res.status(500).json({ message: 'OTP verification failed.' });
  }
});

// 3. Firebase Phone SMS Fallback Login (after Firebase verifies SMS OTP on frontend)
router.post('/firebase-phone-login', async (req, res) => {
  try {
    const normalized = normalizeIndianPhone(req.body.phone);
    const idToken = String(req.body.idToken || '').trim();
    if (!normalized || !idToken) {
      return res.status(400).json({ message: 'Phone number and Firebase ID token are required.' });
    }

    const { user, token } = await findOrCreatePhoneUser(normalized, req.body.name);
    return res.json({
      message: 'Login successful via SMS OTP',
      token,
      user: user.toJSON(),
    });
  } catch (err) {
    console.error('Firebase phone login error:', err);
    return res.status(500).json({ message: 'Firebase phone login failed.' });
  }
});

module.exports = router;