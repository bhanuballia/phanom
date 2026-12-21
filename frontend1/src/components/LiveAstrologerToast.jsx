import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Radio, X, ChevronRight, Sparkles } from 'lucide-react';
import { authAPI, buildAssetUrl } from '../services/api';

const ROTATE_INTERVAL_MS = 5500;
const REFRESH_INTERVAL_MS = 30000;

export default function LiveAstrologerToast() {
  const navigate = useNavigate();
  const [liveList, setLiveList] = useState([]);
  const [index, setIndex] = useState(0);
  const [dismissed, setDismissed] = useState(false);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);
  const mountedRef = useRef(true);

  const fetchLive = async () => {
    try {
      const res = await authAPI.getAstrologers();
      const all = res.data?.astrologers || [];
      const liveOnly = all.filter((a) => a.isLive);
      if (mountedRef.current) {
        setLiveList(liveOnly);
        setIndex((prev) => (liveOnly.length > 0 ? prev % liveOnly.length : 0));
      }
    } catch (err) {
      // Silent fail on Home page
    }
  };

  useEffect(() => {
    mountedRef.current = true;
    fetchLive();
    const refreshTimer = setInterval(fetchLive, REFRESH_INTERVAL_MS);
    return () => {
      mountedRef.current = false;
      clearInterval(refreshTimer);
    };
  }, []);

  // Rotate one-by-one through all live astrologers
  useEffect(() => {
    if (liveList.length <= 1 || paused || dismissed) return;
    const timer = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        if (!mountedRef.current) return;
        setIndex((prev) => (prev + 1) % liveList.length);
        setVisible(true);
      }, 220);
    }, ROTATE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [liveList.length, paused, dismissed]);

  if (dismissed || liveList.length === 0) return null;

  const current = liveList[index] || liveList[0];
  if (!current) return null;

  const avatarUrl = current.profilePicture ? buildAssetUrl(current.profilePicture) : null;
  const specialty = Array.isArray(current.specializations)
    ? current.specializations.slice(0, 2).join(' • ')
    : current.specialization || 'Vedic Astrology';

  const handleJoin = () => {
    navigate(`/live/${current._id}`);
  };

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className={`fixed bottom-5 left-1/2 -translate-x-1/2 z-50 max-w-sm w-[calc(100vw-2rem)] transition-all duration-300 ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
      }`}
    >
      <div
        onClick={handleJoin}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleJoin(); }}
        className="group relative cursor-pointer rounded-2xl bg-slate-900/95 backdrop-blur-md border border-red-500/40 shadow-2xl shadow-red-950/40 p-3.5 text-white hover:border-amber-400/70 transition-all"
      >
        {/* Dismiss button */}
        <button
          type="button"
          aria-label="Close live notification"
          onClick={(e) => {
            e.stopPropagation();
            setDismissed(true);
          }}
          className="absolute top-2.5 right-2.5 p-1 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Top badge */}
        <div className="flex items-center gap-2 mb-2 pr-6">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-red-600/90 text-[10px] font-bold uppercase tracking-wider text-white">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
            LIVE NOW
          </span>
          {liveList.length > 1 && (
            <span className="text-[11px] text-amber-300/90 font-medium">
              {index + 1} of {liveList.length} Live
            </span>
          )}
        </div>

        {/* Astrologer Row */}
        <div className="flex items-center gap-3">
          <div className="relative shrink-0">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={current.name}
                className="w-12 h-12 rounded-full object-cover ring-2 ring-red-500"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-500 to-red-600 flex items-center justify-center ring-2 ring-red-500 text-lg font-bold">
                {(current.name || 'A').charAt(0).toUpperCase()}
              </div>
            )}
            <Radio className="w-4 h-4 text-red-400 absolute -bottom-1 -right-1 bg-slate-900 rounded-full p-0.5" />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-white truncate">
              {current.name || 'Astrologer'} is Live!
            </p>
            <p className="text-xs text-slate-300 truncate flex items-center gap-1 mt-0.5">
              <Sparkles className="w-3 h-3 text-amber-400 shrink-0" />
              <span className="truncate">{specialty}</span>
            </p>
            <div className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-amber-300 group-hover:text-amber-200">
              <span>Tap to Join Free Live</span>
              <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>
        </div>

        {/* Progress dots when multiple astrologers are live */}
        {liveList.length > 1 && (
          <div className="flex items-center justify-center gap-1.5 mt-2.5 pt-2 border-t border-white/10">
            {liveList.map((astro, idx) => (
              <button
                key={astro._id || idx}
                type="button"
                aria-label={`Show live astrologer ${idx + 1}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setIndex(idx);
                }}
                className={`h-1.5 rounded-full transition-all ${
                  idx === index ? 'w-5 bg-amber-400' : 'w-1.5 bg-white/25 hover:bg-white/50'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
