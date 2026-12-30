import React, { useState, useEffect, useRef } from 'react';
import AgoraRTC from 'agora-rtc-sdk-ng';
import VirtualBackgroundExtension from 'agora-extension-virtual-background';
import io from 'socket.io-client';
import api from '../services/api';
import { Video, Mic, MicOff, VideoOff, PhoneOff, Users, MessageSquare, Compass, Lock, X, Image as ImageIcon, Upload } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const APP_ID = 'cc1026d971f6445c89c2ec73a3603925'; // Replace with your real Agora App ID
const client = AgoraRTC.createClient({ mode: 'live', codec: 'h264', role: 'host' });

const HD_AUDIO_CONFIG = {
  encoderConfig: 'speech_standard',
  AEC: true,
  ANS: true,
  AGC: true,
};

const HD_VIDEO_CONFIG = {
  encoderConfig: '720p_2',
  optimizationMode: 'detail',
};

const vbExtension = new VirtualBackgroundExtension();
if (vbExtension.checkCompatibility()) {
  AgoraRTC.registerExtensions([vbExtension]);
}

const VEDIC_WALLPAPERS = [
  { id: 'none', name: 'Original', type: 'none' },
  { id: 'saptarishi_welcome', name: 'Saptarishi Welcome', type: 'img', src: '/backgrounds/saptarishi-welcome.jpg' },
];
// Debug listeners for Agora client
client.on('error', (err) => {
  console.error('Agora client error:', err);
});
client.on('connection-state-change', (curState, prevState, reason) => {
  console.log(`Agora connection state changed from ${prevState} to ${curState} because ${reason}`);
});

const CASUAL_QUEUE_REGEX = /^(hi+|hello+|hey+|hlo+|namaste|namaskar|pranam|pranaam|radhe\s*radhe|jai\s*shree\s*ram|om|ok+|okay|thanks|thank\s*you|thx|dhanyawad|shukriya|ji|guruji|panditji|good\s*(morning|afternoon|evening|night)|bye|🙏|👋|👍|❤️|\s)+[!.]*$/i;

const isQueueableQuestion = (msg, hostName) => {
  if (!msg || !msg.text) return false;
  if (msg.senderName === 'System' || msg.senderName === hostName) return false;
  if (msg.targetName) return false; // Astrologer's own private reply
  if (msg.text.startsWith('🎁 Offered') || msg.text.startsWith('🎟️')) return false;
  const trimmed = msg.text.trim();
  if (CASUAL_QUEUE_REGEX.test(trimmed)) return false;
  if (trimmed.split(/\s+/).length <= 2 && !trimmed.includes('?')) return false;
  return true;
};

const getQuestionPriority = (msg) => {
  if (msg.text?.startsWith('⭐ [Dakshina Question]')) return 1; // Paid Guru Dakshina
  if (msg.isPrivate) return 2; // Private Question
  return 3; // Free Question
};

const VIM_ORDER_5L = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];
const VIM_DUR_5L = { Ketu: 7, Venus: 20, Sun: 6, Moon: 10, Mars: 7, Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17 };

const computeVimshottari5LevelForDate = (mahadashas, targetDate) => {
  if (!Array.isArray(mahadashas) || mahadashas.length === 0) return null;
  const jdToDateStr = (jd, includeTime = false) => {
    const d = new Date((jd - 2440587.5) * 86400000);
    return includeTime
      ? d.toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
      : d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };
  const buildSubPeriods = (parentLord, startJd, durDays) => {
    const idx0 = VIM_ORDER_5L.indexOf(parentLord);
    let cur = startJd;
    const out = [];
    for (let i = 0; i < 9; i++) {
      const lord = VIM_ORDER_5L[(idx0 + i) % 9];
      const dDays = (durDays * VIM_DUR_5L[lord]) / 120;
      const end = cur + dDays;
      out.push({ lord, start_jd: cur, end_jd: end, dur_days: dDays });
      cur = end;
    }
    return out;
  };

  const targetJd = targetDate.getTime() / 86400000 + 2440587.5;
  const curMaha = mahadashas.find((m) => m.start_jd <= targetJd && m.end_jd >= targetJd) || mahadashas[0];
  if (!curMaha) return null;

  const antars = curMaha.antardashas || buildSubPeriods(curMaha.lord, curMaha.start_jd, curMaha.end_jd - curMaha.start_jd);
  const curAntar = antars.find((a) => a.start_jd <= targetJd && a.end_jd >= targetJd) || antars[0];
  const pds = buildSubPeriods(curAntar.lord, curAntar.start_jd, curAntar.end_jd - curAntar.start_jd);
  const curPd = pds.find((p) => p.start_jd <= targetJd && p.end_jd >= targetJd) || pds[0];
  const sds = buildSubPeriods(curPd.lord, curPd.start_jd, curPd.end_jd - curPd.start_jd);
  const curSd = sds.find((s) => s.start_jd <= targetJd && s.end_jd >= targetJd) || sds[0];
  const pranas = buildSubPeriods(curSd.lord, curSd.start_jd, curSd.end_jd - curSd.start_jd);
  const curPrana = pranas.find((pr) => pr.start_jd <= targetJd && pr.end_jd >= targetJd) || pranas[0];

  return {
    maha: curMaha.lord,
    antar: curAntar?.lord || '-',
    levels: [
      { level: 'Level 1 • Mahadasha (MD)', lord: curMaha.lord, start: jdToDateStr(curMaha.start_jd), end: jdToDateStr(curMaha.end_jd) },
      { level: 'Level 2 • Antardasha (AD)', lord: curAntar.lord, start: jdToDateStr(curAntar.start_jd), end: jdToDateStr(curAntar.end_jd) },
      { level: 'Level 3 • Pratyantardasha (PD)', lord: curPd.lord, start: jdToDateStr(curPd.start_jd), end: jdToDateStr(curPd.end_jd) },
      { level: 'Level 4 • Sookshma Dasha (SD)', lord: curSd.lord, start: jdToDateStr(curSd.start_jd, true), end: jdToDateStr(curSd.end_jd, true) },
      { level: 'Level 5 • Prana Dasha (PrD)', lord: curPrana.lord, start: jdToDateStr(curPrana.start_jd, true), end: jdToDateStr(curPrana.end_jd, true) },
    ],
    upcomingAntars: antars.map((a) => ({
      lord: `${curMaha.lord} – ${a.lord}`,
      start: jdToDateStr(a.start_jd),
      end: jdToDateStr(a.end_jd),
      isCurrent: a.lord === curAntar.lord,
    })),
  };
};

const LiveStreamStudio = () => {
  const [profile, setProfile] = useState(null);
  const [isLive, setIsLive] = useState(false);
  const [localTracks, setLocalTracks] = useState({ videoTrack: null, audioTrack: null });
  const [hasPermissions, setHasPermissions] = useState(false);
  const [isAudioMuted, setIsAudioMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const isCameraActiveRef = useRef(false);

  useEffect(() => {
    isCameraActiveRef.current = Boolean(hasPermissions && !isVideoOff);
  }, [hasPermissions, isVideoOff]);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [socket, setSocket] = useState(null);
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [isRecordingPrivateAudio, setIsRecordingPrivateAudio] = useState(false);
  const [privateAudioSeconds, setPrivateAudioSeconds] = useState(0);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const privateAudioTimerRef = useRef(null);
  const [replyingPrivatelyTo, setReplyingPrivatelyTo] = useState(null); // { socketId, senderName }
  const [replyTargetLang, setReplyTargetLang] = useState('original'); // 'original' | 'en' | 'hi'
  const [isConvertingReply, setIsConvertingReply] = useState(false);
  const [incomingPrivateCall, setIncomingPrivateCall] = useState(null); // { userSocketId, userName, fee, birthDetails }
  const [activePrivateCall, setActivePrivateCall] = useState(null); // { userSocketId, userName, privateChannel }
  // Top 6 Features State: Earnings Tracker, Slow Mode, Quick Remedy Modal
  const [sessionEarnings, setSessionEarnings] = useState({ total: 0, gifts: 0, privateCalls: 0 });
  const [slowModeEnabled, setSlowModeEnabled] = useState(false);
  const [privateMsgPrice, setPrivateMsgPrice] = useState(15);
  const [remedyModalTarget, setRemedyModalTarget] = useState(null); // { senderSocketId, senderName }
  const [customRemedyText, setCustomRemedyText] = useState('');

  const QUICK_REPLY_PRESETS = [
    '🙏 Checking your Kundali, please wait a moment...',
    '✨ Very positive Yog ahead in coming months!',
    '📿 Book a 1-on-1 session for detailed remedies.',
    '🙏 Please offer Guru Dakshina for deep Dasha timing.',
  ];

  const QUICK_REMEDY_PRESETS = [
    { title: 'Surya (Sun) Remedy', text: 'Offer Arghya (water) to the rising Sun daily and chant "Om Suryaya Namah" 11 times.' },
    { title: 'Shani (Saturn) Remedy', text: 'Light a mustard oil diya under a Peepal tree on Saturdays and chant "Om Sham Shanaischaraya Namah".' },
    { title: 'Guru (Jupiter) Remedy', text: 'Apply saffron/turmeric tilak on Thursdays and donate yellow sweets or chana dal.' },
    { title: 'Rahu–Ketu Peace', text: 'Chant "Om Namah Shivaya" 108 times daily and feed stray dogs or birds.' },
  ];
  const [selectedBg, setSelectedBg] = useState('none');
  const [vbLoading, setVbLoading] = useState(false);
  const vbProcessorRef = useRef(null);
  const bgFileInputRef = useRef(null);

  // Priority-Sorted Question Queue & Sticky "Now Answering" Card State
  const [chatTab, setChatTab] = useState('all'); // 'all' | 'queue'
  const [isChatExpanded, setIsChatExpanded] = useState(false);
  const [questionQueue, setQuestionQueue] = useState([]);
  const [nowAnswering, setNowAnswering] = useState(null);
  const [requestNotice, setRequestNotice] = useState('');
  const [quickKundaliModal, setQuickKundaliModal] = useState(null);
  const [showDasha5Modal, setShowDasha5Modal] = useState(false);
  const [showChandraModal, setShowChandraModal] = useState(false);
  const [showChandraTransits, setShowChandraTransits] = useState(true);
  const [hoveredChandraHouse, setHoveredChandraHouse] = useState(null);
  const [showD9Modal, setShowD9Modal] = useState(false);
  const [showNavtaraModal, setShowNavtaraModal] = useState(false);
  const [hoveredD9House, setHoveredD9House] = useState(null);
  const [showBasicDetailsModal, setShowBasicDetailsModal] = useState(false);
  const [numerologyModal, setNumerologyModal] = useState(null);
  const [showNameCorrection, setShowNameCorrection] = useState(false);
  const [showNumYogas, setShowNumYogas] = useState(false);
  const [showDailyForecast, setShowDailyForecast] = useState(false);
  const [forecastDate, setForecastDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [customTestName, setCustomTestName] = useState('');
  const [kundaliLang, setKundaliLang] = useState('en'); // 'en' | 'hi'
  const [dashaTargetDate, setDashaTargetDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [hoveredHouse, setHoveredHouse] = useState(null);
  const userBirthMapRef = useRef({});
  const messagesEndRef = useRef(null);
  const videoRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Fetch astrologer profile to get the ID for the channel
    const fetchProfile = async () => {
      try {
        const response = await api.getProfile();
        setProfile(response.astrologer);
        setIsLive(response.astrologer.isLive || false);
      } catch (err) {
        console.error('Failed to fetch profile', err);
      }
    };
    fetchProfile();

    // Cleanup on unmount
    return () => {
      if (isLive) {
        stopLiveStream();
      }
    };
  }, []);

  useEffect(() => {
    if (!profile) return;

    // Initialize Socket
    const isLocal = typeof window !== 'undefined' && /localhost|127\.0\.0\.1/.test(window.location.hostname);
    const defaultBackend = isLocal ? 'http://localhost:5000' : 'https://astrology-run-backend.onrender.com';
    const socketUrl = import.meta.env.VITE_API_BASE_URL
      ? import.meta.env.VITE_API_BASE_URL.replace(/\/api\/?$/, '')
      : defaultBackend;
    const newSocket = io(socketUrl);
    setSocket(newSocket);

    const emitJoin = () => {
      newSocket.emit('join-stream-chat', { astrologerId: profile._id, isAstrologer: true });
    };

    newSocket.on('connect', emitJoin);
    emitJoin();

    newSocket.on('receive-stream-message', (msg) => {
      // Block incoming Public & Private messages when astrologer's camera is OFF
      if (!isCameraActiveRef.current && msg.senderName !== profile?.name && msg.senderName !== 'System') {
        return;
      }
      // Remember user's birth details so later questions from same user always carry their DOB/Time/Location
      if (msg.birthDetails && msg.senderName) {
        userBirthMapRef.current[msg.senderName] = msg.birthDetails;
      }
      const enrichedMsg = {
        ...msg,
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        birthDetails: msg.birthDetails || userBirthMapRef.current[msg.senderName] || null,
      };
      setMessages((prev) => [...prev, enrichedMsg]);

      // Track Live Session Earnings from Guru Dakshina / Session Pass messages
      const giftMatch = enrichedMsg.text?.match(/Guru Dakshina \(₹(\d+)\)/);
      if (giftMatch) {
        const amt = Number(giftMatch[1]) || 0;
        setSessionEarnings((prev) => ({ ...prev, total: prev.total + amt, gifts: prev.gifts + 1 }));
      }

      if (isQueueableQuestion(enrichedMsg, profile?.name)) {
        const priority = getQuestionPriority(enrichedMsg);
        setQuestionQueue((prev) => {
          const next = [...prev, { ...enrichedMsg, priority }];
          return next.sort((a, b) => a.priority - b.priority);
        });
      }

      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    });

    newSocket.on('stream-private-call-incoming', (req) => {
      // Block & auto-decline Private 1-on-1 Call requests when astrologer's camera is OFF
      if (!isCameraActiveRef.current) {
        newSocket.emit('stream-private-call-response', {
          astrologerId: profile._id,
          userSocketId: req.userSocketId,
          accepted: false,
        });
        return;
      }
      setIncomingPrivateCall(req);
    });

    newSocket.on('stream-private-call-ended', () => {
      setActivePrivateCall(null);
    });

    return () => newSocket.close();
  }, [profile]);

  const requestPermissions = async () => {
    try {
      const [microphoneTrack, cameraTrack] = await AgoraRTC.createMicrophoneAndCameraTracks(HD_AUDIO_CONFIG, HD_VIDEO_CONFIG);
      setLocalTracks({ videoTrack: cameraTrack, audioTrack: microphoneTrack });
      setHasPermissions(true);

      // Play local video preview
      if (videoRef.current) {
        cameraTrack.play(videoRef.current, { mirror: false });
      }
    } catch (err) {
      console.error('Error getting permissions:', err);
      alert('Could not access camera/microphone. Please grant permissions.');
    }
  };

  const startLiveStream = async () => {
    if (!profile) return;
    if (!APP_ID || APP_ID === 'your_agora_app_id') {
      alert('Please configure your Agora App ID in LiveStreamStudio.jsx');
      return;
    }

    try {
      // 1. Update backend to set isLive = true FIRST so astrologer immediately appears in Live Astrologers
      console.log('Updating profile to isLive: true...');
      await api.updateProfile({ isLive: true });
      setIsLive(true);
      console.log('Profile updated! isLive state is true');

      // 2. Request camera/mic permissions if not already granted
      if (!hasPermissions) {
        try {
          await requestPermissions();
        } catch (permErr) {
          console.warn('Camera/mic permission issue (astrologer remains LIVE in DB):', permErr);
        }
      }

      // 2. Join the channel (channel name = astrologer's ID)
      console.log('Fetching Agora token...');
      const tokenRes = await api.getAgoraToken(String(profile._id), 'publisher', 0);
      const token = tokenRes.token;

      console.log('Joining Agora channel...');
      await client.join(APP_ID.trim(), String(profile._id), token, null);
      await client.enableDualStream().catch(() => { });
      console.log('Joined Agora channel successfully (HD 720p + Dual-Stream enabled)');

      // Publish local tracks
      if (localTracks.videoTrack && localTracks.audioTrack) {
        await client.publish([localTracks.audioTrack, localTracks.videoTrack]);
      } else {
        const [microphoneTrack, cameraTrack] = await AgoraRTC.createMicrophoneAndCameraTracks(HD_AUDIO_CONFIG, HD_VIDEO_CONFIG);
        setLocalTracks({ videoTrack: cameraTrack, audioTrack: microphoneTrack });
        await client.publish([microphoneTrack, cameraTrack]);
        cameraTrack.play(videoRef.current, { mirror: false });
      }

    } catch (err) {
      console.error('Failed to start stream', err);
      alert('Failed to start stream (but keeping you LIVE in DB for testing): ' + err.message);

      // TEMPORARILY DISABLED: Rollback the isLive state if Agora fails
      /*
      try {
        await api.updateProfile({ isLive: false });
      } catch (rollbackErr) {
        console.error('Failed to rollback stream state:', rollbackErr);
      }
      setIsLive(false);
      */
    }
  };

  const stopLiveStream = async () => {
    try {
      // Unpublish and close tracks
      if (localTracks.videoTrack) {
        localTracks.videoTrack.close();
      }
      if (localTracks.audioTrack) {
        localTracks.audioTrack.close();
      }
      setLocalTracks({ videoTrack: null, audioTrack: null });
      setHasPermissions(false);

      await client.leave();

      // Update backend to set isLive = false
      if (profile) {
        await api.updateProfile({ isLive: false });
      }
      setIsLive(false);

    } catch (err) {
      console.error('Failed to stop stream', err);
    }
  };

  const handleOpenQuickKundali = async (targetMsg) => {
    const bd = targetMsg?.birthDetails;
    if (!bd || !bd.dob || bd.dob === 'Not provided') {
      alert('Birth details (DOB / Time / Location) are not available for this user yet.');
      return;
    }

    const pythonBase =
      import.meta.env.VITE_PYTHON_ASTRO_URL ||
      (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
        ? 'http://localhost:8000'
        : 'https://pinak-bdvt.onrender.com');

    setQuickKundaliModal({
      loading: true,
      error: null,
      userName: targetMsg.senderName || 'User',
      questionText: targetMsg.text || '',
      birthDetails: bd,
      chart: null,
      activeDasha: null,
    });

    try {
      // 1. Resolve city to lat/lon/tz (fallback New Delhi)
      let lat = 28.6139;
      let lon = 77.209;
      let tzOffset = 5.5;
      if (bd.pob && bd.pob !== 'Not provided') {
        try {
          const locRes = await fetch(`${pythonBase}/api/locations/search?q=${encodeURIComponent(bd.pob)}`);
          if (locRes.ok) {
            const locData = await locRes.json();
            const first = Array.isArray(locData)
              ? locData[0]
              : (locData?.results?.[0] || locData);
            if (first?.lat != null && first?.lon != null) {
              lat = parseFloat(first.lat);
              lon = parseFloat(first.lon);
            }
            if (first?.tz_offset_hours != null) {
              tzOffset = parseFloat(first.tz_offset_hours);
            }
          }
        } catch { }
      }

      // 2. Fetch Natal Rashi Chart
      const timeClean = (bd.tob && bd.tob !== 'Not provided' ? bd.tob : '12:00').slice(0, 5);
      const kRes = await fetch(`${pythonBase}/api/kundali`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: bd.dob.slice(0, 10),
          time: timeClean,
          tz_offset: tzOffset,
          lat,
          lon,
        }),
      });
      if (!kRes.ok) throw new Error(`Kundali API HTTP ${kRes.status}`);
      const chart = await kRes.json();

      // 3. Fetch Vimshottari & Compute All 5 Levels (MD -> AD -> PD -> Sookshma -> Prana)
      let activeDasha = null;
      let dasha5Level = null;
      let rawMahadashas = [];
      try {
        const moonObj = chart?.planet_positions?.Moon;
        const moonLon = typeof moonObj === 'object' ? (moonObj?.sidereal?.lon ?? moonObj?.lon ?? 0) : (moonObj || 0);
        const dRes = await fetch(`${pythonBase}/api/dasha/vimshottari`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ jd_ut: chart.jd_ut, moon_lon: moonLon }),
        });
        if (dRes.ok) {
          const dData = await dRes.json();
          rawMahadashas = Array.isArray(dData) ? dData : (dData?.dashas || dData?.mahadashas || []);
          const computed = computeVimshottari5LevelForDate(rawMahadashas, new Date());
          if (computed) {
            activeDasha = { maha: computed.maha, antar: computed.antar };
            dasha5Level = computed;
          }
        }
      } catch { }

      // 4. Fetch Current Planetary Transits (Gochar) for Today
      let transitChart = null;
      try {
        const now = new Date();
        const tDate = now.toISOString().slice(0, 10);
        const tTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        const tRes = await fetch(`${pythonBase}/api/kundali`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ date: tDate, time: tTime, tz_offset: 5.5, lat, lon }),
        });
        if (tRes.ok) transitChart = await tRes.json();
      } catch { }

      setDashaTargetDate(new Date().toISOString().slice(0, 10));
      setQuickKundaliModal({
        loading: false,
        error: null,
        userName: targetMsg.senderName || 'User',
        questionText: targetMsg.text || '',
        birthDetails: bd,
        chart,
        transitChart,
        activeDasha,
        dasha5Level,
        rawMahadashas,
      });
    } catch (err) {
      console.error('Quick Kundali fetch error:', err);
      setQuickKundaliModal((prev) => ({
        ...prev,
        loading: false,
        error: err.message || 'Failed to load Quick Kundali. Ensure Python backend (port 8000) is running.',
      }));
    }
  };

  const handleOpenNumerology = async (targetMsg) => {
    const bd = targetMsg?.birthDetails;
    if (!bd || !bd.dob || bd.dob === 'Not provided') {
      alert('Date of Birth (DOB) is not available for this user yet.');
      return;
    }

    const pythonBase =
      import.meta.env.VITE_PYTHON_ASTRO_URL ||
      (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
        ? 'http://localhost:8000'
        : 'https://pinak-bdvt.onrender.com');

    const userName = targetMsg.senderName || 'User';
    const dobClean = bd.dob.slice(0, 10);

    setNumerologyModal({
      loading: true,
      error: null,
      userName,
      questionText: targetMsg.text || '',
      dob: dobClean,
      data: null,
    });

    try {
      const res = await fetch(`${pythonBase}/api/numerology/detailed-report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: userName, dob: dobClean }),
      });
      if (!res.ok) throw new Error(`Numerology API HTTP ${res.status}`);
      const data = await res.json();
      setNumerologyModal({
        loading: false,
        error: null,
        userName,
        questionText: targetMsg.text || '',
        dob: dobClean,
        data,
      });
    } catch (err) {
      console.error('Numerology fetch error:', err);
      setNumerologyModal((prev) => ({
        ...prev,
        loading: false,
        error: err.message || 'Failed to load Numerology details. Ensure Python backend (port 8000) is running.',
      }));
    }
  };

  const sendAstrologerRequest = (targetMsg, actionType, amount = 0) => {
    if (!socket || !targetMsg?.senderSocketId) return;
    socket.emit('stream-astrologer-action', {
      targetSocketId: targetMsg.senderSocketId,
      astrologerId: profile?._id,
      astrologerName: profile?.name || 'Astrologer',
      actionType,
      amount,
      questionText: targetMsg.text || '',
    });
    setRequestNotice(
      actionType === 'follow'
        ? `Sent Follow request to ${targetMsg.senderName}`
        : `Sent ₹${amount} Guru Dakshina request to ${targetMsg.senderName}`
    );
    setTimeout(() => setRequestNotice(''), 3500);
  };

  const handleAcceptPrivateCall = async () => {
    if (!incomingPrivateCall || !socket || !profile) return;
    const req = incomingPrivateCall;
    const privateChannel = `private_${profile._id}_${req.userSocketId.slice(-6)}`;
    setIncomingPrivateCall(null);
    try {
      // Leave public Agora channel so public viewers cannot hear/see
      await client.leave().catch(() => { });
      const tokenRes = await api.getAgoraToken(privateChannel, 'publisher', 0);
      await client.join(APP_ID.trim(), privateChannel, tokenRes.token, null);
      if (localTracks.audioTrack && localTracks.videoTrack) {
        await client.publish([localTracks.audioTrack, localTracks.videoTrack]);
      }
      setActivePrivateCall({ userSocketId: req.userSocketId, userName: req.userName, privateChannel });
      setSessionEarnings((prev) => ({
        ...prev,
        total: prev.total + (Number(req.fee) || 99),
        privateCalls: prev.privateCalls + 1,
      }));
      socket.emit('stream-private-call-response', {
        astrologerId: profile._id,
        userSocketId: req.userSocketId,
        accepted: true,
        privateChannel,
        fee: req.fee,
      });
    } catch (err) {
      console.error('Failed to start private 1-on-1 call:', err);
      alert('Failed to start Private 1-on-1 Call: ' + (err.message || err));
    }
  };

  const handleDeclinePrivateCall = () => {
    if (!incomingPrivateCall || !socket || !profile) return;
    socket.emit('stream-private-call-response', {
      astrologerId: profile._id,
      userSocketId: incomingPrivateCall.userSocketId,
      accepted: false,
    });
    setIncomingPrivateCall(null);
  };

  const handleEndPrivateCallHost = async () => {
    if (!activePrivateCall || !socket || !profile) return;
    const targetSock = activePrivateCall.userSocketId;
    setActivePrivateCall(null);
    try {
      await client.leave().catch(() => { });
      socket.emit('stream-private-call-end', {
        astrologerId: profile._id,
        targetSocketId: targetSock,
      });
      // Rejoin public live stream channel seamlessly
      const tokenRes = await api.getAgoraToken(String(profile._id), 'publisher', 0);
      await client.join(APP_ID.trim(), String(profile._id), tokenRes.token, null);
      await client.enableDualStream().catch(() => { });
      if (localTracks.audioTrack && localTracks.videoTrack) {
        await client.publish([localTracks.audioTrack, localTracks.videoTrack]);
      }
    } catch (err) {
      console.error('Failed to resume public stream:', err);
    }
  };

  const handleConvertReply = async (langOverride = null) => {
    const target = langOverride || replyTargetLang;
    if (!newMessage.trim() || target === 'original' || isConvertingReply) return;
    try {
      setIsConvertingReply(true);
      const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
      const base =
        import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '') ||
        (isLocal ? 'http://localhost:5000/api' : 'https://astrology-run-backend.onrender.com/api');
      const res = await fetch(`${base}/translate/astro-polish`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: newMessage.trim(), targetLang: target }),
      });
      const data = await res.json();
      if (data?.success && data?.convertedText) {
        setNewMessage(data.convertedText);
      }
    } catch (err) {
      console.error('Smart Polish conversion failed:', err);
    } finally {
      setIsConvertingReply(false);
    }
  };

  const handleSendMessage = () => {
    if (!newMessage.trim() || !socket || !profile) return;
    socket.emit('send-stream-message', {
      astrologerId: profile._id,
      senderName: profile.name || 'Astrologer',
      text: newMessage.trim(),
      isAstrologer: true,
      ...(replyingPrivatelyTo
        ? {
          isPrivate: true,
          targetSocketId: replyingPrivatelyTo.socketId,
          targetName: replyingPrivatelyTo.senderName,
        }
        : {}),
    });
    setNewMessage('');
  };

  const togglePrivateVoiceNote = async () => {
    if (!replyingPrivatelyTo || !socket || !profile) {
      alert('Click "Reply Privately" on a user\'s private question first.');
      return;
    }

    if (isRecordingPrivateAudio && mediaRecorderRef.current) {
      if (privateAudioTimerRef.current) clearInterval(privateAudioTimerRef.current);
      mediaRecorderRef.current.stop();
      setIsRecordingPrivateAudio(false);
      setPrivateAudioSeconds(0);
      return;
    }

    try {
      // Mute public Agora mic while recording private voice note so public viewers cannot hear
      if (localTracks.audioTrack) {
        await localTracks.audioTrack.setEnabled(false).catch(() => { });
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      mediaRecorderRef.current = recorder;

      const targetInfo = { ...replyingPrivatelyTo };

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        if (privateAudioTimerRef.current) clearInterval(privateAudioTimerRef.current);
        setIsRecordingPrivateAudio(false);
        setPrivateAudioSeconds(0);
        stream.getTracks().forEach((t) => t.stop());
        // Restore public Agora mic
        if (localTracks.audioTrack) {
          await localTracks.audioTrack.setEnabled(true).catch(() => { });
        }
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        if (blob.size < 500) return;
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64Audio = reader.result;
          socket.emit('send-stream-message', {
            astrologerId: profile._id,
            senderName: profile.name || 'Astrologer',
            text: '🎙️ Private Voice Note',
            audioData: base64Audio,
            isAstrologer: true,
            isPrivate: true,
            targetSocketId: targetInfo.socketId,
            targetName: targetInfo.senderName,
          });
        };
        reader.readAsDataURL(blob);
      };

      recorder.start();
      setIsRecordingPrivateAudio(true);
      setPrivateAudioSeconds(0);
      if (privateAudioTimerRef.current) clearInterval(privateAudioTimerRef.current);
      privateAudioTimerRef.current = setInterval(() => {
        setPrivateAudioSeconds((prev) => {
          const next = prev + 1;
          if (next >= 40) {
            clearInterval(privateAudioTimerRef.current);
            if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
              mediaRecorderRef.current.stop();
            }
            return 40;
          }
          return next;
        });
      }, 1000);
    } catch (err) {
      console.error('Private voice note error:', err);
      if (localTracks.audioTrack) {
        await localTracks.audioTrack.setEnabled(true).catch(() => { });
      }
      setIsRecordingPrivateAudio(false);
      alert('Could not access microphone for private voice note: ' + (err.message || err));
    }
  };

  const handleVoiceTyping = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Your browser does not support Voice Typing. Try Google Chrome.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsRecordingVoice(true);
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setNewMessage((prev) => (prev ? prev + ' ' + transcript : transcript));
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error:", event.error);
      setIsRecordingVoice(false);
    };

    recognition.onend = () => {
      setIsRecordingVoice(false);
    };

    recognition.start();
  };

  const applyVirtualBackground = async (bgOption) => {
    try {
      setVbLoading(true);
      let videoTrack = localTracks.videoTrack;
      if (!videoTrack) {
        const [microphoneTrack, cameraTrack] = await AgoraRTC.createMicrophoneAndCameraTracks(HD_AUDIO_CONFIG, HD_VIDEO_CONFIG);
        setLocalTracks({ videoTrack: cameraTrack, audioTrack: microphoneTrack });
        setHasPermissions(true);
        if (videoRef.current) cameraTrack.play(videoRef.current, { mirror: false });
        videoTrack = cameraTrack;
      }

      if (!vbProcessorRef.current) {
        const processor = vbExtension.createProcessor();
        await processor.init();
        videoTrack.pipe(processor).pipe(videoTrack.processorDestination);
        vbProcessorRef.current = processor;
      }

      const processor = vbProcessorRef.current;

      if (bgOption.type === 'none') {
        await processor.disable();
        setSelectedBg('none');
      } else if (bgOption.type === 'blur') {
        processor.setOptions({ type: 'blur', blurDegree: 2 });
        await processor.enable();
        setSelectedBg('blur');
      } else if (bgOption.type === 'img' && bgOption.src) {
        const imgEl = new window.Image();
        imgEl.crossOrigin = 'anonymous';
        await new Promise((resolve, reject) => {
          imgEl.onload = resolve;
          imgEl.onerror = reject;
          imgEl.src = bgOption.src;
        });
        processor.setOptions({ type: 'img', source: imgEl, fit: 'cover' });
        await processor.enable();
        setSelectedBg(bgOption.id);
      }
    } catch (err) {
      console.error('Virtual Background error:', err);
      alert('Could not apply virtual background: ' + (err?.message || err));
    } finally {
      setVbLoading(false);
    }
  };

  const handleCustomBgUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    applyVirtualBackground({ id: 'custom', name: 'Custom', type: 'img', src: objectUrl });
  };

  const toggleVideo = async () => {
    if (localTracks.videoTrack) {
      const nextEnabled = !localTracks.videoTrack.enabled;
      await localTracks.videoTrack.setEnabled(nextEnabled);
      setIsVideoOff(!nextEnabled);
    }
  };

  const toggleAudio = async () => {
    if (localTracks.audioTrack) {
      const nextEnabled = !localTracks.audioTrack.enabled;
      await localTracks.audioTrack.setEnabled(nextEnabled);
      setIsAudioMuted(!nextEnabled);
    }
  };

  const handleOpenAstroTools = async () => {
    const baseToolsUrl =
      window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
        ? 'http://localhost:5173'
        : 'https://pinak-1.onrender.com';
    const astroImg = profile?.profileImage || profile?.image || profile?.avatar || '';
    const astroParams = new URLSearchParams();
    if (profile?.name) astroParams.set('astrologer', profile.name);
    if (astroImg) astroParams.set('astrologer_image', astroImg);
    const targetUrl = astroParams.toString()
      ? `${baseToolsUrl}/?${astroParams.toString()}`
      : baseToolsUrl;

    const win = window.open('about:blank', '_blank');
    if (win) {
      win.document.write(
        '<html><head><title>Loading Astro Tools...</title></head><body style="display:flex;justify-content:center;align-items:center;height:100vh;background-color:#0f172a;color:#f59e0b;font-family:sans-serif;font-size:1.2rem;">Loading Astro Tools, please wait...</body></html>'
      );
    }

    try {
      const response = await api.request('/audit/start', {
        method: 'POST',
        body: JSON.stringify({ phoneUsed: profile?.phone || 'live_stream_session' })
      });
      const logId = response?.logId;
      if (win) {
        win.location.href = targetUrl;
        if (logId) {
          const timer = setInterval(() => {
            if (win.closed) {
              clearInterval(timer);
              api.request(`/audit/end/${logId}`, { method: 'POST' }).catch(() => { });
            }
          }, 1000);
        }
      }
    } catch (err) {
      console.error('Audit log start failed:', err);
      if (win) {
        win.location.href = targetUrl;
      }
    }
  };

  if (!profile) return <div className="p-8 text-center">Loading Profile...</div>;

  return (
    <div className="h-screen overflow-hidden bg-slate-950 flex flex-col font-sans">
      {/* Sticky Header */}
      <div className="sticky top-0 z-30 shrink-0 bg-slate-900 border-b border-white/10 p-4 flex items-center justify-between shadow-md">
        <div>
          <h1 className="text-xl font-bold text-white">Live Stream Studio</h1>
          <p className="text-sm text-slate-400">Broadcast your wisdom to your followers</p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Live Session Earnings & Dakshina Tracker */}
          {isLive && (
            <div className="bg-amber-500/15 border border-amber-400/40 text-amber-200 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2">
              <span className="text-amber-400">💰 ₹{sessionEarnings.total}</span>
              <span className="text-white/25">|</span>
              <span>🎁 {sessionEarnings.gifts}</span>
              <span className="text-white/25">|</span>
              <span>🔒 {sessionEarnings.privateCalls}</span>
            </div>
          )}
          <button
            type="button"
            onClick={handleOpenAstroTools}
            className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg font-semibold flex items-center gap-2 border border-purple-400/30 shadow-md transition cursor-pointer"
            title="Open Vedic Astrology Tools in a new tab"
          >
            <Compass className="w-4 h-4" /> Astro Tools
          </button>

          {isLive ? (
            <div className="flex items-center gap-3">
              {activePrivateCall ? (
                <button
                  type="button"
                  onClick={handleEndPrivateCallHost}
                  className="bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-lg font-bold text-xs flex items-center gap-2 border border-purple-300 shadow-lg animate-pulse cursor-pointer"
                >
                  <Lock className="w-4 h-4" /> In Private 1-on-1 ({activePrivateCall.userName}) • End &amp; Resume Public
                </button>
              ) : (
                <div className="bg-red-500/20 text-red-500 font-bold px-3 py-1 rounded-full flex items-center gap-2 border border-red-500/30">
                  <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                  YOU ARE LIVE
                </div>
              )}
              <button
                onClick={stopLiveStream}
                className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-lg font-semibold flex items-center gap-2 border border-white/10 transition"
              >
                <PhoneOff className="w-4 h-4 text-red-500" /> End Stream
              </button>
            </div>
          ) : (
            <button
              onClick={startLiveStream}
              className="bg-amber-500 hover:bg-amber-600 text-slate-900 px-6 py-2 rounded-lg font-bold shadow-lg shadow-amber-500/20 transition flex items-center gap-2"
            >
              <Video className="w-5 h-5" /> Go Live Now
            </button>
          )}
        </div>
      </div>

      {/* Main Studio Area */}
      <div className="flex-1 flex flex-col lg:flex-row p-3 gap-4 min-h-0 overflow-hidden">

        {/* Video Preview */}
        <div className="flex-1 bg-black rounded-2xl border border-white/10 overflow-hidden relative shadow-2xl flex items-center justify-center">

          {/* Vedic Virtual Background Selector Bar (works before & during Live) */}
          <div className="absolute top-4 left-4 right-4 z-20 flex items-center gap-2 bg-slate-950/75 backdrop-blur-md border border-white/15 rounded-2xl px-3 py-2 overflow-x-auto">
            <span className="text-[11px] font-bold text-amber-400 flex items-center gap-1 shrink-0">
              <ImageIcon className="w-3.5 h-3.5" /> Background:
            </span>
            {VEDIC_WALLPAPERS.map((bg) => (
              <button
                key={bg.id}
                type="button"
                disabled={vbLoading}
                onClick={() => applyVirtualBackground(bg)}
                className={`shrink-0 flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-semibold border transition cursor-pointer disabled:opacity-50 ${selectedBg === bg.id
                  ? 'bg-amber-500 text-slate-950 border-amber-300 shadow'
                  : 'bg-white/10 text-slate-200 border-white/15 hover:bg-white/20'
                  }`}
              >
                {bg.src && (
                  <img src={bg.src} alt={bg.name} className="w-5 h-5 rounded object-cover" />
                )}
                <span>{bg.name}</span>
              </button>
            ))}

            <input
              ref={bgFileInputRef}
              type="file"
              accept="image/*"
              onChange={handleCustomBgUpload}
              className="hidden"
            />
          </div>

          <div ref={videoRef} className="w-full h-full absolute inset-0"></div>

          {!hasPermissions && !isLive && (
            <div className="text-center z-10 p-6 bg-slate-900/80 backdrop-blur-md rounded-2xl border border-white/5 shadow-xl">
              <div className="w-20 h-20 rounded-full bg-slate-800 flex items-center justify-center mx-auto mb-4 border border-white/10">
                <Video className="w-8 h-8 text-slate-300" />
              </div>
              <h2 className="text-xl font-bold text-white mb-2">Camera Access Required</h2>
              <p className="text-slate-400 text-sm mb-6 max-w-xs mx-auto">Please allow camera and microphone permissions to start streaming.</p>
              <button
                onClick={requestPermissions}
                className="bg-slate-800 hover:bg-slate-700 text-white px-6 py-2 rounded-lg font-semibold border border-white/10 transition"
              >
                Enable Camera
              </button>
            </div>
          )}

          {/* Muted / Camera Off Status Badges on Video */}
          {hasPermissions && (isAudioMuted || isVideoOff) && (
            <div className="absolute bottom-24 left-1/2 -translate-x-1/2 z-20 flex flex-wrap items-center justify-center gap-2">
              {isAudioMuted && (
                <div className="bg-red-600/90 text-white text-xs font-extrabold px-3.5 py-1.5 rounded-full flex items-center gap-1.5 shadow-lg border border-red-300/50">
                  <MicOff className="w-3.5 h-3.5" /> MIC MUTED
                </div>
              )}
              {isVideoOff && (
                <div className="bg-red-700/95 text-white text-xs font-extrabold px-3.5 py-1.5 rounded-full flex items-center gap-1.5 shadow-lg border border-red-300/50">
                  <VideoOff className="w-3.5 h-3.5" /> CAMERA OFF — Messages &amp; 1-on-1 Calls Paused
                </div>
              )}
            </div>
          )}

          {/* Stream Controls Overlay */}
          {hasPermissions && (
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-slate-900/85 backdrop-blur-md px-5 py-2.5 rounded-full border border-white/15 flex items-center gap-3 z-20 shadow-xl">
              <button
                type="button"
                onClick={toggleAudio}
                className={`px-4 h-11 rounded-full flex items-center justify-center gap-2 text-xs font-bold border transition cursor-pointer ${isAudioMuted
                    ? 'bg-red-600 hover:bg-red-500 text-white border-red-400'
                    : 'bg-slate-800 hover:bg-slate-700 text-white border-white/10'
                  }`}
                title={isAudioMuted ? 'Unmute Microphone' : 'Mute Microphone'}
              >
                {isAudioMuted ? <><MicOff className="w-4 h-4" /> Unmute</> : <><Mic className="w-4 h-4" /> Mute</>}
              </button>
              <button
                type="button"
                onClick={toggleVideo}
                className={`px-4 h-11 rounded-full flex items-center justify-center gap-2 text-xs font-bold border transition cursor-pointer ${isVideoOff
                    ? 'bg-red-600 hover:bg-red-500 text-white border-red-400'
                    : 'bg-slate-800 hover:bg-slate-700 text-white border-white/10'
                  }`}
                title={isVideoOff ? 'Turn Camera On' : 'Turn Camera Off'}
              >
                {isVideoOff ? <><VideoOff className="w-4 h-4" /> Cam Off</> : <><Video className="w-4 h-4" /> Camera</>}
              </button>
            </div>
          )}
        </div>

        {/* Live Chat Sidebar */}
        <div
          className={`w-full bg-slate-900 rounded-2xl border border-white/10 overflow-hidden flex flex-col shadow-xl min-h-0 transition-all duration-300 ${isChatExpanded ? 'lg:w-[65%]' : 'lg:w-[460px] xl:w-[520px]'
            }`}
        >
          <div className="p-4 border-b border-white/10 bg-slate-800/50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setChatTab('all')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${chatTab === 'all'
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
              >
                All Chat
              </button>
              <button
                type="button"
                onClick={() => setChatTab('queue')}
                className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${chatTab === 'queue'
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
              >
                <span>Queue</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${questionQueue.length > 0 ? 'bg-red-500 text-white' : 'bg-slate-700 text-slate-300'
                  }`}>
                  {questionQueue.length}
                </span>
              </button>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  const next = !slowModeEnabled;
                  setSlowModeEnabled(next);
                  if (socket && profile) {
                    socket.emit('stream-slow-mode', { astrologerId: profile._id, enabled: next, seconds: 20 });
                  }
                }}
                className={`text-[11px] font-bold px-2 py-1 rounded-lg border transition cursor-pointer ${slowModeEnabled
                    ? 'bg-amber-500 text-slate-950 border-amber-300'
                    : 'bg-slate-800 text-slate-300 border-white/10 hover:bg-slate-700'
                  }`}
                title="Toggle 20-second Slow Mode for audience chat"
              >
                🐢 {slowModeEnabled ? 'Slow: 20s' : 'Slow'}
              </button>
              <div
                className="flex items-center gap-1 bg-purple-950/70 border border-purple-400/40 rounded-lg px-2 py-0.5 text-[11px] text-purple-200"
                title="Private message fee per message (Minimum ₹15)"
              >
                <span className="font-bold whitespace-nowrap">🔒 ₹</span>
                <input
                  type="number"
                  min={15}
                  step={1}
                  value={privateMsgPrice}
                  onChange={(e) => {
                    const val = e.target.value;
                    setPrivateMsgPrice(val === '' ? '' : Number(val));
                  }}
                  onBlur={() => {
                    const safe = Math.max(15, Math.floor(Number(privateMsgPrice) || 15));
                    setPrivateMsgPrice(safe);
                    if (socket && profile) {
                      socket.emit('stream-private-msg-price', { astrologerId: profile._id, price: safe });
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      const safe = Math.max(15, Math.floor(Number(privateMsgPrice) || 15));
                      setPrivateMsgPrice(safe);
                      if (socket && profile) {
                        socket.emit('stream-private-msg-price', { astrologerId: profile._id, price: safe });
                      }
                    }
                  }}
                  className="w-12 bg-slate-900 text-white text-center font-bold rounded px-1 py-0.5 border border-purple-400/30 focus:outline-none focus:border-amber-400"
                />
                <span className="text-[10px] text-purple-300">/msg</span>
              </div>
              <button
                type="button"
                onClick={() => setIsChatExpanded((prev) => !prev)}
                className={`text-xs font-bold px-2.5 py-1 rounded-lg border transition cursor-pointer ${isChatExpanded
                  ? 'bg-purple-600 text-white border-purple-400'
                  : 'bg-slate-800 text-slate-200 border-white/10 hover:bg-slate-700'
                  }`}
                title="Toggle expanded chat view (65% width)"
              >
                {isChatExpanded ? '↙ Normal View' : '⛶ Expand Chat'}
              </button>
              <span className="text-xs font-semibold text-slate-400 bg-slate-950 px-2 py-1 rounded-md flex items-center gap-1 border border-white/5">
                <Users className="w-3 h-3" /> Live
              </span>
            </div>
          </div>

          {/* STICKY "NOW ANSWERING" CARD (Pinned above scrolling chat/queue) */}
          {nowAnswering && (
            <div className="p-3 bg-gradient-to-r from-amber-500/20 via-amber-950/60 to-slate-900 border-b border-amber-400/50 shrink-0">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-[10px] font-black uppercase tracking-wider text-amber-300 flex items-center gap-1">
                  📌 Now Answering • {nowAnswering.senderName}
                </span>
                <div className="flex items-center gap-1.5">
                  {nowAnswering.birthDetails && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleOpenQuickKundali(nowAnswering)}
                        className="text-[10px] font-bold px-2.5 py-0.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer"
                      >
                        🔮 Quick Kundali
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenNumerology(nowAnswering)}
                        className="text-[10px] font-bold px-2.5 py-0.5 rounded bg-teal-600 hover:bg-teal-500 text-white cursor-pointer"
                      >
                        🔢 Numerology
                      </button>
                    </>
                  )}
                  {nowAnswering.isPrivate && nowAnswering.senderSocketId && (
                    <button
                      type="button"
                      onClick={() =>
                        setReplyingPrivatelyTo({
                          socketId: nowAnswering.senderSocketId,
                          senderName: nowAnswering.senderName,
                        })
                      }
                      className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-600 hover:bg-purple-500 text-white cursor-pointer"
                    >
                      Private Reply
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setNowAnswering(null);
                      if (socket && profile) {
                        socket.emit('stream-now-answering', { astrologerId: profile._id, userName: null, questionText: '' });
                      }
                      if (replyingPrivatelyTo?.socketId === nowAnswering.senderSocketId) {
                        setReplyingPrivatelyTo(null);
                      }
                    }}
                    className="text-[10px] font-bold px-2.5 py-0.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
                  >
                    ✓ Mark Done
                  </button>
                </div>
              </div>
              <p className="text-xs text-white font-medium leading-snug">{nowAnswering.text}</p>
              {nowAnswering.birthDetails && (
                <div className="mt-1.5 px-2 py-1 rounded-lg bg-black/40 border border-amber-400/30 text-[11px] text-amber-200 flex flex-wrap gap-x-3 gap-y-0.5">
                  <span><strong>DOB:</strong> {nowAnswering.birthDetails.dob}</span>
                  <span><strong>Time:</strong> {nowAnswering.birthDetails.tob}</span>
                  <span><strong>Location:</strong> {nowAnswering.birthDetails.pob}</span>
                </div>
              )}

              {/* Astrologer-Controlled Action Bar: Ask to Follow or Request Guru Dakshina */}
              {nowAnswering.senderSocketId && (
                <div className="mt-2 pt-2 border-t border-white/10 flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => sendAstrologerRequest(nowAnswering, 'follow')}
                    className="text-[10px] font-bold px-2 py-1 rounded-lg bg-emerald-600/80 hover:bg-emerald-500 text-white transition cursor-pointer"
                  >
                    🙏 Ask to Follow
                  </button>
                  {[
                    { emoji: '🪔', amt: 11 },
                    { emoji: '🌺', amt: 21 },
                    { emoji: '🏺', amt: 51 },
                    { emoji: '📿', amt: 101 },
                  ].map((opt) => (
                    <button
                      key={opt.amt}
                      type="button"
                      onClick={() => sendAstrologerRequest(nowAnswering, 'dakshina', opt.amt)}
                      className="text-[10px] font-bold px-2 py-1 rounded-lg bg-amber-500/25 hover:bg-amber-500/45 border border-amber-400/40 text-amber-200 transition cursor-pointer"
                      title={`Request ₹${opt.amt} Guru Dakshina from ${nowAnswering.senderName}`}
                    >
                      {opt.emoji} ₹{opt.amt}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setRemedyModalTarget({ senderSocketId: nowAnswering.senderSocketId, senderName: nowAnswering.senderName })}
                    className="text-[10px] font-bold px-2 py-1 rounded-lg bg-teal-600/80 hover:bg-teal-500 text-white transition cursor-pointer"
                    title="Push a Vedic Remedy / Mantra card directly to this user"
                  >
                    🕉️ Send Remedy
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (socket && window.confirm(`Mute ${nowAnswering.senderName} from chatting?`)) {
                        socket.emit('stream-moderate-user', { targetSocketId: nowAnswering.senderSocketId, action: 'mute' });
                        setRequestNotice(`Muted ${nowAnswering.senderName}`);
                        setTimeout(() => setRequestNotice(''), 3000);
                      }
                    }}
                    className="text-[10px] font-bold px-2 py-1 rounded-lg bg-red-600/70 hover:bg-red-500 text-white transition cursor-pointer"
                    title="Mute this user in chat"
                  >
                    🔇 Mute
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (socket && window.confirm(`Kick ${nowAnswering.senderName} from this live stream?`)) {
                        socket.emit('stream-moderate-user', { targetSocketId: nowAnswering.senderSocketId, action: 'kick' });
                        setNowAnswering(null);
                      }
                    }}
                    className="text-[10px] font-bold px-2 py-1 rounded-lg bg-red-800 hover:bg-red-700 text-white transition cursor-pointer"
                    title="Kick this user from the live stream"
                  >
                    🚫 Kick
                  </button>
                </div>
              )}
              {requestNotice && (
                <div className="mt-1.5 text-[11px] font-semibold text-emerald-300">
                  ✅ {requestNotice}
                </div>
              )}
            </div>
          )}

          <div className="flex-1 p-4 overflow-y-auto flex flex-col">
            {!isLive ? (
              <div className="bg-slate-900/30 h-full flex items-center justify-center text-slate-500 text-sm flex-1">
                <p>Go live to start interacting with your audience!</p>
              </div>
            ) : chatTab === 'queue' ? (
              <div className="space-y-3">
                {questionQueue.length === 0 ? (
                  <div className="text-center text-slate-500 text-xs py-10">
                    No pending questions in queue yet. Paid Dakshina &amp; Private questions automatically sort to the top.
                  </div>
                ) : (
                  questionQueue.map((q) => (
                    <div
                      key={q.id}
                      className={`rounded-xl p-3 text-sm border ${q.priority === 1
                        ? 'bg-amber-500/15 border-amber-400/60'
                        : q.priority === 2
                          ? 'bg-purple-950/60 border-purple-400/50'
                          : 'bg-white/5 border-white/10'
                        }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className={`text-[10px] font-black uppercase px-1.5 py-0.5 rounded shrink-0 ${q.priority === 1
                            ? 'bg-amber-500 text-slate-950'
                            : q.priority === 2
                              ? 'bg-purple-600 text-white'
                              : 'bg-slate-700 text-slate-200'
                            }`}>
                            {q.priority === 1 ? '🥇 Dakshina' : q.priority === 2 ? '🔒 Private' : 'Free'}
                          </span>
                          <span className="text-amber-400 font-bold text-xs truncate">{q.senderName}</span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setNowAnswering(q);
                              setQuestionQueue((prev) => prev.filter((item) => item.id !== q.id));
                              if (socket && profile) {
                                socket.emit('stream-now-answering', {
                                  astrologerId: profile._id,
                                  userName: q.senderName,
                                  questionText: q.text,
                                });
                              }
                              if (q.isPrivate && q.senderSocketId) {
                                setReplyingPrivatelyTo({ socketId: q.senderSocketId, senderName: q.senderName });
                              }
                            }}
                            className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 transition cursor-pointer"
                          >
                            Answer Now
                          </button>
                          <button
                            type="button"
                            onClick={() => setQuestionQueue((prev) => prev.filter((item) => item.id !== q.id))}
                            className="p-1 text-slate-400 hover:text-white rounded"
                            title="Dismiss"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="text-white text-xs leading-relaxed">{q.text}</p>
                      {q.birthDetails && (
                        <div className="mt-1.5 px-2 py-1 rounded-lg bg-amber-500/15 border border-amber-400/30 text-[10px] text-amber-200 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap gap-x-2.5 gap-y-0.5">
                            <span><strong>DOB:</strong> {q.birthDetails.dob}</span>
                            <span><strong>Time:</strong> {q.birthDetails.tob}</span>
                            <span><strong>Loc:</strong> {q.birthDetails.pob}</span>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleOpenQuickKundali(q)}
                              className="px-2 py-0.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[10px] transition cursor-pointer"
                            >
                              🔮 Quick Kundali
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenNumerology(q)}
                              className="px-2 py-0.5 rounded bg-teal-600 hover:bg-teal-500 text-white font-bold text-[10px] transition cursor-pointer"
                            >
                              🔢 Numerology
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            ) : (
              <>
                <div className="flex-1"></div>
                <div className="space-y-4">
                  <div className="bg-white/5 rounded-xl p-3 text-sm border border-amber-500/20">
                    <span className="text-amber-500 font-bold">System:</span> Welcome to your live stream. Be respectful to your audience.
                  </div>
                  {messages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`rounded-xl p-3 text-sm border ${msg.isPrivate
                        ? 'bg-purple-950/60 border-purple-400/50'
                        : 'bg-white/5 border-transparent'
                        }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          {msg.isPrivate && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider bg-purple-500/35 text-purple-200 px-1.5 py-0.5 rounded mr-1.5">
                              <Lock className="w-2.5 h-2.5" />
                              {msg.targetName ? `Private → ${msg.targetName}` : 'Private Question'}
                            </span>
                          )}
                          <span className="text-amber-500 font-bold">{msg.senderName}: </span>
                          <span className="text-white">{msg.text}</span>
                          {msg.audioData && (
                            <audio controls src={msg.audioData} className="mt-2 h-8 w-full max-w-[260px]" />
                          )}
                        </div>
                        {msg.isPrivate && msg.senderSocketId && !msg.targetName && (
                          <button
                            type="button"
                            onClick={() =>
                              setReplyingPrivatelyTo({
                                socketId: msg.senderSocketId,
                                senderName: msg.senderName,
                              })
                            }
                            className="shrink-0 text-[11px] font-bold px-2.5 py-1 rounded-lg bg-purple-600 hover:bg-purple-500 text-white transition cursor-pointer"
                          >
                            Reply Privately
                          </button>
                        )}
                      </div>
                      {msg.birthDetails && (
                        <div className="mt-2 px-2.5 py-1.5 rounded-lg bg-amber-500/15 border border-amber-400/30 text-[11px] text-amber-200 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap gap-x-3 gap-y-1">
                            <span><strong>DOB:</strong> {msg.birthDetails.dob}</span>
                            <span><strong>Time:</strong> {msg.birthDetails.tob}</span>
                            <span><strong>Location:</strong> {msg.birthDetails.pob}</span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleOpenQuickKundali(msg)}
                              className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[11px] transition cursor-pointer"
                            >
                              🔮 Quick Kundali
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenNumerology(msg)}
                              className="px-2.5 py-1 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-bold text-[11px] transition cursor-pointer"
                            >
                              🔢 Numerology
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
              </>
            )}
          </div>

          <div className="p-4 border-t border-white/10">
            {/* 1-Click Quick Reply Presets */}
            {isLive && (
              <div className="mb-2 flex items-center gap-1.5 overflow-x-auto pb-0.5">
                {QUICK_REPLY_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setNewMessage(preset)}
                    className="shrink-0 px-2.5 py-1 rounded-full bg-white/5 hover:bg-amber-500/20 border border-white/10 text-[10px] font-semibold text-slate-200 transition cursor-pointer"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            )}
            {/* Hinglish Smart Polish Language Bar */}
            <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
              <div className="flex items-center gap-1">
                {[
                  { id: 'original', label: 'Original' },
                  { id: 'en', label: '→ English' },
                  { id: 'hi', label: '→ हिंदी' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setReplyTargetLang(opt.id)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition cursor-pointer ${replyTargetLang === opt.id
                        ? 'bg-amber-500 text-slate-950 border-amber-300'
                        : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/15'
                      }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              {replyTargetLang !== 'original' && (
                <button
                  type="button"
                  disabled={!newMessage.trim() || isConvertingReply}
                  onClick={() => handleConvertReply()}
                  className="px-2.5 py-1 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-[10px] font-bold transition cursor-pointer disabled:opacity-40"
                  title="Convert Hinglish text so you can preview & edit before sending"
                >
                  {isConvertingReply ? 'Converting...' : '✨ Convert'}
                </button>
              )}
            </div>
            {replyingPrivatelyTo && (
              <div className="mb-2 px-3 py-1.5 rounded-xl bg-purple-600/25 border border-purple-400/40 flex items-center justify-between text-xs text-purple-200">
                <span className="flex items-center gap-1.5 font-semibold">
                  <Lock className="w-3.5 h-3.5 text-purple-300" />
                  Replying privately to <strong className="text-white">{replyingPrivatelyTo.senderName}</strong>
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={togglePrivateVoiceNote}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${isRecordingPrivateAudio
                        ? 'bg-red-600 text-white animate-pulse'
                        : 'bg-purple-600 hover:bg-purple-500 text-white'
                      }`}
                    title="Record a WhatsApp-style Private Voice Note (public mic auto-mutes while recording)"
                  >
                    {isRecordingPrivateAudio ? `⏹ Send Voice (${40 - privateAudioSeconds}s)` : '🎙️ Voice Note (Max 40s)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setReplyingPrivatelyTo(null)}
                    className="text-purple-200 hover:text-white p-0.5"
                    title="Switch back to Public Reply"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
            <div className="flex items-center gap-2">
              <button
                onClick={handleVoiceTyping}
                disabled={!isLive || isRecordingVoice}
                className={`p-2 rounded-full border transition-all ${!isLive ? 'bg-white/5 text-slate-600 border-white/5 cursor-not-allowed' : isRecordingVoice ? 'bg-red-500 text-white border-red-500 animate-pulse' : 'bg-white/5 text-amber-500 border-white/10 hover:bg-white/10'}`}
                title="Voice Typing"
              >
                <Mic className="w-5 h-5" />
              </button>
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder={isRecordingVoice ? "Listening..." : "Reply to audience..."}
                disabled={!isLive}
                className="flex-1 bg-white/5 border border-white/10 rounded-full px-4 py-2 text-white text-sm focus:outline-none focus:border-amber-500 transition disabled:opacity-50"
              />
              <button
                onClick={handleSendMessage}
                disabled={!isLive}
                className="bg-amber-500 text-slate-900 p-2 rounded-full hover:bg-amber-400 transition disabled:opacity-50"
              >
                <svg className="w-5 h-5 transform rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path></svg>
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* SEND REMEDY / MANTRA CARD MODAL (to specific user) */}
      {remedyModalTarget && (
        <div className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-teal-400/50 rounded-3xl max-w-md w-full p-5 shadow-2xl text-white">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-extrabold text-teal-300">
                🕉️ Send Remedy Card → {remedyModalTarget.senderName}
              </h3>
              <button type="button" onClick={() => setRemedyModalTarget(null)} className="p-1 text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2 mb-3 max-h-48 overflow-y-auto">
              {QUICK_REMEDY_PRESETS.map((r) => (
                <button
                  key={r.title}
                  type="button"
                  onClick={() => {
                    if (socket) {
                      socket.emit('stream-send-remedy', {
                        targetSocketId: remedyModalTarget.senderSocketId,
                        astrologerName: profile?.name || 'Astrologer',
                        title: r.title,
                        remedyText: r.text,
                      });
                    }
                    setRequestNotice(`Sent ${r.title} to ${remedyModalTarget.senderName}`);
                    setTimeout(() => setRequestNotice(''), 3000);
                    setRemedyModalTarget(null);
                  }}
                  className="w-full text-left p-2.5 rounded-xl bg-white/5 hover:bg-teal-500/20 border border-white/10 transition cursor-pointer"
                >
                  <div className="text-xs font-bold text-amber-300">{r.title}</div>
                  <div className="text-[11px] text-slate-300 mt-0.5">{r.text}</div>
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={customRemedyText}
                onChange={(e) => setCustomRemedyText(e.target.value)}
                placeholder="Or type a custom remedy/mantra..."
                className="flex-1 bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-400"
              />
              <button
                type="button"
                disabled={!customRemedyText.trim()}
                onClick={() => {
                  if (socket && customRemedyText.trim()) {
                    socket.emit('stream-send-remedy', {
                      targetSocketId: remedyModalTarget.senderSocketId,
                      astrologerName: profile?.name || 'Astrologer',
                      title: 'Personalized Vedic Remedy',
                      remedyText: customRemedyText.trim(),
                    });
                    setCustomRemedyText('');
                    setRemedyModalTarget(null);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs cursor-pointer disabled:opacity-40"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      )}

      {/* INCOMING PRIVATE 1-ON-1 CALL INVITE POPUP (for Astrologer) */}
      {incomingPrivateCall && (
        <div className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border-2 border-purple-400 rounded-3xl max-w-md w-full p-6 shadow-2xl text-white">
            <div className="text-center mb-5">
              <div className="w-14 h-14 rounded-2xl bg-purple-600/30 border border-purple-400/50 flex items-center justify-center mx-auto mb-3">
                <Lock className="w-7 h-7 text-purple-300 animate-bounce" />
              </div>
              <h3 className="text-lg font-extrabold text-purple-200">
                Incoming Private 1-on-1 Call Request
              </h3>
              <p className="text-sm text-white font-semibold mt-1">
                {incomingPrivateCall.userName} wants a Private 1-on-1 Talk (₹{incomingPrivateCall.fee})
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Public viewers will see &quot;Astrologer is in a Private 1-on-1 Talk&quot; until you end this call.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleDeclinePrivateCall}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs cursor-pointer"
              >
                ❌ Decline
              </button>
              <button
                type="button"
                onClick={handleAcceptPrivateCall}
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg cursor-pointer"
              >
                ✅ Accept Private Call
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QUICK KUNDALI POPUP WINDOW (with Close Button) */}
      {quickKundaliModal && (() => {
        const SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
        const chart = quickKundaliModal.chart;
        const ascLon = Number(chart?.ascendant_deg ?? chart?.ascendant ?? 0);
        const ascIdx =
          typeof chart?.ascendant_sign_index === 'number'
            ? chart.ascendant_sign_index
            : Math.floor((((ascLon % 360) + 360) % 360) / 30);
        const ascSign = chart?.ascendant_sign || SIGNS[ascIdx] || '-';
        const pPos = chart?.planet_positions || {};
        const getLon = (p) => {
          const val = pPos[p];
          if (typeof val === 'number') return val;
          return Number(val?.sidereal?.lon ?? val?.lon ?? 0);
        };
        const moonIdx = Math.floor(((getLon('Moon') % 360) + 360) % 360 / 30);
        const moonSign = SIGNS[moonIdx] || '-';
        const planetNames = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];

        return (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex flex-col xl:flex-row items-center xl:items-stretch justify-center gap-4 p-3 sm:p-4 overflow-y-auto">
            <div
              className={`bg-slate-900 border border-amber-400/40 rounded-3xl w-full max-h-[96vh] flex flex-col shadow-2xl overflow-hidden text-white transition-all duration-300 ${showDasha5Modal || showChandraModal || showD9Modal || showBasicDetailsModal || showNavtaraModal ? 'xl:w-[54%] max-w-4xl' : 'max-w-4xl'
                }`}
            >
              {/* Popup Header */}
              <div className="px-5 py-2.5 bg-gradient-to-r from-indigo-950 via-slate-900 to-amber-950/60 border-b border-white/10 flex items-center justify-between shrink-0">
                <div>
                  <h3 className="text-lg font-extrabold text-amber-300 flex items-center gap-2">
                    🔮 Quick Kundali — {quickKundaliModal.userName}
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    DOB: {quickKundaliModal.birthDetails?.dob} • Time: {quickKundaliModal.birthDetails?.tob} • Location: {quickKundaliModal.birthDetails?.pob}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setKundaliLang((prev) => (prev === 'en' ? 'hi' : 'en'))}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${kundaliLang === 'hi'
                      ? 'bg-amber-500 text-slate-950 border-amber-300'
                      : 'bg-white/10 text-amber-200 border-amber-400/40 hover:bg-white/20'
                      }`}
                    title="Switch Planet Names between English & Hindi"
                  >
                    {kundaliLang === 'hi' ? 'हिंदी ✓' : 'EN / हिंदी'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowDasha5Modal(false);
                      setShowChandraModal(false);
                      setShowD9Modal(false);
                      setShowBasicDetailsModal(false);
                      setShowNavtaraModal(false);
                      setQuickKundaliModal(null);
                    }}
                    className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
                    title="Close Quick Kundali"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Popup Body */}
              <div className="p-3 overflow-y-auto flex-1 space-y-2 min-h-0">
                {quickKundaliModal.loading ? (
                  <div className="py-12 text-center text-amber-300 font-semibold animate-pulse">
                    Calculating Lagna, Planetary Houses &amp; Active Dasha...
                  </div>
                ) : quickKundaliModal.error ? (
                  <div className="p-4 rounded-xl bg-red-950/60 border border-red-500/40 text-red-200 text-sm">
                    {quickKundaliModal.error}
                  </div>
                ) : (
                  <>
                    {/* 3-Card Summary: Lagna, Moon Sign, Active Dasha */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="bg-white/5 border border-white/10 rounded-2xl p-3.5">
                        <div className="text-[11px] uppercase tracking-wider text-slate-400 font-bold">Lagna (Ascendant)</div>
                        <div className="text-lg font-extrabold text-amber-400 mt-1">{ascSign}</div>
                      </div>
                      <div className="bg-white/5 border border-white/10 rounded-2xl p-3.5">
                        <div className="text-[11px] uppercase tracking-wider text-slate-400 font-bold">Moon Sign (Rashi)</div>
                        <div className="text-lg font-extrabold text-indigo-300 mt-1">{moonSign}</div>
                      </div>
                      <div className="bg-white/5 border border-white/10 rounded-2xl p-3.5">
                        <div className="text-[11px] uppercase tracking-wider text-slate-400 font-bold">Active Vimshottari</div>
                        <div className="text-base font-extrabold text-emerald-300 mt-1">
                          {quickKundaliModal.activeDasha
                            ? `${quickKundaliModal.activeDasha.maha} – ${quickKundaliModal.activeDasha.antar}`
                            : 'Available in Astro Tools'}
                        </div>
                      </div>
                    </div>

                    {/* Visual North Indian D1 Diamond Chart (SVG with Sign, Degree & Nakshatra) */}
                    {(() => {
                      const PLANET_ABBR = kundaliLang === 'hi'
                        ? {
                          Sun: 'सूर्य', Moon: 'चंद्र', Mars: 'मंगल', Mercury: 'बुध',
                          Jupiter: 'गुरु', Venus: 'शुक्र', Saturn: 'शनि', Rahu: 'राहु', Ketu: 'केतु'
                        }
                        : {
                          Sun: 'Su', Moon: 'Mo', Mars: 'Ma', Mercury: 'Me',
                          Jupiter: 'Ju', Venus: 'Ve', Saturn: 'Sa', Rahu: 'Ra', Ketu: 'Ke'
                        };
                      const SIGN_ABBR = ['Ari', 'Tau', 'Gem', 'Can', 'Leo', 'Vir', 'Lib', 'Sco', 'Sag', 'Cap', 'Aqu', 'Pis'];
                      const NAKSHATRAS_SHORT = kundaliLang === 'hi'
                        ? [
                          'अश्वि', 'भरणी', 'कृत्ति', 'रोहि', 'मृग', 'आर्द्रा', 'पुन', 'पुष्य', 'आश्ले',
                          'मघा', 'पू.फा', 'उ.फा', 'हस्त', 'चित्रा', 'स्वाति', 'विशा', 'अनु', 'ज्ये',
                          'मूल', 'पू.षा', 'उ.षा', 'श्रवण', 'धनि', 'शत', 'पू.भा', 'उ.भा', 'रेवती'
                        ]
                        : [
                          'Ash', 'Bha', 'Kri', 'Roh', 'Mri', 'Ard', 'Pun', 'Pus', 'Ashl',
                          'Mag', 'PPh', 'UPh', 'Has', 'Chi', 'Swa', 'Vis', 'Anu', 'Jye',
                          'Mul', 'PAs', 'UAs', 'Shr', 'Dha', 'Sha', 'PBh', 'UBh', 'Rev'
                        ];

                      // Group planets by house (1..12) with degree & nakshatra
                      const housePlanets = Array.from({ length: 12 }, () => []);
                      planetNames.forEach((p) => {
                        const rawObj = pPos[p];
                        const norm = ((getLon(p) % 360) + 360) % 360;
                        const sIdx = Math.floor(norm / 30);
                        const h = ((sIdx - ascIdx + 12) % 12) + 1;
                        const deg = (norm % 30).toFixed(1);
                        const isRetro = typeof rawObj === 'object' && rawObj?.is_retrograde && p !== 'Rahu' && p !== 'Ketu';
                        const nakName = kundaliLang === 'hi'
                          ? NAKSHATRAS_SHORT[Math.floor(norm / (360 / 27)) % 27]
                          : ((typeof rawObj === 'object' && rawObj?.nakshatra?.name)
                            ? rawObj.nakshatra.name.slice(0, 4)
                            : NAKSHATRAS_SHORT[Math.floor(norm / (360 / 27)) % 27]);
                        const nakPada = typeof rawObj === 'object' && rawObj?.nakshatra?.pada ? `-${rawObj.nakshatra.pada}` : '';
                        housePlanets[h - 1].push({
                          rawName: p,
                          planet: `${PLANET_ABBR[p]}${isRetro ? '(R)' : ''}`,
                          deg: `${deg}°`,
                          nak: `${nakName}${nakPada}`,
                        });
                      });

                      // Classical Parashari Drishti offsets
                      const DRISHTI_MAP = {
                        Sun: [7], Moon: [7], Mercury: [7], Venus: [7],
                        Mars: [4, 7, 8],
                        Jupiter: [5, 7, 9],
                        Saturn: [3, 7, 10],
                        Rahu: [5, 7, 9],
                        Ketu: [5, 7, 9],
                      };

                      // Traditional North Indian 12-house coordinates & exact hover polygons in 760x440 wide rectangle SVG
                      const HOUSE_COORDS = [
                        { h: 1, rx: 380, ry: 58, px: 380, py: 86, cx: 380, cy: 112, poly: '380,4 568,112 380,220 192,112' },
                        { h: 2, rx: 192, ry: 26, px: 192, py: 48, cx: 192, cy: 44, poly: '4,4 380,4 192,112' },
                        { h: 3, rx: 74, ry: 90, px: 76, py: 114, cx: 74, cy: 112, poly: '4,4 192,112 4,220' },
                        { h: 4, rx: 192, ry: 174, px: 192, py: 202, cx: 192, cy: 220, poly: '192,112 380,220 192,328 4,220' },
                        { h: 5, rx: 74, ry: 298, px: 76, py: 322, cx: 74, cy: 328, poly: '4,220 192,328 4,436' },
                        { h: 6, rx: 192, ry: 368, px: 192, py: 392, cx: 192, cy: 396, poly: '4,436 192,328 380,436' },
                        { h: 7, rx: 380, ry: 282, px: 380, py: 310, cx: 380, cy: 328, poly: '380,220 568,328 380,436 192,328' },
                        { h: 8, rx: 568, ry: 368, px: 568, py: 392, cx: 568, cy: 396, poly: '380,436 568,328 756,436' },
                        { h: 9, rx: 686, ry: 298, px: 684, py: 322, cx: 686, cy: 328, poly: '568,328 756,220 756,436' },
                        { h: 10, rx: 568, ry: 174, px: 568, py: 202, cx: 568, cy: 220, poly: '380,220 568,112 756,220 568,328' },
                        { h: 11, rx: 686, ry: 90, px: 684, py: 114, cx: 686, cy: 112, poly: '568,112 756,4 756,220' },
                        { h: 12, rx: 568, ry: 26, px: 568, py: 48, cx: 568, cy: 44, poly: '380,4 756,4 568,112' },
                      ];

                      // Classical Vedic Drishti Quality: Benefic (Green), Malefic (Red), Neutral/Mixed (Gold)
                      const DRISHTI_NATURE = {
                        Jupiter: 'good',
                        Venus: 'good',
                        Moon: 'good',
                        Mercury: 'good',
                        Sun: 'neutral',
                        Mars: 'bad',
                        Saturn: 'bad',
                        Rahu: 'bad',
                        Ketu: 'bad',
                      };

                      const DRISHTI_COLORS = {
                        good: { stroke: '#22c55e', fill: 'rgba(34, 197, 94, 0.20)', marker: 'url(#drishti-arrow-good)', text: 'text-emerald-400' },
                        bad: { stroke: '#ef4444', fill: 'rgba(239, 68, 68, 0.20)', marker: 'url(#drishti-arrow-bad)', text: 'text-red-400' },
                        neutral: { stroke: '#f59e0b', fill: 'rgba(245, 158, 11, 0.20)', marker: 'url(#drishti-arrow-neutral)', text: 'text-amber-300' },
                      };

                      const drishtiTargets = new Map(); // targetH -> { labels: [], natures: Set }
                      if (hoveredHouse) {
                        const planetsInH = housePlanets[hoveredHouse - 1];
                        if (planetsInH.length > 0) {
                          planetsInH.forEach((pObj) => {
                            const aspects = DRISHTI_MAP[pObj.rawName] || [7];
                            const nature = DRISHTI_NATURE[pObj.rawName] || 'neutral';
                            aspects.forEach((asp) => {
                              const targetH = ((hoveredHouse - 1 + (asp - 1)) % 12) + 1;
                              if (!drishtiTargets.has(targetH)) {
                                drishtiTargets.set(targetH, { labels: [], natures: new Set() });
                              }
                              const entry = drishtiTargets.get(targetH);
                              entry.labels.push(`${PLANET_ABBR[pObj.rawName]}(${asp}th)`);
                              entry.natures.add(nature);
                            });
                          });
                        } else {
                          const oppH = ((hoveredHouse - 1 + 6) % 12) + 1;
                          drishtiTargets.set(oppH, { labels: ['7th'], natures: new Set(['neutral']) });
                        }
                      }
                      const resolveNature = (naturesSet) => {
                        if (naturesSet.has('good') && naturesSet.has('bad')) return 'neutral';
                        if (naturesSet.has('good')) return 'good';
                        if (naturesSet.has('bad')) return 'bad';
                        return 'neutral';
                      };
                      const hoveredCoord = hoveredHouse ? HOUSE_COORDS[hoveredHouse - 1] : null;

                      return (
                        <div className="bg-slate-950/70 border border-amber-400/30 rounded-2xl p-3 flex flex-col items-center">
                          <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300 mb-1">
                            Lagna Chart (D1 • Hover any House for Drishti Arrows)
                          </div>
                          <svg
                            viewBox="0 0 760 440"
                            className="w-full max-w-[680px] max-h-[56vh] h-auto select-none"
                            onMouseLeave={() => setHoveredHouse(null)}
                          >
                            <defs>
                              <marker id="drishti-arrow-good" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                                <path d="M 0 1 L 10 5 L 0 9 z" fill="#22c55e" />
                              </marker>
                              <marker id="drishti-arrow-bad" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                                <path d="M 0 1 L 10 5 L 0 9 z" fill="#ef4444" />
                              </marker>
                              <marker id="drishti-arrow-neutral" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                                <path d="M 0 1 L 10 5 L 0 9 z" fill="#f59e0b" />
                              </marker>
                            </defs>

                            {/* Outer Frame */}
                            <rect x="4" y="4" width="752" height="432" rx="10" fill="#130f2b" stroke="#f59e0b" strokeWidth="2.5" />

                            {/* Interactive 12 House Polygons (Hover Highlights) */}
                            {HOUSE_COORDS.map(({ h, poly }) => {
                              const isSrc = hoveredHouse === h;
                              const targetInfo = drishtiTargets.get(h);
                              const targetFill = targetInfo ? DRISHTI_COLORS[resolveNature(targetInfo.natures)].fill : 'transparent';
                              return (
                                <polygon
                                  key={`poly-${h}`}
                                  points={poly}
                                  fill={isSrc ? 'rgba(245, 158, 11, 0.28)' : targetFill}
                                  className="cursor-pointer transition-colors duration-150"
                                  onMouseEnter={() => setHoveredHouse(h)}
                                />
                              );
                            })}

                            {/* Diagonals */}
                            <line x1="4" y1="4" x2="756" y2="436" stroke="#f59e0b" strokeWidth="1.6" strokeOpacity="0.85" pointerEvents="none" />
                            <line x1="756" y1="4" x2="4" y2="436" stroke="#f59e0b" strokeWidth="1.6" strokeOpacity="0.85" pointerEvents="none" />
                            {/* Inner Diamond */}
                            <polygon points="380,4 756,220 380,436 4,220" fill="none" stroke="#f59e0b" strokeWidth="1.8" pointerEvents="none" />

                            {/* House Sign + Planets (with Degree & Nakshatra) */}
                            {HOUSE_COORDS.map(({ h, rx, ry, px, py }) => {
                              const signIndex = (ascIdx + h - 1) % 12;
                              const rashiNum = signIndex + 1;
                              const plist = housePlanets[h - 1];
                              return (
                                <g key={h} pointerEvents="none">
                                  <text
                                    x={rx}
                                    y={ry}
                                    textAnchor="middle"
                                    fill="#fbbf24"
                                    fontSize="14"
                                    fontWeight="bold"
                                  >
                                    {rashiNum} {SIGN_ABBR[signIndex]}
                                  </text>
                                  {plist.map((entry, idx) => (
                                    <text
                                      key={idx}
                                      x={px}
                                      y={py + idx * 16}
                                      textAnchor="middle"
                                      fontSize="14"
                                    >
                                      <tspan fill="#38bdf8" fontWeight="700">{entry.planet}</tspan>
                                      <tspan fill="#34d399" fontWeight="600"> {entry.deg}</tspan>
                                      <tspan fill="#f472b6" fontWeight="600"> {entry.nak}</tspan>
                                    </text>
                                  ))}
                                </g>
                              );
                            })}

                            {/* Color-Coded Drishti Arrows on Hover (Green = Good, Red = Challenging, Gold = Neutral) */}
                            {hoveredCoord &&
                              Array.from(drishtiTargets.entries()).map(([targetH, info]) => {
                                const tc = HOUSE_COORDS[targetH - 1];
                                if (!tc) return null;
                                const style = DRISHTI_COLORS[resolveNature(info.natures)];
                                return (
                                  <line
                                    key={`arrow-${hoveredHouse}-${targetH}`}
                                    x1={hoveredCoord.cx}
                                    y1={hoveredCoord.cy}
                                    x2={tc.cx}
                                    y2={tc.cy}
                                    stroke={style.stroke}
                                    strokeWidth="2.8"
                                    strokeDasharray="6 4"
                                    markerEnd={style.marker}
                                    pointerEvents="none"
                                  />
                                );
                              })}
                          </svg>

                          {/* Live Drishti Legend Bar */}
                          <div className="mt-2 min-h-[22px] text-[11px] text-center flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
                            {hoveredHouse ? (
                              <>
                                <span className="text-slate-300 font-bold">👁️ H{hoveredHouse} Drishti →</span>
                                {Array.from(drishtiTargets.entries()).map(([th, info]) => {
                                  const nat = resolveNature(info.natures);
                                  return (
                                    <span key={th} className={`font-semibold ${DRISHTI_COLORS[nat].text}`}>
                                      H{th} [{info.labels.join(', ')}]
                                    </span>
                                  );
                                })}
                              </>
                            ) : (
                              <span className="text-slate-400">
                                Hover any house for Drishti • <span className="text-emerald-400 font-semibold">● Good</span> · <span className="text-amber-300 font-semibold">● Neutral</span> · <span className="text-red-400 font-semibold">● Challenging</span>
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })()}
                  </>
                )}
              </div>

              {/* Inline Live Reply Bar inside Quick Kundali Popup */}
              <div className="px-4 py-2 bg-slate-900/95 border-t border-white/10 shrink-0">
                {quickKundaliModal.questionText && (
                  <div className="mb-1.5 px-3 py-1 rounded-xl bg-amber-500/15 border border-amber-400/35 text-xs text-amber-100 flex items-center gap-1.5">
                    <span className="font-extrabold text-amber-300 shrink-0">❓ Question:</span>
                    <span className="font-medium text-white truncate">{quickKundaliModal.questionText}</span>
                  </div>
                )}
                {replyingPrivatelyTo && (
                  <div className="mb-1.5 text-[11px] text-purple-300 font-semibold flex items-center justify-between">
                    <span className="flex items-center gap-1">
                      <Lock className="w-3 h-3" /> Replying privately to <strong className="text-white">{replyingPrivatelyTo.senderName}</strong>
                    </span>
                    <button type="button" onClick={() => setReplyingPrivatelyTo(null)} className="text-purple-200 hover:text-white cursor-pointer">
                      Switch to Public
                    </button>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleVoiceTyping}
                    disabled={!isLive || isRecordingVoice}
                    className={`p-2 rounded-full border transition cursor-pointer shrink-0 ${isRecordingVoice
                      ? 'bg-red-500 text-white border-red-400 animate-pulse'
                      : 'bg-white/10 text-amber-400 border-white/15 hover:bg-white/20'
                      }`}
                    title="Voice Typing"
                  >
                    <Mic className="w-4 h-4" />
                  </button>
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder={
                      replyingPrivatelyTo
                        ? `Private reply to ${replyingPrivatelyTo.senderName}...`
                        : `Reply to ${quickKundaliModal.userName} while viewing chart...`
                    }
                    className="flex-1 bg-slate-950 border border-white/15 rounded-full px-4 py-2 text-white text-xs focus:outline-none focus:border-amber-400 placeholder-slate-400"
                  />
                  <button
                    type="button"
                    onClick={() => handleConvertReply(replyTargetLang === 'original' ? 'en' : replyTargetLang)}
                    disabled={!newMessage.trim() || isConvertingReply}
                    className="px-3 py-2 rounded-full bg-purple-600 hover:bg-purple-500 text-white font-bold text-[11px] transition cursor-pointer disabled:opacity-40 shrink-0"
                    title="Convert Hinglish to selected language (English / Hindi) before sending"
                  >
                    {isConvertingReply ? '...' : `✨ ${replyTargetLang === 'hi' ? 'हिंदी' : 'EN'}`}
                  </button>
                  <button
                    type="button"
                    onClick={handleSendMessage}
                    disabled={!newMessage.trim()}
                    className="px-4 py-2 rounded-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition cursor-pointer disabled:opacity-40 shrink-0"
                  >
                    Send ➤
                  </button>
                </div>
              </div>

              {/* Popup Footer */}
              <div className="px-4 py-2 bg-slate-950/70 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 shrink-0">
                <div className="flex flex-wrap items-center gap-2">
                  {quickKundaliModal.dasha5Level && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowChandraModal(false);
                        setShowD9Modal(false);
                        setShowBasicDetailsModal(false);
                        setShowDasha5Modal((prev) => !prev);
                      }}
                      className={`px-3.5 py-2 rounded-xl font-bold text-xs transition cursor-pointer flex items-center gap-1.5 shadow-md ${showDasha5Modal
                        ? 'bg-purple-800 text-purple-100 border border-purple-400/50'
                        : 'bg-purple-600 hover:bg-purple-500 text-white'
                        }`}
                    >
                      ⏳ {showDasha5Modal ? 'Hide 5-Level Dasha' : '5-Level Vimshottari Dasha'}
                    </button>
                  )}
                  {quickKundaliModal.chart && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setShowDasha5Modal(false);
                          setShowD9Modal(false);
                          setShowBasicDetailsModal(false);
                          setShowChandraModal((prev) => !prev);
                        }}
                        className={`px-3.5 py-2 rounded-xl font-bold text-xs transition cursor-pointer flex items-center gap-1.5 shadow-md ${showChandraModal
                          ? 'bg-indigo-800 text-indigo-100 border border-indigo-400/50'
                          : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                          }`}
                      >
                        🌙 {showChandraModal ? 'Hide Chandra' : 'Chandra Kundali'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowDasha5Modal(false);
                          setShowChandraModal(false);
                          setShowBasicDetailsModal(false);
                          setShowD9Modal((prev) => !prev);
                        }}
                        className={`px-3.5 py-2 rounded-xl font-bold text-xs transition cursor-pointer flex items-center gap-1.5 shadow-md ${showD9Modal
                          ? 'bg-emerald-800 text-emerald-100 border border-emerald-400/50'
                          : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                          }`}
                      >
                        💎 {showD9Modal ? 'Hide D9 Navamsha' : 'D9 Kundali'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowDasha5Modal(false);
                          setShowChandraModal(false);
                          setShowD9Modal(false);
                          setShowNavtaraModal(false);
                          setShowBasicDetailsModal((prev) => !prev);
                        }}
                        className={`px-3.5 py-2 rounded-xl font-bold text-xs transition cursor-pointer flex items-center gap-1.5 shadow-md ${showBasicDetailsModal
                          ? 'bg-sky-800 text-sky-100 border border-sky-400/50'
                          : 'bg-sky-600 hover:bg-sky-500 text-white'
                          }`}
                      >
                        📋 {showBasicDetailsModal ? 'Hide Basic Details' : 'Basic Details'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowDasha5Modal(false);
                          setShowChandraModal(false);
                          setShowD9Modal(false);
                          setShowBasicDetailsModal(false);
                          setShowNavtaraModal((prev) => !prev);
                        }}
                        className={`px-3.5 py-2 rounded-xl font-bold text-xs transition cursor-pointer flex items-center gap-1.5 shadow-md ${showNavtaraModal
                          ? 'bg-amber-700 text-amber-100 border border-amber-400/50'
                          : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                          }`}
                      >
                        ☸️ {showNavtaraModal ? 'Hide Navtara Chakra' : 'Navtara Chakra'}
                      </button>
                    </>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowDasha5Modal(false);
                    setShowChandraModal(false);
                    setShowD9Modal(false);
                    setShowBasicDetailsModal(false);
                    setShowNavtaraModal(false);
                    setQuickKundaliModal(null);
                  }}
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>

            {/* RIGHT SIDE-BY-SIDE WINDOW: CHANDRA KUNDALI (MOON CHART) */}
            {showChandraModal && quickKundaliModal?.chart && (() => {
              const PLANET_ABBR = kundaliLang === 'hi'
                ? {
                  Sun: 'सूर्य', Moon: 'चंद्र', Mars: 'मंगल', Mercury: 'बुध',
                  Jupiter: 'गुरु', Venus: 'शुक्र', Saturn: 'शनि', Rahu: 'राहु', Ketu: 'केतु'
                }
                : {
                  Sun: 'Su', Moon: 'Mo', Mars: 'Ma', Mercury: 'Me',
                  Jupiter: 'Ju', Venus: 'Ve', Saturn: 'Sa', Rahu: 'Ra', Ketu: 'Ke'
                };
              const SIGN_ABBR = ['Ari', 'Tau', 'Gem', 'Can', 'Leo', 'Vir', 'Lib', 'Sco', 'Sag', 'Cap', 'Aqu', 'Pis'];
              const NAKSHATRAS_SHORT = kundaliLang === 'hi'
                ? [
                  'अश्वि', 'भरणी', 'कृत्ति', 'रोहि', 'मृग', 'आर्द्रा', 'पुन', 'पुष्य', 'आश्ले',
                  'मघा', 'पू.फा', 'उ.फा', 'हस्त', 'चित्रा', 'स्वाति', 'विशा', 'अनु', 'ज्ये',
                  'मूल', 'पू.षा', 'उ.षा', 'श्रवण', 'धनि', 'शत', 'पू.भा', 'उ.भा', 'रेवती'
                ]
                : [
                  'Ash', 'Bha', 'Kri', 'Roh', 'Mri', 'Ard', 'Pun', 'Pus', 'Ashl',
                  'Mag', 'PPh', 'UPh', 'Has', 'Chi', 'Swa', 'Vis', 'Anu', 'Jye',
                  'Mul', 'PAs', 'UAs', 'Shr', 'Dha', 'Sha', 'PBh', 'UBh', 'Rev'
                ];
              const DRISHTI_MAP = {
                Sun: [7], Moon: [7], Mercury: [7], Venus: [7],
                Mars: [4, 7, 8], Jupiter: [5, 7, 9], Saturn: [3, 7, 10], Rahu: [5, 7, 9], Ketu: [5, 7, 9],
              };
              const DRISHTI_NATURE = {
                Jupiter: 'good', Venus: 'good', Moon: 'good', Mercury: 'good',
                Sun: 'neutral', Mars: 'bad', Saturn: 'bad', Rahu: 'bad', Ketu: 'bad',
              };
              const DRISHTI_COLORS = {
                good: { stroke: '#22c55e', fill: 'rgba(34, 197, 94, 0.20)', marker: 'url(#chandra-arrow-good)', text: 'text-emerald-400' },
                bad: { stroke: '#ef4444', fill: 'rgba(239, 68, 68, 0.20)', marker: 'url(#chandra-arrow-bad)', text: 'text-red-400' },
                neutral: { stroke: '#f59e0b', fill: 'rgba(245, 158, 11, 0.20)', marker: 'url(#chandra-arrow-neutral)', text: 'text-amber-300' },
              };
              const HOUSE_COORDS = [
                { h: 1, rx: 380, ry: 58, px: 380, py: 86, cx: 380, cy: 112, poly: '380,4 568,112 380,220 192,112' },
                { h: 2, rx: 192, ry: 26, px: 192, py: 48, cx: 192, cy: 44, poly: '4,4 380,4 192,112' },
                { h: 3, rx: 74, ry: 90, px: 76, py: 114, cx: 74, cy: 112, poly: '4,4 192,112 4,220' },
                { h: 4, rx: 192, ry: 174, px: 192, py: 202, cx: 192, cy: 220, poly: '192,112 380,220 192,328 4,220' },
                { h: 5, rx: 74, ry: 298, px: 76, py: 322, cx: 74, cy: 328, poly: '4,220 192,328 4,436' },
                { h: 6, rx: 192, ry: 368, px: 192, py: 392, cx: 192, cy: 396, poly: '4,436 192,328 380,436' },
                { h: 7, rx: 380, ry: 282, px: 380, py: 310, cx: 380, cy: 328, poly: '380,220 568,328 380,436 192,328' },
                { h: 8, rx: 568, ry: 368, px: 568, py: 392, cx: 568, cy: 396, poly: '380,436 568,328 756,436' },
                { h: 9, rx: 686, ry: 298, px: 684, py: 322, cx: 686, cy: 328, poly: '568,328 756,220 756,436' },
                { h: 10, rx: 568, ry: 174, px: 568, py: 202, cx: 568, cy: 220, poly: '380,220 568,112 756,220 568,328' },
                { h: 11, rx: 686, ry: 90, px: 684, py: 114, cx: 686, cy: 112, poly: '568,112 756,4 756,220' },
                { h: 12, rx: 568, ry: 26, px: 568, py: 48, cx: 568, cy: 44, poly: '380,4 756,4 568,112' },
              ];

              // Group planets relative to Moon Sign (moonIdx = House 1)
              const chandraPlanets = Array.from({ length: 12 }, () => []);
              planetNames.forEach((p) => {
                const rawObj = pPos[p];
                const norm = ((getLon(p) % 360) + 360) % 360;
                const sIdx = Math.floor(norm / 30);
                const h = ((sIdx - moonIdx + 12) % 12) + 1;
                const deg = (norm % 30).toFixed(1);
                const isRetro = typeof rawObj === 'object' && rawObj?.is_retrograde && p !== 'Rahu' && p !== 'Ketu';
                const nakName = kundaliLang === 'hi'
                  ? NAKSHATRAS_SHORT[Math.floor(norm / (360 / 27)) % 27]
                  : ((typeof rawObj === 'object' && rawObj?.nakshatra?.name)
                    ? rawObj.nakshatra.name.slice(0, 4)
                    : NAKSHATRAS_SHORT[Math.floor(norm / (360 / 27)) % 27]);
                const nakPada = typeof rawObj === 'object' && rawObj?.nakshatra?.pada ? `-${rawObj.nakshatra.pada}` : '';
                chandraPlanets[h - 1].push({
                  rawName: p,
                  planet: `${PLANET_ABBR[p]}${isRetro ? '(R)' : ''}`,
                  deg: `${deg}°`,
                  nak: `${nakName}${nakPada}`,
                });
              });

              // Group current transit (Gochar) planets relative to Natal Moon Sign (moonIdx = House 1)
              const transitPlanetsByHouse = Array.from({ length: 12 }, () => []);
              const tPos = quickKundaliModal?.transitChart?.planet_positions || {};
              if (showChandraTransits && Object.keys(tPos).length > 0) {
                planetNames.forEach((p) => {
                  const rawObj = tPos[p];
                  const tLon = typeof rawObj === 'number' ? rawObj : Number(rawObj?.sidereal?.lon ?? rawObj?.lon ?? 0);
                  const norm = ((tLon % 360) + 360) % 360;
                  const sIdx = Math.floor(norm / 30);
                  const h = ((sIdx - moonIdx + 12) % 12) + 1;
                  const deg = (norm % 30).toFixed(1);
                  const isRetro = typeof rawObj === 'object' && rawObj?.is_retrograde && p !== 'Rahu' && p !== 'Ketu';
                  transitPlanetsByHouse[h - 1].push({
                    label: `${PLANET_ABBR[p]}${isRetro ? '(R)' : ''}[T]`,
                    deg: `${deg}°`,
                  });
                });
              }

              const cTargets = new Map();
              if (hoveredChandraHouse) {
                const pInH = chandraPlanets[hoveredChandraHouse - 1];
                if (pInH.length > 0) {
                  pInH.forEach((pObj) => {
                    const aspects = DRISHTI_MAP[pObj.rawName] || [7];
                    const nature = DRISHTI_NATURE[pObj.rawName] || 'neutral';
                    aspects.forEach((asp) => {
                      const th = ((hoveredChandraHouse - 1 + (asp - 1)) % 12) + 1;
                      if (!cTargets.has(th)) cTargets.set(th, { labels: [], natures: new Set() });
                      cTargets.get(th).labels.push(`${PLANET_ABBR[pObj.rawName]}(${asp}th)`);
                      cTargets.get(th).natures.add(nature);
                    });
                  });
                } else {
                  const oppH = ((hoveredChandraHouse - 1 + 6) % 12) + 1;
                  cTargets.set(oppH, { labels: ['7th'], natures: new Set(['neutral']) });
                }
              }
              const resolveCNat = (s) => (s.has('good') && s.has('bad') ? 'neutral' : s.has('good') ? 'good' : s.has('bad') ? 'bad' : 'neutral');
              const cHoverCoord = hoveredChandraHouse ? HOUSE_COORDS[hoveredChandraHouse - 1] : null;

              return (
                <div className="bg-slate-900 border border-indigo-400/50 rounded-3xl w-full xl:w-[44%] max-w-3xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden text-white">
                  <div className="px-5 py-4 bg-gradient-to-r from-indigo-950 via-slate-900 to-sky-950 border-b border-white/10 flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-extrabold text-indigo-300">
                        🌙 Chandra Kundali — {quickKundaliModal.userName}
                      </h3>
                      <p className="text-xs text-slate-300 mt-0.5">
                        Moon Lagna: <strong className="text-amber-300">{moonSign}</strong> (House 1)
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setShowChandraTransits((prev) => !prev)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${showChandraTransits
                          ? 'bg-orange-500/25 border-orange-400 text-orange-300'
                          : 'bg-white/10 border-white/15 text-slate-300 hover:bg-white/20'
                          }`}
                        title="Toggle Current Planetary Transits (Gochar) on Chandra Kundali"
                      >
                        🪐 Gochar: {showChandraTransits ? 'ON' : 'OFF'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowChandraModal(false)}
                        className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
                        title="Close Chandra Kundali"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  <div className="p-4 overflow-y-auto flex-1 flex flex-col items-center justify-center">
                    <svg
                      viewBox="0 0 760 440"
                      className="w-full max-w-[700px] h-auto select-none"
                      onMouseLeave={() => setHoveredChandraHouse(null)}
                    >
                      <defs>
                        <marker id="chandra-arrow-good" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                          <path d="M 0 1 L 10 5 L 0 9 z" fill="#22c55e" />
                        </marker>
                        <marker id="chandra-arrow-bad" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                          <path d="M 0 1 L 10 5 L 0 9 z" fill="#ef4444" />
                        </marker>
                        <marker id="chandra-arrow-neutral" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                          <path d="M 0 1 L 10 5 L 0 9 z" fill="#f59e0b" />
                        </marker>
                      </defs>

                      <rect x="4" y="4" width="752" height="432" rx="10" fill="#0f172a" stroke="#818cf8" strokeWidth="2.5" />
                      {HOUSE_COORDS.map(({ h, poly }) => {
                        const isSrc = hoveredChandraHouse === h;
                        const tInfo = cTargets.get(h);
                        const tFill = tInfo ? DRISHTI_COLORS[resolveCNat(tInfo.natures)].fill : 'transparent';
                        return (
                          <polygon
                            key={`cpoly-${h}`}
                            points={poly}
                            fill={isSrc ? 'rgba(129, 140, 248, 0.28)' : tFill}
                            className="cursor-pointer transition-colors duration-150"
                            onMouseEnter={() => setHoveredChandraHouse(h)}
                          />
                        );
                      })}
                      <line x1="4" y1="4" x2="756" y2="436" stroke="#818cf8" strokeWidth="1.6" strokeOpacity="0.85" pointerEvents="none" />
                      <line x1="756" y1="4" x2="4" y2="436" stroke="#818cf8" strokeWidth="1.6" strokeOpacity="0.85" pointerEvents="none" />
                      <polygon points="380,4 756,220 380,436 4,220" fill="none" stroke="#818cf8" strokeWidth="1.8" pointerEvents="none" />

                      {HOUSE_COORDS.map(({ h, rx, ry, px, py }) => {
                        const signIndex = (moonIdx + h - 1) % 12;
                        const rashiNum = signIndex + 1;
                        const plist = chandraPlanets[h - 1];
                        const tlist = transitPlanetsByHouse[h - 1];
                        return (
                          <g key={h} pointerEvents="none">
                            <text x={rx} y={ry} textAnchor="middle" fill="#fbbf24" fontSize="12" fontWeight="bold">
                              {rashiNum} {SIGN_ABBR[signIndex]}
                            </text>
                            {plist.map((entry, idx) => (
                              <text key={`n-${idx}`} x={px} y={py + idx * 15} textAnchor="middle" fontSize="16">
                                <tspan fill="#38bdf8" fontWeight="700">{entry.planet}</tspan>
                                <tspan fill="#34d399" fontWeight="600"> {entry.deg}</tspan>
                                <tspan fill="#f472b6" fontWeight="600"> {entry.nak}</tspan>
                              </text>
                            ))}
                            {tlist.length > 0 && (
                              <text
                                x={px}
                                y={py + plist.length * 15 + 2}
                                textAnchor="middle"
                                fontSize="16"
                                fill="#fb923c"
                                fontWeight="700"
                              >
                                {tlist.map((t) => `${t.label}`).join(' ')}
                              </text>
                            )}
                          </g>
                        );
                      })}

                      {cHoverCoord &&
                        Array.from(cTargets.entries()).map(([th, info]) => {
                          const tc = HOUSE_COORDS[th - 1];
                          if (!tc) return null;
                          const st = DRISHTI_COLORS[resolveCNat(info.natures)];
                          return (
                            <line
                              key={`carrow-${hoveredChandraHouse}-${th}`}
                              x1={cHoverCoord.cx}
                              y1={cHoverCoord.cy}
                              x2={tc.cx}
                              y2={tc.cy}
                              stroke={st.stroke}
                              strokeWidth="2.8"
                              strokeDasharray="6 4"
                              markerEnd={st.marker}
                              pointerEvents="none"
                            />
                          );
                        })}
                    </svg>

                    <div className="mt-2 min-h-[22px] text-[11px] text-center flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
                      {hoveredChandraHouse ? (
                        <>
                          <span className="text-slate-300 font-bold">🌙 H{hoveredChandraHouse} Drishti →</span>
                          {Array.from(cTargets.entries()).map(([th, info]) => (
                            <span key={th} className={`font-semibold ${DRISHTI_COLORS[resolveCNat(info.natures)].text}`}>
                              H{th} [{info.labels.join(', ')}]
                            </span>
                          ))}
                        </>
                      ) : (
                        <span className="text-slate-400">
                          Hover any house for Drishti • <span className="text-emerald-400 font-semibold">● Good</span> · <span className="text-amber-300 font-semibold">● Neutral</span> · <span className="text-red-400 font-semibold">● Challenging</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="px-5 py-3 bg-slate-950/70 border-t border-white/10 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setShowChandraModal(false)}
                      className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition cursor-pointer"
                    >
                      Close Chandra
                    </button>
                  </div>
                </div>
              );
            })()}

            {/* RIGHT SIDE-BY-SIDE WINDOW: D9 NAVAMSHA KUNDALI */}
            {showD9Modal && quickKundaliModal?.chart && (() => {
              const PLANET_ABBR = kundaliLang === 'hi'
                ? {
                  Sun: 'सूर्य', Moon: 'चंद्र', Mars: 'मंगल', Mercury: 'बुध',
                  Jupiter: 'गुरु', Venus: 'शुक्र', Saturn: 'शनि', Rahu: 'राहु', Ketu: 'केतु'
                }
                : {
                  Sun: 'Su', Moon: 'Mo', Mars: 'Ma', Mercury: 'Me',
                  Jupiter: 'Ju', Venus: 'Ve', Saturn: 'Sa', Rahu: 'Ra', Ketu: 'Ke'
                };
              const SIGN_ABBR = ['Ari', 'Tau', 'Gem', 'Can', 'Leo', 'Vir', 'Lib', 'Sco', 'Sag', 'Cap', 'Aqu', 'Pis'];
              const DRISHTI_MAP = {
                Sun: [7], Moon: [7], Mercury: [7], Venus: [7],
                Mars: [4, 7, 8], Jupiter: [5, 7, 9], Saturn: [3, 7, 10], Rahu: [5, 7, 9], Ketu: [5, 7, 9],
              };
              const DRISHTI_NATURE = {
                Jupiter: 'good', Venus: 'good', Moon: 'good', Mercury: 'good',
                Sun: 'neutral', Mars: 'bad', Saturn: 'bad', Rahu: 'bad', Ketu: 'bad',
              };
              const DRISHTI_COLORS = {
                good: { stroke: '#22c55e', fill: 'rgba(34, 197, 94, 0.20)', marker: 'url(#d9-arrow-good)', text: 'text-emerald-400' },
                bad: { stroke: '#ef4444', fill: 'rgba(239, 68, 68, 0.20)', marker: 'url(#d9-arrow-bad)', text: 'text-red-400' },
                neutral: { stroke: '#f59e0b', fill: 'rgba(245, 158, 11, 0.20)', marker: 'url(#d9-arrow-neutral)', text: 'text-amber-300' },
              };
              const HOUSE_COORDS = [
                { h: 1, rx: 380, ry: 58, px: 380, py: 86, cx: 380, cy: 112, poly: '380,4 568,112 380,220 192,112' },
                { h: 2, rx: 192, ry: 26, px: 192, py: 48, cx: 192, cy: 44, poly: '4,4 380,4 192,112' },
                { h: 3, rx: 74, ry: 90, px: 76, py: 114, cx: 74, cy: 112, poly: '4,4 192,112 4,220' },
                { h: 4, rx: 192, ry: 174, px: 192, py: 202, cx: 192, cy: 220, poly: '192,112 380,220 192,328 4,220' },
                { h: 5, rx: 74, ry: 298, px: 76, py: 322, cx: 74, cy: 328, poly: '4,220 192,328 4,436' },
                { h: 6, rx: 192, ry: 368, px: 192, py: 392, cx: 192, cy: 396, poly: '4,436 192,328 380,436' },
                { h: 7, rx: 380, ry: 282, px: 380, py: 310, cx: 380, cy: 328, poly: '380,220 568,328 380,436 192,328' },
                { h: 8, rx: 568, ry: 368, px: 568, py: 392, cx: 568, cy: 396, poly: '380,436 568,328 756,436' },
                { h: 9, rx: 686, ry: 298, px: 684, py: 322, cx: 686, cy: 328, poly: '568,328 756,220 756,436' },
                { h: 10, rx: 568, ry: 174, px: 568, py: 202, cx: 568, cy: 220, poly: '380,220 568,112 756,220 568,328' },
                { h: 11, rx: 686, ry: 90, px: 684, py: 114, cx: 686, cy: 112, poly: '568,112 756,4 756,220' },
                { h: 12, rx: 568, ry: 26, px: 568, py: 48, cx: 568, cy: 44, poly: '380,4 756,4 568,112' },
              ];

              const PADA_DEG = 30 / 9;
              const d9AscIdx = Math.floor((((ascLon % 360) + 360) % 360) / PADA_DEG) % 12;
              const d9AscSign = SIGNS[d9AscIdx] || '-';

              const d9Planets = Array.from({ length: 12 }, () => []);
              planetNames.forEach((p) => {
                const rawObj = pPos[p];
                const norm = ((getLon(p) % 360) + 360) % 360;
                const d9SignIdx = Math.floor(norm / PADA_DEG) % 12;
                const h = ((d9SignIdx - d9AscIdx + 12) % 12) + 1;
                const deg = (norm % 30).toFixed(1);
                const isRetro = typeof rawObj === 'object' && rawObj?.is_retrograde && p !== 'Rahu' && p !== 'Ketu';
                const d1SignIdx = Math.floor(norm / 30);
                const isVargottama = d1SignIdx === d9SignIdx;
                d9Planets[h - 1].push({
                  rawName: p,
                  planet: `${PLANET_ABBR[p]}${isRetro ? '(R)' : ''}${isVargottama ? '*' : ''}`,
                  deg: `${deg}°`,
                });
              });

              const d9Targets = new Map();
              if (hoveredD9House) {
                const pInH = d9Planets[hoveredD9House - 1];
                if (pInH.length > 0) {
                  pInH.forEach((pObj) => {
                    const aspects = DRISHTI_MAP[pObj.rawName] || [7];
                    const nature = DRISHTI_NATURE[pObj.rawName] || 'neutral';
                    aspects.forEach((asp) => {
                      const th = ((hoveredD9House - 1 + (asp - 1)) % 12) + 1;
                      if (!d9Targets.has(th)) d9Targets.set(th, { labels: [], natures: new Set() });
                      d9Targets.get(th).labels.push(`${PLANET_ABBR[pObj.rawName]}(${asp}th)`);
                      d9Targets.get(th).natures.add(nature);
                    });
                  });
                } else {
                  const oppH = ((hoveredD9House - 1 + 6) % 12) + 1;
                  d9Targets.set(oppH, { labels: ['7th'], natures: new Set(['neutral']) });
                }
              }
              const resolveD9Nat = (s) => (s.has('good') && s.has('bad') ? 'neutral' : s.has('good') ? 'good' : s.has('bad') ? 'bad' : 'neutral');
              const d9HoverCoord = hoveredD9House ? HOUSE_COORDS[hoveredD9House - 1] : null;

              return (
                <div className="bg-slate-900 border border-emerald-400/50 rounded-3xl w-full xl:w-[44%] max-w-3xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden text-white">
                  <div className="px-5 py-4 bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 border-b border-white/10 flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-extrabold text-emerald-300">
                        💎 D9 Navamsha Kundali — {quickKundaliModal.userName}
                      </h3>
                      <p className="text-xs text-slate-300 mt-0.5">
                        Navamsha Lagna: <strong className="text-amber-300">{d9AscSign}</strong> • <span className="text-emerald-300">* = Vargottama</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowD9Modal(false)}
                      className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
                      title="Close D9 Navamsha"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="p-4 overflow-y-auto flex-1 flex flex-col items-center justify-center">
                    <svg
                      viewBox="0 0 760 440"
                      className="w-full max-w-[700px] h-auto select-none"
                      onMouseLeave={() => setHoveredD9House(null)}
                    >
                      <defs>
                        <marker id="d9-arrow-good" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                          <path d="M 0 1 L 10 5 L 0 9 z" fill="#22c55e" />
                        </marker>
                        <marker id="d9-arrow-bad" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                          <path d="M 0 1 L 10 5 L 0 9 z" fill="#ef4444" />
                        </marker>
                        <marker id="d9-arrow-neutral" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                          <path d="M 0 1 L 10 5 L 0 9 z" fill="#f59e0b" />
                        </marker>
                      </defs>

                      <rect x="4" y="4" width="752" height="432" rx="10" fill="#0d1b1e" stroke="#34d399" strokeWidth="2.5" />
                      {HOUSE_COORDS.map(({ h, poly }) => {
                        const isSrc = hoveredD9House === h;
                        const tInfo = d9Targets.get(h);
                        const tFill = tInfo ? DRISHTI_COLORS[resolveD9Nat(tInfo.natures)].fill : 'transparent';
                        return (
                          <polygon
                            key={`d9poly-${h}`}
                            points={poly}
                            fill={isSrc ? 'rgba(52, 211, 153, 0.28)' : tFill}
                            className="cursor-pointer transition-colors duration-150"
                            onMouseEnter={() => setHoveredD9House(h)}
                          />
                        );
                      })}
                      <line x1="4" y1="4" x2="756" y2="436" stroke="#34d399" strokeWidth="1.6" strokeOpacity="0.85" pointerEvents="none" />
                      <line x1="756" y1="4" x2="4" y2="436" stroke="#34d399" strokeWidth="1.6" strokeOpacity="0.85" pointerEvents="none" />
                      <polygon points="380,4 756,220 380,436 4,220" fill="none" stroke="#34d399" strokeWidth="1.8" pointerEvents="none" />

                      {HOUSE_COORDS.map(({ h, rx, ry, px, py }) => {
                        const signIndex = (d9AscIdx + h - 1) % 12;
                        const rashiNum = signIndex + 1;
                        const plist = d9Planets[h - 1];
                        return (
                          <g key={h} pointerEvents="none">
                            <text x={rx} y={ry} textAnchor="middle" fill="#fbbf24" fontSize="14" fontWeight="bold">
                              {rashiNum} {SIGN_ABBR[signIndex]}
                            </text>
                            {plist.map((entry, idx) => (
                              <text key={idx} x={px} y={py + idx * 17} textAnchor="middle" fontSize="14">
                                <tspan fill="#38bdf8" fontWeight="700">{entry.planet}</tspan>
                                <tspan fill="#34d399" fontWeight="600"> {entry.deg}</tspan>
                              </text>
                            ))}
                          </g>
                        );
                      })}

                      {d9HoverCoord &&
                        Array.from(d9Targets.entries()).map(([th, info]) => {
                          const tc = HOUSE_COORDS[th - 1];
                          if (!tc) return null;
                          const st = DRISHTI_COLORS[resolveD9Nat(info.natures)];
                          return (
                            <line
                              key={`d9arrow-${hoveredD9House}-${th}`}
                              x1={d9HoverCoord.cx}
                              y1={d9HoverCoord.cy}
                              x2={tc.cx}
                              y2={tc.cy}
                              stroke={st.stroke}
                              strokeWidth="2.8"
                              strokeDasharray="6 4"
                              markerEnd={st.marker}
                              pointerEvents="none"
                            />
                          );
                        })}
                    </svg>

                    <div className="mt-2 min-h-[22px] text-[11px] text-center flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
                      {hoveredD9House ? (
                        <>
                          <span className="text-slate-300 font-bold">💎 D9 H{hoveredD9House} Drishti →</span>
                          {Array.from(d9Targets.entries()).map(([th, info]) => (
                            <span key={th} className={`font-semibold ${DRISHTI_COLORS[resolveD9Nat(info.natures)].text}`}>
                              H{th} [{info.labels.join(', ')}]
                            </span>
                          ))}
                        </>
                      ) : (
                        <span className="text-slate-400">
                          Hover any house for Drishti • <span className="text-emerald-400 font-semibold">● Good</span> · <span className="text-amber-300 font-semibold">● Neutral</span> · <span className="text-red-400 font-semibold">● Challenging</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="px-5 py-3 bg-slate-950/70 border-t border-white/10 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setShowD9Modal(false)}
                      className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition cursor-pointer"
                    >
                      Close D9
                    </button>
                  </div>
                </div>
              );
            })()}

            {/* RIGHT SIDE-BY-SIDE WINDOW: BASIC DETAILS */}
            {showBasicDetailsModal && quickKundaliModal?.chart && (() => {
              const SIGN_LORDS = {
                Aries: 'Mars', Taurus: 'Venus', Gemini: 'Mercury', Cancer: 'Moon',
                Leo: 'Sun', Virgo: 'Mercury', Libra: 'Venus', Scorpio: 'Mars',
                Sagittarius: 'Jupiter', Capricorn: 'Saturn', Aquarius: 'Saturn', Pisces: 'Jupiter',
              };
              const NAKSHATRA_FULL = [
                'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra',
                'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni',
                'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
                'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta',
                'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati',
              ];
              const PLANET_FRIENDS = {
                Sun: ['Moon', 'Mars', 'Jupiter'],
                Moon: ['Sun', 'Mercury'],
                Mars: ['Sun', 'Moon', 'Jupiter'],
                Mercury: ['Sun', 'Venus'],
                Jupiter: ['Sun', 'Moon', 'Mars'],
                Venus: ['Mercury', 'Saturn'],
                Saturn: ['Mercury', 'Venus'],
              };
              const PLANET_ENEMIES = {
                Sun: ['Venus', 'Saturn'],
                Moon: [],
                Mars: ['Mercury'],
                Mercury: ['Moon'],
                Jupiter: ['Mercury', 'Venus'],
                Venus: ['Sun', 'Moon'],
                Saturn: ['Sun', 'Moon', 'Mars'],
              };

              const normDeg = (d) => ((Number(d) % 360) + 360) % 360;
              const sunLon = normDeg(getLon('Sun'));
              const moonLon = normDeg(getLon('Moon'));
              const marsLon = normDeg(getLon('Mars'));
              const satLon = normDeg(getLon('Saturn'));
              const rahuLon = normDeg(getLon('Rahu'));
              const ketuLon = normDeg(getLon('Ketu'));

              const sunSign = SIGNS[Math.floor(sunLon / 30)] || '-';
              const moonLord = SIGN_LORDS[moonSign] || '-';
              const birthNakIdx = Math.floor(moonLon / (360 / 27)) % 27;
              const birthNakPada = (Math.floor((moonLon % (360 / 27)) / (360 / 108)) % 4) + 1;
              const birthNakshatra = `${NAKSHATRA_FULL[birthNakIdx]} (Pada ${birthNakPada})`;

              const sevenLons = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'].map((p) => normDeg(getLon(p)));
              const inArc = (lon, start, end) => (start < end ? lon >= start && lon <= end : lon >= start || lon <= end);
              const hasKalsarp = sevenLons.every((l) => inArc(l, rahuLon, ketuLon)) || sevenLons.every((l) => inArc(l, ketuLon, rahuLon));

              const marsHouse = ((Math.floor(marsLon / 30) - ascIdx + 12) % 12) + 1;
              const isManglik = [1, 2, 4, 7, 8, 12].includes(marsHouse);

              const sunS = Math.floor(sunLon / 30);
              const moonS = Math.floor(moonLon / 30);
              const rahuS = Math.floor(rahuLon / 30);
              const ketuS = Math.floor(ketuLon / 30);
              const satS = Math.floor(satLon / 30);
              const rahuHouse = ((rahuS - ascIdx + 12) % 12) + 1;
              const hasPitra =
                sunS === rahuS || sunS === ketuS || sunS === satS ||
                moonS === rahuS || moonS === ketuS || rahuHouse === 9;

              const tSatObj = quickKundaliModal?.transitChart?.planet_positions?.Saturn;
              const tSatLon = tSatObj ? normDeg(typeof tSatObj === 'number' ? tSatObj : (tSatObj?.sidereal?.lon ?? tSatObj?.lon ?? 0)) : null;
              let sadeSatiStatus = 'Not Active';
              let isSadeSati = false;
              if (tSatLon != null) {
                const diff = (Math.floor(tSatLon / 30) - moonIdx + 12) % 12;
                if (diff === 11) { isSadeSati = true; sadeSatiStatus = 'Active (1st Phase • Rising)'; }
                else if (diff === 0) { isSadeSati = true; sadeSatiStatus = 'Active (2nd Phase • Peak)'; }
                else if (diff === 1) { isSadeSati = true; sadeSatiStatus = 'Active (3rd Phase • Setting)'; }
              }

              const curMd = quickKundaliModal?.activeDasha?.maha || '';
              const curAd = quickKundaliModal?.activeDasha?.antar || '';
              const rahuDashaStatus = curMd === 'Rahu' ? 'Active (Mahadasha)' : curAd === 'Rahu' ? 'Active (Antardasha)' : 'Not Active';
              const ketuDashaStatus = curMd === 'Ketu' ? 'Active (Mahadasha)' : curAd === 'Ketu' ? 'Active (Antardasha)' : 'Not Active';

              const friendLords = [moonLord, ...(PLANET_FRIENDS[moonLord] || [])];
              const enemyLords = PLANET_ENEMIES[moonLord] || [];
              const friendlySigns = SIGNS.filter((s) => friendLords.includes(SIGN_LORDS[s]));
              const enemySigns = SIGNS.filter((s) => enemyLords.includes(SIGN_LORDS[s]));

              const friendlyNaks = [];
              const enemyNaks = [];
              for (let i = 0; i < 27; i++) {
                const tara = ((i - birthNakIdx + 27) % 9) + 1;
                if ([2, 4, 6, 8, 9].includes(tara) && friendlyNaks.length < 6) friendlyNaks.push(NAKSHATRA_FULL[i]);
                if ([3, 5, 7].includes(tara) && enemyNaks.length < 6) enemyNaks.push(NAKSHATRA_FULL[i]);
              }

              const detailRows = [
                { label: 'Moon Sign (Rashi)', value: moonSign, tone: 'text-amber-300' },
                { label: 'Sun Sign', value: sunSign, tone: 'text-amber-200' },
                { label: 'Birth Nakshatra', value: birthNakshatra, tone: 'text-pink-300' },
                { label: 'Moon Sign Lord', value: moonLord, tone: 'text-sky-300' },
                { label: 'Kalsarp Dosha', value: hasKalsarp ? 'Present (Yes)' : 'Not Present (No)', tone: hasKalsarp ? 'text-red-400' : 'text-emerald-400' },
                { label: 'Manglik Dosha', value: isManglik ? `Present (Mars in H${marsHouse})` : 'Not Present (No)', tone: isManglik ? 'text-red-400' : 'text-emerald-400' },
                { label: 'Pitra Dosha', value: hasPitra ? 'Indicated (Yes)' : 'Not Present (No)', tone: hasPitra ? 'text-red-400' : 'text-emerald-400' },
                { label: 'Sade Sati Active', value: sadeSatiStatus, tone: isSadeSati ? 'text-red-400' : 'text-emerald-400' },
                { label: 'Rahu MD / AD', value: rahuDashaStatus, tone: rahuDashaStatus !== 'Not Active' ? 'text-amber-400' : 'text-slate-300' },
                { label: 'Ketu MD / AD', value: ketuDashaStatus, tone: ketuDashaStatus !== 'Not Active' ? 'text-amber-400' : 'text-slate-300' },
              ];

              return (
                <div className="bg-slate-900 border border-sky-400/50 rounded-3xl w-full xl:w-[44%] max-w-2xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden text-white">
                  <div className="px-5 py-4 bg-gradient-to-r from-sky-950 via-slate-900 to-indigo-950 border-b border-white/10 flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-extrabold text-sky-300">
                        📋 Basic Details — {quickKundaliModal.userName}
                      </h3>
                      <p className="text-xs text-slate-300 mt-0.5">
                        Signs, Doshas, Sade Sati, Rahu/Ketu Dasha &amp; Compatibility
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowBasicDetailsModal(false)}
                      className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
                      title="Close Basic Details"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="p-4 overflow-y-auto flex-1 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {detailRows.map((item) => (
                        <div key={item.label} className="bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5">
                          <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">{item.label}</div>
                          <div className={`text-sm font-extrabold mt-0.5 ${item.tone}`}>{item.value}</div>
                        </div>
                      ))}
                    </div>

                    <div className="bg-white/5 border border-white/10 rounded-2xl p-3.5 space-y-2.5 text-xs">
                      <div>
                        <span className="text-emerald-400 font-bold uppercase text-[10px] tracking-wider block">Friendly Zodiac Signs</span>
                        <span className="text-slate-200 font-medium">{friendlySigns.join(', ') || 'None'}</span>
                      </div>
                      <div className="border-t border-white/10 pt-2">
                        <span className="text-red-400 font-bold uppercase text-[10px] tracking-wider block">Enemy Zodiac Signs</span>
                        <span className="text-slate-200 font-medium">{enemySigns.length > 0 ? enemySigns.join(', ') : 'None (Neutral)'}</span>
                      </div>
                      <div className="border-t border-white/10 pt-2">
                        <span className="text-emerald-400 font-bold uppercase text-[10px] tracking-wider block">Friendly Nakshatras (Tara Bala)</span>
                        <span className="text-slate-200 font-medium">{friendlyNaks.join(', ')}</span>
                      </div>
                      <div className="border-t border-white/10 pt-2">
                        <span className="text-red-400 font-bold uppercase text-[10px] tracking-wider block">Enemy Nakshatras (Vipat / Pratyari / Naidhana)</span>
                        <span className="text-slate-200 font-medium">{enemyNaks.join(', ')}</span>
                      </div>
                    </div>
                  </div>

                  <div className="px-5 py-3 bg-slate-950/70 border-t border-white/10 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setShowBasicDetailsModal(false)}
                      className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs transition cursor-pointer"
                    >
                      Close Details
                    </button>
                  </div>
                </div>
              );
            })()}

            {/* RIGHT SIDE-BY-SIDE WINDOW: 5-LEVEL VIMSHOTTARI DASHA (with Past / Future Date Picker) */}
            {showDasha5Modal && quickKundaliModal?.rawMahadashas?.length > 0 && (() => {
              const selectedDateObj = new Date(`${dashaTargetDate}T12:00:00`);
              const active5L = computeVimshottari5LevelForDate(
                quickKundaliModal.rawMahadashas,
                isNaN(selectedDateObj.getTime()) ? new Date() : selectedDateObj
              ) || quickKundaliModal.dasha5Level;

              const shiftDate = (days = 0, months = 0, years = 0) => {
                const base = isNaN(selectedDateObj.getTime()) ? new Date() : new Date(selectedDateObj);
                if (years) base.setFullYear(base.getFullYear() + years);
                if (months) base.setMonth(base.getMonth() + months);
                if (days) base.setDate(base.getDate() + days);
                setDashaTargetDate(base.toISOString().slice(0, 10));
              };

              return (
                <div className="bg-slate-900 border border-purple-400/50 rounded-3xl w-full xl:w-[40%] max-w-xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden text-white">
                  <div className="px-5 py-4 bg-gradient-to-r from-purple-950 via-slate-900 to-indigo-950 border-b border-white/10 flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-extrabold text-purple-300">
                        ⏳ 5-Level Vimshottari Dasha — {quickKundaliModal.userName}
                      </h3>
                      <p className="text-xs text-slate-300 mt-0.5">
                        Active MD → AD → PD → Sookshma → Prana Dasha for selected date
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowDasha5Modal(false)}
                      className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
                      title="Close 5-Level Dasha"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Past / Future Date Selector Bar */}
                  <div className="px-5 py-3 bg-slate-950/70 border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-300">Check Date:</span>
                      <input
                        type="date"
                        value={dashaTargetDate}
                        onChange={(e) => setDashaTargetDate(e.target.value)}
                        className="bg-slate-800 border border-purple-400/40 rounded-lg px-2.5 py-1 text-xs font-bold text-white focus:outline-none focus:border-amber-400"
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button type="button" onClick={() => shiftDate(0, 0, -1)} className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-bold text-slate-200 cursor-pointer">-1 Yr</button>
                      <button type="button" onClick={() => shiftDate(0, -1, 0)} className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-bold text-slate-200 cursor-pointer">-1 Mo</button>
                      <button type="button" onClick={() => setDashaTargetDate(new Date().toISOString().slice(0, 10))} className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-[11px] font-extrabold text-slate-950 cursor-pointer">Today</button>
                      <button type="button" onClick={() => shiftDate(0, 1, 0)} className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-bold text-slate-200 cursor-pointer">+1 Mo</button>
                      <button type="button" onClick={() => shiftDate(0, 0, 1)} className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-bold text-slate-200 cursor-pointer">+1 Yr</button>
                    </div>
                  </div>

                  <div className="p-5 overflow-y-auto flex-1 space-y-4">
                    {/* Active 5 Levels Cards */}
                    <div className="space-y-2">
                      {active5L.levels.map((lvl, idx) => (
                        <div
                          key={lvl.level}
                          className={`rounded-2xl px-4 py-3 border flex flex-wrap items-center justify-between gap-2 ${idx === 0
                            ? 'bg-amber-500/15 border-amber-400/50'
                            : idx === 1
                              ? 'bg-purple-500/15 border-purple-400/40'
                              : 'bg-white/5 border-white/10'
                            }`}
                        >
                          <div>
                            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-bold">{lvl.level}</div>
                            <div className="text-base font-extrabold text-amber-300">{lvl.lord}</div>
                          </div>
                          <div className="text-right text-xs text-slate-200 font-medium">
                            <div><span className="text-slate-400">From:</span> {lvl.start}</div>
                            <div><span className="text-slate-400">To:</span> {lvl.end}</div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Antardasha Timeline in Active Mahadasha */}
                    <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
                      <div className="px-4 py-2 bg-white/5 border-b border-white/10 text-xs font-bold uppercase tracking-wider text-purple-300">
                        Antardasha Sequence (Selected Mahadasha)
                      </div>
                      <div className="divide-y divide-white/5 text-xs">
                        {active5L.upcomingAntars.map((a) => (
                          <div
                            key={a.lord}
                            className={`px-4 py-2 flex items-center justify-between ${a.isCurrent ? 'bg-emerald-500/15 text-emerald-300 font-bold' : 'text-slate-300'
                              }`}
                          >
                            <span>{a.lord} {a.isCurrent && '• ACTIVE'}</span>
                            <span>{a.start} → {a.end}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="px-5 py-3 bg-slate-950/70 border-t border-white/10 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setShowDasha5Modal(false)}
                      className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition cursor-pointer"
                    >
                      Close Dasha
                    </button>
                  </div>
                </div>
              );
            })()}

            {/* NAVTARA CHAKRA POPUP WINDOW (Complete 27-Nakshatra Navtara Table) */}
            {showNavtaraModal && (() => {
              const NAVTARA_NAKSHATRAS = [
                { name: 'Ashwini', lord: 'Ketu' },
                { name: 'Bharani', lord: 'Venus' },
                { name: 'Krittika', lord: 'Sun' },
                { name: 'Rohini', lord: 'Moon' },
                { name: 'Mrigashira', lord: 'Mars' },
                { name: 'Ardra', lord: 'Rahu' },
                { name: 'Punarvasu', lord: 'Jupiter' },
                { name: 'Pushya', lord: 'Saturn' },
                { name: 'Ashlesha', lord: 'Mercury' },
                { name: 'Magha', lord: 'Ketu' },
                { name: 'Purva Phalguni', lord: 'Venus' },
                { name: 'Uttara Phalguni', lord: 'Sun' },
                { name: 'Hasta', lord: 'Moon' },
                { name: 'Chitra', lord: 'Mars' },
                { name: 'Swati', lord: 'Rahu' },
                { name: 'Vishakha', lord: 'Jupiter' },
                { name: 'Anuradha', lord: 'Saturn' },
                { name: 'Jyeshtha', lord: 'Mercury' },
                { name: 'Mula', lord: 'Ketu' },
                { name: 'Purva Ashadha', lord: 'Venus' },
                { name: 'Uttara Ashadha', lord: 'Sun' },
                { name: 'Shravana', lord: 'Moon' },
                { name: 'Dhanishta', lord: 'Mars' },
                { name: 'Shatabhisha', lord: 'Rahu' },
                { name: 'Purva Bhadrapada', lord: 'Jupiter' },
                { name: 'Uttara Bhadrapada', lord: 'Saturn' },
                { name: 'Revati', lord: 'Mercury' },
              ];
              const NAVTARA_TARAS = [
                { id: 1, name: 'JANMA', icon: '👤', badge: 'MIXED / SELF', badgeColor: '#2563eb' },
                { id: 2, name: 'SAMPAT', icon: '🪙', badge: 'FAVORABLE', badgeColor: '#15803d' },
                { id: 3, name: 'VIPAT', icon: '🛡️', badge: 'AVOID', badgeColor: '#b91c1c' },
                { id: 4, name: 'KSHEMA', icon: '🌿', badge: 'FAVORABLE', badgeColor: '#15803d' },
                { id: 5, name: 'PRATYARI', icon: '🚧', badge: 'AVOID', badgeColor: '#b91c1c' },
                { id: 6, name: 'SADHAKA', icon: '🏆', badge: 'FAVORABLE', badgeColor: '#15803d' },
                { id: 7, name: 'NAIDHANA', icon: '⚠️', badge: 'HIGHLY UNFAVORABLE', badgeColor: '#7f1d1d' },
                { id: 8, name: 'MITRA', icon: '🤝', badge: 'FAVORABLE', badgeColor: '#0284c7' },
                { id: 9, name: 'ATI-MITRA', icon: '🌟', badge: 'VERY FAVORABLE', badgeColor: '#b45309' },
              ];
              const moonLonNorm = ((getLon('Moon') % 360) + 360) % 360;
              const janmaIdx = Math.floor(moonLonNorm / (360 / 27)) % 27;
              const birthNak = NAVTARA_NAKSHATRAS[janmaIdx];

              return (
                <div className="bg-white border border-amber-400/60 rounded-3xl w-full xl:w-[46%] max-w-3xl max-h-[96vh] flex flex-col shadow-2xl overflow-hidden text-slate-900">
                  <div className="px-5 py-3 bg-gradient-to-r from-indigo-950 via-slate-900 to-amber-950/80 border-b border-slate-200 flex items-center justify-between shrink-0">
                    <div>
                      <h3 className="text-base font-extrabold text-amber-300 flex items-center gap-2">
                        ☸️ Navtara Chakra — {quickKundaliModal.userName}
                      </h3>
                      <p className="text-[11px] text-slate-200 mt-0.5">
                        Complete 27-Nakshatra Navtara Table (From Birth Nakshatra:{' '}
                        <span className="text-indigo-900 bg-indigo-100 px-1.5 py-0.5 rounded font-bold">
                          {birthNak.name}
                        </span>)
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowNavtaraModal(false)}
                      className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
                      title="Close Navtara Chakra"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="p-4 overflow-auto flex-1">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-300 bg-slate-100 text-slate-900 uppercase text-[11px]">
                          <th className="py-2.5 px-2.5">Tara</th>
                          <th className="py-2.5 px-2.5">Nature</th>
                          <th className="py-2.5 px-2.5">1st Cycle (1–9)</th>
                          <th className="py-2.5 px-2.5">2nd Cycle (10–18)</th>
                          <th className="py-2.5 px-2.5">3rd Cycle (19–27)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {NAVTARA_TARAS.map((tara, tIdx) => {
                          const c1 = NAVTARA_NAKSHATRAS[(janmaIdx + tIdx) % 27];
                          const c2 = NAVTARA_NAKSHATRAS[(janmaIdx + tIdx + 9) % 27];
                          const c3 = NAVTARA_NAKSHATRAS[(janmaIdx + tIdx + 18) % 27];
                          return (
                            <tr key={tara.id} className="border-b border-slate-200 hover:bg-amber-50/60 transition">
                              <td className="py-2.5 px-2.5 font-bold text-slate-900 whitespace-nowrap">
                                {tara.icon} {tara.id}. {tara.name}
                              </td>
                              <td className="py-2.5 px-2.5 whitespace-nowrap">
                                <span
                                  className="px-2 py-0.5 rounded-full text-[10px] font-bold text-white"
                                  style={{ backgroundColor: tara.badgeColor }}
                                >
                                  {tara.badge}
                                </span>
                              </td>
                              {[c1, c2, c3].map((nak, ci) => (
                                <td key={ci} className="py-2.5 px-2.5 whitespace-nowrap text-slate-800 font-medium">
                                  {nak.name}{' '}
                                  <span className="text-slate-500 text-[10px]">({nak.lord})</span>
                                </td>
                              ))}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setShowNavtaraModal(false)}
                      className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition cursor-pointer"
                    >
                      Close Navtara
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>
        );
      })()}
      {/* QUICK NUMEROLOGY POPUP WINDOW */}
      {numerologyModal && (() => {
        const d = numerologyModal.data;
        const mDet = d?.mulankDetails || {};
        const pDet = d?.personalYearDetails || {};
        const gridObj = d?.loshuGrid?.grid || d?.loshuGrid || {};
        const LOSHU_LAYOUT = [4, 9, 2, 3, 5, 7, 8, 1, 6];
        const getCellText = (num) => {
          const val = gridObj[num] ?? gridObj[String(num)];
          if (Array.isArray(val)) return val.join('');
          if (typeof val === 'number' && val > 0) return String(num).repeat(val);
          if (typeof val === 'string' && val.trim()) return val;
          return '';
        };

        return (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex flex-col xl:flex-row items-center xl:items-stretch justify-center gap-4 p-4 overflow-y-auto">
            <div
              className={`bg-slate-900 border border-teal-400/50 rounded-3xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-white transition-all duration-300 ${showNameCorrection || showNumYogas || showDailyForecast ? 'xl:w-[54%] max-w-3xl' : 'max-w-3xl'
                }`}
            >
              <div className="px-5 py-4 bg-gradient-to-r from-teal-950 via-slate-900 to-cyan-950 border-b border-white/10 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-extrabold text-teal-300">
                    🔢 Quick Numerology — {numerologyModal.userName}
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    DOB: {numerologyModal.dob} • Mulank, Bhagyank, Namank &amp; Lo Shu Grid
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowNameCorrection(false);
                    setShowNumYogas(false);
                    setShowDailyForecast(false);
                    setNumerologyModal(null);
                  }}
                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
                  title="Close Numerology"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 overflow-y-auto flex-1 space-y-4">
                {numerologyModal.loading ? (
                  <div className="py-12 text-center text-teal-300 font-semibold animate-pulse">
                    Calculating Mulank, Bhagyank, Namank &amp; Lo Shu Grid...
                  </div>
                ) : numerologyModal.error ? (
                  <div className="p-4 rounded-xl bg-red-950/60 border border-red-500/40 text-red-200 text-sm">
                    {numerologyModal.error}
                  </div>
                ) : d ? (
                  <>
                    {/* 4 Core Numbers */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="bg-white/5 border border-white/10 rounded-2xl p-3 text-center">
                        <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Mulank (Driver)</div>
                        <div className="text-2xl font-black text-amber-400 mt-1">{d.mulank}</div>
                        <div className="text-[11px] text-slate-300">{mDet.planet || ''}</div>
                      </div>
                      <div className="bg-white/5 border border-white/10 rounded-2xl p-3 text-center">
                        <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Bhagyank (Destiny)</div>
                        <div className="text-2xl font-black text-teal-300 mt-1">{d.bhagyank}</div>
                        <div className="text-[11px] text-slate-300">{d.bhagyankDetails?.planet || ''}</div>
                      </div>
                      <div className="bg-white/5 border border-white/10 rounded-2xl p-3 text-center">
                        <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Namank (Chaldean)</div>
                        <div className="text-2xl font-black text-pink-300 mt-1">{d.namank}</div>
                        <div className="text-[11px] text-slate-300">Pyth: {d.pythagoreanNamank}</div>
                      </div>
                      <div className="bg-white/5 border border-white/10 rounded-2xl p-3 text-center">
                        <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Personal Year ({d.currentYear})</div>
                        <div className="text-2xl font-black text-emerald-300 mt-1">{d.personalYear}</div>
                        <div className="text-[11px] text-slate-300">{pDet.planet || ''}</div>
                      </div>
                    </div>

                    {/* Lo Shu Grid + Key Traits Side-by-Side */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Visual 3x3 Lo Shu Grid */}
                      <div className="bg-slate-950/70 border border-teal-400/30 rounded-2xl p-4 flex flex-col items-center">
                        <div className="text-xs font-bold uppercase tracking-wider text-teal-300 mb-3">
                          Lo Shu Grid (3×3)
                        </div>
                        <div className="grid grid-cols-3 gap-2 w-full max-w-[240px]">
                          {LOSHU_LAYOUT.map((num) => {
                            const cellVal = getCellText(num);
                            const isPresent = Boolean(cellVal);
                            return (
                              <div
                                key={num}
                                className={`h-16 rounded-xl border flex flex-col items-center justify-center ${isPresent
                                  ? 'bg-amber-500/20 border-amber-400/60 text-amber-300'
                                  : 'bg-white/5 border-white/10 text-slate-600'
                                  }`}
                              >
                                <span className="text-lg font-black">{isPresent ? cellVal : '—'}</span>
                                <span className="text-[9px] uppercase text-slate-400">#{num}</span>
                              </div>
                            );
                          })}
                        </div>
                        {Array.isArray(d.loshuGrid?.missing_numbers) && d.loshuGrid.missing_numbers.length > 0 && (
                          <div className="mt-3 text-[11px] text-red-300 font-semibold text-center">
                            Missing Numbers: {d.loshuGrid.missing_numbers.join(', ')}
                          </div>
                        )}
                      </div>

                      {/* Lucky Attributes & Summary */}
                      <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-2.5 text-[16px]">
                        <div className="text-[16px] font-bold uppercase tracking-wider text-amber-300">
                          Key Attributes &amp; Remedies
                        </div>
                        {mDet.lucky_colors && (
                          <div><span className="text-slate-400 font-semibold">Lucky Colors:</span> <span className="text-white">{Array.isArray(mDet.lucky_colors) ? mDet.lucky_colors.join(', ') : mDet.lucky_colors}</span></div>
                        )}
                        {mDet.lucky_days && (
                          <div><span className="text-slate-400 font-semibold">Lucky Days:</span> <span className="text-white">{Array.isArray(mDet.lucky_days) ? mDet.lucky_days.join(', ') : mDet.lucky_days}</span></div>
                        )}
                        {mDet.friendly_numbers && (
                          <div><span className="text-emerald-400 font-semibold">Friendly Numbers:</span> <span className="text-white">{Array.isArray(mDet.friendly_numbers) ? mDet.friendly_numbers.join(', ') : mDet.friendly_numbers}</span></div>
                        )}
                        {mDet.enemy_numbers && (
                          <div><span className="text-red-400 font-semibold">Enemy Numbers:</span> <span className="text-white">{Array.isArray(mDet.enemy_numbers) ? mDet.enemy_numbers.join(', ') : mDet.enemy_numbers}</span></div>
                        )}
                        {mDet.traits && (
                          <div className="pt-1 border-t border-white/10 text-slate-200 leading-relaxed">
                            <span className="text-amber-300 font-semibold block mb-0.5">Core Traits:</span>
                            {Array.isArray(mDet.traits) ? mDet.traits.join(', ') : mDet.traits}
                          </div>
                        )}
                        {pDet.summary && (
                          <div className="pt-1 border-t border-white/10 text-teal-200 leading-relaxed">
                            <span className="text-teal-300 font-semibold block mb-0.5">Personal Year {d.currentYear}:</span>
                            {pDet.summary}
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                ) : null}
              </div>

              {/* Inline Live Reply Bar inside Quick Numerology Popup */}
              <div className="px-5 py-2.5 bg-slate-900/95 border-t border-white/10">
                {numerologyModal.questionText && (
                  <div className="mb-2 px-3 py-1.5 rounded-xl bg-teal-500/15 border border-teal-400/35 text-[16px] text-teal-100 flex items-start gap-1.5">
                    <span className="font-extrabold text-teal-300 shrink-0">❓ Question:</span>
                    <span className="font-medium text-amber-400">{numerologyModal.questionText}</span>
                  </div>
                )}
                {replyingPrivatelyTo && (
                  <div className="mb-1.5 text-[16px] text-purple-300 font-semibold flex items-center justify-between">
                    <span className="flex items-center gap-1">
                      <Lock className="w-3 h-3" /> Replying privately to <strong className="text-white">{replyingPrivatelyTo.senderName}</strong>
                    </span>
                    <button type="button" onClick={() => setReplyingPrivatelyTo(null)} className="text-purple-200 hover:text-white cursor-pointer">
                      Switch to Public
                    </button>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleVoiceTyping}
                    disabled={!isLive || isRecordingVoice}
                    className={`p-2 rounded-full border transition cursor-pointer shrink-0 ${isRecordingVoice
                      ? 'bg-red-500 text-white border-red-400 animate-pulse'
                      : 'bg-white/10 text-teal-300 border-white/15 hover:bg-white/20'
                      }`}
                    title="Voice Typing"
                  >
                    <Mic className="w-4 h-4" />
                  </button>
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder={
                      replyingPrivatelyTo
                        ? `Private reply to ${replyingPrivatelyTo.senderName}...`
                        : `Reply to ${numerologyModal.userName} while viewing numerology...`
                    }
                    className="flex-1 bg-slate-950 border border-white/15 rounded-full px-4 py-2 text-white text-xs focus:outline-none focus:border-teal-400 placeholder-slate-400"
                  />
                  <button
                    type="button"
                    onClick={() => handleConvertReply(replyTargetLang === 'original' ? 'en' : replyTargetLang)}
                    disabled={!newMessage.trim() || isConvertingReply}
                    className="px-3 py-2 rounded-full bg-purple-600 hover:bg-purple-500 text-white font-bold text-[11px] transition cursor-pointer disabled:opacity-40 shrink-0"
                    title="Convert Hinglish to selected language (English / Hindi) before sending"
                  >
                    {isConvertingReply ? '...' : `✨ ${replyTargetLang === 'hi' ? 'हिंदी' : 'EN'}`}
                  </button>
                  <button
                    type="button"
                    onClick={handleSendMessage}
                    disabled={!newMessage.trim()}
                    className="px-4 py-2 rounded-full bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs transition cursor-pointer disabled:opacity-40 shrink-0"
                  >
                    Send ➤
                  </button>
                </div>
              </div>

              <div className="px-5 py-3 bg-slate-950/70 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                {d ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowNumYogas(false);
                        setShowDailyForecast(false);
                        setCustomTestName(numerologyModal.userName || '');
                        setShowNameCorrection((prev) => !prev);
                      }}
                      className={`px-3.5 py-2 rounded-xl font-bold text-xs transition cursor-pointer flex items-center gap-1.5 shadow-md ${showNameCorrection
                        ? 'bg-amber-700 text-amber-100 border border-amber-400/50'
                        : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                        }`}
                    >
                      ✍️ {showNameCorrection ? 'Hide Name Correction' : 'Name Correction'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowNameCorrection(false);
                        setShowDailyForecast(false);
                        setShowNumYogas((prev) => !prev);
                      }}
                      className={`px-3.5 py-2 rounded-xl font-bold text-xs transition cursor-pointer flex items-center gap-1.5 shadow-md ${showNumYogas
                        ? 'bg-purple-800 text-purple-100 border border-purple-400/50'
                        : 'bg-purple-600 hover:bg-purple-500 text-white'
                        }`}
                    >
                      ✨ {showNumYogas ? 'Hide Special Yogas' : 'Special Yogas'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowNameCorrection(false);
                        setShowNumYogas(false);
                        setShowDailyForecast((prev) => !prev);
                      }}
                      className={`px-3.5 py-2 rounded-xl font-bold text-xs transition cursor-pointer flex items-center gap-1.5 shadow-md ${showDailyForecast
                        ? 'bg-sky-800 text-sky-100 border border-sky-400/50'
                        : 'bg-sky-600 hover:bg-sky-500 text-white'
                        }`}
                    >
                      📅 {showDailyForecast ? 'Hide Daily Forecast' : 'Daily Forecast'}
                    </button>
                  </div>
                ) : (
                  <div />
                )}
                <button
                  type="button"
                  onClick={() => {
                    setShowNameCorrection(false);
                    setShowNumYogas(false);
                    setShowDailyForecast(false);
                    setNumerologyModal(null);
                  }}
                  className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs transition cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>

            {/* RIGHT SIDE-BY-SIDE WINDOW: SPECIAL NUMEROLOGY YOGAS (Lo Shu Planes & Combinations) */}
            {showNumYogas && d && (() => {
              const hasNum = (n) => Boolean(getCellText(n));
              const YOGA_DEFS = [
                { name: 'Golden Raj Yoga (Success & Wealth)', nums: [4, 5, 6], desc: 'Strong financial prosperity, luxury, and rapid rise in life.' },
                { name: 'Silver / Property Yoga (Real Estate)', nums: [2, 5, 8], desc: 'Stability, land/property accumulation, and grounded judgment.' },
                { name: 'Mental Plane Yoga (Sharp Intellect)', nums: [4, 9, 2], desc: 'Superior memory, analytical brilliance, and academic/advisory success.' },
                { name: 'Emotional / Spiritual Plane Yoga', nums: [3, 5, 7], desc: 'Golden heart, intuition, healing power, and spiritual wisdom.' },
                { name: 'Practical Plane Yoga (Material Mastery)', nums: [8, 1, 6], desc: 'Strong business acumen, practical execution, and worldly gains.' },
                { name: 'Thought / Visionary Plane Yoga', nums: [4, 3, 8], desc: 'Strategic planning, diplomacy, and strong administrative skills.' },
                { name: 'Willpower / Leadership Plane Yoga', nums: [9, 5, 1], desc: 'Unstoppable determination, courage, and natural authority.' },
                { name: 'Action / Execution Plane Yoga', nums: [2, 7, 6], desc: 'Fast action-taker, travel opportunities, and athletic/dynamic energy.' },
              ];

              const evaluated = YOGA_DEFS.map((y) => {
                const matched = y.nums.filter(hasNum);
                return {
                  ...y,
                  matched,
                  pct: Math.round((matched.length / 3) * 100),
                  status: matched.length === 3 ? 'present' : matched.length === 2 ? 'partial' : 'absent',
                };
              }).sort((a, b) => b.pct - a.pct);

              const presentCount = evaluated.filter((y) => y.status === 'present').length;
              const isDoublePower = Number(d.mulank) === Number(d.bhagyank);

              return (
                <div className="bg-slate-900 border border-purple-400/50 rounded-3xl w-full xl:w-[44%] max-w-xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-white">
                  <div className="px-5 py-4 bg-gradient-to-r from-purple-950 via-slate-900 to-indigo-950 border-b border-white/10 flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-extrabold text-purple-300">
                        ✨ Special Yogas — {numerologyModal.userName}
                      </h3>
                      <p className="text-[18px] text-slate-300 mt-0.5">
                        {presentCount} Complete Lo Shu Yoga(s) Formed • Mulank {d.mulank} / Bhagyank {d.bhagyank}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowNumYogas(false)}
                      className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
                      title="Close Special Yogas"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="p-4 overflow-y-auto flex-1 space-y-2.5 text-[16px]">
                    {isDoublePower && (
                      <div className="rounded-2xl p-3 bg-amber-500/20 border border-amber-400/60">
                        <div className="font-extrabold text-amber-300 text-[14px]">👑 Double Power Yoga (Mulank = Bhagyank = {d.mulank})</div>
                        <p className="text-amber-100/90 mt-0.5">Amplified destiny alignment — strong focus and heightened results of Number {d.mulank}.</p>
                      </div>
                    )}

                    {evaluated.map((y) => (
                      <div
                        key={y.name}
                        className={`rounded-2xl p-3 border ${y.status === 'present'
                          ? 'bg-emerald-950/60 border-emerald-400/50'
                          : y.status === 'partial'
                            ? 'bg-amber-950/40 border-amber-500/35'
                            : 'bg-white/5 border-white/10 opacity-75'
                          }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-white">{y.name}</span>
                          <span
                            className={`text-[14px] font-extrabold px-2 py-0.5 rounded-full shrink-0 ${y.status === 'present'
                              ? 'bg-emerald-500 text-slate-950'
                              : y.status === 'partial'
                                ? 'bg-amber-500/30 text-amber-300'
                                : 'bg-slate-800 text-slate-400'
                              }`}
                          >
                            {y.status === 'present' ? `✅ Present (${y.nums.join('-')})` : y.status === 'partial' ? `⚡ ${y.pct}% (${y.matched.join('-')})` : `— Absent`}
                          </span>
                        </div>
                        <p className="text-slate-300 mt-1 leading-snug">{y.desc}</p>
                      </div>
                    ))}
                  </div>

                  <div className="px-5 py-3 bg-slate-950/70 border-t border-white/10 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setShowNumYogas(false)}
                      className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition cursor-pointer"
                    >
                      Close Yogas
                    </button>
                  </div>
                </div>
              );
            })()}

            {/* RIGHT SIDE-BY-SIDE WINDOW: DAILY NUMEROLOGY FORECAST */}
            {showDailyForecast && d && (() => {
              const reduceDigit = (n) => {
                let v = Math.abs(Number(n) || 0);
                while (v > 9) v = String(v).split('').reduce((a, b) => a + Number(b), 0);
                return v || 1;
              };

              const fDate = new Date(`${forecastDate}T12:00:00`);
              const validDate = isNaN(fDate.getTime()) ? new Date() : fDate;
              const fDay = validDate.getDate();
              const fMonth = validDate.getMonth() + 1;
              const fYear = validDate.getFullYear();

              // Personal Year for forecastDate's year (DOB day + DOB month + target year)
              const dobParts = String(numerologyModal.dob || '1995-01-01').split('-');
              const dobMonth = Number(dobParts[1]) || 1;
              const dobDay = Number(dobParts[2]) || 1;
              const pYear = reduceDigit(dobDay + dobMonth + reduceDigit(fYear));
              const pMonth = reduceDigit(pYear + fMonth);
              const pDay = reduceDigit(pMonth + fDay);
              const uDay = reduceDigit(fDay + fMonth + fYear);

              const DAILY_GUIDE = {
                1: { planet: 'Sun', theme: 'New Beginnings, Initiative & Leadership', color: 'Gold / Saffron', career: 'Great day to pitch ideas, start a new project, or take bold leadership.', love: 'Express confidence with warmth; avoid ego clashes.', health: 'High vitality; morning sunlight boosts focus.', doTip: 'Take the first step on a pending goal.', avoidTip: 'Stubbornness or rushing others.' },
                2: { planet: 'Moon', theme: 'Harmony, Intuition & Partnerships', color: 'White / Cream', career: 'Favor teamwork, diplomacy, and client listening over aggressive pushes.', love: 'Deep emotional bonding and peaceful conversations.', health: 'Stay hydrated and protect sleep quality.', doTip: 'Trust your intuition and collaborate.', avoidTip: 'Overthinking or emotional reactivity.' },
                3: { planet: 'Jupiter', theme: 'Creativity, Communication & Expansion', color: 'Yellow / Mustard', career: 'Excellent for presentations, teaching, writing, and networking.', love: 'Joyful, expressive, and socially vibrant.', health: 'Good energy; avoid overindulgence in sweets.', doTip: 'Share your ideas and connect with mentors.', avoidTip: 'Scattered focus across too many tasks.' },
                4: { planet: 'Rahu', theme: 'Structure, Discipline & Grounded Work', color: 'Electric Blue / Grey', career: 'Focus on systems, spreadsheets, audits, and finishing backlog.', love: 'Show reliability through actions rather than promises.', health: 'Stick to routine meals and posture care.', doTip: 'Organize plans and double-check details.', avoidTip: 'Shortcuts or impulsive financial bets.' },
                5: { planet: 'Mercury', theme: 'Change, Movement, Trade & Quick Wins', color: 'Emerald Green', career: 'Strong for sales, negotiations, travel, and smart pivots.', love: 'Playful and spontaneous; plan a fun outing.', health: 'Watch nervous energy; take short breaks.', doTip: 'Embrace adaptability and close deals.', avoidTip: 'Restlessness or signing without reading.' },
                6: { planet: 'Venus', theme: 'Family, Luxury, Beauty & Harmony', color: 'Pink / Pastel Blue', career: 'Favorable for design, hospitality, finance, and client charm.', love: 'Peak romance, family warmth, and reconciliation.', health: 'Prioritize self-care and balanced nutrition.', doTip: 'Nurture loved ones and beautify your space.', avoidTip: 'Overspending on luxury impulses.' },
                7: { planet: 'Ketu', theme: 'Reflection, Research & Spiritual Insight', color: 'Light Yellow / Lavender', career: 'Ideal for deep analysis, coding, strategy, and quiet planning.', love: 'Need quiet space; communicate gently to avoid distance.', health: 'Meditation and digital detox restore clarity.', doTip: 'Review long-term goals calmly.', avoidTip: 'Major public launches or noisy arguments.' },
                8: { planet: 'Saturn', theme: 'Authority, Karma, Finance & Big Decisions', color: 'Navy Blue / Dark Purple', career: 'High-impact day for finance, management, and major commitments.', love: 'Be patient and mature; avoid controlling tone.', health: 'Care for joints, knees, and avoid overwork.', doTip: 'Make disciplined financial or career moves.', avoidTip: 'Impatience or cutting corners.' },
                9: { planet: 'Mars', theme: 'Completion, Courage & Breakthroughs', color: 'Coral Red / Maroon', career: 'Wrap up pending tasks and clear obstacles with decisive action.', love: 'Passionate energy; soften speech to keep harmony.', health: 'Channel excess heat through physical exercise.', doTip: 'Close old chapters and help someone in need.', avoidTip: 'Anger or hasty confrontations.' },
              };

              const g = DAILY_GUIDE[pDay] || DAILY_GUIDE[1];
              const mNum = Number(d.mulank) || 1;
              const isLuckyDay = pDay === mNum || pDay === Number(d.bhagyank) || [1, 3, 5, 6].includes(pDay);

              return (
                <div className="bg-slate-900 border border-sky-400/50 rounded-3xl w-full xl:w-[44%] max-w-xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-white">
                  <div className="px-5 py-4 bg-gradient-to-r from-sky-950 via-slate-900 to-indigo-950 border-b border-white/10 flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-sky-300">
                        📅 Daily Forecast — {numerologyModal.userName}
                      </h3>
                      <p className="text-[16px] text-slate-300 mt-0.5">
                        Personal Day #{pDay} ({g.planet}) • Universal Day #{uDay}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowDailyForecast(false)}
                      className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
                      title="Close Daily Forecast"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Date Picker Bar */}
                  <div className="px-5 py-2.5 bg-slate-950/70 border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-300">Date:</span>
                      <input
                        type="date"
                        value={forecastDate}
                        onChange={(e) => setForecastDate(e.target.value)}
                        className="bg-slate-800 border border-sky-400/40 rounded-lg px-2.5 py-1 text-xs font-bold text-white focus:outline-none focus:border-amber-400"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setForecastDate(new Date().toISOString().slice(0, 10))}
                      className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-[11px] font-extrabold text-slate-950 cursor-pointer"
                    >
                      Today
                    </button>
                  </div>

                  <div className="p-4 overflow-y-auto flex-1 space-y-3 text-[16px]">
                    <div className={`rounded-2xl p-3.5 border ${isLuckyDay ? 'bg-emerald-950/60 border-emerald-400/50' : 'bg-amber-950/40 border-amber-400/40'}`}>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[14px] font-extrabold uppercase tracking-wider text-slate-300">Personal Day #{pDay} • {g.planet}</span>
                        <span className={`text-[14px] font-extrabold px-2 py-0.5 rounded-full ${isLuckyDay ? 'bg-emerald-500 text-slate-950' : 'bg-amber-500/30 text-amber-300'}`}>
                          {isLuckyDay ? '🌟 Favorable Day' : '⚖️ Balanced Day'}
                        </span>
                      </div>
                      <div className="text-[16px] font-extrabold text-amber-300 mt-1">{g.theme}</div>
                      <div className="mt-1.5 text-slate-300"><strong>Lucky Color Today:</strong> <span className="text-white">{g.color}</span></div>
                    </div>

                    <div className="bg-white/5 border border-white/10 rounded-2xl p-3.5 space-y-2.5">
                      <div><span className="text-amber-300 font-bold">💼 Career &amp; Finance:</span> <span className="text-slate-200">{g.career}</span></div>
                      <div className="border-t border-white/10 pt-2"><span className="text-pink-300 font-bold">❤️ Love &amp; Relations:</span> <span className="text-slate-200">{g.love}</span></div>
                      <div className="border-t border-white/10 pt-2"><span className="text-emerald-300 font-bold">🧘 Health &amp; Energy:</span> <span className="text-slate-200">{g.health}</span></div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div className="bg-emerald-950/40 border border-emerald-500/30 rounded-xl p-3">
                        <div className="text-[14px] font-extrabold uppercase text-emerald-400 mb-0.5">✅ Do Today</div>
                        <div className="text-slate-200">{g.doTip}</div>
                      </div>
                      <div className="bg-red-950/40 border border-red-500/30 rounded-xl p-3">
                        <div className="text-[14px] font-extrabold uppercase text-red-400 mb-0.5">⚠️ Avoid Today</div>
                        <div className="text-slate-200">{g.avoidTip}</div>
                      </div>
                    </div>
                  </div>

                  <div className="px-5 py-3 bg-slate-950/70 border-t border-white/10 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setShowDailyForecast(false)}
                      className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs transition cursor-pointer"
                    >
                      Close Forecast
                    </button>
                  </div>
                </div>
              );
            })()}

            {/* RIGHT SIDE-BY-SIDE WINDOW: NAME CORRECTION & SPELLING SUGGESTIONS */}
            {showNameCorrection && d && (() => {
              const CHALDEAN = {
                A: 1, I: 1, J: 1, Q: 1, Y: 1,
                B: 2, K: 2, R: 2,
                C: 3, G: 3, L: 3, S: 3,
                D: 4, M: 4, T: 4,
                E: 5, H: 5, N: 5, X: 5,
                U: 6, V: 6, W: 6,
                O: 7, Z: 7,
                F: 8, P: 8,
              };
              const NUM_FRIENDS = {
                1: [1, 2, 3, 5, 6, 9], 2: [1, 2, 3, 5], 3: [1, 2, 3, 5, 9],
                4: [1, 5, 6, 7], 5: [1, 2, 3, 5, 6], 6: [1, 5, 6, 7],
                7: [1, 3, 4, 5, 6], 8: [3, 5, 6], 9: [1, 2, 3, 5, 9],
              };
              const NUM_ENEMIES = {
                1: [8], 2: [4, 8, 9], 3: [6],
                4: [2, 8, 9], 5: [], 6: [3],
                7: [2, 8], 8: [1, 2, 4, 8, 9], 9: [2, 4],
              };

              const calcChaldean = (str) => {
                const clean = String(str || '').toUpperCase().replace(/[^A-Z]/g, '');
                let total = 0;
                for (const ch of clean) total += CHALDEAN[ch] || 0;
                let reduced = total;
                while (reduced > 9) {
                  reduced = String(reduced).split('').reduce((a, b) => a + Number(b), 0);
                }
                return { total, reduced };
              };

              const mNum = Number(d.mulank) || 1;
              const bNum = Number(d.bhagyank) || 1;
              const origName = numerologyModal.userName || 'User';
              const origCalc = calcChaldean(origName);

              const mFriends = NUM_FRIENDS[mNum] || [1, 3, 5, 6];
              const bFriends = NUM_FRIENDS[bNum] || [1, 3, 5, 6];
              const mEnemies = NUM_ENEMIES[mNum] || [];
              const bEnemies = NUM_ENEMIES[bNum] || [];
              const allEnemies = Array.from(new Set([...mEnemies, ...bEnemies]));

              // Common auspicious target numbers (friendly to both Mulank & Bhagyank, never enemy)
              let targetNums = mFriends.filter((n) => bFriends.includes(n) && !allEnemies.includes(n));
              if (targetNums.length === 0) targetNums = [1, 5, 6].filter((n) => !allEnemies.includes(n));

              const evaluateNum = (num) => {
                if (allEnemies.includes(num)) return { status: 'bad', label: '❌ Correction Recommended (Enemy Vibration)', color: 'text-red-400', bg: 'bg-red-950/60 border-red-500/40' };
                if (targetNums.includes(num)) return { status: 'good', label: '✅ Name is Correct & Harmonious', color: 'text-emerald-400', bg: 'bg-emerald-950/60 border-emerald-500/40' };
                return { status: 'neutral', label: '⚠️ Neutral — Minor Spelling Tuning Helpful', color: 'text-amber-300', bg: 'bg-amber-950/50 border-amber-500/40' };
              };

              const origVerdict = evaluateNum(origCalc.reduced);

              // Generate realistic spelling suggestions by adding 1 gentle letter to first name
              const parts = origName.trim().split(/\s+/);
              const firstName = parts[0] || origName;
              const restName = parts.slice(1).join(' ');
              const candidateLetters = ['a', 'e', 'i', 'h', 'n', 'r', 's', 'y'];
              const suggestions = [];
              const seen = new Set([origName.toLowerCase()]);

              for (const ch of candidateLetters) {
                if (suggestions.length >= 5) break;
                const variants = [
                  `${firstName}${ch}${restName ? ' ' + restName : ''}`,
                  firstName.length > 2 ? `${firstName.slice(0, -1)}${ch}${firstName.slice(-1)}${restName ? ' ' + restName : ''}` : null,
                ].filter(Boolean);
                for (const v of variants) {
                  if (suggestions.length >= 5) break;
                  const key = v.toLowerCase();
                  if (seen.has(key)) continue;
                  const c = calcChaldean(v);
                  if (targetNums.includes(c.reduced)) {
                    seen.add(key);
                    suggestions.push({ name: v, total: c.total, reduced: c.reduced });
                  }
                }
              }

              const liveCalc = calcChaldean(customTestName);
              const liveVerdict = evaluateNum(liveCalc.reduced);

              return (
                <div className="bg-slate-900 border border-amber-400/50 rounded-3xl w-full xl:w-[44%] max-w-xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-white">
                  <div className="px-5 py-4 bg-gradient-to-r from-amber-950 via-slate-900 to-orange-950 border-b border-white/10 flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-extrabold text-amber-300">
                        ✍️ Name Correction — {origName}
                      </h3>
                      <p className="text-xs text-slate-300 mt-0.5">
                        Chaldean Compatibility vs Mulank ({mNum}) &amp; Bhagyank ({bNum})
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowNameCorrection(false)}
                      className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
                      title="Close Name Correction"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="p-4 overflow-y-auto flex-1 space-y-4 text-xs">
                    {/* Current Name Verdict */}
                    <div className={`rounded-2xl p-3.5 border ${origVerdict.bg}`}>
                      <div className="text-[10px] uppercase tracking-wider text-slate-300 font-bold">Current Name Status</div>
                      <div className={`text-sm font-extrabold mt-1 ${origVerdict.color}`}>{origVerdict.label}</div>
                      <div className="mt-2 flex flex-wrap gap-3 text-slate-200">
                        <span><strong>Chaldean Total:</strong> {origCalc.total}</span>
                        <span><strong>Namank:</strong> {origCalc.reduced}</span>
                        <span><strong>Best Target Numbers:</strong> <span className="text-emerald-300 font-bold">{targetNums.join(', ')}</span></span>
                      </div>
                    </div>

                    {/* Auto-Generated Spelling Suggestions */}
                    <div className="bg-white/5 border border-white/10 rounded-2xl p-3.5">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300 mb-2">
                        Recommended Spelling Suggestions
                      </div>
                      {suggestions.length > 0 ? (
                        <div className="space-y-1.5">
                          {suggestions.map((s) => (
                            <div
                              key={s.name}
                              onClick={() => setCustomTestName(s.name)}
                              className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-950/60 hover:bg-amber-500/15 border border-white/10 cursor-pointer transition"
                            >
                              <span className="font-bold text-white text-sm">{s.name}</span>
                              <span className="text-emerald-300 font-bold">
                                Total {s.total} → #{s.reduced} ✓
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-slate-400">Your current spelling is already well-aligned.</div>
                      )}
                    </div>

                    {/* Live Custom Spelling Tester */}
                    <div className="bg-white/5 border border-white/10 rounded-2xl p-3.5 space-y-2">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-teal-300">
                        Live Spelling Tester
                      </div>
                      <input
                        type="text"
                        value={customTestName}
                        onChange={(e) => setCustomTestName(e.target.value)}
                        placeholder="Type any spelling to test..."
                        className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-400"
                      />
                      {customTestName.trim() && (
                        <div className="flex items-center justify-between pt-1">
                          <span className="text-slate-300">
                            Total: <strong className="text-white">{liveCalc.total}</strong> → <strong className="text-amber-300">#{liveCalc.reduced}</strong>
                          </span>
                          <span className={`font-bold ${liveVerdict.color}`}>{liveVerdict.label}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="px-5 py-3 bg-slate-950/70 border-t border-white/10 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setShowNameCorrection(false)}
                      className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition cursor-pointer"
                    >
                      Close Correction
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>
        );
      })()}
    </div>
  );
};

export default LiveStreamStudio;
