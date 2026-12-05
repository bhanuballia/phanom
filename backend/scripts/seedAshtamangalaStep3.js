require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const AshtamangalaTranslation = require('../models/AshtamangalaTranslation');

const STEP3_TRANSLATIONS = {
  hi: {
    "Select Arudha Lagna (Querent Sign)": "आरूढ़ लग्न चुनें (प्रश्नकर्ता राशि)",
    "Selected": "चयनित",
    "Don't know your Arudha? Pick manually or click any 1-click auto-assist button below:": "अपना आरूढ़ नहीं जानते? स्वयं चुनें या नीचे 1-क्लिक ऑटो-असिस्ट बटन दबाएँ:",
    "Calculating...": "गणना हो रही है...",
    "Current Udaya": "वर्तमान उदय",
    "Real-time sky Lagna": "तात्कालिक आकाश लग्न",
    "Janma Rasi": "जन्म राशि",
    "My Natal Moon sign": "मेरी जन्म चन्द्र राशि",
    "Birth Lagna": "जन्म लग्न",
    "My Natal Ascendant": "मेरा जन्म लग्न",
    "Divine Touch": "दिव्य स्पर्श",
    "Kerala Swarna Platter": "केरल स्वर्ण थाल",
    "Compare with Janma Kundali (Birth Chart)": "जन्म कुंडली से तुलना करें",
    "Optional": "वैकल्पिक",
    "Cross-examine your Natal Moon (Janma Rasi) and Lagna against current Horary Arudha (Janma-Prasna Samvada).": "वर्तमान प्रश्न आरूढ़ के साथ अपनी जन्म राशि और लग्न का मिलान (जन्म-प्रश्न संवाद) करें।",
    "Aries": "मेष", "Taurus": "वृषभ", "Gemini": "मिथुन", "Cancer": "कर्क",
    "Leo": "सिंह", "Virgo": "कन्या", "Libra": "तुला", "Scorpio": "वृश्चिक",
    "Sagittarius": "धनु", "Capricorn": "मकर", "Aquarius": "कुंभ", "Pisces": "मीन"
  },
  bn: {
    "Select Arudha Lagna (Querent Sign)": "আরূঢ় লগ্ন নির্বাচন করুন (প্রশ্নকর্তার রাশি)",
    "Selected": "নির্বাচিত",
    "Don't know your Arudha? Pick manually or click any 1-click auto-assist button below:": "আপনার আরূঢ় জানেন না? নিজে নির্বাচন করুন অথবা নিচের ১-ক্লিক অটো-অ্যাসিস্ট বোতামে ক্লিক করুন:",
    "Calculating...": "গণনা হচ্ছে...",
    "Current Udaya": "বর্তমান উদয়",
    "Real-time sky Lagna": "তাৎক্ষণিক আকাশ লগ্ন",
    "Janma Rasi": "জন্ম রাশি",
    "My Natal Moon sign": "আমার জন্ম চন্দ্র রাশি",
    "Birth Lagna": "জন্ম লগ্ন",
    "My Natal Ascendant": "আমার জন্ম লগ্ন",
    "Divine Touch": "দিব্য স্পর্শ",
    "Kerala Swarna Platter": "কেরালা স্বর্ণ থালা",
    "Compare with Janma Kundali (Birth Chart)": "জন্ম কুণ্ডলীর সাথে তুলনা করুন",
    "Optional": "ঐচ্ছিক",
    "Cross-examine your Natal Moon (Janma Rasi) and Lagna against current Horary Arudha (Janma-Prasna Samvada).": "বর্তমান প্রশ্ন আরূঢ়ের সাথে আপনার জন্ম রাশি ও লগ্নের তুলনা (জন্ম-প্রশ্ন সংবাদ) করুন।",
    "Aries": "মেষ", "Taurus": "বৃষ", "Gemini": "মিথুন", "Cancer": "কর্কট",
    "Leo": "সিংহ", "Virgo": "কন্যা", "Libra": "তুলা", "Scorpio": "বৃশ্চিক",
    "Sagittarius": "ধনু", "Capricorn": "মকর", "Aquarius": "কুম্ভ", "Pisces": "মীন"
  },
  ta: {
    "Select Arudha Lagna (Querent Sign)": "ஆருட லக்னத்தைத் தேர்ந்தெடுக்கவும்",
    "Selected": "தேர்ந்தெடுக்கப்பட்டது",
    "Current Udaya": "தற்போதைய உதயம்",
    "Real-time sky Lagna": "நிகழ்நேர லக்னம்",
    "Janma Rasi": "ஜன்ம ராசி",
    "My Natal Moon sign": "எனது பிறப்பு ராசி",
    "Birth Lagna": "பிறப்பு லக்னம்",
    "My Natal Ascendant": "எனது பிறப்பு லக்னம்",
    "Divine Touch": "தெய்வீக தொடுதல்",
    "Kerala Swarna Platter": "கேரள தங்கத் தட்டு",
    "Compare with Janma Kundali (Birth Chart)": "ஜாதகத்துடன் ஒப்பிடுக",
    "Optional": "விருப்பமானது",
    "Aries": "மேஷம்", "Taurus": "ரிஷபம்", "Gemini": "மிதுனம்", "Cancer": "கடகம்",
    "Leo": "சிம்மம்", "Virgo": "கன்னி", "Libra": "துலாம்", "Scorpio": "விருச்சிகம்",
    "Sagittarius": "தனுசு", "Capricorn": "மகரம்", "Aquarius": "கும்பம்", "Pisces": "மீனம்"
  },
  te: {
    "Select Arudha Lagna (Querent Sign)": "ఆరూఢ లగ్నాన్ని ఎంచుకోండి",
    "Selected": "ఎంచుకున్నది",
    "Current Udaya": "ప్రస్తుత ఉదయం",
    "Real-time sky Lagna": "ప్రస్తుత ఆకాశ లగ్నం",
    "Janma Rasi": "జన్మ రాశి",
    "My Natal Moon sign": "నా జన్మ రాశి",
    "Birth Lagna": "జన్మ లగ్నం",
    "My Natal Ascendant": "నా జన్మ లగ్నం",
    "Divine Touch": "దివ్య స్పర్శ",
    "Kerala Swarna Platter": "కేరళ స్వర్ణ పళ్లెం",
    "Compare with Janma Kundali (Birth Chart)": "జన్మ కుండలితో పోల్చండి",
    "Optional": "ఐచ్ఛికం",
    "Aries": "మేషం", "Taurus": "వృషభం", "Gemini": "మిథునం", "Cancer": "కర్కాటకం",
    "Leo": "సింహం", "Virgo": "కన్య", "Libra": "తుల", "Scorpio": "వృశ్చికం",
    "Sagittarius": "ధనుస్సు", "Capricorn": "మకరం", "Aquarius": "కుంభం", "Pisces": "మీనం"
  },
  kn: {
    "Select Arudha Lagna (Querent Sign)": "ಆರೂಢ ಲಗ್ನವನ್ನು ಆಯ್ಕೆಮಾಡಿ",
    "Selected": "ಆಯ್ಕೆಯಾಗಿದೆ",
    "Current Udaya": "ಪ್ರಸ್ತುತ ಉದಯ",
    "Janma Rasi": "ಜನ್ಮ ರಾಶಿ",
    "Birth Lagna": "ಜನ್ಮ ಲಗ್ನ",
    "Divine Touch": "ದಿವ್ಯ ಸ್ಪರ್ಶ",
    "Compare with Janma Kundali (Birth Chart)": "ಜನ್ಮ ಕುಂಡಲಿಯೊಂದಿಗೆ ಹೋಲಿಸಿ",
    "Optional": "ಐಚ್ಛಿಕ",
    "Aries": "ಮೇಷ", "Taurus": "ವೃಷಭ", "Gemini": "ಮಿಥುನ", "Cancer": "ಕರ್ಕಾಟಕ",
    "Leo": "ಸಿಂಹ", "Virgo": "ಕನ್ಯಾ", "Libra": "ತುಲಾ", "Scorpio": "ವೃಶ್ಚಿಕ",
    "Sagittarius": "ಧನು", "Capricorn": "ಮಕರ", "Aquarius": "ಕುಂಭ", "Pisces": "ಮೀನ"
  },
  gu: {
    "Select Arudha Lagna (Querent Sign)": "આરૂઢ લગ્ન પસંદ કરો",
    "Selected": "પસંદ કરેલ",
    "Current Udaya": "વર્તમાન ઉદય",
    "Janma Rasi": "જન્મ રાશિ",
    "Birth Lagna": "જન્મ લગ્ન",
    "Divine Touch": "દિવ્ય સ્પર્શ",
    "Compare with Janma Kundali (Birth Chart)": "જન્મ કુંડળી સાથે સરખામણી કરો",
    "Optional": "વૈકલ્પિક",
    "Aries": "મેષ", "Taurus": "વૃષભ", "Gemini": "મિથુન", "Cancer": "કર્ક",
    "Leo": "સિંહ", "Virgo": "કન્યા", "Libra": "તુલા", "Scorpio": "વૃશ્ચિક",
    "Sagittarius": "ધનુ", "Capricorn": "મકર", "Aquarius": "કુંભ", "Pisces": "મીન"
  },
  mr: {
    "Select Arudha Lagna (Querent Sign)": "आरूढ लग्न निवडा",
    "Selected": "निवडलेले",
    "Current Udaya": "वर्तमान उदय",
    "Janma Rasi": "जन्म राशी",
    "Birth Lagna": "जन्म लग्न",
    "Divine Touch": "दिव्य स्पर्श",
    "Compare with Janma Kundali (Birth Chart)": "जन्म कुंडलीशी तुलना करा",
    "Optional": "ऐच्छिक",
    "Aries": "मेष", "Taurus": "वृषभ", "Gemini": "मिथुन", "Cancer": "कर्क",
    "Leo": "सिंह", "Virgo": "कन्या", "Libra": "तूळ", "Scorpio": "वृश्चिक",
    "Sagittarius": "धनु", "Capricorn": "मकर", "Aquarius": "कुंभ", "Pisces": "मीन"
  },
  ml: {
    "Select Arudha Lagna (Querent Sign)": "ആരൂഢ ലഗ്നം തിരഞ്ഞെടുക്കുക",
    "Selected": "തിരഞ്ഞെടുത്തത്",
    "Current Udaya": "നിലവിലെ ഉദയം",
    "Janma Rasi": "ജന്മ രാശി",
    "Birth Lagna": "ജന്മ ലഗ്നം",
    "Divine Touch": "ദിവ്യ സ്പർശം",
    "Compare with Janma Kundali (Birth Chart)": "ജാതകവുമായി താരതമ്യം ചെയ്യുക",
    "Optional": "ഐച്ഛികം",
    "Aries": "മേടം", "Taurus": "ഇടവം", "Gemini": "മിഥുനം", "Cancer": "കർക്കടകം",
    "Leo": "ചിങ്ങം", "Virgo": "കന്നി", "Libra": "തുലാം", "Scorpio": "വൃശ്ചികം",
    "Sagittarius": "ധനു", "Capricorn": "മകരം", "Aquarius": "കുംഭം", "Pisces": "മീനം"
  },
  pa: {
    "Select Arudha Lagna (Querent Sign)": "ਆਰੂੜ ਲਗਨ ਚੁਣੋ",
    "Selected": "ਚੁਣਿਆ ਗਿਆ",
    "Current Udaya": "ਮੌਜੂਦਾ ਉਦੈ",
    "Janma Rasi": "ਜਨਮ ਰਾਸ਼ੀ",
    "Birth Lagna": "ਜਨਮ ਲਗਨ",
    "Divine Touch": "ਦਿਵਯ ਸਪਰਸ਼",
    "Compare with Janma Kundali (Birth Chart)": "ਜਨਮ ਕੁੰਡਲੀ ਨਾਲ ਤੁਲਨਾ ਕਰੋ",
    "Optional": "ਵਿਕਲਪਿਕ",
    "Aries": "ਮੇਖ", "Taurus": "ਬ੍ਰਿਖ", "Gemini": "ਮਿਥੁਨ", "Cancer": "ਕਰਕ",
    "Leo": "ਸਿੰਘ", "Virgo": "ਕੰਨਿਆ", "Libra": "ਤੁਲਾ", "Scorpio": "ਬ੍ਰਿਸ਼ਚਕ",
    "Sagittarius": "ਧਨੁ", "Capricorn": "ਮਕਰ", "Aquarius": "ਕੁੰਭ", "Pisces": "ਮੀਨ"
  },
  sa: {
    "Select Arudha Lagna (Querent Sign)": "आरूढलग्नं चिनुत",
    "Selected": "चितम्",
    "Current Udaya": "वर्तमानोदयः",
    "Janma Rasi": "जन्मराशिः",
    "Birth Lagna": "जन्मलग्नम्",
    "Divine Touch": "दिव्यस्पर्शः",
    "Compare with Janma Kundali (Birth Chart)": "जन्मकुण्डल्या सह तुलनां कुरुत",
    "Optional": "ऐच्छिकम्",
    "Aries": "मेषः", "Taurus": "वृषभः", "Gemini": "मिथुनम्", "Cancer": "कर्कः",
    "Leo": "सिंहः", "Virgo": "कन्या", "Libra": "तुला", "Scorpio": "वृश्चिकः",
    "Sagittarius": "धनुः", "Capricorn": "मकरः", "Aquarius": "कुम्भः", "Pisces": "मीनः"
  }
};

async function run() {
  const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://localhost:27017/astrology';
  await mongoose.connect(mongoUri);
  console.log('Connected to MongoDB');

  for (const [lang, newMap] of Object.entries(STEP3_TRANSLATIONS)) {
    const existing = await AshtamangalaTranslation.findOne({ lang });
    const merged = new Map();
    if (existing && Array.isArray(existing.entries)) {
      for (const e of existing.entries) {
        merged.set(e.key, e.value);
      }
    }
    for (const [k, v] of Object.entries(newMap)) {
      merged.set(k, v);
    }
    const entries = Array.from(merged.entries()).map(([key, value]) => ({ key, value }));
    await AshtamangalaTranslation.findOneAndUpdate(
      { lang },
      { lang, entries },
      { upsert: true, new: true }
    );
    console.log(`Merged Step 3 -> ${lang} (total ${entries.length} keys)`);
  }

  await mongoose.disconnect();
  console.log('Step 3 translations saved to MongoDB for all 10 Indian languages!');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
