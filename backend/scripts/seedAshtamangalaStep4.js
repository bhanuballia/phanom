require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const AshtamangalaTranslation = require('../models/AshtamangalaTranslation');

const STEP4_TRANSLATIONS = {
  hi: {
    "Your Divine Question": "आपका दिव्य प्रश्न",
    "Type a question or select a preset diagnostic": "प्रश्न लिखें या त्वरित निदान चुनें",
    "e.g., Why is my endeavor blocked? What are the karmic impediments?": "जैसे, मेरे प्रयास में बाधा क्यों है? कर्मिक अवरोध क्या हैं?",
    "Synthesizing Prasna...": "प्रश्न का विश्लेषण हो रहा है...",
    "Cast Prasna & Scan Doshas": "प्रश्न डालें और दोष जांचें",
    "Quick Diagnostics:": "त्वरित निदान:",
    "Scan": "जाँच",
    "Reset Filter (All)": "फ़िल्टर रीसेट करें (सभी)",
    "Diagnostic View": "निदान दृश्य",
    "Comprehensive Horary Analysis (All Sections)": "संपूर्ण होरारी विश्लेषण (सभी अनुभाग)",
    "All Analysis": "संपूर्ण विश्लेषण",
    "Deva & Pitru Dosha": "देव और पितृ दोष",
    "Sarpa Shapa": "सर्प शाप",
    "Drishti & Shatru": "दृष्टि और शत्रु",
    "Vastu & Land": "वास्तु और भूमि",
    "Deva & Pitru Dosha Diagnostic Scan": "देव और पितृ दोष निदान जाँच",
    "Sarpa Dosha / Naga Shapa Diagnostic Scan": "सर्प दोष / नाग शाप निदान जाँच",
    "Drishti & Shatru Badha Diagnostic Scan": "दृष्टि और शत्रु बाधा निदान जाँच",
    "Vastu & Land Energy Diagnostic Scan": "वास्तु और भूमि ऊर्जा निदान जाँच"
  },
  bn: {
    "Your Divine Question": "আপনার দিব্য প্রশ্ন",
    "Type a question or select a preset diagnostic": "প্রশ্ন লিখুন অথবা দ্রুত নির্ণয় নির্বাচন করুন",
    "e.g., Why is my endeavor blocked? What are the karmic impediments?": "যেমন, আমার প্রচেষ্টা কেন বাধাগ্রস্ত? কর্মগত বাধা কী?",
    "Synthesizing Prasna...": "প্রশ্ন বিশ্লেষণ হচ্ছে...",
    "Cast Prasna & Scan Doshas": "প্রশ্ন করুন ও দোষ পরীক্ষা করুন",
    "Quick Diagnostics:": "দ্রুত নির্ণয়:",
    "Scan": "পরীক্ষা",
    "Reset Filter (All)": "ফিল্টার রিসেট করুন (সব)",
    "Diagnostic View": "নির্ণয় দৃশ্য",
    "Comprehensive Horary Analysis (All Sections)": "সম্পূর্ণ হোয়ারি বিশ্লেষণ (সকল বিভাগ)",
    "All Analysis": "সম্পূর্ণ বিশ্লেষণ",
    "Deva & Pitru Dosha": "দেব ও পিতৃ দোষ",
    "Sarpa Shapa": "সর্প শাপ",
    "Drishti & Shatru": "দৃষ্টি ও শত্রু",
    "Vastu & Land": "বাস্তু ও ভূমি",
    "Deva & Pitru Dosha Diagnostic Scan": "দেব ও পিতৃ দোষ নির্ণয় পরীক্ষা",
    "Sarpa Dosha / Naga Shapa Diagnostic Scan": "সর্প দোষ / নাগ শাপ নির্ণয় পরীক্ষা",
    "Drishti & Shatru Badha Diagnostic Scan": "দৃষ্টি ও শত্রু বাধা নির্ণয় পরীক্ষা",
    "Vastu & Land Energy Diagnostic Scan": "বাস্তু ও ভূমি শক্তি নির্ণয় পরীক্ষা"
  },
  ta: {
    "Your Divine Question": "உங்கள் தெய்வீக கேள்வி",
    "Cast Prasna & Scan Doshas": "பிரச்னம் போட்டு தோஷம் ஆராய்க",
    "Quick Diagnostics:": "விரைவு ஆய்வு:",
    "Scan": "ஆய்வு",
    "Diagnostic View": "ஆய்வு பார்வை",
    "Comprehensive Horary Analysis (All Sections)": "முழுமையான பிரச்ன பகுப்பாய்வு",
    "All Analysis": "அனைத்து ஆய்வு",
    "Deva & Pitru Dosha": "தேவ & பித்ரு தோஷம்",
    "Sarpa Shapa": "சர்ப்ப சாபம்",
    "Drishti & Shatru": "திருஷ்டி & சத்ரு",
    "Vastu & Land": "வாஸ்து & பூமி"
  },
  te: {
    "Your Divine Question": "మీ దివ్య ప్రశ్న",
    "Cast Prasna & Scan Doshas": "ప్రశ్న వేసి దోషాలు పరిశీలించండి",
    "Quick Diagnostics:": "త్వరిత నిర్ధారణ:",
    "Scan": "పరిశీలన",
    "Diagnostic View": "నిర్ధారణ వీక్షణ",
    "Comprehensive Horary Analysis (All Sections)": "సమగ్ర ప్రశ్న విశ్లేషణ",
    "All Analysis": "అన్ని విశ్లేషణలు",
    "Deva & Pitru Dosha": "దేవ & పితృ దోషం",
    "Sarpa Shapa": "సర్ప శాపం",
    "Drishti & Shatru": "దృష్టి & శత్రువు",
    "Vastu & Land": "వాస్తు & భూమి"
  },
  kn: {
    "Your Divine Question": "ನಿಮ್ಮ ದಿವ್ಯ ಪ್ರಶ್ನೆ",
    "Cast Prasna & Scan Doshas": "ಪ್ರಶ್ನೆ ಹಾಕಿ ದೋಷ ಪರೀಕ್ಷಿಸಿ",
    "Quick Diagnostics:": "ತ್ವರಿತ ಪರೀಕ್ಷೆ:",
    "Scan": "ಪರೀಕ್ಷೆ",
    "Diagnostic View": "ನಿರ್ಣಯ ನೋಟ",
    "All Analysis": "ಎಲ್ಲಾ ವಿಶ್ಲೇಷಣೆ",
    "Deva & Pitru Dosha": "ದೇವ ಮತ್ತು ಪಿತೃ ದೋಷ",
    "Sarpa Shapa": "ಸರ್ಪ ಶಾಪ",
    "Drishti & Shatru": "ದೃಷ್ಟಿ ಮತ್ತು ಶತ್ರು",
    "Vastu & Land": "ವಾಸ್ತು ಮತ್ತು ಭೂಮಿ"
  },
  gu: {
    "Your Divine Question": "તમારો દિવ્ય પ્રશ્ન",
    "Cast Prasna & Scan Doshas": "પ્રશ્ન નાખો અને દોષ તપાસો",
    "Quick Diagnostics:": "ઝડપી નિદાન:",
    "Scan": "તપાસ",
    "Diagnostic View": "નિદાન દૃશ્ય",
    "All Analysis": "બધું વિશ્લેષણ",
    "Deva & Pitru Dosha": "દેવ અને પિતૃ દોષ",
    "Sarpa Shapa": "સર્પ શાપ",
    "Drishti & Shatru": "દૃષ્ટિ અને શત્રુ",
    "Vastu & Land": "વાસ્તુ અને ભૂમિ"
  },
  mr: {
    "Your Divine Question": "तुमचा दिव्य प्रश्न",
    "Cast Prasna & Scan Doshas": "प्रश्न टाका आणि दोष तपासा",
    "Quick Diagnostics:": "त्वरित निदान:",
    "Scan": "तपासणी",
    "Diagnostic View": "निदान दृश्य",
    "All Analysis": "संपूर्ण विश्लेषण",
    "Deva & Pitru Dosha": "देव आणि पितृ दोष",
    "Sarpa Shapa": "सर्प शाप",
    "Drishti & Shatru": "दृष्टी आणि शत्रू",
    "Vastu & Land": "वास्तू आणि भूमी"
  },
  ml: {
    "Your Divine Question": "നിങ്ങളുടെ ദിവ്യ ചോദ്യം",
    "Cast Prasna & Scan Doshas": "പ്രശ്നം നോക്കി ദോഷങ്ങൾ പരിശോധിക്കുക",
    "Quick Diagnostics:": "ദ്രുത പരിശോധന:",
    "Scan": "പരിശോധന",
    "Diagnostic View": "പരിശോധനാ കാഴ്ച",
    "All Analysis": "മുഴുവൻ വിശകലനം",
    "Deva & Pitru Dosha": "ദേവ & പിതൃ ദോഷം",
    "Sarpa Shapa": "സർപ്പ ശാപം",
    "Drishti & Shatru": "ദൃഷ്ടി & ശത്രു",
    "Vastu & Land": "വാസ്തു & ഭൂമി"
  },
  pa: {
    "Your Divine Question": "ਤੁਹਾਡਾ ਦਿਵਯ ਸਵਾਲ",
    "Cast Prasna & Scan Doshas": "ਪ੍ਰਸ਼ਨ ਪਾਓ ਅਤੇ ਦੋਸ਼ ਜਾਂਚੋ",
    "Quick Diagnostics:": "ਤੁਰੰਤ ਜਾਂਚ:",
    "Scan": "ਜਾਂਚ",
    "Diagnostic View": "ਨਿਦਾਨ ਦ੍ਰਿਸ਼",
    "All Analysis": "ਸਾਰਾ ਵਿਸ਼ਲੇਸ਼ਣ",
    "Deva & Pitru Dosha": "ਦੇਵ ਅਤੇ ਪਿਤृ ਦੋਸ਼",
    "Sarpa Shapa": "ਸਰਪ ਸ਼ਾਪ",
    "Drishti & Shatru": "ਦ੍ਰਿਸ਼ਟੀ ਅਤੇ ਸ਼ਤਰੂ",
    "Vastu & Land": "ਵਾਸਤੂ ਅਤੇ ਭੂਮੀ"
  },
  sa: {
    "Your Divine Question": "भवतः दिव्यप्रश्नः",
    "Cast Prasna & Scan Doshas": "प्रश्नं प्रक्षिप्य दोषान् परीक्षताम्",
    "Quick Diagnostics:": "त्वरितपरीक्षणम्:",
    "Scan": "परीक्षणम्",
    "Diagnostic View": "निदानदर्शनम्",
    "All Analysis": "सम्पूर्णविश्लेषणम्",
    "Deva & Pitru Dosha": "देवपितृदोषः",
    "Sarpa Shapa": "सर्पशापः",
    "Drishti & Shatru": "दृष्टिशत्रुबाधा",
    "Vastu & Land": "वास्तुभूमिदोषः"
  }
};

async function run() {
  const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://localhost:27017/astrology';
  await mongoose.connect(mongoUri);
  console.log('Connected to MongoDB');

  for (const [lang, newMap] of Object.entries(STEP4_TRANSLATIONS)) {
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
    console.log(`Merged Step 4 -> ${lang} (total ${entries.length} keys)`);
  }

  await mongoose.disconnect();
  console.log('Step 4 Diagnostic View translations saved to MongoDB for all 10 Indian languages!');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
