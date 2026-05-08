import BackButton from '../components/BackButton';

interface WhatsAppMessagesPageProps {
  onBack: () => void;
}

interface WhatsAppGroup {
  clientName: string;
  statusLabel: string;
  borderColor: string;
  bgColor: string;
  messages: {
    icon: string;
    type: string;
    text: string;
    date: string;
  }[];
}

const GROUPS: WhatsAppGroup[] = [
  {
    clientName: 'SARL Maghreb Import & Trading',
    statusLabel: 'URGENT — Échéance J-2 (7 mai 2026)',
    borderColor: '#DC2626',
    bgColor: '#FEF2F2',
    messages: [
      {
        icon: '🔔',
        type: 'Alerte urgente J-5',
        text: "URGENT — Dossier TVA Avril 2026 arrive à échéance le 7 mai. Aucune pièce reçue à ce jour. Merci de transmettre immédiatement : Relevé CA mensuel, Factures de vente, Factures d'achat, Relevé bancaire BNA, État TVA collectée/déductible.",
        date: "Aujourd'hui 08:45",
      },
    ],
  },
  {
    clientName: 'EURL Bâtimatériaux Kessal',
    statusLabel: 'URGENT — Échéance J-4 (9 mai 2026)',
    borderColor: '#DC2626',
    bgColor: '#FEF2F2',
    messages: [
      {
        icon: '🔔',
        type: 'Alerte urgente J-5',
        text: "URGENT — TVA Avril 2026 : échéance dans 4 jours. Seul le Relevé CA a été transmis. Pièces manquantes : Factures de vente (BL matériaux), Factures d'achat fournisseurs, Relevé bancaire CPA, État TVA collectée sur ventes.",
        date: "Aujourd'hui 09:10",
      },
    ],
  },
  {
    clientName: 'SARL Restauration & Traiteur Meziani',
    statusLabel: 'En attente de pièces — Échéance 20 mai',
    borderColor: '#D97706',
    bgColor: '#FFFBEB',
    messages: [
      {
        icon: '📱',
        type: 'Rappel pièces manquantes',
        text: "Rappel TVA Avril 2026 : seul le Relevé CA a été reçu. Merci de transmettre : Factures de vente (bons traiteur), Factures d'achat matières premières, Relevé bancaire BADR, État TVA. Échéance le 20 mai 2026.",
        date: '02 Mai 09:30',
      },
    ],
  },
  {
    clientName: 'SARL Electrotech Setif',
    statusLabel: 'Complet — Prêt à déclarer',
    borderColor: '#2563EB',
    bgColor: '#EFF6FF',
    messages: [
      {
        icon: '📱',
        type: 'Confirmation pièces complètes',
        text: "Bonjour SARL Electrotech Setif, nous avons bien reçu l'ensemble des pièces pour votre TVA Avril 2026. Dossier complet. La déclaration G50 sera déposée avant le 20 mai 2026.",
        date: '01 Mai 16:30',
      },
    ],
  },
  {
    clientName: 'SARL Trans-Logistique Hadjadj',
    statusLabel: 'Déclaré — TVA Mars 2026 confirmée',
    borderColor: '#16A34A',
    bgColor: '#F0FDF4',
    messages: [
      {
        icon: '✅',
        type: 'Confirmation déclaration effectuée',
        text: 'Déclaration TVA Mars 2026 (G50) déposée et confirmée. TVA nette : 187 400 DA. Reçu de dépôt disponible sur demande. Prochain dossier : TVA Avril 2026, échéance 20 mai 2026.',
        date: '02 Mai 14:30',
      },
    ],
  },
];

export default function WhatsAppMessagesPage({ onBack }: WhatsAppMessagesPageProps) {
  return (
    <div className="px-4 pt-4 pb-6">
      <BackButton onBack={onBack} />

      <h2 className="text-[20px] font-bold" style={{ color: '#1e3a5f' }}>
        📱 Messages WhatsApp
      </h2>
      <p className="text-[13px] text-gray-400 mt-0.5">
        Cette semaine — 29 Avril au 5 Mai 2026
      </p>

      {/* Counter Card */}
      <div
        className="bg-white rounded-[12px] px-4 py-3.5 mt-4"
        style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}
      >
        <p className="text-[15px] font-bold" style={{ color: '#1e3a5f' }}>
          📱 5 messages envoyés cette semaine
        </p>
        <p className="text-[12px] font-semibold mt-0.5" style={{ color: '#16A34A' }}>
          ✅ Tous envoyés avec succès — 2 alertes urgentes actives
        </p>
      </div>

      {/* Messages List */}
      <div className="mt-4 space-y-4">
        {GROUPS.map((group, gi) => (
          <div key={gi}>
            {/* Group Header */}
            <div
              className="px-3.5 py-2.5 rounded-t-[8px]"
              style={{
                borderLeft: `4px solid ${group.borderColor}`,
                backgroundColor: group.bgColor,
              }}
            >
              <p className="text-[14px] font-bold" style={{ color: '#1e3a5f' }}>
                {group.clientName}
              </p>
              <p className="text-[12px] font-semibold mt-0.5" style={{ color: group.borderColor }}>
                {group.statusLabel}
              </p>
            </div>

            {/* Messages */}
            {group.messages.map((msg, mi) => (
              <div
                key={mi}
                className="bg-white px-3.5 py-3 rounded-b-[10px]"
                style={{
                  borderLeft: `4px solid ${group.borderColor}`,
                  boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
                }}
              >
                <p className="text-[14px] font-bold" style={{ color: '#1e3a5f' }}>
                  {msg.icon} {msg.type}
                </p>
                <p className="text-[13px] text-gray-500 mt-1 leading-snug line-clamp-2">
                  {msg.text}
                </p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-[12px] text-gray-400">{msg.date}</span>
                  <span className="text-[12px] font-semibold" style={{ color: '#16A34A' }}>
                    ✅ Envoyé
                  </span>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
