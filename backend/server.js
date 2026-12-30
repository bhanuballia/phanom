const express = require('express');
const mongoose = require('mongoose');

// CRITICAL DEBUG: Catch specific crashes
process.on('uncaughtException', (err) => {
  console.error('CRITICAL UNCAUGHT EXCEPTION:', err);
  console.error(err.stack);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('CRITICAL UNHANDLED REJECTION:', reason);
});
const cors = require('cors');
const compression = require('compression');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');
require('dotenv').config();
const { cacheGetMiddleware, cacheStatus } = require('./utils/cache');

const authRoutes = require('./routes/auth');
const appointmentRoutes = require('./routes/appointments');
const kundaliRoutes = require('./routes/kundali');
const kundaliMatchingRoutes = require('./routes/kundaliMatching');
const adminRoutes = require('./routes/admin');
const chatbotRoutes = require('./routes/chatbot');
const ugcVideoRoutes = require('./routes/ugcVideos');
const n8nVideoRoutes = require('./routes/n8nVideos');
const astrologerRoutes = require('./routes/astrologer');
const shoppingRoutes = require('./routes/shopping');
const palmistryRoutes = require('./routes/palmistry');
const liveChatRoutes = require('./routes/liveChat');
const geoRoutes = require('./routes/geo');
const auditRoutes = require('./routes/audit');
const LiveChatMessage = require('./models/LiveChatMessage');
const axios = require('axios');
const moderationService = require('./services/moderationService');
const DisabledChat = require('./models/DisabledChat');
const LiveChatPayment = require('./models/LiveChatPayment');
const walletRoutes = require('./routes/walletRoutes');
const agoraRoutes = require('./routes/agora');


// Initialize Express app
const app = express();

// Trust Vercel proxy for rate-limiting and secure cookies
app.set('trust proxy', 1);


// Create HTTP server
const server = http.createServer(app);

// Define allowed origins
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:5175',
  'http://localhost:5176',
  'http://localhost:3000',
  'http://localhost:3001',
  'http://localhost:3002',
  'https://astroconsult-r6cluanhe-bhanuballias-projects.vercel.app',
  'https://astrology-astrologer-56eitr621-bhanuballias-projects.vercel.app',
  'https://astrology-astrologer-92aupe02v-bhanuballias-projects.vercel.app',
  'https://astrology-astrologer-ceun2zhka-bhanuballias-projects.vercel.app',
  'https://astrology-astrologer-mpug66wh3-bhanuballias-projects.vercel.app',
  'https://astrology-astrologer-pcpj3nqwm-bhanuballias-projects.vercel.app',
  'https://astrologer-m0mrp6zfx-bhanuballias-projects.vercel.app',
  'https://astrology-run-frontend.onrender.com',
  'https://astrologer-astroconsult-dashboard.onrender.com',
  ...(process.env.FRONTEND_URL ? process.env.FRONTEND_URL.split(',') : [])
];


// Initialize Socket.io only if not in serverless environment
let io = null;
if (process.env.VERCEL || process.env.NOW_REGION) {
  console.log('Serverless environment detected, skipping persistent Socket.io initialization');
} else {
  io = socketIo(server, {
    cors: {
      origin: allowedOrigins,
      methods: ['GET', 'POST'],
      credentials: true
    }
  });
}


// 1. SECURITY HEADERS (Helmet) & CORS MIDDLEWARE
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: false,
}));

const isProduction = process.env.NODE_ENV === 'production';
app.use((req, res, next) => {
  const origin = req.headers.origin;
  const isAllowedOrigin = !origin || !isProduction || allowedOrigins.includes(origin);
  if (origin && isAllowedOrigin) {
    res.header('Access-Control-Allow-Origin', origin);
    res.header('Access-Control-Allow-Credentials', 'true');
    res.header('Vary', 'Origin');
  }
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS, PATCH');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With, Accept, Origin');

  if (req.method === 'OPTIONS') {
    if (!isAllowedOrigin) return res.status(403).end();
    return res.status(204).end();
  }
  next();
});

// GZip compression for responses >= 1KB (cuts JSON payloads by 70-85%)
app.use(compression({ threshold: 1024 }));

// Body parsers with payload size limit (prevents DoS via oversized JSON bodies)
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

// Rate Limiters (active in production; skipped on local dev so testing/polling never hits 429)
const skipInDev = () => !isProduction;

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  skip: skipInDev,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts. Please try again in 15 minutes.' },
});

const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  skip: skipInDev,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'AI rate limit reached. Please wait a few minutes and try again.' },
});

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  skip: skipInDev,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests from this IP. Please slow down.' },
});

app.use('/api/', apiLimiter);

// Global Request Logger (non-blocking — removed synchronous disk write to debug.log)
app.use((req, res, next) => {
  if (process.env.NODE_ENV !== 'production') {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  }
  next();
});

// Cache status health endpoint
app.get('/api/cache/status', (req, res) => res.json(cacheStatus()));


// MongoDB connection
const connectDB = async () => {
  try {
    // In production, do not attempt to connect to localhost
    if (process.env.NODE_ENV === 'production' && !process.env.MONGODB_URI) {
      console.warn('⚠️  MONGODB_URI is not set in production. Skipping DB connection.');
      return;
    }

    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/astrology');
    console.log('Connected to MongoDB');

    // Auto-seed Astrological Dictionary translations into MongoDB if missing
    const { seedAstroTranslations } = require('./services/astroTranslationSeeder');
    seedAstroTranslations().catch(e => console.warn('Astro translation seeder:', e.message));
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    console.log('⚠️  Warning: MongoDB not available. Some features may not work.');
    console.log('💡 Chatbot will still work without database.');
  }
};

connectDB();

// Validation function for chat messages
const validateChatMessage = async (message) => {
  // First, check with the new moderationService dictionaries and normalization rules
  const moderationResult = moderationService.validateMessage(message);
  if (!moderationResult.isValid) {
    return moderationResult;
  }

  const lowerMessage = message.toLowerCase();

  // Helper: Comprehensive contact info decoder
  const decodeObfuscatedText = (text) => {
    let clean = text.toLowerCase().trim();

    // 1. Base64 Decoder
    const base64Regex = /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/;
    if (clean.length >= 8 && base64Regex.test(clean)) {
      try {
        const decoded = Buffer.from(clean, 'base64').toString('utf8');
        if (decoded && decoded !== clean) {
          clean += " " + decoded.toLowerCase();
        }
      } catch (e) {}
    }

    // 2. Hex Decoder
    const hexClean = clean.replace(/0x/g, '').replace(/[\s,]+/g, '');
    if (/^[0-9a-f]{10,}$/i.test(hexClean) && hexClean.length % 2 === 0) {
      try {
        const decoded = Buffer.from(hexClean, 'hex').toString('utf8');
        if (decoded) {
          clean += " " + decoded.toLowerCase();
        }
      } catch (e) {}
    }

    // 3. Binary Decoder
    const binaryWords = clean.split(/[\s,.-]+/);
    if (binaryWords.length >= 5 && binaryWords.every(w => /^[01]{1,8}$/.test(w))) {
      try {
        const decoded = binaryWords.map(w => String.fromCharCode(parseInt(w, 2))).join('');
        if (decoded) {
          clean += " " + decoded.toLowerCase();
        }
      } catch (e) {}
    }

    // 4. Morse Code Decoder
    const morseMap = {
      '-----': '0', '.----': '1', '..---': '2', '...--': '3', '....-': '4',
      '.....': '5', '-....': '6', '--...': '7', '---..': '8', '----.': '9'
    };
    const morseWords = clean.split(/[\s/]+/);
    if (morseWords.length >= 5 && morseWords.every(w => w in morseMap || w === '')) {
      const decoded = morseWords.map(w => morseMap[w] || '').join('');
      if (decoded.length >= 5) {
        clean += " " + decoded;
      }
    }

    // 5. Emoji Replacements (no boundaries needed)
    const emojiMap = {
      '0️⃣': '0', '1️⃣': '1', '2️⃣': '2', '3️⃣': '3', '4️⃣': '4', '5️⃣': '5', '6️⃣': '6', '7️⃣': '7', '8️⃣': '8', '9️⃣': '9'
    };
    for (const [key, value] of Object.entries(emojiMap)) {
      clean = clean.replace(new RegExp(key, 'g'), value);
    }

    // 5b. Word numbers (English & Hindi) - using strict word boundaries to avoid partial/false matching
    const wordNumbers = {
      'zero': '0', 'one': '1', 'two': '2', 'three': '3', 'four': '4', 'five': '5', 'six': '6', 'seven': '7', 'eight': '8', 'nine': '9',
      'niner': '9', 'fife': '5',
      // Devanagari Hindi spelling
      'शून्य': '0', 'एक': '1', 'दो': '2', 'तीन': '3', 'चार': '4', 'पाँच': '5', 'छह': '6', 'सात': '7', 'आठ': '8', 'नौ': '9',
      // Transliterated Hindi words (avoiding common English verbs/pronouns like 'do' or 'i')
      'shunya': '0', 'ek': '1', 'teen': '3', 'chaar': '4', 'paanch': '5', 'chhe': '6', 'saat': '7', 'aath': '8', 'nau': '9',
      'shoonya': '0', 'char': '4'
    };
    for (const [word, digit] of Object.entries(wordNumbers)) {
      clean = clean.replace(new RegExp(`\\b${word}\\b`, 'g'), digit);
    }

    // 6. Repeated digits parser: "double nine" -> "99", "triple five" -> "555"
    const repeatWords = {
      'double': 2, 'triple': 3, 'quadruple': 4,
      'doobla': 2, 'tripla': 3
    };
    for (const [rep, count] of Object.entries(repeatWords)) {
      const regex = new RegExp(`\\b${rep}\\s*(\\d)`, 'g');
      clean = clean.replace(regex, (_, digit) => digit.repeat(count));
    }

    // 7. Vanity Keypad Letters translation
    const hasContactKeyword = /\b(phone|call|number|mobile|contact|dial|wa|whatsapp|telegram|insta|fb|ig)\b/i.test(clean);
    const hasAnyDigit = /\d/.test(clean);
    
    let keypadDigits = '';
    if (hasContactKeyword || hasAnyDigit) {
      const keypad = {
        'a': '2', 'b': '2', 'c': '2', 'd': '3', 'e': '3', 'f': '3',
        'g': '4', 'h': '4', 'i': '4', 'j': '5', 'k': '5', 'l': '5',
        'm': '6', 'n': '6', 'o': '6', 'p': '7', 'q': '7', 'r': '7', 's': '7',
        't': '8', 'u': '8', 'v': '8', 'w': '9', 'x': '9', 'y': '9', 'z': '9'
      };
      
      const tokens = clean.split(/[\s\-().,]+/);
      let wordsSinceKeyword = 999;
      
      const translatedTokens = tokens.map(token => {
        if (/\b(phone|call|number|mobile|contact|dial|wa|whatsapp|telegram|insta|fb|ig)\b/i.test(token)) {
          wordsSinceKeyword = 0;
          return token;
        }
        wordsSinceKeyword++;
        if (/\d/.test(token) || wordsSinceKeyword <= 3) {
          return token.split('').map(char => keypad[char] || char).join('');
        }
        return token;
      });
      
      keypadDigits = translatedTokens.join('').replace(/\D/g, '');
    }
    
    const normalDigits = clean.replace(/\D/g, '');

    return { clean, normalDigits, keypadDigits };
  };

  // 1. Phone number check (standard + obfuscated sequences)
  const phonePatterns = [
    /\b\d{10}\b/, // 10 digits
    /\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/, // US format
    /\b\+?\d{1,4}[-.\s]?\d{1,4}[-.\s]?\d{1,4}[-.\s]?\d{1,9}\b/, // International
    /\b\d{5}[-.\s]?\d{5}\b/, // Indian format
    /\b(phone|call|number|mobile|contact)[\s:]*\d/i
  ];

  for (const pattern of phonePatterns) {
    if (pattern.test(message)) {
      return { isValid: false, violationType: 'phone number' };
    }
  }

  // Check digit sequence after translation of words & stripping layout spaces/dashes
  const { normalDigits, keypadDigits } = decodeObfuscatedText(message);
  if (normalDigits.length >= 10 || keypadDigits.length >= 10) {
    return { isValid: false, violationType: 'phone number' };
  }

  // 2. Email patterns (standard + obfuscated e.g. "user[at]domain(dot)com")
  const emailPatterns = [
    /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/,
    /\b(email|mail|gmail|yahoo|hotmail|outlook)[\s:]*[A-Za-z0-9._%+-]*@?[A-Za-z0-9.-]*\b/i,
    // Obfuscated emails: e.g., "user at domain dot com", "user[at]domain(dot)com"
    /[A-Za-z0-9._%+-]+\s*([@]|\[at\]|\(at\)|\bat\b)\s*[A-Za-z0-9.-]+\s*([.]|\[dot\]|\(dot\)|\bdot\b)\s*[A-Za-z]{2,}/i
  ];

  for (const pattern of emailPatterns) {
    if (pattern.test(message)) {
      return { isValid: false, violationType: 'email address' };
    }
  }

  // 3. WhatsApp patterns
  const whatsappPatterns = [
    /\b(whatsapp|whats app|wa|watsapp)\b/i,
    /\b(whatsapp|whats app|wa)[\s:]*\+?\d/i
  ];

  for (const pattern of whatsappPatterns) {
    if (pattern.test(message)) {
      return { isValid: false, violationType: 'WhatsApp contact' };
    }
  }

  // 4. Instagram patterns
  const instagramPatterns = [
    /\b(instagram|insta|ig)\b/i,
    /\b@[A-Za-z0-9._]+\b/,
    /\b(instagram|insta|ig)[\s:]*[A-Za-z0-9._]/i
  ];

  for (const pattern of instagramPatterns) {
    if (pattern.test(message)) {
      return { isValid: false, violationType: 'Instagram ID' };
    }
  }

  // 5. Facebook patterns
  const facebookPatterns = [
    /\b(facebook|fb|face book)\b/i,
    /\bfacebook\.com\b/i,
    /\b(facebook|fb)[\s:]*[A-Za-z0-9._]/i
  ];

  for (const pattern of facebookPatterns) {
    if (pattern.test(message)) {
      return { isValid: false, violationType: 'Facebook profile' };
    }
  }

  // 6. Telegram, Discord & other handle patterns
  const telegramPatterns = [
    /\b(telegram|tele|tg|discord|dc)\b/i,
    /\b(t\s*\.\s*me|t\(dot\)me|telegram\.me)\b/i,
    /\b(telegram|tele|tg|discord|dc)[\s:]*[A-Za-z0-9._]/i
  ];

  for (const pattern of telegramPatterns) {
    if (pattern.test(message)) {
      return { isValid: false, violationType: 'Telegram/Discord handle' };
    }
  }

  // --- LOCAL ABUSE & PROFANITY DICTIONARY FALLBACK ---
  const localAbusePatterns = [
    // English swear words
    /\b(fuck|f\*ck|bitch|b\*tch|asshole|bastard|porn|sex|dick|pussy|whore|cunt)\b/i,
    // Hindi/Hinglish abusive terms
    /\b(chutiya|choot|laund|gaand|gand|harami|saala|sala|kamina|bhadwa|randi|dalal|lund|madarchod|bhenchod|bc|mc)\b/i,
    /(\bचुतिया\b|\bगांड\b|\bहरामी\b|\bसाला\b|\bकमीना\b|\bभड़वा\b|\bरंडी\b|\bलंड\b|\bमादरचोद\b|\bबहनचोद\b)/,
    // Astrologer defamation / personal attacks
    /\b(fake\s*astro|fraud|scammer|cheat|lootera|jhootha|loot|dhokebaaz)\b/i,
    /(\bफ़्रॉड\b|\bलुटेरा\b|\bझूठा\b|\bधोखेबाज\b)/
  ];

  for (const pattern of localAbusePatterns) {
    if (pattern.test(message)) {
      return { isValid: false, violationType: 'profanity / abusive language' };
    }
  }

  // --- GOOGLE PERSPECTIVE API MODERATION ---
  const apiKey = process.env.PERSPECTIVE_API_KEY;
  if (apiKey) {
    try {
      const response = await axios.post(
        `https://commentanalyzer.googleapis.com/v1alpha1/comments:analyze?key=${apiKey}`,
        {
          comment: { text: message },
          languages: ["en", "hi"],
          requestedAttributes: {
            TOXICITY: {},
            INSULT: {},
            PROFANITY: {},
            SEXUALLY_EXPLICIT: {},
            IDENTITY_ATTACK: {}
          }
        }
      );

      const scores = response.data.attributeScores;
      const threshold = 0.7; // Profanity & abuse threshold

      if (scores.TOXICITY?.summaryScore?.value > threshold) {
        return { isValid: false, violationType: 'toxic content' };
      }
      if (scores.INSULT?.summaryScore?.value > threshold) {
        return { isValid: false, violationType: 'insulting language' };
      }
      if (scores.PROFANITY?.summaryScore?.value > threshold) {
        return { isValid: false, violationType: 'profanity' };
      }
      if (scores.SEXUALLY_EXPLICIT?.summaryScore?.value > threshold) {
        return { isValid: false, violationType: 'sexually explicit content' };
      }
      if (scores.IDENTITY_ATTACK?.summaryScore?.value > threshold) {
        return { isValid: false, violationType: 'identity attack / defamation' };
      }
    } catch (apiError) {
      console.error('Error calling Google Perspective API:', apiError.response?.data || apiError.message);
      // Fallback: let the message proceed on API error to avoid completely breaking chat
    }
  }

  return { isValid: true };
};

// Routes
app.get('/', (req, res) => {
  res.json({ message: 'Astrology Backend is running', status: 'active' });
});
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/appointments', appointmentRoutes);
// Proxy /api/muhurt, /api/matchmaking, /api/astrology, /api/numerology, /api/report to Python Astrology Engine (Port 8000 / PYTHON_ASTRO_URL)
const PYTHON_ASTRO_URL = process.env.PYTHON_ASTRO_URL || (process.env.NODE_ENV === 'production' ? 'https://pinak-bdvt.onrender.com' : 'http://localhost:8000');

const createPythonProxy = (prefix, timeout = 30000) => async (req, res) => {
  try {
    const axios = require('axios');
    const targetUrl = `${PYTHON_ASTRO_URL}${prefix}${req.url}`;
    const contentType = req.headers['content-type'] || 'application/json';
    const headers = {};
    if (req.headers['content-type']) {
      headers['content-type'] = req.headers['content-type'];
    }
    const response = await axios({
      method: req.method,
      url: targetUrl,
      data: req.body,
      params: req.query,
      headers,
      timeout,
    });
    return res.status(response.status).json(response.data);
  } catch (err) {
    console.error(`Proxy ${prefix}${req.url} error:`, err.message);
    const status = err.response?.status || 502;
    const data = err.response?.data || { error: 'Astro engine error', details: err.message };
    return res.status(status).json(data);
  }
};

app.use('/api/muhurt', createPythonProxy('/api/muhurt', 15000));
app.use('/api/matchmaking', createPythonProxy('/api/matchmaking', 30000));
app.use('/api/astrology', createPythonProxy('/api/astrology', 30000));
app.use('/api/nakshatra_advanced', createPythonProxy('/api/nakshatra_advanced', 20000));
app.use('/api/vastu', createPythonProxy('/api/vastu', 30000));
// 25-Page Hybrid Numerology Life Book Route
app.use('/api/numerology', require('./routes/numerologyHybrid'));
app.use('/api/numerology', createPythonProxy('/api/numerology', 30000));
app.use('/api/report', createPythonProxy('/api/report', 45000));
app.use('/api/nadi', createPythonProxy('/api/nadi', 45000));

app.use('/api/kundali', kundaliRoutes);

// Support requests formed by frontend appending /api/... to PYTHON_ASTRO_URL (which equals API_BASE_URL + '/kundali')
app.use('/api/kundali/api/nakshatra_advanced', createPythonProxy('/api/nakshatra_advanced', 20000));
app.use('/api/kundali/api/vastu', createPythonProxy('/api/vastu', 30000));
app.use('/api/kundali/api/astrology', createPythonProxy('/api/astrology', 30000));
app.use('/api/kundali/api/muhurt', createPythonProxy('/api/muhurt', 15000));
app.use('/api/kundali/api/matchmaking', createPythonProxy('/api/matchmaking', 30000));
app.use('/api/kundali/api/validate-face', createPythonProxy('/api/validate-face', 30000));
app.use('/api/kundali/api/analyze-face', createPythonProxy('/api/analyze-face', 45000));
app.use('/api/kundali/api/nadi', createPythonProxy('/api/nadi', 45000));
app.use('/api/validate-face', createPythonProxy('/api/validate-face', 30000));
app.use('/api/analyze-face', createPythonProxy('/api/analyze-face', 45000));
app.use('/api/kundali/api', (req, res, next) => {
  return kundaliRoutes(req, res, next);
});


// Panchang, Locations and Transit routes (supports both direct and /kundali paths)
app.get('/api/panchang/upcoming-vrats', async (req, res) => {
  try {
    const base = (PYTHON_ASTRO_URL || 'http://127.0.0.1:8000').replace('://localhost:', '://127.0.0.1:');
    const response = await axios.get(`${base}/api/panchang/upcoming-vrats`, {
      params: req.query,
      timeout: 15000,
    });
    return res.status(response.status).json(response.data);
  } catch (err) {
    console.error('Proxy /api/panchang/upcoming-vrats error:', err.message);
    return res.status(err.response?.status || 502).json(
      err.response?.data || { error: 'Python Panchang engine unreachable', details: err.message }
    );
  }
});
app.use('/api/panchang', (req, res, next) => {
  req.url = '/panchang' + req.url;
  return kundaliRoutes(req, res, next);
});
app.use('/api/locations', (req, res, next) => {
  req.url = '/locations' + req.url;
  return kundaliRoutes(req, res, next);
});
app.use('/api/transit', (req, res, next) => {
  req.url = '/transit' + req.url;
  return kundaliRoutes(req, res, next);
});

app.use('/api/kundali-matching', kundaliMatchingRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/chatbot', aiLimiter, chatbotRoutes);
app.use('/api/ugc-videos', cacheGetMiddleware('ugc', 120), ugcVideoRoutes);
app.use('/api/n8n-videos', cacheGetMiddleware('n8n', 120), n8nVideoRoutes);
app.use('/api/astrologer', cacheGetMiddleware('astrologer', 30), astrologerRoutes);
app.use('/api/shopping', cacheGetMiddleware('shopping', 60), shoppingRoutes);
app.use('/api/palmistry', palmistryRoutes);
app.use('/api/live-chat', liveChatRoutes);
app.use('/api/geo', cacheGetMiddleware('geo', 3600), geoRoutes);
app.use('/api/audit', auditRoutes);
app.use('/api/wallet', walletRoutes);
app.use('/api/agora', agoraRoutes);
app.use('/api/translate', aiLimiter, require('./routes/translate'));
app.use('/api/conjunction', require('./routes/conjunction'));
app.use('/api/kundali/api/conjunction', require('./routes/conjunction'));

// Serve uploaded files - ensure paths work in Vercel
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));


// Static folder is already covered by global CORS middleware at the top level

// Track live chat violations in-memory (strikes per user/room)
const chatViolationCounters = {};

// Socket.io for video chat (only if initialized)
if (io) {
  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    // Join room for video chat
    socket.on('join-room', (roomId, userId) => {
      socket.join(roomId);
      socket.to(roomId).emit('user-connected', userId);
      console.log(`User ${userId} joined room ${roomId}`);

      // Handle user disconnect
      socket.on('disconnect', () => {
        socket.to(roomId).emit('user-disconnected', userId);
        console.log(`User ${userId} disconnected from room ${roomId}`);
      });
    });

    // Handle video call signals
    socket.on('offer', (data) => {
      socket.to(data.roomId).emit('offer', data);
    });

    socket.on('answer', (data) => {
      socket.to(data.roomId).emit('answer', data);
    });

    socket.on('ice-candidate', (data) => {
      socket.to(data.roomId).emit('ice-candidate', data);
    });

    socket.on('end-call', (roomId) => {
      socket.to(roomId).emit('call-ended');
    });

    // Handle chat messages with validation
    socket.on('chat-message', async (data) => {
      const { roomId, message } = data;

      // Validate message for personal information
      const validationResult = await validateChatMessage(message.text);

      if (!validationResult.isValid) {
        // Send violation notice back to sender only
        socket.emit('chat-violation', {
          violationType: validationResult.violationType,
          originalMessage: message.text
        });
        return;
      }

      // If message is valid, broadcast to all users in room
      io.to(roomId).emit('chat-message', message);
    });

    // Handle real-time speech validation
    socket.on('validate-spoken-text', async (data) => {
      const { text } = data;
      if (!text || typeof text !== 'string') return;

      const validationResult = await validateChatMessage(text);
      if (!validationResult.isValid) {
        // Send speech violation warning back to the speaker
        socket.emit('spoken-violation', {
          violationType: validationResult.violationType,
          originalMessage: text
        });
      }
    });

    // Handle suspicious silence flags
    socket.on('suspicious-silence', (data) => {
      const { roomId, userId } = data;
      console.warn(`[AUDIT FLAG] Suspicious Silence detected in room ${roomId} by user ${userId} (Video ON, Audio silent for >8s).`);
    });

    // --- LIVE CHAT (REAL PERSON) CHANNELS ---

    // Join a private chat room between user and astrologer
    // Track per-stream Private Message Price (minimum ₹15)
    if (!global.__streamPrivateMsgPrices) {
      global.__streamPrivateMsgPrices = new Map();
    }

    // --- LIVE STREAM (GROUP + PRIVATE Q&A) CHAT ---
    socket.on('join-stream-chat', (payload) => {
      const astrologerId = typeof payload === 'object' ? payload.astrologerId : payload;
      const isAstrologer = typeof payload === 'object' ? Boolean(payload.isAstrologer) : false;
      if (!astrologerId) return;
      socket.join(`stream_${astrologerId}`);
      const currentPvtPrice = global.__streamPrivateMsgPrices.get(String(astrologerId)) || 15;
      socket.emit('stream-private-msg-price', { price: currentPvtPrice });
      if (isAstrologer) {
        socket.join(`stream_host_${astrologerId}`);
      }
      console.log(`User joined stream chat: stream_${astrologerId}${isAstrologer ? ' (HOST)' : ''}`);
    });

    socket.on('send-stream-message', async (data) => {
      const { astrologerId, senderName, text, audioData, isAstrologer, isSystemOrGift, birthDetails, isPrivate, targetSocketId } = data;
      
      // Validate audience message content (skip strict audience filter for astrologer replies and system/Dakshina gift notices)
      if (text && !isAstrologer && !isSystemOrGift) {
        const validationResult = await validateChatMessage(text);
        if (!validationResult.isValid) {
          const trackingKey = `stream_${astrologerId}_${socket.id}`;
          chatViolationCounters[trackingKey] = (chatViolationCounters[trackingKey] || 0) + 1;
          const currentCount = chatViolationCounters[trackingKey];

          if (currentCount >= 3) {
            socket.emit('stream-chat-disabled', { reason: 'policy_violation' });
          } else {
            socket.emit('stream-chat-warning', {
              violationType: validationResult.violationType,
              originalMessage: text,
              count: currentCount,
              max: 3
            });
          }
          return; // Block message
        }
      }

      const outgoing = {
        senderName,
        text,
        audioData: audioData || null,
        birthDetails: birthDetails || null,
        isPrivate: Boolean(isPrivate),
        senderSocketId: socket.id,
        targetName: data.targetName || null,
        timestamp: new Date()
      };

      if (isPrivate) {
        if (isAstrologer && targetSocketId) {
          // Astrologer private reply -> ONLY to the target user + astrologer
          io.to(targetSocketId).emit('receive-stream-message', outgoing);
          socket.emit('receive-stream-message', outgoing);
        } else {
          // User private question -> ONLY to the astrologer (host room) + sender
          io.to(`stream_host_${astrologerId}`).emit('receive-stream-message', outgoing);
          socket.emit('receive-stream-message', outgoing);
        }
        return;
      }

      io.to(`stream_${astrologerId}`).emit('receive-stream-message', outgoing);
    });

    // Astrologer-controlled targeted requests (Ask to Follow / Request Guru Dakshina)
    socket.on('stream-astrologer-action', (data) => {
      const { targetSocketId, astrologerId, astrologerName, actionType, amount, questionText } = data || {};
      if (!targetSocketId) return;
      io.to(targetSocketId).emit('stream-astrologer-request', {
        astrologerId,
        astrologerName: astrologerName || 'Astrologer',
        actionType, // 'follow' | 'dakshina'
        amount: Number(amount) || 0,
        questionText: questionText || '',
        timestamp: new Date()
      });
    });

    // User-Initiated Private 1-on-1 Breakout Call Signaling
    socket.on('stream-private-call-request', (data) => {
      const { astrologerId, userName, fee, birthDetails } = data || {};
      if (!astrologerId) return;
      io.to(`stream_host_${astrologerId}`).emit('stream-private-call-incoming', {
        userSocketId: socket.id,
        userName: userName || 'Audience Member',
        fee: Number(fee) || 99,
        birthDetails: birthDetails || null,
        timestamp: new Date()
      });
    });

    socket.on('stream-private-call-response', (data) => {
      const { astrologerId, userSocketId, accepted, privateChannel, fee } = data || {};
      if (!userSocketId) return;
      if (accepted) {
        io.to(userSocketId).emit('stream-private-call-accepted', {
          astrologerId,
          privateChannel,
          fee: Number(fee) || 99,
        });
        // Notify all public viewers that astrologer is in a private 1-on-1 talk
        io.to(`stream_${astrologerId}`).emit('stream-private-status', {
          inPrivateCall: true,
          activeUserSocketId: userSocketId,
        });
      } else {
        io.to(userSocketId).emit('stream-private-call-declined', { astrologerId });
      }
    });

    socket.on('stream-private-call-end', (data) => {
      const { astrologerId, targetSocketId } = data || {};
      if (targetSocketId) {
        io.to(targetSocketId).emit('stream-private-call-ended', { astrologerId });
      }
      if (astrologerId) {
        io.to(`stream_host_${astrologerId}`).emit('stream-private-call-ended', { astrologerId });
        io.to(`stream_${astrologerId}`).emit('stream-private-status', {
          inPrivateCall: false,
          activeUserSocketId: null,
        });
      }
    });

    // 1. Floating Live Reactions (🙏 ❤️ ✨ 🔥)
    socket.on('stream-reaction', (data) => {
      const { astrologerId, emoji } = data || {};
      if (!astrologerId || !emoji) return;
      io.to(`stream_${astrologerId}`).emit('stream-reaction', {
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        emoji,
      });
    });

    // 2. Live "Now Answering: <User>" Banner
    socket.on('stream-now-answering', (data) => {
      const { astrologerId, userName, questionText } = data || {};
      if (!astrologerId) return;
      io.to(`stream_${astrologerId}`).emit('stream-now-answering', {
        userName: userName || null,
        questionText: questionText || '',
      });
    });

    // 3. Targeted Remedy / Mantra Card to a specific user
    socket.on('stream-send-remedy', (data) => {
      const { targetSocketId, astrologerName, title, remedyText } = data || {};
      if (!targetSocketId || !remedyText) return;
      io.to(targetSocketId).emit('stream-remedy-card', {
        astrologerName: astrologerName || 'Astrologer',
        title: title || 'Recommended Vedic Remedy',
        remedyText,
        timestamp: new Date(),
      });
    });

    // 4. Slow Mode Toggle
    socket.on('stream-slow-mode', (data) => {
      const { astrologerId, enabled, seconds } = data || {};
      if (!astrologerId) return;
      io.to(`stream_${astrologerId}`).emit('stream-slow-mode', {
        enabled: Boolean(enabled),
        seconds: Number(seconds) || 20,
      });
    });

    // 4b. Private Message Price Update (Minimum ₹15 enforced server-side)
    socket.on('stream-private-msg-price', (data) => {
      const { astrologerId, price } = data || {};
      if (!astrologerId) return;
      const safePrice = Math.max(15, Math.floor(Number(price) || 15));
      if (!global.__streamPrivateMsgPrices) {
        global.__streamPrivateMsgPrices = new Map();
      }
      global.__streamPrivateMsgPrices.set(String(astrologerId), safePrice);
      io.to(`stream_${astrologerId}`).emit('stream-private-msg-price', { price: safePrice });
    });

    // 5. Astrologer Moderation: Mute / Kick User
    socket.on('stream-moderate-user', (data) => {
      const { targetSocketId, action } = data || {};
      if (!targetSocketId || !action) return;
      io.to(targetSocketId).emit('stream-user-moderated', { action });
    });

    // Join a private chat room between user and astrologer
    socket.on('join-live-chat', (chatId) => {
      socket.join(chatId);
      console.log(`User joined private live chat room: ${chatId}`);
    });

    // Handle WebRTC signaling for live chat audio
    socket.on('live-chat-signaling', (data) => {
      const { chatId, eventType, payload } = data;
      socket.to(chatId).emit('live-chat-signaling', { eventType, payload });
    });


    // Handle persistent live chat messages
    socket.on('send-live-message', async (data) => {
      const { senderId, receiverId, text, chatId, attachments } = data;

      try {
        // Check if chat is already disabled in DB
        const isDisabled = await DisabledChat.findOne({ chatId });
        if (isDisabled) {
          socket.emit('live-chat-disabled', { chatId, reason: 'Chat has been disabled due to policy violations.' });
          return;
        }

        // Validate message content if text is present
        if (text) {
          const validationResult = await validateChatMessage(text);
          if (!validationResult.isValid) {
            const trackingKey = `${chatId}_${senderId}`;
            chatViolationCounters[trackingKey] = (chatViolationCounters[trackingKey] || 0) + 1;
            const currentCount = chatViolationCounters[trackingKey];

            if (currentCount >= 3) {
              // Disable chat in DB
              await DisabledChat.findOneAndUpdate(
                { chatId },
                { chatId, disabledAt: new Date(), reason: 'three_strikes_policy_violation' },
                { upsert: true, new: true }
              );

              // Create system warning message in DB
              const systemMsg = new LiveChatMessage({
                sender: senderId,
                receiver: receiverId,
                chatId: chatId,
                message: '[System: This chat has been disabled due to multiple safety policy violations.]'
              });
              const savedSystemMsg = await systemMsg.save();
              const populatedSystemMsg = await LiveChatMessage.findById(savedSystemMsg._id)
                .populate('sender', 'name profilePicture');

              // Broadcast termination to room
              io.to(chatId).emit('receive-live-message', populatedSystemMsg);
              io.to(chatId).emit('live-chat-disabled', { chatId, reason: 'policy_violation' });
            } else {
              socket.emit('live-chat-warning', {
                violationType: validationResult.violationType,
                originalMessage: text,
                count: currentCount,
                max: 3
              });
            }
            return;
          }
        }
      } catch (err) {
        console.error('Error handling send-live-message pre-check:', err);
      }


      try {
        // 1. Save to Database for history & admin access
        const newMessageOptions = {
          sender: senderId,
          receiver: receiverId,
          chatId: chatId
        };

        if (text) newMessageOptions.message = text;
        if (attachments) newMessageOptions.attachments = attachments;

        const newMessage = new LiveChatMessage(newMessageOptions);
        const savedMessage = await newMessage.save();

        // Check if this message is a question and should consume Guru Dakshina quota
        if (text) {
          const cleanMsg = text.trim().toLowerCase();
          // Skip greetings and system message texts
          if (cleanMsg !== 'hi' && cleanMsg !== 'hello' && !cleanMsg.startsWith('[system:')) {
            try {
              const activePayment = await LiveChatPayment.findOne({
                chatId,
                user: senderId,
                paymentStatus: 'completed',
                $expr: { $lt: ['$questionsAsked', '$questionsLimit'] }
              }).sort({ createdAt: -1 });

              if (activePayment) {
                activePayment.questionsAsked += 1;
                await activePayment.save();

                const remaining = Math.max(0, activePayment.questionsLimit - activePayment.questionsAsked);
                console.log(`[DAKSHINA] Consumed 1 question for chatId ${chatId}. Questions remaining: ${remaining}/${activePayment.questionsLimit}`);
                
                // Emit status update to both client and astrologer in the room
                io.to(chatId).emit('dakshina-status-update', {
                  isPaid: remaining > 0,
                  questionsRemaining: remaining,
                  astrologerId: receiverId
                });
              }
            } catch (quotaErr) {
              console.error('Error updating Guru Dakshina quota:', quotaErr);
            }
          }
        }

        // 2. Populate sender info for the frontend
        const populatedMessage = await LiveChatMessage.findById(savedMessage._id)
          .populate('sender', 'name profilePicture');

        // 3. Broadcast to the specific chat room
        io.to(chatId).emit('receive-live-message', populatedMessage);

        // 4. Also notify the receiver directly (in case they are not in the room)
        const notificationText = text
          ? (text.substring(0, 50) + (text.length > 50 ? '...' : ''))
          : (attachments && attachments.length > 0 ? `Sent ${attachments.length} attachment(s)` : 'New message');

        socket.to(receiverId).emit('new-message-notification', {
          senderId,
          text: notificationText,
          chatId
        });

      } catch (error) {
        console.error('Error saving live chat message:', error);
        socket.emit('live-chat-error', { message: 'Failed to send message' });
      }
    });

    // Mark messages as read
    socket.on('mark-as-read', async (chatId) => {
      try {
        await LiveChatMessage.updateMany(
          { chatId, isRead: false },
          { $set: { isRead: true } }
        );
        // Instantly notify everyone in the room that messages have been read
        io.to(chatId).emit('messages-read-update', { chatId, isRead: true });
      } catch (error) {
        console.error('Error marking messages as read:', error);
      }
    });
  });
} else {

  console.log('Socket.io not active in this instance');
}


const PORT = process.env.PORT || 5000;

// Serve astrologer portal static files only in LOCAL environment
if (process.env.NODE_ENV === 'production') {
  console.log('Production mode: Static serving is handled by Vercel rewrites');
} else {
  app.use('/astrologer', express.static(path.join(__dirname, '../astrologer/dist')));
}

// Global error handler
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ message: 'Invalid JSON payload' });
  }

  console.error('Unhandled Error:', err);
  res.status(500).json({
    message: 'Internal Server Error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Export app for Vercel
module.exports = app;

// Only start listening if run directly (local dev or standalone)
if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}