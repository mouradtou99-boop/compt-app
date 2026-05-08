import { useState, useMemo } from 'react';
import BackButton from '../components/BackButton';
import { WILAYAS, getPiecesForRegime, getDeclarationTypeForRegime } from '../data/clients';
import type { Client, RegimeType } from '../data/clients';

interface AddClientPageProps {
  onBack: () => void;
  onAdd: (client: Client) => void;
}

function getDefaultDeadline(regime: RegimeType): string {
  const now = new Date();
  if (regime === 'TVA') {
    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 20);
    return nextMonth.toISOString().split('T')[0];
  } else if (regime === 'IRG' || regime === 'IBS') {
    return `${now.getFullYear() + 1}-04-30`;
  } else {
    const y = now.getMonth() >= 6 ? now.getFullYear() + 1 : now.getFullYear();
    return `${y}-06-30`;
  }
}

export default function AddClientPage({ onBack, onAdd }: AddClientPageProps) {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    whatsapp: '',
    sameAsPhone: true,
    regime: 'TVA' as RegimeType,
    frequency: 'mensuelle' as 'mensuelle' | 'trimestrielle' | 'annuelle',
    nif: '',
    nis: '',
    wilaya: 'Alger',
    deadline: getDefaultDeadline('TVA'),
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const regimePieces = useMemo(() => getPiecesForRegime(form.regime), [form.regime]);
  const declarationType = useMemo(() => getDeclarationTypeForRegime(form.regime), [form.regime]);

  function update(partial: Partial<typeof form>) {
    setForm((prev) => {
      const next = { ...prev, ...partial };
      if (partial.regime && partial.regime !== prev.regime) {
        next.deadline = getDefaultDeadline(partial.regime);
        next.frequency = partial.regime === 'TVA' ? 'mensuelle' : 'annuelle';
      }
      return next;
    });
  }

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'Nom requis';
    if (!form.phone.trim()) e.phone = 'Téléphone requis';
    else if (!/^0[5-7]\d{2}\s?\d{3}\s?\d{3}$/.test(form.phone.replace(/\s/g, '').replace(/^(0)/, '0$1'))) {
      const digits = form.phone.replace(/\s/g, '');
      if (!/^0[5-7]\d{8}$/.test(digits)) e.phone = 'Format : 07XX XXX XXX';
    }
    if (!form.sameAsPhone && !form.whatsapp.trim()) e.whatsapp = 'WhatsApp requis';
    if (!form.nif.trim()) e.nif = 'NIF requis';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit() {
    if (!validate()) return;
    setSubmitting(true);

    setTimeout(() => {
      const piecesTotal = regimePieces.length;
      const declarationLabel = form.regime === 'TVA'
        ? `TVA ${new Date().toLocaleDateString('fr-FR', { month: 'long' })} ${new Date().getFullYear()}`
        : form.regime === 'IRG'
        ? `IRG ${new Date().getFullYear()}`
        : form.regime === 'IBS'
        ? `IBS ${new Date().getFullYear()}`
        : `IFU ${new Date().getFullYear()}`;

      const newClient: Client = {
        id: Date.now().toString(),
        name: form.name.trim(),
        phone: form.phone.trim(),
        whatsapp: form.sameAsPhone ? form.phone.trim() : form.whatsapp.trim(),
        regime: form.regime,
        nif: form.nif.trim(),
        nis: form.nis.trim(),
        wilaya: form.wilaya,
        declarationLabel,
        declarationForm: declarationType?.form || '',
        piecesReceived: 0,
        piecesTotal,
        pieces: Array(piecesTotal).fill(false),
        deadline: form.deadline,
        declarationConfirmed: false,
        declarationDate: null,
        frequency: form.frequency,
      };

      onAdd(newClient);
      setSubmitting(false);
    }, 400);
  }

  const inputClass = 'w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-[14px] outline-none focus:border-[#1e3a5f] transition-colors';
  const labelClass = 'text-[13px] font-semibold text-gray-700 mb-1 block';
  const errorClass = 'text-[11px] text-red-500 mt-0.5';

  return (
    <div className="px-4 pt-4 pb-6">
      <BackButton onBack={onBack} />
      <h2 className="text-[18px] font-bold mb-4" style={{ color: '#1e3a5f' }}>
        ➕ Nouveau client
      </h2>

      <div className="bg-white rounded-[14px] p-4 space-y-4" style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
        {/* Name */}
        <div>
          <label className={labelClass}>
            Nom du client <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            placeholder="SARL, EURL, EI..."
            value={form.name}
            onChange={(e) => update({ name: e.target.value })}
            className={inputClass}
          />
          {errors.name && <p className={errorClass}>{errors.name}</p>}
        </div>

        {/* Phone */}
        <div>
          <label className={labelClass}>
            Numéro WhatsApp <span className="text-red-500">*</span>
          </label>
          <input
            type="tel"
            placeholder="07XX XXX XXX"
            value={form.phone}
            onChange={(e) => update({ phone: e.target.value })}
            className={inputClass}
          />
          {errors.phone && <p className={errorClass}>{errors.phone}</p>}
        </div>

        {/* WhatsApp same as phone */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <button
              onClick={() => update({ sameAsPhone: !form.sameAsPhone })}
              className={`w-5 h-5 rounded border-2 flex items-center justify-center text-[12px] ${
                form.sameAsPhone
                  ? 'bg-[#1e3a5f] border-[#1e3a5f] text-white'
                  : 'bg-white border-gray-300'
              }`}
            >
              {form.sameAsPhone ? '✓' : ''}
            </button>
            <span className="text-[13px] text-gray-600">Même numéro pour WhatsApp</span>
          </div>
          {!form.sameAsPhone && (
            <div>
              <input
                type="tel"
                placeholder="07XX XXX XXX"
                value={form.whatsapp}
                onChange={(e) => update({ whatsapp: e.target.value })}
                className={inputClass}
              />
              {errors.whatsapp && <p className={errorClass}>{errors.whatsapp}</p>}
            </div>
          )}
        </div>

        {/* Regime */}
        <div>
          <label className={labelClass}>Régime fiscal</label>
          <select
            value={form.regime}
            onChange={(e) => update({ regime: e.target.value as RegimeType })}
            className={inputClass}
          >
            <option value="TVA">TVA (Régime Réel)</option>
            <option value="IRG">IRG/BIC</option>
            <option value="IFU">IFU</option>
            <option value="IBS">IBS</option>
          </select>
        </div>

        {/* Deadline */}
        <div>
          <label className={labelClass}>Échéance</label>
          <input
            type="date"
            value={form.deadline}
            onChange={(e) => update({ deadline: e.target.value })}
            className={inputClass}
          />
        </div>

        {/* Frequency */}
        <div>
          <label className={labelClass}>Fréquence</label>
          <div className="flex gap-3 flex-wrap">
            {(['mensuelle', 'trimestrielle', 'annuelle'] as const).map((freq) => (
              <button
                key={freq}
                onClick={() => update({ frequency: freq })}
                className="flex items-center gap-2 text-[13px]"
              >
                <span
                  className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                    form.frequency === freq ? 'border-[#1e3a5f]' : 'border-gray-300'
                  }`}
                >
                  {form.frequency === freq && (
                    <span className="w-2 h-2 rounded-full bg-[#1e3a5f]" />
                  )}
                </span>
                {freq.charAt(0).toUpperCase() + freq.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* NIF */}
        <div>
          <label className={labelClass}>
            NIF <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            placeholder="15 chiffres"
            value={form.nif}
            onChange={(e) => update({ nif: e.target.value })}
            className={inputClass}
          />
          {errors.nif && <p className={errorClass}>{errors.nif}</p>}
        </div>

        {/* NIS */}
        <div>
          <label className={labelClass}>NIS</label>
          <input
            type="text"
            placeholder="Optionnel"
            value={form.nis}
            onChange={(e) => update({ nis: e.target.value })}
            className={inputClass}
          />
        </div>

        {/* Wilaya */}
        <div>
          <label className={labelClass}>Wilaya</label>
          <select
            value={form.wilaya}
            onChange={(e) => update({ wilaya: e.target.value })}
            className={inputClass}
          >
            {WILAYAS.map((w) => (
              <option key={w} value={w}>{w}</option>
            ))}
          </select>
        </div>

        {/* Pieces preview */}
        <div>
          <label className={labelClass}>
            Pièces requises ({regimePieces.length})
          </label>
          <div className="bg-gray-50 rounded-xl p-3 space-y-1.5">
            {regimePieces.map((piece, i) => (
              <p key={i} className="text-[13px] text-gray-600">
                ☐ {piece}
              </p>
            ))}
          </div>
          {declarationType && (
            <p className="text-[11px] text-gray-400 mt-1.5">
              Formulaire {declarationType.form || 'N/A'} — Échéance : {declarationType.deadlineRule}
            </p>
          )}
        </div>

        {/* Buttons */}
        <div className="flex gap-3">
          <button
            onClick={onBack}
            className="flex-1 py-3.5 rounded-xl text-[14px] font-semibold border-2 border-gray-300 text-gray-600"
          >
            Annuler
          </button>
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="flex-1 py-3.5 rounded-xl text-[14px] font-bold text-white flex items-center justify-center gap-2"
            style={{ backgroundColor: submitting ? '#94A3B8' : '#1e3a5f' }}
          >
            {submitting ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Ajout...
              </>
            ) : (
              '✅ Ajouter'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
