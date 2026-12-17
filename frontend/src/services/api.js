// PrepWise AI — FastAPI REST Client Service Layer

const rawBase = (import.meta.env.VITE_API_URL || 'http://localhost:8000/api').replace(/\/+$/, '');
const API_BASE = rawBase.endsWith('/api') ? rawBase : `${rawBase}/api`;
const TOKEN_KEY = 'token';
const USER_KEY = 'prepwise_user';
const MAX_QUESTIONS = 10;

// Caches active unanswered question per (sessionId, turnIndex) across page loads / StrictMode
const questionCacheKey = (sessionId, idx) => `prepwise_q_${sessionId}_${idx}`;
const durationCacheKey = (sessionId) => `prepwise_dur_${sessionId}`;

function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

function saveUser(user) {
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
  else localStorage.removeItem(USER_KEY);
}

function getDurations(sessionId) {
  try {
    const raw = sessionStorage.getItem(durationCacheKey(sessionId));
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveDuration(sessionId, questionIndex, seconds) {
  try {
    const map = getDurations(sessionId);
    map[questionIndex] = seconds;
    sessionStorage.setItem(durationCacheKey(sessionId), JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}

function getCachedQuestion(sessionId, idx) {
  try {
    return sessionStorage.getItem(questionCacheKey(sessionId, idx));
  } catch {
    return null;
  }
}

function setCachedQuestion(sessionId, idx, text) {
  try {
    if (text) sessionStorage.setItem(questionCacheKey(sessionId, idx), text);
  } catch {
    // ignore storage errors
  }
}

function clampScore(val, fallback = 0) {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(10, Math.max(0, Math.round(num * 10) / 10));
}

function parseBullets(raw, fallbackList = []) {
  if (Array.isArray(raw)) {
    const cleaned = raw.map((x) => String(x).trim().replace(/^[•*-]\s*/, '')).filter(Boolean);
    return cleaned.length > 0 ? cleaned : fallbackList;
  }
  if (typeof raw === 'string' && raw.trim()) {
    const parts = raw
      .split(/[|\n]/)
      .map((line) => line.trim().replace(/^[•*-]\s*/, ''))
      .filter(Boolean);
    return parts.length > 0 ? parts : fallbackList;
  }
  return fallbackList;
}

function safeJsonParse(raw) {
  if (!raw) return {};
  if (typeof raw === 'object') return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

function toEvaluation(rawEval) {
  const ev = safeJsonParse(rawEval);
  return {
    overallScore: clampScore(ev.score, 0),
    metrics: {
      relevance: clampScore(ev.relevance, 0),
      technicalAccuracy: clampScore(ev.technical_accuracy, 0),
      clarity: clampScore(ev.communication_clarity, 0),
      confidence: clampScore(ev.confidence, 0),
    },
    strengths: parseBullets(ev.strengths, ['Addressed the interview prompt directly.']),
    weaknesses: parseBullets(ev.weaknesses, ['Could expand with more concrete details and trade-offs.']),
    improvements: parseBullets(
      ev.suggested_improvement,
      ['Structure your answer clearly and illustrate with a specific example.']
    ),
    idealAnswer: ev.ideal_sample_answer || '',
  };
}

/**
 * @returns {import('../types/interview').InterviewSession}
 */
function buildSessionModel(sessionRow, turnRows = [], activeQuestion = '') {
  const sid = String(sessionRow.id);
  const durations = getDurations(sid);
  const focusLabel = `${sessionRow.category} · ${sessionRow.difficulty}`;

  const turns = [];
  for (let i = 0; i < MAX_QUESTIONS; i++) {
    if (i < turnRows.length) {
      const row = turnRows[i];
      const evaluation = toEvaluation(row.evaluation_json);
      turns.push({
        questionIndex: i,
        question: row.question,
        focusArea: focusLabel,
        idealAnswer: evaluation.idealAnswer,
        candidateAnswer: row.user_answer,
        durationSeconds: durations[i] ?? 45,
        evaluation,
      });
    } else if (i === turnRows.length && !sessionRow.is_completed) {
      turns.push({
        questionIndex: i,
        question: activeQuestion || '',
        focusArea: focusLabel,
        idealAnswer: '',
      });
    } else {
      turns.push({
        questionIndex: i,
        question: '',
        focusArea: focusLabel,
        idealAnswer: '',
      });
    }
  }

  const answered = turns.filter((t) => Boolean(t.evaluation));
  const avg =
    answered.length > 0
      ? Math.round((answered.reduce((sum, t) => sum + t.evaluation.overallScore, 0) / answered.length) * 10) / 10
      : clampScore(sessionRow.overall_score, 0);

  return {
    id: sid,
    userId: String(sessionRow.user_id),
    role: sessionRow.job_role,
    category: /** @type {import('../types/interview').InterviewCategory} */ (sessionRow.category),
    difficulty: /** @type {import('../types/interview').DifficultyLevel} */ (sessionRow.difficulty),
    status: /** @type {'completed' | 'in_progress'} */ (sessionRow.is_completed ? 'completed' : 'in_progress'),
    createdAt: sessionRow.date,
    completedAt: sessionRow.is_completed ? sessionRow.date : undefined,
    currentQuestionIndex: sessionRow.is_completed
      ? Math.max(0, answered.length - 1)
      : Math.min(MAX_QUESTIONS - 1, answered.length),
    totalQuestions: MAX_QUESTIONS,
    averageScore: sessionRow.is_completed ? clampScore(sessionRow.overall_score, avg) : avg,
    turns,
  };
}

export async function apiRequest(endpoint, options = {}) {
  const token = getToken();
  const isForm = options.body instanceof URLSearchParams || options.body instanceof FormData;
  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      ...(isForm ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  if (res.status === 401) {
    setToken(null);
    saveUser(null);
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    const detail = data?.detail || `Request failed (${res.status})`;
    throw new Error(typeof detail === 'string' ? detail : JSON.stringify(detail));
  }
  return data;
}

// ---------------------------------------------------------------------------
// Auth API
// ---------------------------------------------------------------------------

export async function login({ email, password }) {
  const cleanEmail = (email || '').trim().toLowerCase();
  if (!cleanEmail || !password) {
    throw new Error('Please enter both email and password.');
  }

  const form = new URLSearchParams();
  form.append('username', cleanEmail);
  form.append('password', password);

  const tokenResp = await apiRequest('/login', {
    method: 'POST',
    body: form,
  });

  setToken(tokenResp.access_token);

  const me = await apiRequest('/user/me');
  const user = {
    id: String(me.id),
    name: me.name,
    email: me.email,
  };
  saveUser(user);
  return { token: tokenResp.access_token, user };
}

export async function signup({ fullName, email, password }) {
  const cleanName = (fullName || '').trim();
  const cleanEmail = (email || '').trim().toLowerCase();
  if (!cleanName || !cleanEmail || !password || password.length < 6) {
    throw new Error('Please provide your full name, valid email, and a 6+ character password.');
  }

  await apiRequest('/register', {
    method: 'POST',
    body: JSON.stringify({
      name: cleanName,
      email: cleanEmail,
      password,
    }),
  });

  return login({ email: cleanEmail, password });
}

export async function logout() {
  setToken(null);
  saveUser(null);
}

export function getStoredUser() {
  if (!getToken()) return null;
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function fetchCurrentUser() {
  if (!getToken()) return null;
  try {
    const me = await apiRequest('/user/me');
    const user = {
      id: String(me.id),
      name: me.name,
      email: me.email,
    };
    saveUser(user);
    return user;
  } catch {
    setToken(null);
    saveUser(null);
    return null;
  }
}

// ---------------------------------------------------------------------------
// Sessions & Analytics API
// ---------------------------------------------------------------------------

/** @returns {Promise<import('../types/interview').InterviewSession[]>} */
export async function getSessions() {
  const data = await apiRequest('/interview/history');
  const list = Array.isArray(data?.history) ? data.history : [];
  return list.map((row) => ({
    id: String(row.id),
    userId: String(row.user_id),
    role: row.job_role,
    category: /** @type {import('../types/interview').InterviewCategory} */ (row.category),
    difficulty: /** @type {import('../types/interview').DifficultyLevel} */ (row.difficulty),
    status: /** @type {'completed' | 'in_progress'} */ (row.is_completed ? 'completed' : 'in_progress'),
    createdAt: row.date,
    completedAt: row.is_completed ? row.date : undefined,
    currentQuestionIndex: row.is_completed ? MAX_QUESTIONS - 1 : 0,
    totalQuestions: MAX_QUESTIONS,
    averageScore: clampScore(row.overall_score, 0),
    turns: [],
  }));
}

export async function getDashboardAnalytics() {
  const [analytics, historyResp] = await Promise.all([
    apiRequest('/user/analytics'),
    apiRequest('/interview/history'),
  ]);

  const history = Array.isArray(historyResp?.history) ? historyResp.history : [];
  const chronologicalHistory = [...history].reverse();
  const trendRaw = Array.isArray(analytics?.trend_data) ? analytics.trend_data : [];
  const catRaw = Array.isArray(analytics?.category_data) ? analytics.category_data : [];

  const categoryCounts = {};
  for (const item of history) {
    categoryCounts[item.category] = (categoryCounts[item.category] || 0) + 1;
  }

  return {
    stats: {
      totalInterviews: analytics?.total_interviews ?? 0,
      averageScore: clampScore(analytics?.average_score, 0),
      bestCategory: analytics?.best_category || 'N/A',
      latestScore: history.length > 0 ? clampScore(history[0].overall_score, 0) : 0,
    },
    performanceTrend: trendRaw.map((pt, idx) => ({
      date: pt.date,
      score: clampScore(pt.score, 0),
      role: chronologicalHistory[idx]?.job_role || pt.category || 'Interview',
      category: pt.category,
    })),
    categoryAccuracy: catRaw.map((c) => ({
      category: c.name,
      averageScore: clampScore(c.average_score, 0),
      sessionsCount: categoryCounts[c.name] || 0,
    })),
    recentInterviews: history.map((s) => ({
      id: String(s.id),
      role: s.job_role,
      category: s.category,
      difficulty: s.difficulty,
      date: typeof s.date === 'string' ? s.date.slice(0, 10) : '',
      score: clampScore(s.overall_score, 0),
      status: s.is_completed ? 'completed' : 'in_progress',
    })),
  };
}

export async function createInterviewSession({ role, category, difficulty }) {
  const res = await apiRequest('/interview/setup', {
    method: 'POST',
    body: JSON.stringify({
      job_role: (role || '').trim() || 'Software Developer',
      category,
      difficulty,
    }),
  });

  const sid = String(res.session_id);
  setCachedQuestion(sid, 0, res.question);

  // Build immediate session model without extra roundtrip
  const storedUser = getStoredUser();
  return buildSessionModel(
    {
      id: res.session_id,
      user_id: storedUser?.id || 0,
      job_role: (role || '').trim() || 'Software Developer',
      category,
      difficulty,
      date: new Date().toISOString(),
      overall_score: 0,
      is_completed: false,
    },
    [],
    res.question
  );
}

export async function getInterviewSession(sessionId) {
  const data = await apiRequest(`/interview/report/${sessionId}`);
  const sessionRow = data.session;
  const turnRows = Array.isArray(data.turns) ? data.turns : [];

  let activeQuestion = '';
  if (!sessionRow.is_completed && turnRows.length < MAX_QUESTIONS) {
    const cached = getCachedQuestion(sessionId, turnRows.length);
    if (cached) {
      activeQuestion = cached;
    } else {
      const nextResp = await apiRequest(`/interview/next-question/${sessionId}`);
      activeQuestion = nextResp?.question || '';
      if (activeQuestion) {
        setCachedQuestion(sessionId, turnRows.length, activeQuestion);
      }
    }
  }

  return buildSessionModel(sessionRow, turnRows, activeQuestion);
}

export async function submitAnswer(sessionId, { questionIndex, answerText, durationSeconds = 45 }) {
  let activeQuestion = getCachedQuestion(sessionId, questionIndex);
  if (!activeQuestion) {
    const current = await getInterviewSession(sessionId);
    activeQuestion = current.turns[questionIndex]?.question || '';
  }

  const chatResp = await apiRequest('/interview/chat', {
    method: 'POST',
    body: JSON.stringify({
      session_id: Number(sessionId),
      question: activeQuestion,
      user_answer: answerText,
    }),
  });

  saveDuration(sessionId, questionIndex, durationSeconds);

  if (!chatResp.is_completed && chatResp.next_question) {
    setCachedQuestion(sessionId, questionIndex + 1, chatResp.next_question);
  }

  // Re-fetch report to guarantee DB-consistent turn list
  const reportData = await apiRequest(`/interview/report/${sessionId}`);
  const updatedSession = buildSessionModel(
    reportData.session,
    Array.isArray(reportData.turns) ? reportData.turns : [],
    chatResp.next_question || ''
  );

  return {
    evaluation: toEvaluation(chatResp.evaluation),
    session: updatedSession,
  };
}

/** @returns {Promise<import('../types/interview').InterviewReport>} */
export async function getInterviewReport(sessionId) {
  const data = await apiRequest(`/interview/report/${sessionId}`);
  const sessionRow = data.session;
  const turnRows = Array.isArray(data.turns) ? data.turns : [];
  const session = buildSessionModel(sessionRow, turnRows, '');
  const answeredTurns = session.turns.filter((t) => Boolean(t.evaluation));

  const avgMetric = (key) => {
    if (answeredTurns.length === 0) return 0;
    const total = answeredTurns.reduce((sum, t) => sum + t.evaluation.metrics[key], 0);
    return Math.round((total / answeredTurns.length) * 10) / 10;
  };

  const relevance = avgMetric('relevance');
  const technicalAccuracy = avgMetric('technicalAccuracy');
  const clarity = avgMetric('clarity');
  const confidence = avgMetric('confidence');
  const overallScore = session.averageScore;

  const skillBreakdown = [
    { dimension: 'Relevance', score: relevance, fullMark: 10 },
    { dimension: 'Technical Accuracy', score: technicalAccuracy, fullMark: 10 },
    { dimension: 'Communication Clarity', score: clarity, fullMark: 10 },
    { dimension: 'Confidence', score: confidence, fullMark: 10 },
    { dimension: 'Overall Score', score: overallScore, fullMark: 10 },
  ];

  const questionProgression = answeredTurns.map((t, i) => ({
    question: `Q${i + 1}`,
    score: t.evaluation.overallScore,
    relevance: t.evaluation.metrics.relevance,
    technicalAccuracy: t.evaluation.metrics.technicalAccuracy,
    clarity: t.evaluation.metrics.clarity,
    confidence: t.evaluation.metrics.confidence,
  }));

  const allStrengths = answeredTurns.flatMap((t) => t.evaluation.strengths);
  const allWeaknesses = answeredTurns.flatMap((t) => t.evaluation.weaknesses);

  const uniqueTop = (arr, fallback) => {
    const seen = new Set();
    const out = [];
    for (const item of arr) {
      const norm = item.toLowerCase().trim();
      if (!seen.has(norm)) {
        seen.add(norm);
        out.push(item);
      }
      if (out.length === 4) break;
    }
    return out.length > 0 ? out : fallback;
  };

  const totalDurationSeconds = answeredTurns.reduce((sum, t) => sum + (t.durationSeconds || 0), 0);

  return {
    session: {
      ...session,
      turns: answeredTurns,
    },
    overallScore,
    skillBreakdown,
    questionProgression,
    topStrengths: uniqueTop(allStrengths, ['Consistent engagement across interview prompts.']),
    areasForImprovement: uniqueTop(allWeaknesses, ['Continue anchoring answers with concrete examples and trade-offs.']),
    totalDurationSeconds,
  };
}
