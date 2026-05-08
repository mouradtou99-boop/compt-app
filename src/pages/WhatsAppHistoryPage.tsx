import BackButton from '../components/BackButton';
import { clients, WHATSAPP_HISTORY } from '../data/clients';

interface WhatsAppHistoryPageProps {
  clientId: string;
  onBack: () => void;
}

export default function WhatsAppHistoryPage({ clientId, onBack }: WhatsAppHistoryPageProps) {
  const client = clients.find((c) => c.id === clientId);
  const messages = clientId ? WHATSAPP_HISTORY[clientId] || [] : [];

  if (!client) {
    return (
      <div className="px-4 pt-4">
        <BackButton onBack={onBack} />
        <p className="text-gray-400">Client introuvable</p>
      </div>
    );
  }

  return (
    <div className="px-4 pt-4 pb-6">
      <BackButton onBack={onBack} />
      <h2 className="text-[18px] font-bold mb-4" style={{ color: '#1e3a5f' }}>
        📱 Historique WhatsApp — {client.name}
      </h2>

      {messages.length === 0 ? (
        <p className="text-[13px] text-gray-400 text-center py-8">
          Aucun message envoyé
        </p>
      ) : (
        <div className="space-y-3">
          {messages.map((msg, i) => (
            <div
              key={i}
              className="bg-white rounded-xl p-3.5"
              style={{ boxShadow: '0 2px 6px rgba(0,0,0,0.08)' }}
            >
              <div className="flex items-start gap-3">
                <span className="text-[18px] flex-shrink-0">{msg.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-[14px] font-semibold" style={{ color: '#1e3a5f' }}>
                      {msg.type}
                    </p>
                    {msg.trigger && (
                      <span
                        className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                        style={{
                          backgroundColor: msg.trigger === 'J-5' ? '#FEE2E2' : msg.trigger === 'J-8' ? '#FEF3C7' : '#DBEAFE',
                          color: msg.trigger === 'J-5' ? '#DC2626' : msg.trigger === 'J-8' ? '#D97706' : '#2563EB',
                        }}
                      >
                        {msg.trigger}
                      </span>
                    )}
                  </div>
                  <p className="text-[12px] text-gray-500 mt-0.5 leading-snug truncate">
                    {msg.preview}
                  </p>
                  <div className="flex items-center justify-between mt-1.5">
                    <p className="text-[12px] text-gray-400">{msg.date}</p>
                    <span className="text-[12px] font-semibold" style={{ color: '#16A34A' }}>
                      ✅ Envoyé
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
