// PantaMitra crop library. General agronomy overview for Andhra Pradesh — NOT a substitute for local ANGRAU/KVK recommendations.
// No chemical products or doses are listed on purpose. Scientific names are standard taxonomy.
// months: 1=Jan … 12=Dec. kc = FAO-56 style crop coefficients [initial, mid, late] (approximate). days = typical day-after-sowing at which each of 7 stages ends (varies by variety).
export const REVIEWED = '2026-12';
export const REFS = [
  { name: 'ICAR — Indian Council of Agricultural Research', url: 'https://icar.org.in' },
  { name: 'Acharya N. G. Ranga Agricultural University (ANGRAU)', url: 'https://angrau.ac.in' },
  { name: 'Krishi Vigyan Kendras (KVK) — ICAR', url: 'https://kvk.icar.gov.in' },
  { name: 'Farmers Portal — Government of India', url: 'https://farmer.gov.in' },
  { name: 'Dept. of Agriculture & Farmers Welfare', url: 'https://agriwelfare.gov.in' },
  { name: 'Soil Health Card', url: 'https://soilhealth.dac.gov.in' },
  { name: 'Agmarknet (market prices)', url: 'https://agmarknet.gov.in' },
  { name: 'ICAR-NIPHM / Plant Protection (pest advisories)', url: 'https://niphm.gov.in' }
];

export const CROPS = [
{
  id: 'rice', emoji: '🌾', col: ['#e4efb0', '#8cbc4f'], cat: 'cereal', sci: 'Oryza sativa',
  name: { en: 'Rice', te: 'వరి' }, kc: [1.05, 1.2, 0.9], days: [3, 10, 25, 60, 90, 115, 125],
  cal: { sow: [6, 7, 11, 12], grow: [8, 9, 1, 2], har: [10, 11, 3, 4] },
  part: { fruit: { en: 'Panicle (grain)', te: 'వెన్ను (ధాన్యం)' } },
  en: {
    overview: 'Rice is the main food crop of coastal Andhra Pradesh, grown in kharif and rabi seasons mostly under canal, tank or borewell irrigation.',
    climate: 'Warm and humid; does best between about 20–35 °C with good sunshine at flowering.',
    soil: 'Clay and clay-loam soils that hold water; field should be well levelled.',
    season: 'Kharif: nursery June–July, transplant July–August. Rabi: nursery November–December.',
    seed: 'Use certified seed of a variety recommended by ANGRAU for your area and season. Treat seed as advised by your local extension officer.',
    water: 'Needs regular water, especially at tillering, flowering and grain filling. Alternate wetting and drying can save water — ask your KVK how to apply it in your field.',
    nutrients: 'Needs nitrogen, phosphorus and potassium, and often zinc. Split nitrogen across crop stages and follow a soil-test based recommendation.',
    harvest: 'Harvest when about 80–85% of grains in the panicle turn straw-yellow; drain the field about 7–10 days before harvest.',
    storage: 'Dry grain well before storing in clean, dry, pest-free bags or bins.'
  },
  te: {
    overview: 'కోస్తా ఆంధ్రప్రదేశ్‌లో వరి ప్రధాన ఆహార పంట. కాలువ, చెరువు, బోరు నీటితో ఖరీఫ్, రబీ రెండు కాలాల్లో సాగు చేస్తారు.',
    climate: 'వెచ్చని, తేమ వాతావరణం అనుకూలం. సుమారు 20–35 °C మధ్య, పూత సమయంలో మంచి ఎండ ఉంటే దిగుబడి బాగుంటుంది.',
    soil: 'నీరు నిలిచే బంకమట్టి, ఒండ్రు నేలలు అనుకూలం. పొలం సమంగా చదును చేయాలి.',
    season: 'ఖరీఫ్: జూన్–జూలైలో నారుమడి, జూలై–ఆగస్టులో నాట్లు. రబీ: నవంబర్–డిసెంబర్‌లో నారుమడి.',
    seed: 'మీ ప్రాంతానికి, కాలానికి ANGRAU సిఫారసు చేసిన రకం ధృవీకరించిన విత్తనాన్ని వాడండి. విత్తన శుద్ధి విషయంలో స్థానిక వ్యవసాయ అధికారి సలహా తీసుకోండి.',
    water: 'ముఖ్యంగా పిలకలు వేసే దశ, పూత, గింజ పాలు పోసుకునే దశల్లో నీరు తప్పనిసరి. తడి–ఆరబెట్టే పద్ధతితో నీరు ఆదా చేయవచ్చు; మీ పొలంలో ఎలా చేయాలో KVK ని అడగండి.',
    nutrients: 'నత్రజని, భాస్వరం, పొటాష్, తరచుగా జింక్ అవసరం. నత్రజనిని దశల వారీగా విడగొట్టి వేయండి; భూసార పరీక్ష ఆధారంగా సిఫారసు పాటించండి.',
    harvest: 'వెన్నులో సుమారు 80–85% గింజలు గడ్డి పసుపు రంగుకు వచ్చినప్పుడు కోత కోయండి. కోతకు 7–10 రోజుల ముందు నీరు తీసివేయండి.',
    storage: 'ధాన్యాన్ని బాగా ఆరబెట్టి, శుభ్రమైన, పొడి, పురుగులు లేని సంచులు లేదా గోదాముల్లో నిల్వ చేయండి.'
  },
  diseases: [
    { en: 'Blast', te: 'అగ్గి తెగులు', sci: 'Magnaporthe oryzae' },
    { en: 'Sheath blight', te: 'మాగుడు తెగులు', sci: 'Rhizoctonia solani' },
    { en: 'Bacterial leaf blight', te: 'బాక్టీరియా ఆకు ఎండు తెగులు', sci: 'Xanthomonas oryzae pv. oryzae' },
    { en: 'Brown spot', te: 'గోధుమ రంగు మచ్చ తెగులు', sci: 'Bipolaris oryzae' }
  ],
  pests: [
    { en: 'Brown planthopper (BPH)', te: 'గోధుమ రంగు దోమ (BPH)', sci: 'Nilaparvata lugens' },
    { en: 'Yellow stem borer', te: 'కాండం తొలుచు పురుగు', sci: 'Scirpophaga incertulas' },
    { en: 'Leaf folder', te: 'ఆకు ముడత పురుగు', sci: 'Cnaphalocrocis medinalis' }
  ]
},
{
  id: 'chilli', emoji: '🌶️', col: ['#ffd1c4', '#e5533d'], cat: 'spice', sci: 'Capsicum annuum',
  name: { en: 'Chilli', te: 'మిరప' }, kc: [0.6, 1.05, 0.9], days: [8, 15, 40, 70, 110, 150, 200],
  cal: { sow: [7, 8, 9], grow: [10, 11, 12], har: [1, 2, 3, 4] },
  part: { fruit: { en: 'Chilli fruit', te: 'మిరప కాయ' } },
  en: {
    overview: 'Guntur and the surrounding districts are among India’s most important chilli regions. Chilli is a high-value, high-care crop.',
    climate: 'Warm weather; heavy rain, waterlogging and very high humidity encourage diseases and flower/fruit drop.',
    soil: 'Well-drained loam and black cotton soils; avoid fields that stay waterlogged.',
    season: 'Nursery mostly July–September for the kharif crop; transplanting about 35–45 days later.',
    seed: 'Choose a variety or hybrid recommended for your region, from a reliable seed source. Raise healthy nursery seedlings.',
    water: 'Needs even moisture. Both drought stress and waterlogging cause flower and fruit drop.',
    nutrients: 'Needs balanced NPK plus calcium and micronutrients; fertilise in splits using a soil test.',
    harvest: 'Pick fruits at the required ripeness (green or fully red) in several pickings; dry red chilli evenly on clean surfaces.',
    storage: 'Dry thoroughly to safe moisture; store in clean, dry, ventilated conditions to avoid mould and aflatoxin risk.'
  },
  te: {
    overview: 'గుంటూరు మరియు చుట్టుపక్కల జిల్లాలు భారతదేశంలో ముఖ్యమైన మిరప ప్రాంతాలు. ఇది అధిక ఆదాయం ఇచ్చే, ఎక్కువ శ్రద్ధ కావలసిన పంట.',
    climate: 'వెచ్చని వాతావరణం అనుకూలం. అధిక వర్షం, నీటి నిల్వ, ఎక్కువ తేమ వల్ల తెగుళ్లు పెరిగి పూత, కాయ రాలుతాయి.',
    soil: 'నీరు ఇంకే ఒండ్రు నేలలు, నల్ల రేగడి నేలలు అనుకూలం. నీరు నిలిచే పొలాలు వద్దు.',
    season: 'ఖరీఫ్ పంటకు జూలై–సెప్టెంబర్‌లో నారుమడి; సుమారు 35–45 రోజుల తర్వాత నాట్లు.',
    seed: 'మీ ప్రాంతానికి సిఫారసు చేసిన రకం లేదా హైబ్రిడ్‌ను నమ్మకమైన విత్తన వనరు నుండి తీసుకోండి. ఆరోగ్యమైన నారు పెంచండి.',
    water: 'తేమ సమానంగా ఉండాలి. నీటి ఎద్దడి, నీరు నిలవడం రెండూ పూత, కాయ రాలడానికి కారణమవుతాయి.',
    nutrients: 'సమతుల్యమైన నత్రజని, భాస్వరం, పొటాష్‌తో పాటు కాల్షియం, సూక్ష్మ పోషకాలు అవసరం. భూసార పరీక్ష ప్రకారం విడతలుగా వేయండి.',
    harvest: 'అవసరమైన పక్వతలో (పచ్చి లేదా పండు ఎరుపు) అనేక కోతల్లో కాయలు కోయండి. ఎర్ర మిరపను శుభ్రమైన చోట సమంగా ఆరబెట్టండి.',
    storage: 'సురక్షిత తేమకు వచ్చే వరకు బాగా ఆరబెట్టి, శుభ్రమైన, పొడి, గాలి ఆడే చోట నిల్వ చేయండి. లేకపోతే బూజు, అఫ్లాటాక్సిన్ ప్రమాదం.'
  },
  diseases: [
    { en: 'Anthracnose / fruit rot', te: 'కాయ కుళ్లు (ఆంత్రాక్నోస్) తెగులు', sci: 'Colletotrichum spp.' },
    { en: 'Powdery mildew', te: 'బూడిద తెగులు', sci: 'Leveillula taurica' },
    { en: 'Leaf curl complex (virus-linked)', te: 'ఆకు ముడత (వైరస్ సంబంధిత)', sci: 'Viral complex' },
    { en: 'Bacterial leaf spot', te: 'బాక్టీరియా ఆకు మచ్చ', sci: 'Xanthomonas spp.' }
  ],
  pests: [
    { en: 'Thrips', te: 'తామర పురుగులు', sci: 'Scirtothrips dorsalis' },
    { en: 'Yellow mite', te: 'పసుపు నల్లి', sci: 'Polyphagotarsonemus latus' },
    { en: 'Fruit borer', te: 'కాయ తొలుచు పురుగు', sci: 'Helicoverpa armigera' },
    { en: 'Aphids', te: 'పేనుబంక', sci: 'Aphis gossypii' }
  ]
},
{
  id: 'cotton', emoji: '☁️', col: ['#f4f1e6', '#b9c9a0'], cat: 'fibre', sci: 'Gossypium hirsutum',
  name: { en: 'Cotton', te: 'పత్తి' }, kc: [0.35, 1.15, 0.7], days: [7, 14, 40, 75, 120, 150, 180],
  cal: { sow: [6, 7], grow: [8, 9, 10], har: [11, 12, 1, 2] },
  part: { fruit: { en: 'Boll', te: 'కాయ (బోల్)' } },
  en: {
    overview: 'Cotton is a major kharif cash crop in Guntur, Prakasam, Kurnool and nearby districts, grown mostly rainfed or with limited irrigation.',
    climate: 'Warm, sunny weather; needs good sunshine at boll opening. Heavy rain at picking lowers quality.',
    soil: 'Deep black cotton soils and well-drained red soils; avoid waterlogging.',
    season: 'Sowing with the onset of monsoon, usually June–July, after a good soaking rain.',
    seed: 'Use authorised, recommended hybrids for your region. Buy sealed packets with a bill and keep it.',
    water: 'Critical stages are squaring, flowering and boll development. Avoid both drought stress and standing water.',
    nutrients: 'Needs nitrogen, phosphorus, potassium and often magnesium and boron. Follow a soil-test based plan.',
    harvest: 'Pick fully opened, dry bolls in several pickings; keep different pickings and trash separate.',
    storage: 'Store dry kapas on clean, dry surfaces away from moisture, and avoid mixing with trash or soil.'
  },
  te: {
    overview: 'గుంటూరు, ప్రకాశం, కర్నూలు తదితర జిల్లాల్లో పత్తి ప్రధాన ఖరీఫ్ వాణిజ్య పంట. ఎక్కువగా వర్షాధారంగా లేదా తక్కువ నీటి తడులతో సాగు చేస్తారు.',
    climate: 'వెచ్చని, ఎండ వాతావరణం అనుకూలం. కాయ పగిలే సమయంలో మంచి ఎండ కావాలి. పత్తి తీత సమయంలో భారీ వర్షం నాణ్యత తగ్గిస్తుంది.',
    soil: 'లోతైన నల్ల రేగడి నేలలు, నీరు ఇంకే ఎర్ర నేలలు అనుకూలం. నీరు నిలవకుండా చూడండి.',
    season: 'వర్షాలు మొదలైన తర్వాత, మంచి వాన పడ్డాక సాధారణంగా జూన్–జూలైలో విత్తుతారు.',
    seed: 'మీ ప్రాంతానికి అనుమతి పొందిన, సిఫారసు చేసిన హైబ్రిడ్లు వాడండి. సీలు ఉన్న ప్యాకెట్లను బిల్లుతో కొని బిల్లు భద్రపరచండి.',
    water: 'మొగ్గ, పూత, కాయ ఎదిగే దశలు కీలకం. నీటి ఎద్దడి, నీరు నిలవడం రెండూ వద్దు.',
    nutrients: 'నత్రజని, భాస్వరం, పొటాష్, తరచుగా మెగ్నీషియం, బోరాన్ అవసరం. భూసార పరీక్ష ఆధారంగా ప్రణాళిక పాటించండి.',
    harvest: 'పూర్తిగా విచ్చుకున్న, పొడి కాయల నుండి పత్తిని అనేక దఫాల్లో తీయండి. వేర్వేరు తీతల పత్తిని, చెత్తను వేరుగా ఉంచండి.',
    storage: 'పత్తిని పొడిగా, శుభ్రమైన నేలపై తేమకు దూరంగా నిల్వ చేయండి. చెత్త, మట్టి కలవకుండా చూడండి.'
  },
  diseases: [
    { en: 'Fusarium wilt', te: 'వడలు తెగులు (ఫ్యూజేరియం)', sci: 'Fusarium oxysporum f. sp. vasinfectum' },
    { en: 'Bacterial blight', te: 'బాక్టీరియా ఆకు మచ్చ / అంగులార్ మచ్చ', sci: 'Xanthomonas citri pv. malvacearum' },
    { en: 'Alternaria leaf spot', te: 'ఆల్టర్నేరియా ఆకు మచ్చ', sci: 'Alternaria spp.' },
    { en: 'Grey mildew', te: 'బూడిద తెగులు', sci: 'Ramularia areola' }
  ],
  pests: [
    { en: 'Pink bollworm', te: 'గులాబీ రంగు కాయ తొలుచు పురుగు', sci: 'Pectinophora gossypiella' },
    { en: 'Whitefly', te: 'తెల్ల దోమ', sci: 'Bemisia tabaci' },
    { en: 'Jassids (leafhoppers)', te: 'పచ్చ దోమ', sci: 'Amrasca biguttula' },
    { en: 'Aphids', te: 'పేనుబంక', sci: 'Aphis gossypii' }
  ]
},
{
  id: 'maize', emoji: '🌽', col: ['#fff1a8', '#e8b923'], cat: 'cereal', sci: 'Zea mays',
  name: { en: 'Maize', te: 'మొక్కజొన్న' }, kc: [0.3, 1.2, 0.6], days: [5, 10, 25, 55, 75, 100, 110],
  cal: { sow: [6, 7, 10, 11], grow: [8, 9, 12, 1], har: [10, 11, 3, 4] },
  part: { fruit: { en: 'Cob', te: 'కంకి (కండె)' } },
  en: {
    overview: 'Maize is grown in both kharif and rabi in Andhra Pradesh and is widely used for poultry feed and food.',
    climate: 'Warm weather; sensitive to drought and waterlogging at tasseling and silking.',
    soil: 'Well-drained loams and red/black soils with good organic matter.',
    season: 'Kharif: June–July. Rabi: October–November.',
    seed: 'Use recommended hybrids from a reliable source. Treat seed as your extension officer advises.',
    water: 'Most sensitive at tasseling, silking and grain filling; avoid moisture stress then.',
    nutrients: 'A heavy feeder of nitrogen; also needs phosphorus, potassium and zinc. Split nitrogen across stages.',
    harvest: 'Harvest when husks dry and grains are hard with the black layer formed; dry cobs before shelling.',
    storage: 'Shelled grain must be dried to safe moisture before storage to prevent mould and aflatoxin.'
  },
  te: {
    overview: 'ఆంధ్రప్రదేశ్‌లో మొక్కజొన్నను ఖరీఫ్, రబీ రెండింటిలో సాగు చేస్తారు. కోళ్ల దాణాకు, ఆహారంగా విస్తృతంగా వాడతారు.',
    climate: 'వెచ్చని వాతావరణం అనుకూలం. పుష్ప మంజరి, కండె పట్టు దశల్లో నీటి ఎద్దడి, నీరు నిలవడం హానికరం.',
    soil: 'నీరు ఇంకే ఒండ్రు, ఎర్ర, నల్ల నేలలు; సేంద్రియ పదార్థం ఎక్కువగా ఉంటే మంచిది.',
    season: 'ఖరీఫ్: జూన్–జూలై. రబీ: అక్టోబర్–నవంబర్.',
    seed: 'నమ్మకమైన వనరు నుండి సిఫారసు చేసిన హైబ్రిడ్లు తీసుకోండి. విత్తన శుద్ధిపై వ్యవసాయ అధికారి సలహా పాటించండి.',
    water: 'పుష్ప మంజరి, కండె పట్టు, గింజ నిండే దశల్లో అత్యంత సున్నితం; ఆ సమయంలో నీటి ఒత్తిడి రాకుండా చూడండి.',
    nutrients: 'నత్రజని ఎక్కువగా కావాలి; భాస్వరం, పొటాష్, జింక్ కూడా అవసరం. నత్రజనిని దశలవారీగా వేయండి.',
    harvest: 'కండె పొట్టు ఎండి, గింజలు గట్టిపడి నల్ల పొర ఏర్పడినప్పుడు కోయండి. కండెలను ఆరబెట్టి ఒలవండి.',
    storage: 'ఒలిచిన గింజలను సురక్షిత తేమ వరకు ఆరబెట్టి నిల్వ చేయండి; లేకపోతే బూజు, అఫ్లాటాక్సిన్ వస్తుంది.'
  },
  diseases: [
    { en: 'Turcicum leaf blight', te: 'టర్సికం ఆకు మాడు తెగులు', sci: 'Exserohilum turcicum' },
    { en: 'Maydis leaf blight', te: 'మైడిస్ ఆకు మాడు తెగులు', sci: 'Bipolaris maydis' },
    { en: 'Downy mildew', te: 'వెర్రి తెగులు (డౌనీ మిల్డ్యూ)', sci: 'Peronosclerospora spp.' },
    { en: 'Stalk rot', te: 'కాండం కుళ్లు', sci: 'Fusarium / Macrophomina spp.' }
  ],
  pests: [
    { en: 'Fall armyworm', te: 'కత్తెర పురుగు', sci: 'Spodoptera frugiperda' },
    { en: 'Stem borer', te: 'కాండం తొలుచు పురుగు', sci: 'Chilo partellus' },
    { en: 'Aphids', te: 'పేనుబంక', sci: 'Rhopalosiphum maidis' }
  ]
},
{
  id: 'groundnut', emoji: '🥜', col: ['#f1dcbc', '#c9965a'], cat: 'oilseed', sci: 'Arachis hypogaea',
  name: { en: 'Groundnut', te: 'వేరుశనగ' }, kc: [0.4, 1.15, 0.6], days: [5, 10, 25, 45, 75, 100, 110],
  cal: { sow: [6, 7, 11, 12], grow: [8, 9, 1], har: [10, 11, 3, 4] },
  part: { fruit: { en: 'Pods (underground)', te: 'కాయలు (భూమి లోపల)' } },
  en: {
    overview: 'Groundnut is the leading oilseed of Rayalaseema (Anantapur, Kurnool, Chittoor) and also grown in coastal districts in kharif and rabi.',
    climate: 'Warm; needs well-distributed rain or irrigation. Dry spells at pegging and pod filling reduce yield.',
    soil: 'Light, sandy loam or red soils that are loose and well drained so pegs can enter the soil.',
    season: 'Kharif: June–July. Rabi: November–December.',
    seed: 'Use recommended varieties; treat seed as advised and avoid cracked or damaged kernels.',
    water: 'Critical at flowering, pegging and pod development. Avoid waterlogging.',
    nutrients: 'Needs calcium (gypsum is commonly advised at pegging), phosphorus and sulphur. Follow a soil-test based plan.',
    harvest: 'Harvest when leaves yellow and inner pod walls show dark marking; dry pods quickly and well.',
    storage: 'Dry pods to safe moisture and store clean — damp or damaged pods raise aflatoxin risk.'
  },
  te: {
    overview: 'రాయలసీమ (అనంతపురం, కర్నూలు, చిత్తూరు) లో వేరుశనగ ప్రధాన నూనెగింజల పంట; కోస్తా జిల్లాల్లోనూ ఖరీఫ్, రబీలో సాగు చేస్తారు.',
    climate: 'వెచ్చని వాతావరణం; సమంగా వర్షాలు లేదా నీటి తడులు అవసరం. ఊడలు దిగే, కాయ నిండే దశల్లో వర్షాభావం దిగుబడి తగ్గిస్తుంది.',
    soil: 'ఊడలు నేలలోకి దిగేలా వదులైన, నీరు ఇంకే తేలికపాటి ఇసుక ఒండ్రు లేదా ఎర్ర నేలలు.',
    season: 'ఖరీఫ్: జూన్–జూలై. రబీ: నవంబర్–డిసెంబర్.',
    seed: 'సిఫారసు చేసిన రకాలు వాడండి; విత్తన శుద్ధి సలహా ప్రకారం చేయండి; పగిలిన, దెబ్బతిన్న గింజలు వద్దు.',
    water: 'పూత, ఊడలు దిగే, కాయ ఎదిగే దశలు కీలకం. నీరు నిలవకుండా చూడండి.',
    nutrients: 'కాల్షియం (ఊడలు దిగే సమయంలో జిప్సం సాధారణంగా సూచిస్తారు), భాస్వరం, గంధకం అవసరం. భూసార పరీక్ష ప్రకారం పాటించండి.',
    harvest: 'ఆకులు పసుపు రంగుకు మారి, కాయ లోపలి గోడపై ముదురు గుర్తులు కనిపించినప్పుడు తవ్వండి. కాయలను త్వరగా, బాగా ఆరబెట్టండి.',
    storage: 'కాయలను సురక్షిత తేమ వరకు ఆరబెట్టి శుభ్రంగా నిల్వ చేయండి. తడిసిన, దెబ్బతిన్న కాయలతో అఫ్లాటాక్సిన్ ప్రమాదం పెరుగుతుంది.'
  },
  diseases: [
    { en: 'Tikka leaf spot', te: 'టిక్కా ఆకు మచ్చ తెగులు', sci: 'Cercospora arachidicola / Nothopassalora personata' },
    { en: 'Rust', te: 'తుప్పు తెగులు', sci: 'Puccinia arachidis' },
    { en: 'Collar rot', te: 'కాలర్ కుళ్లు', sci: 'Aspergillus niger' },
    { en: 'Aflatoxin contamination', te: 'అఫ్లాటాక్సిన్ కలుషితం', sci: 'Aspergillus flavus' },
    { en: 'Peanut bud necrosis (virus)', te: 'మొగ్గ ఎండు వైరస్', sci: 'Peanut bud necrosis virus' }
  ],
  pests: [
    { en: 'Leaf miner', te: 'ఆకు తొలుచు పురుగు', sci: 'Aproaerema modicella' },
    { en: 'Tobacco caterpillar', te: 'పొగాకు లద్దె పురుగు', sci: 'Spodoptera litura' },
    { en: 'Thrips', te: 'తామర పురుగులు', sci: 'Thrips palmi / Frankliniella schultzei' }
  ]
},
{
  id: 'banana', emoji: '🍌', col: ['#fff3b0', '#e2c13a'], cat: 'fruit', sci: 'Musa × paradisiaca',
  name: { en: 'Banana', te: 'అరటి' }, kc: [0.5, 1.1, 1.0], days: [20, 40, 120, 240, 300, 360, 400],
  cal: { sow: [6, 7, 8, 10, 11], grow: [1, 2, 3, 4, 5], har: [6, 7, 8, 9, 10] },
  part: { fruit: { en: 'Bunch (hands & fingers)', te: 'గెల' } },
  en: {
    overview: 'Banana is an important irrigated fruit crop in Godavari, Kadapa, Anantapur and other districts, taking about 11–14 months from planting.',
    climate: 'Warm, humid, frost-free. Strong wind and very high heat damage plants and bunches.',
    soil: 'Deep, fertile, well-drained loam; water-logging causes root rot.',
    season: 'Planting is possible in many months with irrigation; commonly June–August and October–November.',
    seed: 'Use healthy, disease-free tissue-culture plants or clean suckers from a reliable source.',
    water: 'Needs regular irrigation; drip irrigation with fertigation is widely recommended.',
    nutrients: 'A heavy feeder of potassium and nitrogen; also needs phosphorus and micronutrients. Follow a stage-wise plan.',
    harvest: 'Harvest when fingers are well filled and angles of the fingers become rounded, as per variety.',
    storage: 'Handle bunches gently; keep cool and well ventilated; ripen under controlled conditions.'
  },
  te: {
    overview: 'గోదావరి, కడప, అనంతపురం తదితర జిల్లాల్లో అరటి ముఖ్యమైన నీటి పారుదల పండ్ల పంట. నాటిన తర్వాత సుమారు 11–14 నెలలు పడుతుంది.',
    climate: 'వెచ్చని, తేమ, మంచు లేని వాతావరణం. బలమైన గాలి, అతి వేడి మొక్కలను, గెలలను దెబ్బతీస్తాయి.',
    soil: 'లోతైన, సారవంతమైన, నీరు ఇంకే ఒండ్రు నేలలు. నీరు నిలిస్తే వేరు కుళ్లు వస్తుంది.',
    season: 'నీటి వసతి ఉంటే అనేక నెలల్లో నాటవచ్చు; సాధారణంగా జూన్–ఆగస్టు, అక్టోబర్–నవంబర్.',
    seed: 'నమ్మకమైన వనరు నుండి ఆరోగ్యమైన, తెగుళ్లు లేని టిష్యూ కల్చర్ మొక్కలు లేదా శుభ్రమైన పిలకలు వాడండి.',
    water: 'క్రమం తప్పకుండా నీరు అవసరం; డ్రిప్ ద్వారా ఫెర్టిగేషన్ విస్తృతంగా సిఫారసు చేస్తారు.',
    nutrients: 'పొటాష్, నత్రజని ఎక్కువగా కావాలి; భాస్వరం, సూక్ష్మ పోషకాలు కూడా. దశల వారీ ప్రణాళిక పాటించండి.',
    harvest: 'రకాన్ని బట్టి, కాయలు బాగా నిండి, కాయల అంచులు గుండ్రంగా మారినప్పుడు గెలను కోయండి.',
    storage: 'గెలలను జాగ్రత్తగా నిర్వహించండి; చల్లగా, గాలి ఆడేలా ఉంచండి; నియంత్రిత పరిస్థితుల్లో మగ్గబెట్టండి.'
  },
  diseases: [
    { en: 'Panama wilt', te: 'పనామా వడలు తెగులు', sci: 'Fusarium oxysporum f. sp. cubense' },
    { en: 'Sigatoka leaf spot', te: 'సిగటోకా ఆకు మచ్చ తెగులు', sci: 'Pseudocercospora musae' },
    { en: 'Bunchy top (virus)', te: 'గుత్తి శీర్ష వైరస్', sci: 'Banana bunchy top virus' },
    { en: 'Rhizome / soft rot', te: 'దుంప కుళ్లు', sci: 'Pectobacterium spp.' }
  ],
  pests: [
    { en: 'Rhizome weevil', te: 'దుంప ఈగ / వీవిల్', sci: 'Cosmopolites sordidus' },
    { en: 'Banana aphid', te: 'అరటి పేనుబంక', sci: 'Pentalonia nigronervosa' },
    { en: 'Nematodes', te: 'నులి పురుగులు', sci: 'Radopholus similis' }
  ]
},
{
  id: 'mango', emoji: '🥭', col: ['#ffe2a1', '#f0a22b'], cat: 'fruit', sci: 'Mangifera indica',
  name: { en: 'Mango', te: 'మామిడి' }, kc: [0.65, 0.75, 0.7], days: [60, 180, 365, 730, 1000, 1100, 1150],
  cal: { sow: [7, 8], grow: [9, 10, 11, 1], har: [4, 5, 6] },
  part: { fruit: { en: 'Mango fruit', te: 'మామిడి కాయ' } },
  en: {
    overview: 'Andhra Pradesh is a leading mango state (Banganapalli, Totapuri and other varieties). Mango is a long-term orchard crop.',
    climate: 'A dry spell before flowering helps flower initiation; rain, fog or cloudy weather at flowering encourages disease and flower drop.',
    soil: 'Deep, well-drained soils; avoid waterlogging.',
    season: 'Grafts are planted in the monsoon (July–August). Flowering is about December–February; harvest about April–June.',
    seed: 'Plant healthy grafts of recommended varieties from an accredited nursery.',
    water: 'Young trees need regular irrigation. Mature trees need water mainly at fruit set and fruit growth; avoid heavy irrigation just before flowering.',
    nutrients: 'Apply organic manure and balanced nutrients on a soil/leaf-test basis; micronutrients like zinc and boron matter.',
    harvest: 'Harvest at proper maturity for the variety and market; handle fruit gently and avoid latex burn.',
    storage: 'Grade, cool and ventilate after harvest; ripen under controlled conditions.'
  },
  te: {
    overview: 'ఆంధ్రప్రదేశ్ మామిడి సాగులో అగ్రగామి రాష్ట్రం (బంగినపల్లి, తోతాపురి తదితర రకాలు). ఇది దీర్ఘకాలిక తోట పంట.',
    climate: 'పూత రాకముందు పొడి వాతావరణం పూత మొగ్గలు రావడానికి సహాయపడుతుంది. పూత సమయంలో వాన, మంచు, మబ్బులు ఉంటే తెగుళ్లు, పూత రాలడం పెరుగుతాయి.',
    soil: 'లోతైన, నీరు ఇంకే నేలలు; నీరు నిలవకూడదు.',
    season: 'వానాకాలంలో (జూలై–ఆగస్టు) అంటు మొక్కలు నాటుతారు. పూత సుమారు డిసెంబర్–ఫిబ్రవరి; కోత సుమారు ఏప్రిల్–జూన్.',
    seed: 'గుర్తింపు పొందిన నర్సరీ నుండి సిఫారసు చేసిన రకాల ఆరోగ్యమైన అంటు మొక్కలు నాటండి.',
    water: 'చిన్న చెట్లకు క్రమంగా నీరు కావాలి. పెద్ద చెట్లకు కాయ కట్టే, కాయ పెరిగే సమయంలో ప్రధానంగా; పూతకు ముందు ఎక్కువ నీరు పెట్టవద్దు.',
    nutrients: 'సేంద్రియ ఎరువు, సమతుల్య పోషకాలు భూసార/ఆకు పరీక్ష ఆధారంగా ఇవ్వండి; జింక్, బోరాన్ వంటి సూక్ష్మ పోషకాలు ముఖ్యం.',
    harvest: 'రకానికి, మార్కెట్‌కు తగిన పక్వతలో కోయండి; కాయలను జాగ్రత్తగా పట్టుకోండి, జిగురు మచ్చలు పడకుండా చూడండి.',
    storage: 'కోత తర్వాత గ్రేడింగ్ చేసి, చల్లగా, గాలి ఆడేలా ఉంచండి; నియంత్రిత పరిస్థితుల్లో మగ్గబెట్టండి.'
  },
  diseases: [
    { en: 'Anthracnose', te: 'ఆంత్రాక్నోస్ (కాయ మచ్చ) తెగులు', sci: 'Colletotrichum gloeosporioides' },
    { en: 'Powdery mildew', te: 'బూడిద తెగులు', sci: 'Oidium mangiferae' },
    { en: 'Malformation', te: 'పూత గుత్తి వైకల్యం', sci: 'Fusarium spp. (complex)' },
    { en: 'Stem-end rot', te: 'తొడిమ కుళ్లు', sci: 'Lasiodiplodia theobromae' }
  ],
  pests: [
    { en: 'Mango hopper', te: 'తేనె మంచు పురుగు (హాపర్)', sci: 'Idioscopus spp.' },
    { en: 'Fruit fly', te: 'పండు ఈగ', sci: 'Bactrocera dorsalis' },
    { en: 'Mealybug', te: 'పిండి నల్లి', sci: 'Drosicha mangiferae' },
    { en: 'Stone weevil', te: 'టెంకె పురుగు', sci: 'Sternochetus mangiferae' }
  ]
},
{
  id: 'tomato', emoji: '🍅', col: ['#ffcfc2', '#e24b33'], cat: 'vegetable', sci: 'Solanum lycopersicum',
  name: { en: 'Tomato', te: 'టమాటా' }, kc: [0.6, 1.15, 0.8], days: [5, 12, 30, 50, 70, 95, 120],
  cal: { sow: [6, 7, 9, 10, 11], grow: [8, 12, 1], har: [9, 10, 1, 2, 3] },
  part: { fruit: { en: 'Tomato fruit', te: 'టమాటా కాయ' } },
  en: {
    overview: 'Tomato is a major vegetable in Chittoor, Anantapur and Kurnool (Madanapalle is a well-known market) and is grown in several seasons.',
    climate: 'Moderate temperatures give best fruit set; very hot nights or heavy rain reduce set and raise disease.',
    soil: 'Well-drained loams rich in organic matter; avoid waterlogging.',
    season: 'Multiple seasons; nursery in June–July, September–October or November depending on the region and variety.',
    seed: 'Use recommended varieties/hybrids from a reliable source. Raise clean nursery seedlings under protection from insects.',
    water: 'Needs even moisture; irregular watering causes fruit cracking and blossom-end rot. Drip with staking works well.',
    nutrients: 'Needs balanced NPK plus calcium and micronutrients; split application through the crop.',
    harvest: 'Pick at the colour stage your market needs; handle gently and sort damaged fruit.',
    storage: 'Keep in a cool, ventilated place; avoid stacking in deep heaps.'
  },
  te: {
    overview: 'చిత్తూరు, అనంతపురం, కర్నూలు జిల్లాల్లో టమాటా ముఖ్య కూరగాయ పంట (మదనపల్లె ప్రసిద్ధ మార్కెట్). అనేక కాలాల్లో సాగు చేస్తారు.',
    climate: 'మధ్యస్థ ఉష్ణోగ్రతల్లో కాయ కట్టడం బాగుంటుంది; రాత్రిళ్లు అతి వేడి, భారీ వర్షం కాయ కట్టడం తగ్గించి తెగుళ్లు పెంచుతాయి.',
    soil: 'సేంద్రియ పదార్థం ఎక్కువగా ఉన్న, నీరు ఇంకే ఒండ్రు నేలలు. నీరు నిలవకూడదు.',
    season: 'అనేక కాలాలు; ప్రాంతం, రకాన్ని బట్టి జూన్–జూలై, సెప్టెంబర్–అక్టోబర్ లేదా నవంబర్‌లో నారుమడి.',
    seed: 'నమ్మకమైన వనరు నుండి సిఫారసు చేసిన రకాలు/హైబ్రిడ్లు తీసుకోండి. కీటకాల నుండి రక్షణతో శుభ్రమైన నారు పెంచండి.',
    water: 'తేమ సమానంగా ఉండాలి; అసమాన నీటి తడి కాయ పగలడం, కాయ అడుగు కుళ్లుకు కారణం. డ్రిప్, కర్రలతో కట్టడం మంచిది.',
    nutrients: 'సమతుల్య నత్రజని, భాస్వరం, పొటాష్‌తో పాటు కాల్షియం, సూక్ష్మ పోషకాలు; పంట కాలంలో విడతలుగా ఇవ్వండి.',
    harvest: 'మార్కెట్‌కు అవసరమైన రంగు దశలో కోయండి; జాగ్రత్తగా పట్టుకుని, దెబ్బతిన్న కాయలను వేరు చేయండి.',
    storage: 'చల్లని, గాలి ఆడే చోట ఉంచండి; ఎత్తైన కుప్పలుగా వేయవద్దు.'
  },
  diseases: [
    { en: 'Early blight', te: 'ఎర్లీ బ్లైట్ (ఆకు మాడు)', sci: 'Alternaria solani' },
    { en: 'Late blight', te: 'లేట్ బ్లైట్ (ఆలస్య ఆకు మాడు)', sci: 'Phytophthora infestans' },
    { en: 'Leaf curl virus', te: 'ఆకు ముడత వైరస్', sci: 'Tomato leaf curl virus' },
    { en: 'Bacterial wilt', te: 'బాక్టీరియా వడలు తెగులు', sci: 'Ralstonia solanacearum' }
  ],
  pests: [
    { en: 'Fruit borer', te: 'కాయ తొలుచు పురుగు', sci: 'Helicoverpa armigera' },
    { en: 'Tomato leaf miner', te: 'టమాటా పిన్‌వార్మ్', sci: 'Tuta absoluta' },
    { en: 'Whitefly', te: 'తెల్ల దోమ', sci: 'Bemisia tabaci' }
  ]
},
{
  id: 'turmeric', emoji: '🫚', col: ['#ffe28f', '#e1a000'], cat: 'spice', sci: 'Curcuma longa',
  name: { en: 'Turmeric', te: 'పసుపు' }, kc: [0.5, 1.1, 0.7], days: [20, 45, 90, 150, 200, 240, 270],
  cal: { sow: [4, 5, 6], grow: [7, 8, 9, 10, 11], har: [1, 2, 3] },
  part: { fruit: { en: 'Rhizome (underground)', te: 'పసుపు కొమ్ములు (భూమి లోపల)' } },
  en: {
    overview: 'Turmeric is a rhizome spice crop of Andhra Pradesh and Telangana, taking about 8–9 months from planting to harvest.',
    climate: 'Warm and humid with good rainfall or irrigation. Shade is tolerated but waterlogging is harmful.',
    soil: 'Deep, loose, well-drained, fertile loams rich in organic matter.',
    season: 'Planting April–June; harvest January–March when leaves dry.',
    seed: 'Use healthy, disease-free mother or finger rhizomes from a reliable source; treat as advised before planting.',
    water: 'Needs regular moisture but excellent drainage; standing water leads to rhizome rot.',
    nutrients: 'Needs heavy organic manure along with nitrogen, phosphorus and potassium on a soil-test basis.',
    harvest: 'Harvest when lower leaves dry and the plant yellows; lift rhizomes carefully without damage.',
    storage: 'Cure and dry rhizomes thoroughly; store clean and dry.'
  },
  te: {
    overview: 'పసుపు ఆంధ్రప్రదేశ్, తెలంగాణలో ముఖ్యమైన కొమ్ము మసాలా పంట. నాటినప్పటి నుండి కోతకు సుమారు 8–9 నెలలు పడుతుంది.',
    climate: 'వెచ్చని, తేమ వాతావరణం; మంచి వర్షం లేదా నీటి తడులు కావాలి. నీడను తట్టుకుంటుంది కానీ నీరు నిలవడం హానికరం.',
    soil: 'లోతైన, వదులైన, నీరు ఇంకే, సారవంతమైన, సేంద్రియ పదార్థం ఎక్కువ ఉన్న ఒండ్రు నేలలు.',
    season: 'ఏప్రిల్–జూన్‌లో నాటుతారు; ఆకులు ఎండిన తర్వాత జనవరి–మార్చిలో కోస్తారు.',
    seed: 'నమ్మకమైన వనరు నుండి ఆరోగ్యమైన, తెగుళ్లు లేని తల్లి లేదా వేలు కొమ్ములు తీసుకోండి; నాటే ముందు సలహా ప్రకారం శుద్ధి చేయండి.',
    water: 'తేమ క్రమంగా ఉండాలి, కానీ నీరు బాగా ఇంకాలి; నీరు నిలిస్తే దుంప కుళ్లు వస్తుంది.',
    nutrients: 'ఎక్కువ సేంద్రియ ఎరువుతో పాటు భూసార పరీక్ష ఆధారంగా నత్రజని, భాస్వరం, పొటాష్ అవసరం.',
    harvest: 'కింది ఆకులు ఎండి మొక్క పసుపు రంగుకు మారినప్పుడు కోయండి; కొమ్ములను దెబ్బతినకుండా జాగ్రత్తగా తవ్వండి.',
    storage: 'కొమ్ములను ఉడకబెట్టి/శుద్ధి చేసి బాగా ఆరబెట్టండి; శుభ్రంగా, పొడిగా నిల్వ చేయండి.'
  },
  diseases: [
    { en: 'Rhizome rot', te: 'దుంప కుళ్లు తెగులు', sci: 'Pythium aphanidermatum' },
    { en: 'Leaf blotch', te: 'ఆకు మచ్చ తెగులు (తైఫ్రినా)', sci: 'Taphrina maculans' },
    { en: 'Leaf spot', te: 'ఆకు మచ్చ (కొల్లెటోట్రైకం)', sci: 'Colletotrichum capsici' }
  ],
  pests: [
    { en: 'Shoot borer', te: 'కొమ్మ/మొవ్వు తొలుచు పురుగు', sci: 'Conogethes punctiferalis' },
    { en: 'Rhizome scale', te: 'పొలుసు పురుగు', sci: 'Aspidiella hartii' },
    { en: 'Leaf roller', te: 'ఆకు చుట్టు పురుగు', sci: 'Udaspes folus' }
  ]
},
{
  id: 'sugarcane', emoji: '🎋', col: ['#d8f0c0', '#5aa94a'], cat: 'cash', sci: 'Saccharum officinarum',
  name: { en: 'Sugarcane', te: 'చెరకు' }, kc: [0.4, 1.25, 0.75], days: [20, 40, 120, 210, 270, 330, 365],
  cal: { sow: [1, 2, 3], grow: [4, 5, 6, 7, 8, 9, 10], har: [11, 12, 1, 2] },
  part: { fruit: { en: 'Millable cane', te: 'చెరకు గెడలు' } },
  en: {
    overview: 'Sugarcane is a long-duration (about 10–14 months) cash crop of coastal and north coastal Andhra Pradesh, grown with irrigation.',
    climate: 'Warm, sunny weather with high humidity for growth and cooler, drier weather before harvest to build sugar.',
    soil: 'Deep, well-drained loams and clay-loams; good drainage prevents lodging and root problems.',
    season: 'Main planting about January–March; some regions plant in other months — follow the factory zone advice.',
    seed: 'Use healthy, disease-free seed cane (setts) of recommended varieties, preferably from a certified source.',
    water: 'Needs regular irrigation, especially at tillering and grand growth; avoid stress and waterlogging.',
    nutrients: 'Needs nitrogen, phosphorus and potassium, and organic manure; apply in splits per soil test.',
    harvest: 'Harvest at proper maturity as advised by the factory; cut close to the ground and deliver quickly.',
    storage: 'Cane loses sugar after cutting — crush as soon as possible.'
  },
  te: {
    overview: 'చెరకు కోస్తా, ఉత్తర కోస్తా ఆంధ్రప్రదేశ్‌లో నీటి పారుదలతో సాగయ్యే దీర్ఘకాలిక (సుమారు 10–14 నెలలు) వాణిజ్య పంట.',
    climate: 'పెరుగుదలకు వెచ్చని, ఎండ, తేమ వాతావరణం; చక్కెర పెరగడానికి కోతకు ముందు చల్లని, పొడి వాతావరణం.',
    soil: 'లోతైన, నీరు ఇంకే ఒండ్రు, బంక ఒండ్రు నేలలు; మంచి నీటి పారుదల వల్ల పంట పడిపోవడం, వేరు సమస్యలు తగ్గుతాయి.',
    season: 'ప్రధానంగా జనవరి–మార్చిలో నాటుతారు; కొన్ని ప్రాంతాల్లో ఇతర నెలల్లో కూడా — ఫ్యాక్టరీ జోన్ సూచనలు పాటించండి.',
    seed: 'సిఫారసు చేసిన రకాల ఆరోగ్యమైన, తెగుళ్లు లేని విత్తన చెరకు ముక్కలను (ధృవీకరించిన వనరు నుండి) వాడండి.',
    water: 'పిలకలు వేసే, ఎదిగే దశల్లో క్రమంగా నీరు అవసరం; నీటి ఎద్దడి, నీరు నిలవడం వద్దు.',
    nutrients: 'నత్రజని, భాస్వరం, పొటాష్, సేంద్రియ ఎరువు అవసరం; భూసార పరీక్ష ప్రకారం విడతలుగా వేయండి.',
    harvest: 'ఫ్యాక్టరీ సూచించిన పక్వతలో, భూమికి దగ్గరగా కోసి త్వరగా చేర్చండి.',
    storage: 'కోసిన తర్వాత చెరకులో చక్కెర తగ్గుతుంది — వీలైనంత త్వరగా క్రషింగ్‌కు పంపండి.'
  },
  diseases: [
    { en: 'Red rot', te: 'ఎర్ర కుళ్లు తెగులు', sci: 'Colletotrichum falcatum' },
    { en: 'Smut (whip smut)', te: 'కొరడా తెగులు', sci: 'Sporisorium scitamineum' },
    { en: 'Wilt', te: 'వడలు తెగులు', sci: 'Fusarium spp. complex' },
    { en: 'Grassy shoot', te: 'గడ్డి దుబ్బు తెగులు', sci: 'Sugarcane grassy shoot phytoplasma' }
  ],
  pests: [
    { en: 'Early shoot borer', te: 'మొవ్వు తొలుచు పురుగు', sci: 'Chilo infuscatellus' },
    { en: 'Internode borer', te: 'కణుపు తొలుచు పురుగు', sci: 'Chilo sacchariphagus' },
    { en: 'Woolly aphid', te: 'ఉన్ని పేనుబంక', sci: 'Ceratovacuna lanigera' }
  ]
},
{
  id: 'wheat', emoji: '🌿', col: ['#f4e6b3', '#c9a84c'], cat: 'cereal', sci: 'Triticum aestivum',
  name: { en: 'Wheat', te: 'గోధుమ' }, kc: [0.3, 1.15, 0.25], days: [7, 14, 35, 65, 90, 115, 125],
  cal: { sow: [10, 11], grow: [12, 1], har: [2, 3] },
  part: { fruit: { en: 'Ear (grain)', te: 'వెన్ను (గింజలు)' } },
  en: {
    overview: 'Wheat is a cool-season rabi cereal. It is grown on a small area in Andhra Pradesh compared with northern India; it is included here for completeness and learning.',
    climate: 'Cool weather during growth and warm, dry weather at ripening; heat at grain filling lowers yield.',
    soil: 'Well-drained loams and clay-loams.',
    season: 'Rabi: sowing October–November in suitable areas.',
    seed: 'Use varieties recommended for your zone; check with your KVK as suitability in AP is limited.',
    water: 'Critical stages are crown-root initiation, tillering, flowering and grain filling.',
    nutrients: 'Needs nitrogen, phosphorus and potassium in a stage-wise plan according to soil test.',
    harvest: 'Harvest when grains are hard and straw is dry and golden.',
    storage: 'Dry grain to safe moisture and store in clean, dry, pest-free containers.'
  },
  te: {
    overview: 'గోధుమ చల్లని కాలపు రబీ ధాన్యపు పంట. ఉత్తర భారతంతో పోలిస్తే ఆంధ్రప్రదేశ్‌లో తక్కువ విస్తీర్ణంలో సాగవుతుంది; నేర్చుకోవడానికి, సంపూర్ణత కోసం ఇక్కడ చేర్చాం.',
    climate: 'పెరుగుదల సమయంలో చల్లని, గింజ పక్వత సమయంలో వెచ్చని, పొడి వాతావరణం కావాలి; గింజ నిండే సమయంలో వేడి దిగుబడి తగ్గిస్తుంది.',
    soil: 'నీరు ఇంకే ఒండ్రు, బంక ఒండ్రు నేలలు.',
    season: 'రబీ: అనువైన ప్రాంతాల్లో అక్టోబర్–నవంబర్‌లో విత్తుతారు.',
    seed: 'మీ జోన్‌కు సిఫారసు చేసిన రకాలు వాడండి; ఏపీలో అనుకూలత పరిమితం కాబట్టి KVK ని సంప్రదించండి.',
    water: 'కిరీటపు వేరు ఏర్పడే, పిలక వేసే, పూత, గింజ నిండే దశలు కీలకం.',
    nutrients: 'భూసార పరీక్ష ప్రకారం దశల వారీగా నత్రజని, భాస్వరం, పొటాష్ ఇవ్వండి.',
    harvest: 'గింజలు గట్టిపడి, గడ్డి ఎండి బంగారు రంగులోకి వచ్చినప్పుడు కోయండి.',
    storage: 'గింజలను సురక్షిత తేమ వరకు ఆరబెట్టి శుభ్రమైన, పొడి, పురుగులు లేని పాత్రల్లో నిల్వ చేయండి.'
  },
  diseases: [
    { en: 'Rusts (yellow, brown, black)', te: 'తుప్పు తెగుళ్లు', sci: 'Puccinia spp.' },
    { en: 'Karnal bunt', te: 'కర్నాల్ బంట్', sci: 'Tilletia indica' },
    { en: 'Loose smut', te: 'కాటుక తెగులు', sci: 'Ustilago tritici' }
  ],
  pests: [
    { en: 'Aphids', te: 'పేనుబంక', sci: 'Sitobion avenae' },
    { en: 'Termites', te: 'చెదలు', sci: 'Odontotermes spp.' }
  ]
}
];
export const CROP_BY_ID = Object.fromEntries(CROPS.map(c => [c.id, c]));
export const CATS = ['cereal', 'cash', 'oilseed', 'fruit', 'vegetable', 'spice', 'fibre'];
