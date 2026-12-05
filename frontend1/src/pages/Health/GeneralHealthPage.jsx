import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Activity, ChevronRight, PhoneCall, ArrowUpRight, RefreshCw } from 'lucide-react';
import Navigation from '../../components/Navigation';
import { useAuth } from '../../context/AuthContext';
import { PYTHON_ASTRO_URL } from '../../services/api';
import DiagnosticDetails from '../../components/DiagnosticDetails';

const LIVE_HEALTH_ASTROLOGERS = [
    {
        name: 'Pt. Ravi Jhangra',
        specialization: 'Medical Astrology & 6th/8th House',
        rating: 4.9,
        pricing: 25,
        image: '/images/astrologers/ravi-jhangra.jpg'
    },
    {
        name: 'Acharya Kavita Sharma',
        specialization: 'Ayurvedic Dosha & Vitality Remedies',
        rating: 4.8,
        pricing: 30,
        image: '/images/astrologers/kavita-sharma.jpg'
    },
    {
        name: 'Dr. Ramesh Shastri',
        specialization: 'Health Dasha & Longevity Jyotish',
        rating: 4.9,
        pricing: 35,
        image: '/images/astrologers/ramesh-shastri.jpg'
    }
];

async function fetchHealthInsights() {
    const endpoints = [
        `${PYTHON_ASTRO_URL}/api/health`,
        'https://pinak-bdvt.onrender.com/api/health',
        '/api/health'
    ];
    for (const url of endpoints) {
        try {
            const res = await fetch(url);
            if (res.ok) return res.json();
        } catch {
            // try next
        }
    }
    return [];
}

export default function GeneralHealthPage() {
    const location = useLocation();
    const { user } = useAuth();
    const routeBirthData = location.state?.birthData || null;

    const [insights, setInsights] = useState([]);
    const [personalData, setPersonalData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filter, setFilter] = useState('All');
    const [userData, setUserData] = useState(null);
    const [worksheetData, setWorksheetData] = useState(null);
    const [isLightMode, setIsLightMode] = useState(true);
    const [astroIndex, setAstroIndex] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setAstroIndex((prev) => (prev + 1) % LIVE_HEALTH_ASTROLOGERS.length);
        }, 5000);
        return () => clearInterval(timer);
    }, []);

    const loadInsights = async () => {
        setLoading(true);
        setError(null);
        try {
            const params = new URLSearchParams(window.location.search);
            const savedRaw = localStorage.getItem('worksheetData');
            let parsed = savedRaw ? (() => { try { return JSON.parse(savedRaw); } catch { return null; } })() : null;
            const bdLocal = parsed?.basic_details || {};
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
                '';
            const cleanDate = rawDate ? String(rawDate).slice(0, 10) : '';

            const uData = {
                name: params.get('name') || routeBirthData?.name || parsedForm?.name || bdLocal.name || user?.name || 'Native',
                date: cleanDate,
                time: params.get('time') || routeBirthData?.time || routeBirthData?.tob || parsedForm?.time || bdLocal.birth_time || bdLocal.time || user?.timeOfBirth || '12:00',
                lat: Number(params.get('lat') || routeBirthData?.lat || parsedForm?.lat || bdLocal.lat || 28.6139),
                lon: Number(params.get('lon') || routeBirthData?.lon || parsedForm?.lon || bdLocal.lon || 77.2090),
                tz_offset: Number(params.get('tz') || routeBirthData?.tz || parsedForm?.tz || bdLocal.tz_offset || 5.5)
            };

            const general = await fetchHealthInsights().catch((e) => {
                console.error('General health insights fetch failed', e);
                return [];
            });

            // Auto-fetch full report data if worksheetData is missing
            if ((!parsed || !parsed.life_oracle?.health) && uData.date) {
                const reportEndpoints = [
                    `${PYTHON_ASTRO_URL}/api/report/data`,
                    'https://pinak-bdvt.onrender.com/api/report/data'
                ];
                for (const url of reportEndpoints) {
                    try {
                        const r = await fetch(url, {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify(uData)
                        });
                        if (r.ok) {
                            parsed = await r.json();
                            try { localStorage.setItem('worksheetData', JSON.stringify(parsed)); } catch {}
                            break;
                        }
                    } catch {
                        // try next
                    }
                }
            }

            if (parsed) {
                if (parsed.life_oracle && parsed.life_oracle.health) {
                    setPersonalData(parsed.life_oracle.health);
                }
                setWorksheetData(parsed);
            }

            setInsights(Array.isArray(general) ? general : []);
            if (uData.date || uData.name) setUserData(uData);
        } catch (err) {
            console.error('Health insights fetch error:', err);
            setError(`Connection Error: ${err.message || 'Unknown Error'}`);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadInsights();
    }, [user]);

    const currentAstro = LIVE_HEALTH_ASTROLOGERS[astroIndex];
    const categories = ['All', ...new Set(insights.map((item) => item.category).filter(Boolean))];
    const filteredInsights = filter === 'All' ? insights : insights.filter((item) => item.category === filter);

    if (loading) {
        return (
            <div className={`min-h-screen flex flex-col ${isLightMode ? 'bg-[#faf8f5]' : 'bg-slate-950'}`}>
                <Navigation />
                <div className="flex-1 flex flex-col items-center justify-center pt-20">
                    <div className="text-6xl mb-6 animate-pulse">🌿</div>
                    <p className="text-emerald-700 font-serif tracking-[4px] italic font-black text-xl uppercase">
                        Synchronizing Life Force...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div
            className={`min-h-screen flex flex-col font-sans ${isLightMode ? 'bg-[#faf8f5] text-stone-900' : 'bg-slate-950 text-slate-100'}`}
            style={{ paddingBottom: '100px' }}
        >
            <Navigation />

            {/* Royal Hero Header */}
            <section className="mt-[68px] sm:mt-[76px] bg-gradient-to-b from-[#160d26] via-[#1f1035] to-[#12071f] text-white py-3.5 sm:py-4 px-4 sm:px-6 relative overflow-hidden border-b border-purple-900/40">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-500/15 via-purple-900/20 to-transparent pointer-events-none" />

                <div className="max-w-6xl mx-auto relative z-10 space-y-1">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-purple-200/80">
                        <div className="flex items-center gap-2">
                            <Link to="/kundali-hub" className="hover:text-white transition">Kundali Hub</Link>
                            <ChevronRight className="w-3 h-3 text-stone-500" />
                            <span className="text-amber-300 font-semibold">Health &amp; Vitality Guide</span>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={loadInsights}
                                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-[11px] font-bold text-white transition cursor-pointer"
                            >
                                <RefreshCw className="w-3 h-3 text-amber-300" />
                                <span>Refresh</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setIsLightMode(!isLightMode)}
                                className="px-2.5 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-[11px] font-bold text-amber-200 transition cursor-pointer"
                            >
                                {isLightMode ? '☀️ Ivory Light' : '🌙 Dark'}
                            </button>
                        </div>
                    </div>

                    <div className="flex flex-col lg:flex-row lg:items-stretch justify-between gap-3">
                        <div className="space-y-0.5 flex-1 max-w-md flex flex-col justify-center">
                            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-200 border border-amber-400/30 text-[10px] font-bold uppercase tracking-wider w-fit">
                                <Activity className="w-3 h-3 text-amber-300" />
                                <span>Physical Blueprint &bull; Ayurvedic Wellness Diagnostic</span>
                            </div>
                            <h1 className="text-xl sm:text-2xl font-serif font-black tracking-tight text-white leading-snug">
                                🏥 Health &amp; Vitality Guide
                            </h1>
                            {userData?.name && (
                                <p className="text-[11px] sm:text-xs text-purple-100/85">
                                    Vitality diagnostic &amp; remedies for <strong className="text-amber-200">{userData.name}</strong>{userData.date ? ` (${userData.date})` : ''}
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

                        {/* Right Live Astrologer Card (Full Height of Royal Hero Header) */}
                        <div className="flex items-stretch shrink-0">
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

            {/* Sticky Category Filter Bar */}
            {categories.length > 1 && (
                <div
                    className={`sticky top-[76px] z-30 backdrop-blur-md border-b py-3.5 ${
                        isLightMode
                            ? 'bg-[#faf8f5]/92 border-stone-200'
                            : 'bg-slate-950/92 border-slate-800'
                    }`}
                >
                    <div className="max-w-6xl mx-auto px-4 sm:px-6 flex gap-2.5 overflow-x-auto">
                        {categories.map((cat) => (
                            <button
                                key={cat}
                                type="button"
                                onClick={() => setFilter(cat)}
                                className={`px-5 py-2 rounded-full text-xs font-black uppercase tracking-widest transition cursor-pointer whitespace-nowrap ${
                                    filter === cat
                                        ? 'bg-emerald-600 text-white shadow-md'
                                        : isLightMode
                                            ? 'bg-white text-stone-700 border border-stone-200 hover:bg-emerald-50 hover:text-emerald-800'
                                            : 'bg-slate-900 text-slate-300 border border-slate-700 hover:bg-slate-800'
                                }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Main Content */}
            <main className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-8 space-y-12">
                {error && (
                    <div className="bg-rose-50 border border-rose-200 p-6 rounded-3xl text-center">
                        <h3 className="text-lg font-serif font-black text-rose-700 italic mb-1">Connection Error</h3>
                        <p className="text-sm text-stone-600">{error}</p>
                    </div>
                )}

                {/* Personal Vitality Diagnostic Section */}
                {personalData && (
                    <section className="space-y-8">
                        <div className="flex items-center gap-4">
                            <div className="h-[2px] flex-1 bg-gradient-to-r from-transparent to-emerald-500/40" />
                            <h2 className={`text-2xl sm:text-3xl font-serif font-black italic ${isLightMode ? 'text-emerald-800' : 'text-emerald-400'}`}>
                                Vitality Diagnostic
                            </h2>
                            <div className="h-[2px] flex-1 bg-gradient-to-l from-transparent to-emerald-500/40" />
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* Health Score Card */}
                            <div className="bg-gradient-to-br from-emerald-900 via-emerald-950 to-slate-950 p-8 rounded-3xl border border-emerald-500/30 shadow-xl text-center text-white flex flex-col justify-center">
                                <p className="text-xs uppercase font-black tracking-[4px] text-emerald-300 mb-3">
                                    Physical Vitality Index
                                </p>
                                <div className="flex justify-center items-baseline gap-2 mb-2">
                                    <span className="text-6xl font-light text-white">{personalData.score}</span>
                                    <span className="text-xl font-light text-emerald-400">/100</span>
                                </div>
                                <p className="text-lg font-black uppercase tracking-[4px] text-amber-300">
                                    {personalData.label}
                                </p>
                            </div>

                            {/* Planetary Health Markers Card */}
                            <div className={`p-7 rounded-3xl border shadow-sm ${isLightMode ? 'bg-white border-stone-200' : 'bg-slate-900 border-slate-800'}`}>
                                <p className={`text-xs uppercase font-black tracking-[3px] mb-4 ${isLightMode ? 'text-emerald-800' : 'text-emerald-400'}`}>
                                    Planetary Health Markers
                                </p>
                                <div className="flex flex-col gap-3.5">
                                    {personalData.notes?.map((n, i) => (
                                        <div key={i} className="flex gap-3 items-start">
                                            <span className="text-emerald-600 font-bold mt-0.5">✦</span>
                                            <p className={`text-sm sm:text-base italic leading-relaxed ${isLightMode ? 'text-stone-700' : 'text-slate-300'}`}>
                                                {n}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Auspicious Wellness Remedies */}
                            <div className={`lg:col-span-2 p-7 rounded-3xl border shadow-sm ${isLightMode ? 'bg-white border-stone-200' : 'bg-slate-900 border-slate-800'}`}>
                                <p className={`text-xs uppercase font-black tracking-[3px] mb-4 ${isLightMode ? 'text-stone-500' : 'text-slate-400'}`}>
                                    Auspicious Wellness Remedies
                                </p>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {personalData.remedies?.map((r, i) => (
                                        <div
                                            key={i}
                                            className={`p-4 rounded-2xl border ${
                                                isLightMode
                                                    ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                                                    : 'bg-emerald-950/30 border-emerald-500/20 text-emerald-200'
                                            }`}
                                        >
                                            <p className="text-sm sm:text-base italic leading-relaxed">{r}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {worksheetData && (
                            <DiagnosticDetails domain="health" worksheetData={worksheetData} isLightMode={isLightMode} />
                        )}
                    </section>
                )}

                {/* General Insights: Vedic Wellness Principles */}
                <section className="space-y-6">
                    <div className="flex items-center gap-4">
                        <div className="h-[2px] flex-1 bg-gradient-to-r from-transparent to-stone-300" />
                        <h2 className={`text-2xl sm:text-3xl font-serif font-black italic ${isLightMode ? 'text-stone-900' : 'text-white'}`}>
                            Vedic Wellness Principles
                        </h2>
                        <div className="h-[2px] flex-1 bg-gradient-to-l from-transparent to-stone-300" />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredInsights.map((item, idx) => (
                            <div
                                key={idx}
                                className={`p-6 rounded-3xl border shadow-sm transition hover:shadow-md ${
                                    isLightMode
                                        ? 'bg-white border-stone-200'
                                        : 'bg-slate-900 border-slate-800'
                                }`}
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <span className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider border ${
                                        isLightMode
                                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                            : 'bg-emerald-950/50 text-emerald-300 border-emerald-500/30'
                                    }`}>
                                        {item.category}
                                    </span>
                                    <span className="text-2xl">{item.icon || '🧘'}</span>
                                </div>
                                <h3 className={`text-lg font-serif font-black mb-2 ${isLightMode ? 'text-stone-900' : 'text-white'}`}>
                                    {item.title}
                                </h3>
                                <p className={`text-sm sm:text-base leading-relaxed italic ${isLightMode ? 'text-stone-600' : 'text-slate-300'}`}>
                                    {item.content}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Footer */}
                <div className={`text-center p-8 rounded-3xl border ${isLightMode ? 'bg-emerald-50/70 border-emerald-200' : 'bg-slate-900 border-slate-800'}`}>
                    <p className={`text-2xl font-serif font-black italic mb-2 ${isLightMode ? 'text-emerald-800' : 'text-emerald-400'}`}>
                        Arogyam Dhansampada
                    </p>
                    <p className={`text-sm sm:text-base max-w-xl mx-auto mb-6 leading-relaxed ${isLightMode ? 'text-stone-600' : 'text-slate-400'}`}>
                        "Health is the greatest wealth. A balanced soul in a strong body is the foundation of all spiritual and material success."
                    </p>
                    <Link
                        to="/kundali-hub"
                        className="inline-flex items-center px-8 py-3 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black uppercase tracking-[3px] transition shadow-md"
                    >
                        Return to Kundali Hub
                    </Link>
                </div>
            </main>
        </div>
    );
}
