import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { ArchivedDossier } from '../data/clients';

interface ArchivesPageProps {
  archives: ArchivedDossier[];
}

const FRENCH_MONTHS: Record<number, string> = {
  0: 'Janvier', 1: 'Février', 2: 'Mars', 3: 'Avril',
  4: 'Mai', 5: 'Juin', 6: 'Juillet', 7: 'Août',
  8: 'Septembre', 9: 'Octobre', 10: 'Novembre', 11: 'Décembre',
};

interface MonthGroup {
  key: string;
  label: string;
  year: number;
  month: number;
  items: ArchivedDossier[];
}

function buildMonthGroups(archives: ArchivedDossier[]): MonthGroup[] {
  const map = new Map<string, MonthGroup>();

  for (const arch of archives) {
    const date = new Date(arch.declarationDate);
    const year = date.getFullYear();
    const month = date.getMonth();
    const key = `${year}-${String(month + 1).padStart(2, '0')}`;
    if (!map.has(key)) {
      map.set(key, {
        key,
        label: `${FRENCH_MONTHS[month]} ${year}`,
        year,
        month,
        items: [],
      });
    }
    map.get(key)!.items.push(arch);
  }

  return Array.from(map.values()).sort((a, b) =>
    b.year !== a.year ? b.year - a.year : b.month - a.month
  );
}

const REGIME_COLORS: Record<string, { bg: string; text: string }> = {
  TVA: { bg: '#DBEAFE', text: '#2563EB' },
  IRG: { bg: '#FEF3C7', text: '#D97706' },
  IFU: { bg: '#DCFCE7', text: '#16A34A' },
  IBS: { bg: '#E0E7FF', text: '#4338CA' },
  Multiple: { bg: '#F3F4F6', text: '#6B7280' },
};

export default function ArchivesPage({ archives }: ArchivesPageProps) {
  const groups = buildMonthGroups(archives);
  const [expandedKeys, setExpandedKeys] = useState<Set<string>>(
    new Set(groups.slice(0, 3).map((g) => g.key))
  );

  function toggleGroup(key: string) {
    setExpandedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  }

  return (
    <div className="px-4 pt-4 pb-6">
      <h2 className="text-[18px] font-bold" style={{ color: '#1e3a5f' }}>
        Archives
      </h2>
      <p className="text-[13px] text-gray-400 mt-0.5 mb-4">
        Déclarations archivées par mois
      </p>

      {groups.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-[40px] text-gray-200">📁</p>
          <p className="text-[14px] font-semibold text-gray-400 mt-3">Aucune archive disponible</p>
          <p className="text-[13px] text-gray-300 mt-1">
            Les dossiers déclarés apparaîtront ici
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {groups.map((group) => {
            const isOpen = expandedKeys.has(group.key);
            return (
              <div
                key={group.key}
                className="bg-white rounded-[14px] overflow-hidden"
                style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}
              >
                {/* Month header */}
                <button
                  onClick={() => toggleGroup(group.key)}
                  className="w-full flex items-center justify-between px-4 py-3.5"
                  style={{ borderBottom: isOpen ? '1px solid #F3F4F6' : 'none' }}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center text-white text-[13px] font-bold flex-shrink-0"
                      style={{ backgroundColor: '#1e3a5f' }}
                    >
                      {group.items.length}
                    </div>
                    <div className="text-left">
                      <p className="text-[15px] font-bold" style={{ color: '#1e3a5f' }}>
                        {group.label}
                      </p>
                      <p className="text-[11px] text-gray-400 mt-0.5">
                        {group.items.length} déclaration{group.items.length !== 1 ? 's' : ''} archivée{group.items.length !== 1 ? 's' : ''}
                      </p>
                    </div>
                  </div>
                  {isOpen ? (
                    <ChevronUp size={18} style={{ color: '#9CA3AF' }} />
                  ) : (
                    <ChevronDown size={18} style={{ color: '#9CA3AF' }} />
                  )}
                </button>

                {/* Items */}
                {isOpen && (
                  <div className="px-4 py-2 space-y-2.5">
                    {group.items.map((arch) => {
                      const regimeStyle = REGIME_COLORS[arch.regime] ?? REGIME_COLORS['Multiple'];
                      const declaredDate = new Date(arch.declarationDate).toLocaleDateString('fr-FR', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      });
                      return (
                        <div
                          key={arch.id}
                          className="flex items-start gap-3 py-2.5 px-3 rounded-xl"
                          style={{ backgroundColor: '#F9FAFB', borderLeft: '4px solid #16A34A' }}
                        >
                          <div className="flex-1 min-w-0">
                            <p className="text-[14px] font-bold truncate" style={{ color: '#1e3a5f' }}>
                              {arch.clientName}
                            </p>
                            <div className="flex items-center gap-2 mt-1 flex-wrap">
                              <span
                                className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                                style={{ backgroundColor: regimeStyle.bg, color: regimeStyle.text }}
                              >
                                {arch.regime}
                              </span>
                              <span className="text-[12px] text-gray-500">{arch.declarationLabel}</span>
                              {arch.declarationForm && (
                                <span className="text-[11px] text-gray-400">{arch.declarationForm}</span>
                              )}
                            </div>
                            <p className="text-[11px] text-gray-400 mt-1">
                              Déclaré le {declaredDate}
                            </p>
                          </div>
                          <span className="text-[12px] font-bold flex-shrink-0" style={{ color: '#16A34A' }}>
                            ✅
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
