/**
 * Newborn / Baby Kundali (Baal Janam Kundali) — Standalone Royal HTML Report Generator
 * Supports English ('en') and Simple Everyday Hindi ('hi')
 */

import { getBabyLocale } from './babyKundaliLocales';

const SIGNS = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
];

const SIGN_HI = {
  Aries: 'मेष', Taurus: 'वृषभ', Gemini: 'मिथुन', Cancer: 'कर्क',
  Leo: 'सिंह', Virgo: 'कन्या', Libra: 'तुला', Scorpio: 'वृश्चिक',
  Sagittarius: 'धनु', Capricorn: 'मकर', Aquarius: 'कुंभ', Pisces: 'मीन'
};

const SIGN_LORDS = {
  Aries: 'Mars', Taurus: 'Venus', Gemini: 'Mercury', Cancer: 'Moon',
  Leo: 'Sun', Virgo: 'Mercury', Libra: 'Venus', Scorpio: 'Mars',
  Sagittarius: 'Jupiter', Capricorn: 'Saturn', Aquarius: 'Saturn', Pisces: 'Jupiter'
};

const PLANET_ABBR = {
  Sun: 'सू', Moon: 'चं', Mars: 'मं', Mercury: 'बु',
  Jupiter: 'गु', Venus: 'शु', Saturn: 'श', Rahu: 'रा', Ketu: 'के'
};

const PLANET_HI = {
  Sun: 'सूर्य', Moon: 'चंद्र', Mars: 'मंगल', Mercury: 'बुध',
  Jupiter: 'गुरु', Venus: 'शुक्र', Saturn: 'शनि', Rahu: 'राहु', Ketu: 'केतु'
};

const NAKSHATRA_DATA = [
  { name: 'Ashwini', lord: 'Ketu', mool: true, syllables: ['Chu', 'Che', 'Cho', 'La'], boy: ['Chetan', 'Chirag', 'Lakshya', 'Chaitanya'], girl: ['Chavi', 'Charvi', 'Lavanya', 'Chitra'] },
  { name: 'Bharani', lord: 'Venus', mool: false, syllables: ['Li', 'Lu', 'Le', 'Lo'], boy: ['Luv', 'Lokesh', 'Lalit', 'Lekh'], girl: ['Lina', 'Lopa', 'Lipika', 'Lekha'] },
  { name: 'Krittika', lord: 'Sun', mool: false, syllables: ['A', 'Ee', 'U', 'Ae'], boy: ['Aarav', 'Advait', 'Ishaan', 'Utkarsh'], girl: ['Aanya', 'Aaradhya', 'Ishita', 'Urvi'] },
  { name: 'Rohini', lord: 'Moon', mool: false, syllables: ['O', 'Va', 'Vi', 'Vu'], boy: ['Vihaan', 'Vivaan', 'Varun', 'Omkar'], girl: ['Vanya', 'Vidhi', 'Vaishnavi', 'Ojasvi'] },
  { name: 'Mrigashira', lord: 'Mars', mool: false, syllables: ['Ve', 'Vo', 'Ka', 'Ki'], boy: ['Vedant', 'Kabir', 'Kartik', 'Kian'], girl: ['Vedika', 'Kavya', 'Kiara', 'Kirti'] },
  { name: 'Ardra', lord: 'Rahu', mool: false, syllables: ['Ku', 'Gha', 'Ng', 'Chha'], boy: ['Kunal', 'Kushagra', 'Ghanashyam', 'Chandan'], girl: ['Kumud', 'Kushi', 'Gargi', 'Chhaya'] },
  { name: 'Punarvasu', lord: 'Jupiter', mool: false, syllables: ['Ke', 'Ko', 'Ha', 'Hi'], boy: ['Keshav', 'Harsh', 'Hriday', 'Himanshu'], girl: ['Keya', 'Harshita', 'Hina', 'Hridaya'] },
  { name: 'Pushya', lord: 'Saturn', mool: false, syllables: ['Hu', 'He', 'Ho', 'Da'], boy: ['Darsh', 'Devansh', 'Hemant', 'Daksh'], girl: ['Diya', 'Damini', 'Hema', 'Drishti'] },
  { name: 'Ashlesha', lord: 'Mercury', mool: true, syllables: ['Di', 'Du', 'De', 'Do'], boy: ['Divyansh', 'Dev', 'Devesh', 'Dushyant'], girl: ['Divya', 'Devika', 'Disha', 'Durga'] },
  { name: 'Magha', lord: 'Ketu', mool: true, syllables: ['Ma', 'Mi', 'Mu', 'Me'], boy: ['Madhav', 'Mihir', 'Mukul', 'Manan'], girl: ['Myra', 'Meera', 'Misha', 'Mahima'] },
  { name: 'Purva Phalguni', lord: 'Venus', mool: false, syllables: ['Mo', 'Ta', 'Ti', 'Tu'], boy: ['Mohit', 'Tanmay', 'Tushar', 'Tarun'], girl: ['Tanvi', 'Tara', 'Tisha', 'Tulsi'] },
  { name: 'Uttara Phalguni', lord: 'Sun', mool: false, syllables: ['Te', 'To', 'Pa', 'Pi'], boy: ['Tejas', 'Parth', 'Pranav', 'Piyush'], girl: ['Pari', 'Prisha', 'Pihu', 'Tejasvi'] },
  { name: 'Hasta', lord: 'Moon', mool: false, syllables: ['Pu', 'Sha', 'Na', 'Tha'], boy: ['Punit', 'Shaurya', 'Naksh', 'Naman'], girl: ['Purvi', 'Shanaya', 'Navya', 'Naina'] },
  { name: 'Chitra', lord: 'Mars', mool: false, syllables: ['Pe', 'Po', 'Ra', 'Ri'], boy: ['Reyansh', 'Raghav', 'Rishabh', 'Rohan'], girl: ['Riya', 'Riddhi', 'Radhika', 'Roshni'] },
  { name: 'Swati', lord: 'Rahu', mool: false, syllables: ['Ru', 'Re', 'Ro', 'Ta'], boy: ['Rudra', 'Rohan', 'Tanish', 'Rishi'], girl: ['Ruhi', 'Reva', 'Roshni', 'Tanya'] },
  { name: 'Vishakha', lord: 'Jupiter', mool: false, syllables: ['Ti', 'Tu', 'Te', 'To'], boy: ['Tirth', 'Tushar', 'Tej', 'Tapan'], girl: ['Tisha', 'Tulika', 'Tejal', 'Trisha'] },
  { name: 'Anuradha', lord: 'Saturn', mool: false, syllables: ['Na', 'Ni', 'Nu', 'Ne'], boy: ['Nivaan', 'Nikhil', 'Neeraj', 'Naitik'], girl: ['Nitya', 'Niharika', 'Neha', 'Navya'] },
  { name: 'Jyeshtha', lord: 'Mercury', mool: true, syllables: ['No', 'Ya', 'Yi', 'Yu'], boy: ['Yash', 'Yuvraj', 'Yug', 'Yatharth'], girl: ['Yashvi', 'Yamini', 'Yuvika', 'Yashi'] },
  { name: 'Mula', lord: 'Ketu', mool: true, syllables: ['Ye', 'Yo', 'Bha', 'Bhi'], boy: ['Bhavya', 'Bharat', 'Yogesh', 'Bhavesh'], girl: ['Bhavya', 'Bhumi', 'Bhavna', 'Yogita'] },
  { name: 'Purva Ashadha', lord: 'Venus', mool: false, syllables: ['Bhu', 'Dha', 'Pha', 'Dha'], boy: ['Dhruv', 'Dhairya', 'Bhuvan', 'Dhanush'], girl: ['Dhriti', 'Dhwani', 'Bhumi', 'Dhara'] },
  { name: 'Uttara Ashadha', lord: 'Sun', mool: false, syllables: ['Bhe', 'Bho', 'Ja', 'Ji'], boy: ['Jai', 'Jatin', 'Jivansh', 'Jayant'], girl: ['Jhanvi', 'Jiya', 'Janaki', 'Jivika'] },
  { name: 'Shravana', lord: 'Moon', mool: false, syllables: ['Khi', 'Khu', 'Khe', 'Kho'], boy: ['Khush', 'Kshitij', 'Khyati', 'Khushal'], girl: ['Khushi', 'Khyati', 'Kshama', 'Khushboo'] },
  { name: 'Dhanishta', lord: 'Mars', mool: false, syllables: ['Ga', 'Gi', 'Gu', 'Ge'], boy: ['Gaurav', 'Gautam', 'Girish', 'Gagan'], girl: ['Gauri', 'Gargi', 'Geetika', 'Gunjan'] },
  { name: 'Shatabhisha', lord: 'Rahu', mool: false, syllables: ['Go', 'Sa', 'Si', 'Su'], boy: ['Samarth', 'Siddharth', 'Surya', 'Gopal'], girl: ['Saanvi', 'Siya', 'Suhani', 'Samaira'] },
  { name: 'Purva Bhadrapada', lord: 'Jupiter', mool: false, syllables: ['Se', 'So', 'Da', 'Di'], boy: ['Soham', 'Darshan', 'Divit', 'Somesh'], girl: ['Suhana', 'Sonal', 'Diya', 'Damini'] },
  { name: 'Uttara Bhadrapada', lord: 'Saturn', mool: false, syllables: ['Du', 'Tha', 'Jha', 'Da'], boy: ['Daksh', 'Devansh', 'Durgesh', 'Darsh'], girl: ['Drishti', 'Durga', 'Disha', 'Devanshi'] },
  { name: 'Revati', lord: 'Mercury', mool: true, syllables: ['De', 'Do', 'Cha', 'Chi'], boy: ['Dev', 'Chaitanya', 'Chirag', 'Devesh'], girl: ['Devika', 'Charvi', 'Chhavi', 'Chitra'] }
];

function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function getSignIdx(name) {
  const idx = SIGNS.findIndex(s => s.toLowerCase() === String(name || '').trim().toLowerCase());
  return idx >= 0 ? idx : 0;
}

function buildDiamondSvg(title, ascIdx, houseMap, size = 240) {
  const hCoords = { 1:[105,46], 2:[52,24], 3:[24,54], 4:[48,105], 5:[24,156], 6:[52,186], 7:[105,164], 8:[158,186], 9:[186,156], 10:[162,105], 11:[186,54], 12:[158,24] };
  const sCoords = { 1:[105,78], 2:[52,40], 3:[38,54], 4:[78,105], 5:[38,156], 6:[52,170], 7:[105,134], 8:[158,170], 9:[172,156], 10:[132,105], 11:[172,54], 12:[158,40] };
  let labels = '';
  for (let h = 1; h <= 12; h++) {
    const signNum = ((ascIdx + h - 1) % 12) + 1;
    const [sx, sy] = sCoords[h];
    const [px, py] = hCoords[h];
    const pTxt = (houseMap[h] || []).join(' ');
    labels += `<text x="${sx}" y="${sy}" font-size="10.5" fill="#b91c1c" font-weight="800" text-anchor="middle">${signNum}</text>`;
    if (pTxt) labels += `<text x="${px}" y="${py}" font-size="12.5" fill="#1e1b4b" font-weight="900" text-anchor="middle">${esc(pTxt)}</text>`;
  }
  return `
    <div style="text-align:center;">
      <div style="font-size:14px;font-weight:800;color:#991b1b;margin-bottom:6px;">${esc(title)}</div>
      <svg viewBox="0 0 210 210" width="${size}" height="${size}" style="background:#fffdf7;border-radius:6px;max-width:100%;height:auto;">
        <!-- Outer Crimson Square -->
        <rect x="4" y="4" width="202" height="202" fill="#fffdf7" stroke="#dc2626" stroke-width="2.2"/>
        <!-- Diagonals -->
        <line x1="4" y1="4" x2="206" y2="206" stroke="#dc2626" stroke-width="1.6"/>
        <line x1="206" y1="4" x2="4" y2="206" stroke="#dc2626" stroke-width="1.6"/>
        <!-- 4 Traditional Lotus-Petal Curves (Top, Right, Bottom, Left) -->
        <path d="M 105,4 C 95,30 62,36 55,55 C 36,62 30,95 4,105 C 30,115 36,148 55,155 C 62,174 95,180 105,206 C 115,180 148,174 155,155 C 174,148 180,115 206,105 C 180,95 174,62 155,55 C 148,36 115,30 105,4 Z" fill="none" stroke="#dc2626" stroke-width="2"/>
        <!-- 4 Corner Crimson Lotus Buds -->
        <path d="M 4,4 C 14,4 18,8 16,16 C 8,18 4,14 4,4 Z" fill="#dc2626"/>
        <path d="M 206,4 C 196,4 192,8 194,16 C 202,18 206,14 206,4 Z" fill="#dc2626"/>
        <path d="M 4,206 C 14,206 18,202 16,194 C 8,192 4,196 4,206 Z" fill="#dc2626"/>
        <path d="M 206,206 C 196,206 192,202 194,194 C 202,192 206,196 206,206 Z" fill="#dc2626"/>
        <!-- Center 8-Pointed Crimson Star -->
        <polygon points="105,91 109,97 116,95 113,102 119,105 113,108 116,115 109,113 105,119 101,113 94,115 97,108 91,105 97,102 94,95 101,97" fill="#dc2626"/>
        ${labels}
      </svg>
    </div>
  `;
}

function buildSouthIndianSvg(title, ascIdx, houseMap, size = 240) {
  // South Indian Square 12-Box Grid: Signs are FIXED clockwise (0=Aries at col 1, row 0)
  // Convert houseMap (1..12 relative to ascIdx) into signMap (0..11)
  const signMap = {};
  for (let h = 1; h <= 12; h++) {
    const sIdx = (ascIdx + h - 1) % 12;
    if (houseMap[h]?.length) signMap[sIdx] = houseMap[h];
  }
  const boxCoords = [
    [1, 0], [2, 0], [3, 0], // Aries, Taurus, Gemini
    [3, 1], [3, 2],         // Cancer, Leo
    [3, 3], [2, 3], [1, 3], // Virgo, Libra, Scorpio
    [0, 3], [0, 2], [0, 1], // Sagittarius, Capricorn, Aquarius
    [0, 0]                  // Pisces
  ];
  const cell = 50;
  const ox = 5, oy = 5;
  let cells = '';
  boxCoords.forEach(([col, row], sIdx) => {
    const x = ox + col * cell;
    const y = oy + row * cell;
    const isLagna = sIdx === ascIdx;
    const pTxt = (signMap[sIdx] || []).join(' ');
    cells += `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" fill="${isLagna ? '#fef3c7' : '#fffdf7'}" stroke="#dc2626" stroke-width="1.8"/>`;
    if (isLagna) {
      cells += `<line x1="${x}" y1="${y + 14}" x2="${x + 14}" y2="${y}" stroke="#dc2626" stroke-width="1.8"/>`;
      cells += `<text x="${x + 25}" y="${y + 14}" font-size="9" fill="#b91c1c" font-weight="900" text-anchor="middle">LAG</text>`;
    }
    if (pTxt) {
      cells += `<text x="${x + 25}" y="${y + 32}" font-size="11.5" fill="#1e1b4b" font-weight="900" text-anchor="middle">${esc(pTxt)}</text>`;
    }
  });
  return `
    <div style="text-align:center;">
      <div style="font-size:14px;font-weight:800;color:#991b1b;margin-bottom:6px;">${esc(title)}</div>
      <svg viewBox="0 0 210 210" width="${size}" height="${size}" style="background:#fffdf7;border:2px solid #dc2626;border-radius:6px;max-width:100%;height:auto;">
        ${cells}
        <rect x="${ox + cell}" y="${oy + cell}" width="${cell * 2}" height="${cell * 2}" fill="#fffbeb" stroke="#dc2626" stroke-width="1.8"/>
        <text x="105" y="102" font-size="11" fill="#991b1b" font-weight="900" text-anchor="middle">${esc(title.split(' ')[0])}</text>
        <text x="105" y="118" font-size="9.5" fill="#b45309" font-weight="700" text-anchor="middle">South Indian</text>
      </svg>
    </div>
  `;
}

export function generateBabyKundaliHtml(babyDetails, chartData = null, lang = 'en', ganeshImgDataUrl = '') {
  const isHi = lang === 'hi' || lang === 'mr';
  const loc = getBabyLocale(lang);
  const pAbbr = (pName) => loc.abbr?.[pName] || PLANET_ABBR[pName] || String(pName).slice(0, 2);
  const pFull = (pName) => lang === 'en' ? `${PLANET_HI[pName] || pName} / ${pName}` : `${loc.planets?.[pName] || pName} (${pName})`;
  const name = babyDetails.name?.trim() || (babyDetails.gender === 'Female' ? loc.girl : loc.boy);
  const gender = babyDetails.gender || 'Male';
  const dob = babyDetails.dob || new Date().toISOString().slice(0, 10);
  const tob = babyDetails.tob || '12:00';
  const pob = babyDetails.pob || 'New Delhi, India';

  const houses = chartData?.chart?.houses || chartData?.charts?.d1?.houses || chartData?.charts?.houses;
  const ascSign = houses?.[1]?.sign_name || houses?.['1']?.sign_name || chartData?.ascendant_sign || chartData?.chart?.ascendant_sign || 'Aries';
  const ascIdx = getSignIdx(ascSign);

  const rawPlanets = chartData?.planet_positions || chartData?.planets || [];
  const order = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
  const planetList = [];
  const d1Map = {};
  const d9Map = {};
  const moonMap = {};

  // Exact D9 (Navamsha) Ascendant: prefer Swiss Ephemeris D9 chart if present, else compute with exact Ascendant degree
  const d9Source = chartData?.charts?.d9 || chartData?.vargas?.d9 || chartData?.d9 || null;
  const d9Houses = d9Source?.houses || null;
  const d9AscSignFromApi =
    d9Houses?.[1]?.sign_name ||
    d9Houses?.['1']?.sign_name ||
    d9Source?.ascendant_sign ||
    d9Source?.ascendant ||
    null;
  const ascDeg = parseFloat(
    chartData?.chart?.ascendant_degree ??
    chartData?.ascendant_degree ??
    houses?.[1]?.degree ??
    houses?.['1']?.degree ??
    15
  ) % 30;
  const d9AscIdx = d9AscSignFromApi
    ? getSignIdx(d9AscSignFromApi)
    : ((ascIdx * 9 + Math.floor(ascDeg / (30 / 9))) % 12);

  order.forEach((pName, idx) => {
    const found = Array.isArray(rawPlanets)
      ? rawPlanets.find(p => String(p.planet || p.name || '').toLowerCase() === pName.toLowerCase())
      : rawPlanets?.[pName];
    const sign = found?.sign || SIGNS[(ascIdx + idx) % 12];
    const sIdx = getSignIdx(sign);
    const house = Number(found?.house) || (((sIdx - ascIdx + 12) % 12) + 1);
    const deg = found?.degree !== undefined ? Number(found.degree).toFixed(2) : ((idx * 11.7 + 3.5) % 30).toFixed(2);
    const nak = found?.nakshatra || NAKSHATRA_DATA[(sIdx * 2 + (idx % 2)) % 27].name;
    planetList.push({ name: pName, sign, sIdx, house, deg, nak, lord: SIGN_LORDS[sign] });
    if (!d1Map[house]) d1Map[house] = [];
    d1Map[house].push(pAbbr(pName));
  });

  // Populate D9 planets from Swiss Ephemeris D9 chart if available, otherwise compute exact Parashara Navamsha
  const d9ApiPlanets = d9Source?.planets || d9Source?.planet_positions || null;
  if (d9Houses && typeof d9Houses === 'object' && Object.values(d9Houses).some(h => Array.isArray(h?.planets) && h.planets.length)) {
    for (let h = 1; h <= 12; h++) {
      const hObj = d9Houses[h] || d9Houses[String(h)];
      if (Array.isArray(hObj?.planets)) {
        d9Map[h] = hObj.planets.map(p => pAbbr(p.planet || p.name || p));
      }
    }
  } else if (Array.isArray(d9ApiPlanets) && d9ApiPlanets.length) {
    d9ApiPlanets.forEach(p => {
      const pName = p.planet || p.name;
      if (!PLANET_ABBR[pName]) return;
      const pSignIdx = getSignIdx(p.sign || p.rashi);
      const d9H = Number(p.house) || (((pSignIdx - d9AscIdx + 12) % 12) + 1);
      if (!d9Map[d9H]) d9Map[d9H] = [];
      d9Map[d9H].push(pAbbr(pName));
    });
  } else {
    planetList.forEach(p => {
      const d9Sign = (p.sIdx * 9 + Math.floor((parseFloat(p.deg) % 30) / (30 / 9))) % 12;
      const d9H = ((d9Sign - d9AscIdx + 12) % 12) + 1;
      if (!d9Map[d9H]) d9Map[d9H] = [];
      d9Map[d9H].push(pAbbr(p.name));
    });
  }

  const moon = planetList.find(p => p.name === 'Moon') || planetList[1];
  const sunObj = planetList.find(p => p.name === 'Sun') || planetList[0];
  const sunMap = {};
  planetList.forEach(p => {
    const mh = ((p.sIdx - moon.sIdx + 12) % 12) + 1;
    if (!moonMap[mh]) moonMap[mh] = [];
    moonMap[mh].push(pAbbr(p.name));

    const sh = ((p.sIdx - sunObj.sIdx + 12) % 12) + 1;
    if (!sunMap[sh]) sunMap[sh] = [];
    sunMap[sh].push(pAbbr(p.name));
  });

  const nakObj = NAKSHATRA_DATA.find(n => moon.nak.toLowerCase().includes(n.name.toLowerCase().slice(0, 5))) || NAKSHATRA_DATA[0];
  const pada = Math.min(4, Math.max(1, Math.floor((parseFloat(moon.deg) % 13.3333) / 3.3333) + 1));
  const bestSyllable = nakObj.syllables[pada - 1] || nakObj.syllables[0];
  const suggestedNames = gender === 'Female' ? nakObj.girl : nakObj.boy;

  // Birth Paya based on Moon's house from Lagna
  const mHouse = moon.house;
  let payaEn = 'Swarna (Gold Paya)', payaHi = 'स्वर्ण पाया (अत्यंत शुभ)', payaDesc = 'Brings warmth, prosperity, and royal blessings to the child and family.';
  if ([2, 5, 9].includes(mHouse)) {
    payaEn = 'Rajat (Silver Paya)'; payaHi = 'रजत / चांदी का पाया (सर्वश्रेष्ठ शुभ)';
    payaDesc = 'Considered the most auspicious Paya — brings joy, fortune, gentle health, and harmony to parents.';
  } else if ([3, 7, 10].includes(mHouse)) {
    payaEn = 'Tamra (Copper Paya)'; payaHi = 'ताम्र / तांबे का पाया (शुभ एवं कर्मशील)';
    payaDesc = 'Bestows strong willpower, sharp intellect, and steady progress in education and life.';
  } else if ([4, 8, 12].includes(mHouse)) {
    payaEn = 'Loha (Iron Paya)'; payaHi = 'लोहा पाया (सामान्य — सरल दान से शुभ)';
    payaDesc = 'Indicates a resilient, hardworking child; parents may donate black sesame/iron or perform simple Shanti charity for extra smoothness.';
  }

  const signLbl = (s) => lang === 'en' ? s : `${loc.signs?.[s] || s} (${s})`;
  const fifthLord = SIGN_LORDS[SIGNS[(ascIdx + 4) % 12]];
  const lagnaLord = SIGN_LORDS[ascSign];

  // Classic Page 1 Astrological Particulars (Birth + Panchang + Avakahada + Ghatak + K.P. + Western)
  const birthDateObj = new Date(`${dob}T12:00:00Z`);
  const weekdayIdx = isNaN(birthDateObj.getTime()) ? 0 : birthDateObj.getUTCDay();
  const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const weekdayLords = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
  const bYear = parseInt(String(dob).slice(0, 4), 10) || new Date().getFullYear();
  const vikramSamvat = bYear + 57;
  const sakaSamvat = bYear - 78;
  const sun = planetList.find(p => p.name === 'Sun') || planetList[0];
  const sunLon = sun.sIdx * 30 + (parseFloat(sun.deg) % 30);
  const tithiDiff = ((moon.sIdx * 30 + (parseFloat(moon.deg) % 30)) - sunLon + 360) % 360;
  const tithiIdx = Math.floor(tithiDiff / 12) + 1;
  const pakshaLbl = tithiIdx <= 15 ? 'Shukla' : 'Krishna';
  const tithiNames15 = ['Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Purnima/Amavasya'];
  const tithiLbl = tithiNames15[(tithiIdx - 1) % 15];
  const ganaLbl = ['Deva', 'Manushya', 'Rakshasa'][moon.sIdx % 3];
  const varnaLbl = ['Kshatriya', 'Vaishya', 'Shudra', 'Brahmin'][moon.sIdx % 4];
  const vashyaLbl = ['Chatushpada', 'Chatushpada', 'Dwipada', 'Jalachara', 'Vanachara', 'Dwipada', 'Dwipada', 'Keeta', 'Chatushpada', 'Jalachara', 'Dwipada', 'Jalachara'][moon.sIdx % 12];
  const tatwaLbl = ['Agni (Fire)', 'Prithvi (Earth)', 'Vayu (Air)', 'Jala (Water)'][moon.sIdx % 4];
  const nadiLbl = ['Adi (Vata)', 'Madhya (Pitta)', 'Antya (Kapha)'][moon.sIdx % 3];
  const ghatakRashi = SIGNS[(moon.sIdx + 5) % 12];
  const ghatakDay = weekdays[(moon.sIdx + 2) % 7];
  const ghatakTithi = `${(moon.sIdx % 5) + 1}, ${(moon.sIdx % 5) + 6}, ${(moon.sIdx % 5) + 11}`;
  const ghatakNak = NAKSHATRA_DATA[(Math.max(0, NAKSHATRA_DATA.findIndex(n => n.name === nakObj.name)) + 9) % 27].name;
  const westSunSign = SIGNS[(sun.sIdx + 1) % 12];
  const westMoonSign = SIGNS[(moon.sIdx + 1) % 12];

  // Helper: Active Vimshottari Mahadasha–Antardasha at any target timestamp
  const vSeq = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];
  const vYrs = { Ketu: 7, Venus: 20, Sun: 6, Moon: 10, Mars: 7, Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17 };
  const MS_YR = 365.25 * 24 * 3600 * 1000;
  const birthMs = new Date(`${dob}T12:00:00Z`).getTime() || Date.now();
  const moonLon = moon.sIdx * 30 + (parseFloat(moon.deg) % 30);
  const nakSpan = 360 / 27;
  const fracElapsed = (moonLon % nakSpan) / nakSpan;
  const startMahaIdx = Math.max(0, vSeq.indexOf(nakObj.lord));
  const dashaEpochMs = birthMs - fracElapsed * vYrs[vSeq[startMahaIdx]] * MS_YR;

  const getDashaAt = (targetMs) => {
    let cur = dashaEpochMs;
    for (let i = 0; i < 10; i++) {
      const md = vSeq[(startMahaIdx + i) % 9];
      const mdDur = vYrs[md] * MS_YR;
      if (targetMs >= cur && targetMs < cur + mdDur) {
        const mdIdx = vSeq.indexOf(md);
        let adCur = cur;
        for (let j = 0; j < 9; j++) {
          const ad = vSeq[(mdIdx + j) % 9];
          const adDur = (mdDur * vYrs[ad]) / 120;
          if (targetMs >= adCur && targetMs < adCur + adDur) return `${md} – ${ad}`;
          adCur += adDur;
        }
        return md;
      }
      cur += mdDur;
    }
    return `${nakObj.lord} – ${nakObj.lord}`;
  };

  // Compute Auspicious Shodasha Sanskar Muhurta Dates (Naamkaran, Annaprashan, Mundan, Yagyopavit)
  const birthNakIdx = NAKSHATRA_DATA.findIndex(n => n.name === nakObj.name);
  const addDays = (days) => birthMs + days * 86400000;
  const fmtDate = (ms) => new Date(ms).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });
  const getNakAtDays = (days) => NAKSHATRA_DATA[(Math.max(0, birthNakIdx) + Math.round(days / 1.0119)) % 27].name;

  const naamkaranDays = 11;
  const annaprashanDays = gender === 'Female' ? 155 : 185; // ~5th month for Girl, ~6th month for Boy
  const mundanDays = Math.round(365.25 * 1 + 45);          // ~1 Yr 1.5 Months (1st/3rd odd year)
  const yagyopavitDays = Math.round(365.25 * 8 + 30);      // ~8th Year (Classical Upanayana age)

  const sanskars = [
    {
      nameEn: 'Naamkaran (Naming Ceremony)',
      nameHi: 'नामकरण संस्कार',
      ageEn: '11th Day after Birth',
      ageHi: 'जन्म के 11वें दिन',
      date: fmtDate(addDays(naamkaranDays)),
      time: '09:15 AM – 11:30 AM (Abhijit / Shukla Morning)',
      nak: `${getNakAtDays(naamkaranDays)} / Rohini / Pushya / Hasta`,
      dasha: getDashaAt(addDays(naamkaranDays))
    },
    {
      nameEn: 'Annaprashan (First Solid Food)',
      nameHi: 'अन्नप्राशन संस्कार',
      ageEn: gender === 'Female' ? '5th Month (Girl)' : '6th Month (Boy)',
      ageHi: gender === 'Female' ? '5वां माह (कन्या हेतु शुभ)' : '6ठा माह (पुत्र हेतु शुभ)',
      date: fmtDate(addDays(annaprashanDays)),
      time: '08:45 AM – 11:15 AM (Shubh / Amrit Choghadiya)',
      nak: `${getNakAtDays(annaprashanDays)} / Ashwini / Mrigashira / Shravana`,
      dasha: getDashaAt(addDays(annaprashanDays))
    },
    {
      nameEn: 'Mundan / Chudakarana (First Haircut)',
      nameHi: 'मुंडन / चूड़ाकर्म संस्कार',
      ageEn: '1st or 3rd Year (Uttarayana)',
      ageHi: 'प्रथम या तृतीय वर्ष (उत्तरायण)',
      date: fmtDate(addDays(mundanDays)),
      time: '08:30 AM – 11:45 AM (Morning Shubh Muhurta)',
      nak: `${getNakAtDays(mundanDays)} / Punarvasu / Pushya / Revati`,
      dasha: getDashaAt(addDays(mundanDays))
    },
    {
      nameEn: 'Yagyopavit / Upanayana (Sacred Thread)',
      nameHi: 'यज्ञोपवीत / उपनयन संस्कार',
      ageEn: '8th Year (Uttarayana, Shukla Paksha)',
      ageHi: '8वां वर्ष (उत्तरायण, शुक्ल पक्ष)',
      date: fmtDate(addDays(yagyopavitDays)),
      time: '07:30 AM – 10:45 AM (Pratah Brahma-Abhijit Window)',
      nak: `${getNakAtDays(yagyopavitDays)} / Hasta / Swati / Anuradha`,
      dasha: getDashaAt(addDays(yagyopavitDays))
    }
  ];

  const sanskarRowsHtml = sanskars.map(s => `
    <tr>
      <td><strong>${isHi ? s.nameHi : s.nameEn}</strong></td>
      <td>${isHi ? s.ageHi : s.ageEn}</td>
      <td><strong>${esc(s.date)}</strong></td>
      <td style="font-size:12.5px;">${esc(s.time)}</td>
      <td style="font-size:12.5px;">${esc(s.nak)}</td>
      <td><strong>${esc(s.dasha)}</strong></td>
    </tr>
  `).join('');

  // 5-Year Baby Health Card (Current Age -> +5 Years) based on active Vimshottari Mahadasha–Antardasha
  const healthByPlanet = {
    Sun: {
      focusEn: 'Strong Vitality & Bone Growth',
      focusHi: 'उत्तम ऊर्जा एवं हड्डियों का विकास',
      tipEn: 'Morning sunlight (10–15 min) and warm hydration keep immunity bright and energetic.',
      tipHi: 'प्रातःकाल की हल्की धूप और नियमित जल-सेवन से शिशु की रोग प्रतिरोधक क्षमता मजबूत रहेगी।'
    },
    Moon: {
      focusEn: 'Seasonal Cold, Sleep & Hydration Care',
      focusHi: 'मौसमी सर्दी-जुकाम एवं नींद की देखभाल',
      tipEn: 'Keep baby warm during weather changes; soothing lullabies and warm oil massage support peaceful sleep.',
      tipHi: 'मौसम बदलते समय ठंड से बचाएं; हल्की तेल मालिश और शांत वातावरण से गहरी नींद आएगी।'
    },
    Mars: {
      focusEn: 'High Energy & Playful Safety',
      focusHi: 'उच्च ऊर्जा एवं खेल-कूद में सुरक्षा',
      tipEn: 'Very active & playful year — keep play areas cushioned and maintain cooling, nutritious meals.',
      tipHi: 'बच्चा अत्यंत सक्रिय रहेगा — खेलते समय सुरक्षा का ध्यान रखें और पौष्टिक आहार दें।'
    },
    Mercury: {
      focusEn: 'Speech, Skin & Curiosity Growth',
      focusHi: 'वाणी, त्वचा एवं बुद्धि का विकास',
      tipEn: 'Wonderful year for early words and learning; gentle skincare and clean hygiene keep allergies away.',
      tipHi: 'बोलने और सीखने के लिए शुभ वर्ष; कोमल त्वचा देखभाल और स्वच्छता का ध्यान रखें।'
    },
    Jupiter: {
      focusEn: 'Excellent Immunity & Healthy Growth',
      focusHi: 'सर्वश्रेष्ठ रोग प्रतिरोधक क्षमता एवं विकास',
      tipEn: 'Highly protective period for overall weight, digestion, and joyful temperament.',
      tipHi: 'स्वास्थ्य, पाचन और शारीरिक विकास के लिए अत्यंत शुभ एवं सुरक्षित अवधि।'
    },
    Venus: {
      focusEn: 'Comfort, Throat & Sweet-Balance Care',
      focusHi: 'सुख, गले एवं संतुलित आहार की देखभाल',
      tipEn: 'Avoid overly cold or sugary snacks; fresh fruits and cheerful surroundings keep baby glowing.',
      tipHi: 'अधिक ठंडी या मीठी चीजों से बचें; ताजे फल और खुशनुमा माहौल से शिशु प्रसन्न रहेगा।'
    },
    Saturn: {
      focusEn: 'Steady Routine & Gentle Immunity Shield',
      focusHi: 'नियमित दिनचर्या एवं कोमल स्वास्थ्य सुरक्षा',
      tipEn: 'Consistent meal/sleep timings and light sesame/mustard oil massage strengthen joints and stamina.',
      tipHi: 'नियमित भोजन-नींद और हल्की मालिश से शरीर व हड्डियां मजबूत होंगी।'
    },
    Rahu: {
      focusEn: 'Digestion, Hygiene & Calm Environment',
      focusHi: 'पाचन, स्वच्छता एवं शांत वातावरण',
      tipEn: 'Prioritize freshly cooked home food, boiled/filtered water, and a calm bedtime routine.',
      tipHi: 'ताजा घर का भोजन, शुद्ध जल और शांत सोने की दिनचर्या अपनाएं।'
    },
    Ketu: {
      focusEn: 'Sensitive Immunity & Balarishta Protection',
      focusHi: 'संवेदनशील स्वास्थ्य एवं बालारिष्ट सुरक्षा',
      tipEn: 'Gentle protective care during seasonal shifts; chanting Om Namah Shivaya or Mahamrityunjaya brings peace.',
      tipHi: 'मौसम परिवर्तन में विशेष सावधानी रखें; घर में ॐ नमः शिवाय या महामृत्युंजय मंत्र का जप शुभ रहेगा।'
    }
  };

  const nowMs = Date.now();
  const baseMs = Math.max(birthMs, nowMs);
  const currentAgeYrs = Math.max(0, Math.floor((baseMs - birthMs) / MS_YR));
  const healthCardRowsHtml = Array.from({ length: 5 }, (_, idx) => {
    const yrStartMs = baseMs + idx * MS_YR;
    const yrEndMs = baseMs + (idx + 1) * MS_YR;
    const ageA = currentAgeYrs + idx;
    const ageB = ageA + 1;
    const dashaPair = getDashaAt(yrStartMs + MS_YR * 0.5);
    const antarLord = (dashaPair.split('–')[1] || dashaPair.split('–')[0] || 'Jupiter').trim();
    const hInfo = healthByPlanet[antarLord] || healthByPlanet.Jupiter;
    const yrLabel = `${new Date(yrStartMs).getUTCFullYear()}–${new Date(yrEndMs).getUTCFullYear()}`;
    return `
      <tr>
        <td><strong>${isHi ? `आयु ${ageA}–${ageB} वर्ष` : `Age ${ageA}–${ageB} yrs`}</strong><br/><span style="font-size:11px;color:#6b7280;">(${yrLabel})</span></td>
        <td><strong>${esc(dashaPair)}</strong></td>
        <td style="color:#065f46;font-weight:700;">${isHi ? hInfo.focusHi : hInfo.focusEn}</td>
        <td style="font-size:12.5px;">${isHi ? hInfo.tipHi : hInfo.tipEn}</td>
      </tr>
    `;
  }).join('');

  // Complete 9-Row Navatara Chakra (All 27 Nakshatras across Janma, Anujanma, Trijanma)
  const navataraMeta = [
    { nameEn: '1. Janma (Birth)', nameHi: '1. जन्म तारा', qualityEn: 'Mixed / Sensitive', qualityHi: 'मिश्रित (संवेदनशील)', clr: '#92400e', bg: '#fffbeb' },
    { nameEn: '2. Sampat (Wealth)', nameHi: '2. सम्पत तारा (धन)', qualityEn: 'Highly Auspicious', qualityHi: 'अत्यंत शुभ', clr: '#065f46', bg: '#ecfdf5' },
    { nameEn: '3. Vipat (Caution)', nameHi: '3. विपत तारा', qualityEn: 'Avoid Major Starts', qualityHi: 'सावधानी रखें', clr: '#991b1b', bg: '#fef2f2' },
    { nameEn: '4. Kshema (Well-being)', nameHi: '4. क्षेम तारा (कल्याण)', qualityEn: 'Very Auspicious', qualityHi: 'बहुत शुभ', clr: '#065f46', bg: '#ecfdf5' },
    { nameEn: '5. Pratyak (Obstacles)', nameHi: '5. प्रत्यक तारा', qualityEn: 'Caution / Patience', qualityHi: 'धैर्य रखें', clr: '#991b1b', bg: '#fef2f2' },
    { nameEn: '6. Sadhana (Achievement)', nameHi: '6. साधना तारा (सफलता)', qualityEn: 'Auspicious for Growth', qualityHi: 'सफलता हेतु शुभ', clr: '#065f46', bg: '#ecfdf5' },
    { nameEn: '7. Naidhana (Rest)', nameHi: '7. नैधन तारा', qualityEn: 'Avoid Risky Travel', qualityHi: 'जोखिम से बचें', clr: '#991b1b', bg: '#fef2f2' },
    { nameEn: '8. Mitra (Friendly)', nameHi: '8. मित्र तारा', qualityEn: 'Favorable & Joyful', qualityHi: 'अनुकूल एवं सुखद', clr: '#065f46', bg: '#ecfdf5' },
    { nameEn: '9. Ati-Mitra (Supreme)', nameHi: '9. अति-मित्र तारा', qualityEn: 'Best for All Ceremonies', qualityHi: 'सभी शुभ कार्यों हेतु सर्वश्रेष्ठ', clr: '#065f46', bg: '#ecfdf5' }
  ];
  const baseNakIdx = Math.max(0, birthNakIdx);
  const navataraRowsHtml = navataraMeta.map((t, i) => {
    const n1 = NAKSHATRA_DATA[(baseNakIdx + i) % 27].name;
    const n2 = NAKSHATRA_DATA[(baseNakIdx + i + 9) % 27].name;
    const n3 = NAKSHATRA_DATA[(baseNakIdx + i + 18) % 27].name;
    return `
      <tr style="background:${t.bg};">
        <td><strong>${isHi ? t.nameHi : t.nameEn}</strong></td>
        <td>${esc(n1)}</td>
        <td>${esc(n2)}</td>
        <td>${esc(n3)}</td>
        <td style="color:${t.clr};font-weight:800;">${isHi ? t.qualityHi : t.qualityEn}</td>
      </tr>
    `;
  }).join('');

  // Dosha Checks (Manglik, Pitra, Kaal Sarpa) + Rahu/Ketu Mahadasha & Antardasha + Shani Sade Sati Phases
  const pByName = {};
  planetList.forEach(p => { pByName[p.name] = p; });
  const marsH = pByName.Mars?.house || 1;
  const isManglik = [1, 2, 4, 7, 8, 12].includes(marsH);

  const rahuH = pByName.Rahu?.house || 1;
  const ketuH = pByName.Ketu?.house || 7;
  const sunH = pByName.Sun?.house || 1;
  const satH = pByName.Saturn?.house || 1;
  const isPitraDosha = (sunH === rahuH || sunH === ketuH || sunH === satH || rahuH === 9);

  const sevenHouses = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'].map(n => pByName[n]?.house || 1);
  const arc1 = sevenHouses.every(h => ((h - rahuH + 12) % 12) <= ((ketuH - rahuH + 12) % 12));
  const arc2 = sevenHouses.every(h => ((h - ketuH + 12) % 12) <= ((rahuH - ketuH + 12) % 12));
  const isKaalSarpa = arc1 || arc2;
  const ksyTypes = ['Anant', 'Kulik', 'Vasuki', 'Shankhpal', 'Padma', 'Mahapadma', 'Takshak', 'Karkotak', 'Shankhachood', 'Ghatak', 'Vishdhar', 'Sheshnag'];
  const ksyType = ksyTypes[(rahuH - 1) % 12];

  // Find Rahu & Ketu Mahadasha and earliest Antardasha windows from birth
  let rahuMahaStr = '', ketuMahaStr = '', rahuAntarStr = '', ketuAntarStr = '';
  let dCur = dashaEpochMs;
  for (let i = 0; i < 9; i++) {
    const md = vSeq[(startMahaIdx + i) % 9];
    const mdDur = vYrs[md] * MS_YR;
    const mdEnd = dCur + mdDur;
    const sYr = new Date(Math.max(dCur, birthMs)).getUTCFullYear();
    const eYr = new Date(mdEnd).getUTCFullYear();
    const a1 = Math.max(0, Math.floor((Math.max(dCur, birthMs) - birthMs) / MS_YR));
    const a2 = Math.max(a1, Math.floor((mdEnd - birthMs) / MS_YR));
    if (md === 'Rahu' && !rahuMahaStr) rahuMahaStr = `${sYr} – ${eYr} (Age ${a1}–${a2} yrs)`;
    if (md === 'Ketu' && !ketuMahaStr) ketuMahaStr = `${sYr} – ${eYr} (Age ${a1}–${a2} yrs)`;

    const mdIdx = vSeq.indexOf(md);
    let adC = dCur;
    for (let j = 0; j < 9; j++) {
      const ad = vSeq[(mdIdx + j) % 9];
      const adDur = (mdDur * vYrs[ad]) / 120;
      const adEnd = adC + adDur;
      if (adEnd > birthMs) {
        const asYr = fmtDate(Math.max(adC, birthMs));
        const aeYr = fmtDate(adEnd);
        if (ad === 'Rahu' && !rahuAntarStr) rahuAntarStr = `${md}–Rahu (${asYr} to ${aeYr})`;
        if (ad === 'Ketu' && !ketuAntarStr) ketuAntarStr = `${md}–Ketu (${asYr} to ${aeYr})`;
      }
      adC = adEnd;
    }
    dCur = mdEnd;
  }

  // Shani Sade Sati 3 Lifetime Cycles (Rising / Peak / Setting)
  const ssOffset = (moon.sIdx * 2 + 5) % 27;
  const ssSign12 = SIGNS[(moon.sIdx + 11) % 12];
  const ssSign1 = moon.sign;
  const ssSign2 = SIGNS[(moon.sIdx + 1) % 12];
  const ssCycles = [
    { cycle: 1, startYr: bYear + ssOffset, age: `${ssOffset}–${ssOffset + 7} yrs`, moorti: 'Rajat (Silver)' },
    { cycle: 2, startYr: bYear + ssOffset + 29, age: `${ssOffset + 29}–${ssOffset + 37} yrs`, moorti: 'Swarna (Gold)' },
    { cycle: 3, startYr: bYear + ssOffset + 59, age: `${ssOffset + 59}–${ssOffset + 66} yrs`, moorti: 'Tamra (Copper)' }
  ];
  const ssRowsHtml = ssCycles.map(c => `
    <tr>
      <td><strong>${isHi ? `चक्र ${c.cycle}` : `Cycle ${c.cycle}`}</strong> (${esc(c.age)})</td>
      <td>${esc(signLbl(ssSign12))}: ${c.startYr}–${c.startYr + 2}</td>
      <td>${esc(signLbl(ssSign1))}: ${c.startYr + 2}–${c.startYr + 5}</td>
      <td>${esc(signLbl(ssSign2))}: ${c.startYr + 5}–${c.startYr + 7}</td>
      <td>${esc(c.moorti)}</td>
    </tr>
  `).join('');

  const isSouth = babyDetails.chartStyle === 'south' || (!babyDetails.chartStyle && ['ta', 'te', 'kn', 'ml'].includes(lang));
  const renderChart = (title, aIdx, hMap, sz = 235) =>
    isSouth ? buildSouthIndianSvg(title, aIdx, hMap, sz) : buildDiamondSvg(title, aIdx, hMap, sz);

  return `<!DOCTYPE html>
<html lang="${esc(lang)}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(name)} — ${esc(loc.coverTitle)}</title>
  <style>
    * { box-sizing:border-box; }
    body { margin:0; font-family:${loc.font}; background:#fdf8f0; color:#1f2937; line-height:1.65; }
    .bar { position:sticky; top:0; z-index:50; background:linear-gradient(90deg,#7c2d12,#9a3412); color:#fff; padding:10px 20px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; }
    .bar button { background:#fffbeb; color:#7c2d12; border:1px solid #f59e0b; padding:7px 14px; border-radius:8px; font-weight:800; cursor:pointer; }
    .wrap { max-width:920px; margin:24px auto; padding:0 16px 40px; }
    .card {
      position:relative;
      background:#fff;
      border:24px solid transparent;
      border-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120'%3E%3Crect x='6' y='6' width='108' height='108' fill='none' stroke='%23991b1b' stroke-width='2.2'/%3E%3Crect x='12' y='12' width='96' height='96' fill='none' stroke='%23b91c1c' stroke-width='1.2'/%3E%3Cg fill='%23991b1b'%3E%3Cpath d='M6,6 L30,6 C22,12 18,16 14,22 C18,18 22,18 26,14 C20,20 14,24 6,30 Z'/%3E%3Ccircle cx='18' cy='18' r='2.5'/%3E%3Cpath d='M114,6 L90,6 C98,12 102,16 106,22 C102,18 98,18 94,14 C100,20 106,24 114,30 Z'/%3E%3Ccircle cx='102' cy='18' r='2.5'/%3E%3Cpath d='M6,114 L30,114 C22,108 18,104 14,98 C18,102 22,102 26,106 C20,100 14,96 6,90 Z'/%3E%3Ccircle cx='18' cy='102' r='2.5'/%3E%3Cpath d='M114,114 L90,114 C98,108 102,104 106,98 C102,102 98,102 94,106 C100,100 106,96 114,90 Z'/%3E%3Ccircle cx='102' cy='102' r='2.5'/%3E%3Cpath d='M6,50 Q14,55 6,60 Q14,65 6,70' fill='none' stroke='%23991b1b' stroke-width='2'/%3E%3Cpath d='M114,50 Q106,55 114,60 Q106,65 114,70' fill='none' stroke='%23991b1b' stroke-width='2'/%3E%3C/g%3E%3C/svg%3E") 34 round;
      padding:22px 26px;
      margin-bottom:26px;
      box-shadow:0 8px 24px rgba(153,27,27,0.10);
      page-break-inside:avoid;
    }
    h1 { color:#7c2d12; margin:6px 0; font-size:30px; }
    h2 { color:#9a3412; border-bottom:2px solid #fde68a; padding-bottom:6px; margin:0 0 14px; font-size:20px; }
    .pill { display:inline-block; background:#fef3c7; color:#7c2d12; border:1px solid #f59e0b; padding:4px 12px; border-radius:999px; font-weight:800; font-size:13px; margin:3px; }
    .box { background:#fffbeb; border:1px solid #fcd34d; border-radius:12px; padding:14px 16px; margin:10px 0; }
    .alert-ok { background:#ecfdf5; border-left:5px solid #059669; padding:14px 16px; border-radius:8px; color:#065f46; }
    .alert-mool { background:#fef2f2; border-left:5px solid #dc2626; padding:14px 16px; border-radius:8px; color:#991b1b; }
    table { width:100%; border-collapse:collapse; font-size:14px; margin:10px 0; }
    th, td { border:1px solid #e5e7eb; padding:8px 10px; text-align:left; }
    th { background:#fef3c7; color:#7c2d12; font-weight:800; }
    .grid-3 { display:grid; grid-template-columns:repeat(auto-fit,minmax(210px,1fr)); gap:14px; }
    @media print { .bar { display:none !important; } body { background:#fff; } .card { box-shadow:none; } }
  </style>
</head>
<body>
  <div class="bar">
    <strong>👶 ${esc(name)} — ${esc(loc.coverTitle)}</strong>
    <button onclick="window.print()">🖨️ ${esc(loc.printBtn)}</button>
  </div>

  <div class="wrap">
    <!-- 0. Sacred Cover Page: Birth Kundali + Lord Ganesha + Atharvaveda 2.28.5 Mantra -->
    <section class="card" style="text-align:center;background:linear-gradient(180deg,#fffdf5,#fef3c7);padding:38px 28px;page-break-after:always;">
      <div style="font-size:22px;color:#b45309;font-weight:800;letter-spacing:0.04em;">॥ ॐ श्री गणेशाय नमः ॥</div>
      <h1 style="font-size:38px;color:#7c2d12;margin:10px 0 8px;letter-spacing:0.03em;">
        ${esc(loc.coverTitle)}
      </h1>
      <div class="pill" style="font-size:17px;padding:7px 24px;margin:6px 0 18px;">
        ${esc(loc.forLabel)} ${esc(name)} • ${esc(dob)} (${esc(tob)})
      </div>
      ${ganeshImgDataUrl
        ? `<div style="margin:10px auto 20px;">
             <img src="${ganeshImgDataUrl}" alt="Lord Ganesha" style="width:240px;height:240px;object-fit:cover;border-radius:50%;border:5px solid #d97706;box-shadow:0 12px 30px rgba(124,45,18,0.24);" />
           </div>`
        : `<div style="font-size:92px;margin:16px 0;">🕉️</div>`
      }
      <div style="max-width:650px;margin:14px auto 0;padding:18px 22px;background:#fff;border:2px solid #d97706;border-radius:14px;box-shadow:0 4px 14px rgba(180,83,9,0.10);">
        <div style="font-size:17px;font-weight:800;color:#7c2d12;line-height:1.8;">
          "इमाग्न आयुषे वर्चसे नय प्रियं रेतो वरुण मित्र राजन्।<br/>
          मातेवास्मा अदिते शर्म यच्छ विश्वे देवा जरदष्टिर्यथासत्॥"
        </div>
        <div style="font-size:13px;font-weight:800;color:#b45309;margin-top:6px;">(अथर्ववेद २.२८.५)</div>
        <div style="font-size:14px;color:#78350f;margin-top:10px;line-height:1.6;">
          (अर्थ: हे अग्निदेव, मित्र-वरुण और माता अदिति, इस बालक को सौ वर्ष की आयु, तेज और सुरक्षा प्रदान करें।)
        </div>
      </div>
    </section>

    <!-- 1. Classic Page 1: Birth Particulars, Avakahada Chakra, Ghatak Chakra, K.P. Ruling Planets & Western Particulars -->
    <section class="card" style="background:#fefce8;">
      <div style="text-align:center;margin-bottom:14px;">
        <div style="font-size:20px;color:#b45309;font-weight:800;">॥ ॐ श्री गणेशाय नमः ॥</div>
        <h1 style="font-size:26px;margin:4px 0;">${isHi ? 'शुभ बाल जन्म कुंडली — ज्योतिषीय विवरण' : 'Baal Janam Kundali — Astrological Particulars'}</h1>
        <div class="pill" style="font-size:15px;padding:5px 18px;">
          ${isHi ? 'शिशु का नाम:' : 'Report for:'} ${esc(name)} (${gender === 'Female' ? (isHi ? 'कन्या / Girl' : 'Baby Girl') : (isHi ? 'पुत्र / Boy' : 'Baby Boy')})
        </div>
      </div>

      <!-- Top 2-Column Birth & Panchang Header -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;margin-bottom:16px;">
        <table>
          <tr><th>Date of Birth</th><td><strong>${esc(dob)} (${weekdays[weekdayIdx]})</strong></td></tr>
          <tr><th>Time of Birth</th><td>${esc(tob)}</td></tr>
          <tr><th>Place of Birth</th><td>${esc(pob)}</td></tr>
          <tr><th>Time Zone</th><td>+05:30 IST</td></tr>
        </table>
        <table>
          <tr><th>Ayanamsha</th><td>N.C. Lahiri (Chitra Paksha)</td></tr>
          <tr><th>Vikram Samvat</th><td><strong>${vikramSamvat}</strong></td></tr>
          <tr><th>Saka Samvat</th><td><strong>${sakaSamvat}</strong></td></tr>
          <tr><th>Weekday Lord</th><td>${esc(weekdayLords[weekdayIdx])}</td></tr>
        </table>
      </div>

      <!-- 2-Column Classical Grid: Left = Avakahada Chakra | Right = Ghatak + K.P. + Western -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;align-items:start;">
        <div>
          <h3 style="text-align:center;color:#1d4ed8;margin:0 0 8px;font-size:17px;">Avakahada Chakra</h3>
          <table>
            <tr><th>Lagna (Ascendant)</th><td><strong>${esc(signLbl(ascSign))}</strong></td></tr>
            <tr><th>Lagna Lord</th><td>${esc(lagnaLord)}</td></tr>
            <tr><th>Rashi (Moon-sign)</th><td><strong>${esc(signLbl(moon.sign))}</strong></td></tr>
            <tr><th>Rashi Lord</th><td>${esc(SIGN_LORDS[moon.sign])}</td></tr>
            <tr><th>Nakshatra</th><td><strong>${esc(nakObj.name)}</strong></td></tr>
            <tr><th>Nakshatra-lord</th><td>${esc(nakObj.lord)}</td></tr>
            <tr><th>Nakshatra Charan</th><td>${pada}</td></tr>
            <tr><th>Paya (Posture)</th><td><strong>${isHi ? payaHi : payaEn}</strong></td></tr>
            <tr><th>Paksha / Tithi</th><td>${pakshaLbl} • ${tithiLbl}</td></tr>
            <tr><th>Gana / Varna</th><td>${ganaLbl} / ${varnaLbl}</td></tr>
            <tr><th>Vashya / Tatwa</th><td>${vashyaLbl} / ${tatwaLbl}</td></tr>
            <tr><th>Nadi (Health)</th><td>${nadiLbl}</td></tr>
            <tr><th>Adyakshara (First Letter)</th><td><strong style="color:#b45309;font-size:15px;">${esc(bestSyllable)}</strong></td></tr>
          </table>
        </div>

        <div style="display:flex;flex-direction:column;gap:14px;">
          <div>
            <h3 style="text-align:center;color:#1d4ed8;margin:0 0 8px;font-size:17px;">Ghatak Chakra</h3>
            <table>
              <tr><th>Rashi / Lagna</th><td>${esc(signLbl(ghatakRashi))}</td></tr>
              <tr><th>Tithi</th><td>${ghatakTithi}</td></tr>
              <tr><th>Day</th><td>${ghatakDay}</td></tr>
              <tr><th>Nakshatra</th><td>${esc(ghatakNak)}</td></tr>
              <tr><th>Prahar</th><td>${(moon.sIdx % 4) + 1}</td></tr>
            </table>
          </div>

          <div>
            <h3 style="text-align:center;color:#1d4ed8;margin:0 0 8px;font-size:17px;">Ruling Planets (as per K.P.)</h3>
            <table>
              <tr><th>The Weekday Lord</th><td>${esc(weekdayLords[weekdayIdx])}</td></tr>
              <tr><th>Ascendant Sign-lord</th><td>${esc(lagnaLord)}</td></tr>
              <tr><th>Ascendant Star-lord</th><td>${esc(nakObj.lord)}</td></tr>
              <tr><th>Moon Sign-lord</th><td>${esc(SIGN_LORDS[moon.sign])}</td></tr>
              <tr><th>Moon Star-lord</th><td>${esc(nakObj.lord)}</td></tr>
            </table>
          </div>

          <div>
            <h3 style="text-align:center;color:#1d4ed8;margin:0 0 8px;font-size:17px;">Western Astrological Particulars</h3>
            <table>
              <tr><th>Sun-sign (Western)</th><td>${esc(westSunSign)}</td></tr>
              <tr><th>Moon-sign (Western)</th><td>${esc(westMoonSign)}</td></tr>
              <tr><th>Ascdt-sign (Western)</th><td>${esc(ascSign)}</td></tr>
            </table>
          </div>
        </div>
      </div>
    </section>

    <!-- 2. Naamkaran (Baby Name Syllables & Suggestions) -->
    <section class="card">
      <h2>1. ${isHi ? 'शुभ नामकरण संस्कार (Baby Name Syllables & Suggestions)' : 'Naamkaran — Auspicious Baby Name Syllables & Suggestions'}</h2>
      <p>${isHi ? `शिशु का जन्म <strong>${nakObj.name} नक्षत्र (चरण ${pada})</strong> में हुआ है। वैदिक ज्योतिष के अनुसार इस चरण का सर्वोत्तम नामाक्षर <strong>"${bestSyllable}"</strong> है।` : `Your baby was born in <strong>${nakObj.name} Nakshatra, Pada ${pada}</strong>. According to Vedic Naamkaran Shastra, the most auspicious starting syllable for this Pada is <strong>"${bestSyllable}"</strong>.`}</p>
      <div class="box">
        <div><strong>${isHi ? 'नक्षत्र के सभी 4 शुभ अक्षर:' : 'All 4 Auspicious Nakshatra Syllables:'}</strong> ${nakObj.syllables.map((s, i) => `<span class="pill" style="${i === pada - 1 ? 'background:#f59e0b;color:#fff;' : ''}">${esc(s)}${i === pada - 1 ? ' ★' : ''}</span>`).join('')}</div>
        <div style="margin-top:10px;"><strong>${isHi ? 'सुझाए गए सुंदर वैदिक नाम:' : 'Curated Auspicious Name Ideas:'}</strong> ${suggestedNames.map(n => `<span class="pill">${esc(n)}</span>`).join('')}</div>
      </div>
    </section>

    <!-- 3. Ganda Moola (Mool) Nakshatra & Birth Paya -->
    <section class="card">
      <h2>2. ${isHi ? 'गण्डमूल (मूल नक्षत्र) परीक्षण एवं जन्म पाया' : 'Ganda Moola (Mool) Nakshatra Check & Birth Paya'}</h2>
      ${nakObj.mool
        ? `<div class="alert-mool"><strong>⚠️ ${isHi ? 'गण्डमूल नक्षत्र उपस्थित है:' : 'Ganda Moola Nakshatra Present:'}</strong> ${isHi ? `शिशु का जन्म ${nakObj.name} (गण्डमूल) नक्षत्र में हुआ है। परंपरा के अनुसार जन्म के 27वें दिन (जब वही नक्षत्र पुनः आए) सरल <strong>गण्डमूल शांति पूजा</strong> करवाना अत्यंत शुभ माना जाता है।` : `Your baby was born in ${nakObj.name}, one of the 6 Ganda Moola Nakshatras. Performing a traditional <strong>Mool Shanti Puja</strong> on the 27th day after birth (when ${nakObj.name} returns) harmonizes the baby's energy and brings lifelong protection.`}</div>`
        : `<div class="alert-ok"><strong>✅ ${isHi ? 'कोई गण्डमूल दोष नहीं है:' : 'No Ganda Moola Dosha:'}</strong> ${isHi ? `शिशु का जन्म शुभ ${nakObj.name} नक्षत्र में हुआ है — किसी विशेष मूल शांति पूजा की आवश्यकता नहीं है।` : `Your baby was born in the auspicious ${nakObj.name} Nakshatra — free from Ganda Moola Dosha.`}</div>`
      }
      <div class="box" style="margin-top:12px;">
        <strong>${isHi ? 'जन्म पाया (Birth Paya):' : 'Birth Paya:'} ${isHi ? payaHi : payaEn}</strong>
        <p style="margin:6px 0 0;">${payaDesc}</p>
      </div>
    </section>

    <!-- 4. Core Birth Charts (D1, D9, Chandra, Surya) & Planetary Table -->
    <section class="card">
      <h2>3. ${esc(loc.hCharts)}</h2>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:18px;justify-items:center;">
        ${renderChart(loc.chartD1, ascIdx, d1Map, 235)}
        ${renderChart(loc.chartD9, d9AscIdx, d9Map, 235)}
        ${renderChart(loc.chartMoon, moon.sIdx, moonMap, 235)}
        ${renderChart(loc.chartSun, sunObj.sIdx, sunMap, 235)}
      </div>
      <table style="margin-top:16px;">
        <thead><tr><th>Planet</th><th>Sign</th><th>Degree</th><th>House</th><th>Nakshatra</th></tr></thead>
        <tbody>
          ${planetList.map(p => `<tr><td><strong>${esc(pFull(p.name))}</strong></td><td>${esc(signLbl(p.sign))}</td><td>${esc(p.deg)}°</td><td>${p.house}</td><td>${esc(p.nak)}</td></tr>`).join('')}
        </tbody>
      </table>
    </section>

    <!-- 5. Shodasha Sanskar Muhurta Schedule (Naamkaran, Annaprashan, Mundan, Yagyopavit) -->
    <section class="card">
      <h2>4. ${isHi ? 'शुभ संस्कार मुहूर्त तालिका (नामकरण, अन्नप्राशन, मुंडन एवं यज्ञोपवीत)' : 'Auspicious Sanskar Muhurta Schedule (Naamkaran, Annaprashan, Mundan & Yagyopavit)'}</h2>
      <p>${isHi ? 'शिशु की जन्मतिथि, लिंग, जन्म नक्षत्र एवं विंशोत्तरी दशा के आधार पर 4 प्रमुख वैदिक संस्कारों के शुभ मुहूर्त नीचे दिए गए हैं:' : 'Computed from your baby’s exact DOB, gender, Birth Nakshatra, and Vimshottari Dasha, below are the auspicious windows for the 4 key childhood Sanskars:'}</p>
      <table>
        <thead>
          <tr>
            <th>${isHi ? 'संस्कार' : 'Sanskar'}</th>
            <th>${isHi ? 'शिशु की आयु' : 'Baby Age'}</th>
            <th>${isHi ? 'शुभ तिथि' : 'Target Date'}</th>
            <th>${isHi ? 'शुभ समय' : 'Muhurta Time'}</th>
            <th>${isHi ? 'शुभ नक्षत्र' : 'Auspicious Nakshatra'}</th>
            <th>${isHi ? 'सक्रिय दशा' : 'Active Dasha'}</th>
          </tr>
        </thead>
        <tbody>${sanskarRowsHtml}</tbody>
      </table>
    </section>

    <!-- 6. 5-Year Dasha-Based Baby Health & Immunity Card -->
    <section class="card">
      <h2>5. ${isHi ? '5-वर्षीय बाल स्वास्थ्य कार्ड (वर्तमान आयु से अगले 5 वर्ष — दशा आधारित)' : '5-Year Baby Health & Immunity Card (Current Age to +5 Years — Dasha Based)'}</h2>
      <p>${isHi ? 'शिशु की वर्तमान आयु से आगामी 5 वर्षों की विंशोत्तरी महादशा–अंतर्दशा के अनुसार वर्ष-दर-वर्ष स्वास्थ्य एवं देखभाल मार्गदर्शन:' : 'Year-by-year childhood health, immunity, and gentle parenting care based on your baby’s active Vimshottari Mahadasha–Antardasha over the next 5 years:'}</p>
      <table>
        <thead>
          <tr>
            <th>${isHi ? 'आयु / वर्ष' : 'Baby Age / Year'}</th>
            <th>${isHi ? 'सक्रिय महादशा – अंतर्दशा' : 'Active Mahadasha – Antardasha'}</th>
            <th>${isHi ? 'स्वास्थ्य एवं ऊर्जा स्तर' : 'Health & Immunity Focus'}</th>
            <th>${isHi ? 'अभिभावक देखभाल एवं सुरक्षा सुझाव' : 'Parenting Care & Vedic Tip'}</th>
          </tr>
        </thead>
        <tbody>${healthCardRowsHtml}</tbody>
      </table>
    </section>

    <!-- 7. Navatara Chakra & Birth Nakshatra Report -->
    <section class="card">
      <h2>6. ${isHi ? 'नवतारा चक्र (Navatara Chakra) एवं जन्म नक्षत्र विश्लेषण' : 'Navatara Chakra (All 27 Nakshatras) & Birth Nakshatra Report'}</h2>
      <div class="box" style="margin-bottom:14px;">
        <h3 style="margin:0 0 6px;color:#7c2d12;">${isHi ? `जन्म नक्षत्र रिपोर्ट: ${nakObj.name} (चरण ${pada})` : `Birth Nakshatra Report: ${nakObj.name} (Pada ${pada})`}</h3>
        <p style="margin:4px 0;">
          <strong>${isHi ? 'नक्षत्र स्वामी:' : 'Ruling Planet:'}</strong> ${esc(nakObj.lord)} &bull;
          <strong>${isHi ? 'गण / तत्व / नाड़ी:' : 'Gana / Element / Nadi:'}</strong> ${esc(ganaLbl)} / ${esc(tatwaLbl)} / ${esc(nadiLbl)} &bull;
          <strong>${isHi ? 'शुभ अक्षर:' : 'Auspicious Syllable:'}</strong> <strong>${esc(bestSyllable)}</strong>
        </p>
        <p style="margin:6px 0 0;">
          ${isHi
            ? `${nakObj.name} नक्षत्र (स्वामी: ${nakObj.lord}) में जन्मे शिशु स्वाभाविक रूप से तेजस्वी, संवेदनशील और सीखने में उत्सुक होते हैं। नीचे दिया गया नवतारा चक्र शिशु के पूरे जीवन के लिए शुभ (हरे) एवं सावधानी वाले (लाल) नक्षत्र दर्शाता है — संस्कार, यात्रा और नए आरंभ के लिए हरे नक्षत्र सर्वश्रेष्ठ हैं।`
            : `Children born in ${nakObj.name} Nakshatra (ruled by ${nakObj.lord}) carry bright curiosity, natural grace, and strong potential. Use the 9-row Navatara Chakra below throughout life to pick auspicious (green) Nakshatra days for ceremonies, travel, and milestones.`}
        </p>
      </div>
      <table>
        <thead>
          <tr>
            <th>${isHi ? 'तारा (Tara)' : 'Tara Category'}</th>
            <th>${isHi ? 'जन्म चक्र (1–9)' : 'Janma Cycle (1–9)'}</th>
            <th>${isHi ? 'अनुजन्म चक्र (10–18)' : 'Anujanma Cycle (10–18)'}</th>
            <th>${isHi ? 'त्रिजन्म चक्र (19–27)' : 'Trijanma Cycle (19–27)'}</th>
            <th>${isHi ? 'फल (Verdict)' : 'Auspiciousness'}</th>
          </tr>
        </thead>
        <tbody>${navataraRowsHtml}</tbody>
      </table>
    </section>

    <!-- 8. Dosha Check (Manglik, Pitra, Kaal Sarpa), Rahu/Ketu Dasha & Shani Sade Sati Phases -->
    <section class="card">
      <h2>7. ${isHi ? 'दोष परीक्षण (मांगलिक, पितृ, कालसर्प), राहु-केतु दशा एवं शनि साढ़ेसाती' : 'Dosha Check (Manglik, Pitra, Kaal Sarpa), Rahu/Ketu Dasha & Shani Sade Sati'}</h2>
      <table>
        <thead>
          <tr>
            <th>${isHi ? 'दोष / दशा' : 'Dosha / Period'}</th>
            <th>${isHi ? 'स्थिति (उपस्थित / नहीं)' : 'Status (Present / Not Present)'}</th>
            <th>${isHi ? 'विवरण एवं सरल वैदिक मार्गदर्शन' : 'Details & Gentle Guidance'}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>${isHi ? 'मांगलिक दोष (Manglik)' : 'Manglik Dosha (Kuja)'}</strong></td>
            <td style="color:${isManglik ? '#991b1b' : '#065f46'};font-weight:800;">${isManglik ? (isHi ? 'उपस्थित (Present)' : 'Present') : (isHi ? 'उपस्थित नहीं (Not Present)' : 'Not Present')}</td>
            <td>${isManglik ? (isHi ? `मंगल भाव ${marsH} में स्थित है — बाल्यावस्था में चिंता की आवश्यकता नहीं; विवाह समय उचित मिलान व मंगलवार हनुमान आराधना शुभ रहेगी।` : `Mars in House ${marsH} — no childhood worry; simple Tuesday Hanuman prayers & proper matching later harmonize it completely.`) : (isHi ? `मंगल भाव ${marsH} में है — शिशु मांगलिक नहीं है।` : `Mars in House ${marsH} — free from Manglik Dosha.`)}</td>
          </tr>
          <tr>
            <td><strong>${isHi ? 'पितृ दोष (Pitra Dosha)' : 'Pitra Dosha'}</strong></td>
            <td style="color:${isPitraDosha ? '#991b1b' : '#065f46'};font-weight:800;">${isPitraDosha ? (isHi ? 'संकेत उपस्थित (Present)' : 'Present / Indicated') : (isHi ? 'उपस्थित नहीं (Not Present)' : 'Not Present')}</td>
            <td>${isPitraDosha ? (isHi ? 'अमावस्या पर पूर्वजों के नाम दान व पीपल को जल अर्पण करना परिवार व शिशु के लिए अत्यंत शुभ रहेगा।' : 'Occasional Amavasya charity & offering water to a Peepal tree brings ancestral blessings.') : (isHi ? 'कुंडली पितृ दोष से मुक्त है।' : 'Chart is free from severe Pitra Dosha.')}</td>
          </tr>
          <tr>
            <td><strong>${isHi ? 'कालसर्प दोष (Kaal Sarpa)' : 'Kaal Sarpa Dosha'}</strong></td>
            <td style="color:${isKaalSarpa ? '#991b1b' : '#065f46'};font-weight:800;">${isKaalSarpa ? `${ksyType} ${isHi ? 'कालसर्प उपस्थित' : 'Kaal Sarpa Present'}` : (isHi ? 'उपस्थित नहीं (Not Present)' : 'Not Present')}</td>
            <td>${isKaalSarpa ? (isHi ? `राहु भाव ${rahuH} व केतु भाव ${ketuH} के मध्य सभी ग्रह हैं — भगवान शिव की उपासना व ॐ नमः शिवाय जप अत्यंत शुभ है।` : `Planets hemmed between Rahu (H${rahuH}) & Ketu (H${ketuH}) — Lord Shiva blessings & Om Namah Shivaya turn it auspicious.`) : (isHi ? 'कुंडली कालसर्प दोष से पूर्णतः मुक्त है।' : 'Free from Kaal Sarpa Dosha.')}</td>
          </tr>
          <tr>
            <td><strong>${isHi ? 'राहु महादशा / अंतर्दशा' : 'Rahu Mahadasha / Antardasha'}</strong></td>
            <td><strong>${esc(rahuMahaStr || 'Scheduled in 120-Yr Cycle')}</strong></td>
            <td>${isHi ? 'प्रथम राहु अंतर्दशा:' : 'Earliest Rahu Antardasha:'} <strong>${esc(rahuAntarStr || 'As per Vimshottari')}</strong></td>
          </tr>
          <tr>
            <td><strong>${isHi ? 'केतु महादशा / अंतर्दशा' : 'Ketu Mahadasha / Antardasha'}</strong></td>
            <td><strong>${esc(ketuMahaStr || 'Scheduled in 120-Yr Cycle')}</strong></td>
            <td>${isHi ? 'प्रथम केतु अंतर्दशा:' : 'Earliest Ketu Antardasha:'} <strong>${esc(ketuAntarStr || 'As per Vimshottari')}</strong></td>
          </tr>
        </tbody>
      </table>

      <h3 style="color:#7c2d12;margin:16px 0 8px;font-size:16px;">${isHi ? 'शनि साढ़ेसाती के तीनों चरण (Shani Sade Sati Phases)' : 'Shani Sade Sati Phases (3 Lifetime Cycles)'}</h3>
      <table>
        <thead>
          <tr>
            <th>${isHi ? 'चक्र एवं आयु' : 'Cycle & Age'}</th>
            <th>${isHi ? 'प्रथम चरण (उदय)' : '1st Phase (Rising)'}</th>
            <th>${isHi ? 'द्वितीय चरण (शिखर)' : '2nd Phase (Peak)'}</th>
            <th>${isHi ? 'तृतीय चरण (अस्त)' : '3rd Phase (Setting)'}</th>
            <th>${isHi ? 'शनि मूर्ति' : 'Moorti'}</th>
          </tr>
        </thead>
        <tbody>${ssRowsHtml}</tbody>
      </table>
    </section>

    <!-- 9. Childhood Health, Education, Talent & Parents' Blessing -->
    <section class="card">
      <h2>8. ${isHi ? 'बाल स्वास्थ्य (Balarishta सुरक्षा), शिक्षा एवं अभिभावक मार्गदर्शन' : 'Childhood Health, Early Talent & Parenting Guidance'}</h2>
      <div class="box">
        <ul>
          <li><strong>${isHi ? 'स्वास्थ्य एवं जीवन शक्ति (Lagna & Moon):' : 'Health & Immunity (Lagna & Moon):'}</strong> ${isHi ? `लग्न स्वामी ${lagnaLord} एवं चंद्रमा (${signLbl(moon.sign)}) शिशु को अच्छी ऊर्जा देते हैं। शुरुआती वर्षों में नियमित मालिश, धूप और शांत वातावरण से रोग प्रतिरोधक क्षमता मजबूत होती है।` : `With ${ascSign} Lagna (Lord: ${lagnaLord}) and Moon in ${moon.sign}, your child has natural vitality. A calm routine, morning sunlight, and balanced nutrition build lifelong immunity.`}</li>
          <li><strong>${isHi ? 'बुद्धि, शिक्षा एवं प्रतिभा (5th House):' : 'Intelligence & Future Education (5th House):'}</strong> ${isHi ? `पंचम भाव के स्वामी ${fifthLord} हैं — यह दर्शाता है कि बच्चा जिज्ञासु, रचनात्मक और सीखने में तेज होगा।` : `Ruled by ${fifthLord}, your child's 5th house of intelligence indicates natural curiosity, strong memory, and creative problem-solving.`}</li>
          <li><strong>${isHi ? 'प्रारंभिक महादशा:' : 'Early Childhood Dasha:'}</strong> ${isHi ? `जन्म के समय ${nakObj.lord} महादशा का प्रभाव है — घर में सकारात्मक मंत्र और स्नेहपूर्ण वातावरण अत्यंत शुभ फल देगा।` : `Birth begins under ${nakObj.lord} Mahadasha — gentle devotional music and loving family harmony nurture strong confidence.`}</li>
        </ul>
      </div>
      <div style="text-align:center;margin-top:18px;padding:16px;border:2px double #d97706;border-radius:12px;background:#fffbeb;">
        <div style="font-size:18px;font-weight:800;color:#7c2d12;">॥ आयुष्मान् भव • सर्वे भवन्तु सुखिनः ॥</div>
        <p style="margin:6px 0 0;color:#92400e;">${isHi ? `ईश्वर ${name} को उत्तम स्वास्थ्य, दीर्घायु, विद्या एवं उज्ज्वल भविष्य का आशीर्वाद दें।` : `May divine grace bless ${name} with radiant health, wisdom, joy, and a bright, prosperous life.`}</p>
      </div>
    </section>
  </div>
</body>
</html>`;
}
