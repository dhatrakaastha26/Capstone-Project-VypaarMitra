import { useEffect, useRef, useState } from 'react';
import { Button, Col, Form, Row } from 'react-bootstrap';
import ChatbotLogo from '../components/common/ChatbotLogo';
import EmptyState from '../components/common/EmptyState';
import PageHeader from '../components/common/PageHeader';
import { useCustomerData } from '../context/CustomerDataContext';
import './AiBusinessAdvisor.css';

/**
 * AI Business Advisor page: dedicated interactive chatbot workspace with
 * suggested questions and contextual business guidance.
 */
function AiBusinessAdvisor() {
  const {
    business,
    summary,
    aiMessages,
    sendAiMessage,
    clearAiChat,
    pendingAiPrompt,
    setPendingAiPrompt,
    t,
  } = useCustomerData();

  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (pendingAiPrompt) {
      sendAiMessage(pendingAiPrompt);
      setPendingAiPrompt('');
    }
  }, [pendingAiPrompt, sendAiMessage, setPendingAiPrompt]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [aiMessages]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    sendAiMessage(input);
    setInput('');
  };

  return (
    <div className="usr-ai-page">
      <PageHeader
        title={t.aiPage.title}
        subtitle={
          business.name?.trim()
            ? `${t.aiPage.subtitlePrefix} ${business.name}.`
            : t.aiPage.subtitleDefault
        }
        icon="bi-robot"
        actions={
          aiMessages.length > 0 && (
            <Button className="usr-btn-outline" onClick={clearAiChat}>
              <i className="bi bi-arrow-counterclockwise" aria-hidden="true" />
              <span>{t.aiPage.clearChat}</span>
            </Button>
          )
        }
      />

      <Row className="g-3">
        {/* Chat Interface */}
        <Col xs={12} lg={8}>
          <section className="usr-chat-card">
            <div className="usr-chat-card__header">
              <div className="d-flex align-items-center gap-2">
                <span className="usr-chat-card__bot-badge" aria-hidden="true">
                  <ChatbotLogo size={42} animated={false} />
                </span>
                <div>
                  <h2 className="usr-chat-card__title">{t.aiPage.title}</h2>
                  <p className="usr-chat-card__status">
                    <span className="usr-chat-card__dot" aria-hidden="true" />
                    {t.aiPage.onlineStatus} {summary.profitMargin}%
                  </p>
                </div>
              </div>
              <span className="usr-chat-card__tag">{t.aiPage.advisoryChatTag}</span>
            </div>

            <div className="usr-chat-card__messages">
              {aiMessages.length === 0 ? (
                <EmptyState
                  icon="bi-robot"
                  title={t.aiPage.emptyTitle}
                  message={t.aiPage.emptyMsg}
                />
              ) : (
                aiMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`usr-chat-bubble-row ${
                      msg.sender === 'user' ? 'usr-chat-bubble-row--user' : 'usr-chat-bubble-row--ai'
                    }`}
                  >
                    <div
                      className={`usr-chat-bubble ${
                        msg.sender === 'user' ? 'usr-chat-bubble--user' : 'usr-chat-bubble--ai'
                      }`}
                    >
                      <div className="usr-chat-bubble__text">{msg.text}</div>
                      <div className="usr-chat-bubble__time">{msg.time}</div>
                    </div>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            <Form className="usr-chat-card__composer" onSubmit={handleSubmit}>
              <Form.Control
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t.aiPage.inputPlaceholder}
                aria-label={t.aiPage.title}
              />
              <Button type="submit" className="usr-btn-primary usr-chat-card__send">
                <i className="bi bi-send-fill" aria-hidden="true" />
                <span>{t.aiPage.send}</span>
              </Button>
            </Form>
          </section>
        </Col>

        {/* Suggested Questions Panel */}
        <Col xs={12} lg={4}>
          <section className="usr-panel h-100">
            <div className="usr-panel-header">
              <div className="usr-panel-heading-wrap">
                <span className="usr-panel-icon" aria-hidden="true">
                  <i className="bi bi-chat-left-text-fill" />
                </span>
                <div>
                  <h2 className="usr-panel-title">{t.aiPage.suggestedTitle}</h2>
                  <p className="usr-panel-subtitle">{t.aiPage.suggestedSub}</p>
                </div>
              </div>
            </div>

            <div className="usr-panel-body d-flex flex-column gap-2">
              {t.aiSuggested.map((question) => (
                <button
                  key={question}
                  type="button"
                  className="usr-prompt-list-btn"
                  onClick={() => sendAiMessage(question)}
                >
                  <i className="bi bi-chat-square-text-fill text-primary" aria-hidden="true" />
                  <span>{question}</span>
                </button>
              ))}
            </div>
          </section>
        </Col>
      </Row>
    </div>
  );
}

export default AiBusinessAdvisor;
