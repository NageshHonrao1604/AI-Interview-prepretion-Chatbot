import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Code2,
  BarChart3,
  Palette,
  Compass,
  Megaphone,
  Briefcase,
  CheckCircle2,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { createInterviewSession } from '../services/api.js';
import type { InterviewCategory, DifficultyLevel } from '../types/interview';

const PRESET_ROLES = [
  { name: 'Software Developer', icon: Code2 },
  { name: 'Data Analyst', icon: BarChart3 },
  { name: 'UI UX Designer', icon: Palette },
  { name: 'Product Manager', icon: Compass },
  { name: 'Marketing Executive', icon: Megaphone },
];

const CATEGORIES: Array<{
  id: InterviewCategory;
  description: string;
}> = [
  {
    id: 'Technical',
    description: 'Architecture, domain execution, debugging, and real-world system trade-offs.',
  },
  {
    id: 'HR',
    description: 'Role motivation, prioritization, stakeholder communication, and team fit.',
  },
  {
    id: 'Behavioral',
    description: 'Structured STAR scenarios covering ownership, conflict, and ambiguity.',
  },
];

const DIFFICULTIES: Array<{
  id: DifficultyLevel;
  description: string;
}> = [
  {
    id: 'Beginner',
    description: 'Foundational concepts and clear step-by-step reasoning for entry-level roles.',
  },
  {
    id: 'Intermediate',
    description: 'Production trade-offs, cross-team collaboration, and measurable execution.',
  },
  {
    id: 'Advanced',
    description: 'High-scale edge cases, failure recovery, and senior leadership judgment.',
  },
];

const RUBRIC_DIMENSIONS = [
  {
    title: 'Relevance',
    detail: 'Direct alignment with the prompt and role expectations (0–10).',
  },
  {
    title: 'Technical Accuracy',
    detail: 'Depth, factual rigor, and domain-specific methodology (0–10).',
  },
  {
    title: 'Communication Clarity',
    detail: 'Logical structure, conciseness, and clear transitions (0–10).',
  },
  {
    title: 'Confidence',
    detail: 'Decisive ownership, composure, and measurable outcomes (0–10).',
  },
];

export default function SetupPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialRoleParam = searchParams.get('role') || '';
  const isPreset = PRESET_ROLES.some((r) => r.name === initialRoleParam);

  const [selectedPreset, setSelectedPreset] = useState<string>(
    isPreset ? initialRoleParam : initialRoleParam ? 'Custom' : 'Software Developer'
  );
  const [customRole, setCustomRole] = useState<string>(
    !isPreset && initialRoleParam ? initialRoleParam : ''
  );
  const [category, setCategory] = useState<InterviewCategory>('Technical');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('Intermediate');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const effectiveRole =
    customRole.trim().length > 0
      ? customRole.trim()
      : selectedPreset !== 'Custom'
        ? selectedPreset
        : '';

  const handleSelectPreset = (roleName: string) => {
    setSelectedPreset(roleName);
    setCustomRole('');
    setError('');
  };

  const handleStartInterview = async () => {
    setError('');
    if (!effectiveRole) {
      setError('Please select a target job role or enter a custom role title.');
      return;
    }

    setIsSubmitting(true);
    try {
      const session = await createInterviewSession({
        role: effectiveRole,
        category,
        difficulty,
      });
      navigate(`/chat/${session.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not start interview session.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Configure Mock Interview
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Customize your 10-question open-ended interview studio and evaluation rubric.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3.5 text-sm text-rose-800 bg-rose-50 border border-rose-200 rounded-xl"
          >
            <AlertCircle className="w-4 h-4 text-rose-600 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Step 1: Target Job Role */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900">1. Target Job Role</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Choose a preset track or enter any custom role title below.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {PRESET_ROLES.map((item) => {
              const Icon = item.icon;
              const active = selectedPreset === item.name && customRole.trim() === '';
              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => handleSelectPreset(item.name)}
                  className={`flex items-center justify-between gap-3 p-3.5 rounded-lg border text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-indigo-600 bg-indigo-50/70 text-indigo-950'
                      : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-4.5 h-4.5 shrink-0 ${
                        active ? 'text-indigo-600' : 'text-slate-500'
                      }`}
                    />
                    <span className="text-sm font-medium truncate">{item.name}</span>
                  </span>
                  {active && <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />}
                </button>
              );
            })}
          </div>

          <div className="pt-2">
            <label htmlFor="customRole" className="block text-xs font-medium text-slate-700 mb-1.5">
              Or enter a custom role (optional)
            </label>
            <div className="relative max-w-md">
              <Briefcase className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="customRole"
                type="text"
                value={customRole}
                onChange={(e) => {
                  setCustomRole(e.target.value);
                  if (e.target.value.trim()) {
                    setSelectedPreset('Custom');
                  }
                }}
                placeholder="e.g. Machine Learning Engineer, DevOps Lead..."
                className="w-full pl-10 pr-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600"
              />
            </div>
          </div>
        </section>

        {/* Step 2 & 3: Category and Difficulty */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Interview Category */}
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">2. Interview Category</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Select the focus area for your 10 interview prompts.
              </p>
            </div>

            <div className="space-y-3">
              {CATEGORIES.map((cat) => {
                const active = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`w-full text-left p-4 rounded-lg border transition-colors cursor-pointer ${
                      active
                        ? 'border-indigo-600 bg-indigo-50/70'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-sm font-semibold ${
                          active ? 'text-indigo-950' : 'text-slate-900'
                        }`}
                      >
                        {cat.id}
                      </span>
                      {active && <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />}
                    </div>
                    <p className="text-xs text-slate-600 mt-1">{cat.description}</p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Difficulty Level */}
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">3. Difficulty Level</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Adjust question depth and grading strictness.
              </p>
            </div>

            <div className="space-y-3">
              {DIFFICULTIES.map((diff) => {
                const active = difficulty === diff.id;
                return (
                  <button
                    key={diff.id}
                    type="button"
                    onClick={() => setDifficulty(diff.id)}
                    className={`w-full text-left p-4 rounded-lg border transition-colors cursor-pointer ${
                      active
                        ? 'border-indigo-600 bg-indigo-50/70'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-sm font-semibold ${
                          active ? 'text-indigo-950' : 'text-slate-900'
                        }`}
                      >
                        {diff.id}
                      </span>
                      {active && <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />}
                    </div>
                    <p className="text-xs text-slate-600 mt-1">{diff.description}</p>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Grading Rubric Preview Strip */}
        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <h2 className="text-sm font-semibold text-slate-900">
              Evaluated Grading Rubric (Scored out of 10 per response)
            </h2>
            <span className="text-xs text-slate-500">4 weighted dimensions</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {RUBRIC_DIMENSIONS.map((dim) => (
              <div
                key={dim.title}
                className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/80"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-900">{dim.title}</span>
                  <span className="text-[11px] font-mono text-indigo-600 font-semibold">/ 10</span>
                </div>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{dim.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Session Summary Strip + Start Button */}
        <section className="bg-slate-900 text-white rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-400">Session Summary</p>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm sm:text-base font-semibold">
              <span>{effectiveRole || 'Select a role'}</span>
              <span className="text-slate-500" aria-hidden="true">
                ·
              </span>
              <span className="text-indigo-300">{category}</span>
              <span className="text-slate-500" aria-hidden="true">
                ·
              </span>
              <span>{difficulty}</span>
              <span className="text-slate-500" aria-hidden="true">
                ·
              </span>
              <span className="font-mono text-sm text-slate-300">10 Questions</span>
            </div>
          </div>

          <button
            type="button"
            disabled={isSubmitting || !effectiveRole}
            onClick={handleStartInterview}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Preparing Studio...</span>
              </>
            ) : (
              <>
                <span>Start Interview</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </section>
      </main>
    </div>
  );
}
