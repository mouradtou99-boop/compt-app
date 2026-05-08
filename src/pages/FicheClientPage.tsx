import { useState } from 'react';
import { Phone, MessageCircle, ClipboardList, Pencil, X } from 'lucide-react';
import BackButton from '../components/BackButton';
import { getPiecesForRegime } from '../data/clients';
import { getCategory, CATEGORY_META } from '../data/categories';
import type { Client } from '../data/clients';

interface EditForm {
  name: string;
  phone: string;
  declarationLabel: string;
  deadline: string;
  declarationConfirmed: boolean;
}

function EditModal({
  client,
  onSave,
  onClose,
}: {
  client: Client;
  onSave: (form: EditForm) => void;
  onClose: () => void;
}) {
  const [form, setForm] = useState<EditForm>({
    name: client.name,
    phone: client.phone,
    declarationLabel: client.declarationLabel,
    deadline: client.deadline,
    declarationConfirmed: client.declarationConfirmed,
  });
  const [errors, setErrors] = useState<Partial<Record<keyof EditForm, string>>>({});

  function update(partial: Partial<EditForm>) {
    setForm((prev) => ({ ...prev, ...partial }));
  }

  function validate(): boolean {
    const e: Partial<Record<keyof EditForm, string>> = {};
    if (!form.name.trim()) e.name = 'Nom requis';
    if (!form.phone.trim()) e.phone = 'Telephone requis';
    if (!form.declarationLabel.trim()) e.declarationLabel = 'Type requis';
    if (!form.deadline) e.deadline = 'Date requise';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSave() {
    if (!validate()) return;
    onSave(form);
  }

  const inputClass =
    'w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-[14px] outline-none focus:border-[#1e3a5f] transition-colors';
  const labelClass = 'text-[12px] font-semibold text-gray-600 mb-1 block';
  const errorClass = 'text-[11px] text-red-500 mt-0.5';

  const STATUS_OPTIONS: { value: string; label: string }[] = [
    { value: 'en_attente', label: 'En attente de pieces' },
    { value: 'complet', label: 'Complet — a declarer' },
    { value: 'declare', label: 'Declare ce mois-ci' },
  ];

  const currentStatus = form.declarationConfirmed
    ? 'declare'
    : client.piecesReceived >= client.piecesTotal
    ? 'complet'
    : 'en_attente';

  const [selectedStatus, setSelectedStatus] = useState(currentStatus);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-5"
      style={{ backgroundColor: 'rgba(0,0,0,0.55)' }}
      onClick={onClose}
    >
      <div
        className="w-full bg-white rounded-2xl overflow-hidden"
        style={{ maxWidth: 360, boxShadow: '0 12px 40px rgba(0,0,0,0.22)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal header */}
        <div
          className="px-5 pt-5 pb-4 flex items-center justify-between"
          style={{ borderBottom: '1px solid #F3F4F6' }}
        >
          <p className="text-[17px] font-bold" style={{ color: '#1e3a5f' }}>
            Modifier le client
          </p>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Fields */}
        <div className="px-5 py-4 space-y-3.5 max-h-[70vh] overflow-y-auto">
          {/* Name */}
          <div>
            <label className={labelClass}>Nom du client</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => update({ name: e.target.value })}
              className={inputClass}
            />
            {errors.name && <p className={errorClass}>{errors.name}</p>}
          </div>

          {/* Phone */}
          <div>
            <label className={labelClass}>Numero de telephone</label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => update({ phone: e.target.value })}
              className={inputClass}
            />
            {errors.phone && <p className={errorClass}>{errors.phone}</p>}
          </div>

          {/* Declaration label (echéance type) */}
          <div>
            <label className={labelClass}>Type d'echeance</label>
            <input
              type="text"
              value={form.declarationLabel}
              onChange={(e) => update({ declarationLabel: e.target.value })}
              className={inputClass}
              placeholder="Ex: TVA Mai 2026"
            />
            {errors.declarationLabel && <p className={errorClass}>{errors.declarationLabel}</p>}
          </div>

          {/* Deadline date */}
          <div>
            <label className={labelClass}>Date d'echeance</label>
            <input
              type="date"
              value={form.deadline}
              onChange={(e) => update({ deadline: e.target.value })}
              className={inputClass}
            />
            {errors.deadline && <p className={errorClass}>{errors.deadline}</p>}
          </div>

          {/* Status */}
          <div>
            <label className={labelClass}>Statut du dossier</label>
            <div className="space-y-2 mt-1">
              {STATUS_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    setSelectedStatus(opt.value);
                    update({ declarationConfirmed: opt.value === 'declare' });
                  }}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl border-2 text-left transition-colors"
                  style={{
                    borderColor: selectedStatus === opt.value ? '#1e3a5f' : '#E5E7EB',
                    backgroundColor: selectedStatus === opt.value ? '#EFF6FF' : '#FAFAFA',
                  }}
                >
                  <span
                    className="w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0"
                    style={{
                      borderColor: selectedStatus === opt.value ? '#1e3a5f' : '#D1D5DB',
                    }}
                  >
                    {selectedStatus === opt.value && (
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: '#1e3a5f' }} />
                    )}
                  </span>
                  <span
                    className="text-[13px] font-medium"
                    style={{ color: selectedStatus === opt.value ? '#1e3a5f' : '#6B7280' }}
                  >
                    {opt.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          className="px-5 pb-5 pt-3 flex gap-3"
          style={{ borderTop: '1px solid #F3F4F6' }}
        >
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-xl text-[14px] font-semibold border-2 border-gray-300 text-gray-600"
          >
            Annuler
          </button>
          <button
            onClick={handleSave}
            className="flex-1 py-3 rounded-xl text-[14px] font-bold text-white"
            style={{ backgroundColor: '#1e3a5f' }}
          >
            Enregistrer
          </button>
        </div>
      </div>
    </div>
  );
}

interface FicheClientPageProps {
  client: Client;
  onBack: () => void;
  onWhatsAppHistory: (clientId: string) => void;
  onUpdateClient: (updated: Client) => void;
  onDeclared: (clientName: string) => void;
}

function daysUntilDeadline(deadline: string): number {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const d = new Date(deadline);
  d.setHours(0, 0, 0, 0);
  return Math.ceil((d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

function ConfirmDialog({
  title,
  message,
  onConfirm,
  onCancel,
}: {
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="bg-white rounded-2xl p-6 mx-8" style={{ maxWidth: 320, width: '100%' }}>
        <p className="text-[16px] font-bold" style={{ color: '#1e3a5f' }}>{title}</p>
        <p className="text-[14px] text-gray-600 mt-2 leading-snug">{message}</p>
        <div className="flex gap-3 mt-5">
          <button
            onClick={onCancel}
            className="flex-1 py-2.5 rounded-xl text-[14px] font-semibold border-2 border-gray-300 text-gray-600"
          >
            Annuler
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-2.5 rounded-xl text-[14px] font-semibold text-white"
            style={{ backgroundColor: '#1e3a5f' }}
          >
            Confirmer
          </button>
        </div>
      </div>
    </div>
  );
}

export default function FicheClientPage({
  client,
  onBack,
  onWhatsAppHistory,
  onUpdateClient,
  onDeclared,
}: FicheClientPageProps) {
  const [confirmDialog, setConfirmDialog] = useState<{
    type: 'piece' | 'declaration';
    pieceIndex?: number;
  } | null>(null);
  const [showEdit, setShowEdit] = useState(false);

  const cat = getCategory(client);
  const meta = CATEGORY_META[cat];
  const days = daysUntilDeadline(client.deadline);
  const allPieces = client.pieces.every(Boolean);
  const receivedCount = client.pieces.filter(Boolean).length;
  const pieceNames = getPiecesForRegime(client.regime);

  const progressColor =
    receivedCount === client.piecesTotal
      ? '#16A34A'
      : receivedCount >= 2
      ? '#D97706'
      : '#DC2626';

  const deadlineColor =
    days < 5 ? '#DC2626' : days <= 12 ? '#D97706' : '#16A34A';
  const deadlinePrefix = days < 5 ? '⚡' : '';

  function handlePieceToggle(index: number) {
    if (client.pieces[index]) {
      const newPieces = [...client.pieces];
      newPieces[index] = false;
      const newCount = newPieces.filter(Boolean).length;
      onUpdateClient({
        ...client,
        pieces: newPieces,
        piecesReceived: newCount,
      });
    } else {
      setConfirmDialog({ type: 'piece', pieceIndex: index });
    }
  }

  function confirmPiece() {
    if (confirmDialog?.pieceIndex === undefined) return;
    const newPieces = [...client.pieces];
    newPieces[confirmDialog.pieceIndex!] = true;
    const newCount = newPieces.filter(Boolean).length;
    onUpdateClient({
      ...client,
      pieces: newPieces,
      piecesReceived: newCount,
    });
    setConfirmDialog(null);
  }

  function handleDeclaration() {
    setConfirmDialog({ type: 'declaration' });
  }

  function confirmDeclaration() {
    const now = new Date().toISOString().split('T')[0];
    onUpdateClient({
      ...client,
      declarationConfirmed: true,
      declarationDate: now,
    });
    setConfirmDialog(null);
    onDeclared(client.name);
  }

  function handleEditSave(form: EditForm) {
    const declarationDate =
      form.declarationConfirmed && !client.declarationConfirmed
        ? new Date().toISOString().split('T')[0]
        : form.declarationConfirmed
        ? client.declarationDate
        : null;

    onUpdateClient({
      ...client,
      name: form.name.trim(),
      phone: form.phone.trim(),
      whatsapp: form.phone.trim(),
      declarationLabel: form.declarationLabel.trim(),
      deadline: form.deadline,
      declarationConfirmed: form.declarationConfirmed,
      declarationDate,
    });
    setShowEdit(false);
  }

  const phoneClean = client.phone.replace(/\s/g, '');
  const whatsappClean = client.whatsapp.replace(/\s/g, '');

  return (
    <div className="px-4 pt-4 pb-6 relative">
      <BackButton onBack={onBack} />

      {/* Section 1: Client Info */}
      <div className="bg-white rounded-[14px] p-4" style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
        <div className="flex items-start justify-between gap-2">
          <p className="text-[18px] font-bold flex-1 min-w-0" style={{ color: '#1e3a5f' }}>
            {client.name}
          </p>
          <div className="flex items-center gap-2 flex-shrink-0">
            <span
              className="text-[11px] font-bold px-2 py-0.5 rounded-full"
              style={{ backgroundColor: meta.bgColor, color: meta.color }}
            >
              {meta.emoji} {meta.label}
            </span>
            <button
              onClick={() => setShowEdit(true)}
              className="w-8 h-8 flex items-center justify-center rounded-full border-2 transition-colors"
              style={{ borderColor: '#1e3a5f', color: '#1e3a5f' }}
              title="Modifier"
            >
              <Pencil size={14} />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 mt-2 flex-wrap">
          <span className="text-[11px] font-medium bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
            {client.regime}
          </span>
          <span className="text-[12px] text-gray-500">{client.wilaya}</span>
          <span className="text-[12px] text-gray-400">NIF: {client.nif}</span>
        </div>

        <p className="text-[13px] text-gray-400 mt-2.5">
          📞 {client.phone}
        </p>

        <div className="mt-3">
          <a
            href={`tel:${phoneClean}`}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-[10px] text-white font-bold text-[13px]"
            style={{ backgroundColor: '#16A34A' }}
          >
            <Phone size={16} />
            Appeler
          </a>
          <p className="text-[11px] text-gray-400 text-center mt-1.5">
            Message WhatsApp envoyé automatiquement
          </p>
        </div>

        <a
          href={`https://wa.me/${whatsappClean.replace(/^0/, '213')}?text=${encodeURIComponent(`Bonjour, pour votre dossier ${client.declarationLabel}, merci de nous faire parvenir les pièces manquantes. Cordialement.`)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full mt-2 flex items-center justify-center gap-2 py-2.5 rounded-[10px] font-bold text-[13px]"
          style={{ border: '1.5px solid #25D366', color: '#25D366', backgroundColor: '#FFFFFF' }}
        >
          <MessageCircle size={16} />
          WhatsApp
        </a>

        <button
          onClick={() => onWhatsAppHistory(client.id)}
          className="w-full mt-2 flex items-center justify-center gap-2 py-2.5 rounded-[10px] font-bold text-[13px]"
          style={{ border: '1.5px solid #1e3a5f', color: '#1e3a5f', backgroundColor: '#FFFFFF' }}
        >
          <ClipboardList size={16} />
          Historique WhatsApp
        </button>
      </div>

      {/* Section 2: Checklist Pieces */}
      <div className="bg-white rounded-[14px] p-4 mt-3" style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
        <p className="text-[16px] font-bold" style={{ color: '#1e3a5f' }}>
          📁 Pièces requises
        </p>
        <p className="text-[13px] text-gray-500 mt-0.5">
          {receivedCount}/{client.piecesTotal} pièces reçues
        </p>

        <div className="w-full h-2 bg-gray-200 rounded mt-2.5">
          <div
            className="h-2 rounded transition-all"
            style={{
              backgroundColor: progressColor,
              width: `${(receivedCount / client.piecesTotal) * 100}%`,
            }}
          />
        </div>

        <div className="mt-3 space-y-2">
          {pieceNames.map((name, i) => {
            const checked = client.pieces[i];
            return (
              <button
                key={i}
                onClick={() => handlePieceToggle(i)}
                className="w-full flex items-center gap-3 py-2 text-left"
              >
                <span
                  className={`w-5 h-5 rounded flex items-center justify-center text-[12px] flex-shrink-0 ${
                    checked ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-400'
                  }`}
                >
                  {checked ? '✓' : ''}
                </span>
                <span
                  className={`text-[14px] ${checked ? 'line-through text-gray-400' : 'text-gray-700'}`}
                >
                  {name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Section 3: Declaration */}
      <div className="bg-white rounded-[14px] p-4 mt-3" style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
        <p className="text-[16px] font-bold" style={{ color: '#1e3a5f' }}>
          📋 Déclaration
        </p>
        <p className="text-[13px] text-gray-600 mt-1">
          {client.declarationLabel}{client.declarationForm ? ` — Formulaire ${client.declarationForm}` : ''}
        </p>

        {!allPieces && (
          <button
            disabled
            className="w-full mt-3 py-3 rounded-xl text-[14px] font-semibold bg-gray-100 text-gray-400 cursor-not-allowed"
          >
            ⏳ En attente des pièces
          </button>
        )}

        {allPieces && !client.declarationConfirmed && (
          <button
            onClick={handleDeclaration}
            className="w-full mt-3 py-3 rounded-xl text-[14px] font-bold text-white"
            style={{ backgroundColor: '#1e3a5f' }}
          >
            ✅ Confirmer la déclaration
          </button>
        )}

        {client.declarationConfirmed && client.declarationDate && (
          <div className="mt-3">
            <p className="text-[14px] font-semibold" style={{ color: '#16A34A' }}>
              ✅ Déclarée le {new Date(client.declarationDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
            <p className="text-[12px] text-gray-500 mt-0.5">
              📱 Confirmation envoyée au client
            </p>
          </div>
        )}
      </div>

      {/* Section 4: Echeance Info */}
      <div className="bg-white rounded-[14px] p-4 mt-3" style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
        <p className="text-[16px] font-bold" style={{ color: '#1e3a5f' }}>
          📅 Échéance
        </p>
        <p className="text-[13px] text-gray-600 mt-1">
          {client.declarationLabel}
        </p>
        <p className="text-[14px] font-medium mt-1">
          {new Date(client.deadline).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
        <p className="text-[13px] font-semibold mt-1" style={{ color: deadlineColor }}>
          {deadlinePrefix} Dans {days} jour{days > 1 ? 's' : ''}{days < 5 ? ' — URGENT' : ''}
        </p>
      </div>

      {/* Confirm Dialog */}
      {confirmDialog?.type === 'piece' && confirmDialog.pieceIndex !== undefined && (
        <ConfirmDialog
          title="✅ Confirmer réception"
          message={`Marquer "${pieceNames[confirmDialog.pieceIndex]}" comme reçu pour ${client.name} ?`}
          onConfirm={confirmPiece}
          onCancel={() => setConfirmDialog(null)}
        />
      )}

      {confirmDialog?.type === 'declaration' && (
        <ConfirmDialog
          title="✅ Confirmer la déclaration"
          message={`Voulez-vous confirmer que la déclaration de ${client.name} a bien été effectuée ?`}
          onConfirm={confirmDeclaration}
          onCancel={() => setConfirmDialog(null)}
        />
      )}

      {showEdit && (
        <EditModal
          client={client}
          onSave={handleEditSave}
          onClose={() => setShowEdit(false)}
        />
      )}
    </div>
  );
}
