import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navigation from '../components/Navigation';
import PlaceAutocomplete from '../components/PlaceAutocomplete';
import NadiViewer from '../components/NadiViewer';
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
  Globe,
  Radio,
  ExternalLink,
  MessageCircle,
  HelpCircle,
  Lock,
  ChevronDown
} from 'lucide-react';
import { VEDIC_ASTROLOGY_BASE_URL, authAPI, buildAssetUrl, API_BASE_URL, PYTHON_ASTRO_URL } from '../services/api';
import { useAuth } from '../context/AuthContext';

// Slogans for Nadi consultations
const NADI_POPUP_SLOGANS = [
  "नाड़ी ज्योतिष (ताड़पत्र) के अनुसार मेरे पूर्व जन्म के कर्म और वर्तमान जीवन का मुख्य उद्देश्य क्या है?",
  "भृगु नंदी नाड़ी के अनुसार मेरे जीव कारक (गुरु) और कर्म कारक (शनि) के मिलन से नौकरी या व्यापार में कब सफलता मिलेगी?",
  "क्या मेरी कुंडली में नाड़ी दोष (Aadi, Madhya, Antya) है और इसका दांपत्य जीवन पर क्या प्रभाव पड़ेगा?",
  "अगस्त्य नाड़ी के अनुसार विदेश यात्रा, आकस्मिक धन लाभ और ऋण मुक्ति के क्या अचूक परिहार (Remedies) हैं?"
];

// Helper to strip "Astrologer" / "Astrologer " prefix from name
const cleanAstrologerName = (rawName = '') => {
  return rawName.replace(/^Astrologer\s+/i, '').trim() || rawName;
};

// Verified default astrologers with exact matching avatar images
const DEFAULT_NADI_ASTROLOGERS = [
  { _id: 'astro-7', name: 'Ravi Jhangra', specialization: ['Nadi Astrology', 'Bhrigu Nandi Nadi', 'Karma Analysis'], pricing: 9, isAvailable: true, image: '/images/astrologers/ravi-jhangra.jpg', rating: 4.9, exp: '14+ yrs' },
  { _id: 'astro-1', name: 'Hony Singh', specialization: ['Nadi Shastra', 'Palm Leaf Prediction', 'Remedies'], pricing: 16, isAvailable: true, image: '/images/astrologers/hony-singh.jpg', rating: 4.95, exp: '18+ yrs' },
  { _id: 'astro-4', name: 'Monika Tyagi', specialization: ['Nadi Dosha Nivaran', 'Past Life Karma', 'Relationships'], pricing: 14, isAvailable: true, image: '/images/astrologers/monika-tyagi.jpg', rating: 4.88, exp: '12+ yrs' },
  { _id: 'astro-2', name: 'Kamal', specialization: ['Vedic Astrology', 'Nadi Shastra'], pricing: 9, isAvailable: true, image: '/images/astrologers/kamal.jpg', rating: 4.85, exp: '10+ yrs' },
  { _id: 'astro-3', name: 'Krishana', specialization: ['Kundali', 'Nadi Astrology'], pricing: 9, isAvailable: true, image: '/images/astrologers/krishana.jpg', rating: 4.9, exp: '11+ yrs' },
  { _id: 'astro-5', name: 'Poonam', specialization: ['Vedic', 'Prashna', 'Nadi Analysis'], pricing: 9, isAvailable: true, image: '/images/astrologers/poonam.jpg', rating: 4.87, exp: '9+ yrs' },
  { _id: 'astro-6', name: 'PreetPal', specialization: ['Nadi Shastra', 'Palmistry'], pricing: 9, isAvailable: true, image: '/images/astrologers/preetpal.jpg', rating: 4.82, exp: '10+ yrs' },
  { _id: 'astro-8', name: 'Ritu Saini', specialization: ['Tarot', 'Nadi Prediction'], pricing: 12, isAvailable: true, image: '/images/astrologers/ritu-saini.jpg', rating: 4.92, exp: '13+ yrs' },
  { _id: 'astro-9', name: 'Sarika', specialization: ['Vedic Astrology', 'Nadi Shastra'], pricing: 9, isAvailable: true, image: '/images/astrologers/sarika.jpg', rating: 4.89, exp: '12+ yrs' }
];

// Planetary Karakas in Bhrigu Nandi Nadi
const NADI_PLANET_ROLES = [
  { planet: 'Jupiter (बृहस्पति)', title: 'Jeeva Karaka', role: 'The Self, Vitality, Soul, Wisdom & Higher Knowledge', icon: '🌟', badge: 'bg-amber-100 text-amber-900 border-amber-300' },
  { planet: 'Saturn (शनि)', title: 'Karma Karaka', role: 'Profession, Livelihood, Duty, Hard Work & Karmic Debt', icon: '⚖️', badge: 'bg-blue-100 text-blue-900 border-blue-300' },
  { planet: 'Mars (मंगल)', title: 'Bhratri / Shakti Karaka', role: 'Vital Energy, Brothers, Property, Courage, Husband (in female chart)', icon: '⚔️', badge: 'bg-red-100 text-red-900 border-red-300' },
  { planet: 'Venus (शुक्र)', title: 'Kalatra / Dhana Karaka', role: 'Wife (in male chart), Wealth, Vehicles, Luxury, Refined Arts', icon: '💎', badge: 'bg-pink-100 text-pink-900 border-pink-300' },
  { planet: 'Mercury (बुध)', title: 'Buddhi / Vyapar Karaka', role: 'Intellect, Business acumen, Writing, Communication, Learning', icon: '🌿', badge: 'bg-emerald-100 text-emerald-900 border-emerald-300' },
  { planet: 'Sun (सूर्य)', title: 'Pitri / Atma Karaka', role: 'Father, Government Status, Health, Respect, Divine Illumination', icon: '☀️', badge: 'bg-orange-100 text-orange-900 border-orange-300' },
  { planet: 'Moon (चंद्र)', title: 'Matri / Manah Karaka', role: 'Mother, Emotional Mind, Fluidity, Frequent Travels, Food', icon: '🌙', badge: 'bg-purple-100 text-purple-900 border-purple-300' },
  { planet: 'Rahu (राहु)', title: 'Maya / Videsh Karaka', role: 'Paternal Grandfather, Illusion, Foreign Lands, Unexpected Events', icon: '🌀', badge: 'bg-slate-100 text-slate-900 border-slate-300' },
  { planet: 'Ketu (केतु)', title: 'Moksha / Gnana Karaka', role: 'Maternal Grandfather, Liberation, Mysticism, Roots, Occult Vision', icon: '🚩', badge: 'bg-stone-100 text-stone-900 border-stone-300' }
];

// Nadi Dosha Classifications
const NADI_DOSHA_INFO = {
  Aadi: {
    name: 'Aadi Nadi (वात / Vata Element)',
    ruler: 'Prana / Wind / Kinetic Energy',
    nakshatras: ['Ashwini', 'Ardra', 'Punarvasu', 'Uttara Phalguni', 'Hasta', 'Jyeshtha', 'Mula', 'Shatabhisha', 'Purva Bhadrapada'],
    description: 'Governs nervous vitality, cognitive speed, movement, respiratory strength, and spiritual agility.',
    nature: 'Airy & Quick'
  },
  Madhya: {
    name: 'Madhya Nadi (पित्त / Pitta Element)',
    ruler: 'Tejas / Fire / Metabolic Heat',
    nakshatras: ['Bharani', 'Mrigashira', 'Pushya', 'Purva Phalguni', 'Chitra', 'Anuradha', 'Purva Ashadha', 'Dhanishta', 'Uttara Bhadrapada'],
    description: 'Governs metabolic fire, digestive enzymes, ambition, passion, leadership, and muscular drive.',
    nature: 'Fiery & Radiant'
  },
  Antya: {
    name: 'Antya Nadi (कफ / Kapha Element)',
    ruler: 'Jala / Water / Structural Stability',
    nakshatras: ['Krittika', 'Rohini', 'Ashlesha', 'Magha', 'Swati', 'Vishakha', 'Uttara Ashadha', 'Shravana', 'Revati'],
    description: 'Governs bodily immunity, cellular moisture, peaceful endurance, grounding stamina, and emotional bonding.',
    nature: 'Watery & Solid'
  }
};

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

  // Active view: 'studio' (NadiViewer Q&A) | 'bhrigu' | 'dosha' | 'karakas' | 'remedies'
  const [activeTab, setActiveTab] = useState('studio');
  const [isCalculated, setIsCalculated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [worksheetDataState, setWorksheetDataState] = useState(null);

  // Astrologer index rotating every 5s
  const [astroIndex, setAstroIndex] = useState(0);
  const [liveAstrologers, setLiveAstrologers] = useState(DEFAULT_NADI_ASTROLOGERS);

  // Auto-fill logged-in user details
  useEffect(() => {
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
      }
    }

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

  // Fetch and sync backend live astrologers with verified photo avatars
  useEffect(() => {
    let isMounted = true;
    const fetchAstros = async () => {
      try {
        const res = await authAPI.getAstrologers();
        const apiAstros = res.data?.astrologers || [];
        if (isMounted && apiAstros.length > 0) {
          const merged = DEFAULT_NADI_ASTROLOGERS.map((def) => {
            const found = apiAstros.find(
              (a) =>
                a.name &&
                cleanAstrologerName(a.name).toLowerCase().includes(cleanAstrologerName(def.name).replace(/\.+$/, '').toLowerCase())
            );
            return found
              ? {
                  ...found,
                  name: cleanAstrologerName(found.name || def.name),
                  image: def.image,
                  pricing: found.pricing || def.pricing,
                  rating: found.rating || def.rating,
                  exp: def.exp
                }
              : def;
          });
          setLiveAstrologers(merged);
        }
      } catch {
        // keep verified default list
      }
    };
    fetchAstros();
    return () => { isMounted = false; };
  }, []);

  // Rotate astrologer every 5 seconds
  useEffect(() => {
    const listLen = liveAstrologers.length || DEFAULT_NADI_ASTROLOGERS.length;
    const timer = setInterval(() => {
      setAstroIndex(prev => (prev + 1) % listLen);
    }, 5000);
    return () => clearInterval(timer);
  }, [liveAstrologers.length]);

  // Compute Nadi Nakshatra & Trinal connections
  const nadiAnalysis = useMemo(() => {
    if (!formData.dateOfBirth) return null;

    const [year, month, day] = formData.dateOfBirth.split('-').map(Number);
    const [hours, minutes] = (formData.timeOfBirth || '12:00').split(':').map(Number);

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

    let userNadiKey = 'Aadi';
    if (NADI_DOSHA_INFO.Aadi.nakshatras.includes(userNakshatra)) {
      userNadiKey = 'Aadi';
    } else if (NADI_DOSHA_INFO.Madhya.nakshatras.includes(userNakshatra)) {
      userNadiKey = 'Madhya';
    } else {
      userNadiKey = 'Antya';
    }
    const userNadi = NADI_DOSHA_INFO[userNadiKey];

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

    const combinations = [
      {
        title: 'Guru - Shani Sambandha (Jeeva & Karma Resonance)',
        tag: 'Dharma-Karmadhipati',
        status: (saturnSignIdx % 4) === (jupiterSignIdx % 4) || Math.abs(saturnSignIdx - jupiterSignIdx) <= 1,
        desc: 'Harmonious alignment between Soul and Duty. Indicates high administrative ethics, steadfast career patience, and respect from superiors.'
      },
      {
        title: 'Guru - Shukra Sambandha (Jeeva & Dhana Yoga)',
        tag: 'Maha Bhagyodaya',
        status: (venusSignIdx % 4) === (jupiterSignIdx % 4) || Math.abs(venusSignIdx - jupiterSignIdx) <= 2,
        desc: 'Soul wisdom meets luxury and fortune. Fosters harmonious relationships, creative eloquence, prosperity, and spiritual philanthropy.'
      },
      {
        title: 'Kuja - Shani Sambandha (Karma & Shakti Union)',
        tag: 'Karma Parakrama',
        status: (marsSignIdx % 4) === (saturnSignIdx % 4) || Math.abs(marsSignIdx - saturnSignIdx) <= 1,
        desc: 'Dynamic courage channeled into professional rigor. Highly auspicious for engineers, builders, surgeons, and land transactions.'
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

  // Open standalone NadiViewer Window (exact match with GenerateReport.jsx in Vedic Astrology)
  const handleOpenNadiDashboard = () => {
    const activeDate = formData.dateOfBirth;
    if (!activeDate) {
      alert("Please enter at least your Date of Birth in the birth details form.");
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
    const win = window.open(targetUrl, 'NadiViewer', 'width=1280,height=920,menubar=no,toolbar=no,location=no,status=no');
    if (win) win.focus();
  };

  const handleCalculateForm = async (e) => {
    e.preventDefault();
    if (!formData.dateOfBirth) {
      alert("Please enter Date of Birth.");
      return;
    }
    setLoading(true);
    try {
      const payload = {
        name: formData.name || 'User',
        date: formData.dateOfBirth,
        time: formData.timeOfBirth || '12:00',
        lat: formData.lat || 28.6139,
        lon: formData.lon || 77.2090,
        tz_offset: formData.timezone || 5.5,
        gender: formData.gender || 'Male',
        location_name: formData.placeOfBirth || 'Birth Location',
        style: 'minimal',
        language: 'english',
        is_approximate: !formData.timeOfBirth || formData.timeOfBirth === '12:00'
      };

      const endpoints = [
        `${API_BASE_URL}/report/data`,
        `/api/report/data`,
        `${PYTHON_ASTRO_URL}/api/report/data`,
        'https://pinak-bdvt.onrender.com/api/report/data'
      ];
      for (const ep of endpoints) {
        try {
          const r = await fetch(ep, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          if (r.ok) {
            const data = await r.json();
            setWorksheetDataState(data);
            break;
          }
        } catch {
          // ignore
        }
      }
      setIsCalculated(true);
    } finally {
      setLoading(false);
    }
  };

  const currentAstro = liveAstrologers[astroIndex % liveAstrologers.length] || DEFAULT_NADI_ASTROLOGERS[0];
  const astroImgSrc = currentAstro.image?.startsWith('/') ? currentAstro.image : buildAssetUrl(currentAstro.image || currentAstro.profilePicture || '/images/astrologers/ravi-jhangra.jpg');
  const fallbackAstroImg = currentAstro.image?.startsWith('/') ? currentAstro.image : '/images/astrologers/ravi-jhangra.jpg';

  return (
    <div className="min-h-screen bg-[#faf8f5] text-stone-900 flex flex-col font-sans">
      <Navigation />

      {/* Hero Header with Gold/Bronze Gradient & First Talk Free Badge - Compact Height */}
      <section className="bg-gradient-to-b from-[#1b120c] via-[#26170e] to-[#160d07] text-white py-6 px-4 sm:px-6 relative overflow-hidden border-b border-amber-900/40">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-500/20 via-orange-950/20 to-transparent pointer-events-none" />

        {/* Decorative Watermark / Background Icon */}
        <ScrollText className="w-80 h-80 absolute -right-16 -bottom-20 text-amber-500/5 pointer-events-none rotate-12" />

        <div className="max-w-7xl mx-auto relative z-10 space-y-2">
          <div className="flex items-center gap-2 text-xs text-amber-200/80">
            <Link to="/" className="hover:text-amber-300 transition">Home</Link>
            <ChevronRight className="w-3.5 h-3.5 text-stone-500" />
            <span className="text-amber-400 font-semibold">Nadi Astrology (नाड़ी ज्योतिष व ताड़पत्र शास्त्र)</span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="max-w-3xl space-y-1.5">
              <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-500/20 to-orange-500/20 text-amber-300 border border-amber-400/40 text-[11px] font-bold uppercase tracking-wider">
                <ScrollText className="w-3 h-3 text-amber-300" />
                <span>Bhrigu Nandi Nadi &bull; Agastya Palm Leaf Wisdom &bull; Karaka Synthesis</span>
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-black tracking-tight text-white leading-tight">
                नाड़ी ज्योतिष (Nadi Astrology & Karma Studio)
              </h1>
              <p className="text-amber-100/80 text-xs sm:text-sm leading-relaxed max-w-2xl">
                Unlock ancient Palm Leaf secrets, Jeeva-Karma alignments, Nadi Dosha rectification, and ask questions across 9 spheres of life using the authentic Maharishi Bhrigu tradition.
              </p>
            </div>

            {/* Right Side CTAs */}
            <div className="shrink-0 flex flex-wrap items-center gap-3">
              <Link
                to="/astrologers"
                title="First Talk Free with Verified Nadi Master"
                className="group relative inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 text-slate-950 font-extrabold shadow-xl shadow-amber-500/20 hover:shadow-amber-500/40 border border-yellow-200/90 hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer overflow-hidden"
              >
                <div className="w-9 h-9 rounded-full bg-white text-amber-900 flex items-center justify-center shadow-md group-hover:rotate-12 transition-transform shrink-0">
                  <PhoneCall className="w-4 h-4 text-orange-600 animate-pulse" />
                </div>
                <div className="flex flex-col text-left leading-tight">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs sm:text-[15px] font-black uppercase tracking-wide text-slate-950">
                      First Talk Free
                    </span>
                    <span className="text-[10px] bg-red-600 text-white font-black px-1.5 py-0.2 rounded-full uppercase tracking-wider animate-bounce shadow-xs">
                      FREE
                    </span>
                  </div>
                  <span className="text-[12px] font-bold text-amber-950 flex items-center gap-1 mt-0.5">
                    <span>Talk to Nadi Astrologer</span>
                    <ArrowUpRight className="w-3 h-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
                  </span>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 w-full flex-1 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* Left Column (5 Cols): Form & Live Consultation */}
          <div className="lg:col-span-5 space-y-6">

            {/* Enter Birth Details Card */}
            <div className="bg-white rounded-3xl border border-stone-600 p-5 sm:p-6 shadow-sm space-y-5">
              <div className="flex items-center justify-between border-b border-stone-600 pb-3">
                <div>
                  <h2 className="font-serif font-black text-[18px] text-stone-900 flex items-center gap-2">
                    <Compass className="w-5 h-5 text-amber-600" />
                    <span>Enter Birth Details</span>
                  </h2>
                  {user && (
                    <p className="text-[14px] text-emerald-700 font-semibold flex items-center gap-1 mt-0.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Auto-filled from profile ({user.name || user.email})</span>
                    </p>
                  )}
                </div>
                <span className="text-[11px] bg-amber-50 text-amber-900 font-bold px-2.5 py-0.5 rounded-full border border-amber-200 shrink-0">
                  Bhrigu Nandi
                </span>
              </div>

              <form onSubmit={handleCalculateForm} className="space-y-4 text-xs sm:text-[16px]">
                <div>
                  <label className="block font-semibold text-stone-900 mb-1">Full Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Ramesh Patel"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-600 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-stone-50/50"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-stone-900 mb-1">Date of Birth *</label>
                    <input
                      type="date"
                      required
                      value={formData.dateOfBirth}
                      onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-stone-600 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-stone-50/50"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-stone-900 mb-1">Time of Birth *</label>
                    <input
                      type="time"
                      required
                      step="1"
                      value={formData.timeOfBirth}
                      onChange={(e) => setFormData({ ...formData, timeOfBirth: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-stone-600 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-stone-50/50"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-stone-900 mb-1">Gender</label>
                    <select
                      value={formData.gender}
                      onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-stone-600 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-stone-50/50"
                    >
                      <option value="Male">Male (पुरुष)</option>
                      <option value="Female">Female (स्त्री)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-stone-900 mb-1">Birth City / Location</label>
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
                </div>

                <div className="pt-2 flex flex-col gap-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 hover:from-amber-700 hover:to-orange-700 text-white font-bold text-sm shadow-md transition active:scale-98 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {loading ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Deciphering Nadi Leaves...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 text-amber-200" />
                        <span>Calculate Nadi Chart & Activate Studio</span>
                      </>
                    )}
                  </button>


                </div>
              </form>
            </div>

            {/* Rotating Astrologer Flex Banner (5-second rotation) */}
            <div className="bg-gradient-to-br from-amber-50 via-orange-50/40 to-yellow-50 border border-amber-300 rounded-3xl p-5 shadow-sm relative overflow-hidden">
              <div className="flex items-center justify-between mb-3.5">
                <span className="text-[16px] font-bold uppercase tracking-wider text-amber-950 bg-amber-200/90 px-3 py-1 rounded-full flex items-center gap-1.5 shadow-2xs">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Live Nadi Shastra Consultation
                </span>
                <span className="text-[16px] text-amber-900 font-extrabold">₹{currentAstro.pricing}/min</span>
              </div>

              <div className="flex items-center gap-4">
                <div className="relative shrink-0">
                  <img
                    key={currentAstro._id || currentAstro.name}
                    src={astroImgSrc}
                    alt={currentAstro.name}
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border-2 border-amber-300 shadow-sm"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = fallbackAstroImg;
                    }}
                  />
                  <span className="absolute -bottom-1 -right-1 bg-emerald-500 text-white text-[11px] font-black px-1.5 py-0.2 rounded-full border border-white">
                    LIVE
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <h4 className="font-serif font-bold text-stone-900 text-base truncate">{currentAstro.name}</h4>
                  <p className="text-xs sm:text-sm text-stone-700 truncate mt-0.5">
                    {Array.isArray(currentAstro.specialization) ? currentAstro.specialization.join(', ') : currentAstro.specialization}
                  </p>
                  <div className="flex items-center gap-2 text-xs text-amber-800 font-semibold mt-1">
                    <span className="flex items-center gap-0.5 text-amber-600">★ {currentAstro.rating || 4.9}</span>
                    <span>&bull;</span>
                    <span>{currentAstro.exp || '12+ yrs'} Experience</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3.5 border-t border-amber-200/80 flex items-center justify-between">
                <span className="text-[16px] text-stone-900 font-medium">Connect instantly via call or chat</span>
                <Link
                  to="/booking"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold text-[18px] shadow-xs transition hover:scale-105 active:scale-95"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>Call Astrologer</span>
                </Link>
              </div>
            </div>

            {/* Core Nadi Principles Card */}
            <div className="bg-white rounded-3xl border border-stone-200/90 p-5 space-y-3.5 text-[16px] text-stone-900">
              <h3 className="font-serif font-black text-stone-900 text-[16px] flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-amber-600" />
                <span>Foundations of Maharishi Nadi Shastra</span>
              </h3>
              <ul className="space-y-2.5 leading-relaxed">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Planets as Prime Karakas:</strong> Jupiter embodies the Soul (Jeeva), Saturn drives Profession (Karma), Venus mirrors Wealth and Spouse, and Mars commands Energy.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Trinal Directional Fusion (1-5-9):</strong> Planets positioned in the same directional triangle connect their destiny and influence your life path effortlessly.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Ancient Palm Leaf Chapters (Kandams):</strong> Authored by Sage Agastya & Sage Bhrigu, detailing past life karma, present hurdles, and consecrated remedial visits.</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Right Column (7 Cols): Studio Tabs & Interactive Analysis */}
          <div className="lg:col-span-7 space-y-6">

            {/* Tab Navigation Controls */}
            <div className="bg-lime-300 p-1.5 rounded-2xl flex flex-wrap items-center gap-1 text-[16px] font-bold text-stone-900 shadow-inner">
              <button
                onClick={() => setActiveTab('studio')}
                className={`flex-1 py-2.5 px-3 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer ${activeTab === 'studio' ? 'bg-amber-600 text-white shadow-sm' : 'hover:text-stone-950 hover:bg-stone-100/60'}`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Nadi Shastra Studio</span>
              </button>
              <button
                onClick={() => setActiveTab('bhrigu')}
                className={`flex-1 py-2.5 px-3 rounded-xl transition cursor-pointer ${activeTab === 'bhrigu' ? 'bg-white text-amber-950 shadow-sm' : 'hover:text-stone-950 hover:bg-stone-100/60'}`}
              >
                Bhrigu Nandi
              </button>
              <button
                onClick={() => setActiveTab('dosha')}
                className={`flex-1 py-2.5 px-3 rounded-xl transition cursor-pointer ${activeTab === 'dosha' ? 'bg-white text-amber-950 shadow-sm' : 'hover:text-stone-950 hover:bg-stone-100/60'}`}
              >
                Nadi Dosha
              </button>
              <button
                onClick={() => setActiveTab('karakas')}
                className={`flex-1 py-2.5 px-3 rounded-xl transition cursor-pointer ${activeTab === 'karakas' ? 'bg-white text-amber-950 shadow-sm' : 'hover:text-stone-950 hover:bg-stone-100/60'}`}
              >
                9 Karakas
              </button>
              <button
                onClick={() => setActiveTab('remedies')}
                className={`flex-1 py-2.5 px-3 rounded-xl transition cursor-pointer ${activeTab === 'remedies' ? 'bg-white text-amber-950 shadow-sm' : 'hover:text-stone-950 hover:bg-stone-100/60'}`}
              >
                Karmic Remedies
              </button>
            </div>

            {/* TAB 1: EMBEDDED NADI VIEWER (Identical to Generate Report Dashboard in Vedic Astrology) */}
            {activeTab === 'studio' && (
              <div className="bg-white rounded-3xl border border-stone-200/90 shadow-sm overflow-hidden p-4 sm:p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-3.5">
                  <div>


                  </div>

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

            {/* TAB 2: BHRIGU NANDI NADI DIRECTIONAL ANALYSIS */}
            {activeTab === 'bhrigu' && (
              <div className="bg-white rounded-3xl border border-stone-200/90 p-5 sm:p-6 shadow-sm space-y-5">
                <div className="border-b border-stone-100 pb-3">
                  <h3 className="font-serif font-bold text-lg text-stone-900">Bhrigu Nandi Nadi Trinal Harmonics</h3>
                  <p className="text-xs text-stone-500">Directional connections linking the Soul (Jupiter) and Profession (Saturn)</p>
                </div>

                {nadiAnalysis ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div className="p-4 bg-gradient-to-br from-amber-50 to-orange-50/50 border border-amber-200 rounded-2xl">
                        <span className="text-[11px] font-bold text-amber-900 uppercase tracking-wider block">Jeeva Karaka (The Self / Vitality)</span>
                        <div className="text-lg font-black text-amber-950 mt-1">Jupiter in {nadiAnalysis.jupiterSign}</div>
                        <span className="text-xs text-amber-800 font-medium block mt-0.5">Triplicity: {nadiAnalysis.jupiterElement}</span>
                      </div>

                      <div className="p-4 bg-gradient-to-br from-indigo-50 to-blue-50/50 border border-indigo-200 rounded-2xl">
                        <span className="text-[11px] font-bold text-indigo-900 uppercase tracking-wider block">Karma Karaka (Profession / Duty)</span>
                        <div className="text-lg font-black text-indigo-950 mt-1">Saturn in {nadiAnalysis.saturnSign}</div>
                        <span className="text-xs text-indigo-800 font-medium block mt-0.5">Triplicity: {nadiAnalysis.saturnElement}</span>
                      </div>
                    </div>

                    <div className="space-y-3 pt-2">
                      <h4 className="font-bold text-stone-900 text-sm">Active Nadi Yogas & Directional Influences</h4>
                      <div className="space-y-3">
                        {nadiAnalysis.combinations.map((c, i) => (
                          <div key={i} className={`p-4 rounded-2xl border transition-all ${c.status ? 'bg-emerald-50/60 border-emerald-300' : 'bg-stone-50 border-stone-200'}`}>
                            <div className="flex items-center justify-between mb-1.5">
                              <span className="font-bold text-sm text-stone-900">{c.title}</span>
                              <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${c.status ? 'bg-emerald-200 text-emerald-950' : 'bg-stone-200 text-stone-700'}`}>
                                {c.status ? 'Active Yoga' : 'Latent'}
                              </span>
                            </div>
                            <p className="text-xs text-stone-600 leading-relaxed">{c.desc}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-8 text-center text-xs text-stone-500">
                    Please submit your birth date in the form on the left to calculate Bhrigu Nandi harmonics.
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: NADI DOSHA CLASSIFICATION */}
            {activeTab === 'dosha' && (
              <div className="bg-white rounded-3xl border border-stone-200/90 p-5 sm:p-6 shadow-sm space-y-5">
                <div className="border-b border-stone-100 pb-3">
                  <h3 className="font-serif font-bold text-lg text-stone-900">Nadi Dosha Classification & Analysis</h3>
                  <p className="text-xs text-stone-500">Vata (Aadi), Pitta (Madhya) & Kapha (Antya) physiological balance in relationships</p>
                </div>

                {nadiAnalysis ? (
                  <div className="space-y-4">
                    <div className="p-4 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-300 rounded-2xl space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">🕉️</span>
                        <div>
                          <h4 className="font-bold text-base text-stone-900">Your Nadi: {nadiAnalysis.userNadi.name}</h4>
                          <p className="text-xs text-stone-600 mt-0.5">{nadiAnalysis.userNadi.description}</p>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {Object.entries(NADI_DOSHA_INFO).map(([key, info]) => {
                        const isMatch = nadiAnalysis.userNadiKey === key;
                        return (
                          <div key={key} className={`p-3.5 rounded-2xl border text-xs ${isMatch ? 'bg-amber-100/70 border-amber-400 ring-2 ring-amber-300/50' : 'bg-stone-50 border-stone-200'}`}>
                            <div className="font-bold text-stone-900 flex items-center justify-between">
                              <span>{key} Nadi</span>
                              {isMatch && <span className="text-[10px] bg-amber-600 text-white px-1.5 py-0.2 rounded font-bold">You</span>}
                            </div>
                            <span className="text-[11px] text-amber-800 font-medium block mt-1">{info.ruler}</span>
                            <p className="text-[10.5px] text-stone-600 mt-1 leading-snug">{info.description}</p>
                          </div>
                        );
                      })}
                    </div>

                    <div className="p-4 bg-stone-50 border border-stone-200 rounded-2xl text-xs text-stone-700 space-y-2">
                      <h5 className="font-bold text-stone-900">Cancellation Exceptions of Nadi Dosha</h5>
                      <ul className="list-disc list-inside space-y-1 text-stone-600 text-[11px] leading-relaxed">
                        <li>Same Rashi but different Nakshatras between partners cancels the dosha.</li>
                        <li>Same Nakshatra but different Rashis (bordering signs) neutralizes the affliction.</li>
                        <li>Nakshatra lords being mutual friends (e.g., Jupiter and Sun) or identical lords.</li>
                      </ul>
                    </div>
                  </div>
                ) : (
                  <div className="p-8 text-center text-xs text-stone-500">
                    Please submit your birth date in the form on the left to evaluate your Nadi type.
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: 9 KARAKAS */}
            {activeTab === 'karakas' && (
              <div className="bg-white rounded-3xl border border-stone-200/90 p-5 sm:p-6 shadow-sm space-y-5">
                <div className="border-b border-stone-100 pb-3">
                  <h3 className="font-serif font-bold text-lg text-stone-900">The 9 Cosmic Karakas of Nadi Shastra</h3>
                  <p className="text-xs text-stone-500">How Maharishis define every aspect of human life through planetary rulers</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {NADI_PLANET_ROLES.map((k, i) => (
                    <div key={i} className="p-3.5 bg-stone-50/70 hover:bg-stone-50 border border-stone-200 rounded-2xl transition space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-stone-900 text-sm flex items-center gap-1.5">
                          <span>{k.icon}</span>
                          <span>{k.planet}</span>
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${k.badge}`}>
                          {k.title}
                        </span>
                      </div>
                      <p className="text-stone-600 text-[11px] leading-relaxed">{k.role}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 5: REMEDIES & KANDAMS */}
            {activeTab === 'remedies' && (
              <div className="bg-white rounded-3xl border border-stone-200/90 p-5 sm:p-6 shadow-sm space-y-5">
                <div className="border-b border-stone-100 pb-3">
                  <h3 className="font-serif font-bold text-lg text-stone-900">Palm Leaf Kandams & Karmic Remedies</h3>
                  <p className="text-xs text-stone-500">Traditional remedies prescribed in the Shanthi & Diksha Kandams</p>
                </div>

                <div className="space-y-3.5 text-xs text-stone-700">
                  <div className="p-4 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-2xl space-y-2">
                    <h4 className="font-bold text-amber-950 text-sm flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-amber-600" />
                      <span>Shanthi Kandam (Chapter of Karmic Neutralization)</span>
                    </h4>
                    <p className="leading-relaxed">
                      Nadi palm leaves state that past-life debts (Sanchita Karma) manifest as present blockages. Specific temple visits (Parihara Sthalas) such as Vaitheeswaran Koil, Thirunallar (Shani), and Keezhaperumpallam (Ketu) pacify chronic obstacles.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3.5 bg-stone-50 border border-stone-200 rounded-2xl space-y-1.5">
                      <span className="font-bold text-stone-900 flex items-center gap-1.5">
                        <span>🕉️</span>
                        <span>Maha Mrityunjaya Japa</span>
                      </span>
                      <p className="text-stone-600 text-[11px] leading-relaxed">
                        Fortifies the Jeeva Karaka (Jupiter), grants longevity, and overcomes mysterious afflictions.
                      </p>
                    </div>

                    <div className="p-3.5 bg-stone-50 border border-stone-200 rounded-2xl space-y-1.5">
                      <span className="font-bold text-stone-900 flex items-center gap-1.5">
                        <span>🌾</span>
                        <span>Anna Danam & Gau Seva</span>
                      </span>
                      <p className="text-stone-600 text-[11px] leading-relaxed">
                        Feeding the hungry and caring for cows clears Saturn Karma debt and unlocks stalled earnings.
                      </p>
                    </div>

                    <div className="p-3.5 bg-stone-50 border border-stone-200 rounded-2xl space-y-1.5">
                      <span className="font-bold text-stone-900 flex items-center gap-1.5">
                        <span>🪔</span>
                        <span>Navagraha Shanti Homam</span>
                      </span>
                      <p className="text-stone-600 text-[11px] leading-relaxed">
                        Restores harmony among conflicting planetary triplicities identified in your Nadi chart.
                      </p>
                    </div>

                    <div className="p-3.5 bg-stone-50 border border-stone-200 rounded-2xl space-y-1.5">
                      <span className="font-bold text-stone-900 flex items-center gap-1.5">
                        <span>📿</span>
                        <span>Guru Gayatri Mantra</span>
                      </span>
                      <p className="text-stone-600 text-[11px] leading-relaxed">
                        Chanting 108 times daily sharpens intuition, invites divine grace, and stabilizes decision-making.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      </main>
    </div>
  );
}
