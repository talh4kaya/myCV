import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Competitions from './pages/Competitions';
import Works from './pages/Works';
import ProjectDetail from './pages/ProjectDetail';
import NotFound from './pages/NotFound';
import ErrorBoundary from './components/ErrorBoundary';
import { ChatbotProvider } from './components/ChatbotContext';
import FloatingChat from './components/chat/FloatingChat';
import RouteMeta from './components/RouteMeta';

function App() {
  return (
    <ErrorBoundary>
      <Router>
        <RouteMeta />
        <ChatbotProvider>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/yarismalarim" element={<Competitions />} />
            <Route path="/projeler" element={<Works />} />
            <Route path="/projeler/:id" element={<ProjectDetail />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          <FloatingChat />
        </ChatbotProvider>
      </Router>
    </ErrorBoundary>
  );
}

export default App;
