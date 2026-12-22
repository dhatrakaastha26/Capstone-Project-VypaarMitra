import { useEffect, useRef, useState } from 'react';
import { Button, Form } from 'react-bootstrap';
import { useLocation, useNavigate } from 'react-router-dom';
import { useCustomerData } from '../../context/CustomerDataContext';
import ChatbotLogo from './ChatbotLogo';
import './FloatingAiAdvisor.css';

const PANEL_EXIT_MS = 240;

/**
 * Floating icon-only AI Business Advisor launcher & quick-chat drawer.
 * Features smooth springy pop-in on open and pop-down exit animation on close.
 */
function FloatingAiAdvisor() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { aiMessages, sendAiMessage, summary, t } = useCustomerData();

  const [isOpen, setIsOpen] = useState(false);
  const [isRendered, setIsRendered] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [input, setInput] = useState('');
  const endRef = useRef(null);
  const closeTimerRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [aiMessages, isOpen]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  // On the dedicated full-screen AI page, keep widget hidden to avoid duplicate chat boxes
  if (pathname === '/ai-advisor') {
    return null;
  }

  const openPanel = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setIsClosing(false);
    setIsRendered(true);
    setIsOpen(true);
  };

  const closePanel = () => {
    if (!isRendered || isClosing) return;
    setIsOpen(false);
    setIsClosing(true);
    closeTimerRef.current = setTimeout(() => {
      setIsRendered(false);
      setIsClosing(false);
      closeTimerRef.current = null;
    }, PANEL_EXIT_MS);
  };

  const togglePanel = () => {
    if (isOpen) {
      closePanel();
    } else {
      openPanel();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    sendAiMessage(input);
    setInput('');
  };

  return (
    <div className="usr-floating-ai">
      {isRendered && (
        <aside
          className={`usr-floating-ai__panel ${
            isClosing ? 'usr-floating-ai__panel--closing' : 'usr-floating-ai__panel--opening'
          }`}
          aria-label={t.aiPage.floatingTitle}
        >
          <div className="usr-floating-ai__header">
            <div className="d-flex align-items-center gap-2">
              <span className="usr-floating-ai__badge" aria-hidden="true">
                <ChatbotLogo size={38} animated={false} />
              </span>
              <div>
                <div className="usr-floating-ai__title">{t.aiPage.floatingTitle}</div>
                <div className="usr-floating-ai__sub">
                  {t.aiPage.onlineStatus} {summary.profitMargin}%
                </div>
              </div>
            </div>

            <div className="d-flex align-items-center gap-1">
              <button
                type="button"
                className="usr-floating-ai__head-btn"
                title={t.aiPage.floatingOpenFull}
                onClick={() => {
                  closePanel();
                  navigate('/ai-advisor');
                }}
              >
                <i className="bi bi-arrows-fullscreen" />
              </button>
              <button
                type="button"
                className="usr-floating-ai__head-btn"
                aria-label="Close AI Advisor"
                onClick={closePanel}
              >
                <i className="bi bi-x-lg" />
              </button>
            </div>
          </div>

          <div className="usr-floating-ai__body">
            {aiMessages.length === 0 ? (
              <div className="usr-floating-ai__welcome">
                <p className="small text-muted mb-2">{t.aiPage.emptyMsg}</p>
                <div className="d-flex flex-column gap-2">
                  {t.aiSuggested.slice(0, 3).map((q, index) => (
                    <button
                      key={q}
                      type="button"
                      className="usr-floating-ai__prompt-btn"
                      style={{ animationDelay: `${60 + index * 55}ms` }}
                      onClick={() => sendAiMessage(q)}
                    >
                      <i className="bi bi-chat-left-text-fill me-2" aria-hidden="true" />
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="usr-floating-ai__msgs">
                {aiMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`usr-floating-ai__bubble ${
                      msg.sender === 'user'
                        ? 'usr-floating-ai__bubble--user'
                        : 'usr-floating-ai__bubble--ai'
                    }`}
                  >
                    <div>{msg.text}</div>
                    <div className="usr-floating-ai__time">{msg.time}</div>
                  </div>
                ))}
                <div ref={endRef} />
              </div>
            )}
          </div>

          <Form className="usr-floating-ai__footer" onSubmit={handleSubmit}>
            <Form.Control
              size="sm"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.aiPage.floatingHint}
              aria-label={t.aiPage.floatingHint}
            />
            <Button type="submit" size="sm" className="usr-btn-primary">
              <i className="bi bi-send-fill" aria-hidden="true" />
            </Button>
          </Form>
        </aside>
      )}

      {/* Icon-Only Floating Animated Chatbot Button */}
      <button
        type="button"
        className={`usr-floating-ai__launcher ${
          isOpen ? 'usr-floating-ai__launcher--open' : ''
        }`}
        onClick={togglePanel}
        aria-expanded={isOpen}
        aria-label={t.aiPage.floatingTitle}
        title={t.aiPage.floatingTitle}
      >
        {isOpen ? (
          <span className="usr-floating-ai__close-icon" aria-hidden="true">
            <i className="bi bi-x-lg" />
          </span>
        ) : (
          <ChatbotLogo size={74} />
        )}
      </button>
    </div>
  );
}

export default FloatingAiAdvisor;
