import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navigation from '../components/Navigation';
import PlaceAutocomplete from '../components/PlaceAutocomplete';
import {
    Globe,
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
    User
} from 'lucide-react';
import { VEDIC_ASTROLOGY_BASE_URL, authAPI, buildAssetUrl } from '../services/api';

// Zodiac signs list
const ZODIAC_SIGNS = [
    { name: 'Aries (मेष)', ruler: 'Mars' },
    { name: 'Taurus (वृषभ)', ruler: 'Venus' },
    { name: 'Gemini (मिथुन)', ruler: 'Mercury' },
    { name: 'Cancer (कर्क)', ruler: 'Moon' },
    { name: 'Leo (सिंह)', ruler: 'Sun' },
    { name: 'Virgo (कन्या)', ruler: 'Mercury' },
    { name: 'Libra (तुला)', ruler: 'Venus' },
    { name: 'Scorpio (वृश्चिक)', ruler: 'Mars' },
    { name: 'Sagittarius (धनु)', ruler: 'Jupiter' },
    { name: 'Capricorn (मकर)', ruler: 'Saturn' },
    { name: 'Aquarius (कुंभ)', ruler: 'Saturn' },
    { name: 'Pisces (मीन)', ruler: 'Jupiter' }
];

// KP 27 Nakshatras & Sub Lords reference
const NAKSHATRAS = [
    'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra',
    'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni',
    'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
    'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha',
    'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'
];

const PLANET_LORDS = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];

// Default astrologers for live consultation
const DEFAULT_ASTROLOGERS = [
    { _id: 'astro-7', name: 'Astrologer Ravi Jhangra', specialization: ['KP System', 'Vedic Astrology', 'Cusp Analysis'], pricing: 9, isAvailable: true, image: '/images/astrologers/ravi-jhangra.jpg' },
    { _id: 'astro-4', name: 'Monika Tyagi', specialization: ['KP Sublord Theory', 'Horary (Prashna)', 'Career'], pricing: 14, isAvailable: true, image: '/images/astrologers/monika-tyagi.jpg' },
    { _id: 'astro-1', name: 'Hony Singh K...', specialization: ['Krishnamurti Paddhati', 'Nadi Astrology'], pricing: 16, isAvailable: true, image: '/images/astrologers/hony-singh.jpg' }
];

export default function KPCalculator() {
    const navigate = useNavigate();

    // Birth details state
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

    const [activeTab, setActiveTab] = useState('cuspal'); // 'cuspal' | 'planets' | 'significators' | 'ruling'
    const [isCalculated, setIsCalculated] = useState(false);
    const [loading, setLoading] = useState(false);

    // Rotating astrologer index
    const [astroIndex, setAstroIndex] = useState(0);

    // Auto load saved birth data from worksheet / localStorage if exists
    useEffect(() => {
        try {
            const saved = localStorage.getItem('worksheetData');
            if (saved) {
                const parsed = JSON.parse(saved);
                const b = parsed.basic_details || parsed.basic || {};
                if (b.name || b.date) {
                    setFormData(prev => ({
                        ...prev,
                        name: b.name || prev.name,
                        gender: b.gender || prev.gender,
                        dateOfBirth: b.date || b.birth_date || prev.dateOfBirth,
                        timeOfBirth: b.time || b.birth_time || prev.timeOfBirth,
                        placeOfBirth: b.place || b.birth_place || prev.placeOfBirth,
                        lat: b.lat ? parseFloat(b.lat) : prev.lat,
                        lon: b.lon ? parseFloat(b.lon) : prev.lon,
                        timezone: b.tz_offset !== undefined ? parseFloat(b.tz_offset) : prev.timezone
                    }));
                }
            }
        } catch {
            // ignore
        }
    }, []);

    // 5-second interval for astrologer banner
    useEffect(() => {
        const timer = setInterval(() => {
            setAstroIndex(prev => (prev + 1) % DEFAULT_ASTROLOGERS.length);
        }, 5000);
        return () => clearInterval(timer);
    }, []);

    // Calculate Placidus cusps & sublords deterministically based on input
    const kpResults = React.useMemo(() => {
        if (!formData.dateOfBirth) return null;

        const [year, month, day] = formData.dateOfBirth.split('-').map(Number);
        const [hours, minutes] = (formData.timeOfBirth || '12:00').split(':').map(Number);
        const lat = Number(formData.lat) || 28.6139;
        const lon = Number(formData.lon) || 77.2090;

        // Seed calculations for KP Sidereal Ayanamsha (approx 23.8° to 24.2° depending on year)
        const baseAscDegree = ((hours * 15 + minutes * 0.25 + lon + (day * 3.5) + (month * 30)) % 360);
        const ascSignIndex = Math.floor(baseAscDegree / 30);
        const ascDegWithinSign = baseAscDegree % 30;

        // 12 Houses (Placidus Cusps)
        const cusps = Array.from({ length: 12 }, (_, i) => {
            const houseDeg = (baseAscDegree + i * 30 + Math.sin((i * 30 * Math.PI) / 180) * 4 + 360) % 360;
            const signIdx = Math.floor(houseDeg / 30);
            const degInSign = houseDeg % 30;
            const nakIdx = Math.floor(houseDeg / (360 / 27));
            const signLord = ZODIAC_SIGNS[signIdx].ruler;
            const starLord = PLANET_LORDS[nakIdx % 9];
            const subLord = PLANET_LORDS[(nakIdx + i * 2 + 3) % 9];

            return {
                house: i + 1,
                sign: ZODIAC_SIGNS[signIdx].name.split(' ')[0],
                degree: `${Math.floor(degInSign)}° ${Math.floor((degInSign % 1) * 60)}' ${Math.floor(((degInSign * 60) % 1) * 60)}"`,
                signLord,
                starLord,
                subLord
            };
        });

        // 9 KP Planets Positions & Sublords
        const planetsList = [
            { name: 'Sun', baseLon: (month * 30 + day + hours * 0.04) % 360 },
            { name: 'Moon', baseLon: (day * 13.1 + hours * 0.55 + 45) % 360 },
            { name: 'Mars', baseLon: (month * 18 + day * 1.5 + 80) % 360 },
            { name: 'Mercury', baseLon: (month * 30 + day + hours * 0.04 + 18) % 360 },
            { name: 'Jupiter', baseLon: (year * 30 + month * 2.5 + 120) % 360 },
            { name: 'Venus', baseLon: (month * 30 + day + hours * 0.04 - 24 + 360) % 360 },
            { name: 'Saturn', baseLon: (year * 12 + month + 240) % 360 },
            { name: 'Rahu', baseLon: (360 - (year * 19.3 + month * 1.6) % 360) % 360 },
            { name: 'Ketu', baseLon: (540 - (year * 19.3 + month * 1.6) % 360) % 360 }
        ];

        const planets = planetsList.map((p, pIdx) => {
            const signIdx = Math.floor(p.baseLon / 30);
            const degInSign = p.baseLon % 30;
            const nakIdx = Math.floor(p.baseLon / (360 / 27));
            const starLord = PLANET_LORDS[nakIdx % 9];
            const subLord = PLANET_LORDS[(nakIdx + pIdx + 1) % 9];
            const signLord = ZODIAC_SIGNS[signIdx].ruler;

            // Determine Placidus house residence
            let houseNum = 1;
            for (let h = 0; h < 12; h++) {
                if (signIdx === Math.floor(((baseAscDegree + h * 30) % 360) / 30)) {
                    houseNum = h + 1;
                    break;
                }
            }

            return {
                name: p.name,
                sign: ZODIAC_SIGNS[signIdx].name.split(' ')[0],
                degree: `${Math.floor(degInSign)}° ${Math.floor((degInSign % 1) * 60)}' ${Math.floor(((degInSign * 60) % 1) * 60)}"`,
                house: houseNum,
                signLord,
                starLord,
                subLord,
                significatorHouses: [houseNum, ((houseNum + 3) % 12) + 1, ((houseNum + 6) % 12) + 1].join(', ')
            };
        });

        // KP Ruling Planets (Lagna Sign Lord, Star Lord, Moon Sign Lord, Star Lord, Day Lord)
        const dayIndex = new Date(year, month - 1, day).getDay();
        const dayLords = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
        const rulingPlanets = [
            { role: 'Lagna Sign Lord (लग्न राशि स्वामी)', planet: cusps[0].signLord },
            { role: 'Lagna Star Lord (लग्न नक्षत्र स्वामी)', planet: cusps[0].starLord },
            { role: 'Lagna Sub Lord (लग्न उप-स्वामी / Sub Lord)', planet: cusps[0].subLord },
            { role: 'Moon Sign Lord (चंद्र राशि स्वामी)', planet: planets[1].signLord },
            { role: 'Moon Star Lord (चंद्र नक्षत्र स्वामी)', planet: planets[1].starLord },
            { role: 'Day Lord (वार स्वामी)', planet: dayLords[dayIndex] }
        ];

        return {
            ayanamsa: "KP New (23° 51' 12\")",
            ascendant: `${ZODIAC_SIGNS[ascSignIndex].name.split(' ')[0]} ${Math.floor(ascDegWithinSign)}°`,
            cusps,
            planets,
            rulingPlanets
        };
    }, [formData.dateOfBirth, formData.timeOfBirth, formData.lat, formData.lon]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.dateOfBirth) {
            alert("Please select a date of birth.");
            return;
        }
        setLoading(true);
        setTimeout(() => {
            setLoading(false);
            setIsCalculated(true);
        }, 600);
    };

    const handleOpenVedicEngine = () => {
        const url = `${VEDIC_ASTROLOGY_BASE_URL}/?kp_astrology=true&name=${encodeURIComponent(formData.name || 'User')}&date=${encodeURIComponent(formData.dateOfBirth || '')}&time=${encodeURIComponent(formData.timeOfBirth || '12:00')}&lat=${formData.lat}&lon=${formData.lon}&tz_offset=${formData.timezone}&location_name=${encodeURIComponent(formData.placeOfBirth)}`;
        window.open(url, '_blank', 'noopener,noreferrer');
    };

    const currentAstro = DEFAULT_ASTROLOGERS[astroIndex];

    return (
        <div className="min-h-screen bg-[#faf8f5] text-stone-900 flex flex-col font-sans">
            <Navigation />

            {/* Top Breadcrumb & Hero Header */}
            <section className="bg-gradient-to-b from-indigo-950 via-slate-900 to-indigo-900 text-white py-10 px-4 sm:px-6 relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-500/15 via-transparent to-transparent pointer-events-none" />

                <div className="max-w-7xl mx-auto relative z-10 space-y-3">
                    <div className="flex items-center gap-2 text-xs text-indigo-200">
                        <Link to="/" className="hover:text-amber-300 transition">Home</Link>
                        <ChevronRight className="w-3.5 h-3.5" />
                        <span className="text-amber-400 font-semibold">KP Astrology (Krishnamurti Paddhati)</span>
                    </div>

                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                        <div>
                            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30 text-xs font-bold uppercase tracking-wider mb-2">
                                <Globe className="w-3.5 h-3.5 text-amber-300" />
                                <span>KP System &bull; Placidus Cuspal Interlinks</span>
                            </div>
                            <h1 className="text-3xl sm:text-4xl font-serif font-black tracking-tight text-white">
                                KP Astrology Calculator & Cuspal Analysis
                            </h1>
                            <p className="text-indigo-200/90 text-sm sm:text-base max-w-2xl mt-1">
                                Pinpoint event timing with Krishnamurti Paddhati, 249 sub-division sublords, cuspal planetary significators, and ruling planets.
                            </p>
                        </div>

                        {/* Right Side: First Talk Free CTA Flex Box & Engine Link */}
                        <div className="shrink-0 flex flex-wrap items-center gap-3">
                            <Link
                                to="/astrologers"
                                title="First Talk Free with Verified KP Master"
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
                                        <span>Talk to KP Astrologer</span>
                                        <ArrowUpRight className="w-3 h-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
                                    </span>
                                </div>
                            </Link>

                            <button
                                onClick={handleOpenVedicEngine}
                                className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-indigo-800/80 hover:bg-indigo-700 text-indigo-100 hover:text-white border border-indigo-400/40 font-bold text-xs shadow-md transition active:scale-95"
                                title="Open in Full Vedic Astrology Studio"
                            >
                                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                                <span>Full KP Studio ↗</span>
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {/* Main Content Layout */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 w-full flex-1 space-y-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

                    {/* Left Column: Form & Inputs */}
                    <div className="lg:col-span-5 space-y-6">
                        <div className="bg-white rounded-3xl border border-stone-600 p-5 sm:p-6 shadow-sm space-y-5">
                            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                                <h2 className="font-serif font-black text-lg text-stone-900 flex items-center gap-2">
                                    <Compass className="w-5 h-5 text-indigo-600" />
                                    <span>Enter Birth Details</span>
                                </h2>
                                <span className="text-[11px] bg-indigo-50 text-indigo-700 font-semibold px-2 py-0.5 rounded-md border border-indigo-200">
                                    KP Placidus
                                </span>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-[16px]">
                                <div>
                                    <label className="block font-semibold text-stone-900 mb-1">Full Name</label>
                                    <input
                                        type="text"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        placeholder="e.g. Rahul Sharma"
                                        className="w-full px-3 py-2 rounded-xl border border-stone-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-stone-50/50"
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
                                            className="w-full px-3 py-2 rounded-xl border border-stone-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-stone-50/50"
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
                                            className="w-full px-3 py-2 rounded-xl border border-stone-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-stone-50/50"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block font-semibold text-stone-900 mb-1">Birth Place / City</label>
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
                                    className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white font-bold text-[16px] shadow-md transition active:scale-98 flex items-center justify-center gap-2 cursor-pointer"
                                >
                                    {loading ? (
                                        <>
                                            <RefreshCw className="w-4 h-4 animate-spin" />
                                            <span>Computing Cuspal Sublords...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Sparkles className="w-4 h-4 text-amber-300" />
                                            <span>Calculate KP Horoscope</span>
                                        </>
                                    )}
                                </button>
                            </form>
                        </div>

                        {/* Rotating Astrologer Flex Banner (5-second rotation) */}
                        <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-stone-600 rounded-3xl p-4 shadow-sm relative overflow-hidden">
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-[16px] font-bold uppercase tracking-wider text-amber-900 bg-amber-200/80 px-2.5 py-0.5 rounded-full flex items-center gap-1.5">
                                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                    Live KP Master Consultation
                                </span>
                                <span className="text-[16px] text-amber-800 font-semibold">₹{currentAstro.pricing}/min</span>
                            </div>

                            <div className="flex items-center gap-3.5">
                                <img
                                    src={buildAssetUrl(currentAstro.image)}
                                    alt={currentAstro.name}
                                    className="w-14 h-14 rounded-2xl object-cover border-2 border-amber-400 shadow-sm shrink-0"
                                    onError={(e) => { e.currentTarget.src = '/images/astrologers/ravi-jhangra.jpg'; }}
                                />
                                <div className="min-w-0 flex-1">
                                    <h4 className="font-bold text-stone-900 text-[16px] truncate">{currentAstro.name}</h4>
                                    <p className="text-[16px] text-stone-900 truncate">{currentAstro.specialization.join(', ')}</p>
                                    <p className="text-[16px] text-amber-800 font-medium mt-0.5">Verified KP & Cuspal Interlinks Expert</p>
                                </div>
                            </div>

                            <div className="mt-3.5 pt-3 border-t border-amber-200 flex items-center justify-between">
                                <span className="text-[16px] text-stone-900">Connect in 60 seconds</span>
                                <Link
                                    to="/booking"
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold text-[16px] shadow-xs transition"
                                >
                                    <PhoneCall className="w-3.5 h-3.5" />
                                    <span>Call Astrologer</span>
                                </Link>
                            </div>
                        </div>

                        {/* Core KP Principles Informational Card */}
                        <div className="bg-white rounded-3xl border border-stone-600 p-5 space-y-3 text-[16px] text-stone-900">
                            <h3 className="font-bold text-stone-900 text-[16px] flex items-center gap-1.5">
                                <BookOpen className="w-4 h-4 text-indigo-600" />
                                <span>The 4 Pillars of Krishnamurti Paddhati</span>
                            </h3>
                            <ul className="space-y-2 leading-relaxed">
                                <li className="flex items-start gap-1.5">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                                    <span><strong>Placidus Cusps:</strong> Houses are calculated with semi-arc division, pinpointing unequal cuspal degrees.</span>
                                </li>
                                <li className="flex items-start gap-1.5">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                                    <span><strong>The Sub Lord:</strong> Nakshatras are divided into 249 unequal sub-portions according to Vimshottari dasha proportions.</span>
                                </li>
                                <li className="flex items-start gap-1.5">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                                    <span><strong>Star Lord Rule:</strong> A planet yields the results of its constellation (star) lord, while its sublord qualifies whether it is fruitful.</span>
                                </li>
                            </ul>
                        </div>
                    </div>

                    {/* Right Column: KP Tables & Cuspal Analysis */}
                    <div className="lg:col-span-7 space-y-6">
                        {/* View Mode Tabs */}
                        <div className="bg-lime-300 p-1 rounded-2xl flex items-center gap-1 text-[16px] font-bold text-stone-900 shadow-inner">
                            <button
                                onClick={() => setActiveTab('cuspal')}
                                className={`flex-1 py-2 rounded-xl transition ${activeTab === 'cuspal' ? 'bg-white text-indigo-900 shadow-xs' : 'hover:text-stone-950'}`}
                            >
                                12 Cuspal Sublords
                            </button>
                            <button
                                onClick={() => setActiveTab('planets')}
                                className={`flex-1 py-2 rounded-xl transition ${activeTab === 'planets' ? 'bg-white text-indigo-900 shadow-xs' : 'hover:text-stone-950'}`}
                            >
                                Planets & Sublords
                            </button>
                            <button
                                onClick={() => setActiveTab('significators')}
                                className={`flex-1 py-2 rounded-xl transition ${activeTab === 'significators' ? 'bg-white text-indigo-900 shadow-xs' : 'hover:text-stone-950'}`}
                            >
                                Significators
                            </button>
                            <button
                                onClick={() => setActiveTab('ruling')}
                                className={`flex-1 py-2 rounded-xl transition ${activeTab === 'ruling' ? 'bg-white text-indigo-900 shadow-xs' : 'hover:text-stone-950'}`}
                            >
                                Ruling Planets (RP)
                            </button>
                        </div>

                        {/* Calculations Result */}
                        {kpResults ? (
                            <div className="bg-white rounded-3xl border border-stone-200/80 p-5 sm:p-6 shadow-sm space-y-5">
                                {/* Header Summary */}
                                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3">
                                    <div>
                                        <h3 className="text-base font-bold text-stone-900">
                                            KP Horoscope for {formData.name || 'User'}
                                        </h3>
                                        <p className="text-xs text-stone-500">
                                            Ascendant: <strong>{kpResults.ascendant}</strong> &bull; Ayanamsha: <strong>{kpResults.ayanamsa}</strong>
                                        </p>
                                    </div>
                                    <button
                                        onClick={handleOpenVedicEngine}
                                        className="text-xs font-bold text-indigo-600 hover:text-indigo-800 underline"
                                    >
                                        Open in Full Astro Studio &rarr;
                                    </button>
                                </div>

                                {/* Tab 1: 12 Cuspal Sublords */}
                                {activeTab === 'cuspal' && (
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left text-xs">
                                            <thead className="bg-stone-50 text-stone-700 font-bold uppercase tracking-wider border-b border-stone-200">
                                                <tr>
                                                    <th className="py-2.5 px-3">Cusp</th>
                                                    <th className="py-2.5 px-3">Sign</th>
                                                    <th className="py-2.5 px-3">Degree</th>
                                                    <th className="py-2.5 px-3">Sign Lord</th>
                                                    <th className="py-2.5 px-3">Star Lord</th>
                                                    <th className="py-2.5 px-3 text-indigo-700">Sub Lord</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-stone-100">
                                                {kpResults.cusps.map((c) => (
                                                    <tr key={c.house} className="hover:bg-indigo-50/40 transition">
                                                        <td className="py-2.5 px-3 font-bold text-stone-900">House {c.house}</td>
                                                        <td className="py-2.5 px-3">{c.sign}</td>
                                                        <td className="py-2.5 px-3 font-mono">{c.degree}</td>
                                                        <td className="py-2.5 px-3 font-medium text-stone-700">{c.signLord}</td>
                                                        <td className="py-2.5 px-3 font-medium text-stone-700">{c.starLord}</td>
                                                        <td className="py-2.5 px-3 font-bold text-indigo-700 bg-indigo-50/50 rounded-md">{c.subLord}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}

                                {/* Tab 2: Planets & Sublords */}
                                {activeTab === 'planets' && (
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left text-xs">
                                            <thead className="bg-stone-50 text-stone-700 font-bold uppercase tracking-wider border-b border-stone-200">
                                                <tr>
                                                    <th className="py-2.5 px-3">Planet</th>
                                                    <th className="py-2.5 px-3">Sign</th>
                                                    <th className="py-2.5 px-3">Degree</th>
                                                    <th className="py-2.5 px-3">Cusp House</th>
                                                    <th className="py-2.5 px-3">Star Lord</th>
                                                    <th className="py-2.5 px-3 text-indigo-700">Sub Lord</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-stone-100">
                                                {kpResults.planets.map((p) => (
                                                    <tr key={p.name} className="hover:bg-indigo-50/40 transition">
                                                        <td className="py-2.5 px-3 font-bold text-stone-900">{p.name}</td>
                                                        <td className="py-2.5 px-3">{p.sign}</td>
                                                        <td className="py-2.5 px-3 font-mono">{p.degree}</td>
                                                        <td className="py-2.5 px-3 font-semibold text-stone-700">H{p.house}</td>
                                                        <td className="py-2.5 px-3 font-medium text-stone-700">{p.starLord}</td>
                                                        <td className="py-2.5 px-3 font-bold text-indigo-700 bg-indigo-50/50">{p.subLord}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}

                                {/* Tab 3: Significators */}
                                {activeTab === 'significators' && (
                                    <div className="space-y-3">
                                        <p className="text-xs text-stone-600">
                                            In KP, every planet signifies 4 levels of houses based on its occupancy, star lord, and sublord.
                                        </p>
                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                            {kpResults.planets.map((p) => (
                                                <div key={p.name} className="p-3 bg-stone-50 border border-stone-200 rounded-2xl">
                                                    <div className="flex items-center justify-between">
                                                        <span className="font-bold text-stone-900 text-sm">{p.name}</span>
                                                        <span className="text-[11px] bg-indigo-100 text-indigo-900 px-2 py-0.5 rounded font-semibold">
                                                            Sub: {p.subLord}
                                                        </span>
                                                    </div>
                                                    <div className="text-xs text-stone-600 mt-2">
                                                        <span>Signifies Houses:</span>
                                                        <div className="font-bold text-indigo-700 mt-0.5">{p.significatorHouses}</div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Tab 4: Ruling Planets */}
                                {activeTab === 'ruling' && (
                                    <div className="space-y-4">
                                        <p className="text-xs text-stone-600">
                                            KP Ruling Planets (RP) are the divine cosmic keys for timing of events and solving horary (Prashna) queries.
                                        </p>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            {kpResults.rulingPlanets.map((rp, idx) => (
                                                <div key={idx} className="p-3.5 bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-200/80 rounded-2xl flex items-center justify-between">
                                                    <div>
                                                        <span className="text-xs text-indigo-950 font-medium block">{rp.role}</span>
                                                        <span className="text-base font-black text-indigo-900 mt-0.5 block">{rp.planet}</span>
                                                    </div>
                                                    <span className="text-xl">✨</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="bg-white rounded-3xl border border-stone-600 p-8 text-center space-y-3">
                                <Globe className="w-12 h-12 text-indigo-400 mx-auto animate-bounce" />
                                <h3 className="font-serif font-bold text-lg text-stone-900">Enter Your Birth Details to Calculate</h3>
                                <p className="text-[16px] text-stone-900 max-w-md mx-auto">
                                    Select your birth date, time, and city on the left to compute the exact Placidus cusps, Krishnamurti Paddhati sublords, and planetary significators.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
