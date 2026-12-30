import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { PYTHON_ASTRO_URL } from '../services/api';

export default function DeepHoroscopeViewer({ data, type }) {
  const [activeType, setActiveType] = useState(type || 'yearly');
  const [content, setContent] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState(null);
  const [reportLang, setReportLang] = useState('en');
  const isHi = reportLang === 'hi';
  const contentRef = useRef(null);

  useEffect(() => {
    if (type) setActiveType(type);
  }, [type]);

  const titleMap = {
    'daily': isHi ? 'दैनिक राशिफल (1 पृष्ठ)' : 'Daily Horoscope (1 Page)',
    'weekly': isHi ? 'साप्ताहिक राशिफल (तत्काल विश्लेषण)' : 'Weekly Horoscope (Instant Mode)',
    'monthly': isHi ? 'मासिक विस्तृत राशिफल (30 पृष्ठ)' : 'Monthly Detailed Horoscope (30 Pages)',
    'yearly': isHi ? 'वार्षिक विस्तृत राशिफल (50 पृष्ठ)' : 'Yearly Exhaustive Horoscope (50 Pages)'
  };

  const title = titleMap[activeType] || 'Detailed Horoscope';

  useEffect(() => {
    if (!data) return;

    let isMounted = true;

    const fetchStream = async () => {
      setIsGenerating(true);
      setError(null);
      setContent("");

      try {
        const endpoints = [
          `${PYTHON_ASTRO_URL}/api/horoscope-report/stream`,
          'https://pinak-bdvt.onrender.com/api/horoscope-report/stream'
        ];
        let response = null;
        for (const url of endpoints) {
          try {
            const r = await fetch(url, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                chart_data: data,
                report_type: activeType,
                language: reportLang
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

        if (!response || !response.ok) {
          throw new Error(`Server returned ${response?.status || 'Network Error'}`);
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder("utf-8");

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;

          if (isMounted) {
            const chunk = decoder.decode(value, { stream: true });
            setContent(prev => prev + chunk);
          }
        }
      } catch (err) {
        if (isMounted) {
          console.error("Stream error:", err);
          setError("Failed to generate report. The AI may be overloaded.");
        }
      } finally {
        if (isMounted) {
          setIsGenerating(false);
        }
      }
    };

    fetchStream();

    return () => {
      isMounted = false;
    };
  }, [data, activeType, reportLang]);

  const handleDownloadPDF = async () => {
    window.print();
  };

  const handleDownloadHTML = () => {
    if (!contentRef.current) return;
    const nativeName = data?.basic_details?.name || 'Native';
    const safeName = String(nativeName).replace(/[^a-zA-Z0-9_-]+/g, '_');
    const reportLabel = title || `${type || 'Yearly'} Horoscope Report`;
    const bodyHtml = contentRef.current.innerHTML;

    const htmlDoc = `<!DOCTYPE html>
<html lang="${isHi ? 'hi' : 'en'}">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${reportLabel} — ${nativeName}</title>
<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@700;800&family=Noto+Sans+Devanagari:wght@400;600;700;800&display=swap" rel="stylesheet" />
<style>
  :root { --bg:#f4efe6; --sheet:#ffffff; --gold:#c59b27; --maroon:#7c2d12; --navy:#0f3557; }
  body.theme-white { --bg:#eef2f6; --sheet:#ffffff; }
  body.theme-parchment { --bg:#ebe2ce; --sheet:#fffdf7; }
  * { box-sizing: border-box; }
  body { margin: 0; padding: 68px 14px 40px; background: var(--bg); font-family: "Noto Sans Devanagari", Georgia, serif; color: #1e293b; }
  .topbar { position: fixed; top: 0; left: 0; right: 0; z-index: 50; background: linear-gradient(90deg, #7c2d12, #b45309, #92400e); color: #fff; padding: 10px 18px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; border-bottom: 2px solid #fde68a; font-family: system-ui, sans-serif; box-shadow: 0 4px 14px rgba(0,0,0,0.2); }
  .topbar select, .topbar button { padding: 6px 12px; border-radius: 8px; border: 1px solid rgba(253,230,138,0.5); background: rgba(255,255,255,0.16); color: #fff; font-size: 12.5px; font-weight: 700; cursor: pointer; }
  .topbar select option { color: #111; background: #fff; }
  .sheet { position: relative; max-width: 900px; margin: 0 auto; background: var(--sheet); border: 2px solid #decba8; border-radius: 14px; padding: 40px 44px; box-shadow: 0 12px 32px rgba(124,45,18,0.1); }
  .sheet::before { content: ""; position: absolute; inset: 10px; border: 1.5px solid var(--gold); border-radius: 9px; pointer-events: none; opacity: 0.65; }
  .masthead { text-align: center; border-bottom: 2px solid var(--gold); padding-bottom: 16px; margin-bottom: 24px; }
  .masthead h1 { margin: 0; font-family: "Cinzel", Georgia, serif; font-size: 28px; color: var(--maroon); letter-spacing: 2.5px; }
  .masthead p { margin: 5px 0 0; font-size: 13.5px; color: #b45309; font-weight: 700; font-family: system-ui, sans-serif; }
  .content h1, .content h2 { color: var(--navy); border-bottom: 1.5px solid #fde68a; padding-bottom: 6px; margin-top: 26px; font-size: 22px; }
  .content h3 { color: var(--maroon); margin-top: 18px; font-size: 18px; }
  .content p, .content li { font-size: 16.5px; line-height: 1.85; color: #1e293b; text-align: justify; }
  .content hr { border: none; border-top: 1.5px dashed #e5d5b5; margin: 24px 0; }
  .footer { margin-top: 32px; padding-top: 14px; border-top: 1.5px solid #e5d5b5; text-align: center; font-size: 13px; color: var(--maroon); font-weight: 700; font-family: system-ui, sans-serif; }
  @media (max-width: 640px) { .sheet { padding: 24px 18px; } .content p { text-align: left; font-size: 15.5px; } }
  @media print { .topbar { display: none !important; } body { padding: 0; background: #fff !important; } .sheet { box-shadow: none; border: none; max-width: 100%; } }
</style>
</head>
<body>
  <div class="topbar">
    <strong>✦ ${reportLabel} — ${nativeName}</strong>
    <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
      <select onchange="document.body.className=this.value;">
        <option value="">🎨 Royal Ivory</option>
        <option value="theme-white">⬜ Pure White</option>
        <option value="theme-parchment">📜 Warm Parchment</option>
      </select>
      <button onclick="window.print()">🖨️ Print / Save PDF</button>
    </div>
  </div>
  <div class="sheet">
    <div class="masthead">
      <h1>✦ ASTROJI CONSULT ✦</h1>
      <p>www.astrojiconsult.com • ${reportLabel}</p>
    </div>
    <div class="content">${bodyHtml}</div>
    <div class="footer">✦ AstroJi Consult • www.astrojiconsult.com • Vedic Horoscope Report ✦</div>
  </div>
</body>
</html>`;

    const blob = new Blob([htmlDoc], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${safeName}_${activeType || 'yearly'}_Horoscope_Report${isHi ? '_Hindi' : ''}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <div className="bg-amber-800 text-white p-4 shadow-md flex justify-between items-center sticky top-0 z-50 print:hidden">
        <div>
          <h1 className="text-2xl font-serif font-bold">{title}</h1>
          <p className="text-amber-200 text-sm">
            {isGenerating ? "✨ The Oracle is writing your personalized report... this may take several minutes." : "✅ Generation Complete"}
          </p>
        </div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="inline-flex rounded-lg bg-amber-900/60 p-0.5 border border-amber-500/40">
            <button
              type="button"
              onClick={() => setActiveType('daily')}
              className={`px-2.5 py-1 text-xs font-bold rounded-md transition cursor-pointer ${activeType === 'daily' ? 'bg-sky-500 text-white shadow-xs' : 'text-amber-100 hover:bg-amber-700/60'}`}
            >
              {isHi ? '☀️ दैनिक' : '☀️ Daily'}
            </button>
            <button
              type="button"
              onClick={() => setActiveType('weekly')}
              className={`px-2.5 py-1 text-xs font-bold rounded-md transition cursor-pointer ${activeType === 'weekly' ? 'bg-sky-500 text-white shadow-xs' : 'text-amber-100 hover:bg-amber-700/60'}`}
            >
              {isHi ? '📅 साप्ताहिक' : '📅 Weekly'}
            </button>
            <button
              type="button"
              onClick={() => setActiveType('monthly')}
              className={`px-2.5 py-1 text-xs font-bold rounded-md transition cursor-pointer ${activeType === 'monthly' ? 'bg-sky-500 text-white shadow-xs' : 'text-amber-100 hover:bg-amber-700/60'}`}
            >
              {isHi ? '🗓️ मासिक' : '🗓️ Monthly'}
            </button>
            <button
              type="button"
              onClick={() => setActiveType('yearly')}
              className={`px-2.5 py-1 text-xs font-bold rounded-md transition cursor-pointer ${activeType === 'yearly' ? 'bg-sky-500 text-white shadow-xs' : 'text-amber-100 hover:bg-amber-700/60'}`}
            >
              {isHi ? '🌟 वार्षिक' : '🌟 Yearly'}
            </button>
          </div>
          <div className="inline-flex rounded-lg bg-amber-900/60 p-0.5 border border-amber-500/40">
            <button
              type="button"
              onClick={() => setReportLang('en')}
              className={`px-2.5 py-1 text-xs font-bold rounded-md transition cursor-pointer ${!isHi ? 'bg-white text-amber-900 shadow-xs' : 'text-amber-100 hover:bg-amber-700/60'}`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setReportLang('hi')}
              className={`px-2.5 py-1 text-xs font-bold rounded-md transition cursor-pointer ${isHi ? 'bg-white text-amber-900 shadow-xs' : 'text-amber-100 hover:bg-amber-700/60'}`}
            >
              हिंदी
            </button>
          </div>
          {content && (
            <div className="flex items-center gap-2">
              <button
                onClick={handleDownloadHTML}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 px-4 rounded shadow transition-colors flex items-center gap-2 cursor-pointer"
              >
                <span>🌐</span> Download HTML
              </button>
              <button
                onClick={handleDownloadPDF}
                className="bg-amber-500 hover:bg-amber-400 text-amber-950 font-bold py-2 px-4 rounded shadow transition-colors flex items-center gap-2 cursor-pointer"
              >
                <span>📄</span> Save as PDF
              </button>
            </div>
          )}
          <button
            onClick={() => window.close()}
            className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded shadow"
          >
            Close
          </button>
        </div>
      </div>

      <div className="flex-grow p-8 flex justify-center print:p-0">
        <div
          ref={contentRef}
          className="bg-white w-full max-w-4xl p-10 rounded shadow-xl min-h-[80vh] prose prose-amber lg:prose-lg print:shadow-none print:p-0 print:max-w-full"
        >
          {error && (
            <div className="bg-red-100 text-red-800 p-4 rounded mb-6 border border-red-300">
              <strong>Error:</strong> {error}
            </div>
          )}

          <div className="border-b-2 border-amber-200 mb-8 pb-4 text-center">
            <h1 className="text-4xl font-serif text-amber-900 mb-2">{title}</h1>
            <p className="text-gray-500 uppercase tracking-widest text-sm">Prepared Exclusively For You</p>
          </div>

          <div className="markdown-body">
            <ReactMarkdown>{content}</ReactMarkdown>
          </div>

          {isGenerating && (
            <div className="mt-8 flex justify-center print:hidden">
              <div className="animate-pulse flex items-center gap-3 text-amber-600 font-bold">
                <span className="text-2xl">✍️</span>
                <span>Writing next section...</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Print specific styles */}
      <style dangerouslySetInnerHTML={{
        __html: `
        @media print {
          body { background: white; }
          .prose { max-width: 100% !important; }
          @page { margin: 2cm; }
          h2 { page-break-before: always; }
        }
      `}} />
    </div>
  );
}
