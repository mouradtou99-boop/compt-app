import { useState, useCallback, useEffect } from 'react';
import Header from './components/Header';
import NavBar, { type TabId } from './components/NavBar';
import Onboarding, { hasSeenOnboarding } from './components/Onboarding';
import AccueilPage from './pages/AccueilPage';
import ClientsPage from './pages/ClientsPage';
import CalendrierFiscalPage from './pages/CalendrierFiscalPage';
import ParametresPage from './pages/ParametresPage';
import WhatsAppMessagesPage from './pages/WhatsAppMessagesPage';
import CommentCaMarchePage from './pages/CommentCaMarchePage';
import NotificationsPage from './pages/NotificationsPage';
import FicheClientPage from './pages/FicheClientPage';
import WhatsAppHistoryPage from './pages/WhatsAppHistoryPage';
import AddClientPage from './pages/AddClientPage';
import ArchivesPage from './pages/ArchivesPage';
import { clients as initialClients, INITIAL_ARCHIVES, getPiecesForRegime, getDeclarationTypeForRegime } from './data/clients';
import { getAlertCount } from './data/categories';
import type { Category } from './data/categories';
import type { Client, ArchivedDossier } from './data/clients';

type SubPage = 'whatsapp' | 'comment' | 'notifications' | 'fiche' | 'whatsapp-history' | 'add-client' | null;

function getNextDeadlineForClient(client: Client): string {
  const now = new Date();
  if (client.frequency === 'mensuelle') {
    const next = new Date(now.getFullYear(), now.getMonth() + 1, 20);
    return next.toISOString().split('T')[0];
  } else if (client.frequency === 'trimestrielle') {
    const next = new Date(now.getFullYear(), now.getMonth() + 3, 20);
    return next.toISOString().split('T')[0];
  } else {
    return `${now.getFullYear() + 1}-04-30`;
  }
}

function buildNextDeclarationLabel(client: Client): string {
  const now = new Date();
  if (client.regime === 'TVA') {
    return `TVA ${now.toLocaleDateString('fr-FR', { month: 'long' })} ${now.getFullYear()}`;
  } else if (client.regime === 'IRG') {
    return `IRG/BIC Exercice ${now.getFullYear()}`;
  } else if (client.regime === 'IBS') {
    return `IBS Exercice ${now.getFullYear()}`;
  } else {
    return `IFU Exercice ${now.getFullYear()}`;
  }
}

function App() {
  const [activeTab, setActiveTab] = useState<TabId>('accueil');
  const [subPage, setSubPage] = useState<SubPage>(null);
  const [clientFilter, setClientFilter] = useState<Category | null>(null);
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [clientsList, setClientsList] = useState<Client[]>(initialClients);
  const [archives, setArchives] = useState<ArchivedDossier[]>(INITIAL_ARCHIVES);
  const [toast, setToast] = useState<string | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(!hasSeenOnboarding());

  useEffect(() => {
    if (showOnboarding) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }, [showOnboarding]);

  const alertCount = getAlertCount(clientsList);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }, []);

  // Archive a declared client and recreate fresh dossier for current month
  const archiveAndRecreate = useCallback((client: Client) => {
    if (!client.declarationConfirmed || !client.declarationDate) return;

    const deadlineDate = new Date(client.deadline);
    const now = new Date();
    const deadlineMonthPassed =
      deadlineDate.getFullYear() < now.getFullYear() ||
      (deadlineDate.getFullYear() === now.getFullYear() && deadlineDate.getMonth() < now.getMonth());

    if (!deadlineMonthPassed) return;

    const archiveEntry: ArchivedDossier = {
      id: `arch-${Date.now()}-${client.id}`,
      clientId: client.id,
      clientName: client.name,
      regime: client.regime,
      declarationLabel: client.declarationLabel,
      declarationForm: client.declarationForm,
      declarationDate: client.declarationDate,
      deadline: client.deadline,
      wilaya: client.wilaya,
    };

    const piecesTotal = getPiecesForRegime(client.regime).length;
    const decType = getDeclarationTypeForRegime(client.regime);
    const freshClient: Client = {
      ...client,
      declarationLabel: buildNextDeclarationLabel(client),
      declarationForm: decType?.form || '',
      piecesReceived: 0,
      piecesTotal,
      pieces: Array(piecesTotal).fill(false),
      deadline: getNextDeadlineForClient(client),
      declarationConfirmed: false,
      declarationDate: null,
    };

    setArchives((prev) => [...prev, archiveEntry]);
    setClientsList((prev) => prev.map((c) => (c.id === client.id ? freshClient : c)));
  }, []);

  const handleCategoryTap = useCallback((category: Category) => {
    setClientFilter(category);
    setActiveTab('clients');
    setSubPage(null);
  }, []);

  const handleBellClick = useCallback(() => {
    setSubPage('notifications');
  }, []);

  const handleWhatsAppTap = useCallback(() => {
    setSubPage('whatsapp');
  }, []);

  const handleCommentTap = useCallback(() => {
    setSubPage('comment');
  }, []);

  const handleClientTap = useCallback((clientId: string) => {
    setSelectedClientId(clientId);
    setSubPage('fiche');
  }, []);

  const handleAddClient = useCallback(() => {
    setSubPage('add-client');
  }, []);

  const handleWhatsAppHistory = useCallback((clientId: string) => {
    setSelectedClientId(clientId);
    setSubPage('whatsapp-history');
  }, []);

  const handleBackFromSub = useCallback(() => {
    setSubPage(null);
    setSelectedClientId(null);
  }, []);

  const handleTabChange = useCallback((tab: TabId) => {
    setActiveTab(tab);
    setSubPage(null);
    setClientFilter(null);
    setSelectedClientId(null);
  }, []);

  const handleUpdateClient = useCallback((updated: Client) => {
    setClientsList((prev) =>
      prev.map((c) => (c.id === updated.id ? updated : c))
    );
  }, []);

  const handleDeclared = useCallback((clientName: string) => {
    showToast(`Déclaration confirmée — ${clientName} transféré vers Déclarés`);
    setTimeout(() => {
      setSubPage(null);
      setSelectedClientId(null);
    }, 500);
  }, [showToast]);

  // When a client is marked declared from fiche page, also check if archive/recreate needed
  const handleUpdateClientWithArchive = useCallback((updated: Client) => {
    setClientsList((prev) =>
      prev.map((c) => (c.id === updated.id ? updated : c))
    );
    // If just confirmed declaration, check if deadline month has passed
    if (updated.declarationConfirmed && updated.declarationDate) {
      setTimeout(() => archiveAndRecreate(updated), 800);
    }
  }, [archiveAndRecreate]);

  const handleMarkExpiredDeclared = useCallback((clientId: string) => {
    const client = clientsList.find((c) => c.id === clientId);
    if (!client) return;
    const now = new Date().toISOString().split('T')[0];
    const updated: Client = { ...client, declarationConfirmed: true, declarationDate: now };
    setClientsList((prev) => prev.map((c) => (c.id === clientId ? updated : c)));

    // Archive and recreate since deadline has already passed
    const archiveEntry: ArchivedDossier = {
      id: `arch-${Date.now()}-${clientId}`,
      clientId: client.id,
      clientName: client.name,
      regime: client.regime,
      declarationLabel: client.declarationLabel,
      declarationForm: client.declarationForm,
      declarationDate: now,
      deadline: client.deadline,
      wilaya: client.wilaya,
    };
    const piecesTotal = getPiecesForRegime(client.regime).length;
    const decType = getDeclarationTypeForRegime(client.regime);
    const freshClient: Client = {
      ...client,
      declarationLabel: buildNextDeclarationLabel(client),
      declarationForm: decType?.form || '',
      piecesReceived: 0,
      piecesTotal,
      pieces: Array(piecesTotal).fill(false),
      deadline: getNextDeadlineForClient(client),
      declarationConfirmed: false,
      declarationDate: null,
    };
    setArchives((prev) => [...prev, archiveEntry]);
    setClientsList((prev) => prev.map((c) => (c.id === clientId ? freshClient : c)));
    showToast(`Déclaration confirmée — dossier archivé, nouveau dossier créé`);
  }, [clientsList, showToast]);

  const handleRelancer = useCallback((clientId: string) => {
    showToast(`Message de relance envoyé`);
  }, [showToast]);

  const handleAddNewClient = useCallback((client: Client) => {
    setClientsList((prev) => [...prev, client]);
    showToast('Client ajouté avec succès');
    setTimeout(() => {
      setSubPage(null);
      setActiveTab('clients');
      setClientFilter(null);
    }, 500);
  }, [showToast]);

  const selectedClient = selectedClientId
    ? clientsList.find((c) => c.id === selectedClientId) ?? null
    : null;

  const wrapper = (children: React.ReactNode) => (
    <div className="min-h-screen" style={{ backgroundColor: '#F0F4F8' }}>
      <div className="mx-auto max-w-[390px] min-h-screen flex flex-col">
        {children}
      </div>
    </div>
  );

  // Onboarding overlay
  if (showOnboarding) {
    return wrapper(
      <>
        <Header alertCount={alertCount} onBellClick={handleBellClick} />
        <NavBar activeTab={activeTab} onTabChange={handleTabChange} />
        <main className="flex-1 overflow-y-auto relative">
          <AccueilPage
            clients={clientsList}
            onCategoryTap={handleCategoryTap}
            onClientTap={handleClientTap}
            onWhatsAppTap={handleWhatsAppTap}
            onCommentTap={handleCommentTap}
            onMarkDeclared={handleMarkExpiredDeclared}
            onRelancer={handleRelancer}
          />
        </main>
        <Onboarding onClose={() => setShowOnboarding(false)} />
      </>
    );
  }

  // Sub-page rendering
  if (subPage === 'notifications') {
    return wrapper(
      <main className="flex-1 overflow-y-auto">
        <NotificationsPage clients={clientsList} onBack={handleBackFromSub} onClientTap={handleClientTap} />
      </main>
    );
  }

  if (subPage === 'whatsapp') {
    return wrapper(
      <main className="flex-1 overflow-y-auto">
        <WhatsAppMessagesPage onBack={handleBackFromSub} />
      </main>
    );
  }

  if (subPage === 'comment') {
    return wrapper(
      <main className="flex-1 overflow-y-auto">
        <CommentCaMarchePage onBack={handleBackFromSub} />
      </main>
    );
  }

  if (subPage === 'fiche' && selectedClient) {
    return wrapper(
      <main className="flex-1 overflow-y-auto">
        <FicheClientPage
          client={selectedClient}
          onBack={handleBackFromSub}
          onWhatsAppHistory={handleWhatsAppHistory}
          onUpdateClient={handleUpdateClientWithArchive}
          onDeclared={handleDeclared}
        />
      </main>
    );
  }

  if (subPage === 'whatsapp-history' && selectedClientId) {
    return wrapper(
      <main className="flex-1 overflow-y-auto">
        <WhatsAppHistoryPage
          clientId={selectedClientId}
          onBack={handleBackFromSub}
        />
      </main>
    );
  }

  if (subPage === 'add-client') {
    return wrapper(
      <main className="flex-1 overflow-y-auto">
        <AddClientPage
          onBack={handleBackFromSub}
          onAdd={handleAddNewClient}
        />
      </main>
    );
  }

  // Main tab pages
  return (
    <div className="min-h-screen" style={{ backgroundColor: '#F0F4F8' }}>
      <div className="mx-auto max-w-[390px] min-h-screen flex flex-col">
        <Header alertCount={alertCount} onBellClick={handleBellClick} />
        <NavBar activeTab={activeTab} onTabChange={handleTabChange} />
        <main className="flex-1 overflow-y-auto relative">
          {toast && (
            <div className="absolute top-3 left-0 right-0 z-50 flex justify-center px-4">
              <div className="bg-green-600 text-white text-[13px] font-semibold px-4 py-2.5 rounded-xl shadow-lg text-center max-w-[360px]">
                {toast}
              </div>
            </div>
          )}

          {activeTab === 'accueil' ? (
            <AccueilPage
              clients={clientsList}
              onCategoryTap={handleCategoryTap}
              onClientTap={handleClientTap}
              onWhatsAppTap={handleWhatsAppTap}
              onCommentTap={handleCommentTap}
              onMarkDeclared={handleMarkExpiredDeclared}
              onRelancer={handleRelancer}
            />
          ) : activeTab === 'clients' ? (
            <ClientsPage
              clients={clientsList}
              filter={clientFilter}
              onClientTap={handleClientTap}
              onAddClient={handleAddClient}
            />
          ) : activeTab === 'echeances' ? (
            <CalendrierFiscalPage clients={clientsList} onClientTap={handleClientTap} />
          ) : activeTab === 'archives' ? (
            <ArchivesPage archives={archives} />
          ) : (
            <ParametresPage />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
