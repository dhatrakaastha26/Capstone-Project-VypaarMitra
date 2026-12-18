/**
 * Localized Help Centre dataset (EN, HI, GU) containing:
 * - All 7 required Help Categories with detailed step-by-step guides
 * - All 9 required Frequently Asked Questions
 * - All 4 required Helpful Resources with readable in-app guides
 */

export const helpContent = {
  en: {
    categories: [
      {
        id: 'getting-started',
        icon: 'bi-rocket-takeoff-fill',
        title: 'Getting Started',
        topics: [
          'How to register.',
          'How to log in.',
          'How to complete a business profile.',
        ],
        summary:
          'Create your VyapaarMitra account and set up your enterprise profile in under two minutes.',
        steps: [
          'Click "Login / Register" in the top bar or the "Register" button on the Home page.',
          'Enter your Founder Name, Business Name, Work Email, City/Village, Business Stage, and Primary Sector.',
          'Sign in anytime using your email and password (or explore with the Demo Enterprise option).',
          'Open "Account & Settings" inside your Dashboard to confirm your Udyam registration status and annual turnover.',
        ],
        tip: 'Keeping your Business Stage and Udyam status updated ensures your Readiness Score reflects real eligibility.',
      },
      {
        id: 'ai-advisor',
        icon: 'bi-cpu-fill',
        title: 'AI Business Advisor',
        topics: [
          'How to use the AI business advisor.',
          'How to get business suggestions.',
          'How AI recommendations work.',
        ],
        summary:
          'Generate structured guidance tailored to your available capital, operating region, and goal.',
        steps: [
          'Sign in and open the "AI Business Advisor" tab from the Dashboard sidebar.',
          'Adjust your available starting or expansion capital, select Rural, Semi-Urban, or Urban area, and choose your primary goal.',
          'Click "Generate Guidance" to view your tailored focus area, next-step action checklist, and matched government scheme.',
        ],
        tip: 'Test multiple budget brackets to compare low-capital micro units against subsidy-backed expansion paths.',
      },
      {
        id: 'business-recommendations',
        icon: 'bi-lightbulb-fill',
        title: 'Business Recommendations',
        topics: [
          'How to discover suitable business ideas.',
          'How local business opportunities are identified.',
          'How to understand recommendation results.',
        ],
        summary:
          'Explore viable rural and semi-urban enterprise ideas with realistic capital and margin benchmarks.',
        steps: [
          'Navigate to "Business Ideas" in your authenticated Dashboard.',
          'Filter ideas by sector such as Agro & Food Processing, Rural Retail, Services, or Eco-Packaging.',
          'Review estimated initial investment, expected margin percentage, and local demand strength for each card.',
        ],
        tip: 'Pair a high-demand local business idea with PMEGP or PM MUDRA credit to reduce initial out-of-pocket burden.',
      },
      {
        id: 'profit-prediction',
        icon: 'bi-graph-up-arrow',
        title: 'Profit Prediction',
        topics: [
          'How to enter business expenses and revenue.',
          'How estimated profit is calculated.',
          'How to understand prediction results.',
        ],
        summary:
          'Estimate monthly net profit and operating margins before committing capital.',
        steps: [
          'Open the "Profit Prediction" section inside your Dashboard.',
          'Enter expected Monthly Revenue, Raw Material & Stock Cost, Staff/Rent/Utilities, and Transport/Other expenses.',
          'Review Estimated Monthly Net Profit, Net Profit Margin %, and Annual Profit automatically computed in real time.',
        ],
        tip: 'Aim for at least a 15%–20% net margin buffer to absorb seasonal demand shifts and loan repayments safely.',
      },
      {
        id: 'financial-planning',
        icon: 'bi-calculator-fill',
        title: 'Financial Planning',
        topics: [
          'Understanding investment and operating costs.',
          'Business budgeting.',
          'Financial planning guidance.',
        ],
        summary:
          'Plan project borrowing, subsidy offsets, and monthly EMI commitments clearly.',
        steps: [
          'Open "Financial Planning" in your Dashboard sidebar.',
          'Use sliders for Project Loan Amount, Annual Interest Rate, Repayment Tenure, and Estimated Margin Subsidy (0%–35%).',
          'Check Net Financed Principal and Monthly EMI Outflow before visiting a bank or lending institution.',
        ],
        tip: 'Factoring in a 25%–35% PMEGP rural subsidy significantly lowers monthly EMI pressure.',
      },
      {
        id: 'government-schemes',
        icon: 'bi-bank2',
        title: 'Government Schemes',
        topics: [
          'How to explore government schemes.',
          'Understanding eligibility criteria.',
          'Benefits and application guidance.',
        ],
        summary:
          'Search, filter, and bookmark central MSME loans, subsidies, and certification programs.',
        steps: [
          'Visit the "Schemes" page from the top navigation bar anytime (no login required to browse).',
          'Search by keyword or filter by category (Credit & Loans, Subsidy & Grants, Women & Inclusive, etc.) and Enterprise Stage.',
          'Click "Details" on any card to review eligibility rules, required documents, turnaround time, and official portal links.',
          'When logged in, bookmark schemes to track their status (Saved, In Review, Submitted) in your Dashboard.',
        ],
        tip: 'Always prepare Aadhaar, PAN, Udyam Certificate, and 6-month bank statements before applying.',
      },
      {
        id: 'account-settings',
        icon: 'bi-gear-fill',
        title: 'Account & Settings',
        topics: [
          'Updating profile information.',
          'Changing passwords.',
          'Managing account preferences.',
        ],
        summary:
          'Keep your business details, password, and language preferences current.',
        steps: [
          'Log in and select "Account & Settings" in the Dashboard sidebar.',
          'Update Founder Name, Business Name, Sector, Stage, Turnover, Location, or Udyam Registration toggle and click "Save Profile".',
          'Use the "Change Password" panel on the same page to update your account password securely.',
          'Use the Globe icon in the top Navbar anytime to switch between English, Hindi, and Gujarati—your choice saves automatically.',
        ],
        tip: 'Your selected language remains active across all pages even after refreshing your browser.',
      },
    ],
    faqs: [
      {
        question: 'What is VyapaarMitra?',
        answer:
          'VyapaarMitra is an enterprise guidance and decision-support web platform built to help rural entrepreneurs, MSMEs, and startups discover verified government schemes, explore business ideas, predict profits, and plan finances.',
      },
      {
        question: 'Who can use this platform?',
        answer:
          'Anyone planning to start a micro or small business, existing rural or urban MSME owners, women entrepreneurs, artisans, and early-stage founders can use VyapaarMitra.',
      },
      {
        question: 'Is registration required?',
        answer:
          'No registration is needed to browse Home, About, Government Schemes, or the Help Centre. Registration or login is required only to access the protected Business Dashboard, AI Advisor, Profit Predictor, Financial Planner, and Saved Schemes tracker.',
      },
      {
        question: 'How does the AI Business Advisor work?',
        answer:
          'The AI Business Advisor evaluates your capital range, operating region (rural, semi-urban, or urban), and primary goal to generate a focused action checklist and match relevant MSME funding schemes.',
      },
      {
        question: 'How are business ideas recommended?',
        answer:
          'Business recommendations are curated around real local demand patterns—such as agro-processing, dairy chilling, eco-packaging, solar repair, and rural retail—paired with estimated investment and expected profit margins.',
      },
      {
        question: 'How accurate are profit predictions?',
        answer:
          'Profit predictions calculate exact net margin, monthly profit, and annual profit from the revenue and expense figures you enter. Using realistic local input prices makes the forecast highly reliable for planning.',
      },
      {
        question: 'How can I find government schemes?',
        answer:
          'Open the Schemes page from the top menu, filter by category or business stage, or search by keyword. Click "Details" on any scheme card to inspect eligibility criteria, document checklists, and official government portals.',
      },
      {
        question: 'Is my personal information secure?',
        answer:
          'Yes. VyapaarMitra does not sell or share your enterprise data with third-party marketers. Your profile, preferences, and saved scheme tracker stay protected in your session, and official applications occur only on government portals.',
      },
      {
        question: 'Can I change my preferred language?',
        answer:
          'Yes. Click the Globe icon in the top navigation bar to switch between English, Hindi, and Gujarati. The entire website updates immediately and remembers your choice across page navigation and browser refreshes.',
      },
    ],
    resources: [
      {
        id: 'guide-start',
        icon: 'bi-journal-bookmark-fill',
        title: 'Getting Started Guide',
        description:
          'Walk through account creation, setting up your enterprise profile, and navigating your protected Dashboard.',
        steps: [
          'Step 1: Register with your business name, sector, and current enterprise stage.',
          'Step 2: Verify Udyam readiness in Account & Settings to boost your readiness score.',
          'Step 3: Explore Schemes and bookmark 2–3 relevant options into your Dashboard.',
        ],
        tip: 'Use the Demo Enterprise sign-in if you want to preview Dashboard tools before creating a permanent profile.',
      },
      {
        id: 'guide-ai',
        icon: 'bi-stars',
        title: 'AI Tools User Guide',
        description:
          'Learn how to combine the AI Business Advisor and Business Ideas explorer to pick viable ventures.',
        steps: [
          'Step 1: Open AI Business Advisor inside your Dashboard and choose your exact capital bracket.',
          'Step 2: Compare the generated focus checklist with ideas inside the Business Ideas tab.',
          'Step 3: Bookmark the suggested scheme directly from the Schemes directory.',
        ],
        tip: 'Review local demand and working capital turnover before finalizing an equipment purchase.',
      },
      {
        id: 'guide-planning',
        icon: 'bi-pie-chart-fill',
        title: 'Business Planning Guide',
        description:
          'Understand revenue vs. operating costs, profit margins, and subsidy-adjusted EMI planning.',
        steps: [
          'Step 1: List raw materials, staff/rent, and transport costs separately in Profit Prediction.',
          'Step 2: Test conservative revenue estimates first to check break-even safety.',
          'Step 3: Open Financial Planning to simulate loan EMIs with applicable margin subsidies.',
        ],
        tip: 'Maintain at least 2 months of operating expense cash buffer alongside term-loan EMIs.',
      },
      {
        id: 'guide-msme',
        icon: 'bi-patch-check-fill',
        title: 'MSME & Udyam Information',
        description:
          'Essential guide to Udyam Registration benefits, MSME classification thresholds, and core documents.',
        steps: [
          'Micro Enterprise: Investment up to ₹1 Crore and Turnover up to ₹5 Crore.',
          'Small Enterprise: Investment up to ₹10 Crore and Turnover up to ₹50 Crore.',
          'Udyam Registration is paperless, free on the official MSME portal, and unlocks MUDRA, CGTMSE, and ZED subsidies.',
        ],
        tip: 'Keep your Aadhaar-linked mobile number active when completing Udyam Registration online.',
      },
    ],
  },

  hi: {
    categories: [
      {
        id: 'getting-started',
        icon: 'bi-rocket-takeoff-fill',
        title: 'शुरुआत कैसे करें',
        topics: [
          'पंजीकरण कैसे करें।',
          'लॉगिन कैसे करें।',
          'व्यापार प्रोफ़ाइल कैसे पूरा करें।',
        ],
        summary:
          'दो मिनट से भी कम समय में अपना व्यापारमित्र खाता बनाएं और उद्यम प्रोफ़ाइल सेट करें।',
        steps: [
          'ऊपरी बार में "लॉगिन / पंजीकरण" या होम पेज पर "पंजीकरण करें" बटन पर क्लिक करें।',
          'संस्थापक का नाम, व्यवसाय का नाम, ईमेल, गांव/शहर, व्यवसाय चरण और मुख्य क्षेत्र दर्ज करें।',
          'कभी भी अपने ईमेल और पासवर्ड से साइन इन करें (या डेमो उद्यम विकल्प आज़माएं)।',
          'अपनी उद्यम पंजीकरण स्थिति और टर्नओवर अपडेट करने के लिए डैशबोर्ड में "खाता और सेटिंग्स" खोलें।',
        ],
        tip: 'व्यवसाय चरण और उद्यम स्थिति अपडेट रखने से आपका तैयारी स्कोर सटीक रहता है।',
      },
      {
        id: 'ai-advisor',
        icon: 'bi-cpu-fill',
        title: 'AI व्यापार सलाहकार',
        topics: [
          'AI व्यापार सलाहकार का उपयोग कैसे करें।',
          'व्यापार सुझाव कैसे प्राप्त करें।',
          'AI सिफारिशें कैसे काम करती हैं।',
        ],
        summary:
          'अपनी उपलब्ध पूंजी, क्षेत्र और लक्ष्य के अनुसार संरचित मार्गदर्शन प्राप्त करें।',
        steps: [
          'लॉगिन करें और डैशबोर्ड साइडबार से "AI व्यापार सलाहकार" टैब खोलें।',
          'उपलब्ध पूंजी चुनें, ग्रामीण, अर्ध-शहरी या शहरी क्षेत्र चुनें और अपना मुख्य लक्ष्य चुनें।',
          'अनुकूलित फोकस क्षेत्र, कार्य सूची और मेल खाने वाली सरकारी योजना देखने हेतु "सलाह प्राप्त करें" पर क्लिक करें।',
        ],
        tip: 'कम पूंजी वाले सूक्ष्म उद्यम और सब्सिडी समर्थित विस्तार विकल्पों की तुलना करने के लिए अलग-अलग बजट आज़माएं।',
      },
      {
        id: 'business-recommendations',
        icon: 'bi-lightbulb-fill',
        title: 'व्यापार सिफारिशें',
        topics: [
          'उपयुक्त व्यापार विचार कैसे खोजें।',
          'स्थानीय व्यापार अवसरों की पहचान कैसे होती है।',
          'सिफारिश परिणामों को कैसे समझें।',
        ],
        summary:
          'वास्तविक पूंजी और मार्जिन अनुमानों के साथ ग्रामीण व अर्ध-शहरी उद्यम विचार देखें।',
        steps: [
          'अपने डैशबोर्ड में "व्यापार विचार" अनुभाग पर जाएं।',
          'कृषि व खाद्य प्रसंस्करण, ग्रामीण खुदरा, सेवाएं या इको-पैकेजिंग जैसे क्षेत्रों से फ़िल्टर करें।',
          'प्रत्येक कार्ड पर अनुमानित निवेश, अपेक्षित मार्जिन प्रतिशत और स्थानीय मांग की समीक्षा करें।',
        ],
        tip: 'शुरुआती नकद भार कम करने के लिए उच्च-मांग वाले विचार को PMEGP या मुद्रा ऋण से जोड़ें।',
      },
      {
        id: 'profit-prediction',
        icon: 'bi-graph-up-arrow',
        title: 'लाभ पूर्वानुमान',
        topics: [
          'व्यापार खर्च और आय कैसे दर्ज करें।',
          'अनुमानित लाभ की गणना कैसे होती है।',
          'पूर्वानुमान परिणामों को कैसे समझें।',
        ],
        summary:
          'पूंजी लगाने से पहले मासिक शुद्ध लाभ और संचालन मार्जिन का अनुमान लगाएं।',
        steps: [
          'अपने डैशबोर्ड में "लाभ पूर्वानुमान" अनुभाग खोलें।',
          'अपेक्षित मासिक आय, कच्चा माल लागत, स्टाफ/किराया/बिजली और परिवहन खर्च दर्ज करें।',
          'अनुमानित मासिक शुद्ध लाभ, लाभ मार्जिन % और वार्षिक लाभ की वास्तविक समय गणना देखें।',
        ],
        tip: 'मौसमी मांग और ऋण किस्तों को सुरक्षित रूप से संभालने के लिए कम से कम 15%–20% शुद्ध मार्जिन का लक्ष्य रखें।',
      },
      {
        id: 'financial-planning',
        icon: 'bi-calculator-fill',
        title: 'वित्तीय योजना',
        topics: [
          'निवेश और संचालन लागत को समझना।',
          'व्यापार बजट बनाना।',
          'वित्तीय योजना मार्गदर्शन।',
        ],
        summary:
          'प्रोजेक्ट ऋण, सब्सिडी छूट और मासिक EMI की स्पष्ट योजना बनाएं।',
        steps: [
          'डैशबोर्ड साइडबार में "वित्तीय योजना" खोलें।',
          'प्रोजेक्ट ऋण राशि, ब्याज दर, अवधि और अनुमानित मार्जिन सब्सिडी (0%–35%) के स्लाइडर समायोजित करें।',
          'बैंक जाने से पहले शुद्ध ऋण मूलधन और मासिक EMI की जांच करें।',
        ],
        tip: 'ग्रामीण क्षेत्रों में 25%–35% PMEGP सब्सिडी जोड़ने से मासिक किस्त का बोझ काफी घटता है।',
      },
      {
        id: 'government-schemes',
        icon: 'bi-bank2',
        title: 'सरकारी योजनाएं',
        topics: [
          'सरकारी योजनाएं कैसे खोजें।',
          'पात्रता मानदंड को समझना।',
          'लाभ और आवेदन मार्गदर्शन।',
        ],
        summary:
          'केंद्रीय MSME ऋण, सब्सिडी और प्रमाणन कार्यक्रम खोजें, फ़िल्टर करें और बुकमार्क करें।',
        steps: [
          'बिना लॉगिन के भी ऊपरी मेनू से कभी भी "योजनाएं" पृष्ठ देखें।',
          'कीवर्ड से खोजें या श्रेणी और व्यवसाय चरण के अनुसार फ़िल्टर करें।',
          'पात्रता नियम, आवश्यक दस्तावेज़, समयसीमा और आधिकारिक पोर्टल लिंक देखने हेतु "विवरण देखें" पर क्लिक करें।',
          'लॉगिन के बाद डैशबोर्ड में स्थिति ट्रैक करने के लिए योजनाओं को बुकमार्क करें।',
        ],
        tip: 'आवेदन से पहले आधार, पैन, उद्यम प्रमाणपत्र और 6 माह का बैंक स्टेटमेंट तैयार रखें।',
      },
      {
        id: 'account-settings',
        icon: 'bi-gear-fill',
        title: 'खाता और सेटिंग्स',
        topics: [
          'प्रोफ़ाइल जानकारी अपडेट करना।',
          'पासवर्ड बदलना।',
          'खाता प्राथमिकताएं प्रबंधित करना।',
        ],
        summary:
          'अपने व्यवसाय विवरण, पासवर्ड और भाषा प्राथमिकताओं को हमेशा अपडेट रखें।',
        steps: [
          'लॉगिन करें और डैशबोर्ड साइडबार में "खाता और सेटिंग्स" चुनें।',
          'संस्थापक नाम, व्यवसाय नाम, क्षेत्र, चरण, टर्नओवर या उद्यम स्थिति अपडेट कर "प्रोफ़ाइल सहेजें" दबाएं।',
          'पासवर्ड अपडेट करने के लिए उसी पृष्ठ पर "पासवर्ड बदलें" अनुभाग का उपयोग करें।',
          'अंग्रेज़ी, हिन्दी और गुजराती के बीच बदलने हेतु ऊपरी बार में ग्लोब आइकन का उपयोग करें।',
        ],
        tip: 'ब्राउज़र रीफ्रेश करने के बाद भी आपकी चुनी गई भाषा सभी पृष्ठों पर बनी रहती है।',
      },
    ],
    faqs: [
      {
        question: 'व्यापारमित्र क्या है?',
        answer:
          'व्यापारमित्र एक उद्यम मार्गदर्शन और निर्णय-सहायता वेब प्लेटफ़ॉर्म है जिसे ग्रामीण उद्यमियों, MSME और स्टार्टअप्स को सत्यापित सरकारी योजनाएं खोजने, व्यापार विचार देखने, लाभ का अनुमान लगाने और वित्त योजना बनाने के लिए तैयार किया गया है।',
      },
      {
        question: 'इस प्लेटफ़ॉर्म का उपयोग कौन कर सकता है?',
        answer:
          'सूक्ष्म या लघु व्यवसाय शुरू करने की योजना बना रहे नए उद्यमी, मौजूदा ग्रामीण/शहरी MSME मालिक, महिला उद्यमी, कारीगर और स्टार्टअप संस्थापक इसका उपयोग कर सकते हैं।',
      },
      {
        question: 'क्या पंजीकरण आवश्यक है?',
        answer:
          'होम, हमारे बारे में, सरकारी योजनाएं और सहायता केंद्र देखने के लिए पंजीकरण आवश्यक नहीं है। सुरक्षित डैशबोर्ड, AI सलाहकार, लाभ पूर्वानुमान, वित्तीय योजना और सहेजी गई योजनाएं ट्रैक करने के लिए लॉगिन आवश्यक है।',
      },
      {
        question: 'AI व्यापार सलाहकार कैसे काम करता है?',
        answer:
          'AI व्यापार सलाहकार आपकी पूंजी सीमा, संचालन क्षेत्र (ग्रामीण, अर्ध-शहरी या शहरी) और मुख्य लक्ष्य के आधार पर कार्य सूची और उपयुक्त MSME योजना सुझाता है।',
      },
      {
        question: 'व्यापार विचारों की सिफारिश कैसे की जाती है?',
        answer:
          'व्यापार सिफारिशें स्थानीय मांग—जैसे कृषि प्रसंस्करण, डेयरी, इको-पैकेजिंग, सौर सेवाएं और ग्रामीण खुदरा—और निवेश व मुनाफे के अनुमान के आधार पर तैयार की जाती हैं।',
      },
      {
        question: 'लाभ पूर्वानुमान कितने सटीक होते हैं?',
        answer:
          'लाभ पूर्वानुमान आपके द्वारा दर्ज आय और खर्च के आंकड़ों से सटीक शुद्ध मार्जिन, मासिक लाभ और वार्षिक लाभ की गणना करता है। स्थानीय बाजार की वास्तविक कीमतें डालने पर अनुमान अत्यंत उपयोगी होता है।',
      },
      {
        question: 'मैं सरकारी योजनाएं कैसे ढूंढ सकता हूँ?',
        answer:
          'शीर्ष मेनू से "योजनाएं" पृष्ठ खोलें, श्रेणी या व्यवसाय चरण से फ़िल्टर करें या कीवर्ड खोजें। पात्रता, दस्तावेज़ सूची और आधिकारिक पोर्टल लिंक देखने के लिए "विवरण देखें" पर क्लिक करें।',
      },
      {
        question: 'क्या मेरी व्यक्तिगत जानकारी सुरक्षित है?',
        answer:
          'हाँ। व्यापारमित्र आपका डेटा किसी तीसरे पक्ष को नहीं बेचता या साझा नहीं करता। आपकी प्रोफ़ाइल और सहेजी गई योजनाएं सुरक्षित रहती हैं और आवेदन केवल आधिकारिक सरकारी पोर्टल पर होते हैं।',
      },
      {
        question: 'क्या मैं अपनी पसंदीदा भाषा बदल सकता हूँ?',
        answer:
          'हाँ। अंग्रेज़ी, हिन्दी और गुजराती के बीच बदलने के लिए शीर्ष नेविगेशन बार में ग्लोब आइकन पर क्लिक करें। पूरी वेबसाइट तुरंत बदल जाती है और आपकी पसंद सहेजी जाती है।',
      },
    ],
    resources: [
      {
        id: 'guide-start',
        icon: 'bi-journal-bookmark-fill',
        title: 'शुरुआती उपयोगकर्ता गाइड',
        description:
          'खाता बनाने, उद्यम प्रोफ़ाइल सेट करने और सुरक्षित डैशबोर्ड चलाने के सरल चरण।',
        steps: [
          'चरण 1: अपने व्यवसाय का नाम, क्षेत्र और वर्तमान चरण के साथ पंजीकरण करें।',
          'चरण 2: तैयारी स्कोर बढ़ाने हेतु खाता और सेटिंग्स में उद्यम पंजीकरण स्थिति जांचें।',
          'चरण 3: योजनाएं देखें और 2–3 उपयुक्त योजनाओं को डैशबोर्ड में बुकमार्क करें।',
        ],
        tip: 'यदि आप पहले टूल्स देखना चाहते हैं, तो लॉगिन पृष्ठ पर डेमो उद्यम विकल्प का उपयोग करें।',
      },
      {
        id: 'guide-ai',
        icon: 'bi-stars',
        title: 'AI टूल्स उपयोगकर्ता गाइड',
        description:
          'सही व्यवसाय चुनने के लिए AI व्यापार सलाहकार और व्यापार विचार एक्सप्लोरर का उपयोग सीखें।',
        steps: [
          'चरण 1: डैशबोर्ड में AI व्यापार सलाहकार खोलें और अपनी पूंजी सीमा चुनें।',
          'चरण 2: प्राप्त कार्य सूची की तुलना व्यापार विचार टैब के विकल्पों से करें।',
          'चरण 3: सुझाई गई योजना को योजना निर्देशिका से बुकमार्क करें।',
        ],
        tip: 'मशीनरी खरीदने से पहले स्थानीय मांग और कार्यशील पूंजी चक्र की जांच अवश्य करें।',
      },
      {
        id: 'guide-planning',
        icon: 'bi-pie-chart-fill',
        title: 'व्यापार योजना गाइड',
        description:
          'आय बनाम संचालन खर्च, लाभ मार्जिन और सब्सिडी-समायोजित EMI योजना को समझें।',
        steps: [
          'चरण 1: लाभ पूर्वानुमान में कच्चा माल, किराया/वेतन और परिवहन खर्च अलग-अलग लिखें।',
          'चरण 2: सुरक्षा जांचने के लिए पहले रूढ़िवादी आय अनुमान से परीक्षण करें।',
          'चरण 3: सब्सिडी के साथ ऋण EMI देखने हेतु वित्तीय योजना खोलें।',
        ],
        tip: 'ऋण किस्तों के साथ कम से कम 2 माह के संचालन खर्च का नकद बफर रखें।',
      },
      {
        id: 'guide-msme',
        icon: 'bi-patch-check-fill',
        title: 'MSME और उद्यम जानकारी',
        description:
          'उद्यम पंजीकरण के लाभ, MSME वर्गीकरण सीमा और प्रमुख दस्तावेज़ों की आवश्यक जानकारी।',
        steps: [
          'सूक्ष्म उद्यम: ₹1 करोड़ तक निवेश और ₹5 करोड़ तक टर्नओवर।',
          'लघु उद्यम: ₹10 करोड़ तक निवेश और ₹50 करोड़ तक टर्नओवर।',
          'उद्यम पंजीकरण आधिकारिक MSME पोर्टल पर कागज-रहित व निशुल्क है और मुद्रा, CGTMSE तथा ZED लाभ खोलता है।',
        ],
        tip: 'ऑनलाइन उद्यम पंजीकरण करते समय अपना आधार-लिंक्ड मोबाइल नंबर सक्रिय रखें।',
      },
    ],
  },

  gu: {
    categories: [
      {
        id: 'getting-started',
        icon: 'bi-rocket-takeoff-fill',
        title: 'શરૂઆત કેવી રીતે કરવી',
        topics: [
          'નોંધણી કેવી રીતે કરવી.',
          'લોગિન કેવી રીતે કરવું.',
          'વ્યવસાય પ્રોફાઇલ કેવી રીતે પૂર્ણ કરવી.',
        ],
        summary:
          'બે મિનિટથી ઓછા સમયમાં તમારું વ્યાપારમિત્ર ખાતું બનાવો અને ઉદ્યોગ પ્રોફાઇલ સેટ કરો.',
        steps: [
          'ઉપરના મેનૂમાં "લોગિન / નોંધણી" અથવા હોમ પેજ પર "નોંધણી કરો" બટન પર ક્લિક કરો.',
          'સ્થાપકનું નામ, વ્યવસાયનું નામ, ઈમેલ, ગામ/શહેર, તબક્કો અને મુખ્ય ક્ષેત્ર દાખલ કરો.',
          'તમારા ઈમેલ અને પાસવર્ડથી ગમે ત્યારે લોગિન કરો (અથવા ડેમો ઉદ્યોગ વિકલ્પ અજમાવો).',
          'તમારી ઉદ્યમ નોંધણી સ્થિતિ અને ટર્નઓવર અપડેટ કરવા ડેશબોર્ડમાં "ખાતું અને સેટિંગ્સ" ખોલો.',
        ],
        tip: 'તમારો વ્યવસાય તબક્કો અને ઉદ્યમ સ્થિતિ અપડેટ રાખવાથી તમારો તૈયારી સ્કોર ચોક્કસ રહે છે.',
      },
      {
        id: 'ai-advisor',
        icon: 'bi-cpu-fill',
        title: 'AI વ્યવસાય સલાહકાર',
        topics: [
          'AI વ્યવસાય સલાહકારનો ઉપયોગ કેવી રીતે કરવો.',
          'વ્યવસાય સૂચનો કેવી રીતે મેળવવા.',
          'AI ભલામણો કેવી રીતે કાર્ય કરે છે.',
        ],
        summary:
          'તમારી ઉપલબ્ધ મૂડી, વિસ્તાર અને ધ્યેય મુજબ વ્યવસ્થિત માર્ગદર્શન મેળવો.',
        steps: [
          'લોગિન કરો અને ડેશબોર્ડ સાઇડબારમાંથી "AI વ્યવસાય સલાહકાર" ટેબ ખોલો.',
          'ઉપલબ્ધ મૂડી, ગ્રામીણ/અર્ધ-શહેરી/શહેરી વિસ્તાર અને મુખ્ય ધ્યેય પસંદ કરો.',
          'તમારો ફોકસ વિસ્તાર, કાર્યવાહી યાદી અને મેળ ખાતી સરકારી યોજના જોવા "માર્ગદર્શન મેળવો" પર ક્લિક કરો.',
        ],
        tip: 'ઓછી મૂડીના સૂક્ષ્મ ઉદ્યોગ અને સબસિડી આધારિત વિસ્તરણ વિકલ્પોની તુલના કરવા વિવિધ બજેટ તપાસો.',
      },
      {
        id: 'business-recommendations',
        icon: 'bi-lightbulb-fill',
        title: 'વ્યવસાય ભલામણો',
        topics: [
          'યોગ્ય વ્યવસાય વિચારો કેવી રીતે શોધવા.',
          'સ્થાનિક વ્યવસાય તકો કેવી રીતે ઓળખાય છે.',
          'ભલામણ પરિણામો કેવી રીતે સમજવા.',
        ],
        summary:
          'વાસ્તવિક મૂડી અને નફાના અંદાજ સાથે ગ્રામીણ અને અર્ધ-શહેરી ઉદ્યોગ વિચારો જુઓ.',
        steps: [
          'તમારા ડેશબોર્ડમાં "વ્યવસાયના વિચારો" વિભાગ ખોલો.',
          'કૃષિ અને ફૂડ પ્રોસેસિંગ, ગ્રામીણ છૂટક વેપાર, સેવાઓ અથવા ઇકો-પેકેજિંગ મુજબ ફિલ્ટર કરો.',
          'દરેક કાર્ડ પર અંદાજિત રોકાણ, અપેક્ષિત માર્જિન ટકાવારી અને સ્થાનિક માંગ તપાસો.',
        ],
        tip: 'શરૂઆતનો રોકડ બોજ ઘટાડવા ઉચ્ચ-માંગ ધરાવતા વિચારને PMEGP અથવા મુદ્રા લોન સાથે જોડો.',
      },
      {
        id: 'profit-prediction',
        icon: 'bi-graph-up-arrow',
        title: 'નફાની આગાહી',
        topics: [
          'વ્યવસાય ખર્ચ અને આવક કેવી રીતે દાખલ કરવી.',
          'અંદાજિત નફો કેવી રીતે ગણાય છે.',
          'આગાહી પરિણામો કેવી રીતે સમજવા.',
        ],
        summary:
          'મૂડી રોકાણ કરતા પહેલા માસિક ચોખ્ખો નફો અને સંચાલન માર્જિનનો અંદાજ લગાવો.',
        steps: [
          'તમારા ડેશબોર્ડમાં "નફાની આગાહી" વિભાગ ખોલો.',
          'અપેક્ષિત માસિક આવક, કાચો માલ ખર્ચ, સ્ટાફ/ભાડું/વીજળી અને પરિવહન ખર્ચ દાખલ કરો.',
          'અંદાજિત માસિક ચોખ્ખો નફો, નફાનું માર્જિન % અને વાર્ષિક નફો તરત જુઓ.',
        ],
        tip: 'મોસમી માંગ અને લોન હપ્તાને સુરક્ષિત રીતે સંભાળવા ઓછામાં ઓછું 15%–20% ચોખ્ખું માર્જિન લક્ષ્ય રાખો.',
      },
      {
        id: 'financial-planning',
        icon: 'bi-calculator-fill',
        title: 'નાણાકીય આયોજન',
        topics: [
          'રોકાણ અને સંચાલન ખર્ચ સમજવું.',
          'વ્યવસાય બજેટ બનાવવું.',
          'નાણાકીય આયોજન માર્ગદર્શન.',
        ],
        summary:
          'પ્રોજેક્ટ લોન, સબસિડી છૂટ અને માસિક EMI ની સ્પષ્ટ ગણતરી કરો.',
        steps: [
          'ડેશબોર્ડ સાઇડબારમાં "નાણાકીય આયોજન" ખોલો.',
          'પ્રોજેક્ટ લોન રકમ, વ્યાજ દર, સમયગાળો અને અંદાજિત માર્જિન સબસિડી (0%–35%) ના સ્લાઇડર સેટ કરો.',
          'બેંકમાં જતાં પહેલાં ચોખ્ખી મૂળ રકમ અને માસિક EMI ખર્ચ ચકાસો.',
        ],
        tip: 'ગ્રામીણ વિસ્તારોમાં 25%–35% PMEGP સબસિડી ગણવાથી માસિક હપ્તાનું દબાણ ઘણું ઘટે છે.',
      },
      {
        id: 'government-schemes',
        icon: 'bi-bank2',
        title: 'સરકારી યોજનાઓ',
        topics: [
          'સરકારી યોજનાઓ કેવી રીતે શોધવી.',
          'પાત્રતા માપદંડ સમજવું.',
          'લાભ અને અરજી માર્ગદર્શન.',
        ],
        summary:
          'કેન્દ્રીય MSME લોન, સબસિડી અને પ્રમાણપત્ર યોજનાઓ શોધો, ફિલ્ટર કરો અને બુકમાર્ક કરો.',
        steps: [
          'લોગિન વિના પણ ઉપરના મેનૂમાંથી ગમે ત્યારે "યોજનાઓ" પૃષ્ઠ જુઓ.',
          'કીવર્ડથી શોધો અથવા શ્રેણી અને વ્યવસાય તબક્કા મુજબ ફિલ્ટર કરો.',
          'પાત્રતા નિયમો, જરૂરી દસ્તાવેજો, સમયગાળો અને સત્તાવાર પોર્ટલ લિંક જોવા "વિગતો જુઓ" પર ક્લિક કરો.',
          'લોગિન કર્યા પછી ડેશબોર્ડમાં સ્થિતિ ટ્રેક કરવા યોજનાઓને બુકમાર્ક કરો.',
        ],
        tip: 'અરજી કરતા પહેલા આધાર, પાન, ઉદ્યમ પ્રમાણપત્ર અને 6 મહિનાનું બેંક સ્ટેટમેન્ટ તૈયાર રાખો.',
      },
      {
        id: 'account-settings',
        icon: 'bi-gear-fill',
        title: 'ખાતું અને સેટિંગ્સ',
        topics: [
          'પ્રોફાઇલ માહિતી અપડેટ કરવી.',
          'પાસવર્ડ બદલવો.',
          'ખાતાની પસંદગીઓ સંચાલિત કરવી.',
        ],
        summary:
          'તમારી વ્યવસાય વિગતો, પાસવર્ડ અને ભાષા પસંદગીઓ હંમેશા અપડેટ રાખો.',
        steps: [
          'લોગિન કરો અને ડેશબોર્ડ સાઇડબારમાં "ખાતું અને સેટિંગ્સ" પસંદ કરો.',
          'સ્થાપક નામ, વ્યવસાય નામ, ક્ષેત્ર, તબક્કો, ટર્નઓવર કે ઉદ્યમ સ્થિતિ અપડેટ કરી "પ્રોફાઇલ સાચવો" ક્લિક કરો.',
          'પાસવર્ડ બદલવા તે જ પૃષ્ઠ પર "પાસવર્ડ બદલો" વિભાગનો ઉપયોગ કરો.',
          'અંગ્રેજી, હિન્દી અને ગુજરાતી વચ્ચે બદલવા ઉપરના બારમાં ગ્લોબ આઇકન પર ક્લિક કરો.',
        ],
        tip: 'બ્રાઉઝર રિફ્રેશ કર્યા પછી પણ તમારી પસંદ કરેલી ભાષા બધા પૃષ્ઠો પર જળવાઈ રહે છે.',
      },
    ],
    faqs: [
      {
        question: 'વ્યાપારમિત્ર શું છે?',
        answer:
          'વ્યાપારમિત્ર એક વ્યવસાય માર્ગદર્શન અને નિર્ણય-સહાય વેબ પ્લેટફોર્મ છે જે ગ્રામીણ ઉદ્યોગસાહસિકો, MSME અને સ્ટાર્ટઅપ્સને ચકાસાયેલ સરકારી યોજનાઓ શોધવા, વ્યવસાય વિચારો જોવા, નફાની આગાહી કરવા અને નાણાકીય આયોજન કરવામાં મદદ કરે છે.',
      },
      {
        question: 'આ પ્લેટફોર્મનો ઉપયોગ કોણ કરી શકે છે?',
        answer:
          'નવો સૂક્ષ્મ કે લઘુ વ્યવસાય શરૂ કરવા ઈચ્છતા લોકો, હાલના ગ્રામીણ કે શહેરી MSME માલિકો, મહિલા ઉદ્યોગસાહસિકો, કારીગરો અને સ્ટાર્ટઅપ સ્થાપકો તેનો ઉપયોગ કરી શકે છે.',
      },
      {
        question: 'શું નોંધણી જરૂરી છે?',
        answer:
          'હોમ, અમારા વિશે, સરકારી યોજનાઓ અને હેલ્પ સેન્ટર જોવા માટે નોંધણી જરૂરી નથી. સુરક્ષિત વ્યવસાય ડેશબોર્ડ, AI સલાહકાર, નફાની આગાહી, નાણાકીય આયોજન અને સાચવેલી યોજનાઓ ટ્રેક કરવા લોગિન જરૂરી છે.',
      },
      {
        question: 'AI વ્યવસાય સલાહકાર કેવી રીતે કાર્ય કરે છે?',
        answer:
          'AI વ્યવસાય સલાહકાર તમારી મૂડી મર્યાદા, કાર્યક્ષેત્ર (ગ્રામીણ, અર્ધ-શહેરી કે શહેરી) અને મુખ્ય ધ્યેયના આધારે કાર્યવાહી યાદી અને યોગ્ય MSME યોજના સૂચવે છે.',
      },
      {
        question: 'વ્યવસાયના વિચારોની ભલામણ કેવી રીતે થાય છે?',
        answer:
          'વ્યવસાય ભલામણો સ્થાનિક માંગ—જેમ કે કૃષિ પ્રોસેસિંગ, ડેરી, ઇકો-પેકેજિંગ, સોલાર સેવા અને ગ્રામીણ વેપાર—તથા અંદાજિત રોકાણ અને નફાના માર્જિનના આધારે તૈયાર કરાય છે.',
      },
      {
        question: 'નફાની આગાહી કેટલી ચોક્કસ હોય છે?',
        answer:
          'નફાની આગાહી તમે દાખલ કરેલી આવક અને ખર્ચની રકમ પરથી ચોક્કસ ચોખ્ખું માર્જિન, માસિક નફો અને વાર્ષિક નફો ગણે છે. સ્થાનિક બજારના સાચા ભાવ દાખલ કરવાથી અંદાજ અત્યંત વિશ્વસનીય બને છે.',
      },
      {
        question: 'હું સરકારી યોજનાઓ કેવી રીતે શોધી શકું?',
        answer:
          'ઉપરના મેનૂમાંથી "યોજનાઓ" પૃષ્ઠ ખોલો, શ્રેણી કે વ્યવસાય તબક્કા દ્વારા ફિલ્ટર કરો અથવા કીવર્ડ શોધો. પાત્રતા, દસ્તાવેજ યાદી અને સત્તાવાર પોર્ટલ જોવા "વિગતો જુઓ" પર ક્લિક કરો.',
      },
      {
        question: 'શું મારી વ્યક્તિગત માહિતી સુરક્ષિત છે?',
        answer:
          'હા. વ્યાપારમિત્ર તમારો ડેટા કોઈ તૃતીય પક્ષને વેચતું કે વહેંચતું નથી. તમારી પ્રોફાઇલ અને સાચવેલી યોજનાઓ સુરક્ષિત રહે છે અને સત્તાવાર અરજીઓ માત્ર સરકારી પોર્ટલ પર જ થાય છે.',
      },
      {
        question: 'શું હું મારી પસંદગીની ભાષા બદલી શકું?',
        answer:
          'હા. અંગ્રેજી, હિન્દી અને ગુજરાતી વચ્ચે બદલવા ઉપરના નેવિગેશન બારમાં ગ્લોબ આઇકન પર ક્લિક કરો. સમગ્ર વેબસાઇટ તરત જ અનુવાદિત થાય છે અને તમારી પસંદગી સાચવે છે.',
      },
    ],
    resources: [
      {
        id: 'guide-start',
        icon: 'bi-journal-bookmark-fill',
        title: 'શરૂઆતની માર્ગદર્શિકા',
        description:
          'ખાતું બનાવવા, ઉદ્યોગ પ્રોફાઇલ સેટ કરવા અને સુરક્ષિત ડેશબોર્ડ વાપરવાના સરળ પગલાં.',
        steps: [
          'પગલું 1: તમારા વ્યવસાયનું નામ, ક્ષેત્ર અને હાલના તબક્કા સાથે નોંધણી કરો.',
          'પગલું 2: તૈયારી સ્કોર વધારવા ખાતું અને સેટિંગ્સમાં ઉદ્યમ નોંધણી સ્થિતિ ચકાસો.',
          'પગલું 3: યોજનાઓ જુઓ અને 2–3 યોગ્ય યોજનાઓ ડેશબોર્ડમાં બુકમાર્ક કરો.',
        ],
        tip: 'તમે કાયમી પ્રોફાઇલ બનાવતા પહેલાં સાધનો જોવા ઈચ્છો તો લોગિન પર ડેમો ઉદ્યોગ વિકલ્પ વાપરો.',
      },
      {
        id: 'guide-ai',
        icon: 'bi-stars',
        title: 'AI સાધનોની માર્ગદર્શિકા',
        description:
          'યોગ્ય ઉદ્યોગ પસંદ કરવા AI વ્યવસાય સલાહકાર અને વ્યવસાય વિચારો કેવી રીતે વાપરવા તે શીખો.',
        steps: [
          'પગલું 1: ડેશબોર્ડમાં AI વ્યવસાય સલાહકાર ખોલો અને તમારી મૂડી મર્યાદા પસંદ કરો.',
          'પગલું 2: મળેલી કાર્યવાહી યાદીની તુલના વ્યવસાય વિચારો ટેબ સાથે કરો.',
          'પગલું 3: સૂચવેલી યોજનાને યોજના ડિરેક્ટરીમાંથી બુકમાર્ક કરો.',
        ],
        tip: 'મશીનરી ખરીદતા પહેલાં સ્થાનિક માંગ અને કાર્યકારી મૂડી જરૂરિયાતની ચકાસણી કરો.',
      },
      {
        id: 'guide-planning',
        icon: 'bi-pie-chart-fill',
        title: 'વ્યવસાય આયોજન માર્ગદર્શિકા',
        description:
          'આવક વિરુદ્ધ સંચાલન ખર્ચ, નફાનું માર્જિન અને સબસિડી-આધારિત EMI આયોજન સમજો.',
        steps: [
          'પગલું 1: નફાની આગાહીમાં કાચો માલ, સ્ટાફ/ભાડું અને પરિવહન ખર્ચ અલગથી લખો.',
          'પગલું 2: સુરક્ષા ચકાસવા પહેલાં ઓછા આવક અંદાજ સાથે પરીક્ષણ કરો.',
          'પગલું 3: સબસિડી સાથે લોન હપ્તા જોવા નાણાકીય આયોજન ખોલો.',
        ],
        tip: 'લોન હપ્તા ઉપરાંત ઓછામાં ઓછા 2 મહિનાના સંચાલન ખર્ચ જેટલી રોકડ અનામત રાખો.',
      },
      {
        id: 'guide-msme',
        icon: 'bi-patch-check-fill',
        title: 'MSME અને ઉદ્યમ માહિતી',
        description:
          'ઉદ્યમ નોંધણીના ફાયદા, MSME વર્ગીકરણ મર્યાદા અને મુખ્ય દસ્તાવેજોની આવશ્યક માહિતી.',
        steps: [
          'સૂક્ષ્મ ઉદ્યોગ: ₹1 કરોડ સુધી રોકાણ અને ₹5 કરોડ સુધી ટર્નઓવર.',
          'લઘુ ઉદ્યોગ: ₹10 કરોડ સુધી રોકાણ અને ₹50 કરોડ સુધી ટર્નઓવર.',
          'ઉદ્યમ નોંધણી સત્તાવાર MSME પોર્ટલ પર પેપરલેસ અને મફત છે તથા મુદ્રા, CGTMSE અને ZED લાભ ખોલે છે.',
        ],
        tip: 'ઓનલાઈન ઉદ્યમ નોંધણી કરતી વખતે તમારો આધાર-લિંક્ડ મોબાઇલ નંબર ચાલુ રાખો.',
      },
    ],
  },

  mr: {
    categories: [
      {
        id: 'getting-started',
        icon: 'bi-rocket-takeoff-fill',
        title: 'सुरुवात कशी करावी',
        topics: [
          'नोंदणी कशी करावी.',
          'लॉगिन कसे करावे.',
          'व्यवसाय प्रोफाइल कशी पूर्ण करावी.',
        ],
        summary:
          'दोन मिनिटांपेक्षा कमी वेळात तुमचे व्यापारमित्र खाते तयार करा आणि उद्यम प्रोफाइल सेट करा.',
        steps: [
          'वरच्या बारमध्ये "लॉगिन / नोंदणी" किंवा होम पेजवर "नोंदणी करा" बटणावर क्लिक करा.',
          'संस्थापकाचे नाव, व्यवसायाचे नाव, ईमेल, गाव/शहर, व्यवसाय टप्पा आणि मुख्य क्षेत्र भरा.',
          'कधीही तुमच्या ईमेल आणि पासवर्डने साइन इन करा (किंवा डेमो उद्यम पर्याय वापरा).',
          'उद्यम नोंदणी स्थिती व उलाढाल अद्ययावत करण्यासाठी डॅशबोर्डमध्ये "खाते आणि सेटिंग्ज" उघडा.',
        ],
        tip: 'व्यवसाय टप्पा आणि उद्यम स्थिती अद्ययावत ठेवल्यास तुमचा सज्जता स्कोर अचूक राहतो.',
      },
      {
        id: 'ai-advisor',
        icon: 'bi-cpu-fill',
        title: 'AI व्यवसाय सल्लागार',
        topics: [
          'AI व्यवसाय सल्लागार कसा वापरावा.',
          'व्यवसाय सूचना कशा मिळवाव्यात.',
          'AI शिफारसी कशा कार्य करतात.',
        ],
        summary:
          'तुमचे उपलब्ध भांडवल, कार्यक्षेत्र आणि ध्येयानुसार सुसूत्र मार्गदर्शन मिळवा.',
        steps: [
          'लॉगिन करा आणि डॅशबोर्ड साइडबारमधून "AI व्यवसाय सल्लागार" टॅब उघडा.',
          'उपलब्ध भांडवल निवडा, ग्रामीण, निम-शहरी किंवा शहरी क्षेत्र निवडा आणि मुख्य ध्येय ठरवा.',
          'तुमचा फोकस, कृती यादी आणि जुळणारी सरकारी योजना पाहण्यासाठी "सल्ला मिळवा" वर क्लिक करा.',
        ],
        tip: 'कमी भांडवलाचे सूक्ष्म उद्योग व अनुदानित विस्तार पर्याय तपासण्यासाठी वेगवेगळे बजेट वापरून पहा.',
      },
      {
        id: 'business-recommendations',
        icon: 'bi-lightbulb-fill',
        title: 'व्यवसाय शिफारसी',
        topics: [
          'योग्य व्यवसाय कल्पना कशा शोधाव्यात.',
          'स्थानिक व्यवसाय संधी कशा ओळखल्या जातात.',
          'शिफारसींचे निकाल कसे समजावेत.',
        ],
        summary:
          'वास्तविक भांडवल आणि नफ्याच्या अंदाजासह ग्रामीण व निम-शहरी उद्यम कल्पना पहा.',
        steps: [
          'तुमच्या डॅशबोर्डमधील "व्यवसाय कल्पना" विभागात जा.',
          'अन्न व कृषी प्रक्रिया, ग्रामीण किरकोळ, सेवा किंवा इको-पॅकेजिंगनुसार फिल्टर करा.',
          'प्रत्येक कार्डवर अंदाजे गुंतवणूक, अपेक्षित मार्जिन टक्केवारी आणि स्थानिक मागणी पहा.',
        ],
        tip: 'सुरुवातीचा आर्थिक ताण कमी करण्यासाठी उच्च मागणी असलेल्या कल्पनेला PMEGP किंवा मुद्रा कर्जाशी जोडा.',
      },
      {
        id: 'profit-prediction',
        icon: 'bi-graph-up-arrow',
        title: 'नफा अंदाज',
        topics: [
          'व्यवसायाचा खर्च आणि उत्पन्न कसे नोंदवावे.',
          'अंदाजे नफा कसा मोजला जातो.',
          'अंदाजाचे निकाल कसे समजावेत.',
        ],
        summary:
          'भांडवल गुंतवण्यापूर्वी मासिक निव्वळ नफा आणि संचालन मार्जिनचा अंदाज घ्या.',
        steps: [
          'तुमच्या डॅशबोर्डमधील "नफा अंदाज" विभाग उघडा.',
          'अपेक्षित मासिक उत्पन्न, कच्चा माल खर्च, कर्मचारी/भाडे/वीज आणि वाहतूक खर्च नोंदवा.',
          'अंदाजे मासिक निव्वळ नफा, निव्वळ मार्जिन % आणि वार्षिक नफा रिअल-टाइममध्ये पहा.',
        ],
        tip: 'हंगामी चढ-उतार व कर्ज हप्ते सुरक्षितपणे पेलण्यासाठी किमान 15%–20% निव्वळ मार्जिनचे लक्ष्य ठेवा.',
      },
      {
        id: 'financial-planning',
        icon: 'bi-calculator-fill',
        title: 'आर्थिक नियोजन',
        topics: [
          'गुंतवणूक आणि संचालन खर्च समजून घेणे.',
          'व्यवसाय बजेट तयार करणे.',
          'आर्थिक नियोजन मार्गदर्शन.',
        ],
        summary:
          'प्रकल्प कर्ज, अनुदान वजावट आणि मासिक EMI हप्त्यांचे स्पष्ट नियोजन करा.',
        steps: [
          'डॅशबोर्ड साइडबारमध्ये "आर्थिक नियोजन" उघडा.',
          'प्रकल्प कर्ज रक्कम, व्याजदर, कालावधी आणि अंदाजे मार्जिन अनुदान (0%–35%) स्लायडरने सेट करा.',
          'बँकेत जाण्यापूर्वी निव्वळ कर्ज मुद्दल आणि मासिक EMI तपासा.',
        ],
        tip: 'ग्रामीण भागात 25%–35% PMEGP अनुदानामुळे मासिक EMI चा ताण लक्षणीयरीत्या कमी होतो.',
      },
      {
        id: 'government-schemes',
        icon: 'bi-bank2',
        title: 'सरकारी योजना',
        topics: [
          'सरकारी योजना कशा पहाव्यात.',
          'पात्रता निकष समजून घेणे.',
          'लाभ आणि अर्ज मार्गदर्शन.',
        ],
        summary:
          'केंद्रीय MSME कर्जे, अनुदान आणि प्रमाणन कार्यक्रम शोधा, फिल्टर करा आणि बुकमार्क करा.',
        steps: [
          'लॉगिन न करताही वरच्या मेनूमधून कधीही "योजना" पृष्ठ पहा.',
          'कीवर्डने शोधा किंवा श्रेणी व व्यवसाय टप्प्यानुसार फिल्टर करा.',
          'पात्रता नियम, आवश्यक कागदपत्रे, कालावधी आणि अधिकृत पोर्टल लिंक पाहण्यासाठी "तपशील" वर क्लिक करा.',
          'लॉगिन केल्यानंतर डॅशबोर्डवर स्थिती ट्रॅक करण्यासाठी योजना बुकमार्क करा.',
        ],
        tip: 'अर्ज करण्यापूर्वी आधार, पॅन, उद्यम प्रमाणपत्र आणि 6 महिन्यांचे बँक स्टेटमेंट तयार ठेवा.',
      },
      {
        id: 'account-settings',
        icon: 'bi-gear-fill',
        title: 'खाते आणि सेटिंग्ज',
        topics: [
          'प्रोफाइल माहिती अद्ययावत करणे.',
          'पासवर्ड बदलणे.',
          'खाते प्राधान्ये व्यवस्थापित करणे.',
        ],
        summary:
          'तुमचा व्यवसाय तपशील, पासवर्ड आणि भाषा प्राधान्ये नेहमी अद्ययावत ठेवा.',
        steps: [
          'लॉगिन करा आणि डॅशबोर्ड साइडबारमध्ये "खाते आणि सेटिंग्ज" निवडा.',
          'संस्थापकाचे नाव, व्यवसाय नाव, क्षेत्र, टप्पा, उलाढाल किंवा उद्यम स्थिती बदलून "प्रोफाइल जतन करा" दाबा.',
          'पासवर्ड बदलण्यासाठी त्याच पृष्ठावरील "पासवर्ड बदला" विभाग वापरा.',
          'इंग्रजी, हिंदी, गुजराती, मराठी आणि तेलुगू यांपैकी भाषा निवडण्यासाठी वरच्या बारमधील ग्लोब आयकॉन वापरा.',
        ],
        tip: 'ब्राउझर रीफ्रेश केल्यानंतरही तुमची निवडलेली भाषा सर्व पृष्ठांवर कायम राहते.',
      },
    ],
    faqs: [
      {
        question: 'व्यापारमित्र म्हणजे काय?',
        answer:
          'व्यापारमित्र हे ग्रामीण उद्योजक, MSME आणि स्टार्टअप्सना सत्यापित सरकारी योजना शोधणे, व्यवसाय कल्पना तपासणे, नफा अंदाज लावणे आणि आर्थिक नियोजन करणे यांसाठी तयार केलेले निर्णय-सहाय्य वेब प्लॅटफॉर्म आहे.',
      },
      {
        question: 'या प्लॅटफॉर्मचा वापर कोण करू शकते?',
        answer:
          'नवीन सूक्ष्म किंवा लघु व्यवसाय सुरू करू इच्छिणारे उद्योजक, विद्यमान ग्रामीण/शहरी MSME मालक, महिला उद्योजक, कारागीर आणि स्टार्टअप संस्थापक याचा वापर करू शकतात.',
      },
      {
        question: 'नोंदणी करणे आवश्यक आहे का?',
        answer:
          'होम, आमच्याबद्दल, सरकारी योजना आणि मदत केंद्र पाहण्यासाठी नोंदणी आवश्यक नाही. सुरक्षित व्यवसाय डॅशबोर्ड, AI सल्लागार, नफा अंदाज, आर्थिक नियोजन आणि जतन केलेल्या योजना ट्रॅक करण्यासाठी लॉगिन आवश्यक आहे.',
      },
      {
        question: 'AI व्यवसाय सल्लागार कसा काम करतो?',
        answer:
          'AI व्यवसाय सल्लागार तुमची भांडवल मर्यादा, कार्यक्षेत्र (ग्रामीण, निम-शहरी किंवा शहरी) आणि मुख्य ध्येयानुसार कृती यादी तयार करून योग्य MSME योजना सुचवतो.',
      },
      {
        question: 'व्यवसाय कल्पनांची शिफारस कशी केली जाते?',
        answer:
          'कृषी प्रक्रिया, दुग्धव्यवसाय, इको-पॅकेजिंग, सौर सेवा आणि ग्रामीण किरकोळ यांसारख्या प्रत्यक्ष स्थानिक मागणीवर आधारित कल्पना गुंतवणूक व नफ्याच्या अंदाजासह दिल्या जातात.',
      },
      {
        question: 'नफा अंदाज किती अचूक असतात?',
        answer:
          'नफा अंदाज तुम्ही भरलेल्या उत्पन्न व खर्चाच्या आकड्यांवरून अचूक निव्वळ मार्जिन, मासिक नफा आणि वार्षिक नफा मोजतो. स्थानिक बाजारभाव अचूक भरल्यास नियोजनासाठी अत्यंत उपयुक्त ठरतो.',
      },
      {
        question: 'मी सरकारी योजना कशा शोधू शकतो?',
        answer:
          'वरच्या मेनूमधून "योजना" पृष्ठ उघडा, श्रेणी किंवा व्यवसाय टप्प्यानुसार फिल्टर करा किंवा कीवर्ड शोधा. पात्रता, कागदपत्रे आणि अधिकृत पोर्टल पाहण्यासाठी "तपशील" वर क्लिक करा.',
      },
      {
        question: 'माझी वैयक्तिक माहिती सुरक्षित आहे का?',
        answer:
          'होय. व्यापारमित्र तुमचा डेटा कोणत्याही तृतीय पक्षाला विकत किंवा शेअर करत नाही. तुमची प्रोफाइल व जतन केलेल्या योजना सुरक्षित राहतात आणि अधिकृत अर्ज सरकारी पोर्टलवरच होतात.',
      },
      {
        question: 'मी माझी पसंतीची भाषा बदलू शकतो का?',
        answer:
          'होय. इंग्रजी, हिंदी, गुजराती, मराठी आणि तेलुगू यांमध्ये बदलण्यासाठी वरच्या नेव्हिगेशन बारमधील ग्लोब आयकॉनवर क्लिक करा. संपूर्ण वेबसाइट लगेच अनुवादित होते आणि निवड लक्षात ठेवली जाते.',
      },
    ],
    resources: [
      {
        id: 'guide-start',
        icon: 'bi-journal-bookmark-fill',
        title: 'सुरुवातीची मार्गदर्शिका',
        description:
          'खाते तयार करणे, उद्यम प्रोफाइल सेट करणे आणि सुरक्षित डॅशबोर्ड वापरण्याचे सोपे टप्पे.',
        steps: [
          'टप्पा 1: व्यवसायाचे नाव, क्षेत्र आणि सध्याच्या टप्प्यासह नोंदणी करा.',
          'टप्पा 2: सज्जता स्कोर वाढवण्यासाठी खाते आणि सेटिंग्जमध्ये उद्यम नोंदणी तपासा.',
          'टप्पा 3: योजना पहा आणि 2–3 उपयुक्त योजना डॅशबोर्डमध्ये बुकमार्क करा.',
        ],
        tip: 'कायमस्वरूपी प्रोफाइल तयार करण्यापूर्वी साधने पाहण्यासाठी लॉगिन पृष्ठावर डेमो उद्यम पर्याय वापरू शकता.',
      },
      {
        id: 'guide-ai',
        icon: 'bi-stars',
        title: 'AI साधनांची मार्गदर्शिका',
        description:
          'योग्य व्यवसाय निवडण्यासाठी AI व्यवसाय सल्लागार आणि व्यवसाय कल्पना कशा वापराव्यात ते शिका.',
        steps: [
          'टप्पा 1: डॅशबोर्डमध्ये AI व्यवसाय सल्लागार उघडा आणि तुमची भांडवल मर्यादा निवडा.',
          'टप्पा 2: मिळालेल्या कृती यादीची तुलना व्यवसाय कल्पना टॅबशी करा.',
          'टप्पा 3: सुचवलेली योजना योजना निर्देशिकेतून बुकमार्क करा.',
        ],
        tip: 'यंत्रसामग्री खरेदीपूर्वी स्थानिक मागणी व खेळत्या भांडवलाचा वेग तपासून पहा.',
      },
      {
        id: 'guide-planning',
        icon: 'bi-pie-chart-fill',
        title: 'व्यवसाय नियोजन मार्गदर्शिका',
        description:
          'उत्पन्न विरुद्ध संचालन खर्च, नफा मार्जिन आणि अनुदान-समायोजित EMI नियोजन समजून घ्या.',
        steps: [
          'टप्पा 1: नफा अंदाजामध्ये कच्चा माल, कर्मचारी/भाडे आणि वाहतूक खर्च स्वतंत्रपणे नोंदवा.',
          'टप्पा 2: सुरक्षितता तपासण्यासाठी प्रथम कमी उत्पन्न अंदाजाने चाचणी करा.',
          'टप्पा 3: अनुदानासह कर्ज हप्ते पाहण्यासाठी आर्थिक नियोजन उघडा.',
        ],
        tip: 'कर्ज हप्त्यांबरोबरच किमान 2 महिन्यांच्या संचालन खर्चाएवढी रोख रक्कम राखीव ठेवा.',
      },
      {
        id: 'guide-msme',
        icon: 'bi-patch-check-fill',
        title: 'MSME आणि उद्यम माहिती',
        description:
          'उद्यम नोंदणीचे फायदे, MSME वर्गीकरण मर्यादा आणि मुख्य कागदपत्रांची आवश्यक माहिती.',
        steps: [
          'सूक्ष्म उद्योग: ₹1 कोटींपर्यंत गुंतवणूक आणि ₹5 कोटींपर्यंत उलाढाल.',
          'लघु उद्योग: ₹10 कोटींपर्यंत गुंतवणूक आणि ₹50 कोटींपर्यंत उलाढाल.',
          'उद्यम नोंदणी अधिकृत MSME पोर्टलवर पेपरलेस व मोफत असून मुद्रा, CGTMSE आणि ZED लाभ देते.',
        ],
        tip: 'ऑनलाइन उद्यम नोंदणी करताना आधारशी जोडलेला मोबाइल क्रमांक सोबत ठेवा.',
      },
    ],
  },

  te: {
    categories: [
      {
        id: 'getting-started',
        icon: 'bi-rocket-takeoff-fill',
        title: 'ప్రారంభించడం ఎలా',
        topics: [
          'నమోదు ఎలా చేసుకోవాలి.',
          'లాగిన్ ఎలా అవ్వాలి.',
          'వ్యాపార ప్రొఫైల్ ఎలా పూర్తి చేయాలి.',
        ],
        summary:
          'రెండు నిమిషాల్లోపు మీ వ్యాపారమిత్ర ఖాతాను సృష్టించి సంస్థ ప్రొఫైల్‌ను సెటప్ చేయండి.',
        steps: [
          'పై బార్‌లోని "లాగిన్ / నమోదు" లేదా హోమ్ పేజీలోని "నమోదు చేసుకోండి" బటన్‌పై క్లిక్ చేయండి.',
          'స్థాపకుడి పేరు, వ్యాపారం పేరు, ఇమెయిల్, గ్రామం/నగరం, వ్యాపార దశ మరియు ప్రధాన రంగాన్ని నమోదు చేయండి.',
          'మీ ఇమెయిల్ మరియు పాస్‌వర్డ్‌తో ఎప్పుడైనా సైన్ ఇన్ చేయండి (లేదా డెమో సంస్థను ప్రయత్నించండి).',
          'మీ ఉద్యమ్ నమోదు స్థితి మరియు టర్నోవర్ అప్‌డేట్ చేయడానికి డ్యాష్‌బోర్డ్‌లో "ఖాతా & సెట్టింగ్‌లు" తెరవండి.',
        ],
        tip: 'మీ వ్యాపార దశ మరియు ఉద్యమ్ స్థితిని అప్‌డేట్‌గా ఉంచడం ద్వారా సన్నద్ధత స్కోర్ ఖచ్చితంగా ఉంటుంది.',
      },
      {
        id: 'ai-advisor',
        icon: 'bi-cpu-fill',
        title: 'AI వ్యాపార సలహాదారు',
        topics: [
          'AI వ్యాపార సలహాదారుని ఎలా ఉపయోగించాలి.',
          'వ్యాపార సూచనలు ఎలా పొందాలి.',
          'AI సిఫార్సులు ఎలా పనిచేస్తాయి.',
        ],
        summary:
          'మీ అందుబాటులో ఉన్న మూలధనం, ప్రాంతం మరియు లక్ష్యం ఆధారంగా నిర్మాణాత్మక మార్గదర్శనం పొందండి.',
        steps: [
          'లాగిన్ అయి డ్యాష్‌బోర్డ్ సైడ్‌బార్ నుండి "AI వ్యాపార సలహాదారు" ట్యాబ్ తెరవండి.',
          'అందుబాటులో ఉన్న మూలధనాన్ని ఎంచుకుని గ్రామీణ, అర్ధ-పట్టణ లేదా పట్టణ ప్రాంతం మరియు లక్ష్యాన్ని ఎంచుకోండి.',
          'మీ ఫోకస్ ప్రాంతం, చర్యల జాబితా మరియు సరిపోయే ప్రభుత్వ పథకాన్ని చూడటానికి "మార్గదర్శనం పొందండి" క్లిక్ చేయండి.',
        ],
        tip: 'తక్కువ పెట్టుబడి యూనిట్లను సబ్సిడీ ఆధారిత విస్తరణ మార్గాలతో పోల్చడానికి వేర్వేరు బడ్జెట్లను పరీక్షించండి.',
      },
      {
        id: 'business-recommendations',
        icon: 'bi-lightbulb-fill',
        title: 'వ్యాపార సిఫార్సులు',
        topics: [
          'తగిన వ్యాపార ఆలోచనలను ఎలా కనుగొనాలి.',
          'స్థానిక వ్యాపార అవకాశాలు ఎలా గుర్తించబడతాయి.',
          'సిఫార్సు ఫలితాలను ఎలా అర్థం చేసుకోవాలి.',
        ],
        summary:
          'వాస్తవిక పెట్టుబడి మరియు లాభ అంచనాలతో గ్రామీణ, అర్ధ-పట్టణ సంస్థ ఆలోచనలను అన్వేషించండి.',
        steps: [
          'మీ డ్యాష్‌బోర్డ్‌లోని "వ్యాపార ఆలోచనలు" విభాగానికి వెళ్ళండి.',
          'వ్యవసాయం & ఫుడ్ ప్రాసెసింగ్, గ్రామీణ రిటైల్, సేవలు లేదా ఇకో-ప్యాకేజింగ్ ప్రకారం ఫిల్టర్ చేయండి.',
          'ప్రతి కార్డులో అంచనా పెట్టుబడి, ఆశించిన మార్జిన్ శాతం మరియు స్థానిక డిమాండ్‌ను సమీక్షించండి.',
        ],
        tip: 'ప్రారంభ ఖర్చు భారాన్ని తగ్గించడానికి అధిక డిమాండ్ ఉన్న స్థానిక వ్యాపారాన్ని PMEGP లేదా ముద్రా రుణంతో జతచేయండి.',
      },
      {
        id: 'profit-prediction',
        icon: 'bi-graph-up-arrow',
        title: 'లాభ అంచనా',
        topics: [
          'వ్యాపార ఖర్చులు మరియు ఆదాయాన్ని ఎలా నమోదు చేయాలి.',
          'అంచనా లాభం ఎలా లెక్కించబడుతుంది.',
          'అంచనా ఫలితాలను ఎలా అర్థం చేసుకోవాలి.',
        ],
        summary:
          'మూలధనం పెట్టుబడి పెట్టే ముందు నెలవారీ నికర లాభం మరియు నిర్వహణ మార్జిన్లను అంచనా వేయండి.',
        steps: [
          'మీ డ్యాష్‌బోర్డ్‌లో "లాభ అంచనా" విభాగాన్ని తెరవండి.',
          'అంచనా నెలవారీ ఆదాయం, ముడి పదార్థాల ఖర్చు, సిబ్బంది/అద్దె/విద్యుత్ మరియు రవాణా ఖర్చులను నమోదు చేయండి.',
          'నిజ సమయంలో లెక్కించబడిన నెలవారీ నికర లాభం, నికర మార్జిన్ % మరియు వార్షిక లాభాన్ని చూడండి.',
        ],
        tip: 'కాలానుగుణ డిమాండ్ మార్పులు మరియు రుణ వాయిదాలను తట్టుకోవడానికి కనీసం 15%–20% నికర మార్జిన్ లక్ష్యంగా పెట్టుకోండి.',
      },
      {
        id: 'financial-planning',
        icon: 'bi-calculator-fill',
        title: 'ఆర్థిక ప్రణాళిక',
        topics: [
          'పెట్టుబడి మరియు నిర్వహణ ఖర్చులను అర్థం చేసుకోవడం.',
          'వ్యాపార బడ్జెటింగ్.',
          'ఆర్థిక ప్రణాళిక మార్గదర్శనం.',
        ],
        summary:
          'ప్రాజెక్ట్ రుణం, సబ్సిడీ తగ్గింపులు మరియు నెలవారీ EMI చెల్లింపులను స్పష్టంగా ప్లాన్ చేయండి.',
        steps: [
          'డ్యాష్‌బోర్డ్ సైడ్‌బార్‌లో "ఆర్థిక ప్రణాళిక" తెరవండి.',
          'ప్రాజెక్ట్ రుణ మొత్తం, వార్షిక వడ్డీ రేటు, కాలపరిమితి మరియు అంచనా మార్జిన్ సబ్సిడీ (0%–35%) స్లైడర్లను ఉపయోగించండి.',
          'బ్యాంకును సంప్రదించే ముందే నికర రుణ అసలు మరియు నెలవారీ EMI చెల్లింపును తనిఖీ చేయండి.',
        ],
        tip: 'గ్రామీణ ప్రాంతాల్లో 25%–35% PMEGP సబ్సిడీని జోడించడం వల్ల నెలవారీ EMI భారం గణనీయంగా తగ్గుతుంది.',
      },
      {
        id: 'government-schemes',
        icon: 'bi-bank2',
        title: 'ప్రభుత్వ పథకాలు',
        topics: [
          'ప్రభుత్వ పథకాలను ఎలా అన్వేషించాలి.',
          'అర్హత ప్రమాణాలను అర్థం చేసుకోవడం.',
          'ప్రయోజనాలు మరియు దరఖాస్తు మార్గదర్శనం.',
        ],
        summary:
          'కేంద్ర MSME రుణాలు, సబ్సిడీలు మరియు సర్టిఫికేషన్ కార్యక్రమాలను వెతకండి, ఫిల్టర్ చేయండి మరియు సేవ్ చేయండి.',
        steps: [
          'లాగిన్ అవసరం లేకుండానే పై మెనూ నుండి ఎప్పుడైనా "పథకాలు" పేజీని చూడండి.',
          'కీవర్డ్ ద్వారా వెతకండి లేదా వర్గం మరియు వ్యాపార దశ ద్వారా ఫిల్టర్ చేయండి.',
          'అర్హత నియమాలు, అవసరమైన పత్రాలు, సమయం మరియు అధికారిక పోర్టల్ లింకులను చూడటానికి "వివరాలు" క్లిక్ చేయండి.',
          'లాగిన్ అయిన తర్వాత డ్యాష్‌బోర్డ్‌లో స్థితిని ట్రాక్ చేయడానికి పథకాలను బుక్‌మార్క్ చేయండి.',
        ],
        tip: 'దరఖాస్తు చేసే ముందు ఆధార్, పాన్, ఉద్యమ్ సర్టిఫికెట్ మరియు 6 నెలల బ్యాంక్ స్టేట్‌మెంట్ సిద్ధంగా ఉంచుకోండి.',
      },
      {
        id: 'account-settings',
        icon: 'bi-gear-fill',
        title: 'ఖాతా & సెట్టింగ్‌లు',
        topics: [
          'ప్రొఫైల్ సమాచారాన్ని అప్‌డేట్ చేయడం.',
          'పాస్‌వర్డ్ మార్చడం.',
          'ఖాతా ప్రాధాన్యతలను నిర్వహించడం.',
        ],
        summary:
          'మీ వ్యాపార వివరాలు, పాస్‌వర్డ్ మరియు భాష ప్రాధాన్యతలను ఎల్లప్పుడూ తాజాగా ఉంచండి.',
        steps: [
          'లాగిన్ అయి డ్యాష్‌బోర్డ్ సైడ్‌బార్‌లో "ఖాతా & సెట్టింగ్‌లు" ఎంచుకోండి.',
          'పేరు, వ్యాపారం పేరు, రంగం, దశ, టర్నోవర్ లేదా ఉద్యమ్ స్థితిని అప్‌డేట్ చేసి "ప్రొఫైల్ సేవ్ చేయండి" క్లిక్ చేయండి.',
          'పాస్‌వర్డ్ మార్చడానికి అదే పేజీలోని "పాస్‌వర్డ్ మార్చండి" విభాగాన్ని ఉపయోగించండి.',
          'ఇంగ్లీష్, హిందీ, గుజరాతీ, మరాఠీ మరియు తెలుగు మధ్య మారడానికి పై బార్‌లోని గ్లోబ్ ఐకాన్ ఉపయోగించండి.',
        ],
        tip: 'బ్రౌజర్ రిఫ్రెష్ చేసిన తర్వాత కూడా మీరు ఎంచుకున్న భాష అన్ని పేజీలలో కొనసాగుతుంది.',
      },
    ],
    faqs: [
      {
        question: 'వ్యాపారమిత్ర అంటే ఏమిటి?',
        answer:
          'వ్యాపారమిత్ర అనేది గ్రామీణ వ్యాపారవేత్తలు, MSMEలు మరియు స్టార్టప్‌లు ధృవీకరించిన ప్రభుత్వ పథకాలను కనుగొనడం, వ్యాపార ఆలోచనలను చూడటం, లాభాలను అంచనా వేయడం మరియు ఆర్థిక ప్రణాళిక వేయడంలో సహాయపడే వెబ్ ప్లాట్‌ఫారమ్.',
      },
      {
        question: 'ఈ ప్లాట్‌ఫారమ్‌ను ఎవరు ఉపయోగించవచ్చు?',
        answer:
          'సూక్ష్మ లేదా చిన్న వ్యాపారాన్ని ప్రారంభించాలనుకునే వారు, ప్రస్తుత గ్రామీణ లేదా పట్టణ MSME యజమానులు, మహిళా వ్యాపారవేత్తలు, చేతివృత్తులవారు మరియు స్టార్టప్ స్థాపకులు దీనిని ఉపయోగించవచ్చు.',
      },
      {
        question: 'నమోదు చేసుకోవడం తప్పనిసరా?',
        answer:
          'హోమ్, మా గురించి, ప్రభుత్వ పథకాలు మరియు సహాయ కేంద్రం చూడటానికి నమోదు అవసరం లేదు. రక్షిత డ్యాష్‌బోర్డ్, AI సలహాదారు, లాభ అంచనా, ఆర్థిక ప్రణాళిక మరియు సేవ్ చేసిన పథకాలను ట్రాక్ చేయడానికి లాగిన్ అవసరం.',
      },
      {
        question: 'AI వ్యాపార సలహాదారు ఎలా పనిచేస్తుంది?',
        answer:
          'AI వ్యాపార సలహాదారు మీ మూలధన పరిధి, ప్రాంతం (గ్రామీణ, అర్ధ-పట్టణ లేదా పట్టణ) మరియు ప్రధాన లక్ష్యాన్ని విశ్లేషించి చర్యల జాబితా మరియు సరిపోయే MSME పథకాన్ని సూచిస్తుంది.',
      },
      {
        question: 'వ్యాపార ఆలోచనలు ఎలా సిఫార్సు చేయబడతాయి?',
        answer:
          'వ్యవసాయ ప్రాసెసింగ్, డెయిరీ, ఇకో-ప్యాకేజింగ్, సోలార్ సర్వీస్ మరియు గ్రామీణ రిటైల్ వంటి స్థానిక డిమాండ్ ఆధారంగా పెట్టుబడి మరియు ఆశించిన లాభ మార్జిన్లతో కలిపి వ్యాపార ఆలోచనలు అందించబడతాయి.',
      },
      {
        question: 'లాభ అంచనాలు ఎంత ఖచ్చితమైనవి?',
        answer:
          'లాభ అంచనా మీరు నమోదు చేసే ఆదాయం మరియు ఖర్చుల నుండి ఖచ్చితమైన నికర మార్జిన్, నెలవారీ లాభం మరియు వార్షిక లాభాన్ని లెక్కిస్తుంది. స్థానిక వాస్తవ ధరలను నమోదు చేయడం వల్ల ప్రణాళిక మరింత నమ్మదగినదిగా ఉంటుంది.',
      },
      {
        question: 'నేను ప్రభుత్వ పథకాలను ఎలా కనుగొనగలను?',
        answer:
          'పై మెనూ నుండి "పథకాలు" పేజీని తెరిచి, వర్గం లేదా వ్యాపార దశ ద్వారా ఫిల్టర్ చేయండి లేదా కీవర్డ్ వెతకండి. అర్హత, పత్రాల జాబితా మరియు అధికారిక పోర్టల్ కోసం "వివరాలు" క్లిక్ చేయండి.',
      },
      {
        question: 'నా వ్యక్తిగత సమాచారం సురక్షితంగా ఉంటుందా?',
        answer:
          'అవును. వ్యాపారమిత్ర మీ డేటాను మూడవ పక్షాలకు విక్రయించదు లేదా పంచదు. మీ ప్రొఫైల్ మరియు సేవ్ చేసిన పథకాలు సురక్షితంగా ఉంటాయి మరియు అధికారిక దరఖాస్తులు ప్రభుత్వ పోర్టల్స్‌లోనే జరుగుతాయి.',
      },
      {
        question: 'నేను నా ఇష్టమైన భాషను మార్చగలనా?',
        answer:
          'అవును. ఇంగ్లీష్, హిందీ, గుజరాతీ, మరాఠీ మరియు తెలుగు మధ్య మారడానికి పై నావిగేషన్ బార్‌లోని గ్లోబ్ ఐకాన్‌పై క్లిక్ చేయండి. మొత్తం వెబ్‌సైట్ వెంటనే అనువదించబడుతుంది మరియు మీ ఎంపిక సేవ్ చేయబడుతుంది.',
      },
    ],
    resources: [
      {
        id: 'guide-start',
        icon: 'bi-journal-bookmark-fill',
        title: 'ప్రారంభ మార్గదర్శిని',
        description:
          'ఖాతా సృష్టించడం, సంస్థ ప్రొఫైల్ సెటప్ చేయడం మరియు రక్షిత డ్యాష్‌బోర్డ్‌ను ఉపయోగించడం కోసం సులభమైన దశలు.',
        steps: [
          'దశ 1: మీ వ్యాపారం పేరు, రంగం మరియు ప్రస్తుత దశతో నమోదు చేసుకోండి.',
          'దశ 2: సన్నద్ధత స్కోర్‌ను పెంచడానికి ఖాతా & సెట్టింగ్‌లలో ఉద్యమ్ నమోదును ధృవీకరించండి.',
          'దశ 3: పథకాలను చూసి మీ డ్యాష్‌బోర్డ్‌లో 2–3 సరిపోయే పథకాలను బుక్‌మార్క్ చేయండి.',
        ],
        tip: 'శాశ్వత ప్రొఫైల్ సృష్టించే ముందు సాధనాలను చూడాలంటే లాగిన్ పేజీలో డెమో సంస్థ ఎంపికను ఉపయోగించవచ్చు.',
      },
      {
        id: 'guide-ai',
        icon: 'bi-stars',
        title: 'AI సాధనాల మార్గదర్శిని',
        description:
          'సరైన వ్యాపారాన్ని ఎంచుకోవడానికి AI వ్యాపార సలహాదారు మరియు వ్యాపార ఆలోచనలను ఎలా ఉపయోగించాలో నేర్చుకోండి.',
        steps: [
          'దశ 1: డ్యాష్‌బోర్డ్‌లో AI వ్యాపార సలహాదారుని తెరిచి మీ మూలధన పరిధిని ఎంచుకోండి.',
          'దశ 2: వచ్చిన చర్యల జాబితాను వ్యాపార ఆలోచనలు ట్యాబ్‌తో పోల్చండి.',
          'దశ 3: సూచించిన పథకాన్ని పథకాల డైరెక్టరీ నుండి బుక్‌మార్క్ చేయండి.',
        ],
        tip: 'యంత్రాలను కొనుగోలు చేసే ముందు స్థానిక డిమాండ్ మరియు వర్కింగ్ క్యాపిటల్ అవసరాన్ని తనిఖీ చేయండి.',
      },
      {
        id: 'guide-planning',
        icon: 'bi-pie-chart-fill',
        title: 'వ్యాపార ప్రణాళిక మార్గదర్శిని',
        description:
          'ఆదాయం vs నిర్వహణ ఖర్చులు, లాభ మార్జిన్లు మరియు సబ్సిడీ-ఆధారిత EMI ప్రణాళికను అర్థం చేసుకోండి.',
        steps: [
          'దశ 1: లాభ అంచనాలో ముడి పదార్థాలు, సిబ్బంది/అద్దె మరియు రవాణా ఖర్చులను విడిగా నమోదు చేయండి.',
          'దశ 2: భద్రతను తనిఖీ చేయడానికి ముందుగా తక్కువ ఆదాయ అంచనాలతో పరీక్షించండి.',
          'దశ 3: సబ్సిడీలతో రుణ EMI లను చూడటానికి ఆర్థిక ప్రణాళికను తెరవండి.',
        ],
        tip: 'రుణ వాయిదాలతో పాటు కనీసం 2 నెలల నిర్వహణ ఖర్చులకు సరిపడా నగదు నిల్వ ఉంచుకోండి.',
      },
      {
        id: 'guide-msme',
        icon: 'bi-patch-check-fill',
        title: 'MSME & ఉద్యమ్ సమాచారం',
        description:
          'ఉద్యమ్ నమోదు ప్రయోజనాలు, MSME వర్గీకరణ పరిమితులు మరియు ప్రధాన పత్రాల ముఖ్య సమాచారం.',
        steps: [
          'సూక్ష్మ సంస్థ: ₹1 కోటి వరకు పెట్టుబడి మరియు ₹5 కోట్ల వరకు టర్నోవర్.',
          'చిన్న సంస్థ: ₹10 కోట్ల వరకు పెట్టుబడి మరియు ₹50 కోట్ల వరకు టర్నోవర్.',
          'ఉద్యమ్ నమోదు అధికారిక MSME పోర్టల్‌లో పేపర్‌లెస్ & ఉచితం మరియు ముద్రా, CGTMSE, ZED ప్రయోజనాలను అందిస్తుంది.',
        ],
        tip: 'ఆన్‌లైన్‌లో ఉద్యమ్ నమోదు చేసేటప్పుడు ఆధార్‌తో లింక్ అయిన మొబైల్ నంబర్ సిద్ధంగా ఉంచుకోండి.',
      },
    ],
  },
};

export function getHelpContent(language = 'en') {
  return helpContent[language] || helpContent.en;
}
