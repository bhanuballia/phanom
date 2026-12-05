import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navigation from '../components/Navigation';
import PlaceAutocomplete from '../components/PlaceAutocomplete';
import ZodiacRectSign from '../components/ZodiacRectSign';
import {
    Compass,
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
    PhoneCall,
    ArrowUpRight,
    BookOpen,
    HelpCircle,
    Heart,
    Briefcase,
    Coins,
    Activity,
    Search,
    Baby,
    Plane,
    Scale,
    Send,
    Eye,
    MessageCircle,
    ExternalLink
} from 'lucide-react';
import { API_BASE_URL, PYTHON_ASTRO_URL, VEDIC_ASTROLOGY_BASE_URL, authAPI, buildAssetUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';

const PREDEFINED_QUESTIONS = {
    "Marriage / Relationship": [
        "Will I get married soon?",
        "When will I get married?",
        "Is this the right time for marriage?",
        "Will my marriage be delayed?",
        "Will I have a love marriage or arranged marriage?",
        "Will my marriage proposal succeed?",
        "Is the current relationship leading to marriage?",
        "Will I marry the person I love?",
        "Is there another marriage indication in my chart?",
        "Will there be obstacles to my marriage?",
        "Does my partner truly love me?",
        "Is my partner loyal and faithful?",
        "Will reconciliation happen after separation?",
        "Will my ex return?",
        "Is my current relationship stable?",
        "Are hidden problems present in this relationship?",
        "Should I continue this relationship?",
        "Will our families approve?",
        "Is there a third person involved?",
        "Will this relationship end in commitment?"
    ],
    "Career / Job": [
        "Will I get a job soon?",
        "When will I receive employment?",
        "Will I clear my interview?",
        "Should I change my current job?",
        "Will I receive a promotion?",
        "Will my salary increase?",
        "Should I continue in my present company?",
        "Will I get a government job?",
        "Is business better than service for me?",
        "Will I get an overseas job opportunity?",
        "Should I start my own business?",
        "Will my startup succeed?",
        "Will my career improve this year?",
        "Is job loss indicated?",
        "Will I be transferred?"
    ],
    "Wealth / Finance": [
        "Will my financial condition improve?",
        "Will I recover my blocked money?",
        "Will I receive an inheritance?",
        "Is this the right time to invest?",
        "Will I gain profit from this business?",
        "Should I purchase shares or mutual funds?",
        "Will I be able to repay my debts?",
        "Will I receive the expected payment?",
        "Is there a chance of sudden wealth?",
        "Will I buy a house this year?",
        "Will I purchase a vehicle?",
        "Is this property investment favorable?",
        "Will my loan be approved?",
        "Is there a risk of financial loss?",
        "Will legal disputes affect my finances?"
    ],
    "Health / Disease": [
        "Will I recover from my illness?",
        "Is the disease serious?",
        "What is the likely duration of this illness?",
        "Will surgery be successful?",
        "Should surgery be avoided?",
        "Is hospitalization indicated?",
        "Will medical treatment work?",
        "Is there a hidden disease?",
        "Will the patient regain full health?",
        "Is this health condition temporary?",
        "Are there chances of relapse?",
        "Is stress affecting my health?",
        "Should I seek a second medical opinion?",
        "Is this the right time for treatment?",
        "Will alternative therapies help?"
    ],
    "Missing Item / Property": [
        "Will my lost item be recovered?",
        "Where is the missing object located?",
        "Was the item stolen or misplaced?",
        "Who took the missing item?",
        "Will the missing person return safely?",
        "Will I recover my lost documents?",
        "Is the property dispute resolvable?",
        "Will I regain possession of my property?",
        "Is the item nearby or far away?",
        "How long will it take to recover it?",
        "Is the missing item permanently lost?",
        "Can legal action help recover it?",
        "Was the loss caused by negligence?",
        "Is someone hiding the object?",
        "What direction should I search?"
    ],
    "Children": [
        "Will I have children?",
        "When will childbirth occur?",
        "Is there delay in childbirth?",
        "Will fertility treatment succeed?",
        "Will I have a healthy child?",
        "Is adoption indicated?",
        "Will I have more than one child?",
        "Is there a possibility of miscarriage?",
        "Will the pregnancy proceed safely?",
        "Will my child be successful?",
        "Are there obstacles in conception?",
        "Will I have a son or daughter?",
        "Should medical intervention be pursued?",
        "Will the child be born this year?",
        "Is progeny yoga active?"
    ],
    "Travel / Education": [
        "Will my planned journey be successful?",
        "Is foreign travel indicated?",
        "When will I travel abroad?",
        "Will my visa be approved?",
        "Is relocation favorable?",
        "Should I postpone this trip?",
        "Will my pilgrimage be successful?",
        "Will business travel bring gains?",
        "Is there risk during travel?",
        "Will I settle overseas?",
        "Will I pass my examinations?",
        "Will I gain admission to my desired institution?",
        "Should I pursue higher studies?",
        "Will I complete my education successfully?",
        "Is studying abroad favorable?",
        "Will I receive a scholarship?",
        "Which field of study suits me?",
        "Will competitive exams be successful?",
        "Should I change my academic path?",
        "Will this educational investment benefit me?"
    ],
    "Litigation / Enemies": [
        "Will I win the court case?",
        "How long will the litigation continue?",
        "Should I settle outside court?",
        "Is compromise advisable?",
        "Will my enemies succeed against me?",
        "Will hidden enemies be exposed?",
        "Will I face legal penalties?",
        "Is imprisonment indicated?",
        "Will I receive justice?",
        "Will the dispute resolve peacefully?",
        "Is the opposing party stronger?",
        "Will I recover losses from litigation?",
        "Should I proceed with the lawsuit?",
        "Is arbitration favorable?",
        "Will government authorities support me?"
    ],
    "Other": []
};

const CATEGORIES = [
    "Other",
    "Marriage / Relationship",
    "Career / Job",
    "Wealth / Finance",
    "Health / Disease",
    "Missing Item / Property",
    "Children",
    "Travel / Education",
    "Litigation / Enemies"
];

const DEFAULT_PRASHNA_ASTROLOGERS = [
    { _id: 'astro-7', name: 'Ravi Jhangra', specialization: ['Prashna Shastra', 'Horary Kundali', 'Vedic Astrology'], pricing: 9, isAvailable: true, image: '/images/astrologers/ravi-jhangra.jpg', rating: 4.9, exp: '14+ yrs' },
    { _id: 'astro-1', name: 'Hony Singh', specialization: ['KP Horary (Prashna)', 'Instant Stellar Answers', 'Remedies'], pricing: 16, isAvailable: true, image: '/images/astrologers/hony-singh.jpg', rating: 4.95, exp: '18+ yrs' },
    { _id: 'astro-4', name: 'Monika Tyagi', specialization: ['Horary Divination', 'Tarot & Prashna', 'Relationship Guidance'], pricing: 14, isAvailable: true, image: '/images/astrologers/monika-tyagi.jpg', rating: 4.88, exp: '12+ yrs' }
];

export default function AskPrasanaPage() {
    const navigate = useNavigate();
    const { user } = useAuth();

    const [question, setQuestion] = useState("");
    const [category, setCategory] = useState("Career / Job");
    const [horaryNumber, setHoraryNumber] = useState("");
    const [useKpHorary, setUseKpHorary] = useState(false);

    // Geographic coordinates for the question moment
    const [lat, setLat] = useState(28.6139);
    const [lon, setLon] = useState(77.2090);
    const [locationName, setLocationName] = useState("New Delhi, India");
    const [manualLocationSet, setManualLocationSet] = useState(false);

    // Calculation & State
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);

    // Rotating astrologer banner state
    const [astroIndex, setAstroIndex] = useState(0);
    const [liveAstrologers, setLiveAstrologers] = useState(DEFAULT_PRASHNA_ASTROLOGERS);

    // Auto-detect location on initial load if possible
    useEffect(() => {
        if ("geolocation" in navigator) {
            navigator.geolocation.getCurrentPosition(
                async (pos) => {
                    const latVal = parseFloat(pos.coords.latitude.toFixed(4));
                    const lonVal = parseFloat(pos.coords.longitude.toFixed(4));
                    setLat(latVal);
                    setLon(lonVal);
                    try {
                        const geoRes = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latVal}&lon=${lonVal}&zoom=10`, {
                            headers: { 'Accept-Language': 'en' }
                        });
                        if (geoRes.ok) {
                            const geoData = await geoRes.json();
                            const addr = geoData.address || {};
                            const cityStr = addr.city || addr.town || addr.village || addr.suburb || addr.state || "";
                            const countryStr = addr.country || "";
                            if (cityStr || countryStr) {
                                setLocationName([cityStr, countryStr].filter(Boolean).join(", "));
                            }
                        }
                    } catch {
                        // keep default
                    }
                },
                () => {
                    // keep New Delhi default
                }
            );
        }
    }, []);

    // Fetch live astrologers
    useEffect(() => {
        let isMounted = true;
        const fetchAstros = async () => {
            try {
                const res = await authAPI.getAstrologers();
                const apiAstros = res.data?.astrologers || [];
                if (isMounted && apiAstros.length > 0) {
                    const merged = DEFAULT_PRASHNA_ASTROLOGERS.map((def) => {
                        const found = apiAstros.find(
                            (a) =>
                                a.name &&
                                a.name.toLowerCase().includes(def.name.toLowerCase())
                        );
                        return found
                            ? {
                                ...found,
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
                // fallback
            }
        };
        fetchAstros();
        return () => { isMounted = false; };
    }, []);

    // 5-second rotation
    useEffect(() => {
        const listLen = liveAstrologers.length || DEFAULT_PRASHNA_ASTROLOGERS.length;
        const timer = setInterval(() => {
            setAstroIndex(prev => (prev + 1) % listLen);
        }, 5000);
        return () => clearInterval(timer);
    }, [liveAstrologers.length]);

    const currentAstro = liveAstrologers[astroIndex % liveAstrologers.length] || DEFAULT_PRASHNA_ASTROLOGERS[0];
    const astroImgSrc = currentAstro.image?.startsWith('/') ? currentAstro.image : '/images/astrologers/ravi-jhangra.jpg';

    const handleAskPrashna = async (e) => {
        if (e) e.preventDefault();
        if (!question.trim()) {
            setError("Please enter a question.");
            return;
        }

        setLoading(true);
        setError(null);
        setResult(null);

        const submitPrashna = async (latitude, longitude) => {
            try {
                const path = useKpHorary ? '/api/prashna/kp-ask' : '/api/prashna/ask';
                const endpoints = [
                    `${PYTHON_ASTRO_URL}${path}`,
                    `https://pinak-bdvt.onrender.com${path}`,
                    `${API_BASE_URL}${useKpHorary ? '/prashna/kp-ask' : '/prashna/ask'}`,
                    path
                ];

                const payload = {
                    latitude,
                    longitude,
                    question: question.trim(),
                    category
                };
                if (useKpHorary && horaryNumber) {
                    payload.horary_number = parseInt(horaryNumber, 10);
                }

                let lastErrorMsg = null;
                for (const ep of endpoints) {
                    try {
                        const res = await fetch(ep, {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify(payload)
                        });
                        const data = await res.json().catch(() => ({}));
                        if (res.ok) {
                            setResult(data);
                            setLoading(false);
                            return;
                        }
                        if (data?.detail) {
                            lastErrorMsg = data.detail;
                        }
                    } catch {
                        // try next endpoint
                    }
                }

                setError(lastErrorMsg || "Network error. Is the backend running?");
            } catch {
                setError("Network error. Is the backend running?");
            } finally {
                setLoading(false);
            }
        };

        if (!manualLocationSet && "geolocation" in navigator) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const liveLat = position.coords.latitude;
                    const liveLon = position.coords.longitude;
                    setLat(parseFloat(liveLat.toFixed(4)));
                    setLon(parseFloat(liveLon.toFixed(4)));
                    submitPrashna(liveLat, liveLon);
                },
                () => {
                    // Fall back to current lat/lon state if geolocation is denied or unavailable
                    submitPrashna(lat, lon);
                },
                { timeout: 5000 }
            );
        } else {
            submitPrashna(lat, lon);
        }
    };

    const handleOpenVedicEngine = () => {
        const url = `${VEDIC_ASTROLOGY_BASE_URL}/?prashna=true&hide_search=true`;
        window.open(url, '_blank', 'noopener,noreferrer');
    };

    return (
        <div className="min-h-screen bg-[#faf8f5] text-stone-900 flex flex-col font-sans">
            <Navigation />

            {/* Hero Header Section - Compact Height */}
            <section className="bg-gradient-to-b from-[#160d26] via-[#1f1035] to-[#12071f] text-white py-6 px-4 sm:px-6 relative overflow-hidden border-b border-purple-900/40">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-500/20 via-indigo-950/20 to-transparent pointer-events-none" />

                <div className="max-w-7xl mx-auto relative z-10 space-y-2">
                    {/* Breadcrumb */}
                    <div className="flex items-center gap-2 text-xs text-purple-200/80">
                        <Link to="/" className="hover:text-purple-300 transition">Home</Link>
                        <ChevronRight className="w-3.5 h-3.5 text-stone-500" />
                        <span className="text-purple-300 font-semibold">Ask Prashna (प्रश्न कुण्डली व होरारी शास्त्र)</span>
                    </div>

                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="max-w-3xl space-y-1.5">
                            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-purple-500/20 to-indigo-500/20 text-purple-300 border border-purple-400/40 text-[11px] font-bold uppercase tracking-wider">
                                <Compass className="w-3 h-3 text-purple-300" />
                                <span>Horary Astrology &bull; Prashna Shastra &bull; Real-Time Stellar Divination</span>
                            </div>
                            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-black tracking-tight text-white leading-tight">
                                प्रश्न कुण्डली (Ask Prashna — Horary Astrology)
                            </h1>
                            <p className="text-purple-100/80 text-xs sm:text-sm leading-relaxed max-w-2xl">
                                The birth of a sincere question contains its answer. Prashna Shastra casts a precise planetary chart for the exact second you ask, revealing immediate outcomes without requiring your birth time.
                            </p>
                        </div>

                        {/* Right Side CTAs */}
                        <div className="shrink-0 flex flex-wrap items-center gap-3">
                            <Link
                                to="/astrologers"
                                title="First Talk Free with Prashna Expert"
                                className="group relative inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 text-slate-950 font-extrabold shadow-xl shadow-amber-500/20 hover:shadow-amber-500/40 border border-yellow-200/90 hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer overflow-hidden"
                            >
                                <div className="w-9 h-9 rounded-full bg-white text-amber-900 flex items-center justify-center shadow-md group-hover:rotate-12 transition-transform shrink-0">
                                    <PhoneCall className="w-4 h-4 text-orange-600 animate-pulse" />
                                </div>
                                <div className="flex flex-col text-left leading-tight">
                                    <div className="flex items-center gap-1.5">
                                        <span className="text-xs sm:text-[28px] font-black uppercase tracking-wide text-slate-950">
                                            First Talk Free
                                        </span>
                                        <span className="text-[20px] bg-red-600 text-white font-black px-1.5 py-0.2 rounded-full uppercase tracking-wider animate-bounce shadow-xs">
                                            FREE
                                        </span>
                                    </div>
                                    <span className="text-[18px] font-bold text-amber-950 flex items-center gap-1 mt-0.5">
                                        <span>Talk to Prashna Astrologer</span>
                                        <ArrowUpRight className="w-3 h-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
                                    </span>
                                </div>
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Main Content Layout */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 w-full flex-1 space-y-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

                    {/* Left Column (5 Cols): Query Form & Rotating Astrologer */}
                    <div className="lg:col-span-5 space-y-6">

                        {/* Form Card */}
                        <div className="bg-white rounded-3xl border border-stone-600 p-5 sm:p-6 shadow-sm space-y-5">
                            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                                <div>
                                    <h3 className="font-serif font-black text-stone-900 text-lg flex items-center gap-2">
                                        <span>🔮</span> Cast Divine Horary Chart
                                    </h3>
                                    <p className="text-[16px] text-stone-900 mt-0.5">Focus deeply on your question before submitting</p>
                                </div>
                                <span className="text-[14px] font-bold bg-purple-50 text-purple-700 px-2 py-0.5 rounded-full border border-purple-200">
                                    Instant Divination
                                </span>
                            </div>

                            <form onSubmit={handleAskPrashna} className="space-y-4">
                                {/* Category Selection */}
                                <div>
                                    <label className="text-[16px] font-bold text-stone-900 uppercase tracking-wider block mb-1">
                                        Question Sphere / Category
                                    </label>
                                    <select
                                        value={category}
                                        onChange={(e) => setCategory(e.target.value)}
                                        className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3 py-2 text-[16px] font-bold text-stone-900 outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white transition cursor-pointer"
                                    >
                                        {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                </div>

                                {/* Predefined Quick Questions */}
                                {category !== "Other" && PREDEFINED_QUESTIONS[category] && (
                                    <div className="bg-purple-50/50 rounded-2xl border border-purple-600 p-3 space-y-2">
                                        <span className="text-[16px] font-black text-purple-900 uppercase tracking-wider block">
                                            Quick Suggested Questions:
                                        </span>
                                        <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto">
                                            {PREDEFINED_QUESTIONS[category].map((q, idx) => (
                                                <button
                                                    key={idx}
                                                    type="button"
                                                    onClick={() => setQuestion(q)}
                                                    className={`text-[16px] px-2.5 py-1 rounded-full border transition cursor-pointer text-left ${question === q
                                                        ? "bg-purple-600 text-white border-purple-600 font-bold"
                                                        : "bg-white hover:bg-purple-100 text-stone-800 border-purple-200 font-medium"
                                                        }`}
                                                >
                                                    {q}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Question Input */}
                                <div>
                                    <label className="text-[16px] font-bold text-stone-900 uppercase tracking-wider block mb-1">
                                        Your Specific Divine Question
                                    </label>
                                    <textarea
                                        value={question}
                                        onChange={(e) => setQuestion(e.target.value)}
                                        placeholder="e.g. Will I get the appointment letter this week?"
                                        rows="3"
                                        className="w-full bg-stone-50 border border-stone-600 rounded-2xl p-3 text-xs sm:text-[16px] font-medium text-stone-900 outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white resize-none shadow-2xs"
                                    />
                                </div>

                                {/* Geographic Location of the Query */}
                                <div>
                                    <div className="flex items-center justify-between mb-1">
                                        <label className="text-[16px] font-bold text-stone-900 uppercase tracking-wider">
                                            Question Location (Latitude / Longitude)
                                        </label>
                                        <span className="text-[14px] text-stone-500">Auto-detected from browser</span>
                                    </div>
                                    <PlaceAutocomplete
                                        value={locationName}
                                        onChange={(val) => setLocationName(val)}
                                        onPlaceSelect={(place) => {
                                            if (place) {
                                                setLocationName(place.name || place.formatted || "");
                                                if (place.lat && place.lon) {
                                                    setLat(parseFloat(place.lat));
                                                    setLon(parseFloat(place.lon));
                                                    setManualLocationSet(true);
                                                }
                                            }
                                        }}
                                    />
                                    <div className="flex items-center justify-between text-[14px] text-stone-900 mt-1">
                                        <span>Coordinates: {lat.toFixed(4)}°N, {lon.toFixed(4)}°E</span>
                                        <span className="text-purple-700 font-semibold">{new Date().toLocaleTimeString()} (Current Moment)</span>
                                    </div>
                                </div>

                                {/* KP Horary Option */}
                                <div className="bg-stone-50 p-3 rounded-xl border border-stone-200 space-y-2">
                                    <div className="flex items-center justify-between">
                                        <label className="text-xs font-bold text-stone-800 cursor-pointer flex items-center gap-2">
                                            <input
                                                type="checkbox"
                                                checked={useKpHorary}
                                                onChange={(e) => setUseKpHorary(e.target.checked)}
                                                className="rounded text-purple-600 focus:ring-purple-500 cursor-pointer"
                                            />
                                            <span>Use KP Horary (1 to 249 Seed Number)</span>
                                        </label>
                                        <span className="text-[10px] bg-purple-100 text-purple-900 font-bold px-2 py-0.5 rounded-full">
                                            Advanced KP
                                        </span>
                                    </div>
                                    {useKpHorary && (
                                        <input
                                            type="number"
                                            min="1"
                                            max="249"
                                            value={horaryNumber}
                                            onChange={(e) => setHoraryNumber(e.target.value)}
                                            placeholder="Enter a seed number between 1 and 249"
                                            className="w-full bg-white border border-stone-300 rounded-lg px-3 py-1.5 text-xs text-stone-900 outline-none focus:ring-2 focus:ring-purple-500"
                                        />
                                    )}
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading || !question.trim()}
                                    className={`w-full py-3 rounded-xl font-bold text-[16px] shadow-md transition flex items-center justify-center gap-2 cursor-pointer ${loading || !question.trim()
                                        ? "bg-stone-200 text-stone-400 cursor-not-allowed"
                                        : "bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-700 hover:from-purple-500 hover:to-indigo-500 text-white shadow-purple-500/20"
                                        }`}
                                >
                                    {loading ? (
                                        <>
                                            <RefreshCw className="w-4 h-4 animate-spin" />
                                            <span>Consulting the  Stars...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Sparkles className="w-4 h-4 text-purple-200" />
                                            <span>Cast Prashna & Reveal Answer</span>
                                        </>
                                    )}
                                </button>

                                {error && (
                                    <div className="bg-red-50 border border-red-200 text-red-800 p-3 rounded-xl text-xs font-medium">
                                        {error}
                                    </div>
                                )}
                            </form>
                        </div>

                        {/* Rotating Astrologer Flex Banner (5-second rotation) */}
                        <div className="bg-gradient-to-br from-purple-50 via-indigo-50/40 to-yellow-50 border border-purple-600 rounded-3xl p-5 shadow-sm relative overflow-hidden">
                            <div className="flex items-center justify-between mb-3.5">
                                <span className="text-[16px] font-bold uppercase tracking-wider text-purple-950 bg-purple-200/90 px-3 py-1 rounded-full flex items-center gap-1.5 shadow-2xs">
                                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                    Live Prashna Shastra Consultation
                                </span>
                                <span className="text-[14px] text-purple-900 font-extrabold">₹{currentAstro.pricing}/min</span>
                            </div>

                            <div className="flex items-center gap-4">
                                <div className="relative shrink-0">
                                    <img
                                        key={currentAstro._id || currentAstro.name}
                                        src={astroImgSrc}
                                        alt={currentAstro.name}
                                        className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border-2 border-purple-300 shadow-sm"
                                        onError={(e) => {
                                            e.currentTarget.onerror = null;
                                            e.currentTarget.src = '/images/astrologers/ravi-jhangra.jpg';
                                        }}
                                    />
                                    <span className="absolute -bottom-1 -right-1 bg-emerald-500 text-white text-[11px] font-black px-1.5 py-0.2 rounded-full border border-white">
                                        LIVE
                                    </span>
                                </div>

                                <div className="min-w-0 flex-1">
                                    <h4 className="font-serif font-bold text-stone-900 text-[16px] truncate">{currentAstro.name}</h4>
                                    <p className="text-xs sm:text-[16px] text-stone-900 truncate mt-0.5">
                                        {Array.isArray(currentAstro.specialization) ? currentAstro.specialization.join(', ') : currentAstro.specialization}
                                    </p>
                                    <div className="flex items-center gap-2 text-[16px] text-purple-800 font-semibold mt-1">
                                        <span className="flex items-center gap-0.5 text-purple-600">★ {currentAstro.rating || 4.9}</span>
                                        <span>&bull;</span>
                                        <span>{currentAstro.exp || '12+ yrs'} Experience</span>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-4 pt-3.5 border-t border-purple-200/80 flex items-center justify-between">
                                <span className="text-[16px] text-stone-900 font-medium">Instant guidance on urgent life decisions</span>
                                <Link
                                    to="/booking"
                                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-[14px] shadow-xs transition hover:scale-105 active:scale-95"
                                >
                                    <PhoneCall className="w-3.5 h-3.5" />
                                    <span>Call Astrologer</span>
                                </Link>
                            </div>
                        </div>

                        {/* Core Prashna Rules Card */}
                        <div className="bg-white rounded-3xl border border-stone-600 p-5 space-y-3 text-[16px] text-stone-900">
                            <h3 className="font-serif font-black text-stone-900 text-[16px] flex items-center gap-2">
                                <BookOpen className="w-4 h-4 text-purple-600" />
                                <span>Foundational Principles of Prashna Shastra</span>
                            </h3>
                            <ul className="space-y-1.5 leading-relaxed">
                                <li className="flex items-start gap-1.5">
                                    <span className="text-purple-600 font-bold">&bull;</span>
                                    <span><strong>The Querent (Lagna):</strong> 1st house represents your frame of mind, sincerity, and destiny.</span>
                                </li>
                                <li className="flex items-start gap-1.5">
                                    <span className="text-purple-600 font-bold">&bull;</span>
                                    <span><strong>The Quesited (Target House):</strong> 7th for marriage, 10th for job, 2nd for money, 4th for home/lost item.</span>
                                </li>
                                <li className="flex items-start gap-1.5">
                                    <span className="text-purple-600 font-bold">&bull;</span>
                                    <span><strong>The Moon (Cosmic Messenger):</strong> Moon shows the flow of prana and timing of fruition.</span>
                                </li>
                                <li className="flex items-start gap-1.5">
                                    <span className="text-purple-600 font-bold">&bull;</span>
                                    <span><strong>Aspects & Combinations:</strong> Friendly mutual aspects indicate effortless fulfillment.</span>
                                </li>
                            </ul>
                        </div>
                    </div>

                    {/* Right Column (7 Cols): Reading, Score & Horary Chart */}
                    <div className="lg:col-span-7 space-y-6">
                        {result ? (
                            <div className="space-y-6 animate-fadeIn">
                                {/* Result Interpretation Card */}
                                <div className="bg-gradient-to-br from-purple-500/10 via-stone-900 to-stone-950 text-stone-100 rounded-3xl p-6 border border-purple-500/30 shadow-2xl relative overflow-hidden space-y-4">
                                    <div className="flex items-center justify-between border-b border-purple-500/20 pb-3">
                                        <h3 className="font-serif font-black text-purple-300 text-xl flex items-center gap-2">
                                            <span>📜</span> Divine Horary Interpretation
                                        </h3>
                                        <span className="text-xs bg-purple-500/20 text-purple-300 font-bold px-3 py-1 rounded-full border border-purple-400/30">
                                            Prashna Synthesis
                                        </span>
                                    </div>

                                    <div className="text-sm text-stone-200 leading-relaxed whitespace-pre-wrap">
                                        {result.reading}
                                    </div>

                                    <div className="pt-2 flex items-center justify-between text-xs text-purple-300/80 border-t border-purple-500/20">
                                        <span>Query: "{result.question}"</span>
                                        <span>{new Date(result.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                    </div>
                                </div>

                                {/* Score & Key House Lords Card */}
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                    <div className="bg-white p-4 rounded-2xl border border-stone-200 text-center shadow-xs">
                                        <div className="text-[11px] text-stone-500 uppercase font-bold tracking-wider mb-0.5">Querent (Lagna)</div>
                                        <div className="font-bold text-stone-900 text-sm">{result.lagna_sign}</div>
                                        <div className="text-[11px] text-purple-700 font-semibold">{result.lagna_lord}</div>
                                    </div>
                                    <div className="bg-white p-4 rounded-2xl border border-stone-200 text-center shadow-xs">
                                        <div className="text-[11px] text-stone-500 uppercase font-bold tracking-wider mb-0.5">Target House</div>
                                        <div className="font-bold text-stone-900 text-sm">House {result.target_house}</div>
                                        <div className="text-[11px] text-purple-700 font-semibold">{result.target_lord}</div>
                                    </div>
                                    <div className="bg-white p-4 rounded-2xl border border-stone-200 text-center shadow-xs">
                                        <div className="text-[11px] text-stone-500 uppercase font-bold tracking-wider mb-0.5">Mathematical Score</div>
                                        <div className={`font-black text-lg ${result.score > 0 ? 'text-emerald-600' : result.score < 0 ? 'text-rose-600' : 'text-stone-900'}`}>
                                            {result.score > 0 ? `+${result.score}` : result.score}
                                        </div>
                                        <div className="text-[10px] text-stone-500 font-semibold">Stellar Strength</div>
                                    </div>
                                    <div className="bg-white p-4 rounded-2xl border border-stone-200 text-center shadow-xs">
                                        <div className="text-[11px] text-stone-500 uppercase font-bold tracking-wider mb-0.5">Exact Time</div>
                                        <div className="font-bold text-stone-900 text-sm">
                                            {result.timestamp ? new Date(result.timestamp).toLocaleTimeString() : new Date().toLocaleTimeString()}
                                        </div>
                                        <div className="text-[10px] text-stone-500 font-semibold">Query Moment</div>
                                    </div>
                                </div>

                                {/* Astrological Reasoning Bullets */}
                                {result.reasoning && (Array.isArray(result.reasoning) ? result.reasoning.length > 0 : String(result.reasoning).trim().length > 0) && (
                                    <div className="bg-white rounded-3xl p-5 border border-stone-200 shadow-sm space-y-2">
                                        <h4 className="font-bold text-stone-900 text-xs uppercase tracking-wider">
                                            Astronomical & Horary Planetary Reasoning:
                                        </h4>
                                        <ul className="space-y-1.5 text-xs text-stone-700">
                                            {(Array.isArray(result.reasoning)
                                                ? result.reasoning
                                                : String(result.reasoning).split('\n').map(s => s.trim()).filter(Boolean)
                                            ).map((r, i) => (
                                                <li key={i} className="flex items-start gap-2">
                                                    <span className="text-purple-600 font-bold">✦</span>
                                                    <span>{r}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {/* Visual Prashna Chart if available */}
                                {result.chart && (
                                    <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-sm space-y-4">
                                        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                                            <h4 className="font-serif font-black text-stone-900 text-base flex items-center gap-2">
                                                <span>🌌</span> Prashna Kundali (Query Moment Chart)
                                            </h4>
                                            <span className="text-xs text-stone-500 font-medium">South / North Indian Layout</span>
                                        </div>
                                        <div className="flex justify-center p-2 bg-stone-50/70 rounded-2xl border border-stone-200">
                                            <ZodiacRectSign
                                                houses={result.chart.houses || result.chart}
                                                title="Horary Prashna Chart"
                                                hideOuterRect={true}
                                                scaleText={1.3}
                                            />
                                        </div>
                                    </div>
                                )}

                                {/* Deep Dive CTA button */}
                                <div className="p-4 bg-purple-50 rounded-2xl border border-purple-200 flex flex-col sm:flex-row items-center justify-between gap-3">
                                    <div className="text-xs text-purple-950 font-medium">
                                        Want to explore full Ashtamangala Prashna or detailed Dasha timeline?
                                    </div>
                                    <button
                                        onClick={handleOpenVedicEngine}
                                        className="px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white font-bold rounded-xl text-xs transition shadow-xs flex items-center gap-1.5 cursor-pointer shrink-0"
                                    >
                                        <span>Launch Vedic Prashna Engine</span>
                                        <ExternalLink className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </div>
                        ) : (
                            /* Idle Placeholder state */
                            <div className="bg-white rounded-3xl border border-dashed border-stone-600 p-10 text-center space-y-4 shadow-2xs">
                                <div className="w-16 h-16 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center text-3xl mx-auto shadow-inner">
                                    🔮
                                </div>
                                <div className="max-w-md mx-auto space-y-2">
                                    <h3 className="font-serif font-bold text-stone-900 text-xl">
                                        Cast Your Horary Question
                                    </h3>
                                    <p className="text-xs sm:text-[16px] text-stone-900 leading-relaxed">
                                        Select a topic on the left or type your own question. The Prashna engine will compute the exact planetary lagna, Moon's position, and mathematical fruition score to give you instant clarity.
                                    </p>
                                </div>

                                <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-left max-w-xl mx-auto text-[16px]">
                                    <div className="bg-stone-50 p-3.5 rounded-xl border border-stone-200">
                                        <span className="font-bold text-stone-900 block mb-1">⏱️ Exact Moment</span>
                                        <span className="text-stone-900">Calculated for the precise second you ask, capturing the universal pulse.</span>
                                    </div>
                                    <div className="bg-stone-50 p-3.5 rounded-xl border border-stone-200">
                                        <span className="font-bold text-stone-900 block mb-1">📍 Exact Coordinates</span>
                                        <span className="text-stone-900">Takes your local latitude and longitude for accurate ascendant degree.</span>
                                    </div>
                                    <div className="bg-stone-50 p-3.5 rounded-xl border border-stone-200">
                                        <span className="font-bold text-stone-900 block mb-1">⚡ No DOB Needed</span>
                                        <span className="text-stone-900">Ideal when birth date or time is unknown or unverified.</span>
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
