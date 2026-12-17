import React, { useEffect, useState, useRef } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  LayoutDashboard,
  LogOut,
  Send,
  Mic,
  MicOff,
  Clock,
  BarChart3,
  FileText,
  X,
  CheckCircle2,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { CategoryBadge, ScorePill } from '../components/ScoreBadge';
import { EvaluationCard } from '../components/EvaluationCard';
import { StudioAnalyticsPanel } from '../components/StudioAnalyticsPanel';
import { useAuth } from '../context/AuthContext';
import { getInterviewSession, getSessions, submitAnswer } from '../services/api.js';
import type { InterviewSession } from '../types/interview';

interface SpeechRecognitionEventLike {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export default function ChatStudioPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [session, setSession] = useState<InterviewSession | null>(null);
  const [recentSessions, setRecentSessions] = useState<InterviewSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [analyticsDrawerOpen, setAnalyticsDrawerOpen] = useState(false);

  const [answerText, setAnswerText] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // Voice Dictation (Web Speech API)
  const [isListening, setIsListening] = useState(false);
  const [speechNotice, setSpeechNotice] = useState('');
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const chatContainerRef = useRef<HTMLDivElement | null>(null);

  // Load session & sidebar list
  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    setError('');
    setElapsedSeconds(0);
    setAnswerText('');

    Promise.all([getInterviewSession(id), getSessions()])
      .then(([sessData, allSessions]) => {
        if (!active) return;
        setSession(sessData);
        setRecentSessions(allSessions.slice(0, 8));
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load session.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  // Live question timer (mm:ss)
  useEffect(() => {
    if (!session || session.status === 'completed' || isEvaluating) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [session, isEvaluating]);

  // Auto-scroll chat stream strictly inside messages container
  useEffect(() => {
    const el = chatContainerRef.current;
    if (el) {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    }
  }, [session?.turns, isEvaluating]);

  // Cleanup speech recognition on unmount
  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60)
      .toString()
      .padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const toggleVoiceDictation = () => {
    setSpeechNotice('');
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setSpeechNotice('Voice dictation is not supported in this browser. Please type your response.');
      return;
    }

    const recognition = new SpeechRec();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      let transcript = '';
      for (let i = 0; i < event.results.length; i++) {
        transcript += `${event.results[i][0].transcript} `;
      }
      const clean = transcript.trim();
      if (clean) {
        setAnswerText((prev) => (prev ? `${prev.trim()} ${clean}` : clean));
      }
    };

    recognition.onerror = () => {
      setIsListening(false);
      setSpeechNotice('Microphone permission was denied or audio could not be captured.');
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  };

  const handleSendAnswer = async () => {
    if (!session || session.status === 'completed' || isEvaluating) return;
    const trimmed = answerText.trim();
    if (!trimmed) return;

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    }

    const qIdx = session.currentQuestionIndex;
    const duration = Math.max(1, elapsedSeconds);
    setAnswerText('');
    setIsEvaluating(true);
    setSpeechNotice('');

    try {
      const res = await submitAnswer(session.id, {
        questionIndex: qIdx,
        answerText: trimmed,
        durationSeconds: duration,
      });
      setSession(res.session);
      setElapsedSeconds(0);
      // Refresh sidebar scores
      const updatedList = await getSessions();
      setRecentSessions(updatedList.slice(0, 8));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit answer.');
      setAnswerText(trimmed);
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleComposerKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendAnswer();
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const visibleTurns = session
    ? session.turns.filter(
        (t) =>
          Boolean(t.candidateAnswer) ||
          t.questionIndex <= session.currentQuestionIndex ||
          session.status === 'completed'
      )
    : [];

  const activeQuestionNumber = session
    ? Math.min(session.totalQuestions, session.currentQuestionIndex + 1)
    : 1;

  const sidebarContent = (
    <div className="h-full flex flex-col bg-slate-900 text-slate-100 w-64">
      <div className="h-16 px-4 flex items-center justify-between border-b border-slate-800 shrink-0">
        <Link to="/" className="flex items-center gap-2.5 whitespace-nowrap">
          <span className="w-7 h-7 rounded-lg bg-indigo-500 text-white inline-flex items-center justify-center shrink-0">
            <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" stroke="currentColor" strokeWidth="2.2">
              <circle cx="12" cy="12" r="8.5" strokeOpacity="0.35" />
              <path d="M12 3.5a8.5 8.5 0 0 1 8.5 8.5" strokeLinecap="round" />
              <path d="M8.5 12.5l2.3 2.3 4.8-5.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <span className="text-base font-bold tracking-tight text-white">PrepWise AI</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileSidebarOpen(false)}
          className="lg:hidden p-1.5 text-slate-400 hover:text-white rounded-md"
          aria-label="Close sidebar"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-3 space-y-1.5 border-b border-slate-800 shrink-0">
        <Link
          to="/setup"
          className="w-full flex items-center gap-2 px-3 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4 shrink-0" />
          <span>New Interview</span>
        </Link>
        <Link
          to="/dashboard"
          className="w-full flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
        >
          <LayoutDashboard className="w-4 h-4 shrink-0" />
          <span>Dashboard</span>
        </Link>
      </div>

      {/* Recent Sessions List */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-1.5">
        <p className="px-2 py-1 text-[11px] font-semibold text-slate-400">Recent Sessions</p>
        {recentSessions.length === 0 ? (
          <p className="px-2 py-2 text-xs text-slate-500">No recent sessions</p>
        ) : (
          recentSessions.map((item) => {
            const isActive = item.id === id;
            return (
              <Link
                key={item.id}
                to={item.status === 'completed' && !isActive ? `/report/${item.id}` : `/chat/${item.id}`}
                onClick={() => setMobileSidebarOpen(false)}
                className={`block px-3 py-2.5 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium truncate">{item.role}</span>
                  {item.averageScore > 0 && <ScorePill score={item.averageScore} size="xs" />}
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                  {item.category} · {item.difficulty}
                </p>
              </Link>
            );
          })
        )}
      </div>

      <div className="p-3 border-t border-slate-800 shrink-0">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-50">
        <div className="flex items-center gap-2.5 text-sm font-medium text-slate-600">
          <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
          <span>Loading interview studio...</span>
        </div>
      </div>
    );
  }

  if (error || !session) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-slate-50 px-4 text-center">
        <AlertCircle className="w-8 h-8 text-rose-600 mb-3" />
        <h1 className="text-lg font-bold text-slate-900">Unable to load interview session</h1>
        <p className="text-sm text-slate-600 mt-1">{error || 'Session could not be found.'}</p>
        <Link
          to="/dashboard"
          className="mt-5 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700"
        >
          Return to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="h-screen w-full overflow-hidden flex bg-slate-50 text-slate-900">
      {/* Desktop Collapsible Left Sidebar */}
      {sidebarOpen && <aside className="hidden lg:block shrink-0 h-full">{sidebarContent}</aside>}

      {/* Mobile Sidebar Overlay */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <aside className="relative z-10 h-full">{sidebarContent}</aside>
        </div>
      )}

      {/* Main Studio Column */}
      <div className="flex-1 flex flex-col min-w-0 h-full">
        {/* Pinned Top Bar (never scrolls off-screen) */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-5 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            {/* Desktop Sidebar Toggle */}
            <button
              type="button"
              onClick={() => setSidebarOpen((prev) => !prev)}
              className="hidden lg:inline-flex p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
            >
              {sidebarOpen ? (
                <PanelLeftClose className="w-4.5 h-4.5" />
              ) : (
                <PanelLeftOpen className="w-4.5 h-4.5" />
              )}
            </button>

            {/* Mobile Sidebar Toggle */}
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              aria-label="Open menu"
            >
              <PanelLeftOpen className="w-4.5 h-4.5" />
            </button>

            <div className="flex items-center gap-2 min-w-0">
              <span className="text-sm font-semibold text-slate-900 truncate max-w-[160px] sm:max-w-xs">
                {session.role}
              </span>
              <span className="hidden sm:inline-flex">
                <CategoryBadge category={session.category} />
              </span>
              <span className="hidden md:inline-flex px-2 py-0.5 text-xs font-medium text-slate-600 bg-slate-100 border border-slate-200 rounded-md whitespace-nowrap">
                {session.difficulty}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* Live Question Timer */}
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 border border-slate-200 rounded-lg text-xs font-mono font-semibold text-slate-700 tabular-nums">
              <Clock className="w-3.5 h-3.5 text-slate-500" />
              <span>{formatTimer(elapsedSeconds)}</span>
            </div>

            {/* 10-Step Progress Indicator */}
            <div className="hidden sm:flex items-center gap-2.5">
              <span className="text-xs font-mono font-semibold text-slate-700 tabular-nums whitespace-nowrap">
                Q {activeQuestionNumber} / {session.totalQuestions}
              </span>
              <div className="flex items-center gap-1" aria-hidden="true">
                {Array.from({ length: session.totalQuestions }).map((_, idx) => {
                  const answered = Boolean(session.turns[idx]?.evaluation);
                  const current =
                    session.status === 'in_progress' && session.currentQuestionIndex === idx;
                  return (
                    <span
                      key={idx}
                      className={`h-1.5 w-2.5 rounded-full ${
                        answered
                          ? 'bg-indigo-600'
                          : current
                            ? 'bg-indigo-300'
                            : 'bg-slate-200'
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            {/* Mobile/Tablet Analytics Drawer Button (< xl) */}
            <button
              type="button"
              onClick={() => setAnalyticsDrawerOpen(true)}
              className="xl:hidden inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer whitespace-nowrap"
            >
              <BarChart3 className="w-3.5 h-3.5 text-indigo-600" />
              <span>Analytics</span>
            </button>

            {/* View Report Button on Completion */}
            {session.status === 'completed' && (
              <Link
                to={`/report/${session.id}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors whitespace-nowrap"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>View Report</span>
              </Link>
            )}
          </div>
        </header>

        {/* Workspace Body: Center Chat Stream + Right Analytics Panel */}
        <div className="flex-1 flex min-h-0 overflow-hidden">
          {/* Center Chat Stream & Composer */}
          <div className="flex-1 flex flex-col min-w-0 h-full">
            {/* Scrollable Messages Stream */}
            <div ref={chatContainerRef} className="flex-1 overflow-y-auto custom-scrollbar px-4 sm:px-6 lg:px-8 py-6 space-y-6">
              <div className="max-w-3xl mx-auto space-y-6">
                {visibleTurns.map((turn) => (
                  <div key={turn.questionIndex} className="space-y-4">
                    {/* AI Interviewer Question Bubble */}
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white text-xs font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">
                        AI
                      </div>
                      <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-xs px-4 py-3.5 max-w-2xl shadow-xs">
                        <div className="flex items-center gap-2 text-[11px] font-medium text-slate-500 mb-1">
                          <span className="font-mono font-semibold text-indigo-600">
                            Question {turn.questionIndex + 1} of {session.totalQuestions}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{turn.focusArea}</span>
                        </div>
                        <p className="text-sm text-slate-900 leading-relaxed">{turn.question}</p>
                      </div>
                    </div>

                    {/* Candidate Answer Bubble */}
                    {turn.candidateAnswer && (
                      <div className="flex justify-end">
                        <div className="bg-indigo-600 text-white rounded-2xl rounded-tr-xs px-4 py-3.5 max-w-2xl shadow-xs">
                          <p className="text-sm leading-relaxed whitespace-pre-wrap">
                            {turn.candidateAnswer}
                          </p>
                          {turn.durationSeconds !== undefined && (
                            <p className="text-[11px] text-indigo-200 mt-1.5 font-mono tabular-nums text-right">
                              Answered in {formatTimer(turn.durationSeconds)}
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Tabbed Evaluation Card */}
                    {turn.evaluation && (
                      <div className="pl-11">
                        <EvaluationCard
                          questionNumber={turn.questionIndex + 1}
                          evaluation={turn.evaluation}
                        />
                      </div>
                    )}
                  </div>
                ))}

                {/* Typing / Evaluating Indicator */}
                {isEvaluating && (
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white text-xs font-mono font-bold flex items-center justify-center shrink-0">
                      AI
                    </div>
                    <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-xs px-4 py-3 text-sm text-slate-600 flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
                      <span>Evaluating your response across 4 rubric dimensions...</span>
                    </div>
                  </div>
                )}

                {/* Completion Card inside Stream */}
                {session.status === 'completed' && (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />
                      <div>
                        <h3 className="text-sm font-semibold text-emerald-950">
                          All 10 interview questions completed
                        </h3>
                        <p className="text-xs text-emerald-800 mt-0.5">
                          Final session average:{' '}
                          <span className="font-mono font-bold tabular-nums">
                            {session.averageScore.toFixed(1)} / 10
                          </span>
                          . Your detailed breakdown and printable PDF transcript are ready.
                        </p>
                      </div>
                    </div>
                    <Link
                      to={`/report/${session.id}`}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>View Report</span>
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Answer Composer */}
            <div className="bg-white border-t border-slate-200 px-4 sm:px-6 lg:px-8 py-3.5 shrink-0">
              <div className="max-w-3xl mx-auto">
                {speechNotice && (
                  <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5 mb-2">
                    {speechNotice}
                  </p>
                )}

                {session.status === 'completed' ? (
                  <div className="flex items-center justify-between gap-4 py-1.5">
                    <p className="text-sm text-slate-600">
                      This interview session is complete.
                    </p>
                    <div className="flex items-center gap-3">
                      <Link
                        to="/setup"
                        className="px-3.5 py-2 text-xs font-semibold text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-lg whitespace-nowrap"
                      >
                        Start Another
                      </Link>
                      <Link
                        to={`/report/${session.id}`}
                        className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg whitespace-nowrap"
                      >
                        Open Analysis Report
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-end gap-2.5">
                    <div className="flex-1 relative">
                      <textarea
                        rows={2}
                        value={answerText}
                        onChange={(e) => setAnswerText(e.target.value)}
                        onKeyDown={handleComposerKeyDown}
                        disabled={isEvaluating}
                        placeholder={
                          isListening
                            ? 'Listening... speak your answer clearly'
                            : 'Type your structured answer (Enter to send, Shift+Enter for new line)...'
                        }
                        className="w-full resize-none px-3.5 py-2.5 text-sm text-slate-900 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white disabled:opacity-60"
                      />
                    </div>

                    {/* Voice Dictation Mic Button */}
                    <button
                      type="button"
                      onClick={toggleVoiceDictation}
                      disabled={isEvaluating}
                      title={isListening ? 'Stop voice dictation' : 'Start voice dictation'}
                      aria-label={isListening ? 'Stop voice dictation' : 'Start voice dictation'}
                      className={`p-3 rounded-xl border transition-colors shrink-0 cursor-pointer ${
                        isListening
                          ? 'bg-rose-50 border-rose-300 text-rose-600'
                          : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      {isListening ? <MicOff className="w-4.5 h-4.5" /> : <Mic className="w-4.5 h-4.5" />}
                    </button>

                    {/* Send Button */}
                    <button
                      type="button"
                      onClick={handleSendAnswer}
                      disabled={isEvaluating || !answerText.trim()}
                      aria-label="Send answer"
                      className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 rounded-xl transition-colors shrink-0 cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span className="hidden sm:inline">Send</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Desktop Right Live Analytics Panel */}
          <aside className="hidden xl:block w-84 border-l border-slate-200 bg-white overflow-y-auto custom-scrollbar shrink-0">
            <div className="px-5 py-3.5 border-b border-slate-200">
              <h2 className="text-sm font-semibold text-slate-900">Live Studio Analytics</h2>
            </div>
            <StudioAnalyticsPanel session={session} />
          </aside>
        </div>
      </div>

      {/* Mobile/Tablet Slide-over Analytics Drawer (< xl) */}
      {analyticsDrawerOpen && (
        <div className="fixed inset-0 z-50 xl:hidden flex justify-end">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setAnalyticsDrawerOpen(false)}
          />
          <aside className="relative z-10 w-80 max-w-full bg-white h-full overflow-y-auto custom-scrollbar shadow-xl flex flex-col">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between shrink-0">
              <h2 className="text-sm font-semibold text-slate-900">Live Studio Analytics</h2>
              <button
                type="button"
                onClick={() => setAnalyticsDrawerOpen(false)}
                className="p-1.5 text-slate-500 hover:text-slate-900 rounded-md"
                aria-label="Close analytics drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <StudioAnalyticsPanel session={session} />
          </aside>
        </div>
      )}
    </div>
  );
}
