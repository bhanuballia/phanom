/**
 * Child Study & Career Kundali (Vidya & Career Report) — Standalone Royal HTML Generator
 * Supports 10 Languages + North Indian Lotus-Petal & South Indian Square Charts
 */
import { getBabyLocale } from './babyKundaliLocales';

const SIGNS = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
];

const SIGN_LORDS = {
  Aries: 'Mars', Taurus: 'Venus', Gemini: 'Mercury', Cancer: 'Moon',
  Leo: 'Sun', Virgo: 'Mercury', Libra: 'Venus', Scorpio: 'Mars',
  Sagittarius: 'Jupiter', Capricorn: 'Saturn', Aquarius: 'Saturn', Pisces: 'Jupiter'
};

const NAK_LORDS = [
  'Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'
];

function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function getSignIdx(name) {
  const idx = SIGNS.findIndex(s => s.toLowerCase() === String(name || '').trim().toLowerCase());
  return idx >= 0 ? idx : 0;
}

function buildNorthLotusSvg(title, ascIdx, houseMap, size = 230) {
  const hCoords = { 1:[105,46], 2:[52,24], 3:[24,54], 4:[48,105], 5:[24,156], 6:[52,186], 7:[105,164], 8:[158,186], 9:[186,156], 10:[162,105], 11:[186,54], 12:[158,24] };
  const sCoords = { 1:[105,78], 2:[52,40], 3:[38,54], 4:[78,105], 5:[38,156], 6:[52,170], 7:[105,134], 8:[158,170], 9:[172,156], 10:[132,105], 11:[172,54], 12:[158,40] };
  let labels = '';
  for (let h = 1; h <= 12; h++) {
    const signNum = ((ascIdx + h - 1) % 12) + 1;
    const [sx, sy] = sCoords[h];
    const [px, py] = hCoords[h];
    const pTxt = (houseMap[h] || []).join(' ');
    labels += `<text x="${sx}" y="${sy}" font-size="10.5" fill="#b91c1c" font-weight="800" text-anchor="middle">${signNum}</text>`;
    if (pTxt) labels += `<text x="${px}" y="${py}" font-size="12" fill="#1e1b4b" font-weight="900" text-anchor="middle">${esc(pTxt)}</text>`;
  }
  return `
    <div style="text-align:center;">
      <div style="font-size:13.5px;font-weight:800;color:#991b1b;margin-bottom:5px;">${esc(title)}</div>
      <svg viewBox="0 0 210 210" width="${size}" height="${size}" style="background:#fffdf7;border-radius:6px;max-width:100%;height:auto;">
        <rect x="4" y="4" width="202" height="202" fill="#fffdf7" stroke="#dc2626" stroke-width="2.2"/>
        <line x1="4" y1="4" x2="206" y2="206" stroke="#dc2626" stroke-width="1.5"/>
        <line x1="206" y1="4" x2="4" y2="206" stroke="#dc2626" stroke-width="1.5"/>
        <path d="M 105,4 C 95,30 62,36 55,55 C 36,62 30,95 4,105 C 30,115 36,148 55,155 C 62,174 95,180 105,206 C 115,180 148,174 155,155 C 174,148 180,115 206,105 C 180,95 174,62 155,55 C 148,36 115,30 105,4 Z" fill="none" stroke="#dc2626" stroke-width="2"/>
        <polygon points="105,92 109,97 115,95 113,102 118,105 113,108 115,115 109,113 105,118 101,113 95,115 97,108 92,105 97,102 95,95 101,97" fill="#dc2626"/>
        ${labels}
      </svg>
    </div>
  `;
}

function buildSouthSquareSvg(title, ascIdx, houseMap, size = 230) {
  const signMap = {};
  for (let h = 1; h <= 12; h++) {
    const sIdx = (ascIdx + h - 1) % 12;
    if (houseMap[h]?.length) signMap[sIdx] = houseMap[h];
  }
  const boxCoords = [[1,0],[2,0],[3,0],[3,1],[3,2],[3,3],[2,3],[1,3],[0,3],[0,2],[0,1],[0,0]];
  let cells = '';
  boxCoords.forEach(([col, row], sIdx) => {
    const x = 5 + col * 50, y = 5 + row * 50;
    const isLag = sIdx === ascIdx;
    const pTxt = (signMap[sIdx] || []).join(' ');
    cells += `<rect x="${x}" y="${y}" width="50" height="50" fill="${isLag ? '#fef3c7' : '#fffdf7'}" stroke="#dc2626" stroke-width="1.8"/>`;
    if (isLag) {
      cells += `<line x1="${x}" y1="${y+14}" x2="${x+14}" y2="${y}" stroke="#dc2626" stroke-width="1.8"/>`;
      cells += `<text x="${x+25}" y="${y+14}" font-size="9" fill="#b91c1c" font-weight="900" text-anchor="middle">LAG</text>`;
    }
    if (pTxt) cells += `<text x="${x+25}" y="${y+32}" font-size="11.5" fill="#1e1b4b" font-weight="900" text-anchor="middle">${esc(pTxt)}</text>`;
  });
  return `
    <div style="text-align:center;">
      <div style="font-size:13.5px;font-weight:800;color:#991b1b;margin-bottom:5px;">${esc(title)}</div>
      <svg viewBox="0 0 210 210" width="${size}" height="${size}" style="background:#fffdf7;border:2px solid #dc2626;border-radius:6px;max-width:100%;height:auto;">
        ${cells}
        <rect x="55" y="55" width="100" height="100" fill="#fffbeb" stroke="#dc2626" stroke-width="1.8"/>
        <text x="105" y="102" font-size="11" fill="#991b1b" font-weight="900" text-anchor="middle">${esc(title.split(' ')[0])}</text>
        <text x="105" y="118" font-size="9.5" fill="#b45309" font-weight="700" text-anchor="middle">South Indian</text>
      </svg>
    </div>
  `;
}

export function generateStudentKundaliHtml(details, chartData = null, lang = 'en', ganeshImgDataUrl = '') {
  const isHi = lang === 'hi' || lang === 'mr';
  const loc = getBabyLocale(lang);
  const pAbbr = (p) => loc.abbr?.[p] || String(p).slice(0, 2);
  const signLbl = (s) => lang === 'en' ? s : `${loc.signs?.[s] || s} (${s})`;

  const name = details.name?.trim() || 'Student';
  const dob = details.dob || '2012-01-01';
  const tob = details.tob || '12:00';
  const pob = details.pob || 'New Delhi, India';
  const grade = details.grade?.trim() || '';
  const isSouth = details.chartStyle === 'south' || (!details.chartStyle && ['ta', 'te', 'kn', 'ml'].includes(lang));
  const renderChart = (title, aIdx, hMap) => isSouth ? buildSouthSquareSvg(title, aIdx, hMap, 225) : buildNorthLotusSvg(title, aIdx, hMap, 225);

  const houses = chartData?.chart?.houses || chartData?.charts?.d1?.houses || chartData?.charts?.houses;
  const ascSign = houses?.[1]?.sign_name || houses?.['1']?.sign_name || chartData?.ascendant_sign || 'Aries';
  const ascIdx = getSignIdx(ascSign);
  const ascDeg = parseFloat(chartData?.chart?.ascendant_degree ?? chartData?.ascendant_degree ?? 15) % 30;

  const rawPlanets = chartData?.planet_positions || chartData?.planets || [];
  const order = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
  const planetList = [];
  const pByName = {};
  const d1Map = {}, d24Map = {}, d10Map = {};

  // Authentic Parashara Hora Shastra D10 (Dashamsha) & D24 (Chaturvimshamsha) calculators
  const calcD10Sign = (sIdx, degInSign) => {
    const part = Math.min(9, Math.max(0, Math.floor((degInSign % 30) / 3)));
    const isOddSign = (sIdx % 2 === 0); // 0=Aries (1st, odd), 1=Taurus (2nd, even)
    return isOddSign ? (sIdx + part) % 12 : (sIdx + 8 + part) % 12;
  };
  const calcD24Sign = (sIdx, degInSign) => {
    const part = Math.min(23, Math.max(0, Math.floor((degInSign % 30) / 1.25)));
    const isOddSign = (sIdx % 2 === 0);
    return isOddSign ? (4 + part) % 12 : (3 + part) % 12; // Leo (4) for odd, Cancer (3) for even
  };

  // Prefer Swiss Ephemeris D10 / D24 from backend if available, else exact Parashara math
  const d10Src = chartData?.charts?.d10 || chartData?.vargas?.d10 || chartData?.d10 || null;
  const d24Src = chartData?.charts?.d24 || chartData?.vargas?.d24 || chartData?.d24 || null;
  const d10AscFromApi = d10Src?.houses?.[1]?.sign_name || d10Src?.houses?.['1']?.sign_name || d10Src?.ascendant_sign || null;
  const d24AscFromApi = d24Src?.houses?.[1]?.sign_name || d24Src?.houses?.['1']?.sign_name || d24Src?.ascendant_sign || null;

  const d10AscIdx = d10AscFromApi ? getSignIdx(d10AscFromApi) : calcD10Sign(ascIdx, ascDeg);
  const d24AscIdx = d24AscFromApi ? getSignIdx(d24AscFromApi) : calcD24Sign(ascIdx, ascDeg);

  order.forEach((pName, idx) => {
    const found = Array.isArray(rawPlanets)
      ? rawPlanets.find(p => String(p.planet || p.name || '').toLowerCase() === pName.toLowerCase())
      : rawPlanets?.[pName];
    const sign = found?.sign || SIGNS[(ascIdx + idx) % 12];
    const sIdx = getSignIdx(sign);
    const house = Number(found?.house) || (((sIdx - ascIdx + 12) % 12) + 1);
    const deg = found?.degree !== undefined ? Number(found.degree).toFixed(2) : ((idx * 11.3 + 4.1) % 30).toFixed(2);
    const item = { name: pName, sign, sIdx, house, deg };
    planetList.push(item);
    pByName[pName] = item;
    if (!d1Map[house]) d1Map[house] = [];
    d1Map[house].push(pAbbr(pName));
  });

  const fillVargaMap = (srcObj, targetMap, vAscIdx, calcFn) => {
    const vHouses = srcObj?.houses;
    const vPlanets = srcObj?.planets || srcObj?.planet_positions;
    if (vHouses && typeof vHouses === 'object' && Object.values(vHouses).some(h => Array.isArray(h?.planets) && h.planets.length)) {
      for (let h = 1; h <= 12; h++) {
        const hObj = vHouses[h] || vHouses[String(h)];
        if (Array.isArray(hObj?.planets)) {
          targetMap[h] = hObj.planets.map(p => pAbbr(p.planet || p.name || p));
        }
      }
    } else if (Array.isArray(vPlanets) && vPlanets.length) {
      vPlanets.forEach(p => {
        const pn = p.planet || p.name;
        if (!pn) return;
        const psIdx = getSignIdx(p.sign || p.rashi);
        const vh = Number(p.house) || (((psIdx - vAscIdx + 12) % 12) + 1);
        if (!targetMap[vh]) targetMap[vh] = [];
        targetMap[vh].push(pAbbr(pn));
      });
    } else {
      planetList.forEach(p => {
        const vs = calcFn(p.sIdx, parseFloat(p.deg));
        const vh = ((vs - vAscIdx + 12) % 12) + 1;
        if (!targetMap[vh]) targetMap[vh] = [];
        targetMap[vh].push(pAbbr(p.name));
      });
    }
  };

  fillVargaMap(d10Src, d10Map, d10AscIdx, calcD10Sign);
  fillVargaMap(d24Src, d24Map, d24AscIdx, calcD24Sign);

  const fifthLord = SIGN_LORDS[SIGNS[(ascIdx + 4) % 12]];
  const tenthLord = SIGN_LORDS[SIGNS[(ascIdx + 9) % 12]];
  const moon = pByName.Moon;

  // Dynamic Stream & Career Scoring based on 5th/10th Lords & Planetary Placements
  const scoreStream = (favPlanets) => {
    let sc = 72;
    if (favPlanets.includes(fifthLord)) sc += 10;
    if (favPlanets.includes(tenthLord)) sc += 10;
    favPlanets.forEach(pn => {
      if ([1, 4, 5, 9, 10, 11].includes(pByName[pn]?.house)) sc += 3;
    });
    return Math.min(97, sc);
  };

  const streams = [
    {
      nameEn: 'Engineering, Computer Science, AI & Technology',
      nameHi: 'इंजीनियरिंग, कंप्यूटर साइंस, AI एवं टेक्नोलॉजी',
      score: scoreStream(['Mars', 'Saturn', 'Mercury', 'Rahu']),
      whyEn: 'Driven by analytical logic, technical precision & Mars–Mercury–Saturn synergy.',
      whyHi: 'तर्कशक्ति, तकनीकी समझ और मंगल-बुध-शनि के मजबूत योग पर आधारित।'
    },
    {
      nameEn: 'Commerce, Finance, CA, Management & Business',
      nameHi: 'कॉमर्स, फाइनेंस, CA, मैनेजमेंट एवं व्यापार',
      score: scoreStream(['Mercury', 'Jupiter', 'Venus']),
      whyEn: 'Strong numerical clarity, financial wisdom & Mercury–Jupiter–Venus support.',
      whyHi: 'गणितीय स्पष्टता, वित्तीय समझ और बुध-गुरु-शुक्र के शुभ प्रभाव पर आधारित।'
    },
    {
      nameEn: 'Civil Services (UPSC/IAS), Government & Law',
      nameHi: 'सिविल सेवा (UPSC/IAS), सरकारी नौकरी एवं कानून',
      score: scoreStream(['Sun', 'Jupiter', 'Saturn']),
      whyEn: 'Authority, discipline & leadership backed by Sun, Jupiter & Saturn.',
      whyHi: 'नेतृत्व क्षमता, अनुशासन और सूर्य-गुरु-शनि के राजयोग पर आधारित।'
    },
    {
      nameEn: 'Medical, Healthcare, Biotech & Life Sciences',
      nameHi: 'मेडिकल (MBBS), हेल्थकेयर एवं बायोटेक',
      score: scoreStream(['Sun', 'Mars', 'Moon', 'Ketu']),
      whyEn: 'Healing vitality, precision & service energy from Sun, Mars & Moon.',
      whyHi: 'सेवा भाव, सटीकता और सूर्य-मंगल-चंद्र की ऊर्जा पर आधारित।'
    },
    {
      nameEn: 'Arts, Design, Media, Architecture & Creative Fields',
      nameHi: 'कला, डिज़ाइन, मीडिया, आर्किटेक्चर एवं क्रिएटिव क्षेत्र',
      score: scoreStream(['Venus', 'Moon', 'Mercury', 'Rahu']),
      whyEn: 'Imagination, aesthetics & communication powered by Venus & Moon.',
      whyHi: 'रचनात्मकता, कल्पनाशक्ति और शुक्र-चंद्र की सौंदर्य ऊर्जा पर आधारित।'
    }
  ].sort((a, b) => b.score - a.score);

  // Vastu Study Direction based on Lagna Element
  const studyDir = [0, 4, 8].includes(ascIdx) ? 'East (पूर्व दिशा)' : [1, 5, 9].includes(ascIdx) ? 'North-East (ईशान कोण)' : [2, 6, 10].includes(ascIdx) ? 'North (उत्तर दिशा)' : 'North-East / East (ईशान / पूर्व)';

  // 8-Year Exam & Education Vimshottari Timeline
  const vSeq = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];
  const vYrs = { Ketu: 7, Venus: 20, Sun: 6, Moon: 10, Mars: 7, Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17 };
  const MS_YR = 365.25 * 24 * 3600 * 1000;
  const birthMs = new Date(`${dob}T12:00:00Z`).getTime() || Date.now();
  const moonLon = moon.sIdx * 30 + (parseFloat(moon.deg) % 30);
  const nakSpan = 360 / 27;
  const startIdx = Math.floor(moonLon / nakSpan) % 9;
  const fracElapsed = (moonLon % nakSpan) / nakSpan;
  const epochMs = birthMs - fracElapsed * vYrs[vSeq[startIdx]] * MS_YR;

  const getDashaAt = (tMs) => {
    let cur = epochMs;
    for (let i = 0; i < 12; i++) {
      const md = vSeq[(startIdx + i) % 9];
      const mdDur = vYrs[md] * MS_YR;
      if (tMs >= cur && tMs < cur + mdDur) {
        const mdIdx = vSeq.indexOf(md);
        let adC = cur;
        for (let j = 0; j < 9; j++) {
          const ad = vSeq[(mdIdx + j) % 9];
          const adDur = (mdDur * vYrs[ad]) / 120;
          if (tMs >= adC && tMs < adC + adDur) return `${md} – ${ad}`;
          adC += adDur;
        }
        return md;
      }
      cur += mdDur;
    }
    return 'Jupiter – Mercury';
  };

  const nowMs = Date.now();
  const curAge = Math.max(0, Math.floor((nowMs - birthMs) / MS_YR));
  const examRows = Array.from({ length: 6 }, (_, i) => {
    const tMs = nowMs + i * MS_YR;
    const yr = new Date(tMs).getUTCFullYear();
    const pair = getDashaAt(tMs + MS_YR * 0.4);
    const ad = (pair.split('–')[1] || 'Mercury').trim();
    const peak = ['Mercury', 'Jupiter', 'Sun', 'Venus', fifthLord, tenthLord].includes(ad);
    return `
      <tr style="${peak ? 'background:#ecfdf5;' : ''}">
        <td><strong>${isHi ? `आयु ${curAge + i} वर्ष` : `Age ${curAge + i} yrs`} (${yr})</strong></td>
        <td><strong>${esc(pair)}</strong></td>
        <td style="color:${peak ? '#065f46' : '#92400e'};font-weight:800;">${peak ? (isHi ? '★ श्रेष्ठ परीक्षा एवं सफलता वर्ष' : '★ Peak Exam & Merit Year') : (isHi ? 'अनुशासन एवं नियमित अभ्यास वर्ष' : 'Steady Focus & Discipline Year')}</td>
        <td style="font-size:12.5px;">${peak ? (isHi ? 'बोर्ड, प्रतियोगी परीक्षा एवं नए कौशल के लिए अत्यंत अनुकूल।' : 'Highly favorable for Boards, competitive exams & merit recognition.') : (isHi ? 'नियमित रिवीजन, समय प्रबंधन और तनाव से बचाव पर ध्यान दें।' : 'Focus on consistent revision, sleep routine & calm exam prep.')}</td>
      </tr>
    `;
  }).join('');

  return `<!DOCTYPE html>
<html lang="${esc(lang)}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(name)} — ${isHi ? 'विद्या एवं करियर कुंडली रिपोर्ट' : 'Child Study & Career Kundali Report'}</title>
  <style>
    * { box-sizing:border-box; }
    body { margin:0; font-family:${loc.font}; background:#fdf8f0; color:#1f2937; line-height:1.65; }
    .bar { position:sticky; top:0; z-index:50; background:linear-gradient(90deg,#1e3a8a,#4338ca); color:#fff; padding:10px 20px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; }
    .bar button { background:#fffbeb; color:#1e3a8a; border:1px solid #f59e0b; padding:7px 14px; border-radius:8px; font-weight:800; cursor:pointer; }
    .wrap { max-width:920px; margin:24px auto; padding:0 16px 40px; }
    .card {
      background:#fff;
      border:24px solid transparent;
      border-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120'%3E%3Crect x='6' y='6' width='108' height='108' fill='none' stroke='%23991b1b' stroke-width='2.2'/%3E%3Crect x='12' y='12' width='96' height='96' fill='none' stroke='%23b91c1c' stroke-width='1.2'/%3E%3Cg fill='%23991b1b'%3E%3Cpath d='M6,6 L30,6 C22,12 18,16 14,22 C18,18 22,18 26,14 C20,20 14,24 6,30 Z'/%3E%3Cpath d='M114,6 L90,6 C98,12 102,16 106,22 C102,18 98,18 94,14 C100,20 106,24 114,30 Z'/%3E%3Cpath d='M6,114 L30,114 C22,108 18,104 14,98 C18,102 22,102 26,106 C20,100 14,96 6,90 Z'/%3E%3Cpath d='M114,114 L90,114 C98,108 102,104 106,98 C102,102 98,102 94,106 C100,100 106,96 114,90 Z'/%3E%3C/g%3E%3C/svg%3E") 34 round;
      padding:22px 26px; margin-bottom:24px; box-shadow:0 8px 24px rgba(30,58,138,0.08); page-break-inside:avoid;
    }
    h1 { color:#1e3a8a; margin:6px 0; font-size:32px; }
    h2 { color:#9a3412; border-bottom:2px solid #fde68a; padding-bottom:6px; margin:0 0 14px; font-size:19px; }
    .pill { display:inline-block; background:#fef3c7; color:#7c2d12; border:1px solid #f59e0b; padding:5px 16px; border-radius:999px; font-weight:800; font-size:14px; margin:4px; }
    .box { background:#fffbeb; border:1px solid #fcd34d; border-radius:12px; padding:14px 16px; margin:10px 0; }
    table { width:100%; border-collapse:collapse; font-size:14px; margin:10px 0; }
    th, td { border:1px solid #e5e7eb; padding:8px 10px; text-align:left; }
    th { background:#fef3c7; color:#7c2d12; font-weight:800; }
    @media print { .bar { display:none !important; } body { background:#fff; } .card { box-shadow:none; } }
  </style>
</head>
<body>
  <div class="bar">
    <strong>🎓 ${esc(name)} — ${isHi ? 'विद्या एवं करियर कुंडली रिपोर्ट' : 'Child Study & Career Kundali Report'}</strong>
    <button onclick="window.print()">🖨️ ${esc(loc.printBtn)}</button>
  </div>

  <div class="wrap">
    <!-- Cover Page -->
    <section class="card" style="text-align:center;background:linear-gradient(180deg,#fffdf5,#eff6ff);page-break-after:always;">
      <div style="font-size:20px;color:#b45309;font-weight:800;">॥ ॐ श्री गणेशाय नमः • या कुन्देन्दुतुषारहारधवला ॥</div>
      <h1>${isHi ? 'विद्या एवं करियर कुंडली रिपोर्ट' : 'Child Study & Career Kundali'}</h1>
      <div class="pill">${esc(loc.forLabel)} ${esc(name)}${grade ? ` (${esc(grade)})` : ''} • ${esc(dob)} (${esc(tob)})</div>
      ${ganeshImgDataUrl ? `<div style="margin:14px auto;"><img src="${ganeshImgDataUrl}" alt="Lord Ganesha" style="width:190px;height:190px;object-fit:cover;border-radius:50%;border:4px solid #d97706;" /></div>` : ''}
      <div class="box" style="max-width:560px;margin:14px auto;text-align:left;">
        <table>
          <tr><th>Lagna / 5th Lord (Intellect)</th><td><strong>${esc(signLbl(ascSign))}</strong> • 5th Lord: <strong>${esc(fifthLord)}</strong></td></tr>
          <tr><th>10th Lord (Career) / Moon Sign</th><td>10th Lord: <strong>${esc(tenthLord)}</strong> • Moon: <strong>${esc(signLbl(moon.sign))}</strong></td></tr>
          <tr><th>Lucky Vastu Study Direction</th><td><strong>${esc(studyDir)}</strong></td></tr>
        </table>
      </div>
    </section>

    <!-- 1. Top Recommended Study Streams & Career Fields -->
    <section class="card">
      <h2>1. ${isHi ? 'सर्वश्रेष्ठ शिक्षा स्ट्रीम एवं करियर क्षेत्र (Top Stream Match)' : 'Best Study Streams & Career Fields (% Fit Score)'}</h2>
      <table>
        <thead><tr><th>${isHi ? 'शिक्षा / करियर क्षेत्र' : 'Study Stream & Career Field'}</th><th>${isHi ? 'अनुकूलता' : 'Fit Score'}</th><th>${isHi ? 'ज्योतिषीय कारण' : 'Astrological Reason'}</th></tr></thead>
        <tbody>
          ${streams.map((st, idx) => `
            <tr style="${idx < 2 ? 'background:#ecfdf5;' : ''}">
              <td><strong>${idx === 0 ? '🏆 ' : idx === 1 ? '⭐ ' : ''}${isHi ? st.nameHi : st.nameEn}</strong></td>
              <td><strong style="color:#065f46;font-size:15px;">${st.score}%</strong></td>
              <td style="font-size:13px;">${isHi ? st.whyHi : st.whyEn}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      <div class="box" style="margin-top:14px;background:#ecfdf5;border-color:#10b981;">
        <h3 style="margin:0 0 6px;color:#065f46;font-size:16px;">
          🏆 ${isHi ? `क्यों "${streams[0].nameHi}" ${name} के लिए सर्वश्रेष्ठ है?` : `Why "${streams[0].nameEn}" Is Best for ${name}`}
        </h3>
        <p style="margin:4px 0;font-size:14px;color:#064e3b;">
          ${isHi
            ? `${name} की <strong>${signLbl(ascSign)} लग्न</strong> कुंडली में <strong>पंचम भाव (बुद्धि व शिक्षा) के स्वामी ${fifthLord}</strong> (भाव ${pByName[fifthLord]?.house || 5}) और <strong>दशम भाव (करियर) के स्वामी ${tenthLord}</strong> (भाव ${pByName[tenthLord]?.house || 10}) की स्थिति अत्यंत प्रभावशाली है। साथ ही <strong>बुध (भाव ${pByName.Mercury?.house || 1})</strong>, <strong>गुरु (भाव ${pByName.Jupiter?.house || 1})</strong> एवं <strong>D24 शिक्षा कुंडली (${signLbl(SIGNS[d24AscIdx])})</strong> मिलकर <strong>${streams[0].nameHi} (${streams[0].score}%)</strong> में उच्च सफलता, स्पष्ट सोच और दीर्घकालिक करियर उन्नति का प्रबल योग बनाते हैं। वैकल्पिक रूप से <strong>${streams[1].nameHi} (${streams[1].score}%)</strong> भी बहुत अच्छा विकल्प रहेगा।`
            : `In ${name}'s <strong>${signLbl(ascSign)} Lagna</strong> chart, the combined strength of the <strong>5th Lord of Intellect (${fifthLord} in House ${pByName[fifthLord]?.house || 5})</strong> and <strong>10th Lord of Career (${tenthLord} in House ${pByName[tenthLord]?.house || 10})</strong>, supported by <strong>Mercury (House ${pByName.Mercury?.house || 1})</strong>, <strong>Jupiter (House ${pByName.Jupiter?.house || 1})</strong>, and the <strong>D24 Education Lagna (${signLbl(SIGNS[d24AscIdx])})</strong>, aligns most naturally with <strong>${streams[0].nameEn} (${streams[0].score}%)</strong>. This stream matches their innate learning style and long-term career growth, with <strong>${streams[1].nameEn} (${streams[1].score}%)</strong> as a strong secondary option.`}
        </p>
      </div>
    </section>

    <!-- 2. Education & Career Charts (D1, D24, D10) -->
    <section class="card">
      <h2>2. ${isHi ? 'लग्न (D1), चतुर्विंशांश (D24 शिक्षा) एवं दशमांश (D10 करियर) कुंडली' : 'Lagna (D1), Chaturvimshamsha (D24 Education) & Dashamsha (D10 Career)'}</h2>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:14px;justify-items:center;">
        ${renderChart(loc.chartD1, ascIdx, d1Map)}
        ${renderChart(isHi ? 'शिक्षा कुंडली (D24)' : 'Education Chart (D24)', d24AscIdx, d24Map)}
        ${renderChart(isHi ? 'करियर कुंडली (D10)' : 'Career Chart (D10)', d10AscIdx, d10Map)}
      </div>
    </section>

    <!-- 3. Upcoming 6-Year Board & Competitive Exam Dasha Timeline -->
    <section class="card">
      <h2>3. ${isHi ? 'आगामी 6 वर्षों का परीक्षा एवं दशा कैलेंडर' : 'Upcoming 6-Year Board & Competitive Exam Dasha Timeline'}</h2>
      <table>
        <thead><tr><th>${isHi ? 'आयु / वर्ष' : 'Age / Year'}</th><th>${isHi ? 'महादशा – अंतर्दशा' : 'Mahadasha – Antardasha'}</th><th>${isHi ? 'परीक्षा संकेत' : 'Exam Outlook'}</th><th>${isHi ? 'अध्ययन सुझाव' : 'Study Guidance'}</th></tr></thead>
        <tbody>${examRows}</tbody>
      </table>
    </section>

    <!-- 4. Focus, Memory, Student Health & Saraswati Remedies -->
    <section class="card">
      <h2>4. ${isHi ? 'एकाग्रता, स्मरण शक्ति, छात्र स्वास्थ्य एवं सरस्वती उपाय' : 'Concentration, Memory, Student Health & Saraswati Remedies'}</h2>
      <div class="box">
        <ul>
          <li><strong>${isHi ? 'पढ़ाई की शुभ दिशा (वास्तु):' : 'Best Study Direction (Vastu):'}</strong> ${esc(studyDir)} — ${isHi ? 'इस दिशा की ओर मुख करके पढ़ने से एकाग्रता बढ़ती है।' : 'Facing this direction while studying improves focus and retention.'}</li>
          <li><strong>${isHi ? 'स्वास्थ्य एवं तनाव प्रबंधन:' : 'Student Health & Stress Balance:'}</strong> ${isHi ? 'नियमित 8 घंटे की नींद, सुबह की धूप और परीक्षा से पहले हल्का प्राणायाम चंद्रमा व बुध को बल देता है।' : 'Consistent 8-hour sleep, morning sunlight, and 5 minutes of deep breathing before exams strengthen Moon & Mercury.'}</li>
          <li><strong>${isHi ? 'शुभ सरस्वती एवं बुध मंत्र:' : 'Auspicious Saraswati & Focus Mantra:'}</strong> <em>"ॐ ऐं सरस्वत्यै नमः"</em> (11x before study) • ${isHi ? 'बुधवार को हरे फल या गाय को हरा चारा खिलाना अत्यंत शुभ है।' : 'Offering green grass/moong on Wednesdays strengthens Mercury (memory & math).'}</li>
        </ul>
      </div>
    </section>
  </div>
</body>
</html>`;
}
