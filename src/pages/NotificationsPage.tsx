import BackButton from '../components/BackButton';
import type { Client } from '../data/clients';

interface NotificationsPageProps {
  clients: Client[];
  onBack: () => void;
  onClientTap: (clientId: string) => void;
}

type NotifType = 'alerte_urgente' | 'demande_pieces' | 'rappel_pieces' | 'confirmation_declaration';

interface Notification {
  id: string;
  type: NotifType;
  clientId: string;
  clientName: string;
  message: string;
  dateLabel: string;
  time: string;
  groupLabel: string;
}

function generateNotificationsFromClients(clients: Client[]): Notification[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const notifications: Notification[] = [];

  clients.forEach((client) => {
    if (client.declarationConfirmed) return;
    if (client.piecesReceived === client.piecesTotal) return;

    const deadline = new Date(client.deadline);
    deadline.setHours(0, 0, 0, 0);

    const diff = Math.floor((deadline.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (diff < 0 || diff > 3) return;

    let daysText = '';
    if (diff === 0) daysText = "aujourd'hui";
    else if (diff === 1) daysText = 'demain';
    else daysText = `dans ${diff} jours`;

    const message = `${client.declarationLabel} ${daysText} — pièces toujours manquantes`;

    notifications.push({
      id: `n-${client.id}-${client.deadline}`,
      type: 'alerte_urgente',
      clientId: client.id,
      clientName: client.name,
      message,
      dateLabel: "Aujourd'hui",
      time: '09:15',
      groupLabel: "Aujourd'hui",
    });
  });

  return notifications;
}

const TYPE_META: Record<NotifType, { icon: string; label: string; borderColor: string; badge: string; badgeColor: string }> = {
  alerte_urgente: { icon: '🔴 🔔', label: 'Alerte urgente J-3', borderColor: '#DC2626', badge: '⚡ URGENT', badgeColor: '#DC2626' },
  demande_pieces: { icon: '🟢 📱', label: 'Demande de pièces envoyée', borderColor: '#D97706', badge: '✅ Envoyée', badgeColor: '#16A34A' },
  rappel_pieces: { icon: '🟢 📱', label: 'Rappel pièces manquantes', borderColor: '#D97706', badge: '✅ Envoyée', badgeColor: '#16A34A' },
  confirmation_declaration: { icon: '🟢 ✅', label: 'Confirmation déclaration envoyée', borderColor: '#16A34A', badge: '✅ Envoyée', badgeColor: '#16A34A' },
};

export default function NotificationsPage({ clients, onBack, onClientTap }: NotificationsPageProps) {
  const notifications = generateNotificationsFromClients(clients);

  const groups: { label: string; items: Notification[] }[] = [];
  for (const n of notifications) {
    const existing = groups.find((g) => g.label === n.groupLabel);
    if (existing) {
      existing.items.push(n);
    } else {
      groups.push({ label: n.groupLabel, items: [n] });
    }
  }

  return (
    <div className="px-4 pt-4 pb-6">
      <BackButton onBack={onBack} />

      <h2 className="text-[20px] font-bold" style={{ color: '#1e3a5f' }}>
        Notifications
      </h2>
      <p className="text-[13px] text-gray-400 mt-0.5">
        Alertes envoyées par Waqti
      </p>
      <div
        className="mt-3 px-3.5 py-2.5 rounded-xl flex items-start gap-2"
        style={{ backgroundColor: '#EFF6FF', border: '1px solid #BFDBFE' }}
      >
        <p className="text-[12px] leading-snug" style={{ color: '#1e40af' }}>
          Notifications WhatsApp envoyées automatiquement au comptable
        </p>
      </div>

      {/* Active Filter Badge */}
      <div className="mt-4">
        <span
          className="inline-block px-4 py-2 rounded-full text-[13px] font-bold text-white"
          style={{ backgroundColor: '#1e3a5f' }}
        >
          ⚡ Urgentes J-3
        </span>
      </div>

      {/* Notification List */}
      <div className="mt-4 space-y-4">
        {groups.map((group) => (
          <div key={group.label}>
            <p className="text-[13px] font-semibold text-gray-500 mb-2">
              {group.label}
            </p>
            <div className="space-y-2">
              {group.items.map((notif) => {
                const meta = TYPE_META[notif.type];
                return (
                  <button
                    key={notif.id}
                    onClick={() => onClientTap(notif.clientId)}
                    className="w-full bg-white rounded-[10px] px-3.5 py-3 text-left"
                    style={{
                      borderLeft: `4px solid ${meta.borderColor}`,
                      boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
                    }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[14px] font-bold" style={{ color: '#1e3a5f' }}>
                        {meta.icon} {meta.label}
                      </p>
                      <span className="text-[11px] text-gray-400 flex-shrink-0">
                        {notif.time}
                      </span>
                    </div>
                    <p className="text-[13px] font-bold mt-1" style={{ color: '#1e3a5f' }}>
                      {notif.clientName}
                    </p>
                    <p className="text-[12px] text-gray-500 mt-0.5 leading-snug">
                      {notif.message}
                    </p>
                    <div className="flex justify-end mt-1.5">
                      <span
                        className="text-[11px] font-bold"
                        style={{ color: meta.badgeColor }}
                      >
                        {meta.badge}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
