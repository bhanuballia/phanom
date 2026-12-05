import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Users, ChevronRight, PhoneCall, ArrowUpRight, RefreshCw } from 'lucide-react';
import Navigation from '../../components/Navigation';
import { useAuth } from '../../context/AuthContext';
import { PYTHON_ASTRO_URL } from '../../services/api';
import DiagnosticDetails from '../../components/DiagnosticDetails';

const LIVE_PARENTS_HEALTH_ASTROLOGERS = [
    {
        name: 'Pt. Ravi Jhangra',
        specialization: '4th & 9th House Parental Longevity',
        rating: 4.9,
        pricing: 25,
        image: '/images/astrologers/ravi-jhangra.jpg'
    },
    {
        name: 'Acharya Kavita Sharma',
        specialization: 'Sun, Moon & Family Health Remedies',
        rating: 4.8,
        pricing: 30,
        image: '/images/astrologers/kavita-sharma.jpg'
    },
    {
        name: 'Dr. Ramesh Shastri',
        specialization: 'Vedic Medical & Lineage Wellness',
        rating: 4.9,
        pricing: 35,
        image: '/images/astrologers/ramesh-shastri.jpg'
    }
];

async function fetchParentsHealthInsights() {
    const endpoints = [
        `${PYTHON_ASTRO_URL}/api/family-health/parents`,
        'https://pinak-bdvt.onrender.com/api/family-health/parents'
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

export default function ParentsHealthPage() {
    const location = useLocation();
    const { user } = useAuth();
    const routeBirthData = location.state?.birthData || null;

    const [isLightMode, setIsLightMode] = useState(true);
    const [insights, setInsights] = useState([]);
    const [personalData, setPersonalData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'mother' | 'father' | 'remedies'
    const [userData, setUserData] = useState(null);
    const [worksheetData, setWorksheetData] = useState(null);
    const [astroIndex, setAstroIndex] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setAstroIndex((prev) => (prev + 1) % LIVE_PARENTS_HEALTH_ASTROLOGERS.length);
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

            const general = await fetchParentsHealthInsights().catch((e) => {
                console.error('General parents health insights fetch failed', e);
                return [];
            });

            if ((!parsed || !parsed.life_oracle?.parents_health) && uData.date) {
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
                if (parsed.life_oracle && parsed.life_oracle.parents_health) {
                    setPersonalData(parsed.life_oracle.parents_health);
                }
                setWorksheetData(parsed);
            }

            setInsights(Array.isArray(general) ? general : []);
            if (uData.date || uData.name) setUserData(uData);
        } catch (err) {
            console.error('Parents health insights fetch error:', err);
            setError(`Connection Error: ${err.message || 'Unknown Error'}`);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadInsights();
    }, [user]);

    const currentAstro = LIVE_PARENTS_HEALTH_ASTROLOGERS[astroIndex];
    const motherData = personalData?.mother || {};
    const fatherData = personalData?.father || {};

    const getRiskBadgeClass = (level) => {
        if (level === 'High') return 'bg-rose-100 text-rose-700 border-rose-300';
        if (level === 'Moderate') return 'bg-amber-100 text-amber-800 border-amber-300';
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
    };

    if (loading) {
        return (
            <div className={`min-h-screen flex flex-col ${isLightMode ? 'bg-[#faf8f5]' : 'bg-slate-950'}`}>
                <Navigation />
                <div className="flex-1 flex flex-col items-center justify-center pt-20">
                    <div className="text-6xl mb-6 animate-bounce">👨‍👩‍👧</div>
                    <p className="text-rose-800 font-serif tracking-[4px] italic font-black text-xl uppercase">
                        Tracing Ancestral Vitality...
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
                            <span className="text-amber-300 font-semibold">Parents Health Guide</span>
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
                                <Users className="w-3 h-3 text-amber-300" />
                                <span>Lineage Vitality &bull; Parental Well-being &amp; Remedies</span>
                            </div>
                            <h1 className="text-xl sm:text-2xl font-serif font-black tracking-tight text-white leading-snug">
                                👨‍👩‍👧 Parents Health Guide
                            </h1>
                            {userData?.name && (
                                <p className="text-[11px] sm:text-xs text-purple-100/85">
                                    4th &amp; 9th House vitality analysis for <strong className="text-amber-200">{userData.name}</strong>{userData.date ? ` (${userData.date})` : ''}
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

            {/* Sticky Navigation Tabs (Overview / Mother / Father / Remedies) */}
            <div
                className={`sticky top-[76px] z-30 backdrop-blur-md border-b py-3 ${
                    isLightMode
                        ? 'bg-[#faf8f5]/92 border-stone-200'
                        : 'bg-slate-950/92 border-slate-800'
                }`}
            >
                <div className="max-w-6xl mx-auto px-4 sm:px-6 flex gap-2.5 overflow-x-auto">
                    {[
                        { id: 'overview', label: '📊 Overview', desc: 'Summary & Risk Status' },
                        { id: 'mother', label: "👩 Mother's Health", desc: '4th House & Moon' },
                        { id: 'father', label: "👨 Father's Health", desc: '9th House & Sun' },
                        { id: 'remedies', label: '🌿 Vedic Remedies', desc: 'Mantras & Charity' }
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveTab(tab.id)}
                            className={`px-4 py-2 rounded-2xl text-left transition cursor-pointer whitespace-nowrap flex flex-col ${
                                activeTab === tab.id
                                    ? 'bg-gradient-to-r from-[#1f1035] to-[#2e174f] text-amber-300 shadow-md border border-amber-400/40'
                                    : isLightMode
                                        ? 'bg-white text-stone-800 border border-stone-200 hover:bg-amber-50'
                                        : 'bg-slate-900 text-slate-200 border border-slate-700 hover:bg-slate-800'
                            }`}
                        >
                            <span className="text-sm font-black">{tab.label}</span>
                            <span className={`text-[11px] ${activeTab === tab.id ? 'text-purple-200' : isLightMode ? 'text-stone-500' : 'text-slate-400'}`}>
                                {tab.desc}
                            </span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Main Content */}
            <main className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-8 space-y-10">
                {error && (
                    <div className="bg-rose-50 border border-rose-200 p-6 rounded-3xl text-center">
                        <h3 className="text-lg font-serif font-black text-rose-700 italic mb-1">Connection Notice</h3>
                        <p className="text-sm text-stone-600">{error}</p>
                    </div>
                )}

                {/* TAB 1: OVERVIEW */}
                {activeTab === 'overview' && (
                    <section className="space-y-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Mother Card Summary */}
                            <div className={`p-7 rounded-3xl border shadow-sm ${isLightMode ? 'bg-white border-stone-200' : 'bg-slate-900 border-slate-800'}`}>
                                <div className="flex justify-between items-center gap-2 mb-4 flex-wrap">
                                    <span className="text-sm uppercase font-black tracking-widest text-rose-700">👩 Mother (4th House)</span>
                                    {motherData.risk_level && (
                                        <span className={`px-3 py-1 rounded-full text-xs font-black uppercase border ${getRiskBadgeClass(motherData.risk_level)}`}>
                                            {motherData.risk_level} Sensitivity
                                        </span>
                                    )}
                                </div>
                                <div className="text-4xl font-black text-rose-900 dark:text-amber-300 mb-3">
                                    {motherData.score !== undefined ? `${motherData.score}/100` : 'N/A'}
                                    <span className="text-sm font-semibold opacity-70 ml-2 text-rose-700">Vitality Index</span>
                                </div>
                                <p className={`text-sm sm:text-base italic leading-relaxed mb-5 ${isLightMode ? 'text-stone-700' : 'text-slate-300'}`}>
                                    {Array.isArray(motherData.notes) ? motherData.notes.join(' ') : (motherData.notes || 'Analyzed via 4th House & Moon placement.')}
                                </p>
                                <button
                                    type="button"
                                    onClick={() => setActiveTab('mother')}
                                    className="px-5 py-2.5 rounded-full bg-rose-700 hover:bg-rose-800 text-white text-xs font-black uppercase tracking-wider transition cursor-pointer shadow-sm"
                                >
                                    Explore Mother&apos;s Diagnostics →
                                </button>
                            </div>

                            {/* Father Card Summary */}
                            <div className={`p-7 rounded-3xl border shadow-sm ${isLightMode ? 'bg-white border-stone-200' : 'bg-slate-900 border-slate-800'}`}>
                                <div className="flex justify-between items-center gap-2 mb-4 flex-wrap">
                                    <span className="text-sm uppercase font-black tracking-widest text-rose-700">👨 Father (9th House)</span>
                                    {fatherData.risk_level && (
                                        <span className={`px-3 py-1 rounded-full text-xs font-black uppercase border ${getRiskBadgeClass(fatherData.risk_level)}`}>
                                            {fatherData.risk_level} Sensitivity
                                        </span>
                                    )}
                                </div>
                                <div className="text-4xl font-black text-rose-900 dark:text-amber-300 mb-3">
                                    {fatherData.score !== undefined ? `${fatherData.score}/100` : 'N/A'}
                                    <span className="text-sm font-semibold opacity-70 ml-2 text-rose-700">Vitality Index</span>
                                </div>
                                <p className={`text-sm sm:text-base italic leading-relaxed mb-5 ${isLightMode ? 'text-stone-700' : 'text-slate-300'}`}>
                                    {Array.isArray(fatherData.notes) ? fatherData.notes.join(' ') : (fatherData.notes || 'Analyzed via 9th House & Sun placement.')}
                                </p>
                                <button
                                    type="button"
                                    onClick={() => setActiveTab('father')}
                                    className="px-5 py-2.5 rounded-full bg-rose-700 hover:bg-rose-800 text-white text-xs font-black uppercase tracking-wider transition cursor-pointer shadow-sm"
                                >
                                    Explore Father&apos;s Diagnostics →
                                </button>
                            </div>
                        </div>

                        {worksheetData && (
                            <DiagnosticDetails domain="parents_health" worksheetData={worksheetData} isLightMode={isLightMode} />
                        )}
                    </section>
                )}

                {/* TAB 2: MOTHER'S HEALTH */}
                {activeTab === 'mother' && (
                    <section className={`p-7 rounded-3xl border shadow-sm space-y-6 ${isLightMode ? 'bg-white border-stone-200' : 'bg-slate-900 border-slate-800'}`}>
                        <h2 className="text-2xl font-serif font-black italic text-rose-900 dark:text-amber-300">
                            👩 Mother&apos;s Health Diagnostic (4th House &amp; Moon)
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className={`p-5 rounded-2xl border ${isLightMode ? 'bg-rose-50/70 border-rose-200' : 'bg-slate-800 border-slate-700'}`}>
                                <p className="text-xs uppercase font-black text-rose-700 mb-1">Primary Karaka</p>
                                <p className="text-lg font-black">Moon (Matru Karaka)</p>
                                <p className="text-xs italic opacity-80 mt-1">Governs emotional serenity, mind, and liquid balance.</p>
                            </div>
                            <div className={`p-5 rounded-2xl border ${isLightMode ? 'bg-rose-50/70 border-rose-200' : 'bg-slate-800 border-slate-700'}`}>
                                <p className="text-xs uppercase font-black text-rose-700 mb-1">Key Anatomical Focus</p>
                                <p className="text-lg font-black">{motherData.organs || 'Chest, Lungs, Stomach & Blood'}</p>
                                <p className="text-xs italic opacity-80 mt-1">Regions governed by 4th house and Cancer zodiac sign.</p>
                            </div>
                            <div className={`p-5 rounded-2xl border ${isLightMode ? 'bg-rose-50/70 border-rose-200' : 'bg-slate-800 border-slate-700'}`}>
                                <p className="text-xs uppercase font-black text-rose-700 mb-1">4th Lord</p>
                                <p className="text-lg font-black">{motherData.lord_4 || '4th Lord'}</p>
                                <p className="text-xs italic opacity-80 mt-1">Ruler of home peace and physical resilience for mother.</p>
                            </div>
                        </div>

                        <div>
                            <h3 className="text-lg font-black mb-3">Planetary Influences &amp; Strengths</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                {(motherData.planets || [
                                    { name: 'Moon', role: 'Matru Karaka', strength: '60/150' },
                                    { name: 'Venus', role: 'Comfort Karaka', strength: '60/150' }
                                ]).map((p, idx) => (
                                    <div key={idx} className={`p-4 rounded-2xl border ${isLightMode ? 'bg-stone-50 border-stone-200' : 'bg-slate-800 border-slate-700'}`}>
                                        <div className="flex justify-between font-black text-sm text-rose-700">
                                            <span>{p.name}</span>
                                            <span>{p.strength}</span>
                                        </div>
                                        <div className="text-xs italic mt-1 opacity-80">{p.role}</div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div>
                            <h3 className="text-lg font-black mb-2">Astrological Observations</h3>
                            <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-base">
                                {(motherData.notes || ['4th house receives supportive aspects.']).map((n, i) => (
                                    <li key={i}>{n}</li>
                                ))}
                            </ul>
                        </div>
                    </section>
                )}

                {/* TAB 3: FATHER'S HEALTH */}
                {activeTab === 'father' && (
                    <section className={`p-7 rounded-3xl border shadow-sm space-y-6 ${isLightMode ? 'bg-white border-stone-200' : 'bg-slate-900 border-slate-800'}`}>
                        <h2 className="text-2xl font-serif font-black italic text-rose-900 dark:text-amber-300">
                            👨 Father&apos;s Health Diagnostic (9th House &amp; Sun)
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className={`p-5 rounded-2xl border ${isLightMode ? 'bg-rose-50/70 border-rose-200' : 'bg-slate-800 border-slate-700'}`}>
                                <p className="text-xs uppercase font-black text-rose-700 mb-1">Primary Karaka</p>
                                <p className="text-lg font-black">Sun (Pitru Karaka)</p>
                                <p className="text-xs italic opacity-80 mt-1">Governs vitality, soul, heart, and bone structure.</p>
                            </div>
                            <div className={`p-5 rounded-2xl border ${isLightMode ? 'bg-rose-50/70 border-rose-200' : 'bg-slate-800 border-slate-700'}`}>
                                <p className="text-xs uppercase font-black text-rose-700 mb-1">Key Anatomical Focus</p>
                                <p className="text-lg font-black">{fatherData.organs || 'Thighs, Spine, Bones & Heart'}</p>
                                <p className="text-xs italic opacity-80 mt-1">Regions governed by 9th house and Sagittarius zodiac sign.</p>
                            </div>
                            <div className={`p-5 rounded-2xl border ${isLightMode ? 'bg-rose-50/70 border-rose-200' : 'bg-slate-800 border-slate-700'}`}>
                                <p className="text-xs uppercase font-black text-rose-700 mb-1">9th Lord</p>
                                <p className="text-lg font-black">{fatherData.lord_9 || '9th Lord'}</p>
                                <p className="text-xs italic opacity-80 mt-1">Ruler of fortune, longevity and vitality for father.</p>
                            </div>
                        </div>

                        <div>
                            <h3 className="text-lg font-black mb-3">Planetary Influences &amp; Strengths</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                {(fatherData.planets || [
                                    { name: 'Sun', role: 'Pitru Karaka', strength: '60/150' },
                                    { name: 'Jupiter', role: 'Protective Shield', strength: '60/150' }
                                ]).map((p, idx) => (
                                    <div key={idx} className={`p-4 rounded-2xl border ${isLightMode ? 'bg-stone-50 border-stone-200' : 'bg-slate-800 border-slate-700'}`}>
                                        <div className="flex justify-between font-black text-sm text-rose-700">
                                            <span>{p.name}</span>
                                            <span>{p.strength}</span>
                                        </div>
                                        <div className="text-xs italic mt-1 opacity-80">{p.role}</div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div>
                            <h3 className="text-lg font-black mb-2">Astrological Observations</h3>
                            <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-base">
                                {(fatherData.notes || ['9th house receives supportive aspects.']).map((n, i) => (
                                    <li key={i}>{n}</li>
                                ))}
                            </ul>
                        </div>
                    </section>
                )}

                {/* TAB 4: VEDIC REMEDIES */}
                {activeTab === 'remedies' && (
                    <section className="space-y-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Mother Remedies */}
                            <div className={`p-7 rounded-3xl border shadow-sm ${isLightMode ? 'bg-white border-stone-200' : 'bg-slate-900 border-slate-800'}`}>
                                <h3 className="text-xl font-serif font-black mb-4">👩 Remedies for Mother</h3>
                                <div className={`p-4 rounded-2xl border mb-4 ${isLightMode ? 'bg-rose-50 border-rose-200' : 'bg-slate-800 border-slate-700'}`}>
                                    <p className="text-[11px] uppercase font-black text-rose-700 mb-1">Recommended Mantra</p>
                                    <p className="text-sm font-black">{motherData.mantra || 'Om Som Somaya Namah & Om Namah Shivaya'}</p>
                                </div>
                                <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base">
                                    {(motherData.remedies || [
                                        'Respect Mother and seek her daily blessings.',
                                        'Donate Milk, Rice, White clothes on Mondays.',
                                        'Keep silver square piece in pocket or wear silver ring.',
                                        'Chant Om Som Somaya Namah for her well-being.'
                                    ]).map((rem, idx) => (
                                        <li key={idx}>{rem}</li>
                                    ))}
                                </ul>
                            </div>

                            {/* Father Remedies */}
                            <div className={`p-7 rounded-3xl border shadow-sm ${isLightMode ? 'bg-white border-stone-200' : 'bg-slate-900 border-slate-800'}`}>
                                <h3 className="text-xl font-serif font-black mb-4">👨 Remedies for Father</h3>
                                <div className={`p-4 rounded-2xl border mb-4 ${isLightMode ? 'bg-rose-50 border-rose-200' : 'bg-slate-800 border-slate-700'}`}>
                                    <p className="text-[11px] uppercase font-black text-rose-700 mb-1">Recommended Mantra</p>
                                    <p className="text-sm font-black">{fatherData.mantra || 'Om Suryaya Namah & Gayatri Mantra'}</p>
                                </div>
                                <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base">
                                    {(fatherData.remedies || [
                                        'Respect Father and touch his feet daily.',
                                        'Offer water (Arghya) to Sun in a copper vessel every morning.',
                                        'Donate Wheat, Jaggery & Copper on Sundays.',
                                        "Chant Aditya Hrudaya Stotram for Father's longevity."
                                    ]).map((rem, idx) => (
                                        <li key={idx}>{rem}</li>
                                    ))}
                                </ul>
                            </div>
                        </div>

                        {/* General Educational Insights */}
                        {insights.length > 0 && (
                            <div className="space-y-4">
                                <h3 className="text-2xl font-serif font-black italic">Vedic Guidance &amp; Transits</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                                    {insights.map((item, idx) => (
                                        <div key={idx} className={`p-6 rounded-3xl border shadow-sm ${isLightMode ? 'bg-white border-stone-200' : 'bg-slate-900 border-slate-800'}`}>
                                            <div className="flex justify-between items-center mb-3">
                                                <span className="px-3 py-1 rounded-full text-xs font-black uppercase bg-rose-50 text-rose-800 border border-rose-200">
                                                    {item.category}
                                                </span>
                                                <span className="text-xl">{item.icon || '👨‍👩‍👧'}</span>
                                            </div>
                                            <h4 className="text-base font-black text-emerald-700 mb-2">{item.title}</h4>
                                            <p className={`text-sm italic leading-relaxed ${isLightMode ? 'text-stone-600' : 'text-slate-300'}`}>{item.content}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </section>
                )}

                {/* Footer */}
                <div className={`text-center p-8 rounded-3xl border ${isLightMode ? 'bg-rose-50/70 border-rose-200' : 'bg-slate-900 border-slate-800'}`}>
                    <p className="text-2xl font-serif font-black italic text-rose-800 dark:text-amber-300 mb-2">
                        Matru Devo Bhava &bull; Pitru Devo Bhava
                    </p>
                    <p className={`text-sm sm:text-base max-w-xl mx-auto mb-6 leading-relaxed ${isLightMode ? 'text-stone-700' : 'text-slate-400'}`}>
                        "Parents are the living representatives of the Divine. Their health and happiness are the foundation of your own life&apos;s stability."
                    </p>
                    <Link
                        to="/kundali-hub"
                        className="inline-flex items-center px-8 py-3 rounded-full bg-rose-700 hover:bg-rose-800 text-white text-xs font-black uppercase tracking-[3px] transition shadow-md"
                    >
                        Return to Kundali Hub
                    </Link>
                </div>
            </main>
        </div>
    );
}
