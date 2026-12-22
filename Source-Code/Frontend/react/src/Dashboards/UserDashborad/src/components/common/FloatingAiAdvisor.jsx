import { useEffect, useRef, useState } from 'react';
import { Button, Form } from 'react-bootstrap';
import { useLocation, useNavigate } from 'react-router-dom';
import { useCustomerData } from '../../context/CustomerDataContext';
import './FloatingAiAdvisor.css';

/**
 * Sticky / Fixed Right-Hand-Side AI Business Advisor launcher & quick-chat drawer.
 * Remains visible on screen even while scrolling across all dashboard pages.
 */
function FloatingAiAdvisor() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { aiMessages, sendAiMessage, summary, t } = useCustomerData();

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [aiMessages, isOpen]);

  // On the dedicated full-screen AI page, keep widget minimized or hidden to avoid duplicate chat boxes
  if (pathname === '/ai-advisor') {
    return null;
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    sendAiMessage(input);
    setInput('');
  };

  return (
    <div className="usr-floating-ai">
      {isOpen && (
        <aside className="usr-floating-ai__panel" aria-label={t.aiPage.floatingTitle}>
          <div className="usr-floating-ai__header">
            <div className="d-flex align-items-center gap-2">
              <span className="usr-floating-ai__badge" aria-hidden="true">
                <i className="bi bi-robot" />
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
                  setIsOpen(false);
                  navigate('/ai-advisor');
                }}
              >
                <i className="bi bi-arrows-fullscreen" />
              </button>
              <button
                type="button"
                className="usr-floating-ai__head-btn"
                aria-label="Close AI Advisor"
                onClick={() => setIsOpen(false)}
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
                  {t.aiSuggested.slice(0, 3).map((q) => (
                    <button
                      key={q}
                      type="button"
                      className="usr-floating-ai__prompt-btn"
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

      {/* Fixed Right-Hand-Side Sticky Launcher Button */}
      <button
        type="button"
        className="usr-floating-ai__launcher"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label={t.aiPage.floatingTitle}
      >
        <span className="usr-floating-ai__launcher-icon" aria-hidden="true">
          <i className={`bi ${isOpen ? 'bi-x-lg' : 'bi-robot'}`} />
        </span>
        <span className="usr-floating-ai__launcher-text">{t.aiPage.floatingTitle}</span>
      </button>
    </div>
  );
}

export default FloatingAiAdvisor;
