import React from 'react';
import {
  RadialBarChart,
  RadialBar,
  PolarAngleAxis,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import type { EvaluationMetrics } from '../types/interview';

interface ConcentricMetricRingsProps {
  metrics: EvaluationMetrics;
  size?: number;
  compact?: boolean;
}

export function ConcentricMetricRings({
  metrics,
  size = 210,
  compact = false,
}: ConcentricMetricRingsProps) {
  // Ordered from innermost to outermost ring
  const ringData = [
    {
      name: 'Confidence',
      score: metrics.confidence,
      fill: '#D97706', // Amber
    },
    {
      name: 'Clarity',
      score: metrics.clarity,
      fill: '#0284C7', // Sky
    },
    {
      name: 'Technical',
      score: metrics.technicalAccuracy,
      fill: '#16A34A', // Emerald
    },
    {
      name: 'Relevance',
      score: metrics.relevance,
      fill: '#4F46E5', // Indigo
    },
  ];

  const avg =
    Math.round(
      ((metrics.relevance + metrics.technicalAccuracy + metrics.clarity + metrics.confidence) / 4) *
        10
    ) / 10;

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart
            cx="50%"
            cy="50%"
            innerRadius="30%"
            outerRadius="96%"
            barSize={compact ? 8 : 11}
            data={ringData}
            startAngle={90}
            endAngle={-270}
          >
            <PolarAngleAxis type="number" domain={[0, 10]} angleAxisId={0} tick={false} />
            <RadialBar
              background={{ fill: '#E2E8F0' }}
              dataKey="score"
              cornerRadius={8}
            />
            <Tooltip
              formatter={(value) => [`${Number(value ?? 0).toFixed(1)} / 10`, 'Score']}
              contentStyle={{
                backgroundColor: '#0F172A',
                border: 'none',
                borderRadius: '8px',
                color: '#F8FAFC',
                fontSize: '12px',
                padding: '6px 10px',
              }}
              itemStyle={{ color: '#F8FAFC' }}
              labelStyle={{ color: '#94A3B8', fontWeight: 600 }}
            />
          </RadialBarChart>
        </ResponsiveContainer>

        {/* Center Average Callout */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-lg font-bold text-slate-900 tabular-nums leading-none">
            {avg.toFixed(1)}
          </span>
          <span className="text-[11px] font-medium text-slate-500 mt-0.5 tabular-nums">/ 10</span>
        </div>
      </div>

      {/* Ring Legend */}
      <div className={`grid grid-cols-2 gap-x-2.5 gap-y-1.5 w-full ${compact ? 'mt-2' : 'mt-3'}`}>
        {[...ringData].reverse().map((item) => (
          <div key={item.name} className="flex items-center justify-between text-[11px]">
            <span className="flex items-center gap-1.5 text-slate-600 min-w-0">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: item.fill }}
                aria-hidden="true"
              />
              <span className="truncate">{item.name}</span>
            </span>
            <span className="font-mono font-semibold text-slate-900 tabular-nums ml-1 shrink-0">
              {item.score.toFixed(1)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
