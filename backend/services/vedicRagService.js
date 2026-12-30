/**
 * Hybrid Silent Local Vedic GraphRAG Service (₹0 Cost, < 10ms)
 * Combines:
 *   1. Local Vedic Knowledge Graph (Planets <-> Houses <-> Doshas <-> Life Areas <-> Remedies)
 *      for multi-hop cross-book retrieval (rule + remedy together).
 *   2. Silent Local Keyword RAG (English, Hindi & Hinglish cross-lingual expansion).
 * Returns clean reference passages WITHOUT exposing any book titles or page numbers.
 */
const fs = require('fs');
const path = require('path');

const INDEX_PATH = path.join(__dirname, '..', 'rag', 'vedic_knowledge_index.json');

const STOP_WORDS = new Set([
  'the', 'is', 'at', 'which', 'on', 'and', 'a', 'an', 'in', 'to', 'of', 'for', 'with',
  'my', 'me', 'i', 'you', 'your', 'will', 'can', 'what', 'when', 'how', 'why', 'where',
  'does', 'do', 'are', 'be', 'from', 'that', 'this', 'it', 'about', 'please', 'tell',
  'meri', 'mera', 'mere', 'kya', 'kab', 'kaise', 'hai', 'hain', 'ho', 'hogi', 'hoga', 'ko', 'ka', 'ki', 'ke'
]);

const ASTRO_BOOST_TERMS = new Set([
  'sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'rahu', 'ketu',
  'surya', 'chandra', 'mangal', 'budha', 'guru', 'shukra', 'shani',
  'lagna', 'ascendant', 'navamsha', 'dashamsha', 'dasha', 'mahadasha', 'antardasha',
  'sadesati', 'dhaiya', 'manglik', 'kuja', 'kalsarpa', 'kaalsarpa', 'pitra', 'dosha',
  'marriage', 'shadi', 'vivah', 'spouse', 'career', 'job', 'business', 'wealth', 'dhan',
  'health', 'disease', 'remedy', 'remedies', 'upay', 'gemstone', 'ratna', 'rudraksha',
  'mantra', 'yantra', 'vastu', 'muhurta', 'prashna', 'yoga', 'rajyoga', 'neech', 'exalted',
  'aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces',
  '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th', '11th', '12th',
  'house', 'bhava', 'nakshatra', 'transit', 'gochara', 'children', 'progeny', 'foreign', 'education'
]);

// Cross-lingual Hindi / Hinglish -> English Vedic keyword expansion
const HI_TO_EN_ASTRO = {
  'विवाह': 'marriage vivah 7th spouse',
  'शादी': 'marriage vivah 7th spouse',
  'मंगल': 'mars mangal manglik kuja',
  'शनि': 'saturn shani sadesati dhaiya',
  'गुरु': 'jupiter guru brihaspati',
  'शुक्र': 'venus shukra marriage wealth',
  'बुध': 'mercury budha business education',
  'सूर्य': 'sun surya career government',
  'चंद्र': 'moon chandra mind emotional',
  'राहु': 'rahu kalsarpa foreign',
  'केतु': 'ketu spiritual moksha',
  'दोष': 'dosha remedy blemish',
  'उपाय': 'remedy remedies mantra charity',
  'रत्न': 'gemstone ratna wearing',
  'रुद्राक्ष': 'rudraksha mukhi mantra',
  'करियर': 'career job 10th profession',
  'नौकरी': 'job career 10th government',
  'व्यापार': 'business 7th 10th mercury',
  'धन': 'wealth finance 2nd 11th dhan',
  'स्वास्थ्य': 'health disease 6th 8th',
  'संतान': 'children progeny 5th',
  'दशा': 'dasha mahadasha antardasha',
  'साढ़ेसाती': 'sadesati saturn transit',
  'कालसर्प': 'kalsarpa rahu ketu',
  'पितृ': 'pitra ancestral dosha',
  'वास्तु': 'vastu house direction',
  'shadi': 'marriage vivah 7th spouse',
  'shaadi': 'marriage vivah 7th spouse',
  'naukri': 'job career 10th government',
  'sarkari': 'government job sun 10th 6th',
  'paisa': 'wealth finance 2nd 11th dhan',
  'bimari': 'health disease 6th 8th',
  'pyar': 'love romance 5th venus',
  'rishta': 'marriage relationship 7th',
  'grah': 'planet graha transit'
};

// Vedic Knowledge Graph Entities (Nodes) & Multi-Hop Neighbor Edges
const GRAPH_NODES = {
  planet_sun: ['sun', 'surya'],
  planet_moon: ['moon', 'chandra'],
  planet_mars: ['mars', 'mangal', 'kuja'],
  planet_mercury: ['mercury', 'budha'],
  planet_jupiter: ['jupiter', 'guru', 'brihaspati'],
  planet_venus: ['venus', 'shukra'],
  planet_saturn: ['saturn', 'shani'],
  planet_rahu: ['rahu'],
  planet_ketu: ['ketu'],
  topic_marriage: ['marriage', 'vivah', 'spouse', '7th', 'navamsha', 'd9'],
  topic_career: ['career', 'job', 'profession', '10th', 'dashamsha', 'd10', 'government'],
  topic_business: ['business', 'trade', 'partnership'],
  topic_wealth: ['wealth', 'finance', 'dhan', '2nd', '11th', 'money'],
  topic_health: ['health', 'disease', '6th', '8th', 'medical'],
  topic_education: ['education', 'study', 'exam', '5th', '4th', 'd24'],
  topic_dosha: ['dosha', 'manglik', 'kalsarpa', 'pitra', 'sadesati'],
  topic_remedy: ['remedy', 'remedies', 'mantra', 'gemstone', 'rudraksha', 'yantra', 'charity', 'upay'],
  topic_dasha: ['dasha', 'mahadasha', 'antardasha', 'vimshottari', 'transit']
};

// 1-Hop Graph Edges: connecting life topics -> related planets & remedies
const GRAPH_EDGES = {
  topic_marriage: ['planet_venus', 'planet_jupiter', 'topic_remedy', 'topic_dosha'],
  topic_career: ['planet_sun', 'planet_saturn', 'topic_dasha', 'topic_remedy'],
  topic_business: ['planet_mercury', 'topic_wealth', 'topic_remedy'],
  topic_wealth: ['planet_jupiter', 'planet_venus', 'topic_remedy'],
  topic_health: ['planet_sun', 'planet_moon', 'topic_remedy'],
  topic_education: ['planet_mercury', 'planet_jupiter', 'topic_remedy'],
  topic_dosha: ['planet_mars', 'planet_saturn', 'planet_rahu', 'planet_ketu', 'topic_remedy']
};

let cachedChunks = null;
let nodeToChunkIndices = null; // Knowledge Graph adjacency index: node -> Set(chunkIdx)

function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\u0900-\u097f\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length >= 2 && !STOP_WORDS.has(w));
}

function extractGraphNodes(tokenSet) {
  const matched = [];
  for (const [nodeId, aliases] of Object.entries(GRAPH_NODES)) {
    for (let i = 0; i < aliases.length; i++) {
      if (tokenSet.has(aliases[i])) {
        matched.push(nodeId);
        break;
      }
    }
  }
  return matched;
}

function loadIndex() {
  if (cachedChunks !== null) return cachedChunks;
  try {
    if (!fs.existsSync(INDEX_PATH)) {
      cachedChunks = [];
      nodeToChunkIndices = {};
      return cachedChunks;
    }
    const raw = fs.readFileSync(INDEX_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    const list = Array.isArray(parsed.chunks) ? parsed.chunks : [];
    nodeToChunkIndices = {};

    cachedChunks = list.map((c, idx) => {
      const tokens = new Set(tokenize(c.text || ''));
      const nodes = extractGraphNodes(tokens);
      nodes.forEach(n => {
        if (!nodeToChunkIndices[n]) nodeToChunkIndices[n] = new Set();
        nodeToChunkIndices[n].add(idx);
      });
      return { text: c.text || '', tokens, nodes: new Set(nodes) };
    });
    console.log(`📚 Hybrid Silent Vedic GraphRAG loaded: ${cachedChunks.length} chunks across ${Object.keys(nodeToChunkIndices).length} graph nodes`);
  } catch (err) {
    console.warn('⚠️ Hybrid Silent Vedic GraphRAG load warning:', err.message);
    cachedChunks = [];
    nodeToChunkIndices = {};
  }
  return cachedChunks;
}

/**
 * Retrieve top K passages using BOTH Local Vedic GraphRAG + Silent Keyword RAG.
 * Guarantees a balanced mix of classical astrological rules + practical remedies when relevant.
 */
function retrieveVedicContext(query, chartContext = '', topK = 4) {
  const chunks = loadIndex();
  if (!chunks.length) return [];

  let expanded = `${query} ${chartContext}`;
  for (const [hiKey, enVals] of Object.entries(HI_TO_EN_ASTRO)) {
    if (expanded.includes(hiKey)) expanded += ` ${enVals}`;
  }

  const qTokens = tokenize(expanded);
  if (!qTokens.length) return [];

  const qTokenSet = new Set(qTokens);
  const directNodes = extractGraphNodes(qTokenSet);
  const neighborNodes = new Set();
  directNodes.forEach(n => {
    (GRAPH_EDGES[n] || []).forEach(nb => {
      if (!directNodes.includes(nb)) neighborNodes.add(nb);
    });
  });

  // Candidate set from GraphRAG (if nodes matched) + full scan fallback
  const uniqueQ = Array.from(qTokenSet);
  const scored = [];

  for (let i = 0; i < chunks.length; i++) {
    const ch = chunks[i];
    let kwScore = 0;
    for (let j = 0; j < uniqueQ.length; j++) {
      const term = uniqueQ[j];
      if (ch.tokens.has(term)) {
        kwScore += ASTRO_BOOST_TERMS.has(term) ? 3 : 1;
      }
    }

    // GraphRAG multi-hop score
    let graphScore = 0;
    for (let d = 0; d < directNodes.length; d++) {
      if (ch.nodes.has(directNodes[d])) graphScore += 4;
    }
    neighborNodes.forEach(nb => {
      if (ch.nodes.has(nb)) graphScore += 2;
    });

    const totalScore = kwScore + graphScore;
    if (totalScore >= 4) {
      scored.push({ score: totalScore, isRemedy: ch.nodes.has('topic_remedy'), text: ch.text });
    }
  }

  scored.sort((a, b) => b.score - a.score);

  // Pick top (topK - 1) rule/insight chunks + 1 top remedy chunk if available for complete answers
  const selected = [];
  const used = new Set();
  for (const item of scored) {
    if (selected.length >= topK - 1) break;
    selected.push(item.text);
    used.add(item.text);
  }
  const topRemedy = scored.find(s => s.isRemedy && !used.has(s.text));
  if (topRemedy && selected.length < topK) {
    selected.push(topRemedy.text);
  } else {
    for (const item of scored) {
      if (selected.length >= topK) break;
      if (!used.has(item.text)) {
        selected.push(item.text);
        used.add(item.text);
      }
    }
  }

  return selected;
}

function reloadIndex() {
  cachedChunks = null;
  nodeToChunkIndices = null;
  const chunks = loadIndex();
  return { totalChunks: chunks.length };
}

module.exports = {
  retrieveVedicContext,
  reloadIndex
};
