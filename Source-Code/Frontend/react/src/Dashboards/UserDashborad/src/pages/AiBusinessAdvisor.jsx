import { useCallback, useEffect, useState } from 'react';
import { Alert, Badge, Button, Col, Form, Modal, Row, Spinner, Tab, Tabs } from 'react-bootstrap';
import { getCommonLabels } from '../../../../data/dashboardCommonLabels';
import EmptyState from '../components/common/EmptyState';
import PageHeader from '../components/common/PageHeader';
import { useCustomerData } from '../context/CustomerDataContext';
import './AiBusinessAdvisor.css';

const ADVISOR_TYPES = [
  { value: 'BusinessAdvisor', icon: 'bi-briefcase-fill' },
  { value: 'IdeaGenerator', icon: 'bi-stars' },
  { value: 'IdeaEvaluator', icon: 'bi-clipboard-check-fill' },
  { value: 'MarketAnalyst', icon: 'bi-geo-alt-fill' },
];

const MEMORY_CATEGORIES = [
  { value: 'UserProfile', label: 'User Profile Memory' },
  { value: 'GoalsAndPlanning', label: 'Goals and Planning Memory' },
  { value: 'Conversation', label: 'Conversation Memory' },
  { value: 'DecisionAndPreference', label: 'Decision and Preference Memory' },
  { value: 'ProgressAndTask', label: 'Progress and Task Memory' },
  { value: 'BusinessContext', label: 'Business Context Memory' },
];

/**
 * Complete 4-Advisor AI Chat & Shared Memory page.
 * Every advisor (BusinessAdvisor, IdeaGenerator, IdeaEvaluator, MarketAnalyst)
 * has its own visible chat interface, message input, Send button, separate history,
 * rolling summary, and selected-language responses via POST /api/ai/conversations/:id/messages.
 */
function AiBusinessAdvisor() {
  const {
    activeBusinesses,
    selectedBusinessId,
    fetchBusinesses,
    ideas,
    fetchIdeas,
    aiApi,
    language,
    apiLanguage,
    pendingAiPrompt,
    setPendingAiPrompt,
    getApiErrorMessage,
    showToast,
  } = useCustomerData();

  const labels = getCommonLabels(language);

  const [advisorType, setAdvisorType] = useState('BusinessAdvisor');
  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState('');
  const [sending, setSending] = useState(false);
  const [loadingConvs, setLoadingConvs] = useState(false);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [chatError, setChatError] = useState('');
  const [lastFailedMessage, setLastFailedMessage] = useState('');
  const [latestRagSources, setLatestRagSources] = useState([]);

  // Shared memories
  const [memories, setMemories] = useState([]);
  const [loadingMems, setLoadingMems] = useState(false);
  const [showMemModal, setShowMemModal] = useState(false);
  const [editingMem, setEditingMem] = useState(null);
  const [memForm, setMemForm] = useState({ category: 'GoalsAndPlanning', label: '', content: '' });

  const bizId = selectedBusinessId || activeBusinesses[0]?.id || '';
  const linkedIdeaId = ideas[0]?.id || '';

  useEffect(() => {
    if (pendingAiPrompt) {
      setQuestion(pendingAiPrompt);
      setPendingAiPrompt('');
    }
  }, [pendingAiPrompt, setPendingAiPrompt]);

  useEffect(() => {
    if (activeBusinesses.length === 0) fetchBusinesses().catch(() => {});
    if (ideas.length === 0) fetchIdeas().catch(() => {});
  }, [activeBusinesses.length, fetchBusinesses, ideas.length, fetchIdeas]);

  const loadConversations = useCallback(async () => {
    setLoadingConvs(true);
    try {
      const res = await aiApi.listConversations({ advisorType, includeArchived: 'true', limit: 50 });
      const list = res?.conversations || [];
      setConversations(list);
      setActiveConv((prev) =>
        prev && prev.advisorType === advisorType && list.some((c) => c.id === prev.id)
          ? list.find((c) => c.id === prev.id)
          : list[0] || null
      );
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to load conversations.'), 'danger');
    } finally {
      setLoadingConvs(false);
    }
  }, [aiApi, advisorType, getApiErrorMessage, showToast]);

  const loadMemories = useCallback(async () => {
    setLoadingMems(true);
    try {
      const res = await aiApi.listMemories({ limit: 100 });
      setMemories(res?.memories || []);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to load memories.'), 'danger');
    } finally {
      setLoadingMems(false);
    }
  }, [aiApi, getApiErrorMessage, showToast]);

  useEffect(() => {
    setChatError('');
    setLastFailedMessage('');
    loadConversations();
  }, [loadConversations]);

  useEffect(() => {
    loadMemories();
  }, [loadMemories]);

  useEffect(() => {
    if (!activeConv?.id) {
      setMessages([]);
      return;
    }
    let active = true;
    setLoadingMsgs(true);
    aiApi
      .getMessages(activeConv.id, { limit: 100 })
      .then((res) => {
        if (active) setMessages(res?.messages || []);
      })
      .catch(() => {
        if (active) setMessages([]);
      })
      .finally(() => {
        if (active) setLoadingMsgs(false);
      });
    return () => {
      active = false;
    };
  }, [activeConv?.id, aiApi]);

  const handleNewConversation = async () => {
    setChatError('');
    try {
      const payload = {
        advisorType,
        language: apiLanguage,
        title: `${labels.enums[advisorType] || advisorType} (${new Date().toLocaleDateString('en-IN')})`,
      };
      if (advisorType === 'BusinessAdvisor' && bizId) payload.businessId = bizId;
      if (advisorType === 'IdeaEvaluator' && linkedIdeaId) payload.ideaId = linkedIdeaId;

      const res = await aiApi.createConversation(payload);
      if (res?.conversation) {
        setConversations((prev) => [res.conversation, ...prev]);
        setActiveConv(res.conversation);
        setMessages([]);
      }
    } catch (err) {
      setChatError(getApiErrorMessage(err, 'Unable to create conversation.'));
    }
  };

  const handleToggleArchive = async (conv) => {
    try {
      const res = await aiApi.updateConversation(conv.id, { isArchived: !conv.isArchived });
      if (res?.conversation) {
        showToast(res.conversation.isArchived ? 'Conversation archived.' : 'Conversation restored.');
        await loadConversations();
      }
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to update conversation.'), 'danger');
    }
  };

  const handleDeleteConv = async (conv) => {
    try {
      await aiApi.deleteConversation(conv.id);
      showToast('Conversation deleted.');
      if (activeConv?.id === conv.id) setActiveConv(null);
      await loadConversations();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to delete conversation.'), 'danger');
    }
  };

  const sendMessageText = async (textToSend) => {
    const cleanText = String(textToSend || '').trim();
    if (!cleanText) return;
    if (activeConv?.isArchived) {
      setChatError('Archived conversations cannot receive new messages. Restore or start a new chat.');
      return;
    }

    setChatError('');
    setLastFailedMessage('');
    setSending(true);
    try {
      let convId = activeConv?.advisorType === advisorType ? activeConv.id : null;
      if (!convId) {
        const payload = {
          advisorType,
          language: apiLanguage,
          title: cleanText.slice(0, 60),
        };
        if (advisorType === 'BusinessAdvisor' && bizId) payload.businessId = bizId;
        if (advisorType === 'IdeaEvaluator' && linkedIdeaId) payload.ideaId = linkedIdeaId;

        const created = await aiApi.createConversation(payload);
        convId = created?.conversation?.id;
        setActiveConv(created?.conversation || null);
      }

      const sendRes = await aiApi.sendMessage(convId, {
        message: cleanText,
        language: apiLanguage,
      });
      setLatestRagSources(Array.isArray(sendRes?.ragSources) ? sendRes.ragSources : []);

      setQuestion('');
      const msgRes = await aiApi.getMessages(convId, { limit: 100 });
      setMessages(msgRes?.messages || []);
      await loadConversations();
      loadMemories();
    } catch (err) {
      setLastFailedMessage(cleanText);
      setChatError(getApiErrorMessage(err, 'Unable to reach AI advisor right now.'));
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessageText(question);
  };

  const handleSaveMemory = async (e) => {
    e.preventDefault();
    try {
      if (editingMem) {
        await aiApi.updateMemory(editingMem.id, {
          category: memForm.category,
          label: memForm.label.trim(),
          content: memForm.content.trim(),
        });
        showToast('Memory updated.');
      } else {
        await aiApi.createMemory({
          category: memForm.category,
          label: memForm.label.trim(),
          content: memForm.content.trim(),
          businessId: bizId || undefined,
        });
        showToast('Memory saved.');
      }
      setShowMemModal(false);
      await loadMemories();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to save memory.'), 'danger');
    }
  };

  const handleConfirmMemory = async (mem) => {
    try {
      await aiApi.confirmMemory(mem.id);
      showToast('Memory confirmed.');
      await loadMemories();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to confirm memory.'), 'danger');
    }
  };

  const handleDeleteMemory = async (mem) => {
    try {
      await aiApi.deleteMemory(mem.id);
      showToast('Memory permanently deleted.');
      await loadMemories();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to delete memory.'), 'danger');
    }
  };

  return (
    <div className="usr-ai-page">
      <PageHeader
        title={labels.aiPageTitle}
        subtitle={`${labels.aiPageSubtitle} (${apiLanguage})`}
        icon="bi-robot"
      />

      {/* 4 Visible Advisor Selector Buttons (Navy unselected / Gold selected) */}
      <div className="d-flex flex-wrap gap-2 mb-3" role="tablist" aria-label="Select AI Advisor">
        {ADVISOR_TYPES.map((adv) => {
          const active = advisorType === adv.value;
          return (
            <Button
              key={adv.value}
              type="button"
              role="tab"
              aria-selected={active}
              className={active ? 'usr-btn-gold' : 'usr-btn-primary'}
              onClick={() => setAdvisorType(adv.value)}
            >
              <i className={`bi ${adv.icon}`} />
              <span>{labels.enums[adv.value] || adv.value}</span>
            </Button>
          );
        })}
      </div>

      <Tabs defaultActiveKey="chat" className="mb-3">
        <Tab eventKey="chat" title={labels.tabConversations}>
          <Row className="g-3">
            {/* Conversation List */}
            <Col xs={12} lg={4}>
              <section className="usr-panel h-100">
                <div className="usr-panel-header">
                  <span className="fw-semibold small">{labels.enums[advisorType] || advisorType}</span>
                  <Button size="sm" className="usr-btn-primary" onClick={handleNewConversation}>
                    + {labels.newChat}
                  </Button>
                </div>
                <div className="usr-panel-body" style={{ maxHeight: 460, overflowY: 'auto' }}>
                  {loadingConvs ? (
                    <div className="text-center py-4"><Spinner animation="border" size="sm" /></div>
                  ) : conversations.length === 0 ? (
                    <p className="small text-muted mb-0">{labels.noConvsYet}</p>
                  ) : (
                    conversations.map((c) => {
                      const selected = activeConv?.id === c.id;
                      return (
                        <div
                          key={c.id}
                          className={`p-2 px-3 rounded border mb-2 ${selected ? 'border-warning bg-warning bg-opacity-25' : 'bg-white'}`}
                          style={{ cursor: 'pointer' }}
                          onClick={() => setActiveConv(c)}
                        >
                          <div className="d-flex justify-content-between align-items-center gap-1">
                            <span className="small fw-semibold text-truncate">{c.title}</span>
                            {c.isArchived && <Badge bg="secondary">{labels.enums.Archived}</Badge>}
                          </div>
                          <div className="d-flex gap-2 mt-1">
                            <button
                              type="button"
                              className="btn btn-link btn-sm p-0 text-muted small"
                              onClick={(e) => { e.stopPropagation(); handleToggleArchive(c); }}
                            >
                              {c.isArchived ? labels.restore : labels.archive}
                            </button>
                            <button
                              type="button"
                              className="btn btn-link btn-sm p-0 text-danger small"
                              onClick={(e) => { e.stopPropagation(); handleDeleteConv(c); }}
                            >
                              {labels.delete}
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </section>
            </Col>

            {/* Chat Panel (ALWAYS visible for ALL 4 advisor types!) */}
            <Col xs={12} lg={8}>
              <section className="usr-panel h-100 d-flex flex-column">
                <div className="usr-panel-header">
                  <div className="min-w-0">
                    <h2 className="usr-panel-title mb-0 text-truncate">
                      {activeConv?.title || (labels.enums[advisorType] || advisorType)}
                    </h2>
                    <p className="usr-panel-subtitle mb-0">
                      {labels.advisorDesc[advisorType]} ({apiLanguage})
                      {activeConv?.isArchived ? ` · ${labels.archivedReadOnly}` : ''}
                    </p>
                  </div>
                </div>

                <div
                  className="usr-panel-body flex-grow-1"
                  style={{ minHeight: 320, maxHeight: 420, overflowY: 'auto' }}
                >
                  {chatError && (
                    <Alert variant="danger" className="small d-flex justify-content-between align-items-center flex-wrap gap-2">
                      <span>{chatError}</span>
                      {lastFailedMessage && (
                        <Button size="sm" variant="outline-danger" onClick={() => sendMessageText(lastFailedMessage)}>
                          {labels.retry}
                        </Button>
                      )}
                    </Alert>
                  )}

                  {loadingMsgs ? (
                    <div className="text-center py-4"><Spinner animation="border" size="sm" /></div>
                  ) : messages.length === 0 ? (
                    <EmptyState
                      icon="bi-chat-dots"
                      title={labels.enums[advisorType] || advisorType}
                      message={labels.advisorDesc[advisorType]}
                    />
                  ) : (
                    <div className="d-flex flex-column gap-2">
                      {messages.map((m) => (
                        <div
                          key={m.id}
                          className={`p-3 rounded-3 small text-break ${
                            m.role === 'user'
                              ? 'align-self-end text-white'
                              : 'bg-light border text-dark align-self-start'
                          }`}
                          style={{
                            maxWidth: '85%',
                            whiteSpace: 'pre-wrap',
                            ...(m.role === 'user' ? { backgroundColor: '#0f1e3f' } : {}),
                          }}
                        >
                          {m.content}
                        </div>
                      ))}
                      {advisorType === 'BusinessAdvisor' && latestRagSources.length > 0 && (
                        <div className="p-2 rounded border bg-white small align-self-start" style={{ maxWidth: '85%' }}>
                          <div className="fw-semibold text-primary mb-1">
                            <i className="bi bi-journal-check me-1" /> Verified Knowledge Base Sources
                          </div>
                          <ul className="mb-0 ps-3">
                            {latestRagSources.map((src, idx) => (
                              <li key={`${src.documentId}-${idx}`}>
                                <strong>[{src.index}] {src.title}</strong>
                                {src.pageNumber ? ` (Page ${src.pageNumber})` : ''}
                                {src.officialSourceUrl && (
                                  <> · <a href={src.officialSourceUrl} target="_blank" rel="noopener noreferrer">Official Link</a></>
                                )}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <Form onSubmit={handleSubmit} className="p-3 border-top d-flex gap-2">
                  <Form.Control
                    value={question}
                    maxLength={1000}
                    disabled={sending || activeConv?.isArchived}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder={labels.askPlaceholder}
                  />
                  <Button
                    type="submit"
                    className="usr-btn-primary text-nowrap"
                    disabled={sending || activeConv?.isArchived || !question.trim()}
                  >
                    {sending ? <Spinner animation="border" size="sm" /> : labels.send}
                  </Button>
                </Form>
              </section>
            </Col>
          </Row>
        </Tab>

        <Tab eventKey="memories" title={`${labels.tabMemories} (${memories.length})`}>
          <section className="usr-panel">
            <div className="usr-panel-header">
              <div>
                <h2 className="usr-panel-title mb-0">{labels.tabMemories}</h2>
                <p className="usr-panel-subtitle mb-0">
                  User-confirmed and user-edited memories take priority over AI-inferred memories.
                </p>
              </div>
              <Button
                size="sm"
                className="usr-btn-primary"
                onClick={() => {
                  setEditingMem(null);
                  setMemForm({ category: 'GoalsAndPlanning', label: '', content: '' });
                  setShowMemModal(true);
                }}
              >
                + Add Memory
              </Button>
            </div>
            <div className="usr-panel-body">
              {loadingMems ? (
                <div className="text-center py-4"><Spinner animation="border" size="sm" /></div>
              ) : memories.length === 0 ? (
                <EmptyState
                  icon="bi-bookmark-heart"
                  title="No saved memories yet"
                  message="Memories help all four advisors remember your goals and preferences across separate chats."
                />
              ) : (
                <Row className="g-3">
                  {memories.map((mem) => (
                    <Col key={mem.id} xs={12} md={6}>
                      <div className="p-3 rounded-3 border h-100">
                        <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
                          <span className="fw-semibold small text-break">{mem.label}</span>
                          <Badge bg={mem.source === 'AIInferred' ? 'warning' : 'success'} text={mem.source === 'AIInferred' ? 'dark' : undefined}>
                            {mem.source}
                          </Badge>
                        </div>
                        <div className="text-muted mb-2" style={{ fontSize: '0.75rem' }}>
                          {mem.category} · {mem.confidence}
                        </div>
                        <p className="small mb-3 text-break">{mem.content}</p>
                        <div className="d-flex gap-2 flex-wrap">
                          {mem.source === 'AIInferred' && (
                            <Button size="sm" variant="outline-success" onClick={() => handleConfirmMemory(mem)}>
                              Confirm
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline-secondary"
                            onClick={() => {
                              setEditingMem(mem);
                              setMemForm({ category: mem.category, label: mem.label, content: mem.content });
                              setShowMemModal(true);
                            }}
                          >
                            {labels.edit}
                          </Button>
                          <Button size="sm" variant="outline-danger" onClick={() => handleDeleteMemory(mem)}>
                            {labels.delete}
                          </Button>
                        </div>
                      </div>
                    </Col>
                  ))}
                </Row>
              )}
            </div>
          </section>
        </Tab>
      </Tabs>

      <Modal show={showMemModal} onHide={() => setShowMemModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title className="h5">{editingMem ? labels.edit : 'Add Memory'}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSaveMemory}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-semibold">{labels.category}</Form.Label>
              <Form.Select value={memForm.category} onChange={(e) => setMemForm({ ...memForm, category: e.target.value })}>
                {MEMORY_CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-semibold">Label (max 80)</Form.Label>
              <Form.Control maxLength={80} value={memForm.label} onChange={(e) => setMemForm({ ...memForm, label: e.target.value })} required />
            </Form.Group>
            <Form.Group>
              <Form.Label className="small fw-semibold">Content (no secrets or financial totals)</Form.Label>
              <Form.Control as="textarea" rows={3} maxLength={500} value={memForm.content} onChange={(e) => setMemForm({ ...memForm, content: e.target.value })} required />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outline-secondary" onClick={() => setShowMemModal(false)}>{labels.cancel}</Button>
            <Button type="submit" className="usr-btn-primary">{labels.save}</Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
}

export default AiBusinessAdvisor;
