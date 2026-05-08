import { Bell } from 'lucide-react';

interface HeaderProps {
  alertCount: number;
  onBellClick: () => void;
}

function HourglassLogo() {
  return (
    <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M10 4H26V4.5C26 4.5 22 10 22 14C22 18 26 23.5 26 23.5V24H10V23.5C10 23.5 14 18 14 14C14 10 10 4.5 10 4.5V4Z" stroke="white" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M12 7H24" stroke="white" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M12 21H24" stroke="white" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M18 14L15 21H21L18 14Z" fill="white" fillOpacity="0.6" />
      <path d="M16 17.5H20L19.5 19H16.5L16 17.5Z" fill="white" fillOpacity="0.9" />
      <line x1="18" y1="24" x2="18" y2="32" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="18" y1="4" x2="18" y2="0" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export default function Header({ alertCount, onBellClick }: HeaderProps) {
  return (
    <header
      className="w-full px-5 pt-4 pb-4 rounded-b-2xl mb-1.5"
      style={{ backgroundColor: '#1a4a7a' }}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3">
          <HourglassLogo />
          <div>
            <h1 className="text-white font-bold text-[22px] leading-tight">
              Waqti وقتي
            </h1>
            <p className="text-gray-300 text-[13px] mt-0.5">
              Bonjour, Karim
            </p>
            <p className="text-white/80 text-[11px] italic mt-1 leading-snug">
              Je surveille vos échéances. Je relance vos clients. Automatiquement.
            </p>
          </div>
        </div>
        <button className="relative mt-1" onClick={onBellClick}>
          <Bell className="text-white" size={24} />
          {alertCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 bg-red-600 text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center">
              {alertCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
