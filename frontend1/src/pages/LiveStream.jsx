import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import AgoraRTC from 'agora-rtc-sdk-ng';
import io from 'socket.io-client';
import { authAPI, walletAPI, buildAssetUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Video, Mic, MicOff, VideoOff, PhoneOff, Users, MessageSquare, HelpCircle, Zap, X, AlertCircle, Wallet, Clock as ClockIcon, Gift, UserPlus, Check, Ticket, ChevronLeft, ChevronRight, Lock, Globe } from 'lucide-react';
import { TOPICS_AND_QUESTIONS } from '../utils/chatTopics';
import SessionFeedbackModal from '../components/SessionFeedbackModal';

const APP_ID = '8227aff5e9cd4cf7aae153f81ee178c1'; // Replace with your real Agora App ID
const client = AgoraRTC.createClient({ mode: 'live', codec: 'h264', role: 'audience' });

const VIRTUAL_GIFTS = [
  { id: 'diya', name: 'Diya', emoji: '🪔', amount: 11 },
  { id: 'lotus', name: 'Lotus', emoji: '🌺', amount: 21 },
  { id: 'kalash', name: 'Kalash', emoji: '🏺', amount: 51 },
  { id: 'rudraksha', name: 'Rudraksha', emoji: '📿', amount: 101 },
];

const CASUAL_CHAT_REGEX = /^(hi+|hello+|hey+|hlo+|namaste|namaskar|pranam|pranaam|radhe\s*radhe|jai\s*shree\s*ram|jai\s*mata\s*di|har\s*har\s*mahadev|om|ok+|okay|thanks|thank\s*you|thx|dhanyawad|shukriya|ji|guruji|panditji|good\s*(morning|afternoon|evening|night)|bye|🙏|👋|👍|❤️|\s)+[!.]*$/i;

const isCasualMessage = (text = '') => {
  const trimmed = text.trim();
  if (!trimmed) return true;
  if (CASUAL_CHAT_REGEX.test(trimmed)) return true;
  const wordCount = trimmed.split(/\s+/).length;
  if (wordCount <= 2 && !trimmed.includes('?')) return true;
  return false;
};

const LiveStream = () => {
  const { astrologerId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, isAuthenticated } = useAuth();
  const [astrologer, setAstrologer] = useState(null);
  const [joined, setJoined] = useState(false);
  const [remoteUsers, setRemoteUsers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [socket, setSocket] = useState(null);
  const [showQuickQuestions, setShowQuickQuestions] = useState(false);
  const [activeChatTopic, setActiveChatTopic] = useState('');
  const topicKeys = Object.keys(TOPICS_AND_QUESTIONS);
  const [selectedInlineTopic, setSelectedInlineTopic] = useState(topicKeys[0] || '');
  const [warningInfo, setWarningInfo] = useState(null);
  const [isChatDisabled, setIsChatDisabled] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);

  // Free + Follow + Guru Dakshina & Virtual Gifts State
  const [isFollowing, setIsFollowing] = useState(false);
  const [isFollowLoading, setIsFollowLoading] = useState(false);
  const [questionsAsked, setQuestionsAsked] = useState(0);
  const [paidQuestionCredits, setPaidQuestionCredits] = useState(0);
  const [isSendingGift, setIsSendingGift] = useState(false);
  const [dakshinaPrompt, setDakshinaPrompt] = useState(null); // { reason: 'follow_or_pay' | 'pay_only', pendingText: string }

  // Flat Entry Ticket / Session Pass State (for special themed streams e.g. Eclipse Remedies, New Year Transit, Vastu Q&A)
  const queryPassPrice = Number(searchParams.get('pass') || 0);
  const queryTheme = searchParams.get('theme') || '';
  const entryPassFee = Number(astrologer?.sessionPassPrice) > 0 ? Number(astrologer.sessionPassPrice) : queryPassPrice;
  const sessionTheme = astrologer?.sessionTheme || queryTheme || 'Special Themed Live Session (Eclipse Remedies / Transit / Vastu Q&A)';
  const todayKey = new Date().toISOString().slice(0, 10);
  const passStorageKey = `session_pass_${astrologerId}_${user?._id || user?.id || 'guest'}_${todayKey}`;
  const [hasSessionPass, setHasSessionPass] = useState(() => {
    try {
      return localStorage.getItem(`session_pass_${astrologerId}_${todayKey}`) === '1';
    } catch {
      return false;
    }
  });
  const [showSessionPassModal, setShowSessionPassModal] = useState(false);
  const [isBuyingPass, setIsBuyingPass] = useState(false);
  const [hasAcceptedGuidelines, setHasAcceptedGuidelines] = useState(false);
  const [showGuidelinesModal, setShowGuidelinesModal] = useState(false);
  const [isPrivateMode, setIsPrivateMode] = useState(false);
  const [privateMsgPrice, setPrivateMsgPrice] = useState(15);
  const [isSendingPrivateMsg, setIsSendingPrivateMsg] = useState(false);
  const [showPrivateFeeModal, setShowPrivateFeeModal] = useState(false);
  const [astrologerRequest, setAstrologerRequest] = useState(null); // { astrologerName, actionType: 'follow' | 'dakshina', amount, questionText }
  const PRIVATE_CALL_PLANS = [
    { minutes: 5, fee: 101, label: '5 Minutes' },
    { minutes: 10, fee: 201, label: '10 Minutes' },
    { minutes: 15, fee: 401, label: '15 Minutes' },
  ];
  const PRIVATE_CALL_FEE = 101;
  const [showPrivateCallMenu, setShowPrivateCallMenu] = useState(false);
  const [isExtendingPrivateCall, setIsExtendingPrivateCall] = useState(false);
  const [showContinuePrompt, setShowContinuePrompt] = useState(false);
  const [isExtendingPayment, setIsExtendingPayment] = useState(false);
  const continuePromptShownRef = useRef(false);
  const [selectedPrivatePlan, setSelectedPrivatePlan] = useState(PRIVATE_CALL_PLANS[0]);
  const selectedPrivatePlanRef = useRef(PRIVATE_CALL_PLANS[0]);
  const [privateCallSecondsLeft, setPrivateCallSecondsLeft] = useState(0);
  const [privateCallState, setPrivateCallState] = useState('idle'); // 'idle' | 'requesting' | 'active'
  const [publicInPrivateCall, setPublicInPrivateCall] = useState(false);
  const privateAudioTrackRef = useRef(null);

  // Top 6 Features State: Floating Reactions, Now Answering Banner, Remedy Card, Slow Mode
  const [floatingReactions, setFloatingReactions] = useState([]);
  const [nowAnsweringBanner, setNowAnsweringBanner] = useState(null);
  const [remedyCard, setRemedyCard] = useState(null);
  const [slowModeConfig, setSlowModeConfig] = useState({ enabled: false, seconds: 20 });
  const [slowCooldownLeft, setSlowCooldownLeft] = useState(0);

  // Multi-Astrologer Live Switcher & Swipe State
  const [liveAstrologers, setLiveAstrologers] = useState([]);
  const touchStartRef = useRef({ x: 0, y: 0 });
  const hasSentBirthDetailsRef = useRef(false);

  // Per-Minute Wallet Deduction State
  const [walletBalance, setWalletBalance] = useState(0);
  const [sessionSeconds, setSessionSeconds] = useState(0);
  const [totalDeducted, setTotalDeducted] = useState(0);
  const [insufficientFundsAlert, setInsufficientFundsAlert] = useState(false);
  const deductionIntervalRef = useRef(null);
  const sessionTimerRef = useRef(null);
  const currentBalanceRef = useRef(0);
  const isDeductingRef = useRef(false);

  const messagesEndRef = useRef(null);
  useEffect(() => {
    // Fetch astrologer info
    const fetchAstrologer = async () => {
      try {
        const response = await authAPI.getAstrologers();
        const all = response.data?.astrologers || [];
        setLiveAstrologers(all.filter(a => a.isLive));
        const found = all.find(a => a._id === astrologerId);
        if (found) {
          setAstrologer(found);
          const uid = user?._id || user?.id;
          if (uid && Array.isArray(found.followers)) {
            setIsFollowing(found.followers.some(f => String(f?._id || f) === String(uid)));
          }
        }
      } catch (err) {
        console.error('Failed to fetch astrologer:', err);
      }
    };
    fetchAstrologer();
    const pollLive = setInterval(async () => {
      try {
        const res = await authAPI.getAstrologers();
        const all = res.data?.astrologers || [];
        setLiveAstrologers(all.filter(a => a.isLive));
      } catch { }
    }, 15000);
    return () => clearInterval(pollLive);
  }, [astrologerId]);

  useEffect(() => {
    // Initialize Socket
    const isLocal = typeof window !== 'undefined' && /localhost|127\.0\.0\.1/.test(window.location.hostname);
    const defaultBackend = isLocal ? 'http://localhost:5000' : 'https://astrology-run-backend.onrender.com';
    const socketUrl = import.meta.env.VITE_API_BASE_URL
      ? import.meta.env.VITE_API_BASE_URL.replace(/\/api\/?$/, '')
      : defaultBackend;
    const newSocket = io(socketUrl);
    setSocket(newSocket);

    const emitJoin = () => {
      newSocket.emit('join-stream-chat', astrologerId);
    };

    newSocket.on('connect', emitJoin);
    emitJoin();

    newSocket.on('receive-stream-message', (msg) => {
      setMessages((prev) => [...prev, msg]);
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    });

    newSocket.on('stream-chat-warning', (data) => {
      setWarningInfo(data);
      setTimeout(() => setWarningInfo(null), 8000);
    });

    newSocket.on('stream-chat-disabled', (data) => {
      setIsChatDisabled(true);
      setMessages((prev) => [...prev, {
        senderName: 'System',
        text: 'This chat has been disabled for you due to multiple policy violations.'
      }]);
    });

    newSocket.on('stream-astrologer-request', (reqData) => {
      setAstrologerRequest(reqData);
    });

    newSocket.on('stream-private-status', (st) => {
      if (st?.inPrivateCall && st?.activeUserSocketId !== newSocket.id) {
        setPublicInPrivateCall(true);
      } else {
        setPublicInPrivateCall(false);
      }
    });

    newSocket.on('stream-private-call-declined', () => {
      setPrivateCallState('idle');
      alert('The astrologer is busy right now and could not accept the Private 1-on-1 Call.');
    });

    newSocket.on('stream-reaction', ({ id, emoji }) => {
      const leftPct = 15 + Math.floor(Math.random() * 70);
      setFloatingReactions((prev) => [...prev.slice(-14), { id, emoji, leftPct }]);
      setTimeout(() => {
        setFloatingReactions((prev) => prev.filter((r) => r.id !== id));
      }, 2400);
    });

    newSocket.on('stream-now-answering', (info) => {
      setNowAnsweringBanner(info?.userName ? info : null);
    });

    newSocket.on('stream-remedy-card', (card) => {
      setRemedyCard(card);
    });

    newSocket.on('stream-slow-mode', (cfg) => {
      setSlowModeConfig({ enabled: Boolean(cfg?.enabled), seconds: Number(cfg?.seconds) || 20 });
    });

    newSocket.on('stream-private-msg-price', (data) => {
      setPrivateMsgPrice(Math.max(15, Math.floor(Number(data?.price) || 15)));
    });

    newSocket.on('stream-user-moderated', ({ action }) => {
      if (action === 'mute') {
        setIsChatDisabled(true);
        alert('The astrologer has muted you from sending chat messages in this live stream.');
      } else if (action === 'kick') {
        alert('You have been removed from this live stream by the astrologer.');
        leaveStream();
        navigate('/live-astrologers');
      }
    });

    newSocket.on('stream-private-call-ended', async () => {
      if (privateAudioTrackRef.current) {
        privateAudioTrackRef.current.close();
        privateAudioTrackRef.current = null;
      }
      setPrivateCallState('idle');
      setPublicInPrivateCall(false);
    });

    newSocket.on('stream-private-call-accepted', async ({ privateChannel, fee }) => {
      try {
        const res = await walletAPI.deduct({
          amount: fee || PRIVATE_CALL_FEE,
          description: `Private 1-on-1 Live Breakout Call (₹${fee || PRIVATE_CALL_FEE})`,
          relatedServiceId: astrologerId,
        });
        if (res.data?.success) {
          setWalletBalance(res.data.balance);
          currentBalanceRef.current = res.data.balance;
        }
        await client.leave().catch(() => { });
        const tokenRes = await authAPI.getAgoraToken(privateChannel, 'publisher', 0);
        await client.setClientRole('host');
        await client.join(tokenRes.data.appId, privateChannel, tokenRes.data.token, null);
        const micTrack = await AgoraRTC.createMicrophoneAudioTrack();
        privateAudioTrackRef.current = micTrack;
        await client.publish([micTrack]);
        setPrivateCallState('active');
        setPublicInPrivateCall(false);
      } catch (err) {
        console.error('Failed to join private 1-on-1 channel:', err);
        setPrivateCallState('idle');
        alert('Could not connect to Private 1-on-1 Call: ' + (err.message || err));
      }
    });

    return () => newSocket.close();
  }, [astrologerId]);

  useEffect(() => {
    // Setup Agora Event Listeners
    client.on('user-published', async (user, mediaType) => {
      await client.subscribe(user, mediaType);

      if (mediaType === 'video') {
        setRemoteUsers(prev => [...prev, user]);
      }
      if (mediaType === 'audio') {
        user.audioTrack.play();
      }
    });

    client.on('user-unpublished', (user, mediaType) => {
      if (mediaType === 'video') {
        setRemoteUsers(prev => prev.filter(u => u.uid !== user.uid));
      }
    });

    client.on('user-left', (user) => {
      setRemoteUsers(prev => prev.filter(u => u.uid !== user.uid));
    });

    return () => {
      client.removeAllListeners();
    };
  }, []);

  useEffect(() => {
    // Render remote videos when remoteUsers change
    remoteUsers.forEach(user => {
      if (user.videoTrack) {
        const container = document.getElementById(`video-${user.uid}`);
        if (container) {
          container.innerHTML = '';
          user.videoTrack.play(container);
        }
      }
    });
  }, [remoteUsers]);

  // Fetch user's wallet balance
  useEffect(() => {
    const fetchBalance = async () => {
      if (isAuthenticated) {
        try {
          const res = await walletAPI.getBalance();
          const bal = res.data?.balance || 0;
          setWalletBalance(bal);
          currentBalanceRef.current = bal;
        } catch (err) {
          console.error('Failed to fetch wallet balance:', err);
        }
      }
    };
    fetchBalance();
  }, [isAuthenticated]);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      if (deductionIntervalRef.current) clearInterval(deductionIntervalRef.current);
      if (sessionTimerRef.current) clearInterval(sessionTimerRef.current);
    };
  }, []);

  const perMinuteRate = Number(astrologer?.pricing) > 0 ? Number(astrologer.pricing) : 9;

  const startBilling = () => {
    // Session seconds timer only (per-minute billing disabled for live stream & live chat)
    sessionTimerRef.current = setInterval(() => {
      setSessionSeconds(prev => prev + 1);
    }, 1000);
  };

  const deductMinute = async (rate) => {
    if (isDeductingRef.current) return;
    isDeductingRef.current = true;

    if (currentBalanceRef.current < rate) {
      setInsufficientFundsAlert(true);
      alert(`Your wallet balance is insufficient (₹${currentBalanceRef.current}). Required: ₹${rate}/min. Ending session.`);
      leaveStream();
      isDeductingRef.current = false;
      return;
    }

    try {
      const res = await walletAPI.deduct({
        amount: rate,
        description: `Live consultation with ${astrologer?.name || 'Astrologer'} (₹${rate}/min)`,
        relatedServiceId: astrologerId
      });

      if (res.data?.success) {
        const newBal = res.data.balance;
        setWalletBalance(newBal);
        currentBalanceRef.current = newBal;
        setTotalDeducted(prev => prev + rate);
      }
    } catch (err) {
      console.error('Error during per-minute deduction:', err);
      if (err.response?.status === 400) {
        setInsufficientFundsAlert(true);
        alert(`Insufficient wallet balance. Ending live call.`);
        leaveStream();
      }
    } finally {
      isDeductingRef.current = false;
    }
  };

  const joinStream = async (bypassPassCheck = false, bypassGuidelines = false) => {
    if (!isAuthenticated) {
      alert('Please log in to join this live session.');
      navigate('/login', { state: { from: `/live/${astrologerId}${window.location.search || ''}` } });
      return;
    }

    // Mandatory Community Guidelines Modal (can only close via "Accept & Proceed")
    if (!bypassGuidelines && !hasAcceptedGuidelines) {
      setShowGuidelinesModal(true);
      return;
    }

    // Flat Entry Ticket / Session Pass Gate for Special Themed Streams
    if (!bypassPassCheck && entryPassFee > 0 && !hasSessionPass) {
      const alreadyOwned = (() => {
        try {
          return localStorage.getItem(passStorageKey) === '1' || localStorage.getItem(`session_pass_${astrologerId}_${todayKey}`) === '1';
        } catch {
          return false;
        }
      })();
      if (!alreadyOwned) {
        setShowSessionPassModal(true);
        return;
      }
      setHasSessionPass(true);
    }

    try {
      if (!APP_ID || APP_ID === 'your_agora_app_id') {
        alert('Please configure your Agora App ID in LiveStream.jsx');
        return;
      }

      // For Audience, we join the astrologerId channel
      console.log('Fetching Agora token...');
      const tokenRes = await authAPI.getAgoraToken(astrologerId, 'subscriber', 0);
      const token = tokenRes.data.token;
      const fetchedAppId = tokenRes.data.appId;

      console.log('Joining Agora channel as receive-only audience (user camera/mic strictly disabled)...');
      await client.setClientRole('audience');
      await client.join(fetchedAppId, astrologerId, token, null);
      setJoined(true);

      // Start session timer (no per-minute billing)
      startBilling();
    } catch (err) {
      console.error('Failed to join stream', err);
      alert('Failed to join stream: ' + (err.response?.data?.message || err.message));
    }
  };

  const handlePurchaseSessionPass = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/live/${astrologerId}${window.location.search || ''}` } });
      return;
    }
    if (isBuyingPass) return;

    if (currentBalanceRef.current < entryPassFee) {
      alert(`Insufficient Wallet Balance (₹${currentBalanceRef.current}). You need ₹${entryPassFee} for this Session Pass. Please recharge your wallet.`);
      navigate('/dashboard#wallet');
      return;
    }

    try {
      setIsBuyingPass(true);
      const res = await walletAPI.deduct({
        amount: entryPassFee,
        description: `Session Pass (₹${entryPassFee}) - ${sessionTheme} with ${astrologer?.name || 'Astrologer'}`,
        relatedServiceId: astrologerId
      });

      if (res.data?.success) {
        const newBal = res.data.balance;
        setWalletBalance(newBal);
        currentBalanceRef.current = newBal;
        setHasSessionPass(true);
        try {
          localStorage.setItem(passStorageKey, '1');
          localStorage.setItem(`session_pass_${astrologerId}_${todayKey}`, '1');
        } catch { }
        setShowSessionPassModal(false);

        if (socket) {
          socket.emit('send-stream-message', {
            astrologerId,
            senderName: 'System',
            text: `🎟️ ${user?.name || 'Audience Member'} unlocked the Session Pass (₹${entryPassFee}) for ${sessionTheme}!`,
            isSystemOrGift: true
          });
        }
        await joinStream(true, true);
      }
    } catch (err) {
      console.error('Error purchasing Session Pass:', err);
      alert(err.response?.data?.message || 'Failed to purchase Session Pass. Please check your wallet balance.');
    } finally {
      setIsBuyingPass(false);
    }
  };

  const switchToAstrologer = async (targetId) => {
    if (!targetId || targetId === astrologerId) return;
    if (deductionIntervalRef.current) clearInterval(deductionIntervalRef.current);
    if (sessionTimerRef.current) clearInterval(sessionTimerRef.current);
    try {
      if (joined) {
        await client.leave();
      }
    } catch (err) {
      console.warn('Agora leave warning while switching:', err);
    }
    setJoined(false);
    setRemoteUsers([]);
    setMessages([]);
    setSessionSeconds(0);
    setQuestionsAsked(0);
    navigate(`/live/${targetId}`);
  };

  const currentLiveIndex = liveAstrologers.findIndex(a => a._id === astrologerId);
  const prevLiveAstro = liveAstrologers.length > 1
    ? liveAstrologers[(currentLiveIndex - 1 + liveAstrologers.length) % liveAstrologers.length]
    : null;
  const nextLiveAstro = liveAstrologers.length > 1
    ? liveAstrologers[(currentLiveIndex + 1) % liveAstrologers.length]
    : null;

  const handleTouchStart = (e) => {
    if (!e.touches || !e.touches[0]) return;
    touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const handleTouchEnd = (e) => {
    if (liveAstrologers.length <= 1 || !e.changedTouches || !e.changedTouches[0]) return;
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    const threshold = 60;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > threshold) {
      if (dx < 0 && nextLiveAstro) switchToAstrologer(nextLiveAstro._id);
      else if (dx > 0 && prevLiveAstro) switchToAstrologer(prevLiveAstro._id);
    } else if (Math.abs(dy) > threshold) {
      if (dy < 0 && nextLiveAstro) switchToAstrologer(nextLiveAstro._id);
      else if (dy > 0 && prevLiveAstro) switchToAstrologer(prevLiveAstro._id);
    }
  };

  const leaveStream = async () => {
    if (deductionIntervalRef.current) clearInterval(deductionIntervalRef.current);
    if (sessionTimerRef.current) clearInterval(sessionTimerRef.current);

    try {
      await client.leave();
      setJoined(false);
      setShowFeedbackModal(true);
    } catch (err) {
      console.error('Failed to leave stream', err);
      setShowFeedbackModal(true);
    }
  };

  const speakPrivateReply = (text) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const hasHindi = /[\u0900-\u097F]/.test(text);
    utter.lang = hasHindi ? 'hi-IN' : 'en-IN';
    utter.rate = 0.98;
    window.speechSynthesis.speak(utter);
  };

  const handleOpenPrivateCallMenu = () => {
    if (!isAuthenticated) {
      alert('Please log in to request a Private 1-on-1 Call.');
      navigate('/login', { state: { from: `/live/${astrologerId}` } });
      return;
    }
    if (!socket || privateCallState !== 'idle') return;
    setShowPrivateCallMenu(true);
  };

  const handleRequestPrivateCall = (plan = selectedPrivatePlan) => {
    if (!isAuthenticated) {
      alert('Please log in to request a Private 1-on-1 Call.');
      navigate('/login', { state: { from: `/live/${astrologerId}` } });
      return;
    }
    if (currentBalanceRef.current < plan.fee) {
      alert(`Insufficient Wallet Balance (₹${currentBalanceRef.current}). You need ₹${plan.fee} for a ${plan.label} Private 1-on-1 Call.`);
      navigate('/dashboard#wallet');
      return;
    }
    if (!socket || privateCallState !== 'idle') return;
    selectedPrivatePlanRef.current = plan;
    setSelectedPrivatePlan(plan);
    setShowPrivateCallMenu(false);
    setPrivateCallState('requesting');
    socket.emit('stream-private-call-request', {
      astrologerId,
      userName: user?.name || 'Audience Member',
      fee: plan.fee,
      durationMinutes: plan.minutes,
      birthDetails: getUserBirthDetails(),
    });
  };

  const handleExtendPrivateCall = async (plan = selectedPrivatePlan) => {
    if (isExtendingPayment) return;
    if (currentBalanceRef.current < plan.fee) {
      alert(`Insufficient Wallet Balance (₹${currentBalanceRef.current}). You need ₹${plan.fee} to extend for ${plan.label}.`);
      return;
    }
    setIsExtendingPayment(true);
    try {
      const res = await walletAPI.deduct({
        amount: plan.fee,
        description: `Extend Private 1-on-1 Call (${plan.label} - ₹${plan.fee})`,
      });
      if (!res.data?.success) {
        alert(res.data?.message || 'Unable to deduct extension fee. Please try again.');
        return;
      }
      setWalletBalance(res.data.balance);
      currentBalanceRef.current = res.data.balance;
      setPrivateCallSecondsLeft((prev) => prev + plan.minutes * 60);
      continuePromptShownRef.current = false;
      setShowPrivateCallMenu(false);
      setIsExtendingPrivateCall(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to process extension fee.');
    } finally {
      setIsExtendingPayment(false);
    }
  };

  const handleEndPrivateCall = async (autoEnded = false) => {
    if (privateAudioTrackRef.current) {
      privateAudioTrackRef.current.close();
      privateAudioTrackRef.current = null;
    }
    await client.leave().catch(() => { });
    setPrivateCallState('idle');
    setPrivateCallSecondsLeft(0);
    setShowContinuePrompt(false);
    setShowPrivateCallMenu(false);
    setIsExtendingPrivateCall(false);
    continuePromptShownRef.current = false;
    setIsPrivateMode(false);
    if (socket) {
      socket.emit('stream-private-call-end', { astrologerId });
    }
    await joinStream(true, true);
    if (autoEnded) {
      alert('Your Private 1-on-1 Call time has ended. You have been redirected back to the Public Live Chat.');
    }
  };

  // Auto-disconnect countdown timer for active Private 1-on-1 Call (with 1-minute continue prompt)
  useEffect(() => {
    if (privateCallState !== 'active') {
      setPrivateCallSecondsLeft(0);
      setShowContinuePrompt(false);
      continuePromptShownRef.current = false;
      return;
    }
    const totalSecs = (selectedPrivatePlanRef.current?.minutes || 5) * 60;
    setPrivateCallSecondsLeft(totalSecs);
    continuePromptShownRef.current = false;
    const interval = setInterval(() => {
      setPrivateCallSecondsLeft((prev) => {
        const next = prev - 1;
        if (next === 60 && !continuePromptShownRef.current) {
          continuePromptShownRef.current = true;
          setShowContinuePrompt(true);
        }
        if (next <= 0) {
          clearInterval(interval);
          handleEndPrivateCall(true);
          return 0;
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [privateCallState]);

  const handleFollowAstrologer = async (autoSendPending = false) => {
    if (!isAuthenticated) {
      alert('Please log in to follow this astrologer.');
      navigate('/login', { state: { from: `/live/${astrologerId}` } });
      return;
    }
    try {
      setIsFollowLoading(true);
      await authAPI.followAstrologer(astrologerId);
      setIsFollowing(true);
      if (autoSendPending && dakshinaPrompt?.pendingText) {
        const txt = dakshinaPrompt.pendingText;
        setDakshinaPrompt(null);
        emitChatText(txt, true);
      }
    } catch (err) {
      console.error('Failed to follow astrologer:', err);
      alert(err.response?.data?.message || 'Could not follow astrologer. Please try again.');
    } finally {
      setIsFollowLoading(false);
    }
  };

  const handleSendGift = async (gift, pendingQuestionText = null) => {
    if (!isAuthenticated) {
      alert('Please log in to offer Guru Dakshina / Virtual Gifts.');
      navigate('/login', { state: { from: `/live/${astrologerId}` } });
      return;
    }
    if (isSendingGift) return;

    if (currentBalanceRef.current < gift.amount) {
      alert(`Insufficient Wallet Balance (₹${currentBalanceRef.current}). You need ₹${gift.amount} to offer ${gift.emoji} ${gift.name}. Please recharge your wallet.`);
      navigate('/dashboard#wallet');
      return;
    }

    try {
      setIsSendingGift(true);
      const res = await walletAPI.deduct({
        amount: gift.amount,
        description: `Live Guru Dakshina (${gift.name} ₹${gift.amount}) to ${astrologer?.name || 'Astrologer'}`,
        relatedServiceId: astrologerId
      });

      if (res.data?.success) {
        const newBal = res.data.balance;
        setWalletBalance(newBal);
        currentBalanceRef.current = newBal;

        // Broadcast celebratory Dakshina offering in Live Chat
        if (socket) {
          socket.emit('send-stream-message', {
            astrologerId,
            senderName: user?.name || 'Audience Member',
            text: `🎁 Offered ${gift.emoji} ${gift.name} Guru Dakshina (₹${gift.amount}) to ${astrologer?.name || 'Astrologer'}!`,
            isSystemOrGift: true
          });
        }

        if (pendingQuestionText) {
          setDakshinaPrompt(null);
          emitChatText(`⭐ [Dakshina Question] ${pendingQuestionText}`, true);
        } else {
          // Bonus: sending a virtual gift unlocks +1 extra question credit
          setPaidQuestionCredits(prev => prev + 1);
        }
      }
    } catch (err) {
      console.error('Error sending Dakshina gift:', err);
      alert(err.response?.data?.message || 'Failed to send Dakshina. Please check your wallet balance.');
    } finally {
      setIsSendingGift(false);
    }
  };

  const getUserBirthDetails = () => {
    let saved = {};
    try {
      const raw = localStorage.getItem('kundaliBirthData') || localStorage.getItem('birthData') || localStorage.getItem('user');
      if (raw) saved = JSON.parse(raw);
    } catch { }
    const dob = user?.dateOfBirth || user?.dob || saved?.dateOfBirth || saved?.dob || '';
    const tob = user?.timeOfBirth || user?.tob || saved?.timeOfBirth || saved?.tob || '';
    const pob = user?.placeOfBirth || user?.pob || saved?.placeOfBirth || saved?.pob || '';
    if (!dob && !tob && !pob) return null;
    return {
      dob: dob ? String(dob).slice(0, 10) : 'Not provided',
      tob: tob || 'Not provided',
      pob: pob || 'Not provided',
    };
  };

  const emitChatText = (text, countAsQuestion = false) => {
    if (!socket) return;
    const birthDetails = getUserBirthDetails();
    socket.emit('send-stream-message', {
      astrologerId,
      senderName: user?.name || 'Audience Member',
      text,
      isPrivate: isPrivateMode,
      ...(birthDetails ? { birthDetails } : {}),
    });
    if (countAsQuestion) {
      setQuestionsAsked(prev => prev + 1);
    }
    setNewMessage('');
  };

  const handleSendMessage = async () => {
    const trimmed = newMessage.trim();
    if (!trimmed || !socket || isChatDisabled || isSendingPrivateMsg) return;

    if (slowModeConfig.enabled && slowCooldownLeft > 0) {
      alert(`Slow Mode is ON. Please wait ${slowCooldownLeft}s before sending another message.`);
      return;
    }

    // Charge per-message fee (min ₹15, or higher if set by astrologer) for Private messages
    if (isPrivateMode) {
      if (!isAuthenticated) {
        alert('Please login to send a private message to the astrologer.');
        return;
      }
      const fee = Math.max(15, Number(privateMsgPrice) || 15);
      if (currentBalanceRef.current < fee) {
        alert(`Insufficient wallet balance (₹${currentBalanceRef.current}). Private message costs ₹${fee}/msg. Please recharge your wallet.`);
        return;
      }
      setIsSendingPrivateMsg(true);
      try {
        const res = await walletAPI.deduct({
          amount: fee,
          description: `Private Live Chat Message to ${astrologer?.name || 'Astrologer'} (₹${fee})`,
        });
        if (!res.data?.success) {
          alert(res.data?.message || 'Unable to deduct private message fee. Please try again.');
          return;
        }
        setWalletBalance(res.data.balance);
        currentBalanceRef.current = res.data.balance;
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to process private message fee.');
        return;
      } finally {
        setIsSendingPrivateMsg(false);
      }
    }

    // Users can send casual chat & questions freely; the astrologer decides when to click "Ask to Follow" or "Request Dakshina"
    const isCasual = isCasualMessage(trimmed);
    if (!isCasual && paidQuestionCredits > 0) {
      setPaidQuestionCredits(prev => prev - 1);
      emitChatText(`⭐ [Dakshina Question] ${trimmed}`, true);
    } else {
      emitChatText(trimmed, !isCasual);
    }

    if (slowModeConfig.enabled) {
      let left = slowModeConfig.seconds || 20;
      setSlowCooldownLeft(left);
      const t = setInterval(() => {
        left -= 1;
        setSlowCooldownLeft(left);
        if (left <= 0) clearInterval(t);
      }, 1000);
    }
  };

  const formatSessionTime = (totalSeconds) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (!astrologer) return <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">Loading...</div>;

  const activeTopicQuestions = TOPICS_AND_QUESTIONS[selectedInlineTopic] || [];

  return (
    <div
      className="fixed inset-0 h-[100dvh] w-screen overflow-hidden bg-black flex flex-col select-none"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* FULL-SCREEN VIDEO CANVAS */}
      <div className="absolute inset-0 bg-black flex items-center justify-center overflow-hidden">
        {!joined ? (
          <div className="text-center z-40 px-5 max-w-lg mx-auto relative pointer-events-auto">
            <div className="w-24 h-24 rounded-full bg-slate-800/90 flex items-center justify-center mx-auto mb-5 shadow-xl shadow-red-500/20 border border-white/10">
              <Video className="w-10 h-10 text-amber-400" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Watch {astrologer.name} Live</h2>
            <div className="inline-flex flex-wrap items-center justify-center gap-2 bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 px-4 py-2 rounded-full text-sm font-semibold mb-4">
              <span>
                {entryPassFee > 0
                  ? `🎟️ Session Pass: ₹${entryPassFee} (One-Time)`
                  : 'Free Live Stream • Zero Per-Minute Charge'}
              </span>
              <span>•</span>
              <span>Your Wallet: ₹{walletBalance}</span>
            </div>
            <p className="text-slate-300 mb-3 text-sm leading-relaxed">
              Watching &amp; casual chat are <strong className="text-emerald-400">FREE</strong>. Your <strong className="text-amber-300">1st question is FREE</strong>, follow to unlock your <strong className="text-amber-300">2nd question FREE</strong>, and offer quick Guru Dakshina (🪔 ₹11 – 📿 ₹101) for more questions.
            </p>
            <div className="inline-flex items-center gap-1.5 text-xs text-slate-400 bg-white/5 border border-white/10 px-3 py-1.5 rounded-full mb-7">
              <VideoOff className="w-3.5 h-3.5 text-emerald-400" />
              <span>One-Way Private View — Astrologer cannot see your video</span>
            </div>
            <div>
              <button
                onClick={() => joinStream(false)}
                className="bg-gradient-to-r from-amber-500 to-orange-500 hover:opacity-90 text-slate-950 font-bold text-lg px-8 py-4 rounded-full shadow-lg shadow-amber-500/30 transition transform hover:scale-105 active:scale-95 cursor-pointer"
              >
                {entryPassFee > 0 && !hasSessionPass
                  ? `Unlock Session Pass (₹${entryPassFee}) & Join`
                  : 'Join Live Stream (Free)'}
              </button>
            </div>
          </div>
        ) : remoteUsers.length > 0 ? (
          <div id={`video-${remoteUsers[0].uid}`} className="w-full h-full object-cover" />
        ) : (
          <div className="text-center text-slate-300 z-10 animate-pulse px-4">
            <p className="text-xl font-semibold">Connected to {astrologer.name}...</p>
            <p className="text-sm text-emerald-400 mt-2">
              Waiting for astrologer&apos;s video stream • Your camera &amp; mic are OFF
            </p>
          </div>
        )}
        {/* Floating Live Reactions Overlay */}
        <div className="pointer-events-none absolute inset-0 z-25 overflow-hidden">
          {floatingReactions.map((r) => (
            <div
              key={r.id}
              style={{ left: `${r.leftPct}%` }}
              className="absolute bottom-28 text-3xl animate-bounce opacity-95 drop-shadow-lg transition-all duration-1000"
            >
              {r.emoji}
            </div>
          ))}
        </div>

        {/* Live "Now Answering: <User>" Banner */}
        {joined && nowAnsweringBanner?.userName && (
          <div className="absolute top-16 left-1/2 -translate-x-1/2 z-30 bg-black/75 backdrop-blur-md border border-amber-400/50 text-white px-4 py-1.5 rounded-full shadow-lg text-xs flex items-center gap-2 max-w-[90%]">
            <span className="text-amber-400 font-extrabold shrink-0">🎙️ Now Answering:</span>
            <span className="font-bold text-emerald-300 shrink-0">{nowAnsweringBanner.userName}</span>
            {nowAnsweringBanner.questionText && (
              <span className="text-slate-300 truncate">— &ldquo;{nowAnsweringBanner.questionText}&rdquo;</span>
            )}
          </div>
        )}

        {/* Public Notice Overlay when Astrologer is in a Private 1-on-1 Talk with another user */}
        {joined && publicInPrivateCall && privateCallState !== 'active' && (
          <div className="absolute inset-0 z-25 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center text-center px-6">
            <div className="w-16 h-16 rounded-full bg-purple-600/25 border border-purple-400/50 flex items-center justify-center mb-4">
              <Lock className="w-8 h-8 text-purple-300 animate-pulse" />
            </div>
            <h3 className="text-xl font-extrabold text-white mb-2">
              Astrologer is in a Private 1-on-1 Talk
            </h3>
            <p className="text-sm text-slate-300 max-w-md">
              {astrologer.name} is currently consulting a client privately. The public live stream will resume automatically in a moment.
            </p>
          </div>
        )}

        {/* Active Private 1-on-1 Call Banner for the participating user */}
        {privateCallState === 'active' && (
          <div className="absolute top-16 left-1/2 -translate-x-1/2 z-40 bg-purple-700/95 border border-purple-300 text-white px-4 py-2 rounded-full shadow-2xl flex items-center gap-3 text-xs font-bold">
            <span className="flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-amber-300" /> Private 1-on-1 Audio Active
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-black/40 border border-amber-400/50 text-amber-300 font-mono font-extrabold">
              ⏱ {formatSessionTime(privateCallSecondsLeft)}
            </span>
            <button
              type="button"
              onClick={() => handleEndPrivateCall(false)}
              className="px-3 py-1 rounded-full bg-red-600 hover:bg-red-500 text-white font-extrabold cursor-pointer"
            >
              End Private Call
            </button>
          </div>
        )}

        {/* Subtle bottom gradient for readable floating chat */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-72 bg-gradient-to-t from-black/85 via-black/35 to-transparent z-10" />
      </div>

      {/* TOP FLOATING OVERLAY BAR */}
      <div className="relative z-30 flex items-center justify-between gap-2 px-3 sm:px-5 pt-3 sm:pt-4">
        <div className="flex items-center gap-2.5 min-w-0">
          {/* Close / Leave Stream X button */}
          <button
            onClick={leaveStream}
            title="Leave Stream"
            className="w-9 h-9 rounded-full bg-black/45 hover:bg-black/70 backdrop-blur-md text-white flex items-center justify-center border border-white/15 shrink-0 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Astrologer Pill (Avatar + Name + Specialty + LIVE) */}
          <div className="flex items-center gap-2.5 bg-black/50 backdrop-blur-md border border-white/15 rounded-full pl-1.5 pr-3 py-1 min-w-0">
            <img
              src={buildAssetUrl(astrologer.profilePicture || astrologer.image || astrologer.photo)}
              alt={astrologer.name}
              onError={(e) => { e.target.src = '/images/AstroIcon.jpg'; }}
              className="w-9 h-9 rounded-full object-cover border-2 border-red-500 shrink-0"
            />
            <div className="min-w-0">
              <div className="text-sm font-bold text-white truncate leading-tight">{astrologer.name}</div>
              <div className="text-[11px] text-slate-300 truncate leading-tight">
                {astrologer.specialization?.[0] || 'Vedic Astrology'}
              </div>
            </div>
            <span className="bg-red-600 text-white text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full animate-pulse shrink-0">
              LIVE
            </span>
          </div>
        </div>

        {/* Right Top Pills: Wallet + Viewer Count */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:flex items-center gap-1.5 bg-black/50 backdrop-blur-md border border-white/15 rounded-full px-3 py-1.5 text-xs text-emerald-300 font-semibold">
            <Wallet className="w-3.5 h-3.5" />
            <span>₹{walletBalance}</span>
          </div>
          {joined && (
            <div className="flex items-center gap-1.5 bg-black/50 backdrop-blur-md border border-white/15 rounded-full px-3 py-1.5 text-xs text-white font-bold">
              <Users className="w-3.5 h-3.5" />
              <span>{remoteUsers.length + 1}</span>
            </div>
          )}
        </div>
      </div>

      {/* MULTI-ASTROLOGER LIVE SWITCHER STRIP (when >1 astrologer is live) */}
      {liveAstrologers.length > 1 && (
        <div className="relative z-30 flex justify-center px-3 mt-2">
          <div className="flex items-center gap-2 bg-black/55 backdrop-blur-md border border-white/15 rounded-full px-3 py-1 max-w-[92%] overflow-x-auto">
            <span className="text-[10px] font-bold text-red-400 uppercase tracking-wider shrink-0">
              {liveAstrologers.length} Live
            </span>
            {liveAstrologers.map((la) => {
              const isCurrent = la._id === astrologerId;
              return (
                <button
                  key={la._id}
                  type="button"
                  onClick={() => switchToAstrologer(la._id)}
                  title={`Switch to ${la.name}`}
                  className={`flex items-center gap-1.5 pr-2.5 pl-1 py-0.5 rounded-full border transition shrink-0 cursor-pointer ${isCurrent
                    ? 'bg-red-600/35 border-red-400 text-white'
                    : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/15'
                    }`}
                >
                  <img
                    src={buildAssetUrl(la.profilePicture || la.image || la.photo)}
                    alt={la.name}
                    onError={(e) => { e.target.src = '/images/AstroIcon.jpg'; }}
                    className="w-5 h-5 rounded-full object-cover border border-red-400"
                  />
                  <span className="text-[11px] font-semibold max-w-[85px] truncate">{la.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* FLOATING PREV / NEXT LIVE ARROWS */}
      {liveAstrologers.length > 1 && prevLiveAstro && (
        <button
          type="button"
          onClick={() => switchToAstrologer(prevLiveAstro._id)}
          title={`Previous Live: ${prevLiveAstro.name}`}
          className="absolute left-3 top-1/2 -translate-y-1/2 z-30 bg-black/50 hover:bg-black/80 text-white border border-white/15 rounded-full p-2.5 backdrop-blur-md transition cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
      )}
      {liveAstrologers.length > 1 && nextLiveAstro && (
        <button
          type="button"
          onClick={() => switchToAstrologer(nextLiveAstro._id)}
          title={`Next Live: ${nextLiveAstro.name}`}
          className="absolute right-3 top-1/2 -translate-y-1/2 z-30 bg-black/50 hover:bg-black/80 text-white border border-white/15 rounded-full p-2.5 backdrop-blur-md transition cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      )}

      {/* BOTTOM FLOATING OVERLAY: Messages (Left) + Follow & Guru Dakshina (Right) + Input (Bottom) */}
      {joined && (
        <div className="relative z-30 mt-auto w-full px-3 sm:px-6 pb-5 sm:pb-6 flex flex-col gap-2.5">
          {/* Middle Row: Sent & Received Messages (Left) + Follow & Guru Dakshina (Right) */}
          <div className="flex items-end justify-between gap-3 w-full">
            {/* LEFT SIDE: Floating Chat Messages (Sent & Received) */}
            <div className="flex-1 max-w-[68%] sm:max-w-md max-h-[38vh] overflow-y-auto flex flex-col items-start space-y-2 pr-1">
              {messages.map((msg, idx) => {
                const isGiftMsg = msg.text?.includes('Guru Dakshina (₹');
                const isPriorityQ = msg.text?.startsWith('⭐ [Dakshina Question]');
                const isPriv = Boolean(msg.isPrivate);
                return (
                  <div
                    key={idx}
                    className={`inline-block max-w-full rounded-2xl px-3.5 py-1.5 text-sm backdrop-blur-md border shadow-sm ${isGiftMsg
                      ? 'bg-amber-500/85 border-amber-300 text-slate-950 font-bold'
                      : isPriv
                        ? 'bg-purple-950/85 border-purple-400/70 text-purple-100'
                        : isPriorityQ
                          ? 'bg-amber-950/75 border-amber-400/70 text-amber-100'
                          : 'bg-black/50 border-white/10 text-white'
                      }`}
                  >
                    {isPriv && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider bg-purple-500/40 text-purple-200 px-1.5 py-0.5 rounded mr-1.5">
                        <Lock className="w-2.5 h-2.5" /> Private
                      </span>
                    )}
                    <span className={`font-bold ${isGiftMsg ? 'text-slate-950' : isPriv ? 'text-purple-300' : 'text-amber-400'}`}>
                      {msg.senderName}:{' '}
                    </span>
                    <span className="break-words">{msg.text}</span>
                    {msg.audioData ? (
                      <audio controls src={msg.audioData} className="mt-1.5 h-8 w-56 max-w-full block" />
                    ) : isPriv ? (
                      <button
                        type="button"
                        onClick={() => speakPrivateReply(msg.text)}
                        className="ml-2 inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-purple-500/40 hover:bg-purple-500/60 text-[10px] font-bold text-purple-100 cursor-pointer"
                        title="Listen privately on your device"
                      >
                        🔊 Listen
                      </button>
                    ) : null}
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* RIGHT SIDE: Follow + Guru Dakshina Offerings */}
            <div className="flex flex-col items-end gap-2 shrink-0">
              <div className="bg-black/55 backdrop-blur-md text-emerald-300 text-[10px] font-semibold px-2.5 py-1 rounded-full flex items-center gap-1 border border-emerald-500/30">
                <VideoOff className="w-3 h-3" />
                <span>Private View</span>
              </div>

              {/* Floating Live Reactions Tap Bar */}
              <div className="flex items-center gap-1.5 bg-black/55 backdrop-blur-md border border-white/15 rounded-full px-2.5 py-1 shadow-lg">
                {['🙏', '❤️', '✨', '🔥'].map((emo) => (
                  <button
                    key={emo}
                    type="button"
                    onClick={() => socket && socket.emit('stream-reaction', { astrologerId, emoji: emo })}
                    className="text-base hover:scale-125 active:scale-95 transition cursor-pointer"
                    title="Send live reaction"
                  >
                    {emo}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleOpenPrivateCallMenu}
                disabled={privateCallState !== 'idle' || publicInPrivateCall}
                className={`px-3.5 py-2 rounded-full font-bold text-xs shadow-lg flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50 ${privateCallState === 'active'
                  ? 'bg-purple-600 text-white'
                  : 'bg-purple-600/90 hover:bg-purple-500 text-white border border-purple-300/50'
                  }`}
                title="Request a Private 1-on-1 Audio Consultation (only you & astrologer can hear)"
              >
                <Lock className="w-3.5 h-3.5" />
                {privateCallState === 'requesting'
                  ? 'Waiting for Astrologer...'
                  : privateCallState === 'active'
                    ? 'In Private 1-on-1'
                    : `Private 1-on-1 (₹${PRIVATE_CALL_FEE})`}
              </button>

              <button
                type="button"
                onClick={() => !isFollowing && handleFollowAstrologer(false)}
                disabled={isFollowing || isFollowLoading}
                className={`px-4 py-2 rounded-full font-bold text-xs shadow-lg flex items-center gap-1.5 transition cursor-pointer ${isFollowing
                  ? 'bg-emerald-600/90 text-white cursor-default'
                  : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                  }`}
                title="Follow to unlock your 2nd question FREE"
              >
                {isFollowing ? (
                  <><Check className="w-4 h-4" /> Following</>
                ) : (
                  <><UserPlus className="w-4 h-4" /> + Follow</>
                )}
              </button>

              {/* Right-Side Guru Dakshina / Virtual Gifts Panel */}
              <div className="bg-black/55 backdrop-blur-md border border-amber-400/35 rounded-2xl p-2 flex flex-col items-end gap-1.5 shadow-xl">
                <div className="text-[20px] font-extrabold text-amber-300 uppercase tracking-wider flex items-center gap-1 px-1">
                  <Gift className="w-3 h-3 text-amber-400" /> Guru Dakshina
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {VIRTUAL_GIFTS.map((gift) => (
                    <button
                      key={gift.id}
                      type="button"
                      disabled={isSendingGift}
                      onClick={() => handleSendGift(gift)}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/45 text-amber-100 text-[18px] font-bold transition active:scale-95 cursor-pointer disabled:opacity-50"
                      title={`Offer ${gift.name} Dakshina (₹${gift.amount})`}
                    >
                      <span>{gift.emoji}</span>
                      <span>₹{gift.amount}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Warning / Blocked Notices */}
          {warningInfo && (
            <div className="bg-amber-950/85 border border-amber-500/50 rounded-2xl p-3 flex items-start gap-2 text-amber-200 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
              <span>Warning ({warningInfo.count}/{warningInfo.max}): Please keep chat respectful.</span>
            </div>
          )}
          {isChatDisabled && (
            <div className="bg-red-950/85 border border-red-500/50 rounded-2xl p-3 flex items-start gap-2 text-red-200 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
              <span>You have been blocked from chatting due to policy violations.</span>
            </div>
          )}

          {/* Centered Topics & Related Questions from chatTopics.js */}
          <div className="w-full max-w-2xl mx-auto flex flex-col gap-1.5">
            {/* Row 1: Topics */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
              {topicKeys.map((topic) => {
                const isSelected = topic === selectedInlineTopic;
                return (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => setSelectedInlineTopic(topic)}
                    className={`shrink-0 px-3 py-1 rounded-full text-[11px] font-bold backdrop-blur-md border transition cursor-pointer ${isSelected
                      ? 'bg-amber-500 text-slate-950 border-amber-300 shadow-md'
                      : 'bg-black/55 text-slate-200 border-white/15 hover:bg-white/15'
                      }`}
                  >
                    {topic}
                  </button>
                );
              })}
            </div>

            {/* Row 2: Related Questions for Selected Topic */}
            <div className="flex items-center gap-2 overflow-x-auto pb-0.5 no-scrollbar">
              {activeTopicQuestions.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={!astrologer?.isLive || isChatDisabled}
                  onClick={() => setNewMessage(q)}
                  className="shrink-0 px-3.5 py-1.5 rounded-full bg-amber-500/90 hover:bg-amber-400 text-slate-950 text-xs font-bold shadow-md transition active:scale-95 cursor-pointer disabled:opacity-50"
                >
                  ✨ {q}
                </button>
              ))}
            </div>
          </div>

          {/* Bottom Translucent Chat Input + Circular Gold Send Button (Centered) */}
          <div className="w-full max-w-xl mx-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowQuickQuestions(prev => !prev)}
              disabled={!astrologer?.isLive || isChatDisabled}
              className="w-10 h-10 rounded-full bg-black/50 hover:bg-black/70 border border-white/15 text-amber-400 flex items-center justify-center backdrop-blur-md shrink-0 transition cursor-pointer disabled:opacity-40"
              title="More Quick Questions"
            >
              <HelpCircle className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => {
                if (isPrivateMode) {
                  setIsPrivateMode(false);
                } else {
                  setShowPrivateFeeModal(true);
                }
              }}
              disabled={!astrologer?.isLive || isChatDisabled}
              className={`h-10 px-3 rounded-full border text-xs font-bold flex items-center gap-1 backdrop-blur-md shrink-0 transition cursor-pointer disabled:opacity-40 ${isPrivateMode
                ? 'bg-purple-600/90 border-purple-300 text-white shadow-md'
                : 'bg-black/50 border-white/15 text-slate-200 hover:bg-black/70'
                }`}
              title={isPrivateMode ? `Private Question ON — ₹${privateMsgPrice}/msg (Only the astrologer sees your message & reply)` : `Switch to Private Question (₹${privateMsgPrice}/msg, only visible to astrologer)`}
            >
              {isPrivateMode ? <><Lock className="w-3.5 h-3.5" /> Private ₹{privateMsgPrice}</> : <><Globe className="w-3.5 h-3.5" /> Public</>}
            </button>
            <input
              type="text"
              value={newMessage}
              disabled={!astrologer?.isLive || isChatDisabled}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && astrologer?.isLive && !isChatDisabled && handleSendMessage()}
              placeholder={
                isChatDisabled
                  ? 'Chat disabled due to policy violations.'
                  : isPrivateMode
                    ? 'Ask a private question (only astrologer sees this)...'
                    : 'Ask your question or type a message...'
              }
              className="flex-1 bg-white/15 backdrop-blur-md border border-white/20 rounded-full px-4 py-2.5 text-white text-sm focus:outline-none focus:border-amber-400 placeholder-slate-200/80 disabled:opacity-50"
            />
            <button
              type="button"
              onClick={handleSendMessage}
              disabled={!astrologer?.isLive || isChatDisabled}
              className="w-11 h-11 rounded-full bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 shadow-lg transition active:scale-95 cursor-pointer disabled:opacity-40"
            >
              <svg className="w-5 h-5 transform rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </div>
        </div>
      )}
      {/* 1-Minute Remaining Continue Prompt Popup */}
      {showContinuePrompt && privateCallState === 'active' && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-amber-400/60 rounded-2xl w-full max-w-sm p-6 text-white shadow-2xl space-y-4 text-center">
            <div className="text-3xl">⏱️</div>
            <h3 className="text-lg font-extrabold text-amber-300">
              1 Minute Remaining!
            </h3>
            <p className="text-sm text-slate-200">
              Your Private 1-on-1 Call will end in <strong className="text-amber-300">{formatSessionTime(privateCallSecondsLeft)}</strong>. Do you want to continue?
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowContinuePrompt(false)}
                className="px-5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 text-xs font-bold uppercase cursor-pointer transition"
              >
                No
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowContinuePrompt(false);
                  setIsExtendingPrivateCall(true);
                  setShowPrivateCallMenu(true);
                }}
                className="px-6 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white text-xs font-extrabold uppercase tracking-wider shadow-md cursor-pointer transition"
              >
                Yes, Continue
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Private 1-on-1 Call Price Menu Popup */}
      {showPrivateCallMenu && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => {
            setShowPrivateCallMenu(false);
            setIsExtendingPrivateCall(false);
          }}
        >
          <div
            className="bg-slate-900 border border-purple-400/50 rounded-2xl w-full max-w-md p-6 text-white shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-extrabold text-amber-300 flex items-center gap-2">
                <Lock className="w-4 h-4 text-purple-300" />
                {isExtendingPrivateCall ? 'Extend Private 1-on-1 Call' : 'Private 1-on-1 Call Plans'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowPrivateCallMenu(false);
                  setIsExtendingPrivateCall(false);
                }}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-300">
              {isExtendingPrivateCall
                ? `Select additional time to extend your Private 1-on-1 Call with ${astrologer?.name || 'the astrologer'}.`
                : `Choose a duration for your private 1-on-1 call with ${astrologer?.name || 'the astrologer'}. When time ends, the call automatically disconnects and returns you to Public Chat.`}
            </p>

            <div className="grid grid-cols-3 gap-2.5">
              {PRIVATE_CALL_PLANS.map((plan) => {
                const isSelected = selectedPrivatePlan.minutes === plan.minutes;
                return (
                  <button
                    key={plan.minutes}
                    type="button"
                    onClick={() => setSelectedPrivatePlan(plan)}
                    className={`p-3 rounded-xl border text-center transition cursor-pointer ${
                      isSelected
                        ? 'bg-purple-600/35 border-amber-400 shadow-lg scale-[1.02]'
                        : 'bg-white/5 border-white/15 hover:bg-white/10'
                    }`}
                  >
                    <div className="text-xs font-bold text-slate-200">{plan.label}</div>
                    <div className="text-xl font-black text-amber-400 mt-1">₹{plan.fee}</div>
                  </button>
                );
              })}
            </div>

            <div className="text-xs text-center text-slate-300 bg-white/5 border border-white/10 rounded-lg py-2">
              Wallet Balance: <strong className="text-emerald-300">₹{walletBalance}</strong>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setShowPrivateCallMenu(false);
                  setIsExtendingPrivateCall(false);
                }}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 text-xs font-bold cursor-pointer transition"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isExtendingPayment}
                onClick={() =>
                  isExtendingPrivateCall
                    ? handleExtendPrivateCall(selectedPrivatePlan)
                    : handleRequestPrivateCall(selectedPrivatePlan)
                }
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-amber-500 hover:from-purple-500 hover:to-amber-400 text-white text-xs font-extrabold uppercase tracking-wider shadow-md cursor-pointer transition disabled:opacity-50"
              >
                {isExtendingPayment
                  ? 'Processing...'
                  : isExtendingPrivateCall
                  ? `Extend Call (₹${selectedPrivatePlan.fee})`
                  : `Request Call (₹${selectedPrivatePlan.fee})`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Private Message Charges Confirmation Popup */}
      {showPrivateFeeModal && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowPrivateFeeModal(false)}
        >
          <div
            className="bg-slate-900 border border-purple-400/50 rounded-2xl w-full max-w-sm p-6 text-white shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-extrabold text-purple-300 flex items-center gap-2">
                <Lock className="w-4 h-4 text-amber-400" />
                Private Message Charges
              </h3>
              <button
                type="button"
                onClick={() => setShowPrivateFeeModal(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-purple-950/60 border border-purple-400/30 rounded-xl p-4 text-center space-y-1">
              <p className="text-xs text-slate-300 uppercase tracking-wider font-semibold">
                Charge Per Private Message
              </p>
              <p className="text-3xl font-black text-amber-400">
                ₹{privateMsgPrice} <span className="text-sm font-semibold text-slate-300">/ message</span>
              </p>
              <p className="text-[11px] text-slate-300 pt-1">
                Your Wallet Balance: <strong className="text-emerald-300">₹{walletBalance}</strong>
              </p>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed text-center">
              Only <strong className="text-white">{astrologer?.name || 'the astrologer'}</strong> will see your private message and reply. Click <strong>OK</strong> to enable Private mode.
            </p>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowPrivateFeeModal(false)}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 text-xs font-bold cursor-pointer transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowPrivateFeeModal(false);
                  setIsPrivateMode(true);
                }}
                className="px-6 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-amber-500 hover:from-purple-500 hover:to-amber-400 text-white text-xs font-extrabold uppercase tracking-wider shadow-md cursor-pointer transition"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}


      {/* Astrologer Recommended Vedic Remedy / Mantra Card Popup */}
      {remedyCard && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border-2 border-teal-400 relative text-slate-900">
            <button
              type="button"
              onClick={() => setRemedyCard(null)}
              className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="text-center mb-4">
              <div className="text-3xl mb-2">🕉️</div>
              <span className="text-[10px] font-extrabold uppercase tracking-widest bg-teal-100 text-teal-800 px-3 py-1 rounded-full">
                Remedy from {remedyCard.astrologerName}
              </span>
              <h3 className="text-lg font-extrabold text-slate-900 mt-2">{remedyCard.title}</h3>
            </div>
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-sm text-slate-800 leading-relaxed mb-5">
              {remedyCard.remedyText}
            </div>
            <button
              type="button"
              onClick={() => setRemedyCard(null)}
              className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm cursor-pointer"
            >
              Got It, Thank You 🙏
            </button>
          </div>
        </div>
      )}

      {/* Astrologer-Triggered Request Popup (Ask to Follow / Request Guru Dakshina) */}
      {astrologerRequest && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border-2 border-amber-300 relative text-slate-900">
            <button
              type="button"
              onClick={() => setAstrologerRequest(null)}
              className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center mb-5">
              <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto mb-3">
                {astrologerRequest.actionType === 'follow' ? (
                  <UserPlus className="w-7 h-7 text-emerald-600" />
                ) : (
                  <Gift className="w-7 h-7 text-amber-600" />
                )}
              </div>
              <h3 className="text-lg font-extrabold text-slate-900">
                {astrologerRequest.actionType === 'follow'
                  ? `${astrologerRequest.astrologerName} Invited You to Follow`
                  : `Guru Dakshina Request (₹${astrologerRequest.amount})`}
              </h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                {astrologerRequest.actionType === 'follow'
                  ? `Follow ${astrologerRequest.astrologerName} now to receive your answer for FREE!`
                  : `${astrologerRequest.astrologerName} requested ₹${astrologerRequest.amount} Guru Dakshina for a detailed answer to your question. (Your Wallet: ₹${walletBalance})`}
              </p>
            </div>

            {astrologerRequest.actionType === 'follow' ? (
              <button
                type="button"
                disabled={isFollowLoading}
                onClick={async () => {
                  await handleFollowAstrologer(false);
                  if (socket) {
                    socket.emit('send-stream-message', {
                      astrologerId,
                      senderName: 'System',
                      text: `✅ ${user?.name || 'User'} followed ${astrologerRequest.astrologerName}!`,
                      isSystemOrGift: true,
                    });
                  }
                  setAstrologerRequest(null);
                }}
                className="w-full py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition cursor-pointer disabled:opacity-60"
              >
                <UserPlus className="w-4 h-4" />
                {isFollowLoading ? 'Following...' : `Follow ${astrologerRequest.astrologerName} (Free)`}
              </button>
            ) : (
              <button
                type="button"
                disabled={isSendingGift}
                onClick={async () => {
                  const matchedGift =
                    VIRTUAL_GIFTS.find((g) => g.amount === astrologerRequest.amount) || {
                      id: 'custom_dakshina',
                      name: 'Guru Dakshina',
                      emoji: '🙏',
                      amount: astrologerRequest.amount,
                    };
                  await handleSendGift(matchedGift);
                  setAstrologerRequest(null);
                }}
                className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:opacity-95 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg transition cursor-pointer disabled:opacity-60"
              >
                <Gift className="w-4 h-4" />
                {isSendingGift ? 'Processing...' : `Pay ₹${astrologerRequest.amount} Guru Dakshina`}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Mandatory Community Guidelines Modal (closes ONLY via Accept & Proceed) */}
      {showGuidelinesModal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border-2 border-red-200 text-slate-900">
            <div className="text-center mb-5">
              <div className="w-14 h-14 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-3">
                <AlertCircle className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-extrabold text-slate-900">Community Guidelines</h3>
              <p className="text-[18pxs] text-black mt-3 leading-relaxed">
                Zero tolerance for abuse. Using offensive, vulgar, or disrespectful language toward an astrologer will immediately end your session and permanently block your account.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setHasAcceptedGuidelines(true);
                setShowGuidelinesModal(false);
                joinStream(false, true);
              }}
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-red-600 to-amber-600 hover:opacity-95 text-white font-bold text-[20px] shadow-lg transition cursor-pointer"
            >
              Accept &amp; Proceed
            </button>
          </div>
        </div>
      )}

      {/* Flat Entry Ticket / Session Pass Modal */}
      {showSessionPassModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-amber-300 relative text-slate-900">
            <button
              onClick={() => setShowSessionPassModal(false)}
              className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center mb-5">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center mx-auto mb-3 shadow-lg">
                <Ticket className="w-7 h-7" />
              </div>
              <span className="inline-block text-[10px] font-extrabold uppercase tracking-widest bg-amber-100 text-amber-800 px-3 py-1 rounded-full mb-2">
                Special Themed Live Session
              </span>
              <h3 className="text-xl font-bold text-slate-900">{sessionTheme}</h3>
              <p className="text-xs text-slate-500 mt-1">
                One-time flat entry pass for full access to {astrologer.name}'s live session — zero per-minute charges!
              </p>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-5 flex items-center justify-between">
              <div>
                <div className="text-xs text-amber-800 font-semibold">One-Time Session Pass</div>
                <div className="text-2xl font-black text-amber-950">₹{entryPassFee}</div>
              </div>
              <div className="text-right">
                <div className="text-xs text-slate-500">Your Wallet</div>
                <div className="text-sm font-bold text-emerald-700">₹{walletBalance}</div>
              </div>
            </div>

            <button
              onClick={handlePurchaseSessionPass}
              disabled={isBuyingPass}
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition cursor-pointer disabled:opacity-60"
            >
              <Ticket className="w-4 h-4" />
              {isBuyingPass ? 'Unlocking Session Pass...' : `Pay ₹${entryPassFee} & Enter Live Session`}
            </button>
          </div>
        </div>
      )}

      {/* Guru Dakshina / Follow Unlock Modal */}
      {dakshinaPrompt && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-amber-200 relative text-slate-900">
            <button
              onClick={() => setDakshinaPrompt(null)}
              className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center mb-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto mb-3">
                <Gift className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">
                {dakshinaPrompt.reason === 'follow_or_pay'
                  ? 'Unlock Your 2nd Question FREE!'
                  : 'Offer Guru Dakshina for More Questions'}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                {dakshinaPrompt.reason === 'follow_or_pay'
                  ? `Follow ${astrologer.name} to ask your 2nd question for free, or offer a quick Guru Dakshina from your wallet.`
                  : `Your free questions are used. Offer a quick Guru Dakshina (Wallet: ₹${walletBalance}) to send your question with priority!`}
              </p>
            </div>

            {dakshinaPrompt.reason === 'follow_or_pay' && (
              <button
                onClick={() => handleFollowAstrologer(true)}
                disabled={isFollowLoading}
                className="w-full mb-4 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition cursor-pointer disabled:opacity-60"
              >
                <UserPlus className="w-4 h-4" />
                {isFollowLoading ? 'Following...' : `Follow ${astrologer.name} & Ask FREE`}
              </button>
            )}

            <div className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-2 text-center">
              {dakshinaPrompt.reason === 'follow_or_pay' ? 'Or Offer Guru Dakshina' : 'Choose a Guru Dakshina Offering'}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {VIRTUAL_GIFTS.map((gift) => (
                <button
                  key={gift.id}
                  disabled={isSendingGift}
                  onClick={() => handleSendGift(gift, dakshinaPrompt.pendingText)}
                  className="flex items-center justify-between p-3 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 transition cursor-pointer disabled:opacity-50"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{gift.emoji}</span>
                    <span className="text-sm font-bold text-slate-800">{gift.name}</span>
                  </div>
                  <span className="text-sm font-extrabold text-amber-700">₹{gift.amount}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Quick Questions Modal */}
      {showQuickQuestions && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-amber-500/30 rounded-3xl p-6 max-w-2xl w-full shadow-2xl relative animate-in fade-in zoom-in duration-200 flex flex-col max-h-[85vh]">

            <button
              onClick={() => { setShowQuickQuestions(false); setActiveChatTopic(''); }}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-amber-500/10 border border-amber-500/30 rounded-full flex items-center justify-center mx-auto mb-3 text-amber-500">
                <Zap className="w-8 h-8 fill-amber-500 text-amber-500" />
              </div>
              <h3 className="text-xl font-bold text-white mb-1">Select a Question</h3>
              <p className="text-xs text-slate-400">
                Choose a spiritual topic to view common questions
              </p>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar p-1">
              {!activeChatTopic ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {Object.keys(TOPICS_AND_QUESTIONS).map((topic) => (
                    <button
                      key={topic}
                      onClick={() => setActiveChatTopic(topic)}
                      className="p-4 text-left rounded-xl bg-white/5 hover:bg-white/10 text-sm font-semibold text-slate-200 hover:text-amber-400 border border-white/5 hover:border-amber-500/30 transition-all text-ellipsis overflow-hidden whitespace-nowrap shadow-sm"
                    >
                      {topic}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between bg-white/5 p-4 rounded-xl border border-white/5 sticky top-0 backdrop-blur-md z-10 shadow-md">
                    <span className="text-sm font-bold text-amber-500 truncate">{activeChatTopic}</span>
                    <button onClick={() => setActiveChatTopic('')} className="text-slate-300 hover:text-white text-xs font-semibold px-3 py-1.5 bg-slate-800 rounded-lg transition-colors">
                      ← Back to Topics
                    </button>
                  </div>
                  <div className="space-y-2 pb-4">
                    {TOPICS_AND_QUESTIONS[activeChatTopic].map((question, idx) => (
                      <button
                        key={idx}
                        onClick={() => { setNewMessage(question); setShowQuickQuestions(false); setActiveChatTopic(''); }}
                        className="w-full text-left p-4 rounded-xl bg-slate-800/50 hover:bg-amber-500/10 text-sm text-slate-300 hover:text-white border border-transparent hover:border-amber-500/20 transition-all shadow-sm"
                      >
                        {question}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>
      )}

      {/* Session Feedback / Rating Modal */}
      <SessionFeedbackModal
        isOpen={showFeedbackModal}
        onClose={() => {
          setShowFeedbackModal(false);
          navigate('/');
        }}
        astrologer={astrologer}
        sessionType="Live Stream"
        onComplete={() => {
          setTimeout(() => {
            setShowFeedbackModal(false);
            navigate('/');
          }, 1500);
        }}
      />
    </div>
  );
};

export default LiveStream;
