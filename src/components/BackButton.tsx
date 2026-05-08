import { ChevronLeft } from 'lucide-react';

interface BackButtonProps {
  onBack: () => void;
}

export default function BackButton({ onBack }: BackButtonProps) {
  return (
    <button
      onClick={onBack}
      className="flex items-center gap-1 mb-3"
      style={{ color: '#1e3a5f', fontSize: '16px', fontWeight: 500 }}
    >
      <ChevronLeft size={20} />
      Retour
    </button>
  );
}
