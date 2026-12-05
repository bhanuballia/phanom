import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Navigation from '../../components/Navigation';
import { useAuth } from '../../context/AuthContext';
import { PYTHON_ASTRO_URL } from '../../services/api';
import {
    Sparkles,
    Building2,
    ChevronRight,
    RefreshCw,
    Compass,
    Copy,
    Check,
    Heart,
    PhoneCall,
    ArrowUpRight,
    CheckCircle2
} from 'lucide-react';

async function fetchBusinessNaming(payload) {
    const endpoints = [
        `${PYTHON_ASTRO_URL}/api/naming/business-naming`,
        'https://pinak-bdvt.onrender.com/api/naming/business-naming',
        '/api/naming/business-naming'
    ];
    let lastError = 'Failed to calculate Business Naming insights.';
    for (const url of endpoints) {
        try {
            const res = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (res.ok) return await res.json();
            const txt = await res.text();
            if (txt) lastError = txt;
        } catch {
            // try next
        }
    }
    throw new Error(lastError);
}

const LIVE_NAMING_ASTROLOGERS = [
    { id: 'astro-1', name: 'Hony Singh', specialization: 'Business Naming & Numerology', pricing: 16, rating: 4.95, image: '/images/astrologers/hony-singh.jpg' },
    { id: 'astro-7', name: 'Ravi Jhangra', specialization: 'Vedic Muhurta & Brand Shastra', pricing: 9, rating: 4.9, image: '/images/astrologers/ravi-jhangra.jpg' },
    { id: 'astro-4', name: 'Monika Tyagi', specialization: 'Name Vibration & Tarot', pricing: 14, rating: 4.88, image: '/images/astrologers/monika-tyagi.jpg' }
];

export default function BusinessNamingPage() {
    const location = useLocation();
    const { user } = useAuth();
    const routeBirthData = location.state?.birthData || null;

    const [businessNamingData, setBusinessNamingData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeProfile, setActiveProfile] = useState(null);
    const [copiedIdx, setCopiedIdx] = useState(null);
    const [favorites, setFavorites] = useState([]);
    const [customBrand, setCustomBrand] = useState('');
    const [astroIndex, setAstroIndex] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setAstroIndex((prev) => (prev + 1) % LIVE_NAMING_ASTROLOGERS.length);
        }, 5000);
        return () => clearInterval(timer);
    }, []);

    const currentAstro = LIVE_NAMING_ASTROLOGERS[astroIndex];

    const loadData = async () => {
        setLoading(true);
        setError(null);
        try {
            const params = new URLSearchParams(window.location.search);
            const savedRaw = localStorage.getItem('worksheetData');
            const parsedWs = savedRaw ? (() => { try { return JSON.parse(savedRaw); } catch { return null; } })() : null;
            const bdLocal = parsedWs?.basic_details || {};
            const formRaw = localStorage.getItem('kundaliFormData');
            const parsedForm = formRaw ? (() => { try { return JSON.parse(formRaw); } catch { return null; } })() : null;

            const rawDate =
                params.get('date') ||
                routeBirthData?.date ||
                routeBirthData?.dob ||
                parsedForm?.date ||
                bdLocal.birth_date ||
                bdLocal.date ||
                user?.dateOfBirth ||
                user?.dob ||
                '1990-01-01';
            const cleanDate = String(rawDate).slice(0, 10);

            const payload = {
                date: cleanDate,
                time: params.get('time') || routeBirthData?.time || routeBirthData?.tob || parsedForm?.time || bdLocal.birth_time || bdLocal.time || user?.timeOfBirth || '12:00:00',
                lat: Number(params.get('lat') || routeBirthData?.lat || parsedForm?.lat || bdLocal.lat || 28.6139),
                lon: Number(params.get('lon') || routeBirthData?.lon || parsedForm?.lon || bdLocal.lon || 77.2090),
                tz_offset: Number(params.get('tz') || routeBirthData?.tz || parsedForm?.tz || bdLocal.tz_offset || 5.5)
            };

            setActiveProfile({
                name: params.get('name') || routeBirthData?.name || parsedForm?.name || bdLocal.name || user?.name || 'Entrepreneur',
                date: cleanDate,
                time: payload.time
            });

            const res = await fetchBusinessNaming(payload);
            setBusinessNamingData(res);
        } catch (err) {
            setError(err.message || 'Unable to load Business Naming analysis.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, [user]);

    const handleCopy = (idx, text) => {
        navigator.clipboard?.writeText(text);
        setCopiedIdx(idx);
        setTimeout(() => setCopiedIdx(null), 1600);
    };

    const toggleFavorite = (name) => {
        setFavorites((prev) =>
            prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]
        );
    };

    const syllableClean = (businessNamingData?.syllable || '').toLowerCase().trim();
    const customBrandMatches =
        customBrand.trim().length > 0 &&
        syllableClean.length > 0 &&
        customBrand.trim().toLowerCase().startsWith(syllableClean[0]);

    return (
        <div className="min-h-screen bg-[#faf8f5] text-stone-900 flex flex-col font-sans">
            <Navigation />

            {/* Royal Hero Header */}
            <section className="mt-[68px] sm:mt-[76px] bg-gradient-to-b from-[#160d26] via-[#1f1035] to-[#12071f] text-white py-3.5 sm:py-4 px-4 sm:px-6 relative overflow-hidden border-b border-purple-900/40">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-500/15 via-purple-900/20 to-transparent pointer-events-none" />

                <div className="max-w-6xl mx-auto relative z-10 space-y-1">
                    <div className="flex items-center gap-2 text-[11px] text-purple-200/80">
                        <Link to="/kundali-hub" className="hover:text-white transition">Kundali Hub</Link>
                        <ChevronRight className="w-3 h-3 text-stone-500" />
                        <span className="text-amber-300 font-semibold">Business Naming (व्यवसाय नामकरण)</span>
                    </div>

                    <div className="flex flex-col lg:flex-row lg:items-stretch justify-between gap-3">
                        <div className="space-y-0.5 flex-1 max-w-md flex flex-col justify-center">
                            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-200 border border-amber-400/30 text-[10px] font-bold uppercase tracking-wider">
                                <Building2 className="w-3 h-3 text-amber-300" />
                                <span>Avakahada Chakra &bull; 10th House Karma</span>
                            </div>
                            <h1 className="text-xl sm:text-2xl font-serif font-black tracking-tight text-white leading-snug">
                                🏢 Vedic Business Naming Oracle
                            </h1>
                            {activeProfile && (
                                <p className="text-[11px] sm:text-xs text-purple-100/85">
                                    Brand syllables &amp; domains for <strong className="text-amber-200">{activeProfile.name}</strong> ({activeProfile.date})
                                </p>
                            )}
                        </div>

                        {/* Center "First Talk Free" Flex CTA -> /live-astrologers */}
                        <div className="flex items-center justify-center shrink-0">
                            <Link
                                to="/live-astrologers"
                                title="First Talk Free — Connect with Live Astrologer"
                                className="group inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 text-slate-950 font-extrabold shadow-lg shadow-amber-500/25 hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer border border-yellow-200/90"
                            >
                                <div className="w-7 h-7 rounded-full bg-white text-orange-600 flex items-center justify-center shadow-sm shrink-0">
                                    <PhoneCall className="w-3.5 h-3.5 animate-pulse" />
                                </div>
                                <div className="flex flex-col text-left leading-tight">
                                    <div className="flex items-center gap-1.5">
                                        <span className="text-xs sm:text-sm font-black uppercase tracking-wide text-slate-950">
                                            First Talk Free
                                        </span>
                                        <span className="text-[9px] bg-red-600 text-white font-black px-1.5 py-0.2 rounded-full uppercase tracking-wider animate-bounce">
                                            FREE
                                        </span>
                                    </div>
                                    <span className="text-[10px] font-bold text-amber-950 flex items-center gap-1">
                                        <span>Talk to Live Astrologer</span>
                                        <ArrowUpRight className="w-3 h-3" />
                                    </span>
                                </div>
                            </Link>
                        </div>

                        <div className="flex flex-wrap items-stretch gap-2.5 shrink-0">
                            <button
                                type="button"
                                onClick={loadData}
                                disabled={loading}
                                className="self-center inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold text-xs transition cursor-pointer disabled:opacity-50"
                            >
                                <RefreshCw className={`w-3.5 h-3.5 text-amber-300 ${loading ? 'animate-spin' : ''}`} />
                                <span>Refresh</span>
                            </button>

                            {/* Live Astrologer Card (Full Height of Royal Hero Header) */}
                            <div className="flex items-center gap-3.5 bg-white/10 backdrop-blur-md border border-amber-300/40 rounded-2xl px-4 py-2.5 shadow-xl min-w-[260px] self-stretch">
                                <div className="relative shrink-0">
                                    <img
                                        src={currentAstro.image}
                                        alt={currentAstro.name}
                                        onError={(e) => {
                                            e.currentTarget.onerror = null;
                                            e.currentTarget.src = '/images/astrologers/ravi-jhangra.jpg';
                                        }}
                                        className="w-16 h-16 rounded-xl object-cover border-2 border-amber-300/90 shadow-md"
                                    />
                                    <span className="absolute -bottom-1 -right-1 bg-emerald-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full border border-slate-900 flex items-center gap-0.5">
                                        <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                                        LIVE
                                    </span>
                                </div>
                                <div className="min-w-0 flex-1 text-left flex flex-col justify-between h-full py-0.5">
                                    <div>
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-sm font-serif font-bold text-white truncate">{currentAstro.name}</span>
                                            <span className="text-xs font-bold text-amber-300 shrink-0">★ {currentAstro.rating}</span>
                                        </div>
                                        <div className="text-xs text-purple-200/90 truncate max-w-[175px] mt-0.5">
                                            {currentAstro.specialization}
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between gap-2 mt-2">
                                        <span className="text-xs font-extrabold text-amber-200">₹{currentAstro.pricing}/min</span>
                                        <Link
                                            to="/booking"
                                            className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-black text-xs hover:scale-105 transition shadow-sm"
                                        >
                                            <PhoneCall className="w-3 h-3" />
                                            <span>Call Now</span>
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Main Content */}
            <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 w-full flex-1">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-24 gap-4">
                        <div className="w-14 h-14 border-4 border-purple-500/20 border-t-purple-700 rounded-full animate-spin" />
                        <p className="text-purple-800 font-black uppercase tracking-[0.25em] text-xs">
                            Analyzing Cosmic Sounds &amp; 10th House...
                        </p>
                    </div>
                ) : error ? (
                    <div className="bg-red-50 border border-red-200 text-red-800 p-6 rounded-2xl text-center space-y-2">
                        <p className="font-bold">{error}</p>
                        <p className="text-xs text-red-600">Ensure the Python astrology engine is running on port 8000.</p>
                    </div>
                ) : businessNamingData ? (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                        {/* LEFT COLUMN (4 Cols): Syllable Medallion + Alignment + Brand Tester */}
                        <div className="lg:col-span-4 space-y-5">
                            {/* Auspicious Starting Syllable Card */}
                            <div className="rounded-3xl p-7 text-center bg-gradient-to-br from-[#160d26] via-[#261245] to-[#12071f] text-white shadow-xl border border-amber-400/30 relative overflow-hidden">
                                <p className="text-[10px] uppercase font-black tracking-[0.3em] text-amber-300 mb-3">
                                    Auspicious Starting Syllable
                                </p>
                                <div className="w-32 h-32 mx-auto rounded-full bg-white/10 border-2 border-amber-300/80 flex items-center justify-center shadow-[0_0_40px_rgba(251,191,36,0.25)] my-2">
                                    <span className="text-5xl font-serif font-black text-amber-300">
                                        {businessNamingData.syllable}
                                    </span>
                                </div>
                                <p className="text-xs text-purple-200/85 italic mt-3">
                                    Derived from your Moon Nakshatra (Avakahada Chakra)
                                </p>
                            </div>

                            {/* 10th House & Domains */}
                            <div className="bg-white rounded-3xl p-5 border border-stone-200 shadow-xs space-y-4">
                                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-stone-700 border-b border-stone-100 pb-2">
                                    <Compass className="w-4 h-4 text-purple-600" />
                                    <span>Cosmic Business Alignment</span>
                                </div>

                                <div className="bg-purple-50/60 border border-purple-200/70 rounded-2xl p-3.5">
                                    <p className="text-[10px] font-black text-purple-700 uppercase tracking-wider">
                                        10th House Lord (Karma / Profession)
                                    </p>
                                    <p className="text-base font-serif font-black text-stone-900 mt-0.5">
                                        {businessNamingData.tenth_lord}
                                        {businessNamingData.tenth_house && (
                                            <span className="text-xs font-semibold text-stone-600 ml-1.5">
                                                (Ruling {businessNamingData.tenth_house})
                                            </span>
                                        )}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-[10px] font-black text-stone-500 uppercase tracking-wider mb-2">
                                        Recommended Business Domains
                                    </p>
                                    <div className="flex flex-wrap gap-1.5">
                                        {(businessNamingData.domains || []).map((d, i) => (
                                            <span
                                                key={i}
                                                className="bg-amber-50 text-amber-950 px-2.5 py-1 rounded-xl text-xs font-bold border border-amber-200"
                                            >
                                                {d}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Quick Brand Name Syllable Checker */}
                            <div className="bg-white rounded-3xl p-5 border border-stone-200 shadow-xs space-y-3">
                                <h3 className="text-xs font-black uppercase tracking-wider text-stone-800">
                                    ✨ Test Your Own Brand Idea
                                </h3>
                                <input
                                    type="text"
                                    value={customBrand}
                                    onChange={(e) => setCustomBrand(e.target.value)}
                                    placeholder={`e.g., ${businessNamingData.syllable || 'Sri'} Ventures`}
                                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white"
                                />
                                {customBrand.trim() && (
                                    <div
                                        className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 border ${
                                            customBrandMatches
                                                ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                                                : 'bg-amber-50 text-amber-900 border-amber-200'
                                        }`}
                                    >
                                        <CheckCircle2 className={`w-4 h-4 shrink-0 ${customBrandMatches ? 'text-emerald-600' : 'text-amber-600'}`} />
                                        <span>
                                            {customBrandMatches
                                                ? `Auspicious match! Starts harmoniously with your "${businessNamingData.syllable}" vibration.`
                                                : `Consider starting with "${businessNamingData.syllable}" for strongest Moon Nakshatra alignment.`}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* RIGHT COLUMN (8 Cols): AI Generated Name Suggestions + Shortlist */}
                        <div className="lg:col-span-8 space-y-5">
                            {favorites.length > 0 && (
                                <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 flex flex-wrap items-center gap-2">
                                    <span className="text-xs font-black uppercase tracking-wider text-amber-900 flex items-center gap-1">
                                        <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" /> Shortlisted:
                                    </span>
                                    {favorites.map((fav) => (
                                        <span
                                            key={fav}
                                            className="px-3 py-1 rounded-full bg-white border border-amber-300 text-xs font-bold text-stone-900"
                                        >
                                            {fav}
                                        </span>
                                    ))}
                                </div>
                            )}

                            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-stone-200 shadow-sm space-y-5">
                                <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                                    <div>
                                        <h2 className="font-serif font-black text-xl text-stone-900 flex items-center gap-2">
                                            <Sparkles className="w-5 h-5 text-amber-500" />
                                            <span>AI Generated Business Name Suggestions</span>
                                        </h2>
                                        <p className="text-xs text-stone-500 mt-0.5">
                                            Click the copy icon to save or heart icon to shortlist your favorite brand names.
                                        </p>
                                    </div>
                                    <span className="text-xs font-bold bg-purple-50 text-purple-800 px-3 py-1 rounded-full border border-purple-200">
                                        {(businessNamingData.mock_names || []).length} Names
                                    </span>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {(businessNamingData.mock_names || []).map((nameObj, i) => {
                                        let englishName = typeof nameObj === 'string' ? nameObj : nameObj.english;
                                        let hindiName = typeof nameObj === 'string' ? null : nameObj.hindi;

                                        if (englishName && typeof englishName === 'string' && englishName.includes(',') && !hindiName) {
                                            const parts = englishName.split(',');
                                            englishName = parts[0].trim();
                                            hindiName = parts.slice(1).join(',').trim();
                                        }

                                        const isFav = favorites.includes(englishName);
                                        return (
                                            <div
                                                key={i}
                                                className="group p-5 rounded-2xl bg-gradient-to-br from-stone-50 via-white to-purple-50/40 border border-stone-200 hover:border-purple-400 hover:shadow-md transition flex flex-col justify-between gap-3"
                                            >
                                                <div className="text-center space-y-1">
                                                    <div className="text-lg font-serif font-black text-stone-900 tracking-wide">
                                                        {englishName}
                                                    </div>
                                                    {hindiName && (
                                                        <div className="text-base font-bold text-purple-700">
                                                            {hindiName}
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="flex items-center justify-center gap-2 pt-2 border-t border-stone-100">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleCopy(i, hindiName ? `${englishName} (${hindiName})` : englishName)}
                                                        className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-white hover:bg-purple-50 text-stone-700 border border-stone-200 text-xs font-bold transition cursor-pointer"
                                                    >
                                                        {copiedIdx === i ? (
                                                            <>
                                                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                                                                <span className="text-emerald-700">Copied</span>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Copy className="w-3.5 h-3.5" />
                                                                <span>Copy</span>
                                                            </>
                                                        )}
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => toggleFavorite(englishName)}
                                                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg border text-xs font-bold transition cursor-pointer ${
                                                            isFav
                                                                ? 'bg-rose-50 text-rose-700 border-rose-300'
                                                                : 'bg-white hover:bg-rose-50 text-stone-700 border-stone-200'
                                                        }`}
                                                    >
                                                        <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`} />
                                                        <span>{isFav ? 'Saved' : 'Shortlist'}</span>
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </div>
                ) : null}
            </main>
        </div>
    );
}
