import {
  FOTO_RAHASIA,
  NAMA_MASKOT,
  PROFIL,
  PROYEK,
  SOSIAL,
  type ComingSoonProject,
  type Language,
  type MascotGesture,
  type NavSection,
  type ProjectItem,
  type PublishedProject,
  type ThemeMode,
} from './edit-konten';

export type {
  ComingSoonProject,
  Language,
  MascotGesture,
  NavSection,
  ProjectItem,
  PublishedProject,
  ThemeMode,
};

export interface SocialLinkItem {
  id: 'email' | 'github' | 'instagram';
  kind: 'link';
  label: string;
  handle: string;
  href: string;
  actionLabel: Record<Language, string>;
  copyValue?: string;
  copyLabel?: Record<Language, string>;
  copiedLabel?: Record<Language, string>;
  copiedAnnouncement?: Record<Language, string>;
  failedLabel?: Record<Language, string>;
}

export interface SocialCopyItem {
  id: 'discord';
  kind: 'copy';
  label: string;
  handle: string;
  copyValue: string;
  actionLabel: Record<Language, string>;
  copiedLabel: Record<Language, string>;
  copiedAnnouncement: Record<Language, string>;
  failedLabel: Record<Language, string>;
}

export type SocialItem = SocialLinkItem | SocialCopyItem;

const discordUser = SOSIAL.discord.username;
const emailAddress = SOSIAL.email.address;

export const PORTFOLIO_DATA = {
  identity: {
    firstName: PROFIL.firstName,
    lastName: PROFIL.lastName,
    role: PROFIL.role,
    statusRegion: PROFIL.statusRegion,
    statusActivity: PROFIL.statusActivity,
    metaSummary: PROFIL.metaSummary,
    pendulumHint: PROFIL.pendulumHint,
  },

  languages: [
    { code: 'id' as const, short: 'ID', nativeLabel: 'Indonesia' },
    { code: 'en' as const, short: 'EN', nativeLabel: 'English' },
    { code: 'fr' as const, short: 'FR', nativeLabel: 'Français' },
  ],

  nav: [
    { id: 'home' as const, label: { id: 'Beranda', en: 'Home', fr: 'Accueil' } },
    { id: 'about' as const, label: { id: 'Tentang', en: 'About', fr: 'À propos' } },
    { id: 'projects' as const, label: { id: 'Proyek', en: 'Projects', fr: 'Projets' } },
    { id: 'socials' as const, label: { id: 'Sosial', en: 'Socials', fr: 'Réseaux' } },
  ],

  controls: {
    skipToContent: {
      id: 'Lompat ke konten utama',
      en: 'Skip to main content',
      fr: 'Aller au contenu principal',
    },
    navAriaLabel: {
      id: 'Utama',
      en: 'Primary',
      fr: 'Principale',
    },
    languageToggleAria: {
      id: 'ID: Pilih bahasa',
      en: 'EN: Choose language',
      fr: 'FR : Choisir la langue',
    },
    languageMenuAria: {
      id: 'Pilih bahasa',
      en: 'Choose language',
      fr: 'Choisir la langue',
    },
    themeToggleAria: {
      id: 'Mode gelap',
      en: 'Dark mode',
      fr: 'Mode sombre',
    },
    closeModalAria: {
      id: 'Tutup dialog',
      en: 'Close dialog',
      fr: 'Fermer la fenêtre',
    },
    scrollToExplore: {
      id: 'Scroll to explore',
      en: 'Scroll to explore',
      fr: 'Défiler pour explorer',
    },
    scrollNextAria: {
      id: 'Gulir ke bagian berikutnya',
      en: 'Scroll to next section',
      fr: 'Aller à la section suivante',
    },
    easterEggTriggerAria: {
      id: 'Buka Easter Egg',
      en: 'Open Easter Egg',
      fr: 'Ouvrir le secret caché',
    },
    easterEggTriggerTitle: {
      id: 'Rahasia kecil',
      en: 'Little secret',
      fr: 'Petit secret',
    },
  },

  easterEgg: {
    eyebrow: {
      id: 'Easter egg',
      en: 'Easter egg',
      fr: 'Secret caché',
    },
    title: FOTO_RAHASIA.title,
    caption: FOTO_RAHASIA.caption,
    photoSrc: FOTO_RAHASIA.photoSrc,
    photoAlt: FOTO_RAHASIA.photoAlt,
    placeholderTitle: {
      id: 'Foto Syamil belum ditambahkan',
      en: 'Syamil photo not added yet',
      fr: 'Photo de Syamil pas encore ajoutée',
    },
    placeholderHint: {
      id: 'Simpan foto asli kamu di public/images/syamil-photo.jpg agar langsung tampil di sini.',
      en: 'Drop your real photo at public/images/syamil-photo.jpg and it will appear here automatically.',
      fr: 'Déposez votre vraie photo dans public/images/syamil-photo.jpg pour l’afficher ici automatiquement.',
    },
  },

  about: {
    title: PROFIL.aboutTitle,
    lines: PROFIL.bio,
    details: PROFIL.details,
    skillsTitle: {
      id: 'Teknologi & Yang Sedang Dipelajari',
      en: 'Skills & Currently Learning',
      fr: 'Compétences & Apprentissage',
    },
    skillsLegendAria: {
      id: 'Filter kategori teknologi',
      en: 'Filter technology category',
      fr: 'Filtrer la catégorie de compétences',
    },
    skillsLegendAll: {
      id: 'Semua',
      en: 'All',
      fr: 'Tout',
    },
    skillsCountStatus: {
      id: (count: number) => `Menampilkan ${count} teknologi`,
      en: (count: number) => `Showing ${count} technologies`,
      fr: (count: number) => `${count} technologies affichées`,
    },
    skillsLegendCore: {
      id: 'Utama',
      en: 'Core',
      fr: 'Maîtrisé',
    },
    skillsLegendLearning: {
      id: 'Dipelajari',
      en: 'Learning',
      fr: 'En cours',
    },
    skills: PROFIL.skills,
  },

  projectsSection: {
    comingSoonBadge: {
      id: 'Coming soon',
      en: 'Coming soon',
      fr: 'Bientôt disponible',
    },
    previewPlateLabel: {
      id: 'Pratinjau proyek',
      en: 'Project preview',
      fr: 'Aperçu du projet',
    },
    previewPendingNote: {
      id: 'Tangkapan layar asli akan tampil di sini setelah proyek dirilis di GitHub',
      en: 'Real preview visuals will appear here once this project ships on GitHub',
      fr: 'Les visuels réels apparaîtront ici dès que ce projet sera publié sur GitHub',
    },
    liveLinkLabel: {
      id: 'Go to',
      en: 'Go to',
      fr: 'Ouvrir',
    },
    repoLinkLabel: {
      id: 'Repositori',
      en: 'Repository',
      fr: 'Dépôt',
    },
    openGithubHint: {
      id: 'Lihat di GitHub',
      en: 'View on GitHub',
      fr: 'Voir sur GitHub',
    },
    carouselLabel: {
      id: 'Daftar proyek',
      en: 'Selected work',
      fr: 'Projets choisis',
    },
    slidePickerAria: {
      id: 'Pilih proyek',
      en: 'Choose project',
      fr: 'Choisir un projet',
    },
    prevSlideAria: {
      id: 'Proyek sebelumnya',
      en: 'Previous project',
      fr: 'Projet précédent',
    },
    nextSlideAria: {
      id: 'Proyek berikutnya',
      en: 'Next project',
      fr: 'Projet suivant',
    },
    caseStudyLabels: {
      problem: { id: 'Masalah', en: 'Problem', fr: 'Problème' },
      solution: { id: 'Solusi', en: 'Solution', fr: 'Solution' },
      result: { id: 'Hasil', en: 'Result', fr: 'Résultat' },
    },
    items: PROYEK,
  },

  socialsSection: {
    title: {
      id: 'Tautan & Kontak',
      en: 'Links & Handles',
      fr: 'Liens & Contacts',
    },
    footerCredit: {
      id: '© 2026 Ahsan Syamil · Indonesia',
      en: '© 2026 Ahsan Syamil · Indonesia',
      fr: '© 2026 Ahsan Syamil · Indonésie',
    },
    backToTopLabel: {
      id: 'Kembali ke atas',
      en: 'Back to top',
      fr: 'Haut de page',
    },
    items: [
      {
        id: 'email',
        kind: 'link',
        label: 'Email',
        handle: emailAddress,
        href: `mailto:${emailAddress}`,
        actionLabel: { id: 'Kirim Email', en: 'Send Email', fr: 'Envoyer' },
        copyValue: emailAddress,
        copyLabel: { id: 'Salin', en: 'Copy', fr: 'Copier' },
        copiedLabel: { id: 'Disalin', en: 'Copied', fr: 'Copié' },
        copiedAnnouncement: {
          id: `Alamat email ${emailAddress} berhasil disalin`,
          en: `Email address ${emailAddress} copied to clipboard`,
          fr: `Adresse e-mail ${emailAddress} copiée dans le presse-papiers`,
        },
        failedLabel: {
          id: `Salin manual: ${emailAddress}`,
          en: `Copy manually: ${emailAddress}`,
          fr: `Copiez manuellement : ${emailAddress}`,
        },
      },
      {
        id: 'github',
        kind: 'link',
        label: 'GitHub',
        handle: SOSIAL.github.username,
        href: SOSIAL.github.url,
        actionLabel: { id: 'Buka', en: 'Open', fr: 'Ouvrir' },
      },
      {
        id: 'instagram',
        kind: 'link',
        label: 'Instagram',
        handle: SOSIAL.instagram.username,
        href: SOSIAL.instagram.url,
        actionLabel: { id: 'Buka', en: 'Open', fr: 'Ouvrir' },
      },
      {
        id: 'discord',
        kind: 'copy',
        label: 'Discord',
        handle: discordUser,
        copyValue: discordUser,
        actionLabel: { id: 'Salin', en: 'Copy', fr: 'Copier' },
        copiedLabel: { id: 'Disalin', en: 'Copied', fr: 'Copié' },
        copiedAnnouncement: {
          id: `Username Discord ${discordUser} berhasil disalin`,
          en: `Discord username ${discordUser} copied to clipboard`,
          fr: `Identifiant Discord ${discordUser} copié dans le presse-papiers`,
        },
        failedLabel: {
          id: `Salin manual: ${discordUser}`,
          en: `Copy manually: ${discordUser}`,
          fr: `Copiez manuellement : ${discordUser}`,
        },
      },
    ] as SocialItem[],
  },

  mascot: {
    name: NAMA_MASKOT,
    neckRatio: 0.573,
    sprites: {
      dark: {
        idle: './images/mascot/pixel-dark-idle.png',
        angry: './images/mascot/pixel-dark-angry.png',
        sleep: './images/mascot/pixel-dark-sleep.png',
        wave1: './images/mascot/pixel-dark-wave1.png',
        wave2: './images/mascot/pixel-dark-wave2.png',
        point: './images/mascot/pixel-dark-point.png',
        cheer: './images/mascot/pixel-dark-cheer.png',
      },
      light: {
        idle: './images/mascot/pixel-light-idle.png',
        angry: './images/mascot/pixel-light-angry.png',
        sleep: './images/mascot/pixel-light-sleep.png',
        wave1: './images/mascot/pixel-light-wave1.png',
        wave2: './images/mascot/pixel-light-wave2.png',
        point: './images/mascot/pixel-light-point.png',
        cheer: './images/mascot/pixel-light-cheer.png',
      },
    },
    gestures: {
      sectionLines: {
        home: ['point', 'cheer', 'point'] as MascotGesture[],
        about: ['wave', 'cheer'] as MascotGesture[],
        projects: ['point', 'point'] as MascotGesture[],
        socials: ['point', 'wave'] as MascotGesture[],
      } as Record<NavSection, MascotGesture[]>,
      wakeup: 'wave' as MascotGesture,
      skill: 'point' as MascotGesture,
      projectPublished: 'cheer' as MascotGesture,
      projectComingSoon: 'point' as MascotGesture,
      social: 'point' as MascotGesture,
      discordCopied: 'cheer' as MascotGesture,
      nextProject: 'point' as MascotGesture,
      greeting: 'wave' as MascotGesture,
    },
    ariaLabel: {
      id: 'Maskot pixel Syamil, klik untuk interaksi, tahan dan geser atau pakai tombol panah untuk memindahkan',
      en: 'Syamil pixel mascot, click to interact, hold and drag or use arrow keys to move',
      fr: 'Mascotte pixel de Syamil, cliquez pour interagir, maintenez et glissez ou utilisez les flèches pour la déplacer',
    },
    closeBubbleAria: {
      id: 'Tutup balon teks maskot',
      en: 'Close mascot message',
      fr: 'Fermer le message de la mascotte',
    },
    moveAnnouncements: {
      left: {
        id: `${NAMA_MASKOT} digeser ke kiri`,
        en: `${NAMA_MASKOT} moved left`,
        fr: `${NAMA_MASKOT} déplacé vers la gauche`,
      },
      right: {
        id: `${NAMA_MASKOT} digeser ke kanan`,
        en: `${NAMA_MASKOT} moved right`,
        fr: `${NAMA_MASKOT} déplacé vers la droite`,
      },
      up: {
        id: `${NAMA_MASKOT} digeser ke atas`,
        en: `${NAMA_MASKOT} moved up`,
        fr: `${NAMA_MASKOT} déplacé vers le haut`,
      },
      down: {
        id: `${NAMA_MASKOT} digeser ke bawah`,
        en: `${NAMA_MASKOT} moved down`,
        fr: `${NAMA_MASKOT} déplacé vers le bas`,
      },
      edge: {
        id: `${NAMA_MASKOT} sudah di tepi layar`,
        en: `${NAMA_MASKOT} reached the screen edge`,
        fr: `${NAMA_MASKOT} a atteint le bord de l’écran`,
      },
    },
    statusLabels: {
      idle: { id: 'Pemandu', en: 'Guide', fr: 'Guide' },
      angry: { id: 'Kesal', en: 'Grumpy', fr: 'Fâché' },
      sleeping: { id: 'Tidur...', en: 'Sleeping...', fr: 'Endormi...' },
      cooldown: { id: 'CD', en: 'CD', fr: 'CD' },
    },
    sectionLines: {
      home: {
        id: [
          'Wush! Aku baru goyangin nama Ahsan Syamil buat kamu. Coba sapukan kursor atau klik langsung hurufnya.',
          'Baju kemejaku otomatis ganti warna ikut tema Dark atau Light di navbar atas. Cobain deh tombol mataharinya!',
          'Scroll ke bawah atau klik panah di tengah bawah untuk langsung masuk ke bagian Tentang Syamil.',
        ],
        en: [
          'Whoosh! Just swung the Ahsan Syamil title for you. Try brushing your cursor or clicking the letters directly.',
          'My streetwear overshirt automatically matches Dark and Light themes. Try toggling the theme icon up top!',
          'Scroll down or tap the bottom arrow to smoothly glide straight into the About section.',
        ],
        fr: [
          'Vlan ! Je viens de faire balancer le titre Ahsan Syamil pour toi. Passe le curseur ou clique directement sur les lettres.',
          'Ma surchemise change automatiquement de couleur selon le thème sombre ou clair en haut. Essaie l’icône du thème !',
          'Fais défiler vers le bas ou clique sur la flèche en bas pour rejoindre la section À propos.',
        ],
      },
      about: {
        id: [
          'Di sini kamu bisa kenalan sama Syamil: 15 tahun, fokus belajar web development, dan suka membangun proyek interaktif.',
          'Di luar ngoding, Syamil biasanya main Valorant, Minecraft, atau game olahraga.',
        ],
        en: [
          'Here is a quick intro to Syamil: 15 y.o., focused on frontend coding and building interactive web apps.',
          'Off-screen, Syamil usually plays Valorant, Minecraft, and sports games.',
        ],
        fr: [
          'Voici un petit aperçu de Syamil : 15 ans, passionné par le développement web et les interfaces interactives.',
          'Hors du code, Syamil joue souvent à Valorant, Minecraft ou à des jeux de sport.',
        ],
      },
      projects: {
        id: [
          'Proyek 01 adalah MONETA, dashboard keuangan pribadi dengan grafik pengeluaran dan catat cepat Quick Chat.',
          'Klik tombol di bawah atau tautan pada kartu untuk membuka demo live MONETA dan kode sumbernya di GitHub.',
        ],
        en: [
          'Project 01 is MONETA, a personal finance dashboard with spending charts and fast Quick Chat logging.',
          'Use the button below or the card links to open the live MONETA demo and inspect its source code on GitHub.',
        ],
        fr: [
          'Le projet 01 est MONETA, un tableau de bord financier avec graphiques et saisie rapide Quick Chat.',
          'Utilise le bouton ci-dessous ou les liens de la carte pour ouvrir la démo en ligne de MONETA et voir son code sur GitHub.',
        ],
      },
      socials: {
        id: [
          'Mau lihat repo kode atau ngobrol? Aku baru sorot salah satu kontak Syamil di layar buat kamu.',
          `Kamu juga bisa langsung salin username Discord ${discordUser} atau intip rahasia kecil lewat tombol di bawah.`,
        ],
        en: [
          'Want to connect or inspect the source code? I just spotlighted one of Syamil handles for you.',
          `You can also copy Discord username ${discordUser} right from here or peek at the corner secret.`,
        ],
        fr: [
          'Envie de voir le code ou de discuter ? Je viens de mettre en avant un des contacts de Syamil pour toi.',
          `Tu peux aussi copier le pseudo Discord ${discordUser} ici ou découvrir le secret caché en bas.`,
        ],
      },
    } as Record<NavSection, Record<Language, string[]>>,
    skillNotes: {
      HTML5: {
        id: 'HTML5: fondasi struktur semantik yang rapi untuk setiap halaman web yang aku bangun.',
        en: 'HTML5: clean semantic markup that forms the backbone of every page I build.',
        fr: 'HTML5 : la base sémantique propre qui structure chaque page web que je construis.',
      },
      CSS3: {
        id: 'CSS3: dipakai buat layout responsif, tema warna, animasi halus, sampai styling kustom di MONETA.',
        en: 'CSS3: used for responsive layouts, color themes, smooth motion, and custom styling in MONETA.',
        fr: 'CSS3 : utilisé pour les mises en page responsives, les thèmes de couleur, les animations fluides et le style de MONETA.',
      },
      JavaScript: {
        id: 'JavaScript: otak di balik logika interaktif, termasuk parser Quick Chat dan penyimpanan lokal MONETA.',
        en: 'JavaScript: powers interactive logic, including the Quick Chat parser and LocalStorage state in MONETA.',
        fr: 'JavaScript : le moteur de l’interactivité, y compris l’analyseur Quick Chat et le stockage local dans MONETA.',
      },
      TypeScript: {
        id: 'TypeScript: lagi aku pelajari biar kode lebih aman dari bug dan gampang dirawat.',
        en: 'TypeScript: currently learning this to keep code type-safe and easier to maintain.',
        fr: 'TypeScript : en cours d’apprentissage pour garder le code plus sûr et facile à maintenir.',
      },
      React: {
        id: 'React: lagi aku dalami untuk membangun komponen UI interaktif seperti web portofolio ini.',
        en: 'React: currently learning to build modular, interactive UIs like this portfolio.',
        fr: 'React : en cours d’apprentissage pour créer des interfaces modulaires et interactives comme ce portfolio.',
      },
      Vite: {
        id: 'Vite: build tool cepat yang aku pakai buat development dan deploy web modern.',
        en: 'Vite: fast modern dev server and bundler powering this portfolio build.',
        fr: 'Vite : outil de build moderne et rapide que j’utilise pour développer et déployer ce portfolio.',
      },
      'Chart.js': {
        id: 'Chart.js: dipakai di MONETA untuk bikin grafik pemasukan, pengeluaran, dan kategori secara visual.',
        en: 'Chart.js: powers the interactive income, expense, and category charts inside MONETA.',
        fr: 'Chart.js : utilisé dans MONETA pour afficher les graphiques interactifs des revenus, dépenses et catégories.',
      },
      'Git & GitHub': {
        id: 'Git & GitHub: buat simpan versi kode, kolaborasi, dan hosting proyek live di GitHub Pages.',
        en: 'Git & GitHub: used for version control, publishing repos, and deploying live via GitHub Pages.',
        fr: 'Git & GitHub : pour le suivi de versions, la publication des dépôts et le déploiement sur GitHub Pages.',
      },
    } as Record<string, Record<Language, string>>,
    projectNotes: {
      published: {
        id: 'Kamu lagi lihat {title} ({index}): proyek aktif yang bisa langsung kamu buka live atau cek kodenya di GitHub.',
        en: 'You are viewing {title} ({index}): a live shipped project ready to explore or inspect on GitHub.',
        fr: 'Tu consultes {title} ({index}) : un projet actif que tu peux ouvrir en ligne ou explorer sur GitHub.',
      },
      comingSoon: {
        id: 'Slot {index} ({title}) masih dalam tahap persiapan. Klik tombol di bawah untuk pindah ke slide berikutnya.',
        en: 'Slot {index} ({title}) is currently in preparation. Tap below to jump to the next project slide.',
        fr: 'L’emplacement {index} ({title}) est en préparation. Clique ci-dessous pour passer au projet suivant.',
      },
    },
    socialNotes: {
      email: {
        id: `Email (${emailAddress}): jalur paling rapi buat kolaborasi atau keperluan formal. Klik Kirim Email untuk buka aplikasi mail, atau salin alamatnya langsung.`,
        en: `Email (${emailAddress}): cleanest channel for collaborations or inquiries. Click Send Email to open your mail app, or copy the address directly.`,
        fr: `E-mail (${emailAddress}) : le canal le plus direct pour collaborer ou écrire. Clique sur Envoyer pour ouvrir ta messagerie, ou copie l’adresse directement.`,
      },
      github: {
        id: `GitHub (${SOSIAL.github.username}): tempat semua kode proyek seperti MONETA dan eksperimen web Syamil dipublikasikan.`,
        en: `GitHub (${SOSIAL.github.username}): where all project repositories like MONETA and web experiments live.`,
        fr: `GitHub (${SOSIAL.github.username}) : là où vivent tous les dépôts comme MONETA et les expériences web de Syamil.`,
      },
      instagram: {
        id: `Instagram (${SOSIAL.instagram.username}): akun personal Syamil di luar coding.`,
        en: `Instagram (${SOSIAL.instagram.username}): Syamil personal account outside of coding.`,
        fr: `Instagram (${SOSIAL.instagram.username}) : le compte personnel de Syamil en dehors du code.`,
      },
      discord: {
        id: `Discord (${discordUser}): paling cepat buat ngobrol atau mabar. Klik Salin Discord di bawah biar praktis.`,
        en: `Discord (${discordUser}): fastest way to chat or game together. Tap Copy Discord below anytime.`,
        fr: `Discord (${discordUser}) : le plus rapide pour discuter ou jouer. Clique sur Copier Discord ci-dessous.`,
      },
    } as Record<string, Record<Language, string>>,
    actions: {
      nextProject: { id: 'Proyek berikutnya', en: 'Next project', fr: 'Projet suivant' },
      openProject: { id: 'Buka', en: 'Open', fr: 'Ouvrir' },
      copyDiscord: { id: 'Salin Discord', en: 'Copy Discord', fr: 'Copier Discord' },
      copiedDiscord: { id: 'Discord disalin', en: 'Discord copied', fr: 'Discord copié' },
      peekSecret: { id: 'Intip Rahasia', en: 'Peek Secret', fr: 'Voir le secret' },
    },
    angryLines: {
      id: [
        'Eh, jangan diklik terus dong! Pusing nih, tunggu sebentar ya.',
        'Woi, santai dong ngekliknya! Kasih jeda dulu biar aku tenang.',
        'Duh, dicolek terus! Tunggu cooldown selesai dulu baru aku jelasin lagi.',
      ],
      en: [
        'Hey, stop poking me so fast! Give me a few seconds to cool down.',
        'Whoa, easy on the clicks! Let me catch my breath first.',
        'Stop spamming clicks! Wait for the cooldown and I will talk again.',
      ],
      fr: [
        'Hé, arrête de cliquer si vite ! Laisse-moi quelques secondes pour me calmer.',
        'Doucement sur les clics ! Laisse-moi reprendre mon souffle d’abord.',
        'Stop le spam ! Attends la fin du temps de pause et je reparle.',
      ],
    },
    wakeUpLines: {
      id: [
        'Eh, ketiduran! Makasih sudah bangunin. Klik lagi ya kalau mau coba interaksi di halaman ini.',
        'Hoaam, sempat ketiduran sebentar! Sini aku temenin keliling portofolio Syamil.',
      ],
      en: [
        'Oops, I dozed off! Thanks for waking me up. Click me again to try this section interaction.',
        'Yawn, fell asleep for a second! Ready to guide you around Syamil portfolio.',
      ],
      fr: [
        'Oups, je me suis assoupi ! Merci de m’avoir réveillé. Clique encore pour tester cette section.',
        'Bâillement... petite sieste express ! Je suis prêt à te guider dans le portfolio de Syamil.',
      ],
    },
    cooldownLines: {
      id: [
        'Bentar ya, lagi istirahat sebentar sebelum interaksi berikutnya.',
        'Tunggu cooldown sebentar ya, jangan dispam nanti aku kesal lho.',
      ],
      en: [
        'Hold on, short breather before the next interaction.',
        'Wait for the cooldown to finish, or I might get grumpy.',
      ],
      fr: [
        'Une seconde, petite pause avant la prochaine interaction.',
        'Attends la fin du cooldown sinon je risque de me fâcher.',
      ],
    },
  },
} as const;
