import { useState, useEffect, useMemo } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { TRANSLATIONS, SERVICES_DATA, INITIAL_TICKETS } from './data/civicData';
import TopUtilityBar from './components/TopUtilityBar';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import ServicesGrid from './components/ServicesGrid';
import NoticeBoardSection from './components/NoticeBoardSection';
import MohallaPulse from './components/MohallaPulse'; 
import BillPaymentSection from './components/BillPaymentSection';
import TransparencyDashboard from './components/TransparencyDashboard';
import EmergencyAndBloodSection from './components/EmergencyAndBloodSection';
import ReportIssueModal from './components/ReportIssueModal';
import SubmissionSuccessModal from './components/SubmissionSuccessModal';
import AICivicAssistant from './components/AICivicAssistant';
import WorkerRegisterModal from './components/WorkerRegisterModal';
import WorkersDirectory from './components/WorkersDirectory';
import WorkerChatModal from './components/WorkerChatModal';
import AdminLogin from './components/AdminLogin';
import AdminPanel from './components/AdminPanel';
import Footer from './components/Footer';
import ReportWorkerModal from './components/ReportWorkerModal';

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
        ['pending', 'approved', 'rejected', 'terminated'].includes(worker.status) &&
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

function readStoredReports(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(parsed)
      ? parsed.filter((report) =>
        report &&
        typeof report.id === 'string' &&
        typeof report.workerId === 'string' &&
        typeof report.workerName === 'string' &&
        typeof report.reason === 'string' &&
        typeof report.details === 'string' &&
        ['pending', 'resolved', 'dismissed'].includes(report.status)
      )
      : [];
  } catch {
    return [];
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
  const [workerReports, setWorkerReports] = useState(() => readStoredReports('civic_worker_reports'));
  const [reportWorker, setReportWorker] = useState(null);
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

  useEffect(() => {
    document.documentElement.classList.toggle('large-text', largeFont);
    return () => document.documentElement.classList.remove('large-text');
  }, [largeFont]);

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

  const handleSubmitWorkerReport = (report) => {
    const nextReports = [report, ...workerReports];
    try {
      localStorage.setItem('civic_worker_reports', JSON.stringify(nextReports));
      setWorkerReports(nextReports);
      setReportWorker(null);
      showToast(`Report submitted against ${report.workerName}. An admin will review it.`);
      return true;
    } catch {
      showToast('Could not save this worker report in browser storage.');
      return false;
    }
  };

  const handleWorkerReportStatus = (reportId, status) => {
    const nextReports = workerReports.map((report) =>
      report.id === reportId ? { ...report, status, reviewedAt: new Date().toISOString() } : report
    );
    try {
      localStorage.setItem('civic_worker_reports', JSON.stringify(nextReports));
      setWorkerReports(nextReports);
      showToast(status === 'resolved' ? 'Worker report marked resolved.' : 'Worker report dismissed.');
      return true;
    } catch {
      showToast('Could not update this worker report.');
      return false;
    }
  };

  const handleSuspendReportedWorker = (workerId) => {
    const nextWorkers = workers.map((worker) =>
      worker.id === workerId ? { ...worker, status: 'terminated', terminatedAt: new Date().toISOString() } : worker
    );
    if (!persistWorkers(nextWorkers)) return false;
    showToast('Worker removed from public job listings.');
    return true;
  };

  const handleWarnReportedWorker = (workerId, reportId) => {
    const report = workerReports.find((item) => item.id === reportId);
    const nextWorkers = workers.map((worker) =>
      worker.id === workerId
        ? {
          ...worker,
          warnings: [
            ...(Array.isArray(worker.warnings) ? worker.warnings : []),
            {
              id: `warning-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
              reportId,
              reason: report?.reason || 'Customer complaint reviewed by admin',
              details: report?.details || '',
              warnedAt: new Date().toISOString()
            }
          ]
        }
        : worker
    );
    if (!persistWorkers(nextWorkers)) return false;
    handleWorkerReportStatus(reportId, 'resolved');
    showToast('Formal warning recorded for the worker.');
    return true;
  };

  const handleRemoveReportedWorker = (workerId, reportId) => {
    if (!handleSuspendReportedWorker(workerId)) return false;
    handleWorkerReportStatus(reportId, 'resolved');
    showToast('Worker removed from the job and the complaint marked resolved.');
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
    const nextReports = workerReports.filter((report) => report.workerId !== workerId);
    const previousReports = JSON.stringify(workerReports);

    try {
      localStorage.setItem('civic_worker_chats', JSON.stringify(nextChats));
      localStorage.setItem('civic_worker_reports', JSON.stringify(nextReports));
    } catch {
      showToast('Could not remove this worker chat from browser storage.');
      return false;
    }

    if (!persistWorkers(nextWorkers)) {
      try {
        localStorage.setItem('civic_worker_chats', previousChats);
        localStorage.setItem('civic_worker_reports', previousReports);
      } catch {
        showToast('Worker data was not removed, and chat cleanup could not be rolled back.');
      }
      return false;
    }

    setWorkerChats(nextChats);
    setWorkerReports(nextReports);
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
    if (route !== '/') {
      navigate('/');
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 0);
      return;
    }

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
    setSubmittedTicket(newTicket);
  };

  const handleSubmitTickets = (reports) => {
    const usedIds = new Set(tickets.map((ticket) => ticket.id));
    const newTickets = reports.map((report) => createTicket(report, usedIds));
    setTickets((prev) => [...newTickets, ...prev]);
    setSubmittedTicket(newTickets);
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
        workerReports={workerReports}
        onDecision={handleWorkerDecision}
        onDelete={handleWorkerDelete}
        onReportStatus={handleWorkerReportStatus}
        onWarnWorker={handleWarnReportedWorker}
        onRemoveWorker={handleRemoveReportedWorker}
        onLogout={handleAdminLogout}
        onViewPublic={() => navigate('/')}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f7f5] font-sans text-base text-slate-900">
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
        currentRoute={route}
        scrollToSection={scrollToSection}
        onNavigate={navigate}
        onJoinAsWorker={() => setWorkerRegistrationOpen(true)}
        onOpenModal={() => {
          setModalDept(SERVICES_DATA[0].title);
          setModalLocation('');
          setMultiIssueMode(false);
          setModalOpen(true);
        }}
      />

      <main>
        {route === '/workers' ? (
          <div className="min-h-[65vh]">
            <WorkersDirectory
              workers={workers}
              onOpenChat={setActiveChatWorker}
              onReportWorker={setReportWorker}
            />
          </div>
        ) : (
          <>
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

            <BillPaymentSection onNotify={showToast} />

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
          </>
        )}

      </main>

      <EmergencyAndBloodSection onNotify={showToast} />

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
          scrollToSection('services');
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

      <ReportWorkerModal
        worker={reportWorker}
        isOpen={Boolean(reportWorker)}
        onClose={() => setReportWorker(null)}
        onSubmit={handleSubmitWorkerReport}
      />

      {toastMsg && (
        <div className="fixed bottom-4 left-4 right-4 z-50 flex max-w-[calc(100vw-2rem)] items-start gap-2 break-words rounded-xl border border-emerald-500/40 bg-slate-900 px-4 py-3 text-xs font-semibold text-white shadow-xl sm:bottom-5 sm:left-5 sm:right-auto">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}