// Edit isi utama portofolio di file ini (profil, skill, proyek, sosial, foto).
// Teks tombol UI, aksesibilitas, dan dialog maskot ada terpisah di portfolio.ts.

export type Language = 'id' | 'en' | 'fr';
export type ThemeMode = 'light' | 'dark';
export type NavSection = 'home' | 'about' | 'projects' | 'socials';
export type MascotGesture = 'wave' | 'point' | 'cheer' | 'none';

export interface ComingSoonProject {
  id: string;
  index: string;
  status: 'coming-soon';
  title: Record<Language, string>;
  summary: Record<Language, string>;
  tags: Record<Language, string[]>;
  repoUrl: string;
}

export interface PublishedProject {
  id: string;
  index: string;
  status: 'published';
  year: string;
  title: Record<Language, string>;
  summary: Record<Language, string>;
  caseStudy?: {
    problem: Record<Language, string>;
    solution: Record<Language, string>;
    result: Record<Language, string>;
  };
  tags: Record<Language, string[]>;
  previewImage?: string;
  previewAlt?: Record<Language, string>;
  liveUrl?: string;
  repoUrl: string;
}

export type ProjectItem = ComingSoonProject | PublishedProject;

export const PROFIL = {
  firstName: 'Ahsan',
  lastName: 'Syamil',
  role: {
    id: 'Frontend Developer · Antarmuka Web Interaktif',
    en: 'Frontend Developer · Interactive Web Interfaces',
    fr: 'Développeur Frontend · Interfaces Web Interactives',
  },
  statusRegion: {
    id: 'Indonesia',
    en: 'Indonesia',
    fr: 'Indonésie',
  },
  statusActivity: {
    id: 'Membangun untuk web',
    en: 'Building for the web',
    fr: 'Créateur pour le web',
  },
  metaSummary: {
    id: '15 Tahun · Frontend & Web Interaktif',
    en: '15 y.o. · Frontend & Interactive Web',
    fr: '15 ans · Frontend & Web interactif',
  },
  pendulumHint: {
    id: 'Sentuh atau klik nama di atas',
    en: 'Hover or click the name',
    fr: 'Survolez ou cliquez sur le nom',
  },

  aboutTitle: {
    id: 'Tentang Syamil',
    en: 'About Syamil',
    fr: 'À propos de Syamil',
  },
  bio: {
    id: [
      'Saya Syamil, 15 tahun. Saat ini saya fokus mengasah kemampuan coding dan membangun berbagai hal untuk web.',
      'Saya lebih suka langsung bergerak daripada banyak bicara. Di luar ngoding, saya terbiasa tetap aktif dan menikmati aktivitas yang kompetitif.',
      'Di waktu luang, saya biasa bermain Valorant, Minecraft, dan berbagai game olahraga.',
    ],
    en: [
      "I'm Syamil, 15 y.o. Right now, I'm focused on sharpening my coding skills and building web projects.",
      "I'd rather stay active and get things done than talk too much. Outside of code, I like to keep moving.",
      "When I'm gaming, you'll usually find me on Valorant, Minecraft, or pretty much any sports game.",
    ],
    fr: [
      'Je suis Syamil, 15 ans. En ce moment, je me concentre sur le code et la création de projets pour le web.',
      'Je préfère passer à l’action plutôt que de trop parler. En dehors du code, j’aime rester actif et relever des défis compétitifs.',
      'Pendant mon temps libre, je joue surtout à Valorant, Minecraft et à des jeux de sport.',
    ],
  },
  details: [
    {
      label: { id: 'Lokasi', en: 'Location', fr: 'Localisation' },
      value: { id: 'Indonesia', en: 'Indonesia', fr: 'Indonésie' },
    },
    {
      label: { id: 'Fokus', en: 'Focus', fr: 'Spécialité' },
      value: {
        id: 'Frontend & Web Interaktif',
        en: 'Frontend & Interactive Web',
        fr: 'Frontend & Web interactif',
      },
    },
    {
      label: { id: 'Di luar kode', en: 'Off-screen', fr: 'Hors écran' },
      value: {
        id: 'Valorant · Minecraft · Olahraga',
        en: 'Valorant · Minecraft · Sports',
        fr: 'Valorant · Minecraft · Sport',
      },
    },
  ],

  // group: 'core' (sudah dipakai) | 'learning' (sedang dipelajari)
  skills: [
    { name: 'HTML5', group: 'core' as const },
    { name: 'CSS3', group: 'core' as const },
    { name: 'JavaScript', group: 'core' as const },
    { name: 'TypeScript', group: 'learning' as const },
    { name: 'React', group: 'learning' as const },
    { name: 'Vite', group: 'learning' as const },
    { name: 'Chart.js', group: 'core' as const },
    { name: 'Git & GitHub', group: 'core' as const },
  ],
} as const;

// Tambahkan objek PublishedProject (atau ComingSoonProject) baru ke array ini saat proyek berikutnya siap dirilis.
// Gunakan entri MONETA di bawah sebagai contoh struktur lengkap, termasuk field opsional caseStudy.
export const PROYEK: ProjectItem[] = [
  {
    id: 'project-01',
    index: '01',
    status: 'published',
    year: '2026',
    title: { id: 'MONETA', en: 'MONETA', fr: 'MONETA' },
    summary: {
      id: 'Dashboard keuangan pribadi untuk mencatat transaksi, melihat grafik pengeluaran, target tabungan, dan mencatat cepat lewat Quick Chat.',
      en: 'Personal finance dashboard for tracking transactions, spending charts, savings goals, and fast entries via Quick Chat.',
      fr: 'Tableau de bord de finances personnelles pour suivre les transactions, les graphiques de dépenses, les objectifs d’épargne et la saisie rapide via Quick Chat.',
    },
    caseStudy: {
      problem: {
        id: 'Mencatat pengeluaran harian secara manual di spreadsheet terasa lambat dan merepotkan.',
        en: 'Tracking daily expenses in manual spreadsheets is slow and tedious to keep up with.',
        fr: 'Noter ses dépenses quotidiennes dans un tableur manuel est lent et pénible à tenir à jour.',
      },
      solution: {
        id: 'Dibangun dengan Vanilla JS tanpa framework dan Quick Chat untuk mencatat transaksi dengan cepat.',
        en: 'Built with zero-framework Vanilla JS and Quick Chat for fast transaction entry.',
        fr: 'Développé en Vanilla JS sans framework avec Quick Chat pour saisir chaque transaction rapidement.',
      },
      result: {
        id: 'Saldo otomatis seimbang dengan 3 grafik reaktif dan penyimpanan localStorage di tema gelap maupun terang.',
        en: 'Live balanced accounting, 3 reactive charts, and localStorage persistence across Dark and Light themes.',
        fr: 'Solde équilibré en direct, 3 graphiques réactifs et sauvegarde localStorage en mode sombre comme clair.',
      },
    },
    tags: {
      id: ['HTML5', 'CSS3', 'Vanilla JS', 'Chart.js'],
      en: ['HTML5', 'CSS3', 'Vanilla JS', 'Chart.js'],
      fr: ['HTML5', 'CSS3', 'Vanilla JS', 'Chart.js'],
    },
    previewImage: './images/moneta-preview.webp',
    previewAlt: {
      id: 'Tampilan dashboard MONETA mode gelap',
      en: 'MONETA personal finance dashboard dark mode preview',
      fr: 'Aperçu du tableau de bord MONETA en mode sombre',
    },
    liveUrl: 'https://syamil-a.github.io/Moneta/',
    repoUrl: 'https://github.com/Syamil-A/Moneta',
  },
];

export const SOSIAL = {
  email: {
    address: 'hi@shsyamil.cv',
  },
  github: {
    username: 'Syamil-A',
    url: 'https://github.com/Syamil-A',
  },
  instagram: {
    username: '@simillikitihiww',
    url: 'https://instagram.com/simillikitihiww',
  },
  discord: {
    username: 'peteralexander_1',
  },
} as const;

export const FOTO_RAHASIA = {
  title: {
    id: 'Ahsan Syamil',
    en: 'Ahsan Syamil',
    fr: 'Ahsan Syamil',
  },
  caption: {
    id: 'Terima kasih sudah menjelajahi portofolio ini sampai ke sudut tersembunyi',
    en: 'Thanks for exploring this portfolio all the way to the hidden corner',
    fr: 'Merci d’avoir exploré ce portfolio jusque dans ses recoins cachés',
  },
  // Simpan foto asli di public/images/syamil-photo.jpg
  photoSrc: './images/syamil-photo.jpg',
  photoAlt: {
    id: 'Foto Ahsan Syamil',
    en: 'Photo of Ahsan Syamil',
    fr: 'Photo de Ahsan Syamil',
  },
} as const;

export const NAMA_MASKOT = 'Syamil Mini';
