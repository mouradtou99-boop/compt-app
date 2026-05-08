export type RegimeType = 'TVA' | 'IRG' | 'IFU' | 'IBS' | 'Multiple';

export interface DeclarationType {
  id: string;
  name: string;
  regime: RegimeType;
  form: string;
  deadlineRule: string;
  pieces: string[];
}

export const DECLARATION_TYPES: DeclarationType[] = [
  {
    id: 'tva-mensuelle',
    name: 'TVA Mensuelle',
    regime: 'TVA',
    form: 'G50',
    deadlineRule: '20 du mois suivant',
    pieces: [
      'Relevé CA mensuel',
      'Factures de vente',
      "Factures d'achat",
      'Relevé bancaire',
      'État TVA (collectée/déductible)',
    ],
  },
  {
    id: 'irg-annuel',
    name: 'IRG/BIC Annuel',
    regime: 'IRG',
    form: 'G11',
    deadlineRule: '30 avril N+1',
    pieces: [
      'Bilan comptable annuel',
      'Compte de résultat',
      'Liasse fiscale',
      'Livre journal légalisé',
      'Relevé bancaire annuel',
      'Inventaire stocks',
    ],
  },
  {
    id: 'ifu-annuel',
    name: 'IFU Annuel',
    regime: 'IFU',
    form: '',
    deadlineRule: '30 juin',
    pieces: [
      'Registre des recettes',
      'Relevé bancaire',
      'Factures principales',
      'Attestation RC à jour',
    ],
  },
  {
    id: 'ibs-annuel',
    name: 'IBS Annuel',
    regime: 'IBS',
    form: '',
    deadlineRule: '30 avril N+1',
    pieces: [
      'Bilan comptable',
      'Liasse fiscale',
      'Compte de résultat',
      'Déclaration statistique',
      'Relevé bancaire annuel',
    ],
  },
];

export function getPiecesForRegime(regime: RegimeType): string[] {
  const dt = DECLARATION_TYPES.find((d) => d.regime === regime);
  return dt ? dt.pieces : [];
}

export function getDeclarationTypeForRegime(regime: RegimeType): DeclarationType | undefined {
  return DECLARATION_TYPES.find((d) => d.regime === regime);
}

export interface ArchivedDossier {
  id: string;
  clientId: string;
  clientName: string;
  regime: RegimeType;
  declarationLabel: string;
  declarationForm: string;
  declarationDate: string;
  deadline: string;
  wilaya: string;
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  whatsapp: string;
  regime: RegimeType;
  nif: string;
  nis: string;
  wilaya: string;
  declarationLabel: string;
  declarationForm: string;
  piecesReceived: number;
  piecesTotal: number;
  pieces: boolean[];
  deadline: string;
  declarationConfirmed: boolean;
  declarationDate: string | null;
  frequency: 'mensuelle' | 'trimestrielle' | 'annuelle';
}

export interface WhatsAppMessage {
  icon: string;
  type: string;
  preview: string;
  date: string;
  trigger?: string;
}

export const clients: Client[] = [
  {
    // URGENT: TVA deadline in 2 days, 0/5 pieces received — import/export trading company
    id: '1',
    name: 'SARL Maghreb Import & Trading',
    phone: '0561 482 317',
    whatsapp: '0561 482 317',
    regime: 'TVA',
    nif: '160021304500189',
    nis: '16002130450018',
    wilaya: 'Alger',
    declarationLabel: 'TVA Avril 2026',
    declarationForm: 'G50',
    piecesReceived: 0,
    piecesTotal: 5,
    pieces: [false, false, false, false, false],
    deadline: '2026-05-07',
    declarationConfirmed: false,
    declarationDate: null,
    frequency: 'mensuelle',
  },
  {
    // URGENT: TVA deadline in 4 days, 1/5 pieces — construction materials supplier
    id: '2',
    name: 'EURL Bâtimatériaux Kessal',
    phone: '0770 631 248',
    whatsapp: '0770 631 248',
    regime: 'TVA',
    nif: '090031205700243',
    nis: '',
    wilaya: 'Blida',
    declarationLabel: 'TVA Avril 2026',
    declarationForm: 'G50',
    piecesReceived: 1,
    piecesTotal: 5,
    pieces: [true, false, false, false, false],
    deadline: '2026-05-09',
    declarationConfirmed: false,
    declarationDate: null,
    frequency: 'mensuelle',
  },
  {
    // EN_ATTENTE: IRG/BIC deadline 30 April passed, now May 30 extended — textile manufacturing
    id: '3',
    name: 'SNC Tissage & Confection Tlemcen',
    phone: '0698 174 523',
    whatsapp: '0698 174 523',
    regime: 'IRG',
    nif: '130071806200317',
    nis: '13007180620031',
    wilaya: 'Tlemcen',
    declarationLabel: 'IRG/BIC Exercice 2025',
    declarationForm: 'G11',
    piecesReceived: 2,
    piecesTotal: 6,
    pieces: [true, true, false, false, false, false],
    deadline: '2026-05-30',
    declarationConfirmed: false,
    declarationDate: null,
    frequency: 'annuelle',
  },
  {
    // EN_ATTENTE: TVA deadline mid-May, 2/5 pieces — pharmaceutical distribution
    id: '4',
    name: 'SARL Pharma Dist Oran',
    phone: '0771 359 812',
    whatsapp: '0771 359 812',
    regime: 'TVA',
    nif: '310051407300156',
    nis: '',
    wilaya: 'Oran',
    declarationLabel: 'TVA Avril 2026',
    declarationForm: 'G50',
    piecesReceived: 2,
    piecesTotal: 5,
    pieces: [true, true, false, false, false],
    deadline: '2026-05-20',
    declarationConfirmed: false,
    declarationDate: null,
    frequency: 'mensuelle',
  },
  {
    // EN_ATTENTE: IBS annual deadline April 30 — large agri-food company
    id: '5',
    name: 'SPA Agroalimentaire Chelghoum',
    phone: '0662 715 439',
    whatsapp: '0662 715 439',
    regime: 'IBS',
    nif: '250041109500274',
    nis: '25004110950027',
    wilaya: 'Mila',
    declarationLabel: 'IBS Exercice 2025',
    declarationForm: '',
    piecesReceived: 3,
    piecesTotal: 5,
    pieces: [true, true, true, false, false],
    deadline: '2026-05-30',
    declarationConfirmed: false,
    declarationDate: null,
    frequency: 'annuelle',
  },
  {
    // COMPLET_A_DECLARER: all 5 pieces received — electronics retail
    id: '6',
    name: 'SARL Electrotech Setif',
    phone: '0550 826 194',
    whatsapp: '0550 826 194',
    regime: 'TVA',
    nif: '190061512400388',
    nis: '',
    wilaya: 'Setif',
    declarationLabel: 'TVA Avril 2026',
    declarationForm: 'G50',
    piecesReceived: 5,
    piecesTotal: 5,
    pieces: [true, true, true, true, true],
    deadline: '2026-05-20',
    declarationConfirmed: false,
    declarationDate: null,
    frequency: 'mensuelle',
  },
  {
    // COMPLET_A_DECLARER: IRG all pieces in, ready to file — civil engineering firm
    id: '7',
    name: 'EURL Bureau d\'Etudes Ziani',
    phone: '0660 493 728',
    whatsapp: '0660 493 728',
    regime: 'IRG',
    nif: '160021804100521',
    nis: '',
    wilaya: 'Alger',
    declarationLabel: 'IRG/BIC Exercice 2025',
    declarationForm: 'G11',
    piecesReceived: 6,
    piecesTotal: 6,
    pieces: [true, true, true, true, true, true],
    deadline: '2026-05-30',
    declarationConfirmed: false,
    declarationDate: null,
    frequency: 'annuelle',
  },
  {
    // COMPLET_A_DECLARER: IFU all received — artisan bakery
    id: '8',
    name: 'EI Boulangerie Artisanale Khelifa',
    phone: '0795 234 671',
    whatsapp: '0795 234 671',
    regime: 'IFU',
    nif: '090031003600142',
    nis: '',
    wilaya: 'Blida',
    declarationLabel: 'IFU Exercice 2025',
    declarationForm: '',
    piecesReceived: 4,
    piecesTotal: 4,
    pieces: [true, true, true, true],
    deadline: '2026-06-30',
    declarationConfirmed: false,
    declarationDate: null,
    frequency: 'annuelle',
  },
  {
    // DECLARE_CE_MOIS_CI: TVA confirmed this month — freight logistics
    id: '9',
    name: 'SARL Trans-Logistique Hadjadj',
    phone: '0661 987 345',
    whatsapp: '0661 987 345',
    regime: 'TVA',
    nif: '160021605800467',
    nis: '16002160580046',
    wilaya: 'Alger',
    declarationLabel: 'TVA Mars 2026',
    declarationForm: 'G50',
    piecesReceived: 5,
    piecesTotal: 5,
    pieces: [true, true, true, true, true],
    deadline: '2026-04-20',
    declarationConfirmed: true,
    declarationDate: '2026-05-02',
    frequency: 'mensuelle',
  },
  {
    // DECLARE_CE_MOIS_CI: IBS confirmed — real estate developer
    id: '10',
    name: 'SPA Promotion Immobilière Benmerabet',
    phone: '0770 541 863',
    whatsapp: '0770 541 863',
    regime: 'IBS',
    nif: '160021903900589',
    nis: '16002190390058',
    wilaya: 'Alger',
    declarationLabel: 'IBS Exercice 2024',
    declarationForm: '',
    piecesReceived: 5,
    piecesTotal: 5,
    pieces: [true, true, true, true, true],
    deadline: '2026-04-30',
    declarationConfirmed: true,
    declarationDate: '2026-05-01',
    frequency: 'annuelle',
  },
  {
    // DECLARE_CE_MOIS_CI: IFU confirmed — independent taxi driver
    id: '11',
    name: 'EI Transport Particulier Bensalem',
    phone: '0550 312 789',
    whatsapp: '0550 312 789',
    regime: 'IFU',
    nif: '160022102100213',
    nis: '',
    wilaya: 'Tizi Ouzou',
    declarationLabel: 'IFU Exercice 2024',
    declarationForm: '',
    piecesReceived: 4,
    piecesTotal: 4,
    pieces: [true, true, true, true],
    deadline: '2026-04-30',
    declarationConfirmed: true,
    declarationDate: '2026-04-28',
    frequency: 'annuelle',
  },
  {
    // EXPIRE: TVA deadline passed — hardware store
    id: '13',
    name: 'EURL Quincaillerie Benali',
    phone: '0551 234 987',
    whatsapp: '0551 234 987',
    regime: 'TVA',
    nif: '160021501100742',
    nis: '',
    wilaya: 'Annaba',
    declarationLabel: 'TVA Mars 2026',
    declarationForm: 'G50',
    piecesReceived: 2,
    piecesTotal: 5,
    pieces: [true, true, false, false, false],
    deadline: '2026-04-20',
    declarationConfirmed: false,
    declarationDate: null,
    frequency: 'mensuelle',
  },
  {
    // EXPIRE: IRG deadline passed — dental clinic
    id: '14',
    name: 'SARL Cabinet Dentaire Khouja',
    phone: '0660 871 345',
    whatsapp: '0660 871 345',
    regime: 'IRG',
    nif: '160021602300856',
    nis: '',
    wilaya: 'Constantine',
    declarationLabel: 'IRG/BIC Exercice 2024',
    declarationForm: 'G11',
    piecesReceived: 1,
    piecesTotal: 6,
    pieces: [true, false, false, false, false, false],
    deadline: '2026-04-30',
    declarationConfirmed: false,
    declarationDate: null,
    frequency: 'annuelle',
  },
  {
    // EN_ATTENTE: TVA — catering and food services, deadline end of May
    id: '12',
    name: 'SARL Restauration & Traiteur Meziani',
    phone: '0698 456 123',
    whatsapp: '0698 456 123',
    regime: 'TVA',
    nif: '160021407200634',
    nis: '',
    wilaya: 'Constantine',
    declarationLabel: 'TVA Avril 2026',
    declarationForm: 'G50',
    piecesReceived: 1,
    piecesTotal: 5,
    pieces: [true, false, false, false, false],
    deadline: '2026-05-20',
    declarationConfirmed: false,
    declarationDate: null,
    frequency: 'mensuelle',
  },
];

export const WHATSAPP_HISTORY: Record<string, WhatsAppMessage[]> = {
  '1': [
    {
      icon: '🔔',
      type: 'Alerte urgente J-5',
      preview: 'URGENT — Dossier TVA Avril 2026 (SARL Maghreb Import & Trading) : échéance dans 2 jours. Aucune pièce reçue. Merci de transmettre immédiatement : Relevé CA, Factures vente/achat, Relevé bancaire, État TVA.',
      date: "Aujourd'hui 08:45",
      trigger: 'J-5',
    },
    {
      icon: '📱',
      type: 'Rappel pièces manquantes',
      preview: 'Rappel : votre dossier TVA Avril 2026 est toujours incomplet. Merci de nous transmettre les 5 pièces requises avant le 7 mai 2026.',
      date: '27 Avril 10:20',
      trigger: 'J-8',
    },
    {
      icon: '📱',
      type: 'Demande de pièces initiale',
      preview: 'Bonjour, pour établir votre déclaration TVA Avril 2026 (G50), merci de nous faire parvenir : Relevé CA mensuel, Factures de vente, Factures d\'achat, Relevé bancaire, État TVA collectée/déductible.',
      date: '22 Avril 09:00',
      trigger: 'J-15',
    },
  ],
  '2': [
    {
      icon: '🔔',
      type: 'Alerte urgente J-5',
      preview: 'URGENT — TVA Avril 2026 (EURL Bâtimatériaux Kessal) : échéance le 9 mai. Seul le Relevé CA a été reçu. Il manque encore : Factures de vente, Factures d\'achat, Relevé bancaire, État TVA.',
      date: "Aujourd'hui 09:10",
      trigger: 'J-5',
    },
    {
      icon: '📱',
      type: 'Rappel pièces manquantes',
      preview: 'Rappel : dossier TVA Avril 2026 incomplet. Pièces manquantes : Factures de vente, Factures d\'achat, Relevé bancaire BNA, État TVA. Merci de les transmettre rapidement.',
      date: '01 Mai 14:00',
      trigger: 'J-8',
    },
    {
      icon: '📱',
      type: 'Demande de pièces initiale',
      preview: 'Bonjour EURL Bâtimatériaux Kessal, pour votre déclaration TVA Avril 2026, merci de nous communiquer les documents comptables habituels avant le 9 mai 2026.',
      date: '24 Avril 09:30',
      trigger: 'J-15',
    },
  ],
  '3': [
    {
      icon: '📱',
      type: 'Rappel pièces manquantes',
      preview: 'Rappel : dossier IRG/BIC 2025 (SNC Tissage & Confection Tlemcen). Pièces reçues : Bilan comptable, Compte de résultat. Manquantes : Liasse fiscale, Livre journal légalisé, Relevé bancaire annuel, Inventaire stocks.',
      date: '27 Avril 11:00',
      trigger: 'J-8',
    },
    {
      icon: '📱',
      type: 'Demande de pièces initiale',
      preview: 'Bonjour, pour votre déclaration IRG/BIC exercice 2025 (formulaire G11), merci de nous transmettre votre bilan, compte de résultat, liasse fiscale et autres documents comptables.',
      date: '15 Avril 09:00',
      trigger: 'J-15',
    },
  ],
  '4': [
    {
      icon: '📱',
      type: 'Rappel pièces manquantes',
      preview: 'Rappel TVA Avril 2026 — SARL Pharma Dist Oran : reçus Relevé CA + Factures vente. Manquants : Factures d\'achat, Relevé bancaire CPA, État TVA déductible sur achats pharmaceutiques.',
      date: '02 Mai 08:30',
      trigger: 'J-8',
    },
    {
      icon: '📱',
      type: 'Demande de pièces initiale',
      preview: 'Bonjour SARL Pharma Dist Oran, pour votre G50 Avril 2026, merci de nous faire parvenir les pièces habituelles. Attention au taux réduit TVA sur médicaments à justifier.',
      date: '25 Avril 10:15',
      trigger: 'J-15',
    },
  ],
  '5': [
    {
      icon: '📱',
      type: 'Rappel pièces manquantes',
      preview: 'Rappel : dossier IBS 2025 (SPA Agroalimentaire Chelghoum). Pièces reçues : Bilan, Liasse fiscale, Compte de résultat. Manquantes : Déclaration statistique G50 annuelle, Relevé bancaire consolidé.',
      date: '28 Avril 15:00',
      trigger: 'J-8',
    },
    {
      icon: '📱',
      type: 'Demande de pièces initiale',
      preview: 'Bonjour SPA Agroalimentaire Chelghoum, pour votre déclaration IBS exercice 2025, merci de nous transmettre votre liasse fiscale complète et les états financiers certifiés.',
      date: '15 Avril 09:30',
      trigger: 'J-15',
    },
  ],
  '6': [
    {
      icon: '📱',
      type: 'Confirmation pièces complètes',
      preview: 'Bonjour SARL Electrotech Setif, nous avons bien reçu l\'ensemble des pièces pour votre TVA Avril 2026. Votre dossier est complet. La déclaration G50 sera déposée avant le 20 mai 2026.',
      date: '01 Mai 16:30',
    },
    {
      icon: '📱',
      type: 'Rappel pièces manquantes',
      preview: 'Rappel TVA Avril 2026 — SARL Electrotech Setif : merci de transmettre les pièces manquantes rapidement pour respecter l\'échéance du 20 mai.',
      date: '27 Avril 09:00',
      trigger: 'J-8',
    },
    {
      icon: '📱',
      type: 'Demande de pièces initiale',
      preview: 'Bonjour SARL Electrotech Setif, pour établir votre G50 Avril 2026, merci de nous communiquer votre CA mensuel, factures et relevé bancaire BEA.',
      date: '20 Avril 10:00',
      trigger: 'J-15',
    },
  ],
  '7': [
    {
      icon: '📱',
      type: 'Confirmation pièces complètes',
      preview: 'Bonjour EURL Bureau d\'Etudes Ziani, dossier IRG/BIC 2025 complet. Toutes les pièces ont été reçues (bilan, compte de résultat, liasse fiscale, livre journal, relevé bancaire, inventaire). Déclaration G11 en cours de préparation.',
      date: '29 Avril 11:45',
    },
    {
      icon: '📱',
      type: 'Rappel pièces manquantes',
      preview: 'Rappel : dossier IRG/BIC 2025 — merci de faire parvenir l\'inventaire des immobilisations et le relevé bancaire BNA complet.',
      date: '22 Avril 14:00',
      trigger: 'J-8',
    },
  ],
  '8': [
    {
      icon: '📱',
      type: 'Confirmation pièces complètes',
      preview: 'Bonjour EI Boulangerie Artisanale Khelifa, dossier IFU 2025 complet. Nous avons reçu : registre des recettes, relevé bancaire, factures fournisseurs, attestation RC. La déclaration sera déposée avant fin juin 2026.',
      date: '03 Mai 10:00',
    },
  ],
  '9': [
    {
      icon: '✅',
      type: 'Confirmation déclaration effectuée',
      preview: 'Déclaration TVA Mars 2026 (G50) de SARL Trans-Logistique Hadjadj confirmée et déposée. Reçu de dépôt disponible. Montant TVA nette : 187 400 DA. Prochain dossier : TVA Avril 2026 (échéance 20 mai).',
      date: '02 Mai 14:30',
    },
    {
      icon: '📱',
      type: 'Confirmation pièces complètes',
      preview: 'Dossier TVA Mars 2026 complet. Toutes les pièces ont été reçues. Déclaration en cours de préparation.',
      date: '10 Avril 09:15',
    },
  ],
  '10': [
    {
      icon: '✅',
      type: 'Confirmation déclaration effectuée',
      preview: 'Déclaration IBS exercice 2024 (SPA Promotion Immobilière Benmerabet) déposée et confirmée. IBS dû : 1 243 500 DA. Acomptes provisionnels 2026 à programmer (25 mars, 25 juin, 25 novembre).',
      date: '01 Mai 16:00',
    },
    {
      icon: '📱',
      type: 'Confirmation pièces complètes',
      preview: 'Dossier IBS 2024 complet. Liasse fiscale, bilan, comptes de résultat et déclaration statistique bien reçus.',
      date: '20 Avril 11:00',
    },
  ],
  '11': [
    {
      icon: '✅',
      type: 'Confirmation déclaration effectuée',
      preview: 'Déclaration IFU 2024 (EI Transport Particulier Bensalem) déposée le 28 avril 2026. Impôt forfaitaire unique liquidé. Attestation de dépôt transmise.',
      date: '28 Avril 15:45',
    },
    {
      icon: '📱',
      type: 'Demande de pièces initiale',
      preview: 'Bonjour, pour votre IFU 2024, merci de nous transmettre votre registre des recettes annuel, relevé bancaire, factures carburant/entretien et attestation RC valide.',
      date: '10 Avril 10:30',
      trigger: 'J-15',
    },
  ],
  '12': [
    {
      icon: '📱',
      type: 'Rappel pièces manquantes',
      preview: 'Rappel TVA Avril 2026 — SARL Restauration & Traiteur Meziani : seul le Relevé CA a été reçu. Manquants : Factures de vente (bons de commande traiteur), Factures d\'achat matières premières, Relevé bancaire BADR, État TVA.',
      date: '02 Mai 09:30',
      trigger: 'J-8',
    },
    {
      icon: '📱',
      type: 'Demande de pièces initiale',
      preview: 'Bonjour SARL Restauration & Traiteur Meziani, pour votre G50 Avril 2026, merci de nous transmettre les pièces habituelles. N\'oubliez pas les factures de livraison traiteur.',
      date: '25 Avril 10:00',
      trigger: 'J-15',
    },
  ],
};

export const WILAYAS = [
  'Adrar', 'Chlef', 'Laghouat', 'Oum El Bouaghi', 'Batna', 'Béjaïa',
  'Biskra', 'Béchar', 'Blida', 'Bouira', 'Tamanrasset', 'Tébessa',
  'Tlemcen', 'Tiaret', 'Tizi Ouzou', 'Alger', 'Djelfa', 'Jijel',
  'Setif', 'Saïda', 'Skikda', 'Sidi Bel Abbès', 'Annaba', 'Guelma',
  'Constantine', 'Médéa', 'Mostaganem', 'Msila', 'Mascara', 'Ouargla',
  'Oran', 'El Bayadh', 'Illizi', 'Bordj Bou Arréridj', 'Boumerdès',
  'El Tarf', 'Tindouf', 'Tissemsilt', 'El Oued', 'Khenchela',
  'Souk Ahras', 'Tipaza', 'Mila', 'Aïn Defla', 'Naâma',
  'Aïn Témouchent', 'Ghardaïa', 'Relizane', 'Autre',
];

export const INITIAL_ARCHIVES: ArchivedDossier[] = [
  {
    id: 'arch-1',
    clientId: '9',
    clientName: 'SARL Trans-Logistique Hadjadj',
    regime: 'TVA',
    declarationLabel: 'TVA Février 2026',
    declarationForm: 'G50',
    declarationDate: '2026-03-18',
    deadline: '2026-03-20',
    wilaya: 'Alger',
  },
  {
    id: 'arch-2',
    clientId: '10',
    clientName: 'SPA Promotion Immobilière Benmerabet',
    regime: 'IBS',
    declarationLabel: 'IBS Exercice 2023',
    declarationForm: '',
    declarationDate: '2026-03-25',
    deadline: '2026-03-31',
    wilaya: 'Alger',
  },
  {
    id: 'arch-3',
    clientId: '6',
    clientName: 'SARL Electrotech Setif',
    regime: 'TVA',
    declarationLabel: 'TVA Janvier 2026',
    declarationForm: 'G50',
    declarationDate: '2026-02-18',
    deadline: '2026-02-20',
    wilaya: 'Setif',
  },
  {
    id: 'arch-4',
    clientId: '9',
    clientName: 'SARL Trans-Logistique Hadjadj',
    regime: 'TVA',
    declarationLabel: 'TVA Janvier 2026',
    declarationForm: 'G50',
    declarationDate: '2026-02-19',
    deadline: '2026-02-20',
    wilaya: 'Alger',
  },
  {
    id: 'arch-5',
    clientId: '4',
    clientName: 'SARL Pharma Dist Oran',
    regime: 'TVA',
    declarationLabel: 'TVA Février 2026',
    declarationForm: 'G50',
    declarationDate: '2026-03-19',
    deadline: '2026-03-20',
    wilaya: 'Oran',
  },
  {
    id: 'arch-6',
    clientId: '11',
    clientName: 'EI Transport Particulier Bensalem',
    regime: 'IFU',
    declarationLabel: 'IFU Exercice 2023',
    declarationForm: '',
    declarationDate: '2026-03-28',
    deadline: '2026-03-31',
    wilaya: 'Tizi Ouzou',
  },
];
