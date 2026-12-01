import {buildSafeWhatsAppUrl} from '../lib/validation.ts';

export const CLINIC_INFO = {
  name: 'Elim Dental Clinic',
  tagline: 'Bright Smiles, Gentle Care in Rongai',
  shortAddress: 'Macjo Arcade, Magadi Road, Rongai',
  fullAddress: 'Macjo Arcade, 9D Magadi Road, Ongata Rongai, Kajiado, Kenya',
  phoneDisplay: '+254 720 736 400',
  phoneHref: 'tel:+254720736400',
  whatsappNumber: '254720736400',
  hoursShort: 'Mon-Fri 7am-6pm, Sat 7am-5pm',
  hoursDetailed: [
    {day: 'Monday – Friday', time: '7:00 AM – 6:00 PM'},
    {day: 'Saturday', time: '7:00 AM – 5:00 PM'},
    {day: 'Sunday', time: 'Closed'},
  ],
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Macjo+Arcade+9D+Magadi+Road+Ongata+Rongai+Kenya',
};

export function getWhatsAppUrl(message: string): string {
  return buildSafeWhatsAppUrl(CLINIC_INFO.whatsappNumber, message);
}

export const CLINIC_IMAGES = {
  logo: '/assets/clinic/elim_logo.png',
  reception: '/assets/clinic/clinic_hero_reception.jpg',
  receptionDesk: '/assets/clinic/clinic_reception_desk.jpg',
  waitingArea: '/assets/clinic/clinic_waiting_lounge.jpg',
  dentalChair: '/assets/clinic/clinic_dental_chair.jpg',
  buildingSign: '/assets/clinic/clinic_building_sign.jpg',
  servicesBanner: '/assets/clinic/clinic_services_banner.jpg',
  pediatricCare: '/assets/clinic/clinic_pediatric_care.jpg',
  waitingBraces: '/assets/clinic/clinic_waiting_braces.jpg',
};

export type ServiceCategory = 'all' | 'preventive' | 'cosmetic' | 'restorative';

export interface DentalService {
  id: string;
  name: string;
  description: string;
  priceHint: string;
  category: Exclude<ServiceCategory, 'all'>;
  iconKey:
    | 'sparkles'
    | 'sun'
    | 'shield'
    | 'smile'
    | 'layers'
    | 'heart'
    | 'wrench'
    | 'baby';
}

export const DENTAL_SERVICES: DentalService[] = [
  {
    id: 'cleaning',
    name: 'Teeth Cleaning & Polishing',
    description: 'Remove stains and tartar for a fresh smile',
    priceHint: 'From KSh 3,500',
    category: 'preventive',
    iconKey: 'sparkles',
  },
  {
    id: 'whitening',
    name: 'Teeth Whitening',
    description: 'Safe whitening for a brighter smile in 1 visit',
    priceHint: 'From KSh 12,000',
    category: 'cosmetic',
    iconKey: 'sun',
  },
  {
    id: 'root-canal',
    name: 'Root Canal Treatment',
    description: 'Pain-free root canal to save your tooth',
    priceHint: 'From KSh 8,500',
    category: 'restorative',
    iconKey: 'shield',
  },
  {
    id: 'braces',
    name: 'Dental Braces / Orthodontics',
    description: 'Metal & clear braces for kids and adults',
    priceHint: 'From KSh 45,000',
    category: 'cosmetic',
    iconKey: 'smile',
  },
  {
    id: 'implants',
    name: 'Dental Implants',
    description: 'Permanent replacement for missing teeth',
    priceHint: 'From KSh 85,000',
    category: 'restorative',
    iconKey: 'layers',
  },
  {
    id: 'extraction',
    name: 'Tooth Extraction',
    description: 'Gentle, safe removal including wisdom teeth',
    priceHint: 'From KSh 2,500',
    category: 'restorative',
    iconKey: 'heart',
  },
  {
    id: 'fillings',
    name: 'Dental Fillings & Crowns',
    description: 'Fix cavities and broken teeth',
    priceHint: 'From KSh 3,500',
    category: 'restorative',
    iconKey: 'wrench',
  },
  {
    id: 'kids',
    name: 'Kids Dentistry',
    description: 'Friendly check-ups for children',
    priceHint: 'From KSh 2,000',
    category: 'preventive',
    iconKey: 'baby',
  },
];

export const WHY_CHOOSE_POINTS = [
  {
    title: 'Experienced Dentists',
    description:
      'Qualified Kenyan dental specialists providing attentive family, restorative, and orthodontic care under one roof.',
    iconKey: 'award' as const,
  },
  {
    title: 'Gentle & Pain-Free Care',
    description:
      'Modern numbing techniques, calm consultation rooms, and unhurried treatment tailored for nervous adults and kids.',
    iconKey: 'heart' as const,
  },
  {
    title: 'Affordable & Transparent Prices',
    description:
      'Clear pricing in Kenya Shillings explained before any procedure starts — no hidden consultation surprises.',
    iconKey: 'wallet' as const,
  },
  {
    title: 'Same-Day Appointments in Rongai',
    description:
      'Open from 7:00 AM Monday to Saturday at Macjo Arcade on Magadi Road, with walk-ins and rapid WhatsApp booking.',
    iconKey: 'clock' as const,
  },
];

export interface ChatMessage {
  sender: 'patient' | 'agent';
  text: string;
  time: string;
}

export interface ChatScenario {
  id: string;
  label: string;
  whatsappPrompt: string;
  messages: ChatMessage[];
}

export const AI_CHAT_SCENARIOS: ChatScenario[] = [
  {
    id: 'cleaning',
    label: 'Teeth Cleaning',
    whatsappPrompt: 'Hi, I want teeth cleaning on Saturday morning',
    messages: [
      {
        sender: 'patient',
        text: 'Hi, I want teeth cleaning on Saturday morning',
        time: '09:14',
      },
      {
        sender: 'agent',
        text: 'Hi! We have Saturday 10:00 AM or 11:30 AM available. Which one works for you?',
        time: '09:14',
      },
      {
        sender: 'patient',
        text: '10 AM',
        time: '09:15',
      },
      {
        sender: 'agent',
        text: "Done! You're booked for Saturday 10:00 AM at Elim Dental, Macjo Arcade. See you then!",
        time: '09:15',
      },
    ],
  },
  {
    id: 'kids',
    label: 'Kids Check-Up',
    whatsappPrompt: 'Hi, I would like to book a kids dental check-up this week',
    messages: [
      {
        sender: 'patient',
        text: 'Hi, can I bring my 7-year-old for a dental check-up tomorrow afternoon?',
        time: '11:02',
      },
      {
        sender: 'agent',
        text: 'Of course! We have Kids Dentistry slots tomorrow at 2:30 PM or 4:00 PM. Which time suits you best?',
        time: '11:02',
      },
      {
        sender: 'patient',
        text: '4:00 PM after school works great',
        time: '11:03',
      },
      {
        sender: 'agent',
        text: 'Booked for tomorrow at 4:00 PM at Elim Dental, Macjo Arcade. We will send a gentle reminder 2 hours before!',
        time: '11:03',
      },
    ],
  },
  {
    id: 'whitening',
    label: 'Teeth Whitening',
    whatsappPrompt: 'Hi Elim Dental, I want to book Teeth Whitening in 1 visit',
    messages: [
      {
        sender: 'patient',
        text: 'Hello, how long does teeth whitening take and when is your earliest slot?',
        time: '14:20',
      },
      {
        sender: 'agent',
        text: 'Hi! In-clinic whitening takes about 60 minutes in a single visit (from KSh 12,000). We have Friday 8:30 AM or 1:00 PM open.',
        time: '14:20',
      },
      {
        sender: 'patient',
        text: 'Friday 8:30 AM please',
        time: '14:21',
      },
      {
        sender: 'agent',
        text: "Confirmed for Friday 8:30 AM! Find us at Macjo Arcade, 9D Magadi Road, Ongata Rongai.",
        time: '14:21',
      },
    ],
  },
];

export interface GalleryItem {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  alt: string;
  fit?: 'cover' | 'contain';
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'reception-overview',
    title: 'Reception & Lounge',
    subtitle: 'Bright, welcoming check-in & family seating',
    image: CLINIC_IMAGES.reception,
    alt: 'Elim Dental Clinic reception desk and family waiting area with Smiles are always in Fashion wall mural',
  },
  {
    id: 'reception-desk',
    title: 'Front Desk & NHIF',
    subtitle: 'Accredited care & quick patient registration',
    image: CLINIC_IMAGES.receptionDesk,
    alt: 'Elim Dental Clinic reception counter showing Services Offered, opening hours, and NHIF Accredited plaque',
  },
  {
    id: 'waiting-area',
    title: 'Waiting Area',
    subtitle: 'Comfortable lounge for families & children',
    image: CLINIC_IMAGES.waitingArea,
    alt: 'Elim Dental Clinic waiting lounge with leather sofa, glass table, TV, and Pediatric Dental Care poster',
  },
  {
    id: 'dental-chair',
    title: 'Dental Chair',
    subtitle: 'Clean, modern treatment suite',
    image: CLINIC_IMAGES.dentalChair,
    alt: 'Elim Dental Clinic treatment room with modern dental chair, overhead lamp, and sunlit window',
  },
  {
    id: 'building-sign',
    title: 'Building / Sign',
    subtitle: 'Macjo Arcade · 3rd Floor, Room 9D',
    image: CLINIC_IMAGES.buildingSign,
    alt: 'Elim Dental Clinic exterior banner sign reading 3rd Flr. Rm No. 9D at Macjo Arcade',
    fit: 'contain',
  },
  {
    id: 'services-banner',
    title: 'Surgery 2 & Services',
    subtitle: 'Insurance accepted: NHIF, Kenbright, Cigna & CIC',
    image: CLINIC_IMAGES.servicesBanner,
    alt: 'Surgery 2 door and Our Dental Services banner listing treatments and accepted insurance cards',
  },
  {
    id: 'pediatric-care',
    title: 'Pediatric Dental Care',
    subtitle: 'Friendly care for bright, healthy kids smiles',
    image: CLINIC_IMAGES.pediatricCare,
    alt: 'Pediatric Dental Care wall display beside the reception desk at Elim Dental Clinic',
  },
  {
    id: 'braces-corner',
    title: 'Orthodontics & Braces',
    subtitle: 'Straightening smiles with confidence',
    image: CLINIC_IMAGES.waitingBraces,
    alt: 'Waiting area showing Dental Braces Treatment poster and comfortable seating',
  },
];

export const TESTIMONIALS = [
  {
    id: 'mary',
    quote: 'Very gentle and friendly. My kids are no longer scared of the dentist.',
    author: 'Mary',
    location: 'Rongai',
    visitType: 'Kids Dentistry & Check-Up',
  },
  {
    id: 'kevin',
    quote: 'I got my cleaning and whitening done in one visit. My teeth look brand new.',
    author: 'Kevin',
    location: 'Langata',
    visitType: 'Cleaning & Whitening',
  },
  {
    id: 'grace',
    quote: 'Best dental clinic in Rongai. Booked on WhatsApp in 1 minute.',
    author: 'Grace',
    location: 'Karen',
    visitType: 'Family Dental Visit',
  },
];

export const PRICING_TIERS = [
  {
    id: 'cleaning-package',
    title: 'Teeth Cleaning & Polishing',
    price: 'From KSh 3,500',
    subtitle: 'Routine preventive care for adults & teens',
    features: [
      'Full oral examination & gum check',
      'Ultrasonic scaling to remove tartar',
      'Stain polishing & fresh breath finish',
    ],
    whatsappText: 'Hi Elim Dental, I want to book Teeth Cleaning & Polishing (From KSh 3,500)',
    featured: true,
  },
  {
    id: 'fillings-package',
    title: 'Dental Fillings & Kids Care',
    price: 'From KSh 2,000',
    subtitle: 'Kids check-ups from KSh 2,000 · Fillings from KSh 3,500',
    features: [
      'Tooth-colored natural composite fillings',
      'Gentle child-friendly check-ups & sealants',
      'Clear cost breakdown before treatment',
    ],
    whatsappText: 'Hi Elim Dental, I want to book a Check-Up or Filling appointment',
    featured: false,
  },
  {
    id: 'whitening-package',
    title: 'In-Clinic Teeth Whitening',
    price: 'From KSh 12,000',
    subtitle: 'Visibly brighter smile in a single 60-min visit',
    features: [
      'Pre-whitening sensitivity assessment',
      'Enamel-safe professional whitening gel',
      'Shade matching & aftercare guidance',
    ],
    whatsappText: 'Hi Elim Dental, I want to book Teeth Whitening (From KSh 12,000)',
    featured: false,
  },
];
