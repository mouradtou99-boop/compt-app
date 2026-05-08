import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, ChevronUp, Bell } from 'lucide-react';
import { getCategory, CATEGORY_META } from '../data/categories';
import type { Category } from '../data/categories';
import type { Client } from '../data/clients';

interface CalendrierFiscalPageProps {
  clients: Client[];
  onClientTap: (clientId: string) => void;
}

function parseLocalDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function daysUntilDeadline(deadline: string, refDate: Date): number {
  const ref = new Date(refDate);
  ref.setHours(0, 0, 0, 0);
  const d = parseLocalDate(deadline);
  d.setHours(0, 0, 0, 0);
  return Math.ceil((d.getTime() - ref.getTime()) / (1000 * 60 * 60 * 24));
}

type DotLevel = 'green' | 'orange' | 'red' | 'red-alert' | 'hidden';
type ViewType = 'mensuel' | 'annuel';

function getDotInfo(daysLeft: number, isDeclared: boolean): { level: DotLevel; color: string; showBell: boolean } {
  if (isDeclared) return { level: 'hidden', color: 'transparent', showBell: false };
  if (daysLeft <= 3) return { level: 'red-alert', color: '#DC2626', showBell: true };
  if (daysLeft <= 5) return { level: 'red', color: '#DC2626', showBell: false };
  if (daysLeft <= 8) return { level: 'orange', color: '#D97706', showBell: false };
  return { level: 'green', color: '#16A34A', showBell: false };
}

const DAY_LABELS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
const FRENCH_DAYS: Record<number, string> = {
  0: 'Dimanche', 1: 'Lundi', 2: 'Mardi', 3: 'Mercredi',
  4: 'Jeudi', 5: 'Vendredi', 6: 'Samedi',
};
const FRENCH_MONTHS: Record<number, string> = {
  0: 'Janvier', 1: 'Février', 2: 'Mars', 3: 'Avril',
  4: 'Mai', 5: 'Juin', 6: 'Juillet', 7: 'Août',
  8: 'Septembre', 9: 'Octobre', 10: 'Novembre', 11: 'Décembre',
};
const SHORT_MONTHS = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];

interface CalendarClient {
  id: string;
  name: string;
  daysLeft: number;
  dotColor: string;
  showBell: boolean;
  dotLevel: DotLevel;
  cat: Category;
  catMeta: typeof CATEGORY_META[Category];
  declarationForm: string;
}

export default function CalendrierFiscalPage({ clients, onClientTap }: CalendrierFiscalPageProps) {
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const [viewType, setViewType] = useState<ViewType>('mensuel');
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  const calendarData = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1);
    const lastDay = new Date(viewYear, viewMonth + 1, 0);
    const startDow = firstDay.getDay();
    const offset = startDow === 0 ? 6 : startDow - 1;
    const daysInMonth = lastDay.getDate();

    const days: {
      day: number;
      clients: CalendarClient[];
      isToday: boolean;
    }[] = [];

    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const isToday = d === today.getDate() && viewMonth === today.getMonth() && viewYear === today.getFullYear();
      const matching: CalendarClient[] = clients
        .filter((c) => c.deadline === dateStr)
        .map((c) => {
          const dl = daysUntilDeadline(c.deadline, today);
          const cat = getCategory(c);
          const isDeclared = cat === 'DECLARE_CE_MOIS_CI';
          const dotInfo = getDotInfo(dl, isDeclared);
          return {
            id: c.id,
            name: c.name,
            daysLeft: dl,
            dotColor: dotInfo.color,
            showBell: dotInfo.showBell,
            dotLevel: dotInfo.level,
            cat,
            catMeta: CATEGORY_META[cat],
            declarationForm: c.declarationForm,
          };
        });
      days.push({ day: d, clients: matching, isToday });
    }

    return { offset, days };
  }, [viewYear, viewMonth, clients, today]);

  const annualData = useMemo(() => {
    return Array.from({ length: 12 }).map((_, monthIdx) => {
      const dateStrPrefix = `${viewYear}-${String(monthIdx + 1).padStart(2, '0')}`;

      const monthClients = clients.filter((c) => c.deadline.startsWith(dateStrPrefix));

      const counts = {
        red: 0,
        orange: 0,
        blue: 0,
        green: 0,
      };

      for (const c of monthClients) {
        const cat = getCategory(c);
        const isDeclared = cat === 'DECLARE_CE_MOIS_CI';

        if (isDeclared) {
          counts.green++;
        } else {
          const dl = daysUntilDeadline(c.deadline, today);
          if (dl < 0) {
            counts.red++;
          } else if (dl <= 3) {
            counts.red++;
          } else if (dl <= 8) {
            counts.orange++;
          } else {
            counts.blue++;
          }
        }
      }

      const isCurrentMonth = monthIdx === today.getMonth() && viewYear === today.getFullYear();

      return { monthIdx, counts, isCurrentMonth };
    });
  }, [viewYear, clients, today]);

  const selectedDate = useMemo(() => {
    if (selectedDay === null) return null;
    return new Date(viewYear, viewMonth, selectedDay);
  }, [selectedDay, viewYear, viewMonth]);

  const selectedClients = useMemo(() => {
    if (selectedDay === null) return [];
    return calendarData.days.find((d) => d.day === selectedDay)?.clients ?? [];
  }, [selectedDay, calendarData]);

  function prevMonth() {
    setSelectedDay(null);
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    setSelectedDay(null);
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  const monthLabel = `${FRENCH_MONTHS[viewMonth]} ${viewYear}`;
  const isCurrentMonth = viewMonth === today.getMonth() && viewYear === today.getFullYear();

  return (
    <div className="px-4 pt-4 pb-6">
      {/* View Toggle */}
      <div className="flex justify-center gap-2 mb-4">
        <button
          onClick={() => { setViewType('mensuel'); setSelectedDay(null); }}
          className="px-5 py-2 rounded-full text-[13px] font-bold transition-colors"
          style={{
            backgroundColor: viewType === 'mensuel' ? '#1e3a5f' : '#FFFFFF',
            color: viewType === 'mensuel' ? '#FFFFFF' : '#1e3a5f',
            border: viewType === 'mensuel' ? '1.5px solid #1e3a5f' : '1.5px solid #1e3a5f',
          }}
        >
          Mensuel
        </button>
        <button
          onClick={() => { setViewType('annuel'); setSelectedDay(null); }}
          className="px-5 py-2 rounded-full text-[13px] font-bold transition-colors"
          style={{
            backgroundColor: viewType === 'annuel' ? '#1e3a5f' : '#FFFFFF',
            color: viewType === 'annuel' ? '#FFFFFF' : '#1e3a5f',
            border: viewType === 'annuel' ? '1.5px solid #1e3a5f' : '1.5px solid #1e3a5f',
          }}
        >
          Annuel
        </button>
      </div>

      {viewType === 'mensuel' ? (
        <>
          {/* Mensuel Header with month navigation */}
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={prevMonth}
              className="w-9 h-9 flex items-center justify-center rounded-full bg-white"
              style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.1)' }}
            >
              <ChevronLeft size={18} style={{ color: '#1e3a5f' }} />
            </button>
            <div className="text-center">
              <p className="text-[17px] font-bold" style={{ color: '#1e3a5f' }}>
                Calendrier Fiscal
              </p>
              <p className="text-[13px] font-semibold text-gray-500 mt-0.5">
                {monthLabel}
              </p>
            </div>
            <button
              onClick={nextMonth}
              className="w-9 h-9 flex items-center justify-center rounded-full bg-white"
              style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.1)' }}
            >
              <ChevronRight size={18} style={{ color: '#1e3a5f' }} />
            </button>
          </div>

          {/* Calendar grid */}
          <div className="bg-white rounded-2xl p-3 mb-3" style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
            {/* Day headers */}
            <div className="grid grid-cols-7 mb-1">
              {DAY_LABELS.map((d) => (
                <div key={d} className="text-center text-[11px] font-semibold text-gray-400 py-1.5">
                  {d}
                </div>
              ))}
            </div>

            {/* Day cells */}
            <div className="grid grid-cols-7">
              {Array.from({ length: calendarData.offset }).map((_, i) => (
                <div key={`empty-${i}`} className="py-2" />
              ))}
              {calendarData.days.map(({ day, clients: dayClients, isToday }) => {
                const isSelected = selectedDay === day;
                const visibleClients = dayClients.filter((c) => c.dotLevel !== 'hidden');
                const hasClients = visibleClients.length > 0;

                return (
                  <button
                    key={day}
                    onClick={() => setSelectedDay(day)}
                    className="flex flex-col items-center justify-center py-2 rounded-xl transition-all"
                    style={{
                      backgroundColor: isSelected ? '#EFF6FF' : 'transparent',
                      border: isToday ? '2px solid #2563EB' : isSelected ? '2px solid #2563EB' : '2px solid transparent',
                    }}
                  >
                    <span
                      className="text-[13px] leading-none"
                      style={{
                        color: isToday || isSelected || hasClients ? '#1e3a5f' : '#9CA3AF',
                        fontWeight: isToday || isSelected || hasClients ? 700 : 400,
                      }}
                    >
                      {day}
                    </span>
                    {hasClients && (
                      <div className="flex items-center gap-1 mt-1 flex-wrap justify-center max-w-full">
                        {visibleClients.slice(0, 2).map((c) => {
                          const form = c.declarationForm || 'N/A';
                          return (
                            <span
                              key={c.id}
                              className="text-[9px] font-bold px-1.5 py-0.5 rounded-md whitespace-nowrap"
                              style={{
                                backgroundColor: c.dotColor + '20',
                                color: c.dotColor,
                                border: `1px solid ${c.dotColor}`,
                              }}
                            >
                              {form}
                            </span>
                          );
                        })}
                        {visibleClients.length > 2 && (
                          <span
                            className="text-[9px] font-bold px-1.5 py-0.5 rounded-md"
                            style={{
                              backgroundColor: '#6B728020',
                              color: '#6B7280',
                              border: '1px solid #6B728040',
                            }}
                          >
                            +{visibleClients.length - 2}
                          </span>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected day panel */}
          {selectedDay !== null && (
            <div
              className="bg-white rounded-2xl overflow-hidden mb-3"
              style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}
            >
              {/* Panel header */}
              <div
                className="px-4 py-3 flex items-center justify-between"
                style={{ borderBottom: '1px solid #F3F4F6' }}
              >
                <div>
                  <p className="text-[15px] font-bold" style={{ color: '#1e3a5f' }}>
                    {selectedDate
                      ? `${FRENCH_DAYS[selectedDate.getDay()]} ${selectedDay} ${FRENCH_MONTHS[viewMonth]}`
                      : ''}
                  </p>
                  {selectedClients.length > 0 && (
                    <p className="text-[12px] text-gray-400 mt-0.5">
                      {selectedClients.length} echeance{selectedClients.length > 1 ? 's' : ''}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => setSelectedDay(null)}
                  className="w-7 h-7 flex items-center justify-center rounded-full bg-gray-100"
                >
                  <ChevronUp size={14} style={{ color: '#6B7280' }} />
                </button>
              </div>

              {/* Client list or empty state */}
              <div className="p-3">
                {selectedClients.length === 0 ? (
                  <p className="text-[13px] text-gray-400 text-center py-4">
                    Aucune echeance ce jour
                  </p>
                ) : (
                  <div className="space-y-2">
                    {selectedClients.map((c) => (
                      <button
                        key={c.id}
                        onClick={() => onClientTap(c.id)}
                        className="w-full flex items-center gap-3 p-3 rounded-xl text-left transition-colors"
                        style={{ backgroundColor: '#F9FAFB' }}
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-[14px] font-bold truncate" style={{ color: '#1e3a5f' }}>
                            {c.name}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <span
                              className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                              style={{ backgroundColor: c.catMeta.bgColor, color: c.catMeta.color }}
                            >
                              {c.catMeta.emoji} {c.catMeta.label}
                            </span>
                            {c.dotLevel !== 'hidden' && (
                              <span
                                className="text-[11px] font-semibold flex items-center gap-1"
                                style={{ color: c.dotColor }}
                              >
                                {c.showBell && <Bell size={10} />}
                                J-{c.daysLeft}
                              </span>
                            )}
                          </div>
                        </div>
                        <ChevronRight size={16} style={{ color: '#9CA3AF' }} />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Legend */}
          <div
            className="flex items-center justify-center gap-4 py-3 px-4 rounded-xl bg-white"
            style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}
          >
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: '#16A34A' }} />
              <span className="text-[11px] text-gray-500 font-medium">En cours (J+8)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: '#D97706' }} />
              <span className="text-[11px] text-gray-500 font-medium">Rappel pieces (J-8)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: '#DC2626' }} />
              <span className="text-[11px] text-gray-500 font-medium">Urgent (J-5)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Bell size={10} style={{ color: '#DC2626' }} />
              <span className="text-[11px] text-gray-500 font-medium">Alerte (J-3)</span>
            </div>
          </div>
        </>
      ) : (
        <>
          {/* Annuel View */}
          <div className="text-center mb-4">
            <p className="text-[17px] font-bold" style={{ color: '#1e3a5f' }}>
              Calendrier Fiscal
            </p>
            <p className="text-[13px] font-semibold text-gray-500 mt-0.5">
              Année {viewYear}
            </p>
          </div>

          {/* 12-month grid */}
          <div className="bg-white rounded-2xl p-3 mb-3" style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
            <div className="grid grid-cols-3 gap-2.5">
              {annualData.map((monthData) => (
                <button
                  key={monthData.monthIdx}
                  onClick={() => {
                    setViewType('mensuel');
                    setViewMonth(monthData.monthIdx);
                    setSelectedDay(null);
                  }}
                  className="flex flex-col items-start justify-center p-3 rounded-xl transition-all"
                  style={{
                    backgroundColor: '#F9FAFB',
                    border: monthData.isCurrentMonth ? '2px solid #2563EB' : '2px solid transparent',
                  }}
                >
                  <p
                    className="text-[13px] font-bold"
                    style={{ color: monthData.isCurrentMonth ? '#2563EB' : '#1e3a5f' }}
                  >
                    {SHORT_MONTHS[monthData.monthIdx]}
                  </p>
                  <p className="text-[11px] text-gray-400 mt-0.5">
                    {viewYear}
                  </p>

                  {/* Dot counts row */}
                  <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                    {monthData.counts.red > 0 && (
                      <div className="flex items-center gap-0.5">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: '#DC2626' }} />
                        <span className="text-[11px] font-semibold text-gray-600">{monthData.counts.red}</span>
                      </div>
                    )}
                    {monthData.counts.orange > 0 && (
                      <div className="flex items-center gap-0.5">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: '#D97706' }} />
                        <span className="text-[11px] font-semibold text-gray-600">{monthData.counts.orange}</span>
                      </div>
                    )}
                    {monthData.counts.blue > 0 && (
                      <div className="flex items-center gap-0.5">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: '#2563EB' }} />
                        <span className="text-[11px] font-semibold text-gray-600">{monthData.counts.blue}</span>
                      </div>
                    )}
                    {monthData.counts.green > 0 && (
                      <div className="flex items-center gap-0.5">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: '#16A34A' }} />
                        <span className="text-[11px] font-semibold text-gray-600">{monthData.counts.green}</span>
                      </div>
                    )}
                    {monthData.counts.red === 0 && monthData.counts.orange === 0 && monthData.counts.blue === 0 && monthData.counts.green === 0 && (
                      <span className="text-[11px] text-gray-300">—</span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Annuel Legend */}
          <div
            className="flex items-center justify-center gap-3 py-3 px-4 rounded-xl bg-white"
            style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}
          >
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: '#DC2626' }} />
              <span className="text-[11px] text-gray-500 font-medium">Expiré</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: '#D97706' }} />
              <span className="text-[11px] text-gray-500 font-medium">Pièces</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: '#2563EB' }} />
              <span className="text-[11px] text-gray-500 font-medium">En cours</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: '#16A34A' }} />
              <span className="text-[11px] text-gray-500 font-medium">Déclarés</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
