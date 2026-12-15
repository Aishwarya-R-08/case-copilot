import { sha256, GENESIS_HASH, createAuditEntry } from './cryptoAudit.js';

export const SUSPECT_REGISTRY = [
  {
    id: 'I4C-SR-9012',
    identifierType: 'Bank Account',
    identifier: 'AXIS-91802004821',
    bankName: 'Axis Bank (Tiruchy Main)',
    upiId: 'raju.enterprises99@okaxis',
    riskTier: 'Layer-1 Mule (Confirmed)',
    flaggedBy: 'I4C Samanvaya / RBIH MuleHunter.AI',
    linkedDistricts: ['Tiruchy', 'Salem', 'Chennai'],
    totalFlaggedAmount: 1845000,
    lastSeen: '2026-12-14T09:10:00+05:30',
  },
  {
    id: 'I4C-SR-9018',
    identifierType: 'Phone Number',
    identifier: '+91 98401 22719',
    bankName: 'Airtel TN Circle (eKYC mismatch)',
    upiId: '—',
    riskTier: 'High-Risk Scam Caller',
    flaggedBy: 'Chakshu / TN-S4C Intel',
    linkedDistricts: ['Tiruchy', 'Salem', 'Chennai'],
    totalFlaggedAmount: 1420000,
    lastSeen: '2026-12-14T10:12:00+05:30',
  },
  {
    id: 'I4C-SR-9045',
    identifierType: 'Bank Account',
    identifier: 'HDFC-5020007749921',
    bankName: 'HDFC Bank (Guindy)',
    upiId: 'velmurugan.traders@okhdfcbank',
    riskTier: 'Layer-2 Aggregator Mule',
    flaggedBy: 'I4C Suspect Registry',
    linkedDistricts: ['Chennai', 'Tiruchy', 'Chengalpattu'],
    totalFlaggedAmount: 3120000,
    lastSeen: '2026-12-14T10:28:00+05:30',
  },
  {
    id: 'I4C-SR-9077',
    identifierType: 'Domain / URL',
    identifier: 'sbi-kyc-verify.in',
    bankName: 'Registrar: Hostinger / Cloudflare',
    upiId: '—',
    riskTier: 'Phishing / APK Dropper',
    flaggedBy: 'CERT-In / TN-S4C',
    linkedDistricts: ['Tiruchy', 'Salem'],
    totalFlaggedAmount: 985000,
    lastSeen: '2026-12-14T10:05:00+05:30',
  },
  {
    id: 'I4C-SR-9104',
    identifierType: 'Bank Account',
    identifier: 'ICICI-004105008812',
    bankName: 'ICICI Bank (RS Puram, CBE)',
    upiId: 'kongu.hr.desk@ybl',
    riskTier: 'Layer-1 Mule (Confirmed)',
    flaggedBy: 'MuleHunter.AI / Coimbatore CCPS',
    linkedDistricts: ['Coimbatore', 'Madurai', 'Tiruppur'],
    totalFlaggedAmount: 2290000,
    lastSeen: '2026-12-13T18:40:00+05:30',
  },
  {
    id: 'I4C-SR-9119',
    identifierType: 'Phone Number',
    identifier: '+91 97890 55412',
    bankName: 'Jio TN Circle',
    upiId: '—',
    riskTier: 'Syndicate Recruiter',
    flaggedBy: 'Madurai CCPS / Samanvaya',
    linkedDistricts: ['Coimbatore', 'Madurai'],
    totalFlaggedAmount: 1680000,
    lastSeen: '2026-12-13T17:15:00+05:30',
  },
  {
    id: 'I4C-SR-9132',
    identifierType: 'Bank Account',
    identifier: 'KOTAK-8812093411',
    bankName: 'Kotak Mahindra (T. Nagar)',
    upiId: 'surya.logistics88@okicici',
    riskTier: 'Layer-3 Cash-Out Mule',
    flaggedBy: 'I4C Samanvaya',
    linkedDistricts: ['Chennai', 'Vellore'],
    totalFlaggedAmount: 4510000,
    lastSeen: '2026-12-14T10:42:00+05:30',
  },
  {
    id: 'I4C-SR-9150',
    identifierType: 'Device IMEI Hash',
    identifier: 'IMEI-SHA-88f1c9a04e',
    bankName: 'Multi-SIM Android Box (Salem)',
    upiId: '—',
    riskTier: 'SIM-Box Infrastructure',
    flaggedBy: 'TN-S4C Cyber Forensics',
    linkedDistricts: ['Salem', 'Tiruchy'],
    totalFlaggedAmount: 1120000,
    lastSeen: '2026-12-14T08:55:00+05:30',
  },
];

export const HONEYPOT_FEED = [
  {
    id: 'HP-DEC-2026-01',
    timestamp: '2026-12-14T09:42:00+05:30',
    decoyPersona: 'TN-S4C Decoy Persona #04 (Simulated Isolated Sandbox)',
    scamChannel: 'WhatsApp + Phishing Web Decoy',
    capturedPhone: '+91 98401 22719',
    capturedUpi: 'raju.enterprises99@okaxis',
    capturedUrl: 'sbi-kyc-verify.in',
    scriptSnippet: '"Sir KYC expire aagudhu, 5 mins la verify pannunga ilana card block aagum. ₹10 test transfer pannunga."',
    matchedSyndicate: 'SYNDICATE-ALPHA (Cauvery KYC Ring)',
    authorization: 'Authorised TN-S4C Isolated Decoy Environment — Synthetic Log',
  },
  {
    id: 'HP-DEC-2026-02',
    timestamp: '2026-12-13T19:15:00+05:30',
    decoyPersona: 'TN-S4C Decoy Persona #09 (Simulated Isolated Sandbox)',
    scamChannel: 'Telegram Task Group Decoy',
    capturedPhone: '+91 97890 55412',
    capturedUpi: 'kongu.hr.desk@ybl',
    capturedUrl: 'amazon-parttime-vip[.]com',
    scriptSnippet: '"Prepaid task level 3 unlock panna ₹25,000 deposit pannunga, 30% bonus instant credit."',
    matchedSyndicate: 'SYNDICATE-BETA (Kongu Job-Task Ring)',
    authorization: 'Authorised TN-S4C Isolated Decoy Environment — Synthetic Log',
  },
  {
    id: 'HP-DEC-2026-03',
    timestamp: '2026-12-12T15:30:00+05:30',
    decoyPersona: 'TN-S4C Decoy Persona #02 (Simulated Isolated Sandbox)',
    scamChannel: 'IVR / Voice-Clone Decoy',
    capturedPhone: '+91 94432 88104',
    capturedUpi: 'cbi.escrow.verify@oksbi',
    capturedUrl: 'ncb-notice-portal[.]org',
    scriptSnippet: '"This is Mumbai Cyber Narcotics. Your Aadhaar parcel has drugs. Stay on Skype video for Digital Arrest clearance."',
    matchedSyndicate: 'Unclustered / Monitoring',
    authorization: 'Authorised TN-S4C Isolated Decoy Environment — Synthetic Log',
  },
];

export const FEATURED_DEMO_TRANSACTIONS = [
  {
    txId: 'UTR-634910284401',
    timestamp: '2026-12-14T10:18:12+05:30',
    fromAccount: 'SBI-30991244012 (Victim: Muthukumar R.)',
    fromId: 'ACC-VICTIM-01',
    toAccount: 'AXIS-91802004821 (Raju Enterprises)',
    toId: 'ACC-MULE-L1-A',
    toBank: 'Axis Bank',
    toUpi: 'raju.enterprises99@okaxis',
    amount: 45000,
    channel: 'UPI',
    layer: 1,
    accountAgeDays: 19,
    fanOutCount: 4,
    velocityMins: 4,
    registryMatch: 'I4C-SR-9012',
    note: 'First disputed transfer via phishing link',
  },
  {
    txId: 'UTR-634910289912',
    timestamp: '2026-12-14T10:21:05+05:30',
    fromAccount: 'SBI-30991244012 (Victim: Muthukumar R.)',
    fromId: 'ACC-VICTIM-01',
    toAccount: 'AXIS-91802004821 (Raju Enterprises)',
    toId: 'ACC-MULE-L1-A',
    toBank: 'Axis Bank',
    toUpi: 'raju.enterprises99@okaxis',
    amount: 50000,
    channel: 'UPI',
    layer: 1,
    accountAgeDays: 19,
    fanOutCount: 4,
    velocityMins: 3,
    registryMatch: 'I4C-SR-9012',
    note: 'Second disputed transfer (KYC retry prompt)',
  },
  {
    txId: 'UTR-634910294108',
    timestamp: '2026-12-14T10:24:30+05:30',
    fromAccount: 'SBI-30991244012 (Victim: Muthukumar R.)',
    fromId: 'ACC-VICTIM-01',
    toAccount: 'IOB-11200948102 (Kaveri Telecom Point)',
    toId: 'ACC-MULE-L1-B',
    toBank: 'Indian Overseas Bank',
    toUpi: 'kaveri.pay82@okicici',
    amount: 50000,
    channel: 'UPI',
    layer: 1,
    accountAgeDays: 34,
    fanOutCount: 2,
    velocityMins: 6,
    registryMatch: null,
    note: 'Third disputed transfer split to secondary L1 mule',
  },
  {
    txId: 'IMPS-4829100341',
    timestamp: '2026-12-14T10:27:45+05:30',
    fromAccount: 'AXIS-91802004821 (Raju Enterprises)',
    fromId: 'ACC-MULE-L1-A',
    toAccount: 'HDFC-5020007749921 (Velmurugan Traders)',
    toId: 'ACC-MULE-L2-A',
    toBank: 'HDFC Bank',
    toUpi: 'velmurugan.traders@okhdfcbank',
    amount: 72000,
    channel: 'IMPS',
    layer: 2,
    accountAgeDays: 27,
    fanOutCount: 5,
    velocityMins: 6,
    registryMatch: 'I4C-SR-9045',
    note: 'Rapid consolidation from L1 to L2 aggregator',
  },
  {
    txId: 'IMPS-4829100592',
    timestamp: '2026-12-14T10:29:10+05:30',
    fromAccount: 'AXIS-91802004821 (Raju Enterprises)',
    fromId: 'ACC-MULE-L1-A',
    toAccount: 'CANARA-092120100451 (Sri Balaji Forex)',
    toId: 'ACC-MULE-L2-B',
    toBank: 'Canara Bank',
    toUpi: 'balajifx@ybl',
    amount: 21500,
    channel: 'IMPS',
    layer: 2,
    accountAgeDays: 41,
    fanOutCount: 3,
    velocityMins: 8,
    registryMatch: null,
    note: 'Partial layering to secondary exchange account',
  },
  {
    txId: 'IMPS-4829101104',
    timestamp: '2026-12-14T10:31:20+05:30',
    fromAccount: 'IOB-11200948102 (Kaveri Telecom Point)',
    fromId: 'ACC-MULE-L1-B',
    toAccount: 'HDFC-5020007749921 (Velmurugan Traders)',
    toId: 'ACC-MULE-L2-A',
    toBank: 'HDFC Bank',
    toUpi: 'velmurugan.traders@okhdfcbank',
    amount: 48000,
    channel: 'IMPS',
    layer: 2,
    accountAgeDays: 27,
    fanOutCount: 5,
    velocityMins: 7,
    registryMatch: 'I4C-SR-9045',
    note: 'Convergence into HDFC aggregator account',
  },
  {
    txId: 'NEFT-9901284710',
    timestamp: '2026-12-14T10:38:50+05:30',
    fromAccount: 'HDFC-5020007749921 (Velmurugan Traders)',
    fromId: 'ACC-MULE-L2-A',
    toAccount: 'KOTAK-8812093411 (Surya Logistics)',
    toId: 'ACC-MULE-L3-A',
    toBank: 'Kotak Mahindra Bank',
    toUpi: 'surya.logistics88@okicici',
    amount: 85000,
    channel: 'IMPS',
    layer: 3,
    accountAgeDays: 14,
    fanOutCount: 6,
    velocityMins: 9,
    registryMatch: 'I4C-SR-9132',
    note: 'High-velocity hop to known Layer-3 cash-out hub',
  },
  {
    txId: 'POS-ATM-772104',
    timestamp: '2026-12-14T10:44:15+05:30',
    fromAccount: 'HDFC-5020007749921 (Velmurugan Traders)',
    fromId: 'ACC-MULE-L2-A',
    toAccount: 'INDUSIND-201004481209 (Predicted Next-Hop / Crypto P2P)',
    toId: 'ACC-MULE-L3-B',
    toBank: 'IndusInd Bank',
    toUpi: 'p2p.desk77@okaxis',
    amount: 32000,
    channel: 'UPI/P2P',
    layer: 3,
    accountAgeDays: 11,
    fanOutCount: 4,
    velocityMins: 5,
    registryMatch: null,
    note: 'Suspected USDT P2P off-ramp — early bank alert recommended',
  },
];

export function buildInitialCases() {
  const cases = [];

  // CASE 1: Featured Demo Story Case (from Idea Brief Section 6)
  const demoComplaintText =
    `e-Zero FIR Ref: TN-ZFIR-2026-TRY-0142 | Source: 1930 Helpline -> CCTNS Tiruchy CCPS\n` +
    `Victim: Muthukumar R. (Age 46, Srirangam, Tiruchy)\n` +
    `Statement (Tamil / Tanglish): "சார் நான் திருச்சி ஸ்ரீரங்கம் பகுதியில் இருந்து பேசுகிறேன். Today morning around 10:15 AM oru unknown number +91 98401 22719 la irundhu call panni 'SBI KYC update pannala na account block aagum' nu sonnanga. Appuram WhatsApp la sbi-kyc-verify.in link anuppinanga, OTP enter panna udane 3 UPI transfers la ₹1,45,000 pochu sir (₹45,000 + ₹50,000 + ₹50,000). Money went to raju.enterprises99@okaxis and kaveri.pay82@okicici. தயவு செய்து பணத்தை மீட்டு தாருங்கள்."`;

  const exhibit1Content = demoComplaintText;
  const exhibit2Content =
    `[WhatsApp & UPI Screenshot OCR Extract - Exhibit EX-002]\n` +
    `Sender: "SBI KYC Helpdesk" (+91 98401 22719)\n` +
    `Message: "Dear Customer your SBI YONO KYC expires today 11:00 AM. Click https://sbi-kyc-verify.in/update to avoid freeze."\n` +
    `UPI Receipt 1: Paid ₹45,000 to raju.enterprises99@okaxis (AXIS-91802004821) | UTR 634910284401 at 10:18 AM\n` +
    `UPI Receipt 2: Paid ₹50,000 to raju.enterprises99@okaxis (AXIS-91802004821) | UTR 634910289912 at 10:21 AM\n` +
    `UPI Receipt 3: Paid ₹50,000 to kaveri.pay82@okicici (IOB-11200948102) | UTR 634910294108 at 10:24 AM`;
  const exhibit3Content = JSON.stringify(FEATURED_DEMO_TRANSACTIONS);

  const exhibits = [
    {
      id: 'EX-001',
      filename: 'eZeroFIR_TN_TRY_0142_statement.txt',
      type: 'e-Zero FIR Record (Tamil/Tanglish)',
      uploadedAt: '2026-12-14T10:52:00+05:30',
      sizeBytes: Buffer.byteLength(exhibit1Content, 'utf8'),
      sha256: sha256(exhibit1Content),
      extractedText: exhibit1Content,
      ocrConfidence: 1.0,
      status: 'SHA-256 Sealed',
    },
    {
      id: 'EX-002',
      filename: 'whatsapp_kyc_and_upi_receipts.png',
      type: 'Screenshot (OCR Verified)',
      uploadedAt: '2026-12-14T10:53:10+05:30',
      sizeBytes: 248320,
      sha256: sha256(exhibit2Content),
      extractedText: exhibit2Content,
      ocrConfidence: 0.96,
      status: 'SHA-256 Sealed',
    },
    {
      id: 'EX-003',
      filename: 'npci_tiruchy_tx_trail_0142.csv',
      type: 'Transaction Ledger CSV',
      uploadedAt: '2026-12-14T10:53:45+05:30',
      sizeBytes: Buffer.byteLength(exhibit3Content, 'utf8'),
      sha256: sha256(exhibit3Content),
      extractedText: `${FEATURED_DEMO_TRANSACTIONS.length} multi-hop UTR/IMPS transactions parsed`,
      ocrConfidence: 1.0,
      status: 'SHA-256 Sealed',
    },
  ];

  cases.push({
    id: 'CASE-2026-001',
    firNumber: 'TN-ZFIR-2026-TRY-0142',
    ncrpAckNo: '32912260014892',
    sourceChannel: 'e-Zero FIR (1930 -> CCTNS)',
    district: 'Tiruchy',
    station: 'Tiruchy City CCPS',
    investigatingOfficer: 'Insp. Karthikeyan S.',
    victimName: 'Muthukumar R.',
    victimPhone: '+91 94431 70922',
    crimeType: 'UPI Phishing / Fake Bank KYC',
    languageDetected: 'Tamil + Tanglish + English',
    disputedAmount: 145000,
    incidentTime: '2026-12-14T10:15:00+05:30',
    reportedTime: '2026-12-14T10:50:00+05:30',
    goldenHourStatus: 'ACTIVE (Within 2h Golden Window)',
    priority: 'CRITICAL',
    status: 'Under Investigation',
    syndicateId: 'SYNDICATE-ALPHA',
    syndicateName: 'Cauvery KYC Mule Ring',
    rawComplaint: demoComplaintText,
    extractedEntities: {
      phones: ['+91 98401 22719'],
      upis: ['raju.enterprises99@okaxis', 'kaveri.pay82@okicici'],
      accounts: ['AXIS-91802004821', 'IOB-11200948102', 'HDFC-5020007749921', 'KOTAK-8812093411'],
      urls: ['sbi-kyc-verify.in'],
      devices: [],
      lawSectionsSuggested: ['BNS Sec. 318(4) (Cheating)', 'IT Act Sec. 66C (Identity Theft)', 'IT Act Sec. 66D (Cheating by Personation)'],
    },
    exhibits,
    transactions: FEATURED_DEMO_TRANSACTIONS,
    requests: [
      {
        id: 'REQ-TRY-901',
        recipient: 'Axis Bank Nodal Officer (Cyber Cell Desk)',
        type: 'Disputed-Amount Lien Request (BNSS Sec. 106)',
        targetAccount: 'AXIS-91802004821',
        lienAmount: 95000,
        status: 'Draft Ready — Awaiting IO Approval',
        sentAt: null,
        slaHours: 2,
        overdue: false,
      },
      {
        id: 'REQ-TRY-902',
        recipient: 'HDFC Bank Nodal Officer (Guindy Hub)',
        type: 'Disputed-Amount Lien Request (BNSS Sec. 106)',
        targetAccount: 'HDFC-5020007749921',
        lienAmount: 120000,
        status: 'Draft Ready — Awaiting IO Approval',
        sentAt: null,
        slaHours: 2,
        overdue: false,
      },
      {
        id: 'REQ-TRY-903',
        recipient: 'Bharti Airtel Lawful Interception Desk (TN)',
        type: 'CDR / IPDR / eKYC Request (BNSS Sec. 94)',
        targetAccount: '+91 98401 22719',
        lienAmount: 0,
        status: 'Sent — Reply Overdue (SLA 4h)',
        sentAt: '2026-12-14T10:55:00+05:30',
        slaHours: 4,
        overdue: true,
      },
    ],
    manualBaselineMins: 275,
    copilotElapsedSeconds: 142,
    isFeaturedDemo: true,
  });

  // Cases 2 to 50: Planted Syndicate cases + realistic district distribution
  const districts = ['Tiruchy', 'Chennai', 'Coimbatore', 'Madurai', 'Salem', 'Tirunelveli', 'Vellore', 'Chengalpattu'];
  const crimeTypes = [
    'UPI Phishing / Fake Bank KYC',
    'Telegram Prepaid Task / Job Scam',
    'Digital Arrest / CBI Impersonation',
    'APK Malware / RTO Challan Phishing',
    'Fake Loan App Extortion',
    'Sextortion / Video Call Blackmail',
    'Stock Trading WhatsApp Group Fraud',
  ];
  const tamilNames = [
    'Senthilkumar P.', 'Lakshmi Narayanan', 'Priyadharshini K.', 'Aravindhan M.', 'Kavitha S.',
    'Balasubramanian V.', 'Meenakshi Sundaram', 'Dinesh Kumar R.', 'Anitha Rajendran', 'Vigneshwaran T.',
    'Subramanian N.', 'Nandhini Devi', 'Saravanan G.', 'Divya Bharathi', 'Manikandan B.',
    'Revathi Krishnan', 'Prakashraj S.', 'Deepika M.', 'Karthik Raja', 'Tamilselvan A.',
    'Jayalakshmi P.', 'Muruganandam C.', 'Harishankar K.', 'Padmavathi R.', 'Sathish Kumar V.',
  ];

  // Planted Gang Alpha cases (#12, #27, #31, #44) & Gang Beta cases (#4, #19, #36, #48)
  const plantedAlpha = new Set([12, 27, 31, 44]);
  const plantedBeta = new Set([4, 19, 36, 48]);

  for (let i = 2; i <= 50; i++) {
    const pad = String(i).padStart(3, '0');
    let district = districts[(i * 3) % districts.length];
    let crimeType = crimeTypes[i % crimeTypes.length];
    let syndicateId = null;
    let syndicateName = null;
    let phones = [`+91 9${8000 + i * 17} ${10000 + i * 131}`];
    let upis = [`merchant.pay${i}@okicici`];
    let accounts = [`SBI-301100${40000 + i * 73}`];
    let urls = [];
    let disputedAmount = 25000 + ((i * 19500) % 480000);
    let rawComplaint = `NCRP Complaint #${i}: Victim reported ${crimeType} loss of ₹${disputedAmount.toLocaleString('en-IN')} via UPI transfer.`;

    if (plantedAlpha.has(i)) {
      district = i === 12 ? 'Salem' : i === 31 ? 'Chennai' : i === 44 ? 'Tiruchy' : 'Chengalpattu';
      crimeType = 'UPI Phishing / Fake Bank KYC';
      syndicateId = 'SYNDICATE-ALPHA';
      syndicateName = 'Cauvery KYC Mule Ring';
      phones = ['+91 98401 22719', `+91 98401 227${10 + i}`];
      upis = ['raju.enterprises99@okaxis', 'velmurugan.traders@okhdfcbank'];
      accounts = ['AXIS-91802004821', 'HDFC-5020007749921'];
      urls = ['sbi-kyc-verify.in'];
      disputedAmount = i === 12 ? 210000 : i === 31 ? 340000 : 125000;
      rawComplaint = `[${district} CCPS] Victim received fake SBI KYC alert from +91 98401 22719 with phishing link sbi-kyc-verify.in. Funds routed to raju.enterprises99@okaxis (AXIS-91802004821) and HDFC-5020007749921.`;
    } else if (plantedBeta.has(i)) {
      district = i === 4 ? 'Coimbatore' : i === 19 ? 'Madurai' : i === 36 ? 'Coimbatore' : 'Madurai';
      crimeType = 'Telegram Prepaid Task / Job Scam';
      syndicateId = 'SYNDICATE-BETA';
      syndicateName = 'Kongu Job-Task Ring';
      phones = ['+91 97890 55412'];
      upis = ['kongu.hr.desk@ybl'];
      accounts = ['ICICI-004105008812'];
      urls = ['amazon-parttime-vip.com'];
      disputedAmount = i === 4 ? 185000 : i === 19 ? 290000 : 160000;
      rawComplaint = `[${district} CCPS] Tanglish Telegram chat offering Amazon review part-time job. Victim instructed by +91 97890 55412 to deposit ₹${disputedAmount.toLocaleString('en-IN')} into kongu.hr.desk@ybl (ICICI-004105008812).`;
    }

    const day = String(1 + (i % 13)).padStart(2, '0');
    const exhibitText = `${rawComplaint}\nExhibit Archive ID: EX-${pad}-01`;
    const caseId = `CASE-2026-${pad}`;

    cases.push({
      id: caseId,
      firNumber: `TN-${disputedAmount >= 100000 ? 'ZFIR' : 'NCRP'}-2026-${district.slice(0, 3).toUpperCase()}-${1000 + i}`,
      ncrpAckNo: `3291226001${4000 + i}`,
      sourceChannel: disputedAmount >= 100000 ? 'e-Zero FIR (1930 -> CCTNS)' : 'NCRP Portal',
      district,
      station: `${district} CCPS`,
      investigatingOfficer: i % 2 === 0 ? 'Insp. Karthikeyan S.' : 'SI Revathi B.',
      victimName: tamilNames[i % tamilNames.length],
      victimPhone: `+91 944${20 + (i % 70)} ${30000 + i * 97}`,
      crimeType,
      languageDetected: i % 3 === 0 ? 'Tamil + Tanglish' : 'English + Tanglish',
      disputedAmount,
      incidentTime: `2026-12-${day}T11:${String(10 + (i % 45)).padStart(2, '0')}:00+05:30`,
      reportedTime: `2026-12-${day}T14:${String(10 + (i % 45)).padStart(2, '0')}:00+05:30`,
      goldenHourStatus: i <= 3 ? 'ACTIVE (Golden Window)' : 'Closed (>24h)',
      priority: disputedAmount >= 200000 ? 'HIGH' : disputedAmount >= 100000 ? 'MEDIUM' : 'STANDARD',
      status: i % 5 === 0 ? 'Hold Placed (Partial Recovery)' : i % 4 === 0 ? 'Court Pack Ready' : 'Under Investigation',
      syndicateId,
      syndicateName,
      rawComplaint,
      extractedEntities: {
        phones,
        upis,
        accounts,
        urls,
        devices: [],
        lawSectionsSuggested: ['BNS Sec. 318(4)', 'IT Act Sec. 66D'],
      },
      exhibits: [
        {
          id: `EX-${pad}-01`,
          filename: `complaint_${pad}.txt`,
          type: 'Complaint Record',
          uploadedAt: `2026-12-${day}T14:20:00+05:30`,
          sizeBytes: Buffer.byteLength(exhibitText, 'utf8'),
          sha256: sha256(exhibitText),
          extractedText: exhibitText,
          ocrConfidence: 1.0,
          status: 'SHA-256 Sealed',
        },
      ],
      transactions: [
        {
          txId: `UTR-634900${1000 + i}`,
          timestamp: `2026-12-${day}T11:15:00+05:30`,
          fromAccount: `VICTIM-${pad}`,
          fromId: `ACC-VIC-${pad}`,
          toAccount: accounts[0],
          toId: `ACC-DST-${pad}`,
          toBank: accounts[0].split('-')[0],
          toUpi: upis[0],
          amount: disputedAmount,
          channel: 'UPI',
          layer: 1,
          accountAgeDays: 22,
          fanOutCount: 3,
          velocityMins: 5,
          registryMatch: plantedAlpha.has(i) ? 'I4C-SR-9012' : plantedBeta.has(i) ? 'I4C-SR-9104' : null,
          note: 'Primary disputed transfer',
        },
      ],
      requests: [],
      manualBaselineMins: 240,
      copilotElapsedSeconds: 135,
      isFeaturedDemo: false,
    });
  }

  return cases;
}

export function buildInitialAuditLog(demoCase) {
  const entries = [];
  let prev = GENESIS_HASH;
  const seedEvents = [
    {
      timestamp: '2026-12-14T10:52:01+05:30',
      actor: 'System / CCTNS Bridge',
      role: 'Automated Ingest',
      agent: 'Intake Gate',
      action: 'E_ZERO_FIR_INGESTED',
      caseId: demoCase.id,
      details: `Ingested e-Zero FIR ${demoCase.firNumber} (Disputed ₹${demoCase.disputedAmount.toLocaleString('en-IN')})`,
      evidenceRef: 'EX-001',
    },
    {
      timestamp: '2026-12-14T10:53:46+05:30',
      actor: 'Evidence Agent v2.1',
      role: 'AI Agent',
      agent: 'Evidence Agent',
      action: 'EXHIBITS_SHA256_SEALED',
      caseId: demoCase.id,
      details: `Sealed 3 digital exhibits (EX-001, EX-002, EX-003) with SHA-256 digests`,
      evidenceRef: demoCase.exhibits[0].sha256.slice(0, 16),
    },
  ];

  for (let i = 0; i < seedEvents.length; i++) {
    const entry = createAuditEntry({
      index: i + 1,
      prevHash: prev,
      ...seedEvents[i],
    });
    entries.push(entry);
    prev = entry.entryHash;
  }

  return entries;
}
