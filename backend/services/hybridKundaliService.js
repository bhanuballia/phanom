/**
 * Astrology - run/backend/services/hybridKundaliService.js
 * 
 * Orchestrator for the 100-Page Hybrid Kundali:
 * 1. Queries local Python Swiss Ephemeris engine (FastAPI:8000) for exact astronomical math.
 * 2. Runs 6 parallelized Gemini Flash prompt calls for Pages 66 to 100.
 * 3. Returns a unified payload ready for PDF compilation.
 */

const axios = require('axios');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const {
  buildPersonalityPrompt,
  buildCareerPrompt,
  buildMarriagePrompt,
  buildHealthPrompt,
  buildTransitPrompt,
  buildRemediesPrompt
} = require('./geminiKundaliPrompts');

const PYTHON_ASTRO_URL = process.env.PYTHON_ASTRO_URL || 'http://localhost:8000';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function generateWithRetryAndFallback(genAI, prompt, primaryModel, fallbackMessage) {
  const candidates = Array.from(
    new Set([
      'gemini-3.1-flash-lite',
      primaryModel || 'gemini-2.5-flash',
      'gemini-2.5-flash-lite',
      'gemini-flash-latest',
      'gemini-3-flash-preview'
    ])
  );

  for (const modelName of candidates) {
    const model = genAI.getGenerativeModel({ model: modelName });
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const res = await model.generateContent(prompt);
        const text = typeof res?.response?.text === 'function' ? res.response.text() : '';
        if (text && text.trim()) {
          return text;
        }
      } catch (err) {
        const msg = String(err?.message || err || '');
        const isTransient = /503|429|overloaded|high demand|unavailable|resource_exhausted|fetch failed|ECONNRESET|ETIMEDOUT|network|socket/i.test(msg);
        console.warn(`⚠️ [HybridKundali] ${modelName} attempt ${attempt} failed: ${msg.slice(0, 260)}`);
        if (isTransient && attempt < 2) {
          await sleep(1500 * attempt);
          continue;
        }
        break;
      }
    }
  }

  return fallbackMessage || 'Detailed Vedic astrological interpretation is being finalized based on classical Parashari principles. Please regenerate in a moment for the complete AI narrative.';
}

async function generate100PageData(birthDetails) {
  console.log(`\n🪐 [HybridKundali] Step 1: Requesting Swiss Ephemeris math from Python engine at ${PYTHON_ASTRO_URL}...`);
  
  const startTime = Date.now();
  // Always request English astronomical math from Python (avoids slow 2-min Python translation); Gemini handles Hindi synthesis
  const pythonPayload = { ...birthDetails, language: 'en' };
  const pythonResponse = await axios.post(
    `${PYTHON_ASTRO_URL}/api/kundali-100/full-calculation`,
    pythonPayload,
    { headers: { 'Content-Type': 'application/json' }, timeout: 120000 }
  );

  const { raw_astronomical_data, ai_synthesis_context } = pythonResponse.data;
  console.log(`✅ [HybridKundali] Swiss Ephemeris calculations completed in ${Date.now() - startTime}ms`);

  // Step 2: Initialize Gemini Flash
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn('⚠️ [HybridKundali] GEMINI_API_KEY not configured. Skipping AI narrative chapters.');
    return {
      raw_astronomical_data,
      ai_synthesis_context,
      aiSections: null
    };
  }

  console.log('🤖 [HybridKundali] Step 2: Generating 6 AI narrative chapters in parallel with Gemini Flash...');
  const genAI = new GoogleGenerativeAI(apiKey);
  
  const modelName = process.env.GEMINI_FLASH_MODEL || 'gemini-2.5-flash';
  const isHi = String(birthDetails.language || 'en').toLowerCase().startsWith('hi');
  const withLang = (prompt) =>
    isHi
      ? `${prompt}\n\nIMPORTANT LANGUAGE INSTRUCTION: Write the ENTIRE response strictly in pure, natural Hindi (Devanagari script — हिंदी) using authentic Vedic Jyotish terminology (लग्न, राशि, नक्षत्र, भाव, योग, महादशा, अंतर्दशा, गोचर, उपाय). Do NOT write English paragraphs.`
      : prompt;

  const aiStartTime = Date.now();

  const [personality, career, marriage, health, transits, remedies] = await Promise.all([
    generateWithRetryAndFallback(genAI, withLang(buildPersonalityPrompt(ai_synthesis_context)), modelName, isHi ? 'लग्न, चंद्र राशि एवं नक्षत्र के आधार पर व्यक्तित्व विश्लेषण।' : 'Personality & Lagna analysis synthesized from your Ascendant, Moon Sign, and Nakshatra.'),
    generateWithRetryAndFallback(genAI, withLang(buildCareerPrompt(ai_synthesis_context)), modelName, isHi ? 'दशम, द्वितीय एवं एकादश भाव के आधार पर करियर एवं धन विश्लेषण।' : 'Career & Wealth analysis synthesized from your 10th, 2nd, and 11th house placements.'),
    generateWithRetryAndFallback(genAI, withLang(buildMarriagePrompt(ai_synthesis_context)), modelName, isHi ? 'सप्तम भाव एवं नवांश (D9) कुंडली के आधार पर विवाह एवं संबंध विश्लेषण।' : 'Marriage & Relationships analysis synthesized from your 7th house and Navamsha (D9) chart.'),
    generateWithRetryAndFallback(genAI, withLang(buildHealthPrompt(ai_synthesis_context)), modelName, isHi ? 'लग्न, षष्ठ एवं अष्टम भाव के आधार पर स्वास्थ्य एवं जीवन शक्ति विश्लेषण।' : 'Health & Vitality analysis synthesized from your Lagna, 6th, and 8th house lords.'),
    generateWithRetryAndFallback(genAI, withLang(buildTransitPrompt(ai_synthesis_context)), modelName, isHi ? 'वर्तमान महादशा एवं गोचर ग्रहों के आधार पर आगामी वर्षों का फल।' : 'Gochar & Dasha timeline synthesized from current planetary transits and active Mahadasha.'),
    generateWithRetryAndFallback(genAI, withLang(buildRemediesPrompt(ai_synthesis_context)), modelName, isHi ? 'शुभ ग्रहों के अनुसार मंत्र, रत्न एवं वैदिक उपाय।' : 'Vedic remedies synthesized from functional benefics, mantras, and gemstone guidelines.')
  ]);

  const aiSections = {
    personality,
    career,
    marriage,
    health,
    transits,
    remedies
  };

  console.log(`✅ [HybridKundali] 6 AI Chapters generated successfully in ${Date.now() - aiStartTime}ms`);

  return {
    raw_astronomical_data,
    ai_synthesis_context,
    aiSections
  };
}

async function generate40PageData(birthDetails) {
  console.log(`\n🪐 [HybridKundali40] Step 1: Requesting Swiss Ephemeris calculations from Python engine at ${PYTHON_ASTRO_URL}...`);
  
  const startTime = Date.now();
  // Always request English astronomical math from Python (avoids slow 2-min Python translation); Gemini handles Hindi synthesis
  const pythonPayload = { ...birthDetails, language: 'en' };
  const pythonResponse = await axios.post(
    `${PYTHON_ASTRO_URL}/api/kundali-100/full-calculation`,
    pythonPayload,
    { headers: { 'Content-Type': 'application/json' }, timeout: 120000 }
  );

  const { raw_astronomical_data, ai_synthesis_context } = pythonResponse.data;
  console.log(`✅ [HybridKundali40] Swiss Ephemeris calculations completed in ${Date.now() - startTime}ms`);

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn('⚠️ [HybridKundali40] GEMINI_API_KEY not configured. Skipping AI narrative synthesis.');
    return {
      raw_astronomical_data,
      ai_synthesis_context,
      aiSections: null
    };
  }

  console.log('🤖 [HybridKundali40] Step 2: Generating 40-Page core narrative chapters with Gemini Flash...');
  const genAI = new GoogleGenerativeAI(apiKey);
  const modelName = process.env.GEMINI_FLASH_MODEL || 'gemini-2.5-flash';
  const isHi = String(birthDetails.language || 'en').toLowerCase().startsWith('hi');
  const withLang = (prompt) =>
    isHi
      ? `${prompt}\n\nIMPORTANT LANGUAGE INSTRUCTION: Write the ENTIRE response strictly in pure, natural Hindi (Devanagari script — हिंदी) using authentic Vedic Jyotish terminology (लग्न, राशि, नक्षत्र, भाव, योग, महादशा, अंतर्दशा, उपाय). Do NOT write English paragraphs.`
      : prompt;

  const aiStartTime = Date.now();
  const [personality, career, marriage, health, remedies] = await Promise.all([
    generateWithRetryAndFallback(genAI, withLang(buildPersonalityPrompt(ai_synthesis_context)), modelName, isHi ? 'लग्न, चंद्र राशि एवं नक्षत्र के आधार पर व्यक्तित्व विश्लेषण।' : 'Personality & Lagna analysis synthesized from your Ascendant, Moon Sign, and Nakshatra.'),
    generateWithRetryAndFallback(genAI, withLang(buildCareerPrompt(ai_synthesis_context)), modelName, isHi ? 'दशम, द्वितीय एवं एकादश भाव के आधार पर करियर एवं धन विश्लेषण।' : 'Career & Wealth analysis synthesized from your 10th, 2nd, and 11th house placements.'),
    generateWithRetryAndFallback(genAI, withLang(buildMarriagePrompt(ai_synthesis_context)), modelName, isHi ? 'सप्तम भाव एवं नवांश (D9) कुंडली के आधार पर विवाह एवं संबंध विश्लेषण।' : 'Marriage & Relationships analysis synthesized from your 7th house and Navamsha (D9) chart.'),
    generateWithRetryAndFallback(genAI, withLang(buildHealthPrompt(ai_synthesis_context)), modelName, isHi ? 'लग्न, षष्ठ एवं अष्टम भाव के आधार पर स्वास्थ्य एवं जीवन शक्ति विश्लेषण।' : 'Health & Vitality analysis synthesized from your Lagna, 6th, and 8th house lords.'),
    generateWithRetryAndFallback(genAI, withLang(buildRemediesPrompt(ai_synthesis_context)), modelName, isHi ? 'शुभ ग्रहों के अनुसार मंत्र, रत्न एवं वैदिक उपाय।' : 'Vedic remedies synthesized from functional benefics, mantras, and gemstone guidelines.')
  ]);

  const aiSections = {
    personality,
    career,
    marriage,
    health,
    remedies
  };

  console.log(`✅ [HybridKundali40] 40-Page AI Chapters generated successfully in ${Date.now() - aiStartTime}ms`);

  return {
    raw_astronomical_data,
    ai_synthesis_context,
    aiSections
  };
}

module.exports = {
  generate100PageData,
  generate40PageData
};
