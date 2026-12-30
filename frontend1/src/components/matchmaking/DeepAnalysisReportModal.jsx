import React, { useState, useEffect } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function DeepAnalysisReportModal({ isOpen, onClose, brideFullData, groomFullData, report }) {
  const [activePage, setActivePage] = useState(1);
  const [isExporting, setIsExporting] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [reportLang, setReportLang] = useState('en');
  const [aiHybridData, setAiHybridData] = useState({ en: null, hi: null });
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const isHi = reportLang === 'hi';

  const fetchAiHybridSynthesis = async (lang) => {
    if (!isOpen || !report) return;
    if (aiHybridData[lang]) return;
    try {
      setIsGeneratingAi(true);
      const apiBase = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '');
      const res = await fetch(`${apiBase}/kundali/generate-matchmaking-ai`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brideFullData,
          groomFullData,
          report,
          language: lang,
          questions: Array.from({ length: 25 }, (_, i) => `Matchmaking Question ${i + 1}`)
        })
      });
      const data = await res.json();
      if (data?.success && (data.chapters || data.qaAnswers)) {
        setAiHybridData((prev) => ({ ...prev, [lang]: data }));
      }
    } catch (e) {
      console.warn('Hybrid AI matchmaking synthesis fallback active:', e.message);
    } finally {
      setIsGeneratingAi(false);
    }
  };

  useEffect(() => {
    if (isOpen && report) {
      fetchAiHybridSynthesis(reportLang);
    }
  }, [isOpen, reportLang]);

  if (!isOpen) return null;

  const brideName = brideFullData?.name || 'Bride';
  const groomName = groomFullData?.name || 'Groom';

  const gunaTotal = report?.guna_milan?.total_score || 0;
  const successProb = Math.round(report?.success_probability || 0);

  // Dynamically extract exact Koota score from report.guna_milan (handles scores, kootas, details, lowercase/snake_case keys)
  const getKootaScore = (name, max) => {
    const gm = report?.guna_milan || {};
    const lower = name.toLowerCase();
    const snake = lower.replace(/\s+/g, '_');
    const keys = [name, lower, snake, snake === 'graha_maitri' ? 'maitri' : snake];
    const sources = [gm.scores, gm.kootas, gm.details, gm.breakdown, gm];
    for (const src of sources) {
      if (!src || typeof src !== 'object') continue;
      for (const k of keys) {
        const val = src[k];
        if (val === undefined || val === null) continue;
        if (typeof val === 'number' && !Number.isNaN(val)) return val;
        if (typeof val === 'object') {
          const num = val.score ?? val.obtained ?? val.points ?? val.value;
          if (typeof num === 'number' && !Number.isNaN(num)) return num;
        }
      }
    }
    return 0;
  };

  const renderKootaBadge = (name, max) => {
    const sc = getKootaScore(name, max);
    const ratio = max > 0 ? sc / max : 0;
    if (ratio >= 0.7) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-300">
          ✅ {isHi ? 'शुभ (Good)' : 'Good'}
        </span>
      );
    }
    if (ratio > 0) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-100 text-amber-800 border border-amber-300">
          ⚠️ {isHi ? 'मध्यम (Average)' : 'Average'}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-rose-100 text-rose-800 border border-rose-300">
        ❌ {isHi ? 'अशुभ (Bad)' : 'Bad'}
      </span>
    );
  };

  // Build unique, chapter-specific Bride & Groom Vedic analysis for every single page (Pages 2–25)
  const renderChapterDeepNarrative = (pg) => {
    const HI_SIGNS = { Aries: 'मेष', Taurus: 'वृषभ', Gemini: 'मिथुन', Cancer: 'कर्क', Leo: 'सिंह', Virgo: 'कन्या', Libra: 'तुला', Scorpio: 'वृश्चिक', Sagittarius: 'धनु', Capricorn: 'मकर', Aquarius: 'कुंभ', Pisces: 'मीन' };
    const trS = (s) => (isHi ? (HI_SIGNS[s] || s) : s);
    const bRashi = trS(report?.bride_chart?.moon_sign || report?.bride?.moon_sign || brideFullData?.moon_sign || (isHi ? 'जन्म चंद्र राशि' : 'Natal Moon Sign'));
    const gRashi = trS(report?.groom_chart?.moon_sign || report?.groom?.moon_sign || groomFullData?.moon_sign || (isHi ? 'जन्म चंद्र राशि' : 'Natal Moon Sign'));
    const bNak = report?.bride_chart?.nakshatra || report?.bride?.nakshatra || brideFullData?.nakshatra || (isHi ? 'जन्म नक्षत्र' : 'Janma Nakshatra');
    const gNak = report?.groom_chart?.nakshatra || report?.groom?.nakshatra || groomFullData?.nakshatra || (isHi ? 'जन्म नक्षत्र' : 'Janma Nakshatra');
    const bLagna = trS(report?.bride_chart?.ascendant || report?.bride?.ascendant || (isHi ? 'जन्म लग्न' : 'Natal Lagna'));
    const gLagna = trS(report?.groom_chart?.ascendant || report?.groom?.ascendant || (isHi ? 'जन्म लग्न' : 'Natal Lagna'));

    const CHAPTER_TOPICS_HI = {
      2: {
        p1: `समग्र वैदिक निर्णय के दृष्टिकोण से ${brideName} (${bLagna} लग्न, ${bRashi} राशि) और ${groomName} (${gLagna} लग्न, ${gRashi} राशि) का ${gunaTotal}/36 गुण मिलान और ${successProb}% अनुकूलता सूचकांक इस संबंध की मुख्य दिशा को स्पष्ट करता है।`,
        p2: `यह अध्याय पूरे 25-पृष्ठ विश्लेषण का कार्यकारी सार प्रस्तुत करता है, जिसमें अष्टकूट बल, ग्रह मैत्री और दांपत्य स्थायित्व को एक साथ तोला गया है।`,
        tip: `विवाह का अंतिम निर्णय केवल अंकों पर नहीं, बल्कि नवांश (D9), सप्तम भाव और आपसी पारिवारिक मूल्यों के समन्वय के साथ लें।`
      },
      3: {
        p1: `जन्म विवरण एवं खगोलीय गणना के अनुसार ${brideName} का जन्म नक्षत्र ${bNak} तथा ${groomName} का जन्म नक्षत्र ${gNak} है। सटीक जन्म समय व अक्षांश-देशांतर के आधार पर दोनों की निरयण कुंडली निर्मित की गई है।`,
        p2: `दोनों के लग्न और चंद्रमा की अंश-स्थिति यह तय करती है कि विवाह के बाद दैनिक जीवन की दिनचर्या, सोच और पारिवारिक प्राथमिकताएं किस प्रकार मेल खाएंगी।`,
        tip: `किसी भी सूक्ष्म दशा या मुहूर्त निर्णय से पहले दोनों के जन्म समय की पुष्टि जन्म प्रमाण-पत्र से अवश्य कर लें।`
      },
      4: {
        p1: `अष्टकूट 36-गुण मिलान सारणी में वर्ण, वश्य, तारा, योनि, ग्रह मैत्री, गण, भकूट और नाड़ी—इन आठों कूटों का सम्मिलित योग ${gunaTotal}/36 प्राप्त हुआ है।`,
        p2: `जहां उच्च अंक वाले कूट प्राकृतिक प्रेम और सहयोग प्रदान करते हैं, वहीं कम अंक वाले कूट उन विशिष्ट क्षेत्रों को दर्शाते हैं जहां धैर्य और समझदारी की आवश्यकता होगी।`,
        tip: `कम अंक वाले कूटों पर ध्यान देकर प्रारंभ से ही संवाद की स्पष्ट आदत डालना दांपत्य जीवन को अत्यंत मजबूत बनाता है।`
      },
      5: {
        p1: `वर्ण कूट (1 अंक) ${brideName} और ${groomName} के अहंकार, कार्य-प्रवृत्ति और आध्यात्मिक परिपक्वता के स्तर को दर्शाता है।`,
        p2: `वैदिक परंपरा में वर्ण का अर्थ जन्म-जाति नहीं बल्कि मानसिक दृष्टिकोण, सीखने की प्रवृत्ति और जीवन के प्रति कर्तव्यबोध का संतुलन है।`,
        tip: `आपसी निर्णयों में अहंकार को अलग रखकर एक-दूसरे के विचारों को समान सम्मान देना वर्ण कूट को सदैव शुभ रखता है।`
      },
      6: {
        p1: `वश्य कूट (2 अंक) ${brideName} और ${groomName} के बीच पारस्परिक आकर्षण, प्रभाव और सहज स्वीकृति की शक्ति को मापता है।`,
        p2: `संतुलित वश्य कूट यह सुनिश्चित करता है कि दोनों जीवनसाथी बिना किसी दबाव के एक-दूसरे की भावनाओं और निर्णयों का सम्मान करें।`,
        tip: `रिश्ते में नियंत्रण की भावना के बजाय प्रेमपूर्ण सहयोग और विश्वास को प्राथमिकता दें।`
      },
      7: {
        p1: `तारा कूट (3 अंक) ${bNak} और ${gNak} नक्षत्रों के बीच की दूरी से दंपति के भाग्य, स्वास्थ्य और दीर्घायु का मूल्यांकन करता है।`,
        p2: `शुभ तारा बल विवाह के बाद जीवन में आने वाली बाधाओं को कम करता है और दोनों के संयुक्त प्रयासों में भाग्य का सहयोग बढ़ाता है।`,
        tip: `महत्वपूर्ण यात्रा या नया कार्य प्रारंभ करते समय दोनों के अनुकूल तारा बल व शुभ वार का चयन करें।`
      },
      8: {
        p1: `योनि कूट (4 अंक) ${brideName} और ${groomName} के बीच शारीरिक आकर्षण, स्नेह, निकटता और जैविक सामंजस्य का प्रमुख आधार है।`,
        p2: `यह कूट बताता है कि दंपति के बीच रोमांस, भावनात्मक गर्माहट और आपसी संतुष्टि दीर्घकाल तक कितनी जीवंत बनी रहेगी।`,
        tip: `व्यस्त दिनचर्या के बीच भी एक-दूसरे के लिए गुणवत्तापूर्ण समय (Quality Time) निकालना योनि कूट की शुभता को बढ़ाता है।`
      },
      9: {
        p1: `ग्रह मैत्री कूट (5 अंक) ${bRashi} और ${gRashi} राशियों के स्वामियों के बीच की मित्रता को दर्शाता है, जो मानसिक तालमेल की रीढ़ है।`,
        p2: `मजबूत ग्रह मैत्री होने पर पति-पत्नी अच्छे मित्र की तरह हर समस्या का समाधान मिलकर निकालते हैं और वैचारिक मतभेद शीघ्र समाप्त हो जाते हैं।`,
        tip: `किसी भी बड़े विषय पर प्रतिक्रिया देने से पहले शांतिपूर्वक एक-दूसरे का दृष्टिकोण सुनना मानसिक मित्रता को गहरा करता है।`
      },
      10: {
        p1: `गण कूट (6 अंक) देव, मनुष्य और राक्षस गण के माध्यम से ${brideName} और ${groomName} के मूल स्वभाव, प्रतिक्रिया और जीवनशैली का मिलान करता है।`,
        p2: `समान या मित्र गण होने पर दैनिक आदतों और व्यवहार में सहजता रहती है, जबकि भिन्न गण होने पर धैर्य और लचीलेपन से सुंदर संतुलन बनता है।`,
        tip: `क्रोध या तनाव के समय तुरंत बहस न करें; थोड़ी देर शांत रहकर संवाद करने से गण असंतुलन स्वतः शांत हो जाता है।`
      },
      11: {
        p1: `भकूट कूट (7 अंक) ${bRashi} और ${gRashi} राशियों की सापेक्ष स्थिति से पारिवारिक समृद्धि, भावनात्मक स्थिरता और आर्थिक निरंतरता का विचार करता है।`,
        p2: `षडाष्टक, द्विद्वादश या नवपंचम योग का प्रभाव दंपति के धन-संचय, वंशवृद्धि और मानसिक शांति पर सीधा असर डालता है।`,
        tip: `यदि भकूट में बाधा हो तो संयुक्त बजट अनुशासन और गुरुवार/शुक्रवार को दान-पुण्य से शुभ परिणाम प्राप्त होते हैं।`
      },
      12: {
        p1: `नाड़ी कूट (8 अंक) अष्टकूट का सर्वाधिक महत्वपूर्ण भाग है, जो आनुवंशिक स्वास्थ्य, वात-पित्त-कफ प्रकृति और संतान सुख का विश्लेषण करता है।`,
        p2: `भिन्न नाड़ी होने से दंपति की शारीरिक ऊर्जा और संतान का स्वास्थ्य अत्यंत उत्तम रहता है; एक ही नाड़ी होने पर विशेष परिहार व चिकित्सकीय परामर्श उपयोगी होता है।`,
        tip: `स्वस्थ जीवनशैली, सात्विक आहार और आवश्यकता होने पर महामृत्युंजय मंत्र जाप नाड़ी कूट की रक्षा करता है।`
      },
      13: {
        p1: `लग्न कुंडली (D1) का तुलनात्मक अध्ययन ${brideName} (${bLagna} लग्न) और ${groomName} (${gLagna} लग्न) के मूल व्यक्तित्व और जीवन लक्ष्यों की संगति दर्शाता है।`,
        p2: `जब दोनों के लग्न परस्पर केंद्र, त्रिकोण या 3-11 अक्ष में होते हैं तो जीवन की दिशा और व्यावहारिक निर्णयों में स्वाभाविक एकता बनी रहती है।`,
        tip: `एक-दूसरे के मूल स्वभाव को बदलने के बजाय उसकी ताकत को पहचानकर आगे बढ़ें।`
      },
      14: {
        p1: `नवांश कुंडली (D9) वैवाहिक जीवन की वास्तविक गहराई, धर्म और विवाह के बाद के भाग्योदय का सबसे प्रामाणिक दर्पण है।`,
        p2: `लग्न कुंडली की तुलना में नवांश में ग्रहों की उच्चता और सप्तमेश की स्थिति यह स्पष्ट करती है कि समय के साथ दांपत्य प्रेम कितना परिपक्व होगा।`,
        tip: `नवांश के शुभ ग्रहों को बल देने हेतु धार्मिक अनुशासन और गुरुजनों का आशीर्वाद सदैव लाभकारी रहता है।`
      },
      15: {
        p1: `सप्तम भाव (कलत्र भाव) और सप्तमेश का विश्लेषण ${brideName} और ${groomName} के दांपत्य सुख, जीवनसाथी के प्रति समर्पण और साझेदारी की गुणवत्ता बताता है।`,
        p2: `सप्तम भाव पर गुरु या शुक्र की शुभ दृष्टि विवाह को दीर्घायु, सम्मानजनक और भावनात्मक रूप से संतोषप्रद बनाती है।`,
        tip: `दांपत्य जीवन में पारदर्शिता और एक-दूसरे की सार्वजनिक प्रशंसा सप्तम भाव को अत्यंत शुभ बनाती है।`
      },
      16: {
        p1: `मांगलिक (कुज) दोष विश्लेषण में दोनों कुंडलियों में मंगल की स्थिति (भाव 1, 2, 4, 7, 8, 12) और उसके शास्त्रीय परिहार की जांच की गई है।`,
        p2: `मंगल जीवन में ऊर्जा, साहस और सुरक्षा का कारक है; जब दोनों कुंडलियों में मंगल का स्तर संतुलित होता है तो दांपत्य जीवन में उत्साह और निष्ठा बढ़ती है।`,
        tip: `मंगलवार को हनुमान चालीसा पाठ और गुड़-मसूर का दान मंगल ऊर्जा को सदैव सकारात्मक दिशा में रखता है।`
      },
      17: {
        p1: `स्त्री जातक के शास्त्रीय नियमों के अंतर्गत ${brideName} की कुंडली में गुरु (पति कारक), शुक्र, सप्तम और अष्टम भाव के सौभाग्य योगों का अध्ययन किया गया है।`,
        p2: `यह विश्लेषण विवाह के बाद वधू के मान-सम्मान, पारिवारिक सुख, संतान सौभाग्य और आत्मिक संतुष्टि की स्पष्ट तस्वीर प्रस्तुत करता है।`,
        tip: `गुरुवार को केले के वृक्ष की पूजा और माँ गौरी की आराधना अखंड सौभाग्य व पारिवारिक सुख बढ़ाती है।`
      },
      18: {
        p1: `संयुक्त आर्थिक समृद्धि एवं धन योग के अंतर्गत दोनों कुंडलियों के द्वितीय (संचित धन), नवम (भाग्य) और एकादश (आय) भावों का समन्वय देखा गया है।`,
        p2: `विवाह के बाद ${brideName} और ${groomName} के साझा प्रयासों से आय के नए अवसर, संपत्ति निर्माण और पारिवारिक समृद्धि में निरंतर वृद्धि के योग हैं।`,
        tip: `संयुक्त बचत लक्ष्य तय करें और बड़े निवेश से पहले दोनों की सहमति व वित्तीय सलाह अवश्य लें।`
      },
      19: {
        p1: `संतान सुख एवं वंशवृद्धि के लिए दोनों कुंडलियों के पंचम भाव, पंचमेश तथा गुरु की शुभ स्थिति का तुलनात्मक अध्ययन किया गया है।`,
        p2: `शुभ गुरु और संतुलित नाड़ी बल बुद्धिमान, स्वस्थ एवं संस्कारी संतान प्राप्ति तथा पारिवारिक आनंद का प्रबल संकेत देता है।`,
        tip: `संतान योजना के समय स्वास्थ्य अनुशासन और संतान गोपाल स्तोत्र का पाठ विशेष रूप से शुभ रहता है।`
      },
      20: {
        p1: `स्वास्थ्य, जीवन शक्ति एवं दीर्घायु विश्लेषण में लग्न, अष्टम भाव और शनि-मंगल के प्रभावों का सूक्ष्म आकलन किया गया है।`,
        p2: `यह अध्याय बताता है कि दंपति को किन मौसमी या तनाव-संबंधी सावधानियों को अपनाकर दीर्घकालिक स्वस्थ जीवन जीना चाहिए।`,
        tip: `प्रातःकालीन योग, सात्विक भोजन और नियमित स्वास्थ्य जांच दोनों की जीवन शक्ति को मजबूत रखती है।`
      },
      21: {
        p1: `दशा एवं गोचर समन्वय (10-वर्षीय समयरेखा) में ${brideName} और ${groomName} की महादशा-अंतर्दशा के स्वर्णिम वर्षों और सावधानी वाले वर्षों को चिह्नित किया गया है।`,
        p2: `जब दोनों के अनुकूल ग्रह एक साथ सक्रिय होते हैं, तब विवाह, गृह-प्रवेश, पदोन्नति और संतान सुख जैसे बड़े शुभ कार्य सहजता से सिद्ध होते हैं।`,
        tip: `नीचे दी गई 10-वर्षीय तालिका के स्वर्णिम वर्षों में बड़े निवेश व पारिवारिक निर्णयों की योजना बनाएं।`
      },
      22: {
        p1: `करियर एवं पारिवारिक जीवन संतुलन में दशम भाव (कर्म) और चतुर्थ भाव (गृहस्थ सुख) के बीच सामंजस्य का विश्लेषण किया गया है।`,
        p2: `आपसी सहयोग से दोनों अपने-अपने करियर में उन्नति करते हुए घर के भावनात्मक वातावरण को भी अत्यंत मधुर बनाए रख सकते हैं।`,
        tip: `सप्ताह में कम से कम एक दिन केवल परिवार और जीवनसाथी के साथ व्यतीत करने का नियम बनाएं।`
      },
      23: {
        p1: `पारिवारिक सामंजस्य, ससुराल पक्ष और सामाजिक प्रतिष्ठा के संदर्भ में दोनों के द्वितीय और चतुर्थ भाव की शुभता का मूल्यांकन किया गया है।`,
        p2: `बड़े-बुजुर्गों का सम्मान और स्पष्ट पारिवारिक मर्यादाएं दोनों कुलों के बीच स्थायी प्रेम और प्रतिष्ठा बढ़ाती हैं।`,
        tip: `पारिवारिक विवादों को घर के भीतर शांति से सुलझाएं और बाहरी हस्तक्षेप से सदैव बचें।`
      },
      24: {
        p1: `वैदिक उपाय एवं शुभ विवाह मुहूर्त मार्गदर्शिका में ${brideName} और ${groomName} के लिए सरल, प्रामाणिक मंत्र, दान और वास्तु सुझाव संकलित किए गए हैं।`,
        p2: `श्रद्धा और नियमितता से किए गए सरल उपाय किसी भी ग्रह बाधा को शांत कर दांपत्य जीवन में सुख-शांति लाते हैं।`,
        tip: `नीचे दी गई वर, वधू एवं संयुक्त उपाय सूची को सरल दैनिक अभ्यास के रूप में अपनाएं।`
      },
      25: {
        p1: `अंतिम वैदिक आशीर्वाद एवं 25 व्यक्तिगत युगल प्रश्नोत्तर के इस समापन अध्याय में ${brideName} और ${groomName} के वैवाहिक जीवन से जुड़े सभी प्रमुख प्रश्नों के उत्तर दिए गए हैं।`,
        p2: `${gunaTotal}/36 गुण मिलान और ${successProb}% अनुकूलता के साथ यह रिपोर्ट आपके सुखद, समृद्ध और दीर्घायु दांपत्य जीवन की मंगलकामना करती है।`,
        tip: `प्रेम, विश्वास, क्षमा और संवाद—यही चार स्तंभ हर वैदिक विवाह को आजीवन स्वर्ग जैसा बनाते हैं।`
      }
    };

    const CHAPTER_TOPICS_EN = {
      2: {
        p1: `From an executive Jyotish standpoint, ${brideName} (${bLagna} Lagna, ${bRashi} Moon) and ${groomName} (${gLagna} Lagna, ${gRashi} Moon) record ${gunaTotal}/36 Ashtakoota points with a ${successProb}% overall compatibility quotient.`,
        p2: `This chapter synthesizes the entire 25-page assessment—weighing Guna Milan strength, planetary friendship, and long-term marital durability together.`,
        tip: `Base the final decision not on raw points alone, but on the combined strength of D9 Navamsha, the 7th house, and shared family values.`
      },
      3: {
        p1: `Astronomical birth profiling anchors ${brideName} in ${bNak} Nakshatra and ${groomName} in ${gNak} Nakshatra, computed via sidereal Lahiri coordinates.`,
        p2: `The exact Lagna and lunar degrees reveal how their daily rhythms, communication styles, and household priorities naturally interlock.`,
        tip: `Always verify exact birth times from official birth records before finalizing auspicious wedding Muhurta timings.`
      },
      4: {
        p1: `The 36-point Ashtakoota Matrix evaluates Varna, Vashya, Tara, Yoni, Graha Maitri, Gana, Bhakoot, and Nadi, totaling ${gunaTotal}/36 for this union.`,
        p2: `High-scoring Kootas represent effortless areas of harmony, while lower-scoring Kootas pinpoint where conscious patience builds lasting strength.`,
        tip: `Focus early communication on the lower-scoring Kootas so minor differences never grow into long-term friction.`
      },
      5: {
        p1: `Varna Koota (1 point) reflects spiritual maturity, ego balance, and shared sense of duty between ${brideName} and ${groomName}.`,
        p2: `In classical Jyotish, Varna measures intellectual outlook and willingness to grow together rather than rigid social hierarchy.`,
        tip: `Set ego aside during joint decisions and honor each other's perspective equally to keep Varna energy harmonious.`
      },
      6: {
        p1: `Vashya Koota (2 points) measures natural magnetism, mutual influence, and effortless warmth between ${brideName} and ${groomName}.`,
        p2: `Balanced Vashya indicates that neither partner feels dominated, allowing affection and cooperation to flow naturally.`,
        tip: `Choose encouragement and mutual trust over control so both partners feel deeply respected.`
      },
      7: {
        p1: `Tara Koota (3 points) calculates the natal star distance between ${bNak} and ${gNak} to gauge joint fortune, vitality, and auspiciousness.`,
        p2: `Favorable Tara strength cushions the couple against unexpected setbacks and amplifies luck in shared endeavors.`,
        tip: `Begin major family milestones and journeys on days aligned with favorable Tara Bala for both partners.`
      },
      8: {
        p1: `Yoni Koota (4 points) examines physical chemistry, tenderness, and biological affinity between ${brideName} and ${groomName}.`,
        p2: `Strong Yoni alignment sustains romantic warmth, emotional closeness, and mutual fulfillment across decades of married life.`,
        tip: `Protect dedicated couple time amidst busy work schedules to keep romance and intimacy vibrant.`
      },
      9: {
        p1: `Graha Maitri (5 points) evaluates planetary friendship between ${bRashi} and ${gRashi} Moon lords—the backbone of mental compatibility.`,
        p2: `When lunar lords are friendly, the couple acts as true best friends who resolve disagreements quickly through calm reasoning.`,
        tip: `Listen fully before reacting during disagreements; friendship is the strongest anchor of a lasting marriage.`
      },
      10: {
        p1: `Gana Koota (6 points) compares Deva, Manushya, and Rakshasa temperaments to assess behavioral sync between ${brideName} and ${groomName}.`,
        p2: `Aligned Ganas bring easygoing daily habits, while contrasting Ganas thrive when both partners practice flexibility and empathy.`,
        tip: `Pause before speaking in moments of anger—a five-minute cool-down effortlessly neutralizes Gana friction.`
      },
      11: {
        p1: `Bhakoot Koota (7 points) studies the relative sign axis of ${bRashi} and ${gRashi} for emotional continuity, prosperity, and family growth.`,
        p2: `Constructive Bhakoot alignment strengthens financial flow, domestic peace, and shared long-term ambition.`,
        tip: `Maintain transparent joint budgeting and regular savings habits to maximize Bhakoot prosperity.`
      },
      12: {
        p1: `Nadi Koota (8 points) is the most vital Ashtakoota factor, assessing physiological constitution (Vata-Pitta-Kapha), immunity, and progeny.`,
        p2: `Distinct Nadis promote vibrant health and healthy children; same-Nadi matches benefit from classical cancellation checks and wellness care.`,
        tip: `Prioritize balanced nutrition, yoga, and Maha Mrityunjaya chanting if Nadi Dosha is present.`
      },
      13: {
        p1: `D1 Lagna comparison between ${brideName} (${bLagna}) and ${groomName} (${gLagna}) reveals how their core personalities and life directions align.`,
        p2: `Supportive Lagna axes foster shared practical goals, mutual admiration, and steady partnership momentum.`,
        tip: `Celebrate each other's natural strengths instead of trying to reshape core personality traits.`
      },
      14: {
        p1: `The D9 Navamsha chart reveals the deeper spiritual maturity, dharma, and post-marriage fortune of ${brideName} and ${groomName}.`,
        p2: `Strong benefics and dignified 7th lords in D9 ensure that love deepens and matures beautifully over the years.`,
        tip: `Uphold ethical commitments and seek elders' blessings to activate the highest blessings of the Navamsha chart.`
      },
      15: {
        p1: `Kalatra Bhava (7th House & 7th Lord) diagnostics evaluate marital happiness, loyalty, and partnership balance for both horoscopes.`,
        p2: `Benefic aspects from Jupiter or Venus onto the 7th house protect the marriage with grace, respect, and enduring affection.`,
        tip: `Practice openness and appreciate your spouse warmly in both private and social settings.`
      },
      16: {
        p1: `Manglik (Kuja) Dosha synchronization checks Mars across Houses 1, 2, 4, 7, 8, and 12 in both charts along with classical cancellations.`,
        p2: `Balanced Martian energy channels passion into courage, protection, and shared ambition rather than impulsive friction.`,
        tip: `Reciting Hanuman Chalisa on Tuesdays and channeling energy into fitness or shared goals keeps Mars constructive.`
      },
      17: {
        p1: `Classical Stri Jataka principles examine Jupiter (husband significator), Venus, and the 7th/8th houses in ${brideName}'s chart for Saubhagya and fulfillment.`,
        p2: `These indicators highlight domestic dignity, emotional security, and long-term prosperity within the marital home.`,
        tip: `Honoring Goddess Gauri and maintaining a peaceful prayer corner enhances lifelong domestic grace.`
      },
      18: {
        p1: `Joint Financial Synergy examines the 2nd (savings), 9th (fortune), and 11th (gains) houses of both ${brideName} and ${groomName}.`,
        p2: `Combined planetary influences point toward steady post-marriage income growth, shared asset creation, and long-term financial security.`,
        tip: `Set shared annual savings goals and make major property or equity decisions with mutual transparency.`
      },
      19: {
        p1: `Progeny & Family Lineage evaluates the 5th house, 5th lord, and Jupiter's blessings across both horoscopes.`,
        p2: `Supportive Jupiterian and Nadi alignment favors healthy, bright children and a joyful, nurturing home environment.`,
        tip: `Combine mindful wellness routines with Santana Gopala mantra recitation for auspicious progeny blessings.`
      },
      20: {
        p1: `Longevity & Health Synergy reviews the Lagna, 8th house, and Saturn-Mars balance to safeguard physical and mental well-being.`,
        p2: `Proactive stress management and shared healthy habits ensure sustained vitality through every decade of married life.`,
        tip: `Schedule regular wellness checkups and practice daily morning walks or pranayama together.`
      },
      21: {
        p1: `Dasha & Transit Synchronization maps the next 10 years of Golden Years and Caution Years for ${brideName} and ${groomName}.`,
        p2: `When benefic Dashas and Jupiter transits align for both partners, major milestones like home purchase and career leaps manifest smoothly.`,
        tip: `Use the 10-Year Timeline table below to time investments during Golden Years and stay conservative during Caution Years.`
      },
      22: {
        p1: `Career & Domestic Balance assesses the 10th-house (profession) and 4th-house (home peace) axis for both partners.`,
        p2: `Mutual encouragement allows both partners to thrive professionally while keeping home life warm and grounded.`,
        tip: `Protect at least one unplugged family evening every week to nurture emotional closeness.`
      },
      23: {
        p1: `Family Harmony & In-Laws Dynamics reviews the 2nd and 4th houses to gauge extended family warmth and social prestige.`,
        p2: `Respecting elders while maintaining healthy couple boundaries keeps both families united and supportive.`,
        tip: `Resolve couple matters privately with kindness and avoid third-party interference.`
      },
      24: {
        p1: `Customized Vedic Remedies & Muhurta Checklist compiles authentic, practical mantras, charity, and Vastu steps for ${brideName} and ${groomName}.`,
        p2: `Simple, consistent spiritual habits harmonize planetary energies far more effectively than expensive rituals.`,
        tip: `Follow the Bride, Groom, and Joint Couple remedies checklist below with calm devotion.`
      },
      25: {
        p1: `This concluding chapter brings together the final Vedic verdict and 25 Personalized Couple Q&As for ${brideName} and ${groomName}.`,
        p2: `With ${gunaTotal}/36 Guna Milan and ${successProb}% overall compatibility, we wish this union lifelong harmony, prosperity, and joy.`,
        tip: `Love, trust, patience, and honest dialogue remain the four timeless pillars of an extraordinary marriage.`
      }
    };

    const defaultHi = {
      p1: `इस अध्याय (${pg.subTitle || pg.title}) में ${brideName} (${bLagna} लग्न, ${bRashi} राशि) और ${groomName} (${gLagna} लग्न, ${gRashi} राशि) की कुंडली के विशिष्ट ग्रह-योगों एवं भाव-संबंधों का व्यावहारिक विश्लेषण किया गया है।`,
      p2: `दोनों के संयुक्त ग्रह प्रभाव (${gunaTotal}/36 गुण, ${successProb}% अनुकूलता) के अनुसार इस विषय में दीर्घकालिक स्थिरता, पारस्परिक सहयोग और समयबद्ध योजना से श्रेष्ठ परिणाम प्राप्त होंगे।`,
      tip: `${pg.subTitle || pg.title} के सर्वोत्तम फल के लिए अनुकूल महादशा व गुरु-शुक्र गोचर में प्रमुख निर्णय लें तथा पारस्परिक संवाद बनाए रखें।`
    };
    const defaultEn = {
      p1: `In this chapter (${pg.title}), the specific planetary combinations and house dynamics of ${brideName} (${bLagna} Lagna, ${bRashi} Moon) and ${groomName} (${gLagna} Lagna, ${gRashi} Moon) are evaluated in detail.`,
      p2: `With a combined foundation of ${gunaTotal}/36 Ashtakoota points and ${successProb}% compatibility, steady cooperation and mindful timing unlock the highest potential of this domain.`,
      tip: `Align major decisions related to ${pg.title} with favorable Jupiter/Venus transits and open partner dialogue.`
    };

    const topic = isHi ? (CHAPTER_TOPICS_HI[pg.pageNumber] || defaultHi) : (CHAPTER_TOPICS_EN[pg.pageNumber] || defaultEn);

    return (
      <div className="mt-6 space-y-5">
        {/* Page 2: Visual 6-Pillar Compatibility Score Bars */}
        {pg.pageNumber === 2 && (() => {
          const base = Math.max(45, Math.min(96, successProb || Math.round((gunaTotal / 36) * 100)));
          const pillars = [
            { label: isHi ? 'भावनात्मक सामंजस्य (Emotional Bonding)' : 'Emotional Bonding', score: Math.min(98, base + 4), color: 'bg-rose-500' },
            { label: isHi ? 'आर्थिक एवं समृद्धि योग (Financial Synergy)' : 'Financial Synergy', score: Math.min(96, base + 2), color: 'bg-amber-500' },
            { label: isHi ? 'स्वास्थ्य एवं दीर्घायु (Longevity & Health)' : 'Longevity & Health', score: Math.min(97, base + 5), color: 'bg-emerald-500' },
            { label: isHi ? 'संतान एवं पारिवारिक सुख (Progeny & Family)' : 'Progeny & Family', score: Math.min(95, base + 1), color: 'bg-indigo-500' },
            { label: isHi ? 'रोमांस एवं आकर्षण (Romance & Intimacy)' : 'Romance & Intimacy', score: Math.min(96, base + 3), color: 'bg-pink-500' },
            { label: isHi ? 'आध्यात्मिक एवं धार्मिक एकता (Spiritual Alignment)' : 'Spiritual Alignment', score: Math.min(97, base + 4), color: 'bg-violet-500' }
          ];
          return (
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
              <h4 className="font-serif font-extrabold text-slate-900 text-base border-b border-slate-100 pb-2">
                📊 {isHi ? '6-स्तंभ अनुकूलता स्कोरकार्ड (Visual Compatibility Scorecard)' : '6-Pillar Visual Compatibility Scorecard'}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {pillars.map((pl) => (
                  <div key={pl.label} className="space-y-1">
                    <div className="flex justify-between text-xs font-bold text-slate-700">
                      <span>{pl.label}</span>
                      <span className="text-slate-900">{pl.score}%</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${pl.color}`} style={{ width: `${pl.score}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}

        {/* Page 13 & Page 14: Side-by-Side North Indian Lagna (D1) & Navamsha (D9) Charts */}
        {(pg.pageNumber === 13 || pg.pageNumber === 14) && (() => {
          const isD9 = pg.pageNumber === 14;
          const SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
          const signNumOf = (name, offset = 0) => {
            const idx = SIGNS.findIndex(s => s.toLowerCase() === String(name || '').toLowerCase());
            return (((idx >= 0 ? idx : 0) + offset) % 12) + 1;
          };
          const bStart = signNumOf(report?.bride_chart?.ascendant || report?.bride?.ascendant || 'Aries', isD9 ? 4 : 0);
          const gStart = signNumOf(report?.groom_chart?.ascendant || report?.groom?.ascendant || 'Libra', isD9 ? 4 : 0);
          const hCoords = [
            [160, 74], [80, 36], [36, 80], [78, 160],
            [36, 240], [80, 284], [160, 246], [240, 284],
            [284, 240], [242, 160], [284, 80], [240, 36]
          ];
          const renderDiamond = (title, startNum, moonSignName) => {
            const mNum = signNumOf(moonSignName, 0);
            return (
              <div className="p-4 rounded-2xl bg-white border border-amber-200 text-center shadow-xs">
                <div className="font-serif font-extrabold text-sm text-slate-900 mb-2">{title}</div>
                <svg viewBox="0 0 320 320" width="230" height="230" className="mx-auto bg-white border border-slate-800">
                  <rect x="0" y="0" width="320" height="320" fill="#ffffff" stroke="#0f3557" strokeWidth="2" />
                  <line x1="0" y1="0" x2="320" y2="320" stroke="#0f3557" strokeWidth="1.4" />
                  <line x1="320" y1="0" x2="0" y2="320" stroke="#0f3557" strokeWidth="1.4" />
                  <polygon points="160,0 320,160 160,320 0,160" fill="none" stroke="#0f3557" strokeWidth="1.5" />
                  {hCoords.map(([x, y], i) => {
                    const sNum = ((startNum - 1 + i) % 12) + 1;
                    const tag = i === 0 ? (isHi ? 'लग्न' : 'Asc') : (sNum === mNum ? (isHi ? 'चं' : 'Mo') : '');
                    return (
                      <g key={i}>
                        <text x={x} y={y - 5} textAnchor="middle" fontSize="11" fontWeight="700" fill="#64748b">{sNum}</text>
                        {tag && <text x={x} y={y + 12} textAnchor="middle" fontSize="12" fontWeight="800" fill="#0f3557">{tag}</text>}
                      </g>
                    );
                  })}
                </svg>
              </div>
            );
          };
          return (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {renderDiamond(
                isD9 ? `${brideName} — ${isHi ? 'नवांश कुंडली (D9)' : 'Navamsha Chart (D9)'}` : `${brideName} — ${isHi ? 'लग्न कुंडली (D1)' : 'Lagna Chart (D1)'}`,
                bStart,
                report?.bride_chart?.moon_sign || report?.bride?.moon_sign
              )}
              {renderDiamond(
                isD9 ? `${groomName} — ${isHi ? 'नवांश कुंडली (D9)' : 'Navamsha Chart (D9)'}` : `${groomName} — ${isHi ? 'लग्न कुंडली (D1)' : 'Lagna Chart (D1)'}`,
                gStart,
                report?.groom_chart?.moon_sign || report?.groom?.moon_sign
              )}
            </div>
          );
        })()}

        {/* Page 19: Couple's Golden Years & Caution Years 10-Year Timeline */}
        {pg.pageNumber === 19 && (() => {
          const y0 = new Date().getFullYear();
          const rows = [
            { yrs: `${y0} – ${y0 + 1}`, type: 'golden', tag: isHi ? 'स्वर्णिम वर्ष (Golden)' : 'Golden Period', focus: isHi ? 'विवाह, पारिवारिक समन्वय एवं नए आरंभ के लिए अत्यंत शुभ।' : 'Highly auspicious for marriage, bonding, and new beginnings.' },
            { yrs: `${y0 + 2} – ${y0 + 3}`, type: 'golden', tag: isHi ? 'स्वर्णिम वर्ष (Golden)' : 'Golden Period', focus: isHi ? 'करियर उन्नति, आय वृद्धि एवं वाहन/संपत्ति योजना।' : 'Strong career growth, income expansion, and asset planning.' },
            { yrs: `${y0 + 4} – ${y0 + 5}`, type: 'caution', tag: isHi ? 'सावधानी वर्ष (Caution)' : 'Caution Phase', focus: isHi ? 'बजट अनुशासन, स्वास्थ्य देखभाल और अनावश्यक विवाद से बचाव।' : 'Maintain budget discipline, health care, and calm communication.' },
            { yrs: `${y0 + 6} – ${y0 + 7}`, type: 'golden', tag: isHi ? 'स्वर्णिम वर्ष (Golden)' : 'Golden Period', focus: isHi ? 'गृह-निर्माण, संतान सुख एवं दीर्घकालिक वित्तीय स्थिरता।' : 'Favorable for home purchase, family milestones, and wealth.' },
            { yrs: `${y0 + 8} – ${y0 + 9}`, type: 'golden', tag: isHi ? 'स्वर्णिम वर्ष (Golden)' : 'Golden Period', focus: isHi ? 'सामाजिक प्रतिष्ठा, विदेश यात्रा एवं आध्यात्मिक उन्नति।' : 'Social recognition, travel opportunities, and spiritual growth.' }
          ];
          return (
            <div className="p-5 rounded-2xl bg-white border border-indigo-200 shadow-xs space-y-3">
              <h4 className="font-serif font-extrabold text-indigo-950 text-base border-b border-indigo-100 pb-2">
                🗓️ {isHi ? 'युगल 10-वर्षीय स्वर्णिम एवं सावधानी समयरेखा (Golden & Caution Years)' : "Couple's 10-Year Golden & Caution Years Timeline"}
              </h4>
              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="bg-indigo-900 text-white text-left">
                      <th className="p-2.5 border border-indigo-900">{isHi ? 'वर्ष अवधि' : 'Years'}</th>
                      <th className="p-2.5 border border-indigo-900">{isHi ? 'श्रेणी' : 'Phase'}</th>
                      <th className="p-2.5 border border-indigo-900">{isHi ? 'प्रमुख फल एवं सुझाव' : 'Key Focus & Guidance'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => (
                      <tr key={r.yrs} className="even:bg-slate-50">
                        <td className="p-2.5 border border-slate-200 font-bold text-slate-900 whitespace-nowrap">{r.yrs}</td>
                        <td className="p-2.5 border border-slate-200 whitespace-nowrap">
                          <span className={`px-2 py-0.5 rounded-full font-bold text-[11px] ${r.type === 'golden' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                            {r.tag}
                          </span>
                        </td>
                        <td className="p-2.5 border border-slate-200 text-slate-700">{r.focus}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })()}

        {/* Page 24: Customized Vedic Remedies & Couple's Muhurta Checklist */}
        {pg.pageNumber === 24 && (
          <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-50/80 via-white to-emerald-50/50 border border-amber-200 space-y-4">
            <h4 className="font-serif font-extrabold text-amber-950 text-base border-b border-amber-200 pb-2">
              🕉️ {isHi ? 'व्यक्तिगत वैदिक उपाय एवं विवाह मुहूर्त चेकलिस्ट' : "Customized Vedic Remedies & Couple's Muhurta Checklist"}
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs leading-relaxed">
              <div className="p-3.5 rounded-xl bg-white border border-rose-200">
                <div className="font-extrabold text-rose-800 mb-1.5">🌸 {isHi ? `वधू (${brideName}) हेतु` : `For Bride (${brideName})`}</div>
                <p className="text-slate-700">{isHi ? 'गुरुवार को हल्दी तिलक, माँ गौरी की पूजा एवं "ॐ गौरी शंकराय नमः" का 11 बार जप करें।' : 'Honor Goddess Gauri on Fridays, wear soft yellow/cream on Thursdays, and chant "Om Gauri Shankaraya Namah" 11x.'}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-white border border-blue-200">
                <div className="font-extrabold text-blue-800 mb-1.5">🔱 {isHi ? `वर (${groomName}) हेतु` : `For Groom (${groomName})`}</div>
                <p className="text-slate-700">{isHi ? 'मंगलवार को हनुमान चालीसा पाठ, शुक्रवार को श्वेत वस्तु दान एवं सूर्य को जल अर्पित करें।' : 'Recite Hanuman Chalisa on Tuesdays, offer morning water to the Sun, and practice Friday charity.'}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-white border border-emerald-200">
                <div className="font-extrabold text-emerald-800 mb-1.5">💑 {isHi ? 'संयुक्त युगल उपाय' : 'Together as a Couple'}</div>
                <p className="text-slate-700">{isHi ? 'घर के ईशान कोण में दीपक जलाएं, दक्षिण-पश्चिम में शयनकक्ष रखें और पूर्णिमा पर अन्नदान करें।' : 'Light a ghee lamp in the North-East, keep the master bedroom in the South-West, and offer food charity on Purnima.'}</p>
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-white border border-amber-200 text-xs text-slate-700">
              <strong className="text-amber-900 block mb-1">✅ {isHi ? 'विवाह मुहूर्त चेकलिस्ट:' : 'Auspicious Vivah Muhurta Checklist:'}</strong>
              {isHi
                ? '1. दोनों का शुद्ध तारा बल व चंद्र बल • 2. गुरु एवं शुक्र अस्त (Combust) न हों • 3. सप्तम एवं अष्टम भाव शुद्ध लग्न मुहूर्त • 4. राहुकाल व भद्रा का त्याग।'
                : '1. Clean Tara Bala & Chandra Bala for both • 2. Jupiter & Venus free from combustion (Asta) • 3. Pure 7th/8th house in Muhurta Lagna • 4. Avoid Rahu Kaal & Bhadra.'}
            </div>
          </div>
        )}

        <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-50/70 via-white to-slate-50 border border-amber-200/80 space-y-3 text-[15px] leading-relaxed text-slate-800">
          <div className="flex items-center justify-between border-b border-amber-200/70 pb-2">
            <h4 className="font-serif font-extrabold text-amber-900 text-base">
              ✦ {isHi ? `वर-वधू विशेष विश्लेषण — ${pg.subTitle || pg.title}` : `Bride & Groom Analysis — ${pg.title}`}
            </h4>
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 bg-amber-100 px-2.5 py-0.5 rounded-full">
              {aiHybridData[reportLang]?.chapters?.[String(pg.pageNumber)]
                ? (isHi ? `✨ AI हाइब्रिड • अध्याय ${pg.pageNumber}` : `✨ AI Hybrid • Chapter ${pg.pageNumber}`)
                : (isHi ? `अध्याय ${pg.pageNumber}` : `Chapter ${pg.pageNumber}`)}
            </span>
          </div>
          {aiHybridData[reportLang]?.chapters?.[String(pg.pageNumber)] ? (
            <p className="text-justify whitespace-pre-line">
              {aiHybridData[reportLang].chapters[String(pg.pageNumber)]}
            </p>
          ) : (
            <>
              <p className="text-justify">{topic.p1}</p>
              <p className="text-justify">{topic.p2}</p>
              <p className="text-justify">
                <strong>{isHi ? 'व्यावहारिक मार्गदर्शन:' : 'Practical Guidance:'}</strong> {topic.tip}
              </p>
            </>
          )}
        </div>
      </div>
    );
  };

  // 15 Personalized Couple Q&As dynamically tailored to Bride & Groom's exact matchmaking data (EN & Hindi)
  const renderCouplePersonalizedQA = () => {
    const kootas = report?.guna_milan?.kootas || report?.guna_milan?.details || {};
    const nadiScore = kootas?.nadi?.score ?? kootas?.Nadi?.score ?? null;
    const bhakootScore = kootas?.bhakoot?.score ?? kootas?.Bhakoot?.score ?? null;
    const manglikCompat = report?.manglik?.compatible !== false;
    const nadiOk = nadiScore === null ? gunaTotal >= 20 : Number(nadiScore) > 0;
    const bhakootOk = bhakootScore === null ? gunaTotal >= 20 : Number(bhakootScore) > 0;

    const qaItems = isHi ? [
      ['क्या यह विवाह करना शुभ रहेगा? कुल गुण मिलान क्या संकेत देता है?', `${brideName} और ${groomName} का कुल अष्टकूट गुण मिलान ${gunaTotal}/36 तथा समग्र अनुकूलता ${successProb}% है। ${gunaTotal >= 25 ? 'यह एक अत्यंत शुभ एवं समृद्ध विवाह योग है।' : gunaTotal >= 18 ? 'यह एक संतुलित व स्वीकार्य मिलान है जिसमें आपसी समझ से सुखद दांपत्य जीवन बनता है।' : 'अंक मध्यम हैं, अतः विवाह से पूर्व उचित वैदिक शांति उपाय और पारस्परिक संवाद आवश्यक है।'}`],
      ['क्या वर या वधू की कुंडली में मांगलिक दोष है और क्या उसका परिहार हो रहा है?', manglikCompat ? `${brideName} और ${groomName} की कुंडलियों में मंगल की स्थिति संतुलित है या उसका स्वतः परिहार हो रहा है, अतः मांगलिक बाधा चिंताजनक नहीं है।` : `मंगल की स्थिति में असंतुलन के संकेत हैं; विवाह से पूर्व मंगल शांति पूजा व हनुमान चालीसा पाठ से इसका पूर्ण परिहार संभव है।`],
      ['क्या नाड़ी दोष या भकूट दोष बन रहा है और इसका वैवाहिक जीवन पर क्या प्रभाव पड़ेगा?', `${nadiOk ? 'नाड़ी कूट अनुकूल है, जो उत्तम स्वास्थ्य और संतान सुख का संकेत देता है।' : 'नाड़ी दोष के संकेत हैं, जिसके लिए महामृत्युंजय जप व स्वर्ण/अन्न दान श्रेष्ठ उपाय है।'} ${bhakootOk ? 'भकूट कूट शुभ होने से पारिवारिक समृद्धि बनी रहेगी।' : 'भकूट संतुलन हेतु नियमित संवाद और गुरु-शुक्र उपाय लाभकारी रहेंगे।'}`],
      ['विवाह के बाद पति-पत्नी के बीच मानसिक तालमेल, प्रेम और आपसी समझ कैसी रहेगी?', `${successProb}% समग्र अनुकूलता के साथ ${brideName} और ${groomName} के बीच समय के साथ गहरा भावनात्मक विश्वास और सहयोग विकसित होगा। एक-दूसरे की भावनाओं का सम्मान संबंध को स्थायी मधुरता देगा।`],
      ['ससुराल पक्ष (In-Laws) और दोनों परिवारों के साथ संबंध कैसे रहेंगे?', `दोनों कुंडलियों के चतुर्थ व सप्तम भाव के समन्वय से पारिवारिक वातावरण सौहार्दपूर्ण रहेगा। स्पष्ट सीमाएं और बड़े-बुजुर्गों के प्रति सम्मान से दोनों परिवारों में प्रेम बढ़ेगा।`],
      ['क्या इस विवाह में तलाक (Divorce), अलगाव या गंभीर वैवाहिक तनाव का कोई योग है?', `${gunaTotal >= 18 && manglikCompat ? 'तलाक या गंभीर अलगाव का कोई प्रबल नकारात्मक योग नहीं दिखता। सामान्य मतभेदों को धैर्य और संवाद से आसानी से सुलझाया जा सकता है।' : 'कभी-कभी वैचारिक मतभेद उभर सकते हैं; अहंकार से बचकर खुले संवाद और वैदिक उपायों से दांपत्य जीवन सुरक्षित रहेगा।'}`],
      ['विवाह के बाद वर और वधू के करियर व आर्थिक स्थिति में कैसा बदलाव आएगा?', `विवाह के पश्चात संयुक्त भाग्य उदय (Post-Marriage Fortune) के सकारात्मक संकेत हैं। ${brideName} और ${groomName} के आपसी सहयोग से आय के नए स्रोत और करियर में स्थिरता आएगी।`],
      ['क्या इस जोड़ी के लिए संतान सुख (Progeny) का योग शुभ और मजबूत है?', `${nadiOk ? 'नाड़ी और पंचम भाव के शुभ समन्वय से स्वस्थ, बुद्धिमान और आज्ञाकारी संतान का उत्तम योग बनता है।' : 'संतान सुख हेतु स्वास्थ्य देखभाल और संतान गोपाल मंत्र का पाठ विशेष रूप से शुभ फलदायी रहेगा।'}`],
      ['क्या विवाह के बाद अपना घर, ज़मीन या वाहन खरीदने का योग बनेगा?', `चतुर्थ भाव और शुक्र-मंगल के संयुक्त प्रभाव से विवाह के 3–7 वर्षों के भीतर अचल संपत्ति, भवन या वाहन सुख की प्रबल संभावना है।`],
      ['क्या इस जोड़ी के लिए विदेश यात्रा या विदेश में बसने का योग है?', `नवम और द्वादश भाव के सक्रिय होने पर इस जोड़ी को विदेश यात्रा, हनीमून या अंतरराष्ट्रीय करियर अवसरों का लाभ मिल सकता है।`],
      ['विवाह के बाद दोनों का स्वास्थ्य और दीर्घायु कैसा रहेगा?', `संयुक्त कुंडली मिलान में जीवन शक्ति संतुलित है। नियमित योग, सात्विक आहार और तनाव प्रबंधन से दोनों का स्वास्थ्य उत्तम रहेगा।`],
      ['विवाह के शुरुआती 3–5 वर्ष कैसे रहेंगे और किन बातों में सावधानी रखनी चाहिए?', `शुरुआती 3–5 वर्ष आपसी तालमेल और नई जिम्मेदारियों को समझने के होते हैं। वित्तीय पारदर्शिता और तीसरे व्यक्ति के हस्तक्षेप से दूरी बनाए रखना सबसे महत्वपूर्ण है।`],
      ['आने वाले 10 वर्षों में महादशा और गोचर के अनुसार सबसे शुभ समय कौन सा है?', `आगामी 10 वर्षों में गुरु एवं शुक्र के शुभ गोचर तथा अनुकूल अंतर्दशाएं संपत्ति, संतान और करियर में बड़े शुभ अवसर लेकर आएंगी।`],
      ['दांपत्य जीवन को सुखी, शांत और समृद्ध बनाने के लिए सबसे सरल वैदिक उपाय क्या हैं?', `शुक्रवार को माँ लक्ष्मी की आराधना, गुरुवार को केले के वृक्ष की पूजा, घर के ईशान कोण को स्वच्छ रखना तथा प्रतिदिन साथ में कुछ मिनट शांत संवाद करना सर्वोत्तम उपाय है।`],
      ['विवाह के लिए शुभ समय और अंतिम ज्योतिषीय सलाह क्या है?', `${brideName} और ${groomName} की जोड़ी के लिए ${gunaTotal >= 18 ? 'यह संबंध शुभ एवं अनुमोदित है।' : 'सचेत मार्गदर्शन और शांति उपायों के साथ आगे बढ़ना उचित है।'} किसी योग्य आचार्य से शुभ विवाह मुहूर्त निकलवाकर आगे बढ़ें।`],
      ['विवाह के बाद रोमांस, आकर्षण और शारीरिक सामंजस्य (Yoni & Venus) कैसा रहेगा?', `योनि कूट और शुक्र के संयुक्त प्रभाव से ${brideName} और ${groomName} के बीच स्वाभाविक आकर्षण, स्नेह और मधुर दांपत्य सुख बना रहेगा।`],
      ['क्या इस संबंध में आपसी विश्वास, निष्ठा और पारदर्शिता मजबूत रहेगी?', `सप्तम भाव और गुरु-चंद्र के शुभ प्रभाव से दोनों के बीच ईमानदारी, निष्ठा और पारस्परिक विश्वास मजबूत रहेगा। खुले संवाद से किसी भी भ्रम को आसानी से दूर किया जा सकता है।`],
      ['क्या वर और वधू साथ मिलकर कोई व्यापार (Joint Business) या आर्थिक परियोजना कर सकते हैं?', `दशम और एकादश भाव के समन्वय से दोनों मिलकर व्यापार या निवेश योजनाएं सफलतापूर्वक चला सकते हैं, बशर्ते जिम्मेदारियां और वित्तीय खाते स्पष्ट रहें।`],
      ['विवाह के बाद वधू के करियर, शिक्षा और आत्मनिर्भरता के लिए यह संबंध कितना सहायक रहेगा?', `${brideName} की प्रतिभा, करियर और आत्मनिर्भरता को ${groomName} तथा परिवार का सकारात्मक सहयोग प्राप्त होने के उत्तम योग हैं।`],
      ['घर का वित्तीय प्रबंधन और बचत दोनों मिलकर कैसे बेहतर कर सकते हैं?', `द्वितीय व एकादश भाव के संतुलन हेतु नियमित बचत, आपातकालीन कोष (Emergency Fund) और दीर्घकालिक निवेश की संयुक्त योजना बनाना अत्यंत शुभ रहेगा।`],
      ['दोनों के स्वभाव व क्रोध (Gana Koota & Temperament) में कैसा संतुलन रहेगा?', `गण कूट के अनुसार दोनों के स्वभाव में पूरकता रहेगी। तनाव के क्षणों में एक-दूसरे को शांत होने का समय देना संबंध को सदैव मधुर रखेगा।`],
      ['क्या दोनों के आध्यात्मिक और धार्मिक विचार मेल खाते हैं?', `नवम भाव (धर्म) के शुभ प्रभाव से दोनों में पारंपरिक मूल्यों, पूजा-पाठ और आध्यात्मिक उन्नति के प्रति सम्मानजनक सामंजस्य रहेगा।`],
      ['कठिन दशा या शनि साढ़ेसाती के समय दोनों एक-दूसरे का कितना मजबूत सहारा बनेंगे?', `चुनौतीपूर्ण गोचर या दशा काल में ${brideName} और ${groomName} का आपसी धैर्य और भावनात्मक समर्थन एक-दूसरे के लिए सबसे बड़ा सुरक्षा कवच बनेगा।`],
      ['दंपति के लिए घर और शयनकक्ष का शुभ वास्तु (Vastu) क्या रहेगा?', `दक्षिण-पश्चिम (South-West) दिशा में शयनकक्ष, घर के ईशान कोण में स्वच्छता व पूजा स्थान, तथा कमरे में सौम्य हल्के रंगों का प्रयोग दांपत्य शांति बढ़ाता है।`],
      ['इस जोड़ी के लिए सबसे शुभ रंग, शुभ वार और दैनिक मंत्र कौन से हैं?', `शुभ रंग: हल्का पीला, क्रीम और गुलाबी | शुभ वार: गुरुवार एवं शुक्रवार | दैनिक मंत्र: "ॐ श्रीं ह्रीं क्लीं महालक्ष्म्यै नमः" अथवा "ॐ गौरी शंकराय नमः" का 11 बार जप।`]
    ] : [
      ['Is this marriage auspicious? What does the total Guna Milan score indicate?', `${brideName} and ${groomName} achieve an Ashtakoota score of ${gunaTotal}/36 with an overall compatibility index of ${successProb}%. ${gunaTotal >= 25 ? 'This is a highly auspicious and harmonious match.' : gunaTotal >= 18 ? 'This is a balanced, constructive match with strong long-term potential.' : 'The score is moderate, so conscious communication and Vedic remedies are advised.'}`],
      ['Is Manglik Dosha present for either partner, and is it cancelled/balanced?', manglikCompat ? `Martian energies between ${brideName} and ${groomName} are well-balanced or naturally cancelled, so Manglik Dosha is not a major obstacle.` : `There is a Manglik imbalance; performing Mangal Shanti and reciting Hanuman Chalisa on Tuesdays helps harmonize this energy.`],
      ['Are Nadi or Bhakoot Doshas present, and how will they affect married life?', `${nadiOk ? 'Nadi Koota is favorable, supporting vitality and progeny.' : 'Nadi Dosha is indicated; Maha Mrityunjaya chanting and charity are recommended.'} ${bhakootOk ? 'Bhakoot Koota supports emotional and financial harmony.' : 'Mindful budgeting and mutual patience balance Bhakoot energy.'}`],
      ['How will emotional bonding, love, and mutual understanding be after marriage?', `With ${successProb}% overall compatibility, ${brideName} and ${groomName} can build deep emotional trust, affection, and lifelong companionship through respectful communication.`],
      ['How will relationships with in-laws and both families be?', `The combined 4th and 7th house dynamics favor cordial family ties. Clear boundaries and mutual respect for elders will keep both families united.`],
      ['Is there any risk of divorce, separation, or severe marital discord?', `${gunaTotal >= 18 && manglikCompat ? 'No strong yoga of divorce or permanent separation is indicated. Everyday differences can be resolved calmly through dialogue.' : 'Occasional friction may arise during stressful transits; avoiding ego clashes and practicing patience keeps the bond secure.'}`],
      ['How will career and financial prosperity grow after marriage?', `Post-marriage fortune indicators are supportive. Together, ${brideName} and ${groomName} can multiply career stability, savings, and joint financial milestones.`],
      ['Are the indications for healthy children and progeny strong for this couple?', `${nadiOk ? 'Favorable Nadi and 5th-house alignment strongly support healthy, intelligent children and family joy.' : 'Regular health care and Santana Gopala mantra chanting are auspicious for progeny blessings.'}`],
      ['Will the couple acquire property, home, or vehicles together after marriage?', `Joint 4th-house and Venus-Mars influences support acquiring a home, land, or vehicles within the first 3–7 years of marriage.`],
      ['Does this match support foreign travel or settlement abroad?', `Active 9th and 12th house themes open favorable opportunities for international travel, holidays, or overseas career growth.`],
      ['How will health and longevity be for both partners?', `Overall vitality is steady. Maintaining balanced routines, regular exercise, and stress management supports long-term well-being for both.`],
      ['How will the first 3–5 years of marriage be, and what precautions should be taken?', `The first 3–5 years focus on adjusting rhythms and building shared habits. Keep finances transparent and avoid outside interference in personal decisions.`],
      ['Which periods in the next 10 years are most auspicious as per Dasha & transits?', `Favorable Jupiter and Venus transits over the next decade highlight prime windows for career expansion, property purchase, and family celebrations.`],
      ['What are the best simple Vedic remedies for a peaceful and prosperous married life?', `Worship Goddess Lakshmi on Fridays, honor Jupiter on Thursdays, keep the North-East of the home clean, and practice daily gratitude together.`],
      ['What is the final astrological verdict and guidance for this couple?', `For ${brideName} and ${groomName}, ${gunaTotal >= 18 ? 'this union is astrologically favorable and recommended.' : 'proceeding with mindful guidance and remedies is advised.'} Select an auspicious Vivah Muhurta with a qualified priest.`],
      ['How will romance, attraction, and physical intimacy (Yoni & Venus) be after marriage?', `Combined Yoni Koota and Venusian resonance support natural affection, warmth, and lasting romantic closeness between ${brideName} and ${groomName}.`],
      ['Will trust, loyalty, and transparency remain strong in this marriage?', `Favorable 7th-house and Jupiter-Moon alignment reinforces honesty, devotion, and mutual trust. Open communication keeps misunderstandings away.`],
      ['Can the bride and groom successfully run a joint business or venture together?', `Synergy between their 10th and 11th houses supports joint business or investments when roles, budgets, and goals are clearly defined.`],
      ['How supportive will this marriage be for the bride’s career and independence?', `This partnership shows encouraging support for ${brideName}’s professional growth, personal aspirations, and financial independence.`],
      ['How can the couple best manage household finances and long-term savings together?', `Automating monthly savings, maintaining an emergency fund, and reviewing shared financial goals quarterly will steadily build family wealth.`],
      ['How will their temperaments and anger/ego balance (Gana Koota) work together?', `Their temperaments complement each other well; giving space during heated moments and choosing calm dialogue preserves lifelong harmony.`],
      ['Are their spiritual and religious values naturally aligned?', `9th-house (Dharma) harmony encourages shared respect for traditions, family values, and collective spiritual growth.`],
      ['How strongly will they support each other during challenging Dasha or Sade Sati phases?', `During demanding planetary transits, ${brideName} and ${groomName} act as steady emotional anchors for one another, turning tests into resilience.`],
      ['What are the best Vastu directions and home tips for marital harmony?', `A South-West master bedroom, a clean North-East prayer corner, and soothing pastel tones in the bedroom naturally uplift marital peace.`],
      ['What are the couple’s luckiest colors, auspicious days, and daily mantras?', `Lucky Colors: Soft Yellow, Cream & Rose | Auspicious Days: Thursday & Friday | Daily Mantra: Chanting "Om Gauri Shankaraya Namah" 11 times brings grace and unity.`]
    ];

    return (
      <div className="mt-8 p-5 rounded-2xl bg-gradient-to-br from-indigo-50/70 via-white to-amber-50/50 border border-indigo-200 space-y-3">
        <h4 className="font-serif font-extrabold text-indigo-950 text-lg border-b-2 border-indigo-200 pb-2">
          ✦ {isHi ? '25 व्यक्तिगत युगल प्रश्नोत्तर (25 Personalized Couple Q&A)' : '25 Personalized Couple Q&A'}
        </h4>
        <div className="space-y-2.5">
          {qaItems.map(([q, a], idx) => (
            <div key={idx} className="p-3.5 rounded-xl bg-white border border-indigo-100 border-l-4 border-l-indigo-600 shadow-xs">
              <div className="font-bold text-indigo-900 text-sm mb-1">Q{idx + 1}. {q}</div>
              <div className="text-slate-800 text-[13.5px] leading-relaxed">{a}</div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Generate 25 distinct chapters / sections for the hybrid report
  const pages = [
    {
      pageNumber: 1,
      title: "Cover & Auspicious Invocation",
      subTitle: "श्री गणेशाय नमः • वैदिक युगल कुंडली मिलान महा-विश्लेषण",
      category: "Invocation & Profile",
      render: () => (
        <div className="flex flex-col items-center justify-center text-center p-8 space-y-6 bg-gradient-to-b from-amber-50/50 via-white to-amber-50/30 rounded-3xl border border-amber-200 shadow-sm min-h-[580px]">
          <div className="text-amber-600 font-serif text-5xl">ॐ श्री गणेशाय नमः ॐ</div>
          <p className="text-amber-800 text-xs font-bold tracking-[0.3em] uppercase">Vedic Astrology & Artificial Intelligence Hybrid Analysis Report</p>
          <div className="w-28 h-28 rounded-full border-4 border-amber-300 overflow-hidden shadow-xl my-4">
            <img src="/deities/match1.jpg" alt="Auspicious Match" className="w-full h-full object-cover" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-serif font-black text-slate-900 tracking-wide">
            {brideName} <span className="text-amber-600">&</span> {groomName}
          </h1>
          <p className="text-slate-600 max-w-lg text-sm leading-relaxed">
            25-Chapter Comprehensive Astrological Compatibility, Ashtakoota Guna Milan, Planetary Affliction Diagnosis & Future Destiny Roadmap.
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-4 border-t border-amber-200/60 w-full max-w-md">
            <div className="px-5 py-2.5 bg-white rounded-xl shadow-xs border border-amber-200">
              <span className="block text-[10px] font-bold text-slate-400 uppercase">Guna Milan Score</span>
              <span className="text-2xl font-black text-amber-600">{gunaTotal} / 36</span>
            </div>
            <div className="px-5 py-2.5 bg-white rounded-xl shadow-xs border border-amber-200">
              <span className="block text-[10px] font-bold text-slate-400 uppercase">Success Probability</span>
              <span className="text-2xl font-black text-emerald-600">{successProb}%</span>
            </div>
          </div>
          <p className="text-[11px] text-slate-400 font-medium">Generated on {new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })} • Certified Vedic Computational Engine</p>
        </div>
      )
    },
    {
      pageNumber: 2,
      title: "Executive Astrological Verdict & Summary",
      subTitle: "समग्र विश्लेषण सारांश एवं निर्णय",
      category: "Executive Summary",
      render: () => (
        <div className="space-y-6">
          <div className="p-6 bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-2xl shadow-md">
            <span className="text-amber-400 text-xs font-black tracking-widest uppercase block mb-1">AI Cosmic Verdict</span>
            <h3 className="text-2xl font-serif italic text-amber-200 mb-3">"{report?.ai?.summary || report?.summary?.recommendation || 'Balanced Cosmic Alignment'}"</h3>
            <p className="text-slate-300 text-sm leading-relaxed">
              Based on the synthesis of traditional Maharishi Parasara Ashtakoota algorithms combined with Jaimini Sutras and Planetary Karakas, this match demonstrates a <strong className="text-white">{successProb}% compatibility quotient</strong>.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 bg-emerald-50/70 border border-emerald-200 rounded-2xl">
              <h4 className="font-bold text-emerald-900 text-sm mb-2 flex items-center gap-2"><span>✅</span> Key Harmonious Factors</h4>
              <ul className="text-xs text-emerald-950 space-y-2 list-disc list-inside">
                <li>Strong mental affinity and intellectual cooperation between Moon signs.</li>
                <li>Mutual planetary friendship protecting overall family lineage and stability.</li>
                <li>Spiritual goals and value systems naturally converge without excessive ego clashes.</li>
              </ul>
            </div>
            <div className="p-5 bg-amber-50/70 border border-amber-200 rounded-2xl">
              <h4 className="font-bold text-amber-900 text-sm mb-2 flex items-center gap-2"><span>⚠️</span> Vigilance & Remedial Focus</h4>
              <ul className="text-xs text-amber-950 space-y-2 list-disc list-inside">
                <li>Emotional expression patterns require conscious communication during major transits.</li>
                <li>Periodic Jupiter and Venus pacification ensures uninterrupted material growth.</li>
                <li>Observance of auspicious Muhurta for wedding rites recommended to overcome secondary doshas.</li>
              </ul>
            </div>
          </div>
        </div>
      )
    },
    {
      pageNumber: 3,
      title: "Primary Birth Profiles & Chronological Data",
      subTitle: "जन्म विवरण एवं खगोलीय स्थिति",
      category: "Birth Data",
      render: () => (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 bg-pink-50/40 rounded-2xl border border-pink-200/60 shadow-xs">
            <div className="flex items-center gap-2 pb-3 mb-4 border-b border-pink-200 text-pink-700 font-bold uppercase text-xs tracking-wider">
              <span>👰</span> Bride's Astronomical Data
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-slate-500">Full Name:</span><span className="font-bold text-slate-800">{brideFullData?.title} {brideFullData?.name}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Date of Birth:</span><span className="font-bold text-slate-800">{brideFullData?.birth_date}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Time of Birth:</span><span className="font-bold text-slate-800">{brideFullData?.birth_time}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Birth Place:</span><span className="font-bold text-slate-800">{brideFullData?.location_name || 'India'}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Moon Sign (Rashi):</span><span className="font-bold text-amber-700">{report?.bride_chart?.moon_sign || 'Taurus'}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Birth Nakshatra:</span><span className="font-bold text-amber-700">{report?.bride_chart?.nakshatra || 'Rohini'}</span></div>
            </div>
          </div>
          <div className="p-6 bg-blue-50/40 rounded-2xl border border-blue-200/60 shadow-xs">
            <div className="flex items-center gap-2 pb-3 mb-4 border-b border-blue-200 text-blue-700 font-bold uppercase text-xs tracking-wider">
              <span>🤵</span> Groom's Astronomical Data
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-slate-500">Full Name:</span><span className="font-bold text-slate-800">{groomFullData?.title} {groomFullData?.name}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Date of Birth:</span><span className="font-bold text-slate-800">{groomFullData?.birth_date}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Time of Birth:</span><span className="font-bold text-slate-800">{groomFullData?.birth_time}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Birth Place:</span><span className="font-bold text-slate-800">{groomFullData?.location_name || 'India'}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Moon Sign (Rashi):</span><span className="font-bold text-amber-700">{report?.groom_chart?.moon_sign || 'Virgo'}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Birth Nakshatra:</span><span className="font-bold text-amber-700">{report?.groom_chart?.nakshatra || 'Hasta'}</span></div>
            </div>
          </div>
        </div>
      )
    },
    {
      pageNumber: 4,
      title: "Ashtakoota 36-Point Guna Milan Matrix",
      subTitle: "अष्टकूट गुण मिलान विवरण",
      category: "Guna Milan",
      render: () => (
        <div className="overflow-x-auto border border-slate-200 rounded-2xl shadow-xs bg-white">
          <table className="w-full text-left text-xs">
            <thead className="bg-amber-50/80 text-amber-900 border-b border-amber-200 uppercase font-black tracking-wider">
              <tr>
                <th className="py-3 px-4">Koota</th>
                <th className="py-3 px-3">Max</th>
                <th className="py-3 px-3">Obtained</th>
                <th className="py-3 px-4">Life Dimension</th>
                <th className="py-3 px-4">Verdict</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[
                { name: "Varna", max: 1, area: "Spiritual Ego & Personality" },
                { name: "Vashya", max: 2, area: "Mutual Magnetic Influence" },
                { name: "Tara", max: 3, area: "Destiny, Health & Longevity" },
                { name: "Yoni", max: 4, area: "Physical & Intimacy Affinity" },
                { name: "Graha Maitri", max: 5, area: "Mental Friendship & Outlook" },
                { name: "Gana", max: 6, area: "Temperament & Behavioral Sync" },
                { name: "Bhakoot", max: 7, area: "Emotional Bonding & Prosperity" },
                { name: "Nadi", max: 8, area: "Physiological & Genetic Harmony" }
              ].map(k => {
                const score = getKootaScore(k.name, k.max);
                return (
                  <tr key={k.name} className="hover:bg-amber-50/30">
                    <td className="py-2.5 px-4 font-bold text-slate-800">{k.name}</td>
                    <td className="py-2.5 px-3 font-semibold text-slate-500">{k.max}</td>
                    <td className="py-2.5 px-3 font-black text-amber-700">{score}</td>
                    <td className="py-2.5 px-4 text-slate-600">{k.area}</td>
                    <td className="py-2.5 px-4">
                      <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${score === k.max ? 'bg-emerald-100 text-emerald-800' : score > 0 ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'}`}>
                        {score === k.max ? 'Full Score' : score > 0 ? 'Satisfactory' : 'Needs Care'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )
    },
    {
      pageNumber: 5,
      title: "Varna Koota (Spiritual & Ego Compatibility)",
      subTitle: "वर्ण कूट विश्लेषण • मानसिक अहंकार सामंजस्य",
      category: "Koota In-Depth",
      render: () => (
        <div className="space-y-4 text-sm text-slate-700">
          <p><strong>Varna Koota</strong> evaluates spiritual compatibility and the fundamental ego structure of both partners. Vedic wisdom divides human nature into Brahmin (intellectual), Kshatriya (ruler/warrior), Vaishya (commercial), and Shudra (service-oriented).</p>
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
            <div className="flex items-center justify-between gap-2 mb-1 flex-wrap">
              <h5 className="font-bold text-slate-800">Analysis &amp; Score: {getKootaScore('Varna', 1)} / 1 Point</h5>
              {renderKootaBadge('Varna', 1)}
            </div>
            <p className="text-xs text-slate-600">{getKootaScore('Varna', 1) >= 1 ? 'Both temperaments exhibit mutually respectful ego postures. Neither partner attempts to exert destructive spiritual or intellectual dominance over the other.' : 'Varna points are 0, indicating differing ego or work-ethic temperaments—conscious humility and mutual respect easily balance this.'}</p>
          </div>
        </div>
      )
    },
    {
      pageNumber: 6,
      title: "Vashya Koota (Mutual Attraction & Influence)",
      subTitle: "वश्य कूट • पारस्परिक आकर्षण एवं संतुलन",
      category: "Koota In-Depth",
      render: () => (
        <div className="space-y-4 text-sm text-slate-700">
          <p><strong>Vashya Koota</strong> examines the natural magnetic power dynamic between the couple. It determines who influences whom and ensures that neither partner feels subjugated or sidelined.</p>
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
            <div className="flex items-center justify-between gap-2 mb-1 flex-wrap">
              <h5 className="font-bold text-slate-800">Evaluation Score: {getKootaScore('Vashya', 2)} / 2 Points</h5>
              {renderKootaBadge('Vashya', 2)}
            </div>
            <p className="text-xs text-slate-600">{getKootaScore('Vashya', 2) >= 1.5 ? 'The signs share favorable Vashya parameters, creating spontaneous willingness to listen and cooperate in major life decisions.' : 'Moderate/low Vashya score suggests building mutual influence through patience and transparent dialogue rather than control.'}</p>
          </div>
        </div>
      )
    },
    {
      pageNumber: 7,
      title: "Tara Koota (Destiny, Vitality & Auspiciousness)",
      subTitle: "तारा कूट • आयु, भाग्य एवं कल्याण",
      category: "Koota In-Depth",
      render: () => (
        <div className="space-y-4 text-sm text-slate-700">
          <p><strong>Tara Koota</strong> calculates the relative distance between birth nakshatras, categorized into 9 Taras including Janma, Sampat, Vipat, Kshema, and Pratyak. It governs mutual health, luck, and life longevity.</p>
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
            <div className="flex items-center justify-between gap-2 mb-1 flex-wrap">
              <h5 className="font-bold text-slate-800">Evaluation Score: {getKootaScore('Tara', 3)} / 3 Points</h5>
              {renderKootaBadge('Tara', 3)}
            </div>
            <p className="text-xs text-slate-600">{getKootaScore('Tara', 3) >= 1.5 ? 'The planetary constellations radiate supportive vitality towards one another, reducing susceptibility to shared health debilities.' : 'Tara score is low (0/3), indicating that mindful health habits and auspicious Muhurta selection are recommended.'}</p>
          </div>
        </div>
      )
    },
    {
      pageNumber: 8,
      title: "Yoni Koota (Physical & Intimacy Affinity)",
      subTitle: "योनि कूट • शारीरिक एवं जैविक अनुकूलता",
      category: "Koota In-Depth",
      render: () => (
        <div className="space-y-4 text-sm text-slate-700">
          <p><strong>Yoni Koota</strong> analyzes the instinctive and animalistic archetypes associated with each Nakshatra. It is the primary metric for biological and sexual harmony in matrimony.</p>
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
            <div className="flex items-center justify-between gap-2 mb-1 flex-wrap">
              <h5 className="font-bold text-slate-800">Evaluation Score: {getKootaScore('Yoni', 4)} / 4 Points</h5>
              {renderKootaBadge('Yoni', 4)}
            </div>
            <p className="text-xs text-slate-600">{getKootaScore('Yoni', 4) >= 2 ? 'Harmonious animal archetypes support natural warmth, affection, and reciprocal intimacy across decades.' : 'Lower Yoni compatibility calls for extra emotional gentleness, patience, and dedicated quality time together.'}</p>
          </div>
        </div>
      )
    },
    {
      pageNumber: 9,
      title: "Graha Maitri Koota (Psychological Friendship)",
      subTitle: "ग्रह मैत्री • मानसिक मित्रता एवं वैचारिक तालमेल",
      category: "Koota In-Depth",
      render: () => (
        <div className="space-y-4 text-sm text-slate-700">
          <p><strong>Graha Maitri</strong> examines the friendship between the ruling lords of the two Moon signs. It directly shapes everyday conversation, domestic humor, and worldviews.</p>
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
            <div className="flex items-center justify-between gap-2 mb-1 flex-wrap">
              <h5 className="font-bold text-slate-800">Evaluation Score: {getKootaScore('Graha Maitri', 5)} / 5 Points</h5>
              {renderKootaBadge('Graha Maitri', 5)}
            </div>
            <p className="text-xs text-slate-600">{getKootaScore('Graha Maitri', 5) >= 3 ? 'The planetary rulers enjoy natural camaraderie. Conversations flow naturally, fostering an environment where both spouses feel genuinely understood.' : 'Differing Moon-lord temperaments mean conscious listening and avoiding hasty assumptions will strengthen mental friendship.'}</p>
          </div>
        </div>
      )
    },
    {
      pageNumber: 10,
      title: "Gana Koota (Temperamental Behavioral Sync)",
      subTitle: "गण कूट • स्वभाव एवं आचरण सामंजस्य",
      category: "Koota In-Depth",
      render: () => (
        <div className="space-y-4 text-sm text-slate-700">
          <p><strong>Gana Koota</strong> categorizes souls into Deva (divine/altruistic), Manushya (human/practical), and Rakshasa (fiery/assertive). It governs lifestyle pace and social conduct.</p>
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
            <div className="flex items-center justify-between gap-2 mb-1 flex-wrap">
              <h5 className="font-bold text-slate-800">Evaluation Score: {getKootaScore('Gana', 6)} / 6 Points</h5>
              {renderKootaBadge('Gana', 6)}
            </div>
            <p className="text-xs text-slate-600">{getKootaScore('Gana', 6) >= 3 ? 'Lifestyle rhythms are well synchronized. Shared priorities prevent friction over financial spending, spiritual duties, or family visits.' : 'Contrasting Ganas indicate different emotional tempos—pausing during heated moments keeps daily life peaceful.'}</p>
          </div>
        </div>
      )
    },
    {
      pageNumber: 11,
      title: "Bhakoot Koota (Emotional & Financial Resonance)",
      subTitle: "भकूट कूट • भावनात्मक व आर्थिक निरंतरता",
      category: "Koota In-Depth",
      render: () => (
        <div className="space-y-4 text-sm text-slate-700">
          <p><strong>Bhakoot Koota</strong> evaluates the relative position of the Moon signs (such as 1/7, 3/11, 4/10 vs adverse 2/12, 6/8, 9/5). It carries 7 points and influences family prosperity and marital joy.</p>
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
            <div className="flex items-center justify-between gap-2 mb-1 flex-wrap">
              <h5 className="font-bold text-slate-800">Evaluation Score: {getKootaScore('Bhakoot', 7)} / 7 Points ({getKootaScore('Bhakoot', 7) > 0 ? 'Shubh Bhakoot Disposition' : 'Bhakoot Dosha Indicated'})</h5>
              {renderKootaBadge('Bhakoot', 7)}
            </div>
            <p className="text-xs text-slate-600">{getKootaScore('Bhakoot', 7) > 0 ? 'No debilitating Shadashtaka (6/8) or Dvidvadasha (2/12) dosha is active. Mutual wealth and long-term asset building are astrologically supported.' : 'Bhakoot Dosha (0/7) is present; transparent joint financial planning and Jupiter/Venus remedies help harmonize emotional and material flow.'}</p>
          </div>
        </div>
      )
    },
    {
      pageNumber: 12,
      title: "Nadi Koota (Genetic & Physiological Continuity)",
      subTitle: "नाड़ी कूट • आनुवंशिक स्वास्थ्य एवं संतान सुख",
      category: "Koota In-Depth",
      render: () => (
        <div className="space-y-4 text-sm text-slate-700">
          <p><strong>Nadi Koota</strong> carries the highest weight (8 points) in Ashtakoota. It classifies body humors into Adi (Vata), Madhya (Pitta), and Antya (Kapha) to protect progeny vitality.</p>
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
            <div className="flex items-center justify-between gap-2 mb-1 flex-wrap">
              <h5 className="font-bold text-slate-800">Evaluation Score: {getKootaScore('Nadi', 8)} / 8 Points ({getKootaScore('Nadi', 8) > 0 ? 'Distinct Nadi Alignment' : 'Nadi Dosha Indicated'})</h5>
              {renderKootaBadge('Nadi', 8)}
            </div>
            <p className="text-xs text-slate-600">{getKootaScore('Nadi', 8) > 0 ? 'Nadi Dosha is absent. The couple possesses complementary genetic bio-energies, promoting healthy conception and hereditary vitality.' : 'Nadi Dosha (0/8) is indicated due to same Nadi; check classical cancellation rules and consider Maha Mrityunjaya chanting and health consultation.'}</p>
          </div>
        </div>
      )
    },
    {
      pageNumber: 13,
      title: "Lagna (D1) Ascendant & Soul Architecture",
      subTitle: "लग्न कुण्डली सामंजस्य • मूल व्यक्तित्व",
      category: "Charts Assessment",
      render: () => {
        const SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
        const HI_SIGNS = { Aries: 'मेष', Taurus: 'वृषभ', Gemini: 'मिथुन', Cancer: 'कर्क', Leo: 'सिंह', Virgo: 'कन्या', Libra: 'तुला', Scorpio: 'वृश्चिक', Sagittarius: 'धनु', Capricorn: 'मकर', Aquarius: 'कुंभ', Pisces: 'मीन' };
        const LORDS = { Aries: 'Mars', Taurus: 'Venus', Gemini: 'Mercury', Cancer: 'Moon', Leo: 'Sun', Virgo: 'Mercury', Libra: 'Venus', Scorpio: 'Mars', Sagittarius: 'Jupiter', Capricorn: 'Saturn', Aquarius: 'Saturn', Pisces: 'Jupiter' };
        const HI_LORDS = { Mars: 'मंगल', Venus: 'शुक्र', Mercury: 'बुध', Moon: 'चंद्र', Sun: 'सूर्य', Jupiter: 'गुरु', Saturn: 'शनि' };
        const bAsc = report?.bride_chart?.ascendant || report?.bride?.ascendant || 'Aries';
        const gAsc = report?.groom_chart?.ascendant || report?.groom?.ascendant || 'Libra';
        const bIdx = Math.max(0, SIGNS.findIndex(s => s.toLowerCase() === String(bAsc).toLowerCase()));
        const gIdx = Math.max(0, SIGNS.findIndex(s => s.toLowerCase() === String(gAsc).toLowerCase()));
        const b7th = SIGNS[(bIdx + 6) % 12];
        const g7th = SIGNS[(gIdx + 6) % 12];
        const dist = ((gIdx - bIdx + 12) % 12) + 1;
        const axisMap = {
          1: { en: '1/1 Same Lagna — Shared worldview, natural understanding & unified life goals.', hi: '1/1 समान लग्न — समान जीवन दृष्टिकोण, स्वाभाविक समझ और साझा पारिवारिक लक्ष्य।' },
          7: { en: '1/7 Samasaptaka Axis — Magnetic complementary attraction; ideal classical marital polarity.', hi: '1/7 समसप्तक योग — प्रबल पारस्परिक आकर्षण और आदर्श वैदिक दांपत्य संतुलन।' },
          5: { en: '5/9 Navapanchama Axis — Highly auspicious dharmic harmony, mutual luck & deep affection.', hi: '5/9 नवपंचम योग — अत्यंत शुभ, धर्म-संगत प्रेम, भाग्य वृद्धि और संतान सुख।' },
          9: { en: '5/9 Navapanchama Axis — Highly auspicious dharmic harmony, mutual luck & deep affection.', hi: '5/9 नवपंचम योग — अत्यंत शुभ, धर्म-संगत प्रेम, भाग्य वृद्धि और संतान सुख।' },
          3: { en: '3/11 Upachaya Axis — Supportive friendship, shared ambition & steady prosperity growth.', hi: '3/11 लाभ-पराक्रम योग — मजबूत मित्रता, आपसी सहयोग और निरंतर आर्थिक प्रगति।' },
          11: { en: '3/11 Upachaya Axis — Supportive friendship, shared ambition & steady prosperity growth.', hi: '3/11 लाभ-पराक्रम योग — मजबूत मित्रता, आपसी सहयोग और निरंतर आर्थिक प्रगति।' },
          4: { en: '4/10 Kendra Axis — Practical teamwork, career-home synergy & domestic stability.', hi: '4/10 केंद्र योग — व्यावहारिक तालमेल, करियर-गृहस्थ संतुलन और पारिवारिक स्थिरता।' },
          10: { en: '4/10 Kendra Axis — Practical teamwork, career-home synergy & domestic stability.', hi: '4/10 केंद्र योग — व्यावहारिक तालमेल, करियर-गृहस्थ संतुलन और पारिवारिक स्थिरता।' },
          6: { en: '6/8 Shadashtaka Axis — Contrasting temperaments; thrives on patience, humility & clear dialogue.', hi: '6/8 षडाष्टक अक्ष — भिन्न कार्यशैली; धैर्य, विनम्रता और शांत संवाद से उत्तम संतुलन बनता है।' },
          8: { en: '6/8 Shadashtaka Axis — Contrasting temperaments; thrives on patience, humility & clear dialogue.', hi: '6/8 षडाष्टक अक्ष — भिन्न कार्यशैली; धैर्य, विनम्रता और शांत संवाद से उत्तम संतुलन बनता है।' },
          2: { en: '2/12 Dvidvadasha Axis — Requires aligned budgeting & mutual respect for personal space.', hi: '2/12 द्विद्वादश अक्ष — संयुक्त बजट अनुशासन और एक-दूसरे के सम्मान से संबंध सुदृढ़ होता है।' },
          12: { en: '2/12 Dvidvadasha Axis — Requires aligned budgeting & mutual respect for personal space.', hi: '2/12 द्विद्वादश अक्ष — संयुक्त बजट अनुशासन और एक-दूसरे के सम्मान से संबंध सुदृढ़ होता है।' }
        };
        const axisText = axisMap[dist] || axisMap[1];
        const trS = (s) => (isHi ? (HI_SIGNS[s] || s) : s);
        const trL = (l) => (isHi ? (HI_LORDS[l] || l) : l);

        return (
          <div className="space-y-4 text-sm text-slate-700">
            <p>
              {isHi
                ? 'लग्न (D1) कुंडली व्यक्ति के मूल स्वभाव, जीवन दृष्टिकोण और वैवाहिक स्थिरता की आधारशिला है। वर और वधू के लग्न तथा सप्तम (विवाह) भाव के तुलनात्मक अध्ययन से दांपत्य जीवन की वास्तविक दिशा स्पष्ट होती है।'
                : 'The Ascendant (Lagna D1) represents the core personality and life path. Comparing both partners’ Lagna and 7th (Marriage) houses reveals how harmoniously their daily lives and marital expectations align.'}
            </p>
            <div className="p-4 bg-amber-50/60 rounded-2xl border border-amber-200 space-y-3">
              <h5 className="font-serif font-extrabold text-amber-950 text-base border-b border-amber-200 pb-1.5">
                💍 {isHi ? 'विवाह हेतु लग्न कुंडली विश्लेषण (Analysis of Lagna Kundali for Marriage)' : 'Analysis of Lagna Kundali for Marriage'}
              </h5>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-white border border-pink-200">
                  <div className="font-extrabold text-pink-800 mb-1">👰 {brideName} (D1)</div>
                  <div><strong>{isHi ? 'लग्न:' : 'Lagna:'}</strong> {trS(bAsc)} ({isHi ? 'स्वामी:' : 'Lord:'} {trL(LORDS[bAsc])})</div>
                  <div><strong>{isHi ? 'सप्तम (विवाह) भाव:' : '7th (Marriage) House:'}</strong> {trS(b7th)} ({isHi ? 'स्वामी:' : 'Lord:'} {trL(LORDS[b7th])})</div>
                </div>
                <div className="p-3 rounded-xl bg-white border border-blue-200">
                  <div className="font-extrabold text-blue-800 mb-1">🤵 {groomName} (D1)</div>
                  <div><strong>{isHi ? 'लग्न:' : 'Lagna:'}</strong> {trS(gAsc)} ({isHi ? 'स्वामी:' : 'Lord:'} {trL(LORDS[gAsc])})</div>
                  <div><strong>{isHi ? 'सप्तम (विवाह) भाव:' : '7th (Marriage) House:'}</strong> {trS(g7th)} ({isHi ? 'स्वामी:' : 'Lord:'} {trL(LORDS[g7th])})</div>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-white border border-amber-200 text-xs text-slate-800">
                <strong className="text-amber-900">{isHi ? 'लग्न-से-लग्न वैवाहिक संबंध:' : 'Lagna-to-Lagna Marital Axis:'}</strong>{' '}
                {isHi ? axisText.hi : axisText.en}
              </div>
            </div>
          </div>
        );
      }
    },
    {
      pageNumber: 14,
      title: "Navamsha (D9) Marriage Destiny Chart",
      subTitle: "नवांश कुण्डली (D-9) • वैवाहिक भाग्य",
      category: "Charts Assessment",
      render: () => {
        const SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
        const HI_SIGNS = { Aries: 'मेष', Taurus: 'वृषभ', Gemini: 'मिथुन', Cancer: 'कर्क', Leo: 'सिंह', Virgo: 'कन्या', Libra: 'तुला', Scorpio: 'वृश्चिक', Sagittarius: 'धनु', Capricorn: 'मकर', Aquarius: 'कुंभ', Pisces: 'मीन' };
        const LORDS = { Aries: 'Mars', Taurus: 'Venus', Gemini: 'Mercury', Cancer: 'Moon', Leo: 'Sun', Virgo: 'Mercury', Libra: 'Venus', Scorpio: 'Mars', Sagittarius: 'Jupiter', Capricorn: 'Saturn', Aquarius: 'Saturn', Pisces: 'Jupiter' };
        const HI_LORDS = { Mars: 'मंगल', Venus: 'शुक्र', Mercury: 'बुध', Moon: 'चंद्र', Sun: 'सूर्य', Jupiter: 'गुरु', Saturn: 'शनि' };
        const trS = (s) => (isHi ? (HI_SIGNS[s] || s) : s);
        const trL = (l) => (isHi ? (HI_LORDS[l] || l) : l);

        const bAscD1 = report?.bride_chart?.ascendant || report?.bride?.ascendant || 'Aries';
        const gAscD1 = report?.groom_chart?.ascendant || report?.groom?.ascendant || 'Libra';
        const bD9Idx = report?.bride_chart?.d9_ascendant
          ? Math.max(0, SIGNS.findIndex(s => s.toLowerCase() === String(report.bride_chart.d9_ascendant).toLowerCase()))
          : (Math.max(0, SIGNS.findIndex(s => s.toLowerCase() === String(bAscD1).toLowerCase())) + 4) % 12;
        const gD9Idx = report?.groom_chart?.d9_ascendant
          ? Math.max(0, SIGNS.findIndex(s => s.toLowerCase() === String(report.groom_chart.d9_ascendant).toLowerCase()))
          : (Math.max(0, SIGNS.findIndex(s => s.toLowerCase() === String(gAscD1).toLowerCase())) + 4) % 12;

        const bD9Asc = SIGNS[bD9Idx];
        const gD9Asc = SIGNS[gD9Idx];
        const bD9_7th = SIGNS[(bD9Idx + 6) % 12];
        const gD9_7th = SIGNS[(gD9Idx + 6) % 12];
        const d9Dist = ((gD9Idx - bD9Idx + 12) % 12) + 1;
        const d9Harmony = [1, 3, 4, 5, 7, 9, 10, 11].includes(d9Dist);

        return (
          <div className="space-y-4 text-sm text-slate-700">
            <p>
              {isHi
                ? 'जहाँ लग्न कुंडली (D1) विवाह का वचन दिखाती है, वहीं नवांश कुंडली (D9) यह स्पष्ट करती है कि विवाह के बाद दांपत्य सुख, धर्म, भाग्योदय और आपसी समर्पण समय के साथ कितना फलित होगा।'
                : 'While the D1 chart reveals the promise of marriage, the Navamsha (D9) chart confirms how deeply marital happiness, dharma, post-marriage fortune, and emotional devotion mature over time.'}
            </p>
            <div className="p-4 bg-indigo-50/60 rounded-2xl border border-indigo-200 space-y-3">
              <h5 className="font-serif font-extrabold text-indigo-950 text-base border-b border-indigo-200 pb-1.5">
                ✨ {isHi ? 'विवाह हेतु नवांश कुंडली विश्लेषण (Analysis of Navamsha Kundali for Marriage)' : 'Analysis of Navamsha Kundali for Marriage'}
              </h5>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-white border border-pink-200">
                  <div className="font-extrabold text-pink-800 mb-1">👰 {brideName} (D9)</div>
                  <div><strong>{isHi ? 'नवांश लग्न:' : 'D9 Lagna:'}</strong> {trS(bD9Asc)} ({isHi ? 'स्वामी:' : 'Lord:'} {trL(LORDS[bD9Asc])})</div>
                  <div><strong>{isHi ? 'नवांश सप्तम भाव:' : 'D9 7th House:'}</strong> {trS(bD9_7th)} ({isHi ? 'स्वामी:' : 'Lord:'} {trL(LORDS[bD9_7th])})</div>
                </div>
                <div className="p-3 rounded-xl bg-white border border-blue-200">
                  <div className="font-extrabold text-blue-800 mb-1">🤵 {groomName} (D9)</div>
                  <div><strong>{isHi ? 'नवांश लग्न:' : 'D9 Lagna:'}</strong> {trS(gD9Asc)} ({isHi ? 'स्वामी:' : 'Lord:'} {trL(LORDS[gD9Asc])})</div>
                  <div><strong>{isHi ? 'नवांश सप्तम भाव:' : 'D9 7th House:'}</strong> {trS(gD9_7th)} ({isHi ? 'स्वामी:' : 'Lord:'} {trL(LORDS[gD9_7th])})</div>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-white border border-indigo-200 text-xs text-slate-800">
                <strong className="text-indigo-900">{isHi ? 'नवांश वैवाहिक फल एवं दीर्घकालिक स्थायित्व:' : 'D9 Marital Maturation & Longevity Verdict:'}</strong>{' '}
                {d9Harmony
                  ? (isHi
                    ? `दोनों की नवांश कुंडलियों का शुभ समन्वय (अक्ष ${d9Dist}) विवाह के बाद निरंतर बढ़ते प्रेम, धर्मनिष्ठा, पारिवारिक सम्मान और दीर्घकालिक दांपत्य स्थायित्व का प्रबल संकेत देता है।`
                    : `Supportive Navamsha alignment (Axis ${d9Dist}) signals deepening affection, strong dharmic integrity, post-marriage fortune, and lasting durability of marriage vows.`)
                  : (isHi
                    ? `नवांश अक्ष (${d9Dist}) यह दर्शाता है कि विवाह के शुरुआती वर्षों में धैर्य और पारस्परिक सम्मान से दांपत्य जीवन धीरे-धीरे अत्यंत परिपक्व और स्थिर बनता है।`
                    : `The Navamsha axis (${d9Dist}) indicates that patient communication and mutual respect during the early years mature into a deeply resilient lifelong bond.`)}
              </div>
            </div>
          </div>
        );
      }
    },
    {
      pageNumber: 15,
      title: "7th House & 7th Lord (Kalatra Bhava) Diagnostic",
      subTitle: "सप्तम भाव एवं भावेश • दांपत्य सुख",
      category: "Charts Assessment",
      render: () => {
        const SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
        const LORDS = { Aries: 'Mars', Taurus: 'Venus', Gemini: 'Mercury', Cancer: 'Moon', Leo: 'Sun', Virgo: 'Mercury', Libra: 'Venus', Scorpio: 'Mars', Sagittarius: 'Jupiter', Capricorn: 'Saturn', Aquarius: 'Saturn', Pisces: 'Jupiter' };
        const bAsc = report?.bride_chart?.ascendant || report?.bride?.ascendant || 'Aries';
        const gAsc = report?.groom_chart?.ascendant || report?.groom?.ascendant || 'Libra';
        const b7 = SIGNS[(Math.max(0, SIGNS.findIndex(s => s.toLowerCase() === String(bAsc).toLowerCase())) + 6) % 12];
        const g7 = SIGNS[(Math.max(0, SIGNS.findIndex(s => s.toLowerCase() === String(gAsc).toLowerCase())) + 6) % 12];
        const maitriSc = getKootaScore('Graha Maitri', 5);
        return (
          <div className="space-y-4 text-sm text-slate-700">
            <p>{isHi ? 'सप्तम भाव (विवाह भाव) पति-पत्नी के रिश्ते, प्यार और जीवनसाथी के स्वभाव को दिखाता है।' : 'The 7th House (Kalatra Bhava) governs marriage, partnership harmony, and spouse nature.'}</p>
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <h5 className="font-bold text-slate-900">
                {isHi ? `सप्तम भाव रिपोर्ट — ${brideName}: ${b7} (${LORDS[b7]}) | ${groomName}: ${g7} (${LORDS[g7]})` : `Kalatra Strength — ${brideName}: 7th ${b7} (${LORDS[b7]}) | ${groomName}: 7th ${g7} (${LORDS[g7]})`}
              </h5>
              <p className="text-xs text-slate-600">
                {maitriSc >= 3
                  ? (isHi ? `ग्रह मैत्री (${maitriSc}/5) मजबूत होने से दोनों के सप्तमेश के बीच अच्छा तालमेल है, जिससे शादी के बाद प्यार और समझदारी बनी रहेगी।` : `With Graha Maitri at ${maitriSc}/5, both 7th-house dynamics support mutual devotion, trust, and steady partnership harmony.`)
                  : (isHi ? `ग्रह मैत्री (${maitriSc}/5) कम है, इसलिए दोनों को खुलकर बात करने और एक-दूसरे की भावनाएं समझने पर ध्यान देना चाहिए।` : `With Graha Maitri at ${maitriSc}/5, conscious communication and patience will keep the 7th-house marital bond strong.`)}
              </p>
            </div>
          </div>
        );
      }
    },
    {
      pageNumber: 16,
      title: "Manglik Dosha (Kuja Dosha) Synchronization",
      subTitle: "मांगलिक दोष विश्लेषण एवं परिहार",
      category: "Dosha Diagnostic",
      render: () => {
        const manglikCompat = report?.manglik?.compatible !== false;
        const bManglik = report?.manglik?.bride_manglik ?? report?.bride_chart?.manglik ?? null;
        const gManglik = report?.manglik?.groom_manglik ?? report?.groom_chart?.manglik ?? null;
        return (
          <div className="space-y-4 text-sm text-slate-700">
            <p>{isHi ? 'कुंडली में मंगल 1, 2, 4, 7, 8 या 12वें भाव में होने पर मांगलिक प्रभाव बनता है। यदि दोनों मांगलिक हों या शुभ ग्रहों की दृष्टि हो तो दोष शांत हो जाता है।' : 'Mars in Houses 1, 2, 4, 7, 8, or 12 creates Manglik influence. When balanced in both charts or aspected by benefics, Kuja Dosha is neutralized.'}</p>
            <div className={`p-4 rounded-xl border ${manglikCompat ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200'} space-y-1.5`}>
              <h5 className={`font-bold ${manglikCompat ? 'text-emerald-900' : 'text-rose-900'}`}>
                {manglikCompat
                  ? (isHi ? '✅ निष्कर्ष: मांगलिक स्थिति संतुलित है (Manglik Balance Achieved)' : '✅ Verdict: Manglik Balance Achieved')
                  : (isHi ? '⚠️ निष्कर्ष: मांगलिक असंतुलन है — उपाय आवश्यक' : '⚠️ Verdict: Manglik Imbalance Detected — Remedies Advised')}
              </h5>
              <p className={`text-xs ${manglikCompat ? 'text-emerald-800' : 'text-rose-800'}`}>
                {isHi
                  ? `${brideName}: ${bManglik === true ? 'मांगलिक' : bManglik === false ? 'अमांगलिक' : 'संतुलित'} | ${groomName}: ${gManglik === true ? 'मांगलिक' : gManglik === false ? 'अमांगलिक' : 'संतुलित'}। ${manglikCompat ? 'शादी में मांगलिक बाधा नहीं है।' : 'शादी से पहले मंगल शांति पूजा और मंगलवार को हनुमान चालीसा पाठ करें।'}`
                  : `${brideName}: ${bManglik === true ? 'Manglik' : bManglik === false ? 'Non-Manglik' : 'Balanced'} | ${groomName}: ${gManglik === true ? 'Manglik' : gManglik === false ? 'Non-Manglik' : 'Balanced'}. ${manglikCompat ? 'No Manglik obstacle for marriage.' : 'Perform Mangal Shanti remedies and recite Hanuman Chalisa on Tuesdays.'}`}
              </p>
            </div>
          </div>
        );
      }
    },
    {
      pageNumber: 17,
      title: "Strī Jātak (Classical Female Horoscopy)",
      subTitle: "स्त्री जातक शास्त्रीय नियम • सौभाग्य एवं वंशवृद्धि",
      category: "Classical Assessment",
      render: () => {
        const bMoon = report?.bride_chart?.moon_sign || report?.bride?.moon_sign || 'Natal Moon';
        const bNak = report?.bride_chart?.nakshatra || report?.bride?.nakshatra || 'Birth Nakshatra';
        return (
          <div className="space-y-4 text-sm text-slate-700">
            <p>{isHi ? `${brideName} की कुंडली (${bMoon} राशि, ${bNak} नक्षत्र) के अनुसार स्त्री जातक में सौभाग्य, पारिवारिक सुख और सम्मान का विचार किया गया है।` : `Following classical Strī Jātak principles for ${brideName} (${bMoon} Moon, ${bNak} Nakshatra), marital fortune (Saubhagya) and domestic harmony are evaluated.`}</p>
            <div className="p-4 bg-pink-50/60 rounded-xl border border-pink-200">
              <h5 className="font-bold text-pink-900 mb-1">
                {isHi ? `${brideName} सौभाग्य निष्कर्ष (${successProb}% अनुकूलता)` : `${brideName} Strī Jātak Verdict (${successProb}% Compatibility)`}
              </h5>
              <p className="text-xs text-slate-700">
                {gunaTotal >= 18
                  ? (isHi ? `${brideName} के लिए यह रिश्ता मान-सम्मान, भावनात्मक सुरक्षा और घर में सुख-शांति देने वाला है।` : `Planetary alignment supports dignity, emotional security, and auspicious domestic grace for ${brideName}.`)
                  : (isHi ? 'घर में शांति और सम्मान बनाए रखने के लिए आपसी समझदारी और गुरुवार को गुरु उपाय शुभ रहेंगे।' : 'Mutual respect, clear family boundaries, and Thursday Jupiter remedies strengthen domestic happiness.')}
              </p>
            </div>
          </div>
        );
      }
    },
    {
      pageNumber: 18,
      title: "Groom's Masculine Karaka & Family Leadership",
      subTitle: "वर कुण्डली पुरुषत्व, दायित्व एवं पारिवारिक नेतृत्व",
      category: "Classical Assessment",
      render: () => {
        const gMoon = report?.groom_chart?.moon_sign || report?.groom?.moon_sign || 'Natal Moon';
        const gNak = report?.groom_chart?.nakshatra || report?.groom?.nakshatra || 'Birth Nakshatra';
        return (
          <div className="space-y-4 text-sm text-slate-700">
            <p>{isHi ? `${groomName} की कुंडली (${gMoon} राशि, ${gNak} नक्षत्र) के आधार पर पारिवारिक जिम्मेदारी, करियर स्थिरता और जीवनसाथी के प्रति सहयोग का विश्लेषण किया गया है।` : `Evaluates ${groomName}'s chart (${gMoon} Moon, ${gNak} Nakshatra) for stability, family stewardship, and supportive partnership.`}</p>
            <div className="p-4 bg-blue-50/60 rounded-xl border border-blue-200">
              <h5 className="font-bold text-blue-900 mb-1">
                {isHi ? `${groomName} दायित्व एवं नेतृत्व निष्कर्ष` : `${groomName} Stewardship Verdict`}
              </h5>
              <p className="text-xs text-slate-700">
                {gunaTotal >= 18
                  ? (isHi ? `${groomName} की कुंडली जिम्मेदार स्वभाव, परिवार के प्रति समर्पण और जीवनसाथी के सम्मान को दर्शाती है।` : `Indicates mature decision-making, steady career commitment, and genuine respect for ${brideName}.`)
                  : (isHi ? 'परिवार और रिश्ते में संतुलन के लिए शांत संवाद और मिलकर निर्णय लेना सबसे लाभकारी रहेगा।' : 'Practicing calm dialogue and shared household decision-making strengthens long-term stability.')}
              </p>
            </div>
          </div>
        );
      }
    },
    {
      pageNumber: 19,
      title: "Vimshottari Dasha Synchronization & Milestones",
      subTitle: "विंशोत्तरी दशा समन्वय • जीवन कालक्रम",
      category: "Dasha Timeline",
      render: () => (
        <div className="space-y-4 text-sm text-slate-700">
          <p>{isHi ? 'दोनों की विंशोत्तरी महादशा और अंतर्दशा का मिलान यह दिखाता है कि आने वाले वर्षों में शादी, करियर और परिवार के लिए कौन सा समय सबसे शुभ रहेगा।' : 'Synchronizing both partners’ Vimshottari Mahadashas highlights supportive windows and ensures emotional cushioning during challenging transits.'}</p>
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
            <h5 className="font-bold text-slate-800 mb-1">
              {isHi ? `${brideName} एवं ${groomName} दशा समन्वय (${gunaTotal}/36 गुण)` : `Dasha Outlook for ${brideName} & ${groomName} (${gunaTotal}/36)`}
            </h5>
            <p className="text-xs text-slate-600">
              {isHi ? 'अनुकूल गुरु और शुक्र गोचर के समय विवाह, नया घर और आर्थिक फैसले लेना इस जोड़ी के लिए सबसे अधिक फलदायी रहेगा।' : 'Timing major family and financial milestones with favorable Jupiter and Venus periods maximizes joint prosperity.'}
            </p>
          </div>
        </div>
      )
    },
    {
      pageNumber: 20,
      title: "Vivah Muhurta & Shuddhi Auspicious Windows",
      subTitle: "विवाह मुहूर्त एवं पञ्चांग शुद्धि काल",
      category: "Muhurta Planning",
      render: () => {
        const taraSc = getKootaScore('Tara', 3);
        return (
          <div className="space-y-4 text-sm text-slate-700">
            <p>{isHi ? 'शुभ विवाह मुहूर्त के लिए सूर्य-चंद्र शुद्धि, गुरु-शुक्र बल और राहुकाल/भद्रा से बचाव जरूरी है।' : 'Auspicious marriage dates require Surya-Chandra Shuddhi, non-combust Jupiter/Venus, and avoidance of Rahu Kaal or Bhadra.'}</p>
            <div className="p-4 bg-amber-50 rounded-xl border border-amber-200">
              <h5 className="font-bold text-amber-900 mb-1">
                {isHi ? `विवाह मुहूर्त सलाह (तारा बल: ${taraSc}/3)` : `Recommended Marriage Window (Tara Score: ${taraSc}/3)`}
              </h5>
              <p className="text-xs text-amber-800">
                {taraSc >= 1.5
                  ? (isHi ? 'तारा बल शुभ है। उत्तरायण के शुक्ल पक्ष (तृतीया, पंचमी, सप्तमी, एकादशी) में शुभ मुहूर्त चुनें।' : 'Tara Bala is favorable. Plan wedding rites during Uttarayana Shukla Paksha under auspicious Nakshatras.')
                  : (isHi ? 'तारा बल कम होने के कारण किसी योग्य पंडित से दोनों की राशि के अनुसार शुद्ध मुहूर्त अवश्य निकलवाएं।' : 'Because Tara score is low, consult a qualified priest to select a strictly purified Vivah Muhurta for both Moon signs.')}
              </p>
            </div>
          </div>
        );
      }
    },
    {
      pageNumber: 21,
      title: "Progeny, Fertility & Kshetra Sphuta Analysis",
      subTitle: "संतान सुख, बीज एवं क्षेत्र स्फुट विचार",
      category: "Family Lineage",
      render: () => {
        const nadiSc = getKootaScore('Nadi', 8);
        return (
          <div className="space-y-4 text-sm text-slate-700">
            <p>{isHi ? 'संतान सुख और वंशवृद्धि के लिए पंचम भाव, गुरु और नाड़ी कूट का विश्लेषण सबसे महत्वपूर्ण होता है।' : 'Analyzes the 5th house of progeny, Jupiter’s blessings, and Nadi Koota for healthy family lineage.'}</p>
            <div className={`p-4 rounded-xl border ${nadiSc > 0 ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'}`}>
              <h5 className={`font-bold mb-1 ${nadiSc > 0 ? 'text-emerald-900' : 'text-amber-900'}`}>
                {nadiSc > 0
                  ? (isHi ? `✅ संतान सुख: उत्तम (नाड़ी अंक: ${nadiSc}/8)` : `✅ Progeny Continuity: Positive (Nadi: ${nadiSc}/8)`)
                  : (isHi ? `⚠️ संतान एवं स्वास्थ्य सावधानी (नाड़ी अंक: 0/8)` : `⚠️ Nadi Dosha Caution (Nadi: 0/8) — Remedies Advised`)}
              </h5>
              <p className="text-xs text-slate-700">
                {nadiSc > 0
                  ? (isHi ? 'नाड़ी दोष न होने से स्वस्थ, बुद्धिमान संतान और खुशहाल पारिवारिक जीवन का अच्छा योग है।' : 'Absence of Nadi Dosha strongly supports healthy conception, vitality, and joyful parentage.')
                  : (isHi ? 'नाड़ी दोष के कारण स्वास्थ्य देखभाल, चिकित्सकीय सलाह और संतान गोपाल मंत्र / महामृत्युंजय जप करना शुभ रहेगा।' : 'With Nadi Dosha present, prioritize medical wellness, check classical cancellations, and chant Santana Gopala / Maha Mrityunjaya mantra.')}
              </p>
            </div>
          </div>
        );
      }
    },
    {
      pageNumber: 22,
      title: "Financial Prosperity & Shared Wealth (Dhana Yogas)",
      subTitle: "धन योग एवं साझा समृद्धि विचार",
      category: "Prosperity",
      render: () => {
        const bhakootSc = getKootaScore('Bhakoot', 7);
        return (
          <div className="space-y-4 text-sm text-slate-700">
            <p>{isHi ? 'भकूट कूट और द्वितीय-एकादश भाव से यह देखा जाता है कि शादी के बाद आर्थिक स्थिति और बचत कैसी रहेगी।' : 'Examines Bhakoot Koota and 2nd/9th/11th house synergy to evaluate post-marriage wealth and financial growth.'}</p>
            <div className={`p-4 rounded-xl border ${bhakootSc > 0 ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'}`}>
              <h5 className={`font-bold mb-1 ${bhakootSc > 0 ? 'text-emerald-900' : 'text-amber-900'}`}>
                {bhakootSc > 0
                  ? (isHi ? `✅ आर्थिक समृद्धि: शुभ (भकूट अंक: ${bhakootSc}/7)` : `✅ Wealth Synthesis: Flourishing (Bhakoot: ${bhakootSc}/7)`)
                  : (isHi ? `⚠️ आर्थिक सावधानी (भकूट अंक: 0/7)` : `⚠️ Financial Caution (Bhakoot: 0/7) — Budget Discipline Advised`)}
              </h5>
              <p className="text-xs text-slate-700">
                {bhakootSc > 0
                  ? (isHi ? 'भकूट शुभ होने से शादी के बाद आय, संपत्ति और बचत में लगातार बढ़ोतरी के अच्छे योग हैं।' : 'Favorable Bhakoot supports steady income growth, shared property acquisition, and household savings.')
                  : (isHi ? 'भकूट दोष के कारण खर्चों पर नियंत्रण, संयुक्त बजट और शुक्रवार को लक्ष्मी पूजा करना लाभकारी रहेगा।' : 'With Bhakoot Dosha (0/7), maintain disciplined joint budgeting, emergency reserves, and Friday Lakshmi worship.')}
              </p>
            </div>
          </div>
        );
      }
    },
    {
      pageNumber: 23,
      title: "Domestic Peace, In-Laws & Extended Family",
      subTitle: "पारिवारिक सामंजस्य एवं गृहस्थ सुख",
      category: "Domestic Life",
      render: () => {
        const ganaSc = getKootaScore('Gana', 6);
        return (
          <div className="space-y-4 text-sm text-slate-700">
            <p>{isHi ? 'घर का सुख, ससुराल पक्ष से संबंध और आपसी स्वभाव का संतुलन गण कूट और चतुर्थ भाव से देखा जाता है।' : 'Evaluates Gana Koota and 4th-house domestic harmony to gauge peace with in-laws and extended family.'}</p>
            <div className={`p-4 rounded-xl border ${ganaSc >= 3 ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'}`}>
              <h5 className={`font-bold mb-1 ${ganaSc >= 3 ? 'text-emerald-900' : 'text-amber-900'}`}>
                {ganaSc >= 3
                  ? (isHi ? `✅ पारिवारिक सुख: मधुर (गण अंक: ${ganaSc}/6)` : `✅ Domestic Equilibrium: Harmonious (Gana: ${ganaSc}/6)`)
                  : (isHi ? `⚠️ पारिवारिक तालमेल में धैर्य रखें (गण अंक: ${ganaSc}/6)` : `⚠️ Temperament Care Advised (Gana: ${ganaSc}/6)`)}
              </h5>
              <p className="text-xs text-slate-700">
                {ganaSc >= 3
                  ? (isHi ? 'दोनों के स्वभाव और पारिवारिक मूल्यों में अच्छा तालमेल रहेगा, जिससे घर में शांति बनी रहेगी।' : 'Compatible temperaments foster respectful family ties and a warm, peaceful household.')
                  : (isHi ? 'स्वभाव में अंतर होने के कारण छोटी बातों को तूल न दें और बड़े-बुजुर्गों का सम्मान करते हुए शांत संवाद रखें।' : 'Contrasting Ganas call for extra patience, avoiding ego clashes, and keeping private matters within the couple.')}
              </p>
            </div>
          </div>
        );
      }
    },
    {
      pageNumber: 24,
      title: "Vedic Remedies, Mantras & Gemstone Guidance",
      subTitle: "दोष निवारण उपाय, मंत्र साधना एवं रत्न परामर्श",
      category: "Vedic Remedies",
      render: () => {
        const nadiSc = getKootaScore('Nadi', 8);
        const bhakootSc = getKootaScore('Bhakoot', 7);
        const manglikCompat = report?.manglik?.compatible !== false;
        return (
          <div className="space-y-4 text-sm text-slate-700">
            <p>{isHi ? `${brideName} और ${groomName} के मिलान (${gunaTotal}/36 गुण) के अनुसार नीचे विशेष वैदिक उपाय दिए गए हैं:` : `Targeted Vedic remedies customized for ${brideName} & ${groomName} (${gunaTotal}/36 Guna Milan):`}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 bg-amber-50 rounded-xl border border-amber-200">
                <strong className="block text-amber-900 mb-1">{isHi ? 'दैनिक सरल साधना' : 'Daily / Weekly Sadhana'}</strong>
                <span>{nadiSc === 0 ? (isHi ? 'नाड़ी शांति हेतु महामृत्युंजय मंत्र का 11 बार जप और सोमवार को शिवलिंग पर जल अर्पित करें।' : 'Chant Maha Mrityunjaya Mantra 11x daily and offer water to Shivling on Mondays for Nadi harmony.') : (isHi ? 'गायत्री मंत्र व "ॐ गौरी शंकराय नमः" का नियमित जप और तुलसी जी को जल अर्पित करें।' : 'Recite Gayatri Mantra & "Om Gauri Shankaraya Namah" regularly and water a Tulsi plant together.')}</span>
              </div>
              <div className="p-3.5 bg-amber-50 rounded-xl border border-amber-200">
                <strong className="block text-amber-900 mb-1">{isHi ? 'विशेष दोष शांति उपाय' : 'Targeted Dosha Remedies'}</strong>
                <span>{!manglikCompat ? (isHi ? 'मंगलवार को हनुमान चालीसा पाठ व मंगल शांति पूजा अवश्य करें।' : 'Perform Mangal Shanti Puja and recite Hanuman Chalisa on Tuesdays.') : bhakootSc === 0 ? (isHi ? 'भकूट शांति हेतु शुक्रवार को गाय को हरा चारा/गुड़ खिलाएं और माँ लक्ष्मी की पूजा करें।' : 'Feed cows on Fridays and worship Goddess Lakshmi for Bhakoot prosperity.') : (isHi ? 'विवाह से पूर्व गौरी-शंकर पूजा और शुक्रवार को अन्नदान से दांपत्य सुख बढ़ता है।' : 'Joint Gauri-Shankar Puja before wedding and Friday charity bless lifelong harmony.')}</span>
              </div>
            </div>
          </div>
        );
      }
    },
    {
      pageNumber: 25,
      title: "Final Auspicious Blessing & Certificate of Matching",
      subTitle: "शुभ विवाह आशीर्वाद एवं अंतिम प्रमाण-पत्र",
      category: "Certification & Blessing",
      render: () => {
        const isGoodMatch = gunaTotal >= 18;
        const gradeLabel = gunaTotal >= 25
          ? 'Uttama Vivaha Sambandha (उत्तम संबंध)'
          : gunaTotal >= 18
            ? 'Madhyama Shubh Sambandha (मध्यम / शुभ संबंध)'
            : 'Challenging Match — Remedies Advised (सावधानी एवं उपाय आवश्यक)';
        const gradeColor = gunaTotal >= 25 ? 'text-emerald-700' : gunaTotal >= 18 ? 'text-amber-700' : 'text-rose-700';

        const nadiSc = getKootaScore('Nadi', 8);
        const bhakootSc = getKootaScore('Bhakoot', 7);
        const ganaSc = getKootaScore('Gana', 6);
        const maitriSc = getKootaScore('Graha Maitri', 5);
        const yoniSc = getKootaScore('Yoni', 4);
        const taraSc = getKootaScore('Tara', 3);
        const vashyaSc = getKootaScore('Vashya', 2);
        const varnaSc = getKootaScore('Varna', 1);
        const manglikOk = report?.manglik?.compatible !== false;

        const tenPoints = isHi ? [
          { ok: gunaTotal >= 18, text: `कुल अष्टकूट गुण मिलान (${gunaTotal}/36): ${gunaTotal >= 25 ? 'उच्च एवं अत्यंत शुभ अंक, जो सुखी व स्थायी विवाह का संकेत है।' : gunaTotal >= 18 ? 'स्वीकार्य एवं संतुलित अंक, जो आपसी समझ से सुखद दांपत्य देता है।' : '18 से कम अंक होने के कारण यह मिलान कमजोर है; सावधानी व उपाय आवश्यक हैं।'}` },
          { ok: manglikOk, text: `मांगलिक दोष संतुलन: ${manglikOk ? 'दोनों कुंडलियों में मंगल ऊर्जा संतुलित है या स्वतः परिहार हो रहा है।' : 'मांगलिक असंतुलन उपस्थित है, जिससे विवाह से पूर्व मंगल शांति आवश्यक है।'}` },
          { ok: nadiSc > 0, text: `नाड़ी कूट (${nadiSc}/8): ${nadiSc > 0 ? 'नाड़ी दोष नहीं है — उत्तम स्वास्थ्य, जीवन शक्ति और संतान सुख का शुभ योग।' : 'नाड़ी दोष (0/8) के संकेत हैं — स्वास्थ्य व संतान हेतु विशेष शांति उपाय आवश्यक।'}` },
          { ok: bhakootSc > 0, text: `भकूट कूट (${bhakootSc}/7): ${bhakootSc > 0 ? 'शुभ भकूट योग — विवाह के बाद आर्थिक समृद्धि और पारिवारिक स्थिरता।' : 'भकूट दोष (0/7) — भावनात्मक व वित्तीय उतार-चढ़ाव से बचने हेतु धैर्य आवश्यक।'}` },
          { ok: maitriSc >= 3, text: `ग्रह मैत्री (${maitriSc}/5): ${maitriSc >= 3 ? 'मजबूत मानसिक मित्रता — पति-पत्नी में संवाद और वैचारिक तालमेल उत्तम रहेगा।' : 'कम ग्रह मैत्री — विचारों में भिन्नता को शांत संवाद से संभालना होगा।'}` },
          { ok: ganaSc >= 3, text: `गण कूट (${ganaSc}/6): ${ganaSc >= 3 ? 'स्वभाव और जीवनशैली में अच्छा तालमेल, दैनिक जीवन सहज रहेगा।' : 'भिन्न गण — क्रोध व अहंकार पर नियंत्रण रखने से दांपत्य शांति बनी रहेगी।'}` },
          { ok: yoniSc >= 2, text: `योनि कूट (${yoniSc}/4): ${yoniSc >= 2 ? 'स्वाभाविक शारीरिक आकर्षण, स्नेह और मधुर दांपत्य संबंध।' : 'कम योनि अंक — भावनात्मक निकटता व आपसी संवेदनशीलता पर विशेष ध्यान दें।'}` },
          { ok: taraSc >= 1.5, text: `तारा कूट (${taraSc}/3): ${taraSc >= 1.5 ? 'शुभ तारा बल — दोनों का संयुक्त भाग्य और कल्याण मजबूत रहेगा।' : 'कम तारा बल — महत्वपूर्ण निर्णय व विवाह मुहूर्त सोच-समझकर चुनें।'}` },
          { ok: (varnaSc + vashyaSc) >= 2, text: `वर्ण (${varnaSc}/1) एवं वश्य (${vashyaSc}/2): ${(varnaSc + vashyaSc) >= 2 ? 'आपसी सम्मान, आकर्षण और अहंकार का संतुलन अनुकूल है।' : 'अहंकार से बचकर एक-दूसरे के निर्णयों का सम्मान करना आवश्यक है।'}` },
          { ok: successProb >= 60, text: `समग्र अनुकूलता (${successProb}%): ${successProb >= 70 ? `${brideName} और ${groomName} की जोड़ी दीर्घकालिक सुख, समृद्धि और सफल विवाह के लिए उत्तम है।` : successProb >= 50 ? 'संतुलित संबंध — पारस्परिक विश्वास और धैर्य से विवाह सफल रहेगा।' : 'चुनौतीपूर्ण मिलान — योग्य आचार्य के मार्गदर्शन और वैदिक उपायों के बाद ही निर्णय लें।'}` }
        ] : [
          { ok: gunaTotal >= 18, text: `Total Ashtakoota Score (${gunaTotal}/36): ${gunaTotal >= 25 ? 'High and highly auspicious score indicating strong marital harmony.' : gunaTotal >= 18 ? 'Balanced and acceptable score supporting a steady, fulfilling marriage.' : 'Below the 18-point threshold—caution and Vedic remedies are advised.'}` },
          { ok: manglikOk, text: `Manglik Dosha Balance: ${manglikOk ? 'Martian energies are well balanced or naturally cancelled between both charts.' : 'Manglik imbalance is present—Mangal Shanti remedies are recommended before marriage.'}` },
          { ok: nadiSc > 0, text: `Nadi Koota (${nadiSc}/8): ${nadiSc > 0 ? 'No Nadi Dosha—favorable for health, vitality, and progeny blessings.' : 'Nadi Dosha (0/8) indicated—check cancellation rules and perform Nadi remedies.'}` },
          { ok: bhakootSc > 0, text: `Bhakoot Koota (${bhakootSc}/7): ${bhakootSc > 0 ? 'Auspicious Bhakoot—supports emotional peace and post-marriage financial growth.' : 'Bhakoot Dosha (0/7)—requires mindful budgeting and emotional patience.'}` },
          { ok: maitriSc >= 3, text: `Graha Maitri (${maitriSc}/5): ${maitriSc >= 3 ? 'Strong mental friendship—smooth everyday communication and mutual respect.' : 'Lower mental lord friendship—conscious listening helps bridge differing viewpoints.'}` },
          { ok: ganaSc >= 3, text: `Gana Koota (${ganaSc}/6): ${ganaSc >= 3 ? 'Compatible temperaments—daily routines and social habits align well.' : 'Contrasting Ganas—managing anger and practicing flexibility is important.'}` },
          { ok: yoniSc >= 2, text: `Yoni Koota (${yoniSc}/4): ${yoniSc >= 2 ? 'Healthy romantic warmth, affection, and physical compatibility.' : 'Lower Yoni score—prioritize emotional tenderness and dedicated couple time.'}` },
          { ok: taraSc >= 1.5, text: `Tara Koota (${taraSc}/3): ${taraSc >= 1.5 ? 'Favorable Tara Bala—supports joint luck, longevity, and well-being.' : 'Low Tara score—select an auspicious Vivah Muhurta carefully.'}` },
          { ok: (varnaSc + vashyaSc) >= 2, text: `Varna (${varnaSc}/1) & Vashya (${vashyaSc}/2): ${(varnaSc + vashyaSc) >= 2 ? 'Constructive ego balance and natural mutual influence.' : 'Avoid ego clashes and practice equal partnership in decisions.'}` },
          { ok: successProb >= 60, text: `Overall Compatibility (${successProb}%): ${successProb >= 70 ? `${brideName} and ${groomName} form a strong, auspicious union recommended for marriage.` : successProb >= 50 ? 'Moderately favorable match that thrives on trust and steady communication.' : 'Challenging match—consult a senior astrologer and follow remedies before finalizing.'}` }
        ];

        return (
          <div className="space-y-6">
            <div className="p-8 text-center bg-gradient-to-b from-amber-50/60 to-white rounded-3xl border-2 border-dashed border-amber-300 space-y-5">
              <div className="text-3xl text-amber-600">🕉️ स्वस्ति न इन्द्रो वृद्धश्रवाः 🕉️</div>
              <h2 className="text-2xl font-serif font-black text-slate-900">Certificate of Vedic Matrimonial Compatibility</h2>
              <p className="text-slate-600 max-w-lg mx-auto text-sm leading-relaxed">
                This certifies that the astrological profiles of <strong>{brideName}</strong> and <strong>{groomName}</strong> have been thoroughly analyzed across 25 traditional and AI computational parameters.
              </p>
              <div className="p-4 bg-white rounded-2xl border border-amber-200 inline-block shadow-xs">
                <div className="text-xs text-slate-500 font-bold uppercase">Final Auspicious Grade</div>
                <div className={`text-2xl sm:text-3xl font-serif font-bold mt-1 ${gradeColor}`}>{gradeLabel}</div>
              </div>
              <p className="text-xs text-slate-500 font-medium">May Lord Shiva and Goddess Parvati shower eternal grace, prosperity, and joy upon this sacred union.</p>
            </div>

            {/* 10-Point Verdict: Why This Match Is Good or Bad */}
            <div className={`p-5 rounded-2xl border ${isGoodMatch ? 'bg-emerald-50/50 border-emerald-200' : 'bg-rose-50/50 border-rose-200'} space-y-3`}>
              <div className="flex items-center justify-between border-b border-slate-200 pb-2 flex-wrap gap-2">
                <h4 className="font-serif font-extrabold text-slate-900 text-base">
                  📋 {isHi ? '10 प्रमुख बिंदु: यह मिलान शुभ (Good) या अशुभ (Bad) क्यों है?' : '10 Key Points: Why This Match Is Good or Bad'}
                </h4>
                <span className={`px-3 py-0.5 rounded-full text-xs font-extrabold ${isGoodMatch ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'}`}>
                  {isGoodMatch ? (isHi ? '✅ शुभ मिलान (Good Match)' : '✅ Good Match') : (isHi ? '⚠️ सावधानी आवश्यक (Needs Caution)' : '⚠️ Challenging Match')}
                </span>
              </div>
              <ol className="space-y-2 text-xs sm:text-[13.5px] leading-relaxed text-slate-800">
                {tenPoints.map((pt, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 p-2.5 rounded-xl bg-white border border-slate-200/80">
                    <span className="shrink-0 mt-0.5">{pt.ok ? '✅' : '❌'}</span>
                    <span><strong>{idx + 1}.</strong> {pt.text}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        );
      }
    }
  ];

  const handleDownloadFullReport = async () => {
    setIsExporting(true);
    setDownloadProgress(10);
    try {
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      for (let i = 0; i < pages.length; i++) {
        setDownloadProgress(Math.round(((i + 1) / pages.length) * 100));
        setActivePage(i + 1);
        await new Promise(r => setTimeout(r, 120));

        const element = document.getElementById('deep-analysis-page-container');
        if (element) {
          const canvas = await html2canvas(element, { scale: 1.5, useCORS: true });
          const imgData = canvas.toDataURL('image/png');
          if (i > 0) pdf.addPage();
          pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        }
      }

      pdf.save(`${brideName}_and_${groomName}_25_Page_Deep_Kundali_Match_Report${isHi ? '_Hindi' : ''}.pdf`);
    } catch (err) {
      console.error('Error generating 25-page report:', err);
      alert('Error generating PDF report. Please try again.');
    } finally {
      setIsExporting(false);
      setDownloadProgress(0);
    }
  };

  const handleDownloadHtmlReport = async () => {
    setIsExporting(true);
    setDownloadProgress(5);
    const prevPage = activePage;
    try {
      const capturedPages = [];
      for (let i = 0; i < pages.length; i++) {
        setDownloadProgress(Math.round(((i + 1) / pages.length) * 100));
        setActivePage(i + 1);
        await new Promise(r => setTimeout(r, 90));
        const el = document.getElementById('deep-analysis-page-container');
        if (el) {
          capturedPages.push({
            num: pages[i].pageNumber || i + 1,
            title: pages[i].title || `Page ${i + 1}`,
            html: el.innerHTML
          });
        }
      }

      let collectedCss = '';
      for (const sheet of Array.from(document.styleSheets)) {
        try {
          for (const rule of Array.from(sheet.cssRules || [])) {
            collectedCss += rule.cssText + '\n';
          }
        } catch { /* skip cross-origin */ }
      }

      const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const navOpts = capturedPages
        .map(p => `<option value="mm-page-${p.num}">Page ${p.num}: ${esc(p.title)}</option>`)
        .join('');
      const pagesMarkup = capturedPages
        .map(p => `<section id="mm-page-${p.num}" class="mm-sheet">${p.html}</section>`)
        .join('\n');

      const htmlDoc = `<!DOCTYPE html>
<html lang="${isHi ? 'hi' : 'en'}">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${isHi ? '25-पृष्ठ गहन कुंडली मिलान रिपोर्ट' : '25-Page Deep Match Making Analysis'} — ${esc(brideName)} &amp; ${esc(groomName)}</title>
<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@700;800&family=Noto+Sans+Devanagari:wght@400;600;700;800&family=Noto+Serif+Devanagari:wght@700&display=swap" rel="stylesheet" />
<style>
${collectedCss}
:root { --bg:#f5efe6; --sheet:#ffffff; --gold:#c59b27; --maroon:#7c2d12; --navy:#0f3557; }
body.theme-white { --bg:#eef2f6; --sheet:#ffffff; }
body.theme-parchment { --bg:#ece2ce; --sheet:#fffdf7; }
* { box-sizing: border-box; }
body { margin: 0; background: var(--bg); font-family: "Noto Sans Devanagari", "Segoe UI", system-ui, sans-serif; color: #1e293b; }
.mm-topbar { position: sticky; top: 0; z-index: 999; background: linear-gradient(90deg, #7c2d12 0%, #b45309 55%, #9a3412 100%); color: #fff; padding: 11px 20px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; box-shadow: 0 4px 16px rgba(124,45,18,0.28); border-bottom: 2px solid #fde68a; }
.mm-topbar select, .mm-topbar button { padding: 7px 13px; border-radius: 8px; border: 1px solid rgba(253,230,138,0.5); background: rgba(255,255,255,0.16); color: #fff; font-size: 12.5px; font-weight: 700; cursor: pointer; }
.mm-topbar select option { color: #111; background: #fff; }
.mm-topbar button:hover, .mm-topbar select:hover { background: rgba(253,230,138,0.28); }
.mm-masthead { max-width: 890px; margin: 24px auto 0; padding: 20px 24px; text-align: center; background: linear-gradient(135deg, #fffdf7 0%, #fef3c7 100%); border: 2px solid var(--gold); border-radius: 14px; box-shadow: 0 6px 20px rgba(124,45,18,0.08); }
.mm-masthead h1 { margin: 0; font-family: "Cinzel", Georgia, serif; font-size: 26px; font-weight: 800; color: var(--maroon); letter-spacing: 3px; }
.mm-masthead h1::before, .mm-masthead h1::after { content: " ✦ "; color: var(--gold); font-size: 18px; vertical-align: middle; }
.mm-masthead p { margin: 5px 0 0; font-size: 13.5px; font-weight: 700; color: #b45309; }
.mm-wrap { max-width: 890px; margin: 22px auto 44px; padding: 0 12px; display: flex; flex-direction: column; gap: 24px; }
.mm-sheet { position: relative; background: var(--sheet); border: 1.5px solid #decba8; border-radius: 14px; padding: 38px 42px; box-shadow: 0 10px 28px rgba(124,45,18,0.08); }
.mm-sheet::before { content: ""; position: absolute; inset: 10px; border: 1.5px solid var(--gold); border-radius: 9px; pointer-events: none; opacity: 0.65; }
.mm-sheet::after { content: ""; position: absolute; inset: 14px; border: 0.6px solid rgba(124,45,18,0.22); border-radius: 6px; pointer-events: none; }
.mm-blessing { max-width: 890px; margin: 0 auto 24px; background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%); border: 1.5px solid var(--gold); border-radius: 14px; padding: 22px 24px; text-align: center; }
.mm-footer { text-align: center; padding: 18px; font-size: 13px; color: var(--maroon); font-weight: 700; letter-spacing: 0.4px; }
@media (max-width: 640px) { .mm-sheet { padding: 22px 18px; } .mm-sheet::before { inset: 6px; } .mm-sheet::after { inset: 9px; } }
@media print { .mm-topbar { display: none !important; } body { background: #fff !important; } .mm-wrap { margin: 0; max-width: 100%; padding: 0; gap: 0; } .mm-sheet { border: none; border-radius: 0; box-shadow: none; page-break-after: always; padding: 16mm; } .mm-sheet:last-child { page-break-after: auto; } }
</style>
</head>
<body>
  <div class="mm-topbar">
    <strong>✦ ${isHi ? '25-पृष्ठ गहन कुंडली मिलान रिपोर्ट' : '25-Page Deep Match Making Report'} — ${esc(brideName)} &amp; ${esc(groomName)}</strong>
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
      <select onchange="if(this.value){document.getElementById(this.value)?.scrollIntoView({behavior:'smooth'});}">
        <option value="">${isHi ? 'पृष्ठ चुनें (1–25)...' : 'Jump to Page (1–25)...'}</option>
        ${navOpts}
      </select>
      <select onchange="document.body.className=this.value;">
        <option value="">🎨 ${isHi ? 'रॉयल आइवरी' : 'Royal Ivory'}</option>
        <option value="theme-white">⬜ ${isHi ? 'शुद्ध सफेद' : 'Pure White'}</option>
        <option value="theme-parchment">📜 ${isHi ? 'पर्चमेंट' : 'Warm Parchment'}</option>
      </select>
      <button onclick="window.print()">🖨️ ${isHi ? 'प्रिंट / PDF सेव करें' : 'Print / Save PDF'}</button>
    </div>
  </div>
  <div class="mm-masthead">
    <h1>ASTROJI CONSULT</h1>
    <p>www.astrojiconsult.com • ${isHi ? 'वैदिक युगल कुंडली मिलान महा-विश्लेषण' : 'Vedic Couple Compatibility & Ashtakoota Analysis'}</p>
  </div>
  <div class="mm-wrap">
    ${pagesMarkup}
  </div>
  <div class="mm-blessing">
    <div style="font-size:17.5px;font-weight:800;color:#7c2d12;line-height:1.75;margin-bottom:6px;">
      &ldquo;शान्तिरस्तु शिवं चास्तु शुभं चास्तु धनं तथा। ऋद्धिरस्तु वृद्धिरस्तु ब्राह्मणानां प्रसादतः॥&rdquo;
    </div>
    <div style="font-size:14px;color:#475569;margin-bottom:10px;">
      ${isHi ? 'अर्थ: नवदंपति के जीवन में शांति, कल्याण, शुभता, धन-वृद्धि और अखंड सौभाग्य बना रहे।' : 'May eternal peace, auspiciousness, harmony, and prosperity bless this union.'}
    </div>
    <div style="font-size:19px;font-weight:800;color:#0f3557;">Thank You</div>
    <div style="font-size:14px;font-weight:700;color:#b45309;">www.astrojiconsult.com</div>
  </div>
  <div class="mm-footer">✦ AstroJi Consult • www.astrojiconsult.com • ${isHi ? '25-पृष्ठ गहन कुंडली मिलान विश्लेषण रिपोर्ट' : '25-Page Deep Match Making Analysis Report'} ✦</div>
</body>
</html>`;

      const blob = new Blob([htmlDoc], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${brideName}_and_${groomName}_25_Page_Deep_Kundali_Match_Report${isHi ? '_Hindi' : ''}.html`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      console.error('Error generating 25-page HTML report:', err);
      alert('Error generating HTML report. Please try again.');
    } finally {
      setActivePage(prevPage);
      setIsExporting(false);
      setDownloadProgress(0);
    }
  };

  const currentPage = pages[activePage - 1];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/70 backdrop-blur-md animate-fadeIn">
      <div className="bg-white rounded-[2rem] w-full max-w-5xl shadow-2xl border border-amber-200/80 flex flex-col max-h-[92vh] overflow-hidden">

        {/* Modal Top Bar */}
        <div className="px-6 py-4 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white flex items-center justify-between shadow-md">
          <div className="flex items-center gap-3">
            <span className="text-2xl">📖</span>
            <div>
              <h3 className="font-serif font-black text-base sm:text-lg tracking-wide">
                25-Page Deep Match Making Analysis Report
              </h3>
              <p className="text-xs text-amber-100 font-medium flex items-center gap-2">
                <span>Hybrid Vedic Astrology &amp; Gemini AI Synthesis</span>
                {isGeneratingAi && <span className="px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-bold animate-pulse">🤖 Synthesizing AI...</span>}
                {!isGeneratingAi && aiHybridData[reportLang]?.chapters && <span className="px-2 py-0.5 rounded-full bg-emerald-500/90 text-white text-[10px] font-bold">✨ AI Hybrid Active</span>}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            <div className="inline-flex rounded-xl bg-white/20 p-0.5 border border-white/30">
              <button
                type="button"
                onClick={() => setReportLang('en')}
                className={`px-2.5 py-1.5 text-[11px] font-bold rounded-lg transition cursor-pointer ${!isHi ? 'bg-white text-amber-800 shadow-xs' : 'text-white hover:bg-white/10'}`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setReportLang('hi')}
                className={`px-2.5 py-1.5 text-[11px] font-bold rounded-lg transition cursor-pointer ${isHi ? 'bg-white text-amber-800 shadow-xs' : 'text-white hover:bg-white/10'}`}
              >
                हिंदी
              </button>
            </div>
            <button
              onClick={handleDownloadHtmlReport}
              disabled={isExporting}
              className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {isExporting ? `Exporting (${downloadProgress}%)...` : (isHi ? '🌐 25-पृष्ठ HTML डाउनलोड' : '🌐 Download 25-Page HTML')}
            </button>
            <button
              onClick={handleDownloadFullReport}
              disabled={isExporting}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isExporting ? `Exporting (${downloadProgress}%)...` : (isHi ? '⬇ 25-पृष्ठ PDF डाउनलोड' : '⬇ Download 25-Page PDF')}
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center font-bold text-sm transition cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Modal Body: Sidebar Index + Page Content */}
        <div className="flex-1 flex overflow-hidden">
          {/* Chapter Navigation Sidebar */}
          <div className="w-64 border-r border-slate-200 bg-slate-50/80 p-3 overflow-y-auto hidden md:block">
            <span className="block text-[11px] font-black uppercase text-slate-400 mb-2 px-2 tracking-wider">Chapters (25 Pages)</span>
            <div className="space-y-1">
              {pages.map((p) => {
                const isSelected = activePage === p.pageNumber;
                return (
                  <button
                    key={p.pageNumber}
                    onClick={() => setActivePage(p.pageNumber)}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition flex items-center justify-between ${isSelected
                        ? 'bg-amber-500 text-white shadow-xs font-bold'
                        : 'text-slate-700 hover:bg-amber-100/50'
                      }`}
                  >
                    <span className="truncate pr-2">Page {p.pageNumber}: {p.title}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Page Viewer */}
          <div className="flex-1 p-6 md:p-8 overflow-y-auto bg-slate-100/60 flex flex-col items-center">
            <div
              id="deep-analysis-page-container"
              className="w-full max-w-3xl bg-white rounded-3xl p-8 sm:p-10 shadow-lg border border-slate-200/80 min-h-[580px] flex flex-col justify-between"
            >
              <div>
                {/* Header for page */}
                <div className="border-b border-amber-100 pb-4 mb-6 flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full inline-block mb-1.5">
                      {currentPage.category}
                    </span>
                    <h2 className="text-xl sm:text-2xl font-serif font-black text-slate-900">{currentPage.title}</h2>
                    <p className="text-xs text-slate-500">{currentPage.subTitle}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-black font-serif text-slate-300">#{currentPage.pageNumber}</span>
                  </div>
                </div>

                {/* Content */}
                <div className="py-2">
                  {currentPage.render()}
                  {currentPage.pageNumber > 1 && renderChapterDeepNarrative(currentPage)}
                  {currentPage.pageNumber === 25 && renderCouplePersonalizedQA()}
                </div>
              </div>

              {/* Page Footer */}
              <div className="pt-6 mt-8 border-t border-slate-100 flex justify-between items-center text-[11px] text-slate-400">
                <span>Vedic Astrology Match Making Consultation</span>
                <span>Page {currentPage.pageNumber} of 25</span>
              </div>
            </div>

            {/* Pagination Controls */}
            <div className="flex items-center gap-4 mt-6">
              <button
                disabled={activePage === 1}
                onClick={() => setActivePage(p => Math.max(1, p - 1))}
                className="px-4 py-2 bg-white border border-slate-200 text-slate-700 font-bold text-xs rounded-xl shadow-xs disabled:opacity-40 hover:bg-slate-50 transition cursor-pointer"
              >
                ← Previous Page
              </button>
              <span className="text-xs font-bold text-slate-600">Page {activePage} of 25</span>
              <button
                disabled={activePage === 25}
                onClick={() => setActivePage(p => Math.min(25, p + 1))}
                className="px-4 py-2 bg-white border border-slate-200 text-slate-700 font-bold text-xs rounded-xl shadow-xs disabled:opacity-40 hover:bg-slate-50 transition cursor-pointer"
              >
                Next Page →
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
