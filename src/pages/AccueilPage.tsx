import { useState } from 'react';
import { ChevronRight, CheckCircle, X, RefreshCw } from 'lucide-react';
import { getCategory, getCategoryCount, CATEGORY_META, getNextMonthTransferDate, isExpired, getExpiredCount } from '../data/categories';
import type { Category } from '../data/categories';
import type { Client } from '../data/clients';

const categoryOrder: Category[] = ['URGENT', 'EN_ATTENTE', 'COMPLET_A_DECLARER', 'DECLARE_CE_MOIS_CI'];

type ViewMode = 'liste' | 'kanban';

interface AccueilPageProps {
  clients: Client[];
  onCategoryTap: (category: Category) => void;
  onClientTap: (clientId: string) => void;
  onWhatsAppTap: () => void;
  onCommentTap: () => void;
  onMarkDeclared: (clientId: string) => void;
  onRelancer: (clientId: string) => void;
}

function ExpiredDossiersModal({
  clients,
  onClose,
  onClientTap,
  onMarkDeclared,
  onRelancer,
}: {
  clients: Client[];
  onClose: () => void;
  onClientTap: (clientId: string) => void;
  onMarkDeclared: (clientId: string) => void;
  onRelancer: (clientId: string) => void;
}) {
  const expired = clients.filter((c) => isExpired(c));

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center"
      style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-[390px] bg-white rounded-t-[20px] pb-8 animate-slide-up"
        style={{ maxHeight: '80vh', display: 'flex', flexDirection: 'column' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Handle bar */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 bg-gray-300 rounded-full" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3" style={{ borderBottom: '1px solid #F3F4F6' }}>
          <div>
            <p className="text-[17px] font-bold" style={{ color: '#B91C1C' }}>
              Dossiers expirés
            </p>
            <p className="text-[12px] text-gray-400 mt-0.5">
              {expired.length} dossier{expired.length !== 1 ? 's' : ''} — échéance dépassée
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100"
          >
            <X size={16} style={{ color: '#6B7280' }} />
          </button>
        </div>

        {/* List */}
        <div className="overflow-y-auto px-4 py-3 space-y-3 flex-1">
          {expired.length === 0 ? (
            <p className="text-[13px] text-gray-400 text-center py-8">
              Aucun dossier expiré
            </p>
          ) : (
            expired.map((client) => {
              const overdueDays = Math.abs(
                Math.ceil(
                  (new Date(client.deadline).getTime() - new Date().setHours(0, 0, 0, 0)) /
                    (1000 * 60 * 60 * 24)
                )
              );
              return (
                <div
                  key={client.id}
                  className="bg-white rounded-xl overflow-hidden"
                  style={{
                    border: '1.5px solid #FECACA',
                    borderLeft: '5px solid #B91C1C',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
                  }}
                >
                  <button
                    className="w-full px-3.5 pt-3 pb-2 text-left"
                    onClick={() => { onClientTap(client.id); onClose(); }}
                  >
                    <p className="text-[15px] font-bold" style={{ color: '#1e3a5f' }}>
                      {client.name}
                    </p>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <span className="text-[11px] font-medium bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                        {client.regime}
                      </span>
                      <span className="text-[11px] text-gray-500">{client.declarationLabel}</span>
                      <span className="text-[11px] font-semibold" style={{ color: '#B91C1C' }}>
                        +{overdueDays} jour{overdueDays !== 1 ? 's' : ''} de retard
                      </span>
                    </div>
                  </button>
                  <div className="flex gap-2 px-3.5 pb-3">
                    <button
                      onClick={() => onRelancer(client.id)}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-[12px] font-bold"
                      style={{ backgroundColor: '#FEF3C7', color: '#D97706', border: '1px solid #FDE68A' }}
                    >
                      <RefreshCw size={13} />
                      Relancer
                    </button>
                    <button
                      onClick={() => { onMarkDeclared(client.id); }}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-[12px] font-bold text-white"
                      style={{ backgroundColor: '#16A34A' }}
                    >
                      <CheckCircle size={13} />
                      Marquer déclaré
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export default function AccueilPage({ clients, onCategoryTap, onClientTap, onWhatsAppTap, onMarkDeclared, onRelancer }: AccueilPageProps) {
  const [view, setView] = useState<ViewMode>('liste');
  const [showExpired, setShowExpired] = useState(false);
  const transferDate = getNextMonthTransferDate();

  const grouped = categoryOrder.map((cat) => {
    const meta = CATEGORY_META[cat];
    const count = getCategoryCount(clients, cat);
    const matched = clients.filter((c) => getCategory(c) === cat);
    return { cat, meta, count, clients: matched };
  });

  const expiredCount = getExpiredCount(clients);
  const expiredMeta = CATEGORY_META['EXPIRE'];
  const expiredClients = clients.filter((c) => isExpired(c));

  return (
    <div className="pb-6">
      {/* Section 1: View Toggle */}
      <div className="flex justify-center gap-2 py-3">
        <button
          onClick={() => setView('kanban')}
          className="px-5 py-2 rounded-full text-[13px] font-bold transition-colors"
          style={{
            backgroundColor: view === 'kanban' ? '#1e3a5f' : '#FFFFFF',
            color: view === 'kanban' ? '#FFFFFF' : '#1e3a5f',
            border: view === 'kanban' ? '1.5px solid #1e3a5f' : '1.5px solid #1e3a5f',
          }}
        >
          ⊞ Tableau
        </button>
        <button
          onClick={() => setView('liste')}
          className="px-5 py-2 rounded-full text-[13px] font-bold transition-colors"
          style={{
            backgroundColor: view === 'liste' ? '#1e3a5f' : '#FFFFFF',
            color: view === 'liste' ? '#FFFFFF' : '#1e3a5f',
            border: view === 'liste' ? '1.5px solid #1e3a5f' : '1.5px solid #1e3a5f',
          }}
        >
          ☰ Liste
        </button>
      </div>

      {/* Section 2A: Liste View */}
      {view === 'liste' && (
        <div className="px-4 space-y-3.5">
          {grouped.map(({ cat, meta, count }) => (
            <button
              key={cat}
              onClick={() => onCategoryTap(cat)}
              className="w-full bg-white rounded-[14px] p-[18px] text-left min-h-[85px]"
              style={{
                border: `1.5px solid ${meta.color}`,
                borderLeft: `6px solid ${meta.color}`,
                boxShadow: '0 4px 12px rgba(0,0,0,0.10)',
              }}
            >
              <div className="flex items-center gap-3">
                <span className="text-[30px] leading-none flex-shrink-0">
                  {cat === 'COMPLET_A_DECLARER' ? (
                    <CheckCircle size={30} style={{ color: meta.color }} />
                  ) : (
                    meta.emoji
                  )}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-[15px] font-bold leading-tight" style={{ color: meta.color }}>
                    {meta.buttonTitle}
                  </p>
                  <p className="text-[12px] text-gray-500 mt-0.5 leading-snug">
                    {meta.buttonSubtitle}
                  </p>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <span className="text-[36px] font-bold leading-none" style={{ color: meta.color }}>
                    {count}
                  </span>
                  {cat === 'DECLARE_CE_MOIS_CI' && (
                    <span className="text-[10px] text-gray-400 block -mt-4">
                      Transfert auto le {transferDate}
                    </span>
                  )}
                  <ChevronRight size={14} className="text-gray-400 ml-1" />
                </div>
              </div>
            </button>
          ))}

          {/* 5th block: Dossiers expirés */}
          <button
            onClick={() => setShowExpired(true)}
            className="w-full bg-white rounded-[14px] p-[18px] text-left min-h-[85px]"
            style={{
              border: `1.5px solid ${expiredMeta.color}`,
              borderLeft: `6px solid ${expiredMeta.color}`,
              boxShadow: '0 4px 12px rgba(0,0,0,0.10)',
            }}
          >
            <div className="flex items-center gap-3">
              <span className="text-[30px] leading-none flex-shrink-0">{expiredMeta.emoji}</span>
              <div className="flex-1 min-w-0">
                <p className="text-[15px] font-bold leading-tight" style={{ color: expiredMeta.color }}>
                  {expiredMeta.buttonTitle}
                </p>
                <p className="text-[12px] text-gray-500 mt-0.5 leading-snug">
                  {expiredMeta.buttonSubtitle}
                </p>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                <span className="text-[36px] font-bold leading-none" style={{ color: expiredMeta.color }}>
                  {expiredCount}
                </span>
                <ChevronRight size={14} className="text-gray-400 ml-1" />
              </div>
            </div>
          </button>
        </div>
      )}

      {/* Section 2B: Kanban View */}
      {view === 'kanban' && (
        <div className="px-4 overflow-x-auto">
          <div className="flex gap-2.5 pb-2" style={{ minWidth: `${5 * 170}px` }}>
            {grouped.map(({ cat, meta, count, clients: matched }) => (
              <div
                key={cat}
                className="flex-shrink-0 rounded-xl overflow-hidden"
                style={{ width: 160, backgroundColor: '#F5F5F5' }}
              >
                <div
                  className="px-2 py-2.5"
                  style={{ backgroundColor: meta.color }}
                >
                  <p className="text-white text-[13px] font-bold flex items-center gap-1">
                    {cat === 'COMPLET_A_DECLARER' ? (
                      <CheckCircle size={14} />
                    ) : (
                      meta.emoji
                    )} {meta.label} ({count})
                  </p>
                </div>
                <div className="p-2 space-y-2">
                  {matched.map((client) => (
                    <button
                      key={client.id}
                      onClick={() => onClientTap(client.id)}
                      className="w-full bg-white rounded-lg p-2.5 text-left"
                      style={{
                        borderLeft: `4px solid ${meta.color}`,
                        boxShadow: '0 2px 6px rgba(0,0,0,0.08)',
                      }}
                    >
                      <p className="text-[13px] font-bold" style={{ color: '#1e3a5f' }}>
                        {client.name}
                      </p>
                      <p className="text-[11px] text-gray-500 mt-0.5">
                        {client.regime}
                      </p>
                      <p className="text-[11px] text-gray-400 mt-0.5">
                        Éch: {new Date(client.deadline).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                      </p>
                    </button>
                  ))}
                  {matched.length === 0 && (
                    <div className="text-center py-3">
                      <span className="text-[20px] text-gray-300 block">{meta.emoji}</span>
                      <p className="text-[10px] text-gray-400 mt-1">Aucun dossier</p>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* 5th kanban column: Expirés */}
            <div
              className="flex-shrink-0 rounded-xl overflow-hidden"
              style={{ width: 160, backgroundColor: '#F5F5F5' }}
            >
              <div className="px-2 py-2.5" style={{ backgroundColor: expiredMeta.color }}>
                <p className="text-white text-[13px] font-bold flex items-center gap-1">
                  {expiredMeta.emoji} {expiredMeta.label} ({expiredCount})
                </p>
              </div>
              <div className="p-2 space-y-2">
                {expiredClients.map((client) => (
                  <button
                    key={client.id}
                    onClick={() => onClientTap(client.id)}
                    className="w-full bg-white rounded-lg p-2.5 text-left"
                    style={{
                      borderLeft: `4px solid ${expiredMeta.color}`,
                      boxShadow: '0 2px 6px rgba(0,0,0,0.08)',
                    }}
                  >
                    <p className="text-[13px] font-bold" style={{ color: '#1e3a5f' }}>
                      {client.name}
                    </p>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      {client.regime}
                    </p>
                    <p className="text-[11px] font-semibold mt-0.5" style={{ color: expiredMeta.color }}>
                      Expiré
                    </p>
                  </button>
                ))}
                {expiredClients.length === 0 && (
                  <div className="text-center py-3">
                    <span className="text-[20px] text-gray-300 block">{expiredMeta.emoji}</span>
                    <p className="text-[10px] text-gray-400 mt-1">Aucun dossier</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Section 4: WhatsApp Banner */}
      <div className="px-4 mt-4">
        <button
          onClick={onWhatsAppTap}
          className="w-full rounded-xl px-4 py-3.5 text-center"
          style={{ backgroundColor: '#16A34A' }}
        >
          <p className="text-white text-[13px] leading-snug">
            Waqti a envoyé 4 messages WhatsApp cette semaine — sans aucune action de votre part
          </p>
        </button>
      </div>

      {/* Expired modal */}
      {showExpired && (
        <ExpiredDossiersModal
          clients={clients}
          onClose={() => setShowExpired(false)}
          onClientTap={onClientTap}
          onMarkDeclared={(id) => { onMarkDeclared(id); setShowExpired(false); }}
          onRelancer={(id) => { onRelancer(id); setShowExpired(false); }}
        />
      )}
    </div>
  );
}
