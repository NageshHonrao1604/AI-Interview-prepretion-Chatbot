import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  SlidersHorizontal,
  MessageSquareText,
  FileBarChart2,
  CheckCircle2,
  AlertCircle,
  Code2,
  BarChart3,
  Palette,
  Compass,
  Megaphone,
  Briefcase,
  Mic,
  Target,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { BrandLogo } from '../components/BrandLogo';
import { ConcentricMetricRings } from '../components/ConcentricMetricRings';
import { useAuth } from '../context/AuthContext';

const SAMPLE_METRICS = {
  relevance: 8.8,
  technicalAccuracy: 8.5,
  clarity: 8.9,
  confidence: 8.2,
};

const SUPPORTED_ROLES = [
  {
    name: 'Software Developer',
    icon: Code2,
    focus: 'System design, concurrency, API reliability, and architecture trade-offs.',
  },
  {
    name: 'Data Analyst',
    icon: BarChart3,
    focus: 'SQL optimization, funnel diagnostics, experimentation, and KPI storytelling.',
  },
  {
    name: 'UI UX Designer',
    icon: Palette,
    focus: 'Design systems, accessibility audits, user flows, and critique rationale.',
  },
  {
    name: 'Product Manager',
    icon: Compass,
    focus: 'Prioritization frameworks, product sense, roadmap trade-offs, and metrics.',
  },
  {
    name: 'Marketing Executive',
    icon: Megaphone,
    focus: 'Acquisition channels, attribution, positioning, and campaign ROI.',
  },
  {
    name: 'Custom Role',
    icon: Briefcase,
    focus: 'Enter any target job title and difficulty to generate a tailored 10-question session.',
  },
];

export default function LandingPage() {
  const { user } = useAuth();
  const [previewTab, setPreviewTab] = useState<'feedback' | 'ideal'>('feedback');

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              {/* Hero Copy */}
              <div className="lg:col-span-6 space-y-6">
                <p className="text-sm font-semibold text-indigo-600 tracking-tight">
                  Open-Ended Mock Interview Studio
                </p>
                <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.12] [text-wrap:balance]">
                  Practice real interviews with instant, rubric-backed evaluation.
                </h1>
                <p className="text-lg text-slate-600 leading-relaxed max-w-xl">
                  Skip multiple-choice quizzes. Complete structured 10-question Technical, HR, and
                  Behavioral interviews by typing or speaking, receive multidimensional scoring after
                  every answer, and export full transcript reports.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Link
                    to={user ? '/setup' : '/signup'}
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors shadow-xs whitespace-nowrap shrink-0"
                  >
                    <span>{user ? 'Configure New Interview' : 'Start Practicing Free'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to={user ? '/dashboard' : '/login'}
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>{user ? 'Go to Dashboard' : 'Sign In to Account'}</span>
                  </Link>
                </div>

                <div className="pt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-500">
                  <span>10 Open-Ended Questions</span>
                  <span aria-hidden="true">·</span>
                  <span>4-Dimension Rubric (0–10)</span>
                  <span aria-hidden="true">·</span>
                  <span>Voice Dictation &amp; PDF Reports</span>
                </div>
              </div>

              {/* Interactive UI Preview Card */}
              <div className="lg:col-span-6">
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm">
                  {/* Preview Header */}
                  <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
                    <div>
                      <p className="text-xs font-medium text-slate-500">Live Evaluation Preview</p>
                      <p className="text-sm font-semibold text-slate-900 mt-0.5">
                        Software Developer · Technical · Advanced
                      </p>
                    </div>
                    <span className="px-2.5 py-1 text-xs font-mono font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-md tabular-nums whitespace-nowrap shrink-0">
                      8.6 / 10
                    </span>
                  </div>

                  {/* Preview Body: Concentric Rings + Tabbed Evaluation */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 pt-5 items-start">
                    {/* Concentric Metric Rings */}
                    <div className="sm:col-span-5 bg-white border border-slate-200 rounded-xl p-4">
                      <p className="text-xs font-semibold text-slate-700 mb-2 text-center">
                        Dimension Rings
                      </p>
                      <ConcentricMetricRings metrics={SAMPLE_METRICS} size={172} compact />
                    </div>

                    {/* Tabbed AI Evaluation Card */}
                    <div className="sm:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
                      <div className="flex items-center justify-between px-4 pt-3 pb-2 border-b border-slate-200 bg-slate-50/70">
                        <div className="flex items-center gap-1 p-0.5 bg-slate-200/70 rounded-lg">
                          <button
                            type="button"
                            onClick={() => setPreviewTab('feedback')}
                            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                              previewTab === 'feedback'
                                ? 'bg-white text-slate-900 shadow-xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            Feedback
                          </button>
                          <button
                            type="button"
                            onClick={() => setPreviewTab('ideal')}
                            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                              previewTab === 'ideal'
                                ? 'bg-white text-slate-900 shadow-xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            Ideal Answer
                          </button>
                        </div>
                        <span className="text-xs font-mono text-slate-500 tabular-nums">Q4 / 10</span>
                      </div>

                      <div className="p-4 space-y-3 text-xs leading-relaxed">
                        {previewTab === 'feedback' ? (
                          <>
                            <div>
                              <p className="font-semibold text-emerald-700 flex items-center gap-1.5 mb-1">
                                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                <span>Strengths</span>
                              </p>
                              <ul className="space-y-1 text-slate-600 pl-5 list-disc">
                                <li>Identified atomic Redis Lua scripts to prevent race conditions.</li>
                                <li>Covered graceful fail-open fallback under cache outage.</li>
                              </ul>
                            </div>
                            <div>
                              <p className="font-semibold text-amber-700 flex items-center gap-1.5 mb-1">
                                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                                <span>Suggested Improvement</span>
                              </p>
                              <ul className="space-y-1 text-slate-600 pl-5 list-disc">
                                <li>Quantify memory footprint per key at 50k RPS across regions.</li>
                              </ul>
                            </div>
                          </>
                        ) : (
                          <div>
                            <p className="font-semibold text-slate-900 mb-1.5">Model Ideal Response</p>
                            <p className="text-slate-600">
                              “I would use a Sliding Window Counter in Redis with atomic Lua scripts
                              partitioned by API key. To handle 50k RPS across regions, edge nodes
                              maintain local token caches synced asynchronously, with a fail-open
                              circuit breaker if Redis latency exceeds 15ms.”
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="py-16 lg:py-20 border-b border-slate-200 bg-slate-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-12">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                How PrepWise AI works
              </h2>
              <p className="text-slate-600 mt-2">
                A focused three-stage workflow built to mirror real panel interviews and surface
                measurable improvements over time.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
                  <SlidersHorizontal className="w-5 h-5" />
                </div>
                <p className="text-xs font-mono font-medium text-slate-500 mb-1">01. Configure</p>
                <h3 className="text-lg font-semibold text-slate-900">Configure Session</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  Choose from curated role tracks or enter a custom job title, then pick Technical,
                  HR, or Behavioral mode and Beginner, Intermediate, or Advanced difficulty.
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
                  <MessageSquareText className="w-5 h-5" />
                </div>
                <p className="text-xs font-mono font-medium text-slate-500 mb-1">02. Practice</p>
                <h3 className="text-lg font-semibold text-slate-900">
                  Interactive 10-Question Interview
                </h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  Respond in your own words via keyboard or browser voice dictation while tracking a
                  live timer, progress bar, and instant per-answer evaluation tabs.
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
                  <FileBarChart2 className="w-5 h-5" />
                </div>
                <p className="text-xs font-mono font-medium text-slate-500 mb-1">03. Review</p>
                <h3 className="text-lg font-semibold text-slate-900">Multidimensional Report</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  Inspect your full Q1–Q10 progression, aggregated skill breakdown, key strengths,
                  transcript answers, and model responses—ready to print or export as PDF.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section id="features" className="py-16 lg:py-20 bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-12">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Built for depth, not multiple-choice trivia
              </h2>
              <p className="text-slate-600 mt-2">
                Every session evaluates open-ended reasoning across four consistent scoring criteria.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="border border-slate-200 rounded-xl p-6 bg-slate-50/50">
                <div className="flex items-center gap-3 mb-3">
                  <MessageSquareText className="w-5 h-5 text-indigo-600 shrink-0" />
                  <h3 className="text-base font-semibold text-slate-900">
                    Open-Ended Technical, HR &amp; Behavioral Prompts
                  </h3>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  No static MCQ guessing. Articulate system trade-offs, STAR behavioral stories,
                  and stakeholder alignment scenarios just like a live hiring loop.
                </p>
              </div>

              <div className="border border-slate-200 rounded-xl p-6 bg-slate-50/50">
                <div className="flex items-center gap-3 mb-3">
                  <Target className="w-5 h-5 text-indigo-600 shrink-0" />
                  <h3 className="text-base font-semibold text-slate-900">
                    Instant 4-Metric Grading &amp; Concentric Rings
                  </h3>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Each answer is scored from 0 to 10 on Relevance, Technical Accuracy,
                  Communication Clarity, and Confidence—visualized in real time with radial rings.
                </p>
              </div>

              <div className="border border-slate-200 rounded-xl p-6 bg-slate-50/50">
                <div className="flex items-center gap-3 mb-3">
                  <Mic className="w-5 h-5 text-indigo-600 shrink-0" />
                  <h3 className="text-base font-semibold text-slate-900">
                    Live Speech Dictation &amp; Pacing Timer
                  </h3>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Speak naturally using built-in Web Speech dictation or compose structured written
                  responses while monitoring per-question timing.
                </p>
              </div>

              <div className="border border-slate-200 rounded-xl p-6 bg-slate-50/50">
                <div className="flex items-center gap-3 mb-3">
                  <FileBarChart2 className="w-5 h-5 text-indigo-600 shrink-0" />
                  <h3 className="text-base font-semibold text-slate-900">
                    Full Transcript &amp; Ideal Answer Comparisons
                  </h3>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Review side-by-side strengths, weaknesses, suggested improvements, and model ideal
                  responses across all 10 questions in an exportable PDF report.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Supported Roles Showcase */}
        <section id="roles" className="py-16 lg:py-20 bg-slate-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                  Supported roles &amp; custom tracks
                </h2>
                <p className="text-slate-600 mt-2">
                  Start with a preset career track or type any specialized role during setup.
                </p>
              </div>
              <Link
                to={user ? '/setup' : '/signup'}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700 whitespace-nowrap shrink-0"
              >
                <span>Configure a session</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {SUPPORTED_ROLES.map((role) => {
                const Icon = role.icon;
                const targetUrl = user
                  ? role.name === 'Custom Role'
                    ? '/setup'
                    : `/setup?role=${encodeURIComponent(role.name)}`
                  : '/signup';

                return (
                  <Link
                    key={role.name}
                    to={targetUrl}
                    className="group bg-white border border-slate-200 hover:border-indigo-300 rounded-xl p-5 transition-colors flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <div className="w-9 h-9 rounded-lg bg-slate-100 group-hover:bg-indigo-50 text-slate-700 group-hover:text-indigo-600 flex items-center justify-center transition-colors">
                          <Icon className="w-4.5 h-4.5" />
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition-colors" />
                      </div>
                      <h3 className="text-base font-semibold text-slate-900">{role.name}</h3>
                      <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{role.focus}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Clean Footer */}
      <footer className="bg-white border-t border-slate-200 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <BrandLogo size="sm" />
          <div className="flex items-center gap-6 text-sm text-slate-500">
            <a href="#how-it-works" className="hover:text-slate-900 transition-colors">
              How It Works
            </a>
            <a href="#features" className="hover:text-slate-900 transition-colors">
              Features
            </a>
            <a href="#roles" className="hover:text-slate-900 transition-colors">
              Roles
            </a>
            <Link to={user ? '/dashboard' : '/login'} className="hover:text-slate-900 transition-colors">
              {user ? 'Dashboard' : 'Login'}
            </Link>
          </div>
          <p className="text-xs text-slate-500">
            &copy; {new Date().getFullYear()} PrepWise AI. Mock interview preparation platform.
          </p>
        </div>
      </footer>
    </div>
  );
}
