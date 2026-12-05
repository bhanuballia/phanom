import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, PhoneCall, ArrowUpRight, Landmark } from 'lucide-react';
import Navigation from '../../components/Navigation';
import { useAuth } from '../../context/AuthContext';
import { PYTHON_ASTRO_URL } from '../../services/api';
import DiagnosticDetails from '../../components/DiagnosticDetails';
import FinanceAnalysis from '../../components/FinanceAnalysis';
import { getPersonalizedWealthRemedies } from '../../data/financeQuestionsData';
import financeDashaAnalysis from '../../data/financeDashaCombinations.json';

const LIVE_FINANCE_ASTROLOGERS = [
    {
        name: 'Pt. Ravi Jhangra',
        specialization: 'Dhana Yoga & Wealth Dasha Specialist',
        rating: 4.9,
        pricing: 25,
        image: '/images/astrologers/ravi-jhangra.jpg'
    },
    {
        name: 'Acharya Kavita Sharma',
        specialization: '2nd & 11th House Prosperity Remedies',
        rating: 4.8,
        pricing: 30,
        image: '/images/astrologers/kavita-sharma.jpg'
    },
    {
        name: 'Dr. Ramesh Shastri',
        specialization: 'Vedic Finance & Debt Relief Jyotish',
        rating: 4.9,
        pricing: 35,
        image: '/images/astrologers/ramesh-shastri.jpg'
    }
];

async function fetchFinanceInsights() {
    const endpoints = [
        `${PYTHON_ASTRO_URL}/api/finance`,
        'https://pinak-bdvt.onrender.com/api/finance',
        '/api/finance'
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

async function fetchPersonalFinanceInsights(payload) {
    const endpoints = [
        `${PYTHON_ASTRO_URL}/api/finance/personal`,
        'https://pinak-bdvt.onrender.com/api/finance/personal',
        '/api/finance/personal'
    ];
    for (const url of endpoints) {
        try {
            const res = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (res.ok) return res.json();
        } catch {
            // try next
        }
    }
    return [];
}

export default function FinancePage() {
    const location = useLocation();
    const { user } = useAuth();
    const routeBirthData = location.state?.birthData || null;
    const [insights, setInsights] = useState([]);
    const [personalInsights, setPersonalInsights] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filter, setFilter] = useState('All');
    const [userData, setUserData] = useState(null);
    const [worksheetData, setWorksheetData] = useState(null);
    const [wealthActivationData, setWealthActivationData] = useState(null);
    const [timelineFilter, setTimelineFilter] = useState('Present'); // 'Past', 'Present', 'Future'
    const [pastQualityFilter, setPastQualityFilter] = useState('All'); // 'All', 'Good', 'Bad'
    const [futureQualityFilter, setFutureQualityFilter] = useState('All'); // 'All', 'Good', 'Bad'
    const [isLightMode, setIsLightMode] = useState(true);
    const [activeSection, setActiveSection] = useState('wealth-activation-sec');
    const [astroIndex, setAstroIndex] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setAstroIndex((prev) => (prev + 1) % LIVE_FINANCE_ASTROLOGERS.length);
        }, 5000);
        return () => clearInterval(timer);
    }, []);

    const currentAstro = LIVE_FINANCE_ASTROLOGERS[astroIndex];

    const theme = {
        bg: '#fff1f2', // rose-50
        text: '#1e293b', // dark slate text
        heading: '#881337', // dark rose-900 heading
        headerGradient: 'linear-gradient(135deg, #ffe4e6 0%, #fff1f2 100%)',
        cardBg: '#ffffff',
        cardGeneralBg: '#ffffff',
        filterBg: 'rgba(255, 241, 242, 0.95)',
        borderColor: '#fecdd3', // rose-200 border
        buttonBg: '#ffe4e6', // rose-100 button
        filterInactiveText: '#475569',
        accentText: '#be123c'
    };

    useEffect(() => {
        const loadInsights = async () => {
            try {
                const params = new URLSearchParams(window.location.search);
                const localDataRaw = localStorage.getItem('worksheetData');
                const parsedLocal = localDataRaw ? (() => { try { return JSON.parse(localDataRaw); } catch { return null; } })() : null;
                const bdLocal = parsedLocal?.basic_details || {};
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
                    name: params.get('name') || routeBirthData?.name || parsedForm?.name || bdLocal.name || user?.name || 'Valued Client',
                    date: cleanDate,
                    time: params.get('time') || routeBirthData?.time || routeBirthData?.tob || parsedForm?.time || bdLocal.birth_time || bdLocal.time || user?.timeOfBirth || '12:00',
                    lat: Number(params.get('lat') || routeBirthData?.lat || parsedForm?.lat || bdLocal.lat || 28.6139),
                    lon: Number(params.get('lon') || routeBirthData?.lon || parsedForm?.lon || bdLocal.lon || 77.2090),
                    tz_offset: Number(params.get('tz') || routeBirthData?.tz || parsedForm?.tz || bdLocal.tz_offset || 5.5)
                };

                const [general, personalRes] = await Promise.all([
                    fetchFinanceInsights().catch(e => {
                        console.error("General finance insights fetch failed", e);
                        return [];
                    }),
                    uData.date && uData.lat && uData.lon
                        ? fetchPersonalFinanceInsights(uData).catch(e => {
                            console.error("Personal finance analysis failed", e);
                            return [];
                        })
                        : Promise.resolve([])
                ]);

                setInsights(general);
                setPersonalInsights(personalRes);
                if (uData.date) setUserData(uData);

                let localData = localStorage.getItem('worksheetData');
                let parsed = localData ? (() => { try { return JSON.parse(localData); } catch { return null; } })() : null;

                // Auto-fetch full report data if worksheetData is missing so FinanceAnalysis & Wealth Activation always render
                if ((!parsed || !parsed.planet_positions) && uData.date) {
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
                                try { localStorage.setItem('worksheetData', JSON.stringify(parsed)); } catch { }
                                break;
                            }
                        } catch {
                            // try next
                        }
                    }
                }

                if (parsed) {
                    setWorksheetData(parsed);

                    // Fetch Wealth Activation Timeline
                    const pos = parsed.planet_positions || parsed.positions || parsed.planets || [];
                    let moonObj = pos.find(p => p.planet === 'Moon' || p.name === 'Moon');
                    let ascObj = pos.find(p => p.planet === 'Lagna' || p.planet === 'Ascendant' || p.name === 'Lagna' || p.name === 'Ascendant');
                    let moon_lon = moonObj ? (moonObj.sidereal_longitude ?? moonObj.longitude ?? moonObj.degree ?? 0) : 0;
                    let ascendant = ascObj ? (ascObj.sidereal_longitude ?? ascObj.longitude ?? ascObj.degree ?? 0) : (parsed.ascendant || 0);

                    fetch(`${PYTHON_ASTRO_URL}/api/dasha/wealth-activation`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            jd_ut: parsed.jd_ut || parsed.basic_details?.jd_ut || 2451545.0,
                            moon_lon: moon_lon,
                            ascendant: ascendant,
                            house_lords: parsed.house_lords || null,
                            years: 80.0
                        })
                    }).then(res => res.json()).then(data => setWealthActivationData(data)).catch(e => console.error("Wealth activation fetch failed", e));
                }
            } catch (err) {
                console.error("Finance insights fetch error:", err);
                setError(`Connection Error: ${err.message || "Unknown Error"}`);
            } finally {
                setLoading(false);
            }
        };
        loadInsights();
    }, [user]);

    if (loading) {
        return (
            <div style={{ minHeight: '100vh', backgroundColor: theme.bg, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ fontSize: '64px', marginBottom: '30px', animation: 'bounce 2s infinite' }}>💰</div>
                <p style={{ color: '#881337', fontFamily: 'serif', letterSpacing: '4px', fontStyle: 'italic', fontWeight: 900, fontSize: '24px', textTransform: 'uppercase' }}>Calculating Prosperity...</p>
                <style>{` @keyframes bounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-20px); } } `}</style>
            </div>
        );
    }

    const categories = ['All', ...new Set(insights.map(item => item.category))];
    const filteredInsights = filter === 'All' ? insights : insights.filter(item => item.category === filter);

    return (
        <div
            className={`min-h-screen flex flex-col font-sans ${isLightMode ? 'bg-[#faf8f5] text-stone-900' : 'bg-slate-950 text-slate-100'}`}
            style={{ paddingBottom: '100px', position: 'relative' }}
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
                            <span className="text-amber-300 font-semibold">Wealth &amp; Finance Guide</span>
                        </div>

                        <button
                            type="button"
                            onClick={() => setIsLightMode(!isLightMode)}
                            className="px-2.5 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-[11px] font-bold text-amber-200 transition cursor-pointer"
                        >
                            {isLightMode ? '☀️ Ivory Light' : '🌙 Dark'}
                        </button>
                    </div>

                    <div className="flex flex-col lg:flex-row lg:items-stretch justify-between gap-3">
                        <div className="space-y-0.5 flex-1 max-w-md flex flex-col justify-center">
                            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-200 border border-amber-400/30 text-[10px] font-bold uppercase tracking-wider w-fit">
                                <Landmark className="w-3 h-3 text-amber-300" />
                                <span>Vedic Economic Insights &bull; Prosperity Diagnostic</span>
                            </div>
                            <h1 className="text-xl sm:text-2xl font-serif font-black tracking-tight text-white leading-snug">
                                🏦 Wealth &amp; Finance Guide
                            </h1>
                            {userData?.name && (
                                <p className="text-[11px] sm:text-xs text-purple-100/85">
                                    Dhana Yoga &amp; Wealth Dasha activation for <strong className="text-amber-200">{userData.name}</strong>{userData.date ? ` (${userData.date})` : ''}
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

            {/* Main 2-Column Layout with Left Direct Navigation Sidebar */}
            <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 flex flex-col lg:flex-row gap-6 items-start">
                {/* Left Sidebar: Section Direct Navigation Tabs */}
                <aside className="w-full lg:w-64 shrink-0 lg:sticky lg:top-24 z-20">
                    <div
                        className={`rounded-2xl border p-3.5 shadow-sm ${isLightMode
                            ? 'bg-white border-stone-600'
                            : 'bg-slate-900 border-slate-800'
                            }`}
                    >
                        <div className={`px-2.5 pb-2.5 mb-2 border-stone-600 text-[16px] font-black uppercase tracking-widest ${isLightMode ? 'border-stone-600 text-amber-800' : 'border-slate-800 text-amber-300'
                            }`}>
                            Direct Navigation
                        </div>
                        <nav className="flex flex-row lg:flex-col gap-1.5 overflow-x-auto lg:overflow-x-visible pb-1 lg:pb-0">
                            {[
                                { id: 'wealth-activation-sec', icon: '💰', label: 'Wealth Activation' },
                                { id: 'classical-dhana-sec', icon: '📊', label: 'Classical Financial & Dhana Analysis' },
                                { id: 'special-yogas-sec', icon: '✨', label: 'Special Wealth Yogas' },
                                { id: 'lagna-diagnostic-sec', icon: '📋', label: 'Lagna Financial Diagnostic Guide' },
                                { id: 'financial-remedies-sec', icon: '🙏', label: 'Financial Remedies', highlight: true }
                            ].map((tab) => {
                                const isActive = activeSection === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        onClick={() => {
                                            setActiveSection(tab.id);
                                            const el = document.getElementById(tab.id);
                                            if (el) {
                                                const y = el.getBoundingClientRect().top + window.scrollY - 96;
                                                window.scrollTo({ top: y, behavior: 'smooth' });
                                            }
                                        }}
                                        className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-[16px] font-bold transition-all cursor-pointer shrink-0 lg:shrink lg:w-full ${isActive
                                            ? 'bg-gradient-to-r from-[#1f1035] to-[#2e174f] text-amber-300 shadow-md border border-amber-400/40'
                                            : tab.highlight
                                                ? 'bg-rose-700 text-white hover:bg-rose-800 shadow-sm'
                                                : isLightMode
                                                    ? 'bg-stone-50 text-stone-700 hover:bg-amber-50 hover:text-amber-900 border border-stone-200/70'
                                                    : 'bg-slate-800/70 text-slate-900 hover:bg-slate-800 border border-slate-900'
                                            }`}
                                    >
                                        <span className="text-base shrink-0">{tab.icon}</span>
                                        <span className="leading-snug">{tab.label}</span>
                                    </button>
                                );
                            })}
                        </nav>
                    </div>
                </aside>

                {/* Right Main Content */}
                <div className="flex-1 min-w-0 w-full">
                    {error && (
                        <div style={{ background: '#ffe4e6', border: '1px solid #fecdd3', padding: '30px', borderRadius: '30px', textAlign: 'center', marginBottom: '30px' }}>
                            <h3 style={{ fontSize: '24px', fontWeight: 900, color: '#be123c', fontStyle: 'italic', marginBottom: '10px' }}>Connection Error</h3>
                            <p style={{ color: '#475569' }}>{error}</p>
                        </div>
                    )}

                    {/* Personal Analysis Section */}
                    {userData && personalInsights.length > 0 && (
                        <section style={{ marginBottom: '40px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '20px' }}>
                                <div style={{ height: '2px', flex: 1, background: 'linear-gradient(to right, transparent, rgba(190, 18, 60, 0.3))' }}></div>
                                <h2 style={{ fontSize: '38px', color: '#052285ff', fontWeight: 900, fontStyle: 'italic', margin: 0 }}>Personal Wealth Diagnostic</h2>
                                <div style={{ height: '2px', flex: 1, background: 'linear-gradient(to left, transparent, rgba(190, 18, 60, 0.3))' }}></div>
                            </div>
                            <p style={{ color: 'rgba(0, 0, 0, 1)', fontSize: '24px', marginBottom: '25px', textAlign: 'center', fontWeight: 600 }}>Based on {userData.name}'s Financial Houses • Verified Calculation</p>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '30px' }}>
                                {personalInsights.map((item, idx) => (
                                    <div key={idx} style={{
                                        background: theme.cardBg,
                                        padding: '40px',
                                        borderRadius: '35px',
                                        border: '1px solid #fecdd3',
                                        boxShadow: '0 10px 30px rgba(136, 19, 55, 0.05)',
                                        transition: 'transform 0.3s ease'
                                    }}>
                                        <div style={{ fontSize: '32px', marginBottom: '20px' }}>{item.icon || '💰'}</div>
                                        <h3 style={{ fontSize: '24px', fontWeight: 900, color: 'rgba(180, 93, 12, 1)', marginBottom: '15px' }}>{item.title}</h3>
                                        <p style={{ fontSize: '22px', color: '#000000ff', lineHeight: '1.7', fontStyle: 'italic' }}>{item.content}</p>
                                    </div>
                                ))}
                            </div>

                            {worksheetData && (
                                <DiagnosticDetails domain="finance" worksheetData={worksheetData} isLightMode={isLightMode} />
                            )}
                        </section>
                    )}

                    {/* Wealth Activation (Vimshottari Dasha Timing) Section */}
                    {wealthActivationData && (
                        <section id="wealth-activation-sec" style={{ marginBottom: '40px', scrollMarginTop: '70px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '20px' }}>
                                <div style={{ height: '2px', flex: 1, background: 'linear-gradient(to right, transparent, rgba(225, 29, 72, 0.3))' }}></div>
                                <h2 style={{ fontSize: '32px', color: 'rgba(7, 17, 156, 1)', fontWeight: 900, fontStyle: 'italic', margin: 0 }}>💰 Wealth Activation (Vimshottari Dasha Timing)</h2>
                                <div style={{ height: '2px', flex: 1, background: 'linear-gradient(to left, transparent, rgba(225, 29, 72, 0.3))' }}></div>
                            </div>

                            {/* Wealth Lords Summary */}
                            {wealthActivationData.wealth_lords && (
                                <div style={{ marginBottom: '30px', textAlign: 'center' }}>
                                    <p style={{ color: 'rgba(0, 0, 0, 1)', fontSize: '18px', textTransform: 'uppercase', letterSpacing: '2px', fontWeight: 800, marginBottom: '15px' }}>
                                        👑 Identified Wealth Lords & Karaka Scores
                                    </p>
                                    <div style={{
                                        display: 'flex',
                                        flexWrap: 'nowrap',
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                        gap: '8px',
                                        overflow: 'hidden',
                                        maxWidth: '100%'
                                    }}>
                                        {wealthActivationData.wealth_lords.map((wl, i) => (
                                            <div key={i} style={{
                                                background: theme.cardBg,
                                                border: '1px solid #fecdd3',
                                                padding: '6px 12px',
                                                borderRadius: '12px',
                                                fontSize: '14px',
                                                fontWeight: 800,
                                                color: '#881337',
                                                whiteSpace: 'nowrap'
                                            }}>
                                                👑 {wl.planet}: <span style={{ color: '#15803d' }}>Score {wl.score}</span> {wl.houses.length > 0 && `(Lords ${wl.houses.join(',')})`}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Current Gochar Transits relative to Lagna Chart */}
                            {wealthActivationData.current_gochar && wealthActivationData.current_gochar.length > 0 && (
                                <div style={{
                                    marginBottom: '35px',
                                    background: 'linear-gradient(135deg, #ffffff 0%, #fff1f2 100%)',
                                    border: '2px solid #fecdd3',
                                    borderRadius: '24px',
                                    padding: '24px 30px',
                                    boxShadow: '0 10px 25px rgba(225, 29, 72, 0.06)'
                                }}>
                                    <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                                        <h3 style={{ fontSize: '22px', color: '#881337', fontWeight: 900, margin: '0 0 6px 0' }}>
                                            🪐 Current Planetary Gochar (Real-Time Transits in Your Lagna Chart)
                                        </h3>
                                        <p style={{ fontSize: '15px', color: '#475569', margin: 0, fontStyle: 'italic' }}>
                                            Shows which house each transiting planet occupies right now from your 1st House (Lagna / Ascendant)
                                        </p>
                                    </div>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '14px' }}>
                                        {wealthActivationData.current_gochar.map((g, gi) => (
                                            <div key={gi} style={{
                                                background: g.is_wealth_house ? '#fff1f2' : '#ffffff',
                                                border: `1.5px solid ${g.is_wealth_house ? '#e11d48' : '#cbd5e1'}`,
                                                borderRadius: '16px',
                                                padding: '12px 18px',
                                                minWidth: '150px',
                                                textAlign: 'center',
                                                boxShadow: g.is_wealth_house ? '0 4px 12px rgba(225, 29, 72, 0.12)' : 'none'
                                            }}>
                                                <div style={{ fontSize: '18px', fontWeight: 900, color: g.is_wealth_house ? '#be123c' : '#1e293b' }}>
                                                    {g.planet} {g.is_retrograde && <span style={{ color: '#d97706', fontSize: '13px' }}>(R)</span>}
                                                </div>
                                                <div style={{ fontSize: '15px', fontWeight: 800, color: '#0369a1', margin: '4px 0' }}>
                                                    📍 House {g.house_from_lagna} ({g.sign})
                                                </div>
                                                {g.nakshatra && (
                                                    <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#6d28d9', background: '#f3e8ff', borderRadius: '8px', padding: '2px 8px', margin: '4px 0', display: 'inline-block' }}>
                                                        ✨ {g.nakshatra} {g.pada ? `Pada ${g.pada}` : ''}
                                                    </div>
                                                )}
                                                <div style={{ fontSize: '13px', color: '#64748b', marginTop: '2px' }}>
                                                    {g.degree_in_sign}° {g.is_wealth_house ? '• 💰 Wealth House' : ''}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Current Age & Activation Filter Note */}
                            {(() => {
                                const birthDateStr = userData?.date || worksheetData?.basic_details?.date || worksheetData?.date;
                                let currentAge = null;
                                if (birthDateStr) {
                                    const birthDate = new Date(birthDateStr);
                                    const today = new Date();
                                    currentAge = (today - birthDate) / (365.25 * 24 * 60 * 60 * 1000);
                                }

                                const parseDateStr = (str) => {
                                    if (!str) return null;
                                    if (str.includes('-') && str.split('-')[0].length === 2) {
                                        const [dd, mm, yyyy] = str.split('-');
                                        return new Date(`${yyyy}-${mm}-${dd}`);
                                    }
                                    return new Date(str);
                                };

                                const calculateAgeAtDate = (dateStr) => {
                                    if (!birthDateStr || !dateStr) return null;
                                    const bDate = parseDateStr(birthDateStr);
                                    const targetDate = parseDateStr(dateStr);
                                    if (!bDate || isNaN(bDate.getTime()) || !targetDate || isNaN(targetDate.getTime())) return null;
                                    const diffYears = (targetDate - bDate) / (365.25 * 24 * 60 * 60 * 1000);
                                    return diffYears >= 0 ? Math.floor(diffYears) : 0;
                                };

                                const allTimeline = wealthActivationData?.timeline || [];
                                const filteredTimeline = allTimeline.filter(period => {
                                    const startAge = calculateAgeAtDate(period.start_date);
                                    const endAge = calculateAgeAtDate(period.end_date);
                                    const isPast = endAge !== null && currentAge !== null && endAge < Math.floor(currentAge);
                                    const isPresent = currentAge !== null && startAge !== null && endAge !== null && Math.floor(currentAge) >= startAge && Math.floor(currentAge) <= endAge;
                                    const isFuture = startAge !== null && currentAge !== null && startAge > Math.floor(currentAge);
                                    const isGoodPeriod = period.status_type === 'Good' || period.score >= 3.0;

                                    if (timelineFilter === 'Past') {
                                        if (!isPast) return false;
                                        if (pastQualityFilter === 'Good') return isGoodPeriod;
                                        if (pastQualityFilter === 'Bad') return !isGoodPeriod;
                                        return true;
                                    }
                                    if (timelineFilter === 'Present') return isPresent;
                                    if (timelineFilter === 'Future') {
                                        if (!isFuture) return false;
                                        if (futureQualityFilter === 'Good') return isGoodPeriod;
                                        if (futureQualityFilter === 'Bad') return !isGoodPeriod;
                                        return true;
                                    }
                                    return isPresent;
                                }).sort((a, b) => {
                                    const ageA = calculateAgeAtDate(a.start_date);
                                    const ageB = calculateAgeAtDate(b.start_date);
                                    const dateA = parseDateStr(a.start_date);
                                    const dateB = parseDateStr(b.start_date);

                                    if (timelineFilter === 'Past') {
                                        if (ageA !== null && ageB !== null && ageA !== ageB) {
                                            return ageB - ageA;
                                        }
                                        return (dateA && dateB) ? dateB - dateA : 0;
                                    }

                                    if (ageA !== null && ageB !== null && ageA !== ageB) {
                                        return ageA - ageB;
                                    }
                                    return (dateA && dateB) ? dateA - dateB : 0;
                                });

                                return (
                                    <>
                                        {/* Age & Interactive Timeline Category Buttons */}
                                        <div style={{ marginBottom: '30px', textAlign: 'center' }}>
                                            {currentAge !== null && (
                                                <div style={{
                                                    margin: '0 auto 20px auto',
                                                    maxWidth: '500px',
                                                    background: 'linear-gradient(135deg, #fff1f2 0%, #ffe4e6 100%)',
                                                    border: '2px solid #fecdd3',
                                                    borderRadius: '20px',
                                                    padding: '10px 20px',
                                                    textAlign: 'center',
                                                    boxShadow: '0 4px 15px rgba(225, 29, 72, 0.08)'
                                                }}>
                                                    <span style={{ fontSize: '18px', fontWeight: 800, color: '#881337' }}>
                                                        👤 Native's Current Age: <span style={{ color: '#be123c', fontSize: '22px' }}>{Math.floor(currentAge)} yrs</span>
                                                    </span>
                                                </div>
                                            )}

                                            {/* Exactly 3 Filter Buttons: Past, Present, Future */}
                                            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '15px' }}>
                                                <button
                                                    onClick={() => setTimelineFilter('Past')}
                                                    style={{
                                                        padding: '12px 30px',
                                                        borderRadius: '100px',
                                                        background: timelineFilter === 'Past' ? '#0284c7' : '#ffffff',
                                                        color: timelineFilter === 'Past' ? '#ffffff' : '#0369a1',
                                                        border: timelineFilter === 'Past' ? 'none' : '1.5px solid #bae6fd',
                                                        fontSize: '16px',
                                                        fontWeight: 900,
                                                        textTransform: 'uppercase',
                                                        letterSpacing: '1px',
                                                        cursor: 'pointer',
                                                        transition: 'all 0.2s ease',
                                                        boxShadow: timelineFilter === 'Past' ? '0 4px 14px rgba(2, 132, 199, 0.3)' : 'none'
                                                    }}
                                                >
                                                    📜 Past Dasha Periods ({allTimeline.filter(p => {
                                                        const endAge = calculateAgeAtDate(p.end_date);
                                                        return endAge !== null && currentAge !== null && endAge < Math.floor(currentAge);
                                                    }).length})
                                                </button>

                                                <button
                                                    onClick={() => setTimelineFilter('Present')}
                                                    style={{
                                                        padding: '12px 30px',
                                                        borderRadius: '100px',
                                                        background: timelineFilter === 'Present' ? '#16a34a' : '#ffffff',
                                                        color: timelineFilter === 'Present' ? '#ffffff' : '#15803d',
                                                        border: timelineFilter === 'Present' ? 'none' : '1.5px solid #bbf7d0',
                                                        fontSize: '16px',
                                                        fontWeight: 900,
                                                        textTransform: 'uppercase',
                                                        letterSpacing: '1px',
                                                        cursor: 'pointer',
                                                        transition: 'all 0.2s ease',
                                                        boxShadow: timelineFilter === 'Present' ? '0 4px 14px rgba(22, 163, 74, 0.3)' : 'none'
                                                    }}
                                                >
                                                    🟢 Present Ongoing Dasha ({allTimeline.filter(p => {
                                                        const startAge = calculateAgeAtDate(p.start_date);
                                                        const endAge = calculateAgeAtDate(p.end_date);
                                                        return currentAge !== null && startAge !== null && endAge !== null && Math.floor(currentAge) >= startAge && Math.floor(currentAge) <= endAge;
                                                    }).length})
                                                </button>

                                                <button
                                                    onClick={() => setTimelineFilter('Future')}
                                                    style={{
                                                        padding: '12px 30px',
                                                        borderRadius: '100px',
                                                        background: timelineFilter === 'Future' ? '#7c3aed' : '#ffffff',
                                                        color: timelineFilter === 'Future' ? '#ffffff' : '#6d28d9',
                                                        border: timelineFilter === 'Future' ? 'none' : '1.5px solid #ddd6fe',
                                                        fontSize: '16px',
                                                        fontWeight: 900,
                                                        textTransform: 'uppercase',
                                                        letterSpacing: '1px',
                                                        cursor: 'pointer',
                                                        transition: 'all 0.2s ease',
                                                        boxShadow: timelineFilter === 'Future' ? '0 4px 14px rgba(124, 58, 237, 0.3)' : 'none'
                                                    }}

                                                >
                                                    🚀 Future Dasha Periods ({allTimeline.filter(p => {
                                                        const startAge = calculateAgeAtDate(p.start_date);
                                                        return startAge !== null && currentAge !== null && startAge > Math.floor(currentAge);
                                                    }).length})
                                                </button>
                                            </div>

                                            {/* Good / Bad Sub-filters when Past Dasha Periods is selected */}
                                            {timelineFilter === 'Past' && (
                                                <div style={{ marginTop: '18px', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '12px' }}>
                                                    <button
                                                        onClick={() => setPastQualityFilter('All')}
                                                        style={{
                                                            padding: '8px 20px',
                                                            borderRadius: '50px',
                                                            background: pastQualityFilter === 'All' ? '#0284c7' : '#ffffff',
                                                            color: pastQualityFilter === 'All' ? '#ffffff' : '#0369a1',
                                                            border: '1.5px solid #0284c7',
                                                            fontSize: '14px',
                                                            fontWeight: 800,
                                                            cursor: 'pointer',
                                                            transition: 'all 0.2s ease',
                                                            boxShadow: pastQualityFilter === 'All' ? '0 4px 10px rgba(2, 132, 199, 0.2)' : 'none'
                                                        }}
                                                    >
                                                        📊 All Past Years ({allTimeline.filter(p => {
                                                            const endAge = calculateAgeAtDate(p.end_date);
                                                            return endAge !== null && currentAge !== null && endAge < Math.floor(currentAge);
                                                        }).length})
                                                    </button>

                                                    <button
                                                        onClick={() => setPastQualityFilter('Good')}
                                                        style={{
                                                            padding: '8px 20px',
                                                            borderRadius: '50px',
                                                            background: pastQualityFilter === 'Good' ? '#16a34a' : '#ffffff',
                                                            color: pastQualityFilter === 'Good' ? '#ffffff' : '#15803d',
                                                            border: '1.5px solid #16a34a',
                                                            fontSize: '14px',
                                                            fontWeight: 800,
                                                            cursor: 'pointer',
                                                            transition: 'all 0.2s ease',
                                                            boxShadow: pastQualityFilter === 'Good' ? '0 4px 10px rgba(22, 163, 74, 0.2)' : 'none'
                                                        }}
                                                    >
                                                        🟢 Good Financial Years ({allTimeline.filter(p => {
                                                            const endAge = calculateAgeAtDate(p.end_date);
                                                            const isPast = endAge !== null && currentAge !== null && endAge < Math.floor(currentAge);
                                                            const isGood = p.status_type === 'Good' || p.score >= 3.0;
                                                            return isPast && isGood;
                                                        }).length})
                                                    </button>

                                                    <button
                                                        onClick={() => setPastQualityFilter('Bad')}
                                                        style={{
                                                            padding: '8px 20px',
                                                            borderRadius: '50px',
                                                            background: pastQualityFilter === 'Bad' ? '#dc2626' : '#ffffff',
                                                            color: pastQualityFilter === 'Bad' ? '#ffffff' : '#b91c1c',
                                                            border: '1.5px solid #dc2626',
                                                            fontSize: '14px',
                                                            fontWeight: 800,
                                                            cursor: 'pointer',
                                                            transition: 'all 0.2s ease',
                                                            boxShadow: pastQualityFilter === 'Bad' ? '0 4px 10px rgba(220, 38, 38, 0.2)' : 'none'
                                                        }}
                                                    >
                                                        🔴 Bad Financial Years ({allTimeline.filter(p => {
                                                            const endAge = calculateAgeAtDate(p.end_date);
                                                            const isPast = endAge !== null && currentAge !== null && endAge < Math.floor(currentAge);
                                                            const isGood = p.status_type === 'Good' || p.score >= 3.0;
                                                            return isPast && !isGood;
                                                        }).length})
                                                    </button>
                                                </div>
                                            )}

                                            {/* Good / Bad Sub-filters when Future Dasha Periods is selected */}
                                            {timelineFilter === 'Future' && (
                                                <div style={{ marginTop: '18px', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '12px' }}>
                                                    <button
                                                        onClick={() => setFutureQualityFilter('All')}
                                                        style={{
                                                            padding: '8px 20px',
                                                            borderRadius: '50px',
                                                            background: futureQualityFilter === 'All' ? '#7c3aed' : '#ffffff',
                                                            color: futureQualityFilter === 'All' ? '#ffffff' : '#6d28d9',
                                                            border: '1.5px solid #7c3aed',
                                                            fontSize: '14px',
                                                            fontWeight: 800,
                                                            cursor: 'pointer',
                                                            transition: 'all 0.2s ease',
                                                            boxShadow: futureQualityFilter === 'All' ? '0 4px 10px rgba(124, 58, 237, 0.2)' : 'none'
                                                        }}
                                                    >
                                                        📊 All Future Years ({allTimeline.filter(p => {
                                                            const startAge = calculateAgeAtDate(p.start_date);
                                                            return startAge !== null && currentAge !== null && startAge > Math.floor(currentAge);
                                                        }).length})
                                                    </button>

                                                    <button
                                                        onClick={() => setFutureQualityFilter('Good')}
                                                        style={{
                                                            padding: '8px 20px',
                                                            borderRadius: '50px',
                                                            background: futureQualityFilter === 'Good' ? '#16a34a' : '#ffffff',
                                                            color: futureQualityFilter === 'Good' ? '#ffffff' : '#15803d',
                                                            border: '1.5px solid #16a34a',
                                                            fontSize: '14px',
                                                            fontWeight: 800,
                                                            cursor: 'pointer',
                                                            transition: 'all 0.2s ease',
                                                            boxShadow: futureQualityFilter === 'Good' ? '0 4px 10px rgba(22, 163, 74, 0.2)' : 'none'
                                                        }}
                                                    >
                                                        🟢 Good Financial Years ({allTimeline.filter(p => {
                                                            const startAge = calculateAgeAtDate(p.start_date);
                                                            const isFuture = startAge !== null && currentAge !== null && startAge > Math.floor(currentAge);
                                                            const isGood = p.status_type === 'Good' || p.score >= 3.0;
                                                            return isFuture && isGood;
                                                        }).length})
                                                    </button>

                                                    <button
                                                        onClick={() => setFutureQualityFilter('Bad')}
                                                        style={{
                                                            padding: '8px 20px',
                                                            borderRadius: '50px',
                                                            background: futureQualityFilter === 'Bad' ? '#dc2626' : '#ffffff',
                                                            color: futureQualityFilter === 'Bad' ? '#ffffff' : '#b91c1c',
                                                            border: '1.5px solid #dc2626',
                                                            fontSize: '14px',
                                                            fontWeight: 800,
                                                            cursor: 'pointer',
                                                            transition: 'all 0.2s ease',
                                                            boxShadow: futureQualityFilter === 'Bad' ? '0 4px 10px rgba(220, 38, 38, 0.2)' : 'none'
                                                        }}
                                                    >
                                                        🔴 Bad Financial Years ({allTimeline.filter(p => {
                                                            const startAge = calculateAgeAtDate(p.start_date);
                                                            const isFuture = startAge !== null && currentAge !== null && startAge > Math.floor(currentAge);
                                                            const isGood = p.status_type === 'Good' || p.score >= 3.0;
                                                            return isFuture && !isGood;
                                                        }).length})
                                                    </button>
                                                </div>
                                            )}
                                        </div>

                                        {/* Activation Timeline */}
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '20px' }}>
                                            {filteredTimeline.slice(0, 16).map((period, idx) => {
                                                const startAge = calculateAgeAtDate(period.start_date);
                                                const endAge = calculateAgeAtDate(period.end_date);
                                                const isCurrentPeriod = currentAge !== null && startAge !== null && endAge !== null && Math.floor(currentAge) >= startAge && Math.floor(currentAge) <= endAge;
                                                const isGoodPeriod = period.status_type === 'Good' || period.score >= 3.0;

                                                return (
                                                    <div key={idx} style={{
                                                        background: theme.cardBg,
                                                        padding: '24px 30px',
                                                        borderRadius: '30px',
                                                        borderLeft: `6px solid ${isCurrentPeriod ? '#16a34a' : isGoodPeriod ? '#10b981' : '#ef4444'}`,
                                                        borderTop: `1px solid ${theme.borderColor}`,
                                                        borderRight: `1px solid ${theme.borderColor}`,
                                                        borderBottom: `1px solid ${theme.borderColor}`,
                                                        boxShadow: isCurrentPeriod ? '0 10px 25px rgba(22, 163, 74, 0.15)' : '0 10px 25px rgba(136, 19, 55, 0.05)',
                                                        position: 'relative'
                                                    }}>
                                                        {isCurrentPeriod && (
                                                            <span style={{
                                                                position: 'absolute',
                                                                top: '-12px',
                                                                right: '20px',
                                                                background: '#16a34a',
                                                                color: '#ffffff',
                                                                fontSize: '12px',
                                                                fontWeight: 900,
                                                                padding: '2px 10px',
                                                                borderRadius: '12px',
                                                                textTransform: 'uppercase',
                                                                letterSpacing: '1px'
                                                            }}>
                                                                CURRENT OPERATING PERIOD
                                                            </span>
                                                        )}
                                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                                                            <span style={{ fontSize: '20px', fontWeight: 900, color: '#000000' }}>
                                                                {period.mahadasha} (MD) - {period.antardasha} (AD)
                                                            </span>
                                                            <span style={{
                                                                fontSize: '14px',
                                                                color: isGoodPeriod ? '#15803d' : '#b91c1c',
                                                                fontWeight: 900,
                                                                padding: '4px 12px',
                                                                borderRadius: '100px',
                                                                background: isGoodPeriod ? '#dcfce7' : '#fee2e2'
                                                            }}>
                                                                {period.intensity}
                                                            </span>
                                                        </div>

                                                        <p style={{ fontSize: '16px', color: '#1e293b', marginBottom: '12px', lineHeight: '1.5', fontStyle: 'italic' }}>
                                                            {period.description}
                                                        </p>

                                                        {/* Astrological Explanation WHY */}
                                                        <div style={{
                                                            background: isGoodPeriod ? '#f0fdf4' : '#fff5f5',
                                                            border: `1px solid ${isGoodPeriod ? '#bbf7d0' : '#fed7d7'}`,
                                                            padding: '12px 16px',
                                                            borderRadius: '16px',
                                                            marginBottom: '15px'
                                                        }}>
                                                            <p style={{ fontSize: '12px', fontWeight: 900, color: isGoodPeriod ? '#166534' : '#991b1b', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>
                                                                {isGoodPeriod ? '💡 Why Good Financial Condition:' : '⚠️ Why Caution Required:'}
                                                            </p>
                                                            <p style={{ fontSize: '14px', color: '#334155', margin: 0, lineHeight: '1.4' }}>
                                                                {period.reason || (isGoodPeriod
                                                                    ? `High compatibility between ${period.mahadasha} and ${period.antardasha} activating core wealth houses.`
                                                                    : `Operating planets (${period.mahadasha}-${period.antardasha}) do not hold high Dhanakaraka weight in Lagna chart.`
                                                                )}
                                                            </p>
                                                        </div>

                                                        {/* Deep Financial Dasha Analysis */}
                                                        {financeDashaAnalysis[period.mahadasha]?.[period.antardasha] && (
                                                            <div style={{ marginBottom: '15px' }}>
                                                                {financeDashaAnalysis[period.mahadasha][period.antardasha].map((paragraph, idx) => (
                                                                    <div key={idx} style={{ marginBottom: '12px', background: isLightMode ? '#ffffff' : '#1e293b', padding: '12px', borderRadius: '12px', border: `1px solid ${theme.borderColor}` }}>
                                                                        <strong style={{ color: theme.accent1, fontSize: '18px', display: 'block', marginBottom: '4px' }}>{paragraph.title}</strong>
                                                                        <span style={{ color: theme.text, fontSize: '16px', opacity: 1.5 }}>{paragraph.content} </span>
                                                                        {paragraph.links && paragraph.links.map((link, lIdx) => (
                                                                            <a key={lIdx} href={link.url} target="_blank" rel="noreferrer" style={{ color: theme.accent2, textDecoration: 'none', marginLeft: '4px', fontSize: '13px', fontWeight: 'bold' }}>
                                                                                {link.text}
                                                                            </a>
                                                                        ))}
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        )}

                                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '10px', borderTop: `1px solid ${theme.borderColor}` }}>
                                                            <div>
                                                                <div style={{ fontSize: '16px', fontWeight: 800, color: '#000000' }}>
                                                                    📅 {period.start_date} to {period.end_date}
                                                                </div>
                                                                {startAge !== null && endAge !== null && (
                                                                    <div style={{ fontSize: '14px', fontWeight: 700, color: '#be123c', marginTop: '3px' }}>
                                                                        ⌛ Age {startAge} to {endAge} yrs {endAge < Math.floor(currentAge) ? '(Past)' : startAge > Math.floor(currentAge) ? '(Future)' : '(Active)'}
                                                                    </div>
                                                                )}
                                                            </div>
                                                            <span style={{ fontSize: '18px', color: '#000000', fontWeight: 900 }}>
                                                                Score: {period.score}
                                                            </span>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </>
                                );
                            })()}
                        </section>
                    )}

                    {/* Classical Financial Analysis Section (from FinanceAnalysis.jsx) */}
                    <section id="classical-dhana-sec" style={{ marginBottom: '80px', scrollMarginTop: '120px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '40px' }}>
                            <div style={{ height: '2px', flex: 1, background: 'linear-gradient(to right, transparent, rgba(225, 29, 72, 0.3))' }}></div>
                            <h2 style={{ fontSize: '32px', color: 'rgba(8, 29, 100, 1)', fontWeight: 900, fontStyle: 'italic', margin: 0 }}>📊 Classical Financial & Dhana Yoga Analysis</h2>
                            <div style={{ height: '2px', flex: 1, background: 'linear-gradient(to left, transparent, rgba(225, 29, 72, 0.3))' }}></div>
                        </div>
                        <div style={{
                            background: theme.cardBg,
                            padding: '30px',
                            borderRadius: '30px',
                            border: `1px solid ${theme.borderColor}`,
                            boxShadow: '0 10px 30px rgba(136, 19, 55, 0.05)'
                        }}>
                            <FinanceAnalysis reportData={worksheetData} />
                        </div>
                    </section>

                    {/* Financial Remedies Section */}
                    {(() => {
                        const ascSign = worksheetData?.charts?.houses?.[1]?.sign_name || userData?.ascendant || "Aries";
                        const remedyData = getPersonalizedWealthRemedies(ascSign);

                        return (
                            <section id="financial-remedies-sec" style={{ marginBottom: '80px', scrollMarginTop: '120px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '40px' }}>
                                    <div style={{ height: '2px', flex: 1, background: 'linear-gradient(to right, transparent, rgba(225, 29, 72, 0.3))' }}></div>
                                    <h2 style={{ fontSize: '32px', color: '#be123c', fontWeight: 900, fontStyle: 'italic', margin: 0 }}>🙏 Lagna Chart Financial & Wealth Remedies</h2>
                                    <div style={{ height: '2px', flex: 1, background: 'linear-gradient(to left, transparent, rgba(225, 29, 72, 0.3))' }}></div>
                                </div>

                                <div style={{
                                    background: theme.cardBg,
                                    padding: '40px',
                                    borderRadius: '35px',
                                    border: '1px solid #fecdd3',
                                    boxShadow: '0 10px 30px rgba(136, 19, 55, 0.05)'
                                }}>
                                    <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                                        <span style={{ background: '#ffe4e6', color: '#be123c', padding: '6px 18px', borderRadius: '100px', fontSize: '13px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '2px', border: '1px solid #fecdd3' }}>
                                            Chart Lagna: {ascSign} Ascendant
                                        </span>
                                        <h3 style={{ fontSize: '26px', fontWeight: 900, color: '#881337', marginTop: '15px', fontStyle: 'italic' }}>
                                            Customized Wealth Preservation & Expansion Practices
                                        </h3>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '35px' }}>
                                        <div style={{ background: '#fff1f2', border: '1px solid #fecdd3', padding: '20px', borderRadius: '20px' }}>
                                            <p style={{ fontSize: '12px', fontWeight: 900, color: '#be123c', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '5px' }}>Deities of Wealth</p>
                                            <p style={{ fontSize: '18px', fontWeight: 800, color: '#881337', margin: 0 }}>{remedyData.deity}</p>
                                        </div>
                                        <div style={{ background: '#fff1f2', border: '1px solid #fecdd3', padding: '20px', borderRadius: '20px' }}>
                                            <p style={{ fontSize: '12px', fontWeight: 900, color: '#be123c', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '5px' }}>Key Wealth Lords</p>
                                            <p style={{ fontSize: '18px', fontWeight: 800, color: '#881337', margin: 0 }}>{remedyData.wealthLords}</p>
                                        </div>

                                    </div>

                                    <div style={{ background: '#ffffff', border: '1px solid #fecdd3', padding: '25px', borderRadius: '25px', marginBottom: '30px' }}>
                                        <p style={{ fontSize: '13px', fontWeight: 900, color: '#be123c', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '8px' }}>📿 Potent Wealth Mantra Activation</p>
                                        <p style={{ fontSize: '20px', fontWeight: 800, color: '#881337', fontStyle: 'italic', fontFamily: 'serif', margin: 0 }}>"{remedyData.mantra}"</p>
                                    </div>

                                    <div>
                                        <h4 style={{ fontSize: '18px', fontWeight: 900, color: '#881337', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '20px', textAlign: 'center' }}>
                                            🌟 Direct Actionable Remedies & Dharmic Actions
                                        </h4>
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '15px' }}>
                                            {remedyData.remedies.map((rem, idx) => (
                                                <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', background: '#fff1f2', padding: '16px 20px', borderRadius: '18px', border: '1px solid #fecdd3' }}>
                                                    <span style={{ color: '#e11d48', fontSize: '18px' }}>✦</span>
                                                    <p style={{ fontSize: '20px', color: '#000307ff', fontStyle: 'italic', margin: 0, lineHeight: '1.5' }}>{rem}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </section>
                        );
                    })()}

                    {/* General Insights */}
                    <section>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '40px' }}>
                            <div style={{ height: '2px', flex: 1, background: `linear-gradient(to right, transparent, ${theme.borderColor})` }}></div>
                            <h2 style={{ fontSize: '32px', color: 'rgba(8, 29, 100, 1)', fontWeight: 900, fontStyle: 'italic', margin: 0 }}>Economic Wisdom</h2>
                            <div style={{ height: '2px', flex: 1, background: `linear-gradient(to left, transparent, ${theme.borderColor})` }}></div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '30px' }}>
                            {filteredInsights.map((item, idx) => (
                                <div key={idx} style={{
                                    background: theme.cardGeneralBg,
                                    padding: '40px',
                                    borderRadius: '35px',
                                    border: `1px solid ${theme.borderColor}`,
                                    boxShadow: '0 10px 30px rgba(136, 19, 55, 0.05)'
                                }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '25px' }}>
                                        <span style={{ padding: '6px 15px', borderRadius: '100px', background: '#ffe4e6', fontSize: '16px', color: 'rgba(8, 5, 6, 1)', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '2px', border: `1px solid ${theme.borderColor}` }}>{item.category}</span>
                                        <span style={{ fontSize: '20px' }}>{item.icon || '✨'}</span>
                                    </div>
                                    <h3 style={{ fontSize: '24px', fontWeight: 900, color: 'rgba(33, 145, 5, 1)', marginBottom: '15px' }}>{item.title}</h3>
                                    <p style={{ fontSize: '22px', color: '#000000ff', lineHeight: '1.7', fontStyle: 'italic' }}>{item.content}</p>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>
            </div>

            {/* Footer */}
            <div style={{ maxWidth: '800px', margin: '100px auto 0', textAlign: 'center', background: '#ffe4e6', padding: '60px 40px', borderRadius: '40px', border: '1px solid #fecdd3' }}>
                <p style={{ color: '#881337', fontSize: '30px', fontWeight: 900, fontStyle: 'italic', marginBottom: '15px' }}>Lakshmi Kripa</p>
                <p style={{ color: 'rgba(114, 45, 6, 1)', fontSize: '30px', maxWidth: '600px', margin: '0 auto 40px', lineHeight: '1.6' }}>"May the divine grace of Mahalakshmi bring stability and abundance to your life. Align your efforts with cosmic timing."</p>
                <button
                    onClick={() => window.close()}
                    style={{
                        padding: '20px 60px',
                        borderRadius: '100px',
                        background: '#e11d48',
                        color: '#ffffff',
                        border: 'none',
                        fontSize: '18px',
                        fontWeight: 900,
                        textTransform: 'uppercase',
                        letterSpacing: '4px',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        boxShadow: '0 8px 20px rgba(225, 29, 72, 0.3)'
                    }}
                >
                    Return to Workstation
                </button>
            </div>
        </div>
    );
}
