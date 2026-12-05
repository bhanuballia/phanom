import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShieldAlert, ChevronRight, PhoneCall, ArrowUpRight, RefreshCw, Printer } from 'lucide-react';
import Navigation from '../../components/Navigation';
import { useAuth } from '../../context/AuthContext';
import { PYTHON_ASTRO_URL } from '../../services/api';

const LIVE_MANGLIK_ASTROLOGERS = [
    {
        name: 'Pt. Ravi Jhangra',
        specialization: 'Manglik Dosha & Cancellation Rules',
        rating: 4.9,
        pricing: 25,
        image: '/images/astrologers/ravi-jhangra.jpg'
    },
    {
        name: 'Acharya Kavita Sharma',
        specialization: 'Mars Affliction & Vivaha Compatibility',
        rating: 4.8,
        pricing: 30,
        image: '/images/astrologers/kavita-sharma.jpg'
    },
    {
        name: 'Dr. Ramesh Shastri',
        specialization: 'Kuja Dosha Remedies & Shanti Puja',
        rating: 4.9,
        pricing: 35,
        image: '/images/astrologers/ramesh-shastri.jpg'
    }
];

export default function ManglikDoshaPage() {
    const location = useLocation();
    const { user } = useAuth();
    const routeBirthData = location.state?.birthData || null;

    const [info, setInfo] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [userData, setUserData] = useState(null);
    const [isLightMode, setIsLightMode] = useState(true);
    const [astroIndex, setAstroIndex] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setAstroIndex((prev) => (prev + 1) % LIVE_MANGLIK_ASTROLOGERS.length);
        }, 5000);
        return () => clearInterval(timer);
    }, []);

    const loadData = async () => {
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

            // Auto-fetch full report data if manglik data is missing
            if ((!parsed || !parsed.life_oracle?.manglik) && uData.date) {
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

            if (parsed?.life_oracle?.manglik) {
                setInfo(parsed.life_oracle.manglik);
            } else {
                setInfo(null);
            }
            setUserData(uData);
        } catch (err) {
            console.error('Manglik Dosha fetch error:', err);
            setError(`Connection Error: ${err.message || 'Unknown Error'}`);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, [user]);

    const currentAstro = LIVE_MANGLIK_ASTROLOGERS[astroIndex];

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
                            <span className="text-amber-300 font-semibold">Manglik Dosha Analysis</span>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={loadData}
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
                                <ShieldAlert className="w-3 h-3 text-amber-300" />
                                <span>Kuja Dosha &bull; Mars Affliction &amp; Marriage Match</span>
                            </div>
                            <h1 className="text-xl sm:text-2xl font-serif font-black tracking-tight text-white leading-snug">
                                🔴 Manglik Dosha Oracle
                            </h1>
                            {userData?.name && (
                                <p className="text-[11px] sm:text-xs text-purple-100/85">
                                    Mars placement &amp; cancellation diagnostics for <strong className="text-amber-200">{userData.name}</strong>{userData.date ? ` (${userData.date})` : ''}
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
            <main className="max-w-5xl mx-auto w-full px-4 sm:px-6 py-8 space-y-6">
                {error && (
                    <div className="bg-rose-50 border border-rose-200 p-6 rounded-3xl text-center">
                        <h3 className="text-lg font-serif font-black text-rose-700 italic mb-1">Connection Error</h3>
                        <p className="text-sm text-stone-600">{error}</p>
                    </div>
                )}

                {loading ? (
                    <div className={`p-12 rounded-3xl border text-center ${isLightMode ? 'bg-white border-stone-200' : 'bg-slate-900 border-slate-800'}`}>
                        <div className="text-5xl mb-4 animate-pulse">🔴</div>
                        <p className="text-lg font-serif font-black italic text-rose-700">Evaluating Mars Alignment &amp; Kuja Dosha...</p>
                    </div>
                ) : !info ? (
                    <div className={`p-10 rounded-3xl border text-center space-y-4 ${isLightMode ? 'bg-white border-stone-200' : 'bg-slate-900 border-slate-800'}`}>
                        <h3 className="text-xl font-serif font-black italic">Divine insights are being calculated...</h3>
                        <p className={`text-sm max-w-md mx-auto ${isLightMode ? 'text-stone-600' : 'text-slate-400'}`}>
                            This specific Manglik Dosha analysis isn&apos;t in your current worksheet yet. Generate your Kundali from Kundali Hub or click Refresh to calculate it.
                        </p>
                        <div className="flex justify-center gap-3">
                            <button
                                type="button"
                                onClick={loadData}
                                className="px-6 py-2.5 rounded-full bg-rose-700 hover:bg-rose-800 text-white text-xs font-black uppercase tracking-wider cursor-pointer transition"
                            >
                                Refresh Analysis
                            </button>
                            <Link
                                to="/kundali-hub"
                                className="px-6 py-2.5 rounded-full bg-stone-200 hover:bg-stone-300 text-stone-800 text-xs font-black uppercase tracking-wider transition"
                            >
                                Go to Kundali Hub
                            </Link>
                        </div>
                    </div>
                ) : (
                    <>
                        {/* Main Dosha Status Banner */}
                        <div
                            className={`rounded-3xl p-8 sm:p-10 text-center border-2 shadow-lg bg-gradient-to-br from-[#160d26] via-[#1f1035] to-[#0f172a] text-white ${
                                info.present ? 'border-rose-500/40' : 'border-emerald-500/40'
                            }`}
                        >
                            <p className="text-[11px] uppercase font-black tracking-[4px] text-purple-200/80 mb-3">
                                Planetary Alignment Status
                            </p>
                            <h2 className="text-3xl sm:text-4xl font-serif font-black text-white mb-4">
                                Manglik Dosha
                            </h2>
                            <div className="inline-flex items-center justify-center gap-3 px-6 py-2.5 rounded-full bg-white/10 border border-white/15">
                                <span className="text-2xl">{info.present ? '⚠️' : '✅'}</span>
                                <span className={`text-lg sm:text-xl font-black uppercase tracking-wider ${info.present ? 'text-rose-400' : 'text-emerald-400'}`}>
                                    {info.present ? 'Dosha Detected' : 'No Dosha Present'}
                                </span>
                            </div>
                        </div>

                        {/* Details & Responsible Planet */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className={`rounded-3xl p-7 border shadow-sm ${isLightMode ? 'bg-white border-stone-200' : 'bg-slate-900 border-slate-800'}`}>
                                <p className={`text-[11px] font-black uppercase tracking-[2px] mb-3 ${isLightMode ? 'text-stone-500' : 'text-slate-400'}`}>
                                    Responsible Energy
                                </p>
                                <p className="text-2xl font-serif font-black text-amber-600 dark:text-amber-400">
                                    Mars (Mangal)
                                </p>
                                <p className={`text-xs mt-2 leading-relaxed ${isLightMode ? 'text-stone-500' : 'text-slate-400'}`}>
                                    Evaluated across 1st, 2nd, 4th, 7th, 8th, and 12th houses from Lagna, Moon, and Venus.
                                </p>
                            </div>

                            <div className={`rounded-3xl p-7 border shadow-sm ${isLightMode ? 'bg-white border-stone-200' : 'bg-slate-900 border-slate-800'}`}>
                                <p className={`text-[11px] font-black uppercase tracking-[2px] mb-3 ${isLightMode ? 'text-stone-500' : 'text-slate-400'}`}>
                                    Diagnostic Summary
                                </p>
                                <p className={`text-base sm:text-lg italic leading-relaxed ${isLightMode ? 'text-rose-900' : 'text-slate-200'}`}>
                                    {info.summary || (info.present ? 'This alignment requires conscious balancing.' : 'Your chart is free from this affliction.')}
                                </p>
                                {info.present && (info.severity || info.type) && (
                                    <p className="text-sm font-black text-rose-600 mt-3">
                                        Intensity / Type: {info.severity} {info.type || ''}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Prescribed Remedies (if present) */}
                        {info.present && info.remedies && info.remedies.length > 0 && (
                            <div className={`rounded-3xl p-7 sm:p-8 border ${isLightMode ? 'bg-rose-50/80 border-rose-200' : 'bg-rose-950/20 border-rose-500/20'}`}>
                                <div className="flex items-center gap-3 mb-5">
                                    <span className="text-2xl">🌿</span>
                                    <p className="text-xs font-black uppercase tracking-[4px] text-rose-600">
                                        Prescribed Remedies
                                    </p>
                                </div>
                                <ul className="grid gap-3.5">
                                    {info.remedies.map((rem, idx) => (
                                        <li key={idx} className={`flex gap-3 items-start text-sm sm:text-base leading-relaxed ${isLightMode ? 'text-rose-950' : 'text-slate-200'}`}>
                                            <span className="text-rose-500 font-bold mt-0.5">✦</span>
                                            <span className="italic">{rem}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* Action Bar */}
                        <div className={`flex flex-wrap items-center justify-between gap-4 pt-4 border-t ${isLightMode ? 'border-stone-200' : 'border-slate-800'}`}>
                            <div className="flex items-center gap-3 text-[11px] font-black uppercase tracking-widest text-stone-500">
                                <span>☸️ Vedic Calculation</span>
                                <span>•</span>
                                <span>Personal Blueprint v2.0</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <button
                                    type="button"
                                    onClick={() => window.print()}
                                    className={`inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-black uppercase tracking-wider border transition cursor-pointer ${
                                        isLightMode ? 'bg-white border-stone-300 text-stone-700 hover:bg-stone-100' : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                                    }`}
                                >
                                    <Printer className="w-3.5 h-3.5" />
                                    <span>Save Insight</span>
                                </button>
                                <Link
                                    to="/kundali-hub"
                                    className="px-6 py-2 rounded-full bg-rose-700 hover:bg-rose-800 text-white text-xs font-black uppercase tracking-wider transition shadow-sm"
                                >
                                    Return to Kundali Hub
                                </Link>
                            </div>
                        </div>
                    </>
                )}
            </main>
        </div>
    );
}
