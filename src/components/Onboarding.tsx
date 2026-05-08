import { useState } from 'react';

const ONBOARDING_KEY = 'waqti_onboarding_done';

interface Slide {
  icon: string;
  title: string;
  description: string;
}

const SLIDES: Slide[] = [
  {
    icon: '🚀',
    title: 'Waqti — Votre assistant TVA',
    description: 'Automatisez vos déclarations fiscales en 3 clics',
  },
  {
    icon: '📱',
    title: 'WhatsApp automatique',
    description: 'Waqti envoie les demandes de pièces directement aux clients',
  },
  {
    icon: '🔔',
    title: 'Alertes intelligentes',
    description: 'Rappels J-3 + J-5 + suivi automatique',
  },
];

export function hasSeenOnboarding(): boolean {
  return localStorage.getItem(ONBOARDING_KEY) === 'true';
}

export default function Onboarding({ onClose }: { onClose: () => void }) {
  const [slide, setSlide] = useState(0);
  const current = SLIDES[slide];
  const isLast = slide === SLIDES.length - 1;

  function handleNext() {
    if (isLast) return;
    setSlide((s) => s + 1);
  }

  function handleClose() {
    localStorage.setItem(ONBOARDING_KEY, 'true');
    onClose();
  }

  function handleNeverShow() {
    localStorage.setItem(ONBOARDING_KEY, 'true');
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}>
      <div
        className="bg-white rounded-2xl p-6 mx-6 text-center"
        style={{ maxWidth: 340, width: '100%', boxShadow: '0 8px 32px rgba(0,0,0,0.2)' }}
      >
        <span className="text-[48px] leading-none block">{current.icon}</span>
        <p className="text-[18px] font-bold mt-4" style={{ color: '#1e3a5f' }}>
          {current.title}
        </p>
        <p className="text-[14px] text-gray-500 mt-2 leading-snug">
          {current.description}
        </p>

        {/* Dots */}
        <div className="flex justify-center gap-2 mt-5">
          {SLIDES.map((_, i) => (
            <span
              key={i}
              className="w-2 h-2 rounded-full transition-all"
              style={{
                backgroundColor: i === slide ? '#1e3a5f' : '#D1D5DB',
                transform: i === slide ? 'scale(1.3)' : 'scale(1)',
              }}
            />
          ))}
        </div>

        {/* Buttons */}
        <div className="mt-5">
          {!isLast ? (
            <button
              onClick={handleNext}
              className="w-full py-3 rounded-xl text-[15px] font-bold text-white"
              style={{ backgroundColor: '#1e3a5f' }}
            >
              Suivant
            </button>
          ) : (
            <div className="flex gap-3">
              <button
                onClick={handleNeverShow}
                className="flex-1 py-3 rounded-xl text-[14px] font-semibold border-2 border-gray-300 text-gray-600"
              >
                Ne plus afficher
              </button>
              <button
                onClick={handleClose}
                className="flex-1 py-3 rounded-xl text-[14px] font-bold text-white"
                style={{ backgroundColor: '#1e3a5f' }}
              >
                Fermer
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
