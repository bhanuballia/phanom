import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Compass, ChevronRight, PhoneCall, ArrowUpRight, RefreshCw } from 'lucide-react';
import Navigation from '../../components/Navigation';
import { useAuth } from '../../context/AuthContext';
import { PYTHON_ASTRO_URL } from '../../services/api';
import AscendantAnalysis from '../../components/AscendantAnalysis';

const LIVE_ASCENDANT_ASTROLOGERS = [
    {
        name: 'Pt. Ravi Jhangra',
        specialization: 'Lagna Lord, Rising Sign & Life Path',
        rating: 4.9,
        pricing: 25,
        image: '/images/astrologers/ravi-jhangra.jpg'
    },
    {
        name: 'Acharya Kavita Sharma',
        specialization: 'Ascendant Traits, Vitality & Persona',
        rating: 4.8,
        pricing: 30,
        image: '/images/astrologers/kavita-sharma.jpg'
    },
    {
        name: 'Dr. Ramesh Shastri',
        specialization: 'Lagna Shadbala & Lucky Gemstones',
        rating: 4.9,
        pricing: 35,
        image: '/images/astrologers/ramesh-shastri.jpg'
    }
];

export default function AscendentPage() {
    const location = useLocation();
    const { user } = useAuth();
    const routeBirthData = location.state?.birthData || null;

    const [worksheetData, setWorksheetData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [userData, setUserData] = useState(null);
    const [astroIndex, setAstroIndex] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setAstroIndex((prev) => (prev + 1) % LIVE_ASCENDANT_ASTROLOGERS.length);
        }, 5000);
        return () => clearInterval(timer);
    }, []);

    const loadData = async () => {
        setLoading(true);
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

            if ((!parsed || !parsed.charts?.houses) && uData.date) {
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

            setWorksheetData(parsed);
            setUserData(uData);
        } catch (err) {
            console.error('Ascendant load error:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, [user]);

    const currentAstro = LIVE_ASCENDANT_ASTROLOGERS[astroIndex];

    return (
        <div className="min-h-screen bg-[#faf8f5] text-stone-900 flex flex-col font-sans">
            <Navigation />

            {/* Royal Hero Header */}
            <section className="mt-[68px] sm:mt-[76px] bg-gradient-to-b from-[#160d26] via-[#1f1035] to-[#12071f] text-white py-3.5 sm:py-4 px-4 sm:px-6 relative overflow-hidden border-b border-purple-900/40">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-500/15 via-purple-900/20 to-transparent pointer-events-none" />

                <div className="max-w-6xl mx-auto relative z-10 space-y-1">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-purple-200/80">
                        <div className="flex items-center gap-2">
                            <Link to="/kundali-hub" className="hover:text-white transition">Kundali Hub</Link>
                            <ChevronRight className="w-3 h-3 text-stone-500" />
                            <span className="text-amber-300 font-semibold">Ascendant Analysis</span>
                        </div>

                        <button
                            type="button"
                            onClick={loadData}
                            disabled={loading}
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-[11px] font-bold text-white transition cursor-pointer disabled:opacity-50"
                        >
                            <RefreshCw className={`w-3 h-3 text-amber-300 ${loading ? 'animate-spin' : ''}`} />
                            <span>Refresh</span>
                        </button>
                    </div>

                    <div className="flex flex-col lg:flex-row lg:items-stretch justify-between gap-3">
                        <div className="space-y-0.5 flex-1 max-w-md flex flex-col justify-center">
                            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-200 border border-amber-400/30 text-[10px] font-bold uppercase tracking-wider w-fit">
                                <Compass className="w-3 h-3 text-amber-300" />
                                <span>Lagna Traits &bull; Vitality &amp; Physical Persona</span>
                            </div>
                            <h1 className="text-xl sm:text-2xl font-serif font-black tracking-tight text-white leading-snug">
                                🌅 Ascendant Analysis Oracle
                            </h1>
                            {userData?.name && (
                                <p className="text-[11px] sm:text-xs text-purple-100/85">
                                    Rising sign, Lagna Lord &amp; BPHS diagnostics for <strong className="text-amber-200">{userData.name}</strong>{userData.date ? ` (${userData.date})` : ''}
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

            {/* Full Ascendant Analysis Component */}
            <main className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-8 space-y-6">
                {!loading && worksheetData?.charts?.houses?.[1] && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="bg-white rounded-2xl border border-stone-200/90 p-4 shadow-sm flex items-center justify-between">
                            <div>
                                <p className="text-[11px] font-black uppercase tracking-widest text-stone-500">Rising Sign (Lagna)</p>
                                <p className="text-xl font-serif font-black text-[#1f1035] mt-0.5">
                                    {worksheetData.charts.houses[1].sign_name || 'Aries'}
                                </p>
                            </div>
                            <span className="text-2xl">🌅</span>
                        </div>
                        <div className="bg-white rounded-2xl border border-stone-200/90 p-4 shadow-sm flex items-center justify-between">
                            <div>
                                <p className="text-[11px] font-black uppercase tracking-widest text-stone-500">1st House Planets</p>
                                <p className="text-sm font-bold text-amber-800 mt-1">
                                    {(worksheetData.charts.houses[1].planets || [])
                                        .map((p) => (typeof p === 'object' ? p.name : p))
                                        .filter((p) => p !== 'Ascendant' && p !== 'L')
                                        .join(', ') || 'Unoccupied (Pure Sign Energy)'}
                                </p>
                            </div>
                            <span className="text-2xl">🪐</span>
                        </div>
                        <div className="bg-white rounded-2xl border border-stone-200/90 p-4 shadow-sm flex items-center justify-between">
                            <div>
                                <p className="text-[11px] font-black uppercase tracking-widest text-stone-500">Analysis System</p>
                                <p className="text-sm font-bold text-emerald-800 mt-1">
                                    BPHS Classical &amp; Bhava Lords
                                </p>
                            </div>
                            <span className="text-2xl">📜</span>
                        </div>
                    </div>
                )}

                <div className="bg-white rounded-3xl border border-stone-200/90 shadow-sm p-5 sm:p-8">
                    {loading ? (
                        <div className="py-16 text-center">
                            <div className="text-5xl mb-4 animate-pulse">🌅</div>
                            <p className="text-lg font-serif font-black italic text-[#1f1035]">
                                Calculating Ascendant &amp; BPHS Lagna Analysis...
                            </p>
                        </div>
                    ) : (
                        <AscendantAnalysis reportData={worksheetData} />
                    )}
                </div>
            </main>
        </div>
    );
}
