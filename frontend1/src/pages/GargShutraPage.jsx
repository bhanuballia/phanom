import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navigation from '../components/Navigation';
import PlaceAutocomplete from '../components/PlaceAutocomplete';
import { PYTHON_ASTRO_URL } from '../services/api';
import {
    BookOpen,
    Sparkles,
    ChevronRight,
    PhoneCall,
    ArrowUpRight,
    RefreshCw,
    User,
    Calendar,
    Clock,
    MapPin,
    ScrollText,
    Gem,
    Heart,
    CheckCircle2,
    Star
} from 'lucide-react';

const buildEndpoints = (path) => [
    `${PYTHON_ASTRO_URL}${path}`,
    `https://pinak-bdvt.onrender.com${path}`,
    path
];

export default function GargShutraPage() {
    // Active tab for mobile / quick focus, or side-by-side on desktop
    const [activeTab, setActiveTab] = useState('sutras'); // 'sutras' | 'name'

    // Garga Muni Sutras State
    const [chartData, setChartData] = useState(null);
    const [sutras, setSutras] = useState([]);
    const [loadingSutras, setLoadingSutras] = useState(false);
    const [sutraError, setSutraError] = useState(null);

    // Birth details form state
    const [birthName, setBirthName] = useState('');
    const [birthDate, setBirthDate] = useState('');
    const [birthTime, setBirthTime] = useState('12:00');
    const [placeName, setPlaceName] = useState('New Delhi, India');
    const [lat, setLat] = useState(28.6139);
    const [lon, setLon] = useState(77.2090);
    const [tz] = useState(5.5);

    // Garga Name Predictor State
    const [predictorName, setPredictorName] = useState('');
    const [nameResult, setNameResult] = useState(null);
    const [loadingName, setLoadingName] = useState(false);
    const [nameError, setNameError] = useState(null);

    // Load saved worksheetData if available
    useEffect(() => {
        try {
            const saved = localStorage.getItem('worksheetData');
            if (saved) {
                const parsed = JSON.parse(saved);
                if (parsed && parsed.basic_details) {
                    setChartData(parsed);
                    if (parsed.basic_details.name) setBirthName(parsed.basic_details.name);
                }
            }
        } catch {
            // ignore
        }
    }, []);

    // Fetch Garga Sutras whenever chartData updates
    useEffect(() => {
        if (!chartData || !chartData.basic_details) return;

        const fetchSutras = async () => {
            setLoadingSutras(true);
            setSutraError(null);
            const endpoints = buildEndpoints('/api/prediction/garga-sutras');

            for (const ep of endpoints) {
                try {
                    const response = await fetch(ep, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(chartData)
                    });
                    if (response.ok) {
                        const result = await response.json();
                        setSutras(result.sutras || []);
                        setLoadingSutras(false);
                        return;
                    }
                } catch {
                    // try next endpoint
                }
            }

            setSutraError('Failed to fetch Garga Sutras. Please ensure the astrology engine is running.');
            setLoadingSutras(false);
        };

        fetchSutras();
    }, [chartData]);

    const handleCalculateChart = async (e) => {
        e.preventDefault();
        if (!birthDate) {
            setSutraError('Please enter your Date of Birth.');
            return;
        }

        setLoadingSutras(true);
        setSutraError(null);
        setSutras([]);
        setActiveTab('sutras');

        const params = new URLSearchParams({
            name: birthName.trim() || 'User',
            date: birthDate,
            time: birthTime || '12:00',
            lat: String(lat),
            lon: String(lon),
            tz: String(tz)
        });

        const endpoints = buildEndpoints(`/api/horoscope?${params.toString()}`);
        for (const ep of endpoints) {
            try {
                const res = await fetch(ep);
                if (res.ok) {
                    const data = await res.json();
                    try {
                        localStorage.setItem('worksheetData', JSON.stringify(data));
                    } catch {
                        // ignore
                    }
                    setChartData(data);
                    return;
                }
            } catch {
                // try next
            }
        }

        setSutraError('Unable to calculate natal chart. Please ensure the astrology backend is running.');
        setLoadingSutras(false);
    };

    const handleNamePredict = async (e) => {
        e.preventDefault();
        if (!predictorName.trim()) return;

        setLoadingName(true);
        setNameError(null);
        setNameResult(null);
        setActiveTab('name');

        const endpoints = buildEndpoints(
            `/api/prediction/name-predictions?name=${encodeURIComponent(predictorName.trim())}`
        );
        let lastErr = 'Failed to calculate name predictions.';

        for (const ep of endpoints) {
            try {
                const response = await fetch(ep);
                const data = await response.json().catch(() => ({}));
                if (response.ok) {
                    setNameResult(data);
                    setLoadingName(false);
                    return;
                }
                if (data?.detail || data?.error) {
                    lastErr = data.detail || data.error;
                }
            } catch {
                // try next
            }
        }

        setNameError(lastErr);
        setLoadingName(false);
    };

    return (
        <div className="min-h-screen bg-[#faf8f5] text-stone-900 flex flex-col font-sans">
            <Navigation />

            {/* Compact Royal Hero Header */}
            <section className="bg-gradient-to-b from-[#160d26] via-[#1f1035] to-[#12071f] text-white py-6 px-4 sm:px-6 relative overflow-hidden border-b border-purple-900/40">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-500/20 via-indigo-950/20 to-transparent pointer-events-none" />

                <div className="max-w-7xl mx-auto relative z-10 space-y-2">
                    {/* Breadcrumb */}
                    <div className="flex items-center gap-2 text-xs text-purple-200/80">
                        <Link to="/" className="hover:text-purple-300 transition">Home</Link>
                        <ChevronRight className="w-3.5 h-3.5 text-stone-500" />
                        <span className="text-purple-300 font-semibold">Garga Muni Sutras (गर्ग संहिता व नाम फलित)</span>
                    </div>

                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div className="flex-1 max-w-xl space-y-1.5">
                            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-purple-500/20 to-amber-500/20 text-amber-200 border border-amber-400/30 text-[11px] font-bold uppercase tracking-wider">
                                <BookOpen className="w-3 h-3 text-amber-300" />
                                <span>Garga Samhita &bull; Avakahada Chakra &bull; Ancient Vedic Wisdom</span>
                            </div>
                            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-black tracking-tight text-white leading-tight">
                                🕉️ Garga Muni Sutras &amp; Name Predictor
                            </h1>
                            <p className="text-purple-100/80 text-xs sm:text-sm leading-relaxed">
                                Uncover rare planetary yogas from the ancient teachings of Sage Garga alongside instant marriage, finance, and destiny insights derived from your Name Akshar.
                            </p>
                        </div>

                        {/* Center Sage Garga Portrait Medallion */}
                        <div className="shrink-0 flex flex-col items-center justify-center">
                            <div className="relative group">
                                <div className="absolute -inset-1 rounded-full bg-gradient-to-tr from-amber-400 via-purple-500 to-amber-300 opacity-70 blur-sm group-hover:opacity-100 transition duration-500" />
                                <img
                                    src="/images/sage-garga.jpg"
                                    alt="Maharshi Garga (Sage Garga)"
                                    className="relative w-14 h-14 sm:w-28 sm:h-28 lg:w-38 lg:h-38 rounded-full object-cover border-2 border-amber-300/90 shadow-2xl"
                                />
                            </div>
                            <span className="mt-1.5 text-[14px] font-serif font-bold tracking-wider uppercase text-amber-200/90">
                                Maharshi Garga
                            </span>
                        </div>

                        {/* Right Side CTA */}
                        <div className="shrink-0 flex flex-wrap items-center gap-3">
                            <Link
                                to="/astrologers"
                                title="First Talk Free with Vedic Astrologer"
                                className="group relative inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 text-slate-950 font-extrabold shadow-xl shadow-amber-500/20 hover:shadow-amber-500/40 border border-yellow-200/90 hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer overflow-hidden"
                            >
                                <div className="w-9 h-9 rounded-full bg-white text-amber-900 flex items-center justify-center shadow-md group-hover:rotate-12 transition-transform shrink-0">
                                    <PhoneCall className="w-4 h-4 text-orange-600 animate-pulse" />
                                </div>
                                <div className="flex flex-col text-left leading-tight">
                                    <div className="flex items-center gap-1.5">
                                        <span className="text-xs sm:text-[24px] font-black uppercase tracking-wide text-slate-950">
                                            First Talk Free
                                        </span>
                                        <span className="text-[14px] bg-red-600 text-white font-black px-1.5 py-0.2 rounded-full uppercase tracking-wider animate-bounce shadow-xs">
                                            FREE
                                        </span>
                                    </div>
                                    <span className="text-[18px] font-bold text-amber-950 flex items-center gap-1 mt-0.5">
                                        <span>Consult Garga Samhita Expert</span>
                                        <ArrowUpRight className="w-3 h-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
                                    </span>
                                </div>
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 w-full flex-1">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

                    {/* Left Column (5 Cols): Input Cards */}
                    <div className="lg:col-span-5 space-y-6">

                        {/* Card 1: Garga Name Predictor (Quick & Instant) */}
                        <div className="bg-white rounded-3xl border border-stone-600 p-5 sm:p-6 shadow-sm space-y-4">
                            <div className="flex items-center justify-between border-b border-rose-100 pb-3">
                                <div>
                                    <h2 className="font-serif font-black text-stone-900 text-lg flex items-center gap-2">
                                        <span>💍</span> Garga Name Predictor
                                    </h2>
                                    <p className="text-[16px] text-black mt-0.5">
                                        Nakshatra, Rashi, marriage &amp; finance via Name Akshar
                                    </p>
                                </div>
                                <span className="text-[16px] font-bold bg-rose-50 text-rose-900 px-2.5 py-0.5 rounded-full border border-rose-200">
                                    No DOB Needed
                                </span>
                            </div>

                            <form onSubmit={handleNamePredict} className="space-y-3">
                                <div>
                                    <label className="text-[16px] font-bold text-stone-900 uppercase tracking-wider block mb-1">
                                        Enter Your First Name
                                    </label>
                                    <div className="relative">
                                        <User className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                        <input
                                            type="text"
                                            value={predictorName}
                                            onChange={(e) => setPredictorName(e.target.value)}
                                            placeholder="e.g., Rahul, Priya, Aarav"
                                            required
                                            className="w-full bg-stone-50 border border-stone-600 rounded-xl pl-9 pr-3 py-2.5 text-[16px] font-medium text-stone-900 outline-none focus:ring-2 focus:ring-rose-500 focus:bg-white transition"
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loadingName || !predictorName.trim()}
                                    className={`w-full py-2.5 rounded-xl font-bold text-sm shadow-sm transition flex items-center justify-center gap-2 cursor-pointer ${loadingName || !predictorName.trim()
                                        ? 'bg-stone-200 text-stone-400 cursor-not-allowed'
                                        : 'bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white'
                                        }`}
                                >
                                    {loadingName ? (
                                        <>
                                            <RefreshCw className="w-4 h-4 animate-spin" />
                                            <span>Analyzing Name Akshar...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Sparkles className="w-4 h-4" />
                                            <span>Get Name Predictions</span>
                                        </>
                                    )}
                                </button>

                                {nameError && (
                                    <div className="bg-red-50 border border-red-200 text-red-800 p-3 rounded-xl text-xs font-medium">
                                        {nameError}
                                    </div>
                                )}
                            </form>
                        </div>

                        {/* Card 2: Natal Birth Details for Garga Muni Sutras */}
                        <div className="bg-white rounded-3xl border border-stone-600 p-5 sm:p-6 shadow-sm space-y-4">
                            <div className="flex items-center justify-between border-b border-purple-100 pb-3">
                                <div>
                                    <h2 className="font-serif font-black text-stone-900 text-lg flex items-center gap-2">
                                        <span>📜</span> Garga Muni Sutras
                                    </h2>
                                    <p className="text-[16px] text-stone-900 mt-0.5">
                                        Evaluate classical planetary yogas from your birth chart
                                    </p>
                                </div>
                                <span className="text-[16px] font-bold bg-amber-300 text-purple-700 px-2.5 py-0.5 rounded-full border border-purple-200">
                                    Birth Chart
                                </span>
                            </div>

                            <form onSubmit={handleCalculateChart} className="space-y-3.5">
                                <div>
                                    <label className="text-[16px] font-bold text-stone-900 uppercase tracking-wider block mb-1">
                                        Full Name
                                    </label>
                                    <input
                                        type="text"
                                        value={birthName}
                                        onChange={(e) => setBirthName(e.target.value)}
                                        placeholder="e.g., Rahul Sharma"
                                        className="w-full bg-stone-50 border border-stone-600 rounded-xl px-3 py-2 text-[16px] text-stone-900 outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white transition"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="text-[16px] font-bold text-stone-900 uppercase tracking-wider flex items-center gap-1 mb-1">
                                            <Calendar className="w-3 h-3 text-purple-600" /> Date of Birth *
                                        </label>
                                        <input
                                            type="date"
                                            value={birthDate}
                                            onChange={(e) => setBirthDate(e.target.value)}
                                            required
                                            className="w-full bg-stone-50 border border-stone-600 rounded-xl px-3 py-2 text-[16px] text-stone-900 outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white transition"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-[16px] font-bold text-stone-900 uppercase tracking-wider flex items-center gap-1 mb-1">
                                            <Clock className="w-3 h-3 text-purple-600" /> Time of Birth
                                        </label>
                                        <input
                                            type="time"
                                            value={birthTime}
                                            onChange={(e) => setBirthTime(e.target.value)}
                                            className="w-full bg-stone-50 border border-stone-600 rounded-xl px-3 py-2 text-[16px] text-stone-900 outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white transition"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="text-[16px] font-bold text-stone-900 uppercase tracking-wider flex items-center gap-1 mb-1">
                                        <MapPin className="w-3 h-3 text-purple-600" /> Place of Birth
                                    </label>
                                    <PlaceAutocomplete
                                        value={placeName}
                                        onChange={(val) => setPlaceName(val)}
                                        onPlaceSelect={(place) => {
                                            if (place) {
                                                setPlaceName(place.name || place.formatted || '');
                                                if (place.lat && place.lon) {
                                                    setLat(parseFloat(place.lat));
                                                    setLon(parseFloat(place.lon));
                                                }
                                            }
                                        }}
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={loadingSutras || !birthDate}
                                    className={`w-full py-2.5 rounded-xl font-bold text-[16px] shadow-sm transition flex items-center justify-center gap-2 cursor-pointer ${loadingSutras || !birthDate
                                        ? 'bg-stone-200 text-stone-400 cursor-not-allowed'
                                        : 'bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-700 hover:from-purple-500 hover:to-indigo-500 text-white'
                                        }`}
                                >
                                    {loadingSutras ? (
                                        <>
                                            <RefreshCw className="w-4 h-4 animate-spin" />
                                            <span>Evaluating Garga Samhita...</span>
                                        </>
                                    ) : (
                                        <>
                                            <ScrollText className="w-4 h-4" />
                                            <span>Evaluate Garga Muni Sutras</span>
                                        </>
                                    )}
                                </button>
                            </form>
                        </div>

                        {/* About Garga Samhita Card */}
                        <div className="bg-white rounded-3xl border border-stone-600 p-5 space-y-2.5 text-[16px] text-stone-700">
                            <h3 className="font-serif font-black text-stone-900 text-[16px] flex items-center gap-2">
                                <BookOpen className="w-4 h-4 text-purple-600" />
                                <span>About Sage Garga&apos;s Teachings</span>
                            </h3>
                            <p className="leading-relaxed text-stone-900">
                                Maharshi Garga, one of the foremost sages of Vedic Jyotisha, authored timeless aphorisms (sutras) linking planetary dignity, house lordships, and the sacred Avakahada Chakra (name syllables) to marriage timing, prosperity, and spiritual destiny.
                            </p>
                        </div>
                    </div>

                    {/* Right Column (7 Cols): Results Area */}
                    <div className="lg:col-span-7 space-y-6">
                        {/* View Switcher Pills */}
                        <div className="bg-lime-300 p-1.5 rounded-2xl border border-stone-200 inline-flex gap-1.5 shadow-2xs">
                            <button
                                type="button"
                                onClick={() => setActiveTab('sutras')}
                                className={`px-4 py-2 rounded-xl text-[18px] font-bold transition flex items-center gap-2 cursor-pointer ${activeTab === 'sutras'
                                    ? 'bg-purple-700 text-white shadow-xs'
                                    : 'text-stone-900 hover:bg-stone-100'
                                    }`}
                            >
                                <ScrollText className="w-3.5 h-3.5" />
                                <span>Garga Muni Sutras</span>
                                {sutras.length > 0 && (
                                    <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${activeTab === 'sutras' ? 'bg-purple-500 text-white' : 'bg-purple-100 text-purple-800'}`}>
                                        {sutras.length}
                                    </span>
                                )}
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveTab('name')}
                                className={`px-4 py-2 rounded-xl text-[18px] font-bold transition flex items-center gap-2 cursor-pointer ${activeTab === 'name'
                                    ? 'bg-rose-600 text-white shadow-xs'
                                    : 'text-stone-900 hover:bg-stone-100'
                                    }`}
                            >
                                <Heart className="w-3.5 h-3.5" />
                                <span>Garga Name Predictor</span>
                                {nameResult && (
                                    <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${activeTab === 'name' ? 'bg-rose-400 text-white' : 'bg-rose-100 text-rose-800'}`}>
                                        Ready
                                    </span>
                                )}
                            </button>
                        </div>

                        {/* TAB 1: GARGA MUNI SUTRAS */}
                        {activeTab === 'sutras' && (
                            <div className="space-y-4">
                                {loadingSutras ? (
                                    <div className="bg-white rounded-3xl border border-purple-200 p-12 text-center space-y-3 shadow-sm">
                                        <RefreshCw className="w-8 h-8 text-purple-600 animate-spin mx-auto" />
                                        <p className="text-sm font-bold text-purple-900">
                                            Evaluating Planetary Combinations based on Garga Samhita...
                                        </p>
                                    </div>
                                ) : sutraError ? (
                                    <div className="bg-red-50 border border-red-200 text-red-800 p-5 rounded-2xl text-sm font-medium">
                                        {sutraError}
                                    </div>
                                ) : !chartData ? (
                                    <div className="bg-white rounded-3xl border border-dashed border-stone-300 p-10 text-center space-y-4 shadow-2xs">
                                        <div className="w-16 h-16 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center text-3xl mx-auto shadow-inner">
                                            🕉️
                                        </div>
                                        <div className="max-w-md mx-auto space-y-1.5">
                                            <h3 className="font-serif font-bold text-stone-900 text-xl">
                                                Discover Your Garga Muni Sutras
                                            </h3>
                                            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                                                Enter your birth details on the left to evaluate classical planetary aphorisms from the Garga Samhita, or try the instant Name Predictor without a birth chart.
                                            </p>
                                        </div>
                                    </div>
                                ) : sutras.length > 0 ? (
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between px-1">
                                            <h3 className="font-serif font-black text-stone-900 text-lg">
                                                Active Garga Sutras ({sutras.length})
                                            </h3>
                                            {chartData?.basic_details?.name && (
                                                <span className="text-xs font-semibold text-purple-800 bg-purple-100 px-3 py-1 rounded-full">
                                                    Chart: {chartData.basic_details.name}
                                                </span>
                                            )}
                                        </div>
                                        {sutras.map((sutra, idx) => (
                                            <div
                                                key={idx}
                                                className="bg-white rounded-2xl p-5 sm:p-6 border border-purple-200/80 shadow-xs hover:shadow-md hover:border-purple-300 transition relative overflow-hidden"
                                            >
                                                <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                                                    <h4 className="font-serif font-black text-purple-950 text-lg">
                                                        {sutra.name}
                                                    </h4>
                                                    {sutra.category && (
                                                        <span className="px-2.5 py-0.5 bg-purple-50 text-purple-700 border border-purple-200 text-[10px] rounded-full uppercase tracking-wider font-bold">
                                                            {sutra.category}
                                                        </span>
                                                    )}
                                                </div>

                                                {sutra.condition && (
                                                    <p className="text-[11px] text-stone-500 mb-3 uppercase tracking-wider font-bold">
                                                        Condition: {sutra.condition}
                                                    </p>
                                                )}

                                                <div className="text-sm text-stone-700 leading-relaxed border-l-3 border-purple-500 pl-4 py-1 bg-purple-50/40 rounded-r-xl italic">
                                                    {sutra.interpretation}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="bg-white rounded-3xl border border-stone-200 p-12 text-center space-y-2 shadow-xs">
                                        <span className="text-4xl block">🌌</span>
                                        <p className="text-sm text-stone-600 font-medium">
                                            No specific Garga Sutras are strongly prominent in this chart based on the current ruleset.
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* TAB 2: GARGA NAME PREDICTOR */}
                        {activeTab === 'name' && (
                            <div className="space-y-4">
                                {loadingName ? (
                                    <div className="bg-white rounded-3xl border border-rose-200 p-12 text-center space-y-3 shadow-sm">
                                        <RefreshCw className="w-8 h-8 text-rose-600 animate-spin mx-auto" />
                                        <p className="text-sm font-bold text-rose-900">
                                            Decoding Avakahada Chakra for &quot;{predictorName}&quot;...
                                        </p>
                                    </div>
                                ) : nameResult ? (
                                    <div className="space-y-5">
                                        {/* Top Banner Summary */}
                                        <div className="bg-gradient-to-br from-rose-900 via-purple-950 to-slate-950 text-white rounded-3xl p-6 shadow-xl border border-rose-500/30">
                                            <div className="flex items-center justify-between mb-4">
                                                <div>
                                                    <span className="text-[11px] font-bold uppercase tracking-wider text-rose-300">
                                                        Avakahada Chakra Reading
                                                    </span>
                                                    <h3 className="font-serif font-black text-2xl text-white mt-0.5">
                                                        Prediction for {nameResult.name}
                                                    </h3>
                                                </div>
                                                <span className="text-3xl">💍</span>
                                            </div>

                                            <div className="grid grid-cols-3 gap-3">
                                                <div className="bg-white/10 backdrop-blur-xs rounded-2xl p-3 text-center border border-white/10">
                                                    <div className="text-[10px] text-rose-200 uppercase font-bold tracking-wider">Name Akshar</div>
                                                    <div className="text-xl font-black text-white mt-0.5">{nameResult.akshar}</div>
                                                </div>
                                                <div className="bg-white/10 backdrop-blur-xs rounded-2xl p-3 text-center border border-white/10">
                                                    <div className="text-[10px] text-rose-200 uppercase font-bold tracking-wider">Rashi</div>
                                                    <div className="text-lg font-black text-amber-300 mt-0.5">{nameResult.rashi}</div>
                                                </div>
                                                <div className="bg-white/10 backdrop-blur-xs rounded-2xl p-3 text-center border border-white/10">
                                                    <div className="text-[10px] text-rose-200 uppercase font-bold tracking-wider">Nakshatra</div>
                                                    <div className="text-lg font-black text-purple-200 mt-0.5">{nameResult.nakshatra}</div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Life Areas */}
                                        <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-sm space-y-3">
                                            <h4 className="font-serif font-black text-rose-900 text-base flex items-center gap-2 border-b border-rose-100 pb-2">
                                                <Star className="w-4 h-4 text-rose-600" />
                                                <span>Life Areas</span>
                                            </h4>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                {Object.entries(nameResult.details || {})
                                                    .filter(([k]) => k !== 'qna')
                                                    .map(([key, val]) => (
                                                        <div key={key} className="bg-stone-50 rounded-xl p-3 border border-stone-200/80">
                                                            <div className="text-[11px] font-bold text-rose-700 uppercase tracking-wider capitalize mb-0.5">
                                                                {key.replace(/_/g, ' ')}
                                                            </div>
                                                            <div className="text-sm text-stone-800 font-medium">{val}</div>
                                                        </div>
                                                    ))}
                                            </div>
                                        </div>

                                        {/* Specific Answers */}
                                        {nameResult.details?.qna && Object.keys(nameResult.details.qna).length > 0 && (
                                            <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-sm space-y-3">
                                                <h4 className="font-serif font-black text-emerald-900 text-base flex items-center gap-2 border-b border-emerald-100 pb-2">
                                                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                                    <span>Specific Life Timing Answers</span>
                                                </h4>
                                                <div className="space-y-3">
                                                    {Object.entries(nameResult.details.qna).map(([key, val]) => (
                                                        <div key={key} className="bg-emerald-50/60 border border-emerald-200/70 rounded-xl p-3.5">
                                                            <div className="text-xs font-bold text-stone-700">
                                                                When will I {key.replace(/_/g, ' ')}?
                                                            </div>
                                                            <div className="text-sm font-bold text-emerald-800 mt-1">
                                                                → {val}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {nameResult.method && (
                                            <div className="text-xs text-stone-500 italic text-right px-2">
                                                Method: {nameResult.method}
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="bg-white rounded-3xl border border-dashed border-stone-600 p-10 text-center space-y-4 shadow-2xs">
                                        <div className="w-16 h-16 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center text-3xl mx-auto shadow-inner">
                                            💍
                                        </div>
                                        <div className="max-w-md mx-auto space-y-1.5">
                                            <h3 className="font-serif font-bold text-stone-900 text-xl">
                                                Garga Name Predictor
                                            </h3>
                                            <p className="text-xs sm:text-[16px] text-stone-900 leading-relaxed">
                                                Enter your first name in the <strong>Garga Name Predictor</strong> card on the left to instantly reveal your Name Akshar, Rashi, Nakshatra, marriage timing, and financial outlook.
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
