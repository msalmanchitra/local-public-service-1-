import { useState, useEffect, useMemo } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { TRANSLATIONS, SERVICES_DATA, INITIAL_TICKETS } from './data/civicData';
import TopUtilityBar from './components/TopUtilityBar';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import ServicesGrid from './components/ServicesGrid';
import LiveTracker from './components/LiveTracker';
import NoticeBoardSection from './components/NoticeBoardSection';
import TransparencyDashboard from './components/TransparencyDashboard';
import EmergencyDirectory from './components/EmergencyDirectory';
import ReportIssueModal from './components/ReportIssueModal';
import SubmissionSuccessModal from './components/SubmissionSuccessModal';
import AICivicAssistant from './components/AICivicAssistant';
import Footer from './components/Footer';

export default function App() {
  const [lang, setLang] = useState('en');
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
  const [modalDept, setModalDept] = useState(SERVICES_DATA[0].title);
  const [submittedTicket, setSubmittedTicket] = useState(null);
  const [toastMsg, setToastMsg] = useState('');

  const t = TRANSLATIONS[lang];

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3200);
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
    setModalOpen(true);
  };

  const handleSubmitTicket = ({ title, department, priority, location, gps, photoUrl }) => {
    const newId = `CP-2026-${Math.floor(1150 + Math.random() * 800)}`;
    const newTicket = {
      id: newId,
      title,
      department,
      priority,
      location,
      gps,
      photoUrl,
      submittedAt: 'Just Now',
      statusStep: 1,
      statusLabel: 'Submitted',
      officerNote: 'Ticket received by central dispatch. QR verification generated.'
    };
    setTickets((prev) => [newTicket, ...prev]);
    setActiveTicketId(newId);
    setSubmittedTicket(newTicket);
  };

  const handleRateTicket = (ticketId, rating) => {
    setTickets((prev) =>
      prev.map((tk) => (tk.id === ticketId ? { ...tk, rating } : tk))
    );
    showToast(`Thank you! Rated ${rating}/5 stars for ${ticketId}`);
  };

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
        onOpenModal={() => {
          setModalDept(SERVICES_DATA[0].title);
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

        <LiveTracker
          t={t}
          tickets={tickets}
          activeTicketId={activeTicketId}
          setActiveTicketId={setActiveTicketId}
          onNotify={showToast}
          onRateTicket={handleRateTicket}
        />

        <NoticeBoardSection t={t} onNotify={showToast} />

        <TransparencyDashboard t={t} />

        <EmergencyDirectory t={t} onNotify={showToast} />
      </main>

      <Footer scrollToSection={scrollToSection} />

      <ReportIssueModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        t={t}
        defaultDept={modalDept}
        onSubmitTicket={handleSubmitTicket}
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
          setModalOpen(true);
        }}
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