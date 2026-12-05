import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, PhoneCall, ArrowUpRight, Heart } from 'lucide-react';
import Navigation from '../../components/Navigation';
import { useAuth } from '../../context/AuthContext';
import { PYTHON_ASTRO_URL } from '../../services/api';
import DiagnosticDetails from '../../components/DiagnosticDetails';
import MarriageAnalysis from '../../components/MarriageAnalysis';

const LIVE_MARRIAGE_ASTROLOGERS = [
    {
        name: 'Pt. Ravi Jhangra',
        specialization: 'Vivaha Yoga, Manglik & 7th House',
        rating: 4.9,
        pricing: 25,
        image: '/images/astrologers/ravi-jhangra.jpg'
    },
    {
        name: 'Acharya Kavita Sharma',
        specialization: 'Love, Arranged Marriage & Timing',
        rating: 4.8,
        pricing: 30,
        image: '/images/astrologers/kavita-sharma.jpg'
    },
    {
        name: 'Dr. Ramesh Shastri',
        specialization: 'Kundali Matching & Marital Harmony',
        rating: 4.9,
        pricing: 35,
        image: '/images/astrologers/ramesh-shastri.jpg'
    }
];

async function fetchMarriageInsights() {
    const endpoints = [
        `${PYTHON_ASTRO_URL}/api/marriage`,
        'https://pinak-bdvt.onrender.com/api/marriage',
        '/api/marriage'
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

async function fetchPersonalMarriageInsights(payload) {
    const endpoints = [
        `${PYTHON_ASTRO_URL}/api/marriage/personal`,
        'https://pinak-bdvt.onrender.com/api/marriage/personal',
        '/api/marriage/personal'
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
    return null;
}

export default function MarriagePage() {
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
    const [fontScale, setFontScale] = useState(1);
    const [showFullAnalysis, setShowFullAnalysis] = useState(false);
    const [isTopicDropdownOpen, setIsTopicDropdownOpen] = useState(false);
    const [activeSection, setActiveSection] = useState('personal-marital-diagnostic-sec');
    const [astroIndex, setAstroIndex] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setAstroIndex((prev) => (prev + 1) % LIVE_MARRIAGE_ASTROLOGERS.length);
        }, 5000);
        return () => clearInterval(timer);
    }, []);

    const currentAstro = LIVE_MARRIAGE_ASTROLOGERS[astroIndex];

    const increaseFont = () => setFontScale(prev => Math.min(prev + 0.1, 1.5));
    const decreaseFont = () => setFontScale(prev => Math.max(prev - 0.1, 0.7));
    const resetFont = () => setFontScale(1);

    const theme = {
        bg: '#fff1f2', // rose-50
        text: '#1e293b', // dark slate text
        heading: '#881337', // dark rose heading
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
                    name: params.get('name') || routeBirthData?.name || parsedForm?.name || bdLocal.name || user?.name || 'Native',
                    date: cleanDate,
                    time: params.get('time') || routeBirthData?.time || routeBirthData?.tob || parsedForm?.time || bdLocal.birth_time || bdLocal.time || user?.timeOfBirth || '12:00',
                    lat: Number(params.get('lat') || routeBirthData?.lat || parsedForm?.lat || bdLocal.lat || 28.6139),
                    lon: Number(params.get('lon') || routeBirthData?.lon || parsedForm?.lon || bdLocal.lon || 77.2090),
                    tz_offset: Number(params.get('tz') || routeBirthData?.tz || parsedForm?.tz || bdLocal.tz_offset || 5.5)
                };

                // Auto-fetch full report data if worksheetData is missing
                let resolvedWs = parsedLocal;
                if ((!resolvedWs || !resolvedWs.planet_positions) && uData.date) {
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
                                resolvedWs = await r.json();
                                try { localStorage.setItem('worksheetData', JSON.stringify(resolvedWs)); } catch { }
                                break;
                            }
                        } catch {
                            // try next
                        }
                    }
                }
                if (resolvedWs) setWorksheetData(resolvedWs);

                const [general, personalRes] = await Promise.all([
                    fetchMarriageInsights().catch(e => {
                        console.error("General marriage insights fetch failed", e);
                        return [];
                    }),
                    uData.date && uData.lat && uData.lon
                        ? fetchPersonalMarriageInsights(uData).catch(e => {
                            console.error("Personal marriage analysis failed", e);
                            return null;
                        })
                        : Promise.resolve(null)
                ]);

                const savedData = localStorage.getItem('worksheetData');
                if (savedData) {
                    try {
                        const parsed = JSON.parse(savedData);
                        if (parsed.life_oracle && parsed.life_oracle.marriage) {
                            setPersonalData(parsed.life_oracle.marriage);
                        } else if (personalRes) {
                            setPersonalData(personalRes);
                        }
                        setWorksheetData(parsed);
                    } catch (e) {
                        console.error("Failed to parse worksheet data for marriage", e);
                        if (personalRes) setPersonalData(personalRes);
                    }
                } else if (personalRes) {
                    setPersonalData(personalRes);
                }

                setInsights(general);
                if (uData.date) setUserData(uData);
            } catch (err) {
                console.error("Marriage insights fetch error:", err);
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
                <div style={{ fontSize: `${64 * fontScale}px`, marginBottom: '30px', animation: 'bounce 2s infinite' }}>💍</div>
                <p style={{ color: '#881337', fontFamily: 'serif', letterSpacing: '4px', fontStyle: 'italic', fontWeight: 900, fontSize: `${24 * fontScale}px`, textTransform: 'uppercase' }}>Aligning Destinies...</p>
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
                            <span className="text-amber-300 font-semibold">Marriage &amp; Relationship Guide</span>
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
                                <Heart className="w-3 h-3 text-amber-300" />
                                <span>Vedic Union Analysis &bull; Marital Harmony</span>
                            </div>
                            <h1 className="text-xl sm:text-2xl font-serif font-black tracking-tight text-white leading-snug">
                                💑 Marriage &amp; Relationship Guide
                            </h1>
                            {userData?.name && (
                                <p className="text-[11px] sm:text-xs text-purple-100/85">
                                    7th House, Navamsa &amp; Vivaha Yoga for <strong className="text-amber-200">{userData.name}</strong>{userData.date ? ` (${userData.date})` : ''}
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

            {/* Sticky Controls & Analysis Toolbar */}
            <div style={{
                padding: '12px 24px',
                background: isLightMode ? 'rgba(250, 248, 245, 0.94)' : 'rgba(15, 23, 42, 0.94)',
                backdropFilter: 'blur(14px)',
                borderBottom: isLightMode ? '1px solid #e7e5e4' : '1px solid #1e293b',
                position: 'sticky',
                top: '76px',
                zIndex: 30
            }}>
                <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
                    {/* Font Scaling Controls */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                        <div style={{
                            display: 'flex',
                            background: isLightMode ? '#ffffff' : '#1e293b',
                            borderRadius: '100px',
                            overflow: 'hidden',
                            border: isLightMode ? '1px solid #e7e5e4' : '1px solid #334155',
                            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)'
                        }}>
                            <button onClick={decreaseFont} style={{ background: 'transparent', border: 'none', borderRight: isLightMode ? '1px solid #e7e5e4' : '1px solid #334155', padding: '6px 12px', color: isLightMode ? '#1f1035' : '#fde68a', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' }}>A-</button>
                            <button onClick={resetFont} style={{ background: 'transparent', border: 'none', borderRight: isLightMode ? '1px solid #e7e5e4' : '1px solid #334155', padding: '6px 12px', color: isLightMode ? '#1f1035' : '#fde68a', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' }}>Reset</button>
                            <button onClick={increaseFont} style={{ background: 'transparent', border: 'none', padding: '6px 12px', color: isLightMode ? '#1f1035' : '#fde68a', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' }}>A+</button>
                        </div>
                    </div>

                    {/* Right: View Toggle & Topics Index */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>

                        {/* View Toggle Button */}
                        <button
                            onClick={() => {
                                setShowFullAnalysis(prev => {
                                    const nextState = !prev;
                                    setIsTopicDropdownOpen(false);
                                    window.scrollTo({ top: 0, behavior: 'smooth' });
                                    return nextState;
                                });
                            }}
                            style={{
                                padding: '12px 24px',
                                borderRadius: '100px',
                                background: showFullAnalysis ? '#881337' : 'linear-gradient(135deg, #e11d48 0%, #be123c 100%)',
                                color: '#ffffff',
                                border: 'none',
                                fontSize: `${14 * fontScale}px`,
                                fontWeight: 900,
                                textTransform: 'uppercase',
                                letterSpacing: '1.5px',
                                cursor: 'pointer',
                                transition: 'all 0.3s ease',
                                boxShadow: '0 6px 20px rgba(225, 29, 72, 0.25)',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px'
                            }}
                        >
                            {showFullAnalysis ? '📋 Show Diagnostic Overview' : '📜 View Vedic Marriage Analysis'}
                        </button>

                        {/* Topics Index Dropdown Button */}
                        {showFullAnalysis && (
                            <div style={{ position: 'relative' }}>
                                <button
                                    onClick={() => setIsTopicDropdownOpen(!isTopicDropdownOpen)}
                                    style={{
                                        padding: '12px 22px',
                                        borderRadius: '100px',
                                        background: 'linear-gradient(135deg, #be123c 0%, #9f1239 100%)',
                                        color: '#ffffff',
                                        border: '1px solid #fecdd3',
                                        fontSize: `${14 * fontScale}px`,
                                        fontWeight: 900,
                                        textTransform: 'uppercase',
                                        letterSpacing: '1.5px',
                                        cursor: 'pointer',
                                        transition: 'all 0.3s ease',
                                        boxShadow: '0 6px 20px rgba(159, 18, 57, 0.25)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '6px'
                                    }}
                                >
                                    <span>📌 CLICK ON TOPICS TO KNOW MORE ABOUT MARRIAGE </span>
                                    <span>{isTopicDropdownOpen ? '▲' : '▼'}</span>
                                </button>

                                {isTopicDropdownOpen && (
                                    <div style={{
                                        position: 'absolute',
                                        top: '65px',
                                        right: '0',
                                        width: '340px',
                                        backgroundColor: '#ffffff',
                                        borderRadius: '24px',
                                        border: '2px solid #fecdd3',
                                        boxShadow: '0 20px 50px rgba(136, 19, 55, 0.25)',
                                        padding: '12px 0',
                                        zIndex: 2000,
                                        maxHeight: '420px',
                                        overflowY: 'auto'
                                    }}>
                                        <div style={{ padding: '8px 20px 12px', borderBottom: '1px solid #ffe4e6' }}>
                                            <p style={{ margin: 0, fontSize: '16px', fontWeight: 900, textTransform: 'uppercase', color: '#be123c', letterSpacing: '2px' }}>
                                                Quick Jump to Section
                                            </p>
                                        </div>
                                        {[
                                            { id: 'section-timing', label: '✨ Marriage Age & Timing Diagnostic' },
                                            { id: 'section-d9', label: '🌸 Navamsha (D9) Soul Destiny' },
                                            { id: 'section-nakshatras', label: '🌸 Favorable Marriage Nakshatras' },
                                            { id: 'section-love-arranged', label: '💘 Love vs. Arranged Marriage' },
                                            { id: 'section-fidelity', label: '🔒 Marital Fidelity & Secrecy' },
                                            { id: 'section-strengths', label: '🛡️ Major Strengths & Challenges' },
                                            { id: 'section-partner', label: '💘 Ideal Life Partner Profile' },
                                            { id: 'section-divorce', label: '⚖️ Legal Separation & Vichheda' },
                                            { id: 'section-remarriage', label: '💞 Remarriage & Dwi-Vivaha' },
                                            { id: 'section-bhava-lords', label: '📜 7th Lord Placement Scroll' },
                                            { id: 'section-remedies', label: '💎 Remedial Remedies & Gems' },
                                        ].map((topic, tIdx) => (
                                            <button
                                                key={tIdx}
                                                onClick={() => {
                                                    setIsTopicDropdownOpen(false);
                                                    const el = document.getElementById(topic.id);
                                                    if (el) {
                                                        const headerOffset = 110;
                                                        const elementPosition = el.getBoundingClientRect().top + window.pageYOffset;
                                                        const offsetPosition = elementPosition - headerOffset;
                                                        window.scrollTo({
                                                            top: offsetPosition,
                                                            behavior: 'smooth'
                                                        });
                                                    }
                                                }}
                                                style={{
                                                    width: '100%',
                                                    textAlign: 'left',
                                                    padding: '12px 20px',
                                                    background: 'transparent',
                                                    border: 'none',
                                                    fontSize: '16px',
                                                    fontWeight: 700,
                                                    color: '#881337',
                                                    cursor: 'pointer',
                                                    transition: 'all 0.2s ease',
                                                    borderBottom: tIdx < 10 ? '1px solid #fff1f2' : 'none'
                                                }}
                                                onMouseEnter={(e) => e.target.style.backgroundColor = '#fff1f2'}
                                                onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                                            >
                                                {topic.label}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>



            {/* Main 2-Column Layout with Left Direct Navigation Sidebar */}
            <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 flex flex-col lg:flex-row gap-6 items-start">
                {/* Left Sidebar: Section Direct Navigation */}
                <aside className="w-full lg:w-64 shrink-0 lg:sticky lg:top-36 z-20">
                    <div
                        className={`rounded-2xl border p-3.5 shadow-sm ${isLightMode
                            ? 'bg-white border-stone-600'
                            : 'bg-slate-900 border-slate-800'
                            }`}
                    >
                        <div className={`px-2.5 pb-2.5 mb-2 border-b text-[16px] font-black uppercase tracking-widest ${isLightMode ? 'border-stone-200 text-amber-800' : 'border-slate-800 text-amber-300'
                            }`}>
                            Marriage Sections
                        </div>
                        <nav
                            className="flex flex-row lg:flex-col gap-1.5 overflow-x-auto lg:overflow-x-hidden lg:overflow-y-auto lg:max-h-[calc(100vh-180px)] pb-1 lg:pb-1 lg:pr-1"
                            style={{ scrollbarWidth: 'thin' }}
                        >
                            {[
                                { id: 'personal-marital-diagnostic-sec', icon: '💑', label: 'Personal Marital Diagnostic' },
                                { id: 'spouse-profile-sec', icon: '💍', label: 'Detailed Spouse Profile & Matrimonial Dynamics' },
                                { id: 'romance-adjustment-sec', icon: '💘', label: 'Emotional Adjustment & Patience Required in Romance' },
                                { id: 'separation-legal-sec', icon: '⚖️', label: 'Separation / Legal Dispute Vulnerability (Houses 6, 10, 12 Active)' },
                                { id: 'kp-childbirth-sec', icon: '👶', label: 'KP Childbirth & Delivery Timing Analysis' },
                                { id: 'marriage-diagnostic-sec', icon: '📋', label: 'Marriage Diagnostic' },
                                { id: 'relationship-wisdom-sec', icon: '💖', label: 'Relationship Wisdom' }
                            ].map((sec) => {
                                const isActive = activeSection === sec.id && !showFullAnalysis;
                                return (
                                    <button
                                        key={sec.id}
                                        type="button"
                                        onClick={() => {
                                            setActiveSection(sec.id);
                                            const scrollToSec = () => {
                                                const el = document.getElementById(sec.id);
                                                if (el) {
                                                    const y = el.getBoundingClientRect().top + window.scrollY - 140;
                                                    window.scrollTo({ top: y, behavior: 'smooth' });
                                                }
                                            };
                                            if (showFullAnalysis) {
                                                setShowFullAnalysis(false);
                                                setTimeout(scrollToSec, 120);
                                            } else {
                                                scrollToSec();
                                            }
                                        }}
                                        className={`flex items-start gap-2.5 px-3 py-2.5 rounded-xl text-left text-[16px] font-bold transition-all cursor-pointer shrink-0 lg:shrink lg:w-full ${isActive
                                            ? 'bg-gradient-to-r from-[#1f1035] to-[#2e174f] text-amber-300 shadow-md border border-amber-400/40'
                                            : isLightMode
                                                ? 'bg-stone-50 text-stone-900 hover:bg-amber-50 hover:text-amber-900 border border-stone-200/70'
                                                : 'bg-slate-800/70 text-slate-200 hover:bg-slate-800 border border-slate-700/70'
                                            }`}
                                    >
                                        <span className="text-sm shrink-0 mt-0.5">{sec.icon}</span>
                                        <span className="leading-snug">{sec.label}</span>
                                    </button>
                                );
                            })}
                        </nav>
                    </div>
                </aside>

                {/* Right Main Content */}
                <div className="flex-1 min-w-0 w-full">
                    {error && (
                        <div style={{ background: '#ffe4e6', border: '1px solid #fecdd3', padding: '40px', borderRadius: '40px', textAlign: 'center', marginBottom: '40px' }}>
                            <h3 style={{ fontSize: `${24 * fontScale}px`, fontWeight: 900, color: '#be123c', fontStyle: 'italic', marginBottom: '10px' }}>Connection Error</h3>
                            <p style={{ color: '#475569', fontSize: `${18 * fontScale}px` }}>{error}</p>
                        </div>
                    )}

                    {/* Detailed Vedic Marriage Analysis view toggle */}
                    {showFullAnalysis ? (
                        <section style={{ marginBottom: '80px' }}>
                            <div style={{ background: '#ffffff', borderRadius: '40px', border: `1px solid ${theme.borderColor}`, overflow: 'hidden', boxShadow: '0 20px 40px rgba(136, 19, 55, 0.08)' }}>
                                <MarriageAnalysis reportData={worksheetData} />
                            </div>
                        </section>
                    ) : (
                        <>
                            {/* Personal Analysis Section */}
                            {personalData && (
                                <section id="personal-marital-diagnostic-sec" style={{ marginBottom: '80px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '40px' }}>
                                        <div style={{ height: '2px', flex: 1, background: 'linear-gradient(to right, transparent, rgba(190, 18, 60, 0.3))' }}></div>
                                        <h2 style={{ fontSize: `${38 * fontScale}px`, color: '#052285ff', fontWeight: 900, fontStyle: 'italic', margin: 0 }}>Personal Marital Diagnostic</h2>
                                        <div style={{ height: '2px', flex: 1, background: 'linear-gradient(to left, transparent, rgba(190, 18, 60, 0.3))' }}></div>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '30px' }}>
                                        {/* Marriage Age Card */}
                                        <div style={{
                                            background: theme.cardBg,
                                            padding: '20px 25px',
                                            borderRadius: '25px',
                                            border: `1px solid ${theme.borderColor}`,
                                            boxShadow: '0 10px 30px rgba(136, 19, 55, 0.05)',
                                            textAlign: 'center'
                                        }}>
                                            <p style={{ fontSize: `${13 * fontScale}px`, textTransform: 'uppercase', fontWeight: 900, letterSpacing: '3px', color: '#be123c', marginBottom: '8px' }}>Predicted Marriage Window</p>
                                            <p style={{ fontSize: `${28 * fontScale}px`, fontWeight: 900, color: '#881337', margin: '4px 0' }}>{personalData.age}</p>
                                            <p style={{ fontSize: `${15 * fontScale}px`, fontWeight: 700, color: '#be123c', fontStyle: 'italic', margin: 0 }}>{personalData.age_en}</p>
                                        </div>

                                        {/* Harmony Score Card */}
                                        <div style={{
                                            background: theme.cardBg,
                                            padding: '20px 25px',
                                            borderRadius: '25px',
                                            border: `1px solid ${theme.borderColor}`,
                                            boxShadow: '0 10px 30px rgba(136, 19, 55, 0.05)',
                                            textAlign: 'center'
                                        }}>
                                            <p style={{ fontSize: `${13 * fontScale}px`, textTransform: 'uppercase', fontWeight: 900, letterSpacing: '3px', color: '#475569', marginBottom: '8px' }}>Harmony Index</p>
                                            <p style={{ fontSize: `${28 * fontScale}px`, fontWeight: 900, color: '#881337', margin: '4px 0' }}>{personalData.harmony_index}</p>
                                            <p style={{ fontSize: `${15 * fontScale}px`, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '3px', color: '#b45309', margin: 0 }}>{personalData.label}</p>
                                        </div>

                                        {/* 7th House Insights */}
                                        <div style={{
                                            background: theme.cardBg,
                                            padding: '40px',
                                            borderRadius: '35px',
                                            border: `1px solid ${theme.borderColor}`,
                                            boxShadow: '0 10px 30px rgba(136, 19, 55, 0.05)',
                                            gridColumn: 'span 2'
                                        }}>
                                            <p style={{ fontSize: `${14 * fontScale}px`, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '2px', color: '#be123c', marginBottom: '25px' }}>7th House & Lord Analysis</p>
                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
                                                <div>
                                                    <h4 style={{ color: '#881337', fontSize: `${16 * fontScale}px`, fontWeight: 900, textTransform: 'uppercase', marginBottom: '15px' }}>Planetary Influences</h4>
                                                    {personalData.seventh_house_notes?.map((n, i) => (
                                                        <p key={i} style={{ fontSize: `${18 * fontScale}px`, color: '#1e293b', marginBottom: '8px', fontStyle: 'italic' }}>• {n}</p>
                                                    ))}
                                                </div>
                                                <div>
                                                    <h4 style={{ color: '#0369a1', fontSize: `${16 * fontScale}px`, fontWeight: 900, textTransform: 'uppercase', marginBottom: '15px' }}>Placement Impact</h4>
                                                    <p style={{ fontSize: `${18 * fontScale}px`, color: '#1e293b', fontStyle: 'italic' }}>• {personalData.lord_placement}</p>
                                                    <p style={{ fontSize: `${18 * fontScale}px`, color: '#1e293b', marginTop: '10px', fontStyle: 'italic' }}>• Matches: {personalData.matching_signs}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* SPOUSAL PROFILE & INTERACTION ANALYTICS CARD GRID */}
                                    <div id="spouse-profile-sec" style={{
                                        marginTop: '40px',
                                        background: theme.cardBg,
                                        padding: '40px',
                                        borderRadius: '35px',
                                        border: `1px solid ${theme.borderColor}`,
                                        boxShadow: '0 10px 30px rgba(136, 19, 55, 0.05)'
                                    }}>
                                        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                                            <span style={{ fontSize: `${16 * fontScale}px`, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '3px', color: '#be123c' }}>
                                                ✨ Classical KP & Parashari Spousal Analytics
                                            </span>
                                            <h3 style={{ fontSize: `${28 * fontScale}px`, fontWeight: 900, color: '#881337', marginTop: '8px', fontStyle: 'italic' }}>
                                                💍 Detailed Spouse Profile & Matrimonial Dynamics
                                            </h3>
                                            <p style={{ fontSize: `${20 * fontScale}px`, color: 'rgba(0, 0, 0, 1)', fontStyle: 'italic', marginTop: '4px' }}>
                                                Derived directly from 7th Cusp Sublord, Sign Lord & House Significators in marriage_rules.json
                                            </p>
                                        </div>

                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '25px' }}>
                                            {/* 1. Romantic & Intimacy Style */}
                                            <div style={{ background: '#fff1f2', padding: '25px', borderRadius: '25px', border: `1px solid ${theme.borderColor}` }}>
                                                <h4 style={{ color: '#be123c', fontSize: `${20 * fontScale}px`, fontWeight: 900, textTransform: 'uppercase', marginBottom: '12px', letterSpacing: '1px' }}>
                                                    Romantic & Intimacy Style
                                                </h4>
                                                <p style={{ fontSize: `${20 * fontScale}px`, color: '#1e293b', fontWeight: 600, lineHeight: '1.6', margin: 0 }}>
                                                    "{personalData.cusp_pleasure_desc || 'Balanced conjugal harmony matching standard planetary aspects.'}"
                                                </p>
                                                <span style={{ fontSize: `${14 * fontScale}px`, color: '#475569', textTransform: 'uppercase', display: 'block', marginTop: '10px', fontWeight: 900 }}>
                                                    Source: 7th Cusp Sublord Conjugal Rule (cusp_pleasure)
                                                </span>
                                            </div>

                                            {/* 2. Spousal Age Gap Estimator */}
                                            <div style={{ background: '#fff1f2', padding: '25px', borderRadius: '25px', border: `1px solid ${theme.borderColor}` }}>
                                                <h4 style={{ color: '#b45309', fontSize: `${20 * fontScale}px`, fontWeight: 900, textTransform: 'uppercase', marginBottom: '12px', letterSpacing: '1px' }}>
                                                    ⏳ Spousal Age Gap Estimator
                                                </h4>
                                                <p style={{ fontSize: `${20 * fontScale}px`, color: '#1e293b', fontWeight: 600, lineHeight: '1.6', margin: 0 }}>
                                                    "{personalData.partner_age_diff_desc || 'Moderate age difference matching conventional standards.'}"
                                                </p>
                                                <span style={{ fontSize: `${14 * fontScale}px`, color: '#475569', textTransform: 'uppercase', display: 'block', marginTop: '10px', fontWeight: 900 }}>
                                                    Source: 7th Lord Age Matrix (partner_age_diff)
                                                </span>
                                            </div>

                                            {/* 3. Partner Locality & Meeting Place */}
                                            <div style={{ background: '#fff1f2', padding: '25px', borderRadius: '25px', border: `1px solid ${theme.borderColor}` }}>
                                                <h4 style={{ color: '#0369a1', fontSize: `${20 * fontScale}px`, fontWeight: 900, textTransform: 'uppercase', marginBottom: '12px', letterSpacing: '1px' }}>
                                                    📍 Meeting Place & Spouse Locality
                                                </h4>
                                                <p style={{ fontSize: `${20 * fontScale}px`, color: '#1e293b', fontWeight: 600, lineHeight: '1.6', margin: 0 }}>
                                                    "{personalData.partner_locality_desc || 'Spouse comes from standard local or familiar family connections.'}"
                                                </p>
                                                <span style={{ fontSize: `${14 * fontScale}px`, color: '#475569', textTransform: 'uppercase', display: 'block', marginTop: '10px', fontWeight: 900 }}>
                                                    Source: 7th Lord House Location (partner_locality)
                                                </span>
                                            </div>

                                            {/* 4. Spouse Professional Domain Analysis */}
                                            <div style={{ background: '#fff1f2', padding: '25px', borderRadius: '25px', border: `1px solid ${theme.borderColor}` }}>
                                                <h4 style={{ color: '#15803d', fontSize: `${20 * fontScale}px`, fontWeight: 900, textTransform: 'uppercase', marginBottom: '12px', letterSpacing: '1px' }}>
                                                    💼 Spouse Professional Domain
                                                </h4>
                                                <p style={{ fontSize: `${20 * fontScale}px`, color: '#1e293b', fontWeight: 600, lineHeight: '1.6', margin: 0 }}>
                                                    "{personalData.partner_profession_desc || 'Career judged from Houses 4, 8, and 12 significators.'}"
                                                </p>
                                                <span style={{ fontSize: `${14 * fontScale}px`, color: '#475569', textTransform: 'uppercase', display: 'block', marginTop: '10px', fontWeight: 900 }}>
                                                    Source: Houses 4, 8, 12 Career Significators (partner_profession)
                                                </span>
                                            </div>

                                            {/* 5. 7th Cusp Sublord Physical Appearance & Temperament */}
                                            <div style={{ background: '#fff1f2', padding: '25px', borderRadius: '25px', border: `1px solid ${theme.borderColor}`, gridColumn: 'span 2' }}>
                                                <h4 style={{ color: '#6b21a8', fontSize: `${20 * fontScale}px`, fontWeight: 900, textTransform: 'uppercase', marginBottom: '12px', letterSpacing: '1px' }}>
                                                    👤 Spouse Physical Features & Personality Temperament
                                                </h4>
                                                <p style={{ fontSize: `${20 * fontScale}px`, color: '#1e293b', fontWeight: 600, lineHeight: '1.6', margin: 0, fontStyle: 'italic' }}>
                                                    "{personalData.partner_appearance_features || 'Stature and temperament governed by 7th Lord and Sign.'}"
                                                </p>
                                                <span style={{ fontSize: `${14 * fontScale}px`, color: '#475569', textTransform: 'uppercase', display: 'block', marginTop: '10px', fontWeight: 900 }}>
                                                    Source: 7th Cusp Sublord Feature Matrix (seventh_cusp_sublord_features)
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* LOVE MARRIAGE & MARRYING YOUR BELOVED ANALYSIS CARD */}
                                    {(() => {
                                        const loveAnalysis = personalData.love_marriage_analysis || {
                                            status_title: "💍 Conventional / Family Blessed Marriage Alignment",
                                            status_desc: "Your chart favors a well-balanced, family-supported arrangement with steady post-marital affection.",
                                            key_rules: [
                                                {
                                                    title: "💞 5th & 7th Lords Connection (Love to Marriage Conversion)",
                                                    meaning: "Astrological Meaning: When the 5th Lord (lover/sweetheart) connects with the 7th Lord (marriage) or Lagna Lord, love turns into marriage. The person you love becomes your wedded spouse with mutual family approval.",
                                                    kundali_status: "In your Kundali: Neutral. Romance turns to marriage via general planetary Dashas."
                                                },
                                                {
                                                    title: "📍 Meeting Locality & Self-Choice Signature (Houses 5/9)",
                                                    meaning: "Astrological Meaning: If 7th Lord resides in 5th or 9th house, it signifies meeting spouse through romance, personal choice, higher learning, or long-distance travel.",
                                                    kundali_status: "In your Kundali: Familiar. Indicates conventional or family-introduced meeting."
                                                },
                                                {
                                                    title: "💖 Romantically Blessed 7th House (Venus/Jupiter Harmony)",
                                                    meaning: "Astrological Meaning: Benefic Jupiter or Venus aspecting 7th house ensures unhindered affection, high marital dignity, and smooth marriage ceremonies.",
                                                    kundali_status: "In your Kundali: Standard. Relationship harmony relies on active Dasha periods."
                                                },
                                                {
                                                    title: "⚠️ Breakup & Friction Warning Filter (Malefic / Square Aspects)",
                                                    meaning: "Astrological Meaning: Malefics or square aspects in 7th/Moon house warn of sudden emotional misunderstandings requiring calm communication and remedies.",
                                                    kundali_status: "In your Kundali: Clear & Unafflicted! Free from major breakup afflictions."
                                                }
                                            ]
                                        };

                                        return (
                                            <div id="romance-adjustment-sec" style={{
                                                marginTop: '40px',
                                                background: theme.cardBg,
                                                padding: '40px',
                                                borderRadius: '35px',
                                                border: `1px solid ${theme.borderColor}`,
                                                boxShadow: '0 10px 30px rgba(136, 19, 55, 0.05)'
                                            }}>
                                                <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                                                    <span style={{ fontSize: `${16 * fontScale}px`, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '3px', color: '#be123c' }}>
                                                        💘 Romance to Matrimony Diagnostic
                                                    </span>
                                                    <h3 style={{ fontSize: `${28 * fontScale}px`, fontWeight: 900, color: '#881337', marginTop: '8px', fontStyle: 'italic' }}>
                                                        {loveAnalysis.status_title}
                                                    </h3>
                                                    <p style={{ fontSize: `${20 * fontScale}px`, color: 'rgba(0, 0, 0, 1)', fontStyle: 'italic', marginTop: '6px', lineHeight: '1.6' }}>
                                                        "{loveAnalysis.status_desc}"
                                                    </p>
                                                </div>

                                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '25px' }}>
                                                    {loveAnalysis.key_rules?.map((item, idx) => {
                                                        const isObj = typeof item === 'object' && item !== null;
                                                        const title = isObj ? item.title : `Rule ${idx + 1}`;
                                                        const meaning = isObj ? item.meaning : item;
                                                        const kundaliStatus = isObj ? item.kundali_status : null;

                                                        return (
                                                            <div key={idx} style={{
                                                                background: '#fff1f2',
                                                                padding: '24px',
                                                                borderRadius: '25px',
                                                                border: `1px solid ${theme.borderColor}`,
                                                                display: 'flex',
                                                                flexDirection: 'column',
                                                                justifyContent: 'space-between'
                                                            }}>
                                                                <div>
                                                                    <h4 style={{ color: '#be123c', fontSize: `${20 * fontScale}px`, fontWeight: 900, marginBottom: '10px' }}>
                                                                        {title}
                                                                    </h4>
                                                                    <p style={{ fontSize: `${20 * fontScale}px`, color: '#1e293b', lineHeight: '1.6', margin: '0 0 12px 0', fontStyle: 'italic' }}>
                                                                        {meaning}
                                                                    </p>
                                                                </div>

                                                                {kundaliStatus && (
                                                                    <div style={{
                                                                        background: '#ffe4e6',
                                                                        padding: '12px 16px',
                                                                        borderRadius: '16px',
                                                                        borderLeft: '4px solid #e11d48',
                                                                        border: '1px solid #fecdd3'
                                                                    }}>
                                                                        <span style={{ fontSize: `${14 * fontScale}px`, fontWeight: 900, color: '#be123c', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '4px' }}>
                                                                            🔮 Personal Kundali Verification
                                                                        </span>
                                                                        <p style={{ fontSize: `${18 * fontScale}px`, color: '#881337', margin: 0, fontWeight: 700 }}>
                                                                            {kundaliStatus}
                                                                        </p>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        );
                                    })()}

                                    {/* DIVORCE & SEPARATION RISK DIAGNOSTIC CARD */}
                                    {(() => {
                                        const divAnalysis = personalData.divorce_separation_analysis || {
                                            status_title: "🛡️ High Marital Stability & Low Separation Risk",
                                            status_desc: "Your chart is free from major 6th/10th house separation signatures. Marriage is protected against legal divorce.",
                                            key_rules: [
                                                {
                                                    title: "⚖️ KP Separation Houses Connection (Houses 6 & 10)",
                                                    meaning: "Astrological Meaning: In KP Astrology, House 6 (separation/litigation) and House 10 (loss of 11th fulfillment) act as negating houses for the 7th house (marriage). Placement of 7th Lord in 6/10 causes legal separation.",
                                                    kundali_status: "In your Kundali: Clear! 7th Lord is free from 6/10 separation negations."
                                                },
                                                {
                                                    title: "⚡ Permanent Domestic Friction Signature (U9 Rule)",
                                                    meaning: "Astrological Meaning: Malefics in the 7th house connected to 6th or 10th house lords indicate chronic temperament differences or temporary living in separate premises.",
                                                    kundali_status: "In your Kundali: Harmonious! Free from chronic U9 friction signatures."
                                                },
                                                {
                                                    title: "🔄 Dual Sign Sublord Restructuring (P8 Rule)",
                                                    meaning: "Astrological Meaning: Sublord of 7th cusp placed in dual sign (Gemini, Virgo, Sagittarius, Pisces) with malefic aspects indicates potential for marital restructuring or second marriage.",
                                                    kundali_status: "In your Kundali: Stable! Fixed/Moveable sign placement promotes single unified marriage."
                                                },
                                                {
                                                    title: "🛡️ Benefic Ward-Off Factor (Jupiter / Venus Protection)",
                                                    meaning: "Astrological Meaning: Benefic Jupiter or Venus aspecting 2nd or 7th house wards off evil malefic afflictions and prevents permanent divorce breakdown.",
                                                    kundali_status: "In your Kundali: Protected! Strong benefic presence shields marriage from legal dissolution."
                                                }
                                            ]
                                        };

                                        return (
                                            <div id="separation-legal-sec" style={{
                                                marginTop: '40px',
                                                background: theme.cardBg,
                                                padding: '40px',
                                                borderRadius: '35px',
                                                border: `1px solid ${theme.borderColor}`,
                                                boxShadow: '0 10px 30px rgba(136, 19, 55, 0.05)'
                                            }}>
                                                <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                                                    <span style={{ fontSize: `${16 * fontScale}px`, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '3px', color: '#be123c' }}>
                                                        ⚠️ Legal Separation & Divorce Risk Assessment
                                                    </span>
                                                    <h3 style={{ fontSize: `${28 * fontScale}px`, fontWeight: 900, color: '#881337', marginTop: '8px', fontStyle: 'italic' }}>
                                                        {divAnalysis.status_title}
                                                    </h3>
                                                    <p style={{ fontSize: `${20 * fontScale}px`, color: 'rgba(0, 0, 0, 1)', fontStyle: 'italic', marginTop: '6px', lineHeight: '1.6' }}>
                                                        "{divAnalysis.status_desc}"
                                                    </p>
                                                </div>

                                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '25px' }}>
                                                    {divAnalysis.key_rules?.map((item, idx) => {
                                                        const isObj = typeof item === 'object' && item !== null;
                                                        const title = isObj ? item.title : `Rule ${idx + 1}`;
                                                        const meaning = isObj ? item.meaning : item;
                                                        const kundaliStatus = isObj ? item.kundali_status : null;

                                                        return (
                                                            <div key={idx} style={{
                                                                background: '#fff1f2',
                                                                padding: '24px',
                                                                borderRadius: '25px',
                                                                border: `1px solid ${theme.borderColor}`,
                                                                display: 'flex',
                                                                flexDirection: 'column',
                                                                justifyContent: 'space-between'
                                                            }}>
                                                                <div>
                                                                    <h4 style={{ color: '#be123c', fontSize: `${20 * fontScale}px`, fontWeight: 900, marginBottom: '10px' }}>
                                                                        {title}
                                                                    </h4>
                                                                    <p style={{ fontSize: `${20 * fontScale}px`, color: '#1e293b', lineHeight: '1.6', margin: '0 0 12px 0', fontStyle: 'italic' }}>
                                                                        {meaning}
                                                                    </p>
                                                                </div>

                                                                {kundaliStatus && (
                                                                    <div style={{
                                                                        background: '#ffe4e6',
                                                                        padding: '12px 16px',
                                                                        borderRadius: '16px',
                                                                        borderLeft: '4px solid #e11d48',
                                                                        border: '1px solid #fecdd3'
                                                                    }}>
                                                                        <span style={{ fontSize: `${14 * fontScale}px`, fontWeight: 900, color: '#be123c', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '4px' }}>
                                                                            🔮 Personal Kundali Verification
                                                                        </span>
                                                                        <p style={{ fontSize: `${18 * fontScale}px`, color: '#881337', margin: 0, fontWeight: 700 }}>
                                                                            {kundaliStatus}
                                                                        </p>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        );
                                    })()}

                                    {/* KP Childbirth & Delivery Timing Section */}
                                    {personalData.kp_childbirth_timing && (
                                        <div id="kp-childbirth-sec" style={{
                                            marginTop: '50px',
                                            background: theme.cardBg,
                                            padding: '40px',
                                            borderRadius: '35px',
                                            border: `1px solid ${theme.borderColor}`,
                                            boxShadow: '0 10px 30px rgba(136, 19, 55, 0.05)'
                                        }}>
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '30px', flexWrap: 'wrap', gap: '15px' }}>
                                                <div>
                                                    <p style={{ fontSize: `${14 * fontScale}px`, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '3px', color: '#be123c', margin: 0 }}>KP Astrology Diagnostic</p>
                                                    <h3 style={{ fontSize: `${28 * fontScale}px`, fontWeight: 900, color: '#881337', margin: '5px 0 0 0', fontStyle: 'italic' }}>👶 KP Childbirth & Delivery Timing Analysis</h3>
                                                </div>
                                                <span style={{
                                                    padding: '8px 20px',
                                                    borderRadius: '100px',
                                                    background: '#dcfce7',
                                                    color: '#15803d',
                                                    border: '1px solid #22c55e',
                                                    fontSize: `${14 * fontScale}px`,
                                                    fontWeight: 900,
                                                    textTransform: 'uppercase',
                                                    letterSpacing: '1px'
                                                }}>
                                                    {personalData.kp_childbirth_timing.promise_status}
                                                </span>
                                            </div>

                                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '25px', marginBottom: '30px' }}>
                                                <div style={{ background: '#fff1f2', padding: '20px', borderRadius: '25px', border: `1px solid ${theme.borderColor}` }}>
                                                    <h4 style={{ color: '#be123c', fontSize: `${20 * fontScale}px`, fontWeight: 900, textTransform: 'uppercase', marginBottom: '10px' }}>Prime Significators (2, 5, 11)</h4>
                                                    <p style={{ fontSize: `${20 * fontScale}px`, fontWeight: 600, color: '#881337', margin: 0 }}>
                                                        {personalData.kp_childbirth_timing.prime_significators?.join(', ') || 'None'}
                                                    </p>
                                                    <p style={{ fontSize: `${18 * fontScale}px`, color: '#475569', marginTop: '8px' }}>5th House Lord: <strong>{personalData.kp_childbirth_timing.fifth_house_lord}</strong></p>
                                                </div>

                                                <div style={{ background: '#fff1f2', padding: '20px', borderRadius: '25px', border: `1px solid ${theme.borderColor}` }}>
                                                    <h4 style={{ color: '#0369a1', fontSize: `${20 * fontScale}px`, fontWeight: 900, textTransform: 'uppercase', marginBottom: '10px' }}>Ruling Planets (RP)</h4>
                                                    <p style={{ fontSize: `${20 * fontScale}px`, fontWeight: 600, color: '#881337', margin: 0 }}>
                                                        {personalData.kp_childbirth_timing.ruling_planets?.join(', ') || 'None'}
                                                    </p>
                                                    <p style={{ fontSize: `${18 * fontScale}px`, color: '#475569', marginTop: '8px' }}>Chief Karaka for Progeny: <strong>Jupiter</strong></p>
                                                </div>

                                                <div style={{ background: '#fff1f2', padding: '20px', borderRadius: '25px', border: `1px solid ${theme.borderColor}` }}>
                                                    <h4 style={{ color: '#b45309', fontSize: `${20 * fontScale}px`, fontWeight: 900, textTransform: 'uppercase', marginBottom: '10px' }}>Sign Characteristics</h4>
                                                    <p style={{ fontSize: `${18 * fontScale}px`, color: '#1e293b', margin: '4px 0' }}>• 5th Cusp Barren: <strong>{personalData.kp_childbirth_timing.is_fifth_barren_sign ? 'Yes' : 'No (Fruitful/Mute)'}</strong></p>
                                                    <p style={{ fontSize: `${18 * fontScale}px`, color: '#1e293b', margin: '4px 0' }}>• Moon Sign Barren: <strong>{personalData.kp_childbirth_timing.is_moon_barren_sign ? 'Yes' : 'No'}</strong></p>
                                                </div>
                                            </div>

                                            <div style={{ background: '#ffe4e6', padding: '25px', borderRadius: '25px', border: `1px solid ${theme.borderColor}`, marginBottom: '30px' }}>
                                                <h4 style={{ color: '#881337', fontSize: `${20 * fontScale}px`, fontWeight: 900, textTransform: 'uppercase', marginBottom: '8px' }}>Exact Delivery Timing Transit Rule</h4>
                                                <p style={{ fontSize: `${20 * fontScale}px`, color: '#1e293b', lineHeight: '1.6', margin: 0, fontStyle: 'italic' }}>
                                                    "{personalData.kp_childbirth_timing.predicted_transit_rule}"
                                                </p>
                                            </div>
                                        </div>
                                    )}

                                    {worksheetData && (
                                        <div id="marriage-diagnostic-sec">
                                            <DiagnosticDetails domain="marriage" worksheetData={worksheetData} isLightMode={isLightMode} />
                                        </div>
                                    )}
                                </section>
                            )}

                            {/* General Insights */}
                            <section id="relationship-wisdom-sec">
                                <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '40px' }}>
                                    <div style={{ height: '2px', flex: 1, background: `linear-gradient(to right, transparent, ${theme.borderColor})` }}></div>
                                    <h2 style={{ fontSize: `${32 * fontScale}px`, color: 'rgba(8, 29, 100, 1)', fontWeight: 900, fontStyle: 'italic', margin: 0 }}>Relationship Wisdom</h2>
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
                                                <span style={{ padding: '6px 15px', borderRadius: '100px', background: '#ffe4e6', fontSize: `${16 * fontScale}px`, color: 'rgba(8, 5, 6, 1)', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '2px', border: `1px solid ${theme.borderColor}` }}>{item.category}</span>
                                                <span style={{ fontSize: `${24 * fontScale}px` }}>{item.icon || '💖'}</span>
                                            </div>
                                            <h3 style={{ fontSize: `${24 * fontScale}px`, fontWeight: 900, color: 'rgba(33, 145, 5, 1)', marginBottom: '15px' }}>{item.title}</h3>
                                            <p style={{ fontSize: `${22 * fontScale}px`, color: '#000000ff', lineHeight: '1.7', fontStyle: 'italic' }}>{item.content}</p>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        </>
                    )}

                    {/* Footer */}
                    <div style={{ textAlign: 'center', marginTop: '100px' }}>
                        <p style={{ color: '#881337', fontSize: `${30 * fontScale}px`, fontWeight: 900, fontStyle: 'italic', marginBottom: '15px' }}>Mangalyam Tantu Nanena</p>
                        <p style={{ color: 'rgba(114, 45, 6, 1)', fontSize: `${30 * fontScale}px`, maxWidth: '600px', margin: '0 auto 40px', lineHeight: '1.6' }}>"This sacred bond is woven by the threads of destiny. Use these insights to nurture understanding, patience, and mutual growth."</p>
                        <button
                            onClick={() => window.close()}
                            style={{
                                padding: '20px 60px',
                                borderRadius: '100px',
                                background: '#e11d48',
                                color: '#ffffff',
                                border: 'none',
                                fontSize: `${18 * fontScale}px`,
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
            </div>
        </div>
    );
};

