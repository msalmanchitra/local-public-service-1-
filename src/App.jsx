import { useState, useEffect, useMemo } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { TRANSLATIONS, SERVICES_DATA, INITIAL_TICKETS } from './data/civicData';
import TopUtilityBar from './components/TopUtilityBar';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import ServicesGrid from './components/ServicesGrid';
import LiveTracker from './components/LiveTracker';
import NoticeBoardSection from './components/NoticeBoardSection';
import MohallaPulse from './components/MohallaPulse';
import TransparencyDashboard from './components/TransparencyDashboard';
import EmergencyDirectory from './components/EmergencyDirectory';
import ReportIssueModal from './components/ReportIssueModal';
import SubmissionSuccessModal from './components/SubmissionSuccessModal';
import AICivicAssistant from './components/AICivicAssistant';
import WorkerRegisterModal from './components/WorkerRegisterModal';
import WorkersDirectory from './components/WorkersDirectory';
import WorkerChatModal from './components/WorkerChatModal';
import AdminLogin from './components/AdminLogin';
import AdminPanel from './components/AdminPanel';
import Footer from './components/Footer';

function readStoredArray(key) {
  try {
    const stored = localStorage.getItem(key);
    const parsed = stored ? JSON.parse(stored) : [];
    return Array.isArray(parsed)
      ? parsed.filter((worker) =>
        worker &&
        typeof worker.id === 'string' &&
        typeof worker.name === 'string' &&
        typeof worker.phone === 'string' &&
        typeof worker.skill === 'string' &&
        typeof worker.area === 'string' &&
        ['pending', 'approved', 'rejected'].includes(worker.status) &&
        Number.isFinite(Number(worker.experience)) &&
        Number.isFinite(Number(worker.fee)) &&
        (!worker.photo || typeof worker.photo === 'string')
      )
      : [];
  } catch {
    return [];
  }
}

function readStoredObject(key) {
  try {
    const stored = localStorage.getItem(key);
    const parsed = stored ? JSON.parse(stored) : {};
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return Object.fromEntries(
      Object.entries(parsed)
        .filter(([, messages]) => Array.isArray(messages))
        .map(([workerId, messages]) => [
          workerId,
          messages.filter((message) =>
            message &&
            typeof message.id === 'string' &&
            typeof message.text === 'string' &&
            typeof message.sentAt === 'string'
          )
        ])
    );
  } catch {
    return {};
  }
}

function readAdminSession() {
  try {
    return sessionStorage.getItem('civicpulse_admin_authenticated') === 'true';
  } catch {
    return false;
  }
}

function createTicket(report, usedIds) {
  let suffix = Math.floor(1150 + Math.random() * 800);
  let id = `CP-2026-${suffix}`;
  while (usedIds.has(id)) {
    suffix += 1;
    id = `CP-2026-${suffix}`;
  }
  usedIds.add(id);

  return {
    id,
    title: report.title,
    department: report.department,
    priority: report.priority,
    location: report.location,
    gps: report.gps,
    details: report.details,
    photoUrl: report.photoUrl,
    submittedAt: 'Just Now',
    statusStep: 1,
    statusLabel: 'Submitted',
    officerNote: 'Ticket received by central dispatch. QR verification generated.'
  };
}

export default function App() {
  const [lang, setLang] = useState('en');
  const [route, setRoute] = useState(() => window.location.pathname);
  const [adminAuthenticated, setAdminAuthenticated] = useState(readAdminSession);
  const [workers, setWorkers] = useState(() => readStoredArray('civic_workers'));
  const [workerChats, setWorkerChats] = useState(() => readStoredObject('civic_worker_chats'));
  const [workerRegistrationOpen, setWorkerRegistrationOpen] = useState(false);
  const [activeChatWorker, setActiveChatWorker] = useState(null);
  const [largeFont, setLargeFont] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [searchQuery, setSearchQuery] = useState('');

  const [tickets, setTickets] = useState(() => {
    try {
      const saved = localStorage.getItem('civic_tickets');
      return saved ? JSON.parse(saved) : INITIAL_TICKETS;
    } catch {
      return INITIAL_TICKETS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('civic_tickets', JSON.stringify(tickets));
    } catch {
      // ignore storage errors
    }
  }, [tickets]);

  const [activeTicketId, setActiveTicketId] = useState(() => tickets[0]?.id || INITIAL_TICKETS[0].id);
  const [modalOpen, setModalOpen] = useState(false);
  const [multiIssueMode, setMultiIssueMode] = useState(false);
  const [modalDept, setModalDept] = useState(SERVICES_DATA[0].title);
  const [modalLocation, setModalLocation] = useState('');
  const [submittedTicket, setSubmittedTicket] = useState(null);
  const [toastMsg, setToastMsg] = useState('');

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    const handlePopState = () => setRoute(window.location.pathname);
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (nextRoute) => {
    window.history.pushState({}, '', nextRoute);
    setRoute(nextRoute);
    window.scrollTo(0, 0);
  };

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3200);
  };

  const persistWorkers = (nextWorkers) => {
    try {
      localStorage.setItem('civic_workers', JSON.stringify(nextWorkers));
      setWorkers(nextWorkers);
      return true;
    } catch (error) {
      const message = error?.name === 'QuotaExceededError'
        ? 'Browser storage is full. Remove a large photo and try again.'
        : 'Could not save worker data in this browser.';
      showToast(message);
      return false;
    }
  };

  const handleRegisterWorker = (worker) => {
    if (!persistWorkers([worker, ...workers])) return false;
    setWorkerRegistrationOpen(false);
    showToast('Worker application submitted and is pending admin approval.');
    return true;
  };

  const handleWorkerDecision = (workerId, status) => {
    const workerExists = workers.some((worker) => worker.id === workerId && worker.status === 'pending');
    if (!workerExists) {
      return false;
    }
    const nextWorkers = workers.map((worker) =>
      worker.id === workerId ? { ...worker, status } : worker
    );
    if (persistWorkers(nextWorkers)) {
      showToast(`Worker profile ${status}.`);
      return true;
    }
    return false;
  };

  const handleWorkerDelete = (workerId) => {
    const workerExists = workers.some((worker) => worker.id === workerId);
    if (!workerExists) return false;

    const nextWorkers = workers.filter((worker) => worker.id !== workerId);
    const nextChats = { ...workerChats };
    delete nextChats[workerId];
    const previousChats = JSON.stringify(workerChats);

    try {
      localStorage.setItem('civic_worker_chats', JSON.stringify(nextChats));
    } catch {
      showToast('Could not remove this worker chat from browser storage.');
      return false;
    }

    if (!persistWorkers(nextWorkers)) {
      try {
        localStorage.setItem('civic_worker_chats', previousChats);
      } catch {
        showToast('Worker data was not removed, and chat cleanup could not be rolled back.');
      }
      return false;
    }

    setWorkerChats(nextChats);
    showToast('Worker profile and local chat history deleted.');
    return true;
  };

  const handleAdminAuthenticated = () => {
    try {
      sessionStorage.setItem('civicpulse_admin_authenticated', 'true');
    } catch {
      return 'Could not save an admin session in this browser.';
    }
    setAdminAuthenticated(true);
    navigate('/admin-panel');
    return true;
  };

  const handleAdminLogout = () => {
    try {
      sessionStorage.removeItem('civicpulse_admin_authenticated');
    } catch {
      return false;
    }
    setAdminAuthenticated(false);
    navigate('/admin-login');
    return true;
  };

  const handleSendWorkerMessage = (workerId, text) => {
    const nextMessages = [
      ...(Array.isArray(workerChats[workerId]) ? workerChats[workerId] : []),
      { id: `message-${Date.now()}-${Math.floor(Math.random() * 10000)}`, text, sentAt: new Date().toISOString() }
    ];
    const nextChats = { ...workerChats, [workerId]: nextMessages };
    try {
      localStorage.setItem('civic_worker_chats', JSON.stringify(nextChats));
      setWorkerChats(nextChats);
      return true;
    } catch {
      showToast('Could not save this chat message in browser storage.');
      return false;
    }
  };

  const scrollToSection = (id) => {
    setActiveSection(id);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return SERVICES_DATA.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.titleUr.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const handleSelectService = (srv) => {
    setModalDept(srv.title);
    setModalLocation('');
    setMultiIssueMode(false);
    setModalOpen(true);
  };

  const handleSubmitTicket = (report) => {
    const usedIds = new Set(tickets.map((ticket) => ticket.id));
    const newTicket = createTicket(report, usedIds);
    setTickets((prev) => [newTicket, ...prev]);
    setActiveTicketId(newTicket.id);
    setSubmittedTicket(newTicket);
  };

  const handleSubmitTickets = (reports) => {
    const usedIds = new Set(tickets.map((ticket) => ticket.id));
    const newTickets = reports.map((report) => createTicket(report, usedIds));
    setTickets((prev) => [...newTickets, ...prev]);
    setActiveTicketId(newTickets[0].id);
    setSubmittedTicket(newTickets);
  };

  const handleRateTicket = (ticketId, rating) => {
    setTickets((prev) =>
      prev.map((tk) => (tk.id === ticketId ? { ...tk, rating } : tk))
    );
    showToast(`Thank you! Rated ${rating}/5 stars for ${ticketId}`);
  };

  if (route === '/admin-login' || (route === '/admin-panel' && !adminAuthenticated)) {
    return (
      <AdminLogin
        onAuthenticated={handleAdminAuthenticated}
        onBack={() => navigate('/')}
      />
    );
  }

  if (route === '/admin-panel') {
    return (
      <AdminPanel
        workers={workers}
        onDecision={handleWorkerDecision}
        onDelete={handleWorkerDelete}
        onLogout={handleAdminLogout}
        onViewPublic={() => navigate('/')}
      />
    );
  }

  return (
    <div className={`min-h-screen bg-slate-50 text-slate-900 font-sans ${largeFont ? 'text-[17px]' : 'text-base'}`}>
      <TopUtilityBar
        t={t}
        lang={lang}
        setLang={setLang}
        largeFont={largeFont}
        setLargeFont={setLargeFont}
        highContrast={highContrast}
        setHighContrast={setHighContrast}
      />

      <Navbar
        t={t}
        activeSection={activeSection}
        scrollToSection={scrollToSection}
        onJoinAsWorker={() => setWorkerRegistrationOpen(true)}
        onOpenModal={() => {
          setModalDept(SERVICES_DATA[0].title);
          setModalLocation('');
          setMultiIssueMode(false);
          setModalOpen(true);
        }}
      />

      <main>
        <HeroSection
          t={t}
          lang={lang}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          filteredServices={filteredServices}
          onSelectService={handleSelectService}
          highContrast={highContrast}
        />

        <ServicesGrid t={t} lang={lang} onSelectService={handleSelectService} />

        <WorkersDirectory
          workers={workers}
          onOpenChat={setActiveChatWorker}
        />

        <LiveTracker
          key={activeTicketId}
          t={t}
          tickets={tickets}
          activeTicketId={activeTicketId}
          setActiveTicketId={setActiveTicketId}
          onNotify={showToast}
          onRateTicket={handleRateTicket}
        />

        <NoticeBoardSection t={t} onNotify={showToast} />

        <MohallaPulse
          lang={lang}
          onReportIssue={(issueType, placeLabel) => {
            let department = SERVICES_DATA[0].title;
            if (issueType === 'Water') department = 'Water Supply & Leakage';
            else if (issueType === 'Sanitation') department = 'Waste & Sanitation';
            else if (issueType === 'Roads') department = 'Roads & Public Parks';
            setModalDept(department);
            setModalLocation(placeLabel || '');
            setMultiIssueMode(false);
            setModalOpen(true);
          }}
          onReportMultiple={(placeLabel) => {
            setModalLocation(placeLabel || '');
            setMultiIssueMode(true);
            setModalOpen(true);
          }}
        />

        <TransparencyDashboard t={t} />

        <EmergencyDirectory t={t} onNotify={showToast} />
      </main>

      <Footer scrollToSection={scrollToSection} />

      <ReportIssueModal
        key={modalOpen ? `open-${multiIssueMode ? 'multiple' : 'single'}` : 'closed'}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        t={t}
        defaultDept={modalDept}
        defaultLocation={modalLocation}
        multiIssue={multiIssueMode}
        onSubmitTicket={handleSubmitTicket}
        onSubmitTickets={handleSubmitTickets}
      />

      <SubmissionSuccessModal
        ticket={submittedTicket}
        t={t}
        onNotify={showToast}
        onClose={() => setSubmittedTicket(null)}
        onTrackNow={() => {
          setSubmittedTicket(null);
          scrollToSection('tracker');
        }}
      />

      <AICivicAssistant
        t={t}
        onOpenModal={() => {
          setModalDept(SERVICES_DATA[0].title);
          setModalLocation('');
          setMultiIssueMode(false);
          setModalOpen(true);
        }}
      />

      <WorkerRegisterModal
        key={workerRegistrationOpen ? 'worker-register-open' : 'worker-register-closed'}
        isOpen={workerRegistrationOpen}
        onClose={() => setWorkerRegistrationOpen(false)}
        onSubmit={handleRegisterWorker}
      />

      <WorkerChatModal
        worker={activeChatWorker}
        messages={activeChatWorker ? workerChats[activeChatWorker.id] || [] : []}
        onClose={() => setActiveChatWorker(null)}
        onSendMessage={handleSendWorkerMessage}
      />

      {toastMsg && (
        <div className="fixed bottom-5 left-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl text-xs font-semibold flex items-center gap-2 border border-emerald-500/40">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}