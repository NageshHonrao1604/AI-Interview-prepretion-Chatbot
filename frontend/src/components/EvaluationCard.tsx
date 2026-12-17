import React, { useState } from 'react';
import { CheckCircle2, AlertTriangle, Lightbulb, Sparkles } from 'lucide-react';
import { ScorePill } from './ScoreBadge';
import type { AnswerEvaluation } from '../types/interview';

interface EvaluationCardProps {
  questionNumber: number;
  evaluation: AnswerEvaluation;
}

export function EvaluationCard({ questionNumber, evaluation }: EvaluationCardProps) {
  const [activeTab, setActiveTab] = useState<'feedback' | 'ideal'>('feedback');

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs max-w-2xl">
      {/* Card Header with Tabs & Score Badge */}
      <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 p-0.5 bg-slate-200/75 rounded-lg">
          <button
            type="button"
            onClick={() => setActiveTab('feedback')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'feedback'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Feedback
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('ideal')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'ideal'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Ideal Answer
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="text-xs font-medium text-slate-500 tabular-nums">
            Q{questionNumber} Evaluation
          </span>
          <ScorePill score={evaluation.overallScore} />
        </div>
      </div>

      {/* Tab Body */}
      <div className="p-4 text-xs sm:text-[13px] leading-relaxed">
        {activeTab === 'feedback' ? (
          <div className="space-y-3.5">
            {/* Strengths */}
            <div>
              <p className="font-semibold text-emerald-700 flex items-center gap-1.5 mb-1">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>Strengths</span>
              </p>
              <ul className="list-disc pl-5 space-y-1 text-slate-700">
                {evaluation.strengths.map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ul>
            </div>

            {/* Weaknesses */}
            <div>
              <p className="font-semibold text-rose-700 flex items-center gap-1.5 mb-1">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>Weaknesses</span>
              </p>
              <ul className="list-disc pl-5 space-y-1 text-slate-700">
                {evaluation.weaknesses.map((w, idx) => (
                  <li key={idx}>{w}</li>
                ))}
              </ul>
            </div>

            {/* Suggested Improvements */}
            <div>
              <p className="font-semibold text-amber-700 flex items-center gap-1.5 mb-1">
                <Lightbulb className="w-3.5 h-3.5 shrink-0" />
                <span>Suggested Improvements</span>
              </p>
              <ul className="list-disc pl-5 space-y-1 text-slate-700">
                {evaluation.improvements.map((imp, idx) => (
                  <li key={idx}>{imp}</li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="font-semibold text-indigo-700 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>Model Ideal Response</span>
            </p>
            <p className="text-slate-700 leading-relaxed bg-slate-50 border border-slate-200/80 rounded-lg p-3.5">
              {evaluation.idealAnswer}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
