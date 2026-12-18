import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import { AppDataProvider } from './context/AppDataContext';
import { LanguageProvider } from './context/LanguageContext';
import About from './pages/About';
import Help from './pages/Help';
import Home from './pages/Home';
import LegalPage from './pages/LegalPage';
import Login from './pages/Login';
import NotFound from './pages/NotFound';
import Register from './pages/Register';
import Schemes from './pages/Schemes';

/**
 * Scrolls window to top on route path changes (preserves hash scrolling on Help page).
 */
function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [pathname, hash]);

  return null;
}

/**
 * Root Application Shell with React Router DOM, global providers,
 * public Navbar, and consistent Footer.
 */
function App() {
  return (
    <LanguageProvider>
      <AppDataProvider>
        <BrowserRouter>
          <ScrollToTop />
          <div className="vm-app-shell">
            <Navbar />
            <main className="vm-main-content">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/schemes" element={<Schemes />} />
                <Route path="/help" element={<Help />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/privacy-policy" element={<LegalPage type="privacy" />} />
                <Route path="/terms" element={<LegalPage type="terms" />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </BrowserRouter>
      </AppDataProvider>
    </LanguageProvider>
  );
}

export default App;
