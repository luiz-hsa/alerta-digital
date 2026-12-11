import { useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import ChatbotWidget from './components/ChatbotWidget';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import { useChat } from './hooks/useChat';
import AssistantPage from './pages/AssistantPage';
import ChecklistPage from './pages/ChecklistPage';
import EmergencyPage from './pages/EmergencyPage';
import HomePage from './pages/HomePage';
import NotFoundPage from './pages/NotFoundPage';
import QuizPage from './pages/QuizPage';
import ThreatDetailPage from './pages/ThreatDetailPage';
import ThreatsPage from './pages/ThreatsPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  // Estados que precisam sobreviver à troca de página ficam aqui.
  const chat = useChat();
  const [doneIds, setDoneIds] = useState<string[]>([]);

  const toggleDone = (id: string) =>
    setDoneIds((current) => (current.includes(id) ? current.filter((x) => x !== id) : [...current, id]));

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#conteudo"
        className="sr-only z-[60] rounded-md bg-white px-4 py-2 font-semibold text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Pular para o conteúdo
      </a>
      <ScrollToTop />
      <Navbar />
      <main id="conteudo" className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/perigos" element={<ThreatsPage />} />
          <Route path="/perigos/:slug" element={<ThreatDetailPage />} />
          <Route path="/emergencia" element={<EmergencyPage />} />
          <Route path="/teste" element={<QuizPage />} />
          <Route path="/checklist" element={<ChecklistPage doneIds={doneIds} onToggle={toggleDone} onReset={() => setDoneIds([])} />} />
          <Route path="/assistente" element={<AssistantPage chat={chat} />} />

          {/* Endereços antigos do site anterior continuam funcionando */}
          <Route path="/temas" element={<Navigate to="/perigos" replace />} />
          <Route path="/temas/:slug" element={<Navigate to="/perigos" replace />} />
          <Route path="/estrategias" element={<Navigate to="/checklist" replace />} />
          <Route path="/meu-plano" element={<Navigate to="/checklist" replace />} />
          <Route path="/reflexao" element={<Navigate to="/teste" replace />} />
          <Route path="/conclusao" element={<Navigate to="/" replace />} />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
      <ChatbotWidget chat={chat} />
    </div>
  );
}
