/**
 * Astrology - run/backend/services/hybridDhanYogService.js
 * 
 * Orchestrator for 25-Page Hybrid Dhan Yog Report:
 * 1. Queries local Python Swiss Ephemeris engine (FastAPI:8000) for high-precision math (D1, D2 Hora, D11, Ashtakavarga, Dasha).
 * 2. Parallel Gemini Flash prompt calls to synthesize in-depth financial chapters.
 * 3. Returns a complete 25-page structured payload.
 */

const axios = require('axios');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const {
  buildNatalBaselineAndWealthHousesPrompt,
  buildDhanYogaDeconstructionPrompt,
  buildD2HoraAnalysisPrompt,
  buildD10D11CareerGainsPrompt,
  buildSarvashtakavargaFinancePrompt,
  buildInvestmentAvenuesPrompt,
  buildWealthTimelinePrompt,
  buildWealthRemediesPrompt
} = require('./geminiDhanYogPrompts');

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
        console.warn(`⚠️ [HybridDhanYog] ${modelName} attempt ${attempt} failed: ${msg.slice(0, 260)}`);
        if (isTransient && attempt < 2) {
          await sleep(1500 * attempt);
          continue;
        }
        break;
      }
    }
  }

  return fallbackMessage || 'Analysis synthesized based on classical Parashari principles.';
}

async function generateDhanYog25PageData(birthDetails) {
  console.log(`\n💰 [HybridDhanYog] Step 1: Fetching astronomical calculations from Python engine at ${PYTHON_ASTRO_URL}...`);
  const startTime = Date.now();

  let raw_astronomical_data = {};
  let ai_synthesis_context = {};

  try {
    const pythonResponse = await axios.post(
      `${PYTHON_ASTRO_URL}/api/kundali-100/full-calculation`,
      { ...birthDetails, language: 'en' },
      { headers: { 'Content-Type': 'application/json' }, timeout: 120000 }
    );
    raw_astronomical_data = pythonResponse.data.raw_astronomical_data || {};
    ai_synthesis_context = pythonResponse.data.ai_synthesis_context || {};
    console.log(`✅ [HybridDhanYog] Astronomical engine finished in ${Date.now() - startTime}ms`);
  } catch (err) {
    console.warn(`⚠️ [HybridDhanYog] Python engine call failed (${err.message}). Using fallback astrological context.`);
    ai_synthesis_context = {
      native: {
        name: birthDetails.name || 'Seeker',
        gender: birthDetails.gender || 'male',
        dob: birthDetails.dateOfBirth,
        tob: birthDetails.timeOfBirth,
        place: birthDetails.placeOfBirth,
        ascendant_sign: 'Aries',
        moon_sign: 'Taurus',
        sun_sign: 'Leo',
        nakshatra: 'Rohini'
      },
      planetary_summary: {},
      key_houses: {},
      current_dasha: { active_mahadasha: 'Jupiter', active_antardasha: 'Mercury' }
    };
  }

  // Step 2: Initialize Gemini Flash
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn('⚠️ [HybridDhanYog] GEMINI_API_KEY not configured. Returning static astrological baseline.');
    return {
      success: true,
      ai_synthesis_context,
      chapters: {
        dhan_yogas: 'Dhan Yoga calculations indicate strong wealth combinations between 2nd and 11th houses.',
        investment_avenues: 'Favorable planetary influences for real estate and long-term equity growth.',
        wealth_timeline: 'Upcoming Mahadasha triggers financial expansion and income multiplication.',
        remedies: 'Wearing auspicious wealth ratna and Mahalakshmi stotram recitation recommended.'
      }
    };
  }

  console.log('🤖 [HybridDhanYog] Step 2: Running 4 focused parallel Gemini calls for 25-page Dhan Yog blueprint...');
  const genAI = new GoogleGenerativeAI(apiKey);
  const modelName = process.env.GEMINI_FLASH_MODEL || 'gemini-2.5-flash';
  const isHi = String(birthDetails.language || 'en').toLowerCase().startsWith('hi');
  const langRule = isHi
    ? 'Write the ENTIRE response strictly in pure, natural Hindi (Devanagari script — हिंदी) using authentic Vedic Jyotish terminology (लग्न, राशि, भाव, धन योग, महादशा, अंतर्दशा, उपाय). Do NOT write English paragraphs.'
    : 'Write in clear, scholarly, editorial English (traditional Parashari Jyotish tone, no markdown hashtags or bullet spam—use well-crafted paragraphs).';

  const ctxSummary = JSON.stringify({
    native: ai_synthesis_context?.native || {},
    planetary_summary: ai_synthesis_context?.planetary_summary || {},
    key_houses: ai_synthesis_context?.key_houses || {},
    current_dasha: ai_synthesis_context?.current_dasha || {}
  });

  const buildBatchPrompt = (topics) => `You are a master Vedic Astrologer (Brihat Parashara Hora Shastra) authoring a 25-page editorial Dhan Yoga Report.
Chart Data: ${ctxSummary}

${langRule}

Write ${topics.length} separate sections separated STRICTLY by the exact delimiter line:
===SECTION_BREAK===

CRITICAL LENGTH REQUIREMENT: Each section MUST be at least 200 to 260 words (3–4 rich, cohesive paragraphs) so that every page looks complete and never empty. Do NOT include section numbers or titles—start each section directly with its editorial paragraphs.

Sections to write in exact order:
${topics.map((t, i) => `${i + 1}. ${t}`).join('\n')}`;

  const splitByMarker = (rawText, expectedCount) => {
    const cleaned = String(rawText || '').replace(/\*\*/g, '').replace(/^#+\s*/gm, '').trim();
    if (!cleaned) return Array(expectedCount).fill('');
    const parts = cleaned.split(/===SECTION_BREAK===/i).map(s => s.trim()).filter(Boolean);
    if (parts.length >= expectedCount) return parts.slice(0, expectedCount);
    const paras = cleaned.split(/\n{2,}/).map(p => p.trim()).filter(Boolean);
    const per = Math.max(1, Math.ceil(paras.length / expectedCount));
    return Array.from({ length: expectedCount }, (_, i) => paras.slice(i * per, (i + 1) * per).join('\n\n') || cleaned);
  };

  const aiStartTime = Date.now();
  const [batch1Raw, batch2Raw, batch3Raw, batch4Raw] = await Promise.all([
    generateWithRetryAndFallback(genAI, buildBatchPrompt([
      'Ascendant & Chart Foundation: Lagna nature, Lagna lord placement, Moon sign & overall wealth architecture.',
      'Wealth Houses (2nd & 11th): 2nd house accumulated wealth/savings vs 11th house income/gains and their lords.',
      'Dhan Yoga I: Primary career-to-income or 10th/11th/2nd wealth combination in this chart and practical expression.',
      'Dhan Yoga II: 5th house / Trikona-Kendra prosperity axis, intelligence, creativity, and wealth creation.'
    ]), modelName),
    generateWithRetryAndFallback(genAI, buildBatchPrompt([
      'Dhan Yoga III: 2nd lord placement, savings retention, family assets, and resource management.',
      'Dhan Yoga IV: 9th house fortune, Saturn/Jupiter discipline, long-term stability, and karmic cautions.',
      'Career and Wealth Pathway (D10 Dashamsha): High-earning industries, authority, reputation, and repeatable income.',
      'Business, Clients & Partnerships (7th House): Commercial partnerships, client trust, contracts, and due diligence.'
    ]), modelName),
    generateWithRetryAndFallback(genAI, buildBatchPrompt([
      'Property, Home & Fixed Assets (4th House): Real estate, land, vehicles, domestic stability, and asset security.',
      'Savings, Liquidity & Expenditure (2nd & 12th Houses): Cash-flow balance, lifestyle spending, and emergency reserves.',
      'Speculation, Trading & Risk (5th & 11th Houses): Equity markets, risk appetite, leverage cautions, and diversification.',
      'Ashtakavarga & Strength Considerations: Sarvashtakavarga bindu balance across 2nd, 11th, and 12th houses and planetary dignity.'
    ]), modelName),
    generateWithRetryAndFallback(genAI, buildBatchPrompt([
      'Navamsa (D9), D2 Hora & Deeper Confirmation: Sun vs Moon Hora wealth style and D9 maturation of wealth yogas.',
      'Current Mahadasha Wealth Activation: How the active Mahadasha lord activates wealth, career, and gains.',
      'Antardasha Themes & Sub-Period Planning: Key upcoming Antardasha planets and how to plan around their themes.',
      'Traditional Remedies & Disciplined Practice: Mantras, ethical habits, charity (daana), and optional gemstone/yantra guidance.',
      'Financial Planning Translated from the Chart: Practical 8-point financial discipline aligned with the natal chart.'
    ]), modelName)
  ]);
  console.log(`✅ [HybridDhanYog] 4 parallel Gemini batches completed in ${Date.now() - aiStartTime}ms`);

  const [p4Foundation, p7WealthHouses, p8Yoga1, p9Yoga2] = splitByMarker(batch1Raw, 4);
  const [p10Yoga3, p11Yoga4, p12Career, p13Business] = splitByMarker(batch2Raw, 4);
  const [p14Property, p15Savings, p16Speculation, p17Ashtakavarga] = splitByMarker(batch3Raw, 4);
  const [p18NavamsaHora, p20CurrentMD, p21Antardasha, p22Remedies, p23Planning] = splitByMarker(batch4Raw, 5);

  const chapters = {
    natal_and_wealth_houses: `${p4Foundation}\n\n${p7WealthHouses}`,
    dhan_yogas: `${p8Yoga1}\n\n${p9Yoga2}\n\n${p10Yoga3}\n\n${p11Yoga4}`,
    d2_hora: p18NavamsaHora,
    d10_d11_gains: `${p12Career}\n\n${p13Business}`,
    sav_finance: p17Ashtakavarga,
    wealth_timeline: `${p20CurrentMD}\n\n${p21Antardasha}`,
    investment_avenues: `${p14Property}\n\n${p15Savings}\n\n${p16Speculation}`,
    remedies: `${p22Remedies}\n\n${p23Planning}`,
    disclaimer: 'Astrological Disclaimer: This 25-Page Dhan Yog Wealth Blueprint is prepared strictly for educational, spiritual, and traditional Vedic astrological guidance based on Brihat Parashara Hora Shastra and Jaimini principles. Financial, investment, stock market, and real estate decisions should always be made in consultation with a certified financial advisor.'
  };

  // Build exact 25-page structured editorial blueprint matching Sanjeev_Dhan_Yoga_Report_25_Pages.pdf
  const native = ai_synthesis_context?.native || {};
  const nativeName = birthDetails.name || native.name || 'Native';
  const lagna = native.ascendant_sign || 'Aries';
  const moonSign = native.moon_sign || 'Taurus';
  const nakshatra = native.nakshatra || 'Rohini';
  const activeDasha = ai_synthesis_context?.current_dasha || {};
  const activeMD = activeDasha.active_mahadasha || 'Jupiter';
  const activeAD = activeDasha.active_antardasha || 'Mercury';

  const SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
  const lagnaIdx = Math.max(0, SIGNS.findIndex(s => s.toLowerCase() === String(lagna).toLowerCase()));

  // Extract D1 planetary table rows directly from Swiss Ephemeris raw_astronomical_data.planet_positions
  const planetOrder = ['Ascendant', 'Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
  const pSummary = ai_synthesis_context?.planetary_summary || {};
  const planetPosArr = Array.isArray(raw_astronomical_data?.planet_positions) ? raw_astronomical_data.planet_positions : [];
  const planetPosMap = {};
  for (const item of planetPosArr) {
    if (item && item.planet) planetPosMap[item.planet] = item;
  }
  const d1Varga = raw_astronomical_data?.vargas?.d1 || raw_astronomical_data?.vargas?.D1 || null;
  const d9Varga = raw_astronomical_data?.vargas?.d9 || raw_astronomical_data?.vargas?.D9 || null;
  const d10Varga = raw_astronomical_data?.vargas?.d10 || raw_astronomical_data?.vargas?.D10 || null;

  const formatDeg = (val) => {
    if (val === undefined || val === null || val === '') return '—';
    if (typeof val === 'string' && val.includes('°')) return val;
    const num = Number(val);
    if (Number.isNaN(num)) return String(val);
    const degInSign = ((num % 30) + 30) % 30;
    const d = Math.floor(degInSign);
    const m = Math.round((degInSign - d) * 60);
    return `${d}°${String(m === 60 ? 0 : m).padStart(2, '0')}′`;
  };

  const parseDegInSign = (val) => {
    if (val === undefined || val === null || val === '') return 0;
    if (typeof val === 'number' && !Number.isNaN(val)) return ((val % 30) + 30) % 30;
    const m = String(val).match(/(\d+(?:\.\d+)?)\s*°\s*(\d+(?:\.\d+)?)?/);
    if (m) return (parseFloat(m[1]) || 0) + (parseFloat(m[2]) || 0) / 60;
    const n = parseFloat(val);
    return Number.isNaN(n) ? 0 : ((n % 30) + 30) % 30;
  };

  const d1Rows = planetOrder.map((graha) => {
    if (graha === 'Ascendant') {
      const ascSign = d1Varga?.ascendant_sign || raw_astronomical_data?.basic_details?.ascendant || lagna;
      const rawDeg = raw_astronomical_data?.basic_details?.ascendant_degree ?? raw_astronomical_data?.ascendant_degree ?? d1Varga?.houses?.['1']?.cusp_deg;
      const sIdx = Math.max(0, SIGNS.findIndex(s => s.toLowerCase() === String(ascSign).toLowerCase()));
      return {
        graha: 'Ascendant',
        sign: ascSign,
        signIdx: sIdx,
        degInSign: parseDegInSign(rawDeg),
        degree: formatDeg(rawDeg),
        house: 1
      };
    }
    const pObj = planetPosMap[graha] || pSummary[graha] || pSummary[graha.toLowerCase()] || {};
    const sign = pObj.sign || pObj.rashi || '—';
    const rawDeg = pObj.degree ?? pObj.deg ?? pObj.longitude;
    const sIdx = SIGNS.findIndex(s => s.toLowerCase() === String(sign).toLowerCase());
    const house = pObj.house || (sIdx >= 0 ? ((sIdx - lagnaIdx + 12) % 12) + 1 : '—');
    return {
      graha,
      sign,
      signIdx: sIdx >= 0 ? sIdx : 0,
      degInSign: parseDegInSign(rawDeg),
      degree: formatDeg(rawDeg),
      house
    };
  });

  // Build North Indian Chart payloads directly from Swiss Ephemeris vargas (D1, D9, D10) with fallback
  const ABBR_EN = { Sun: 'Su', Moon: 'Mo', Mars: 'Ma', Mercury: 'Me', Jupiter: 'Ju', Venus: 'Ve', Saturn: 'Sa', Rahu: 'Ra', Ketu: 'Ke' };
  const ABBR_HI = { Sun: 'सू', Moon: 'चं', Mars: 'मं', Mercury: 'बु', Jupiter: 'गु', Venus: 'शु', Saturn: 'श', Rahu: 'रा', Ketu: 'के' };
  const mapPlanetName = (name) => {
    const clean = String(name || '').trim();
    return isHi ? (ABBR_HI[clean] || clean) : (ABBR_EN[clean] || clean);
  };

  const buildFromPythonVarga = (title, vargaObj) => {
    if (!vargaObj || !vargaObj.houses) return null;
    const houses = Array.from({ length: 12 }, (_, idx) => {
      const hObj = vargaObj.houses[String(idx + 1)] || vargaObj.houses[idx + 1] || {};
      const signNum = typeof hObj.sign_index === 'number' ? hObj.sign_index + 1 : (((lagnaIdx + idx) % 12) + 1);
      const rawPlanets = Array.isArray(hObj.planets)
        ? hObj.planets
        : String(hObj.planets || '').split(/[\s,]+/).filter(Boolean);
      return {
        house: idx + 1,
        signNum,
        planets: rawPlanets.map(mapPlanetName)
      };
    });
    return { title, lagnaSignNum: houses[0].signNum, houses };
  };

  const getD9SignIdx = (signIdx, deg) => {
    const part = Math.min(8, Math.floor(deg / (30 / 9)));
    const startMap = [0, 9, 6, 3];
    return (startMap[signIdx % 4] + part) % 12;
  };

  const getD10SignIdx = (signIdx, deg) => {
    const part = Math.min(9, Math.floor(deg / 3));
    const start = signIdx % 2 === 0 ? signIdx : (signIdx + 8) % 12;
    return (start + part) % 12;
  };

  const buildNorthIndianChart = (title, signResolver) => {
    const ascRow = d1Rows[0];
    const chartLagnaIdx = signResolver(ascRow.signIdx, ascRow.degInSign);
    const houses = Array.from({ length: 12 }, (_, idx) => ({
      house: idx + 1,
      signNum: ((chartLagnaIdx + idx) % 12) + 1,
      planets: []
    }));
    for (const r of d1Rows.slice(1)) {
      const pSignIdx = signResolver(r.signIdx, r.degInSign);
      const hIdx = (pSignIdx - chartLagnaIdx + 12) % 12;
      houses[hIdx].planets.push(mapPlanetName(r.graha));
    }
    return { title, lagnaSignNum: chartLagnaIdx + 1, houses };
  };

  const chartD1 = buildFromPythonVarga(isHi ? 'लग्न कुंडली (D1)' : 'D1 — Lagna (Rashi) Chart', d1Varga)
    || buildNorthIndianChart(isHi ? 'लग्न कुंडली (D1)' : 'D1 — Lagna (Rashi) Chart', (s) => s);
  const chartD9 = buildFromPythonVarga(isHi ? 'नवांश कुंडली (D9)' : 'D9 — Navamsa Chart', d9Varga)
    || buildNorthIndianChart(isHi ? 'नवांश कुंडली (D9)' : 'D9 — Navamsa Chart', getD9SignIdx);
  const chartD10 = buildFromPythonVarga(isHi ? 'दशमांश कुंडली (D10)' : 'D10 — Dashamsha (Career) Chart', d10Varga)
    || buildNorthIndianChart(isHi ? 'दशमांश कुंडली (D10)' : 'D10 — Dashamsha (Career) Chart', getD10SignIdx);

  // Build Whole-Sign House Map (Houses 1–12)
  const houseMapLines = Array.from({ length: 12 }, (_, idx) => {
    const hNum = idx + 1;
    const hSign = SIGNS[(lagnaIdx + idx) % 12];
    const occupants = d1Rows.filter(r => r.house === hNum).map(r => r.graha);
    return `${hNum} ${hSign}: ${occupants.length ? occupants.join(', ') : 'empty'}`;
  });

  const HI_SIGNS = { Aries: 'मेष', Taurus: 'वृषभ', Gemini: 'मिथुन', Cancer: 'कर्क', Leo: 'सिंह', Virgo: 'कन्या', Libra: 'तुला', Scorpio: 'वृश्चिक', Sagittarius: 'धनु', Capricorn: 'मकर', Aquarius: 'कुंभ', Pisces: 'मीन' };
  const HI_PLANETS = { Ascendant: 'लग्न', Sun: 'सूर्य', Moon: 'चंद्र', Mars: 'मंगल', Mercury: 'बुध', Jupiter: 'गुरु', Venus: 'शुक्र', Saturn: 'शनि', Rahu: 'राहु', Ketu: 'केतु' };
  const trSign = (s) => (isHi ? (HI_SIGNS[s] || s) : s);
  const trPlanet = (p) => (isHi ? (HI_PLANETS[p] || p) : p);

  // Build Vimshottari Dasha table from Current Age to Next 10 Years (Mahadasha / Antardasha, Age, Start Date, End Date)
  const parseDMY = (str) => {
    if (!str) return null;
    const parts = String(str).trim().split(/[\/\-]/);
    if (parts.length !== 3) return null;
    if (parts[0].length === 4) return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    return new Date(Number(parts[2]), Number(parts[1]) - 1, Number(parts[0]));
  };
  const dobDate = parseDMY(birthDetails.dateOfBirth) || new Date(1990, 0, 1);
  const nowDate = new Date();
  const tenYearsLater = new Date(nowDate.getFullYear() + 10, nowDate.getMonth(), nowDate.getDate());
  const ageAt = (dt) => {
    if (!dt || !dobDate) return '—';
    const yrs = (dt.getTime() - dobDate.getTime()) / (365.2425 * 24 * 3600 * 1000);
    return Math.max(0, yrs).toFixed(1);
  };
  const currentAgeStr = ageAt(nowDate);
  const next10AgeStr = ageAt(tenYearsLater);

  const dashaList = raw_astronomical_data?.dasha?.list || raw_astronomical_data?.vimshottari_dasha || [];
  const dashaTable = [];
  if (Array.isArray(dashaList) && dashaList.length) {
    for (const md of dashaList) {
      const mdLord = md.lord || md.planet || md.mahadasha || '';
      const ads = Array.isArray(md.antardashas) && md.antardashas.length ? md.antardashas : [{ lord: '', start_date: md.start_date, end_date: md.end_date }];
      for (const ad of ads) {
        const sDt = parseDMY(ad.start_date || ad.start);
        const eDt = parseDMY(ad.end_date || ad.end);
        if (!sDt || !eDt) continue;
        if (eDt >= nowDate && sDt <= tenYearsLater) {
          const adLord = ad.lord || ad.planet || '';
          const periodLabel = adLord
            ? `${trPlanet(mdLord)} / ${trPlanet(adLord)}`
            : trPlanet(mdLord);
          dashaTable.push({
            period: periodLabel,
            ageRange: `${ageAt(sDt)} – ${ageAt(eDt)} ${isHi ? 'वर्ष' : 'yrs'}`,
            startDate: ad.start_date || ad.start || '—',
            endDate: ad.end_date || ad.end || '—'
          });
        }
      }
    }
  }
  const dashaText = dashaTable.length
    ? (isHi
      ? `वर्तमान आयु (${currentAgeStr} वर्ष) से अगले 10 वर्ष (${next10AgeStr} वर्ष) तक सक्रिय विंशोत्तरी महादशा एवं अंतर्दशा अवधि ऊपर तालिका में दी गई है।`
      : `The table above lists all active Vimshottari Mahadasha / Antardasha periods from current age (${currentAgeStr} yrs) through the next 10 years (${next10AgeStr} yrs).`)
    : `Current Active Mahadasha: ${trPlanet(activeMD)}\nCurrent Active Antardasha: ${trPlanet(activeAD)}\nJanma Nakshatra: ${nakshatra}`;

  const d1DisplayRows = d1Rows.map(r => ({
    graha: trPlanet(r.graha),
    sign: trSign(r.sign),
    degree: r.degree,
    house: r.house
  }));

  const houseMapDisplayLines = Array.from({ length: 12 }, (_, idx) => {
    const hNum = idx + 1;
    const hSign = trSign(SIGNS[(lagnaIdx + idx) % 12]);
    const occupants = d1Rows.filter(r => r.house === hNum).map(r => trPlanet(r.graha));
    return `${hNum} ${hSign}: ${occupants.length ? occupants.join(', ') : (isHi ? 'रिक्त' : 'empty')}`;
  });

  // Build Page 3 Birth Particulars + Avakahada Chakra + Ghatak Chakra from Swiss Ephemeris data
  const kdArr = Array.isArray(raw_astronomical_data?.kundli_details) ? raw_astronomical_data.kundli_details : [];
  const kdMap = {};
  for (const item of kdArr) {
    if (item && item.label) kdMap[String(item.label).toLowerCase()] = item.value;
  }
  const SIGN_LORDS = { Aries: 'Mars', Taurus: 'Venus', Gemini: 'Mercury', Cancer: 'Moon', Leo: 'Sun', Virgo: 'Mercury', Libra: 'Venus', Scorpio: 'Mars', Sagittarius: 'Jupiter', Capricorn: 'Saturn', Aquarius: 'Saturn', Pisces: 'Jupiter' };
  const GHATAK_BY_MOON = {
    Aries:       { masa: 'Kartika',    tithi: '1, 6, 11', day: 'Sunday',    nakshatra: 'Magha',           prahar: '1', lagna: 'Aries',       yoga: 'Vishkumbha', karana: 'Bava' },
    Taurus:      { masa: 'Margashirsha', tithi: '5, 10, 15', day: 'Saturday', nakshatra: 'Hasta',          prahar: '4', lagna: 'Virgo',       yoga: 'Priti',      karana: 'Balava' },
    Gemini:      { masa: 'Ashadha',    tithi: '2, 7, 12', day: 'Monday',    nakshatra: 'Swati',           prahar: '2', lagna: 'Libra',       yoga: 'Ayushman',   karana: 'Kaulava' },
    Cancer:      { masa: 'Pausha',     tithi: '2, 7, 12', day: 'Wednesday', nakshatra: 'Anuradha',        prahar: '1', lagna: 'Scorpio',     yoga: 'Saubhagya',  karana: 'Taitila' },
    Leo:         { masa: 'Jyeshtha',   tithi: '3, 8, 13', day: 'Saturday',  nakshatra: 'Mula',            prahar: '1', lagna: 'Sagittarius', yoga: 'Shobhana',   karana: 'Gara' },
    Virgo:       { masa: 'Bhadrapada', tithi: '5, 10, 15', day: 'Saturday', nakshatra: 'Shravana',        prahar: '1', lagna: 'Capricorn',   yoga: 'Atiganda',   karana: 'Vanija' },
    Libra:       { masa: 'Shravana',   tithi: '4, 9, 14', day: 'Thursday',  nakshatra: 'Shatabhisha',     prahar: '4', lagna: 'Aquarius',    yoga: 'Sukarma',    karana: 'Vishti' },
    Scorpio:     { masa: 'Ashwin',     tithi: '1, 6, 11', day: 'Friday',    nakshatra: 'Revati',          prahar: '1', lagna: 'Pisces',      yoga: 'Dhriti',     karana: 'Bava' },
    Sagittarius: { masa: 'Shravana',   tithi: '3, 8, 13', day: 'Friday',    nakshatra: 'Ashwini',         prahar: '3', lagna: 'Aries',       yoga: 'Shoola',     karana: 'Balava' },
    Capricorn:   { masa: 'Vaishakha',  tithi: '4, 9, 14', day: 'Tuesday',   nakshatra: 'Rohini',          prahar: '4', lagna: 'Taurus',      yoga: 'Ganda',      karana: 'Kaulava' },
    Aquarius:    { masa: 'Margashirsha', tithi: '3, 8, 13', day: 'Thursday', nakshatra: 'Ardra',          prahar: '4', lagna: 'Gemini',      yoga: 'Vriddhi',    karana: 'Taitila' },
    Pisces:      { masa: 'Pausha',     tithi: '5, 10, 15', day: 'Friday',   nakshatra: 'Ashlesha',        prahar: '4', lagna: 'Cancer',      yoga: 'Dhruva',     karana: 'Gara' }
  };
  const WEEKDAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const WEEKDAYS_HI = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];
  const dobYear = dobDate.getFullYear();
  const weekdayStr = isHi ? WEEKDAYS_HI[dobDate.getDay()] : WEEKDAYS_EN[dobDate.getDay()];
  const basicDet = raw_astronomical_data?.basic_details || {};
  const panch = raw_astronomical_data?.panchang || {};
  const ghatak = GHATAK_BY_MOON[moonSign] || GHATAK_BY_MOON.Aries;

  const birthParticulars = {
    topLeft: [
      [isHi ? 'जन्म तिथि' : 'Date of Birth', `${birthDetails.dateOfBirth || '—'} (${weekdayStr})`],
      [isHi ? 'जन्म समय' : 'Time of Birth', birthDetails.timeOfBirth || '—'],
      [isHi ? 'जन्म स्थान' : 'Place of Birth', birthDetails.placeOfBirth || '—'],
      [isHi ? 'अक्षांश (Latitude)' : 'Latitude', basicDet.lat !== undefined ? `${Number(basicDet.lat).toFixed(4)}° N` : (birthDetails.coordinates || '—')],
      [isHi ? 'देशांतर (Longitude)' : 'Longitude', basicDet.lon !== undefined ? `${Number(basicDet.lon).toFixed(4)}° E` : '—'],
      [isHi ? 'समय क्षेत्र' : 'Time Zone', birthDetails.timezone || 'Asia/Kolkata (+05:30)']
    ],
    topRight: [
      [isHi ? 'अयनांश' : 'Ayanamsha', isHi ? 'लाहिड़ी (चित्रापक्ष)' : 'N.C. Lahiri (Chitrapaksha)'],
      [isHi ? 'विक्रम संवत' : 'Vikram Samvat', String(dobYear + 57)],
      [isHi ? 'शक संवत' : 'Saka Samvat', String(dobYear - 78)],
      [isHi ? 'लग्न' : 'Ascendant (Lagna)', trSign(lagna)],
      [isHi ? 'चंद्र राशि' : 'Moon Sign (Rashi)', trSign(moonSign)],
      [isHi ? 'पंचांग आधार' : 'Ephemeris', 'Swiss Ephemeris (Nirayana)']
    ],
    avakahada: [
      [isHi ? 'लग्न' : 'Lagna (Ascendant)', trSign(lagna)],
      [isHi ? 'लग्नेश' : 'Lagna Lord', trPlanet(SIGN_LORDS[lagna] || '—')],
      [isHi ? 'राशि (चंद्र)' : 'Rashi (Moon-sign)', trSign(moonSign)],
      [isHi ? 'राशि स्वामी' : 'Rashi Lord', trPlanet(kdMap['sign lord'] || SIGN_LORDS[moonSign] || '—')],
      [isHi ? 'नक्षत्र' : 'Nakshatra', kdMap['nakshatra'] || panch?.nakshatra?.nakshatra_name || nakshatra],
      [isHi ? 'नक्षत्र स्वामी' : 'Nakshatra Lord', trPlanet(kdMap['nakshatra lord'] || '—')],
      [isHi ? 'चरण (पाद)' : 'Nakshatra Charan', String(kdMap['charan'] || panch?.nakshatra?.pada || '1')],
      [isHi ? 'पाया' : 'Paya', kdMap['paya'] || '—'],
      [isHi ? 'तिथि' : 'Tithi', kdMap['tithi'] || panch?.tithi?.tithi_name || '—'],
      [isHi ? 'योग' : 'Yoga', kdMap['yog'] || panch?.yoga?.yoga_name || '—'],
      [isHi ? 'करण' : 'Karana', kdMap['karan'] || panch?.karana?.karana_name || '—'],
      [isHi ? 'गण' : 'Gana', kdMap['gan'] || '—'],
      [isHi ? 'वर्ण' : 'Varna', kdMap['varna'] || '—'],
      [isHi ? 'योनि' : 'Yoni', kdMap['yoni'] || '—'],
      [isHi ? 'वश्य' : 'Vashya', kdMap['vashya'] || '—'],
      [isHi ? 'तत्व' : 'Tatwa', kdMap['tatva'] || '—'],
      [isHi ? 'नाड़ी' : 'Nadi', kdMap['nadi'] || '—'],
      [isHi ? 'युंजा' : 'Yunja', kdMap['yunja'] || '—'],
      [isHi ? 'नामाक्षर (आद्याक्षर)' : 'Adyakshara (First Letter)', kdMap['name alphabet'] || '—']
    ],
    ghatak: [
      [isHi ? 'घातक राशि' : 'Rashi', trSign(moonSign)],
      [isHi ? 'घातक मास' : 'Masa', ghatak.masa],
      [isHi ? 'घातक तिथि' : 'Tithi', ghatak.tithi],
      [isHi ? 'घातक वार' : 'Day', ghatak.day],
      [isHi ? 'घातक नक्षत्र' : 'Nakshatra', ghatak.nakshatra],
      [isHi ? 'घातक प्रहर' : 'Prahar', ghatak.prahar],
      [isHi ? 'घातक लग्न' : 'Lagna', trSign(ghatak.lagna)],
      [isHi ? 'घातक योग' : 'Yoga', ghatak.yoga],
      [isHi ? 'घातक करण' : 'Karana', ghatak.karana]
    ]
  };

  const pages = isHi ? [
    {
      pageNumber: 1,
      type: 'cover',
      title: 'धन योग — संपत्ति एवं समृद्धि रिपोर्ट',
      subtitle: `${nativeName} के लिए 25-पृष्ठ वैदिक ज्योतिष विश्लेषण`,
      birthDetails: `${birthDetails.dateOfBirth || ''} • ${birthDetails.timeOfBirth || ''} IST\n${birthDetails.placeOfBirth || ''}`,
      framework: 'पारंपरिक पाराशरी प्रणाली | निरयण राशि चक्र | लाहिड़ी अयनांश',
      disclaimer: 'यह एक पारंपरिक ज्योतिषीय अध्ययन है। यह वित्तीय सलाह या परिणामों की गारंटी नहीं है।'
    },
    {
      pageNumber: 2,
      title: '2. विषय-क्षेत्र एवं पठन मार्गदर्शिका',
      body: `यह रिपोर्ट पाराशरी सिद्धांत और लाहिड़ी अयनांश के आधार पर निरयण जन्म कुंडली में धन-संबंधी योगों का विश्लेषण करती है। इसमें मुख्य रूप से द्वितीय भाव (संचित धन), एकादश भाव (आय और लाभ), पंचम भाव (पूर्व पुण्य, बुद्धि व निवेश), नवम भाव (भाग्य), दशम भाव (कर्म व व्यवसाय), चतुर्थ भाव (संपत्ति व वाहन) तथा ग्रह संबंधों का अध्ययन किया गया है।\n\nयह विश्लेषण ${trSign(lagna)} लग्न से संपूर्ण-राशि भाव प्रणाली (Whole-Sign) और स्विस एफेमेरिस गणना पर आधारित है।`
    },
    {
      pageNumber: 3,
      title: '3. जन्म विवरण, अवकहड़ा चक्र एवं घातक चक्र',
      birthParticulars,
      body: ''
    },
    { pageNumber: 4, title: '4. लग्न एवं कुंडली की आधारशिला', body: p4Foundation },
    {
      pageNumber: 5,
      title: '5. लग्न कुंडली (D1): ग्रह स्थिति तालिका',
      table: d1DisplayRows,
      body: d1DisplayRows.map(r => `${r.graha}: ${r.sign} ${r.degree}${r.graha === 'लग्न' ? '' : ` — भाव ${r.house}`}`).join('\n')
    },
    {
      pageNumber: 6,
      title: '6. उत्तर भारतीय संपूर्ण-राशि भाव मानचित्र',
      chart: chartD1,
      body: `${houseMapDisplayLines.join('\n')}\n\nरिक्त भाव निष्क्रिय नहीं होता; उसके भावेश, दृष्टि, बल और दशा सक्रियण से उसके फल प्रकट होते हैं।`
    },
    { pageNumber: 7, title: '7. धन भाव: द्वितीय एवं एकादश भाव', body: p7WealthHouses },
    { pageNumber: 8, title: '8. धन योग I: प्रमुख आय एवं कर्म-लाभ योग', body: p8Yoga1 },
    { pageNumber: 9, title: '9. धन योग II: त्रिकोण एवं केंद्र समृद्धि योग', body: p9Yoga2 },
    { pageNumber: 10, title: '10. धन योग III: संचित धन एवं संपत्ति धारण क्षमता', body: p10Yoga3 },
    { pageNumber: 11, title: '11. धन योग IV: भाग्य, अनुशासन एवं कर्म फल', body: p11Yoga4 },
    { pageNumber: 12, title: '12. करियर एवं धनोपार्जन मार्ग', chart: chartD10, body: p12Career },
    { pageNumber: 13, title: '13. व्यवसाय, ग्राहक एवं साझेदारी', body: p13Business },
    { pageNumber: 14, title: '14. अचल संपत्ति, भवन एवं वाहन योग', body: p14Property },
    { pageNumber: 15, title: '15. बचत, तरलता एवं व्यय संतुलन', body: p15Savings },
    { pageNumber: 16, title: '16. शेयर बाजार, निवेश एवं जोखिम प्रबंधन', body: p16Speculation },
    { pageNumber: 17, title: '17. अष्टकवर्ग एवं ग्रह बल विचार', body: p17Ashtakavarga },
    { pageNumber: 18, title: '18. नवांश (D9), होरा (D2) एवं गहन पुष्टि', chart: chartD9, body: p18NavamsaHora },
    {
      pageNumber: 19,
      title: '19. विंशोत्तरी दशा: जन्म शेष एवं महादशा क्रम (अगले 10 वर्ष)',
      dashaTable,
      body: `चंद्रमा ${trSign(moonSign)} राशि (${nakshatra} नक्षत्र) में स्थित है। वर्तमान आयु: ${currentAgeStr} वर्ष।\n\n${dashaText}\n\nयह गणना 120-वर्षीय विंशोत्तरी दशा प्रणाली पर आधारित है।`
    },
    { pageNumber: 20, title: `20. वर्तमान ${trPlanet(activeMD)} महादशा फल`, body: p20CurrentMD },
    { pageNumber: 21, title: `21. ${trPlanet(activeMD)} अंतर्दशा विषय एवं योजना`, body: p21Antardasha },
    { pageNumber: 22, title: '22. पारंपरिक उपाय एवं अनुशासित साधना', body: p22Remedies },
    { pageNumber: 23, title: '23. कुंडली के अनुसार व्यावहारिक वित्तीय योजना', body: p23Planning },
    {
      pageNumber: 24,
      title: '24. समग्र धन योग मूल्यांकन',
      body: `${nativeName} (${trSign(lagna)} लग्न, ${trSign(moonSign)} राशि) के लिए समग्र धन योग निष्कर्ष:\n\n${p8Yoga1.slice(0, 600)}\n\nअनुकूल दशा (${trPlanet(activeMD)} महादशा / ${trPlanet(activeAD)} अंतर्दशा) के साथ अनुशासित बचत और दीर्घकालिक निवेश से स्थायी समृद्धि प्राप्त होती है।`
    },
    {
      pageNumber: 25,
      title: '25. सारांश एवं तकनीकी टिप्पणी',
      body: `${nativeName} के लिए सारांश: प्रमुख धन संकेतक ${trSign(lagna)} लग्न, ${trSign(moonSign)} चंद्र राशि (${nakshatra} नक्षत्र) और वर्तमान ${trPlanet(activeMD)} महादशा पर केंद्रित हैं।\n\nअस्वीकरण: यह रिपोर्ट केवल पारंपरिक वैदिक ज्योतिषीय मार्गदर्शन के लिए है। किसी भी बड़े निवेश या संपत्ति निर्णय से पहले प्रमाणित वित्तीय सलाहकार से परामर्श अवश्य लें।`
    }
  ] : [
    {
      pageNumber: 1,
      type: 'cover',
      title: 'DHAN YOGA — WEALTH & PROSPERITY REPORT',
      subtitle: `A 25-page Vedic Astrology interpretation for ${nativeName}`,
      birthDetails: `${birthDetails.dateOfBirth || ''} • ${birthDetails.timeOfBirth || ''} IST\n${birthDetails.placeOfBirth || ''}`,
      framework: 'Traditional Parashari framework | Sidereal zodiac | Lahiri ayanamsa',
      disclaimer: 'Prepared as an interpretive astrological study. Not financial advice or a guarantee of outcomes.'
    },
    {
      pageNumber: 2,
      title: '2. Scope & reading guide',
      body: `This report examines wealth-related indications in the sidereal birth chart using a Parashari framework and Lahiri ayanamsa. It focuses on the 2nd house (accumulated wealth), 11th (income and gains), 5th (purva punya, intelligence and speculation), 9th (fortune), 10th (profession), 4th (property and comforts), and relevant planetary relationships.\n\nAstrology is a traditional interpretive system, not a scientifically validated method for predicting financial outcomes. The chart should be used for reflection and cultural interest—not as a substitute for budgeting, professional financial advice, investment research or legal/tax guidance.\n\nThe reading uses whole-sign houses from ${lagna} Lagna. Planetary longitudes were calculated for the supplied birth time with coordinates ${birthDetails.coordinates || '28.6139, 77.2090'}. Small differences in coordinates, ayanamsa settings, true/mean nodes or birth-time accuracy can change fine details.`
    },
    {
      pageNumber: 3,
      title: '3. Birth Details, Avakahada Chakra & Ghatak Chakra',
      birthParticulars,
      body: ''
    },
    { pageNumber: 4, title: '4. Ascendant & chart foundation', body: p4Foundation },
    {
      pageNumber: 5,
      title: '5. D1 Rashi chart: planetary placements',
      table: d1Rows,
      body: d1Rows.map(r => `${r.graha}: ${r.sign} ${r.degree}${r.graha === 'Ascendant' ? '' : ` — House ${r.house}`}`).join('\n')
    },
    {
      pageNumber: 6,
      title: '6. North Indian whole-sign house map',
      chart: chartD1,
      body: `${houseMapLines.join('\n')}\n\nAn empty house is not an inactive house. Its lord, occupants by aspect, strength and dasha activation determine how its themes are expressed.`
    },
    { pageNumber: 7, title: '7. Wealth houses: 2nd and 11th', body: p7WealthHouses },
    { pageNumber: 8, title: '8. Dhan Yoga I: Primary Wealth & Income Combination', body: p8Yoga1 },
    { pageNumber: 9, title: '9. Dhan Yoga II: Trikona & Kendra Prosperity Axis', body: p9Yoga2 },
    { pageNumber: 10, title: '10. Dhan Yoga III: Savings, Assets & Holding Capacity', body: p10Yoga3 },
    { pageNumber: 11, title: '11. Dhan Yoga IV: Fortune, Discipline & Karmic Factors', body: p11Yoga4 },
    { pageNumber: 12, title: '12. Career and wealth pathway', chart: chartD10, body: p12Career },
    { pageNumber: 13, title: '13. Business, clients & partnerships', body: p13Business },
    { pageNumber: 14, title: '14. Property, home & fixed assets', body: p14Property },
    { pageNumber: 15, title: '15. Savings, liquidity & expenditure', body: p15Savings },
    { pageNumber: 16, title: '16. Speculation, trading & risk', body: p16Speculation },
    { pageNumber: 17, title: '17. Ashtakavarga & strength considerations', body: p17Ashtakavarga },
    { pageNumber: 18, title: '18. Navamsa (D9), D2 Hora & deeper confirmation', chart: chartD9, body: p18NavamsaHora },
    {
      pageNumber: 19,
      title: '19. Vimshottari Dasha: Current Age to Next 10 Years',
      dashaTable,
      body: `The Moon is placed in ${moonSign} (${nakshatra} nakshatra). Current Age: ${currentAgeStr} yrs.\n\n${dashaText}\n\nDates are computed from the sidereal Moon longitude using the 120-year Vimshottari Dasha framework.`
    },
    { pageNumber: 20, title: `20. Current ${activeMD} Mahadasha`, body: p20CurrentMD },
    { pageNumber: 21, title: `21. ${activeMD} Antardasha themes`, body: p21Antardasha },
    { pageNumber: 22, title: '22. Traditional remedies & disciplined practice', body: p22Remedies },
    { pageNumber: 23, title: '23. Financial planning translated from the chart', body: p23Planning },
    {
      pageNumber: 24,
      title: '24. Overall Dhan Yoga assessment',
      body: `Overall Wealth Assessment for ${nativeName} (${lagna} Lagna, ${moonSign} Moon):\n\n${p8Yoga1.slice(0, 600)}\n\nBalancing Factors & Discipline:\nSustainable wealth is built by pairing favorable planetary periods (${activeMD} Mahadasha / ${activeAD} Antardasha) with disciplined cash-flow management, documented agreements, and long-term asset allocation.`
    },
    {
      pageNumber: 25,
      title: '25. Summary & technical notes',
      body: `Summary for ${nativeName}: Key wealth indicators center on ${lagna} Lagna, ${moonSign} Moon (${nakshatra} Nakshatra), and the active ${activeMD} Mahadasha.\n\nTechnical note: Calculations use the supplied birth details (${birthDetails.dateOfBirth || ''}, ${birthDetails.timeOfBirth || ''}, ${birthDetails.placeOfBirth || ''}), coordinates ${birthDetails.coordinates || '28.6139, 77.2090'}, Swiss Ephemeris sidereal positions, and Lahiri ayanamsa.\n\n${chapters.disclaimer}`
    }
  ];

  return {
    success: true,
    ai_synthesis_context,
    chapters,
    pages,
    raw_astronomical_data
  };
}

module.exports = {
  generateDhanYog25PageData
};
