import React, { useState, useEffect } from 'react';
import { API_BASE_URL, PYTHON_ASTRO_URL } from '../services/api';
import {
    Compass,
    Sparkles,
    Calendar,
    Clock,
    MapPin,
    RotateCcw,
    ChevronDown,
    ChevronUp,
    Send,
    HelpCircle,
    Info,
    CheckCircle2,
    Flame,
    Wind,
    Droplets,
    Mountain,
    Heart,
    Briefcase,
    Coins,
    Activity,
    Search,
    Baby,
    Plane,
    Scale,
    Shield,
    Star,
    X,
    Maximize2
} from 'lucide-react';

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

const CATEGORY_ICONS = {
    "Marriage / Relationship": Heart,
    "Career / Job": Briefcase,
    "Wealth / Finance": Coins,
    "Health / Disease": Activity,
    "Missing Item / Property": Search,
    "Children": Baby,
    "Travel / Education": Plane,
    "Litigation / Enemies": Scale,
    "Other": HelpCircle
};

const SIGN_INFO = {
    1: { name: "Aries", sanskrit: "Mesha", element: "Fire", symbol: "♈", lord: "Mars" },
    2: { name: "Taurus", sanskrit: "Vrishabha", element: "Earth", symbol: "♉", lord: "Venus" },
    3: { name: "Gemini", sanskrit: "Mithuna", element: "Air", symbol: "♊", lord: "Mercury" },
    4: { name: "Cancer", sanskrit: "Karka", element: "Water", symbol: "♋", lord: "Moon" },
    5: { name: "Leo", sanskrit: "Simha", element: "Fire", symbol: "♌", lord: "Sun" },
    6: { name: "Virgo", sanskrit: "Kanya", element: "Earth", symbol: "♍", lord: "Mercury" },
    7: { name: "Libra", sanskrit: "Tula", element: "Air", symbol: "♎", lord: "Venus" },
    8: { name: "Scorpio", sanskrit: "Vrishchika", element: "Water", symbol: "♏", lord: "Mars" },
    9: { name: "Sagittarius", sanskrit: "Dhanu", element: "Fire", symbol: "♐", lord: "Jupiter" },
    10: { name: "Capricorn", sanskrit: "Makara", element: "Earth", symbol: "♑", lord: "Saturn" },
    11: { name: "Aquarius", sanskrit: "Kumbha", element: "Air", symbol: "♒", lord: "Saturn" },
    12: { name: "Pisces", sanskrit: "Meena", element: "Water", symbol: "♓", lord: "Jupiter" }
};

const ELEMENT_STYLES = {
    "Fire": {
        bg: "bg-orange-50 border-orange-200 text-orange-950",
        badge: "bg-orange-600 text-white",
        icon: Flame,
        tag: "Fire (Action)",
        desc: "Aries, Leo, Sagittarius"
    },
    "Earth": {
        bg: "bg-emerald-50 border-emerald-200 text-emerald-950",
        badge: "bg-emerald-700 text-white",
        icon: Mountain,
        tag: "Earth (Wealth / Karma)",
        desc: "Taurus, Virgo, Capricorn"
    },
    "Air": {
        bg: "bg-sky-50 border-sky-200 text-sky-950",
        badge: "bg-sky-600 text-white",
        icon: Wind,
        tag: "Air (Intellect / Trade)",
        desc: "Gemini, Libra, Aquarius"
    },
    "Water": {
        bg: "bg-indigo-50 border-indigo-200 text-indigo-950",
        badge: "bg-indigo-600 text-white",
        icon: Droplets,
        tag: "Water (Emotion / Moksha)",
        desc: "Cancer, Scorpio, Pisces"
    }
};

const NORTH_HOUSE_POLYGONS = {
    1: "250,20 135,105 250,190 365,105",
    2: "20,20 250,20 135,105",
    3: "20,20 20,190 135,105",
    4: "20,190 135,105 250,190 135,275",
    5: "20,190 20,360 135,275",
    6: "20,360 250,360 135,275",
    7: "250,360 135,275 250,190 365,275",
    8: "250,360 480,360 365,275",
    9: "480,360 480,190 365,275",
    10: "480,190 365,275 250,190 365,105",
    11: "480,190 480,20 365,105",
    12: "480,20 250,20 365,105"
};

function getNadiPlanetColor(planet) {
    if (planet === "Lagna" || planet === "Ascendant") return "#dc2626";
    if (planet === "Jupiter") return "#b45309";
    if (planet === "Venus") return "#be185d";
    if (planet === "Saturn") return "#1d4ed8";
    if (planet === "Rahu" || planet === "Ketu") return "#991b1b";
    if (planet === "Sun") return "#c2410c";
    if (planet === "Moon") return "#1e293b";
    if (planet === "Mars") return "#b91c1c";
    if (planet === "Mercury") return "#15803d";
    return "#0f172a";
}

export default function NadiViewer({ data }) {
    const [currentData, setCurrentData] = useState(data);
    const [loading, setLoading] = useState(true);
    const [recalculating, setRecalculating] = useState(false);
    const [nadiResult, setNadiResult] = useState(null);
    const [error, setError] = useState(null);
    const [category, setCategory] = useState("Marriage / Relationship");
    const [question, setQuestion] = useState("");
    const [asking, setAsking] = useState(false);
    const [qaResult, setQaResult] = useState(null);
    const [qaError, setQaError] = useState(null);
    const [showEditDrawer, setShowEditDrawer] = useState(false);
    const [locationDetecting, setLocationDetecting] = useState(false);

    // Initial inputs from data or URL params
    const initialParams = new URLSearchParams(window.location.search);
    const initialDobOnly = Boolean(
        data?.is_dob_only ||
        data?.calculation_basis === "dob_only" ||
        initialParams.get("dob_only") === "true" ||
        (!data?.basic_details?.birth_time && !initialParams.get("time"))
    );

    const [isDobOnly, setIsDobOnly] = useState(initialDobOnly);
    const [userName, setUserName] = useState(
        data?.basic_details?.name || data?.meta?.name || initialParams.get("name") || ""
    );
    const [gender, setGender] = useState(
        data?.basic_details?.gender || data?.meta?.gender || initialParams.get("gender") || "Male"
    );
    const [userDob, setUserDob] = useState(
        data?.basic_details?.birth_date || data?.basic_details?.dob || data?.birth_date || initialParams.get("date") || ""
    );
    const [userTime, setUserTime] = useState(
        data?.basic_details?.birth_time || data?.birth_time || initialParams.get("time") || ""
    );
    const [userLat, setUserLat] = useState(
        data?.basic_details?.lat || (initialParams.get("lat") ? parseFloat(initialParams.get("lat")) : 28.6139)
    );
    const [userLon, setUserLon] = useState(
        data?.basic_details?.lon || (initialParams.get("lon") ? parseFloat(initialParams.get("lon")) : 77.2090)
    );
    const [userTz, setUserTz] = useState(
        data?.basic_details?.tz_offset || (initialParams.get("tz") ? parseFloat(initialParams.get("tz")) : 5.5)
    );
    const [userLocationName, setUserLocationName] = useState(
        data?.basic_details?.birth_place || data?.meta?.location || initialParams.get("loc") || ""
    );

    const categories = [
        "Marriage / Relationship",
        "Career / Job",
        "Wealth / Finance",
        "Health / Disease",
        "Missing Item / Property",
        "Children",
        "Travel / Education",
        "Litigation / Enemies",
        "Other"
    ];

    const fetchNadiReading = async (selectedGender, planetPositionsToUse = null, activeBirthDate = null) => {
        setLoading(true);
        setError(null);
        try {
            const activePlanets = planetPositionsToUse || currentData?.planet_positions || data?.planet_positions;
            if (!activePlanets || activePlanets.length === 0) {
                setError("No planetary positions available to analyze.");
                setLoading(false);
                return;
            }

            let userAge = 30;
            const dStr = activeBirthDate || userDob || currentData?.basic_details?.birth_date || data?.basic_details?.birth_date;
            if (dStr && typeof dStr === 'string' && dStr.includes('-')) {
                const y = parseInt(dStr.split('-')[0]);
                if (!isNaN(y)) userAge = Math.max(1, new Date().getFullYear() - y);
            }

            let response = null;
            const endpoints = [
                `${API_BASE_URL}/nadi/analyze`,
                `/api/nadi/analyze`,
                `${PYTHON_ASTRO_URL}/api/nadi/analyze`,
                'https://pinak-bdvt.onrender.com/api/nadi/analyze'
            ];
            for (const ep of endpoints) {
                try {
                    const res = await fetch(ep, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            planet_positions: activePlanets,
                            gender: selectedGender,
                            age: userAge
                        })
                    });
                    if (res.ok) {
                        response = res;
                        break;
                    }
                } catch {
                    // try next candidate
                }
            }

            if (!response) {
                throw new Error("Unable to connect to Nadi Analysis service");
            }
            const resultData = await response.json();
            if (response.ok) {
                setNadiResult(resultData);
            } else {
                setError(resultData.detail || "Failed to load Nadi reading.");
            }
        } catch {
            setError("Network error connecting to Nadi calculation engine.");
        }
        setLoading(false);
    };

    useEffect(() => {
        if (data) {
            setCurrentData(data);
            if (data.is_dob_only !== undefined) {
                setIsDobOnly(Boolean(data.is_dob_only));
            }
            if (data.planet_positions) {
                fetchNadiReading(gender, data.planet_positions);
            }
        }
    }, [data]);

    const handleGenderChange = (newGender) => {
        setGender(newGender);
        fetchNadiReading(newGender, currentData?.planet_positions || data?.planet_positions, userDob);
    };

    const handleRecalculate = async (targetDobOnly = isDobOnly) => {
        if (!userDob) {
            alert("Please enter Date of Birth.");
            return;
        }
        setRecalculating(true);
        setError(null);

        const finalTime = targetDobOnly ? "12:00" : (userTime || "12:00");
        const finalLat = targetDobOnly ? 28.6139 : (parseFloat(userLat) || 28.6139);
        const finalLon = targetDobOnly ? 77.2090 : (parseFloat(userLon) || 77.2090);
        const finalTz = targetDobOnly ? 5.5 : (parseFloat(userTz) || 5.5);
        const locName = userLocationName || (targetDobOnly ? "Standard (12:00 Noon Ephemeris)" : "Birth Location");

        const payload = {
            name: userName || (targetDobOnly ? "Nadi Chart (DOB Only)" : "Nadi Chart"),
            date: userDob,
            time: finalTime,
            tz_offset: finalTz,
            lat: finalLat,
            lon: finalLon,
            style: "minimal",
            language: "english",
            gender: gender,
            location_name: locName,
            is_approximate: targetDobOnly
        };

        try {
            let repRes = null;
            const repEndpoints = [
                `${API_BASE_URL}/report/data`,
                `/api/report/data`,
                `${PYTHON_ASTRO_URL}/api/report/data`,
                'https://pinak-bdvt.onrender.com/api/report/data'
            ];
            for (const ep of repEndpoints) {
                try {
                    const r = await fetch(ep, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(payload)
                    });
                    if (r.ok) {
                        repRes = r;
                        break;
                    }
                } catch {
                    // try next
                }
            }

            if (repRes && repRes.ok) {
                const repData = await repRes.json();
                repData.is_dob_only = targetDobOnly;
                repData.calculation_basis = targetDobOnly ? "dob_only" : "full";
                setCurrentData(repData);
                setIsDobOnly(targetDobOnly);
                await fetchNadiReading(gender, repData.planet_positions, userDob);
                setShowEditDrawer(false);
            } else {
                const errData = await repRes.json().catch(() => ({}));
                alert(errData.detail || "Failed to recalculate chart data.");
            }
        } catch {
            alert("Error communicating with astrology backend engine.");
        }
        setRecalculating(false);
    };

    const handleAutoFillFromKundaliForm = async () => {
        let loaded = null;
        try {
            const stored = localStorage.getItem('kundaliFormData');
            if (stored) {
                loaded = JSON.parse(stored);
            } else {
                const ws = localStorage.getItem('worksheetData');
                if (ws) {
                    const parsedWs = JSON.parse(ws);
                    const bd = parsedWs.basic_details || parsedWs;
                    if (bd && (bd.birth_date || bd.date || bd.Date)) {
                        loaded = {
                            name: bd.name || bd.Name || '',
                            date: bd.birth_date || bd.date || bd.Date,
                            time: bd.birth_time || bd.time || bd.Time || '',
                            lat: bd.lat || bd.Latitude || '',
                            lon: bd.lon || bd.Longitude || '',
                            location_name: bd.birth_place || '',
                            tz: bd.tz_offset || bd.Timezone || 5.5,
                            gender: bd.gender || 'Male',
                            is_dob_only: Boolean(!bd.birth_time && !bd.time)
                        };
                    }
                }
            }
        } catch {
            // keep loaded null
        }

        if (loaded && loaded.date) {
            setUserName(loaded.name || '');
            setUserDob(loaded.date);
            setUserTime(loaded.time || '');
            setUserLat(loaded.lat || 28.6139);
            setUserLon(loaded.lon || 77.2090);
            setUserLocationName(loaded.location_name || '');
            setUserTz(loaded.tz || 5.5);
            if (loaded.gender) setGender(loaded.gender);
            const dobOnlyMode = loaded.is_dob_only !== undefined ? loaded.is_dob_only : (!loaded.time || !loaded.lat);
            setIsDobOnly(dobOnlyMode);

            setRecalculating(true);
            try {
                const finalTime = dobOnlyMode ? "12:00" : (loaded.time || "12:00");
                const finalLat = dobOnlyMode ? 28.6139 : (parseFloat(loaded.lat) || 28.6139);
                const finalLon = dobOnlyMode ? 77.2090 : (parseFloat(loaded.lon) || 77.2090);
                const finalTz = dobOnlyMode ? 5.5 : (parseFloat(loaded.tz) || 5.5);

                const repRes = await fetch("/api/report/data", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        name: loaded.name || "Kundali Form Native",
                        date: loaded.date,
                        time: finalTime,
                        tz_offset: finalTz,
                        lat: finalLat,
                        lon: finalLon,
                        style: "minimal",
                        language: "english",
                        gender: loaded.gender || "Male",
                        location_name: loaded.location_name || (dobOnlyMode ? "Standard (12:00 Noon Ephemeris)" : ""),
                        is_approximate: dobOnlyMode
                    })
                });

                if (repRes.ok) {
                    const repData = await repRes.json();
                    repData.is_dob_only = dobOnlyMode;
                    repData.calculation_basis = dobOnlyMode ? "dob_only" : "full";
                    setCurrentData(repData);
                    await fetchNadiReading(loaded.gender || "Male", repData.planet_positions, loaded.date);
                    setShowEditDrawer(false);
                }
            } catch (err) {
                console.warn("Auto-fill recalculation failed:", err);
            }
            setRecalculating(false);
        } else {
            alert("No saved birth data found in Kundali form.");
        }
    };

    const handleDetectLocation = () => {
        if ("geolocation" in navigator) {
            setLocationDetecting(true);
            navigator.geolocation.getCurrentPosition(
                async (pos) => {
                    const latVal = parseFloat(pos.coords.latitude.toFixed(4));
                    const lonVal = parseFloat(pos.coords.longitude.toFixed(4));
                    setUserLat(latVal);
                    setUserLon(lonVal);
                    try {
                        const geoRes = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latVal}&lon=${lonVal}&zoom=10`, {
                            headers: { 'Accept-Language': 'en' }
                        });
                        if (geoRes.ok) {
                            const geoData = await geoRes.json();
                            if (geoData) {
                                const addr = geoData.address || {};
                                const cityStr = addr.city || addr.town || addr.village || addr.suburb || addr.county || addr.state || "";
                                const countryStr = addr.country || "";
                                if (cityStr && countryStr) {
                                    setUserLocationName(`${cityStr}, ${countryStr}`);
                                } else if (geoData.display_name) {
                                    setUserLocationName(geoData.display_name.split(',').slice(0, 3).join(', ').trim());
                                } else {
                                    setUserLocationName(`Lat: ${latVal}, Lon: ${lonVal}`);
                                }
                            }
                        }
                    } catch {
                        setUserLocationName(`Lat: ${latVal}, Lon: ${lonVal}`);
                    }
                    setLocationDetecting(false);
                },
                () => {
                    setLocationDetecting(false);
                    alert("Could not detect location. Please enter coordinates manually.");
                }
            );
        }
    };

    const handleAskQuestion = async () => {
        if (!question.trim()) return;
        setAsking(true);
        setQaError(null);
        try {
            let userAge = 30;
            const dStr = userDob || currentData?.basic_details?.birth_date || data?.basic_details?.birth_date;
            if (dStr && typeof dStr === 'string' && dStr.includes('-')) {
                const y = parseInt(dStr.split('-')[0]);
                if (!isNaN(y)) userAge = Math.max(1, new Date().getFullYear() - y);
            }

            const activePlanets = currentData?.planet_positions || data?.planet_positions;

            let response = null;
            const askEndpoints = [
                `${API_BASE_URL}/nadi/ask`,
                `/api/nadi/ask`,
                `${PYTHON_ASTRO_URL}/api/nadi/ask`,
                'https://pinak-bdvt.onrender.com/api/nadi/ask'
            ];
            for (const ep of askEndpoints) {
                try {
                    const r = await fetch(ep, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            planet_positions: activePlanets,
                            gender: gender,
                            question: question,
                            age: userAge
                        })
                    });
                    if (r.ok) {
                        response = r;
                        break;
                    }
                } catch {
                    // try next
                }
            }

            if (!response) {
                throw new Error("Unable to connect to Nadi Q&A service");
            }
            const resultData = await response.json();
            if (response.ok) {
                setQaResult(resultData.answer);
            } else {
                setQaError(resultData.detail || "Failed to get answer.");
            }
        } catch {
            setQaError("Network error. Calculation engine delayed.");
        }
        setAsking(false);
    };

    if (loading && !nadiResult) {
        return (
            <div className="min-h-[500px] bg-gradient-to-br from-[#120B06] via-[#1A0F07] to-[#0D0704] rounded-3xl p-12 flex flex-col items-center justify-center text-center border border-amber-500/20 shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(217,119,6,0.15),transparent_70%)] pointer-events-none" />
                <div className="relative z-10 space-y-4">
                    <div className="w-20 h-20 mx-auto rounded-2xl bg-amber-500/10 border border-amber-400/30 flex items-center justify-center text-4xl shadow-inner animate-pulse">
                        📜
                    </div>
                    <div className="space-y-1">
                        <h3 className="text-2xl font-serif font-black text-amber-200 tracking-wide">
                            Consulting the Bhrigu Nandi Nadi...
                        </h3>
                        <p className="text-sm text-amber-300/70">
                            Synthesizing planetary trinal harmonics (1-5-9) and Jeeva-Karma alignments
                        </p>
                    </div>
                    <div className="flex items-center justify-center gap-1.5 pt-2">
                        <span className="w-2 h-2 rounded-full bg-amber-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                        <span className="w-2 h-2 rounded-full bg-amber-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                        <span className="w-2 h-2 rounded-full bg-amber-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                </div>
            </div>
        );
    }

    if (error && !nadiResult) {
        return (
            <div className="bg-gradient-to-br from-[#120B06] via-[#1A0F07] to-[#0D0704] rounded-3xl p-8 border border-red-500/30 text-center space-y-4 shadow-xl">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400 text-2xl">
                    ⚠️
                </div>
                <div>
                    <h3 className="font-serif font-bold text-lg text-red-300">Nadi Analysis Unavailable</h3>
                    <p className="text-xs text-stone-400 mt-1">{error}</p>
                </div>
                <button
                    onClick={() => handleRecalculate(isDobOnly)}
                    className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs shadow-md transition"
                >
                    Retry Calculation
                </button>
            </div>
        );
    }

    if (!nadiResult) return null;

    const trines = nadiResult.nadi_data.elemental_trines;

    const NadiChartGrid = ({ planetsBySign, retrogradePlanets, planetPositions, isDobOnly }) => {
        const [chartStyle, setChartStyle] = useState("north");
        const [hoveredHouse, setHoveredHouse] = useState(null);

        const ascObj = !isDobOnly && (planetPositions || []).find(p =>
            (p.planet && (p.planet.toLowerCase() === 'ascendant' || p.planet.toLowerCase() === 'lagna')) ||
            (p.name && (p.name.toLowerCase() === 'ascendant' || p.name.toLowerCase() === 'lagna'))
        );
        let lagnaSign = null;
        if (ascObj) {
            if (typeof ascObj.sign === 'number') lagnaSign = ascObj.sign;
            else if (ascObj.sign) lagnaSign = parseInt(ascObj.sign);
            else if (ascObj.lon !== undefined) lagnaSign = Math.floor(ascObj.lon / 30) + 1;
            else if (ascObj.degree !== undefined) lagnaSign = Math.floor(ascObj.degree / 30) + 1;
        }

        const hasLagna = !isDobOnly && !!lagnaSign;
        const [orientation, setOrientation] = useState(hasLagna ? "lagna" : "aries");
        const startSign = (hasLagna && orientation === "lagna") ? lagnaSign : 1;

        const southGridToSign = [
            12, 1, 2, 3,
            11, null, null, 4,
            10, null, null, 5,
            9, 8, 7, 6
        ];

        const northHouseLayout = [
            { house: 1, sNumPos: { x: 250, y: 158 }, center: { x: 250, y: 95 } },
            { house: 2, sNumPos: { x: 195, y: 38 }, center: { x: 135, y: 65 } },
            { house: 3, sNumPos: { x: 42, y: 150 }, center: { x: 65, y: 105 } },
            { house: 4, sNumPos: { x: 215, y: 190 }, center: { x: 135, y: 190 } },
            { house: 5, sNumPos: { x: 42, y: 230 }, center: { x: 65, y: 275 } },
            { house: 6, sNumPos: { x: 195, y: 345 }, center: { x: 135, y: 315 } },
            { house: 7, sNumPos: { x: 250, y: 222 }, center: { x: 250, y: 285 } },
            { house: 8, sNumPos: { x: 305, y: 345 }, center: { x: 365, y: 315 } },
            { house: 9, sNumPos: { x: 458, y: 230 }, center: { x: 435, y: 275 } },
            { house: 10, sNumPos: { x: 285, y: 190 }, center: { x: 365, y: 190 } },
            { house: 11, sNumPos: { x: 458, y: 150 }, center: { x: 435, y: 105 } },
            { house: 12, sNumPos: { x: 305, y: 38 }, center: { x: 365, y: 65 } }
        ];

        return (
            <div className="bg-gradient-to-b from-stone-900 to-stone-950 rounded-3xl p-6 border border-amber-500/30 shadow-2xl space-y-5 text-stone-100">
                {/* Header & Style Switcher */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-amber-500/20 pb-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-400/30 flex items-center justify-center text-amber-400">
                            <Compass className="w-5 h-5" />
                        </div>
                        <div>
                            <h3 className="font-serif font-black text-lg sm:text-xl text-amber-100 flex items-center gap-2">
                                Nadi Planetary Chart
                            </h3>
                            <p className="text-xs text-amber-200/60 mt-0.5">
                                {chartStyle === "north" ? "North Indian Vedic Diamond with Elemental Trines" : "Traditional South Indian Grid Layout"}
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {hasLagna && chartStyle === "north" && (
                            <div className="flex bg-stone-950/80 p-1 rounded-xl border border-stone-800 text-xs font-semibold">
                                <button
                                    onClick={() => setOrientation("lagna")}
                                    className={`px-3 py-1.5 rounded-lg transition-all ${orientation === "lagna" ? "bg-amber-600 text-stone-950 font-bold shadow-xs" : "text-stone-400 hover:text-stone-200"}`}
                                >
                                    Lagna
                                </button>
                                <button
                                    onClick={() => setOrientation("aries")}
                                    className={`px-3 py-1.5 rounded-lg transition-all ${orientation === "aries" ? "bg-amber-600 text-stone-950 font-bold shadow-xs" : "text-stone-400 hover:text-stone-200"}`}
                                >
                                    Aries=1
                                </button>
                            </div>
                        )}

                        <div className="flex bg-stone-950/80 p-1 rounded-xl border border-stone-800 text-xs font-semibold">
                            <button
                                onClick={() => setChartStyle("north")}
                                className={`px-3.5 py-1.5 rounded-lg transition-all ${chartStyle === "north" ? "bg-gradient-to-r from-amber-500 to-amber-600 text-stone-950 font-bold shadow-xs" : "text-stone-400 hover:text-stone-200"}`}
                            >
                                🔷 North Indian
                            </button>
                            <button
                                onClick={() => setChartStyle("south")}
                                className={`px-3.5 py-1.5 rounded-lg transition-all ${chartStyle === "south" ? "bg-gradient-to-r from-amber-500 to-amber-600 text-stone-950 font-bold shadow-xs" : "text-stone-400 hover:text-stone-200"}`}
                            >
                                🔶 South Indian
                            </button>
                        </div>
                    </div>
                </div>

                {chartStyle === "north" ? (
                    <div className="space-y-4">
                        <div className="relative max-w-2xl mx-auto bg-stone-950/90 p-4 rounded-2xl border border-amber-500/20 shadow-inner">
                            <svg viewBox="0 0 500 380" className="w-full h-auto font-sans select-none">
                                {/* Outer Rectangle Box */}
                                <rect x="20" y="20" width="460" height="340" fill="#140E0A" stroke="#d97706" strokeWidth="2.5" rx="10" />

                                {/* Diagonal Lines */}
                                <line x1="20" y1="20" x2="480" y2="360" stroke="#78350f" strokeWidth="1.5" strokeOpacity="0.8" />
                                <line x1="480" y1="20" x2="20" y2="360" stroke="#78350f" strokeWidth="1.5" strokeOpacity="0.8" />

                                {/* Inner Diamond Rhombus */}
                                <line x1="250" y1="20" x2="20" y2="190" stroke="#b45309" strokeWidth="1.5" strokeOpacity="0.9" />
                                <line x1="20" y1="190" x2="250" y2="360" stroke="#b45309" strokeWidth="1.5" strokeOpacity="0.9" />
                                <line x1="250" y1="360" x2="480" y2="190" stroke="#b45309" strokeWidth="1.5" strokeOpacity="0.9" />
                                <line x1="480" y1="190" x2="250" y2="20" stroke="#b45309" strokeWidth="1.5" strokeOpacity="0.9" />

                                {/* 12 Houses */}
                                {northHouseLayout.map(({ house, sNumPos, center }) => {
                                    const signNum = ((startSign - 1 + house - 1) % 12) + 1;
                                    const basePlanets = planetsBySign[signNum] || planetsBySign[String(signNum)] || [];
                                    const rawPlanets = isDobOnly 
                                        ? basePlanets.filter(p => p !== "Lagna" && p !== "Ascendant")
                                        : basePlanets;
                                    const isLagnaHere = hasLagna && signNum === lagnaSign;
                                    const allPlanets = isLagnaHere && !rawPlanets.includes("Lagna") && !rawPlanets.includes("Ascendant")
                                        ? ["Lagna", ...rawPlanets]
                                        : rawPlanets;

                                    const isHovered = hoveredHouse === house;
                                    const count = allPlanets.length;
                                    const fontSize = count > 3 ? "11" : "12.5";
                                    const lineSpacing = count > 3 ? 13 : 15;
                                    const startY = center.y - ((count - 1) * lineSpacing) / 2;

                                    return (
                                        <g
                                            key={house}
                                            className="cursor-pointer"
                                            onMouseEnter={() => setHoveredHouse(house)}
                                            onMouseLeave={() => setHoveredHouse(null)}
                                        >
                                            <polygon
                                                points={NORTH_HOUSE_POLYGONS[house]}
                                                fill={isHovered ? "rgba(245, 158, 11, 0.22)" : "rgba(255, 255, 255, 0.001)"}
                                                stroke={isHovered ? "#fbbf24" : "transparent"}
                                                strokeWidth={isHovered ? "2.5" : "0"}
                                                className="transition-all duration-150"
                                            />

                                            <text
                                                x={sNumPos.x}
                                                y={sNumPos.y}
                                                fill={isHovered ? "#fef3c7" : "#d97706"}
                                                fontSize="13"
                                                fontWeight="800"
                                                textAnchor="middle"
                                                dominantBaseline="middle"
                                                pointerEvents="none"
                                            >
                                                {signNum}
                                            </text>

                                            {allPlanets.map((p, pIdx) => {
                                                const isRetro = retrogradePlanets && retrogradePlanets.includes(p);
                                                let pColor = "#fef3c7";
                                                if (p === "Jupiter") pColor = "#f59e0b";
                                                else if (p === "Venus") pColor = "#f472b6";
                                                else if (p === "Saturn") pColor = "#60a5fa";
                                                else if (p === "Rahu" || p === "Ketu" || p === "Lagna") pColor = "#f87171";
                                                else if (p === "Mars") pColor = "#fb923c";
                                                else if (p === "Mercury") pColor = "#4ade80";

                                                return (
                                                    <text
                                                        key={p + pIdx}
                                                        x={center.x}
                                                        y={startY + (pIdx * lineSpacing)}
                                                        fill={pColor}
                                                        fontSize={fontSize}
                                                        fontWeight="bold"
                                                        textAnchor="middle"
                                                        dominantBaseline="central"
                                                        pointerEvents="none"
                                                    >
                                                        {p}{isRetro ? ' (R)' : ''}
                                                    </text>
                                                );
                                            })}
                                        </g>
                                    );
                                })}
                            </svg>

                            {/* Floating Pop-up Window on House Hover */}
                            {hoveredHouse && (() => {
                                const signNum = ((startSign - 1 + hoveredHouse - 1) % 12) + 1;
                                const sign = SIGN_INFO[signNum];
                                const elementStyle = ELEMENT_STYLES[sign.element];
                                const basePlanets = planetsBySign[signNum] || planetsBySign[String(signNum)] || [];
                                const rawPlanets = isDobOnly 
                                    ? basePlanets.filter(p => p !== "Lagna" && p !== "Ascendant")
                                    : basePlanets;
                                const isLagnaHere = hasLagna && signNum === lagnaSign;
                                const occupants = isLagnaHere && !rawPlanets.includes("Lagna") && !rawPlanets.includes("Ascendant")
                                    ? ["Lagna", ...rawPlanets]
                                    : rawPlanets;

                                const trine5Num = ((signNum - 1 + 4) % 12) + 1;
                                const trine9Num = ((signNum - 1 + 8) % 12) + 1;
                                const trine5Planets = planetsBySign[trine5Num] || planetsBySign[String(trine5Num)] || [];
                                const trine9Planets = planetsBySign[trine9Num] || planetsBySign[String(trine9Num)] || [];

                                const nextNum = (signNum % 12) + 1;
                                const prevNum = signNum === 1 ? 12 : signNum - 1;

                                let positionClass = "left-4 top-4";
                                if ([2, 3, 4, 5, 6].includes(hoveredHouse)) positionClass = "right-4 top-4";
                                else if ([8, 9, 10, 11, 12].includes(hoveredHouse)) positionClass = "left-4 top-4";
                                else if (hoveredHouse === 1) positionClass = "left-1/2 -translate-x-1/2 bottom-4";
                                else if (hoveredHouse === 7) positionClass = "left-1/2 -translate-x-1/2 top-4";

                                return (
                                    <div className={`absolute z-30 w-72 sm:w-80 bg-stone-900/95 backdrop-blur-md p-4 rounded-2xl border-2 border-amber-500/60 shadow-2xl space-y-2.5 pointer-events-none transition-all duration-200 text-stone-100 ${positionClass}`}>
                                        <div className="flex items-start justify-between gap-2 border-b border-stone-800 pb-2">
                                            <div>
                                                <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-400 block">
                                                    House {hoveredHouse} &bull; Sign {signNum}
                                                </span>
                                                <h4 className="font-serif font-black text-white text-base">
                                                    {sign.name} ({sign.sanskrit}) {sign.symbol}
                                                </h4>
                                            </div>
                                            <span className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold ${elementStyle.badge}`}>
                                                {sign.element}
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-2 gap-2 text-xs">
                                            <div className="bg-stone-950/80 p-2 rounded-xl border border-stone-800">
                                                <span className="text-stone-400 block text-[10px] uppercase font-bold">Sign Lord</span>
                                                <span className="font-bold text-amber-300">{sign.lord}</span>
                                            </div>
                                            <div className="bg-stone-950/80 p-2 rounded-xl border border-stone-800">
                                                <span className="text-stone-400 block text-[10px] uppercase font-bold">Occupants</span>
                                                <span className="font-bold text-white">{occupants.join(', ') || 'None'}</span>
                                            </div>
                                        </div>

                                        <div className="bg-stone-950/90 p-2.5 rounded-xl border border-stone-800 text-xs space-y-1">
                                            <span className="text-[11px] font-bold text-amber-300 block">
                                                🔥 BNN Trinal Harmonics (1-5-9):
                                            </span>
                                            <div className="text-stone-300 text-[11px]">
                                                <span>5th ({SIGN_INFO[trine5Num].name}): <strong className="text-white">{trine5Planets.join(', ') || 'Empty'}</strong></span>
                                            </div>
                                            <div className="text-stone-300 text-[11px]">
                                                <span>9th ({SIGN_INFO[trine9Num].name}): <strong className="text-white">{trine9Planets.join(', ') || 'Empty'}</strong></span>
                                            </div>
                                        </div>

                                        <div className="flex justify-between items-center text-[10px] text-stone-400 border-t border-stone-800 pt-1.5">
                                            <span>2nd (Future / Intake): <strong className="text-stone-200">{SIGN_INFO[nextNum].name}</strong></span>
                                            <span>12th (Past Karma / Loss): <strong className="text-stone-200">{SIGN_INFO[prevNum].name}</strong></span>
                                        </div>
                                    </div>
                                );
                            })()}
                        </div>

                        {/* Elemental Trine Legend */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                            {Object.entries(ELEMENT_STYLES).map(([elem, st]) => {
                                const EIcon = st.icon;
                                return (
                                    <div key={elem} className="bg-stone-950/70 border border-stone-800 p-2.5 rounded-xl text-center">
                                        <div className="flex items-center justify-center gap-1.5 font-bold text-amber-200 mb-0.5">
                                            <EIcon className="w-3.5 h-3.5 text-amber-400" />
                                            <span>{elem}</span>
                                        </div>
                                        <span className="text-[10px] text-stone-400 block">{st.desc}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ) : (
                    <div className="flex justify-center py-2">
                        <div className="grid grid-cols-4 border-l border-t border-amber-600/60 w-full max-w-md bg-stone-950 rounded-2xl overflow-hidden shadow-2xl">
                            {southGridToSign.map((signNum, idx) => {
                                if (signNum === null) {
                                    return <div key={idx} className="bg-stone-900/60 border-r border-b border-amber-600/40" />;
                                }

                                const basePlanets = planetsBySign[signNum] || [];
                                const planets = isDobOnly 
                                    ? basePlanets.filter(p => p !== "Lagna" && p !== "Ascendant")
                                    : basePlanets;
                                const isLagnaHere = hasLagna && signNum === lagnaSign;
                                const displayPlanets = isLagnaHere && !planets.includes("Lagna") && !planets.includes("Ascendant")
                                    ? ["Lagna", ...planets]
                                    : planets;

                                return (
                                    <div key={idx} className="bg-stone-950/90 p-2 h-24 border-r border-b border-amber-600/40 flex flex-col relative overflow-hidden group hover:bg-stone-900 transition-colors">
                                        <div className="text-[12px] font-bold text-amber-400/80 absolute top-1 left-1.5 font-serif">
                                            {signNum}
                                        </div>
                                        <div className="mt-4 flex flex-col gap-0.5 overflow-y-auto">
                                            {displayPlanets.map((p, pIdx) => {
                                                const isRetro = retrogradePlanets && retrogradePlanets.includes(p);
                                                return (
                                                    <div key={pIdx} className="text-xs font-semibold truncate text-amber-100">
                                                        {p} {isRetro && <span className="text-red-400 text-[10px] ml-0.5">(R)</span>}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                <p className="text-xs text-stone-400 text-center">
                    Planets marked with <span className="text-red-400 font-bold">(R)</span> are retrograde and in BNN influence both the present and preceding zodiac sign. Hover over diamond houses for live trine analytics.
                </p>
            </div>
        );
    };

    const StructuredReadingRender = ({ data }) => {
        const [selectedTopic, setSelectedTopic] = useState("all");

        if (!data) return null;
        if (typeof data === 'string') {
            return (
                <div className="prose prose-invert max-w-none text-stone-800 whitespace-pre-wrap leading-relaxed">
                    {data}
                </div>
            );
        }
        if (data.error) {
            return (
                <div className="bg-amber-500/10 border border-amber-400/40 text-amber-900 p-6 rounded-2xl space-y-2">
                    <p className="font-bold flex items-center gap-2">
                        <Info className="w-5 h-5 text-amber-600 shrink-0" />
                        {data.error}
                    </p>
                    <p className="text-xs text-stone-600">
                        The comprehensive planetary trine synthesis is displayed above. Narrative AI interpretations activate when AI backend credentials are fully loaded.
                    </p>
                </div>
            );
        }

        const topics = [
            { id: "all", label: "Show All Insights" },
            { id: "marriageTiming", label: "Marriage Timing & Partner" },
            { id: "financialSuccess", label: "Wealth Potential & Sources" },
            { id: "businessVsJob", label: "Career Direction (Business vs Service)" },
            { id: "badPhaseTiming", label: "Karmic Obstacles & Phasing" },
            { id: "abroadSettlement", label: "Foreign Travel & Relocation" },
            { id: "soulmateTiming", label: "Soulmate & Relationship Timing" },
            { id: "health", label: "Vitality & Health Status" },
            { id: "marriageLife", label: "Marriage Harmony & Bond" },
            { id: "spirituality", label: "Spiritual Calling & Moksha" },
            { id: "lifeStagnation", label: "Breakthrough Guidance" },
            { id: "careerSuggestions", label: "Cosmic Career Matches" },
            { id: "lifePeriods", label: "Favorable Life Ages" },
            { id: "rajYogas", label: "BNN Raj Yogas" }
        ];

        return (
            <div className="space-y-6">
                {/* Topic Selector Filter Pill Bar */}
                <div className="bg-stone-50 border border-stone-200 p-3 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3">
                    <span className="text-xs font-bold text-stone-800 uppercase tracking-wider flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-amber-600" />
                        Filter Nadi Insights:
                    </span>
                    <select
                        value={selectedTopic}
                        onChange={(e) => setSelectedTopic(e.target.value)}
                        className="w-full sm:w-auto bg-white border border-stone-300 rounded-xl px-3 py-1.5 text-xs font-bold text-stone-900 outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer shadow-2xs"
                    >
                        {topics.map(t => (
                            <option key={t.id} value={t.id}>{t.label}</option>
                        ))}
                    </select>
                </div>

                <div className="space-y-6">
                    {/* Marriage Timing */}
                    {data.marriageTiming && (selectedTopic === "all" || selectedTopic === "marriageTiming") && (
                        <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-4">
                            <h4 className="font-serif font-black text-lg text-rose-900 flex items-center gap-2">
                                💒 Marriage Timing & Union
                            </h4>
                            <p className="text-sm text-stone-700 leading-relaxed">{data.marriageTiming.description}</p>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                                <div className="bg-rose-50/80 p-3 rounded-xl border border-rose-200">
                                    <div className="text-[11px] text-rose-700 uppercase font-bold">Probable Age Range</div>
                                    <div className="font-bold text-stone-900 text-sm mt-0.5">{data.marriageTiming.probableAgeRange}</div>
                                </div>
                                <div className="bg-rose-50/80 p-3 rounded-xl border border-rose-200">
                                    <div className="text-[11px] text-rose-700 uppercase font-bold">Marriage Type</div>
                                    <div className="font-bold text-stone-900 text-sm mt-0.5">{data.marriageTiming.type}</div>
                                </div>
                                {data.marriageTiming.religion && (
                                    <div className="bg-rose-50/80 p-3 rounded-xl border border-rose-200">
                                        <div className="text-[11px] text-rose-700 uppercase font-bold">Background</div>
                                        <div className="font-bold text-stone-900 text-sm mt-0.5">{data.marriageTiming.religion}</div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Financial Success */}
                    {data.financialSuccess && (selectedTopic === "all" || selectedTopic === "financialSuccess") && (
                        <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-4">
                            <h4 className="font-serif font-black text-lg text-emerald-900 flex items-center gap-2">
                                💰 Wealth Potential & Accumulation
                            </h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="bg-emerald-50/80 p-3 rounded-xl border border-emerald-200">
                                    <div className="text-[11px] text-emerald-800 uppercase font-bold">Wealth Potential</div>
                                    <div className="font-bold text-stone-900 text-sm mt-0.5">{data.financialSuccess.potential}</div>
                                </div>
                                {data.financialSuccess.wealthGainAge && (
                                    <div className="bg-emerald-50/80 p-3 rounded-xl border border-emerald-200">
                                        <div className="text-[11px] text-emerald-800 uppercase font-bold">Peak Gain Age</div>
                                        <div className="font-bold text-stone-900 text-sm mt-0.5">{data.financialSuccess.wealthGainAge}</div>
                                    </div>
                                )}
                            </div>
                            <div className="text-sm text-stone-700 space-y-1">
                                <span className="font-bold text-stone-900 block">Sources of Wealth:</span>
                                <div>{data.financialSuccess.sources}</div>
                            </div>
                        </div>
                    )}

                    {/* Business vs Job */}
                    {data.businessVsJob && (selectedTopic === "all" || selectedTopic === "businessVsJob") && (
                        <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-4">
                            <h4 className="font-serif font-black text-lg text-sky-900 flex items-center gap-2">
                                🏢 Business vs Job Direction
                            </h4>
                            <div className="bg-sky-50/80 p-3 rounded-xl border border-sky-200">
                                <div className="text-[11px] text-sky-800 uppercase font-bold">Recommended Path</div>
                                <div className="font-black text-stone-900 text-base mt-0.5">{data.businessVsJob.recommendation}</div>
                            </div>
                            <p className="text-sm text-stone-700 leading-relaxed">{data.businessVsJob.description}</p>
                            {data.businessVsJob.bestTiming && (
                                <div className="text-xs bg-stone-50 p-3 rounded-xl border border-stone-200 text-stone-800">
                                    <strong className="text-stone-900">Optimal Timing:</strong> {data.businessVsJob.bestTiming}
                                </div>
                            )}
                            {data.businessVsJob.prepSteps && data.businessVsJob.prepSteps.length > 0 && (
                                <div className="space-y-1.5 pt-1">
                                    <span className="text-xs font-bold text-stone-800 uppercase tracking-wide block">Strategic Recommendations:</span>
                                    <ul className="space-y-1 text-xs text-stone-700">
                                        {data.businessVsJob.prepSteps.map((p, i) => (
                                            <li key={i} className="flex items-start gap-1.5">
                                                <span className="text-amber-600 font-bold">•</span>
                                                <span>{p}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Bad Phase Timing (currentPhase) */}
                    {data.currentPhase && (selectedTopic === "all" || selectedTopic === "badPhaseTiming") && (
                        <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-4">
                            <h4 className="font-serif font-black text-lg text-purple-900 flex items-center gap-2">
                                ⏳ Karmic Phases & Obstacle Timing
                            </h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="bg-purple-50/80 p-3 rounded-xl border border-purple-200">
                                    <div className="text-[11px] text-purple-800 uppercase font-bold">Current Phase</div>
                                    <div className="font-bold text-purple-950 text-sm mt-0.5">{data.currentPhase.type}</div>
                                </div>
                                <div className="bg-purple-50/80 p-3 rounded-xl border border-purple-200">
                                    <div className="text-[11px] text-purple-800 uppercase font-bold">Transition & Next Major</div>
                                    <div className="font-bold text-stone-900 text-xs mt-0.5">{data.currentPhase.endTiming} &bull; {data.currentPhase.nextMajor}</div>
                                </div>
                            </div>
                            <p className="text-sm text-stone-700 leading-relaxed">{data.currentPhase.description}</p>
                            {data.currentPhase.remedies && data.currentPhase.remedies.length > 0 && (
                                <div className="space-y-1.5 pt-1">
                                    <span className="text-xs font-bold text-purple-900 uppercase tracking-wide block">Recommended Karmic Remedies:</span>
                                    <ul className="space-y-1 text-xs text-stone-700">
                                        {data.currentPhase.remedies.map((r, i) => (
                                            <li key={i} className="flex items-start gap-1.5">
                                                <span className="text-purple-600 font-bold">✦</span>
                                                <span>{r}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Abroad Settlement */}
                    {data.abroadSettlement && (selectedTopic === "all" || selectedTopic === "abroadSettlement") && (
                        <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-4">
                            <h4 className="font-serif font-black text-lg text-cyan-900 flex items-center gap-2">
                                ✈️ Abroad Settlement & Foreign Travel
                            </h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="bg-cyan-50/80 p-3 rounded-xl border border-cyan-200">
                                    <div className="text-[11px] text-cyan-800 uppercase font-bold">Settlement Probability</div>
                                    <div className="font-bold text-stone-900 text-sm mt-0.5">{data.abroadSettlement.probability}</div>
                                </div>
                                <div className="bg-cyan-50/80 p-3 rounded-xl border border-cyan-200">
                                    <div className="text-[11px] text-cyan-800 uppercase font-bold">Favorable Timing</div>
                                    <div className="font-bold text-stone-900 text-sm mt-0.5">{data.abroadSettlement.favorableTiming}</div>
                                </div>
                            </div>
                            <p className="text-sm text-stone-700 leading-relaxed">{data.abroadSettlement.description}</p>
                            {data.abroadSettlement.destinations && data.abroadSettlement.destinations.length > 0 && (
                                <div className="space-y-1 pt-1">
                                    <span className="text-xs font-bold text-stone-800 uppercase tracking-wide block">Favorable Directions & Destinations:</span>
                                    <div className="flex flex-wrap gap-2 pt-0.5">
                                        {data.abroadSettlement.destinations.map((d, i) => (
                                            <span key={i} className="text-xs bg-cyan-50 text-cyan-900 font-semibold px-2.5 py-1 rounded-lg border border-cyan-200">
                                                {d}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Soulmate Timing */}
                    {data.soulmateTiming && (selectedTopic === "all" || selectedTopic === "soulmateTiming") && (
                        <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-4">
                            <h4 className="font-serif font-black text-lg text-rose-900 flex items-center gap-2">
                                ❤️ Soulmate & Romantic Connection
                            </h4>
                            <div className="bg-rose-50/80 p-3 rounded-xl border border-rose-200">
                                <div className="text-[11px] text-rose-800 uppercase font-bold">Probable Timing</div>
                                <div className="font-bold text-stone-900 text-sm mt-0.5">{data.soulmateTiming.probableTiming}</div>
                            </div>
                            <p className="text-sm text-stone-700 leading-relaxed">{data.soulmateTiming.description}</p>
                            {data.soulmateTiming.recognitionSigns && data.soulmateTiming.recognitionSigns.length > 0 && (
                                <div className="space-y-1 pt-1">
                                    <span className="text-xs font-bold text-stone-800 uppercase tracking-wide block">Karmic Recognition Signs:</span>
                                    <ul className="space-y-1 text-xs text-stone-700">
                                        {data.soulmateTiming.recognitionSigns.map((s, i) => (
                                            <li key={i} className="flex items-start gap-1.5">
                                                <span className="text-rose-500 font-bold">♥</span>
                                                <span>{s}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Health Status */}
                    {data.health && (selectedTopic === "all" || selectedTopic === "health") && (
                        <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-4">
                            <h4 className="font-serif font-black text-lg text-teal-900 flex items-center gap-2">
                                ⚕️ Vitality & Health Status
                            </h4>
                            <div className="bg-teal-50/80 p-3 rounded-xl border border-teal-200">
                                <div className="text-[11px] text-teal-800 uppercase font-bold">Overall Status</div>
                                <div className="font-bold text-stone-900 text-sm mt-0.5">{data.health.status}</div>
                            </div>
                            <p className="text-sm text-stone-700 leading-relaxed">{data.health.description}</p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                                {data.health.proneDiseases && data.health.proneDiseases.length > 0 && (
                                    <div className="bg-stone-50 p-3 rounded-xl border border-stone-200 space-y-1">
                                        <span className="text-xs font-bold text-stone-800 uppercase tracking-wide block">Areas to Safeguard:</span>
                                        <ul className="space-y-1 text-xs text-stone-700">
                                            {data.health.proneDiseases.map((d, i) => (
                                                <li key={i} className="flex items-start gap-1.5">
                                                    <span className="text-teal-600 font-bold">•</span>
                                                    <span>{d}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                                {data.health.remedies && data.health.remedies.length > 0 && (
                                    <div className="bg-stone-50 p-3 rounded-xl border border-stone-200 space-y-1">
                                        <span className="text-xs font-bold text-stone-800 uppercase tracking-wide block">Wellness Remedies:</span>
                                        <ul className="space-y-1 text-xs text-stone-700">
                                            {data.health.remedies.map((r, i) => (
                                                <li key={i} className="flex items-start gap-1.5">
                                                    <span className="text-amber-600 font-bold">✦</span>
                                                    <span>{r}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Marriage Life Quality */}
                    {data.marriageLife && (selectedTopic === "all" || selectedTopic === "marriageLife") && (
                        <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-4">
                            <h4 className="font-serif font-black text-lg text-pink-900 flex items-center gap-2">
                                💍 Marriage Harmony & Bond Quality
                            </h4>
                            <div className="bg-pink-50/80 p-3 rounded-xl border border-pink-200">
                                <div className="text-[11px] text-pink-800 uppercase font-bold">Overall Bond Quality</div>
                                <div className="font-bold text-stone-900 text-sm mt-0.5">{data.marriageLife.quality}</div>
                            </div>
                            <p className="text-sm text-stone-700 leading-relaxed">{data.marriageLife.description}</p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                                {data.marriageLife.strengths && data.marriageLife.strengths.length > 0 && (
                                    <div className="bg-emerald-50/60 p-3 rounded-xl border border-emerald-200 space-y-1">
                                        <span className="text-xs font-bold text-emerald-900 uppercase tracking-wide block">Union Strengths:</span>
                                        <ul className="space-y-1 text-xs text-stone-700">
                                            {data.marriageLife.strengths.map((s, i) => (
                                                <li key={i} className="flex items-start gap-1.5">
                                                    <span className="text-emerald-600 font-bold">✓</span>
                                                    <span>{s}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                                {data.marriageLife.issues && data.marriageLife.issues.length > 0 && (
                                    <div className="bg-rose-50/60 p-3 rounded-xl border border-rose-200 space-y-1">
                                        <span className="text-xs font-bold text-rose-900 uppercase tracking-wide block">Mindfulness Areas:</span>
                                        <ul className="space-y-1 text-xs text-stone-700">
                                            {data.marriageLife.issues.map((issue, i) => (
                                                <li key={i} className="flex items-start gap-1.5">
                                                    <span className="text-rose-500 font-bold">!</span>
                                                    <span>{issue}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Spirituality */}
                    {data.spirituality && (selectedTopic === "all" || selectedTopic === "spirituality") && (
                        <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-4">
                            <h4 className="font-serif font-black text-lg text-indigo-900 flex items-center gap-2">
                                🧘 Spiritual Calling & Karmic Path
                            </h4>
                            <div className="bg-indigo-50/80 p-3 rounded-xl border border-indigo-200">
                                <div className="text-[11px] text-indigo-800 uppercase font-bold">Spiritual Orientation</div>
                                <div className="font-bold text-stone-900 text-sm mt-0.5">{data.spirituality.level}</div>
                            </div>
                            <p className="text-sm text-stone-700 leading-relaxed">{data.spirituality.description}</p>
                            {data.spirituality.karmicPath && (
                                <div className="bg-stone-50 p-3 rounded-xl border border-stone-200 text-xs text-stone-700 space-y-1">
                                    <strong className="text-stone-900 block uppercase tracking-wider text-[11px]">Karmic Direction & Lessons:</strong>
                                    <div>{data.spirituality.karmicPath}</div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Life Stagnation & Breakthrough Guidance */}
                    {data.lifeStagnation && (selectedTopic === "all" || selectedTopic === "lifeStagnation") && (
                        <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-4">
                            <h4 className="font-serif font-black text-lg text-amber-900 flex items-center gap-2">
                                🔄 Breakthrough Guidance & Stagnation Cure
                            </h4>
                            <div className="bg-amber-50/80 p-3 rounded-xl border border-amber-200">
                                <div className="text-[11px] text-amber-800 uppercase font-bold">Expected Breakthrough Timing</div>
                                <div className="font-bold text-stone-900 text-sm mt-0.5">{data.lifeStagnation.breakthroughTiming}</div>
                            </div>
                            <p className="text-sm text-stone-700 leading-relaxed">{data.lifeStagnation.description}</p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                                {data.lifeStagnation.causes && data.lifeStagnation.causes.length > 0 && (
                                    <div className="bg-stone-50 p-3 rounded-xl border border-stone-200 space-y-1">
                                        <span className="text-xs font-bold text-stone-800 uppercase tracking-wide block">Underlying Blockages:</span>
                                        <ul className="space-y-1 text-xs text-stone-700">
                                            {data.lifeStagnation.causes.map((c, i) => (
                                                <li key={i} className="flex items-start gap-1.5">
                                                    <span className="text-amber-600 font-bold">•</span>
                                                    <span>{c}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                                {data.lifeStagnation.actionSteps && data.lifeStagnation.actionSteps.length > 0 && (
                                    <div className="bg-stone-50 p-3 rounded-xl border border-stone-200 space-y-1">
                                        <span className="text-xs font-bold text-stone-800 uppercase tracking-wide block">Empowerment Actions:</span>
                                        <ul className="space-y-1 text-xs text-stone-700">
                                            {data.lifeStagnation.actionSteps.map((a, i) => (
                                                <li key={i} className="flex items-start gap-1.5">
                                                    <span className="text-emerald-600 font-bold">✦</span>
                                                    <span>{a}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Career Suggestions */}
                    {data.careerSuggestions && data.careerSuggestions.length > 0 && (selectedTopic === "all" || selectedTopic === "careerSuggestions") && (
                        <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-4">
                            <h4 className="font-serif font-black text-lg text-amber-900 flex items-center gap-2">
                                💼 Cosmic Career Recommendations
                            </h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {data.careerSuggestions.map((c, i) => (
                                    <div key={i} className="bg-stone-50 p-4 rounded-xl border border-stone-200 space-y-2 hover:border-amber-400 transition">
                                        <div className="flex items-start justify-between gap-2">
                                            <h5 className="font-bold text-stone-900 text-sm">{c.title}</h5>
                                            <span className="text-xs bg-amber-200/90 text-amber-950 font-black px-2 py-0.5 rounded-md">
                                                {c.rating}
                                            </span>
                                        </div>
                                        <p className="text-xs text-stone-600 leading-relaxed">{c.why || c.subtitle}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Life Periods */}
                    {data.lifePeriods && data.lifePeriods.length > 0 && (selectedTopic === "all" || selectedTopic === "lifePeriods") && (
                        <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-4">
                            <h4 className="font-serif font-black text-lg text-amber-900 flex items-center gap-2">
                                ⏳ Favorable Life Ages & Period Strength
                            </h4>
                            <div className="space-y-3">
                                {data.lifePeriods.map((lp, i) => (
                                    <div key={i} className="bg-stone-50 p-4 rounded-xl border border-stone-200 space-y-2">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <span className="text-base">⏳</span>
                                                <h5 className="font-bold text-stone-900 text-sm">{lp.area}</h5>
                                                <span className="text-[11px] bg-amber-100 text-amber-900 font-bold px-2 py-0.5 rounded-md border border-amber-200">
                                                    {lp.strength}
                                                </span>
                                            </div>
                                            <span className="text-xs font-black text-stone-900 bg-white px-2.5 py-1 rounded-lg border border-stone-200 shadow-2xs">
                                                Ages {lp.ageStart} – {lp.ageEnd}
                                            </span>
                                        </div>
                                        <p className="text-xs text-stone-700 leading-relaxed">{lp.description}</p>
                                        {(lp.activatedBy || lp.maximize) && (
                                            <div className="text-[11px] text-stone-600 bg-white p-2.5 rounded-lg border border-stone-200/70 space-y-0.5">
                                                {lp.activatedBy && <div><strong>Planetary Triggers:</strong> {Array.isArray(lp.activatedBy) ? lp.activatedBy.join(", ") : lp.activatedBy}</div>}
                                                {lp.maximize && <div><strong>How to Maximize:</strong> {lp.maximize}</div>}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Raj Yogas */}
                    {data.rajYogas && data.rajYogas.length > 0 && (selectedTopic === "all" || selectedTopic === "rajYogas") && (
                        <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-4">
                            <h4 className="font-serif font-black text-lg text-amber-900 flex items-center gap-2">
                                ✨ BNN Raj Yogas & Special Combinations
                            </h4>
                            <div className="space-y-3">
                                {data.rajYogas.map((ry, i) => (
                                    <div key={i} className="bg-gradient-to-r from-amber-50 to-orange-50/50 p-4 rounded-xl border border-amber-200 space-y-1.5">
                                        <div className="flex items-center justify-between">
                                            <h5 className="font-bold text-amber-950 text-sm">{ry.name}</h5>
                                            <span className="text-[11px] bg-amber-200 text-amber-900 font-bold px-2 py-0.5 rounded-full">
                                                {ry.type}
                                            </span>
                                        </div>
                                        <p className="text-xs text-stone-700 leading-relaxed">{ry.description}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        );
    };

    return (
        <div className="space-y-6 text-stone-900">
            {/* Top Info Banner & Interactive Controls */}
            <div className={`p-5 rounded-3xl border transition-all ${
                isDobOnly 
                    ? "bg-amber-50/90 border-amber-300 text-amber-950 shadow-xs" 
                    : "bg-emerald-50/90 border-emerald-300 text-emerald-950 shadow-xs"
            }`}>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="flex items-start gap-3">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-xs shrink-0 ${
                            isDobOnly ? "bg-amber-200/80 border border-amber-400" : "bg-emerald-200/80 border border-emerald-400"
                        }`}>
                            {isDobOnly ? "📅" : "🌟"}
                        </div>
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                                    isDobOnly ? "bg-amber-200 border-amber-400 text-amber-950" : "bg-emerald-200 border-emerald-400 text-emerald-950"
                                }`}>
                                    {isDobOnly ? "DOB-Only Mode" : "Full Natal Mode"}
                                </span>
                                {userName && (
                                    <span className="text-xs font-bold text-stone-800">
                                        Native: <strong className="text-stone-950">{userName}</strong>
                                    </span>
                                )}
                                <span className="text-[11px] text-stone-600 font-semibold">
                                    &bull; {gender === "Female" ? "Female (Venus / Shukra)" : "Male (Jupiter / Guru)"}
                                </span>
                            </div>
                            <h3 className="text-base sm:text-lg font-serif font-black text-stone-900 mt-1">
                                {isDobOnly 
                                    ? `Bhrigu Nandi Nadi Karaka Chart &bull; DOB: ${userDob || "Not Provided"}`
                                    : `Complete Natal Chart &bull; DOB: ${userDob || "-"} &bull; Time: ${userTime || "-"} &bull; ${userLocationName || "Birth Location"}`
                                }
                            </h3>
                            <p className="text-xs text-stone-600 mt-0.5 max-w-2xl leading-relaxed">
                                {isDobOnly
                                    ? "BNN analyzes life events using Karaka combinations (Jupiter=Life, Venus=Spouse/Female Jeeva, Saturn=Profession) across 1-5-9 trines. Exact birth time is not required."
                                    : "Computed with exact birth time and geographic coordinates. Exact Ascendant (Lagna) and house cusps are fully active."
                                }
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={() => setShowEditDrawer(!showEditDrawer)}
                        className="px-4 py-2 bg-white hover:bg-stone-50 text-stone-900 border border-stone-300 font-bold rounded-xl text-xs transition-all shadow-2xs flex items-center gap-1.5 shrink-0 self-end sm:self-center cursor-pointer"
                    >
                        <span>{showEditDrawer ? "▲ Close Editor" : "✏️ Modify Birth Details"}</span>
                    </button>
                </div>

                {/* Collapsible Edit Drawer */}
                {showEditDrawer && (
                    <div className="mt-4 pt-4 border-t border-amber-200/80 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-2 text-xs">
                                <span className="font-bold text-stone-800">Calculation Basis:</span>
                                <div className="flex bg-white p-1 rounded-xl border border-stone-300">
                                    <button
                                        type="button"
                                        onClick={() => setIsDobOnly(true)}
                                        className={`px-3 py-1.5 rounded-lg font-bold transition ${
                                            isDobOnly ? "bg-amber-600 text-white shadow-xs" : "text-stone-600 hover:text-stone-900"
                                        }`}
                                    >
                                        Date of Birth Only
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setIsDobOnly(false)}
                                        className={`px-3 py-1.5 rounded-lg font-bold transition ${
                                            !isDobOnly ? "bg-emerald-600 text-white shadow-xs" : "text-stone-600 hover:text-stone-900"
                                        }`}
                                    >
                                        Full (DOB + Time + Place)
                                    </button>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={handleAutoFillFromKundaliForm}
                                className="px-3.5 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold rounded-xl border border-amber-300 text-xs transition shadow-2xs"
                            >
                                📥 Auto-Fill from Saved Kundali
                            </button>
                        </div>

                        {/* Input Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                            <div>
                                <label className="font-bold text-stone-700 block mb-1">Full Name</label>
                                <input
                                    type="text"
                                    value={userName}
                                    onChange={(e) => setUserName(e.target.value)}
                                    placeholder="Native Name"
                                    className="w-full bg-white border border-stone-300 rounded-xl p-2 font-medium text-stone-900 outline-none focus:ring-2 focus:ring-amber-500"
                                />
                            </div>
                            <div>
                                <label className="font-bold text-stone-700 block mb-1">Gender (Karaka)</label>
                                <select
                                    value={gender}
                                    onChange={(e) => setGender(e.target.value)}
                                    className="w-full bg-white border border-stone-300 rounded-xl p-2 font-medium text-stone-900 outline-none focus:ring-2 focus:ring-amber-500"
                                >
                                    <option value="Male">Male (Guru / Jupiter)</option>
                                    <option value="Female">Female (Shukra / Venus)</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                            <div>
                                <label className="font-bold text-stone-700 block mb-1">Date of Birth *</label>
                                <input
                                    type="date"
                                    value={userDob}
                                    onChange={(e) => setUserDob(e.target.value)}
                                    className="w-full bg-white border border-stone-300 rounded-xl p-2 font-medium text-stone-900 outline-none focus:ring-2 focus:ring-amber-500"
                                />
                            </div>
                            {!isDobOnly ? (
                                <div>
                                    <label className="font-bold text-stone-700 block mb-1">Time of Birth *</label>
                                    <input
                                        type="time"
                                        value={userTime}
                                        onChange={(e) => setUserTime(e.target.value)}
                                        className="w-full bg-white border border-stone-300 rounded-xl p-2 font-medium text-stone-900 outline-none focus:ring-2 focus:ring-amber-500"
                                    />
                                </div>
                            ) : (
                                <div className="flex items-center pt-5 text-stone-500 font-semibold italic text-[11px]">
                                    ℹ️ 12:00 PM standard ephemeris used in DOB-only mode.
                                </div>
                            )}
                        </div>

                        {!isDobOnly && (
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-1">
                                <div>
                                    <label className="font-bold text-stone-700 block mb-1">Location Name</label>
                                    <input
                                        type="text"
                                        value={userLocationName}
                                        onChange={(e) => setUserLocationName(e.target.value)}
                                        placeholder="e.g. New Delhi, India"
                                        className="w-full bg-white border border-stone-300 rounded-xl p-2 font-medium text-stone-900 outline-none focus:ring-2 focus:ring-amber-500"
                                    />
                                </div>
                                <div>
                                    <label className="font-bold text-stone-700 block mb-1">Latitude</label>
                                    <input
                                        type="number"
                                        step="0.0001"
                                        value={userLat}
                                        onChange={(e) => setUserLat(parseFloat(e.target.value))}
                                        placeholder="28.6139"
                                        className="w-full bg-white border border-stone-300 rounded-xl p-2 font-medium text-stone-900 outline-none focus:ring-2 focus:ring-amber-500"
                                    />
                                </div>
                                <div>
                                    <label className="font-bold text-stone-700 block mb-1">Longitude</label>
                                    <div className="flex gap-2">
                                        <input
                                            type="number"
                                            step="0.0001"
                                            value={userLon}
                                            onChange={(e) => setUserLon(parseFloat(e.target.value))}
                                            placeholder="77.2090"
                                            className="flex-1 bg-white border border-stone-300 rounded-xl p-2 font-medium text-stone-900 outline-none focus:ring-2 focus:ring-amber-500"
                                        />
                                        <button
                                            type="button"
                                            onClick={handleDetectLocation}
                                            disabled={locationDetecting}
                                            className="px-2.5 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold rounded-xl border border-amber-300 text-[11px] whitespace-nowrap disabled:opacity-50"
                                        >
                                            {locationDetecting ? "Detecting..." : "📍 GPS"}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="flex justify-end pt-2">
                            <button
                                type="button"
                                onClick={() => handleRecalculate(isDobOnly)}
                                disabled={recalculating}
                                className="px-5 py-2.5 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold rounded-xl transition shadow-md flex items-center gap-2 text-xs sm:text-sm disabled:opacity-50 cursor-pointer"
                            >
                                {recalculating ? (
                                    <>
                                        <span className="w-3.5 h-3.5 border-2 border-stone-950 border-t-transparent rounded-full animate-spin" />
                                        <span>Recalculating Nadi Chart...</span>
                                    </>
                                ) : (
                                    <>
                                        <RotateCcw className="w-4 h-4" />
                                        <span>Recalculate Nadi Chart</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Interactive Nadi Planetary Chart Grid (North / South Indian) */}
            <NadiChartGrid
                planetsBySign={nadiResult.nadi_data.planets_by_sign}
                retrogradePlanets={nadiResult.nadi_data.retrograde_planets}
                planetPositions={currentData?.planet_positions || data?.planet_positions}
                isDobOnly={isDobOnly}
            />

            {/* Elemental Trines and BNN Principles Two-Column */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 bg-white rounded-3xl shadow-sm p-6 border border-stone-200 space-y-4">
                    <div className="flex items-center justify-between border-b border-stone-200 pb-4">
                        <div>
                            <h3 className="font-serif font-black text-lg text-stone-900">
                                Comprehensive Nadi Analysis
                            </h3>
                            <p className="text-xs text-stone-500 mt-0.5">
                                Astrological synthesis based on classic Bhrigu Nandi Nadi principles
                            </p>
                        </div>
                        <div className="flex bg-stone-100 rounded-xl p-1 border border-stone-200 text-xs font-bold">
                            <button
                                onClick={() => handleGenderChange("Male")}
                                disabled={loading}
                                className={`px-3 py-1.5 rounded-lg transition ${gender === "Male" ? "bg-amber-600 text-white shadow-xs" : "text-stone-600 hover:text-stone-900"}`}
                            >
                                Male (Jupiter)
                            </button>
                            <button
                                onClick={() => handleGenderChange("Female")}
                                disabled={loading}
                                className={`px-3 py-1.5 rounded-lg transition ${gender === "Female" ? "bg-amber-600 text-white shadow-xs" : "text-stone-600 hover:text-stone-900"}`}
                            >
                                Female (Venus)
                            </button>
                        </div>
                    </div>

                    {loading ? (
                        <div className="py-20 text-center text-stone-400 animate-pulse font-medium">
                            Consulting the Nadi Granthas...
                        </div>
                    ) : (
                        <StructuredReadingRender data={nadiResult.reading} />
                    )}
                </div>

                {/* Right Side: Elemental Trines & Principles Cards */}
                <div className="space-y-6">
                    <div className="bg-white rounded-3xl shadow-sm p-6 border border-stone-200 space-y-4">
                        <div className="border-b border-stone-100 pb-3">
                            <h4 className="font-serif font-black text-stone-900 text-base">
                                Elemental Trines (1-5-9)
                            </h4>
                            <p className="text-xs text-stone-500 mt-0.5">Planets in same element share 100% directional influence.</p>
                        </div>

                        <div className="space-y-2.5 text-xs">
                            <div className="bg-orange-50/80 p-3 rounded-2xl border border-orange-200">
                                <div className="text-[11px] text-orange-900 font-bold uppercase tracking-wider mb-0.5">🔥 Fire (Dharma / Action)</div>
                                <div className="font-bold text-stone-900">{trines["Fire (1,5,9)"].join(", ") || "Empty"}</div>
                            </div>
                            <div className="bg-emerald-50/80 p-3 rounded-2xl border border-emerald-200">
                                <div className="text-[11px] text-emerald-900 font-bold uppercase tracking-wider mb-0.5">🌍 Earth (Artha / Wealth)</div>
                                <div className="font-bold text-stone-900">{trines["Earth (2,6,10)"].join(", ") || "Empty"}</div>
                            </div>
                            <div className="bg-sky-50/80 p-3 rounded-2xl border border-sky-200">
                                <div className="text-[11px] text-sky-900 font-bold uppercase tracking-wider mb-0.5">💨 Air (Kama / Intellect)</div>
                                <div className="font-bold text-stone-900">{trines["Air (3,7,11)"].join(", ") || "Empty"}</div>
                            </div>
                            <div className="bg-indigo-50/80 p-3 rounded-2xl border border-indigo-200">
                                <div className="text-[11px] text-indigo-900 font-bold uppercase tracking-wider mb-0.5">🌊 Water (Moksha / Spirit)</div>
                                <div className="font-bold text-stone-900">{trines["Water (4,8,12)"].join(", ") || "Empty"}</div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-3xl shadow-sm p-6 border border-stone-200 space-y-3">
                        <h4 className="font-serif font-black text-stone-900 text-base border-b border-stone-100 pb-2">
                            BNN Rules of Judgment
                        </h4>
                        <ul className="text-xs text-stone-700 space-y-2 leading-relaxed">
                            <li className="flex items-start gap-1.5">
                                <span className="text-amber-600 font-bold">&bull;</span>
                                <span><strong>Conjunctions:</strong> Same-sign planets merge traits completely.</span>
                            </li>
                            <li className="flex items-start gap-1.5">
                                <span className="text-amber-600 font-bold">&bull;</span>
                                <span><strong>Trines (1-5-9):</strong> Most potent harmonic support.</span>
                            </li>
                            <li className="flex items-start gap-1.5">
                                <span className="text-amber-600 font-bold">&bull;</span>
                                <span><strong>2nd Sign:</strong> Future events, incoming achievements.</span>
                            </li>
                            <li className="flex items-start gap-1.5">
                                <span className="text-amber-600 font-bold">&bull;</span>
                                <span><strong>12th Sign:</strong> Past life karma & foundation.</span>
                            </li>
                            <li className="flex items-start gap-1.5">
                                <span className="text-amber-600 font-bold">&bull;</span>
                                <span><strong>7th Sign:</strong> Complementary opposite or direct mirror.</span>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>

            {/* Ask a Question Section (BNN AI Oracle) */}
            <div id="qa-section" className="bg-white rounded-3xl shadow-sm p-6 border border-stone-200 space-y-4">
                <div className="border-b border-stone-100 pb-3">
                    <h3 className="font-serif font-black text-xl text-stone-900 flex items-center gap-2">
                        <span>📜</span> Ask a Question Based on Your Nadi Chart
                    </h3>
                    <p className="text-xs text-stone-600 mt-1">
                        Select a life category or type a customized query. The AI evaluates the answer using Bhrigu Nandi Nadi trinal mechanics.
                    </p>
                </div>

                <div className="space-y-4">
                    {/* Category Selector Buttons */}
                    <div>
                        <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block mb-2">Select Category</label>
                        <div className="flex flex-wrap gap-2">
                            {categories.map((c) => {
                                const IconComponent = CATEGORY_ICONS[c] || HelpCircle;
                                const isSelected = category === c;
                                return (
                                    <button
                                        key={c}
                                        onClick={() => setCategory(c)}
                                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                                            isSelected 
                                                ? "bg-amber-600 text-stone-950 shadow-xs" 
                                                : "bg-stone-100 hover:bg-stone-200 text-stone-700"
                                        }`}
                                    >
                                        <IconComponent className="w-3.5 h-3.5" />
                                        <span>{c}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Predefined Questions Bank */}
                    {category !== "Other" && PREDEFINED_QUESTIONS[category] && (
                        <div className="bg-amber-50/50 rounded-2xl border border-amber-200/80 p-3.5 space-y-2">
                            <span className="text-[11px] font-bold text-amber-900 uppercase tracking-wider block">
                                Recommended Question Bank (Click to Select)
                            </span>
                            <div className="flex flex-wrap gap-1.5 max-h-44 overflow-y-auto pr-1">
                                {PREDEFINED_QUESTIONS[category].map((q, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => setQuestion(q)}
                                        className={`text-xs px-3 py-1 rounded-full border transition cursor-pointer text-left ${
                                            question === q
                                                ? "bg-amber-600 text-white border-amber-600 font-bold"
                                                : "bg-white hover:bg-amber-100 text-stone-800 border-amber-200 font-medium"
                                        }`}
                                    >
                                        {q}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Question Input Field */}
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block">Your Question</label>
                        <div className="relative">
                            <textarea
                                value={question}
                                onChange={(e) => setQuestion(e.target.value)}
                                placeholder="Type or select a question to consult the Bhrigu Nandi Nadi..."
                                rows="3"
                                className="w-full bg-stone-50 border border-stone-300 rounded-2xl p-3.5 text-sm font-medium text-stone-900 outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white resize-none shadow-2xs"
                            />
                        </div>
                    </div>

                    <button
                        onClick={handleAskQuestion}
                        disabled={asking || !question.trim()}
                        className={`w-full py-3 rounded-2xl font-bold shadow-md transition flex justify-center items-center gap-2 text-sm cursor-pointer ${
                            asking || !question.trim()
                                ? "bg-stone-200 text-stone-400 cursor-not-allowed"
                                : "bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-stone-950 font-black shadow-amber-500/20"
                        }`}
                    >
                        {asking ? (
                            <>
                                <span className="w-4 h-4 border-2 border-stone-950 border-t-transparent rounded-full animate-spin" />
                                <span>Consulting the Palm Leaf Granthas...</span>
                            </>
                        ) : (
                            <>
                                <Send className="w-4 h-4" />
                                <span>Ask Question (Nadi Reading)</span>
                            </>
                        )}
                    </button>

                    {qaError && (
                        <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-xl text-xs font-medium">
                            {qaError}
                        </div>
                    )}

                    {/* Result Box */}
                    {qaResult && (
                        <div className="mt-4 bg-gradient-to-br from-amber-500/10 via-stone-900 to-stone-950 text-stone-100 rounded-3xl p-6 border border-amber-500/30 shadow-2xl relative overflow-hidden space-y-3">
                            <div className="flex items-center justify-between border-b border-amber-500/20 pb-2">
                                <h4 className="font-serif font-black text-amber-300 text-base flex items-center gap-2">
                                    <span>📜</span> Nadi Palm Leaf Interpretation
                                </h4>
                                <span className="text-[11px] bg-amber-500/20 text-amber-300 font-bold px-2 py-0.5 rounded-full border border-amber-400/30">
                                    BNN AI Synthesis
                                </span>
                            </div>
                            <div className="text-sm text-stone-200 leading-relaxed whitespace-pre-wrap">
                                {qaResult}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
