import React from 'react';
import { ConcentricMetricRings } from './ConcentricMetricRings';
import type { InterviewSession, EvaluationMetrics } from '../types/interview';

interface StudioAnalyticsPanelProps {
  session: InterviewSession;
}

const ZERO_METRICS: EvaluationMetrics = {
  relevance: 0,
  technicalAccuracy: 0,
  clarity: 0,
  confidence: 0,
};

export function StudioAnalyticsPanel({ session }: StudioAnalyticsPanelProps) {
  const answeredTurns = session.turns.filter((t) => Boolean(t.evaluation));
  const lastEvaluation =
    answeredTurns.length > 0 ? answeredTurns[answeredTurns.length - 1].evaluation : undefined;

  const activeMetrics = lastEvaluation ? lastEvaluation.metrics : ZERO_METRICS;

  const metricBars = [
    { label: 'Relevance', value: activeMetrics.relevance, color: 'bg-indigo-600' },
    { label: 'Technical Accuracy', value: activeMetrics.technicalAccuracy, color: 'bg-emerald-600' },
    { label: 'Clarity', value: activeMetrics.clarity, color: 'bg-sky-600' },
    { label: 'Confidence', value: activeMetrics.confidence, color: 'bg-amber-600' },
  ];

  return (
    <div className="p-5 space-y-6">
      {/* Average Score Header Card */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500">Session Average</p>
          <p className="text-2xl font-bold text-slate-900 tabular-nums mt-0.5">
            {answeredTurns.length > 0 ? session.averageScore.toFixed(1) : '—'}
            <span className="text-sm font-medium text-slate-400 ml-1">/10</span>
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs font-medium text-slate-500">Answered</p>
          <p className="text-sm font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
            {answeredTurns.length} / {session.totalQuestions}
          </p>
        </div>
      </div>

      {/* Apple Watch-Style Concentric Radial Activity Rings */}
      <div className="border border-slate-200 rounded-xl p-4 bg-white">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-semibold text-slate-900">Concentric Activity Rings</h3>
          <span className="text-[11px] text-slate-500">
            {lastEvaluation ? `Q${answeredTurns.length}` : 'Awaiting Q1'}
          </span>
        </div>
        <ConcentricMetricRings metrics={activeMetrics} size={184} compact />
      </div>

      {/* Last Answer Analysis Bars */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold text-slate-900">Last Answer Analysis</h3>
          <span className="text-[11px] text-slate-500 tabular-nums">0–10 scale</span>
        </div>
        <div className="space-y-2.5">
          {metricBars.map((bar) => (
            <div key={bar.label}>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-slate-600">{bar.label}</span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {lastEvaluation ? bar.value.toFixed(1) : '0.0'}
                </span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full ${bar.color} rounded-full transition-all duration-300`}
                  style={{ width: `${Math.min(100, (bar.value / 10) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Q1 - Q10 Progress Bars */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-semibold text-slate-900">Q1–Q10 Score Progress</h3>
        <div className="space-y-1.5">
          {session.turns.map((turn, idx) => {
            const score = turn.evaluation?.overallScore ?? 0;
            const isCurrent = session.status === 'in_progress' && session.currentQuestionIndex === idx;
            const barColor =
              score >= 8 ? 'bg-emerald-600' : score >= 6 ? 'bg-amber-500' : 'bg-rose-500';

            return (
              <div key={idx} className="flex items-center gap-2.5 text-xs">
                <span
                  className={`w-7 font-mono tabular-nums ${
                    isCurrent ? 'font-bold text-indigo-600' : 'text-slate-500'
                  }`}
                >
                  Q{idx + 1}
                </span>
                <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                  {turn.evaluation ? (
                    <div
                      className={`h-full ${barColor} rounded-full`}
                      style={{ width: `${(score / 10) * 100}%` }}
                    />
                  ) : isCurrent ? (
                    <div className="h-full w-1/4 bg-indigo-200 rounded-full" />
                  ) : null}
                </div>
                <span className="w-8 text-right font-mono tabular-nums text-slate-700">
                  {turn.evaluation ? score.toFixed(1) : '—'}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
