import { useState, useEffect, useMemo, useCallback } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { TRANSLATIONS, SERVICES_DATA, INITIAL_TICKETS } from './data/civicData';
import { api } from './api';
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

function normalizeWorkers(workers) {
  if (!Array.isArray(workers)) return [];
  return workers
    .filter((worker) =>
      worker &&
      (worker.id ?? worker.worker_id) != null &&
      typeof worker.name === 'string' &&
      typeof worker.phone === 'string' &&
      typeof worker.skill === 'string' &&
      typeof worker.area === 'string' &&
      ['pending', 'approved', 'rejected', 'terminated'].includes(worker.status) &&
      Number.isFinite(Number(worker.experience ?? worker.experience_years ?? worker.years_experience)) &&
      Number.isFinite(Number(worker.fee ?? worker.expected_fee)) &&
      (!(worker.photo ?? worker.photo_url) || typeof (worker.photo ?? worker.photo_url) === 'string')
    )
    .map((worker) => ({
      ...worker,
      id: String(worker.id ?? worker.worker_id),
      photo: worker.photo ?? worker.photo_url ?? '',
      experience: Number(worker.experience ?? worker.experience_years ?? worker.years_experience),
      fee: Number(worker.fee ?? worker.expected_fee),
      submittedAt: worker.submittedAt ?? worker.submitted_at ?? worker.created_at ?? ''
    }));
}

function normalizeChatMessages(messages) {
  if (!Array.isArray(messages)) return [];
  return messages
    .filter((message) => message && typeof message === 'object')
    .map((message, index) => ({
      id: String(message.id ?? message.chat_id ?? message.message_id ?? `chat-${index}`),
      text: message.text ?? message.message,
      sentAt: message.sentAt ?? message.sent_at ?? message.createdAt ?? message.created_at
    }))
    .filter((message) =>
      typeof message.text === 'string' &&
      typeof message.sentAt === 'string'
    );
}

export default function App() {
  const [lang, setLang] = useState('en');
  const [route, setRoute] = useState(() => window.location.pathname);
  const [adminAuthenticated, setAdminAuthenticated] = useState(readAdminSession);
  const [adminPin, setAdminPin] = useState('2026');
  const [workers, setWorkers] = useState([]);
  const [workerChats, setWorkerChats] = useState({});
  const [workerRegistrationOpen, setWorkerRegistrationOpen] = useState(false);
  const [activeChatWorker, setActiveChatWorker] = useState(null);
  const [workerReports, setWorkerReports] = useState([]);
  const [reportWorker, setReportWorker] = useState(null);
  const [largeFont, setLargeFont] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [searchQuery, setSearchQuery] = useState('');

  const [tickets, setTickets] = useState(INITIAL_TICKETS);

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

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3200);
  }, []);

  useEffect(() => {
    let active = true;
    api.getTickets()
      .then((result) => {
        if (active && Array.isArray(result)) setTickets(result);
      })
      .catch((error) => {
        if (active) showToast(`Could not load tickets: ${error.message}`);
      });
    api.getWorkers()
      .then((result) => {
        if (active) setWorkers(normalizeWorkers(result));
      })
      .catch((error) => {
        if (active) showToast(`Could not load workers: ${error.message}`);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  useEffect(() => {
    if (!adminAuthenticated || route !== '/admin-panel') return undefined;
    let active = true;
    api.getWorkerReports(adminPin)
      .then((result) => {
        if (active) setWorkerReports(Array.isArray(result) ? result : []);
      })
      .catch((error) => {
        if (active) showToast(`Could not load worker reports: ${error.message}`);
      });
    return () => {
      active = false;
    };
  }, [adminAuthenticated, adminPin, route, showToast]);

  useEffect(() => {
    if (!activeChatWorker) return undefined;
    let active = true;
    api.getWorkerChats(activeChatWorker.id)
      .then((result) => {
        if (active) {
          setWorkerChats((current) => ({
            ...current,
            [activeChatWorker.id]: normalizeChatMessages(result)
          }));
        }
      })
      .catch((error) => {
        if (active) {
          setWorkerChats((current) => ({ ...current, [activeChatWorker.id]: [] }));
          showToast(`Could not load this chat: ${error.message}`);
        }
      });
    return () => {
      active = false;
    };
  }, [activeChatWorker, showToast]);

  const handleRegisterWorker = async (worker) => {
    try {
      const savedWorker = await api.registerWorker(worker);
      const [registeredWorker] = normalizeWorkers([
        savedWorker && typeof savedWorker === 'object'
          ? { ...worker, ...savedWorker }
          : worker
      ]);
      setWorkers((current) => [registeredWorker || worker, ...current]);
      setWorkerRegistrationOpen(false);
      showToast('Worker application submitted and is pending admin approval.');
      return true;
    } catch (error) {
      showToast(`Could not submit worker application: ${error.message}`);
      return false;
    }
  };

  const handleSubmitWorkerReport = async (report) => {
    try {
      const savedReport = await api.reportWorker(report.workerId, report);
      setWorkerReports((current) => [
        savedReport && typeof savedReport === 'object'
          ? { ...report, ...savedReport }
          : report,
        ...current
      ]);
      setReportWorker(null);
      showToast(`Report submitted against ${report.workerName}. An admin will review it.`);
      return true;
    } catch (error) {
      showToast(`Could not submit this worker report: ${error.message}`);
      return false;
    }
  };

  const handleWorkerReportStatus = async (reportId, status) => {
    try {
      await api.updateWorkerReportStatus(reportId, status, adminPin);
      setWorkerReports((current) => current.map((report) =>
        report.id === reportId
          ? { ...report, status, reviewedAt: new Date().toISOString() }
          : report
      ));
      showToast(status === 'resolved' ? 'Worker report marked resolved.' : 'Worker report dismissed.');
      return true;
    } catch (error) {
      showToast(`Could not update this worker report: ${error.message}`);
      return false;
    }
  };

  const handleSuspendReportedWorker = async (workerId) => {
    try {
      await api.updateWorkerStatus(workerId, 'terminated', adminPin);
      setWorkers((current) => current.map((worker) =>
        worker.id === workerId ? { ...worker, status: 'terminated', terminatedAt: new Date().toISOString() } : worker
      ));
      showToast('Worker removed from public job listings.');
      return true;
    } catch (error) {
      showToast(`Could not remove worker from public listings: ${error.message}`);
      return false;
    }
  };

  const handleWarnReportedWorker = async (workerId, reportId) => {
    const report = workerReports.find((item) => item.id === reportId);
    if (!await handleWorkerReportStatus(reportId, 'resolved')) return false;
    setWorkers((current) => current.map((worker) =>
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
    ));
    showToast('Formal warning recorded for the worker.');
    return true;
  };

  const handleRemoveReportedWorker = async (workerId, reportId) => {
    if (!await handleSuspendReportedWorker(workerId)) return false;
    if (!await handleWorkerReportStatus(reportId, 'resolved')) return false;
    showToast('Worker removed from the job and the complaint marked resolved.');
    return true;
  };

  const handleWorkerDecision = async (workerId, status) => {
    const workerExists = workers.some((worker) => worker.id === workerId && worker.status === 'pending');
    if (!workerExists) {
      return false;
    }
    try {
      await api.updateWorkerStatus(workerId, status, adminPin);
      setWorkers((current) => current.map((worker) =>
        worker.id === workerId ? { ...worker, status } : worker
      ));
      showToast(`Worker profile ${status}.`);
      return true;
    } catch (error) {
      showToast(`Could not update worker status: ${error.message}`);
      return false;
    }
  };

  const handleWorkerDelete = async (workerId) => {
    const workerExists = workers.some((worker) => worker.id === workerId);
    if (!workerExists) return false;

    try {
      await api.updateWorkerStatus(workerId, 'terminated', adminPin);
    } catch (error) {
      showToast(`Could not remove this worker: ${error.message}`);
      return false;
    }

    setWorkers((current) => current.map((worker) =>
      worker.id === workerId ? { ...worker, status: 'terminated' } : worker
    ));
    showToast('Worker removed from public listings.');
    return true;
  };

  const handleAdminAuthenticated = (pin) => {
    try {
      sessionStorage.setItem('civicpulse_admin_authenticated', 'true');
    } catch {
      return 'Could not save an admin session in this browser.';
    }
    setAdminAuthenticated(true);
    setAdminPin(pin);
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

  const handleSendWorkerMessage = async (workerId, text) => {
    try {
      await api.sendWorkerChat(workerId, { sender: 'citizen', message: text });
      const messages = await api.getWorkerChats(workerId);
      setWorkerChats((current) => ({
        ...current,
        [workerId]: normalizeChatMessages(messages)
      }));
      return true;
    } catch (error) {
      showToast(`Could not send this chat message: ${error.message}`);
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

  const handleSubmitTicket = async (report) => {
    const usedIds = new Set(tickets.map((ticket) => ticket.id));
    const newTicket = createTicket(report, usedIds);
    try {
      const savedTicket = await api.createTicket(newTicket);
      const ticket = { ...newTicket, ...(savedTicket || {}) };
      setTickets((prev) => [ticket, ...prev]);
      setSubmittedTicket(ticket);
      return true;
    } catch (error) {
      showToast(`Could not submit ticket: ${error.message}`);
      return false;
    }
  };

  const handleSubmitTickets = async (reports) => {
    const usedIds = new Set(tickets.map((ticket) => ticket.id));
    const newTickets = reports.map((report) => createTicket(report, usedIds));
    try {
      const savedTickets = await Promise.all(newTickets.map((ticket) => api.createTicket(ticket)));
      const ticketsToShow = newTickets.map((ticket, index) => ({
        ...ticket,
        ...(savedTickets[index] || {})
      }));
      setTickets((prev) => [...ticketsToShow, ...prev]);
      setSubmittedTicket(ticketsToShow);
      return true;
    } catch (error) {
      showToast(`Could not submit tickets: ${error.message}`);
      return false;
    }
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