import React, { useState } from 'react';
import { X, Download, Sparkles, Baby } from 'lucide-react';
import { PYTHON_ASTRO_URL } from '../services/api';
import { generateBabyKundaliHtml } from '../utils/babyKundaliHtmlGenerator';
import { BABY_KUNDALI_LANGUAGES } from '../utils/babyKundaliLocales';

export default function BabyKundaliModal({ isOpen, onClose, parentName = '' }) {
  const [babyName, setBabyName] = useState('');
  const [gender, setGender] = useState('Male');
  const [dob, setDob] = useState(() => new Date().toISOString().slice(0, 10));
  const [tob, setTob] = useState('12:00');
  const [pob, setPob] = useState('New Delhi, India');
  const [lang, setLang] = useState('en');
  const [chartStyle, setChartStyle] = useState('north');
  const [generating, setGenerating] = useState(false);

  const handleLangChange = (newLang) => {
    setLang(newLang);
    if (['ta', 'te', 'kn', 'ml'].includes(newLang)) {
      setChartStyle('south');
    } else if (['hi', 'mr', 'gu', 'bn', 'pa'].includes(newLang)) {
      setChartStyle('north');
    }
  };

  if (!isOpen) return null;

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!dob) return;
    setGenerating(true);
    try {
      const displayName =
        babyName.trim() ||
        (parentName ? `Baby of ${parentName}` : gender === 'Female' ? 'Baby Girl' : 'Baby Boy');

      let chartData = null;
      const endpoints = [
        `${PYTHON_ASTRO_URL}/api/report/data`,
        'https://pinak-bdvt.onrender.com/api/report/data'
      ];
      for (const url of endpoints) {
        try {
          const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              name: displayName,
              date: dob,
              time: tob || '12:00',
              lat: 28.6139,
              lon: 77.2090,
              tz_offset: 5.5
            })
          });
          if (res.ok) {
            chartData = await res.json();
            break;
          }
        } catch {
          // try next
        }
      }

      let ganeshDataUrl = '';
      try {
        const gResp = await fetch('/images/ganeshji.jpg');
        if (gResp.ok) {
          const gBlob = await gResp.blob();
          ganeshDataUrl = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result || '');
            reader.onerror = () => resolve('');
            reader.readAsDataURL(gBlob);
          });
        }
      } catch {
        // fallback gracefully
      }

      const html = generateBabyKundaliHtml(
        { name: displayName, gender, dob, tob, pob, chartStyle },
        chartData,
        lang,
        ganeshDataUrl
      );

      // Save separately under savedBabyCharts without touching parent's logged-in profile
      try {
        const prev = JSON.parse(localStorage.getItem('savedBabyCharts') || '[]');
        const next = [{ name: displayName, gender, dob, tob, pob, createdAt: Date.now() }, ...prev].slice(0, 10);
        localStorage.setItem('savedBabyCharts', JSON.stringify(next));
      } catch {}

      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const safeName = displayName.replace(/[^a-zA-Z0-9_-]+/g, '_');
      const stamp = new Date().toTimeString().slice(0, 8).replace(/:/g, '');
      const a = document.createElement('a');
      a.href = url;
      a.download = `${safeName}_Baal_Janam_Kundali_${lang.toUpperCase()}_${stamp}.html`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      console.error('Baby Kundali error:', err);
      alert('Unable to generate Baby Kundali right now. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full border border-amber-300 shadow-2xl overflow-hidden text-slate-900">
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-600 via-orange-500 to-rose-500 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center">
              <Baby className="w-6 h-6 text-yellow-100" />
            </div>
            <div>
              <h3 className="font-serif font-black text-lg leading-tight">
                Newborn / Baby Kundali (बाल जन्म कुंडली)
              </h3>
              <p className="text-xs text-amber-100">
                Naamkaran Letters • Mool Shanti • Birth Paya • D1/D9 Charts
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/15 hover:bg-white/25 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleGenerate} className="p-6 space-y-4">
          <div className="flex flex-col gap-2.5 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs">
            <div className="flex items-center justify-between gap-3">
              <span className="font-bold text-amber-950 whitespace-nowrap">Report Language:</span>
              <select
                value={lang}
                onChange={(e) => handleLangChange(e.target.value)}
                className="w-48 px-3 py-1.5 rounded-lg bg-white border border-amber-400 text-amber-950 font-bold text-xs outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer"
              >
                {BABY_KUNDALI_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-amber-200/70 pt-2">
              <span className="font-bold text-amber-950 whitespace-nowrap">Chart Style:</span>
              <div className="inline-flex rounded-lg bg-white border border-amber-300 p-0.5">
                <button
                  type="button"
                  onClick={() => setChartStyle('north')}
                  className={`px-3 py-1 rounded-md font-bold cursor-pointer ${chartStyle === 'north' ? 'bg-amber-600 text-white' : 'text-amber-900'}`}
                >
                  North Indian
                </button>
                <button
                  type="button"
                  onClick={() => setChartStyle('south')}
                  className={`px-3 py-1 rounded-md font-bold cursor-pointer ${chartStyle === 'south' ? 'bg-amber-600 text-white' : 'text-amber-900'}`}
                >
                  South Indian
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Baby Name (Optional)
              </label>
              <input
                type="text"
                value={babyName}
                onChange={(e) => setBabyName(e.target.value)}
                placeholder={parentName ? `Baby of ${parentName}` : 'Leave blank if unnamed'}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-amber-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Gender *
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-amber-500 outline-none bg-white"
              >
                <option value="Male">👶 Baby Boy (पुत्र)</option>
                <option value="Female">👧 Baby Girl (कन्या)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Baby Date of Birth *
              </label>
              <input
                type="date"
                required
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-amber-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Time of Birth *
              </label>
              <input
                type="time"
                required
                value={tob}
                onChange={(e) => setTob(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-amber-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
              Place of Birth *
            </label>
            <input
              type="text"
              required
              value={pob}
              onChange={(e) => setPob(e.target.value)}
              placeholder="e.g., Lucknow, India"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-amber-500 outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={generating}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-600 via-orange-600 to-rose-600 hover:from-amber-700 hover:to-rose-700 text-white font-bold text-sm shadow-lg transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {generating ? (
              <>
                <Sparkles className="w-4 h-4 animate-spin" />
                <span>Generating Baby Kundali...</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>Download Baby Kundali (.html)</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
