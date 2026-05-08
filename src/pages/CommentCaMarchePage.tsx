import BackButton from '../components/BackButton';

interface CommentCaMarchePageProps {
  onBack: () => void;
}

const steps = [
  {
    number: 1,
    title: 'Ajouter client → Fiche → Checklist pièces',
    description: 'Renseignez les informations de chaque client : nom, régime fiscal, NIF, wilaya et numéro WhatsApp. La checklist de pièces se génère automatiquement.',
  },
  {
    number: 2,
    title: 'Waqti envoie WhatsApp automatiquement',
    description: '',
    note2: `📅 Calendrier des envois WhatsApp :
 • J-15 : Demande de pièces initiale
 • J-8  : Rappel pièces manquantes
 • J-5  : Message urgent`,
    remark: '🔔 Si à J-3 les pièces sont toujours manquantes, vous recevez automatiquement une notification d\'alerte.',
  },
  {
    number: 3,
    title: 'Client répond → cochez les pièces reçues',
    description: 'Au fur et à mesure que le client envoie les documents, cochez les pièces reçues dans la fiche client.',
  },
  {
    number: 4,
    title: 'Bouton "Confirmer" → passe en "Déclaré"',
    description: 'Quand toutes les pièces sont reçues, le bouton "Confirmer la déclaration" apparaît. Confirmez pour passer le dossier en "Déclaré".',
  },
];

export default function CommentCaMarchePage({ onBack }: CommentCaMarchePageProps) {
  return (
    <div className="px-4 pt-4 pb-6">
      <BackButton onBack={onBack} />
      <h2 className="text-[18px] font-bold mb-1" style={{ color: '#1e3a5f' }}>
        Comment ça marche ?
      </h2>
      <p className="text-[13px] text-gray-500 mb-5">
        Waqti simplifie la gestion de vos déclarations fiscales en 5 étapes.
      </p>

      <div className="space-y-4">
        {steps.map((step) => (
          <div
            key={step.number}
            className="bg-white rounded-xl p-4 flex gap-4 items-start"
            style={{ boxShadow: '0 2px 6px rgba(0,0,0,0.06)' }}
          >
            <div
              className="flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-white text-[15px] font-bold"
              style={{ backgroundColor: '#1e3a5f' }}
            >
              {step.number}
            </div>
            <div>
              <p className="text-[14px] font-semibold" style={{ color: '#1e3a5f' }}>
                {step.title}
              </p>
              <p className="text-[12px] text-gray-500 mt-1 leading-snug">
                {step.description}
              </p>
              {'note2' in step && step.note2 && (
                <div className="mt-2.5 bg-gray-50 rounded-lg px-3 py-2.5">
                  <p className="text-[12px] text-gray-700 whitespace-pre-line leading-snug">
                    {step.note2}
                  </p>
                </div>
              )}
              {'remark' in step && step.remark && (
                <p className="text-[11px] text-gray-500 mt-2 leading-snug italic">
                  {step.remark}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
