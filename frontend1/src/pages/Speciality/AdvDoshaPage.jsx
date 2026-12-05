import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, PhoneCall, ArrowUpRight, Sparkles, RefreshCw, Loader2 } from 'lucide-react';
import Navigation from '../../components/Navigation';
import { useAuth } from '../../context/AuthContext';
import { PYTHON_ASTRO_URL } from '../../services/api';

const LIVE_ADVDOSHA_ASTROLOGERS = [
    {
        name: 'Pt. Ravi Jhangra',
        specialization: 'Dosha Cancellation & Exception Rules',
        rating: 4.9,
        pricing: 25,
        image: '/images/astrologers/ravi-jhangra.jpg'
    },
    {
        name: 'Acharya Kavita Sharma',
        specialization: 'Bhanga Yogas & Planetary Balancing',
        rating: 4.8,
        pricing: 30,
        image: '/images/astrologers/kavita-sharma.jpg'
    },
    {
        name: 'Dr. Ramesh Shastri',
        specialization: 'Parashari Dosha & Shanti Remedies',
        rating: 4.9,
        pricing: 35,
        image: '/images/astrologers/ramesh-shastri.jpg'
    }
];

const NAKSHATRAS = [
    'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra',
    'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni',
    'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
    'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta',
    'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'
];

export default function AdvDoshaPage() {
    const location = useLocation();
    const { user } = useAuth();
    const routeBirthData = location.state?.birthData || null;

    const [doshaData, setDoshaData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [userData, setUserData] = useState(null);
    const [isLightMode, setIsLightMode] = useState(true);
    const [astroIndex, setAstroIndex] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setAstroIndex((prev) => (prev + 1) % LIVE_ADVDOSHA_ASTROLOGERS.length);
        }, 5000);
        return () => clearInterval(timer);
    }, []);

    const fetchDoshaData = async () => {
        setLoading(true);
        setError(null);
        try {
            const params = new URLSearchParams(window.location.search);
            const savedRaw = localStorage.getItem('worksheetData');
            let localData = savedRaw ? (() => { try { return JSON.parse(savedRaw); } catch { return null; } })() : null;
            const bdLocal = localData?.basic_details || {};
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
            setUserData(uData);

            // Auto-fetch full report data if planet_positions is missing
            if ((!localData || !localData.planet_positions) && uData.date) {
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
                            localData = await r.json();
                            try { localStorage.setItem('worksheetData', JSON.stringify(localData)); } catch {}
                            break;
                        }
                    } catch {
                        // try next
                    }
                }
            }

            if (!localData || !localData.planet_positions) {
                throw new Error('No natal chart data found. Please generate a chart from Kundali Hub first.');
            }

            const moonPos = localData.planet_positions.find((p) => p.planet === 'Moon' || p.name === 'Moon');
            if (!moonPos) {
                throw new Error('Moon position not found in chart data.');
            }

            const moon_degree = moonPos.degree ?? moonPos.sidereal_longitude ?? moonPos.longitude ?? 0;
            const moon_sign = Math.floor(moon_degree / 30) + 1;
            const total_minutes = moon_degree * 60;
            const nak_index = Math.floor(total_minutes / 800) % 27;
            const nakshatra = NAKSHATRAS[nak_index];
            const minutes_in_nak = total_minutes % 800;
            const pada = Math.floor(minutes_in_nak / 200) + 1;

            let karana = 'Unknown';
            if (localData.panchang?.karana?.karana_name) {
                karana = localData.panchang.karana.karana_name;
            }

            const doshaEndpoints = [
                `${PYTHON_ASTRO_URL}/api/panchang-doshas`,
                'https://pinak-bdvt.onrender.com/api/panchang-doshas'
            ];

            let result = null;
            for (const url of doshaEndpoints) {
                try {
                    const res = await fetch(url, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ moon_sign, karana, nakshatra, pada })
                    });
                    if (res.ok) {
                        result = await res.json();
                        break;
                    }
                } catch {
                    // try next
                }
            }

            if (!result) {
                throw new Error('Failed to load Advanced Dosha data from backend.');
            }

            setDoshaData(result);
        } catch (err) {
            console.error('Error fetching Dosha data:', err);
            setError(err.message || 'Failed to load Advanced Dosha data.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDoshaData();
    }, [user]);

    const currentAstro = LIVE_ADVDOSHA_ASTROLOGERS[astroIndex];

    const renderDoshaCard = (title, data, icon) => {
        if (!data) return null;
        let cardClass = isLightMode ? 'bg-white border-stone-200' : 'bg-slate-900 border-slate-700';
        let titleColor = isLightMode ? 'text-stone-800' : 'text-slate-200';
        let statusBadge = null;

        if (data.status === 'Clear') {
            cardClass = isLightMode ? 'bg-white border-emerald-200' : 'bg-emerald-950/30 border-emerald-900';
            titleColor = isLightMode ? 'text-emerald-800' : 'text-emerald-400';
            statusBadge = (
                <span className="px-3 py-1 bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300 rounded-full text-xs font-black border border-emerald-300 dark:border-emerald-700">
                    CLEAR
                </span>
            );
        } else if (data.status === 'Cancelled') {
            cardClass = isLightMode ? 'bg-white border-blue-200' : 'bg-blue-950/30 border-blue-900';
            titleColor = isLightMode ? 'text-blue-800' : 'text-blue-400';
            statusBadge = (
                <span className="px-3 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300 rounded-full text-xs font-black border border-blue-300 dark:border-blue-700">
                    BHANGA (CANCELLED)
                </span>
            );
        } else if (data.status === 'Active') {
            cardClass = isLightMode ? 'bg-white border-rose-200' : 'bg-red-950/30 border-red-900';
            titleColor = isLightMode ? 'text-rose-800' : 'text-red-400';
            statusBadge = (
                <span className="px-3 py-1 bg-rose-100 text-rose-800 dark:bg-red-900/50 dark:text-red-300 rounded-full text-xs font-black border border-rose-300 dark:border-red-700">
                    ACTIVE DOSHA
                </span>
            );
        }

        return (
            <div className={`p-6 rounded-3xl border shadow-sm ${cardClass} flex flex-col`}>
                <div className={`flex justify-between items-start gap-2 mb-4 pb-4 border-b ${isLightMode ? 'border-stone-200' : 'border-white/10'}`}>
                    <h2 className={`text-xl font-serif font-black flex items-center gap-2.5 ${titleColor}`}>
                        <span className="text-2xl">{icon}</span> {title}
                    </h2>
                    {statusBadge}
                </div>

                <div className="flex-1 flex flex-col gap-4">
                    <p className={`text-sm sm:text-base leading-relaxed ${isLightMode ? 'text-stone-700' : 'text-slate-300'}`}>
                        {data.description}
                    </p>

                    {data.bhanga_reason && (
                        <div className={`p-4 rounded-2xl border ${
                            data.status === 'Cancelled'
                                ? isLightMode ? 'bg-blue-50 border-blue-200 text-blue-900' : 'bg-blue-900/20 border-blue-800 text-blue-200'
                                : isLightMode ? 'bg-rose-50 border-rose-200 text-rose-900' : 'bg-red-900/20 border-red-800 text-red-200'
                        }`}>
                            <p className="font-black mb-1 uppercase tracking-wider text-xs opacity-80">
                                {data.status === 'Cancelled' ? 'Exception (Bhanga) Triggered' : 'Severity Note'}
                            </p>
                            <p className="text-sm leading-relaxed">{data.bhanga_reason}</p>
                        </div>
                    )}

                    {data.remedies && data.remedies.length > 0 && (
                        <div className={`p-4 rounded-2xl border mt-auto ${isLightMode ? 'bg-stone-50 border-stone-200' : 'bg-slate-950/60 border-slate-700'}`}>
                            <p className={`font-black mb-2 uppercase tracking-wider text-xs ${isLightMode ? 'text-stone-500' : 'text-slate-400'}`}>
                                Recommendations
                            </p>
                            <ul className="space-y-1.5 list-disc pl-4">
                                {data.remedies.map((rem, idx) => (
                                    <li key={idx} className={`text-sm leading-relaxed ${isLightMode ? 'text-stone-700' : 'text-slate-300'}`}>
                                        {rem}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            </div>
        );
    };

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
                            <span className="text-amber-300 font-semibold">Advance Dosha &amp; Exception</span>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={fetchDoshaData}
                                disabled={loading}
                                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-[11px] font-bold text-white transition cursor-pointer disabled:opacity-50"
                            >
                                <RefreshCw className={`w-3 h-3 text-amber-300 ${loading ? 'animate-spin' : ''}`} />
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
                                <Sparkles className="w-3 h-3 text-amber-300" />
                                <span>Panchaka, Bhadra &amp; Gandamoola Bhanga</span>
                            </div>
                            <h1 className="text-xl sm:text-2xl font-serif font-black tracking-tight text-white leading-snug">
                                🧿 Advanced Doshas &amp; Exceptions
                            </h1>
                            {userData?.name && (
                                <p className="text-[11px] sm:text-xs text-purple-100/85">
                                    Panchang Doshas &amp; Bhanga cancellations for <strong className="text-amber-200">{userData.name}</strong>{userData.date ? ` (${userData.date})` : ''}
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

            {/* Main Content */}
            <main className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-8">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-4">
                        <Loader2 className="w-12 h-12 animate-spin text-purple-600" />
                        <p className="text-lg font-serif font-black italic text-purple-800 dark:text-purple-300">
                            Analyzing Panchang Doshas &amp; Exceptions...
                        </p>
                    </div>
                ) : error ? (
                    <div className="bg-rose-50 border border-rose-200 p-8 rounded-3xl max-w-lg mx-auto text-center space-y-3">
                        <h2 className="text-xl font-serif font-black text-rose-800">Dosha Analysis Error</h2>
                        <p className="text-sm text-rose-700">{error}</p>
                        <button
                            type="button"
                            onClick={fetchDoshaData}
                            className="px-6 py-2 rounded-full bg-rose-700 text-white text-xs font-black uppercase tracking-wider cursor-pointer"
                        >
                            Retry
                        </button>
                    </div>
                ) : doshaData && (
                    <div className="space-y-6">
                        <p className={`text-sm sm:text-base ${isLightMode ? 'text-stone-600' : 'text-slate-300'}`}>
                            Deep Panchang analysis tracking <strong>Panchaka</strong>, <strong>Bhadra (Vishti)</strong>, <strong>Gandamoola</strong>, and their specific astrological cancellations (Bhanga).
                        </p>
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {renderDoshaCard('Panchaka', doshaData.panchaka, '⭐')}
                            {renderDoshaCard('Bhadra (Vishti)', doshaData.bhadra, '🦂')}
                            {renderDoshaCard('Gandamoola', doshaData.gandamoola, '🌀')}
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
