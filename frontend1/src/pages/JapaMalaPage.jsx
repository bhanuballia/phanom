import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Navigation from '../components/Navigation';
import { PYTHON_ASTRO_URL } from '../services/api';
import { useAuth } from '../context/AuthContext';

const CATEGORY_TRANSLATIONS = {
    "Navagraha (Planets)": "नवग्रह",
    "Hindu Deities": "हिन्दू देवी-देवता"
};

const MANTRAS = {
    "Navagraha (Planets)": [
        { name: "Sun (Surya)", hindiName: "सूर्य", mantra: "Om Ghrini Suryaya Namah", hindiMantra: "ॐ घृणि सूर्याय नमः" },
        { name: "Moon (Chandra)", hindiName: "चन्द्र", mantra: "Om Som Somaya Namah", hindiMantra: "ॐ सों सोमाय नमः" },
        { name: "Mars (Mangal)", hindiName: "मंगल", mantra: "Om Ang Angarakaya Namah", hindiMantra: "ॐ अं अंगारकाय नमः" },
        { name: "Mercury (Budh)", hindiName: "बुध", mantra: "Om Bum Budhaya Namah", hindiMantra: "ॐ बुं बुधाय नमः" },
        { name: "Jupiter (Guru)", hindiName: "बृहस्पति (गुरु)", mantra: "Om Brim Brihaspataye Namah", hindiMantra: "ॐ बृं बृहस्पतये नमः" },
        { name: "Venus (Shukra)", hindiName: "शुक्र", mantra: "Om Shum Shukraya Namah", hindiMantra: "ॐ शुं शुक्राय नमः" },
        { name: "Saturn (Shani)", hindiName: "शनि", mantra: "Om Sham Shanaischaraya Namah", hindiMantra: "ॐ शं शनैश्चराय नमः" },
        { name: "Rahu", hindiName: "राहु", mantra: "Om Ram Rahave Namah", hindiMantra: "ॐ रां राहवे नमः" },
        { name: "Ketu", hindiName: "केतु", mantra: "Om Kem Ketave Namah", hindiMantra: "ॐ कें केतवे नमः" }
    ],
    "Hindu Deities": [
        { name: "Lord Ganesha", hindiName: "भगवान गणेश", mantra: "Om Gam Ganapataye Namah", hindiMantra: "ॐ गं गणपतये नमः" },
        { name: "Lord Shiva", hindiName: "भगवान शिव", mantra: "Om Namah Shivaya", hindiMantra: "ॐ नमः शिवाय" },
        { name: "Lord Vishnu", hindiName: "भगवान विष्णु", mantra: "Om Namo Narayanaya", hindiMantra: "ॐ नमो नारायणाय" },
        { name: "Lord Krishna", hindiName: "भगवान कृष्ण", mantra: "Om Namo Bhagavate Vasudevaya", hindiMantra: "ॐ नमो भगवते वासुदेवाय" },
        { name: "Lord Rama", hindiName: "भगवान राम", mantra: "Om Shri Ramaya Namah", hindiMantra: "ॐ श्री रामाय नमः" },
        { name: "Lord Hanuman", hindiName: "भगवान हनुमान", mantra: "Om Hum Hanumate Namah", hindiMantra: "ॐ हुं हनुमते नमः" },
        { name: "Maa Durga", hindiName: "माँ दुर्गा", mantra: "Om Dum Durgayei Namah", hindiMantra: "ॐ दुं दुर्गायै नमः" },
        { name: "Maa Kali", hindiName: "माँ काली", mantra: "Om Krim Kalyai Namah", hindiMantra: "ॐ क्रीं काल्यै नमः" },
        { name: "Maa Saraswati", hindiName: "माँ सरस्वती", mantra: "Om Aim Saraswatyai Namah", hindiMantra: "ॐ ऐं सरस्वत्यै नमः" },
        { name: "Maa Lakshmi", hindiName: "माँ लक्ष्मी", mantra: "Om Shreem Mahalakshmiyei Namah", hindiMantra: "ॐ श्रीं महालक्ष्म्यै नमः" }
    ]
};

const LOCAL_STATS_KEY = 'japa_mala_local_stats';

export default function JapaMalaPage() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const profileId = user?._id || user?.id || 'my_profile';

    const [selectedCategory, setSelectedCategory] = useState("Hindu Deities");
    const [selectedMantra, setSelectedMantra] = useState(MANTRAS["Hindu Deities"][1]);
    const [showHindi, setShowHindi] = useState(false);

    const [count, setCount] = useState(0);
    const [isSessionActive, setIsSessionActive] = useState(false);
    const [elapsedSeconds, setElapsedSeconds] = useState(0);
    const [stats, setStats] = useState(null);
    const [isSaving, setIsSaving] = useState(false);

    // Audio / Voice Activity Detection (VAD) State
    const [isMicEnabled, setIsMicEnabled] = useState(false);
    const [micError, setMicError] = useState("");
    const [sensitivity, setSensitivity] = useState("Medium");
    const [audioVolume, setAudioVolume] = useState(0);
    const [isSpeakingUI, setIsSpeakingUI] = useState(false);

    // Auto-Chant State & Refs
    const [isAutoChanting, setIsAutoChanting] = useState(false);
    const isAutoChantingRef = useRef(false);
    const selectedMantraRef = useRef(selectedMantra);

    const timerRef = useRef(null);
    const chimeRef = useRef(null);
    const singleBellRef = useRef(null);

    // VAD Refs
    const audioContextRef = useRef(null);
    const analyserRef = useRef(null);
    const microphoneRef = useRef(null);
    const animationFrameRef = useRef(null);
    const isSpeakingRef = useRef(false);
    const silenceTimerRef = useRef(null);
    const sensitivityRef = useRef("Medium");

    useEffect(() => {
        selectedMantraRef.current = selectedMantra;
    }, [selectedMantra]);

    useEffect(() => {
        chimeRef.current = new Audio("/sounds/_Temple_Aarti_Sound_Ringtone.mp3");
        singleBellRef.current = new Audio("/sounds/templebell.mp3");

        fetchStats();
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
            stopMicrophone();
            stopAutoChant();
        };
    }, [profileId]);

    useEffect(() => {
        sensitivityRef.current = sensitivity;
    }, [sensitivity]);

    // Global Spacebar listener for manual chanting
    useEffect(() => {
        const onKeyDown = (e) => {
            if (e.code === 'Space' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
                e.preventDefault();
                handleTap(false);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, []);

    const getMantraEndpoints = (subpath) => [
        `${PYTHON_ASTRO_URL}/api/mantra${subpath}`,
        `https://pinak-bdvt.onrender.com/api/mantra${subpath}`,
        `/api/mantra${subpath}`
    ];

    const readLocalStats = () => {
        try {
            const raw = localStorage.getItem(LOCAL_STATS_KEY);
            return raw ? JSON.parse(raw) : { grand_total_chants: 0, mantra_stats: {} };
        } catch {
            return { grand_total_chants: 0, mantra_stats: {} };
        }
    };

    const fetchStats = async () => {
        const endpoints = getMantraEndpoints(`/stats/${encodeURIComponent(profileId)}`);
        for (const ep of endpoints) {
            try {
                const response = await fetch(ep);
                if (response.ok) {
                    const data = await response.json();
                    setStats(data);
                    return;
                }
            } catch {
                // try next
            }
        }
        setStats(readLocalStats());
    };

    const playViaAudioContext = async (url) => {
        if (!audioContextRef.current) return;
        try {
            if (!window.audioBuffers) window.audioBuffers = {};
            if (!window.audioBuffers[url]) {
                const response = await fetch(url);
                const arrayBuffer = await response.arrayBuffer();
                window.audioBuffers[url] = await audioContextRef.current.decodeAudioData(arrayBuffer);
            }
            const source = audioContextRef.current.createBufferSource();
            source.buffer = window.audioBuffers[url];
            source.connect(audioContextRef.current.destination);
            source.start(0);
        } catch (e) {
            console.error("AudioContext play failed", e);
        }
    };

    const handleTap = (isFromMic = false) => {
        if (!timerRef.current) {
            setIsSessionActive(true);
            timerRef.current = setInterval(() => {
                setElapsedSeconds(prev => prev + 1);
            }, 1000);
        }

        if (isFromMic === true) {
            playViaAudioContext("/sounds/templebell.mp3");
        } else {
            new Audio("/sounds/templebell.mp3").play().catch(() => {});
        }

        setCount(prev => {
            const next = prev + 1;
            if (next % 108 === 0) {
                if (isFromMic === true) {
                    playViaAudioContext("/sounds/_Temple_Aarti_Sound_Ringtone.mp3");
                } else if (chimeRef.current) {
                    chimeRef.current.currentTime = 0;
                    chimeRef.current.play().catch(() => {});
                }
            }
            return next;
        });
    };

    // --- Web Audio VAD Logic ---
    const toggleMicrophone = async () => {
        if (isMicEnabled) {
            stopMicrophone();
            return;
        }

        if (singleBellRef.current) {
            singleBellRef.current.play().then(() => {
                singleBellRef.current.pause();
                singleBellRef.current.currentTime = 0;
            }).catch(() => {});
        }

        if (chimeRef.current) {
            chimeRef.current.play().then(() => {
                chimeRef.current.pause();
                chimeRef.current.currentTime = 0;
            }).catch(() => {});
        }

        try {
            setMicError("");
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });

            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            audioContextRef.current = new AudioContextClass();

            analyserRef.current = audioContextRef.current.createAnalyser();
            analyserRef.current.fftSize = 512;
            analyserRef.current.smoothingTimeConstant = 0.8;

            microphoneRef.current = audioContextRef.current.createMediaStreamSource(stream);
            microphoneRef.current.connect(analyserRef.current);

            setIsMicEnabled(true);
            detectVoiceEnergy();
        } catch (err) {
            console.error("Mic access denied or unavailable", err);
            setMicError("Microphone access denied. Check browser permissions.");
        }
    };

    const stopMicrophone = () => {
        if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
        if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);

        if (microphoneRef.current) {
            microphoneRef.current.mediaStream.getTracks().forEach(track => track.stop());
            microphoneRef.current.disconnect();
            microphoneRef.current = null;
        }
        if (audioContextRef.current) {
            audioContextRef.current.close().catch(() => {});
            audioContextRef.current = null;
        }

        setIsMicEnabled(false);
        setAudioVolume(0);
        setIsSpeakingUI(false);
        isSpeakingRef.current = false;
    };

    const detectVoiceEnergy = () => {
        if (!analyserRef.current) return;

        const bufferLength = analyserRef.current.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        analyserRef.current.getByteFrequencyData(dataArray);

        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
            sum += dataArray[i];
        }
        const average = sum / bufferLength;
        setAudioVolume(average);

        let threshold = 20;
        if (sensitivityRef.current === "Low") threshold = 35;
        if (sensitivityRef.current === "High") threshold = 10;

        if (average > threshold) {
            if (!isSpeakingRef.current) {
                isSpeakingRef.current = true;
                setIsSpeakingUI(true);
            }
            if (silenceTimerRef.current) {
                clearTimeout(silenceTimerRef.current);
                silenceTimerRef.current = null;
            }
        } else {
            if (isSpeakingRef.current && !silenceTimerRef.current) {
                silenceTimerRef.current = setTimeout(() => {
                    isSpeakingRef.current = false;
                    setIsSpeakingUI(false);
                    handleTap(true);
                    silenceTimerRef.current = null;
                }, 800);
            }
        }

        animationFrameRef.current = requestAnimationFrame(detectVoiceEnergy);
    };

    // --- Auto-Chant Logic ---
    const speakNext = () => {
        if (!isAutoChantingRef.current) return;

        const current = selectedMantraRef.current;
        const textToSpeak = current.hindiMantra || current.mantra;
        const utterance = new SpeechSynthesisUtterance(textToSpeak);

        const voices = window.speechSynthesis.getVoices();
        const hindiVoice = voices.find(voice => voice.lang.includes('hi') || voice.lang.includes('IN'));
        if (hindiVoice) {
            utterance.voice = hindiVoice;
        }
        utterance.lang = 'hi-IN';
        utterance.rate = 0.85;

        utterance.onend = () => {
            if (!isAutoChantingRef.current) return;

            new Audio("/sounds/templebell.mp3").play().catch(() => {});

            setCount(prev => {
                const next = prev + 1;
                if (next % 108 === 0) {
                    new Audio("/sounds/_Temple_Aarti_Sound_Ringtone.mp3").play().catch(() => {});
                    stopAutoChant();
                    return next;
                }

                setTimeout(() => {
                    speakNext();
                }, 500);

                return next;
            });
        };

        utterance.onerror = () => {
            if (isAutoChantingRef.current) {
                setTimeout(() => speakNext(), 1000);
            }
        };

        window.speechSynthesis.speak(utterance);
    };

    const startAutoChant = () => {
        if (isAutoChanting) return;
        setIsAutoChanting(true);
        isAutoChantingRef.current = true;

        if (!timerRef.current) {
            setIsSessionActive(true);
            timerRef.current = setInterval(() => {
                setElapsedSeconds(prev => prev + 1);
            }, 1000);
        }

        speakNext();
    };

    const stopAutoChant = () => {
        setIsAutoChanting(false);
        isAutoChantingRef.current = false;
        if (typeof window !== 'undefined' && window.speechSynthesis) {
            window.speechSynthesis.cancel();
        }
    };

    const handleEndSession = async () => {
        if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
        }
        setIsSessionActive(false);
        setIsSaving(true);

        stopAutoChant();
        if (isMicEnabled) stopMicrophone();

        const payload = {
            user_id: profileId,
            mantra_name: selectedMantra.name,
            count: count,
            duration_seconds: elapsedSeconds
        };

        let savedToBackend = false;
        for (const ep of getMantraEndpoints('/log')) {
            try {
                const res = await fetch(ep, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload)
                });
                if (res.ok) {
                    savedToBackend = true;
                    break;
                }
            } catch {
                // try next
            }
        }

        if (savedToBackend) {
            await fetchStats();
        } else {
            // Persist locally so progress is never lost if backend is offline
            const local = readLocalStats();
            local.grand_total_chants = (local.grand_total_chants || 0) + count;
            if (!local.mantra_stats) local.mantra_stats = {};
            const prevM = local.mantra_stats[selectedMantra.name] || { total_chants: 0, total_sessions: 0 };
            local.mantra_stats[selectedMantra.name] = {
                total_chants: (prevM.total_chants || 0) + count,
                total_sessions: (prevM.total_sessions || 0) + 1
            };
            try {
                localStorage.setItem(LOCAL_STATS_KEY, JSON.stringify(local));
            } catch {
                // ignore storage errors
            }
            setStats(local);
        }

        setCount(0);
        setElapsedSeconds(0);
        setIsSaving(false);
    };

    const currentMalaCount = count % 108;
    const completedMalas = Math.floor(count / 108);
    const progressPercentage = (currentMalaCount / 108) * 100;

    const formatTime = (totalSeconds) => {
        const m = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
        const s = (totalSeconds % 60).toString().padStart(2, '0');
        return `${m}:${s}`;
    };

    const pulseScale = isMicEnabled ? 1 + (audioVolume / 150) : 1;
    const isActuallySpeaking = isMicEnabled && isSpeakingUI;

    return (
        <div className="min-h-screen flex flex-col bg-slate-950 text-slate-200 font-sans">
            <Navigation />

            <div
                className="flex-1 p-4 sm:p-6 flex flex-col relative bg-cover bg-center bg-fixed"
                style={{ backgroundImage: "url('/deities/japamala.png')" }}
            >
                <div className="absolute inset-0 bg-slate-900/10 backdrop-blur-[2px] z-0"></div>

                <div className="relative z-10 flex justify-between items-start mb-8 max-w-7xl mx-auto w-full">
                    <div className="max-w-3xl bg-slate-900/60 p-6 rounded-2xl border border-slate-700/50 backdrop-blur-sm shadow-xl">
                        <h1 className="text-3xl sm:text-4xl font-bold text-amber-500 flex items-center gap-3 mb-2">
                            <span className="text-4xl">📿</span> Digital Japa Mala
                        </h1>
                        <p className="text-orange-100 mt-1 text-base sm:text-lg font-medium">
                            A digital companion for your daily spiritual practice. Focus your mind and effortlessly track your chants.
                        </p>
                        <div className="mt-4 space-y-2 text-slate-200 text-sm">
                            <p className="flex items-start gap-2">
                                <span className="text-amber-500">👆</span>
                                <span><strong>Manual Chanting:</strong> Tap the large circle or press the Spacebar on your keyboard after each mantra.</span>
                            </p>
                            <p className="flex items-start gap-2">
                                <span className="text-amber-500">🎤</span>
                                <span><strong>Hands-Free Chanting:</strong> Enable your microphone, close your eyes, and just chant. The app intelligently listens and counts for you!</span>
                            </p>
                            <p className="flex items-start gap-2">
                                <span className="text-amber-500">🔔</span>
                                <span><strong>Milestones:</strong> A divine temple bell will automatically chime every 108 chants (1 complete Mala).</span>
                            </p>
                            <p className="flex items-start gap-2">
                                <span className="text-amber-500">🔊</span>
                                <span><strong>Auto-Chanting:</strong> Enable Auto-Chant Mode to automatically speak the Sanskrit mantra 108 times, with a bell sound on each count and a sacred completion chime when done.</span>
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={() => navigate('/')}
                        className="text-slate-300 hover:text-white bg-slate-900/60 px-3 py-1.5 rounded-lg border border-slate-700/60 text-sm font-semibold transition cursor-pointer shrink-0 ml-4"
                    >
                        ✕ Close
                    </button>
                </div>

                <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1 max-w-7xl mx-auto w-full">
                    {/* Left Sidebar */}
                    <div className="bg-slate-900/70 backdrop-blur-md border border-slate-800/50 rounded-2xl p-6 shadow-2xl flex flex-col justify-between">
                        <div>
                            <div className="flex justify-between items-center mb-4 border-b border-slate-700 pb-2">
                                <h2 className="text-xl font-bold text-slate-300">
                                    {showHindi ? "मंत्र चुनें" : "Select Mantra"}
                                </h2>
                                <button
                                    onClick={() => setShowHindi(!showHindi)}
                                    className="text-xs font-bold bg-slate-800 hover:bg-slate-700 text-amber-500 px-3 py-1 rounded-full border border-slate-700 transition-colors shadow-sm cursor-pointer"
                                >
                                    {showHindi ? "English" : "हिंदी"}
                                </button>
                            </div>

                            <label className="block text-sm font-medium text-slate-400 mb-1">
                                {showHindi ? "श्रेणी" : "Category"}
                            </label>
                            <select
                                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-slate-200 mb-4 focus:outline-none focus:border-amber-500"
                                value={selectedCategory}
                                onChange={(e) => {
                                    setSelectedCategory(e.target.value);
                                    setSelectedMantra(MANTRAS[e.target.value][0]);
                                }}
                                disabled={isSessionActive}
                            >
                                {Object.keys(MANTRAS).map(cat => (
                                    <option key={cat} value={cat}>
                                        {showHindi ? CATEGORY_TRANSLATIONS[cat] : cat}
                                    </option>
                                ))}
                            </select>

                            <label className="block text-sm font-medium text-slate-400 mb-1">
                                {showHindi ? "देवता / ग्रह" : "Deity / Planet"}
                            </label>
                            <select
                                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-slate-200 focus:outline-none focus:border-amber-500"
                                value={selectedMantra.name}
                                onChange={(e) => {
                                    const m = MANTRAS[selectedCategory].find(x => x.name === e.target.value);
                                    if (m) setSelectedMantra(m);
                                }}
                                disabled={isSessionActive}
                            >
                                {MANTRAS[selectedCategory].map(m => (
                                    <option key={m.name} value={m.name}>
                                        {showHindi ? m.hindiName : m.name}
                                    </option>
                                ))}
                            </select>

                            <div className="mt-8 bg-slate-950 p-4 rounded-xl border border-slate-800">
                                <div className="flex justify-between items-center mb-3 border-b border-slate-800 pb-2">
                                    <div className="text-sm font-bold text-slate-400">
                                        {showHindi ? "वर्तमान मंत्र:" : "Current Mantra:"}
                                    </div>
                                </div>
                                <div className={`text-xl text-amber-400 font-bold text-center ${showHindi ? 'font-sans' : 'italic'}`}>
                                    "{showHindi ? selectedMantra.hindiMantra : selectedMantra.mantra}"
                                </div>
                            </div>
                        </div>

                        <div className="mt-8">
                            <h2 className="text-lg font-bold text-slate-300 mb-4 border-b border-slate-700 pb-2">Your Progress</h2>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-slate-800 p-4 rounded-xl text-center">
                                    <div className="text-3xl font-black text-amber-500">{stats?.grand_total_chants || 0}</div>
                                    <div className="text-xs text-slate-400 uppercase tracking-wider mt-1">Total Chants</div>
                                </div>
                                <div className="bg-slate-800 p-4 rounded-xl text-center">
                                    <div className="text-3xl font-black text-indigo-400">
                                        {stats?.mantra_stats?.[selectedMantra.name]?.total_sessions || 0}
                                    </div>
                                    <div className="text-xs text-slate-400 uppercase tracking-wider mt-1">Sessions</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Center - The Digital Mala */}
                    <div className="lg:col-span-2 bg-slate-900/80 backdrop-blur-md border border-slate-800/50 rounded-2xl p-6 sm:p-8 shadow-2xl flex flex-col items-center justify-center relative overflow-hidden min-h-[540px]">
                        {/* Top Bar: Timer, Completed Malas & Controls */}
                        <div className="w-full flex flex-wrap justify-between items-center gap-3 mb-4 z-10">
                            <div className="flex items-center gap-4">
                                <div className="flex items-center gap-2">
                                    <div className={`w-3 h-3 rounded-full ${isSessionActive ? 'bg-red-500 animate-pulse' : 'bg-slate-600'}`}></div>
                                    <span className="font-mono text-xl text-slate-300">{formatTime(elapsedSeconds)}</span>
                                </div>
                                <div className="text-slate-400 font-medium text-sm sm:text-base">
                                    Completed Malas: <span className="text-amber-500 font-bold text-lg">{completedMalas}</span>
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-2 sm:gap-3 items-center">
                                {isMicEnabled && (
                                    <select
                                        className="bg-slate-800 border border-slate-700 rounded-lg p-1.5 text-xs text-slate-300 focus:outline-none focus:border-amber-500"
                                        value={sensitivity}
                                        onChange={(e) => setSensitivity(e.target.value)}
                                    >
                                        <option value="Low">Low Sens.</option>
                                        <option value="Medium">Med Sens.</option>
                                        <option value="High">High Sens.</option>
                                    </select>
                                )}
                                <button
                                    onClick={toggleMicrophone}
                                    disabled={isAutoChanting}
                                    className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all shadow flex items-center gap-2 cursor-pointer ${isMicEnabled ? 'bg-red-600 hover:bg-red-700 text-white animate-pulse' : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'} ${isAutoChanting ? 'opacity-50 cursor-not-allowed' : ''}`}
                                >
                                    {isMicEnabled ? "🛑 Stop Mic" : "🎤 Hands-Free Mode"}
                                </button>
                                <button
                                    onClick={isAutoChanting ? stopAutoChant : startAutoChant}
                                    disabled={isMicEnabled}
                                    className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all shadow flex items-center gap-2 cursor-pointer ${isAutoChanting ? 'bg-amber-600 hover:bg-amber-700 text-white animate-pulse' : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'} ${isMicEnabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                                >
                                    {isAutoChanting ? "🛑 Stop Auto-Chant" : "🔊 Auto-Chant 108x"}
                                </button>
                            </div>
                        </div>

                        {micError && (
                            <div className="text-xs text-red-400 bg-red-950/90 border border-red-800 px-3 py-2 rounded-lg mb-4 z-10">
                                {micError}
                            </div>
                        )}

                        {/* The Big Button & Progress Ring */}
                        <div className="relative w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center my-6">
                            {/* Audio Visualizer Glow */}
                            <div
                                className="absolute inset-0 rounded-full bg-amber-500/20 blur-xl transition-transform duration-75 pointer-events-none"
                                style={{ transform: `scale(${pulseScale})`, opacity: isMicEnabled ? 1 : 0 }}
                            />

                            {/* SVG Progress Ring */}
                            <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none z-10" viewBox="0 0 100 100">
                                <circle cx="50" cy="50" r="45" fill="none" stroke="#1e293b" strokeWidth="4" />
                                <circle
                                    cx="50" cy="50" r="45" fill="none" stroke="#f59e0b" strokeWidth="4"
                                    strokeDasharray="283" strokeDashoffset={283 - (283 * progressPercentage) / 100}
                                    strokeLinecap="round" className="transition-all duration-300 ease-out"
                                />
                            </svg>

                            {/* Interactive Tap Area */}
                            <button
                                onClick={() => handleTap(false)}
                                className={`w-60 h-60 sm:w-64 sm:h-64 rounded-full bg-gradient-to-br border-4 shadow-[0_0_50px_rgba(0,0,0,0.5)] flex flex-col items-center justify-center active:scale-95 transition-all group z-20 cursor-pointer
                                    ${isActuallySpeaking ? 'from-amber-900 to-amber-950 border-amber-600 scale-105 shadow-[0_0_80px_rgba(245,158,11,0.4)]' : 'from-slate-800 to-slate-900 border-slate-700'}
                                `}
                            >
                                <span className="text-7xl font-black text-transparent bg-clip-text bg-gradient-to-br from-amber-200 to-amber-500 mb-2 group-active:scale-90 transition-transform">
                                    {currentMalaCount}
                                </span>
                                <span className="text-slate-500 text-sm font-medium tracking-widest uppercase">/ 108</span>
                                {isMicEnabled && (
                                    <span className="absolute bottom-10 text-xs font-bold text-amber-500/70 uppercase tracking-widest animate-pulse">
                                        {isActuallySpeaking ? "Hearing Voice..." : "Listening..."}
                                    </span>
                                )}
                            </button>
                        </div>

                        {/* End Session Button */}
                        {count > 0 && (
                            <button
                                onClick={handleEndSession}
                                disabled={isSaving}
                                className="px-8 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-full transition-colors border border-slate-600 shadow-lg mt-4 flex items-center gap-2 z-10 cursor-pointer"
                            >
                                {isSaving ? "Saving..." : "End Session & Save"}
                            </button>
                        )}

                        {count === 0 && !isMicEnabled && (
                            <div className="text-orange-100 mt-4 text-base sm:text-lg text-center z-10">
                                Tap the circle or press Spacebar to begin chanting. <br />
                                A bell will chime after 108 chants.
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
