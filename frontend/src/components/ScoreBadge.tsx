import React from 'react';
import type { InterviewCategory } from '../types/interview';

export function getScoreStyles(score: number) {
  if (score >= 8) {
    return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  }
  if (score >= 6) {
    return 'bg-amber-50 text-amber-700 border-amber-200';
  }
  return 'bg-rose-50 text-rose-700 border-rose-200';
}

export function ScorePill({ score, size = 'sm' }: { score: number; size?: 'xs' | 'sm' }) {
  const padding = size === 'xs' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs';
  return (
    <span
      className={`inline-flex items-center font-mono font-semibold border rounded-full tabular-nums whitespace-nowrap shrink-0 ${padding} ${getScoreStyles(
        score
      )}`}
    >
      {score.toFixed(1)}/10
    </span>
  );
}

export function CategoryBadge({ category }: { category: InterviewCategory }) {
  const styles: Record<InterviewCategory, string> = {
    Technical: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    HR: 'bg-sky-50 text-sky-700 border-sky-200',
    Behavioral: 'bg-violet-50 text-violet-700 border-violet-200',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 text-xs font-medium border rounded-md whitespace-nowrap shrink-0 ${styles[category]}`}
    >
      {category}
    </span>
  );
}
