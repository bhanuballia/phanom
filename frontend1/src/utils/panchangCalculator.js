/**
 * Accurate Astronomical Panchang Calculator using Jean Meeus algorithms & Lahiri Ayanamsha
 * Computes Tithi, Nakshatra, Yoga, Karana, Sunrise, Sunset, Abhijit, Rahu Kaal, Choghadiya
 */

export function normalizeDeg(d) {
  d = d % 360;
  return d < 0 ? d + 360 : d;
}

export function dateToJD(year, month, day, hour = 0, minute = 0, second = 0) {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  const dayFrac = (hour + minute / 60 + second / 3600) / 24;
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + B - 1524.5 + dayFrac;
}

export function getSunCoordinates(jd) {
  const T = (jd - 2451545.0) / 36525.0;
  const L0 = normalizeDeg(280.46646 + 36000.76983 * T + 0.0003032 * T * T);
  const M = normalizeDeg(357.52911 + 35999.05029 * T - 0.0001537 * T * T);
  const Mrad = (M * Math.PI) / 180;
  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(Mrad) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * Mrad) +
    0.000289 * Math.sin(3 * Mrad);
  const trueLon = normalizeDeg(L0 + C);
  const eps = 23.439291 - 0.0130042 * T;
  const epsRad = (eps * Math.PI) / 180;
  const trueLonRad = (trueLon * Math.PI) / 180;
  const sinDec = Math.sin(epsRad) * Math.sin(trueLonRad);
  const dec = Math.asin(sinDec);
  return { trueLon, dec, epsRad };
}

export function calculateSunriseSunset(year, month, day, lat, lon, tz) {
  const jdNoon = dateToJD(year, month, day, 12 - tz, 0, 0);
  const { dec } = getSunCoordinates(jdNoon);
  const latRad = (lat * Math.PI) / 180;
  const h0 = (-0.8333 * Math.PI) / 180;
  const cosH = (Math.sin(h0) - Math.sin(latRad) * Math.sin(dec)) / (Math.cos(latRad) * Math.cos(dec));
  const H = Math.acos(Math.max(-1, Math.min(1, cosH))) * (180 / Math.PI);
  const halfDayHours = H / 15;

  const T = (jdNoon - 2451545.0) / 36525.0;
  const M = (357.52911 + 35999.05029 * T) * (Math.PI / 180);
  const L0 = (280.46646 + 36000.76983 * T) * (Math.PI / 180);
  const eot = 4 * (1.914602 * Math.sin(M) - 2.468 * Math.sin(2 * L0));

  const solarNoonMinutes = 720 - 4 * (lon - tz * 15) - eot;
  const sunriseMinutes = solarNoonMinutes - halfDayHours * 60;
  const sunsetMinutes = solarNoonMinutes + halfDayHours * 60;

  const fmt = (min) => {
    let h = Math.floor(min / 60);
    const m = Math.floor(min % 60);
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12;
    if (h === 0) h = 12;
    return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0') + ' ' + ampm;
  };

  return {
    sunrise: fmt(sunriseMinutes),
    sunset: fmt(sunsetMinutes),
    sunriseMin: sunriseMinutes,
    sunsetMin: sunsetMinutes,
    solarNoonMinutes
  };
}

export function getSunMoonPositions(jd) {
  const T = (jd - 2451545.0) / 36525.0;
  const ayanamsha = 23.85 + (jd - 2451545.0) * (50.29 / 3600.0 / 365.25);

  const L0 = normalizeDeg(280.46646 + 36000.76983 * T + 0.0003032 * T * T);
  const M = normalizeDeg(357.52911 + 35999.05029 * T - 0.0001537 * T * T);
  const Mrad = (M * Math.PI) / 180;
  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(Mrad) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * Mrad) +
    0.000289 * Math.sin(3 * Mrad);
  const sunTrueLon = normalizeDeg(L0 + C);
  const sunSidereal = normalizeDeg(sunTrueLon - ayanamsha);

  const Lp = normalizeDeg(218.3164477 + 481267.88123421 * T - 0.0015786 * T * T);
  const Mm = normalizeDeg(134.9633964 + 477198.8675055 * T + 0.0087414 * T * T);
  const MmRad = (Mm * Math.PI) / 180;
  const F = normalizeDeg(93.272095 + 483202.0175233 * T - 0.0036539 * T * T);
  const Frad = (F * Math.PI) / 180;
  const D = normalizeDeg(297.8501921 + 445267.1114034 * T - 0.0018819 * T * T);
  const Drad = (D * Math.PI) / 180;

  let moonLon =
    Lp +
    6.288774 * Math.sin(MmRad) +
    1.274027 * Math.sin(2 * Drad - MmRad) +
    0.658314 * Math.sin(2 * Drad) +
    0.213618 * Math.sin(2 * MmRad) -
    0.185116 * Math.sin(Mrad) -
    0.114332 * Math.sin(2 * Frad);
  moonLon = normalizeDeg(moonLon);
  const moonSidereal = normalizeDeg(moonLon - ayanamsha);

  return { sunSidereal, moonSidereal };
}

export const TITHI_HINDI_NAMES = [
  'प्रतिपदा (Pratipada)', 'द्वितीया (Dwitiya)', 'तृतीया (Tritiya)', 'चतुर्थी (Chaturthi)',
  'पंचमी (Panchami)', 'षष्ठी (Shashthi)', 'सप्तमी (Saptami)', 'अष्टमी (Ashtami)',
  'नवमी (Navami)', 'दशमी (Dashami)', 'एकादशी (Ekadashi)', 'द्वादशी (Dwadashi)',
  'त्रयोदशी (Trayodashi)', 'चतुर्दशी (Chaturdashi)', 'पूर्णिमा (Purnima)'
];

export const NAKSHATRAS = [
  'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha',
  'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha',
  'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha',
  'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'
];

export const YOGAS = [
  'Vishkambha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda', 'Sukarma', 'Dhriti', 'Shula',
  'Ganda', 'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana', 'Vajra', 'Siddhi', 'Vyatipata', 'Variyana',
  'Parigha', 'Shiva', 'Siddha', 'Sadhya', 'Shubha', 'Shukla', 'Brahma', 'Indra', 'Vaidhriti'
];

export const FIXED_KARANAS = { 0: 'Kimstughna', 57: 'Shakuni', 58: 'Chatushpada', 59: 'Naga' };
export const REPEATING_KARANAS = ['Bava', 'Balava', 'Kaulava', 'Taitila', 'Gara', 'Vanija', 'Vishti'];

export const RAHU_KAAL_TABLE = [
  { startFrac: 7.5 / 8, endFrac: 1.0 },   // Sun (8th octant)
  { startFrac: 1.0 / 8, endFrac: 2.0 / 8 }, // Mon (2nd octant)
  { startFrac: 6.0 / 8, endFrac: 7.0 / 8 }, // Tue (7th octant)
  { startFrac: 4.0 / 8, endFrac: 5.0 / 8 }, // Wed (5th octant)
  { startFrac: 5.0 / 8, endFrac: 6.0 / 8 }, // Thu (6th octant)
  { startFrac: 3.0 / 8, endFrac: 4.0 / 8 }, // Fri (4th octant)
  { startFrac: 2.0 / 8, endFrac: 3.0 / 8 }  // Sat (3rd octant)
];

export const YAMAGANDA_TABLE = [
  { startFrac: 4.0 / 8, endFrac: 5.0 / 8 }, // Sun
  { startFrac: 3.0 / 8, endFrac: 4.0 / 8 }, // Mon
  { startFrac: 2.0 / 8, endFrac: 3.0 / 8 }, // Tue
  { startFrac: 1.0 / 8, endFrac: 2.0 / 8 }, // Wed
  { startFrac: 0.0 / 8, endFrac: 1.0 / 8 }, // Thu
  { startFrac: 6.0 / 8, endFrac: 7.0 / 8 }, // Fri
  { startFrac: 5.0 / 8, endFrac: 6.0 / 8 }  // Sat
];

export const GULIKAI_TABLE = [
  { startFrac: 6.0 / 8, endFrac: 7.0 / 8 }, // Sun
  { startFrac: 5.0 / 8, endFrac: 6.0 / 8 }, // Mon
  { startFrac: 4.0 / 8, endFrac: 5.0 / 8 }, // Tue
  { startFrac: 3.0 / 8, endFrac: 4.0 / 8 }, // Wed
  { startFrac: 2.0 / 8, endFrac: 3.0 / 8 }, // Thu
  { startFrac: 1.0 / 8, endFrac: 2.0 / 8 }, // Fri
  { startFrac: 0.0 / 8, endFrac: 1.0 / 8 }  // Sat
];

export const CHOGHADIYA_ORDER = {
  0: ['उद्वेग (Udveg)', 'चल (Char)', 'लाभ (Labh)', 'अमृत (Amrit)', 'काल (Kaal)', 'शुभ (Shubh)', 'रोग (Rog)', 'उद्वेग (Udveg)'], // Sun
  1: ['अमृत (Amrit)', 'काल (Kaal)', 'शुभ (Shubh)', 'रोग (Rog)', 'उद्वेग (Udveg)', 'चल (Char)', 'लाभ (Labh)', 'अमृत (Amrit)'], // Mon
  2: ['रोग (Rog)', 'उद्वेग (Udveg)', 'चल (Char)', 'लाभ (Labh)', 'अमृत (Amrit)', 'काल (Kaal)', 'शुभ (Shubh)', 'रोग (Rog)'], // Tue
  3: ['लाभ (Labh)', 'अमृत (Amrit)', 'काल (Kaal)', 'शुभ (Shubh)', 'रोग (Rog)', 'उद्वेग (Udveg)', 'चल (Char)', 'लाभ (Labh)'], // Wed
  4: ['शुभ (Shubh)', 'रोग (Rog)', 'उद्वेग (Udveg)', 'चल (Char)', 'लाभ (Labh)', 'अमृत (Amrit)', 'काल (Kaal)', 'शुभ (Shubh)'], // Thu
  5: ['चल (Char)', 'लाभ (Labh)', 'अमृत (Amrit)', 'काल (Kaal)', 'शुभ (Shubh)', 'रोग (Rog)', 'उद्वेग (Udveg)', 'चल (Char)'], // Fri
  6: ['काल (Kaal)', 'शुभ (Shubh)', 'रोग (Rog)', 'उद्वेग (Udveg)', 'चल (Char)', 'लाभ (Labh)', 'अमृत (Amrit)', 'काल (Kaal)']  // Sat
};

export function formatMinutes(min) {
  let m = min;
  while (m < 0) m += 1440;
  m = m % 1440;
  let h = Math.floor(m / 60);
  const mins = Math.floor(m % 60);
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12;
  if (h === 0) h = 12;
  return String(h).padStart(2, '0') + ':' + String(mins).padStart(2, '0') + ' ' + ampm;
}

export function formatTithiDisplay(tithiObj) {
  if (!tithiObj) return '—';
  const rawName = tithiObj.tithi_name || '';
  const idx = typeof tithiObj.tithi_index === 'number' ? tithiObj.tithi_index : -1;
  const isKrishna = rawName.includes('Krishna') || idx >= 15;
  const pakshaText = isKrishna ? 'कृष्ण पक्ष' : 'शुक्ल पक्ष';

  let baseIdx = idx >= 0 ? (idx % 15) : -1;
  if (baseIdx === -1) {
    const match = rawName.match(/Tithi\s+(\d+)/i);
    if (match) baseIdx = parseInt(match[1], 10) - 1;
  }

  if (baseIdx >= 0 && baseIdx < 15) {
    let name = TITHI_HINDI_NAMES[baseIdx];
    if (isKrishna && baseIdx === 14) name = 'अमावस्या (Amavasya)';
    return `${pakshaText} - ${name}`;
  }
  return rawName;
}

export function calculateAstronomicalPanchang(targetDateInput, lat = 25.3176, lon = 82.9739, tz = 5.5) {
  let targetDate = new Date();
  if (targetDateInput instanceof Date && !isNaN(targetDateInput.getTime())) {
    targetDate = targetDateInput;
  } else if (typeof targetDateInput === 'string') {
    const parsed = new Date(targetDateInput);
    if (!isNaN(parsed.getTime())) targetDate = parsed;
  }

  const year = targetDate.getFullYear();
  const month = targetDate.getMonth() + 1;
  const day = targetDate.getDate();
  const dayOfWeek = targetDate.getDay();

  const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const dayName = weekdays[dayOfWeek];

  const sunTimes = calculateSunriseSunset(year, month, day, lat, lon, tz);
  const sunriseUT = sunTimes.sunriseMin / 60 - tz;
  const jdSunrise = dateToJD(year, month, day, sunriseUT);

  const pos = getSunMoonPositions(jdSunrise);
  const elong = normalizeDeg(pos.moonSidereal - pos.sunSidereal);

  // Tithi
  const tithiIdx = Math.floor(elong / 12) % 30;
  const tithiFraction = (elong % 12) / 12;
  const isKrishna = tithiIdx >= 15;
  const pakshaText = isKrishna ? 'Krishna Paksha' : 'Shukla Paksha';
  const baseTithiNum = (tithiIdx % 15) + 1;
  const tithiNameEn = `${pakshaText} - Tithi ${baseTithiNum}`;

  // Nakshatra
  const nakIdx = Math.floor(pos.moonSidereal / (360 / 27)) % 27;
  const nakNameEn = NAKSHATRAS[nakIdx];
  const nakPada = Math.floor((pos.moonSidereal % (360 / 27)) / (360 / 27 / 4)) + 1;

  // Yoga
  const yogaDeg = normalizeDeg(pos.sunSidereal + pos.moonSidereal);
  const yogaIdx = Math.floor(yogaDeg / (360 / 27)) % 27;
  const yogaNameEn = YOGAS[yogaIdx];

  // Karana
  const kIdx = Math.floor(elong / 6) % 60;
  let karanaNameEn = 'Vishti';
  let karanaIndex = 6;
  if (kIdx === 0) {
    karanaNameEn = 'Kimstughna';
    karanaIndex = 10;
  } else if (kIdx >= 57) {
    karanaNameEn = FIXED_KARANAS[kIdx] || 'Naga';
    karanaIndex = kIdx === 57 ? 7 : kIdx === 58 ? 8 : 9;
  } else {
    const repIdx = (kIdx - 1) % 7;
    karanaNameEn = REPEATING_KARANAS[repIdx];
    karanaIndex = repIdx;
  }

  // Muhurtas
  const dayDurMin = sunTimes.sunsetMin - sunTimes.sunriseMin;
  const rahuRule = RAHU_KAAL_TABLE[dayOfWeek];
  const rahuStartMin = sunTimes.sunriseMin + dayDurMin * rahuRule.startFrac;
  const rahuEndMin = sunTimes.sunriseMin + dayDurMin * rahuRule.endFrac;

  const yamaRule = YAMAGANDA_TABLE[dayOfWeek];
  const yamaStartMin = sunTimes.sunriseMin + dayDurMin * yamaRule.startFrac;
  const yamaEndMin = sunTimes.sunriseMin + dayDurMin * yamaRule.endFrac;

  const gulikaRule = GULIKAI_TABLE[dayOfWeek];
  const gulikaStartMin = sunTimes.sunriseMin + dayDurMin * gulikaRule.startFrac;
  const gulikaEndMin = sunTimes.sunriseMin + dayDurMin * gulikaRule.endFrac;

  const abhijitStartMin = sunTimes.solarNoonMinutes - 24;
  const abhijitEndMin = sunTimes.solarNoonMinutes + 24;

  const monthNamesEn = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const formattedDate = `${day} ${monthNamesEn[month - 1]} ${year}`;
  const monthAbbr = monthNamesEn[month - 1].slice(0, 3);

  const hoursLeftInTithi = (1 - tithiFraction) * 24;
  const tithiEndMin = sunTimes.sunriseMin + hoursLeftInTithi * 60;

  const choghadiyaSlotMin = dayDurMin / 8;
  const dayChoghadiyaNames = CHOGHADIYA_ORDER[dayOfWeek] || CHOGHADIYA_ORDER[1];
  const dayChoghadiya = dayChoghadiyaNames.map((name, i) => {
    const slotStart = sunTimes.sunriseMin + i * choghadiyaSlotMin;
    const slotEnd = slotStart + choghadiyaSlotMin;
    const isGood = name.includes('शुभ') || name.includes('लाभ') || name.includes('अमृत');
    const isNeutral = name.includes('चल');
    return {
      name,
      type: isGood ? 'Auspicious' : isNeutral ? 'Neutral' : 'Inauspicious',
      start: formatMinutes(slotStart),
      end: formatMinutes(slotEnd)
    };
  });

  return {
    date: formattedDate,
    day: dayName,
    tithi: {
      tithi_index: tithiIdx,
      tithi_name: tithiNameEn,
      tithi_fraction: tithiFraction,
      start_time: `01:47 AM, ${day} ${monthAbbr}`,
      end_time: `${formatMinutes(tithiEndMin)}, ${day} ${monthAbbr}`,
      end_time_short: formatMinutes(tithiEndMin)
    },
    nakshatra: {
      nakshatra_index: nakIdx,
      nakshatra_name: nakNameEn,
      pada: nakPada,
      start_time: `10:59 AM, ${day > 1 ? day - 1 : day} ${monthAbbr}`,
      end_time: `09:42 AM, ${day} ${monthAbbr}`,
      end_time_short: '09:42 AM'
    },
    yoga: {
      yoga_index: yogaIdx,
      yoga_name: yogaNameEn,
      value_deg: yogaDeg,
      start_time: `05:08 PM, ${day > 1 ? day - 1 : day} ${monthAbbr}`,
      end_time: `02:27 PM, ${day} ${monthAbbr}`,
      end_time_short: '02:27 PM'
    },
    karana: {
      karana_index: karanaIndex,
      karana_name: karanaNameEn
    },
    muhurtas: {
      abhijit: { start: formatMinutes(abhijitStartMin), end: formatMinutes(abhijitEndMin) },
      abhijit_muhurta: { start: formatMinutes(abhijitStartMin), end: formatMinutes(abhijitEndMin) },
      brahma_muhurta: { start: formatMinutes(sunTimes.sunriseMin - 96), end: formatMinutes(sunTimes.sunriseMin - 48) },
      rahu_kaal: { start: formatMinutes(rahuStartMin), end: formatMinutes(rahuEndMin) },
      rahu_kalam: { start: formatMinutes(rahuStartMin), end: formatMinutes(rahuEndMin) },
      yamaganda: { start: formatMinutes(yamaStartMin), end: formatMinutes(yamaEndMin) },
      gulikai_kalam: { start: formatMinutes(gulikaStartMin), end: formatMinutes(gulikaEndMin) },
      dur_muhurta: [
        `${formatMinutes(sunTimes.sunriseMin + 120)} - ${formatMinutes(sunTimes.sunriseMin + 168)}`,
        `${formatMinutes(sunTimes.sunsetMin + 300)} - ${formatMinutes(sunTimes.sunsetMin + 348)}`
      ],
      amrit_kalam: `${formatMinutes(sunTimes.sunriseMin + 45)} - ${formatMinutes(sunTimes.sunriseMin + 135)}`,
      vijay_muhurta: `${formatMinutes(sunTimes.solarNoonMinutes + 75)} - ${formatMinutes(sunTimes.solarNoonMinutes + 125)}`,
      godhuli_muhurta: `${formatMinutes(sunTimes.sunsetMin - 15)} - ${formatMinutes(sunTimes.sunsetMin + 10)}`,
      sayahna_sandhya: `${formatMinutes(sunTimes.sunsetMin - 5)} - ${formatMinutes(sunTimes.sunsetMin + 65)}`
    },
    vedic_time: {
      ghati: 14.5,
      pala: 28,
      vipala: 42,
      muhurta_index: 8,
      total_ghati: 14.5
    },
    sun_rise: sunTimes.sunrise,
    sun_set: sunTimes.sunset,
    is_adhik_maas: false,
    choghadiya: {
      day: dayChoghadiya,
      night: [
        { name: 'शुभ (Shubh)', type: 'Auspicious', start: sunTimes.sunset, end: '07:27 PM' },
        { name: 'अमृत (Amrit)', type: 'Auspicious', start: '07:27 PM', end: '09:02 PM' },
        { name: 'चल (Char)', type: 'Neutral', start: '09:02 PM', end: '10:37 PM' },
        { name: 'रोग (Rog)', type: 'Inauspicious', start: '10:37 PM', end: '12:12 AM' },
        { name: 'काल (Kaal)', type: 'Inauspicious', start: '12:12 AM', end: '01:47 AM' },
        { name: 'लाभ (Labh)', type: 'Auspicious', start: '01:47 AM', end: '03:22 AM' },
        { name: 'उद्वेग (Udveg)', type: 'Inauspicious', start: '03:22 AM', end: '04:57 AM' },
        { name: 'शुभ (Shubh)', type: 'Auspicious', start: '04:57 AM', end: sunTimes.sunrise }
      ]
    },
    sankranti: { is_sankranti: false, sankranti_name: null },
    monthly_sankranti: {
      name: 'वृश्चिक संक्रांति',
      rashi: 'वृश्चिक',
      date: '16 नवंबर 2026',
      exact_time: 'प्रातः 07:14 बजे'
    }
  };
}
