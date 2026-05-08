import { useState, useEffect, useCallback } from 'react';
import { ChevronDown, ChevronUp, CheckCircle, Eye, EyeOff, Phone } from 'lucide-react';

type PhonePickerStep = 'picker' | 'comptable' | 'client';

export default function ParametresPage() {
  const [notifJ15, setNotifJ15] = useState(true);
  const [notifJ8, setNotifJ8] = useState(true);
  const [notifJ5, setNotifJ5] = useState(false);
  const [notifJ3Internal, setNotifJ3Internal] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [compactCards, setCompactCards] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  const [phonePickerStep, setPhonePickerStep] = useState<PhonePickerStep | null>(null);
  const [editPhone, setEditPhone] = useState('');
  const [phoneError, setPhoneError] = useState('');

  const [currentComptablePhone, setCurrentComptablePhone] = useState(
    () => localStorage.getItem('waqti_phone_comptable') || '0550123456'
  );
  const [currentClientPhone, setCurrentClientPhone] = useState(
    () => localStorage.getItem('waqti_phone_client') || ''
  );

  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    if (showToast) {
      const t = setTimeout(() => { setShowToast(false); setToastMessage(''); }, 2500);
      return () => clearTimeout(t);
    }
  }, [showToast]);

  function openPhonePicker() {
    setPhonePickerStep('picker');
    setPhoneError('');
  }

  function closePhoneModal() {
    setPhonePickerStep(null);
    setEditPhone('');
    setPhoneError('');
  }

  function openComptableEdit() {
    setEditPhone(currentComptablePhone);
    setPhoneError('');
    setPhonePickerStep('comptable');
  }

  function openClientEdit() {
    setEditPhone(currentClientPhone);
    setPhoneError('');
    setPhonePickerStep('client');
  }

  function handlePhoneSave() {
    const trimmed = editPhone.trim();
    if (!/^0[5-7]\d{8}$/.test(trimmed)) {
      setPhoneError('Format attendu : 05/06/07 suivi de 8 chiffres');
      return;
    }
    if (phonePickerStep === 'comptable') {
      localStorage.setItem('waqti_phone_comptable', trimmed);
      setCurrentComptablePhone(trimmed);
      setToastMessage('Numéro comptable mis à jour');
    } else {
      localStorage.setItem('waqti_phone_client', trimmed);
      setCurrentClientPhone(trimmed);
      setToastMessage('Numéro client mis à jour');
    }
    closePhoneModal();
    setShowToast(true);
  }

  const closePasswordModal = useCallback(() => {
    setShowPasswordModal(false);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setShowCurrentPw(false);
    setShowNewPw(false);
    setShowConfirmPw(false);
    setPasswordError('');
  }, []);

  function handlePasswordConfirm() {
    if (newPassword.length < 8) {
      setPasswordError('Le mot de passe doit contenir au moins 8 caractères');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('Les mots de passe ne correspondent pas');
      return;
    }
    localStorage.setItem('waqti_password', newPassword);
    closePasswordModal();
    setToastMessage('Mot de passe mis à jour');
    setShowToast(true);
  }

  function Toggle({ value, onToggle, disabled }: { value: boolean; onToggle: () => void; disabled?: boolean }) {
    return (
      <button
        onClick={disabled ? undefined : onToggle}
        disabled={disabled}
        className="w-11 h-6 rounded-full relative transition-colors flex-shrink-0"
        style={{ backgroundColor: disabled ? '#E5E7EB' : value ? '#1e3a5f' : '#D1D5DB', cursor: disabled ? 'not-allowed' : 'pointer' }}
      >
        <span
          className="absolute top-0.5 w-5 h-5 rounded-full shadow transition-all"
          style={{ left: value ? '22px' : '2px', backgroundColor: disabled ? '#D1D5DB' : '#FFFFFF' }}
        />
      </button>
    );
  }

  const sectionClass = 'bg-white rounded-[14px] p-4';
  const sectionShadow = { boxShadow: '0 2px 8px rgba(0,0,0,0.08)' };

  const phoneModalTitle = phonePickerStep === 'comptable' ? 'Modifier le numéro comptable' : 'Modifier le numéro client';
  const phoneModalCurrent = phonePickerStep === 'comptable' ? currentComptablePhone : currentClientPhone;

  return (
    <div className="px-4 pt-4 pb-6">
      <h2 className="text-[18px] font-bold" style={{ color: '#1e3a5f' }}>
        Paramètres
      </h2>

      <div className="mt-4 space-y-3">
        {/* Section 1: Notifications WhatsApp */}
        <div className={sectionClass} style={sectionShadow}>
          <p className="text-[15px] font-bold" style={{ color: '#1e3a5f' }}>
            Notifications WhatsApp
          </p>
          <div className="mt-3 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex-1 min-w-0">
                <span className="text-[13px] text-gray-700">J-15 : Demande de pièces initiale</span>
                <p className="text-[11px] text-gray-400 mt-0.5">Premier contact client pour collecte des documents</p>
              </div>
              <Toggle value={notifJ15} onToggle={() => setNotifJ15(!notifJ15)} />
            </div>
            <div className="flex items-center justify-between gap-3">
              <div className="flex-1 min-w-0">
                <span className="text-[13px] text-gray-700">J-8 : Rappel pièces manquantes</span>
                <p className="text-[11px] text-gray-400 mt-0.5">Relance si des pièces sont toujours manquantes</p>
              </div>
              <Toggle value={notifJ8} onToggle={() => setNotifJ8(!notifJ8)} />
            </div>
            <div className="flex items-center justify-between gap-3">
              <div className="flex-1 min-w-0">
                <span className="text-[13px] text-gray-700">J-5 : Message urgent</span>
                <p className="text-[11px] text-gray-400 mt-0.5">Alerte urgente si échéance imminente et pièces manquantes</p>
              </div>
              <Toggle value={notifJ5} onToggle={() => setNotifJ5(!notifJ5)} />
            </div>
            <div className="flex items-center justify-between gap-3">
              <div className="flex-1 min-w-0">
                <span className="text-[13px] text-gray-700">J-3 : Notification interne comptable</span>
                <p className="text-[11px] text-gray-400 mt-0.5">Alerte personnelle si les pièces sont toujours manquantes à J-3</p>
              </div>
              <Toggle value={notifJ3Internal} onToggle={() => setNotifJ3Internal(!notifJ3Internal)} />
            </div>
          </div>
        </div>

        {/* Section 2: Interface */}
        <div className={sectionClass} style={sectionShadow}>
          <p className="text-[15px] font-bold" style={{ color: '#1e3a5f' }}>
            Interface
          </p>
          <div className="mt-3 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex-1 min-w-0">
                <span className="text-[13px] text-gray-400">Mode sombre</span>
                <p className="text-[11px] text-gray-400 mt-0.5">Bientôt disponible</p>
              </div>
              <Toggle value={darkMode} onToggle={() => setDarkMode(!darkMode)} disabled />
            </div>
            <div className="flex items-center justify-between gap-3">
              <div className="flex-1 min-w-0">
                <span className="text-[13px] text-gray-400">Compact cards</span>
                <p className="text-[11px] text-gray-400 mt-0.5">Bientôt disponible</p>
              </div>
              <Toggle value={compactCards} onToggle={() => setCompactCards(!compactCards)} disabled />
            </div>
          </div>
        </div>

        {/* Section 3: Compte */}
        <div className={sectionClass} style={sectionShadow}>
          <p className="text-[15px] font-bold" style={{ color: '#1e3a5f' }}>
            Compte
          </p>
          <div className="mt-2">
            <p className="text-[13px] text-gray-600">Comptable indépendant - Algérie</p>
          </div>
          <div className="mt-3 space-y-2">
            <button
              onClick={openPhonePicker}
              className="w-full py-2.5 rounded-xl text-[13px] font-semibold border-2 border-[#1e3a5f] text-[#1e3a5f]"
            >
              Mettre à jour téléphone
            </button>
            <button
              onClick={() => setShowPasswordModal(true)}
              className="w-full py-2.5 rounded-xl text-[13px] font-semibold border-2 border-gray-300 text-gray-600"
            >
              Changer mot de passe
            </button>
          </div>
        </div>

        {/* Section 4: Comment ça marche */}
        <div className={sectionClass} style={sectionShadow}>
          <button
            onClick={() => setShowGuide(!showGuide)}
            className="w-full flex items-center justify-between"
          >
            <p className="text-[15px] font-bold" style={{ color: '#1e3a5f' }}>
              Comment ça marche ?
            </p>
            {showGuide ? <ChevronUp size={18} className="text-gray-400" /> : <ChevronDown size={18} className="text-gray-400" />}
          </button>

          {showGuide && (
            <div className="mt-3 space-y-2.5">
              {[
                'Ajouter client → Fiche → Checklist pièces',
                'Waqti envoie des messages WhatsApp automatiquement',
                'Client répond → cochez les pièces reçues',
                'Bouton "Confirmer" → passe en "Déclaré"',
              ].map((step, i) => (
                <div key={i}>
                  <div className="flex items-start gap-3">
                    <span
                      className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-white text-[11px] font-bold"
                      style={{ backgroundColor: '#1e3a5f' }}
                    >
                      {i + 1}
                    </span>
                    <p className="text-[13px] text-gray-600 leading-snug pt-0.5">{step}</p>
                  </div>
                  {i === 1 && (
                    <div className="ml-9 mt-2">
                      <div className="bg-gray-50 rounded-lg px-3 py-2">
                        <p className="text-[12px] text-gray-700 whitespace-pre-line leading-snug">
{`Calendrier des envois WhatsApp :
 • J-15 : Demande de pièces initiale
 • J-8  : Rappel pièces manquantes
 • J-5  : Message urgent`}
                        </p>
                      </div>
                      <p className="text-[11px] text-gray-500 mt-2 leading-snug italic">
                        Si à J-3 les pièces sont toujours manquantes, vous recevez automatiquement une notification d'alerte.
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Phone picker — choose type */}
      {phonePickerStep === 'picker' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-6"
          onClick={closePhoneModal}
        >
          <div
            className="w-full max-w-[320px] bg-white rounded-2xl overflow-hidden"
            style={{ boxShadow: '0 8px 32px rgba(0,0,0,0.18)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 pt-5 pb-3">
              <p className="text-[16px] font-bold text-center" style={{ color: '#1e3a5f' }}>
                Mettre à jour téléphone
              </p>
              <p className="text-[12px] text-gray-400 text-center mt-1">
                Choisissez le numéro à modifier
              </p>
            </div>
            <div className="px-4 pb-5 space-y-2.5 mt-1">
              <button
                onClick={openComptableEdit}
                className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-left transition-colors"
                style={{ backgroundColor: '#F0F4F8', border: '1.5px solid #d1dce8' }}
              >
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: '#1e3a5f' }}
                >
                  <Phone size={16} color="#FFFFFF" />
                </div>
                <div>
                  <p className="text-[14px] font-bold" style={{ color: '#1e3a5f' }}>Téléphone comptable</p>
                  <p className="text-[12px] text-gray-400 mt-0.5">{currentComptablePhone || 'Non défini'}</p>
                </div>
              </button>
              <button
                onClick={openClientEdit}
                className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-left transition-colors"
                style={{ backgroundColor: '#F0F4F8', border: '1.5px solid #d1dce8' }}
              >
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: '#16A34A' }}
                >
                  <Phone size={16} color="#FFFFFF" />
                </div>
                <div>
                  <p className="text-[14px] font-bold" style={{ color: '#1e3a5f' }}>Téléphone client</p>
                  <p className="text-[12px] text-gray-400 mt-0.5">{currentClientPhone || 'Non défini'}</p>
                </div>
              </button>
              <button
                onClick={closePhoneModal}
                className="w-full py-2.5 rounded-xl text-[13px] font-semibold text-gray-500 mt-1"
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Phone edit dialog */}
      {(phonePickerStep === 'comptable' || phonePickerStep === 'client') && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-6"
          onClick={closePhoneModal}
        >
          <div
            className="w-full max-w-[320px] bg-white rounded-2xl overflow-hidden"
            style={{ boxShadow: '0 8px 32px rgba(0,0,0,0.18)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 pt-5 pb-2">
              <p className="text-[16px] font-bold text-center" style={{ color: '#1e3a5f' }}>
                {phoneModalTitle}
              </p>
            </div>
            <div className="px-5 pb-5 mt-3 space-y-3">
              <div>
                <label className="text-[12px] text-gray-500 font-medium block mb-1">Numéro actuel</label>
                <div
                  className="w-full px-3 py-2.5 rounded-xl text-[13px] text-gray-400"
                  style={{ backgroundColor: '#F3F4F6', border: '1px solid #E5E7EB' }}
                >
                  {phoneModalCurrent || 'Non défini'}
                </div>
              </div>
              <div>
                <label className="text-[12px] text-gray-500 font-medium block mb-1">Nouveau numéro</label>
                <input
                  type="tel"
                  value={editPhone}
                  onChange={(e) => { setEditPhone(e.target.value); setPhoneError(''); }}
                  placeholder="0XXXXXXXXX"
                  autoFocus
                  className="w-full px-3 py-2.5 rounded-xl text-[13px] text-gray-800 border border-gray-300 focus:outline-none focus:border-[#1e3a5f] focus:ring-1 focus:ring-[#1e3a5f]/30"
                />
                {phoneError && <p className="text-[11px] text-red-500 mt-1">{phoneError}</p>}
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  onClick={closePhoneModal}
                  className="flex-1 py-2.5 rounded-xl text-[13px] font-semibold border-2 border-gray-200 text-gray-500"
                >
                  Annuler
                </button>
                <button
                  onClick={handlePhoneSave}
                  className="flex-1 py-2.5 rounded-xl text-[13px] font-semibold text-white flex items-center justify-center gap-1.5"
                  style={{ backgroundColor: '#1e3a5f' }}
                >
                  Enregistrer <CheckCircle size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Password update modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-6" onClick={closePasswordModal}>
          <div
            className="w-full max-w-[320px] bg-white rounded-2xl overflow-hidden"
            style={{ boxShadow: '0 8px 32px rgba(0,0,0,0.18)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 pt-5 pb-2">
              <p className="text-[16px] font-bold text-center" style={{ color: '#1e3a5f' }}>
                Changer mot de passe
              </p>
            </div>
            <div className="px-5 pb-5 mt-3 space-y-3">
              <div>
                <label className="text-[12px] text-gray-500 font-medium block mb-1">Mot de passe actuel</label>
                <div className="relative">
                  <input
                    type={showCurrentPw ? 'text' : 'password'}
                    value={currentPassword}
                    onChange={(e) => { setCurrentPassword(e.target.value); setPasswordError(''); }}
                    className="w-full px-3 py-2.5 pr-10 rounded-xl text-[13px] text-gray-800 border border-gray-300 focus:outline-none focus:border-[#1e3a5f] focus:ring-1 focus:ring-[#1e3a5f]/30"
                  />
                  <button type="button" onClick={() => setShowCurrentPw(!showCurrentPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                    {showCurrentPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="text-[12px] text-gray-500 font-medium block mb-1">Nouveau mot de passe</label>
                <div className="relative">
                  <input
                    type={showNewPw ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => { setNewPassword(e.target.value); setPasswordError(''); }}
                    className={`w-full px-3 py-2.5 pr-10 rounded-xl text-[13px] text-gray-800 border focus:outline-none focus:ring-1 ${passwordError ? 'border-red-400 focus:border-red-400 focus:ring-red-400/30' : 'border-gray-300 focus:border-[#1e3a5f] focus:ring-[#1e3a5f]/30'}`}
                  />
                  <button type="button" onClick={() => setShowNewPw(!showNewPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                    {showNewPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="text-[12px] text-gray-500 font-medium block mb-1">Confirmer nouveau</label>
                <div className="relative">
                  <input
                    type={showConfirmPw ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => { setConfirmPassword(e.target.value); setPasswordError(''); }}
                    className={`w-full px-3 py-2.5 pr-10 rounded-xl text-[13px] text-gray-800 border focus:outline-none focus:ring-1 ${passwordError ? 'border-red-400 focus:border-red-400 focus:ring-red-400/30' : 'border-gray-300 focus:border-[#1e3a5f] focus:ring-[#1e3a5f]/30'}`}
                  />
                  <button type="button" onClick={() => setShowConfirmPw(!showConfirmPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                    {showConfirmPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              {passwordError && <p className="text-[11px] text-red-500">{passwordError}</p>}
              <div className="flex gap-2 pt-1">
                <button
                  onClick={closePasswordModal}
                  className="flex-1 py-2.5 rounded-xl text-[13px] font-semibold border-2 border-gray-200 text-gray-500"
                >
                  Annuler
                </button>
                <button
                  onClick={handlePasswordConfirm}
                  className="flex-1 py-2.5 rounded-xl text-[13px] font-semibold text-white flex items-center justify-center gap-1.5"
                  style={{ backgroundColor: '#1e3a5f' }}
                >
                  Confirmer <CheckCircle size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {showToast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl bg-gray-800 text-white text-[13px] font-medium shadow-lg animate-toast-in whitespace-nowrap">
          {toastMessage}
        </div>
      )}
    </div>
  );
}
