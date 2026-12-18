/**
 * Curated dataset of MSME & Business Growth Schemes with full EN / HI / GU localization.
 * Canonical keys (`categoryKey`, `stageKey`) ensure filters work identically across all languages.
 */

export const SCHEME_CATEGORY_KEYS = [
  'all',
  'credit',
  'subsidy',
  'startup',
  'women',
  'tech',
];

export const BUSINESS_STAGE_KEYS = [
  'all',
  'early',
  'micro',
  'small',
  'medium',
];

export const CATEGORY_LABELS = {
  en: {
    all: 'All',
    credit: 'Credit & Loans',
    subsidy: 'Subsidy & Grants',
    startup: 'Startup & Innovation',
    women: 'Women & Inclusive',
    tech: 'Tech & Export',
  },
  hi: {
    all: 'सभी',
    credit: 'ऋण और क्रेडिट',
    subsidy: 'सब्सिडी और अनुदान',
    startup: 'स्टार्टअप और नवाचार',
    women: 'महिला और समावेशी',
    tech: 'तकनीक और निर्यात',
  },
  gu: {
    all: 'બધા',
    credit: 'ધિરાણ અને લોન',
    subsidy: 'સબસિડી અને ગ્રાન્ટ',
    startup: 'સ્ટાર્ટઅપ અને નવીનતા',
    women: 'મહિલા અને સમાવેશી',
    tech: 'ટેકનોલોજી અને નિકાસ',
  },
  mr: {
    all: 'सर्व',
    credit: 'कर्ज आणि पतपुरवठा',
    subsidy: 'अनुदान आणि सबसिडी',
    startup: 'स्टार्टअप आणि नवकल्पना',
    women: 'महिला आणि समावेशक',
    tech: 'तंत्रज्ञान आणि निर्यात',
  },
  te: {
    all: 'అన్నీ',
    credit: 'రుణాలు & క్రెడిట్',
    subsidy: 'సబ్సిడీ & గ్రాంట్లు',
    startup: 'స్టార్టప్ & ఆవిష్కరణ',
    women: 'మహిళలు & సమ్మిళిత',
    tech: 'టెక్ & ఎగుమతి',
  },
};

export const STAGE_LABELS = {
  en: {
    all: 'All Stages',
    early: 'Idea / Early',
    micro: 'Micro Enterprise',
    small: 'Small Enterprise',
    medium: 'Medium Enterprise',
  },
  hi: {
    all: 'सभी चरण',
    early: 'विचार / शुरुआती',
    micro: 'सूक्ष्म उद्यम',
    small: 'लघु उद्यम',
    medium: 'मध्यम उद्यम',
  },
  gu: {
    all: 'બધા તબક્કા',
    early: 'વિચાર / શરૂઆતી',
    micro: 'સૂક્ષ્મ ઉદ્યોગ',
    small: 'લઘુ ઉદ્યોગ',
    medium: 'મધ્યમ ઉદ્યોગ',
  },
  mr: {
    all: 'सर्व टप्पे',
    early: 'कल्पना / सुरुवातीचा',
    micro: 'सूक्ष्म उद्योग',
    small: 'लघु उद्योग',
    medium: 'मध्यम उद्योग',
  },
  te: {
    all: 'అన్ని దశలు',
    early: 'ఆలోచన / ప్రారంభ దశ',
    micro: 'సూక్ష్మ సంస్థ',
    small: 'చిన్న సంస్థ',
    medium: 'మధ్యతరహా సంస్థ',
  },
};

export const schemesData = [
  {
    id: 'mudra-pmmy',
    categoryKey: 'credit',
    stageKey: 'micro',
    featured: true,
    turnaroundDaysNumeric: 7,
    officialUrl: 'https://www.mudra.org.in/',
    en: {
      title: 'Pradhan Mantri MUDRA Yojana (PMMY)',
      shortTitle: 'PM MUDRA Loan',
      ministry: 'Ministry of Finance',
      maxBenefit: 'Up to ₹10 Lakh',
      interestRate: '8.5% – 11.5% p.a.',
      collateralRequired: 'Collateral-Free',
      turnaroundDays: '7–14 Working Days',
      summary:
        'Collateral-free working capital and term loans across Shishu, Kishore, and Tarun categories for non-corporate micro enterprises.',
      eligibility: [
        'Indian citizen owning a non-farm income-generating micro business',
        'Manufacturing, trading, or service sector units including allied agriculture',
        'Clean repayment track record with partner banks or NBFCs',
      ],
      documents: [
        'Aadhaar & PAN Card of proprietor/partners',
        'Udyam Registration Certificate',
        'Last 6 months bank statement & business address proof',
      ],
    },
    hi: {
      title: 'प्रधानमंत्री मुद्रा योजना (PMMY)',
      shortTitle: 'पीएम मुद्रा ऋण',
      ministry: 'वित्त मंत्रालय',
      maxBenefit: '₹10 लाख तक',
      interestRate: '8.5% – 11.5% वार्षिक',
      collateralRequired: 'बिना गारंटी',
      turnaroundDays: '7–14 कार्य दिवस',
      summary:
        'गैर-कॉर्पोरेट सूक्ष्म उद्यमों के लिए शिशु, किशोर और तरुण श्रेणियों में बिना गारंटी कार्यशील पूंजी और टर्म ऋण।',
      eligibility: [
        'गैर-कृषि आय सृजित करने वाले सूक्ष्म व्यवसाय का भारतीय मालिक',
        'विनिर्माण, व्यापार या सेवा क्षेत्र इकाइयाँ (संबद्ध कृषि सहित)',
        'बैंक या NBFC के साथ स्वच्छ पुनर्भुगतान रिकॉर्ड',
      ],
      documents: [
        'मालिक/साझेदारों का आधार और पैन कार्ड',
        'उद्यम पंजीकरण प्रमाणपत्र',
        'पिछले 6 माह का बैंक स्टेटमेंट व व्यवसाय पता प्रमाण',
      ],
    },
    gu: {
      title: 'પ્રધાનમંત્રી મુદ્રા યોજના (PMMY)',
      shortTitle: 'પીએમ મુદ્રા લોન',
      ministry: 'નાણાં મંત્રાલય',
      maxBenefit: '₹10 લાખ સુધી',
      interestRate: '8.5% – 11.5% વાર્ષિક',
      collateralRequired: 'જામીનગીરી વિના',
      turnaroundDays: '7–14 કાર્યદિવસ',
      summary:
        'સૂક્ષ્મ ઉદ્યોગો માટે શિશુ, કિશોર અને તરુણ શ્રેણીઓમાં જામીનગીરી વિના કાર્યકારી મૂડી અને ટર્મ લોન.',
      eligibility: [
        'બિન-કૃષિ આવક ઊભી કરતો સૂક્ષ્મ વ્યવસાય ધરાવતા ભારતીય નાગરિક',
        'ઉત્પાદન, વેપાર અથવા સેવા ક્ષેત્રના એકમો',
        'બેંક અથવા NBFC સાથે સ્વચ્છ ચુકવણી ઇતિહાસ',
      ],
      documents: [
        'માલિક/ભાગીદારોનું આધાર અને પાન કાર્ડ',
        'ઉદ્યમ નોંધણી પ્રમાણપત્ર',
        'છેલ્લા 6 મહિનાનું બેંક સ્ટેટમેન્ટ અને વ્યવસાય સરનામાંનો પુરાવો',
      ],
    },
    mr: {
      title: 'प्रधानमंत्री मुद्रा योजना (PMMY)',
      shortTitle: 'पीएम मुद्रा कर्ज',
      ministry: 'अर्थ मंत्रालय',
      maxBenefit: '₹10 लाखांपर्यंत',
      interestRate: '8.5% – 11.5% वार्षिक',
      collateralRequired: 'विना-तारण',
      turnaroundDays: '7–14 कामकाजाचे दिवस',
      summary:
        'गैर-कॉर्पोरेट सूक्ष्म उद्योगांसाठी शिशु, किशोर आणि तरुण श्रेणींमध्ये विना-तारण खेळते भांडवल व मुदत कर्ज.',
      eligibility: [
        'बिगर-शेती उत्पन्न देणाऱ्या सूक्ष्म व्यवसायाचा भारतीय मालक',
        'उत्पादन, व्यापार किंवा सेवा क्षेत्रातील घटक (पूरक कृषीसह)',
        'भागीदार बँक किंवा NBFC कडे स्वच्छ परतफेड इतिहास',
      ],
      documents: [
        'मालक/भागीदारांचे आधार आणि पॅन कार्ड',
        'उद्यम नोंदणी प्रमाणपत्र',
        'मागील 6 महिन्यांचे बँक स्टेटमेंट व व्यवसायाच्या पत्त्याचा पुरावा',
      ],
    },
    te: {
      title: 'ప్రధాన మంత్రి ముద్రా యోజన (PMMY)',
      shortTitle: 'పీఎం ముద్రా రుణం',
      ministry: 'ఆర్థిక మంత్రిత్వ శాఖ',
      maxBenefit: '₹10 లక్షల వరకు',
      interestRate: '8.5% – 11.5% వార్షిక',
      collateralRequired: 'పూచీకత్తు లేకుండా',
      turnaroundDays: '7–14 పని దినాలు',
      summary:
        'కార్పొరేట్ యేతర సూక్ష్మ సంస్థల కోసం శిశు, కిషోర్ మరియు తరుణ్ విభాగాలలో పూచీకత్తు లేని వర్కింగ్ క్యాపిటల్ మరియు టర్మ్ రుణాలు.',
      eligibility: [
        'వ్యవసాయేతర ఆదాయాన్ని ఇచ్చే సూక్ష్మ వ్యాపారం కలిగిన భారతీయ పౌరుడు',
        'తయారీ, వ్యాపారం లేదా సేవా రంగ యూనిట్లు',
        'భాగస్వామ్య బ్యాంకులు లేదా NBFCలతో మంచి తిరిగి చెల్లింపు రికార్డు',
      ],
      documents: [
        'యజమాని/భాగస్వాముల ఆధార్ & పాన్ కార్డ్',
        'ఉద్యమ్ నమోదు ధృవీకరణ పత్రం',
        'గత 6 నెలల బ్యాంక్ స్టేట్‌మెంట్ & వ్యాపార చిరునామా రుజువు',
      ],
    },
  },
  {
    id: 'cgtmse-guarantee',
    categoryKey: 'credit',
    stageKey: 'small',
    featured: true,
    turnaroundDaysNumeric: 15,
    officialUrl: 'https://www.cgtmse.in/',
    en: {
      title: 'CGTMSE Credit Guarantee Scheme',
      shortTitle: 'CGTMSE Guarantee',
      ministry: 'Ministry of MSME & SIDBI',
      maxBenefit: 'Up to ₹5 Crore',
      interestRate: 'Bank MCLR + Spread',
      collateralRequired: 'Zero Third-Party Collateral',
      turnaroundDays: '15–21 Working Days',
      summary:
        'Enables Micro and Small Enterprises to secure institutional credit up to ₹5 Crore without pledging personal collateral or third-party guarantees.',
      eligibility: [
        'New or existing Micro & Small Enterprises in manufacturing or services',
        'Valid Udyam Registration Number',
        'Viable project report vetted by a Member Lending Institution (MLI)',
      ],
      documents: [
        'Udyam Registration & Business PAN',
        'Detailed Project Report (DPR) & 2-year projections',
        'Audited financials / GST returns (if existing unit)',
      ],
    },
    hi: {
      title: 'CGTMSE क्रेडिट गारंटी योजना',
      shortTitle: 'CGTMSE गारंटी',
      ministry: 'MSME मंत्रालय व SIDBI',
      maxBenefit: '₹5 करोड़ तक',
      interestRate: 'बैंक MCLR + स्प्रेड',
      collateralRequired: 'शून्य तृतीय-पक्ष गारंटी',
      turnaroundDays: '15–21 कार्य दिवस',
      summary:
        'सूक्ष्म और लघु उद्यमों को व्यक्तिगत संपत्ति गिरवी रखे बिना ₹5 करोड़ तक का संस्थागत ऋण प्राप्त करने में सक्षम बनाता है।',
      eligibility: [
        'विनिर्माण या सेवाओं में नए या मौजूदा सूक्ष्म व लघु उद्यम',
        'मान्य उद्यम पंजीकरण संख्या',
        'सदस्य ऋणदाता संस्थान द्वारा अनुमोदित व्यवहार्य प्रोजेक्ट रिपोर्ट',
      ],
      documents: [
        'उद्यम पंजीकरण और व्यवसाय पैन',
        'विस्तृत प्रोजेक्ट रिपोर्ट (DPR) और 2-वर्षीय अनुमान',
        'ऑडिटेड वित्तीय विवरण / GST रिटर्न',
      ],
    },
    gu: {
      title: 'CGTMSE ક્રેડિટ ગેરંટી યોજના',
      shortTitle: 'CGTMSE ગેરંટી',
      ministry: 'MSME મંત્રાલય અને SIDBI',
      maxBenefit: '₹5 કરોડ સુધી',
      interestRate: 'બેંક MCLR + સ્પ્રેડ',
      collateralRequired: 'જામીનગીરી વિના',
      turnaroundDays: '15–21 કાર્યદિવસ',
      summary:
        'સૂક્ષ્મ અને લઘુ ઉદ્યોગોને અંગત મિલકત ગીરો મૂક્યા વિના ₹5 કરોડ સુધીનું સંસ્થાકીય ધિરાણ મેળવવામાં મદદ કરે છે.',
      eligibility: [
        'ઉત્પાદન અથવા સેવા ક્ષેત્રના નવા કે હાલના સૂક્ષ્મ અને લઘુ ઉદ્યોગો',
        'માન્ય ઉદ્યમ નોંધણી નંબર',
        'સભ્ય ધિરાણ સંસ્થા દ્વારા ચકાસાયેલ પ્રોજેક્ટ રિપોર્ટ',
      ],
      documents: [
        'ઉદ્યમ નોંધણી અને વ્યવસાય પાન',
        'વિગતવાર પ્રોજેક્ટ રિપોર્ટ (DPR) અને 2-વર્ષનો અંદાજ',
        'ઓડિટેડ હિસાબો / GST રિટર્ન',
      ],
    },
    mr: {
      title: 'CGTMSE क्रेडिट गॅरंटी योजना',
      shortTitle: 'CGTMSE गॅरंटी',
      ministry: 'MSME मंत्रालय व SIDBI',
      maxBenefit: '₹5 कोटींपर्यंत',
      interestRate: 'बँक MCLR + स्प्रेड',
      collateralRequired: 'शून्य तृतीय-पक्ष तारण',
      turnaroundDays: '15–21 कामकाजाचे दिवस',
      summary:
        'सूक्ष्म आणि लघु उद्योगांना वैयक्तिक मालमत्ता गहाण न ठेवता ₹5 कोटींपर्यंत संस्थात्मक कर्ज मिळवून देते.',
      eligibility: [
        'उत्पादन किंवा सेवा क्षेत्रातील नवीन किंवा सध्याचे सूक्ष्म व लघु उद्योग',
        'वैध उद्यम नोंदणी क्रमांक',
        'सदस्य कर्ज संस्थेद्वारे मंजूर व्यवहार्य प्रकल्प अहवाल',
      ],
      documents: [
        'उद्यम नोंदणी आणि व्यवसायाचे पॅन',
        'सविस्तर प्रकल्प अहवाल (DPR) व 2-वर्षांचे अंदाज',
        'ऑडिट केलेले आर्थिक विवरण / GST रिटर्न',
      ],
    },
    te: {
      title: 'CGTMSE క్రెడిట్ గ్యారెంటీ పథకం',
      shortTitle: 'CGTMSE గ్యారెంటీ',
      ministry: 'MSME మంత్రిత్వ శాఖ & SIDBI',
      maxBenefit: '₹5 కోట్ల వరకు',
      interestRate: 'బ్యాంక్ MCLR + స్ప్రెడ్',
      collateralRequired: 'మూడవ పక్ష పూచీకత్తు లేదు',
      turnaroundDays: '15–21 పని దినాలు',
      summary:
        'సూక్ష్మ మరియు చిన్న సంస్థలు వ్యక్తిగత ఆస్తిని తాకట్టు పెట్టకుండానే ₹5 కోట్ల వరకు సంస్థాగత రుణం పొందడానికి వీలు కల్పిస్తుంది.',
      eligibility: [
        'తయారీ లేదా సేవా రంగంలోని కొత్త లేదా ప్రస్తుత సూక్ష్మ & చిన్న సంస్థలు',
        'చెల్లుబాటు అయ్యే उद्यమ్ (Udyam) నమోదు సంఖ్య',
        'సభ్య రుణ సంస్థ ఆమోదించిన ప్రాజెక్ట్ నివేదిక',
      ],
      documents: [
        'ఉద్యమ్ నమోదు & వ్యాపార పాన్',
        'వివరణాత్మక ప్రాజెక్ట్ నివేదిక (DPR) & 2-సంవత్సరాల అంచనాలు',
        'ఆడిట్ చేసిన ఆర్థిక నివేదికలు / GST రిటర్నులు',
      ],
    },
  },
  {
    id: 'pmegp-subsidy',
    categoryKey: 'subsidy',
    stageKey: 'early',
    featured: true,
    turnaroundDaysNumeric: 21,
    officialUrl: 'https://www.kviconline.gov.in/pmegpeportal/',
    en: {
      title: 'Prime Minister Employment Generation Programme (PMEGP)',
      shortTitle: 'PMEGP Margin Subsidy',
      ministry: 'Ministry of MSME (KVIC)',
      maxBenefit: '15% – 35% Subsidy',
      interestRate: 'Project Loan Linked',
      collateralRequired: 'As per RBI MSME Norms',
      turnaroundDays: '21–30 Working Days',
      summary:
        'Credit-linked subsidy program providing 15% to 35% margin money grant on project costs up to ₹50 Lakh in manufacturing and ₹20 Lakh in services.',
      eligibility: [
        'Individuals aged 18+ setting up a new micro enterprise',
        'Minimum 8th pass required for projects above ₹10 Lakh (manufacturing)',
        'Existing units that have availed other central subsidies are ineligible',
      ],
      documents: [
        'Aadhaar, PAN, and Educational Qualification Certificate',
        'Project Report & EDP Training Certificate',
        'Rural/Urban area certificate & category certificate if applicable',
      ],
    },
    hi: {
      title: 'प्रधानमंत्री रोजगार सृजन कार्यक्रम (PMEGP)',
      shortTitle: 'PMEGP मार्जिन सब्सिडी',
      ministry: 'MSME मंत्रालय (KVIC)',
      maxBenefit: '15% – 35% सब्सिडी',
      interestRate: 'प्रोजेक्ट ऋण से जुड़ा',
      collateralRequired: 'RBI MSME मानदंडानुसार',
      turnaroundDays: '21–30 कार्य दिवस',
      summary:
        'विनिर्माण में ₹50 लाख और सेवाओं में ₹20 लाख तक की परियोजना लागत पर 15% से 35% मार्जिन मनी सब्सिडी अनुदान।',
      eligibility: [
        'नया सूक्ष्म उद्यम स्थापित करने वाले 18+ आयु के व्यक्ति',
        '₹10 लाख से अधिक (विनिर्माण) परियोजनाओं हेतु न्यूनतम 8वीं पास',
        'अन्य केंद्रीय सब्सिडी ले चुकी मौजूदा इकाइयाँ पात्र नहीं हैं',
      ],
      documents: [
        'आधार, पैन और शैक्षिक योग्यता प्रमाणपत्र',
        'प्रोजेक्ट रिपोर्ट और EDP प्रशिक्षण प्रमाणपत्र',
        'ग्रामीण/शहरी क्षेत्र प्रमाणपत्र व लागू हो तो श्रेणी प्रमाणपत्र',
      ],
    },
    gu: {
      title: 'પ્રધાનમંત્રી રોજગાર સર્જન કાર્યક્રમ (PMEGP)',
      shortTitle: 'PMEGP માર્જિન સબસિડી',
      ministry: 'MSME મંત્રાલય (KVIC)',
      maxBenefit: '15% – 35% સબસિડી',
      interestRate: 'પ્રોજેક્ટ લોન આધારિત',
      collateralRequired: 'RBI MSME નિયમ મુજબ',
      turnaroundDays: '21–30 કાર્યદિવસ',
      summary:
        'ઉત્પાદનમાં ₹50 લાખ અને સેવાઓમાં ₹20 લાખ સુધીના પ્રોજેક્ટ ખર્ચ પર 15% થી 35% માર્જિન મની સબસિડી.',
      eligibility: [
        'નવો સૂક્ષ્મ ઉદ્યોગ સ્થાપતા 18+ વર્ષના નાગરિકો',
        '₹10 લાખથી વધુ (ઉત્પાદન) પ્રોજેક્ટ માટે ઓછામાં ઓછું 8 ધોરણ પાસ',
        'અગાઉ અન્ય કેન્દ્રીય સબસિડી મેળવેલ એકમો પાત્ર નથી',
      ],
      documents: [
        'આધાર, પાન અને શૈક્ષણિક લાયકાત પ્રમાણપત્ર',
        'પ્રોજેક્ટ રિપોર્ટ અને EDP તાલીમ પ્રમાણપત્ર',
        'ગ્રામીણ/શહેરી વિસ્તાર પ્રમાણપત્ર',
      ],
    },
    mr: {
      title: 'प्रधानमंत्री रोजगार निर्मिती कार्यक्रम (PMEGP)',
      shortTitle: 'PMEGP मार्जिन अनुदान',
      ministry: 'MSME मंत्रालय (KVIC)',
      maxBenefit: '15% – 35% अनुदान',
      interestRate: 'प्रकल्प कर्जाशी संलग्न',
      collateralRequired: 'RBI MSME नियमांनुसार',
      turnaroundDays: '21–30 कामकाजाचे दिवस',
      summary:
        'उत्पादनात ₹50 लाख व सेवांमध्ये ₹20 लाखांपर्यंतच्या प्रकल्प खर्चावर 15% ते 35% मार्जिन मनी अनुदान.',
      eligibility: [
        'नवीन सूक्ष्म उद्योग सुरू करणाऱ्या 18+ वयोगटातील व्यक्ती',
        '₹10 लाखांपेक्षा अधिक (उत्पादन) प्रकल्पांसाठी किमान 8 वी उत्तीर्ण',
        'इतर केंद्रीय अनुदान घेतलेले विद्यमान घटक अपात्र आहेत',
      ],
      documents: [
        'आधार, पॅन आणि शैक्षणिक पात्रता प्रमाणपत्र',
        'प्रकल्प अहवाल आणि EDP प्रशिक्षण प्रमाणपत्र',
        'ग्रामीण/शहरी क्षेत्र प्रमाणपत्र व लागू असल्यास वर्ग प्रमाणपत्र',
      ],
    },
    te: {
      title: 'ప్రధాన మంత్రి ఉపాధి కల్పన కార్యక్రమం (PMEGP)',
      shortTitle: 'PMEGP మార్జిన్ సబ్సిడీ',
      ministry: 'MSME మంత్రిత్వ శాఖ (KVIC)',
      maxBenefit: '15% – 35% సబ్సిడీ',
      interestRate: 'ప్రాజెక్ట్ లోన్ ఆధారితం',
      collateralRequired: 'RBI MSME నిబంధనల ప్రకారం',
      turnaroundDays: '21–30 పని దినాలు',
      summary:
        'తయారీలో ₹50 లక్షలు మరియు సేవలలో ₹20 లక్షల వరకు ప్రాజెక్ట్ ఖర్చులపై 15% నుండి 35% వరకు మార్జిన్ మనీ సబ్సిడీ గ్రాంట్.',
      eligibility: [
        'కొత్త సూక్ష్మ సంస్థను స్థాపించే 18+ సంవత్సరాల వ్యక్తులు',
        '₹10 లక్షలకు మించిన (తయారీ) ప్రాజెక్టులకు కనీసం 8వ తరగతి ఉత్తీర్ణత',
        'ఇతర కేంద్ర సబ్సిడీలు పొందిన ప్రస్తుత యూనిట్లు అర్హులు కాదు',
      ],
      documents: [
        'ఆధార్, పాన్ మరియు విద్యార్హత ధృవీకరణ పత్రం',
        'ప్రాజెక్ట్ నివేదిక & EDP శిక్షణ సర్టిఫికెట్',
        'గ్రామీణ/పట్టణ ప్రాంత ధృవీకరణ పత్రం',
      ],
    },
  },
  {
    id: 'startup-india-seed',
    categoryKey: 'startup',
    stageKey: 'early',
    featured: false,
    turnaroundDaysNumeric: 30,
    officialUrl: 'https://seedfund.startupindia.gov.in/',
    en: {
      title: 'Startup India Seed Fund Scheme (SISFS)',
      shortTitle: 'Startup Seed Fund',
      ministry: 'DPIIT, Ministry of Commerce',
      maxBenefit: 'Up to ₹50 Lakh',
      interestRate: 'Grant / Debt Convertible',
      collateralRequired: 'Collateral-Free',
      turnaroundDays: '30–45 Working Days',
      summary:
        'Financial assistance for proof of concept, prototype development, product trials, and market entry routed through DPIIT-approved incubators.',
      eligibility: [
        'DPIIT-recognized startup incorporated not more than 2 years ago',
        'Technology-enabled or innovative product/service with market scalability',
        'At least 51% Indian promoter shareholding',
      ],
      documents: [
        'DPIIT Startup Recognition Certificate',
        'Pitch Deck & Proof-of-Concept milestone plan',
        'Certificate of Incorporation & Cap Table',
      ],
    },
    hi: {
      title: 'स्टार्टअप इंडिया सीड फंड योजना (SISFS)',
      shortTitle: 'स्टार्टअप सीड फंड',
      ministry: 'DPIIT, वाणिज्य मंत्रालय',
      maxBenefit: '₹50 लाख तक',
      interestRate: 'अनुदान / परिवर्तनीय ऋण',
      collateralRequired: 'बिना गारंटी',
      turnaroundDays: '30–45 कार्य दिवस',
      summary:
        'DPIIT-अनुमोदित इनक्यूबेटरों के माध्यम से प्रोटोटाइप विकास, उत्पाद परीक्षण और बाजार प्रवेश के लिए वित्तीय सहायता।',
      eligibility: [
        'DPIIT-मान्यता प्राप्त स्टार्टअप जिसकी स्थापना 2 वर्ष से कम पुरानी हो',
        'बाजार विस्तार क्षमता वाला नवोन्मेषी उत्पाद या सेवा',
        'न्यूनतम 51% भारतीय प्रमोटर हिस्सेदारी',
      ],
      documents: [
        'DPIIT स्टार्टअप मान्यता प्रमाणपत्र',
        'पिच डेक और प्रूफ-ऑफ-कॉन्सेप्ट योजना',
        'निगमन प्रमाणपत्र व शेयरहोल्डिंग विवरण',
      ],
    },
    gu: {
      title: 'સ્ટાર્ટઅપ ઇન્ડિયા સીડ ફંડ યોજના (SISFS)',
      shortTitle: 'સ્ટાર્ટઅપ સીડ ફંડ',
      ministry: 'DPIIT, વાણિજ્ય મંત્રાલય',
      maxBenefit: '₹50 લાખ સુધી',
      interestRate: 'ગ્રાન્ટ / કન્વર્ટિબલ લોન',
      collateralRequired: 'જામીનગીરી વિના',
      turnaroundDays: '30–45 કાર્યદિવસ',
      summary:
        'DPIIT-માન્ય ઇન્ક્યુબેટર્સ દ્વારા પ્રોટોટાઇપ વિકાસ, પ્રોડક્ટ ટ્રાયલ અને બજાર પ્રવેશ માટે નાણાકીય સહાય.',
      eligibility: [
        '2 વર્ષથી ઓછા સમયમાં સ્થપાયેલ DPIIT-માન્ય સ્ટાર્ટઅપ',
        'વિસ્તરણ ક્ષમતા ધરાવતું નવીન ઉત્પાદન અથવા સેવા',
        'ઓછામાં ઓછો 51% ભારતીય પ્રમોટર હિસ્સો',
      ],
      documents: [
        'DPIIT સ્ટાર્ટઅપ માન્યતા પ્રમાણપત્ર',
        'પિચ ડેક અને પ્રૂફ-ઓફ-કોન્સેપ્ટ પ્લાન',
        'ઇનકોર્પોરેશન સર્ટિફિકેટ',
      ],
    },
    mr: {
      title: 'स्टार्टअप इंडिया सीड फंड योजना (SISFS)',
      shortTitle: 'स्टार्टअप सीड फंड',
      ministry: 'DPIIT, वाणिज्य मंत्रालय',
      maxBenefit: '₹50 लाखांपर्यंत',
      interestRate: 'अनुदान / परिवर्तनीय कर्ज',
      collateralRequired: 'विना-तारण',
      turnaroundDays: '30–45 कामकाजाचे दिवस',
      summary:
        'DPIIT-मान्य इनक्यूबेटरमार्फत प्रोटोटाइप विकास, उत्पादन चाचणी आणि बाजार प्रवेशासाठी आर्थिक सहाय्य.',
      eligibility: [
        '2 वर्षांपेक्षा कमी कालावधीत स्थापन झालेला DPIIT-मान्य स्टार्टअप',
        'बाजार विस्तार क्षमता असलेले नाविन्यपूर्ण उत्पादन किंवा सेवा',
        'किमान 51% भारतीय प्रवर्तक हिस्सा',
      ],
      documents: [
        'DPIIT स्टार्टअप मान्यता प्रमाणपत्र',
        'पिच डेक आणि प्रूफ-ऑफ-कॉन्सेप्ट योजना',
        'स्थापना प्रमाणपत्र व शेअरहोल्डिंग तपशील',
      ],
    },
    te: {
      title: 'స్టార్టప్ ఇండియా సీడ్ ఫండ్ పథకం (SISFS)',
      shortTitle: 'స్టార్టప్ సీడ్ ఫండ్',
      ministry: 'DPIIT, వాణిజ్య మంత్రిత్వ శాఖ',
      maxBenefit: '₹50 లక్షల వరకు',
      interestRate: 'గ్రాంట్ / కన్వర్టిబుల్ రుణం',
      collateralRequired: 'పూచీకత్తు లేదు',
      turnaroundDays: '30–45 పని దినాలు',
      summary:
        'DPIIT ఆమోదించిన ఇంక్యుబేటర్ల ద్వారా ప్రోటోటైప్ అభివృద్ధి, ఉత్పత్తి పరీక్షలు మరియు మార్కెట్ ప్రవేశానికి ఆర్థిక సహాయం.',
      eligibility: [
        '2 సంవత్సరాల లోపు స్థాపించబడిన DPIIT గుర్తింపు పొందిన స్టార్టప్',
        'మార్కెట్ విస్తరణ సామర్థ్యం గల వినూత్న ఉత్పత్తి లేదా సేవ',
        'కనీసం 51% భారతీయ ప్రమోటర్ వాటా',
      ],
      documents: [
        'DPIIT స్టార్టప్ గుర్తింపు సర్టిఫికెట్',
        'పిచ్ డెక్ & ప్రూఫ్-ఆఫ్-కాన్సెప్ట్ ప్రణాళిక',
        'ఇన్‌కార్పొరేషన్ సర్టిఫికెట్',
      ],
    },
  },
  {
    id: 'stand-up-india',
    categoryKey: 'women',
    stageKey: 'small',
    featured: false,
    turnaroundDaysNumeric: 14,
    officialUrl: 'https://www.standupmitra.in/',
    en: {
      title: 'Stand-Up India Greenfield Enterprise Loan',
      shortTitle: 'Stand-Up India',
      ministry: 'Department of Financial Services',
      maxBenefit: '₹10 Lakh – ₹1 Crore',
      interestRate: 'Base Rate + 3% Max',
      collateralRequired: 'Covered via CGSSI',
      turnaroundDays: '14–21 Working Days',
      summary:
        'Composite term loan and working capital support for greenfield enterprises led by Women Entrepreneurs or SC/ST founders.',
      eligibility: [
        'Woman or SC/ST entrepreneur aged 18+ establishing a greenfield enterprise',
        'Non-individual enterprises must hold 51%+ equity by Woman/SC/ST promoter',
        'Applicant must not be in default with any bank or financial institution',
      ],
      documents: [
        'Identity, Address & Category/Shareholding Proof',
        'Greenfield Project Report & Machinery Quotations',
        'Udyam Registration & Premises Lease/Ownership Deed',
      ],
    },
    hi: {
      title: 'स्टैंड-अप इंडिया ग्रीनफील्ड उद्यम ऋण',
      shortTitle: 'स्टैंड-अप इंडिया',
      ministry: 'वित्तीय सेवा विभाग',
      maxBenefit: '₹10 लाख – ₹1 करोड़',
      interestRate: 'बेस रेट + अधिकतम 3%',
      collateralRequired: 'CGSSI द्वारा कवर',
      turnaroundDays: '14–21 कार्य दिवस',
      summary:
        'महिला उद्यमियों या SC/ST संस्थापकों द्वारा स्थापित नए ग्रीनफील्ड उद्यमों के लिए टर्म लोन और कार्यशील पूंजी सहायता।',
      eligibility: [
        'नया उद्यम स्थापित करने वाली 18+ आयु की महिला या SC/ST उद्यमी',
        'गैर-व्यक्तिगत उद्यम में महिला/SC/ST प्रमोटर की 51%+ हिस्सेदारी',
        'किसी बैंक या वित्तीय संस्थान में डिफ़ॉल्ट रिकॉर्ड न हो',
      ],
      documents: [
        'पहचान, पता और श्रेणी/हिस्सेदारी प्रमाण',
        'प्रोजेक्ट रिपोर्ट व मशीनरी कोटेशन',
        'उद्यम पंजीकरण और परिसर लीज/स्वामित्व दस्तावेज़',
      ],
    },
    gu: {
      title: 'સ્ટેન્ડ-અપ ઇન્ડિયા ગ્રીનફિલ્ડ ઉદ્યોગ લોન',
      shortTitle: 'સ્ટેન્ડ-અપ ઇન્ડિયા',
      ministry: 'નાણાકીય સેવા વિભાગ',
      maxBenefit: '₹10 લાખ – ₹1 કરોડ',
      interestRate: 'બેઝ રેટ + મહત્તમ 3%',
      collateralRequired: 'CGSSI દ્વારા સુરક્ષિત',
      turnaroundDays: '14–21 કાર્યદિવસ',
      summary:
        'મહિલા ઉદ્યોગસાહસિકો અથવા SC/ST સ્થાપકો દ્વારા શરૂ કરાયેલા નવા ઉદ્યોગો માટે ટર્મ લોન અને કાર્યકારી મૂડી સહાય.',
      eligibility: [
        'નવો ઉદ્યોગ સ્થાપતા 18+ વર્ષના મહિલા અથવા SC/ST ઉદ્યોગસાહસિક',
        'બિન-વ્યક્તિગત ઉદ્યોગમાં 51%+ હિસ્સો મહિલા/SC/ST પ્રમોટર પાસે હોવો જરૂરી',
        'કોઈપણ બેંકમાં ડિફોલ્ટ ન હોવો જોઈએ',
      ],
      documents: [
        'ઓળખ, સરનામું અને શ્રેણી/હિસ્સેદારી પુરાવો',
        'પ્રોજેક્ટ રિપોર્ટ અને મશીનરી ક્વોટેશન',
        'ઉદ્યમ નોંધણી અને જગ્યાના ભાડા/માલિકી દસ્તાવેજ',
      ],
    },
    mr: {
      title: 'स्टँड-अप इंडिया ग्रीनफील्ड उद्योग कर्ज',
      shortTitle: 'स्टँड-अप इंडिया',
      ministry: 'वित्तीय सेवा विभाग',
      maxBenefit: '₹10 लाख – ₹1 कोटी',
      interestRate: 'बेस रेट + कमाल 3%',
      collateralRequired: 'CGSSI द्वारे संरक्षित',
      turnaroundDays: '14–21 कामकाजाचे दिवस',
      summary:
        'महिला उद्योजक किंवा SC/ST संस्थापकांनी सुरू केलेल्या नवीन ग्रीनफील्ड उद्योगांसाठी मुदत कर्ज व खेळते भांडवल सहाय्य.',
      eligibility: [
        'नवीन उद्योग सुरू करणारे 18+ वयाचे महिला किंवा SC/ST उद्योजक',
        'गैर-वैयक्तिक उद्योगात महिला/SC/ST प्रवर्तकाची 51%+ हिस्सेदारी',
        'कोणत्याही बँकेत थकबाकीदार नसावा',
      ],
      documents: [
        'ओळख, पत्ता आणि प्रवर्ग/हिस्सेदारी पुरावा',
        'प्रकल्प अहवाल व यंत्रसामग्री कोटेशन',
        'उद्यम नोंदणी व जागेचे भाडे/मालकी दस्तऐवज',
      ],
    },
    te: {
      title: 'స్టాండ్-అప్ ఇండియా గ్రీన్‌ఫీల్డ్ ఎంటర్‌ప్రైజ్ రుణం',
      shortTitle: 'స్టాండ్-అప్ ఇండియా',
      ministry: 'ఆర్థిక సేవల విభాగం',
      maxBenefit: '₹10 లక్షలు – ₹1 కోటి',
      interestRate: 'బేస్ రేట్ + గరిష్టంగా 3%',
      collateralRequired: 'CGSSI ద్వారా కవర్ చేయబడింది',
      turnaroundDays: '14–21 పని దినాలు',
      summary:
        'మహిళా వ్యాపారవేత్తలు లేదా SC/ST స్థాపకులు ప్రారంభించే కొత్త గ్రీన్‌ఫీల్డ్ సంస్థలకు టర్మ్ లోన్ మరియు వర్కింగ్ క్యాపిటల్ సహాయం.',
      eligibility: [
        'కొత్త సంస్థను స్థాపించే 18+ సంవత్సరాల మహిళ లేదా SC/ST వ్యాపారవేత్త',
        'సంస్థలో మహిళ/SC/ST ప్రమోటర్‌కు 51%+ వాటా ఉండాలి',
        'ఏ బ్యాంకులోనూ డిఫాల్టర్‌గా ఉండకూడదు',
      ],
      documents: [
        'గుర్తింపు, చిరునామా & వర్గం/వాటా రుజువు',
        'గ్రీన్‌ఫీల్డ్ ప్రాజెక్ట్ నివేదిక & యంత్రాల కొటేషన్లు',
        'ఉద్యమ్ నమోదు & ప్రాంగణ లీజు/యాజమాన్య పత్రం',
      ],
    },
  },
  {
    id: 'msme-zed-champ',
    categoryKey: 'tech',
    stageKey: 'medium',
    featured: false,
    turnaroundDaysNumeric: 10,
    officialUrl: 'https://zed.msme.gov.in/',
    en: {
      title: 'MSME Sustainable (ZED) & Tech Upgradation',
      shortTitle: 'MSME ZED Certification',
      ministry: 'Ministry of MSME',
      maxBenefit: 'Up to 80% Fee Subsidy',
      interestRate: 'Direct Certification Grant',
      collateralRequired: 'Not Applicable',
      turnaroundDays: '10–15 Working Days',
      summary:
        'Zero Defect Zero Effect certification subsidy and handholding support helping MSMEs adopt lean quality systems, energy efficiency, and export readiness.',
      eligibility: [
        'Manufacturing MSME with valid Udyam Registration',
        '80% subsidy for Micro, 60% for Small, and 50% for Medium enterprises',
        'Additional 10% support for Women/SC/ST owned MSMEs',
      ],
      documents: [
        'Valid Udyam Registration Number',
        'Factory / Manufacturing compliance documents',
        'Basic quality & energy audit checklist',
      ],
    },
    hi: {
      title: 'MSME सस्टेनेबल (ZED) व तकनीकी उन्नयन',
      shortTitle: 'MSME ZED प्रमाणन',
      ministry: 'MSME मंत्रालय',
      maxBenefit: '80% तक शुल्क सब्सिडी',
      interestRate: 'सीधा प्रमाणन अनुदान',
      collateralRequired: 'लागू नहीं',
      turnaroundDays: '10–15 कार्य दिवस',
      summary:
        'MSME को गुणवत्ता प्रणाली, ऊर्जा दक्षता और निर्यात तैयारी अपनाने में मदद हेतु ज़ीरो डिफेक्ट ज़ीरो इफ़ेक्ट प्रमाणन सब्सिडी।',
      eligibility: [
        'मान्य उद्यम पंजीकरण वाला विनिर्माण MSME',
        'सूक्ष्म के लिए 80%, लघु के लिए 60% और मध्यम के लिए 50% सब्सिडी',
        'महिला/SC/ST स्वामित्व वाले MSME के लिए 10% अतिरिक्त सहायता',
      ],
      documents: [
        'मान्य उद्यम पंजीकरण संख्या',
        'फैक्ट्री / विनिर्माण अनुपालन दस्तावेज़',
        'बुनियादी गुणवत्ता व ऊर्जा ऑडिट सूची',
      ],
    },
    gu: {
      title: 'MSME સસ્ટેનેબલ (ZED) અને ટેક અપગ્રેડેશન',
      shortTitle: 'MSME ZED પ્રમાણપત્ર',
      ministry: 'MSME મંત્રાલય',
      maxBenefit: '80% સુધી ફી સબસિડી',
      interestRate: 'સીધી પ્રમાણપત્ર ગ્રાન્ટ',
      collateralRequired: 'લાગુ નથી',
      turnaroundDays: '10–15 કાર્યદિવસ',
      summary:
        'MSME ને ગુણવત્તા સુધારણા, ઊર્જા કાર્યક્ષમતા અને નિકાસ તૈયારી માટે ઝીરો ડિફેક્ટ ઝીરો ઇફેક્ટ પ્રમાણપત્ર સબસિડી.',
      eligibility: [
        'માન્ય ઉદ્યમ નોંધણી ધરાવતું ઉત્પાદન MSME',
        'સૂક્ષ્મ માટે 80%, લઘુ માટે 60% અને મધ્યમ માટે 50% સબસિડી',
        'મહિલા/SC/ST માલિકીના MSME માટે 10% વધારાની સહાય',
      ],
      documents: [
        'માન્ય ઉદ્યમ નોંધણી નંબર',
        'ફેક્ટરી / ઉત્પાદન દસ્તાવેજો',
        'મૂળભૂત ગુણવત્તા અને ઊર્જા ઓડિટ યાદી',
      ],
    },
    mr: {
      title: 'MSME सस्टेनेबल (ZED) व तंत्रज्ञान उन्नती',
      shortTitle: 'MSME ZED प्रमाणन',
      ministry: 'MSME मंत्रालय',
      maxBenefit: '80% पर्यंत शुल्क अनुदान',
      interestRate: 'थेट प्रमाणन अनुदान',
      collateralRequired: 'लागू नाही',
      turnaroundDays: '10–15 कामकाजाचे दिवस',
      summary:
        'MSME ना गुणवत्ता प्रणाली, ऊर्जा कार्यक्षमता आणि निर्यात सज्जता स्वीकारण्यासाठी झीरो डिफेक्ट झीरो इफेक्ट प्रमाणन अनुदान.',
      eligibility: [
        'वैध उद्यम नोंदणी असलेले उत्पादन MSME',
        'सूक्ष्मसाठी 80%, लघुसाठी 60% आणि मध्यमसाठी 50% अनुदान',
        'महिला/SC/ST मालकीच्या MSME साठी 10% अतिरिक्त मदत',
      ],
      documents: [
        'वैध उद्यम नोंदणी क्रमांक',
        'कारखाना / उत्पादन अनुपालन कागदपत्रे',
        'मूलभूत गुणवत्ता व ऊर्जा ऑडिट यादी',
      ],
    },
    te: {
      title: 'MSME సస్టైనబుల్ (ZED) & టెక్ అప్‌గ్రేడేషన్',
      shortTitle: 'MSME ZED సర్టిఫికేషన్',
      ministry: 'MSME మంత్రిత్వ శాఖ',
      maxBenefit: '80% వరకు ఫీజు సబ్సిడీ',
      interestRate: 'ప్రత్యక్ష సర్టిఫికేషన్ గ్రాంట్',
      collateralRequired: 'వర్తించదు',
      turnaroundDays: '10–15 పని దినాలు',
      summary:
        'MSMEలకు నాణ్యత వ్యవస్థలు, ఇంధన సామర్థ్యం మరియు ఎగుమతి సిద్ధత కోసం జీరో డిఫెక్ట్ జీరో ఎఫెక్ట్ సర్టిఫికేషన్ సబ్సిడీ.',
      eligibility: [
        'చెల్లుబాటు అయ్యే ఉద్యమ్ నమోదు కలిగిన తయారీ MSME',
        'సూక్ష్మకు 80%, చిన్నకు 60% మరియు మధ్యతరహాకు 50% సబ్సిడీ',
        'మహిళలు/SC/ST యాజమాన్యంలోని MSMEలకు అదనంగా 10% సహాయం',
      ],
      documents: [
        'చెల్లుబాటు అయ్యే ఉద్యమ్ నమోదు సంఖ్య',
        'ఫ్యాక్టరీ / తయారీ నిబంధనల పత్రాలు',
        'ప్రాథమిక నాణ్యత & ఇంధన ఆడిట్ చెక్‌లిస్ట్',
      ],
    },
  },
  {
    id: 'treds-invoice',
    categoryKey: 'tech',
    stageKey: 'small',
    featured: false,
    turnaroundDaysNumeric: 2,
    officialUrl: 'https://www.rxil.in/',
    en: {
      title: 'TReDS Receivables Financing Platform',
      shortTitle: 'TReDS Bill Discounting',
      ministry: 'RBI & Ministry of MSME',
      maxBenefit: 'Instant Working Capital',
      interestRate: 'Competitive Auction Rate',
      collateralRequired: 'Invoice-Backed (No Collateral)',
      turnaroundDays: '2–4 Working Days',
      summary:
        'Digital trade receivables discounting system allowing MSME suppliers to convert unpaid corporate/PSU invoices into immediate cash within 48 hours.',
      eligibility: [
        'Registered MSME supplier selling to large corporates or PSUs',
        'Valid Udyam Registration and GST compliance',
        'Verified trade invoice accepted by buyer on TReDS exchange',
      ],
      documents: [
        'Udyam Certificate & GSTIN',
        'Board Resolution / KYC for digital onboarding',
        'Approved B2B GST Invoices',
      ],
    },
    hi: {
      title: 'TReDS प्राप्य वित्तपोषण प्लेटफ़ॉर्म',
      shortTitle: 'TReDS बिल डिस्काउंटिंग',
      ministry: 'RBI और MSME मंत्रालय',
      maxBenefit: 'त्वरित कार्यशील पूंजी',
      interestRate: 'प्रतिस्पर्धी नीलामी दर',
      collateralRequired: 'चालान-आधारित (बिना गारंटी)',
      turnaroundDays: '2–4 कार्य दिवस',
      summary:
        'डिजिटल बिल डिस्काउंटिंग प्रणाली जो MSME आपूर्तिकर्ताओं को कॉर्पोरेट/PSU चालानों को 48 घंटों में नकदी में बदलने की सुविधा देती है।',
      eligibility: [
        'बड़ी कंपनियों या PSU को आपूर्ति करने वाला पंजीकृत MSME',
        'मान्य उद्यम पंजीकरण और GST अनुपालन',
        'TReDS पर खरीदार द्वारा स्वीकृत सत्यापित चालान',
      ],
      documents: [
        'उद्यम प्रमाणपत्र और GSTIN',
        'डिजिटल ऑनबोर्डिंग हेतु KYC दस्तावेज़',
        'स्वीकृत B2B GST चालान',
      ],
    },
    gu: {
      title: 'TReDS રિસીવેબલ્સ ફાઇનાન્સિંગ પ્લેટફોર્મ',
      shortTitle: 'TReDS બિલ ડિસ્કાઉન્ટિંગ',
      ministry: 'RBI અને MSME મંત્રાલય',
      maxBenefit: 'તાત્કાલિક કાર્યકારી મૂડી',
      interestRate: 'સ્પર્ધાત્મક હરાજી દર',
      collateralRequired: 'ઇન્વોઇસ આધારિત (જામીનગીરી વિના)',
      turnaroundDays: '2–4 કાર્યદિવસ',
      summary:
        'MSME સપ્લાયર્સને કોર્પોરેટ કે PSU ના બાકી બિલોને 48 કલાકમાં તાત્કાલિક રોકડમાં ફેરવવાની ડિજિટલ સુવિધા.',
      eligibility: [
        'મોટી કંપનીઓ કે PSU ને સપ્લાય કરતું નોંધાયેલ MSME',
        'માન્ય ઉદ્યમ નોંધણી અને GST અનુપાલન',
        'TReDS પર ખરીદદાર દ્વારા મંજૂર બિલ',
      ],
      documents: [
        'ઉદ્યમ પ્રમાણપત્ર અને GSTIN',
        'ડિજિટલ ઓનબોર્ડિંગ માટે KYC દસ્તાવેજો',
        'મંજૂર થયેલા B2B GST બિલો',
      ],
    },
    mr: {
      title: 'TReDS प्राप्य वित्तपुरवठा प्लॅटफॉर्म',
      shortTitle: 'TReDS बिल डिस्काउंटिंग',
      ministry: 'RBI आणि MSME मंत्रालय',
      maxBenefit: 'त्वरित खेळते भांडवल',
      interestRate: 'स्पर्धात्मक लिलाव दर',
      collateralRequired: 'बिलावर आधारित (विना-तारण)',
      turnaroundDays: '2–4 कामकाजाचे दिवस',
      summary:
        'MSME पुरवठादारांना कॉर्पोरेट/PSU बिलांचे 48 तासांत रोख रकमेत रूपांतर करण्याची डिजिटल बिल डिस्काउंटिंग प्रणाली.',
      eligibility: [
        'मोठ्या कंपन्या किंवा PSU ला पुरवठा करणारे नोंदणीकृत MSME',
        'वैध उद्यम नोंदणी आणि GST अनुपालन',
        'TReDS वर खरेदीदाराने मंजूर केलेले सत्यापित बिल',
      ],
      documents: [
        'उद्यम प्रमाणपत्र आणि GSTIN',
        'डिजिटल ऑनबोर्डिंगसाठी KYC कागदपत्रे',
        'मंजूर B2B GST बिले',
      ],
    },
    te: {
      title: 'TReDS రిసీవబుల్స్ ఫైనాన్సింగ్ ప్లాట్‌ఫారమ్',
      shortTitle: 'TReDS బిల్ డిస్కౌంటింగ్',
      ministry: 'RBI & MSME మంత్రిత్వ శాఖ',
      maxBenefit: 'తక్షణ వర్కింగ్ క్యాపిటల్',
      interestRate: 'పోటీ వేలం రేటు',
      collateralRequired: 'ఇన్‌వాయిస్ ఆధారితం (పూచీకత్తు లేదు)',
      turnaroundDays: '2–4 పని దినాలు',
      summary:
        'MSME సరఫరాదారులు చెల్లించని కార్పొరేట్/PSU ఇన్‌వాయిస్‌లను 48 గంటల్లో తక్షణ నగదుగా మార్చుకునే డిజిటల్ వ్యవస్థ.',
      eligibility: [
        'పెద్ద కంపెనీలు లేదా PSUలకు సరఫరా చేసే నమోదిత MSME',
        'చెల్లుబాటు అయ్యే ఉద్యమ్ నమోదు మరియు GST అనుకూలత',
        'TReDS ఎక్స్ఛేంజ్‌లో కొనుగోలుదారు ఆమోదించిన ఇన్‌వాయిస్',
      ],
      documents: [
        'ఉద్యమ్ సర్టిఫికెట్ & GSTIN',
        'డిజిటల్ ఆన్‌బోర్డింగ్ కోసం KYC పత్రాలు',
        'ఆమోదించబడిన B2B GST ఇన్‌వాయిస్‌లు',
      ],
    },
  },
  {
    id: 'clcss-upgrade',
    categoryKey: 'subsidy',
    stageKey: 'medium',
    featured: false,
    turnaroundDaysNumeric: 21,
    officialUrl: 'https://msme.gov.in/',
    en: {
      title: 'Credit Linked Capital Subsidy for Technology',
      shortTitle: 'Tech Capital Subsidy',
      ministry: 'Ministry of MSME',
      maxBenefit: '15% Upfront (Max ₹15L)',
      interestRate: 'Term Loan Linked',
      collateralRequired: 'As per Lending Bank',
      turnaroundDays: '21–35 Working Days',
      summary:
        'Provides 15% upfront capital subsidy on institutional finance up to ₹1 Crore for inducting well-established modern plant and machinery.',
      eligibility: [
        'Existing Micro or Small Enterprise upgrading approved machinery',
        'Unit must upgrade from older technology to approved benchmarked equipment',
        'Term loan sanctioned through eligible nodal banks or SIDBI',
      ],
      documents: [
        'Udyam Registration & Existing Unit License',
        'Approved Machinery Vendor Invoice & Technical Specs',
        'Term Loan Sanction Letter from Nodal Bank',
      ],
    },
    hi: {
      title: 'प्रौद्योगिकी हेतु क्रेडिट लिंक्ड पूंजी सब्सिडी',
      shortTitle: 'तकनीकी पूंजी सब्सिडी',
      ministry: 'MSME मंत्रालय',
      maxBenefit: '15% अग्रिम (अधिकतम ₹15 लाख)',
      interestRate: 'टर्म ऋण से जुड़ा',
      collateralRequired: 'ऋणदाता बैंक अनुसार',
      turnaroundDays: '21–35 कार्य दिवस',
      summary:
        'आधुनिक प्लांट और मशीनरी लगाने के लिए ₹1 करोड़ तक के संस्थागत वित्त पर 15% अग्रिम पूंजी सब्सिडी।',
      eligibility: [
        'अनुमोदित मशीनरी का उन्नयन करने वाला मौजूदा सूक्ष्म या लघु उद्यम',
        'पुरानी तकनीक से स्वीकृत आधुनिक उपकरणों में उन्नयन',
        'पात्र नोडल बैंक या SIDBI से स्वीकृत टर्म ऋण',
      ],
      documents: [
        'उद्यम पंजीकरण और मौजूदा इकाई लाइसेंस',
        'मशीनरी विक्रेता चालान व तकनीकी विवरण',
        'नोडल बैंक का टर्म ऋण स्वीकृति पत्र',
      ],
    },
    gu: {
      title: 'ટેકનોલોજી માટે ક્રેડિટ લિંક્ડ કેપિટલ સબસિડી',
      shortTitle: 'ટેક કેપિટલ સબસિડી',
      ministry: 'MSME મંત્રાલય',
      maxBenefit: '15% અપફ્રન્ટ (મહત્તમ ₹15 લાખ)',
      interestRate: 'ટર્મ લોન આધારિત',
      collateralRequired: 'બેંક નિયમ મુજબ',
      turnaroundDays: '21–35 કાર્યદિવસ',
      summary:
        'આધુનિક પ્લાન્ટ અને મશીનરી વસાવવા માટે ₹1 કરોડ સુધીના સંસ્થાકીય ધિરાણ પર 15% અપફ્રન્ટ મૂડી સબસિડી.',
      eligibility: [
        'મંજૂર મશીનરી અપગ્રેડ કરતો હાલનો સૂક્ષ્મ કે લઘુ ઉદ્યોગ',
        'જૂની ટેકનોલોજીથી માન્ય આધુનિક સાધનોમાં અપગ્રેડેશન',
        'નોડલ બેંક અથવા SIDBI દ્વારા મંજૂર ટર્મ લોન',
      ],
      documents: [
        'ઉદ્યમ નોંધણી અને હાલનું યુનિટ લાઇસન્સ',
        'મશીનરી વેન્ડર ઇન્વોઇસ અને ટેકનિકલ વિગતો',
        'નોડલ બેંકનો લોન મંજૂરી પત્ર',
      ],
    },
    mr: {
      title: 'तंत्रज्ञानासाठी क्रेडिट लिंक्ड भांडवली अनुदान',
      shortTitle: 'तांत्रिक भांडवली अनुदान',
      ministry: 'MSME मंत्रालय',
      maxBenefit: '15% आगाऊ (कमाल ₹15 लाख)',
      interestRate: 'मुदत कर्जाशी संलग्न',
      collateralRequired: 'बँक नियमांनुसार',
      turnaroundDays: '21–35 कामकाजाचे दिवस',
      summary:
        'आधुनिक प्लांट आणि यंत्रसामग्री बसवण्यासाठी ₹1 कोटीपर्यंतच्या संस्थात्मक कर्जावर 15% आगाऊ भांडवली अनुदान.',
      eligibility: [
        'मान्य यंत्रसामग्री अद्ययावत करणारे विद्यमान सूक्ष्म किंवा लघु उद्योग',
        'जुन्या तंत्रज्ञानाऐवजी प्रमाणित आधुनिक उपकरणांची बसवणूक',
        'पात्र नोडल बँक किंवा SIDBI कडून मंजूर मुदत कर्ज',
      ],
      documents: [
        'उद्यम नोंदणी व विद्यमान घटक परवाना',
        'यंत्रसामग्री विक्रेता बिल व तांत्रिक तपशील',
        'नोडल बँकेचे मुदत कर्ज मंजुरी पत्र',
      ],
    },
    te: {
      title: 'సాంకేతికత కోసం క్రెడిట్ లింక్డ్ క్యాపిటల్ సబ్సిడీ',
      shortTitle: 'టెక్ క్యాపిటల్ సబ్సిడీ',
      ministry: 'MSME మంత్రిత్వ శాఖ',
      maxBenefit: '15% అప్‌ఫ్రంట్ (గరిష్టంగా ₹15 లక్షలు)',
      interestRate: 'టర్మ్ లోన్ ఆధారితం',
      collateralRequired: 'రుణ బ్యాంక్ నిబంధనల ప్రకారం',
      turnaroundDays: '21–35 పని దినాలు',
      summary:
        'ఆధునిక ప్లాంట్ మరియు యంత్రాలను అమర్చడానికి ₹1 కోటి వరకు సంస్థాగత రుణంపై 15% అప్‌ఫ్రంట్ మూలధన సబ్సిడీ.',
      eligibility: [
        'ఆమోదించబడిన యంత్రాలను అప్‌గ్రేడ్ చేసే ప్రస్తుత సూక్ష్మ లేదా చిన్న సంస్థ',
        'పాత సాంకేతికత నుండి ఆమోదించబడిన ఆధునిక పరికరాలకు మారడం',
        'అర్హత కలిగిన నోడల్ బ్యాంకులు లేదా SIDBI ద్వారా మంజూరైన టర్మ్ లోన్',
      ],
      documents: [
        'ఉద్యమ్ నమోదు & ప్రస్తుత యూనిట్ లైసెన్స్',
        'యంత్రాల విక్రేత ఇన్‌వాయిస్ & సాంకేతిక వివరాలు',
        'నోడల్ బ్యాంక్ టర్మ్ లోన్ మంజూరు పత్రం',
      ],
    },
  },
];

/**
 * Returns localized scheme objects with resolved category & stage labels for the active language.
 */
export function getLocalizedSchemes(language = 'en') {
  const lang = ['en', 'hi', 'gu', 'mr', 'te'].includes(language) ? language : 'en';
  const catLabels = CATEGORY_LABELS[lang];
  const stageLabels = STAGE_LABELS[lang];

  return schemesData.map((scheme) => {
    const copy = scheme[lang] || scheme.en;
    return {
      id: scheme.id,
      categoryKey: scheme.categoryKey,
      stageKey: scheme.stageKey,
      category: catLabels[scheme.categoryKey],
      stage: stageLabels[scheme.stageKey],
      featured: scheme.featured,
      turnaroundDaysNumeric: scheme.turnaroundDaysNumeric,
      officialUrl: scheme.officialUrl,
      ...copy,
    };
  });
}
