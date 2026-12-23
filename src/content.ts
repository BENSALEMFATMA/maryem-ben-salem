export type Lang = 'fr' | 'en'
export type T = Record<Lang, string>
export type ProjectId = 'hmpit' | 'ateeka' | 'ifi' | 'ontt'

export const EMAIL = 'bensalemmaryem0306@gmail.com'
export const CV = './CV-Maryem-Ben-Salem.pdf'

const t = (fr: string, en: string): T => ({ fr, en })

export const ui = {
  docTitle: t('Maryem Ben Salem, contrôle qualité agroalimentaire', 'Maryem Ben Salem, food quality control'),
  docDesc: t(
    'Portfolio de Maryem Ben Salem, technicienne supérieure en contrôle qualité dans les industries agroalimentaires, à Tunis.',
    'Portfolio of Maryem Ben Salem, quality control technician for the food industry, based in Tunis.',
  ),
  skip: t('Aller au contenu', 'Skip to content'),
  menu: t('Menu', 'Menu'),
  close: t('Fermer', 'Close'),
  nav: t('Navigation principale', 'Main navigation'),
  toLight: t('Passer au thème clair', 'Switch to light theme'),
  toDark: t('Passer au thème sombre', 'Switch to dark theme'),
  role: t(
    'Technicienne supérieure en contrôle qualité dans les industries agroalimentaires',
    'Quality control technician for the food industry',
  ),
  viewCv: t('Voir le CV', 'View CV'),
  downloadCv: t('Télécharger le CV', 'Download CV'),
  cvNote: t('PDF, en français', 'PDF, in French'),
  visitSite: t('Visiter le site', 'Visit the website'),
  newTab: t('nouvel onglet', 'new tab'),
  bookHint: t('Chaque livre ouvre une partie de son parcours.', 'Each book opens a part of her work.'),
  books: t('Livres sur le bureau', 'Books on the desk'),
  character: t(
    'Portrait illustré de Maryem à son bureau, en blouse blanche, avec des livres, une tasse, des tubes de grains et un ordinateur portable.',
    'Illustrated portrait of Maryem at her desk in a white coat, with books, a mug, tubes of grain and a laptop.',
  ),
  usedIn: t('Mis en pratique :', 'Put into practice:'),
  seeProject: t('Voir le projet', 'See the project'),
  copy: t("Copier l'adresse", 'Copy address'),
  copied: t('Adresse copiée', 'Address copied'),
  copyFail: t("Sélectionnez l'adresse pour la copier", 'Select the address to copy it'),
  backTop: t('Retour en haut', 'Back to top'),
}

export const sections = [
  { id: 'home', label: t('Accueil', 'Home') },
  { id: 'about', label: t('À propos', 'About') },
  { id: 'skills', label: t('Compétences', 'Skills') },
  { id: 'projects', label: t('Projets', 'Projects') },
  { id: 'experience', label: t('Expérience', 'Experience') },
  { id: 'education', label: t('Formation', 'Education') },
  { id: 'contact', label: t('Contact', 'Contact') },
] as const

/** Outlines follow the books in the artwork (1152 x 864). */
export const books: { points: string; href: string; name: T; to: T }[] = [
  { points: '92,604 278,586 395,594 397,628 205,648 95,640', href: '#hmpit', name: t('Hygiène', 'Hygiene'), to: t('Hôpital militaire de Tunis', 'Military Hospital of Tunis') },
  { points: '98,644 206,650 397,630 415,632 416,668 212,694 100,684', href: '#ifi', name: t('Sécurité', 'Safety'), to: t('Italian Food Industry', 'Italian Food Industry') },
  { points: '78,683 212,695 418,672 421,709 194,735 80,722', href: '#skills', name: t('Analyses', 'Analyses'), to: t('Compétences', 'Skills') },
  { points: '95,726 194,737 421,711 427,724 385,728 372,742 372,763 206,783 98,770', href: '#ifi', name: t('Traçabilité', 'Traceability'), to: t('Italian Food Industry', 'Italian Food Industry') },
  { points: '80,769 206,785 371,766 373,808 208,830 82,812', href: '#hmpit', name: t('Normes', 'Standards'), to: t('Hôpital militaire de Tunis', 'Military Hospital of Tunis') },
]

export const about = {
  title: t('À propos', 'About'),
  lead: t(
    "Diplômée en contrôle qualité dans les industries agroalimentaires, j'ai acquis une expérience en traçabilité, contrôle d'hygiène, gestion de projets et communication.",
    'I hold a diploma in quality control for the food industry, with experience in traceability, hygiene control, project management and communication.',
  ),
  body: t(
    "Autonome, rigoureuse et dotée d'un bon esprit de synthèse, je suis également organisée et je m'adapte facilement à divers secteurs, tels que l'industrie, l'hospitalier, le tourisme et l'entrepreneuriat.",
    'I work independently and rigorously, and I am good at summarising what matters. I am also organised and adapt easily to different sectors, such as industry, hospitals, tourism and entrepreneurship.',
  ),
  otherTitle: t('En dehors du travail', 'Outside work'),
  other: [
    t(
      "Bénévolat à l'Association Tunisienne de Prévention Routière (ATPR).",
      'Volunteering with the Tunisian road safety association (ATPR).',
    ),
    t(
      'Cours particuliers en français pour des enfants, notamment dyslexiques, autistes et bacheliers.',
      'Private French lessons for young learners, including dyslexic and autistic children and baccalaureate students.',
    ),
  ],
}

export const projectNames: Record<ProjectId, T> = {
  hmpit: t('Hôpital militaire de Tunis', 'Military Hospital of Tunis'),
  ateeka: t('Ateeka Cheikh', 'Ateeka Cheikh'),
  ifi: t('Italian Food Industry', 'Italian Food Industry'),
  ontt: t('Office du tourisme', 'Tourism office'),
}

export const skillsTitle = t('Compétences', 'Skills')
export const skills: { name: T; detail?: T; used?: ProjectId[] }[] = [
  { name: t('Hygiène des aliments', 'Food hygiene'), used: ['hmpit', 'ifi', 'ontt'] },
  { name: t('Contrôle qualité et audit interne', 'Quality control and internal audit'), detail: t('Interprétation et application', 'Interpretation and application'), used: ['ontt'] },
  { name: t('Analyses microbiologiques et chimiques', 'Microbiological and chemical analyses') },
  { name: t('Gestion de projet', 'Project management'), detail: t('Communication client, marketing digital, gestion du temps, du budget et des délais', 'Client communication, digital marketing, time, budget and deadline management'), used: ['ateeka'] },
  { name: t('Outils de gestion de projet', 'Project management tools'), detail: t('Trello, Google Meet', 'Trello, Google Meet') },
  { name: t('Logiciels bureautiques', 'Office software'), detail: t('Excel, PowerPoint, Word', 'Excel, PowerPoint, Word') },
  { name: t('Design', 'Design'), detail: t('Canva', 'Canva') },
]

export const projectsTitle = t('Projets', 'Projects')
export const featured: { id: ProjectId; title: T; org: T; date: T; kind: T; site?: string; steps: { h: T; p: T }[] }[] = [
  {
    id: 'hmpit',
    title: t("L'hygiène de la restauration hospitalière", 'Hygiene in hospital catering'),
    org: t("Hôpital Militaire Principal d'Instruction de Tunis (HMPIT)", 'Main Military Teaching Hospital of Tunis (HMPIT)'),
    date: t('04/2022 – 07/2022', '04/2022 – 07/2022'),
    kind: t("Stage de projet de fin d'études", 'Final-year project internship'),
    steps: [
      { h: t('Réception', 'Goods in'), p: t('Contrôle journalier de la réception de la matière première.', 'Daily check of raw materials on arrival.') },
      { h: t('Chambres froide et chaude', 'Cold and hot rooms'), p: t('Contrôle journalier de la chambre froide et de la chambre chaude.', 'Daily check of the cold room and the hot room.') },
      { h: t("Bonnes pratiques d'hygiène", 'Good hygiene practice'), p: t("Maîtrise des bonnes pratiques d'hygiène dans la restauration hospitalière.", 'Command of good hygiene practice across hospital catering.') },
      { h: t('Déchets', 'Waste'), p: t('Gestion des déchets selon les normes en vigueur.', 'Waste management in line with current standards.') },
    ],
  },
  {
    id: 'ateeka',
    title: t("Une marque tunisienne d'habits traditionnels", 'A Tunisian brand of traditional clothing'),
    org: t('Ateeka Cheikh', 'Ateeka Cheikh'),
    date: t('À partir de 09/2023', 'From 09/2023'),
    kind: t('Cheffe de projet freelance', 'Freelance project manager'),
    site: 'https://ateeka-cheikh.com/',
    steps: [
      { h: t('Partenariats', 'Partnerships'), p: t('Développement de partenariats avec des créateurs et des influenceurs.', 'Building partnerships with designers and influencers.') },
      { h: t('Production', 'Production'), p: t("Gestion de la production et de la chaîne d'approvisionnement.", 'Managing production and the supply chain.') },
      { h: t('Communication et vente', 'Communication and sales'), p: t('Mise en place de stratégies de communication et de vente en ligne.', 'Setting up communication and online sales strategies.') },
      { h: t('Foires artisanales', 'Craft fairs'), p: t("Participation active en tant qu'organisatrice et exposante.", 'Taking an active part as organiser and exhibitor.') },
    ],
  },
]

export const cards: { id: ProjectId; title: T; org: T; date: T; kind: T; points: T[] }[] = [
  {
    id: 'ifi',
    title: t("L'hygiène sur la chaîne de production", 'Hygiene on the production line'),
    org: t('Italian Food Industry (IFI)', 'Italian Food Industry (IFI)'),
    date: t('05/2023 – 08/2023', '05/2023 – 08/2023'),
    kind: t('Responsable hygiène', 'Hygiene manager'),
    points: [
      t("Inspection de l'hygiène sur la chaîne de production", 'Hygiene inspection on the production line'),
      t('Traçabilité tout au long du processus', 'Traceability throughout the process'),
      t('Contrôle des points critiques', 'Control of critical points'),
      t("Application des bonnes pratiques d'hygiène", 'Application of good hygiene practice'),
    ],
  },
  {
    id: 'ontt',
    title: t('Inspection des restaurations collectives', 'Inspecting collective catering'),
    org: t('Office National du Tourisme Tunisien (ONTT), commissariat régional de Monastir', 'Tunisian National Tourist Office (ONTT), Monastir regional office'),
    date: t('04/2021 – 06/2021', '04/2021 – 06/2021'),
    kind: t("Stage de projet de fin d'année", 'End-of-year project internship'),
    points: [
      t("Contrôle qualité et inspection d'hygiène", 'Quality control and hygiene inspection'),
      t("Inspection de l'hygiène dans les restaurations collectives", 'Hygiene inspection in collective catering'),
    ],
  },
]

export const experienceTitle = t('Expérience', 'Experience')
export const jobs: { role: T; org: T; date: T; points?: T[]; project?: ProjectId }[] = [
  {
    role: t('Agent service après-vente', 'After-sales service agent'), org: t('Fullmoon Tunisie SARL', 'Fullmoon Tunisie SARL'), date: t('04/2026 – présent', '04/2026 – present'),
    points: [
      t('Back office : traitement et suivi des dossiers SAV', 'Back office: processing and following up after-sales cases'),
      t('Résolution des problèmes et propositions de solutions adaptées', 'Solving problems and proposing suitable solutions'),
      t('Traitement des demandes client par e-\u2060mail', 'Handling customer requests by email'),
    ],
  },
  {
    role: t('Guest Relations Agent', 'Guest Relations Agent'), org: t('Hôtel Riu Palace Hammamet', 'Hotel Riu Palace Hammamet'), date: t('04/2024 – 10/2024', '04/2024 – 10/2024'),
    points: [
      t('Accueil personnalisé des clients et accompagnement durant leur séjour', 'Personal welcome and support for guests during their stay'),
      t("Gestion des réclamations liées à la qualité des services, à l'hygiène et à la propreté", 'Handling complaints about service quality, hygiene and cleanliness'),
      t("Coordination avec les services de restauration et d'hébergement", 'Coordination with the catering and accommodation teams'),
      t("Suivi de la satisfaction client et identification des axes d'amélioration", 'Monitoring guest satisfaction and identifying areas for improvement'),
    ],
  },
  { role: t('Cheffe de projet, freelance', 'Project manager, freelance'), org: t('Ateeka Cheikh', 'Ateeka Cheikh'), date: t('À partir de 09/2023', 'From 09/2023'), project: 'ateeka' },
  {
    role: t('Guest Relations Agent', 'Guest Relations Agent'), org: t('Carthage Thalasso Resort Gammarth', 'Carthage Thalasso Resort Gammarth'), date: t('09/2023 – 02/2024', '09/2023 – 02/2024'),
    points: [
      t('Suivi de la qualité des prestations hôtelières et de la satisfaction client', 'Monitoring hotel service quality and guest satisfaction'),
      t("Signalement et suivi des anomalies liées à l'hygiène et à la qualité des services", 'Reporting and following up hygiene and service quality issues'),
      t('Prise en charge des demandes spécifiques, notamment les allergies et les régimes alimentaires', 'Handling specific requests, including allergies and dietary needs'),
      t("Participation à l'amélioration continue de la qualité des services", 'Contributing to continuous improvement of service quality'),
    ],
  },
  { role: t('Responsable hygiène', 'Hygiene manager'), org: t('Italian Food Industry (IFI)', 'Italian Food Industry (IFI)'), date: t('05/2023 – 08/2023', '05/2023 – 08/2023'), project: 'ifi' },
  { role: t("Stage de projet de fin d'études", 'Final-year project internship'), org: t('HMPIT, Tunis', 'HMPIT, Tunis'), date: t('04/2022 – 07/2022', '04/2022 – 07/2022'), project: 'hmpit' },
  { role: t("Stage de projet de fin d'année", 'End-of-year project internship'), org: t('ONTT, Monastir', 'ONTT, Monastir'), date: t('04/2021 – 06/2021', '04/2021 – 06/2021'), project: 'ontt' },
]

export const education = {
  title: t('Formation', 'Education'),
  items: [
    { date: '2020 – 2023', h: t("Brevet de technicien supérieur en contrôle qualité dans l'industrie alimentaire", 'Advanced technician diploma (BTS) in quality control for the food industry'), p: t('CSFIAA, Cité El Khadhra, Ariana, Tunisie', 'CSFIAA, Cité El Khadhra, Ariana, Tunisia') },
    { date: '2019 – 2020', h: t("Première année de licence fondamentale en anglais", "First year of a bachelor's degree in English"), p: t('Faculté des Lettres, des Arts et des Humanités, Manouba, Tunisie', 'Faculty of Letters, Arts and Humanities, Manouba, Tunisia') },
    { date: '2017 – 2018', h: t('Baccalauréat scientifique', 'Baccalaureate in science'), p: t('Lycée Mourouj 4, Ben Arous, Tunisie', 'Lycée Mourouj 4, Ben Arous, Tunisia') },
  ],
  certTitle: t('Certifications', 'Certifications'),
  certs: [
    { h: 'ISO 9001:2015', p: t('Management de la qualité', 'Quality management') },
    { h: 'ISO 22000', p: t('Management de la sécurité des denrées alimentaires', 'Food safety management') },
    { h: 'FSSC 22000 v5.1', p: t("Système de certification de la sécurité des aliments basé sur la norme ISO 22000", 'Food safety certification scheme based on ISO 22000') },
  ],
  langTitle: t('Langues', 'Languages'),
  langs: [
    { h: t('Arabe', 'Arabic'), p: t('Langue natale', 'Native') },
    { h: t('Français', 'French'), p: t('Courant', 'Fluent') },
    { h: t('Anglais', 'English'), p: t('Courant', 'Fluent') },
  ],
}

export const contact = {
  title: t('Contact', 'Contact'),
  body: t('Écrivez-moi par e-\u2060mail. Je suis basée à Tunis, en Tunisie.', 'Write to me by email. I am based in Tunis, Tunisia.'),
}
