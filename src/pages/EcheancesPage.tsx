import { useState, useMemo } from 'react';
import { getCategory, getCategoryCount, CATEGORY_META } from '../data/categories';
import type { Category } from '../data/categories';
import type { Client } from '../data/clients';

type FilterTab = 'ALL' | Category;

interface EcheancesPageProps {
  clients: Client[];
  onClientTap: (clientId: string) => void;
}

const filterTabs: { id: FilterTab; label: string; category: Category | null }[] = [
  { id: 'ALL', label: 'Tous', category: null },
  { id: 'URGENT', label: '🚨 Urgents', category: 'URGENT' },
  { id: 'EN_ATTENTE', label: '📂 En cours', category: 'EN_ATTENTE' },
  { id: 'COMPLET_A_DECLARER', label: '✅ Complets', category: 'COMPLET_A_DECLARER' },
  { id: 'DECLARE_CE_MOIS_CI', label: '🏆 Déclarés', category: 'DECLARE_CE_MOIS_CI' },
];

const emptyMessages: Record<string, { icon: string; title: string; subtitle: string }> = {
  URGENT: { icon: '🚨', title: 'Aucun dossier urgent', subtitle: 'Aucune échéance critique en ce moment' },
  EN_ATTENTE: { icon: '📂', title: 'Aucun dossier en cours', subtitle: 'Tous les dossiers sont complets ou déclarés' },
  COMPLET_A_DECLARER: { icon: '✅', title: 'Aucun dossier complet', subtitle: 'Les dossiers complets apparaîtront ici' },
  DECLARE_CE_MOIS_CI: { icon: '🏆', title: 'Aucun dossier déclaré', subtitle: 'Les déclarations confirmées apparaîtront ici' },
};

export default function EcheancesPage({ clients, onClientTap }: EcheancesPageProps) {
  const [activeFilter, setActiveFilter] = useState<FilterTab>('ALL');

  const filteredClients = useMemo(() => {
    if (activeFilter === 'ALL') return clients;
    return clients.filter((c) => getCategory(c) === activeFilter);
  }, [activeFilter, clients]);

  return (
    <div className="pb-6">
      {/* Filter tabs */}
      <div className="flex gap-2 px-4 pt-3 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
        {filterTabs.map((tab) => {
          const isActive = activeFilter === tab.id;
          const cat = tab.category;
          const count = cat ? getCategoryCount(clients, cat) : clients.length;
          const color = cat ? CATEGORY_META[cat].color : '#6B7280';
          const bgColor = cat ? CATEGORY_META[cat].bgColor : '#F3F4F6';

          return (
            <button
              key={tab.id}
              onClick={() => setActiveFilter(tab.id)}
              className="flex-shrink-0 rounded-full px-3.5 py-2 text-[12px] font-bold transition-colors"
              style={{
                backgroundColor: isActive ? bgColor : '#FFFFFF',
                color: color,
                border: `1.5px solid ${color}`,
              }}
            >
              {tab.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Client cards */}
      <div className="mt-4 space-y-2.5 px-4">
        {filteredClients.length === 0 && activeFilter !== 'ALL' ? (
          <div className="text-center py-12">
            <span className="text-[40px] leading-none block text-gray-300">
              {emptyMessages[activeFilter as string]?.icon}
            </span>
            <p className="text-[14px] font-semibold text-gray-500 mt-3">
              {emptyMessages[activeFilter as string]?.title}
            </p>
            <p className="text-[13px] text-gray-400 mt-1">
              {emptyMessages[activeFilter as string]?.subtitle}
            </p>
          </div>
        ) : (
          filteredClients.map((client) => {
            const cat = getCategory(client);
            const meta = CATEGORY_META[cat];
            return (
              <button
                key={client.id}
                onClick={() => onClientTap(client.id)}
                className="w-full bg-white rounded-xl p-3.5 text-left"
                style={{
                  borderLeft: `6px solid ${meta.color}`,
                  boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                }}
              >
                <div className="flex items-center justify-between">
                  <p className="text-[15px] font-bold" style={{ color: '#1e3a5f' }}>
                    {client.name}
                  </p>
                  <span
                    className="text-[11px] font-bold px-2 py-0.5 rounded-full"
                    style={{ backgroundColor: meta.bgColor, color: meta.color }}
                  >
                    {meta.emoji} {meta.label}
                  </span>
                </div>
                <div className="flex items-center justify-between mt-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-medium bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                      {client.regime}
                    </span>
                    <span className="text-[12px] text-gray-500">{client.wilaya}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-[12px] text-gray-400">
                      Éch: {new Date(client.deadline).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                    </p>
                    <p className="text-[12px] font-medium" style={{ color: meta.color }}>
                      {client.piecesReceived}/{client.piecesTotal} pièces
                    </p>
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
