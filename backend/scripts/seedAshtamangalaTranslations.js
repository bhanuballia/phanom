require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const AshtamangalaTranslation = require('../models/AshtamangalaTranslation');

const TRANSLATIONS = {
  hi: {
    langName: 'Hindi',
    data: {
      "Home": "होम",
      "Ashtamangala Prasna": "अष्टमंगल प्रश्न",
      "Kerala Vedic Astrology • Prasna Marga • 108 Sacred Cowries": "केरल वैदिक ज्योतिष • प्रश्न मार्ग • 108 पवित्र कौड़ियाँ",
      "108 Sacred Cowries (Varatika), Tambula Betel Leaf Significator, Arudha Lagna, Nimitta Omens & Deep Dosha Diagnostics.": "108 पवित्र कौड़ियाँ (वराटिका), ताम्बूल पान सूचक, आरूढ़ लग्न, निमित्त शकुन और गहन दोष निदान।",
      "Ask Question": "प्रश्न पूछें",
      "First Talk Free": "पहली बात मुफ़्त",
      "Consult Daivajna Expert": "दैवज्ञ विशेषज्ञ से परामर्श लें",
      "How Ashtamangala Prasna Works": "अष्टमंगल प्रश्न कैसे काम करता है",
      "Kerala Prasna Marga Tradition": "केरल प्रश्न मार्ग परंपरा",
      "Rooted in the classical Kerala text Prasna Marga, Ashtamangala Prasna is a sacred horary diagnostic system that reads the exact spiritual, karmic, and planetary pulse of the moment a sincere question is asked — without requiring a birth time.": "केरल के प्राचीन ग्रंथ प्रश्न मार्ग पर आधारित, अष्टमंगल प्रश्न एक पवित्र होरारी पद्धति है जो बिना जन्म समय के, सच्चे प्रश्न के क्षण की आध्यात्मिक, कर्मिक और ग्रहीय स्थिति को प्रकट करती है।",
      "108 Sacred Cowries (Kavadi)": "108 पवित्र कौड़ियाँ (कवड़ी)",
      "108 sanctified cowrie shells (Varatikas) are cast and divided into three heaps representing Bhuta (Past), Vartamana (Present), and Bhavishyat (Future). Each heap is reduced modulo 8 to reveal its ruling planetary deity and Ashtamangala symbol.": "108 अभिमंत्रित कौड़ियों (वराटिका) को भूत (अतीत), वर्तमान और भविष्य तीन ढेरों में बाँटा जाता है। प्रत्येक ढेर को 8 से भाग देकर उसके अधिपति ग्रह देवता और अष्टमंगल प्रतीक का निर्धारण होता है।",
      "Tambula (Betel Leaves)": "ताम्बूल (पान के पत्ते)",
      "The number of betel leaves offered (5 to 21) is multiplied by 10 and divided by 7 to derive the Tambula Planetary Significator, indicating whether the matter is dynamic (Jeeva / odd) or stable (Dhatu / even) and which house from Arudha is activated.": "अर्पित पान के पत्तों (5 से 21) की संख्या को 10 से गुणा कर 7 से भाग दिया जाता है, जिससे ताम्बूल ग्रह सूचक प्राप्त होता है।",
      "Nimitta (Spontaneous Omens)": "निमित्त (स्वाभाविक शकुन)",
      "The querent's facing direction (Purva, Uttara, Paschima, Dakshina), emotional posture, and ambient sounds (temple bell, chant, birds, etc.) at the consultation moment are scored to gauge divine alignment.": "प्रश्नकर्ता की दिशा (पूर्व, उत्तर, पश्चिम, दक्षिण), मनोदशा और उस क्षण की ध्वनियों (मंदिर की घंटी, मंत्रोच्चार आदि) से दैवीय संकेत का आकलन किया जाता है।",
      "Arudha Lagna & Prasna Chakra": "आरूढ़ लग्न और प्रश्न चक्र",
      "The Arudha Lagna (chosen via Swarna Arudha platter touch, current Udaya Lagna, or Natal Moon/Lagna) anchors the 12-house Kerala Prasna Chakra to evaluate planetary strengths, Trisphuta, and timing.": "आरूढ़ लग्न 12-भाव केरल प्रश्न चक्र का आधार बनता है, जिससे ग्रह बल, त्रिस्फुट और फल प्राप्ति के समय की गणना होती है।",
      "Dosha Scan & Parihara": "दोष निदान और परिहार",
      "The engine diagnoses root-cause spiritual blockages — Deva Dosha, Pitru Dosha, Sarpa Shapa, Drishti/Shatru Badha, and Vastu/Bhoomi Dosha — and prescribes authentic Vedic remedies (Parihara).": "यह देव दोष, पितृ दोष, सर्प शाप, दृष्टि/शत्रु बाधा और वास्तु/भूमि दोष की पहचान कर प्रामाणिक वैदिक परिहार (उपाय) बताता है।",
      "Ready to Begin?": "क्या आप आरंभ करने के लिए तैयार हैं?",
      "Calm your mind, focus sincerely on one clear question, and cast the 108 sacred cowries.": "अपने मन को शांत करें, एक स्पष्ट प्रश्न पर ध्यान केंद्रित करें और 108 पवित्र कौड़ियाँ डालें।",
      "Start Ashtamangala Prasna →": "अष्टमंगल प्रश्न आरंभ करें →",
      "108 Sacred Cowrie (Kavadi) Casting": "108 पवित्र कौड़ी (कवड़ी) प्रक्षेप",
      "The querent casts 108 sanctified cowrie shells, divided into Tri-Bhaga (Past, Present, and Future heaps) modulo 8.": "प्रश्नकर्ता 108 अभिमंत्रित कौड़ियाँ डालता है, जिन्हें त्रि-भाग (भूत, वर्तमान, भविष्य) में बाँटकर 8 से विभाजित किया जाता है।",
      "Cast 108 Cowries": "108 कौड़ियाँ डालें",
      "Re-cast 108 Cowries": "पुनः 108 कौड़ियाँ डालें",
      "Tossing Shells...": "कौड़ियाँ डाली जा रही हैं...",
      "Shuffling 108 Sacred Varatikas...": "108 पवित्र वराटिकाओं का मंथन हो रहा है...",
      "Invoking Ganesha and Astrological Deities across the 3 heaps": "तीनों भागों में श्री गणेश और ग्रह देवताओं का आह्वान किया जा रहा है",
      "Bhuta (Past / Origin)": "भूत (अतीत / मूल)",
      "Vartamana (Present State)": "वर्तमान (वर्तमान स्थिति)",
      "Bhavishyat (Future Outcome)": "भविष्यत् (भावी परिणाम)",
      "Cast the 108 Sacred Cowries": "108 पवित्र कौड़ियाँ डालें",
      "Click the button above to cast the shells into the 3 sacred piles of Ashtamangala, or submit your divine question directly to auto-cast.": "अष्टमंगल के 3 पवित्र ढेर बनाने के लिए ऊपर बटन पर क्लिक करें, या सीधे अपना प्रश्न प्रस्तुत करें।",
      "Traditional Kerala Prasna Ritual • Step 2": "पारंपरिक केरल प्रश्न अनुष्ठान • चरण 2",
      "Tambula (Betel Leaves) & Nimitta (Omens)": "ताम्बूल (पान के पत्ते) और निमित्त (शकुन)",
      "Return to Dashboard": "डैशबोर्ड पर लौटें"
    }
  },
  bn: {
    langName: 'Bengali',
    data: {
      "Home": "হোম",
      "Ashtamangala Prasna": "অষ্টমঙ্গল প্রশ্ন",
      "Kerala Vedic Astrology • Prasna Marga • 108 Sacred Cowries": "কেরালা বৈদিক জ্যোতিষ • প্রশ্ন মার্গ • ১০৮ পবিত্র কড়ি",
      "108 Sacred Cowries (Varatika), Tambula Betel Leaf Significator, Arudha Lagna, Nimitta Omens & Deep Dosha Diagnostics.": "১০৮ পবিত্র কড়ি (বরাটিকা), তাম্বূল পান সূচক, আরূঢ় লগ্ন, নিমিত্ত শকুন এবং গভীর দোষ নির্ণয়।",
      "Ask Question": "প্রশ্ন জিজ্ঞাসা করুন",
      "First Talk Free": "প্রথম কথা ফ্রি",
      "Consult Daivajna Expert": "দৈবজ্ঞ বিশেষজ্ঞের পরামর্শ নিন",
      "How Ashtamangala Prasna Works": "অষ্টমঙ্গল প্রশ্ন কীভাবে কাজ করে",
      "Kerala Prasna Marga Tradition": "কেরালা প্রশ্ন মার্গ ঐতিহ্য",
      "Rooted in the classical Kerala text Prasna Marga, Ashtamangala Prasna is a sacred horary diagnostic system that reads the exact spiritual, karmic, and planetary pulse of the moment a sincere question is asked — without requiring a birth time.": "কেরালার প্রাচীন গ্রন্থ প্রশ্ন মার্গের ওপর ভিত্তি করে, অষ্টমঙ্গল প্রশ্ন একটি পবিত্র হোয়ারি পদ্ধতি যা জন্ম সময় ছাড়াই আন্তরিক প্রশ্নের মুহূর্তের আধ্যাত্মিক, কর্মিক ও গ্রহগত অবস্থান নির্ণয় করে।",
      "108 Sacred Cowries (Kavadi)": "১০৮ পবিত্র কড়ি (কবড়ি)",
      "108 sanctified cowrie shells (Varatikas) are cast and divided into three heaps representing Bhuta (Past), Vartamana (Present), and Bhavishyat (Future). Each heap is reduced modulo 8 to reveal its ruling planetary deity and Ashtamangala symbol.": "১০৮টি অভিমন্ত্রিত কড়ি (বরাটিকা) নিক্ষেপ করে ভূত (অতীত), বর্তমান এবং ভবিষ্যৎ এই তিনটি ভাগে ভাগ করা হয় এবং ৮ দ্বারা ভাগ করে অধিপতি গ্রহ ও অষ্টমঙ্গল প্রতীক নির্ণয় করা হয়।",
      "Tambula (Betel Leaves)": "তাম্বূল (পান পাতা)",
      "The number of betel leaves offered (5 to 21) is multiplied by 10 and divided by 7 to derive the Tambula Planetary Significator, indicating whether the matter is dynamic (Jeeva / odd) or stable (Dhatu / even) and which house from Arudha is activated.": "নিবেদিত পান পাতার (৫ থেকে ২১) সংখ্যাকে ১০ দিয়ে গুণ করে ৭ দিয়ে ভাগ করে তাম্বূল গ্রহ সূচক নির্ণয় করা হয়।",
      "Nimitta (Spontaneous Omens)": "নিমিত্ত (স্বতঃস্ফূর্ত শকুন)",
      "The querent's facing direction (Purva, Uttara, Paschima, Dakshina), emotional posture, and ambient sounds (temple bell, chant, birds, etc.) at the consultation moment are scored to gauge divine alignment.": "প্রশ্নকর্তার দিক (পূর্ব, উত্তর, পশ্চিম, দক্ষিণ), মানসিক অবস্থা এবং সেই মুহূর্তের শব্দ (মন্দিরের ঘণ্টা, মন্ত্রোচ্চারণ ইত্যাদি) থেকে দৈব সংকেত বিচার করা হয়।",
      "Arudha Lagna & Prasna Chakra": "আরূঢ় লগ্ন ও প্রশ্ন চক্র",
      "The Arudha Lagna (chosen via Swarna Arudha platter touch, current Udaya Lagna, or Natal Moon/Lagna) anchors the 12-house Kerala Prasna Chakra to evaluate planetary strengths, Trisphuta, and timing.": "আরূঢ় লগ্ন ১২-ভাব কেরালা প্রশ্ন চক্রের ভিত্তি তৈরি করে, যার মাধ্যমে গ্রহ বল, ত্রিস্ফুট ও ফললাভের সময় নির্ণয় করা হয়।",
      "Dosha Scan & Parihara": "দোষ নির্ণয় ও পরিহার",
      "The engine diagnoses root-cause spiritual blockages — Deva Dosha, Pitru Dosha, Sarpa Shapa, Drishti/Shatru Badha, and Vastu/Bhoomi Dosha — and prescribes authentic Vedic remedies (Parihara).": "এটি দেব দোষ, পিতৃ দোষ, সর্প শাপ, দৃষ্টি/শত্রু বাধা এবং বাস্তু/ভূমি দোষ চিহ্নিত করে প্রামাণিক বৈদিক প্রতিকার (পরিহার) নির্দেশ করে।",
      "Ready to Begin?": "শুরু করতে প্রস্তুত?",
      "Calm your mind, focus sincerely on one clear question, and cast the 108 sacred cowries.": "মন শান্ত করুন, একটি স্পষ্ট প্রশ্নে মনোযোগ দিন এবং ১০৮টি পবিত্র কড়ি নিক্ষেপ করুন।",
      "Start Ashtamangala Prasna →": "অষ্টমঙ্গল প্রশ্ন শুরু করুন →",
      "108 Sacred Cowrie (Kavadi) Casting": "১০৮ পবিত্র কড়ি (কবড়ি) নিক্ষেপ",
      "The querent casts 108 sanctified cowrie shells, divided into Tri-Bhaga (Past, Present, and Future heaps) modulo 8.": "প্রশ্নকর্তা ১০৮টি অভিমন্ত্রিত কড়ি নিক্ষেপ করেন, যা ত্রি-ভাগে (ভূত, বর্তমান, ভবিষ্যৎ) বিভক্ত হয়ে ৮ দ্বারা ভাগ করা হয়।",
      "Cast 108 Cowries": "১০৮ কড়ি নিক্ষেপ করুন",
      "Re-cast 108 Cowries": "পুনরায় ১০৮ কড়ি নিক্ষেপ করুন",
      "Tossing Shells...": "কড়ি নিক্ষেপ করা হচ্ছে...",
      "Shuffling 108 Sacred Varatikas...": "১০৮টি পবিত্র বরাটিকা মন্থন হচ্ছে...",
      "Invoking Ganesha and Astrological Deities across the 3 heaps": "তিনটি ভাগে শ্রী গণেশ ও গ্রহ দেবতাদের আবাহন করা হচ্ছে",
      "Bhuta (Past / Origin)": "ভূত (অতীত / মূল)",
      "Vartamana (Present State)": "বর্তমান (বর্তমান অবস্থা)",
      "Bhavishyat (Future Outcome)": "ভবিষ্যৎ (আগামী ফলাফল)",
      "Cast the 108 Sacred Cowries": "১০৮টি পবিত্র কড়ি নিক্ষেপ করুন",
      "Click the button above to cast the shells into the 3 sacred piles of Ashtamangala, or submit your divine question directly to auto-cast.": "অষ্টমঙ্গলের ৩টি পবিত্র ভাগে কড়ি নিক্ষেপ করতে উপরের বোতামে ক্লিক করুন অথবা সরাসরি আপনার প্রশ্ন জমা দিন।",
      "Traditional Kerala Prasna Ritual • Step 2": "ঐতিহ্যবাহী কেরালা প্রশ্ন অনুষ্ঠান • ধাপ ২",
      "Tambula (Betel Leaves) & Nimitta (Omens)": "তাম্বূল (পান পাতা) ও নিমিত্ত (শকুন)",
      "Return to Dashboard": "ড্যাশবোর্ডে ফিরে যান"
    }
  },
  ta: {
    langName: 'Tamil',
    data: {
      "Home": "முகப்பு",
      "Ashtamangala Prasna": "அஷ்டமங்கள பிரச்னம்",
      "Kerala Vedic Astrology • Prasna Marga • 108 Sacred Cowries": "கேரள வேத ஜோதிடம் • பிரச்ன மார்க்கம் • 108 புனித சோழிகள்",
      "108 Sacred Cowries (Varatika), Tambula Betel Leaf Significator, Arudha Lagna, Nimitta Omens & Deep Dosha Diagnostics.": "108 புனித சோழிகள் (வராடிகா), தாம்பூல வெற்றிலை குறிப்பான், ஆருட லக்னம், நிமித்த சகுனங்கள் & ஆழமான தோஷ ஆய்வு.",
      "Ask Question": "கேள்வி கேளுங்கள்",
      "First Talk Free": "முதல் அழைப்பு இலவசம்",
      "Consult Daivajna Expert": "ஜோதிட நிபுணரிடம் ஆலோசிக்கவும்",
      "How Ashtamangala Prasna Works": "அஷ்டமங்கள பிரச்னம் எவ்வாறு செயல்படுகிறது",
      "Kerala Prasna Marga Tradition": "கேரள பிரச்ன மார்க்க பாரம்பரியம்",
      "108 Sacred Cowries (Kavadi)": "108 புனித சோழிகள் (கவடி)",
      "Tambula (Betel Leaves)": "தாம்பூலம் (வெற்றிலைகள்)",
      "Nimitta (Spontaneous Omens)": "நிமித்தம் (சகுனங்கள்)",
      "Arudha Lagna & Prasna Chakra": "ஆருட லக்னம் & பிரச்ன சக்கரம்",
      "Dosha Scan & Parihara": "தோஷ ஆய்வு & பரிகாரம்",
      "Ready to Begin?": "தொடங்கத் தயாரா?",
      "Start Ashtamangala Prasna →": "அஷ்டமங்கள பிரச்னத்தைத் தொடங்குக →",
      "108 Sacred Cowrie (Kavadi) Casting": "108 புனித சோழி (கவடி) வீசுதல்",
      "Cast 108 Cowries": "108 சோழிகளை வீசுக",
      "Re-cast 108 Cowries": "மீண்டும் 108 சோழிகளை வீசுக",
      "Bhuta (Past / Origin)": "பூதம் (கடந்த காலம்)",
      "Vartamana (Present State)": "வர்த்தமானம் (நிகழ்காலம்)",
      "Bhavishyat (Future Outcome)": "பவிஷ்யத் (எதிர்காலம்)",
      "Return to Dashboard": "டாஷ்போர்டிற்குத் திரும்புக"
    }
  },
  te: {
    langName: 'Telugu',
    data: {
      "Home": "హోమ్",
      "Ashtamangala Prasna": "అష్టమంగళ ప్రశ్న",
      "Kerala Vedic Astrology • Prasna Marga • 108 Sacred Cowries": "కేరళ వేద జ్యోతిష్యం • ప్రశ్న మార్గం • 108 పవిత్ర గవ్వలు",
      "108 Sacred Cowries (Varatika), Tambula Betel Leaf Significator, Arudha Lagna, Nimitta Omens & Deep Dosha Diagnostics.": "108 పవిత్ర గవ్వలు (వరాటిక), తాంబూల తమలపాకు సూచిక, ఆరూఢ లగ్నం, నిమిత్త శకునాలు & లోతైన దోష నిర్ధారణ.",
      "Ask Question": "ప్రశ్న అడగండి",
      "First Talk Free": "మొదటి మాట ఉచితం",
      "Consult Daivajna Expert": "దైవజ్ఞ నిపుణుడిని సంప్రదించండి",
      "How Ashtamangala Prasna Works": "అష్టమంగళ ప్రశ్న ఎలా పనిచేస్తుంది",
      "Kerala Prasna Marga Tradition": "కేరళ ప్రశ్న మార్గ సంప్రదాయం",
      "108 Sacred Cowries (Kavadi)": "108 పవిత్ర గవ్వలు (కవడి)",
      "Tambula (Betel Leaves)": "తాంబూలం (తమలపాకులు)",
      "Nimitta (Spontaneous Omens)": "నిమిత్తం (శకునాలు)",
      "Arudha Lagna & Prasna Chakra": "ఆరూఢ లగ్నం & ప్రశ్న చక్రం",
      "Dosha Scan & Parihara": "దోష నిర్ధారణ & పరిహారం",
      "Ready to Begin?": "ప్రారంభించడానికి సిద్ధమా?",
      "Start Ashtamangala Prasna →": "అష్టమంగళ ప్రశ్న ప్రారంభించండి →",
      "108 Sacred Cowrie (Kavadi) Casting": "108 పవిత్ర గవ్వల (కవడి) ప్రయోగం",
      "Cast 108 Cowries": "108 గవ్వలు వేయండి",
      "Re-cast 108 Cowries": "మళ్ళీ 108 గవ్వలు వేయండి",
      "Bhuta (Past / Origin)": "భూత (గతం)",
      "Vartamana (Present State)": "వర్తమాన (ప్రస్తుతం)",
      "Bhavishyat (Future Outcome)": "భవిష్యత్ (భవిష్యత్తు)",
      "Return to Dashboard": "డాష్‌బోర్డ్‌కు తిరిగి వెళ్ళండి"
    }
  },
  kn: {
    langName: 'Kannada',
    data: {
      "Home": "ಮುಖಪುಟ",
      "Ashtamangala Prasna": "ಅಷ್ಟಮಂಗಳ ಪ್ರಶ್ನೆ",
      "Kerala Vedic Astrology • Prasna Marga • 108 Sacred Cowries": "ಕೇರಳ ವೇದ ಜ್ಯೋತಿಷ್ಯ • ಪ್ರಶ್ನ ಮಾರ್ಗ • 108 ಪವಿತ್ರ ಕವಡೆಗಳು",
      "Ask Question": "ಪ್ರಶ್ನೆ ಕೇಳಿ",
      "First Talk Free": "ಮೊದಲ ಮಾತು ಉಚಿತ",
      "Consult Daivajna Expert": "ದೈವಜ್ಞ ತಜ್ಞರನ್ನು ಸಂಪರ್ಕಿಸಿ",
      "How Ashtamangala Prasna Works": "ಅಷ್ಟಮಂಗಳ ಪ್ರಶ್ನೆ ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ",
      "108 Sacred Cowrie (Kavadi) Casting": "108 ಪವಿತ್ರ ಕವಡೆ ಹಾಕುವಿಕೆ",
      "Cast 108 Cowries": "108 ಕವಡೆಗಳನ್ನು ಹಾಕಿ",
      "Re-cast 108 Cowries": "ಮತ್ತೆ 108 ಕವಡೆಗಳನ್ನು ಹಾಕಿ",
      "Bhuta (Past / Origin)": "ಭೂತ (ಹಿಂದಿನದು)",
      "Vartamana (Present State)": "ವರ್ತಮಾನ (ಪ್ರಸ್ತುತ)",
      "Bhavishyat (Future Outcome)": "ಭವಿಷ್ಯತ್ (ಭವಿಷ್ಯ)",
      "Return to Dashboard": "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಹಿಂತಿರುಗಿ"
    }
  },
  gu: {
    langName: 'Gujarati',
    data: {
      "Home": "હોમ",
      "Ashtamangala Prasna": "અષ્ટમંગલ પ્રશ્ન",
      "Kerala Vedic Astrology • Prasna Marga • 108 Sacred Cowries": "કેરળ વૈદિક જ્યોતિષ • પ્રશ્ન માર્ગ • 108 પવિત્ર કોડીઓ",
      "Ask Question": "પ્રશ્ન પૂછો",
      "First Talk Free": "પ્રથમ વાત મફત",
      "Consult Daivajna Expert": "દૈવજ્ઞ નિષ્ણાતની સલાહ લો",
      "How Ashtamangala Prasna Works": "અષ્ટમંગલ પ્રશ્ન કેવી રીતે કામ કરે છે",
      "108 Sacred Cowrie (Kavadi) Casting": "108 પવિત્ર કોડી (કવડી) પ્રક્ષેપ",
      "Cast 108 Cowries": "108 કોડીઓ નાખો",
      "Re-cast 108 Cowries": "ફરીથી 108 કોડીઓ નાખો",
      "Bhuta (Past / Origin)": "ભૂત (ભૂતકાળ)",
      "Vartamana (Present State)": "વર્તમાન (વર્તમાન સ્થિતિ)",
      "Bhavishyat (Future Outcome)": "ભવિષ્યત્ (ભવિષ્ય પરિણામ)",
      "Return to Dashboard": "ડેશબોર્ડ પર પાછા જાઓ"
    }
  },
  mr: {
    langName: 'Marathi',
    data: {
      "Home": "होम",
      "Ashtamangala Prasna": "अष्टमंगल प्रश्न",
      "Kerala Vedic Astrology • Prasna Marga • 108 Sacred Cowries": "केरळ वैदिक ज्योतिष • प्रश्न मार्ग • 108 पवित्र कवड्या",
      "Ask Question": "प्रश्न विचारा",
      "First Talk Free": "पहिले संभाषण मोफत",
      "Consult Daivajna Expert": "दैवज्ञ तज्ञांचा सल्ला घ्या",
      "How Ashtamangala Prasna Works": "अष्टमंगल प्रश्न कसा कार्य करतो",
      "108 Sacred Cowrie (Kavadi) Casting": "108 पवित्र कवड्या टाकणे",
      "Cast 108 Cowries": "108 कवड्या टाका",
      "Re-cast 108 Cowries": "पुन्हा 108 कवड्या टाका",
      "Bhuta (Past / Origin)": "भूत (भूतकाळ)",
      "Vartamana (Present State)": "वर्तमान (सद्यस्थिती)",
      "Bhavishyat (Future Outcome)": "भविष्यत् (भावी फळ)",
      "Return to Dashboard": "डॅशबोर्डवर परत जा"
    }
  },
  ml: {
    langName: 'Malayalam',
    data: {
      "Home": "ഹോം",
      "Ashtamangala Prasna": "അഷ്ടമംഗല പ്രശ്നം",
      "Kerala Vedic Astrology • Prasna Marga • 108 Sacred Cowries": "കേരള വൈദിക ജ്യോതിഷം • പ്രശ്നമാർഗ്ഗം • 108 പുണ്യ കവടികൾ",
      "Ask Question": "ചോദ്യം ചോദിക്കുക",
      "First Talk Free": "ആദ്യ സംഭാഷണം സൗജന്യം",
      "Consult Daivajna Expert": "ദൈവജ്ഞ വിദഗ്ദ്ധനെ സമീപിക്കുക",
      "How Ashtamangala Prasna Works": "അഷ്ടമംഗല പ്രശ്നം എങ്ങനെ പ്രവർത്തിക്കുന്നു",
      "108 Sacred Cowrie (Kavadi) Casting": "108 പുണ്യ കവടി നിരത്തൽ",
      "Cast 108 Cowries": "108 കവടികൾ നിരത്തുക",
      "Re-cast 108 Cowries": "വീണ്ടും 108 കവടികൾ നിരത്തുക",
      "Bhuta (Past / Origin)": "ഭൂതം (ഭൂതകാലം)",
      "Vartamana (Present State)": "വർത്തമാനം (നിലവിലെ അവസ്ഥ)",
      "Bhavishyat (Future Outcome)": "ഭവിഷ്യത്ത് (ഭാവി ഫലം)",
      "Return to Dashboard": "ഡാഷ്ബോർഡിലേക്ക് മടങ്ങുക"
    }
  },
  pa: {
    langName: 'Punjabi',
    data: {
      "Home": "ਹੋਮ",
      "Ashtamangala Prasna": "ਅਸ਼ਟਮੰਗਲ ਪ੍ਰਸ਼ਨ",
      "Kerala Vedic Astrology • Prasna Marga • 108 Sacred Cowries": "ਕੇਰਲ ਵੈਦਿਕ ਜੋਤਿਸ਼ • ਪ੍ਰਸ਼ਨ ਮਾਰਗ • 108 ਪਵਿੱਤਰ ਕੌਡੀਆਂ",
      "Ask Question": "ਸਵਾਲ ਪੁੱਛੋ",
      "First Talk Free": "ਪਹਿਲੀ ਗੱਲ ਮੁਫ਼ਤ",
      "Consult Daivajna Expert": "ਜੋਤਿਸ਼ ਮਾਹਿਰ ਨਾਲ ਸਲਾਹ ਕਰੋ",
      "How Ashtamangala Prasna Works": "ਅਸ਼ਟਮੰਗਲ ਪ੍ਰਸ਼ਨ ਕਿਵੇਂ ਕੰਮ ਕਰਦਾ ਹੈ",
      "108 Sacred Cowrie (Kavadi) Casting": "108 ਪਵਿੱਤਰ ਕੌਡੀਆਂ ਪਾਉਣਾ",
      "Cast 108 Cowries": "108 ਕੌਡੀਆਂ ਪਾਓ",
      "Re-cast 108 Cowries": "ਦੁਬਾਰਾ 108 ਕੌਡੀਆਂ ਪਾਓ",
      "Bhuta (Past / Origin)": "ਭੂਤ (ਬੀਤਿਆ ਸਮਾਂ)",
      "Vartamana (Present State)": "ਵਰਤਮਾਨ (ਮੌਜੂਦਾ ਸਥਿਤੀ)",
      "Bhavishyat (Future Outcome)": "ਭਵਿੱਖ (ਆਉਣ ਵਾਲਾ ਨਤੀਜਾ)",
      "Return to Dashboard": "ਡੈਸ਼ਬੋਰਡ 'ਤੇ ਵਾਪਸ ਜਾਓ"
    }
  },
  sa: {
    langName: 'Sanskrit',
    data: {
      "Home": "गृहम्",
      "Ashtamangala Prasna": "अष्टमङ्गलप्रश्नः",
      "Kerala Vedic Astrology • Prasna Marga • 108 Sacred Cowries": "केरलवैदिकज्योतिषम् • प्रश्नमार्गः • १०८ पवित्रवराटिकाः",
      "Ask Question": "प्रश्नं पृच्छतु",
      "First Talk Free": "प्रथमसंवादः निःशुल्कः",
      "Consult Daivajna Expert": "दैवज्ञविदुषा सह परामर्शं कुरुत",
      "How Ashtamangala Prasna Works": "अष्टमङ्गलप्रश्नस्य कार्यविधिः",
      "108 Sacred Cowrie (Kavadi) Casting": "१०८ पवित्रवराटिकाप्रक्षेपः",
      "Cast 108 Cowries": "१०८ वराटिकाः प्रक्षिपतु",
      "Re-cast 108 Cowries": "पुनः १०८ वराटिकाः प्रक्षिपतु",
      "Bhuta (Past / Origin)": "भूतम् (अतीतः)",
      "Vartamana (Present State)": "वर्तमानम् (सद्यःस्थितिः)",
      "Bhavishyat (Future Outcome)": "भविष्यत् (भाविफलम्)",
      "Return to Dashboard": "मुख्यपटलं प्रति गच्छतु"
    }
  }
};

async function run() {
  const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://localhost:27017/astrology';
  await mongoose.connect(mongoUri);
  console.log('Connected to MongoDB');

  for (const [code, payload] of Object.entries(TRANSLATIONS)) {
    const entries = Object.entries(payload.data).map(([key, value]) => ({ key, value }));
    await AshtamangalaTranslation.findOneAndUpdate(
      { lang: code },
      { lang: code, langName: payload.langName, entries },
      { upsert: true, new: true }
    );
    console.log(`Saved ${payload.langName} (${code}) -> ${entries.length} native translations`);
  }

  await mongoose.disconnect();
  console.log('All 10 Indian languages seeded cleanly into MongoDB!');
}

run().catch((err) => {
  console.error('Seeder failed:', err);
  process.exit(1);
});
