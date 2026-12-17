import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Printer,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Lightbulb,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Navbar } from '../components/Navbar';
import { CategoryBadge, ScorePill } from '../components/ScoreBadge';
import { getInterviewReport, createInterviewSession } from '../services/api.js';
import type { InterviewReport } from '../types/interview';

export default function ReportPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [report, setReport] = useState<InterviewReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retrying, setRetrying] = useState(false);
  const [expandedMap, setExpandedMap] = useState<Record<number, boolean>>({ 0: true });

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    getInterviewReport(id)
      .then((data) => {
        if (active) {
          setReport(data);
          setError('');
        }
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load report.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handlePrintPdf = () => {
    window.print();
  };

  const handleTryAgain = async () => {
    if (!report) return;
    setRetrying(true);
    try {
      const nextSession = await createInterviewSession({
        role: report.session.role,
        category: report.session.category,
        difficulty: report.session.difficulty,
      });
      navigate(`/chat/${nextSession.id}`);
    } catch {
      setRetrying(false);
    }
  };

  const toggleTurn = (index: number) => {
    setExpandedMap((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const setAllExpanded = (expanded: boolean) => {
    if (!report) return;
    const next: Record<number, boolean> = {};
    report.session.turns.forEach((_, i) => {
      next[i] = expanded;
    });
    setExpandedMap(next);
  };

  const formatMinutes = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${mins}m ${rem}s`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="flex items-center gap-2.5 text-sm font-medium text-slate-600">
            <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
            <span>Compiling interview report...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center px-4 text-center">
          <AlertCircle className="w-8 h-8 text-rose-600 mb-3" />
          <h1 className="text-lg font-bold text-slate-900">Report unavailable</h1>
          <p className="text-sm text-slate-600 mt-1">{error || 'Session not found.'}</p>
          <Link
            to="/dashboard"
            className="mt-5 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const { session } = report;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Top Action Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </Link>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handlePrintPdf}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-4 h-4 text-slate-500" />
              <span>Download / Print PDF</span>
            </button>
            <button
              type="button"
              disabled={retrying}
              onClick={handleTryAgain}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              {retrying ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <RotateCcw className="w-4 h-4" />
              )}
              <span>Try Again</span>
            </button>
          </div>
        </div>

        {/* Hero Summary Banner */}
        <section className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 print-break-inside-avoid">
          <div className="space-y-3">
            <p className="text-xs font-semibold text-indigo-300 tracking-wide">
              Interview Performance Report
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{session.role}</h1>
            <div className="flex flex-wrap items-center gap-3 text-sm text-slate-300">
              <CategoryBadge category={session.category} />
              <span className="px-2.5 py-0.5 text-xs font-medium bg-slate-800 border border-slate-700 rounded-md text-slate-200">
                {session.difficulty}
              </span>
              <span className="text-slate-500" aria-hidden="true">
                ·
              </span>
              <span className="tabular-nums">
                {new Date(session.createdAt).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </span>
              <span className="text-slate-500" aria-hidden="true">
                ·
              </span>
              <span className="font-mono text-xs tabular-nums">
                Duration {formatMinutes(report.totalDurationSeconds)}
              </span>
            </div>
          </div>

          <div className="bg-slate-800/80 border border-slate-700 rounded-xl px-6 py-4 text-left md:text-right shrink-0">
            <p className="text-xs font-medium text-slate-400">Final Score</p>
            <p className="text-4xl font-bold text-white tabular-nums mt-1">
              {report.overallScore.toFixed(1)}
              <span className="text-lg font-medium text-slate-400 ml-1">/10</span>
            </p>
          </div>
        </section>

        {/* 2-Column Charts Row: Skill Breakdown + Question Progression */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 print-break-inside-avoid">
          {/* Skill Breakdown Horizontal Bars */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="mb-5">
              <h2 className="text-base font-semibold text-slate-900">Skill Breakdown</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Aggregated scores across all evaluated dimensions (0–10)
              </p>
            </div>
            <div className="space-y-4">
              {report.skillBreakdown.map((item) => {
                const isOverall = item.dimension === 'Overall Score';
                const barColor = isOverall
                  ? 'bg-slate-900'
                  : item.score >= 8
                    ? 'bg-emerald-600'
                    : item.score >= 6
                      ? 'bg-indigo-600'
                      : 'bg-amber-500';
                return (
                  <div key={item.dimension}>
                    <div className="flex items-center justify-between text-xs sm:text-sm mb-1.5">
                      <span className={isOverall ? 'font-bold text-slate-900' : 'font-medium text-slate-700'}>
                        {item.dimension}
                      </span>
                      <span className="font-mono font-semibold text-slate-900 tabular-nums">
                        {item.score.toFixed(1)} / 10
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${barColor} rounded-full`}
                        style={{ width: `${Math.min(100, (item.score / 10) * 100)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Question Progression BarChart (Q1–Q10) */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="mb-4">
              <h2 className="text-base font-semibold text-slate-900">Question Progression</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Individual score trajectory from Q1 through Q10
              </p>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={report.questionProgression}
                  margin={{ top: 10, right: 8, left: -20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="question"
                    tick={{ fontSize: 12, fill: '#64748B' }}
                    axisLine={{ stroke: '#E2E8F0' }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 10]}
                    ticks={[0, 2, 4, 6, 8, 10]}
                    tick={{ fontSize: 12, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(value) => [
                      `${Number(value ?? 0).toFixed(1)} / 10`,
                      'Score',
                    ]}
                    contentStyle={{
                      backgroundColor: '#0F172A',
                      border: 'none',
                      borderRadius: '8px',
                      color: '#F8FAFC',
                      fontSize: '12px',
                    }}
                    itemStyle={{ color: '#F8FAFC' }}
                    labelStyle={{ color: '#94A3B8', fontWeight: 600 }}
                  />
                  <Bar dataKey="score" fill="#4F46E5" radius={[5, 5, 0, 0]} barSize={26} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* Top Key Strengths & Areas for Improvement */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 print-break-inside-avoid">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2 mb-3">
              <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600 shrink-0" />
              <span>Top Key Strengths</span>
            </h2>
            <ul className="space-y-2.5 text-sm text-slate-700 list-disc pl-5">
              {report.topStrengths.map((item, idx) => (
                <li key={idx} className="leading-relaxed">
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2 mb-3">
              <AlertTriangle className="w-4.5 h-4.5 text-amber-600 shrink-0" />
              <span>Areas for Improvement</span>
            </h2>
            <ul className="space-y-2.5 text-sm text-slate-700 list-disc pl-5">
              {report.areasForImprovement.map((item, idx) => (
                <li key={idx} className="leading-relaxed">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Expandable Full Question-by-Question Transcript */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Full Question-by-Question Transcript
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Inspect your answer, rubric feedback, and model ideal response for all 10 prompts
              </p>
            </div>
            <div className="flex items-center gap-2 no-print">
              <button
                type="button"
                onClick={() => setAllExpanded(true)}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
              >
                Expand All
              </button>
              <button
                type="button"
                onClick={() => setAllExpanded(false)}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
              >
                Collapse All
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {session.turns.map((turn, idx) => {
              const isOpen = Boolean(expandedMap[idx]);
              return (
                <div
                  key={idx}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden print-break-inside-avoid"
                >
                  <button
                    type="button"
                    onClick={() => toggleTurn(idx)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-50/70 transition-colors cursor-pointer"
                    aria-expanded={isOpen}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                        <span className="font-mono font-semibold text-indigo-600">
                          Q{idx + 1}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{turn.focusArea}</span>
                      </div>
                      <p className="text-sm font-semibold text-slate-900 line-clamp-2">
                        {turn.question}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {turn.evaluation ? (
                        <ScorePill score={turn.evaluation.overallScore} />
                      ) : (
                        <span className="text-xs text-slate-400">Unanswered</span>
                      )}
                      <span className="text-slate-400 no-print">
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </span>
                    </div>
                  </button>

                  <div
                    className={`${
                      isOpen ? 'block' : 'hidden'
                    } print-expand border-t border-slate-200 p-5 space-y-5 bg-slate-50/40`}
                  >
                    {/* Candidate Answer */}
                    <div>
                      <p className="text-xs font-semibold text-slate-500 mb-1.5">Your Answer</p>
                      <div className="bg-white border border-slate-200 rounded-lg p-3.5 text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">
                        {turn.candidateAnswer || 'No response recorded for this question.'}
                      </div>
                    </div>

                    {/* Feedback Bullets */}
                    {turn.evaluation && (
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs leading-relaxed">
                        <div className="bg-white border border-slate-200 rounded-lg p-3.5">
                          <p className="font-semibold text-emerald-700 flex items-center gap-1.5 mb-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            <span>Strengths</span>
                          </p>
                          <ul className="list-disc pl-4 space-y-1 text-slate-700">
                            {turn.evaluation.strengths.map((s, sIdx) => (
                              <li key={sIdx}>{s}</li>
                            ))}
                          </ul>
                        </div>

                        <div className="bg-white border border-slate-200 rounded-lg p-3.5">
                          <p className="font-semibold text-rose-700 flex items-center gap-1.5 mb-1.5">
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                            <span>Weaknesses</span>
                          </p>
                          <ul className="list-disc pl-4 space-y-1 text-slate-700">
                            {turn.evaluation.weaknesses.map((w, wIdx) => (
                              <li key={wIdx}>{w}</li>
                            ))}
                          </ul>
                        </div>

                        <div className="bg-white border border-slate-200 rounded-lg p-3.5">
                          <p className="font-semibold text-amber-700 flex items-center gap-1.5 mb-1.5">
                            <Lightbulb className="w-3.5 h-3.5 shrink-0" />
                            <span>Improvements</span>
                          </p>
                          <ul className="list-disc pl-4 space-y-1 text-slate-700">
                            {turn.evaluation.improvements.map((imp, iIdx) => (
                              <li key={iIdx}>{imp}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}

                    {/* Ideal Sample Answer */}
                    <div>
                      <p className="text-xs font-semibold text-indigo-700 flex items-center gap-1.5 mb-1.5">
                        <Sparkles className="w-3.5 h-3.5 shrink-0" />
                        <span>Ideal Sample Answer</span>
                      </p>
                      <div className="bg-indigo-50/50 border border-indigo-200/80 rounded-lg p-3.5 text-sm text-slate-800 leading-relaxed">
                        {turn.idealAnswer}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
