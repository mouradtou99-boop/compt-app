import { Home, Users, CalendarDays, Archive, Settings } from 'lucide-react';

export type TabId = 'accueil' | 'clients' | 'echeances' | 'archives' | 'parametres';

interface NavBarProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

const tabs: { id: TabId; label: string; icon: React.ElementType }[] = [
  { id: 'accueil', label: 'Accueil', icon: Home },
  { id: 'clients', label: 'Clients', icon: Users },
  { id: 'echeances', label: 'Calendrier', icon: CalendarDays },
  { id: 'archives', label: 'Archives', icon: Archive },
  { id: 'parametres', label: 'Paramètres', icon: Settings },
];

export default function NavBar({ activeTab, onTabChange }: NavBarProps) {
  return (
    <nav
      className="w-full bg-white flex justify-around items-center py-2"
      style={{ boxShadow: '0 2px 4px rgba(0,0,0,0.08)' }}
    >
      {tabs.map(({ id, label, icon: Icon }) => {
        const isActive = activeTab === id;
        return (
          <button
            key={id}
            onClick={() => onTabChange(id)}
            className="flex flex-col items-center gap-0.5 relative px-2 py-1"
          >
            <Icon
              size={19}
              style={{ color: isActive ? '#1e3a5f' : '#9CA3AF' }}
            />
            <span
              className="text-[11px]"
              style={{
                color: isActive ? '#1e3a5f' : '#9CA3AF',
                fontWeight: isActive ? 700 : 400,
              }}
            >
              {label}
            </span>
            {isActive && (
              <span
                className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-8 h-[3px] rounded-full"
                style={{ backgroundColor: '#1e3a5f' }}
              />
            )}
          </button>
        );
      })}
    </nav>
  );
}
