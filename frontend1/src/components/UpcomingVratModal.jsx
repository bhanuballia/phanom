import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Moon, Sparkles, X, RefreshCw } from 'lucide-react';

const VRAT_STYLES = {
  Ekadashi: {
    icon: '🙏',
    badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    card: 'border-amber-500/35 bg-gradient-to-br from-amber-950/40 to-slate-900',
    accent: 'text-amber-300',
  },
  Purnima: {
    icon: '🌕',
    badge: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
    card: 'border-indigo-500/35 bg-gradient-to-br from-indigo-950/40 to-slate-900',
    accent: 'text-indigo-300',
  },
  Amavasya: {
    icon: '🌑',
    badge: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
    card: 'border-purple-500/35 bg-gradient-to-br from-purple-950/40 to-slate-900',
    accent: 'text-purple-300',
  },
};

export default function UpcomingVratModal() {
  const [open, setOpen] = useState(false);
  const [vrats, setVrats] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchVrats = async () => {
    setLoading(true);
    setError(null);
    try {
      const apiBase = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '');
      const vedicBase = (import.meta.env.VITE_VEDIC_API_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '');
      let res = await fetch(`${apiBase}/panchang/upcoming-vrats?tz_offset=5.5`).catch(() => null);
      if (!res || !res.ok) {
        res = await fetch(`${vedicBase}/api/panchang/upcoming-vrats?tz_offset=5.5`);
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setVrats(data.vrats || []);
    } catch (err) {
      setError('Could not load upcoming Vrat timings. Please ensure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open && vrats.length === 0) {
      fetchVrats();
    }
  }, [open]);

  return (
    <>
      {/* Compact Floating Vrat & Tithi Button */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-24 right-6 z-40 flex items-center gap-2 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white border border-amber-300/50 shadow-lg shadow-amber-900/30 px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all hover:scale-105 cursor-pointer"
        title="Upcoming Ekadashi, Purnima & Amavasya"
      >
        <Moon className="w-4 h-4 text-amber-100" />
        <span>Vrat &amp; Tithi</span>
      </button>

      {/* Upcoming Vrat Popup Modal */}
      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="bg-slate-950 border border-amber-500/35 rounded-2xl max-w-lg w-full p-5 sm:p-6 text-white shadow-2xl relative max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 mb-4 pb-3 border-b border-white/10">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-[10px] font-bold uppercase tracking-wider text-amber-300 mb-1.5">
                  <Sparkles className="w-3 h-3" />
                  Vedic Panchang (IST)
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-white">
                  Upcoming Ekadashi, Purnima &amp; Amavasya
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close Vrat modal"
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            {loading ? (
              <div className="py-10 flex flex-col items-center justify-center gap-3 text-slate-300 text-sm">
                <RefreshCw className="w-6 h-6 animate-spin text-amber-400" />
                <span>Calculating exact Tithi timings...</span>
              </div>
            ) : error ? (
              <div className="py-6 text-center">
                <p className="text-sm text-red-400 mb-3">{error}</p>
                <button
                  type="button"
                  onClick={fetchVrats}
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-xs font-bold text-white cursor-pointer"
                >
                  Retry
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {vrats.map((v, i) => {
                  const style = VRAT_STYLES[v.type] || VRAT_STYLES.Ekadashi;
                  const daysBadge =
                    v.days_left === 0
                      ? 'Today'
                      : v.days_left === 1
                      ? 'Tomorrow'
                      : `In ${v.days_left} days`;
                  return (
                    <div
                      key={`${v.type}-${i}`}
                      className={`rounded-xl border p-4 ${style.card}`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{style.icon}</span>
                          <div>
                            <h4 className={`font-bold text-base leading-tight ${style.accent}`}>
                              {v.type}
                            </h4>
                            <span className="text-[11px] text-slate-400">{v.paksha}</span>
                          </div>
                        </div>
                        <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${style.badge}`}>
                          {daysBadge}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3 text-xs">
                        <div className="flex items-center gap-2 bg-black/25 rounded-lg px-3 py-2">
                          <Calendar className="w-4 h-4 text-amber-400 shrink-0" />
                          <div>
                            <div className="text-[10px] text-slate-400 uppercase">Day &amp; Date</div>
                            <div className="font-semibold text-white">
                              {v.day}, {v.date}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 bg-black/25 rounded-lg px-3 py-2">
                          <Clock className="w-4 h-4 text-emerald-400 shrink-0" />
                          <div>
                            <div className="text-[10px] text-slate-400 uppercase">Tithi Timing (IST)</div>
                            <div className="font-semibold text-white">
                              {v.start_time} – {v.end_time}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
