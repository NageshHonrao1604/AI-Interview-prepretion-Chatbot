import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  ArrowUpRight,
  BarChart2,
  Award,
  TrendingUp,
  Layers,
  Search,
  ClipboardList,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Navbar } from '../components/Navbar';
import { ScorePill, CategoryBadge } from '../components/ScoreBadge';
import { useAuth } from '../context/AuthContext';
import { getDashboardAnalytics } from '../services/api.js';
import type { DashboardAnalytics, InterviewCategory } from '../types/interview';

export default function DashboardPage() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState<DashboardAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | InterviewCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    getDashboardAnalytics()
      .then((data) => {
        if (active) {
          setAnalytics(data as DashboardAnalytics);
          setError('');
        }
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load analytics.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredHistory = useMemo(() => {
    if (!analytics) return [];
    return analytics.recentInterviews.filter((item) => {
      const matchesCat = categoryFilter === 'All' || item.category === categoryFilter;
      const matchesSearch =
        !searchQuery.trim() ||
        item.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.difficulty.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCat && matchesSearch;
    });
  }, [analytics, categoryFilter, searchQuery]);

  const hasCompleted = (analytics?.stats.totalInterviews ?? 0) > 0;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Welcome back, {user?.name}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Track your interview performance across Technical, HR, and Behavioral tracks.
            </p>
          </div>
          <Link
            to="/setup"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors shadow-xs whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Start Practice</span>
          </Link>
        </div>

        {error && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-sm text-rose-800">
            {error}
          </div>
        )}

        {loading ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="h-28 bg-white border border-slate-200 rounded-xl animate-pulse"
                />
              ))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="h-72 bg-white border border-slate-200 rounded-xl animate-pulse" />
              <div className="h-72 bg-white border border-slate-200 rounded-xl animate-pulse" />
            </div>
          </div>
        ) : !hasCompleted && (analytics?.recentInterviews.length ?? 0) === 0 ? (
          /* Clean Empty State when no interviews completed yet */
          <div className="bg-white border border-slate-200 rounded-2xl p-10 sm:p-14 text-center max-w-2xl mx-auto mt-6">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-4">
              <ClipboardList className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">No completed interviews yet</h2>
            <p className="text-sm text-slate-600 mt-2 max-w-md mx-auto leading-relaxed">
              Configure your first 10-question mock interview to unlock performance trend charts,
              category accuracy breakdowns, and downloadable evaluation reports.
            </p>
            <div className="mt-6">
              <Link
                to="/setup"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors shadow-xs"
              >
                <Plus className="w-4 h-4" />
                <span>Start Your First Interview</span>
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* 4 Balanced Stat Cards */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-500">Total Interviews</p>
                  <p className="text-2xl font-bold text-slate-900 mt-2 tabular-nums">
                    {analytics?.stats.totalInterviews ?? 0}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">Completed 10-Q sessions</p>
                </div>
                <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                  <Layers className="w-4.5 h-4.5" />
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-500">Average Score</p>
                  <p className="text-2xl font-bold text-slate-900 mt-2 tabular-nums">
                    {hasCompleted ? analytics?.stats.averageScore.toFixed(1) : '—'}
                    <span className="text-sm font-medium text-slate-400 ml-1">/10</span>
                  </p>
                  <p className="text-xs text-slate-500 mt-1">Across all categories</p>
                </div>
                <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                  <BarChart2 className="w-4.5 h-4.5" />
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-500">Best Category</p>
                  <p className="text-2xl font-bold text-slate-900 mt-2">
                    {analytics?.stats.bestCategory || '—'}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">Highest average rubric</p>
                </div>
                <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <Award className="w-4.5 h-4.5" />
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-500">Latest Score</p>
                  <p className="text-2xl font-bold text-slate-900 mt-2 tabular-nums">
                    {hasCompleted ? analytics?.stats.latestScore.toFixed(1) : '—'}
                    <span className="text-sm font-medium text-slate-400 ml-1">/10</span>
                  </p>
                  <p className="text-xs text-slate-500 mt-1">Most recent completed</p>
                </div>
                <div className="w-9 h-9 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                  <TrendingUp className="w-4.5 h-4.5" />
                </div>
              </div>
            </section>

            {/* 2-Column Charts Row */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Performance Trend (AreaChart) */}
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <div className="mb-4">
                  <h2 className="text-base font-semibold text-slate-900">Performance Trend</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Overall interview score (0–10) across completed sessions
                  </p>
                </div>
                <div className="h-64 w-full">
                  {hasCompleted ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={analytics?.performanceTrend}
                        margin={{ top: 10, right: 12, left: -18, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient id="scoreAreaGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.22} />
                            <stop offset="95%" stopColor="#4F46E5" stopOpacity={0.0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                        <XAxis
                          dataKey="date"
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
                        <Area
                          type="monotone"
                          dataKey="score"
                          stroke="#4F46E5"
                          strokeWidth={2.5}
                          fillOpacity={1}
                          fill="url(#scoreAreaGrad)"
                          activeDot={{ r: 5, fill: '#4F46E5', stroke: '#FFFFFF', strokeWidth: 2 }}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-sm text-slate-500">
                      Complete an interview to populate your score trend.
                    </div>
                  )}
                </div>
              </div>

              {/* Category Accuracy (BarChart) */}
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <div className="mb-4">
                  <h2 className="text-base font-semibold text-slate-900">Category Accuracy</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Average rubric score comparing Technical, HR, and Behavioral tracks
                  </p>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={analytics?.categoryAccuracy}
                      margin={{ top: 10, right: 12, left: -18, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                      <XAxis
                        dataKey="category"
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
                          'Avg Score',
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
                      <Bar dataKey="averageScore" fill="#4F46E5" radius={[6, 6, 0, 0]} barSize={46} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </section>

            {/* Recent Interview History Table */}
            <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="p-5 sm:px-6 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">Recent Interview History</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Review full question-by-question transcripts or resume active sessions
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {/* Search */}
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Filter role..."
                      className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white"
                    />
                  </div>

                  {/* Category Filter Segmented Control */}
                  <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                    {(['All', 'Technical', 'HR', 'Behavioral'] as const).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategoryFilter(cat)}
                        className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                          categoryFilter === cat
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500">
                      <th className="py-3 px-6">Role</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Difficulty</th>
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Score</th>
                      <th className="py-3 px-6 text-right">Report</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm">
                    {filteredHistory.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-10 text-center text-sm text-slate-500">
                          No interview sessions match your current filter.
                        </td>
                      </tr>
                    ) : (
                      filteredHistory.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-3.5 px-6 font-medium text-slate-900 whitespace-nowrap">
                            {item.role}
                          </td>
                          <td className="py-3.5 px-4">
                            <CategoryBadge category={item.category} />
                          </td>
                          <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                            {item.difficulty}
                          </td>
                          <td className="py-3.5 px-4 text-slate-500 tabular-nums whitespace-nowrap">
                            {new Date(item.date).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                          </td>
                          <td className="py-3.5 px-4">
                            {item.status === 'completed' ? (
                              <ScorePill score={item.score} />
                            ) : (
                              <span className="text-xs font-medium text-slate-500">In Progress</span>
                            )}
                          </td>
                          <td className="py-3.5 px-6 text-right whitespace-nowrap">
                            {item.status === 'completed' ? (
                              <Link
                                to={`/report/${item.id}`}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                              >
                                <span>View Details</span>
                                <ArrowUpRight className="w-3.5 h-3.5" />
                              </Link>
                            ) : (
                              <Link
                                to={`/chat/${item.id}`}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:text-amber-800"
                              >
                                <span>Resume Session</span>
                                <ArrowUpRight className="w-3.5 h-3.5" />
                              </Link>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
