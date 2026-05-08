import { useState, useMemo } from 'react';
import { Plus } from 'lucide-react';
import { getCategory, getCategoryCount, CATEGORY_META } from '../data/categories';
import type { Category } from '../data/categories';
import type { Client } from '../data/clients';

type FilterTab = 'ALL' | Category;

interface ClientsPageProps {
  clients: Client[];
  filter: Category | null;
  onClientTap: (clientId: string) => void;
  onAddClient: () => void;
}

const filterTabs: { id: FilterTab; label: string; category: Category | null }[] = [
  { id: 'ALL', label: 'Tous', category: null },
  { id: 'URGENT', label: '🚨 Urgents', category: 'URGENT' },
  { id: 'EN_ATTENTE', label: '📂 En attente', category: 'EN_ATTENTE' },
  { id: 'COMPLET_A_DECLARER', label: '✅ Complets', category: 'COMPLET_A_DECLARER' },
  { id: 'DECLARE_CE_MOIS_CI', label: '🏆 Déclarés', category: 'DECLARE_CE_MOIS_CI' },
];

const emptyMessages: Record<string, { icon: string; title: string; subtitle: string }> = {
  URGENT: { icon: '✅', title: 'Aucun dossier dans cette catégorie', subtitle: 'Les clients apparaîtront ici automatiquement' },
  EN_ATTENTE: { icon: '📂', title: 'Aucun dossier dans cette catégorie', subtitle: 'Les clients apparaîtront ici automatiquement' },
  COMPLET_A_DECLARER: { icon: '✅', title: 'Aucun dossier dans cette catégorie', subtitle: 'Les clients apparaîtront ici automatiquement' },
  DECLARE_CE_MOIS_CI: { icon: '🏆', title: 'Aucun dossier dans cette catégorie', subtitle: 'Les clients apparaîtront ici automatiquement' },
};

export default function ClientsPage({ clients, filter, onClientTap, onAddClient }: ClientsPageProps) {
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterTab>(
    filter ? filter : 'ALL'
  );

  const filteredClients = useMemo(() => {
    let result = clients;
    if (activeFilter !== 'ALL') {
      result = result.filter((c) => getCategory(c) === activeFilter);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.wilaya.toLowerCase().includes(q) ||
          c.nif.includes(q)
      );
    }
    return result;
  }, [activeFilter, search, clients]);

  return (
    <div className="pb-20">
      {/* Search bar */}
      <div className="px-4 pt-3">
        <input
          type="text"
          placeholder="🔍 Rechercher un client..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-white rounded-xl px-4 py-3 text-[14px] outline-none"
          style={{ boxShadow: '0 2px 6px rgba(0,0,0,0.06)' }}
        />
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 px-4 mt-3 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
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

      {/* Floating add button */}
      <button
        onClick={onAddClient}
        className="fixed bottom-6 left-6 flex items-center gap-2 text-white font-bold text-[14px] rounded-[30px] px-5 py-3.5 z-10"
        style={{
          backgroundColor: '#1e3a5f',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        }}
      >
        <Plus size={18} />
        Ajouter
      </button>
    </div>
  );
}
