/** What the laptop shows for each project, in the same order as `PROJECTS`. */
export interface ProjectScreen {
  name: string;
  color: string;
  bg: string;
  tag: string;
  sub: string;
  tech: string[];
  desc: string;
  features: string[];
  work: string[];
  flow: string[];
}

export const PROJECT_SCREENS: readonly ProjectScreen[] = [
  {
    name: 'SnapCompare',
    color: '#5fd4c4',
    bg: '#0a1918',
    tag: 'Personal project · Design stage',
    sub: 'AI-powered product price comparison',
    tech: [
      'Angular',
      'TypeScript',
      'RxJS',
      'Node.js',
      'Express',
      'MongoDB',
      'Gemini AI',
      'SerpApi',
    ],
    desc: 'A web app that helps people buy smarter: snap or upload a product photo, let AI identify it, and compare prices across online stores, with the best-priced retailer, direct purchase links, price history and price-drop alerts.',
    features: [
      'AI product identification with Gemini',
      'Retailer comparison through SerpApi',
      'Price history charts and drop alerts',
    ],
    work: [
      'Designed responsive Angular UI with RxJS',
      'Planned the Gemini image-identification flow',
      'Designed Node, Express and Multer upload APIs',
    ],
    flow: ['Upload image', 'AI identifies', 'Fetch offers', 'Price history', 'Recommend'],
  },
  {
    name: 'AIMS Manager',
    color: '#6ea8ff',
    bg: '#0e1626',
    tag: 'Professional project · SOLUM',
    sub: 'Electronic Shelf Label management · Ionic Cordova app',
    tech: ['Ionic', 'Angular', 'Cordova', 'TypeScript', 'SCSS', 'RxJS', 'REST APIs'],
    desc: 'A hybrid mobile retail app for managing Electronic Shelf Labels, the digital price tags in stores. Staff link products to labels, monitor label status and run inventory work without replacing paper price tags by hand.',
    features: [
      'Product-to-label assignment and barcode lookup',
      'Shelf mapping, picking and restocking',
      'Handles very large product inventories',
    ],
    work: [
      'Built Angular screens for labels, products, stores',
      'Wired REST APIs with HttpClient and RxJS',
      'Lazy loading and virtual scrolling for big lists',
    ],
    flow: ['Select store', 'Find product', 'Assign to ESL', 'Update via API', 'Monitor label'],
  },
  {
    name: 'EPS',
    color: '#ffb86b',
    bg: '#1d140c',
    tag: 'Professional project · SOLUM',
    sub: 'E-Paper Display management · Ionic Capacitor app',
    tech: ['Ionic', 'Angular', 'Capacitor', 'TypeScript', 'SCSS', 'RxJS', 'REST APIs', 'Git'],
    desc: 'A hybrid mobile app to manage SOLUM Wi-Fi e-paper displays across companies and stores. Authorised users register devices, set up Wi-Fi, upload and edit images, and push content to displays remotely.',
    features: [
      'Device registration and Wi-Fi setup',
      'Image library with crop, edit and rotate',
      'Remote content deployment over Wi-Fi',
    ],
    work: [
      'Built device registration and configuration UI',
      'Built image upload, search, crop and orientation',
      'Built remote deployment, sign-in and store select',
    ],
    flow: ['Sign in, store', 'Register device', 'Edit image', 'Deploy', 'Displayed'],
  },
  {
    name: 'Agri',
    color: '#8be3b0',
    bg: '#0d1a14',
    tag: 'Professional project · ITC InfoTech',
    sub: 'Agricultural data capture for tablet & handheld terminals',
    tech: ['React', 'TypeScript', 'Java', 'SQLite', 'GoDB'],
    desc: 'A GoDB-powered mobility app for tablets and handheld terminals that captures data for tobacco cultivation and processing, even in remote locations, with local storage, barcode scanning and device-friendly navigation.',
    features: [
      'Field data capture for crops and processing',
      'Offline storage and retrieval with SQLite',
      'Barcode scanning on tablet and HHT',
    ],
    work: [
      'Faster React app with Context API state',
      'Improved SQLite data retrieval time',
      'Smoother navigation across tablet and HHT',
    ],
    flow: ['Open app', 'Capture data', 'Process', 'Store in SQLite', 'View records'],
  },
];
