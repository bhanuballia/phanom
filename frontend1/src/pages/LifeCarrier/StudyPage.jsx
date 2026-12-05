import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, PhoneCall, ArrowUpRight, GraduationCap } from 'lucide-react';
import Navigation from '../../components/Navigation';
import { PYTHON_ASTRO_URL } from '../../services/api';
import DiagnosticDetails from '../../components/DiagnosticDetails';

const LIVE_STUDY_ASTROLOGERS = [
    {
        name: 'Pt. Ravi Jhangra',
        specialization: 'Education, 5th House & Exam Success',
        rating: 4.9,
        pricing: 25,
        image: '/images/astrologers/ravi-jhangra.jpg'
    },
    {
        name: 'Acharya Kavita Sharma',
        specialization: 'Competitive Exams & Foreign Study',
        rating: 4.8,
        pricing: 30,
        image: '/images/astrologers/kavita-sharma.jpg'
    },
    {
        name: 'Dr. Ramesh Shastri',
        specialization: 'Mercury Intelligence & Career Stream',
        rating: 4.9,
        pricing: 35,
        image: '/images/astrologers/ramesh-shastri.jpg'
    }
];

async function fetchStudyInsights() {
    const endpoints = [
        `${PYTHON_ASTRO_URL}/api/study`,
        'https://pinak-bdvt.onrender.com/api/study',
        '/api/study'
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

async function fetchPersonalStudyInsights(payload) {
    const endpoints = [
        `${PYTHON_ASTRO_URL}/api/study/personal`,
        'https://pinak-bdvt.onrender.com/api/study/personal',
        '/api/study/personal'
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

export default function StudyPage({ worksheetData: propWorksheetData }) {
    const location = useLocation();
    const routeBirthData = location.state?.birthData || null;
    const [insights, setInsights] = useState([]);
    const [personalInsights, setPersonalInsights] = useState([]);
    const [govtJobActivationData, setGovtJobActivationData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filter, setFilter] = useState('All');
    const [userData, setUserData] = useState(null);
    const [worksheetData, setWorksheetData] = useState(propWorksheetData || null);
    const [isHindi, setIsHindi] = useState(false);
    const [isLightMode, setIsLightMode] = useState(true);
    const [astroIndex, setAstroIndex] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setAstroIndex((prev) => (prev + 1) % LIVE_STUDY_ASTROLOGERS.length);
        }, 5000);
        return () => clearInterval(timer);
    }, []);

    const currentAstro = LIVE_STUDY_ASTROLOGERS[astroIndex];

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
        filterInactiveText: '#475569' // dark slate-600
    };

    useEffect(() => {
        const loadInsights = async () => {
            try {
                let parsed = propWorksheetData;
                if (!parsed) {
                    const localData = localStorage.getItem('worksheetData');
                    if (localData) {
                        try { parsed = JSON.parse(localData); } catch (e) { }
                    }
                }
                if (parsed) setWorksheetData(parsed);

                const params = new URLSearchParams(window.location.search);
                const basic = parsed?.basic_details || {};
                const meta = parsed?.meta || {};

                const uData = {
                    name: params.get('name') || routeBirthData?.name || meta.name || basic.name || 'Student',
                    date: params.get('date') || routeBirthData?.date || routeBirthData?.dob || basic.birth_date || basic.date,
                    time: params.get('time') || routeBirthData?.time || routeBirthData?.tob || basic.birth_time || basic.time,
                    lat: params.get('lat') || routeBirthData?.lat || basic.lat,
                    lon: params.get('lon') || routeBirthData?.lon || basic.lon,
                    tz_offset: params.get('tz') || routeBirthData?.tz || basic.tz_offset || 5.5,
                    charts: parsed?.charts,
                    chart: parsed?.chart,
                    planet_positions: parsed?.planet_positions || parsed?.positions || parsed?.planets,
                    panchang: parsed?.panchang,
                    vargas: parsed?.vargas
                };

                const [general, personalRes] = await Promise.all([
                    fetchStudyInsights().catch(e => {
                        console.error("General study insights fetch failed", e);
                        return [];
                    }),
                    (uData.date || (parsed && (parsed.charts || parsed.chart)))
                        ? fetchPersonalStudyInsights(uData).catch(e => {
                            console.error("Personal study analysis failed", e);
                            return [];
                        })
                        : Promise.resolve([])
                ]);

                setInsights(general);
                setPersonalInsights(personalRes);
                if (uData.date || uData.name) setUserData(uData);

                if (parsed || uData.date) {
                    const pos = parsed?.planet_positions || parsed?.positions || parsed?.planets || [];
                    let moonObj = pos.find(p => p.planet === 'Moon' || p.name === 'Moon');
                    let ascObj = pos.find(p => p.planet === 'Lagna' || p.planet === 'Ascendant' || p.name === 'Lagna' || p.name === 'Ascendant');
                    let moon_lon = moonObj ? (moonObj.degree ?? moonObj.sidereal_longitude ?? moonObj.longitude ?? 0) : 0;
                    let ascendant = ascObj ? (ascObj.degree ?? ascObj.sidereal_longitude ?? ascObj.longitude ?? 0) : (parsed?.ascendant || 0);

                    fetch('/api/dasha/govt-job-activation', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            name: uData.name,
                            date: uData.date,
                            time: uData.time,
                            lat: uData.lat,
                            lon: uData.lon,
                            tz_offset: uData.tz_offset,
                            jd_ut: parsed?.jd_ut || parsed?.basic_details?.jd_ut || 0,
                            moon_lon: moon_lon,
                            ascendant: ascendant,
                            house_lords: parsed?.house_lords || null,
                            years: 80.0
                        })
                    }).then(res => res.json()).then(data => setGovtJobActivationData(data)).catch(e => console.error("Govt job activation fetch failed", e));
                }
            } catch (err) {
                console.error("Study insights fetch error:", err);
                setError(`Connection Error: ${err.message || "Unknown Error"}`);
            } finally {
                setLoading(false);
            }
        };
        loadInsights();
    }, [propWorksheetData]);

    if (loading) {
        return (
            <div style={{ minHeight: '100vh', backgroundColor: theme.bg, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ fontSize: '64px', marginBottom: '30px', animation: 'bounce 2s infinite' }}>📚</div>
                <p style={{ color: '#881337', fontFamily: 'serif', letterSpacing: '4px', fontStyle: 'italic', fontWeight: 900, fontSize: '24px', textTransform: 'uppercase' }}>Analyzing Wisdom...</p>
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
                            <span className="text-amber-300 font-semibold">Vedic Study Guide</span>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => setIsLightMode(!isLightMode)}
                                className="px-2.5 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-[11px] font-bold text-amber-200 transition cursor-pointer"
                            >
                                {isLightMode ? '☀️ Ivory Light' : '🌙 Dark'}
                            </button>
                            <button
                                type="button"
                                onClick={() => setIsHindi(!isHindi)}
                                className="px-2.5 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-[11px] font-bold text-white transition cursor-pointer"
                            >
                                {isHindi ? 'English' : 'A / अ'}
                            </button>
                        </div>
                    </div>

                    <div className="flex flex-col lg:flex-row lg:items-stretch justify-between gap-3">
                        <div className="space-y-0.5 flex-1 max-w-md flex flex-col justify-center">
                            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-200 border border-amber-400/30 text-[10px] font-bold uppercase tracking-wider w-fit">
                                <GraduationCap className="w-3 h-3 text-amber-300" />
                                <span>Educational Astrology &bull; Academic Success</span>
                            </div>
                            <h1 className="text-xl sm:text-2xl font-serif font-black tracking-tight text-white leading-snug">
                                🎓 Vedic Study Guide
                            </h1>
                            {userData?.name && (
                                <p className="text-[11px] sm:text-xs text-purple-100/85">
                                    4th/5th/9th House &amp; Academic Dasha for <strong className="text-amber-200">{userData.name}</strong>{userData.date ? ` (${userData.date})` : ''}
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

            {/* Filter Bar */}
            <div style={{
                display: 'none',
                position: 'sticky',
                top: 0,
                zIndex: 100,
                backgroundColor: theme.filterBg,
                backdropFilter: 'blur(10px)',
                borderBottom: `1px solid ${theme.borderColor}`,
                padding: '20px 0'
            }}>
                <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', gap: '15px', padding: '0 40px', overflowX: 'auto' }}>
                    {categories.map(cat => (
                        <button
                            key={cat}
                            onClick={() => setFilter(cat)}
                            style={{
                                padding: '12px 30px',
                                borderRadius: '100px',
                                background: filter === cat ? '#e11d48' : '#ffffff',
                                color: filter === cat ? '#ffffff' : '#881337',
                                border: filter === cat ? 'none' : `1px solid ${theme.borderColor}`,
                                fontSize: '18px',
                                fontWeight: 900,
                                textTransform: 'uppercase',
                                letterSpacing: '2px',
                                cursor: 'pointer',
                                transition: 'all 0.3s ease',
                                whiteSpace: 'nowrap',
                                boxShadow: filter === cat ? '0 4px 14px rgba(225, 29, 72, 0.3)' : 'none'
                            }}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            <div style={{ maxWidth: '1200px', margin: '60px auto', padding: '0 40px' }}>
                {error && (
                    <div style={{ background: '#ffe4e6', border: '1px solid #fecdd3', padding: '40px', borderRadius: '40px', textAlign: 'center' }}>
                        <h3 style={{ fontSize: '24px', fontWeight: 900, color: '#be123c', fontStyle: 'italic', marginBottom: '10px' }}>Connection Error</h3>
                        <p style={{ color: '#475569' }}>{error}</p>
                    </div>
                )}

                {/* Personal Analysis Section */}
                {(userData || worksheetData) && (
                    <section style={{ marginBottom: '80px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '40px' }}>
                            <div style={{ height: '2px', flex: 1, background: 'linear-gradient(to right, transparent, rgba(190, 18, 60, 0.3))' }}></div>
                            <h2 style={{ fontSize: '38px', color: '#052285ff', fontWeight: 900, fontStyle: 'italic', margin: 0 }}>Your Personal Analysis</h2>
                            <div style={{ height: '2px', flex: 1, background: 'linear-gradient(to left, transparent, rgba(190, 18, 60, 0.3))' }}></div>
                        </div>
                        <p style={{ color: 'rgba(0, 0, 0, 1)', fontSize: '24px', marginBottom: '40px', textAlign: 'center', fontWeight: 600 }}>Based on {userData.name}'s Birth Details • Verified Calculation</p>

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
                                    <div style={{ fontSize: '32px', marginBottom: '20px' }}>{item.icon || '🌟'}</div>
                                    <h3 style={{ fontSize: '24px', fontWeight: 900, color: 'rgba(180, 93, 12, 1)', marginBottom: '15px' }}>{item.title}</h3>
                                    <p style={{ fontSize: '22px', color: 'rgba(0, 0, 0, 1)', lineHeight: '1.7', fontStyle: 'italic' }}>{item.content}</p>
                                </div>
                            ))}
                        </div>

                        {/* Lagna Kundali House Diagnostics Component */}
                        {worksheetData && (
                            <section style={{ marginBottom: '60px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '20px' }}>
                                    <div style={{ height: '2px', flex: 1, background: 'linear-gradient(to right, transparent, rgba(136, 19, 55, 0.3))' }}></div>
                                    <h2 style={{ fontSize: '36px', color: '#881337', fontWeight: 900, fontStyle: 'italic', margin: 0 }}>
                                        📊 Lagna Kundali Education & Academic Diagnostic
                                    </h2>
                                    <div style={{ height: '2px', flex: 1, background: 'linear-gradient(to left, transparent, rgba(136, 19, 55, 0.3))' }}></div>
                                </div>
                                <DiagnosticDetails domain="study" worksheetData={worksheetData} />
                            </section>
                        )}
                        {/* Classical Priority Hierarchy for Selecting Field of Study */}
                        {(() => {
                            const SIGN_LORDS = {
                                Aries: "Mars", Taurus: "Venus", Gemini: "Mercury", Cancer: "Moon",
                                Leo: "Sun", Virgo: "Mercury", Libra: "Venus", Scorpio: "Mars",
                                Sagittarius: "Jupiter", Capricorn: "Saturn", Aquarius: "Saturn", Pisces: "Jupiter"
                            };

                            const housesData = worksheetData?.chart?.houses || worksheetData?.charts?.houses;
                            const h5_info = housesData ? housesData["5"] || housesData[5] : null;
                            const h5_sign = h5_info?.sign_name;
                            const h5_lord = h5_sign ? SIGN_LORDS[h5_sign] : null;
                            const h5_planets = (h5_info?.planets || []).map(p => typeof p === 'object' ? (p.name || p.planet) : p);

                            const h9_info = housesData ? housesData["9"] || housesData[9] : null;
                            const h9_sign = h9_info?.sign_name;
                            const h9_lord = h9_sign ? SIGN_LORDS[h9_sign] : null;
                            const h9_planets = (h9_info?.planets || []).map(p => typeof p === 'object' ? (p.name || p.planet) : p);

                            const birthNakshatra = worksheetData?.panchang?.nakshatra?.nakshatra_name || worksheetData?.basic_details?.nakshatra || worksheetData?.kundli_details?.nakshatra;

                            return (
                                <div style={{
                                    marginTop: '60px',
                                    background: theme.cardBg,
                                    padding: '40px',
                                    borderRadius: '35px',
                                    border: '1px solid #fecdd3',
                                    boxShadow: '0 10px 30px rgba(136, 19, 55, 0.05)'
                                }}>
                                    <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                                        <span style={{ fontSize: '16px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '3px', color: '#080203ff' }}>
                                            📜 Parashari & Jaimini Sastra Principles
                                        </span>
                                        <h3 style={{ fontSize: '28px', fontWeight: 900, color: '#881337', marginTop: '8px' }}>
                                            🏆 Classical Priority Hierarchy for Selecting Field of Study
                                        </h3>
                                        <p style={{ fontSize: '20px', color: 'rgba(0, 0, 0, 1)', fontStyle: 'italic', marginTop: '6px' }}>
                                            How to evaluate your educational factors in order of astrological importance
                                        </p>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
                                        {/* Rank #1 */}
                                        <div style={{ background: '#fff1f2', padding: '24px', borderRadius: '24px', borderLeft: '5px solid #e11d48', border: '1px solid #fecdd3', borderLeftWidth: '5px' }}>
                                            <div style={{ fontSize: '18px', fontWeight: 900, color: '#be123c', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '8px' }}>
                                                1st Priority (Rank #1)
                                            </div>
                                            <h4 style={{ fontSize: '22px', fontWeight: 900, color: '#881337', marginBottom: '8px' }}>
                                                🥇 5th Lord & Planets in 5th House
                                            </h4>
                                            <p style={{ fontSize: '20px', color: '#1e293b', lineHeight: '1.6', marginBottom: '12px' }}>
                                                <b>Core Stream & Intellect:</b> Governs your primary mental capacity, learning style, and undergraduate stream (STEM, Law, Commerce, Arts).
                                            </p>

                                            <div style={{ padding: '12px 16px', background: 'rgba(255,255,255,0.85)', borderRadius: '16px', border: '1px solid #fecdd3' }}>
                                                <p style={{ margin: '0 0 6px 0', fontSize: '19px', fontWeight: 900, color: '#be123c' }}>
                                                    👑 5th Lord: <span style={{ color: '#2563eb' }}>{h5_lord || 'Not Calculated'}</span> {h5_sign ? `(${h5_sign})` : ''}
                                                </p>
                                                <p style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: '#047857' }}>
                                                    🪐 Planets in 5th: <span style={{ color: '#1e293b' }}>{h5_planets.length > 0 ? h5_planets.join(', ') : 'None'}</span>
                                                </p>
                                            </div>
                                        </div>

                                        {/* Rank #2 */}
                                        <div style={{ background: '#f0f9ff', padding: '24px', borderRadius: '24px', borderLeft: '5px solid #0284c7', border: '1px solid #bae6fd', borderLeftWidth: '5px' }}>
                                            <div style={{ fontSize: '18px', fontWeight: 900, color: '#0369a1', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '8px' }}>
                                                2nd Priority (Rank #2)
                                            </div>
                                            <h4 style={{ fontSize: '22px', fontWeight: 900, color: '#0c4a6e', marginBottom: '8px' }}>
                                                🥈 Birth Nakshatra Analysis
                                            </h4>
                                            <p style={{ fontSize: '20px', color: '#1e293b', lineHeight: '1.6', marginBottom: '12px' }}>
                                                <b>Inborn Talent & Work Style:</b> Reveals your subconscious mind, natural dexterity, craftsmanship, and hands-on specialization skills.
                                            </p>

                                            <div style={{ padding: '12px 16px', background: 'rgba(255,255,255,0.85)', borderRadius: '16px', border: '1px solid #bae6fd' }}>
                                                <p style={{ margin: 0, fontSize: '19px', fontWeight: 900, color: '#0369a1' }}>
                                                    🌟 Birth Nakshatra: <span style={{ color: '#7c3aed' }}>{birthNakshatra || 'Moon Nakshatra'}</span>
                                                </p>
                                            </div>
                                        </div>

                                        {/* Rank #3 */}
                                        <div style={{ background: '#f0fdf4', padding: '24px', borderRadius: '24px', borderLeft: '5px solid #16a34a', border: '1px solid #bbf7d0', borderLeftWidth: '5px' }}>
                                            <div style={{ fontSize: '18px', fontWeight: 900, color: '#15803d', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '8px' }}>
                                                3rd Priority (Rank #3)
                                            </div>
                                            <h4 style={{ fontSize: '22px', fontWeight: 900, color: '#14532d', marginBottom: '8px' }}>
                                                🥉 Planet Acting as 5th Lord
                                            </h4>
                                            <p style={{ fontSize: '20px', color: '#1e293b', lineHeight: '1.6', marginBottom: '12px' }}>
                                                <b>Intellectual Temperament:</b> Determines your competitive disposition (e.g., Jupiter $\rightarrow$ Wisdom/Finance; Mars $\rightarrow$ Technical/Engineering).
                                            </p>

                                            <div style={{ padding: '12px 16px', background: 'rgba(255,255,255,0.85)', borderRadius: '16px', border: '1px solid #bbf7d0' }}>
                                                <p style={{ margin: 0, fontSize: '19px', fontWeight: 900, color: '#15803d' }}>
                                                    🧠 Planet Acting as 5th Lord: <span style={{ color: '#d97706' }}>{h5_lord || 'Not Calculated'}</span>
                                                </p>
                                            </div>
                                        </div>

                                        {/* Rank #4 */}
                                        <div style={{ background: '#faf5ff', padding: '24px', borderRadius: '24px', borderLeft: '5px solid #9333ea', border: '1px solid #e9d5ff', borderLeftWidth: '5px' }}>
                                            <div style={{ fontSize: '18px', fontWeight: 900, color: '#7e22ce', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '8px' }}>
                                                4th Priority (Rank #4)
                                            </div>
                                            <h4 style={{ fontSize: '22px', fontWeight: 900, color: '#581c87', marginBottom: '8px' }}>
                                                🏅 9th Lord & Planets in 9th House
                                            </h4>
                                            <p style={{ fontSize: '20px', color: '#1e293b', lineHeight: '1.6', marginBottom: '12px' }}>
                                                <b>Higher Degrees & Doctorate:</b> Governs Master's degrees, Ph.D. specialization, university reputation, and foreign university studies.
                                            </p>

                                            <div style={{ padding: '12px 16px', background: 'rgba(255,255,255,0.85)', borderRadius: '16px', border: '1px solid #e9d5ff' }}>
                                                <p style={{ margin: '0 0 6px 0', fontSize: '19px', fontWeight: 900, color: '#7e22ce' }}>
                                                    🏛️ 9th Lord: <span style={{ color: '#2563eb' }}>{h9_lord || 'Not Calculated'}</span> {h9_sign ? `(${h9_sign})` : ''}
                                                </p>
                                                <p style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: '#047857' }}>
                                                    🪐 Planets in 9th: <span style={{ color: '#1e293b' }}>{h9_planets.length > 0 ? h9_planets.join(', ') : 'None'}</span>
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })()}
                    </section>
                )}

                {/* Government Job Activation (Vimshottari Dasha Timing) Section */}
                {govtJobActivationData && (
                    <section style={{ marginBottom: '80px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '40px' }}>
                            <div style={{ height: '2px', flex: 1, background: 'linear-gradient(to right, transparent, rgba(225, 29, 72, 0.3))' }}></div>
                            <h2 style={{ fontSize: '32px', color: 'rgba(7, 17, 156, 1)', fontWeight: 900, fontStyle: 'italic', margin: 0 }}>🏛️ Government Job Activation (Vimshottari Dasha Timing)</h2>
                            <div style={{ height: '2px', flex: 1, background: 'linear-gradient(to left, transparent, rgba(225, 29, 72, 0.3))' }}></div>
                        </div>

                        {/* Goverment Lords & Career Domains Summary Badges */}
                        {govtJobActivationData.govt_lords && govtJobActivationData.govt_lords.length > 0 && (
                            <div style={{ marginBottom: '40px' }}>
                                <p style={{ color: 'rgba(0, 0, 0, 1)', fontSize: '18px', textTransform: 'uppercase', letterSpacing: '2px', fontWeight: 800, marginBottom: '20px', textAlign: 'center' }}>
                                    👑 Government Service Karakas & Career Domain Mapping
                                </p>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
                                    {govtJobActivationData.govt_lords.slice(0, 6).map((gl, i) => (
                                        <div key={i} style={{
                                            background: theme.cardBg,
                                            border: `1px solid ${theme.borderColor}`,
                                            padding: '20px 24px',
                                            borderRadius: '24px',
                                            boxShadow: '0 8px 20px rgba(136, 19, 55, 0.05)'
                                        }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                                                <span style={{ fontSize: '22px', fontWeight: 900, color: 'rgba(6, 25, 107, 1)' }}>
                                                    👑 {gl.title}
                                                </span>
                                                <span style={{ fontSize: '16px', fontWeight: 900, padding: '4px 12px', borderRadius: '100px', background: '#ffe4e6', color: '#be123c' }}>
                                                    Score: {gl.score}
                                                </span>
                                            </div>
                                            <p style={{ fontSize: '20px', fontWeight: 800, color: 'rgba(41, 99, 3, 1)', marginBottom: '8px', lineHeight: '1.4' }}>
                                                🏢 {gl.domains}
                                            </p>
                                            <p style={{ fontSize: '20px', color: 'rgba(10, 11, 12, 1)', margin: 0, fontStyle: 'italic', lineHeight: '1.5' }}>
                                                {gl.description}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Government Job Activation Timeline */}

                        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                            <p style={{ color: 'rgba(5, 7, 133, 1)', fontSize: '22px', textTransform: 'uppercase', letterSpacing: '2px', fontWeight: 900, margin: 0 }}>
                                📅 Active & Peak Government Selection Years
                            </p>
                            <span style={{ fontSize: '16px', fontWeight: 800, padding: '4px 16px', borderRadius: '100px', background: '#e0f2fe', color: '#0369a1', display: 'inline-block', marginTop: '8px' }}>
                                🎯 Filtered: {govtJobActivationData.age_filter_summary || 'Current Age to Age 55'}
                            </span>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '20px' }}>
                            {(govtJobActivationData.timeline && govtJobActivationData.timeline.length > 0) ? (
                                govtJobActivationData.timeline.slice(0, 15).map((period, idx) => (
                                    <div key={idx} style={{
                                        background: theme.cardBg,
                                        padding: '24px 30px',
                                        borderRadius: '30px',
                                        borderLeft: `6px solid #e11d48`,
                                        borderTop: `1px solid ${theme.borderColor}`,
                                        borderRight: `1px solid ${theme.borderColor}`,
                                        borderBottom: `1px solid ${theme.borderColor}`,
                                        boxShadow: '0 10px 25px rgba(136, 19, 55, 0.05)'
                                    }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                                            <span style={{ fontSize: '20px', fontWeight: 900, color: 'hsla(0, 0%, 0%, 1.00)' }}>
                                                {period.mahadasha} (MD) - {period.antardasha} (AD)
                                            </span>
                                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                                {period.age_at_start && (
                                                    <span style={{ fontSize: '13px', color: '#0369a1', fontWeight: 800, padding: '3px 10px', borderRadius: '100px', background: '#e0f2fe' }}>
                                                        Age ~{period.age_at_start} yrs
                                                    </span>
                                                )}
                                                <span style={{
                                                    fontSize: '14px',
                                                    color: period.badge_color || '#be123c',
                                                    fontWeight: 900,
                                                    padding: '4px 12px',
                                                    borderRadius: '100px',
                                                    background: '#ffe4e6'
                                                }}>
                                                    {period.intensity}
                                                </span>
                                            </div>
                                        </div>
                                        <p style={{ fontSize: '20px', fontWeight: 800, color: 'hsla(96, 48%, 38%, 1.00)', marginBottom: '10px' }}>
                                            🎯 Recommended Posts: {period.suggested_careers}
                                        </p>
                                        <p style={{ fontSize: '18px', color: 'rgba(7, 8, 8, 1)', marginBottom: '15px', lineHeight: '1.6', fontStyle: 'italic' }}>
                                            {period.description}
                                        </p>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '10px', borderTop: `1px solid ${theme.borderColor}` }}>
                                            <span style={{ fontSize: '18px', fontWeight: 800, color: 'rgba(0, 0, 0, 1)' }}>
                                                📅 {period.start_date} to {period.end_date}
                                            </span>
                                            <span style={{ fontSize: '18px', color: '#000000ff', fontWeight: 900 }}>
                                                Score: {period.score}
                                            </span>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '30px', background: 'rgba(255,255,255,0.7)', borderRadius: '20px' }}>
                                    <p style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: '#64748b' }}>
                                        ℹ️ Calculating active selection periods... Please refresh or verify birth chart details.
                                    </p>
                                </div>
                            )}
                        </div>
                    </section>
                )}

                {/* General Insights */}
                <section>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '40px' }}>
                        <div style={{ height: '2px', flex: 1, background: `linear-gradient(to right, transparent, ${theme.borderColor})` }}></div>
                        <h2 style={{ fontSize: '32px', color: 'rgba(8, 29, 100, 1)', fontWeight: 900, fontStyle: 'italic', margin: 0 }}>Vedic Wisdom</h2>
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
                                    <span style={{ fontSize: '24px' }}>{item.icon || '✨'}</span>
                                </div>
                                <h3 style={{ fontSize: '24px', fontWeight: 900, color: 'rgba(33, 145, 5, 1)', marginBottom: '15px' }}>{item.title}</h3>
                                <p style={{ fontSize: '22px', color: '#000000ff', lineHeight: '1.7', fontStyle: 'italic' }}>{item.content}</p>
                            </div>
                        ))}
                    </div>
                </section>
            </div>

            {/* Footer */}
            <div style={{ textAlign: 'center', marginTop: '100px' }}>
                <p style={{ color: '#881337', fontSize: '24px', fontWeight: 900, fontStyle: 'italic', marginBottom: '15px' }}>Vidya Param Balam</p>
                <p style={{ color: 'rgba(114, 45, 6, 1)', fontSize: '30px', maxWidth: '600px', margin: '0 auto 40px', lineHeight: '1.6' }}>"Knowledge is the ultimate strength. Use these sacred insights as a complement to your earthly dedication."</p>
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
