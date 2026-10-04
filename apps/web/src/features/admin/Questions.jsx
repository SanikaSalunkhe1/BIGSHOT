import React, { useState, useEffect, useMemo } from 'react';
import {
  fetchQuestions,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  fetchQuestionSets,
  createQuestionSet,
  publishQuestionSet,
  deleteQuestionSet
} from '../../lib/api/admin';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import PageHeader from '../../components/ui/PageHeader';
import SectionHeader from '../../components/ui/SectionHeader';
import LoadingState from '../../components/ui/LoadingState';
import ErrorState from '../../components/ui/ErrorState';
import EmptyState from '../../components/ui/EmptyState';
import Field from '../../components/ui/Field';

export default function Questions() {
  const [activeTab, setActiveTab] = useState('questions'); // 'questions' | 'sets'

  // Questions State
  const [questions, setQuestions] = useState([]);
  const [isQuestionsLoading, setIsQuestionsLoading] = useState(true);
  const [questionError, setQuestionError] = useState(null);
  const [searchQuestion, setSearchQuestion] = useState('');

  // Question Modal State
  const [isQuestionModalOpen, setIsQuestionModalOpen] = useState(false);
  const [editingQuestionId, setEditingQuestionId] = useState(null);
  const [questionForm, setQuestionForm] = useState({
    prompt: '',
    optionA: '',
    optionB: '',
    optionC: '',
    optionD: '',
    correctOptionId: 'A',
    explanation: ''
  });
  const [isSubmittingQuestion, setIsSubmittingQuestion] = useState(false);
  const [formError, setFormError] = useState('');

  // Question Sets State
  const [questionSets, setQuestionSets] = useState([]);
  const [isSetsLoading, setIsSetsLoading] = useState(false);
  const [isSetModalOpen, setIsSetModalOpen] = useState(false);
  const [setForm, setSetForm] = useState({
    title: '',
    difficultyLabel: 'Standard',
    fiveQuestionVersionIds: [],
    reserveQuestionVersionIds: []
  });
  const [isSubmittingSet, setIsSubmittingSet] = useState(false);

  // Load Questions
  const loadQuestions = async () => {
    setIsQuestionsLoading(true);
    try {
      const data = await fetchQuestions();
      setQuestions(Array.isArray(data) ? data : []);
      setQuestionError(null);
    } catch (err) {
      setQuestionError(err.message || 'Failed to load question bank');
    } finally {
      setIsQuestionsLoading(false);
    }
  };

  // Load Question Sets
  const loadQuestionSets = async () => {
    setIsSetsLoading(true);
    try {
      const data = await fetchQuestionSets();
      setQuestionSets(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to load question sets:', err);
    } finally {
      setIsSetsLoading(false);
    }
  };

  useEffect(() => {
    loadQuestions();
  }, []);

  useEffect(() => {
    if (activeTab === 'sets') {
      loadQuestionSets();
    }
  }, [activeTab]);

  // Open Create Question Modal
  const handleOpenCreateQuestion = () => {
    setEditingQuestionId(null);
    setQuestionForm({
      prompt: '',
      optionA: '',
      optionB: '',
      optionC: '',
      optionD: '',
      correctOptionId: 'A',
      explanation: ''
    });
    setFormError('');
    setIsQuestionModalOpen(true);
  };

  // Open Edit Question Modal
  const handleOpenEditQuestion = (q) => {
    setEditingQuestionId(q._id || q.id);
    const optionsMap = (q.options || []).reduce((acc, opt) => {
      acc[opt.id] = opt.text;
      return acc;
    }, {});

    setQuestionForm({
      prompt: q.prompt || '',
      optionA: optionsMap.A || '',
      optionB: optionsMap.B || '',
      optionC: optionsMap.C || '',
      optionD: optionsMap.D || '',
      correctOptionId: q.correctOptionId || 'A',
      explanation: q.explanation || ''
    });
    setFormError('');
    setIsQuestionModalOpen(true);
  };

  // Handle Question Form Submit
  const handleSaveQuestion = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!questionForm.prompt.trim()) {
      setFormError('Question prompt is required.');
      return;
    }
    if (!questionForm.optionA.trim() || !questionForm.optionB.trim() || !questionForm.optionC.trim() || !questionForm.optionD.trim()) {
      setFormError('All 4 options (A, B, C, D) must have text.');
      return;
    }

    const payload = {
      prompt: questionForm.prompt.trim(),
      options: [
        { id: 'A', text: questionForm.optionA.trim() },
        { id: 'B', text: questionForm.optionB.trim() },
        { id: 'C', text: questionForm.optionC.trim() },
        { id: 'D', text: questionForm.optionD.trim() }
      ],
      correctOptionId: questionForm.correctOptionId,
      explanation: questionForm.explanation.trim() || undefined
    };

    setIsSubmittingQuestion(true);
    try {
      if (editingQuestionId) {
        await updateQuestion(editingQuestionId, payload);
      } else {
        await createQuestion(payload);
      }
      setIsQuestionModalOpen(false);
      await loadQuestions();
    } catch (err) {
      setFormError(err.message || 'Failed to save question');
    } finally {
      setIsSubmittingQuestion(false);
    }
  };

  // Delete Question
  const handleDeleteQuestion = async (id) => {
    if (!confirm('Are you sure you want to delete this question?')) return;
    try {
      await deleteQuestion(id);
      await loadQuestions();
    } catch (err) {
      alert(err.message || 'Could not delete question');
    }
  };

  // Open Create Set Modal
  const handleOpenCreateSet = () => {
    setSetForm({
      title: '',
      difficultyLabel: 'Standard',
      fiveQuestionVersionIds: [],
      reserveQuestionVersionIds: []
    });
    setIsSetModalOpen(true);
  };

  // Toggle selection for Primary Question (must select exactly 5)
  const togglePrimaryQuestion = (qvId) => {
    setSetForm((prev) => {
      const exists = prev.fiveQuestionVersionIds.includes(qvId);
      if (exists) {
        return { ...prev, fiveQuestionVersionIds: prev.fiveQuestionVersionIds.filter(id => id !== qvId) };
      }
      if (prev.fiveQuestionVersionIds.length >= 5) {
        alert('You can only select exactly 5 primary questions for a set.');
        return prev;
      }
      // Cannot be in reserve
      const filteredReserve = prev.reserveQuestionVersionIds.filter(id => id !== qvId);
      return {
        ...prev,
        fiveQuestionVersionIds: [...prev.fiveQuestionVersionIds, qvId],
        reserveQuestionVersionIds: filteredReserve
      };
    });
  };

  // Toggle selection for Reserve Question (at least 1)
  const toggleReserveQuestion = (qvId) => {
    setSetForm((prev) => {
      const exists = prev.reserveQuestionVersionIds.includes(qvId);
      if (exists) {
        return { ...prev, reserveQuestionVersionIds: prev.reserveQuestionVersionIds.filter(id => id !== qvId) };
      }
      // Cannot be in primary
      const filteredPrimary = prev.fiveQuestionVersionIds.filter(id => id !== qvId);
      return {
        ...prev,
        reserveQuestionVersionIds: [...prev.reserveQuestionVersionIds, qvId],
        fiveQuestionVersionIds: filteredPrimary
      };
    });
  };

  // Save Question Set
  const handleSaveSet = async (e) => {
    e.preventDefault();
    if (!setForm.title.trim()) {
      alert('Set title is required.');
      return;
    }
    if (setForm.fiveQuestionVersionIds.length !== 5) {
      alert('Must select exactly 5 primary questions.');
      return;
    }
    if (setForm.reserveQuestionVersionIds.length < 1) {
      alert('Must select at least 1 reserve question.');
      return;
    }

    setIsSubmittingSet(true);
    try {
      await createQuestionSet({
        title: setForm.title.trim(),
        difficultyLabel: setForm.difficultyLabel,
        fiveQuestionVersionIds: setForm.fiveQuestionVersionIds,
        reserveQuestionVersionIds: setForm.reserveQuestionVersionIds
      });
      setIsSetModalOpen(false);
      await loadQuestionSets();
    } catch (err) {
      alert(err.message || 'Failed to create question set');
    } finally {
      setIsSubmittingSet(false);
    }
  };

  // Publish Question Set
  const handlePublishSet = async (id) => {
    try {
      await publishQuestionSet(id);
      await loadQuestionSets();
    } catch (err) {
      alert(err.message || 'Failed to publish question set');
    }
  };

  // Delete Question Set
  const handleDeleteSet = async (id) => {
    if (!confirm('Are you sure you want to delete this question set?')) return;
    try {
      await deleteQuestionSet(id);
      await loadQuestionSets();
    } catch (err) {
      alert(err.message || 'Failed to delete question set');
    }
  };

  const filteredQuestions = useMemo(() => {
    if (!searchQuestion.trim()) return questions;
    const q = searchQuestion.toLowerCase();
    return questions.filter(
      item => item.prompt?.toLowerCase().includes(q) || item.questionId?.toLowerCase().includes(q)
    );
  }, [questions, searchQuestion]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Question & Set Management"
        description="Create and organize tournament question sets, configure multiple-choice options, and manage the reserve pool."
        actions={
          <div className="flex gap-2">
            {activeTab === 'questions' ? (
              <Button variant="primary" onClick={handleOpenCreateQuestion}>
                + New Question
              </Button>
            ) : (
              <Button variant="primary" onClick={handleOpenCreateSet}>
                + New Question Set
              </Button>
            )}
          </div>
        }
      />

      {/* Navigation Tabs */}
      <div className="flex bg-panel border border-border-subtle rounded-lg p-1 max-w-[360px]">
        <button
          type="button"
          onClick={() => setActiveTab('questions')}
          className={`flex-1 py-1.5 text-xs font-semibold rounded transition-colors ${
            activeTab === 'questions'
              ? 'bg-accent text-canvas shadow-sm font-bold'
              : 'text-secondary hover:text-primary'
          }`}
        >
          Question Bank ({questions.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('sets')}
          className={`flex-1 py-1.5 text-xs font-semibold rounded transition-colors ${
            activeTab === 'sets'
              ? 'bg-accent text-canvas shadow-sm font-bold'
              : 'text-secondary hover:text-primary'
          }`}
        >
          Question Sets ({questionSets.length})
        </button>
      </div>

      {/* ── QUESTION BANK TAB ── */}
      {activeTab === 'questions' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <input
              type="text"
              placeholder="Search questions by prompt or ID..."
              value={searchQuestion}
              onChange={(e) => setSearchQuestion(e.target.value)}
              className="max-w-md w-full p-2.5 bg-panel border border-border-subtle rounded text-primary text-sm focus:outline-none focus:border-accent"
            />
          </div>

          {isQuestionsLoading ? (
            <LoadingState text="Loading question bank..." />
          ) : questionError ? (
            <ErrorState title="Error Loading Questions" message={questionError} onRetry={loadQuestions} />
          ) : filteredQuestions.length === 0 ? (
            <EmptyState
              title="No Questions Found"
              description={searchQuestion ? "No questions match your search." : "Your question bank is empty. Create your first question."}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredQuestions.map((q) => {
                const qId = q._id || q.id;
                return (
                  <Card key={qId} className="p-5 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center justify-between text-xs text-secondary mb-2">
                        <span className="font-mono font-bold text-accent">{q.questionId || 'Q'} • v{q.version || 1}</span>
                        <span className="px-2 py-0.5 rounded bg-panel-header text-[11px] font-semibold">
                          Correct: Option {q.correctOptionId}
                        </span>
                      </div>
                      <h4 className="font-semibold text-primary text-base mb-3 leading-snug">{q.prompt}</h4>
                      
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        {(q.options || []).map((opt) => (
                          <div
                            key={opt.id}
                            className={`p-2 rounded border ${
                              opt.id === q.correctOptionId
                                ? 'bg-success/10 border-success/30 text-success font-semibold'
                                : 'bg-canvas/60 border-border-subtle text-secondary'
                            }`}
                          >
                            <span className="font-bold mr-1.5">{opt.id}:</span> {opt.text}
                          </div>
                        ))}
                      </div>

                      {q.explanation && (
                        <p className="mt-3 text-xs text-muted italic border-l-2 border-border-subtle pl-2">
                          {q.explanation}
                        </p>
                      )}
                    </div>

                    <div className="flex justify-end gap-2 pt-3 border-t border-border-subtle">
                      <Button variant="secondary" size="sm" onClick={() => handleOpenEditQuestion(q)}>
                        Edit
                      </Button>
                      <Button variant="danger" size="sm" onClick={() => handleDeleteQuestion(qId)}>
                        Delete
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ── QUESTION SETS TAB ── */}
      {activeTab === 'sets' && (
        <div className="space-y-4">
          {isSetsLoading ? (
            <LoadingState text="Loading question sets..." />
          ) : questionSets.length === 0 ? (
            <EmptyState
              title="No Question Sets Created"
              description="Create a 5-question tournament set with reserve questions for matches."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {questionSets.map((set) => {
                const setId = set._id || set.id;
                const isPublished = set.status === 'PUBLISHED' || set.isPublished;
                return (
                  <Card key={setId} className="p-5 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center justify-between text-xs mb-2">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                          isPublished ? 'bg-success/15 text-success border border-success/30' : 'bg-warning/15 text-warning border border-warning/30'
                        }`}>
                          {isPublished ? 'Published' : 'Draft'}
                        </span>
                        <span className="text-secondary text-xs">{set.difficultyLabel || 'Standard'}</span>
                      </div>
                      <h3 className="font-display font-bold text-lg text-primary mb-1">{set.title}</h3>
                      <p className="text-xs text-secondary mb-3">Version: v{set.version || 1}</p>

                      <div className="space-y-1.5 text-xs text-muted">
                        <div>Primary Questions: <span className="text-primary font-semibold">5 Questions</span></div>
                        <div>Reserve Questions: <span className="text-primary font-semibold">{set.reserveQuestionVersionIds?.length || 1} Reserve</span></div>
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-3 border-t border-border-subtle">
                      {!isPublished && (
                        <Button variant="primary" size="sm" onClick={() => handlePublishSet(setId)}>
                          Publish
                        </Button>
                      )}
                      <Button variant="danger" size="sm" onClick={() => handleDeleteSet(setId)}>
                        Delete
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ── CREATE / EDIT QUESTION MODAL ── */}
      {isQuestionModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <Card className="w-full max-w-[600px] p-6 space-y-4 max-h-[90vh] overflow-y-auto bg-panel border-border-subtle">
            <h3 className="text-xl font-display font-bold text-primary">
              {editingQuestionId ? 'Edit Question' : 'Create New Question'}
            </h3>

            {formError && (
              <div className="p-3 bg-danger/10 border border-danger/20 rounded-lg text-danger text-sm font-semibold">
                {formError}
              </div>
            )}

            <form onSubmit={handleSaveQuestion} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-secondary uppercase block mb-1">Question Prompt</label>
                <textarea
                  value={questionForm.prompt}
                  onChange={(e) => setQuestionForm({ ...questionForm, prompt: e.target.value })}
                  placeholder="Enter the quiz question prompt..."
                  rows={3}
                  required
                  className="w-full p-2.5 bg-canvas border border-border-subtle rounded text-primary text-sm focus:outline-none focus:border-accent"
                />
              </div>

              <div className="space-y-3">
                <label className="text-xs font-semibold text-secondary uppercase block">Four Multiple Choice Options</label>
                {['A', 'B', 'C', 'D'].map((optKey) => (
                  <div key={optKey} className="flex items-center gap-3">
                    <span className="font-mono font-bold text-accent w-6 text-center">{optKey}</span>
                    <input
                      type="text"
                      value={questionForm[`option${optKey}`]}
                      onChange={(e) => setQuestionForm({ ...questionForm, [`option${optKey}`]: e.target.value })}
                      placeholder={`Option ${optKey} text`}
                      required
                      className="flex-1 p-2 bg-canvas border border-border-subtle rounded text-primary text-sm focus:outline-none focus:border-accent"
                    />
                    <label className="flex items-center gap-1.5 text-xs text-secondary cursor-pointer whitespace-nowrap">
                      <input
                        type="radio"
                        name="correctOption"
                        checked={questionForm.correctOptionId === optKey}
                        onChange={() => setQuestionForm({ ...questionForm, correctOptionId: optKey })}
                        className="accent-accent"
                      />
                      Correct
                    </label>
                  </div>
                ))}
              </div>

              <div>
                <label className="text-xs font-semibold text-secondary uppercase block mb-1">Explanation (Optional)</label>
                <textarea
                  value={questionForm.explanation}
                  onChange={(e) => setQuestionForm({ ...questionForm, explanation: e.target.value })}
                  placeholder="Explanation shown after round outcome is revealed..."
                  rows={2}
                  className="w-full p-2 bg-canvas border border-border-subtle rounded text-primary text-sm focus:outline-none focus:border-accent"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-border-subtle">
                <Button variant="secondary" type="button" onClick={() => setIsQuestionModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" type="submit" disabled={isSubmittingQuestion}>
                  {isSubmittingQuestion ? 'Saving...' : 'Save Question'}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* ── CREATE QUESTION SET MODAL ── */}
      {isSetModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <Card className="w-full max-w-[700px] p-6 space-y-4 max-h-[90vh] overflow-y-auto bg-panel border-border-subtle">
            <h3 className="text-xl font-display font-bold text-primary">Create Question Set</h3>
            <p className="text-xs text-secondary">
              Select exactly 5 primary questions (one for each round) and at least 1 reserve question for void recovery.
            </p>

            <form onSubmit={handleSaveSet} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-secondary uppercase block mb-1">Set Title</label>
                  <input
                    type="text"
                    value={setForm.title}
                    onChange={(e) => setSetForm({ ...setForm, title: e.target.value })}
                    placeholder="e.g. Tournament Match Set A"
                    required
                    className="w-full p-2.5 bg-canvas border border-border-subtle rounded text-primary text-sm focus:outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-secondary uppercase block mb-1">Difficulty Label</label>
                  <select
                    value={setForm.difficultyLabel}
                    onChange={(e) => setSetForm({ ...setForm, difficultyLabel: e.target.value })}
                    className="w-full p-2.5 bg-canvas border border-border-subtle rounded text-primary text-sm focus:outline-none focus:border-accent"
                  >
                    <option value="Standard">Standard</option>
                    <option value="Championship">Championship</option>
                    <option value="Finals">Finals</option>
                  </select>
                </div>
              </div>

              {/* Selection Summary */}
              <div className="flex gap-4 p-3 bg-canvas border border-border-subtle rounded text-xs font-semibold">
                <span className={setForm.fiveQuestionVersionIds.length === 5 ? 'text-success' : 'text-warning'}>
                  Primary Questions: {setForm.fiveQuestionVersionIds.length} / 5 selected
                </span>
                <span className={setForm.reserveQuestionVersionIds.length >= 1 ? 'text-success' : 'text-warning'}>
                  Reserve Questions: {setForm.reserveQuestionVersionIds.length} selected
                </span>
              </div>

              {/* Questions Picker */}
              <div className="space-y-2 max-h-[300px] overflow-y-auto p-2 border border-border-subtle rounded">
                {questions.map((q) => {
                  const qvId = q._id || q.id;
                  const isPrimary = setForm.fiveQuestionVersionIds.includes(qvId);
                  const isReserve = setForm.reserveQuestionVersionIds.includes(qvId);

                  return (
                    <div
                      key={qvId}
                      className={`p-3 rounded border flex items-center justify-between gap-4 text-xs transition-colors ${
                        isPrimary
                          ? 'bg-accent/15 border-accent text-primary'
                          : isReserve
                          ? 'bg-warning/15 border-warning text-primary'
                          : 'bg-panel border-border-subtle text-secondary'
                      }`}
                    >
                      <div className="flex-1 truncate">
                        <span className="font-mono font-bold mr-2 text-accent">{q.questionId}</span>
                        <span>{q.prompt}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => togglePrimaryQuestion(qvId)}
                          className={`px-2.5 py-1 rounded text-[11px] font-bold ${
                            isPrimary ? 'bg-accent text-canvas' : 'bg-canvas text-secondary border border-border-subtle hover:text-primary'
                          }`}
                        >
                          {isPrimary ? 'Primary (Selected)' : '+ Primary'}
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleReserveQuestion(qvId)}
                          className={`px-2.5 py-1 rounded text-[11px] font-bold ${
                            isReserve ? 'bg-warning text-canvas' : 'bg-canvas text-secondary border border-border-subtle hover:text-primary'
                          }`}
                        >
                          {isReserve ? 'Reserve (Selected)' : '+ Reserve'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-border-subtle">
                <Button variant="secondary" type="button" onClick={() => setIsSetModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" type="submit" disabled={isSubmittingSet}>
                  {isSubmittingSet ? 'Creating...' : 'Create Question Set'}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
