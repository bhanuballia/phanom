import React, { useState } from 'react';
import { X, Download, Sparkles, GraduationCap } from 'lucide-react';
import { PYTHON_ASTRO_URL } from '../services/api';
import { BABY_KUNDALI_LANGUAGES } from '../utils/babyKundaliLocales';
import { generateStudentKundaliHtml } from '../utils/studentKundaliHtmlGenerator';

export default function StudentKundaliModal({ isOpen, onClose }) {
  const [name, setName] = useState('');
  const [grade, setGrade] = useState('');
  const [dob, setDob] = useState('2012-06-15');
  const [tob, setTob] = useState('10:00');
  const [pob, setPob] = useState('New Delhi, India');
  const [lang, setLang] = useState('en');
  const [chartStyle, setChartStyle] = useState('north');
  const [generating, setGenerating] = useState(false);

  if (!isOpen) return null;

  const handleLangChange = (newLang) => {
    setLang(newLang);
    if (['ta', 'te', 'kn', 'ml'].includes(newLang)) setChartStyle('south');
    else if (['hi', 'mr', 'gu', 'bn', 'pa'].includes(newLang)) setChartStyle('north');
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!dob) return;
    setGenerating(true);
    try {
      const studentName = name.trim() || 'Student';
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
              name: studentName,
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
        } catch {}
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
      } catch {}

      const html = generateStudentKundaliHtml(
        { name: studentName, grade, dob, tob, pob, chartStyle },
        chartData,
        lang,
        ganeshDataUrl
      );

      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const safeName = studentName.replace(/[^a-zA-Z0-9_-]+/g, '_');
      const stamp = new Date().toTimeString().slice(0, 8).replace(/:/g, '');
      const a = document.createElement('a');
      a.href = url;
      a.download = `${safeName}_Study_Career_Kundali_${lang.toUpperCase()}_${stamp}.html`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      console.error('Student Kundali error:', err);
      alert('Unable to generate Study & Career Kundali right now. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full border border-indigo-300 shadow-2xl overflow-hidden text-slate-900">
        <div className="bg-gradient-to-r from-indigo-700 via-blue-700 to-purple-700 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-amber-200" />
            </div>
            <div>
              <h3 className="font-serif font-black text-lg leading-tight">
                Child Study &amp; Career Kundali (विद्या एवं करियर)
              </h3>
              <p className="text-xs text-indigo-100">
                Best Stream % • D24/D10 Charts • Exam Dasha • Focus &amp; Health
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

        <form onSubmit={handleGenerate} className="p-6 space-y-4">
          <div className="flex flex-col gap-2.5 bg-indigo-50 border border-indigo-200 rounded-xl px-4 py-3 text-xs">
            <div className="flex items-center justify-between gap-3">
              <span className="font-bold text-indigo-950 whitespace-nowrap">Report Language:</span>
              <select
                value={lang}
                onChange={(e) => handleLangChange(e.target.value)}
                className="w-48 px-3 py-1.5 rounded-lg bg-white border border-indigo-300 text-indigo-950 font-bold text-xs outline-none cursor-pointer"
              >
                {BABY_KUNDALI_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>{l.label}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-indigo-200/70 pt-2">
              <span className="font-bold text-indigo-950 whitespace-nowrap">Chart Style:</span>
              <div className="inline-flex rounded-lg bg-white border border-indigo-300 p-0.5">
                <button type="button" onClick={() => setChartStyle('north')} className={`px-3 py-1 rounded-md font-bold cursor-pointer ${chartStyle === 'north' ? 'bg-indigo-700 text-white' : 'text-indigo-900'}`}>North Indian</button>
                <button type="button" onClick={() => setChartStyle('south')} className={`px-3 py-1 rounded-md font-bold cursor-pointer ${chartStyle === 'south' ? 'bg-indigo-700 text-white' : 'text-indigo-900'}`}>South Indian</button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Child / Student Name *</label>
              <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Aarav Sharma" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Class / Grade (Optional)</label>
              <input type="text" value={grade} onChange={(e) => setGrade(e.target.value)} placeholder="e.g., Class 10 / 12th" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Date of Birth *</label>
              <input type="date" required value={dob} onChange={(e) => setDob(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Time of Birth *</label>
              <input type="time" required value={tob} onChange={(e) => setTob(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Place of Birth *</label>
            <input type="text" required value={pob} onChange={(e) => setPob(e.target.value)} placeholder="e.g., Lucknow, India" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
          </div>

          <button
            type="submit"
            disabled={generating}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-600 via-blue-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold text-sm shadow-lg transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {generating ? (
              <><Sparkles className="w-4 h-4 animate-spin" /><span>Generating Study &amp; Career Report...</span></>
            ) : (
              <><Download className="w-4 h-4" /><span>Download Study &amp; Career Kundali (.html)</span></>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
