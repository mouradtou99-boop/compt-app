import type { Client } from './clients';

export type Category = 'URGENT' | 'EN_ATTENTE' | 'COMPLET_A_DECLARER' | 'DECLARE_CE_MOIS_CI' | 'EXPIRE';

export const CATEGORY_META: Record<Category, { label: string; emoji: string; color: string; bgColor: string; buttonTitle: string; buttonSubtitle: string }> = {
  URGENT: {
    label: 'Urgent',
    emoji: '🚨',
    color: '#DC2626',
    bgColor: '#FEE2E2',
    buttonTitle: 'DOSSIERS URGENTS',
    buttonSubtitle: 'pièces manquantes — échéance < 5 jours',
  },
  EN_ATTENTE: {
    label: 'En attente de pièces',
    emoji: '📂',
    color: '#D97706',
    bgColor: '#FEF3C7',
    buttonTitle: 'EN ATTENTE DE PIÈCES',
    buttonSubtitle: 'en attente des documents clients',
  },
  COMPLET_A_DECLARER: {
    label: 'Complet à déclarer',
    emoji: '✅',
    color: '#2563EB',
    bgColor: '#DBEAFE',
    buttonTitle: 'COMPLETS — À DÉCLARER',
    buttonSubtitle: 'dossier complet, prêt pour déclaration',
  },
  DECLARE_CE_MOIS_CI: {
    label: 'Déclaré ce mois-ci',
    emoji: '🏆',
    color: '#16A34A',
    bgColor: '#DCFCE7',
    buttonTitle: 'DÉCLARÉS CE MOIS-CI',
    buttonSubtitle: 'déclaration confirmée ✅',
  },
  EXPIRE: {
    label: 'Expiré',
    emoji: '⏰',
    color: '#B91C1C',
    bgColor: '#FEE2E2',
    buttonTitle: 'DOSSIERS EXPIRÉS',
    buttonSubtitle: 'échéance dépassée — non déclarés',
  },
};

const URGENT_THRESHOLD_DAYS = 5;
const ALERT_THRESHOLD_DAYS = 3;

function daysUntilDeadline(deadline: string): number {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const deadlineDate = new Date(deadline);
  deadlineDate.setHours(0, 0, 0, 0);
  const diff = deadlineDate.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

function isDeclaredThisMonth(client: Client): boolean {
  if (!client.declarationConfirmed || !client.declarationDate) return false;
  const declaredDate = new Date(client.declarationDate);
  const now = new Date();
  return (
    declaredDate.getMonth() === now.getMonth() &&
    declaredDate.getFullYear() === now.getFullYear()
  );
}

export function isExpired(client: Client): boolean {
  if (client.declarationConfirmed) return false;
  const days = daysUntilDeadline(client.deadline);
  return days < 0;
}

export function getCategory(client: Client): Category {
  if (isDeclaredThisMonth(client)) return 'DECLARE_CE_MOIS_CI';
  if (isExpired(client)) return 'EXPIRE';

  const allPiecesReceived = client.piecesReceived >= client.piecesTotal;
  if (allPiecesReceived && !client.declarationConfirmed) return 'COMPLET_A_DECLARER';

  const days = daysUntilDeadline(client.deadline);
  const piecesMissing = client.piecesReceived < client.piecesTotal;

  if (piecesMissing && days < URGENT_THRESHOLD_DAYS) return 'URGENT';
  if (piecesMissing && days >= URGENT_THRESHOLD_DAYS) return 'EN_ATTENTE';

  return 'COMPLET_A_DECLARER';
}

export function getUrgentCount(clients: Client[]): number {
  return clients.filter((c) => getCategory(c) === 'URGENT').length;
}

export function getAlertCount(clients: Client[]): number {
  return clients.filter((c) => {
    const piecesMissing = c.piecesReceived < c.piecesTotal;
    const days = daysUntilDeadline(c.deadline);
    return piecesMissing && days <= ALERT_THRESHOLD_DAYS;
  }).length;
}

export function getCategoryCount(clients: Client[], category: Category): number {
  return clients.filter((c) => getCategory(c) === category).length;
}

export function getExpiredCount(clients: Client[]): number {
  return clients.filter((c) => isExpired(c)).length;
}

export function getNextMonthTransferDate(): string {
  const now = new Date();
  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 8);
  return nextMonth.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
}
