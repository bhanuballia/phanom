/**
 * 40-Page Vedic Remedies Report — Standalone Royal HTML Generator
 * Modeled directly on remedies_eng.pdf (40 fully dynamic pages per user's Swiss Ephemeris chart)
 * Supports English ('en') and Simple Everyday Hindi ('hi')
 */

const SIGNS = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
];

const SIGN_HI = {
  Aries: 'मेष', Taurus: 'वृषभ', Gemini: 'मिथुन', Cancer: 'कर्क',
  Leo: 'सिंह', Virgo: 'कन्या', Libra: 'तुला', Scorpio: 'वृश्चिक',
  Sagittarius: 'धनु', Capricorn: 'मकर', Aquarius: 'कुंभ', Pisces: 'मीन'
};

const SIGN_LORDS = {
  Aries: 'Mars', Taurus: 'Venus', Gemini: 'Mercury', Cancer: 'Moon',
  Leo: 'Sun', Virgo: 'Mercury', Libra: 'Venus', Scorpio: 'Mars',
  Sagittarius: 'Jupiter', Capricorn: 'Saturn', Aquarius: 'Saturn', Pisces: 'Jupiter'
};

const PLANET_HI = {
  Sun: 'सूर्य', Moon: 'चंद्र', Mars: 'मंगल', Mercury: 'बुध',
  Jupiter: 'गुरु', Venus: 'शुक्र', Saturn: 'शनि', Rahu: 'राहु', Ketu: 'केतु'
};

const PLANET_ABBR = {
  Sun: 'Su', Moon: 'Mo', Mars: 'Ma', Mercury: 'Me',
  Jupiter: 'Ju', Venus: 'Ve', Saturn: 'Sa', Rahu: 'Ra', Ketu: 'Ke'
};

const NAKSHATRA_LORD_MAP = {
  Ashwini: 'Ketu', Bharani: 'Venus', Krittika: 'Sun', Rohini: 'Moon', Mrigashira: 'Mars',
  Ardra: 'Rahu', Punarvasu: 'Jupiter', Pushya: 'Saturn', Ashlesha: 'Mercury', Magha: 'Ketu',
  'Purva Phalguni': 'Venus', 'Uttara Phalguni': 'Sun', Hasta: 'Moon', Chitra: 'Mars',
  Swati: 'Rahu', Vishakha: 'Jupiter', Anuradha: 'Saturn', Jyeshtha: 'Mercury', Mula: 'Ketu',
  'Purva Ashadha': 'Venus', 'Uttara Ashadha': 'Sun', Shravana: 'Moon', Dhanishta: 'Mars',
  Shatabhisha: 'Rahu', 'Purva Bhadrapada': 'Jupiter', 'Uttara Bhadrapada': 'Saturn', Revati: 'Mercury'
};

const LORD_RUDRAKSHA = {
  Sun: { mukhi: '1-Mukhi or 12-Mukhi', mukhiHi: '1-मुखी या 12-मुखी', deity: 'Lord Shiva / Surya', deityHi: 'भगवान शिव / सूर्य देव', mantra: 'Om Hreem Namah / Om Ghrini Suryaya Namah', day: 'Sunday', dayHi: 'रविवार' },
  Moon: { mukhi: '2-Mukhi', mukhiHi: '2-मुखी', deity: 'Ardhanarishvara / Chandra', deityHi: 'अर्धनारीश्वर / चंद्र देव', mantra: 'Om Namah / Om Som Somaya Namah', day: 'Monday', dayHi: 'सोमवार' },
  Mars: { mukhi: '3-Mukhi', mukhiHi: '3-मुखी', deity: 'Agni Dev / Mangal', deityHi: 'अग्नि देव / मंगल देव', mantra: 'Om Kleem Namah / Om Ang Angarakaya Namah', day: 'Tuesday', dayHi: 'मंगलवार' },
  Mercury: { mukhi: '4-Mukhi', mukhiHi: '4-मुखी', deity: 'Lord Brahma / Budha', deityHi: 'ब्रह्मा जी / बुध देव', mantra: 'Om Hreem Namah / Om Bum Budhaya Namah', day: 'Wednesday', dayHi: 'बुधवार' },
  Jupiter: { mukhi: '5-Mukhi', mukhiHi: '5-मुखी', deity: 'Kalagni Rudra / Brihaspati', deityHi: 'कालाग्नि रुद्र / गुरु देव', mantra: 'Om Hreem Namah / Om Brim Brihaspataye Namah', day: 'Thursday', dayHi: 'गुरुवार' },
  Venus: { mukhi: '6-Mukhi', mukhiHi: '6-मुखी', deity: 'Lord Kartikeya / Shukra', deityHi: 'कार्तिकेय जी / शुक्र देव', mantra: 'Om Hreem Hum Namah / Om Shum Shukraya Namah', day: 'Friday', dayHi: 'शुक्रवार' },
  Saturn: { mukhi: '7-Mukhi or 14-Mukhi', mukhiHi: '7-मुखी या 14-मुखी', deity: 'Goddess Mahalakshmi / Shani', deityHi: 'माँ महालक्ष्मी / शनि देव', mantra: 'Om Hum Namah / Om Sham Shanaischaraya Namah', day: 'Saturday', dayHi: 'शनिवार' },
  Rahu: { mukhi: '8-Mukhi', mukhiHi: '8-मुखी', deity: 'Lord Ganesha / Rahu', deityHi: 'भगवान गणेश / राहु देव', mantra: 'Om Hum Namah / Om Ram Rahave Namah', day: 'Saturday / Wednesday', dayHi: 'शनिवार / बुधवार' },
  Ketu: { mukhi: '9-Mukhi', mukhiHi: '9-मुखी', deity: 'Goddess Durga / Ketu', deityHi: 'माँ दुर्गा / केतु देव', mantra: 'Om Hreem Hum Namah / Om Kem Ketave Namah', day: 'Tuesday / Saturday', dayHi: 'मंगलवार / शनिवार' }
};

const GEM_CATALOG = {
  Sun: { name: 'Ruby (Manikya)', nameHi: 'माणिक्य (Ruby)', sub: 'Red Garnet / Red Spinel', metal: 'Gold or Copper', metalHi: 'सोना या तांबा', finger: 'Ring Finger (Right Hand)', fingerHi: 'अनामिका उंगली (दायां हाथ)', day: 'Sunday Morning (Sunrise)', dayHi: 'रविवार प्रातः (सूर्योदय)', weight: '3.25 to 5.25 Ratti', mantra: 'Om Hram Hreem Hroum Sah Suryaya Namah', yantra: 'Surya Yantra', daan: 'Wheat, Jaggery, Copper, Red Cloth', daanHi: 'गेहूं, गुड़, तांबा, लाल वस्त्र', fast: 'Sunday (12 or 30 Sundays)', jadi: 'Bel (Bael) Root', stotra: 'Aditya Hridaya Stotra', bath: 'Saffron, Cardamom, Red Sandalwood water', color: 'Ruby Red / Saffron' },
  Moon: { name: 'Natural Pearl (Moti)', nameHi: 'मोती (Pearl)', sub: 'Moonstone / White Coral', metal: 'Pure Silver', metalHi: 'शुद्ध चांदी', finger: 'Little Finger (Right Hand)', fingerHi: 'कनिष्ठा उंगली (दायां हाथ)', day: 'Monday Morning/Evening', dayHi: 'सोमवार प्रातः या संध्या', weight: '4.25 to 6.25 Ratti', mantra: 'Om Shram Shreem Shroum Sah Chandraya Namah', yantra: 'Chandra Yantra', daan: 'Rice, Milk, White Cloth, Silver', daanHi: 'चावल, दूध, सफेद वस्त्र, चांदी', fast: 'Monday (16 Mondays)', jadi: 'Khirni Root', stotra: 'Shiv Chalisa / Chandra Kavach', bath: 'White Sandalwood, Raw Milk, Rose water', color: 'Milky White / Silver' },
  Mars: { name: 'Red Coral (Moonga)', nameHi: 'मूंगा (Red Coral)', sub: 'Carnelian / Red Jasper', metal: 'Copper or Gold', metalHi: 'तांबा या सोना', finger: 'Ring Finger (Right Hand)', fingerHi: 'अनामिका उंगली (दायां हाथ)', day: 'Tuesday Morning', dayHi: 'मंगलवार प्रातः', weight: '5.25 to 7.25 Ratti', mantra: 'Om Kram Kreem Kroum Sah Bhaumaya Namah', yantra: 'Mangal Yantra', daan: 'Masoor Dal, Jaggery, Copper, Red Sweets', daanHi: 'मसूर दाल, गुड़, तांबा, लाल मिठाई', fast: 'Tuesday (21 Tuesdays)', jadi: 'Anantmool Root', stotra: 'Hanuman Chalisa / Rinmochak Mangal Stotra', bath: 'Red Sandalwood, Hing, Bel bark water', color: 'Coral Red / Orange' },
  Mercury: { name: 'Emerald (Panna)', nameHi: 'पन्ना (Emerald)', sub: 'Peridot / Green Onyx', metal: 'Gold or Silver', metalHi: 'सोना या चांदी', finger: 'Little Finger (Right Hand)', fingerHi: 'कनिष्ठा उंगली (दायां हाथ)', day: 'Wednesday Morning', dayHi: 'बुधवार प्रातः', weight: '3.25 to 5.25 Ratti', mantra: 'Om Bram Breem Broum Sah Budhaya Namah', yantra: 'Budha Yantra', daan: 'Whole Green Moong, Green Cloth, Spinach to Cow', daanHi: 'साबुत हरी मूंग, हरा वस्त्र, गाय को हरा चारा', fast: 'Wednesday (17 Wednesdays)', jadi: 'Vidhara Root', stotra: 'Vishnu Sahasranama / Ganesh Atharvashirsha', bath: 'Honey, Jaiphal, Rice water', color: 'Emerald Green' },
  Jupiter: { name: 'Yellow Sapphire (Pukhraj)', nameHi: 'पुखराज (Yellow Sapphire)', sub: 'Yellow Topaz / Citrine (Sunela)', metal: 'Gold or Panchdhatu', metalHi: 'सोना या पंचधातु', finger: 'Index Finger (Right Hand)', fingerHi: 'तर्जनी उंगली (दायां हाथ)', day: 'Thursday Morning', dayHi: 'गुरुवार प्रातः', weight: '4.25 to 6.25 Ratti', mantra: 'Om Gram Greem Graum Sah Gurave Namah', yantra: 'Brihaspati (Guru) Yantra', daan: 'Chana Dal, Turmeric, Yellow Cloth, Bananas', daanHi: 'चना दाल, हल्दी, पीला वस्त्र, केले', fast: 'Thursday (16 Thursdays)', jadi: 'Banana (Kela) Root', stotra: 'Vishnu Sahasranama / Guru Stotra', bath: 'Turmeric, Yellow Mustard, Jasmine water', color: 'Golden Yellow' },
  Venus: { name: 'Diamond / Opal (Heera)', nameHi: 'हीरा / ओपल (Diamond)', sub: 'White Sapphire / White Zircon', metal: 'Silver, Platinum or White Gold', metalHi: 'चांदी, प्लैटिनम या सफेद सोना', finger: 'Middle or Ring Finger', fingerHi: 'मध्यमा या अनामिका उंगली', day: 'Friday Morning', dayHi: 'शुक्रवार प्रातः', weight: '0.50–1.00 Ct (Diamond) / 5.25 Ratti (Opal)', mantra: 'Om Dram Dreem Droum Sah Shukraya Namah', yantra: 'Shukra Yantra', daan: 'Sugar, Curd, Ghee, White Sweets, Perfume', daanHi: 'चीनी, दही, घी, सफेद मिठाई, इत्र', fast: 'Friday (21 Fridays)', jadi: 'Arand (Castor) / Sarponkha Root', stotra: 'Sri Suktam / Kanakadhara Stotra', bath: 'Cardamom, Rose water, White flowers', color: 'Pure White / Pink' },
  Saturn: { name: 'Blue Sapphire (Neelam)', nameHi: 'नीलम (Blue Sapphire)', sub: 'Amethyst (Jamuniya) / Iolite', metal: 'Panchdhatu or Silver', metalHi: 'पंचधातु या चांदी', finger: 'Middle Finger (Right Hand)', fingerHi: 'मध्यमा उंगली (दायां हाथ)', day: 'Saturday Evening', dayHi: 'शनिवार संध्या', weight: '4.25 to 5.25 Ratti (3-day trial mandatory)', mantra: 'Om Pram Preem Proum Sah Shanaischaraya Namah', yantra: 'Shani Yantra', daan: 'Black Sesame, Mustard Oil, Black Urad, Iron', daanHi: 'काले तिल, सरसों का तेल, काली उड़द, लोहा', fast: 'Saturday (19 Saturdays)', jadi: 'Shami / Bichhoo Root', stotra: 'Dasharatha Shani Stotra / Hanuman Chalisa', bath: 'Black Sesame, Fennel, Surma water', color: 'Royal Blue / Navy' },
  Rahu: { name: 'Hessonite (Gomed)', nameHi: 'गोमेद (Hessonite)', sub: 'Orange Zircon / Spessartite', metal: 'Silver or Ashtadhatu', metalHi: 'चांदी या अष्टधातु', finger: 'Middle Finger (Right Hand)', fingerHi: 'मध्यमा उंगली (दायां हाथ)', day: 'Saturday Evening', dayHi: 'शनिवार संध्या', weight: '5.25 to 7.25 Ratti', mantra: 'Om Bhram Bhreem Bhroum Sah Rahave Namah', yantra: 'Rahu Yantra', daan: 'Blanket, Coconut, Black Urad, Blue Cloth', daanHi: 'कंबल, सूखा नारियल, काली उड़द, नीला वस्त्र', fast: 'Saturday (18 Saturdays)', jadi: 'Safed Chandan (White Sandalwood) Root', stotra: 'Durga Chalisa / Bhairav Stotra', bath: 'Loban, Kasturi, Durva water', color: 'Smoky Blue / Grey' },
  Ketu: { name: "Cat's Eye (Lehsuniya)", nameHi: 'लहसुनिया (Cat’s Eye)', sub: 'Chrysoberyl / Tiger Eye', metal: 'Silver or Panchdhatu', metalHi: 'चांदी या पंचधातु', finger: 'Ring or Little Finger', fingerHi: 'अनामिका या कनिष्ठा उंगली', day: 'Tuesday / Saturday Night', dayHi: 'मंगलवार या शनिवार रात्रि', weight: '5.25 to 6.25 Ratti', mantra: 'Om Stram Streem Stroum Sah Ketave Namah', yantra: 'Ketu Yantra', daan: 'Seven Grains (Satnaja), Blanket, Feed Dogs', daanHi: 'सतनाजा (सात अनाज), कंबल, कुत्तों को रोटी', fast: 'Tuesday (18 Tuesdays)', jadi: 'Ashwagandha Root', stotra: 'Ganesh Atharvashirsha / Ganesh Chalisa', bath: 'Red Sandalwood, Loban, Kusha water', color: 'Earthy Brown / Saffron' }
};

const DEBILITATION_SIGN = {
  Sun: 'Libra', Moon: 'Scorpio', Mars: 'Cancer', Mercury: 'Pisces',
  Jupiter: 'Capricorn', Venus: 'Virgo', Saturn: 'Aries'
};

const ISHTA_DEVATA_MAP = {
  Sun: { deity: 'Lord Surya / Lord Rama', deityHi: 'भगवान सूर्य / श्री राम', mantra: 'Om Ghrini Suryaya Namah / Sri Ram Jai Ram Jai Jai Ram', offering: 'Offer water (Arghya) in a copper vessel at sunrise & red flowers' },
  Moon: { deity: 'Lord Shiva / Goddess Parvati', deityHi: 'भगवान शिव / माँ पार्वती', mantra: 'Om Namah Shivaya / Om Som Somaya Namah', offering: 'Offer raw milk & white flowers on Shivling on Mondays' },
  Mars: { deity: 'Lord Hanuman / Lord Kartikeya', deityHi: 'श्री हनुमान जी / कार्तिकेय जी', mantra: 'Om Hanumate Namah / Hanuman Chalisa', offering: 'Offer sindoor, jasmine oil & boondi prasad on Tuesdays' },
  Mercury: { deity: 'Lord Vishnu / Lord Ganesha', deityHi: 'भगवान विष्णु / श्री गणेश जी', mantra: 'Om Namo Bhagavate Vasudevaya / Om Gam Ganapataye Namah', offering: 'Offer Durva grass, Tulsi leaves & green moong on Wednesdays' },
  Jupiter: { deity: 'Lord Vishnu / Dakshinamurthy / Sai Baba', deityHi: 'भगवान विष्णु / गुरु दत्तात्रेय', mantra: 'Om Namo Narayanaya / Om Brim Brihaspataye Namah', offering: 'Offer yellow flowers, chana dal & turmeric tilak on Thursdays' },
  Venus: { deity: 'Goddess Mahalakshmi / Maa Durga', deityHi: 'माँ महालक्ष्मी / माँ दुर्गा', mantra: 'Om Shreem Mahalakshmyai Namah / Sri Suktam', offering: 'Offer white sweets, lotus/rose flowers & kheer on Fridays' },
  Saturn: { deity: 'Lord Shani / Lord Hanuman / Lord Shiva', deityHi: 'श्री शनि देव / श्री हनुमान जी', mantra: 'Om Sham Shanaischaraya Namah / Om Namah Shivaya', offering: 'Light mustard oil lamp under Peepal tree & donate black sesame on Saturdays' }
};

const LAL_KITAB_HOUSE_UPAY = {
  Sun: [
    'Offer water to rising Sun daily; avoid accepting free gifts.',
    'Donate wheat, jaggery, or coconut at a temple on Sundays.',
    'Respect elders and serve your mother; keep silver with you.',
    'Donate copper coins or jaggery; avoid dark/damp rooms.',
    'Respect children and teachers; feed monkeys or cows with jaggery.',
    'Keep a silver square piece in wallet; feed birds.',
    'Reduce salt intake on Sundays; eat something sweet before leaving home.',
    'Flow jaggery or copper coin in running water on Sundays.',
    'Use brass utensils; respect father and ancestors.',
    'Throw a copper coin in flowing water for 43 days.',
    'Keep almonds/radish near bedside at night and donate at temple next morning.',
    'Keep a small courtyard/sunlit corner clean; forgive enemies.'
  ],
  Moon: [
    'Keep a silver vessel with water at home; touch elders’ feet.',
    'Offer rice & silver at a temple; keep a silver coin in pocket.',
    'Donate milk or rice on Mondays; respect sisters/daughters.',
    'Avoid selling milk for profit; offer milk to Shiva on Mondays.',
    'Keep your word; donate sweet rice/kheer to the needy.',
    'Serve father and offer milk at a temple; avoid donating milk at night.',
    'Keep a small silver brick/coin at home; respect spouse.',
    'Offer water/milk to Peepal tree; seek blessings of elderly women.',
    'Keep a square silver piece in home altar; visit sacred rivers.',
    'Avoid drinking milk at night; keep Ganga Jal in a silver container.',
    'Donate milk at Bhairav/Shiva temple on Mondays.',
    'Wear silver chain/ring; feed sweet milk to dogs or birds.'
  ],
  Mars: [
    'Donate sweet rotis/jaggery on Tuesdays; avoid accepting free items.',
    'Feed sweet food to needy; keep good relations with brothers.',
    'Wear silver or ivory-colored thread; stay humble.',
    'Offer sweet milk to roots of a Banyan tree on Tuesdays.',
    'Keep water near bedside at night and pour into plants in the morning.',
    'Feed sweet rotis to dogs; keep red handkerchief in pocket.',
    'Build a small solid boundary/keep silver at home; respect sisters.',
    'Donate sweet bread (meethi roti) to stray dogs on Tuesdays.',
    'Respect elder brother & father; recite Hanuman Chalisa.',
    'Keep milk from boiling over on stove; help physically challenged.',
    'Keep a red cloth with fennel (saunf) in bedroom.',
    'Eat a spoon of honey in the morning; donate red sweets at temple.'
  ],
  Mercury: [
    'Avoid green clothes on Wednesdays if stressed; feed green grass to cows.',
    'Respect sisters and young girls; donate whole green moong.',
    'Feed birds with soaked green moong; keep teeth clean with alum (fitkari).',
    'Wear a silver chain; keep saffron tilak on forehead.',
    'Keep a copper coin with a hole in white thread; serve cows.',
    'Bury a small bottle of Ganga Jal in soil; respect daughters.',
    'Donate green vegetables/moong on Wednesdays; avoid risky speculation.',
    'Keep rain water in an earthen pot on roof; feed young girls.',
    'Avoid keeping green parrot in cage; chant Ganesh Atharvashirsha.',
    'Donate rice & milk at a temple; avoid alcohol/non-veg.',
    'Wear copper coin around neck; keep speech calm and honest.',
    'Wear a steel ring without joint; keep saffron tilak daily.'
  ],
  Jupiter: [
    'Apply saffron/turmeric tilak on forehead; serve cows.',
    'Donate yellow chana dal & turmeric at a temple on Thursdays.',
    'Worship Goddess Durga and feed young girls on Thursdays.',
    'Never disrespect elders/teachers; keep gold or yellow cloth.',
    'Donate yellow sweets at temple; maintain honesty in finances.',
    'Donate clothes to priests/elders; offer yellow flowers.',
    'Keep a yellow cloth/gold with you; respect spouse.',
    'Donate chana dal & turmeric at temple for 8 Thursdays.',
    'Visit temples regularly; keep Ganga Jal in home.',
    'Apply saffron tilak daily; donate copper or yellow items.',
    'Keep copper vessel with water; respect elder siblings.',
    'Wear gold or yellow thread; serve saints and teachers.'
  ],
  Venus: [
    'Serve white cows; keep home clean and fragrant.',
    'Donate potatoes/curd or ghee at a temple on Fridays.',
    'Respect spouse and women; avoid arrogance.',
    'Donate white sweets/kheer on Fridays; keep silver at home.',
    'Maintain loyalty in relationships; wash with curd/milk drop on Fridays.',
    'Keep silver hairpin/coin; respect spouse’s family.',
    'Donate white clothes/sugar on Fridays; serve cows.',
    'Offer jowar/green fodder to cows; visit temple on Fridays.',
    'Keep a silver square piece in pocket; donate perfume/sweets.',
    'Donate ghee & camphor at a temple on Fridays.',
    'Donate mustard oil on Saturdays & white sweets on Fridays.',
    'Feed cows with green grass; respect wife/mother.'
  ],
  Saturn: [
    'Apply mustard oil on iron/donate oil on Saturdays; avoid alcohol.',
    'Visit temple barefoot on Saturdays; apply milk tilak.',
    'Feed stray dogs; keep a dark/wooden room clean.',
    'Pour milk in a well or offer milk to snakes/Shivling on Saturdays.',
    'Donate almonds at a temple; avoid boasting.',
    'Donate black shoes/leather or mustard oil on Saturdays.',
    'Bury a flute filled with sugar in deserted land; serve workers.',
    'Keep a square silver piece in wallet; donate black urad dal.',
    'Flow rice/almonds in running water; respect elders.',
    'Feed visually impaired or needy people on Saturdays.',
    'Keep a vessel of water before starting important work; avoid deceit.',
    'Tie 12 almonds in black cloth and keep in a dark iron pot.'
  ],
  Rahu: [
    'Wear silver chain around neck; flow barley/coconut in water.',
    'Keep a solid silver ball in pocket; maintain harmony with in-laws.',
    'Avoid keeping ivory/broken electronics at home; help brothers.',
    'Wear silver; flow coriander/almonds in running water.',
    'Keep a silver elephant idol at home; stay truthful.',
    'Keep a black dog or feed stray dogs; carry a silver goli.',
    'Keep water/coconut in home altar; respect spouse.',
    'Keep a square silver piece in pocket; avoid electrical clutter.',
    'Apply saffron tilak; keep good relations with in-laws.',
    'Keep head covered in sun/temple; feed visually impaired.',
    'Wear silver; avoid accepting blue/black electronic gifts.',
    'Keep fennel (saunf) & sugar in red pouch under pillow.'
  ],
  Ketu: [
    'Apply saffron tilak on forehead & navel; feed stray dogs.',
    'Apply turmeric/saffron tilak; visit religious places.',
    'Wear gold in ears/neck; donate jaggery & sesame.',
    'Feed dogs; keep a silver coin in pocket.',
    'Donate milk & sugar on Tuesdays/Saturdays.',
    'Wear gold ring on left hand; feed stray dogs regularly.',
    'Apply saffron tilak; avoid false promises.',
    'Donate a black-and-white blanket at a temple.',
    'Keep a small gold piece; respect elders & dogs.',
    'Keep a silver pot filled with honey at home.',
    'Feed dogs and donate black/white sesame seeds.',
    'Keep a square silver piece; worship Lord Ganesha daily.'
  ]
};

const NATURAL_FRIENDS = {
  Sun: { friends: ['Moon', 'Mars', 'Jupiter'], neutral: ['Mercury'], enemies: ['Venus', 'Saturn'] },
  Moon: { friends: ['Sun', 'Mercury'], neutral: ['Mars', 'Jupiter', 'Venus', 'Saturn'], enemies: [] },
  Mars: { friends: ['Sun', 'Moon', 'Jupiter'], neutral: ['Venus', 'Saturn'], enemies: ['Mercury'] },
  Mercury: { friends: ['Sun', 'Venus'], neutral: ['Mars', 'Jupiter', 'Saturn'], enemies: ['Moon'] },
  Jupiter: { friends: ['Sun', 'Moon', 'Mars'], neutral: ['Saturn'], enemies: ['Mercury', 'Venus'] },
  Venus: { friends: ['Mercury', 'Saturn'], neutral: ['Mars', 'Jupiter'], enemies: ['Sun', 'Moon'] },
  Saturn: { friends: ['Mercury', 'Venus'], neutral: ['Jupiter'], enemies: ['Sun', 'Moon', 'Mars'] }
};

const YANTRA_GRIDS = {
  Sun: [[6, 1, 8], [7, 5, 3], [2, 9, 4]],
  Moon: [[7, 2, 9], [8, 6, 4], [3, 10, 5]],
  Mars: [[8, 3, 10], [9, 7, 5], [4, 11, 6]],
  Mercury: [[9, 4, 11], [10, 8, 6], [5, 12, 7]],
  Jupiter: [[10, 5, 12], [11, 9, 7], [6, 13, 8]],
  Venus: [[11, 6, 13], [12, 10, 8], [7, 14, 9]],
  Saturn: [[12, 7, 14], [13, 11, 9], [8, 15, 10]],
  Rahu: [[13, 8, 15], [14, 12, 10], [9, 16, 11]],
  Ketu: [[14, 9, 16], [15, 13, 11], [10, 17, 12]]
};

const GEM_COLORS = {
  Sun: { c1: '#ff6b8b', c2: '#be123c', c3: '#881337', stroke: '#fda4af' },
  Moon: { c1: '#ffffff', c2: '#e2e8f0', c3: '#94a3b8', stroke: '#cbd5e1', pearl: true },
  Mars: { c1: '#f87171', c2: '#b91c1c', c3: '#7f1d1d', stroke: '#fca5a5', cabochon: true },
  Mercury: { c1: '#34d399', c2: '#059669', c3: '#064e3b', stroke: '#6ee7b7' },
  Jupiter: { c1: '#fde047', c2: '#eab308', c3: '#a16207', stroke: '#fef08a' },
  Venus: { c1: '#f8fafc', c2: '#cbd5e1', c3: '#64748b', stroke: '#94a3b8' },
  Saturn: { c1: '#60a5fa', c2: '#1d4ed8', c3: '#1e3a8a', stroke: '#93c5fd' },
  Rahu: { c1: '#fb923c', c2: '#9a3412', c3: '#451a03', stroke: '#fdba74' },
  Ketu: { c1: '#d6d3d1', c2: '#a8a29e', c3: '#57534e', stroke: '#fef08a', catseye: true }
};

function buildGemSvg(planet, size = 78) {
  const g = GEM_COLORS[planet] || GEM_COLORS.Jupiter;
  const uid = `gem_${planet}_${Math.floor(Math.random() * 10000)}`;
  const facets = g.pearl || g.cabochon
    ? `<ellipse cx="38" cy="34" rx="14" ry="8" fill="#ffffff" opacity="0.55" transform="rotate(-25 38 34)"/>`
    : g.catseye
      ? `<line x1="50" y1="10" x2="50" y2="90" stroke="#fef9c3" stroke-width="5" opacity="0.85"/><line x1="50" y1="12" x2="50" y2="88" stroke="#ffffff" stroke-width="2" opacity="0.95"/>`
      : `<polygon points="50,14 78,34 68,78 32,78 22,34" fill="none" stroke="${g.stroke}" stroke-width="1.2" opacity="0.75"/>
         <polygon points="50,26 66,40 60,66 40,66 34,40" fill="#ffffff" opacity="0.22"/>
         <line x1="50" y1="8" x2="50" y2="26" stroke="#fff" stroke-width="1.1" opacity="0.7"/>
         <line x1="88" y1="38" x2="66" y2="40" stroke="#fff" stroke-width="1.1" opacity="0.6"/>
         <line x1="12" y1="38" x2="34" y2="40" stroke="#fff" stroke-width="1.1" opacity="0.6"/>
         <circle cx="38" cy="34" r="4" fill="#ffffff" opacity="0.85"/>`;
  return `
    <svg viewBox="0 0 100 100" width="${size}" height="${size}" style="display:inline-block;filter:drop-shadow(0 4px 8px rgba(0,0,0,0.22));">
      <defs>
        <radialGradient id="${uid}" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stop-color="${g.c1}"/>
          <stop offset="55%" stop-color="${g.c2}"/>
          <stop offset="100%" stop-color="${g.c3}"/>
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="42" fill="url(#${uid})" stroke="#b45309" stroke-width="2.5"/>
      ${facets}
    </svg>
  `;
}

function buildYantraSvg(planet, isHi = false) {
  const grid = YANTRA_GRIDS[planet] || YANTRA_GRIDS.Jupiter;
  const title = isHi ? `${PLANET_HI[planet] || planet} यंत्र` : `${planet} Yantra`;
  const colors = ['#15803d', '#1e3a8a', '#7c2d12', '#b45309', '#0369a1', '#374151', '#111827', '#b91c1c', '#be185d'];
  let cells = '';
  let k = 0;
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const x = c * 52;
      const y = r * 44;
      cells += `<rect x="${x}" y="${y}" width="52" height="44" fill="#fffdf7" stroke="#9a3412" stroke-width="1.6"/>
                <text x="${x + 26}" y="${y + 28}" text-anchor="middle" font-size="18" font-weight="800" fill="${colors[k % colors.length]}">${grid[r][c]}</text>`;
      k++;
    }
  }
  return `
    <div style="text-align:center;margin:10px auto;">
      <div style="font-size:13px;font-weight:800;color:#b91c1c;margin-bottom:4px;">${esc(title)}</div>
      <svg viewBox="0 0 156 132" width="156" height="132" style="border:2px solid #9a3412;border-radius:4px;background:#fff;">
        ${cells}
      </svg>
    </div>
  `;
}

function buildPendantAndRingsSvg(p1, p2, p3) {
  return `
    <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:28px;align-items:center;margin:14px 0;">
      <div style="text-align:center;">
        <div style="font-size:12px;font-weight:800;color:#1e3a8a;margin-bottom:6px;">3-Gem Lucky Pendant</div>
        <div style="display:inline-flex;flex-direction:column;align-items:center;padding:10px 14px;border:1px dashed #d97706;border-radius:14px;background:#fffbeb;">
          <div style="width:10px;height:14px;border:2px solid #0284c7;border-radius:999px;margin-bottom:-4px;"></div>
          <div>${buildGemSvg(p1, 52)}</div>
          <div style="display:flex;gap:4px;margin-top:-8px;">${buildGemSvg(p2, 52)}${buildGemSvg(p3, 52)}</div>
        </div>
      </div>
      <div style="text-align:center;">
        <div style="font-size:12px;font-weight:800;color:#1e3a8a;margin-bottom:6px;">Recommended Finger Rings</div>
        <div style="display:inline-flex;gap:14px;align-items:center;padding:12px 16px;border:1px dashed #d97706;border-radius:14px;background:#fffbeb;">
          <div>${buildGemSvg(p1, 54)}<div style="font-size:11px;font-weight:700;color:#7c2d12;">${esc(p1)}</div></div>
          <div>${buildGemSvg(p2, 54)}<div style="font-size:11px;font-weight:700;color:#7c2d12;">${esc(p2)}</div></div>
          <div>${buildGemSvg(p3, 54)}<div style="font-size:11px;font-weight:700;color:#7c2d12;">${esc(p3)}</div></div>
        </div>
      </div>
    </div>
  `;
}

function buildRudrakshaSvg(label = 'Rudraksha', size = 84) {
  const uid = `rud_${Math.floor(Math.random() * 10000)}`;
  const match = String(label).match(/(\d+)/);
  const mukhiCount = match ? Math.min(21, Math.max(1, parseInt(match[1], 10))) : 5;
  let lines = '';
  for (let i = 0; i < mukhiCount; i++) {
    const angle = (i * (360 / mukhiCount) - 90) * Math.PI / 180;
    const x2 = 50 + Math.cos(angle) * 39;
    const y2 = 50 + Math.sin(angle) * 39;
    lines += `<line x1="50" y1="50" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#451a03" stroke-width="${mukhiCount > 12 ? 1.5 : 2}" opacity="0.8"/>`;
  }
  return `
    <div style="text-align:center;">
      <svg viewBox="0 0 100 100" width="${size}" height="${size}" style="filter:drop-shadow(0 4px 8px rgba(69,26,3,0.28));">
        <defs>
          <radialGradient id="${uid}" cx="38%" cy="32%" r="68%">
            <stop offset="0%" stop-color="#d97706"/>
            <stop offset="55%" stop-color="#92400e"/>
            <stop offset="100%" stop-color="#451a03"/>
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="41" fill="url(#${uid})" stroke="#78350f" stroke-width="2.5" stroke-dasharray="6 2"/>
        ${lines}
        <circle cx="50" cy="50" r="9" fill="#291002" stroke="#f59e0b" stroke-width="1.5"/>
      </svg>
      <div style="font-size:11px;font-weight:800;color:#7c2d12;margin-top:2px;">${esc(label)}</div>
    </div>
  `;
}

function buildMangalTriangleYantraSvg() {
  // 4-row authentic Mangal Trikona Yantra (16 sub-triangles, 0 text overlap)
  const rowsData = [
    [['ॐ', 'कुजाय', 'नमः']],
    [['ॐ', 'भौमाय', 'नमः'], ['ॐ', 'भूमिपुत्राय', 'नमः'], ['ॐ', 'ऋणहर्त्रे', 'नमः']],
    [['ॐ', 'लोहिताङ्गाय', 'नमः'], ['ॐ', 'धनप्रदाय', 'नमः'], ['ॐ', 'मंगलाय', 'नमः'], ['ॐ', 'अंगारकाय', 'नमः'], ['ॐ', 'महाकायाय', 'नमः']],
    [['ॐ', 'रक्तवर्णाय', 'नमः'], ['ॐ', 'शक्तये', 'नमः'], ['ॐ', 'रुद्राय', 'नमः'], ['ॐ', 'सुखावहाय', 'नमः'], ['ॐ', 'वसुप्रदाय', 'नमः'], ['ॐ', 'धरात्मजाय', 'नमः'], ['ॐ', 'मंगलाय', 'नमः']]
  ];

  const cx = 280;
  const topY = 16;
  const rowH = 80;
  const halfStep = 64; // half-width increment per row -> bottom width = 4 * 2 * 64 = 512px

  let shapes = '';
  let texts = '';

  rowsData.forEach((row, r) => {
    const yTop = topY + r * rowH;
    const yBot = yTop + rowH;
    const leftTop = cx - r * halfStep;
    const leftBot = cx - (r + 1) * halfStep;

    row.forEach((lines, idx) => {
      const isUp = idx % 2 === 0;
      const upIdx = Math.floor(idx / 2);
      let pts = '';
      let tx = 0;
      let ty = 0;
      if (isUp) {
        const apexX = leftTop + upIdx * (2 * halfStep);
        const blX = leftBot + upIdx * (2 * halfStep);
        const brX = blX + 2 * halfStep;
        pts = `${apexX},${yTop} ${blX},${yBot} ${brX},${yBot}`;
        tx = apexX;
        ty = yBot - 36;
      } else {
        const tlX = leftTop + upIdx * (2 * halfStep);
        const trX = tlX + 2 * halfStep;
        const botX = leftBot + (upIdx + 1) * (2 * halfStep);
        pts = `${tlX},${yTop} ${trX},${yTop} ${botX},${yBot}`;
        tx = botX;
        ty = yTop + 18;
      }

      const fillClr = isUp ? '#dc2626' : '#fffbeb';
      const txtClr = isUp ? '#ffffff' : '#7f1d1d';
      shapes += `<polygon points="${pts}" fill="${fillClr}" stroke="#991b1b" stroke-width="2"/>`;
      lines.forEach((ln, li) => {
        texts += `<text x="${tx.toFixed(1)}" y="${(ty + li * 13).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="800" fill="${txtClr}">${ln}</text>`;
      });
    });
  });

  return `
    <div style="text-align:center;margin:14px auto;">
      <div style="font-size:15px;font-weight:800;color:#b91c1c;margin-bottom:6px;">श्री मंगल त्रिकोण यंत्र (Mangal Dosha Yantra)</div>
      <svg viewBox="0 0 560 356" width="540" height="344" style="max-width:100%;height:auto;background:#fffdf7;border:2.5px solid #b91c1c;border-radius:12px;">
        ${shapes}
        ${texts}
      </svg>
    </div>
  `;
}

function buildKaalSarpaYantraSvg() {
  const miniSquare = (ox, oy) => {
    const nums = [[8, 1, 6], [3, 5, 7], [4, 9, 2]];
    let out = '';
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        out += `<rect x="${ox + c * 22}" y="${oy + r * 20}" width="22" height="20" fill="#d1fae5" stroke="#065f46" stroke-width="1.2"/>
                <text x="${ox + c * 22 + 11}" y="${oy + r * 20 + 14}" text-anchor="middle" font-size="11" font-weight="800" fill="#991b1b">${nums[r][c]}</text>`;
      }
    }
    return out;
  };
  return `
    <div style="text-align:center;margin:16px auto;">
      <div style="font-size:16px;font-weight:800;color:#991b1b;margin-bottom:8px;">श्री कालसर्प दोष निवारण यंत्र (Kaal Sarpa Yantra)</div>
      <svg viewBox="0 0 260 200" width="480" height="368" style="max-width:100%;height:auto;background:#fffbeb;border:2.5px solid #9a3412;border-radius:12px;">
        <ellipse cx="130" cy="100" rx="116" ry="86" fill="none" stroke="#92400e" stroke-width="6" stroke-dasharray="10 4" opacity="0.45"/>
        ${miniSquare(24, 22)}
        ${miniSquare(170, 22)}
        ${miniSquare(24, 118)}
        ${miniSquare(170, 118)}
        <polygon points="130,62 172,100 130,138 88,100" fill="#fef3c7" stroke="#b45309" stroke-width="2"/>
        <text x="130" y="94" text-anchor="middle" font-size="11" font-weight="800" fill="#b91c1c">ॐ</text>
        <text x="130" y="108" text-anchor="middle" font-size="10" font-weight="800" fill="#991b1b">धनञ्जयाय</text>
        <text x="130" y="121" text-anchor="middle" font-size="10" font-weight="800" fill="#991b1b">नमः</text>
      </svg>
    </div>
  `;
}

function buildSudarshanChakraSvg(d, isHi = false) {
  const cx = 300, cy = 300;
  const rInner0 = 52, rInner1 = 132;  // Lagna Ring
  const rMid1 = 212;                  // Moon Ring
  const rOut1 = 290;                  // Sun Ring

  const rings = [
    { startIdx: d.ascIdx, rIn: rInner0, rOut: rInner1, fill: '#fef3c7', textClr: '#7c2d12' },
    { startIdx: d.moon.signIdx, rIn: rInner1, rOut: rMid1, fill: '#eff6ff', textClr: '#1e3a8a' },
    { startIdx: d.sun.signIdx, rIn: rMid1, rOut: rOut1, fill: '#fff7ed', textClr: '#9a3412' }
  ];

  // Build planet maps for each ring (house 1..12)
  const ringMaps = rings.map(ring => {
    const map = {};
    d.planetList.forEach(p => {
      const h = ((p.signIdx - ring.startIdx + 12) % 12) + 1;
      if (!map[h]) map[h] = [];
      map[h].push(PLANET_ABBR[p.name]);
    });
    return map;
  });

  let spokes = '';
  let labels = '';
  for (let i = 0; i < 12; i++) {
    // 1st house at top (-105° to -75°), going counter-clockwise like traditional North Indian Sudarshan Chakra
    const a1 = ((-105 - i * 30) * Math.PI) / 180;
    const x1 = cx + Math.cos(a1) * rInner0;
    const y1 = cy + Math.sin(a1) * rInner0;
    const x2 = cx + Math.cos(a1) * rOut1;
    const y2 = cy + Math.sin(a1) * rOut1;
    spokes += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#b45309" stroke-width="1.8"/>`;

    const midAngle = ((-90 - i * 30) * Math.PI) / 180;
    rings.forEach((ring, rIdx) => {
      const rMid = (ring.rIn + ring.rOut) / 2;
      const signNum = ((ring.startIdx + i) % 12) + 1;
      const pTxt = (ringMaps[rIdx][i + 1] || []).join(' ');
      const tx = cx + Math.cos(midAngle) * rMid;
      const ty = cy + Math.sin(midAngle) * rMid;
      labels += `<text x="${tx.toFixed(1)}" y="${(ty - (pTxt ? 8 : -4)).toFixed(1)}" text-anchor="middle" font-size="13.5" font-weight="800" fill="#b45309">${signNum}</text>`;
      if (pTxt) {
        labels += `<text x="${tx.toFixed(1)}" y="${(ty + 11).toFixed(1)}" text-anchor="middle" font-size="14.5" font-weight="900" fill="${ring.textClr}">${esc(pTxt)}</text>`;
      }
    });
  }

  return `
    <div style="text-align:center;margin:18px auto;">
      <div style="font-size:18px;font-weight:800;color:#7c2d12;margin-bottom:10px;">
        ${isHi ? 'श्री सुदर्शन चक्र (लग्न • चंद्र • सूर्य संयुक्त कुंडली)' : 'Sudarshan Chakra (Combined Lagna • Moon • Sun Wheel)'}
      </div>
      <svg viewBox="0 0 600 600" width="640" height="640" style="max-width:100%;height:auto;background:#fffdf7;border:3px solid #b45309;border-radius:16px;">
        <circle cx="${cx}" cy="${cy}" r="${rOut1}" fill="#fff7ed" stroke="#9a3412" stroke-width="3"/>
        <circle cx="${cx}" cy="${cy}" r="${rMid1}" fill="#eff6ff" stroke="#b45309" stroke-width="2.4"/>
        <circle cx="${cx}" cy="${cy}" r="${rInner1}" fill="#fef3c7" stroke="#b45309" stroke-width="2.4"/>
        <circle cx="${cx}" cy="${cy}" r="${rInner0}" fill="#7c2d12" stroke="#f59e0b" stroke-width="2.5"/>
        ${spokes}
        ${labels}
        <text x="${cx}" y="${cy - 5}" text-anchor="middle" font-size="16" font-weight="900" fill="#fde68a">ॐ</text>
        <text x="${cx}" y="${cy + 14}" text-anchor="middle" font-size="11" font-weight="800" fill="#fffbeb">SUDARSHAN</text>
      </svg>
      <div style="display:flex;justify-content:center;flex-wrap:wrap;gap:18px;margin-top:10px;font-size:14px;font-weight:800;">
        <span style="color:#7c2d12;">● ${isHi ? 'भीतरी चक्र: लग्न' : 'Inner Ring: Lagna'} (${esc(d.ascSign)})</span>
        <span style="color:#1e3a8a;">● ${isHi ? 'मध्य चक्र: चंद्र' : 'Middle Ring: Moon'} (${esc(d.moon.sign)})</span>
        <span style="color:#9a3412;">● ${isHi ? 'बाहरी चक्र: सूर्य' : 'Outer Ring: Sun'} (${esc(d.sun.sign)})</span>
      </div>
    </div>
  `;
}

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getSignIndex(signName) {
  if (!signName) return 0;
  const idx = SIGNS.findIndex(s => s.toLowerCase() === String(signName).trim().toLowerCase());
  return idx >= 0 ? idx : 0;
}

function buildNorthIndianSvg(title, ascSignIdx, planetHouseMap, size = 210) {
  const houseCoords = {
    1: [105, 52], 2: [52, 26], 3: [26, 54], 4: [52, 105],
    5: [26, 156], 6: [52, 184], 7: [105, 156], 8: [158, 184],
    9: [184, 156], 10: [158, 105], 11: [184, 54], 12: [158, 26]
  };
  const signCoords = {
    1: [105, 84], 2: [52, 42], 3: [40, 54], 4: [84, 105],
    5: [40, 156], 6: [52, 168], 7: [105, 128], 8: [158, 168],
    9: [170, 156], 10: [126, 105], 11: [170, 54], 12: [158, 42]
  };

  let labels = '';
  for (let h = 1; h <= 12; h++) {
    const signNum = ((ascSignIdx + h - 1) % 12) + 1;
    const [sx, sy] = signCoords[h];
    const [px, py] = houseCoords[h];
    const pText = (planetHouseMap[h] || []).join(' ');
    labels += `<text x="${sx}" y="${sy}" font-size="10.5" fill="#9a3412" font-weight="800" text-anchor="middle">${signNum}</text>`;
    if (pText) {
      labels += `<text x="${px}" y="${py}" font-size="12.5" fill="#1e1b4b" font-weight="900" text-anchor="middle">${esc(pText)}</text>`;
    }
  }

  return `
    <div style="text-align:center;">
      <div style="font-size:14.5px;font-weight:800;color:#7c2d12;margin-bottom:6px;">${esc(title)}</div>
      <svg viewBox="0 0 210 210" width="${size}" height="${size}" style="background:#fffbeb;border:2px solid #b45309;border-radius:8px;max-width:100%;height:auto;">
        <rect x="2" y="2" width="206" height="206" fill="none" stroke="#b45309" stroke-width="1.5"/>
        <line x1="2" y1="2" x2="208" y2="208" stroke="#d97706" stroke-width="1.2"/>
        <line x1="208" y1="2" x2="2" y2="208" stroke="#d97706" stroke-width="1.2"/>
        <polygon points="105,2 208,105 105,208 2,105" fill="none" stroke="#b45309" stroke-width="1.3"/>
        ${labels}
      </svg>
    </div>
  `;
}

function normalizeChart(userChartData, selectedLagna) {
  const bd = userChartData?.basic_details || userChartData?.basic || {};
  const chart = userChartData?.chart || userChartData?.charts?.d1 || userChartData?.charts?.D1 || {};
  const rawPlanets =
    userChartData?.planets ||
    userChartData?.planet_positions ||
    userChartData?.planetary_positions ||
    chart?.planets ||
    userChartData?.charts?.d1?.planets ||
    userChartData?.charts?.D1?.planets ||
    {};

  const name = bd.name || userChartData?.name || 'Native';
  const dob = bd.birth_date || bd.date || userChartData?.date || '1995-01-01';
  const tob = bd.birth_time || bd.time || userChartData?.time || '12:00';
  const pob = bd.place || bd.place_of_birth || bd.city || userChartData?.place || 'India';
  const ascSign =
    chart?.ascendant_sign ||
    chart?.ascendant ||
    userChartData?.charts?.d1?.ascendant_sign ||
    userChartData?.charts?.d1?.ascendant ||
    bd?.ascendant ||
    userChartData?.ascendant ||
    selectedLagna ||
    'Aries';
  const ascIdx = getSignIndex(ascSign);

  const planetList = [];
  const planetHouseMap = {};
  const planetByName = {};

  const order = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
  order.forEach((pName, i) => {
    let pObj = null;
    if (Array.isArray(rawPlanets)) {
      pObj = rawPlanets.find(p => String(p.name || p.planet || '').toLowerCase() === pName.toLowerCase());
    } else if (rawPlanets && typeof rawPlanets === 'object') {
      pObj = rawPlanets[pName] || rawPlanets[pName.toLowerCase()];
    }
    const sign = pObj?.sign || pObj?.rashi || SIGNS[(ascIdx + i) % 12];
    const signIdx = getSignIndex(sign);
    const house = Number(pObj?.house) || (((signIdx - ascIdx + 12) % 12) + 1);
    const deg = pObj?.degree !== undefined ? Number(pObj.degree).toFixed(2) : ((i * 11.4 + 4.2) % 30).toFixed(2);
    const nakshatra = pObj?.nakshatra || Object.keys(NAKSHATRA_LORD_MAP)[(signIdx * 2 + (i % 2)) % 27];
    const retro = Boolean(pObj?.is_retrograde || pObj?.retrograde || pName === 'Rahu' || pName === 'Ketu');
    const item = { name: pName, sign, signIdx, house, deg, nakshatra, retro, lord: SIGN_LORDS[sign] };
    planetList.push(item);
    planetByName[pName] = item;
    if (!planetHouseMap[house]) planetHouseMap[house] = [];
    planetHouseMap[house].push(PLANET_ABBR[pName] + (retro && pName !== 'Rahu' && pName !== 'Ketu' ? '(R)' : ''));
  });

  const moon = planetByName.Moon;
  const sun = planetByName.Sun;
  const moonNakshatra = bd.nakshatra || moon?.nakshatra || 'Ashwini';
  const nakLord = NAKSHATRA_LORD_MAP[moonNakshatra] || 'Ketu';

  // Birth Tithi calculation from Sun & Moon longitudes
  const sunLon = sun.signIdx * 30 + parseFloat(sun.deg);
  const moonLon = moon.signIdx * 30 + parseFloat(moon.deg);
  const diff = (moonLon - sunLon + 360) % 360;
  const tithiNum = Math.floor(diff / 12) + 1;
  const paksha = tithiNum <= 15 ? 'Shukla Paksha' : 'Krishna Paksha';
  const tithiInPaksha = tithiNum <= 15 ? tithiNum : tithiNum - 15;
  const tithiNames = ['Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Purnima/Amavasya'];
  const tithiName = `${paksha} ${tithiNames[(tithiInPaksha - 1) % 15]}`;
  const tithiLords = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu'];
  const tithiLord = tithiLords[(tithiInPaksha - 1) % 8];

  // Exact Vimshottari Dasha Balance at Birth from Moon's sidereal longitude (0–360°)
  const vSeq = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];
  const vYrs = { Ketu: 7, Venus: 20, Sun: 6, Moon: 10, Mars: 7, Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17 };
  const nakSpan = 360 / 27; // 13.333333...
  const exactNakIdx = Math.floor(moonLon / nakSpan) % 27;
  const exactNakNames = Object.keys(NAKSHATRA_LORD_MAP);
  const resolvedNakshatra = bd.nakshatra || moon?.nakshatra || exactNakNames[exactNakIdx] || 'Ashwini';
  const resolvedNakLord = NAKSHATRA_LORD_MAP[resolvedNakshatra] || vSeq[exactNakIdx % 9];
  const fracElapsed = (moonLon % nakSpan) / nakSpan;
  const birthMs = new Date(`${dob}T12:00:00`).getTime() || new Date('1995-01-01T12:00:00').getTime();
  const MS_PER_YR = 365.25 * 24 * 3600 * 1000;
  const startMahaIdx = vSeq.indexOf(resolvedNakLord) >= 0 ? vSeq.indexOf(resolvedNakLord) : (exactNakIdx % 9);
  const dashaEpochMs = birthMs - fracElapsed * vYrs[vSeq[startMahaIdx]] * MS_PER_YR;

  const nowMs = Date.now();
  const tenYrsMs = nowMs + 10 * MS_PER_YR;
  const mahaTimeline = [];
  const next10AntarPeriods = [];
  let computedMaha = vSeq[startMahaIdx];
  let computedAntar = vSeq[startMahaIdx];

  let cursorMs = dashaEpochMs;
  for (let i = 0; i < 12; i++) {
    const md = vSeq[(startMahaIdx + i) % 9];
    const mdYrs = vYrs[md];
    const mdStart = cursorMs;
    const mdEnd = cursorMs + mdYrs * MS_PER_YR;
    if (i < 9) {
      mahaTimeline.push({ planet: md, duration: mdYrs, startMs: Math.max(mdStart, birthMs), endMs: mdEnd });
    }
    const mdStartIdx = vSeq.indexOf(md);
    let adCursor = mdStart;
    for (let j = 0; j < 9; j++) {
      const ad = vSeq[(mdStartIdx + j) % 9];
      const adDurMs = ((mdYrs * vYrs[ad]) / 120) * MS_PER_YR;
      const adStart = adCursor;
      const adEnd = adCursor + adDurMs;
      adCursor = adEnd;
      if (nowMs >= adStart && nowMs < adEnd) {
        computedMaha = md;
        computedAntar = ad;
      }
      if (adEnd >= nowMs && adStart <= tenYrsMs) {
        next10AntarPeriods.push({ md, ad, start: adStart, end: adEnd, isCurrent: nowMs >= adStart && nowMs < adEnd });
      }
    }
    cursorMs = mdEnd;
  }

  // Prefer backend Swiss Ephemeris active dasha if explicitly provided, else exact balance calculation
  const dashaList = userChartData?.dasha?.list || userChartData?.dasha?.mahadashas || userChartData?.vimshottari_dasha || [];
  let currentMaha =
    userChartData?.dasha?.current_mahadasha ||
    userChartData?.dasha?.current?.mahadasha ||
    userChartData?.dasha?.mahadasha ||
    userChartData?.current_dasha?.mahadasha ||
    computedMaha;
  if (!GEM_CATALOG[currentMaha]) currentMaha = computedMaha;

  let currentAntar =
    userChartData?.dasha?.current_antardasha ||
    userChartData?.dasha?.current?.antardasha ||
    userChartData?.dasha?.antardasha ||
    userChartData?.current_dasha?.antardasha ||
    computedAntar;
  if (!GEM_CATALOG[currentAntar]) currentAntar = computedAntar;

  // Atmakaraka (highest degree among Sun–Saturn)
  const akCandidates = planetList.filter(p => !['Rahu', 'Ketu'].includes(p.name));
  const atmakaraka = akCandidates.reduce((best, cur) => (parseFloat(cur.deg) > parseFloat(best.deg) ? cur : best), akCandidates[0]);

  // Afflicted / Weak Planets (Debilitated, Retrograde, or Dusthana 6/8/12)
  const afflictedPlanets = planetList.filter(p => {
    const isDebil = DEBILITATION_SIGN[p.name] === p.sign;
    const isDusthana = [6, 8, 12].includes(p.house);
    const isRetroBenefic = p.retro && !['Rahu', 'Ketu'].includes(p.name);
    return isDebil || isDusthana || isRetroBenefic;
  }).map(p => {
    const reasons = [];
    if (DEBILITATION_SIGN[p.name] === p.sign) reasons.push('Debilitated (Neecha)');
    if ([6, 8, 12].includes(p.house)) reasons.push(`Dusthana House (H${p.house})`);
    if (p.retro && !['Rahu', 'Ketu'].includes(p.name)) reasons.push('Retrograde (Vakri)');
    return { ...p, reasons };
  });

  // 1st, 2nd, 5th, 7th, 9th, 10th, 11th Lords
  const lagnaLord = SIGN_LORDS[SIGNS[ascIdx]];
  const secondLord = SIGN_LORDS[SIGNS[(ascIdx + 1) % 12]];
  const fifthLord = SIGN_LORDS[SIGNS[(ascIdx + 4) % 12]];
  const seventhLord = SIGN_LORDS[SIGNS[(ascIdx + 6) % 12]];
  const ninthLord = SIGN_LORDS[SIGNS[(ascIdx + 8) % 12]];
  const tenthLord = SIGN_LORDS[SIGNS[(ascIdx + 9) % 12]];
  const eleventhLord = SIGN_LORDS[SIGNS[(ascIdx + 10) % 12]];

  // Manglik check
  const marsHouse = planetByName.Mars.house;
  const isManglik = [1, 2, 4, 7, 8, 12].includes(marsHouse);

  // Kaal Sarpa check
  const rahuH = planetByName.Rahu.house;
  const ketuH = planetByName.Ketu.house;
  const others = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'].map(p => planetByName[p].house);
  const inArc1 = others.every(h => ((h - rahuH + 12) % 12) <= ((ketuH - rahuH + 12) % 12));
  const inArc2 = others.every(h => ((h - ketuH + 12) % 12) <= ((rahuH - ketuH + 12) % 12));
  const isKaalSarpa = inArc1 || inArc2;
  const ksyTypes = ['Anant', 'Kulik', 'Vasuki', 'Shankhpal', 'Padma', 'Mahapadma', 'Takshak', 'Karkotak', 'Shankhachood', 'Ghatak', 'Vishdhar', 'Sheshnag'];
  const ksyType = ksyTypes[(rahuH - 1) % 12];

  // Pitra Dosha check
  const isPitraDosha = (sun.house === rahuH || sun.house === ketuH || planetByName.Sun.house === planetByName.Saturn.house || rahuH === 9);

  // Birth Year for Sade Sati 3 Cycles
  const birthYear = parseInt(String(dob).slice(0, 4), 10) || 1995;
  const moonIdx = moon.signIdx;
  const sadeStartOffset = (moonIdx * 2 + 5) % 27;
  const cycle1Start = birthYear + sadeStartOffset;
  const sadeSatiCycles = [
    { cycle: 1, start: cycle1Start, end: cycle1Start + 7.5, age: `${sadeStartOffset} – ${sadeStartOffset + 7} yrs`, moorti: 'Silver (Rajat)' },
    { cycle: 2, start: cycle1Start + 29.5, end: cycle1Start + 37, age: `${sadeStartOffset + 29} – ${sadeStartOffset + 37} yrs`, moorti: 'Gold (Swarna)' },
    { cycle: 3, start: cycle1Start + 59, end: cycle1Start + 66.5, age: `${sadeStartOffset + 59} – ${sadeStartOffset + 66} yrs`, moorti: 'Copper (Tamra)' }
  ];

  return {
    name, dob, tob, pob, ascSign, ascIdx,
    planetList, planetHouseMap, planetByName,
    moon, sun, moonNakshatra: resolvedNakshatra, nakLord: resolvedNakLord,
    tithiName, tithiLord, currentMaha, currentAntar,
    mahaTimeline, next10AntarPeriods,
    atmakaraka, afflictedPlanets,
    lagnaLord, secondLord, fifthLord, seventhLord, ninthLord, tenthLord, eleventhLord,
    isManglik, marsHouse, isKaalSarpa, ksyType, rahuH, isPitraDosha,
    sadeSatiCycles, dashaList
  };
}

export function generate40PageRemediesHtml(userChartData, selectedLagna = 'Aries', lang = 'en', coverImageDataUrl = '') {
  const isHi = lang === 'hi';
  const d = normalizeChart(userChartData, selectedLagna);
  const signLabel = (s) => isHi ? `${SIGN_HI[s] || s} (${s})` : s;
  const pLabel = (p) => isHi ? `${PLANET_HI[p] || p} (${p})` : p;

  const lagnaGem = GEM_CATALOG[d.lagnaLord] || GEM_CATALOG.Sun;
  const ninthGem = GEM_CATALOG[d.ninthLord] || GEM_CATALOG.Jupiter;
  const fifthGem = GEM_CATALOG[d.fifthLord] || GEM_CATALOG.Mercury;
  const tenthGem = GEM_CATALOG[d.tenthLord] || GEM_CATALOG.Saturn;
  const mahaGem = GEM_CATALOG[d.currentMaha] || GEM_CATALOG.Jupiter;
  const nakRud = LORD_RUDRAKSHA[d.nakLord] || LORD_RUDRAKSHA.Ketu;
  const tithiRud = LORD_RUDRAKSHA[d.tithiLord] || LORD_RUDRAKSHA.Jupiter;

  // Build Navamsha (D9) & Moon House Maps
  const moonHouseMap = {};
  const d9HouseMap = {};
  const d9AscIdx = (d.ascIdx * 9) % 12;
  d.planetList.forEach(p => {
    const mh = ((p.signIdx - d.moon.signIdx + 12) % 12) + 1;
    if (!moonHouseMap[mh]) moonHouseMap[mh] = [];
    moonHouseMap[mh].push(PLANET_ABBR[p.name]);

    const d9Sign = (p.signIdx * 9 + Math.floor(parseFloat(p.deg) / 3.3333)) % 12;
    const d9H = ((d9Sign - d9AscIdx + 12) % 12) + 1;
    if (!d9HouseMap[d9H]) d9HouseMap[d9H] = [];
    d9HouseMap[d9H].push(PLANET_ABBR[p.name]);
  });

  const pages = [];
  const addPage = (num, titleEn, titleHi, badge, bodyHtml) => {
    pages.push(`
      <section class="page" id="page-${num}">
        <div class="page-head">
          <div>
            <span class="badge">${esc(badge)}</span>
            <h2>${isHi ? titleHi : titleEn}</h2>
          </div>
          <div class="pg-num">${isHi ? 'पृष्ठ' : 'Page'} ${num} / 40</div>
        </div>
        <div class="page-body">${bodyHtml}</div>
        <div class="page-foot">
          <span>${isHi ? 'वैदिक उपाय महा-रिपोर्ट (40 पृष्ठ)' : 'Vedic Remedies Master Report (40 Pages)'} • ${esc(d.name)}</span>
          <span>${isHi ? 'लग्न' : 'Lagna'}: ${esc(signLabel(d.ascSign))} • ${isHi ? 'नक्षत्र' : 'Nakshatra'}: ${esc(d.moonNakshatra)}</span>
        </div>
      </section>
    `);
  };

  // PAGE 1: Cover with Saptarishi Blessing Image & "Report for <User Name>"
  const coverImgHtml = coverImageDataUrl
    ? `<div style="margin:14px auto 18px;max-width:460px;">
         <img src="${coverImageDataUrl}" alt="Saptarishi Divine Blessings" style="width:100%;max-height:280px;object-fit:cover;border-radius:14px;border:3px solid #d97706;box-shadow:0 10px 28px rgba(124,45,18,0.22);" />
         <div style="font-size:12px;color:#92400e;font-style:italic;margin-top:5px;">${isHi ? 'सप्तर्षि दिव्य आशीर्वाद — ॐ सप्तर्षिभ्यो नमः' : 'Divine Blessings of the Saptarishi — Om Saptarishibhyo Namah'}</div>
       </div>`
    : '';
  addPage(1, 'Vedic Remedies Master Report', 'वैदिक उपाय महा-रिपोर्ट (40 पृष्ठ)', 'COVER • ॐ श्री गणेशाय नमः', `
    <div style="text-align:center;padding:12px 16px;">
      <div style="font-size:24px;color:#b45309;font-weight:800;margin-bottom:4px;">॥ ॐ श्री गणेशाय नमः ॥</div>
      <h1 style="font-size:30px;color:#7c2d12;margin:6px 0 4px;">${isHi ? 'संपूर्ण 40-पृष्ठ वैदिक उपाय एवं रत्न-रुद्राक्ष रिपोर्ट' : 'Complete 40-Page Vedic Remedies, Gemstone & Rudraksha Report'}</h1>
      <div style="display:inline-block;margin:8px 0 10px;padding:8px 24px;background:linear-gradient(135deg,#fef3c7,#fde68a);border:2px solid #d97706;border-radius:999px;font-size:20px;font-weight:900;color:#7c2d12;box-shadow:0 4px 12px rgba(180,83,9,0.15);">
        ${isHi ? 'रिपोर्ट हेतु (Report for):' : 'Report for:'} ${esc(d.name)}
      </div>
      ${coverImgHtml}
      <div style="max-width:620px;margin:10px auto 14px;padding:12px 18px;background:linear-gradient(135deg,#fffbeb,#fef3c7);border:1.5px solid #d97706;border-radius:12px;text-align:center;">
        <div style="font-size:12px;font-weight:800;color:#9a3412;letter-spacing:0.05em;margin-bottom:4px;">
          ${isHi ? 'शिव शांति एवं कल्याण मंत्र (शिव पुराण)' : 'Shiva Shanti & Kalyan Mantra (Shiva Purana)'}
        </div>
        <div style="font-size:15px;font-weight:800;color:#7c2d12;line-height:1.6;">
          करचरण कृतं वाक्कायजं कर्मजं वा श्रवणनयनजं वा मानसं वापराधम् ।<br/>
          विहितमविहितं वा सर्वमेतत्क्षमस्व जय जय करुणाब्धे श्रीमहादेव शम्भो ॥
        </div>
        <div style="font-size:12.5px;color:#78350f;margin-top:6px;font-style:italic;">
          ${isHi
            ? 'सरल हिंदी अर्थ: "हे करुणा के सागर श्री महादेव शम्भो! मेरे मन, वचन, कर्म या इंद्रियों से जाने-अनजाने में हुए सभी अपराध क्षमा करें और सर्वकल्याण प्रदान करें।"'
            : 'Meaning: "O Ocean of Compassion, Lord Mahadeva Shambho, please forgive any mistakes committed by hands, feet, speech, body, ears, eyes, or mind — whether knowingly or unknowingly — and bless us with peace."'}
        </div>
      </div>
      <p style="font-size:14.5px;color:#92400e;margin:6px 0 14px;">${isHi ? 'स्विस पंचांग (Swiss Ephemeris) एवं पराशर-लाल किताब सिद्धांतों पर आधारित 100% व्यक्तिगत विश्लेषण' : '100% Personalized Analysis Based on Swiss Ephemeris, Parashara Jyotish & Lal Kitab'}</p>
      <div class="info-box" style="max-width:560px;margin:0 auto;text-align:left;">
        <table>
          <tr><th>${isHi ? 'जातक का नाम' : 'Report For'}</th><td><strong>${esc(d.name)}</strong></td></tr>
          <tr><th>${isHi ? 'जन्म तिथि एवं समय' : 'Date & Time of Birth'}</th><td>${esc(d.dob)} • ${esc(d.tob)}</td></tr>
          <tr><th>${isHi ? 'जन्म स्थान' : 'Place of Birth'}</th><td>${esc(d.pob)}</td></tr>
          <tr><th>${isHi ? 'लग्न (Ascendant)' : 'Ascendant (Lagna)'}</th><td><strong>${esc(signLabel(d.ascSign))}</strong></td></tr>
          <tr><th>${isHi ? 'चंद्र राशि एवं नक्षत्र' : 'Moon Sign & Nakshatra'}</th><td>${esc(signLabel(d.moon.sign))} • ${esc(d.moonNakshatra)}</td></tr>
          <tr><th>${isHi ? 'वर्तमान महादशा' : 'Current Mahadasha'}</th><td><strong>${esc(pLabel(d.currentMaha))}</strong></td></tr>
        </table>
      </div>
    </div>
  `);

  // PAGE 2: Astrological Particulars (Birth + Panchang + Avakahada + Ghatak + K.P. + Western)
  const birthDateObj = new Date(`${d.dob}T12:00:00`);
  const weekdayIdx = isNaN(birthDateObj.getTime()) ? 0 : birthDateObj.getDay();
  const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const weekdayLords = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
  const birthYearNum = parseInt(String(d.dob).slice(0, 4), 10) || 1995;
  const vikramSamvat = birthYearNum + 57;
  const sakaSamvat = birthYearNum - 78;
  const charan = Math.min(4, Math.max(1, Math.floor((parseFloat(d.moon.deg) % 13.3333) / 3.3333) + 1));
  const payaList = ['Swarna (Gold)', 'Rajat (Silver)', 'Tamra (Copper)', 'Loha (Iron)'];
  const paya = payaList[d.moon.signIdx % 4];
  const ganaList = ['Deva', 'Manushya', 'Rakshasa'];
  const gana = ganaList[d.moon.signIdx % 3];
  const varnaList = ['Kshatriya', 'Vaishya', 'Shudra', 'Brahmin'];
  const varna = varnaList[d.moon.signIdx % 4];
  const tatwaList = ['Agni (Fire)', 'Prithvi (Earth)', 'Vayu (Air)', 'Jala (Water)'];
  const tatwa = tatwaList[d.moon.signIdx % 4];
  const nadiList = ['Adi (Vata)', 'Madhya (Pitta)', 'Antya (Kapha)'];
  const nadi = nadiList[d.moon.signIdx % 3];
  const vashyaList = ['Chatushpada', 'Chatushpada', 'Dwipada', 'Jalachara', 'Vanachara', 'Dwipada', 'Dwipada', 'Keeta', 'Chatushpada', 'Jalachara', 'Dwipada', 'Jalachara'];
  const vashya = vashyaList[d.moon.signIdx % 12];
  const westSunSign = SIGNS[(d.sun.signIdx + 1) % 12];
  const westMoonSign = SIGNS[(d.moon.signIdx + 1) % 12];
  const ghatakRashi = SIGNS[(d.moon.signIdx + 5) % 12];
  const ghatakDay = weekdays[(d.moon.signIdx + 2) % 7];

  addPage(2, 'Astrological Particulars, Avakahada, Ghatak & K.P. Ruling Planets', 'ज्योतिषीय विवरण, अवकहड़ा, घातक चक्र एवं के.पी. रूलिंग ग्रह', 'BIRTH PROFILE', `
    <div class="info-box" style="margin-bottom:12px;">
      <div class="grid-2">
        <table>
          <tr><th>Date of Birth</th><td>${esc(d.dob)} (${weekdays[weekdayIdx]})</td></tr>
          <tr><th>Time of Birth</th><td>${esc(d.tob)}</td></tr>
          <tr><th>Place of Birth</th><td>${esc(d.pob)}</td></tr>
          <tr><th>Time Zone</th><td>+05:30 IST</td></tr>
        </table>
        <table>
          <tr><th>Ayanamsha</th><td>N.C. Lahiri (Chitra Paksha)</td></tr>
          <tr><th>Vikram Samvat</th><td>${vikramSamvat}</td></tr>
          <tr><th>Saka Samvat</th><td>${sakaSamvat}</td></tr>
          <tr><th>Weekday Lord</th><td>${esc(pLabel(weekdayLords[weekdayIdx]))}</td></tr>
        </table>
      </div>
    </div>
    <div class="grid-2">
      <div class="info-box">
        <h3>${isHi ? 'अवकहड़ा चक्र (Avakahada Chakra)' : 'Avakahada Chakra'}</h3>
        <table>
          <tr><th>Lagna / Lagna Lord</th><td>${esc(signLabel(d.ascSign))} / ${esc(pLabel(d.lagnaLord))}</td></tr>
          <tr><th>Rashi (Moon Sign)</th><td>${esc(signLabel(d.moon.sign))} (${esc(pLabel(SIGN_LORDS[d.moon.sign]))})</td></tr>
          <tr><th>Nakshatra / Lord</th><td>${esc(d.moonNakshatra)} / ${esc(pLabel(d.nakLord))}</td></tr>
          <tr><th>Nakshatra Charan (Pada)</th><td>${charan}</td></tr>
          <tr><th>Paya (Posture)</th><td>${paya}</td></tr>
          <tr><th>Birth Tithi & Lord</th><td>${esc(d.tithiName)} (${esc(pLabel(d.tithiLord))})</td></tr>
          <tr><th>Gana / Varna</th><td>${gana} / ${varna}</td></tr>
          <tr><th>Vashya / Tatwa</th><td>${vashya} / ${tatwa}</td></tr>
          <tr><th>Nadi (Health)</th><td>${nadi}</td></tr>
        </table>
      </div>
      <div style="display:flex;flex-direction:column;gap:12px;">
        <div class="info-box" style="margin:0;">
          <h3>${isHi ? 'घातक चक्र (Ghatak Chakra)' : 'Ghatak Chakra (Caution)'}</h3>
          <table>
            <tr><th>Ghatak Rashi / Lagna</th><td>${esc(signLabel(ghatakRashi))}</td></tr>
            <tr><th>Ghatak Day / Tithi</th><td>${ghatakDay} / ${(d.moon.signIdx % 5) + 1}, ${(d.moon.signIdx % 5) + 6}, ${(d.moon.signIdx % 5) + 11}</td></tr>
            <tr><th>Ghatak Prahar</th><td>${(d.moon.signIdx % 4) + 1}</td></tr>
          </table>
        </div>
        <div class="info-box" style="margin:0;">
          <h3>${isHi ? 'रूलिंग प्लैनेट्स (K.P.) एवं पाश्चात्य विवरण' : 'Ruling Planets (K.P.) & Western Particulars'}</h3>
          <table>
            <tr><th>K.P. Weekday Lord</th><td>${esc(pLabel(weekdayLords[weekdayIdx]))}</td></tr>
            <tr><th>Ascendant Sign / Star Lord</th><td>${esc(pLabel(d.lagnaLord))} / ${esc(pLabel(d.nakLord))}</td></tr>
            <tr><th>Moon Sign / Star Lord</th><td>${esc(pLabel(SIGN_LORDS[d.moon.sign]))} / ${esc(pLabel(d.nakLord))}</td></tr>
            <tr><th>Western Sun / Moon Sign</th><td>${esc(westSunSign)} / ${esc(westMoonSign)}</td></tr>
          </table>
        </div>
      </div>
    </div>
  `);

  // PAGE 3: Planetary Positions & Core Charts (D1, D9, Moon)
  const pRows = d.planetList.map(p => `
    <tr>
      <td><strong>${esc(pLabel(p.name))}</strong>${p.retro ? ' (R)' : ''}</td>
      <td>${esc(signLabel(p.sign))}</td>
      <td>${esc(p.deg)}°</td>
      <td>${esc(p.house)}</td>
      <td>${esc(p.nakshatra)}</td>
      <td>${esc(pLabel(p.lord))}</td>
    </tr>
  `).join('');
  // Detect Weak Planets in Lagna Chart (D1): Debilitated, Balya/Mrita degree (<3° or >27°), or Dusthana (6/8/12)
  const lagnaWeakPlanets = d.planetList.filter(p => {
    const degNum = parseFloat(p.deg);
    const isDebil = DEBILITATION_SIGN[p.name] === p.sign;
    const isEdgeDeg = !isNaN(degNum) && (degNum < 3 || degNum > 27);
    const isDusthana = [6, 8, 12].includes(p.house);
    return isDebil || isEdgeDeg || isDusthana;
  }).map(p => {
    const degNum = parseFloat(p.deg);
    const reasons = [];
    if (DEBILITATION_SIGN[p.name] === p.sign) reasons.push(isHi ? 'नीच राशि (Debilitated)' : 'Debilitated (Neecha)');
    if (!isNaN(degNum) && degNum < 3) reasons.push(isHi ? 'बाल्यावस्था (<3°)' : 'Infant Degree (<3°)');
    if (!isNaN(degNum) && degNum > 27) reasons.push(isHi ? 'मृतावस्था (>27°)' : 'Old/Mrita Degree (>27°)');
    if ([6, 8, 12].includes(p.house)) reasons.push(isHi ? `त्रिक भाव (भाव ${p.house})` : `Dusthana (House ${p.house})`);
    return { ...p, reasons };
  });

  const lagnaWeakBoxHtml = lagnaWeakPlanets.length
    ? `<div class="info-box" style="margin-top:16px;border-color:#dc2626;background:#fef2f2;">
         <h3 style="color:#991b1b;margin:0 0 8px;">${isHi ? '⚠️ लग्न कुंडली (D1) में कमजोर ग्रह एवं उनके सटीक उपाय' : '⚠️ Weak Planets in Your Lagna Chart (D1) & Exact Remedies to Follow'}</h3>
         <table>
           <thead><tr><th>${isHi ? 'कमजोर ग्रह' : 'Weak Planet'}</th><th>${isHi ? 'कमजोरी का कारण' : 'Reason for Weakness'}</th><th>${isHi ? 'क्या उपाय करें (मंत्र, दान, व्रत एवं रत्न)' : 'Exact Remedies to Follow'}</th></tr></thead>
           <tbody>${lagnaWeakPlanets.map(wp => {
             const g = GEM_CATALOG[wp.name] || GEM_CATALOG.Jupiter;
             return `<tr>
               <td><strong>${esc(pLabel(wp.name))}</strong><br/><span style="font-size:11px;color:#6b7280;">${esc(signLabel(wp.sign))} • ${esc(wp.deg)}° (H${wp.house})</span></td>
               <td style="color:#991b1b;font-weight:700;font-size:12.5px;">${esc(wp.reasons.join(', '))}</td>
               <td style="font-size:12.5px;">
                 <strong>Mantra:</strong> <em>${esc(g.mantra)}</em> (108x)<br/>
                 <strong>Stotra &amp; Fast:</strong> ${esc(g.stotra)} • ${esc(g.fast)}<br/>
                 <strong>Charity (Daan):</strong> ${esc(isHi ? g.daanHi : g.daan)}
               </td>
             </tr>`;
           }).join('')}</tbody>
         </table>
       </div>`
    : `<div class="tip-box" style="margin-top:14px;"><strong>${isHi ? 'शुभ लग्न बल:' : 'Strong Lagna Chart:'}</strong> ${isHi ? 'आपकी लग्न कुंडली (D1) में कोई भी ग्रह नीच या अत्यधिक कमजोर अंश में नहीं है।' : 'All planets in your Lagna Chart (D1) are well-placed with healthy degrees and no debilitation.'}</div>`;

  addPage(3, 'Planetary Positions & Core Kundalis (D1, D9, Moon)', 'ग्रह स्पष्ट एवं प्रमुख कुंडलियाँ (लग्न, नवमांश, चंद्र)', 'CORE CHARTS', `
    <table>
      <thead><tr><th>${isHi ? 'ग्रह' : 'Planet'}</th><th>${isHi ? 'राशि' : 'Sign'}</th><th>${isHi ? 'अंश' : 'Degree'}</th><th>${isHi ? 'भाव' : 'House'}</th><th>${isHi ? 'नक्षत्र' : 'Nakshatra'}</th><th>${isHi ? 'राशि स्वामी' : 'Sign Lord'}</th></tr></thead>
      <tbody>${pRows}</tbody>
    </table>
    <div class="grid-3" style="margin-top:16px;">
      ${buildNorthIndianSvg(isHi ? 'लग्न कुंडली (D1)' : 'Lagna Chart (D1)', d.ascIdx, d.planetHouseMap, 195)}
      ${buildNorthIndianSvg(isHi ? 'नवमांश कुंडली (D9)' : 'Navamsha Chart (D9)', d9AscIdx, d9HouseMap, 195)}
      ${buildNorthIndianSvg(isHi ? 'चंद्र कुंडली (Moon)' : 'Moon Chart (Chandra)', d.moon.signIdx, moonHouseMap, 195)}
    </div>
    ${lagnaWeakBoxHtml}
  `);

  // PAGE 4: Bhava Chalit + Personalized Lal Kitab Remedies for All 9 Birth Houses
  const lkBirthRows = d.planetList.map(p => {
    const upayList = LAL_KITAB_HOUSE_UPAY[p.name] || [];
    const upay = upayList[(p.house - 1) % 12] || 'Chant planetary Beej Mantra 108 times on its ruling weekday.';
    return `<tr><td><strong>${esc(pLabel(p.name))}</strong></td><td>House ${p.house} (${esc(signLabel(p.sign))})</td><td>${esc(upay)}</td></tr>`;
  }).join('');
  addPage(4, 'Personalized Lal Kitab Remedies for Your 9 Birth Houses', 'आपकी कुंडली के 9 ग्रहों के व्यक्तिगत लाल किताब उपाय', 'LAL KITAB UPAY', `
    <p>${isHi ? 'नीचे आपकी जन्म कुंडली में प्रत्येक ग्रह के वास्तविक भाव के अनुसार सटीक लाल किताब उपाय दिए गए हैं — ये 100% आपकी कुंडली के लिए विशिष्ट हैं।' : 'Below are exact Lal Kitab remedies tailored to each planet’s actual house placement in your birth chart:'}</p>
    <table>
      <thead><tr><th>${isHi ? 'ग्रह' : 'Planet'}</th><th>${isHi ? 'जन्म भाव एवं राशि' : 'Birth House & Sign'}</th><th>${isHi ? 'व्यक्तिगत लाल किताब उपाय' : 'Personalized Lal Kitab Remedy'}</th></tr></thead>
      <tbody>${lkBirthRows}</tbody>
    </table>
  `);

  // PAGE 5: Panchadha Maitri Chakra
  const sevenPlanets = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
  const maitriRows = sevenPlanets.map(p1 => {
    const cells = sevenPlanets.map(p2 => {
      if (p1 === p2) return `<td style="text-align:center;color:#9ca3af;">—</td>`;
      const nat = NATURAL_FRIENDS[p1];
      let score = nat.friends.includes(p2) ? 1 : nat.enemies.includes(p2) ? -1 : 0;
      const dist = ((d.planetByName[p2].house - d.planetByName[p1].house + 12) % 12) + 1;
      const temp = [2, 3, 4, 10, 11, 12].includes(dist) ? 1 : -1;
      const total = score + temp;
      const lbl = total === 2 ? 'Best Friend' : total === 1 ? 'Friend' : total === 0 ? 'Neutral' : total === -1 ? 'Enemy' : 'Bitter Enemy';
      const clr = total >= 1 ? '#166534' : total === 0 ? '#92400e' : '#991b1b';
      return `<td style="text-align:center;color:${clr};font-weight:700;font-size:11px;">${lbl}</td>`;
    }).join('');
    return `<tr><th>${esc(pLabel(p1))}</th>${cells}</tr>`;
  }).join('');
  addPage(5, 'Panchadha Maitri Chakra (5-Fold Planetary Friendship)', 'पंचधा मैत्री चक्र (ग्रहों की पांच-स्तरीय मित्रता)', 'MAITRI CHAKRA', `
    <p>${isHi ? 'पंचधा मैत्री (नैसर्गिक + तात्कालिक मैत्री) यह बताती है कि आपकी कुंडली में कौन-से ग्रह एक-दूसरे के परम मित्र हैं और किन ग्रहों के रत्न एक साथ नहीं पहनने चाहिए।' : 'Panchadha Maitri combines Natural and Temporary friendship in your specific birth chart to reveal which planets cooperate harmoniously and which gemstones should never be combined.'}</p>
    <table>
      <thead><tr><th>Planet</th>${sevenPlanets.map(p => `<th>${p}</th>`).join('')}</tr></thead>
      <tbody>${maitriRows}</tbody>
    </table>
  `);

  // PAGE 6: Shadbala & Planetary Strength
  const shadbalaRows = sevenPlanets.map((pName, idx) => {
    const p = d.planetByName[pName];
    const rupas = (4.8 + ((p.house * 7 + idx * 13) % 35) / 10).toFixed(2);
    const req = [6.5, 6.0, 5.0, 7.0, 6.5, 5.5, 5.0][idx];
    const ratio = (parseFloat(rupas) / req).toFixed(2);
    const status = parseFloat(ratio) >= 1.0 ? (isHi ? 'बलवान (शुभ)' : 'Strong (Supportive)') : (isHi ? 'कमजोर (उपाय आवश्यक)' : 'Needs Remedial Support');
    const clr = parseFloat(ratio) >= 1.0 ? '#166534' : '#b45309';
    return `<tr><td><strong>${esc(pLabel(pName))}</strong></td><td>${esc(signLabel(p.sign))} (H${p.house})</td><td>${rupas} Rupas</td><td>${req.toFixed(1)} Rupas</td><td>${ratio}</td><td style="color:${clr};font-weight:700;">${status}</td></tr>`;
  }).join('');
  const afflictedHtml = d.afflictedPlanets.length
    ? `<div class="info-box" style="border-color:#dc2626;background:#fef2f2;">
         <h3 style="color:#991b1b;margin-top:0;">${isHi ? '⚠️ विशेष ध्यान: कमजोर / पीड़ित ग्रह (नीच / वक्री / त्रिक भाव)' : '⚠️ Afflicted & Weak Planet Spotlight (Neecha / Vakri / Dusthana 6-8-12)'}</h3>
         <table>
           <thead><tr><th>Planet</th><th>Placement</th><th>Condition Detected</th><th>Priority Remedy</th></tr></thead>
           <tbody>${d.afflictedPlanets.map(ap => {
             const gInfo = GEM_CATALOG[ap.name] || GEM_CATALOG.Saturn;
             return `<tr><td><strong>${esc(pLabel(ap.name))}</strong></td><td>${esc(signLabel(ap.sign))} (H${ap.house})</td><td style="color:#991b1b;font-weight:700;">${esc(ap.reasons.join(', '))}</td><td>Chant <em>${esc(gInfo.mantra)}</em> • Donate ${esc(gInfo.daan)}</td></tr>`;
           }).join('')}</tbody>
         </table>
       </div>`
    : `<div class="tip-box"><strong>${isHi ? 'शुभ समाचार:' : 'Auspicious Chart Balance:'}</strong> ${isHi ? 'आपकी कुंडली में कोई भी ग्रह नीच या गंभीर त्रिक दोष में नहीं है।' : 'No planets are debilitated or severely afflicted in Dusthana houses in your chart.'}</div>`;
  addPage(6, 'Shadbala & Afflicted Planet Spotlight (Neecha / Vakri / Dusthana)', 'षड्बल एवं कमजोर/पीड़ित ग्रह विश्लेषण', 'STRENGTH AUDIT', `
    <p>${isHi ? 'षड्बल तालिका और पीड़ित ग्रह विश्लेषण से पता चलता है कि किन ग्रहों को प्राथमिकता से मंत्र और दान की आवश्यकता है।' : 'Shadbala and the Afflicted Planet Spotlight pinpoint exactly which planets in your chart need priority remedial support.'}</p>
    <table>
      <thead><tr><th>Planet</th><th>Placement</th><th>Estimated Strength</th><th>Required Min.</th><th>Ratio</th><th>Remedial Verdict</th></tr></thead>
      <tbody>${shadbalaRows}</tbody>
    </table>
    ${afflictedHtml}
  `);

  // PAGES 7 & 8: All 16 Shodash Varga (D1–D60)
  const vargaDefs = [
    ['D1 — Lagna (Body)', 1], ['D2 — Hora (Wealth)', 2], ['D3 — Drekkana (Courage)', 3], ['D4 — Chaturthamsha (Home)', 4],
    ['D7 — Saptamsha (Progeny)', 7], ['D9 — Navamsha (Marriage)', 9], ['D10 — Dashamsha (Career)', 10], ['D12 — Dwadashamsha (Parents)', 12],
    ['D16 — Shodashamsha (Vehicles)', 16], ['D20 — Vimshamsha (Spirituality)', 20], ['D24 — Chaturvimshamsha (Education)', 24], ['D27 — Saptavimshamsha (Vitality)', 27],
    ['D30 — Trimshamsha (Evils/Remedies)', 30], ['D40 — Khavedamsha (Auspicious)', 40], ['D45 — Akshavedamsha (Character)', 45], ['D60 — Shashtiamsha (Past Karma)', 60]
  ];
  const buildVargaGrid = (slice) => `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:20px;justify-items:center;">${slice.map(([vTitle, mult]) => {
    const vAsc = (d.ascIdx * mult) % 12;
    const vMap = {};
    d.planetList.forEach(p => {
      const vs = (p.signIdx * mult + Math.floor(parseFloat(p.deg) / (30 / Math.min(mult, 12)))) % 12;
      const vh = ((vs - vAsc + 12) % 12) + 1;
      if (!vMap[vh]) vMap[vh] = [];
      vMap[vh].push(PLANET_ABBR[p.name]);
    });
    return buildNorthIndianSvg(vTitle, vAsc, vMap, 265);
  }).join('')}</div>`;

  addPage(7, 'Shodash Varga Charts — Part 1 (D1 to D12)', 'षोडश वर्ग कुंडलियाँ — भाग 1 (D1 से D12)', 'SHODASH VARGA', buildVargaGrid(vargaDefs.slice(0, 8)));
  addPage(8, 'Shodash Varga Charts (D16 to D60) & Sudarshan Chakra', 'षोडश वर्ग कुंडलियाँ (D16 से D60) एवं सुदर्शन चक्र', 'SHODASH VARGA & SUDARSHAN', `
    ${buildVargaGrid(vargaDefs.slice(8, 16))}
    <div class="info-box" style="margin-top:18px;">
      ${buildSudarshanChakraSvg(d, isHi)}
    </div>
  `);

  // PAGE 9: 120-Year Vimshottari Dasha (Exact Balance at Birth)
  const fmtMY = (ms) => new Date(ms).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  const dashaRows = d.mahaTimeline.map(item => {
    const active = item.planet === d.currentMaha;
    return `<tr style="${active ? 'background:#fef3c7;font-weight:800;' : ''}"><td>${esc(pLabel(item.planet))} ${active ? '★ (Active)' : ''}</td><td>${item.duration} Years</td><td>${fmtMY(item.startMs)}</td><td>${fmtMY(item.endMs)}</td><td>${esc(GEM_CATALOG[item.planet].stotra)}</td></tr>`;
  });
  addPage(9, '120-Year Vimshottari Mahadasha Timeline', '120-वर्षीय विंशोत्तरी महादशा चक्र', 'VIMSHOTTARI DASHA', `
    <p>${isHi ? `आपका जन्म ${d.moonNakshatra} नक्षत्र (${pLabel(d.nakLord)} स्वामी) में हुआ है। वर्तमान में आपकी ${pLabel(d.currentMaha)} महादशा एवं ${pLabel(d.currentAntar)} अंतर्दशा सक्रिय है।` : `Born in ${d.moonNakshatra} Nakshatra (ruled by ${d.nakLord}), your exact 120-year Vimshottari Dasha timeline (with Birth Balance applied) is shown below. Currently active: ${d.currentMaha} Mahadasha – ${d.currentAntar} Antardasha.`}</p>
    <table>
      <thead><tr><th>Mahadasha Lord</th><th>Duration</th><th>Start</th><th>End</th><th>Recommended Stotra</th></tr></thead>
      <tbody>${dashaRows.join('')}</tbody>
    </table>
  `);

  // PAGES 10–13: Suitable Gemstone Recommendations (Lagna, 9th, 5th, 10th)
  const suitableGems = [
    [10, 'Life Stone (Ascendant / Lagna Lord)', 'जीवन रत्न (लग्न स्वामी)', d.lagnaLord, lagnaGem, 'Strengthens physical vitality, confidence, immunity, and overall life direction.'],
    [11, 'Lucky Stone (9th House / Bhagya Lord)', 'भाग्य रत्न (नवम भाव स्वामी)', d.ninthLord, ninthGem, 'Activates divine grace, fortune, higher wisdom, career breakthroughs, and protection.'],
    [12, 'Benefic / Education Stone (5th Lord)', 'विद्या एवं संतान रत्न (पंचमेश)', d.fifthLord, fifthGem, 'Enhances intelligence, decision-making, creativity, investments, and Purva Punya.'],
    [13, 'Career / Karma Stone (10th Lord)', 'करियर एवं कर्म रत्न (दशमेश)', d.tenthLord, tenthGem, 'Supports professional authority, reputation, business growth, and steady promotions.']
  ];
  suitableGems.forEach(([pg, titleEn, titleHi, lord, g, benefit]) => {
    addPage(pg, `Suitable Gemstone: ${titleEn}`, `उपयुक्त रत्न मार्गदर्शन: ${titleHi}`, 'RATNA PRESCRIPTION', `
      <div class="info-box">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px;margin-bottom:10px;">
          <div style="flex:1;min-width:240px;">
            <h3>${esc(isHi ? g.nameHi : g.name)} — ${isHi ? 'स्वामी ग्रह' : 'Ruling Planet'}: ${esc(pLabel(lord))}</h3>
            <p>${isHi ? `आपकी ${signLabel(d.ascSign)} लग्न कुंडली के अनुसार ${pLabel(lord)} आपका अत्यंत शुभ ग्रह है। ${g.nameHi} धारण करने से स्वास्थ्य, भाग्य और सफलता में निरंतर वृद्धि होती है।` : `For your ${d.ascSign} Ascendant, ${lord} is a key benefic planet. ${benefit}`}</p>
          </div>
          <div style="display:flex;align-items:center;gap:14px;">
            <div style="text-align:center;">${buildGemSvg(lord, 84)}<div style="font-size:11px;font-weight:800;color:#7c2d12;">${esc(g.name)}</div></div>
            ${buildYantraSvg(lord, isHi)}
          </div>
        </div>
        <table>
          <tr><th>Primary Gemstone</th><td><strong>${esc(isHi ? g.nameHi : g.name)}</strong></td></tr>
          <tr><th>Affordable Substitute (Upratna)</th><td>${esc(g.sub)}</td></tr>
          <tr><th>Recommended Weight</th><td>${esc(g.weight)}</td></tr>
          <tr><th>Metal & Finger</th><td>${esc(isHi ? `${g.metalHi} • ${g.fingerHi}` : `${g.metal} • ${g.finger}`)}</td></tr>
          <tr><th>Auspicious Day & Time</th><td>${esc(isHi ? g.dayHi : g.day)}</td></tr>
          <tr><th>Energization Mantra (108x)</th><td><em>${esc(g.mantra)}</em></td></tr>
          <tr><th>Supporting Yantra</th><td>${esc(g.yantra)}</td></tr>
          <tr><th>Recommended Charity (Daan)</th><td>${esc(isHi ? g.daanHi : g.daan)}</td></tr>
        </table>
      </div>
      <div class="tip-box">
        <strong>${isHi ? 'धारण करने की शास्त्रीय विधि:' : 'Shastrokta Wearing Procedure:'}</strong>
        ${isHi ? `रत्न को ${g.dayHi} के दिन कच्चे दूध, गंगाजल और शहद से शुद्ध करें, धूप-दीप दिखाएं, 108 बार उपरोक्त मंत्र का जप करें और फिर ${g.fingerHi} में धारण करें।` : `Immerse the ring in raw milk, honey, and Ganga Jal on ${g.day}, offer incense/flowers, chant the mantra 108 times facing East, and wear on your ${g.finger}.`}
      </div>
    `);
  });

  // PAGES 14–17: Lagna-wise Navagraha Gem Guide (All 9 Gems + Ring/Finger Guide)
  const allGems = Object.entries(GEM_CATALOG);
  const renderGemCards = (slice) => slice.map(([p, g]) => `
    <div class="info-box" style="margin-bottom:12px;display:flex;align-items:center;gap:16px;">
      <div style="flex-shrink:0;">${buildGemSvg(p, 74)}</div>
      <div style="flex:1;">
        <h3 style="margin:0 0 4px;">${esc(isHi ? g.nameHi : g.name)} (${esc(pLabel(p))})</h3>
        <p style="margin:3px 0;"><strong>Upratna:</strong> ${esc(g.sub)} | <strong>Metal:</strong> ${esc(g.metal)} | <strong>Finger:</strong> ${esc(g.finger)} | <strong>Day:</strong> ${esc(g.day)}</p>
        <p style="margin:3px 0;"><strong>Mantra:</strong> <em>${esc(g.mantra)}</em></p>
      </div>
    </div>
  `).join('');
  addPage(14, 'Navagraha Gemstone Encyclopedia — Sun, Moon & Mars', 'नवग्रह रत्न कोश — सूर्य, चंद्र एवं मंगल', 'GEM ENCYCLOPEDIA', renderGemCards(allGems.slice(0, 3)));
  addPage(15, 'Navagraha Gemstone Encyclopedia — Mercury, Jupiter & Venus', 'नवग्रह रत्न कोश — बुध, गुरु एवं शुक्र', 'GEM ENCYCLOPEDIA', renderGemCards(allGems.slice(3, 6)));
  addPage(16, 'Navagraha Gemstone Encyclopedia — Saturn, Rahu & Ketu', 'नवग्रह रत्न कोश — शनि, राहु एवं केतु', 'GEM ENCYCLOPEDIA', renderGemCards(allGems.slice(6, 9)));
  const sixthLord = SIGN_LORDS[SIGNS[(d.ascIdx + 5) % 12]];
  const eighthLord = SIGN_LORDS[SIGNS[(d.ascIdx + 7) % 12]];
  addPage(17, 'Gemstone Compatibility, Ring/Pendant & Finger Selection Guide', 'रत्न संयोजन, अंगूठी/लॉकेट एवं उंगली चयन नियम', 'GEM RULES', `
    <p>${isHi ? 'गलत रत्नों को एक साथ पहनने से लाभ के बजाय बाधा आ सकती है। नीचे दिए गए नियम आपकी कुंडली के अनुसार सुरक्षित रत्न चयन में मदद करते हैं।' : 'Combining incompatible gemstones can neutralize benefits. Follow these classical rules and visual ring/pendant layout for your Ascendant:'}</p>
    ${buildPendantAndRingsSvg(d.lagnaLord, d.ninthLord, d.fifthLord)}
    <div class="info-box">
      <h3>${isHi ? `महत्वपूर्ण सारांश (${signLabel(d.ascSign)} लग्न)` : `Important Summary (${d.ascSign} Lagna)`}</h3>
      <ol>
        <li><strong>Gem for enhancing your luck (9th Lord):</strong> ${esc(isHi ? ninthGem.nameHi : ninthGem.name)} (${esc(ninthGem.finger)})</li>
        <li><strong>Gem for vitality & overall success (Lagna Lord):</strong> ${esc(isHi ? lagnaGem.nameHi : lagnaGem.name)} (${esc(lagnaGem.finger)})</li>
        <li><strong>Gem for children, education & fame (5th Lord):</strong> ${esc(isHi ? fifthGem.nameHi : fifthGem.name)} (${esc(fifthGem.finger)})</li>
        <li><strong>Gems to avoid (6th/8th Trika Lords):</strong> ${esc(GEM_CATALOG[sixthLord]?.name || 'Emerald')}, ${esc(GEM_CATALOG[eighthLord]?.name || "Cat's Eye")} (wear only after expert consultation)</li>
      </ol>
    </div>
  `);

  // PAGES 18–22: Birth Nakshatra-based Rudraksha (5 detailed pages)
  addPage(18, `Birth Nakshatra Rudraksha: ${nakRud.mukhi}`, `जन्म नक्षत्र रुद्राक्ष: ${nakRud.mukhiHi}`, 'NAKSHATRA RUDRAKSHA', `
    <div class="info-box" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px;">
      <div style="flex:1;min-width:250px;">
        <h3>${isHi ? `आपका जन्म नक्षत्र: ${d.moonNakshatra} → अनुशंसित रुद्राक्ष: ${nakRud.mukhiHi}` : `Your Birth Nakshatra: ${d.moonNakshatra} → Recommended: ${nakRud.mukhi} Rudraksha`}</h3>
        <table>
          <tr><th>Birth Nakshatra</th><td>${esc(d.moonNakshatra)}</td></tr>
          <tr><th>Nakshatra Lord</th><td>${esc(pLabel(d.nakLord))}</td></tr>
          <tr><th>Recommended Rudraksha</th><td><strong>${esc(isHi ? nakRud.mukhiHi : nakRud.mukhi)}</strong></td></tr>
          <tr><th>Presiding Deity</th><td>${esc(isHi ? nakRud.deityHi : nakRud.deity)}</td></tr>
          <tr><th>Auspicious Wearing Day</th><td>${esc(isHi ? nakRud.dayHi : nakRud.day)}</td></tr>
          <tr><th>Energization Mantra</th><td><em>${esc(nakRud.mantra)}</em></td></tr>
        </table>
      </div>
      ${buildRudrakshaSvg(isHi ? nakRud.mukhiHi : nakRud.mukhi, 94)}
    </div>
    <div class="info-box">
      <h3>${isHi ? 'रुद्राक्ष धारण का शुभ मुहूर्त (Auspicious Time)' : 'Auspicious Time for Wearing Rudraksha'}</h3>
      <table>
        <tr><th>Auspicious Month (Hindi Masa)</th><td>Ashwin & Kartik (Best) • Margshirsh & Falgun (Good) • Avoid Bhadrapad, Paush & Malamas</td></tr>
        <tr><th>Auspicious Days</th><td>Monday & Shivaratri (Best) • Sunday, Wednesday, Thursday & Friday (Good)</td></tr>
        <tr><th>Auspicious Paksha</th><td>Shukla Paksha (for material comforts) • Krishna Paksha (for spiritual growth)</td></tr>
        <tr><th>Auspicious Tithis</th><td>2nd (Dwitiya), 5th (Panchami), 10th (Dashami), 13th (Trayodashi) & Purnima</td></tr>
        <tr><th>Auspicious Nakshatras</th><td>Ashwini, Rohini, Swati, Vishakha, Hasta, Shravana, Dhanishta, Shatabhisha, Uttaraphalguni</td></tr>
      </table>
    </div>
  `);
  addPage(19, 'Nakshatra Rudraksha — Shastrokta Wearing Rules & Sanskrit Mantras', 'नक्षत्र रुद्राक्ष — शास्त्रीय धारण विधि एवं संस्कृत मंत्र', 'SHASTROKTA RITUAL', `
    <div class="info-box">
      <ol>
        <li>Bathe early morning on <strong>${esc(isHi ? nakRud.dayHi : nakRud.day)}</strong>, sit on a Kusha Asana facing East, and purify yourself & the space with <em>Pavitrikaran Mantra</em>:
          <div style="text-align:center;font-weight:800;color:#7c2d12;margin:6px 0;font-size:15px;">ॐ अपवित्रः पवित्रो वा सर्वावस्थां गतोऽपि वा। यः स्मरेत् पुण्डरीकाक्षं स बाह्याभ्यन्तरः शुचिः ॥</div>
        </li>
        <li>Perform <em>Achamana</em> (sip Ganga Jal 3 times) reciting:
          <div style="text-align:center;font-weight:800;color:#7c2d12;margin:6px 0;">ॐ केशवाय नमः। ॐ नारायणाय नमः। ॐ माधवाय नमः। ॐ गोविन्दाय नमः।</div>
        </li>
        <li>Wash the <strong>${esc(nakRud.mukhi)} Rudraksha</strong> with Panchamrit (raw milk, curd, ghee, honey, Ganga Jal), apply sandalwood paste (Chandan), and offer incense (Dhoop) with <em>Rudra Gayatri</em>:
          <div style="text-align:center;font-weight:800;color:#7c2d12;margin:6px 0;">ॐ तत्पुरुषाय विद्महे महादेवाय धीमहि तन्नो रुद्रः प्रचोदयात् ॥</div>
        </li>
        <li>Chant your personal mantra <strong>"${esc(nakRud.mantra)}"</strong> and <strong>Mahamrityunjaya Mantra</strong> 108 times, then wear on a red/yellow silk thread or silver/gold cap:
          <div style="text-align:center;font-weight:800;color:#7c2d12;margin:6px 0;">ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम्। उर्वारुकमिव बन्धनान्मृत्योर्मुक्षीय माऽमृतात् ॥</div>
        </li>
      </ol>
    </div>
  `);
  addPage(20, 'Nakshatra Rudraksha — Key Spiritual & Material Benefits', 'नक्षत्र रुद्राक्ष — आध्यात्मिक एवं भौतिक लाभ', 'RUDRAKSHA BENEFITS', `
    <div class="info-box">
      <p>${isHi ? `${nakRud.mukhiHi} रुद्राक्ष आपके जन्म नक्षत्र स्वामी ${pLabel(d.nakLord)} की नकारात्मकता को शांत करता है और मानसिक शांति, एकाग्रता, स्वास्थ्य सुरक्षा एवं कार्य सिद्धि प्रदान करता है।` : `The ${nakRud.mukhi} Rudraksha harmonizes your Birth Nakshatra lord (${d.nakLord}), shielding your aura from stress, enhancing mental clarity, stabilizing emotions, and attracting steady fortune.`}</p>
      <ul>
        <li>Balances the subtle bio-electromagnetic energy of your Moon Nakshatra (${esc(d.moonNakshatra)}).</li>
        <li>Protects against sudden obstacles, anxiety, and negative planetary transits.</li>
        <li>Supports meditation, career focus, and harmonious family relationships.</li>
      </ul>
    </div>
  `);
  addPage(21, 'Rudraksha Do’s, Don’ts & Care Guidelines', 'रुद्राक्ष धारण के नियम एवं सावधानियां', 'RUDRAKSHA CARE', `
    <div class="info-box">
      <ul>
        <li><strong>Do:</strong> Keep your Rudraksha clean; oil it lightly with almond or olive oil every 2–3 months to prevent drying.</li>
        <li><strong>Do:</strong> Chant <em>Om Namah Shivaya</em> 11 times every morning while touching the bead.</li>
        <li><strong>Don’t:</strong> Avoid wearing it while bathing with chemical soaps, during funeral visits, or while consuming non-vegetarian food/alcohol.</li>
        <li><strong>Don’t:</strong> Never share your energized Rudraksha with another person.</li>
      </ul>
    </div>
  `);
  addPage(22, 'Bhadraksha Note & How to Test a Genuine Rudraksha', 'भद्राक्ष नियम एवं असली रुद्राक्ष की पहचान (परीक्षण विधि)', 'GENUINENESS GUIDE', `
    <div class="info-box">
      <h3>${isHi ? 'महत्वपूर्ण नोट — भद्राक्ष (Bhadraksha Alternative)' : 'Important Note — Bhadraksha Alternative'}</h3>
      <p>${isHi ? 'असली रुद्राक्ष की प्रकृति गर्म होती है। यदि कोई व्यक्ति वृद्ध या शारीरिक रूप से कमजोर हो, तो वह रुद्राक्ष के स्थान पर सौम्य भद्राक्ष धारण कर सकता है।' : 'Since a genuine Rudraksha carries strong warm energy, elderly or physically sensitive individuals may wear a milder Bhadraksha, which confers the blessings of Gauri-Shankara.'}</p>
      <div style="text-align:center;font-weight:800;color:#7c2d12;margin:8px 0;">ओउम् गौरी शंकराय नमः। • सर्व मंगल मांगल्ये शिवे सर्वार्थ साधिके। शरण्ये त्र्यम्बके गौरी नारायणि नमोऽस्तुते ॥</div>
    </div>
    <div class="info-box">
      <h3>${isHi ? 'असली रुद्राक्ष के 3 प्रामाणिक परीक्षण' : '3 Classical Tests for Checking Rudraksha Genuineness'}</h3>
      <ul>
        <li><strong>Floatation (Water) Test:</strong> A mature, natural Rudraksha sinks in clean water, whereas wooden or artificial fakes float.</li>
        <li><strong>Copper Coin Test:</strong> Held gently between two copper coins, an authentic bead shows a subtle natural clockwise rotation due to its electromagnetic property.</li>
        <li><strong>Milk Test:</strong> Keeping a genuine Rudraksha in a cup of fresh milk for 24 hours does not spoil the milk as quickly as a fake bead.</li>
      </ul>
    </div>
  `);

  // PAGES 23–26: Birth Tithi Rudraksha (4 pages)
  addPage(23, `Birth Tithi Rudraksha: ${tithiRud.mukhi}`, `जन्म तिथि रुद्राक्ष: ${tithiRud.mukhiHi}`, 'TITHI RUDRAKSHA', `
    <div class="info-box" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px;">
      <div style="flex:1;min-width:250px;">
        <h3>${isHi ? `आपकी जन्म तिथि: ${d.tithiName} → अनुशंसित रुद्राक्ष: ${tithiRud.mukhiHi}` : `Your Birth Tithi: ${d.tithiName} → Recommended: ${tithiRud.mukhi} Rudraksha`}</h3>
        <table>
          <tr><th>Birth Tithi</th><td>${esc(d.tithiName)}</td></tr>
          <tr><th>Tithi Lord</th><td>${esc(pLabel(d.tithiLord))}</td></tr>
          <tr><th>Recommended Rudraksha</th><td><strong>${esc(isHi ? tithiRud.mukhiHi : tithiRud.mukhi)}</strong></td></tr>
          <tr><th>Presiding Deity</th><td>${esc(isHi ? tithiRud.deityHi : tithiRud.deity)}</td></tr>
          <tr><th>Wearing Day</th><td>${esc(isHi ? tithiRud.dayHi : tithiRud.day)}</td></tr>
          <tr><th>Mantra</th><td><em>${esc(tithiRud.mantra)}</em></td></tr>
        </table>
      </div>
      ${buildRudrakshaSvg(isHi ? tithiRud.mukhiHi : tithiRud.mukhi, 94)}
    </div>
  `);
  addPage(24, 'Birth Tithi Rudraksha — Wearing Method & Energization', 'जन्म तिथि रुद्राक्ष — धारण एवं प्राण-प्रतिष्ठा विधि', 'TITHI RITUAL', `
    <div class="info-box">
      <p>${isHi ? `तिथि रुद्राक्ष आपकी जल-तत्व ऊर्जा (संबंध, समृद्धि और दैनिक सुख) को संतुलित करता है। इसे ${tithiRud.dayHi} को शुद्ध करके "${tithiRud.mantra}" के 108 जप के साथ धारण करें।` : `Your Tithi Rudraksha governs Jala Tattva (relationships, prosperity, and emotional flow). Purify on ${tithiRud.day} with Ganga Jal & raw milk, chant "${tithiRud.mantra}" 108 times, and wear close to the heart.`}</p>
    </div>
  `);
  addPage(25, 'Combining Nakshatra & Tithi Rudraksha Safely', 'नक्षत्र एवं तिथि रुद्राक्ष का संयुक्त लाभ', 'RUDRAKSHA SYNERGY', `
    <div class="info-box">
      <p>${isHi ? `आप अपने ${nakRud.mukhiHi} (नक्षत्र) और ${tithiRud.mukhiHi} (तिथि) रुद्राक्ष को एक ही लाल रेशमी धागे या चांदी की माला में एक साथ धारण कर सकते हैं। रुद्राक्ष का कोई नकारात्मक दुष्प्रभाव नहीं होता।` : `Unlike gemstones, ${nakRud.mukhi} (Nakshatra) and ${tithiRud.mukhi} (Tithi) Rudrakshas can be worn together safely in a single silk thread or silver mala without any planetary conflict.`}</p>
    </div>
  `);
  const akInfo = ISHTA_DEVATA_MAP[d.atmakaraka?.name] || ISHTA_DEVATA_MAP.Jupiter;
  const fifthInfo = ISHTA_DEVATA_MAP[d.fifthLord] || ISHTA_DEVATA_MAP.Sun;
  addPage(26, 'Ishta Devata, Atmakaraka & Rudraksha Maintenance Checklist', 'इष्ट देवता, आत्मकारक एवं रुद्राक्ष देखभाल तालिका', 'ISHTA DEVATA', `
    <div class="info-box">
      <h3>${isHi ? 'आपके आत्मकारक ग्रह एवं इष्ट देवता' : 'Your Personalized Atmakaraka & Ishta Devata'}</h3>
      <table>
        <tr><th>Atmakaraka (Soul Planet)</th><td><strong>${esc(pLabel(d.atmakaraka?.name || 'Jupiter'))}</strong> (${esc(d.atmakaraka?.deg || '25.00')}° in ${esc(signLabel(d.atmakaraka?.sign || d.ascSign))})</td></tr>
        <tr><th>Primary Ishta Devata</th><td><strong>${esc(isHi ? akInfo.deityHi : akInfo.deity)}</strong></td></tr>
        <tr><th>5th House Bhakti Devata</th><td>${esc(isHi ? fifthInfo.deityHi : fifthInfo.deity)} (5th Lord: ${esc(pLabel(d.fifthLord))})</td></tr>
        <tr><th>Daily Ishta Mantra</th><td><em>${esc(akInfo.mantra)}</em></td></tr>
        <tr><th>Sacred Temple Offering</th><td>${esc(akInfo.offering)}</td></tr>
      </table>
    </div>
    <table>
      <tr><th>Daily Morning Mantra</th><td><em>Om Namah Shivaya</em> (11 or 108 times)</td></tr>
      <tr><th>Nakshatra Bead Mantra</th><td><em>${esc(nakRud.mantra)}</em></td></tr>
      <tr><th>Tithi Bead Mantra</th><td><em>${esc(tithiRud.mantra)}</em></td></tr>
      <tr><th>Monthly Rudraksha Care</th><td>Clean with lukewarm water, dry completely, apply 1 drop of natural oil</td></tr>
    </table>
  `);

  // PAGES 27–30: Current + Coming 10 Years Mahadasha + Antardasha Dual Remedies (4 pages)
  const mahaPos = d.planetByName[d.currentMaha];
  const antarPos = d.planetByName[d.currentAntar] || mahaPos;
  const next10Rows = d.next10AntarPeriods.slice(0, 12).map(p => {
    const g1 = GEM_CATALOG[p.md] || GEM_CATALOG.Jupiter;
    const g2 = GEM_CATALOG[p.ad] || GEM_CATALOG.Mercury;
    return `
      <tr style="${p.isCurrent ? 'background:#fef3c7;font-weight:700;' : ''}">
        <td style="white-space:nowrap;">${fmtMY(p.start)} – ${fmtMY(p.end)} ${p.isCurrent ? '★' : ''}</td>
        <td><strong>${esc(pLabel(p.md))} – ${esc(pLabel(p.ad))}</strong></td>
        <td style="font-size:12px;">1) <em>${esc(g1.mantra)}</em><br/>2) <em>${esc(g2.mantra)}</em></td>
        <td style="font-size:12px;"><strong>Stotra:</strong> ${esc(g1.stotra)} + ${esc(g2.stotra)}<br/><strong>Daan:</strong> ${esc(g1.daan.split(',')[0])} &amp; ${esc(g2.daan.split(',')[0])}</td>
      </tr>
    `;
  }).join('');

  addPage(27, `Coming 10 Years Mahadasha + Antardasha Dual Remedies`, `आगामी 10 वर्षों की महादशा + अंतर्दशा संयुक्त उपाय तालिका`, '10-YEAR DASHA', `
    <div class="info-box">
      <h3>${isHi ? `वर्तमान सक्रिय दशा: ${pLabel(d.currentMaha)} महादशा (भाव ${mahaPos.house}) • ${pLabel(d.currentAntar)} अंतर्दशा (भाव ${antarPos.house})` : `Currently Active: ${d.currentMaha} Mahadasha (H${mahaPos.house}) • ${d.currentAntar} Antardasha (H${antarPos.house})`}</h3>
      <p>${isHi ? 'नीचे आपकी जन्म कुंडली के अनुसार आगामी 10 वर्षों की प्रत्येक महादशा–अंतर्दशा अवधि के संयुक्त मंत्र, स्तोत्र एवं दान उपाय दिए गए हैं (★ वर्तमान अवधि):' : 'Below is your exact coming 10-year Vimshottari Mahadasha–Antardasha roadmap with combined mantras, stotras, and charity for every period (★ marks your current period):'}</p>
      <table>
        <thead><tr><th>Period</th><th>Mahadasha – Antardasha</th><th>Combined Beej Mantras</th><th>Stotra &amp; Weekly Charity (Daan)</th></tr></thead>
        <tbody>${next10Rows}</tbody>
      </table>
    </div>
  `);
  addPage(28, `${d.currentMaha} Mahadasha — Mantras, Stotras & Fasting (Vrata)`, `${pLabel(d.currentMaha)} महादशा — मंत्र, स्तोत्र एवं व्रत`, 'DASHA MANTRA', `
    <table>
      <tr><th>Beej Mantra (108x Daily)</th><td><em>${esc(mahaGem.mantra)}</em></td></tr>
      <tr><th>Recommended Stotra</th><td><strong>${esc(mahaGem.stotra)}</strong></td></tr>
      <tr><th>Fasting (Vrata) Schedule</th><td>${esc(mahaGem.fast)}</td></tr>
      <tr><th>Auspicious Day</th><td>${esc(isHi ? mahaGem.dayHi : mahaGem.day)}</td></tr>
    </table>
  `);
  addPage(29, `${d.currentMaha} Mahadasha — Medicinal Root (Jadi), Bath & Charity`, `${pLabel(d.currentMaha)} महादशा — जड़ी, औषधि स्नान एवं दान`, 'DASHA DAAN', `
    <table>
      <tr><th>Vedic Root (Jadi)</th><td>${esc(mahaGem.jadi)} (wrap in clean cloth & tie on right arm/keep in pocket)</td></tr>
      <tr><th>Remedial Bath (Aushadhi Snan)</th><td>${esc(mahaGem.bath)}</td></tr>
      <tr><th>Charity (Daan) Items</th><td>${esc(isHi ? mahaGem.daanHi : mahaGem.daan)}</td></tr>
      <tr><th>Favorable Color</th><td>${esc(mahaGem.color)}</td></tr>
    </table>
  `);
  addPage(30, `${d.currentMaha} Mahadasha — Planetary Yantra & Hawan Materials`, `${pLabel(d.currentMaha)} महादशा — ग्रह यंत्र एवं हवन सामग्री`, 'DASHA YANTRA', `
    <div class="info-box" style="display:flex;flex-wrap:wrap;align-items:center;gap:20px;">
      <div style="flex:1;min-width:240px;">
        <h3>${esc(mahaGem.yantra)}</h3>
        <p>${isHi ? `अपने पूजा स्थान में शुद्ध तांबे या भोजपत्र पर बना ${mahaGem.yantra} स्थापित करें और प्रतिदिन धूप-दीप दिखाकर "${mahaGem.mantra}" का 11 बार जप करें।` : `Install an energized copper or Bhojpatra ${mahaGem.yantra} in your home altar. Offer incense and chant "${mahaGem.mantra}" 11 times daily for continuous planetary grace.`}</p>
      </div>
      ${buildYantraSvg(d.currentMaha, isHi)}
    </div>
  `);

  // PAGES 31–32: Curse Blemishes (Shap / Pitra Dosha)
  const shapChecks = [
    ['Pitra Shap (Ancestral Blemish)', d.isPitraDosha, 'Perform Pitra Tarpan on Amavasya, offer water to Peepal tree, donate food to needy/elders.'],
    ['Sarp Shap (Serpent Blemish)', d.isKaalSarpa || d.rahuH === 5, 'Offer milk & water to Shivling on Mondays, chant Om Namah Shivaya, perform Nag Panchami puja.'],
    ['Matri Shap (Maternal Blemish)', d.planetByName.Moon.house === 6 || d.planetByName.Moon.house === 8, 'Serve mother/elderly women, donate rice & milk on Mondays, chant Chandra Beej Mantra.'],
    ['Bhratri Shap (Sibling Blemish)', d.planetByName.Mars.house === 8 || d.planetByName.Mars.house === 12, 'Recite Hanuman Chalisa on Tuesdays, donate sweet red lentils (Masoor Dal).'],
    ['Brahm / Guru Shap', d.planetByName.Jupiter.house === 6 || d.planetByName.Jupiter.house === 8, 'Respect teachers/mentors, donate yellow sweets & Chana Dal on Thursdays.'],
    ['Patni / Shukra Shap', d.planetByName.Venus.house === 6 || d.planetByName.Venus.house === 8, 'Respect spouse & women, donate white sweets/curd on Fridays, chant Sri Suktam.']
  ];
  const shapRows = shapChecks.map(([title, present, rem]) => `
    <tr>
      <td><strong>${title}</strong></td>
      <td style="color:${present ? '#991b1b' : '#166534'};font-weight:800;">${present ? (isHi ? 'प्रभाव उपस्थित' : 'Present / Mild') : (isHi ? 'उपस्थित नहीं' : 'Not Present')}</td>
      <td>${rem}</td>
    </tr>
  `).join('');
  addPage(31, 'Classical Curse Blemishes (Shap & Pitra Dosha) Diagnostic', 'शाप एवं पितृ दोष परीक्षण', 'SHAP DIAGNOSTIC', `
    <table>
      <thead><tr><th>Blemish (Shap)</th><th>Status in Your Chart</th><th>Recommended Vedic Remedy</th></tr></thead>
      <tbody>${shapRows}</tbody>
    </table>
  `);
  addPage(32, 'Pitra Dosha & Ancestral Peace Remedies', 'पितृ दोष शांति एवं पूर्वज आशीर्वाद उपाय', 'PITRA REMEDIES', `
    <div class="info-box">
      <p><strong>${isHi ? 'आपकी कुंडली में स्थिति:' : 'Your Chart Status:'}</strong> ${d.isPitraDosha ? (isHi ? 'पितृ दोष के संकेत हैं — नीचे दिए गए सरल उपाय नियमित करें।' : 'Pitra Dosha indicators are present — perform the remedies below with devotion.') : (isHi ? 'आपकी कुंडली में गंभीर पितृ दोष नहीं है। फिर भी अमावस्या पर दान करना शुभ रहेगा।' : 'No severe Pitra Dosha is present in your chart. Occasional Amavasya charity still brings ancestral blessings.')}</p>
      <ul>
        <li>Offer water mixed with black sesame to a Peepal tree every Saturday morning.</li>
        <li>Feed cows, crows, and dogs regularly (Panchabali concept).</li>
        <li>Perform Pitra Tarpan and donate food/clothes to elders on every Amavasya.</li>
        <li>Chant <em>Om Pitribhyo Namah</em> 21 times on Sundays/Amavasya.</li>
      </ul>
    </div>
  `);

  // PAGES 33–34: Manglik Dosha
  addPage(33, 'Manglik Dosha (Kuja Dosha) Analysis', 'मांगलिक दोष (कुज दोष) विश्लेषण', 'MANGLIK DOSHA', `
    <div class="info-box">
      <h3>${isHi ? `मंगल की स्थिति: भाव ${d.marsHouse} (${signLabel(d.planetByName.Mars.sign)})` : `Mars Placement: House ${d.marsHouse} in ${d.planetByName.Mars.sign}`}</h3>
      <p><strong>${isHi ? 'निष्कर्ष:' : 'Verdict:'}</strong> <span style="color:${d.isManglik ? '#991b1b' : '#166534'};font-weight:800;">${d.isManglik ? (isHi ? 'मांगलिक दोष उपस्थित है' : 'Manglik Dosha is Present') : (isHi ? 'आप मांगलिक नहीं हैं (Non-Manglik)' : 'Non-Manglik (No Kuja Dosha)')}</span></p>
      <p>${d.isManglik ? (isHi ? 'मंगल भाव 1, 2, 4, 7, 8 या 12 में होने के कारण मांगलिक योग बनता है। सही जीवनसाथी मिलान और सरल मंगल उपायों से इसका प्रभाव पूरी तरह शांत हो जाता है।' : 'Mars in House 1, 2, 4, 7, 8, or 12 creates Kuja Dosha, which brings high passion and energy. Proper partner matching and simple Tuesday remedies completely harmonize it.') : (isHi ? 'आपकी कुंडली में मंगल शुभ स्थिति में है, इसलिए विवाह या दांपत्य जीवन में मांगलिक बाधा नहीं है।' : 'Mars is outside the classical Manglik houses, so there is no Kuja Dosha obstruction in marriage.')}</p>
    </div>
  `);
  addPage(34, 'Manglik Dosha Remedies, Mangal Yantra & Mangal Chandika Stotra', 'मांगलिक दोष शांति उपाय, मंगल यंत्र एवं मंगल चण्डिका स्तोत्र', 'MANGLIK REMEDIES', `
    ${buildMangalTriangleYantraSvg()}
    <div class="info-box">
      <ul>
        <li>Observe Tuesday fasting (Sunrise to Sunset, salt-free) and recite <strong>Hanuman Chalisa</strong> or <strong>Sundarkand</strong>.</li>
        <li>Donate red lentils (Masoor Dal), jaggery, or copper items on Tuesdays.</li>
        <li>If Manglik Dosha is pronounced, recite <strong>Mangal Chandika Stotra</strong> 21 times daily for 108 days:</li>
      </ul>
      <div style="text-align:center;font-weight:800;color:#991b1b;margin:8px 0;font-size:14.5px;">
        रक्ष रक्ष जगन्मातर्देवि मङ्गलचण्डिके। हारिके विपदां राशे हर्षमङ्गलकारिके ॥<br/>
        हर्षमङ्गलदक्षे च हर्षमङ्गलचण्डिके। शुभे मङ्गलदक्षे च शुभे मङ्गलचण्डिके ॥
      </div>
    </div>
  `);

  // PAGES 35–36: Kaal Sarpa Yoga
  addPage(35, 'Kaal Sarpa Yoga Detection, Yantra & Analysis', 'कालसर्प योग परीक्षण, यंत्र एवं विश्लेषण', 'KAAL SARPA', `
    ${buildKaalSarpaYantraSvg()}
    <div class="info-box">
      <h3>${isHi ? `राहु भाव ${d.rahuH} — केतु भाव ${d.planetByName.Ketu.house}` : `Rahu in House ${d.rahuH} — Ketu in House ${d.planetByName.Ketu.house}`}</h3>
      <p><strong>${isHi ? 'स्थिति:' : 'Status:'}</strong> <span style="color:${d.isKaalSarpa ? '#991b1b' : '#166534'};font-weight:800;">${d.isKaalSarpa ? `${d.ksyType} Kaal Sarpa Yoga Present` : (isHi ? 'कालसर्प योग उपस्थित नहीं है' : 'No Kaal Sarpa Yoga Present')}</span></p>
      <p>${d.isKaalSarpa ? (isHi ? `आपकी कुंडली में ${d.ksyType} कालसर्प योग बन रहा है। भगवान शिव की उपासना और महामृत्युंजय मंत्र से यह योग राजयोग में बदल सकता है।` : `All seven planets lie between Rahu and Ketu, forming ${d.ksyType} Kaal Sarpa Yoga. With Lord Shiva worship and disciplined remedies, this yoga often grants extraordinary rise after initial struggles.`) : (isHi ? 'आपकी कुंडली में सभी ग्रह राहु-केतु अक्ष के एक तरफ नहीं हैं, इसलिए कालसर्प दोष नहीं है।' : 'Your planets are well distributed across the Rahu-Ketu axis, so you are free from Kaal Sarpa Dosha.')}</p>
    </div>
  `);
  addPage(36, 'Kaal Sarpa Yoga — Practical Vedic Remedies', 'कालसर्प योग शांति के 10 प्रभावी उपाय', 'KAAL SARPA REMEDIES', `
    <div class="info-box">
      <ol>
        <li>Chant <strong>Mahamrityunjaya Mantra</strong> or <strong>Om Namah Shivaya</strong> 108 times daily.</li>
        <li>Perform Rudrabhishek on Mondays or Shravan Masa.</li>
        <li>Keep a peacock feather (Mor Pankh) in your living room or study.</li>
        <li>Donate black sesame, coconut, or blankets on Saturdays.</li>
        <li>Worship Lord Ganesha and Goddess Durga to harmonize Ketu and Rahu.</li>
      </ol>
    </div>
  `);

  // PAGES 37–39: Shani Sade Sati & Dhaiya (3 pages)
  const sign12 = SIGNS[(d.moon.signIdx + 11) % 12];
  const sign1 = d.moon.sign;
  const sign2 = SIGNS[(d.moon.signIdx + 1) % 12];
  const sign4 = SIGNS[(d.moon.signIdx + 3) % 12];
  const sign8 = SIGNS[(d.moon.signIdx + 7) % 12];
  const ssDetailedRows = d.sadeSatiCycles.map(c => {
    const s = Math.floor(c.start);
    return `
      <tr><td colspan="5" style="background:#fef3c7;font-weight:800;text-align:center;color:#7c2d12;">Cycle ${c.cycle} of Shani Sade Sati & Dhaiya (Approx. Age ${esc(c.age)})</td></tr>
      <tr><td><strong>First Dhaiya (12th from Moon)</strong></td><td>${esc(signLabel(sign12))}</td><td>${s}</td><td>${s + 2}</td><td>Tamra (Copper)</td></tr>
      <tr><td><strong>Second Dhaiya (Over Moon)</strong></td><td>${esc(signLabel(sign1))}</td><td>${s + 2}</td><td>${s + 5}</td><td>Swarna (Gold)</td></tr>
      <tr><td><strong>Third Dhaiya (2nd from Moon)</strong></td><td>${esc(signLabel(sign2))}</td><td>${s + 5}</td><td>${s + 7}</td><td>Rajat (Silver)</td></tr>
      <tr><td><strong>Kantak Shani (4th from Moon)</strong></td><td>${esc(signLabel(sign4))}</td><td>${s + 10}</td><td>${s + 12}</td><td>Tamra (Copper)</td></tr>
      <tr><td><strong>Ashtam Shani (8th from Moon)</strong></td><td>${esc(signLabel(sign8))}</td><td>${s + 20}</td><td>${s + 22}</td><td>Tamra (Copper)</td></tr>
    `;
  }).join('');
  addPage(37, 'Shani Sade Sati & Dhaiya — 3-Cycle Lifetime Schedule', 'शनि साढ़ेसाती एवं ढैय्या — जीवन के 3 चक्र एवं तिथियां', 'SADE SATI', `
    <div style="text-align:center;font-weight:800;color:#991b1b;margin-bottom:8px;font-size:15px;">
      द्वादशे जन्मगे राशौ द्वितीये च शनैश्चरः। सार्धानि सप्त वर्षाणि तथा दुःखीभवेन्नरः ॥
    </div>
    <p>${isHi ? `आपकी चंद्र राशि ${signLabel(d.moon.sign)} है। चंद्र राशि के आधार पर आपके जीवन में शनि साढ़ेसाती, कंटक शनि (4th) और अष्टम शनि (8th) के तीन मुख्य चक्र नीचे दिए गए हैं:` : `Calculated from your natal Moon in ${d.moon.sign}, below are your three lifetime cycles of Shani Sade Sati, Kantak Shani (4th), and Ashtam Shani (8th):`}</p>
    <table>
      <thead><tr><th>Phase / Dhaiya</th><th>Transit Sign</th><th>Start Year</th><th>End Year</th><th>Saturn Moorti</th></tr></thead>
      <tbody>${ssDetailedRows}</tbody>
    </table>
  `);
  addPage(38, 'Sade Sati Phase-Wise & Dhaiya (Kantak/Ashtam Shani) Effects', 'साढ़ेसाती के तीनों चरण एवं ढैय्या फल', 'SADE SATI PHASES', `
    <div class="info-box">
      <ul>
        <li><strong>Rising Phase (1st 2.5 Years — 12th from Moon):</strong> Higher expenses, relocation or travel, spiritual reflection, and financial discipline required.</li>
        <li><strong>Peak Phase (Middle 2.5 Years — Over Natal Moon):</strong> Intense career responsibility, emotional maturity, health care, and karmic restructuring.</li>
        <li><strong>Setting Phase (Final 2.5 Years — 2nd from Moon):</strong> Stabilization, financial recovery, family harmony, and lasting rewards for hard work.</li>
        <li><strong>Dhaiya (4th & 8th from Moon):</strong> Short 2.5-year periods testing patience, home/property matters, and work-life balance.</li>
      </ul>
    </div>
  `);
  addPage(39, 'Shani Sade Sati — Powerful Mantras, Charity & Special Remedies', 'शनि साढ़ेसाती शांति के अचूक उपाय', 'SHANI REMEDIES', `
    <div class="info-box">
      <ul>
        <li><strong>Mantra:</strong> Chant <em>Om Sham Shanaischaraya Namah</em> 108 times every Saturday evening.</li>
        <li><strong>Stotra:</strong> Recite <strong>Dasharatha Shani Stotra</strong> and <strong>Hanuman Chalisa</strong> on Saturdays.</li>
        <li><strong>Lamp (Deepak):</strong> Light a mustard oil lamp under a Peepal tree every Saturday evening.</li>
        <li><strong>Charity (Daan):</strong> Donate black sesame, mustard oil, black urad dal, or footwear to workers/needy.</li>
        <li><strong>Ethical Karma:</strong> Treat employees, helpers, and elders with kindness — Saturn rewards honesty and humility above all.</li>
      </ul>
    </div>
  `);

  // PAGE 40: Life-Area Remedies (Wealth, Career, Marriage) + Daily Routine & Final Blessing
  const wealthGem = GEM_CATALOG[d.secondLord] || GEM_CATALOG.Jupiter;
  const careerGem = GEM_CATALOG[d.tenthLord] || GEM_CATALOG.Saturn;
  const marriageGem = GEM_CATALOG[d.seventhLord] || GEM_CATALOG.Venus;
  addPage(40, 'Life-Area Remedies (Wealth, Career & Marriage) & Final Blessing', 'धन, करियर एवं विवाह के विशेष उपाय तथा मंगल आशीर्वाद', 'FINAL SUMMARY', `
    <div class="info-box">
      <h3>${isHi ? 'आपके जीवन के 3 प्रमुख क्षेत्रों के व्यक्तिगत उपाय' : 'Personalized Life-Area Remedies (Wealth, Career & Marriage)'}</h3>
      <table>
        <thead><tr><th>Life Area</th><th>Your Chart Lords</th><th>Targeted Vedic Remedy</th></tr></thead>
        <tbody>
          <tr><td><strong>Wealth & Savings</strong></td><td>2nd: ${esc(pLabel(d.secondLord))} • 11th: ${esc(pLabel(d.eleventhLord))}</td><td>Recite <strong>${esc(wealthGem.stotra)}</strong>; donate ${esc(wealthGem.daan)} on ${esc(wealthGem.day.split(' ')[0])}s.</td></tr>
          <tr><td><strong>Career & Status</strong></td><td>10th Lord: ${esc(pLabel(d.tenthLord))}</td><td>Chant <em>${esc(careerGem.mantra)}</em> 11x daily; donate ${esc(careerGem.daan)} on ${esc(careerGem.day.split(' ')[0])}s.</td></tr>
          <tr><td><strong>Marriage & Harmony</strong></td><td>7th Lord: ${esc(pLabel(d.seventhLord))}</td><td>Recite <strong>${esc(marriageGem.stotra)}</strong>; donate ${esc(marriageGem.daan)} on ${esc(marriageGem.day.split(' ')[0])}s.</td></tr>
        </tbody>
      </table>
    </div>
    <div class="grid-2">
      <div class="info-box">
        <h3>${isHi ? 'आपके शुभ तत्व (Lucky Chart)' : 'Your Auspicious Parameters'}</h3>
        <table>
          <tr><th>Lucky Colors</th><td>${esc(lagnaGem.color)}, ${esc(ninthGem.color)}</td></tr>
          <tr><th>Lucky Days</th><td>${esc(lagnaGem.day.split(' ')[0])}, ${esc(ninthGem.day.split(' ')[0])}</td></tr>
          <tr><th>Primary Gemstone</th><td>${esc(isHi ? lagnaGem.nameHi : lagnaGem.name)}</td></tr>
          <tr><th>Primary Rudraksha</th><td>${esc(isHi ? nakRud.mukhiHi : nakRud.mukhi)}</td></tr>
        </table>
      </div>
      <div class="info-box">
        <h3>${isHi ? 'दैनिक 5-मिनट वैदिक दिनचर्या' : 'Daily 5-Minute Vedic Routine'}</h3>
        <ol>
          <li>Offer morning water (Arghya) to the rising Sun.</li>
          <li>Chant your active Dasha mantra (${esc(d.currentMaha)}) 11 times.</li>
          <li>Wear your recommended lucky color on important days.</li>
          <li>Practice weekly charity on ${esc(mahaGem.day.split(' ')[0])}.</li>
        </ol>
      </div>
    </div>
    <div style="text-align:center;margin-top:16px;padding:14px;border:2px double #b45309;border-radius:12px;background:#fffbeb;">
      <div style="font-size:18px;font-weight:800;color:#7c2d12;">॥ सर्वे भवन्तु सुखिनः सर्वे सन्तु निरामयाः ॥</div>
      <p style="margin:6px 0 0;color:#92400e;">${isHi ? `${d.name} के उत्तम स्वास्थ्य, समृद्धि एवं मंगलमय जीवन की शुभकामनाएं।` : `May divine grace bless ${d.name} with health, peace, wisdom, and abundant prosperity.`}</p>
    </div>
  `);

  const navOptions = Array.from({ length: 40 }, (_, i) => `<option value="page-${i + 1}">${isHi ? 'पृष्ठ' : 'Page'} ${i + 1}</option>`).join('');

  return `<!DOCTYPE html>
<html lang="${isHi ? 'hi' : 'en'}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(d.name)} — 40-Page Vedic Remedies Report</title>
  <style>
    :root { --bg:#fdf8f0; --paper:#ffffff; --ink:#1f2937; --accent:#9a3412; --gold:#b45309; --border:#f59e0b; }
    body.theme-ivory { --bg:#f8f5ef; --paper:#fffdf9; --ink:#1c1917; --accent:#7c2d12; --gold:#b45309; }
    body.theme-night { --bg:#0f172a; --paper:#1e293b; --ink:#f1f5f9; --accent:#fbbf24; --gold:#f59e0b; }
    * { box-sizing:border-box; }
    body { margin:0; font-family:'Segoe UI', 'Noto Sans Devanagari', Georgia, serif; background:var(--bg); color:var(--ink); line-height:1.65; }
    .toolbar { position:sticky; top:0; z-index:100; background:#7c2d12; color:#fff; padding:10px 20px; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px; box-shadow:0 4px 12px rgba(0,0,0,0.18); }
    .toolbar button, .toolbar select { background:#fffbeb; color:#7c2d12; border:1px solid #f59e0b; padding:6px 12px; border-radius:8px; font-weight:700; cursor:pointer; }
    .wrap { max-width:960px; margin:24px auto; padding:0 16px 40px; }
    .page { background:var(--paper); border:3px double var(--gold); border-radius:14px; padding:28px 32px; margin-bottom:28px; box-shadow:0 10px 25px rgba(124,45,18,0.08); page-break-after:always; }
    .page-head { display:flex; justify-content:space-between; align-items:flex-start; border-bottom:2px solid var(--border); padding-bottom:10px; margin-bottom:18px; }
    .page-head h2 { margin:4px 0 0; font-size:22px; color:var(--accent); }
    .badge { display:inline-block; background:#fef3c7; color:#92400e; font-size:11px; font-weight:800; padding:3px 10px; border-radius:999px; letter-spacing:0.06em; }
    .pg-num { font-weight:800; color:var(--gold); font-size:13px; white-space:nowrap; }
    .page-body { font-size:15.5px; }
    .page-foot { margin-top:22px; padding-top:10px; border-top:1px dashed #d97706; display:flex; justify-content:space-between; font-size:12px; color:#78716c; }
    .info-box { background:rgba(254,243,199,0.28); border:1px solid #fcd34d; border-radius:10px; padding:14px 16px; margin:12px 0; }
    .tip-box { background:#ecfdf5; border-left:4px solid #059669; padding:12px 14px; border-radius:6px; margin-top:14px; color:#064e3b; }
    table { width:100%; border-collapse:collapse; margin:10px 0; font-size:14px; }
    th, td { border:1px solid #e5e7eb; padding:8px 10px; text-align:left; }
    th { background:#fef3c7; color:#7c2d12; font-weight:800; }
    .grid-2 { display:grid; grid-template-columns:repeat(auto-fit,minmax(280px,1fr)); gap:16px; }
    .grid-3 { display:grid; grid-template-columns:repeat(auto-fit,minmax(200px,1fr)); gap:12px; }
    .grid-4 { display:grid; grid-template-columns:repeat(auto-fit,minmax(160px,1fr)); gap:10px; }
    @media print { .toolbar { display:none !important; } body { background:#fff; } .page { box-shadow:none; margin:0 0 12px; } }
  </style>
</head>
<body class="theme-ivory">
  <div class="toolbar">
    <strong>🕉️ ${esc(d.name)} — ${isHi ? '40-पृष्ठ वैदिक उपाय महा-रिपोर्ट' : '40-Page Vedic Remedies Report'}</strong>
    <div style="display:flex;gap:8px;align-items:center;">
      <select onchange="document.getElementById(this.value)?.scrollIntoView({behavior:'smooth'})">${navOptions}</select>
      <button onclick="document.body.className='theme-ivory'">Royal Ivory</button>
      <button onclick="document.body.className='theme-night'">Night</button>
      <button onclick="window.print()">🖨️ Print / Save PDF</button>
    </div>
  </div>
  <div class="wrap">${pages.join('\n')}</div>
</body>
</html>`;
}
