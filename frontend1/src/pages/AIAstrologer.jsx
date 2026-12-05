import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { SUPPORTED_LANGUAGES } from '../utils/siteTranslations';
import Navigation from '../components/Navigation';
import PlaceAutocomplete from '../components/PlaceAutocomplete';
import ZodiacRectSign from '../components/ZodiacRectSign';
import { API_BASE_URL, PYTHON_ASTRO_URL } from '../services/api';
import { FeatureDetector } from '../utils/browserCompatibility';
import VedAstroChatClient from '../utils/vedastroChat';
import { PRESET_QUESTIONS, CHAT_TOPICS } from '../data/chatPresets';
import {
    Send,
    Sparkles,
    X,
    Volume2,
    VolumeX,
    User,
    Bot,
    Mic,
    MicOff,
    Trash2,
    ChevronRight,
    BookOpen,
    Plus,
    Copy,
    Check,
    RefreshCcw,
    Download,
    Square,
    MessageSquare,
    History,
    PhoneCall,
    Compass,
    ShieldCheck,
    Globe,
    Menu
} from 'lucide-react';

const ASTROLOGER_NAMES = ['Acharya Siddarth', 'Pandit ChandraShekar', 'Acharya Vikas', 'Jyotishi Anurag', 'Vidushi Sonika', 'Acharya Devesh'];
const SESSIONS_STORAGE_KEY = 'ai_astrologer_sessions_v1';

const TOPIC_QUESTIONS = [
    {
        id: 'marriage',
        label: '💍 Marriage',
        questions: [
            'When will I get married according to my Kundali?',
            'Will I have a love marriage or an arranged marriage?',
            'Is there any Mangal Dosha or delay in my 7th house?',
            'What will my future life partner be like?',
            'What Vedic remedy helps remove obstacles to marriage?'
        ]
    },
    {
        id: 'career',
        label: '💼 Career',
        questions: [
            'Which career field suits my 10th house and Lagna best?',
            'When will I get a job promotion or salary hike?',
            'Should I change my current job this year?',
            'Which planetary Dasha brings my biggest career breakthrough?'
        ]
    },
    {
        id: 'govt_job',
        label: '🏛️ Government Job',
        questions: [
            'Do I have Government Job (Sarkari Naukri) yoga in my chart?',
            'Are Sun, Saturn, and Jupiter strong enough for civil services?',
            'When is my best window to clear competitive government exams?',
            'What remedy strengthens Sun for government authority?'
        ]
    },
    {
        id: 'business',
        label: '🏢 Business',
        questions: [
            'Is business better than a job for my birth chart?',
            'Which business sector will bring me maximum profit?',
            'Is partnership business favorable for me or solo venture?',
            'When is the most auspicious Dasha to start my own business?'
        ]
    },
    {
        id: 'finance',
        label: '💰 Finance',
        questions: [
            'Do I have strong Dhan Yoga or wealth accumulation in my chart?',
            'When will my financial condition improve significantly?',
            'Will I be able to clear my debts and loans soon?',
            'Is this a good period to invest in property or real estate?'
        ]
    },
    {
        id: 'love',
        label: '❤️ Love Affairs',
        questions: [
            'Will my current love relationship lead to marriage?',
            'Is my partner loyal and emotionally compatible with me?',
            'Will reconciliation happen after separation?',
            'What planetary transit is affecting my love life right now?'
        ]
    },
    {
        id: 'health',
        label: '🩺 Health',
        questions: [
            'What health areas should I be careful about from my 6th house?',
            'Why am I experiencing stress or low energy lately?',
            'When will my current health challenges start improving?',
            'Which daily spiritual practice or mantra supports vitality?'
        ]
    },
    {
        id: 'foreign',
        label: '✈️ Foreign Travel',
        questions: [
            'Is foreign travel or overseas settlement indicated in my chart?',
            'When will my visa or abroad opportunity get approved?',
            'Is my 12th house favorable for working or studying abroad?',
            'Which country direction is most auspicious for my growth?'
        ]
    },
    {
        id: 'spiritual',
        label: '🕉️ Spiritual',
        questions: [
            'Which Ishta Devata (personal deity) should I worship?',
            'Which gemstone is truly suitable for my Lagna?',
            'What daily mantra or Japa Mala practice is best for my Dasha?',
            'What are my key past-life karmic lessons (Rahu-Ketu axis)?'
        ]
    }
];

const LANG_TO_SPEECH_LOCALE = {
    en: 'en-IN',
    hi: 'hi-IN',
    bn: 'bn-IN',
    ta: 'ta-IN',
    te: 'te-IN',
    kn: 'kn-IN',
    gu: 'gu-IN',
    mr: 'mr-IN',
    ml: 'ml-IN',
    pa: 'pa-IN',
    sa: 'hi-IN'
};

// Safe browser-native HTML sanitizer (strips script/iframe/on* handlers & javascript: URLs)
function sanitizeHtml(dirty) {
    if (!dirty || typeof dirty !== 'string') return '';
    try {
        const doc = new DOMParser().parseFromString(dirty, 'text/html');
        doc.querySelectorAll('script, iframe, object, embed, style, link, meta').forEach((el) => el.remove());
        doc.querySelectorAll('*').forEach((el) => {
            Array.from(el.attributes).forEach((attr) => {
                const name = attr.name.toLowerCase();
                const val = (attr.value || '').trim().toLowerCase();
                if (name.startsWith('on') || ((name === 'href' || name === 'src') && val.startsWith('javascript:'))) {
                    el.removeAttribute(attr.name);
                }
            });
        });
        return doc.body.innerHTML;
    } catch {
        return dirty.replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }
}

function normalizeDob(rawDob) {
    if (!rawDob) return '';
    const str = String(rawDob).trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(str)) return str.slice(0, 10);
    const d = new Date(str);
    if (!Number.isNaN(d.getTime())) return d.toISOString().slice(0, 10);
    return str;
}

// Fetch real D1 chart + Dasha from Python Astrology Engine
async function fetchRealHoroscope(person) {
    const cleanDate = normalizeDob(person?.dob);
    if (!cleanDate) return null;
    const payload = {
        name: person.name || 'User',
        date: cleanDate,
        time: person.tob || '12:00',
        lat: Number(person.lat || 28.6139),
        lon: Number(person.lon || 77.2090),
        tz_offset: 5.5
    };
    const endpoints = [
        `${PYTHON_ASTRO_URL}/api/report/data`,
        'https://pinak-bdvt.onrender.com/api/report/data'
    ];
    for (const url of endpoints) {
        try {
            const res = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (res.ok) return await res.json();
        } catch {
            // try next
        }
    }
    return null;
}

// Guardrail: Abusive word + Off-topic (non-Vedic astrology) filter
const ABUSIVE_REGEX = /\b(fuck|fucking|shit|bitch|bastard|asshole|dick|pussy|cunt|whore|slut|idiot|stupid|moron|madarchod|behenchod|bhenchod|bhosdike|chutiya|gandu|harami|kamina|kutte|kutta|randi|saala|sala|bc|mc)\b/i;

const ASTRO_KEYWORDS_REGEX = /\b(astrolog|vedic|jyotish|kundali|kundli|horoscope|chart|lagna|rashi|rasi|nakshatra|dasha|mahadasha|antardasha|planet|graha|sun|moon|mars|mercury|jupiter|venus|saturn|rahu|ketu|house|bhava|yoga|dosha|mangal|kaal sarp|pitru|sade sati|marriage|vivah|shadi|love|relationship|partner|career|job|government|sarkari|business|finance|wealth|money|debt|loan|health|foreign|visa|travel|abroad|vastu|numerology|tarot|palmistry|prashna|prasna|ashtamangala|panchang|muhurta|muhurt|mantra|japa|remedy|upaya|parihara|gemstone|ratna|rudraksha|puja|pooja|festival|spiritual|karma|dharma|god|deity|shiva|vishnu|ganesha|hanuman|durga|lakshmi|krishna|rama|namaste|hello|hi|help|future|luck|destiny|birth|zodiac|aries|taurus|gemini|cancer|leo|virgo|libra|scorpio|sagittarius|capricorn|aquarius|pisces)\b/i;

const OFF_TOPIC_REGEX = /\b(python|javascript|react|html|css|sql|code|coding|program|algorithm|cricket|ipl|football|fifa|movie|bollywood|hollywood|netflix|song|lyrics|recipe|cook|biryani|pizza|politics|election|minister|parliament|stock price|bitcoin|crypto|weather forecast|homework|algebra|calculus|physics|chemistry)\b/i;

function checkGuardrail(text) {
    if (!text) return null;
    if (ABUSIVE_REGEX.test(text)) {
        return {
            blocked: true,
            reason: 'abusive',
            reply: '🙏 Please maintain a respectful and peaceful tone in this sacred Vedic astrology space. I cannot respond to abusive or inappropriate language. You are welcome to ask any respectful question about your Kundali, Dasha, Marriage, Career, or Remedies.'
        };
    }
    if (OFF_TOPIC_REGEX.test(text) && !ASTRO_KEYWORDS_REGEX.test(text)) {
        return {
            blocked: true,
            reason: 'off_topic',
            reply: '🕉️ Namaste! I am a dedicated Vedic Astrology (Jyotish Shastra) AI guide, so I can only answer questions related to Kundali, Planetary Yogas, Dasha, Marriage, Career, Finance, Health, Vastu, Numerology, Panchang, and Vedic Remedies. Please select a topic below or ask an astrology question!'
        };
    }
    return null;
}

function buildSmartFollowUps(topic, lastText = '') {
    const lower = (lastText || '').toLowerCase();
    if (lower.includes('marriage') || lower.includes('love') || topic === 'love') {
        return [
            'When is the most auspicious window for marriage?',
            'What planetary yogas affect my 7th house?',
            'What Vedic remedy strengthens relationship harmony?'
        ];
    }
    if (lower.includes('career') || lower.includes('job') || lower.includes('money') || topic === 'career') {
        return [
            'When does my next favourable career Dasha begin?',
            'Is business or job better suited to my 10th house?',
            'What mantra or Parihara removes career obstacles?'
        ];
    }
    return [
        'Which planet is strongest in my Lagna chart right now?',
        'What does my current Mahadasha & Antardasha indicate?',
        'Suggest a simple daily mantra or Vedic remedy for me.'
    ];
}

const TypewriterStream = ({ text, stopFlagRef, onComplete }) => {
    const [displayed, setDisplayed] = useState('');
    const [idx, setIdx] = useState(0);
    const words = useMemo(() => (text ? text.split(' ') : []), [text]);

    useEffect(() => {
        if (stopFlagRef?.current) {
            setDisplayed(text);
            onComplete?.();
            return;
        }
        if (idx < words.length) {
            const timer = setTimeout(() => {
                setDisplayed((prev) => prev + (idx === 0 ? '' : ' ') + words[idx]);
                setIdx((prev) => prev + 1);
            }, 22);
            return () => clearTimeout(timer);
        } else {
            onComplete?.();
        }
    }, [idx, words, text, stopFlagRef, onComplete]);

    return (
        <span className="text-stone-800 leading-relaxed text-sm sm:text-[15px]">
            {displayed}
            {idx < words.length && !stopFlagRef?.current && (
                <span className="inline-block w-1.5 h-4 bg-purple-600 ml-1 rounded-full animate-pulse align-middle" />
            )}
        </span>
    );
};

export default function AIAstrologer() {
    const { isAuthenticated, user } = useAuth();
    const { currentLang, changeLanguage } = useLanguage();

    // Persona & Sidebar UI
    const [astrologerName] = useState(() => ASTROLOGER_NAMES[Math.floor(Math.random() * ASTROLOGER_NAMES.length)]);
    const [sidebarOpen, setSidebarOpen] = useState(false);

    // Multi-session persistent chat history
    const [sessions, setSessions] = useState(() => {
        try {
            const raw = localStorage.getItem(SESSIONS_STORAGE_KEY);
            return raw ? JSON.parse(raw) : [];
        } catch {
            return [];
        }
    });
    const [activeSessionId, setActiveSessionId] = useState(() => {
        try {
            const raw = localStorage.getItem(SESSIONS_STORAGE_KEY);
            const parsed = raw ? JSON.parse(raw) : [];
            return parsed[0]?.id || `session_${Date.now()}`;
        } catch {
            return `session_${Date.now()}`;
        }
    });

    const [messages, setMessages] = useState([]);
    const [inputText, setInputText] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [voiceEnabled, setVoiceEnabled] = useState(false);
    const [jarvisMode, setJarvisMode] = useState(false);
    const [liveTranscript, setLiveTranscript] = useState('');
    const [selectedTopic, setSelectedTopic] = useState('marriage');
    const [showPresetQuestions, setShowPresetQuestions] = useState(true);
    const [copiedId, setCopiedId] = useState(null);
    const [lastUserPrompt, setLastUserPrompt] = useState(null);

    // Horoscope profiles + Real Chart Data
    const [savedHoroscopes, setSavedHoroscopes] = useState([]);
    const [selectedHoroscope, setSelectedHoroscope] = useState(null);
    const [realChartData, setRealChartData] = useState(null);
    const [loadingChart, setLoadingChart] = useState(false);
    const [isAddPersonOpen, setIsAddPersonOpen] = useState(false);
    const [newPerson, setNewPerson] = useState({
        name: '',
        dob: '',
        tob: '12:00',
        pob: 'New Delhi, India',
        lat: 28.6139,
        lon: 77.2090,
        gender: 'Male'
    });

    const messagesEndRef = useRef(null);
    const vedastroChatRef = useRef(null);
    const stopGenerationRef = useRef(false);
    const recognitionRef = useRef(null);
    const jarvisModeRef = useRef(false);
    const isSpeakingRef = useRef(false);
    const handleSendRef = useRef(null);

    // Initialize VedAstro Chat Client
    useEffect(() => {
        vedastroChatRef.current = new VedAstroChatClient({
            userId: isAuthenticated && user ? user._id : `Guest-${Math.floor(Math.random() * 1000)}`,
            apiUrl: `${API_BASE_URL}/chatbot`
        });
    }, [isAuthenticated, user]);

    // Load user's chart or saved worksheetData
    useEffect(() => {
        if (savedHoroscopes.length > 0) return;

        if (isAuthenticated && user && (user.dateOfBirth || user.dob)) {
            const me = {
                id: 'me',
                name: `${user.name || 'My'} Chart`,
                dob: normalizeDob(user.dateOfBirth || user.dob),
                tob: user.timeOfBirth || user.tob || '12:00',
                pob: user.placeOfBirth || user.pob || 'New Delhi, India',
                lat: 28.6139,
                lon: 77.2090,
                gender: user.gender || 'Male',
                isMe: true
            };
            setSavedHoroscopes([me]);
            setSelectedHoroscope(me);
            return;
        }

        // Check localStorage worksheetData from Kundali page
        try {
            const ws = localStorage.getItem('worksheetData');
            if (ws) {
                const parsed = JSON.parse(ws);
                const bd = parsed.basic_details || {};
                if (bd.birth_date || bd.date || bd.Date) {
                    const fromWs = {
                        id: 'saved_kundali',
                        name: bd.name || 'Saved Kundali',
                        dob: bd.birth_date || bd.date || bd.Date,
                        tob: bd.birth_time || bd.time || bd.Time || '12:00',
                        pob: bd.birth_place || bd.location_name || 'India',
                        lat: bd.lat || 28.6139,
                        lon: bd.lon || 77.2090,
                        gender: bd.gender || 'Male'
                    };
                    setSavedHoroscopes([fromWs]);
                    setSelectedHoroscope(fromWs);
                    setRealChartData(parsed);
                }
            }
        } catch {
            // ignore
        }
    }, [isAuthenticated, user, savedHoroscopes.length]);

    // Fetch real Kundali & Dasha whenever selectedHoroscope changes
    useEffect(() => {
        if (!selectedHoroscope?.dob) return;
        let cancelled = false;
        const loadChart = async () => {
            setLoadingChart(true);
            const data = await fetchRealHoroscope(selectedHoroscope);
            if (!cancelled && data) {
                setRealChartData(data);
            }
            if (!cancelled) setLoadingChart(false);
        };
        loadChart();
        return () => { cancelled = true; };
    }, [selectedHoroscope]);

    // Load active session messages or create welcome message
    useEffect(() => {
        const existing = sessions.find((s) => s.id === activeSessionId);
        if (existing && existing.messages?.length > 0) {
            setMessages(existing.messages);
        } else {
            setMessages([
                {
                    id: `welcome_${Date.now()}`,
                    isBot: true,
                    text: `Namaste! I am ${astrologerName}, your Vedic AI Astrologer. Select or add your birth chart on the left, and ask me anything about your Kundali, Dasha, Marriage, Career, or Remedies.`,
                    timestamp: new Date().toISOString(),
                    followUpQuestions: buildSmartFollowUps('horoscope'),
                    isWelcome: true
                }
            ]);
        }
    }, [activeSessionId]);

    // Persist active session to localStorage whenever messages change
    useEffect(() => {
        if (!messages || messages.length === 0) return;
        const firstUserMsg = messages.find((m) => !m.isBot);
        const title = firstUserMsg
            ? firstUserMsg.text.slice(0, 38) + (firstUserMsg.text.length > 38 ? '…' : '')
            : 'New Consultation';

        setSessions((prev) => {
            const exists = prev.some((s) => s.id === activeSessionId);
            const updated = exists
                ? prev.map((s) =>
                    s.id === activeSessionId
                        ? { ...s, title, updatedAt: new Date().toISOString(), messages: messages.slice(-40) }
                        : s
                )
                : [{ id: activeSessionId, title, updatedAt: new Date().toISOString(), messages: messages.slice(-40) }, ...prev].slice(0, 15);
            try {
                localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(updated));
            } catch {
                // ignore quota errors
            }
            return updated;
        });
    }, [messages, activeSessionId]);

    // Auto-scroll
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isGenerating]);

    // Sync SpeechRecognition language + Vedic JARVIS continuous wake-word mode
    useEffect(() => {
        if (!FeatureDetector.supportsSpeechRecognition()) return;
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = LANG_TO_SPEECH_LOCALE[currentLang] || 'en-IN';

        recognition.onstart = () => setIsListening(true);
        recognition.onend = () => {
            setIsListening(false);
            // Auto-restart in Vedic JARVIS mode when AI is not speaking
            if (jarvisModeRef.current && !isSpeakingRef.current) {
                setTimeout(() => {
                    if (jarvisModeRef.current && !isSpeakingRef.current) {
                        try {
                            recognition.start();
                        } catch {
                            // already started
                        }
                    }
                }, 400);
            }
        };

        recognition.onresult = (event) => {
            if (isSpeakingRef.current) return;
            let interim = '';
            let finalText = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
                const t = event.results[i][0].transcript;
                if (event.results[i].isFinal) finalText += t;
                else interim += t;
            }
            if (interim) setLiveTranscript(interim.trim());

            if (finalText.trim()) {
                setLiveTranscript('');
                let cleaned = finalText.trim();
                // Strip optional wake words ("Hey Guruji", "Namaste", "Acharya", "Jarvis")
                cleaned = cleaned.replace(/^(hey\s+)?(guruji|guru|acharya|jarvis|namaste)[,\s]*/i, '').trim();
                if (cleaned.length > 2) {
                    setInputText(cleaned);
                    handleSendRef.current?.(cleaned);
                }
                if (!jarvisModeRef.current) {
                    try { recognition.stop(); } catch {}
                }
            }
        };

        recognitionRef.current = recognition;
        return () => {
            try { recognition.stop(); } catch {}
        };
    }, [currentLang]);

    const toggleJarvisMode = () => {
        if (!recognitionRef.current) {
            alert('Voice recognition is not supported in this browser. Please use Chrome or Edge.');
            return;
        }
        if (jarvisMode) {
            jarvisModeRef.current = false;
            setJarvisMode(false);
            setLiveTranscript('');
            try { recognitionRef.current.stop(); } catch {}
            if (window.speechSynthesis) window.speechSynthesis.cancel();
        } else {
            jarvisModeRef.current = true;
            setJarvisMode(true);
            setVoiceEnabled(true);
            try { recognitionRef.current.start(); } catch {}
        }
    };

    // Extract real Lagna, Moon Sign, Current Dasha from realChartData
    const chartSummary = useMemo(() => {
        if (!realChartData) return null;
        const houses = realChartData.chart?.houses || realChartData.charts?.houses || realChartData.charts?.d1?.houses;
        const lagna = houses?.[1]?.sign_name || houses?.['1']?.sign_name || realChartData.ascendant_sign || null;
        const moonPos = (realChartData.planet_positions || []).find((p) => p.planet === 'Moon' || p.name === 'Moon');
        const moonSign = moonPos?.sign || realChartData.moon_sign || null;
        const moonNak = moonPos?.nakshatra || null;
        const currentDasha = realChartData.dasha?.current_mahadasha || realChartData.vimshottari_dasha?.current_mahadasha || null;
        return { houses, lagna, moonSign, moonNak, currentDasha };
    }, [realChartData]);

    const speakText = (text) => {
        if (!voiceEnabled || !FeatureDetector.supportsSpeechSynthesis()) return;
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text.replace(/[*#_`]/g, ''));
        const locale = LANG_TO_SPEECH_LOCALE[currentLang] || 'en-IN';
        utterance.lang = locale;
        utterance.rate = 0.92;
        const voices = window.speechSynthesis.getVoices();
        const match = voices.find((v) => v.lang.toLowerCase().includes(locale.split('-')[0]));
        if (match) utterance.voice = match;

        utterance.onstart = () => {
            isSpeakingRef.current = true;
            if (jarvisModeRef.current && recognitionRef.current) {
                try { recognitionRef.current.stop(); } catch {}
            }
        };
        utterance.onend = () => {
            isSpeakingRef.current = false;
            if (jarvisModeRef.current && recognitionRef.current) {
                setTimeout(() => {
                    if (jarvisModeRef.current && !isSpeakingRef.current) {
                        try { recognitionRef.current.start(); } catch {}
                    }
                }, 400);
            }
        };
        utterance.onerror = () => {
            isSpeakingRef.current = false;
        };

        window.speechSynthesis.speak(utterance);
    };

    const handleStopGenerating = () => {
        stopGenerationRef.current = true;
        setIsGenerating(false);
        if (window.speechSynthesis) window.speechSynthesis.cancel();
    };

    const handleSendMessage = async (rawText, isRegenerate = false) => {
        const text = (rawText || '').trim();
        if (!text || isGenerating) return;

        stopGenerationRef.current = false;
        setLastUserPrompt(text);

        if (!isRegenerate) {
            setMessages((prev) => [
                ...prev,
                { id: `u_${Date.now()}`, text, isBot: false, timestamp: new Date().toISOString() }
            ]);
            setInputText('');
        }

        // Instant Frontend Guardrail (Abusive words / Off-topic)
        const guard = checkGuardrail(text);
        if (guard?.blocked) {
            setMessages((prev) => [
                ...prev,
                {
                    id: `guard_${Date.now()}`,
                    isBot: true,
                    text: guard.reply,
                    timestamp: new Date().toISOString(),
                    followUpQuestions: buildSmartFollowUps(selectedTopic)
                }
            ]);
            if (voiceEnabled) speakText(guard.reply);
            return;
        }

        setIsGenerating(true);

        try {
            const langObj = SUPPORTED_LANGUAGES.find((l) => l.code === currentLang);
            const langInstruction =
                currentLang !== 'en' && langObj
                    ? ` [Respond clearly in ${langObj.name} (${langObj.native}) script.]`
                    : '';

            const astroContext = chartSummary
                ? ` [Chart Context: Lagna=${chartSummary.lagna || 'N/A'}, Moon=${chartSummary.moonSign || 'N/A'}${chartSummary.moonNak ? ` (${chartSummary.moonNak})` : ''}${chartSummary.currentDasha ? `, Mahadasha=${chartSummary.currentDasha}` : ''}]`
                : '';

            const birthDetails = selectedHoroscope
                ? {
                    dob: selectedHoroscope.dob,
                    tob: selectedHoroscope.tob || '12:00',
                    pob: selectedHoroscope.pob || 'New Delhi, India',
                    name: selectedHoroscope.name
                }
                : { dob: '1995-01-01', tob: '12:00', pob: 'New Delhi, India', name: 'Guest' };

            const response = await vedastroChatRef.current.sendMessage(
                `${text}${astroContext}${langInstruction}`,
                birthDetails
            );

            if (stopGenerationRef.current) return;

            let replyText = response?.text || 'I could not generate a response right now. Please try again.';
            const isGenericBirthPrompt =
                replyText.includes('अपने जन्म विवरण') ||
                replyText.toLowerCase().includes('provide your birth details');

            if (isGenericBirthPrompt && chartSummary?.lagna) {
                const planets = (realChartData?.planet_positions || [])
                    .slice(0, 7)
                    .map((p) => `${p.planet || p.name} in ${p.sign}${p.house ? ` (House ${p.house})` : ''}`)
                    .join(', ');
                replyText = `Based on ${selectedHoroscope?.name || 'your'} Vedic Kundali (${normalizeDob(selectedHoroscope?.dob)}):\n\n• Lagna (Ascendant): ${chartSummary.lagna}\n• Moon Sign (Rashi): ${chartSummary.moonSign || 'Calculated'}${chartSummary.moonNak ? ` — ${chartSummary.moonNak} Nakshatra` : ''}${chartSummary.currentDasha ? `\n• Active Mahadasha: ${chartSummary.currentDasha}` : ''}${planets ? `\n• Key Planetary Placements: ${planets}` : ''}\n\nRegarding "${text}": With ${chartSummary.lagna} Lagna and Moon in ${chartSummary.moonSign || 'your chart'}, focus on strengthening your Lagna lord and benefic trine houses (1st, 5th, 9th). Regular mantra japa and disciplined timing during auspicious transits will amplify positive results.`;
            }

            const botMsg = {
                id: `b_${Date.now()}`,
                isBot: true,
                text: replyText,
                textHtml: !isGenericBirthPrompt && response?.textHtml ? sanitizeHtml(response.textHtml) : null,
                text2: response?.text2 ? sanitizeHtml(response.text2) : null,
                text3: response?.text3 ? sanitizeHtml(response.text3) : null,
                timestamp: new Date().toISOString(),
                followUpQuestions:
                    response?.followUpQuestions?.length > 0
                        ? response.followUpQuestions
                        : buildSmartFollowUps(selectedTopic, replyText),
                isFresh: true
            };

            setMessages((prev) => [...prev, botMsg]);
            if (voiceEnabled) speakText(replyText);
        } catch {
            if (!stopGenerationRef.current) {
                setMessages((prev) => [
                    ...prev,
                    {
                        id: `err_${Date.now()}`,
                        isBot: true,
                        text: 'Unable to reach the AI Astrology engine right now. Please check your connection or try regenerating.',
                        timestamp: new Date().toISOString(),
                        followUpQuestions: buildSmartFollowUps(selectedTopic)
                    }
                ]);
            }
        } finally {
            setIsGenerating(false);
        }
    };
    handleSendRef.current = handleSendMessage;

    const handleNewSession = () => {
        const newId = `session_${Date.now()}`;
        setActiveSessionId(newId);
        if (vedastroChatRef.current) vedastroChatRef.current.resetSession();
        setSidebarOpen(false);
    };

    const handleDeleteSession = (id, e) => {
        e.stopPropagation();
        const remaining = sessions.filter((s) => s.id !== id);
        setSessions(remaining);
        try {
            localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(remaining));
        } catch {
            // ignore
        }
        if (id === activeSessionId) {
            setActiveSessionId(remaining[0]?.id || `session_${Date.now()}`);
        }
    };

    const handleExportConsultation = () => {
        const header = `AstroConsult — AI Vedic Astrology Consultation\nAstrologer: ${astrologerName}\nChart: ${selectedHoroscope?.name || 'Guest'} (${selectedHoroscope?.dob || 'N/A'})\n${chartSummary?.lagna ? `Lagna: ${chartSummary.lagna} | Moon: ${chartSummary.moonSign || 'N/A'}\n` : ''}Date: ${new Date().toLocaleString()}\n${'='.repeat(60)}\n\n`;
        const body = messages
            .map((m) => `[${m.isBot ? astrologerName : 'You'}]\n${m.text}\n`)
            .join('\n');
        const blob = new Blob([header + body], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Vedic_AI_Consultation_${new Date().toISOString().slice(0, 10)}.txt`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleAddPerson = (e) => {
        e.preventDefault();
        if (!newPerson.name.trim() || !newPerson.dob) return;
        const created = { id: `p_${Date.now()}`, ...newPerson };
        setSavedHoroscopes((prev) => [...prev, created]);
        setSelectedHoroscope(created);
        setIsAddPersonOpen(false);
        setNewPerson({ name: '', dob: '', tob: '12:00', pob: 'New Delhi, India', lat: 28.6139, lon: 77.2090, gender: 'Male' });
    };

    const handleCopy = (id, text) => {
        navigator.clipboard?.writeText(text);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 1800);
    };

    return (
        <div className="min-h-screen bg-[#faf8f5] text-stone-900 flex flex-col font-sans">
            <Navigation />

            <div className="mt-[68px] sm:mt-[76px] pb-36 sm:pb-32 flex-1 flex max-w-7xl w-full mx-auto px-3 sm:px-5 py-5 gap-5 relative">
                {/* LEFT SIDEBAR: Sessions + Live Lagna Chart + Saved Profiles */}
                <aside
                    className={`${sidebarOpen ? 'fixed inset-y-0 left-0 z-50 w-80 bg-white p-4 shadow-2xl overflow-y-auto' : 'hidden'
                        } lg:flex lg:static lg:w-80 shrink-0 flex-col gap-4`}
                >
                    {sidebarOpen && (
                        <div className="flex justify-between items-center lg:hidden pb-2 border-b border-stone-200">
                            <span className="font-serif font-bold text-stone-900">Consultations &amp; Chart</span>
                            <button onClick={() => setSidebarOpen(false)} className="p-1 text-stone-500">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                    )}

                    {/* New Consultation Button */}
                    <button
                        type="button"
                        onClick={handleNewSession}
                        className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-[#1f1035] via-purple-800 to-indigo-800 hover:from-purple-800 hover:to-indigo-700 text-white font-bold text-sm shadow-md shadow-purple-900/15 flex items-center justify-center gap-2 cursor-pointer transition hover:scale-[1.01] active:scale-[0.99]"
                    >
                        <Plus className="w-4 h-4 text-amber-300" />
                        <span>New Consultation</span>
                    </button>

                    {/* Active Birth Chart Card + Inline Lagna Chart */}
                    <div className="bg-white rounded-3xl border border-amber-200/80 overflow-hidden shadow-sm">
                        <div className="bg-gradient-to-r from-amber-50 via-purple-50/60 to-amber-50 px-4 py-3 border-b border-amber-200/60 flex items-center justify-between">
                            <span className="text-xs font-black uppercase tracking-wider text-purple-950 flex items-center gap-1.5">
                                <Compass className="w-3.5 h-3.5 text-amber-600" /> Active Birth Chart
                            </span>
                            <button
                                type="button"
                                onClick={() => setIsAddPersonOpen(true)}
                                className="text-[11px] font-bold text-purple-800 hover:text-white hover:bg-purple-700 bg-white px-2.5 py-1 rounded-full border border-purple-200 cursor-pointer transition"
                            >
                                + Add Chart
                            </button>
                        </div>
                        <div className="p-4 space-y-3">

                            {savedHoroscopes.length > 0 ? (
                                <div className="space-y-1.5">
                                    {savedHoroscopes.map((h) => (
                                        <button
                                            key={h.id}
                                            type="button"
                                            onClick={() => setSelectedHoroscope(h)}
                                            className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${selectedHoroscope?.id === h.id
                                                ? 'bg-purple-50 border-purple-400 text-purple-950'
                                                : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                                                }`}
                                        >
                                            <div className="truncate">{h.name}</div>
                                            <div className="text-[11px] font-medium text-stone-500">
                                                {h.dob} • {h.tob}
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-xs text-stone-500">
                                    Add your birth details for chart-accurate Vedic predictions.
                                </p>
                            )}

                            {loadingChart && (
                                <div className="text-xs text-purple-700 animate-pulse py-2 text-center">
                                    Calculating live Lagna &amp; Dasha...
                                </div>
                            )}

                            {chartSummary?.houses && !loadingChart && (
                                <div className="pt-2 border-t border-stone-100 space-y-2">
                                    <div className="flex flex-wrap gap-1.5 text-[11px]">
                                        {chartSummary.lagna && (
                                            <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200 font-bold">
                                                Lagna: {chartSummary.lagna}
                                            </span>
                                        )}
                                        {chartSummary.moonSign && (
                                            <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-900 border border-indigo-200 font-bold">
                                                Rashi: {chartSummary.moonSign}
                                            </span>
                                        )}
                                    </div>
                                    <div className="bg-stone-50 rounded-2xl p-1.5 border border-stone-200">
                                        <ZodiacRectSign
                                            houses={chartSummary.houses}
                                            title="D1 Lagna"
                                            hideOuterRect={true}
                                            scaleText={1.0}
                                        />
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Recent Consultations History */}
                    <div className="bg-white rounded-3xl border border-stone-200 p-4 shadow-xs flex-1 flex flex-col min-h-[180px]">
                        <div className="text-xs font-black uppercase tracking-wider text-stone-700 flex items-center gap-1.5 mb-3">
                            <History className="w-3.5 h-3.5 text-purple-600" /> Recent Consultations
                        </div>
                        <div className="space-y-1.5 overflow-y-auto max-h-60">
                            {sessions.map((s) => (
                                <div
                                    key={s.id}
                                    onClick={() => {
                                        setActiveSessionId(s.id);
                                        setSidebarOpen(false);
                                    }}
                                    className={`group flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs cursor-pointer border transition ${s.id === activeSessionId
                                        ? 'bg-purple-50 border-purple-300 text-purple-950 font-bold'
                                        : 'bg-stone-50/70 border-transparent hover:bg-stone-100 text-stone-700'
                                        }`}
                                >
                                    <span className="truncate flex items-center gap-1.5">
                                        <MessageSquare className="w-3.5 h-3.5 shrink-0 text-purple-500" />
                                        <span className="truncate">{s.title}</span>
                                    </span>
                                    <button
                                        type="button"
                                        onClick={(e) => handleDeleteSession(s.id, e)}
                                        className="opacity-60 hover:opacity-100 text-stone-400 hover:text-rose-600 p-0.5 cursor-pointer"
                                        title="Delete session"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </aside>

                {/* MAIN CHAT WORKSPACE */}
                <section className="flex-1 flex flex-col bg-white rounded-3xl border border-stone-200/90 shadow-lg shadow-stone-200/50 overflow-x-clip min-h-[calc(100vh-140px)]">
                    {/* Royal Command Header (Fixed/Sticky below Nav Bar) */}
                    <header className="sticky top-[68px] sm:top-[76px] z-30 rounded-t-3xl bg-gradient-to-r from-[#160d26] via-[#261245] to-[#140924] text-white px-5 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3 border-b border-stone-600 overflow-hidden shadow-md">
                        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-amber-500/15 via-transparent to-transparent pointer-events-none" />
                        <div className="flex items-center gap-3.5 relative z-10">
                            <button
                                type="button"
                                onClick={() => setSidebarOpen(true)}
                                className="lg:hidden p-2 rounded-xl bg-white/10 hover:bg-white/20"
                            >
                                <Menu className="w-5 h-5" />
                            </button>
                            <div className="relative">
                                <div className="absolute -inset-0.5 rounded-full bg-gradient-to-tr from-amber-400 to-purple-500 blur-xs opacity-75" />
                                <div className="relative w-11 h-11 rounded-full bg-gradient-to-tr from-amber-400 via-orange-500 to-purple-600 flex items-center justify-center text-xl shadow-md border border-amber-200/80">
                                    🕉️
                                </div>
                            </div>
                            <div>
                                <h1 className="font-serif font-black text-lg sm:text-xl leading-tight flex items-center gap-2">
                                    <span>{astrologerName}</span>
                                    <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-2.5 py-0.5 rounded-full uppercase tracking-wider font-sans">
                                        ● Live Vedic AI
                                    </span>
                                </h1>
                                <p className="text-xs text-purple-200/80 mt-0.5">
                                    Swiss Ephemeris Kundali &bull; Dasha Timing &bull; Authentic Vedic Remedies
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 relative z-10">
                            {/* Vedic JARVIS Hands-Free Mode Button */}
                            <button
                                type="button"
                                onClick={toggleJarvisMode}
                                title='Hands-Free Voice Mode — say "Hey Guruji" or speak your question directly'
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold text-xs border transition cursor-pointer ${
                                    jarvisMode
                                        ? 'bg-rose-600 hover:bg-rose-700 text-white border-rose-400 shadow-md shadow-rose-500/30 animate-pulse'
                                        : 'bg-white/10 hover:bg-white/20 text-amber-200 border-amber-300/40'
                                }`}
                            >
                                {jarvisMode ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                                <span>{jarvisMode ? 'Stop JARVIS' : 'Vedic JARVIS'}</span>
                            </button>

                            <Link
                                to="/astrologers"
                                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-black text-xs shadow-sm hover:scale-105 transition"
                            >
                                <PhoneCall className="w-3.5 h-3.5" />
                                <span>Live Astrologer</span>
                            </Link>
                            {/* Language Selector */}
                            <div className="flex items-center gap-1.5 bg-white/10 border border-white/20 rounded-xl px-2.5 py-1.5 text-xs">
                                <Globe className="w-3.5 h-3.5 text-amber-300" />
                                <select
                                    value={currentLang}
                                    onChange={(e) => changeLanguage(e.target.value)}
                                    className="bg-transparent text-white font-bold outline-none cursor-pointer"
                                >
                                    {SUPPORTED_LANGUAGES.map((l) => (
                                        <option key={l.code} value={l.code} className="text-slate-900">
                                            {l.native}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Voice Toggle */}
                            <button
                                type="button"
                                onClick={() => {
                                    setVoiceEnabled((v) => !v);
                                    if (voiceEnabled && window.speechSynthesis) window.speechSynthesis.cancel();
                                }}
                                title={voiceEnabled ? 'Mute AI Voice' : 'Enable AI Voice'}
                                className={`p-2 rounded-xl border transition cursor-pointer ${voiceEnabled
                                    ? 'bg-amber-400 text-slate-950 border-amber-300'
                                    : 'bg-white/10 text-white border-white/20 hover:bg-white/20'
                                    }`}
                            >
                                {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                            </button>

                            {/* Export Report */}
                            <button
                                type="button"
                                onClick={handleExportConsultation}
                                title="Download Consultation Transcript"
                                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 transition cursor-pointer"
                            >
                                <Download className="w-4 h-4" />
                            </button>
                        </div>
                    </header>

                    {/* Vedic JARVIS Live Listening Bar */}
                    {jarvisMode && (
                        <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-purple-900 text-white px-5 py-2.5 flex items-center justify-between gap-3 text-xs border-b border-amber-400/30">
                            <div className="flex items-center gap-2.5 min-w-0">
                                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping shrink-0" />
                                <span className="font-bold text-amber-300 shrink-0">
                                    {isGenerating ? 'JARVIS Thinking...' : isListening ? 'JARVIS Listening...' : 'JARVIS Speaking...'}
                                </span>
                                <span className="text-purple-100/90 truncate italic">
                                    {liveTranscript
                                        ? `"${liveTranscript}"`
                                        : 'Say "Hey Guruji" or ask any astrology question hands-free'}
                                </span>
                            </div>
                            <button
                                type="button"
                                onClick={toggleJarvisMode}
                                className="px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-white font-bold shrink-0 cursor-pointer"
                            >
                                Stop
                            </button>
                        </div>
                    )}

                    {/* Messages Feed */}
                    <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 bg-[#faf8f5]/60">
                        {messages.map((msg, idx) => {
                            const isLastBot = msg.isBot && idx === messages.length - 1;
                            return (
                                <div key={msg.id} className={`flex gap-3 ${msg.isBot ? 'justify-start' : 'justify-end'}`}>
                                    {msg.isBot && (
                                        <div className="w-8 h-8 rounded-full bg-purple-100 border border-purple-300 text-purple-800 flex items-center justify-center shrink-0 mt-1">
                                            <Bot className="w-4 h-4" />
                                        </div>
                                    )}

                                    <div className={`max-w-[85%] sm:max-w-[78%] space-y-2.5 ${msg.isBot ? '' : 'items-end flex flex-col'}`}>
                                        <div
                                            className={`rounded-2xl px-4 py-3 shadow-2xs ${msg.isBot
                                                ? 'bg-white border border-stone-200 text-stone-800'
                                                : 'bg-gradient-to-r from-purple-700 to-indigo-700 text-white'
                                                }`}
                                        >
                                            {msg.isBot ? (
                                                msg.textHtml ? (
                                                    <div
                                                        className="prose prose-sm max-w-none text-stone-800 leading-relaxed"
                                                        dangerouslySetInnerHTML={{ __html: msg.textHtml }}
                                                    />
                                                ) : msg.isFresh && isLastBot ? (
                                                    <TypewriterStream text={msg.text} stopFlagRef={stopGenerationRef} />
                                                ) : (
                                                    <p className="text-sm sm:text-[15px] leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                                                )
                                            ) : (
                                                <p className="text-sm sm:text-[15px] whitespace-pre-wrap">{msg.text}</p>
                                            )}

                                            {/* Multi-Perspective Accordions */}
                                            {msg.isBot && (msg.text2 || msg.text3) && (
                                                <div className="mt-3 pt-3 border-t border-stone-100 space-y-2">
                                                    {msg.text2 && (
                                                        <details className="bg-stone-50 rounded-xl p-3 border border-stone-200 text-xs">
                                                            <summary className="font-bold text-purple-900 cursor-pointer flex items-center gap-1.5">
                                                                <Sparkles className="w-3.5 h-3.5" /> Alternative Perspective
                                                            </summary>
                                                            <div
                                                                className="mt-2 text-stone-700 prose prose-xs max-w-none"
                                                                dangerouslySetInnerHTML={{ __html: msg.text2 }}
                                                            />
                                                        </details>
                                                    )}
                                                    {msg.text3 && (
                                                        <details className="bg-purple-50/50 rounded-xl p-3 border border-purple-200 text-xs">
                                                            <summary className="font-bold text-purple-900 cursor-pointer flex items-center gap-1.5">
                                                                <BookOpen className="w-3.5 h-3.5" /> Deep Vedic Insights
                                                            </summary>
                                                            <div
                                                                className="mt-2 text-stone-700 prose prose-xs max-w-none"
                                                                dangerouslySetInnerHTML={{ __html: msg.text3 }}
                                                            />
                                                        </details>
                                                    )}
                                                </div>
                                            )}
                                        </div>

                                        {/* Bot Action Row: Copy, Regenerate, Deep Tool Links */}
                                        {msg.isBot && !msg.isWelcome && (
                                            <div className="flex flex-wrap items-center gap-2 text-[11px] text-stone-500 px-1">
                                                <button
                                                    type="button"
                                                    onClick={() => handleCopy(msg.id, msg.text)}
                                                    className="inline-flex items-center gap-1 hover:text-purple-700 cursor-pointer"
                                                >
                                                    {copiedId === msg.id ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                                                    <span>{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                                                </button>
                                                {isLastBot && lastUserPrompt && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleSendMessage(lastUserPrompt, true)}
                                                        className="inline-flex items-center gap-1 hover:text-purple-700 cursor-pointer"
                                                    >
                                                        <RefreshCcw className="w-3 h-3" />
                                                        <span>Regenerate</span>
                                                    </button>
                                                )}
                                                <span className="text-stone-300">|</span>
                                                <Link to="/japa-mala" className="text-amber-700 hover:underline font-semibold">
                                                    📿 Japa Mala
                                                </Link>
                                                <Link to="/ashtamangala-prashna" className="text-rose-700 hover:underline font-semibold">
                                                    🐚 Ashtamangala
                                                </Link>
                                                <Link to="/astrologers" className="text-purple-700 hover:underline font-semibold inline-flex items-center gap-0.5">
                                                    <PhoneCall className="w-3 h-3" /> Live Astrologer
                                                </Link>
                                            </div>
                                        )}

                                        {/* Smart Follow-Up Chips */}
                                        {isLastBot && msg.followUpQuestions?.length > 0 && !isGenerating && (
                                            <div className="flex flex-wrap gap-1.5 pt-1">
                                                {msg.followUpQuestions.slice(0, 3).map((q, qIdx) => (
                                                    <button
                                                        key={qIdx}
                                                        type="button"
                                                        onClick={() => handleSendMessage(q)}
                                                        className="text-xs px-3 py-1.5 rounded-full bg-purple-50 hover:bg-purple-100 text-purple-900 border border-purple-200 font-medium transition cursor-pointer text-left"
                                                    >
                                                        ✨ {q}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    {!msg.isBot && (
                                        <div className="w-8 h-8 rounded-full bg-amber-100 border border-amber-300 text-amber-900 flex items-center justify-center shrink-0 mt-1">
                                            <User className="w-4 h-4" />
                                        </div>
                                    )}
                                </div>
                            );
                        })}

                        {isGenerating && (
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-purple-100 border border-purple-300 text-purple-800 flex items-center justify-center">
                                    <Bot className="w-4 h-4 animate-pulse" />
                                </div>
                                <div className="bg-white border border-stone-200 rounded-2xl px-4 py-2.5 text-xs text-stone-600 flex items-center gap-3 shadow-2xs">
                                    <span className="animate-pulse font-medium">Consulting planetary placements &amp; Dasha...</span>
                                    <button
                                        type="button"
                                        onClick={handleStopGenerating}
                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold cursor-pointer"
                                    >
                                        <Square className="w-3 h-3 fill-current" /> Stop
                                    </button>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area + Active Chart Context Trust Pill */}
                    <div className="p-3 sm:p-4 bg-white border-t border-stone-200 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-600 px-1">
                            <span className="inline-flex items-center gap-1.5 font-semibold text-purple-900 bg-purple-50 px-2.5 py-0.5 rounded-full border border-purple-200">
                                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                                {selectedHoroscope
                                    ? `Reading based on: ${selectedHoroscope.name} • ${selectedHoroscope.dob}${chartSummary?.lagna ? ` • ${chartSummary.lagna} Lagna` : ''}${chartSummary?.moonSign ? ` • ${chartSummary.moonSign} Rashi` : ''}`
                                    : 'Guest Mode — click "+ Add Chart" for personalized Kundali readings'}
                            </span>
                            {PRESET_QUESTIONS?.[selectedTopic]?.[0] && (
                                <button
                                    type="button"
                                    onClick={() => handleSendMessage(PRESET_QUESTIONS[selectedTopic][0])}
                                    className="text-purple-700 hover:underline font-semibold cursor-pointer hidden sm:inline"
                                >
                                    Try: &ldquo;{PRESET_QUESTIONS[selectedTopic][0]}&rdquo;
                                </button>
                            )}
                        </div>

                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                handleSendMessage(inputText);
                            }}
                            className="flex items-center gap-2"
                        >
                            <button
                                type="button"
                                onClick={() => {
                                    if (!recognitionRef.current) return;
                                    if (isListening) recognitionRef.current.stop();
                                    else recognitionRef.current.start();
                                }}
                                title="Voice Input"
                                className={`p-3 rounded-xl border transition cursor-pointer ${isListening
                                    ? 'bg-rose-600 text-white border-rose-600 animate-pulse'
                                    : 'bg-stone-50 hover:bg-stone-100 text-stone-700 border-stone-300'
                                    }`}
                            >
                                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                            </button>

                            <input
                                type="text"
                                value={inputText}
                                onChange={(e) => setInputText(e.target.value)}
                                placeholder="Ask about your Kundali, Dasha, Marriage, Career, or Remedies..."
                                className="flex-1 bg-stone-50 border border-stone-300 rounded-xl px-4 py-3 text-sm text-stone-900 placeholder-stone-400 outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white transition"
                            />

                            <button
                                type="submit"
                                disabled={isGenerating || !inputText.trim()}
                                className="px-5 py-3 rounded-xl bg-gradient-to-r from-purple-700 to-indigo-700 hover:from-purple-600 hover:to-indigo-600 text-white font-bold text-sm shadow-sm transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                            >
                                <Send className="w-4 h-4" />
                                <span className="hidden sm:inline">Send</span>
                            </button>
                        </form>
                    </div>
                </section>
            </div>

            {/* Fixed Bottom Predefined Questions Dock */}
            <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-stone-600 shadow-[0_-8px_30px_rgba(15,23,42,0.08)]">
                <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                            {TOPIC_QUESTIONS.map((topic) => (
                                <button
                                    key={topic.id}
                                    type="button"
                                    onClick={() => {
                                        setSelectedTopic(topic.id);
                                        setShowPresetQuestions(true);
                                    }}
                                    className={`px-3 py-1 rounded-full text-[16px] font-bold whitespace-nowrap border transition cursor-pointer ${selectedTopic === topic.id
                                        ? 'bg-purple-700 text-white border-purple-700 shadow-2xs'
                                        : 'bg-stone-50 text-stone-900 border-stone-200 hover:bg-purple-50'
                                        }`}
                                >
                                    {topic.label}
                                </button>
                            ))}
                        </div>
                        <button
                            type="button"
                            onClick={() => setShowPresetQuestions((prev) => !prev)}
                            className="text-[16px] font-bold text-purple-700 hover:text-purple-900 whitespace-nowrap cursor-pointer shrink-0 px-2 py-1 rounded-lg bg-purple-50 border border-purple-200"
                        >
                            {showPresetQuestions ? 'Hide ▼' : 'Questions ▲'}
                        </button>
                    </div>

                    {showPresetQuestions && (
                        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                            {(TOPIC_QUESTIONS.find((t) => t.id === selectedTopic)?.questions || []).map((q, i) => (
                                <button
                                    key={i}
                                    type="button"
                                    disabled={isGenerating}
                                    onClick={() => handleSendMessage(q)}
                                    className="text-[14px] px-3 py-1.5 rounded-full bg-lime-300 hover:bg-purple-100 text-stone-900 hover:text-purple-950 border border-purple-600 font-medium transition shadow-2xs cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                                >
                                    ✨ {q}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Add Birth Chart Modal */}
            {isAddPersonOpen && (
                <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-stone-200 shadow-2xl space-y-4">
                        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                            <h3 className="font-serif font-black text-lg text-stone-900">Add Birth Chart</h3>
                            <button onClick={() => setIsAddPersonOpen(false)} className="text-stone-400 hover:text-stone-700 cursor-pointer">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleAddPerson} className="space-y-3.5">
                            <div>
                                <label className="block text-xs font-bold uppercase text-stone-700 mb-1">Full Name *</label>
                                <input
                                    type="text"
                                    required
                                    value={newPerson.name}
                                    onChange={(e) => setNewPerson({ ...newPerson, name: e.target.value })}
                                    placeholder="e.g., Rahul Sharma"
                                    className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-purple-500"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold uppercase text-stone-700 mb-1">Date of Birth *</label>
                                    <input
                                        type="date"
                                        required
                                        value={newPerson.dob}
                                        onChange={(e) => setNewPerson({ ...newPerson, dob: e.target.value })}
                                        className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-purple-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase text-stone-700 mb-1">Time of Birth</label>
                                    <input
                                        type="time"
                                        value={newPerson.tob}
                                        onChange={(e) => setNewPerson({ ...newPerson, tob: e.target.value })}
                                        className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-purple-500"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-stone-700 mb-1">Place of Birth</label>
                                <PlaceAutocomplete
                                    value={newPerson.pob}
                                    onChange={(val) => setNewPerson({ ...newPerson, pob: val })}
                                    onPlaceSelect={(place) => {
                                        if (place) {
                                            setNewPerson((prev) => ({
                                                ...prev,
                                                pob: place.name || place.formatted || prev.pob,
                                                lat: place.lat ? parseFloat(place.lat) : prev.lat,
                                                lon: place.lon ? parseFloat(place.lon) : prev.lon
                                            }));
                                        }
                                    }}
                                />
                            </div>
                            <button
                                type="submit"
                                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-700 to-indigo-700 text-white font-bold text-sm shadow cursor-pointer"
                            >
                                Save &amp; Load Birth Chart
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
