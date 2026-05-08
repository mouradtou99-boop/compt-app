import { useMemo } from 'react';
import { FolderOpen, Clock, AlertTriangle, Trophy } from 'lucide-react';
import { getCategory } from '../data/categories';
import type { Client } from '../data/clients';

interface VueGlobalePageProps {
  clients: Client[];
  onClientTap: (clientId: string) => void;
}

function daysUntilDeadline(deadline: string): number {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const d = new Date(deadline);
  d.setHours(0, 0, 0, 0);
  return Math.ceil((d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

function getDeadlineColor(days: number): string {
  if (days <= 3) return '#DC2626';
  if (days <= 8) return '#D97706';
  return '#16A34A';
}

export default function VueGlobalePage({ clients, onClientTap }: VueGlobalePageProps) {
  const stats = useMemo(() => {
    const total = clients.length;
    const enCours = clients.filter((c) => getCategory(c) === 'EN_ATTENTE').length;
    const urgents = clients.filter((c) => getCategory(c) === 'URGENT').length;
    const declares = clients.filter((c) => getCategory(c) === 'DECLARE_CE_MOIS_CI').length;
    const completionRate = total > 0 ? Math.round((declares / total) * 100) : 0;

    const now = new Date();
    const declaredThisMonth = clients.filter((c) => {
      if (!c.declarationConfirmed || !c.declarationDate) return false;
      const d = new Date(c.declarationDate);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });
    const avgDays = declaredThisMonth.length > 0
      ? Math.round(
          declaredThisMonth.reduce((sum, c) => {
            const created = new Date(c.declarationDate!);
            const deadline = new Date(c.deadline);
            return sum + Math.max(0, Math.ceil((deadline.getTime() - created.getTime()) / (1000 * 60 * 60 * 24)));
          }, 0) / declaredThisMonth.length
        )
      : 0;

    return { total, enCours, urgents, declares, completionRate, avgDays };
  }, [clients]);

  const calendarData = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDow = firstDay.getDay();
    const daysInMonth = lastDay.getDate();

    const offset = startDow === 0 ? 6 : startDow - 1;

    const days: {
      day: number;
      clients: { id: string; name: string; daysLeft: number; color: string }[];
      isToday: boolean;
    }[] = [];

    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(year, month, d);
      const dateStr = date.toISOString().split('T')[0];
      const isToday = d === now.getDate();
      const matching = clients
        .filter((c) => c.deadline === dateStr)
        .map((c) => ({
          id: c.id,
          name: c.name,
          daysLeft: daysUntilDeadline(c.deadline),
          color: getDeadlineColor(daysUntilDeadline(c.deadline)),
        }));
      days.push({ day: d, clients: matching, isToday });
    }

    return { offset, days, monthName: firstDay.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }) };
  }, [clients]);

  const kpis = [
    { label: 'Total dossiers', value: stats.total, color: '#1e3a5f', bg: '#F0F4F8', icon: FolderOpen },
    { label: 'En cours', value: stats.enCours, color: '#2563EB', bg: '#DBEAFE', icon: Clock },
    { label: 'Urgents J-3', value: stats.urgents, color: '#DC2626', bg: '#FEE2E2', icon: AlertTriangle },
    { label: 'Déclarés ce mois', value: stats.declares, color: '#16A34A', bg: '#DCFCE7', icon: Trophy },
  ];

  const dayLabels = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

  return (
    <div className="px-4 pt-4 pb-6">
      {/* Section 1: KPI Cards */}
      <div className="grid grid-cols-2 gap-3">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-xl p-3.5"
              style={{ backgroundColor: kpi.bg }}
            >
              <div className="flex items-center gap-2 mb-1.5">
                <Icon size={16} style={{ color: kpi.color }} />
                <span className="text-[11px] font-semibold" style={{ color: kpi.color }}>
                  {kpi.label}
                </span>
              </div>
              <p className="text-[28px] font-bold leading-none" style={{ color: kpi.color }}>
                {kpi.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Section 2: Stats Bar */}
      <div className="mt-4 bg-white rounded-xl p-4" style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
        <div className="flex items-center justify-between mb-2">
          <p className="text-[13px] font-semibold" style={{ color: '#1e3a5f' }}>
            Taux de complétion : {stats.completionRate}%
          </p>
          <p className="text-[13px] font-semibold" style={{ color: '#16A34A' }}>
            {stats.completionRate}%
          </p>
        </div>
        <div className="w-full h-2.5 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${stats.completionRate}%`,
              backgroundColor: '#16A34A',
            }}
          />
        </div>
        <p className="text-[12px] text-gray-500 mt-2.5">
          Délai moyen de traitement : {stats.avgDays > 0 ? `${stats.avgDays} jours` : '—'}
        </p>
      </div>

      {/* Section 3: Calendrier Fiscal */}
      <div className="mt-4 bg-white rounded-xl p-4" style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
        <p className="text-[15px] font-bold mb-3" style={{ color: '#1e3a5f' }}>
          Calendrier fiscal — {calendarData.monthName}
        </p>

        {/* Day headers */}
        <div className="grid grid-cols-7 gap-1 mb-1">
          {dayLabels.map((d) => (
            <div key={d} className="text-center text-[11px] font-semibold text-gray-400 py-1">
              {d}
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: calendarData.offset }).map((_, i) => (
            <div key={`empty-${i}`} />
          ))}
          {calendarData.days.map(({ day, clients: dayClients, isToday }) => (
            <button
              key={day}
              onClick={() => {
                if (dayClients.length > 0) {
                  onClientTap(dayClients[0].id);
                }
              }}
              disabled={dayClients.length === 0}
              className="relative flex flex-col items-center justify-center py-1.5 rounded-lg text-[13px] transition-colors"
              style={{
                backgroundColor: isToday ? '#1e3a5f' : dayClients.length > 0 ? '#F9FAFB' : 'transparent',
                color: isToday ? '#FFFFFF' : dayClients.length > 0 ? '#1e3a5f' : '#9CA3AF',
                fontWeight: isToday || dayClients.length > 0 ? 700 : 400,
                cursor: dayClients.length > 0 ? 'pointer' : 'default',
              }}
            >
              {day}
              {dayClients.length > 0 && (
                <div className="flex gap-0.5 mt-0.5">
                  {dayClients.slice(0, 3).map((c) => (
                    <span
                      key={c.id}
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: c.color }}
                    />
                  ))}
                </div>
              )}
            </button>
          ))}
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 mt-3 pt-3" style={{ borderTop: '1px solid #F3F4F6' }}>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: '#DC2626' }} />
            <span className="text-[10px] text-gray-500">J-3 ou moins</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: '#D97706' }} />
            <span className="text-[10px] text-gray-500">J-8 ou moins</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: '#16A34A' }} />
            <span className="text-[10px] text-gray-500">+8 jours</span>
          </div>
        </div>
      </div>
    </div>
  );
}
