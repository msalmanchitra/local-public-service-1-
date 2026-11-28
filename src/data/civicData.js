import {
  Droplets,
  Zap,
  Trash2,
  FileCheck2,
  CreditCard,
  Building2
} from 'lucide-react';

export const TRANSLATIONS = {
  en: {
    brand: 'CivicPulse',
    tagline: '2026 Smart Public Services',
    alertText: 'Live Advisory: Water pipeline maintenance in Sector 4-B tonight (11:00 PM – 4:00 AM).',
    navHome: 'Home',
    navServices: 'Services',
    navTrack: 'Track Ticket',
    navNotices: 'Notices',
    navTransparency: 'Open Data',
    navEmergency: 'Emergency',
    reportBtn: 'Report Issue',
    heroBadge: '2026 Digital City Portal • 24/7 Live',
    heroTitle: 'All Local Public Services, One Tap Away.',
    heroSubtitle:
      'Report civic issues with camera photo & GPS, generate QR-verified receipts, pay utility dues, and track every request in real time.',
    searchPlaceholder: 'Search services (e.g., street light, birth certificate, water bill)...',
    quickSearchLabel: 'Popular:',
    servicesTitle: 'Core Citizen Services',
    servicesSubtitle: 'Every service is backed by a fixed response time and instant digital tracking.',
    trackerTitle: 'Live Grievance & QR Verification Tracker',
    trackerSubtitle: 'Enter your reference ID to check real-time progress and scan or print your QR receipt.',
    trackerPlaceholder: 'Enter Ticket ID (e.g., CP-2026-1042)',
    trackBtn: 'Track Status',
    noticesTitle: 'Official City Notices & Circulars',
    noticesSubtitle: 'Verified public announcements, schedules, and civic updates.',
    transparencyTitle: 'City Transparency & Open Data',
    transparencySubtitle: 'Real-time civic performance metrics for the current quarter.',
    emergencyTitle: '24/7 Emergency & Helpline Directory',
    emergencySubtitle: 'Instant one-tap helplines and verified local response units.',
    aiTitle: 'CivicPulse AI Assistant',
    aiPlaceholder: 'Ask about certificates, bills, or complaints...',
    modalTitle: 'Submit Civic Issue / Service Request',
    submitBtn: 'Submit Request',
    cancelBtn: 'Cancel',
    successTitle: 'Request Submitted Successfully!',
    successSubtitle: 'Your complaint has been registered with the concerned department. Save your Ticket ID or scan the QR code below to track live updates.',
    trackNowBtn: 'Track My Request',
    closeBtn: 'Done'
  },
  ur: {
    brand: 'CivicPulse',
    tagline: '2026 سمارٹ عوامی خدمات',
    alertText: 'لائیو الرٹ: آج رات سیکٹر 4-B میں واٹر پائپ لائن کی مرمت ہوگی (11:00 PM – 4:00 AM)۔',
    navHome: 'ہوم',
    navServices: 'خدمات',
    navTrack: 'ٹریکنگ',
    navNotices: 'اعلانات',
    navTransparency: 'اوپن ڈیٹا',
    navEmergency: 'ایمرجنسی',
    reportBtn: 'شکایت درج کریں',
    heroBadge: '2026 ڈیجیٹل سٹی پورٹل • 24/7 لائیو',
    heroTitle: 'تمام مقامی عوامی خدمات، اب ایک کلک پر۔',
    heroSubtitle:
      'کیمرے کی تصویر اور GPS کے ساتھ شکایت درج کریں، QR تصدیق شدہ رسید حاصل کریں، بل جمع کریں اور ہر کام کو لائیو ٹریک کریں۔',
    searchPlaceholder: 'سروس تلاش کریں (مثلاً: اسٹریٹ لائٹ، برتھ سرٹیفکیٹ، پانی کا بل)...',
    quickSearchLabel: 'مشہور:',
    servicesTitle: 'بنیادی شہری خدمات',
    servicesSubtitle: 'ہر سروس مقررہ وقت اور فوری ڈیجیٹل ٹریکنگ کے ساتھ دستیاب ہے۔',
    trackerTitle: 'لائیو شکایت اور QR ویریفیکیشن ٹریکر',
    trackerSubtitle: 'اپنا ٹکٹ نمبر درج کریں، لائیو اسٹیٹس دیکھیں اور اصلی QR رسید پرنٹ کریں۔',
    trackerPlaceholder: 'ٹکٹ نمبر لکھیں (مثلاً: CP-2026-1042)',
    trackBtn: 'اسٹیٹس دیکھیں',
    noticesTitle: 'سرکاری شہری اعلانات اور نوٹس بورڈ',
    noticesSubtitle: 'مستند عوامی اعلانات، شیڈول اور مقامی اپڈیٹس۔',
    transparencyTitle: 'شہری شفافیت اور اوپن ڈیٹا',
    transparencySubtitle: 'موجودہ سہ ماہی کے لیے عوامی خدمات کی لائیو کارکردگی۔',
    emergencyTitle: '24/7 ایمرجنسی اور ہیلپ لائن ڈائریکٹری',
    emergencySubtitle: 'فوری مدد کے لیے ون-ٹیپ کال بٹن اور مستند مقامی مراکز۔',
    aiTitle: 'CivicPulse AI اسسٹنٹ',
    aiPlaceholder: 'سرٹیفکیٹ، بل یا شکایت کے بارے میں پوچھیں...',
    modalTitle: 'نئی شکایت یا سروس کی درخواست درج کریں',
    submitBtn: 'درخواست جمع کریں',
    cancelBtn: 'منسوخ کریں',
    successTitle: 'آپ کی درخواست کامیابی سے درج ہوگئی ہے!',
    successSubtitle: 'آپ کی شکایت متعلقہ محکمے کو بھیج دی گئی ہے۔ لائیو اپڈیٹس دیکھنے کے لیے اپنا ٹکٹ نمبر محفوظ کریں یا نیچے دیا گیا QR کوڈ اسکین کریں۔',
    trackNowBtn: 'اپنی درخواست ٹریک کریں',
    closeBtn: 'بند کریں'
  }
};

export const SERVICES_DATA = [
  {
    id: 'grievance-water',
    category: 'Utilities',
    title: 'Water Supply & Leakage',
    titleUr: 'پانی کی فراہمی اور لیکیج',
    desc: 'Report pipeline bursts, low pressure, or contaminated water in your ward.',
    descUr: 'پائپ لائن پھٹنے، کم پریشر یا گندے پانی کی شکایت تصویر کے ساتھ درج کریں۔',
    sla: '24 Hours SLA',
    icon: Droplets,
    color: 'bg-sky-50 text-sky-600 border-sky-200'
  },
  {
    id: 'grievance-power',
    category: 'Utilities',
    title: 'Street Lights & Power',
    titleUr: 'اسٹریٹ لائٹس اور بجلی',
    desc: 'Request repair for non-working street lights or local transformer faults.',
    descUr: 'بند اسٹریٹ لائٹس یا علاقے کے ٹرانسفارمر کی خرابی فوری رپورٹ کریں۔',
    sla: '18 Hours SLA',
    icon: Zap,
    color: 'bg-amber-50 text-amber-600 border-amber-200'
  },
  {
    id: 'sanitation',
    category: 'Sanitation',
    title: 'Waste & Sanitation',
    titleUr: 'کچرا اور صفائی نظام',
    desc: 'Schedule bulk garbage pickup or report blocked drainage lines.',
    descUr: 'کچرا اٹھانے کی گاڑی بلائیں یا بند نالیوں کی صفائی کی شکایت کریں۔',
    sla: '12 Hours SLA',
    icon: Trash2,
    color: 'bg-emerald-50 text-emerald-600 border-emerald-200'
  },
  {
    id: 'certificates',
    category: 'Documents',
    title: 'Certificates & Permits',
    titleUr: 'سرٹیفکیٹس اور پرمٹ',
    desc: 'Apply for Birth, Death, Domicile, or Trade Licenses with QR verification.',
    descUr: 'برتھ، ڈومیسائل یا ٹریڈ لائسنس کے لیے آن لائن اپلائی کریں اور QR حاصل کریں۔',
    sla: '3 Working Days',
    icon: FileCheck2,
    color: 'bg-indigo-50 text-indigo-600 border-indigo-200'
  },
  {
    id: 'tax-bills',
    category: 'Payments',
    title: 'Property Tax & Bills',
    titleUr: 'پراپرٹی ٹیکس اور بلز',
    desc: 'Pay municipal taxes, water dues, and download instant digital receipts.',
    descUr: 'پراپرٹی ٹیکس اور پانی کے بل آن لائن ادا کریں اور فوری ڈیجیٹل رسید لیں۔',
    sla: 'Instant Receipt',
    icon: CreditCard,
    color: 'bg-teal-50 text-teal-600 border-teal-200'
  },
  {
    id: 'roads-infra',
    category: 'Infrastructure',
    title: 'Roads & Public Parks',
    titleUr: 'سڑکیں اور پبلک پارکس',
    desc: 'Report potholes, damaged footpaths, or park maintenance requests.',
    descUr: 'ٹوٹی سڑک، فٹ پاتھ یا پارک کی مرمت کی درخواست تصویر کے ساتھ بھیجیں۔',
    sla: '48 Hours SLA',
    icon: Building2,
    color: 'bg-rose-50 text-rose-600 border-rose-200'
  }
];

export const INITIAL_TICKETS = [
  {
    id: 'CP-2026-1042',
    title: 'Street Light Pole #14 Outage',
    department: 'Street Lights & Power',
    location: 'Block C, Main Boulevard',
    priority: 'Urgent',
    gps: '24.8607° N, 67.0011° E',
    submittedAt: '28 Nov 2026, 09:15 AM',
    statusStep: 3,
    statusLabel: 'In Progress',
    officerNote: 'Technician team dispatched with replacement LED unit.',
    photoUrl: null
  },
  {
    id: 'CP-2026-1089',
    title: 'Birth Certificate Application',
    department: 'Certificates & Permits',
    location: 'Union Council 07',
    priority: 'Normal',
    gps: '24.8719° N, 67.0321° E',
    submittedAt: '26 Nov 2026, 02:30 PM',
    statusStep: 4,
    statusLabel: 'Resolved',
    officerNote: 'Digital QR-verified certificate approved and ready for download.',
    photoUrl: null
  },
  {
    id: 'CP-2026-1104',
    title: 'Main Water Line Leakage',
    department: 'Water Supply & Leakage',
    location: 'Street 9, Sector 4-B',
    priority: 'Emergency',
    gps: '24.8542° N, 67.0198° E',
    submittedAt: '29 Nov 2026, 08:05 AM',
    statusStep: 2,
    statusLabel: 'Assigned',
    officerNote: 'Assigned to Zone-2 Water Maintenance Supervisor.',
    photoUrl: null
  }
];

export const NOTICES_DATA = [
  {
    id: 'N-2026-01',
    tag: 'Water Supply',
    date: '29 Nov 2026',
    title: 'Scheduled Valve Replacement in Sector 4-B',
    summary: 'Water supply will remain suspended from 11:00 PM to 4:00 AM for main valve upgrade. Water tankers remain on standby via helpline 1339.'
  },
  {
    id: 'N-2026-02',
    tag: 'Property Tax',
    date: '27 Nov 2026',
    title: '10% Rebate on Early Annual Property Tax',
    summary: 'Citizens paying annual municipal property tax online before 15 Dec 2026 receive an automatic 10% early-bird rebate with instant QR receipt.'
  },
  {
    id: 'N-2026-03',
    tag: 'Public Health',
    date: '25 Nov 2026',
    title: 'Free Mobile Vaccination & Dengue Spray Drive',
    summary: 'Municipal health teams will cover Union Councils 04 to 09 this week from 9:00 AM to 3:00 PM.'
  }
];

export const MONTHLY_STATS = [
  { month: 'Jul', resolved: 340, pending: 42 },
  { month: 'Aug', resolved: 410, pending: 38 },
  { month: 'Sep', resolved: 390, pending: 29 },
  { month: 'Oct', resolved: 465, pending: 24 },
  { month: 'Nov', resolved: 512, pending: 19 }
];

export const DEPT_SHARE = [
  { name: 'Sanitation', value: 36, color: '#059669' },
  { name: 'Water', value: 28, color: '#0284c7' },
  { name: 'Power/Lights', value: 21, color: '#d97706' },
  { name: 'Documents', value: 15, color: '#4f46e5' }
];

export const EMERGENCY_NUMBERS = [
  { name: 'Police Emergency', number: '15', desc: 'Rapid Patrol & Security', badge: '24/7 Active' },
  { name: 'Rescue & Ambulance', number: '1122', desc: 'Medical & Trauma Response', badge: 'Avg 7 min' },
  { name: 'Fire Brigade', number: '16', desc: 'Fire & Hazard Control', badge: '24/7 Active' },
  { name: 'Civic Water & Power', number: '1339', desc: 'Municipal Fault Helpline', badge: 'Toll Free' }
];