require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const AshtamangalaTranslation = require('../models/AshtamangalaTranslation');

const STEP5_TRANSLATIONS = {
  hi: {
    "Structured Daivajna Consultation Report": "संरचित दैवज्ञ परामर्श रिपोर्ट",
    "Comprehensive reading structured across the 5 core analytical pillars of Kerala Prasna Marga.": "केरल प्रश्न मार्ग के 5 प्रमुख विश्लेषणात्मक स्तंभों पर आधारित संपूर्ण फलादेश।",
    "All Sections": "सभी अनुभाग",
    "Tabbed View": "टैब दृश्य",
    "The Verdict": "अंतिम निर्णय",
    "Janma Samvada": "जन्म संवाद",
    "Current Hindrances": "वर्तमान बाधाएँ",
    "Karmic Origin": "कर्मिक मूल",
    "Time of Resolution": "समाधान का समय",
    "Prescribed Parihara": "निर्धारित परिहार (उपाय)",
    "Pillar 1: Astrological Verdict": "स्तंभ 1: ज्योतिषीय निर्णय"
  },
  bn: {
    "Structured Daivajna Consultation Report": "সুসংগঠিত দৈবজ্ঞ পরামর্শ প্রতিবেদন",
    "Comprehensive reading structured across the 5 core analytical pillars of Kerala Prasna Marga.": "কেরালা প্রশ্ন মার্গের ৫টি মূল বিশ্লেষণাত্মক স্তম্ভের ওপর ভিত্তি করে সম্পূর্ণ ফলাফল।",
    "All Sections": "সকল বিভাগ",
    "Tabbed View": "ট্যাব ভিউ",
    "The Verdict": "চূড়ান্ত সিদ্ধান্ত",
    "Janma Samvada": "জন্ম সংবাদ",
    "Current Hindrances": "বর্তমান বাধা",
    "Karmic Origin": "কর্মগত উৎস",
    "Time of Resolution": "সমাধানের সময়",
    "Prescribed Parihara": "নির্ধারিত পরিহার (প্রতিকার)",
    "Pillar 1: Astrological Verdict": "স্তম্ভ ১: জ্যোতিষীয় সিদ্ধান্ত"
  },
  ta: {
    "Structured Daivajna Consultation Report": "கட்டமைக்கப்பட்ட ஜோதிட ஆலோசனை அறிக்கை",
    "All Sections": "அனைத்து பிரிவுகள்",
    "Tabbed View": "தாவல் பார்வை",
    "The Verdict": "தீர்ப்பு",
    "Janma Samvada": "ஜன்ம சம்வாதம்",
    "Current Hindrances": "தற்போதைய தடைகள்",
    "Karmic Origin": "கர்ம மூலம்",
    "Time of Resolution": "தீர்வு நேரம்",
    "Prescribed Parihara": "பரிந்துரைக்கப்பட்ட பரிகாரம்",
    "Pillar 1: Astrological Verdict": "தூண் 1: ஜோதிட தீர்ப்பு"
  },
  te: {
    "Structured Daivajna Consultation Report": "దైవజ్ఞ సంప్రదింపు నివేదిక",
    "All Sections": "అన్ని విభాగాలు",
    "Tabbed View": "ట్యాబ్ వీక్షణ",
    "The Verdict": "తుది తీర్పు",
    "Janma Samvada": "జన్మ సంవాదం",
    "Current Hindrances": "ప్రస్తుత అడ్డంకులు",
    "Karmic Origin": "కర్మ మూలం",
    "Time of Resolution": "పరిష్కార సమయం",
    "Prescribed Parihara": "సూచించిన పరిహారం",
    "Pillar 1: Astrological Verdict": "స్తంభం 1: జ్యోతిష్య తీర్పు"
  },
  kn: {
    "Structured Daivajna Consultation Report": "ದೈವಜ್ಞ ಸಲಹಾ ವರದಿ",
    "All Sections": "ಎಲ್ಲಾ ವಿಭಾಗಗಳು",
    "Tabbed View": "ಟ್ಯಾಬ್ ನೋಟ",
    "The Verdict": "ಅಂತಿಮ ತೀರ್ಪು",
    "Janma Samvada": "ಜನ್ಮ ಸಂವಾದ",
    "Current Hindrances": "ಪ್ರಸ್ತುತ ಅಡೆತಡೆಗಳು",
    "Karmic Origin": "ಕರ್ಮ ಮೂಲ",
    "Time of Resolution": "ಪರಿಹಾರದ ಸಮಯ",
    "Prescribed Parihara": "ಸೂಚಿಸಿದ ಪರಿಹಾರ",
    "Pillar 1: Astrological Verdict": "ಸ್ತಂಭ 1: ಜ್ಯೋತಿಷ್ಯ ತೀರ್ಪು"
  },
  gu: {
    "Structured Daivajna Consultation Report": "દૈવજ્ઞ પરામર્શ અહેવાલ",
    "All Sections": "બધા વિભાગો",
    "Tabbed View": "ટેબ દૃશ્ય",
    "The Verdict": "અંતિમ નિર્ણય",
    "Janma Samvada": "જન્મ સંવાદ",
    "Current Hindrances": "વર્તમાન અવરોધો",
    "Karmic Origin": "કર્મિક મૂળ",
    "Time of Resolution": "ઉકેલનો સમય",
    "Prescribed Parihara": "સૂચવેલ પરિહાર (ઉપાય)",
    "Pillar 1: Astrological Verdict": "સ્તંભ 1: જ્યોતિષીય નિર્ણય"
  },
  mr: {
    "Structured Daivajna Consultation Report": "दैवज्ञ सल्लामसलत अहवाल",
    "All Sections": "सर्व विभाग",
    "Tabbed View": "टॅब दृश्य",
    "The Verdict": "अंतिम निर्णय",
    "Janma Samvada": "जन्म संवाद",
    "Current Hindrances": "सध्याचे अडथळे",
    "Karmic Origin": "कर्ममूळ",
    "Time of Resolution": "निराकरणाचा काळ",
    "Prescribed Parihara": "सुचवलेला परिहार (उपाय)",
    "Pillar 1: Astrological Verdict": "स्तंभ १: ज्योतिषीय निर्णय"
  },
  ml: {
    "Structured Daivajna Consultation Report": "ദൈവജ്ഞ പ്രശ്ന റിപ്പോർട്ട്",
    "All Sections": "എല്ലാ വിഭാഗങ്ങളും",
    "Tabbed View": "ടാബ് കാഴ്ച",
    "The Verdict": "അന്തിമ വിധി",
    "Janma Samvada": "ജന്മ സംവാദം",
    "Current Hindrances": "നിലവിലെ തടസ്സങ്ങൾ",
    "Karmic Origin": "കർമ്മ മൂലം",
    "Time of Resolution": "പരിഹാര സമയം",
    "Prescribed Parihara": "നിർദ്ദേശിച്ച പരിഹാരം",
    "Pillar 1: Astrological Verdict": "സ്തംഭം 1: ജ്യോതിഷ വിധി"
  },
  pa: {
    "Structured Daivajna Consultation Report": "ਦੈਵਗਿਆ ਸਲਾਹ ਰਿਪੋਰਟ",
    "All Sections": "ਸਾਰੇ ਭਾਗ",
    "Tabbed View": "ਟੈਬ ਦ੍ਰਿਸ਼",
    "The Verdict": "ਅੰਤਿਮ ਫੈਸਲਾ",
    "Janma Samvada": "ਜਨਮ ਸੰਵਾਦ",
    "Current Hindrances": "ਮੌਜੂਦਾ ਰੁਕਾਵਟਾਂ",
    "Karmic Origin": "ਕਰਮਿਕ ਮੂਲ",
    "Time of Resolution": "ਹੱਲ ਦਾ ਸਮਾਂ",
    "Prescribed Parihara": "ਦੱਸੇ ਗਏ ਉਪਾਅ",
    "Pillar 1: Astrological Verdict": "ਥੰਮ੍ਹ 1: ਜੋਤਿਸ਼ ਫੈਸਲਾ"
  },
  sa: {
    "Structured Daivajna Consultation Report": "दैवज्ञपरामर्शप्रतिवेदनम्",
    "All Sections": "सर्वे भागाः",
    "Tabbed View": "पटलदर्शनम्",
    "The Verdict": "अन्तिमनिर्णयः",
    "Janma Samvada": "जन्मसंवादः",
    "Current Hindrances": "वर्तमानबाधाः",
    "Karmic Origin": "कर्ममूलम्",
    "Time of Resolution": "समाधानकालः",
    "Prescribed Parihara": "निर्दिष्टः परिहारः",
    "Pillar 1: Astrological Verdict": "प्रथमस्तम्भः ज्योतिषनिर्णयः"
  }
};

async function run() {
  const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://localhost:27017/astrology';
  await mongoose.connect(mongoUri);
  console.log('Connected to MongoDB');

  for (const [lang, newMap] of Object.entries(STEP5_TRANSLATIONS)) {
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
    console.log(`Merged Step 5 -> ${lang} (total ${entries.length} keys)`);
  }

  await mongoose.disconnect();
  console.log('Step 5 All Analysis translations saved to MongoDB for all 10 Indian languages!');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
