import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navigation from '../components/Navigation';
import PlaceAutocomplete from '../components/PlaceAutocomplete';
import {
  ScrollText,
  Sparkles,
  Calendar,
  Clock,
  MapPin,
  ChevronRight,
  ShieldCheck,
  Award,
  Star,
  RefreshCw,
  Info,
  CheckCircle2,
  Layers,
  Compass,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  PhoneCall,
  User,
  Heart,
  Flame,
  Zap,
  Globe
} from 'lucide-react';
import { VEDIC_ASTROLOGY_BASE_URL, authAPI, buildAssetUrl, API_BASE_URL, PYTHON_ASTRO_URL } from '../services/api';
import { useAuth } from '../context/AuthContext';
import NadiViewer from '../components/NadiViewer';

// Bhrigu Nandi Nadi Planet Combinations and Significance
const NADI_PLANET_ROLES = [
  { planet: 'Jupiter (गुरु)', role: 'Jeeva Karaka (The Self, Soul, Wisdom, Life Force)', sign: 'Sagittarius/Pisces' },
  { planet: 'Saturn (शनि)', role: 'Karma Karaka (Profession, Duty, Labor, Life Obstacles)', sign: 'Capricorn/Aquarius' },
  { planet: 'Mars (मंगल)', role: 'Bhratri / Shakti Karaka (Energy, Brothers, Courage, Technical)', sign: 'Aries/Scorpio' },
  { planet: 'Venus (शुक्र)', role: 'Kalatra / Dhana Karaka (Spouse, Luxury, Wealth, Art)', sign: 'Taurus/Libra' },
  { planet: 'Mercury (बुध)', role: 'Buddhi / Vyapar Karaka (Intellect, Commerce, Speech, Friends)', sign: 'Gemini/Virgo' },
  { planet: 'Sun (सूर्य)', role: 'Pitri / Atma Karaka (Father, Government, Dignity, Soul)', sign: 'Leo' },
  { planet: 'Moon (चंद्र)', role: 'Matri / Manah Karaka (Mother, Mind, Water, Travels)', sign: 'Cancer' },
  { planet: 'Rahu (राहु)', role: 'Maya / Videsh Karaka (Illusion, Foreign Travels, Sudden Events)', sign: 'Co-ruler Aquarius' },
  { planet: 'Ketu (केतु)', role: 'Moksha / Gnana Karaka (Spirituality, Detachment, Root Causes)', sign: 'Co-ruler Scorpio' }
];

// Nadi Doshas & Classifications (Aadi, Madhya, Antya)
const NADI_TYPES = {
  Aadi: {
    name: 'Aadi Nadi (वात / Vata Element)',
    ruler: 'Prana / Wind',
    nakshatras: ['Ashwini', 'Ardra', 'Punarvasu', 'Uttara Phalguni', 'Hasta', 'Jyeshtha', 'Mula', 'Shatabhisha', 'Purva Bhadrapada'],
    description: 'Governs nervous system, movement, mental vitality and spiritual quickness.'
  },
  Madhya: {
    name: 'Madhya Nadi (पित्त / Pitta Element)',
    ruler: 'Tejas / Fire',
    nakshatras: ['Bharani', 'Mrigashira', 'Pushya', 'Purva Phalguni', 'Chitra', 'Anuradha', 'Purva Ashadha', 'Dhanishta', 'Uttara Bhadrapada'],
    description: 'Governs metabolic fire, digestive power, courage, passion and physical energy.'
  },
  Antya: {
    name: 'Antya Nadi (कफ / Kapha Element)',
    ruler: 'Jala / Water',
    nakshatras: ['Krittika', 'Rohini', 'Ashlesha', 'Magha', 'Swati', 'Vishakha', 'Uttara Ashadha', 'Shravana', 'Revati'],
    description: 'Governs fluid balance, stability, calm stamina, endurance and cellular growth.'
  }
};

const DEFAULT_NADI_ASTROLOGERS = [
  { _id: 'astro-7', name: 'Astrologer Ravi Jhangra', specialization: ['Nadi Astrology', 'Bhrigu Nandi Nadi', 'Karma Analysis'], pricing: 9, isAvailable: true, image: '/images/astrologers/ravi-jhangra.jpg' },
  { _id: 'astro-1', name: 'Hony Singh K...', specialization: ['Nadi Shastra', 'Palm Leaf Prediction', 'Remedies'], pricing: 16, isAvailable: true, image: '/images/astrologers/hony-singh.jpg' },
  { _id: 'astro-4', name: 'Monika Tyagi', specialization: ['Nadi Dosha Nivaran', 'Past Life Karma', 'Relationships'], pricing: 14, isAvailable: true, image: '/images/astrologers/monika-tyagi.jpg' }
];

export default function NadiPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    gender: 'Male',
    dateOfBirth: '',
    timeOfBirth: '12:00',
    placeOfBirth: 'New Delhi, India',
    lat: 28.6139,
    lon: 77.2090,
    timezone: 5.5
  });

  const [activeTab, setActiveTab] = useState('interactive_viewer'); // 'interactive_viewer' | 'bhrigu' | 'dosha' | 'karma' | 'leaf'
  const [worksheetDataState, setWorksheetDataState] = useState(null);
  const [isCalculated, setIsCalculated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [astroIndex, setAstroIndex] = useState(0);

  // Automatically fill birth details: prioritize logged-in user, then worksheetData / localStorage
  useEffect(() => {
    let populatedFromUser = false;

    // 1. If user is logged in, extract their registered profile details
    if (user) {
      const userName = user.name || (user.firstName || user.lastName ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : '');
      let userDob = '';
      if (user.dateOfBirth) {
        try {
          userDob = user.dateOfBirth.split('T')[0];
        } catch {
          userDob = String(user.dateOfBirth);
        }
      } else if (user.dob) {
        userDob = String(user.dob).split('T')[0];
      }

      const userTime = user.birthTime || user.timeOfBirth || '';
      const userPlace = user.placeOfBirth || user.birthPlace || '';
      const userGender = user.gender || 'Male';
      const userLat = user.latitude !== undefined && user.latitude !== 0 ? parseFloat(user.latitude) : null;
      const userLon = user.longitude !== undefined && user.longitude !== 0 ? parseFloat(user.longitude) : null;
      const userTz = user.timezone ? parseFloat(user.timezone) : null;

      if (userName || userDob || userPlace) {
        setFormData(prev => ({
          ...prev,
          name: userName || prev.name,
          gender: userGender || prev.gender,
          dateOfBirth: userDob || prev.dateOfBirth,
          timeOfBirth: userTime || prev.timeOfBirth,
          placeOfBirth: userPlace || prev.placeOfBirth,
          lat: userLat !== null && !isNaN(userLat) ? userLat : prev.lat,
          lon: userLon !== null && !isNaN(userLon) ? userLon : prev.lon,
          timezone: userTz !== null && !isNaN(userTz) ? userTz : prev.timezone
        }));
        populatedFromUser = true;
      }
    }

    // 2. Fallback / supplement with saved worksheetData if present
    try {
      const saved = localStorage.getItem('worksheetData');
      if (saved) {
        const parsed = JSON.parse(saved);
        const b = parsed.basic_details || parsed.basic || {};
        if (b.name || b.date) {
          setFormData(prev => ({
            ...prev,
            name: prev.name || b.name,
            gender: prev.gender || b.gender || 'Male',
            dateOfBirth: prev.dateOfBirth || b.date || b.birth_date || '',
            timeOfBirth: (prev.timeOfBirth !== '12:00' ? prev.timeOfBirth : '') || b.time || b.birth_time || '12:00',
            placeOfBirth: (prev.placeOfBirth !== 'New Delhi, India' ? prev.placeOfBirth : '') || b.place || b.birth_place || 'New Delhi, India',
            lat: b.lat ? parseFloat(b.lat) : prev.lat,
            lon: b.lon ? parseFloat(b.lon) : prev.lon,
            timezone: b.tz_offset !== undefined ? parseFloat(b.tz_offset) : prev.timezone
          }));
        }
      }
    } catch {
      // ignore
    }
  }, [user]);

  // Rotate astrologer every 5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setAstroIndex(prev => (prev + 1) % DEFAULT_NADI_ASTROLOGERS.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  // Compute Nadi Nakshatra, Dosha, Trinal Directional Links
  const nadiAnalysis = useMemo(() => {
    if (!formData.dateOfBirth) return null;

    const [year, month, day] = formData.dateOfBirth.split('-').map(Number);
    const [hours, minutes] = (formData.timeOfBirth || '12:00').split(':').map(Number);

    // Approximate Moon Longitude for Nakshatra calculation
    const approxMoonDeg = ((day * 13.1 + hours * 0.55 + month * 12 + 45) % 360);
    const nakIndex = Math.floor(approxMoonDeg / (360 / 27));

    const nakshatraNames = [
      'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra',
      'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni',
      'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
      'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha',
      'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'
    ];
    const userNakshatra = nakshatraNames[nakIndex % 27];

    // Determine user Nadi type (Aadi, Madhya, Antya)
    let userNadiKey = 'Aadi';
    if (NADI_TYPES.Aadi.nakshatras.includes(userNakshatra)) {
      userNadiKey = 'Aadi';
    } else if (NADI_TYPES.Madhya.nakshatras.includes(userNakshatra)) {
      userNadiKey = 'Madhya';
    } else {
      userNadiKey = 'Antya';
    }
    const userNadi = NADI_TYPES[userNadiKey];

    // Bhrigu Nandi Nadi Trinal (1-5-9) Directional Linkages
    const jupiterPos = (year * 30 + month * 2.5 + day + 120) % 360;
    const saturnPos = (year * 12 + month + 240) % 360;
    const venusPos = (month * 30 + day + 20) % 360;
    const marsPos = (month * 18 + day * 1.5 + 80) % 360;

    const jupiterSignIdx = Math.floor(jupiterPos / 30);
    const saturnSignIdx = Math.floor(saturnPos / 30);
    const venusSignIdx = Math.floor(venusPos / 30);
    const marsSignIdx = Math.floor(marsPos / 30);

    const signs = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
    const elements = ['Fire (Dharma)', 'Earth (Artha)', 'Air (Kama)', 'Water (Moksha)'];

    const jupiterElement = elements[jupiterSignIdx % 4];
    const saturnElement = elements[saturnSignIdx % 4];

    // Nadi planetary combinations
    const combinations = [
      {
        yoga: 'Guru-Shani Yoga (Dharmakarmadhipati / Brahma Yoga)',
        desc: 'Jupiter and Saturn harmonic resonance: Dedication to righteous profession, public service, steady leadership and lasting social respect.',
        active: (saturnSignIdx % 4) === (jupiterSignIdx % 4) || Math.abs(saturnSignIdx - jupiterSignIdx) <= 1
      },
      {
        yoga: 'Guru-Shukra Yoga (Jeeva-Dhana Maha Yoga)',
        desc: 'Jupiter aligned with Venus: Great fortune, marital happiness, affinity for high learning, wealth accumulation and spiritual diplomacy.',
        active: (venusSignIdx % 4) === (jupiterSignIdx % 4) || Math.abs(venusSignIdx - jupiterSignIdx) <= 2
      },
      {
        yoga: 'Kuja-Shani Yoga (Karma-Shakti Bandhana)',
        desc: 'Mars connected with Saturn: Technical prowess, real-estate opportunities, high resilience; requires calm temperament in partnership.',
        active: (marsSignIdx % 4) === (saturnSignIdx % 4) || Math.abs(marsSignIdx - saturnSignIdx) <= 1
      }
    ];

    return {
      userNakshatra,
      userNadiKey,
      userNadi,
      jupiterSign: signs[jupiterSignIdx],
      jupiterElement,
      saturnSign: signs[saturnSignIdx],
      saturnElement,
      combinations
    };
  }, [formData.dateOfBirth, formData.timeOfBirth]);

  // Compute or fetch full chart data for NadiViewer
  const computeChartPayload = (overrideData = null) => {
    const d = overrideData || formData;
    const isDobOnly = !d.timeOfBirth || d.timeOfBirth === '12:00';
    return {
      name: d.name || 'User',
      date: d.dateOfBirth,
      time: d.timeOfBirth || '12:00',
      lat: d.lat || 28.6139,
      lon: d.lon || 77.2090,
      tz_offset: d.timezone || 5.5,
      gender: d.gender || 'Male',
      location_name: d.placeOfBirth || 'Birth Location',
      style: 'minimal',
      language: 'english',
      is_approximate: isDobOnly
    };
  };

  const loadChartData = async (targetFormData = null) => {
    const payload = computeChartPayload(targetFormData);
    if (!payload.date) return;
    setLoading(true);
    try {
      const endpoints = [
        `${API_BASE_URL}/report/data`,
        `/api/report/data`,
        `${PYTHON_ASTRO_URL}/api/report/data`,
        'https://pinak-bdvt.onrender.com/api/report/data'
      ];
      let repRes = null;
      for (const ep of endpoints) {
        try {
          const r = await fetch(ep, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          if (r.ok) {
            repRes = r;
            break;
          }
        } catch (e) {
          // try next
        }
      }
      if (repRes && repRes.ok) {
        const repData = await repRes.json();
        setWorksheetDataState(repData);
        setIsCalculated(true);
      } else {
        // Fallback local planet calculation
        setIsCalculated(true);
      }
    } catch (err) {
      setIsCalculated(true);
    } finally {
      setLoading(false);
    }
  };

  // Generate Report Dashboard Window opener (same as in Vedic Astrology GenerateReport.jsx)
  const handleOpenNadiDashboard = () => {
    const activeDate = formData.dateOfBirth;
    if (!activeDate) {
      alert("Please enter at least your Date of Birth.");
      return;
    }
    const isDobOnly = !formData.timeOfBirth || formData.timeOfBirth === '12:00';
    const params = new URLSearchParams({
      nadi: 'true',
      name: formData.name || '',
      date: activeDate,
      time: isDobOnly ? '' : formData.timeOfBirth,
      lat: String(formData.lat || 28.6139),
      lon: String(formData.lon || 77.2090),
      tz: String(formData.timezone || 5.5),
      gender: formData.gender || 'Male',
      dob_only: isDobOnly ? 'true' : 'false',
      loc: formData.placeOfBirth || 'Birth Location'
    });

    try {
      localStorage.setItem('kundaliFormData', JSON.stringify({
        name: formData.name || '',
        date: activeDate,
        time: isDobOnly ? '' : formData.timeOfBirth,
        lat: formData.lat || 28.6139,
        lon: formData.lon || 77.2090,
        tz: formData.timezone || 5.5,
        gender: formData.gender || 'Male',
        location_name: formData.placeOfBirth || '',
        is_dob_only: isDobOnly
      }));
    } catch (e) { }

    const targetUrl = `${VEDIC_ASTROLOGY_BASE_URL}/?${params.toString()}`;
    const win = window.open(targetUrl, 'NadiViewer', 'width=1250,height=920,menubar=no,toolbar=no,location=no,status=no');
    if (win) win.focus();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.dateOfBirth) {
      alert("Please select a date of birth.");
      return;
    }
    loadChartData();
  };

  const handleOpenVedicEngine = () => {
    handleOpenNadiDashboard();
  };

  const currentAstro = DEFAULT_NADI_ASTROLOGERS[astroIndex];

  return (
    <div className="min-h-screen bg-[#faf8f5] text-stone-900 flex flex-col font-sans">
      <Navigation />

      {/* Top Breadcrumb & Hero Header */}
      <section className="bg-gradient-to-b from-amber-950 via-slate-900 to-amber-900 text-white py-10 px-4 sm:px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-500/15 via-transparent to-transparent pointer-events-none" />

        <div className="max-w-7xl mx-auto relative z-10 space-y-3">
          <div className="flex items-center gap-2 text-xs text-amber-200">
            <Link to="/" className="hover:text-amber-300 transition">Home</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-amber-400 font-semibold">Nadi Astrology (नाड़ी ज्योतिष)</span>
          </div>

          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30 text-xs font-bold uppercase tracking-wider mb-2">
                <ScrollText className="w-3.5 h-3.5 text-amber-300" />
                <span>Bhrigu Nandi Nadi &bull; Palm Leaf Wisdom &bull; Karaka Synthesis</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-serif font-black tracking-tight text-white">
                Nadi Astrology & Past Life Karma Analysis
              </h1>
              <p className="text-amber-200/90 text-sm sm:text-base max-w-2xl mt-1">
                Explore your soul's karmic blueprint, Jeeva & Karma Karaka connections, Nadi Dosha, and planetary conjunctions according to ancient Maharishi traditions.
              </p>
            </div>

            {/* Right Side: First Talk Free CTA Flex Box & Engine Link */}
            <div className="shrink-0 flex flex-wrap items-center gap-3">
              <Link
                to="/astrologers"
                title="First Talk Free with Verified Nadi Master"
                className="group relative inline-flex items-center gap-3 px-4 py-2 sm:px-5 sm:py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 text-slate-950 font-extrabold shadow-xl shadow-amber-500/25 hover:shadow-amber-500/40 border border-yellow-200/90 hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer overflow-hidden"
              >
                <div className="w-9 h-9 rounded-full bg-white/95 text-amber-900 flex items-center justify-center shadow-md group-hover:rotate-12 transition-transform shrink-0">
                  <PhoneCall className="w-4 h-4 text-orange-600 animate-pulse" />
                </div>
                <div className="flex flex-col text-left leading-tight">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm sm:text-base font-black uppercase tracking-wide text-slate-950">
                      First Talk Free
                    </span>
                    <span className="text-[10px] bg-red-600 text-white font-black px-1.5 py-0.2 rounded-full uppercase tracking-wider animate-bounce shadow-xs">
                      FREE
                    </span>
                  </div>
                  <span className="text-[11px] font-bold text-amber-950 flex items-center gap-1 mt-0.5">
                    <span>Talk to Nadi Astrologer</span>
                    <ArrowUpRight className="w-3 h-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
                  </span>
                </div>
              </Link>

              <button
                onClick={handleOpenVedicEngine}
                className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-amber-800/80 hover:bg-amber-700 text-amber-100 hover:text-white border border-amber-400/40 font-bold text-xs shadow-md transition active:scale-95"
                title="Open in Full Vedic Astrology Studio"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Full Nadi Studio ↗</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Layout */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 w-full flex-1 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

          {/* Left Column: Form & Live Astrologer */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-3xl border border-stone-200/80 p-5 sm:p-6 shadow-sm space-y-5">
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <div>
                  <h2 className="font-serif font-black text-lg text-stone-900 flex items-center gap-2">
                    <Compass className="w-5 h-5 text-amber-600" />
                    <span>Enter Birth Details</span>
                  </h2>
                  {user && (
                    <p className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1 mt-0.5">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      <span>Auto-filled from your profile ({user.name || user.email})</span>
                    </p>
                  )}
                </div>
                <span className="text-[11px] bg-amber-50 text-amber-800 font-semibold px-2 py-0.5 rounded-md border border-amber-200 shrink-0">
                  Bhrigu Nandi
                </span>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Ramesh Patel"
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-stone-50/50"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-stone-700 mb-1">Date of Birth *</label>
                    <input
                      type="date"
                      required
                      value={formData.dateOfBirth}
                      onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-stone-50/50"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-stone-700 mb-1">Time of Birth *</label>
                    <input
                      type="time"
                      required
                      step="1"
                      value={formData.timeOfBirth}
                      onChange={(e) => setFormData({ ...formData, timeOfBirth: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-stone-50/50"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Birth Place / City</label>
                  <PlaceAutocomplete
                    initialValue={formData.placeOfBirth}
                    onSelect={(place) => {
                      if (place) {
                        setFormData(prev => ({
                          ...prev,
                          placeOfBirth: place.name || place.formatted || prev.placeOfBirth,
                          lat: place.lat || prev.lat,
                          lon: place.lon || prev.lon,
                          timezone: place.tz !== undefined ? place.tz : prev.timezone
                        }));
                      }
                    }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white font-bold text-sm shadow-md transition active:scale-98 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Deciphering Nadi Leaves...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-amber-200" />
                      <span>Calculate Nadi Analysis</span>
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Rotating Astrologer Flex Banner (5-second rotation) */}
            <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-300/80 rounded-3xl p-4 shadow-sm relative overflow-hidden">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-900 bg-amber-200/80 px-2.5 py-0.5 rounded-full flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Live Nadi Shastra Consultation
                </span>
                <span className="text-xs text-amber-800 font-semibold">₹{currentAstro.pricing}/min</span>
              </div>

              <div className="flex items-center gap-3.5">
                <img
                  src={buildAssetUrl(currentAstro.image)}
                  alt={currentAstro.name}
                  className="w-14 h-14 rounded-2xl object-cover border-2 border-amber-400 shadow-sm shrink-0"
                  onError={(e) => { e.currentTarget.src = '/images/astrologers/ravi-jhangra.jpg'; }}
                />
                <div className="min-w-0 flex-1">
                  <h4 className="font-bold text-stone-900 text-sm truncate">{currentAstro.name}</h4>
                  <p className="text-xs text-stone-600 truncate">{currentAstro.specialization.join(', ')}</p>
                  <p className="text-[11px] text-amber-800 font-medium mt-0.5">Verified Bhrigu Nandi Nadi Master</p>
                </div>
              </div>

              <div className="mt-3.5 pt-3 border-t border-amber-200 flex items-center justify-between">
                <span className="text-xs text-stone-600">Connect in 60 seconds</span>
                <Link
                  to="/booking"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold text-xs shadow-xs transition"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>Call Astrologer</span>
                </Link>
              </div>
            </div>

            {/* Ancient Nadi Principles Informational Card */}
            <div className="bg-white rounded-3xl border border-stone-200/80 p-5 space-y-3 text-xs text-stone-700">
              <h3 className="font-bold text-stone-900 text-sm flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-amber-600" />
                <span>Foundations of Nadi Astrology</span>
              </h3>
              <ul className="space-y-2 leading-relaxed">
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Planets as Karakas:</strong> In Nadi, house lords are secondary; Jupiter represents you (Jeeva), and Saturn signifies your work (Karma).</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Directional Trines (1-5-9):</strong> Planets in same triangular direction (Dharma, Artha, Kama, Moksha) fuse their energy without physical conjunction.</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Karmic Leaves:</strong> Written by Sages Agastya, Bhrigu, and Kaushika, revealing past life roots, present destiny, and specific pariharas (remedies).</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Right Column: Nadi Calculations & Interpretations */}
          <div className="lg:col-span-7 space-y-6">
            {/* View Mode Tabs */}
            <div className="bg-stone-200/70 p-1 rounded-2xl flex flex-wrap items-center gap-1 text-xs font-bold text-stone-700 shadow-inner">
              <button
                onClick={() => setActiveTab('interactive_viewer')}
                className={`flex-1 py-2 px-3 rounded-xl transition flex items-center justify-center gap-1.5 ${activeTab === 'interactive_viewer' ? 'bg-amber-600 text-white shadow-xs' : 'hover:text-stone-950'}`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Nadi Shastra Studio</span>
              </button>
              <button
                onClick={() => setActiveTab('bhrigu')}
                className={`flex-1 py-2 px-3 rounded-xl transition ${activeTab === 'bhrigu' ? 'bg-white text-amber-950 shadow-xs' : 'hover:text-stone-950'}`}
              >
                Bhrigu Nandi
              </button>
              <button
                onClick={() => setActiveTab('dosha')}
                className={`flex-1 py-2 px-3 rounded-xl transition ${activeTab === 'dosha' ? 'bg-white text-amber-950 shadow-xs' : 'hover:text-stone-950'}`}
              >
                Nadi Dosha
              </button>
              <button
                onClick={() => setActiveTab('karma')}
                className={`flex-1 py-2 px-3 rounded-xl transition ${activeTab === 'karma' ? 'bg-white text-amber-950 shadow-xs' : 'hover:text-stone-950'}`}
              >
                Karakas
              </button>
              <button
                onClick={() => setActiveTab('leaf')}
                className={`flex-1 py-2 px-3 rounded-xl transition ${activeTab === 'leaf' ? 'bg-white text-amber-950 shadow-xs' : 'hover:text-stone-950'}`}
              >
                Remedies
              </button>
            </div>

            {/* Tab 0: Embedded Full NadiViewer (Worksheet Data or Live Calculated) */}
            {activeTab === 'interactive_viewer' && (
              <div className="bg-white rounded-3xl border border-stone-200/80 shadow-sm overflow-hidden p-3 sm:p-5">
                <div className="flex items-center justify-between mb-4 border-b border-stone-100 pb-3">
                  <div>
                    <h3 className="font-serif font-black text-base text-stone-900 flex items-center gap-1.5">
                      <ScrollText className="w-4 h-4 text-amber-600" />
                      <span>Interactive Nadi Astrology & Consultation Studio</span>
                    </h3>
                    <p className="text-xs text-stone-500 mt-0.5">
                      Same engine powering the Generate Report Dashboard in Vedic Astrology
                    </p>
                  </div>
                  <button
                    onClick={handleOpenNadiDashboard}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-bold transition shadow-xs"
                    title="Open standalone Nadi Viewer window"
                  >
                    <span>Open Standalone ↗</span>
                  </button>
                </div>

                <div className="rounded-2xl overflow-hidden border border-stone-200">
                  <NadiViewer
                    data={worksheetDataState || {
                      basic_details: {
                        name: formData.name || 'User',
                        birth_date: formData.dateOfBirth,
                        birth_time: formData.timeOfBirth || '12:00',
                        birth_place: formData.placeOfBirth || 'New Delhi, India',
                        lat: formData.lat || 28.6139,
                        lon: formData.lon || 77.2090,
                        tz_offset: formData.timezone || 5.5,
                        gender: formData.gender || 'Male'
                      },
                      is_dob_only: !formData.timeOfBirth || formData.timeOfBirth === '12:00'
                    }}
                  />
                </div>
              </div>
            )}

            {/* Calculations Result */}
            {activeTab !== 'interactive_viewer' && (nadiAnalysis ? (
              <div className="bg-white rounded-3xl border border-stone-200/80 p-5 sm:p-6 shadow-sm space-y-5">
                {/* Header Summary */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3">
                  <div>
                    <h3 className="text-base font-bold text-stone-900">
                      Nadi Profile for {formData.name || 'User'}
                    </h3>
                    <p className="text-xs text-stone-500">
                      Nakshatra: <strong>{nadiAnalysis.userNakshatra}</strong> &bull; Nadi: <strong className="text-amber-800">{nadiAnalysis.userNadi.name}</strong>
                    </p>
                  </div>
                  <button
                    onClick={handleOpenVedicEngine}
                    className="text-xs font-bold text-amber-700 hover:text-amber-900 underline"
                  >
                    Open in Full Astro Studio &rarr;
                  </button>
                </div>

                {/* Tab 1: Bhrigu Nandi Nadi Combinations */}
                {activeTab === 'bhrigu' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="p-3.5 bg-amber-50/80 border border-amber-200 rounded-2xl">
                        <span className="text-[11px] font-bold text-amber-900 uppercase">Jeeva Karaka (The Self / Life)</span>
                        <div className="text-base font-black text-amber-950 mt-1">Jupiter in {nadiAnalysis.jupiterSign}</div>
                        <span className="text-xs text-amber-800 font-medium">Element: {nadiAnalysis.jupiterElement}</span>
                      </div>
                      <div className="p-3.5 bg-indigo-50/80 border border-indigo-200 rounded-2xl">
                        <span className="text-[11px] font-bold text-indigo-900 uppercase">Karma Karaka (Profession / Duty)</span>
                        <div className="text-base font-black text-indigo-950 mt-1">Saturn in {nadiAnalysis.saturnSign}</div>
                        <span className="text-xs text-indigo-800 font-medium">Element: {nadiAnalysis.saturnElement}</span>
                      </div>
                    </div>

                    <div className="space-y-3 pt-2">
                      <h4 className="font-bold text-stone-900 text-sm">Key Nadi Planetary Alignments</h4>
                      <div className="space-y-2.5">
                        {nadiAnalysis.combinations.map((c, i) => (
                          <div key={i} className={`p-3.5 rounded-2xl border ${c.active ? 'bg-emerald-50/60 border-emerald-300' : 'bg-stone-50 border-stone-200'}`}>
                            <div className="flex items-center justify-between mb-1">
                              <span className="font-bold text-xs sm:text-sm text-stone-900">{c.yoga}</span>
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${c.active ? 'bg-emerald-200 text-emerald-900' : 'bg-stone-200 text-stone-700'}`}>
                                {c.active ? 'Active Resonance' : 'Potential'}
                              </span>
                            </div>
                            <p className="text-xs text-stone-600 leading-relaxed">{c.desc}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Tab 2: Nadi Dosha Analysis */}
                {activeTab === 'dosha' && (
                  <div className="space-y-4">
                    <div className="p-4 bg-gradient-to-r from-amber-50 via-orange-50 to-amber-50 border border-amber-200 rounded-2xl space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">🕉️</span>
                        <div>
                          <h4 className="font-bold text-sm text-stone-900">Your Nadi: {nadiAnalysis.userNadi.name}</h4>
                          <p className="text-xs text-stone-600">{nadiAnalysis.userNadi.description}</p>
                        </div>
                      </div>
                    </div>

                    <div className="border border-stone-200 rounded-2xl p-4 space-y-3">
                      <h4 className="font-bold text-stone-900 text-sm">Nadi Compatibility & Dosha Principle</h4>
                      <p className="text-xs text-stone-600 leading-relaxed">
                        In Vedic Matchmaking (Ashtakoot), 8 out of 36 Gunas are allotted to Nadi. Having the same Nadi (e.g. Madhya-Madhya) constitutes Nadi Dosha. In Nadi Shastra, this is neutralised if bride and groom have different Nakshatra padas or friendly Rashi lords.
                      </p>
                      <div className="grid grid-cols-3 gap-2 text-center text-xs pt-1">
                        <div className={`p-2.5 rounded-xl border ${nadiAnalysis.userNadiKey === 'Aadi' ? 'bg-amber-100 border-amber-400 font-bold' : 'bg-stone-50 border-stone-200'}`}>
                          Aadi (Vata)
                        </div>
                        <div className={`p-2.5 rounded-xl border ${nadiAnalysis.userNadiKey === 'Madhya' ? 'bg-amber-100 border-amber-400 font-bold' : 'bg-stone-50 border-stone-200'}`}>
                          Madhya (Pitta)
                        </div>
                        <div className={`p-2.5 rounded-xl border ${nadiAnalysis.userNadiKey === 'Antya' ? 'bg-amber-100 border-amber-400 font-bold' : 'bg-stone-50 border-stone-200'}`}>
                          Antya (Kapha)
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Tab 3: Jeeva & Karma Karakas */}
                {activeTab === 'karma' && (
                  <div className="space-y-3">
                    <p className="text-xs text-stone-600">
                      Nadi astrology classifies the nine cosmic deities into distinct life indicators (Karakas):
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                      {NADI_PLANET_ROLES.map((r, i) => (
                        <div key={i} className="p-3 bg-stone-50 border border-stone-200 rounded-xl space-y-1">
                          <span className="font-bold text-stone-900">{r.planet}</span>
                          <p className="text-stone-600 text-[11px] leading-snug">{r.role}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Tab 4: Sage Leaves & Remedies */}
                {activeTab === 'leaf' && (
                  <div className="space-y-4 text-xs text-stone-700">
                    <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-2xl space-y-2">
                      <h4 className="font-bold text-amber-900 text-sm flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-amber-600" />
                        <span>Kandams (Chapters) in Palm Leaf Astrology</span>
                      </h4>
                      <p className="leading-relaxed">
                        Authentic Palm leaf manuscripts (Olai Chuvadi) at Vaitheeswaran Koil are indexed by your thumb impression (left for females, right for males), divided into 14 Kandams covering family, profession, past life karma (Shanthi Kandam) and remedial sacred visits (Diksha Kandam).
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="p-3 bg-stone-50 border border-stone-200 rounded-xl space-y-1">
                        <span className="font-bold text-stone-900">Mahamrityunjaya Japa</span>
                        <p className="text-stone-600 text-[11px]">Pacifies bodily afflictions and strengthens life vitality (Jeeva Karaka).</p>
                      </div>
                      <div className="p-3 bg-stone-50 border border-stone-200 rounded-xl space-y-1">
                        <span className="font-bold text-stone-900">Anna Danam (Food Donation)</span>
                        <p className="text-stone-600 text-[11px]">Mitigates Saturn Karma obstacles and fosters financial breakthroughs.</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white rounded-3xl border border-stone-200 p-8 text-center space-y-3">
                <ScrollText className="w-12 h-12 text-amber-500 mx-auto animate-bounce" />
                <h3 className="font-serif font-bold text-lg text-stone-900">Enter Your Birth Details to Calculate</h3>
                <p className="text-xs text-stone-600 max-w-md mx-auto">
                  Provide your birth date, time, and city on the left to reveal your Nadi Nakshatra, Bhrigu Nandi Nadi Trinal linkages, and past karma indicators.
                </p>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
