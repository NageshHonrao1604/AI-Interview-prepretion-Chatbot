export type InterviewCategory = 'Technical' | 'HR' | 'Behavioral';
export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export interface User {
  id: string;
  name: string;
  email: string;
  roleTitle?: string;
}

export interface EvaluationMetrics {
  relevance: number;
  technicalAccuracy: number;
  clarity: number;
  confidence: number;
}

export interface AnswerEvaluation {
  overallScore: number;
  metrics: EvaluationMetrics;
  strengths: string[];
  weaknesses: string[];
  improvements: string[];
  idealAnswer: string;
}

export interface InterviewTurn {
  questionIndex: number; // 0 to 9
  question: string;
  focusArea: string;
  idealAnswer: string;
  candidateAnswer?: string;
  answeredAt?: string;
  durationSeconds?: number;
  evaluation?: AnswerEvaluation;
}

export interface InterviewSession {
  id: string;
  userId: string;
  role: string;
  category: InterviewCategory;
  difficulty: DifficultyLevel;
  status: 'in_progress' | 'completed';
  createdAt: string;
  completedAt?: string;
  currentQuestionIndex: number;
  totalQuestions: number;
  averageScore: number;
  turns: InterviewTurn[];
}

export interface DashboardAnalytics {
  stats: {
    totalInterviews: number;
    averageScore: number;
    bestCategory: string;
    latestScore: number;
  };
  performanceTrend: Array<{
    date: string;
    score: number;
    role: string;
    category: InterviewCategory;
  }>;
  categoryAccuracy: Array<{
    category: InterviewCategory;
    averageScore: number;
    sessionsCount: number;
  }>;
  recentInterviews: Array<{
    id: string;
    role: string;
    category: InterviewCategory;
    difficulty: DifficultyLevel;
    date: string;
    score: number;
    status: 'in_progress' | 'completed';
  }>;
}

export interface InterviewReport {
  session: InterviewSession;
  overallScore: number;
  skillBreakdown: Array<{
    dimension: string;
    score: number;
    fullMark: number;
  }>;
  questionProgression: Array<{
    question: string;
    score: number;
    relevance: number;
    technicalAccuracy: number;
    clarity: number;
    confidence: number;
  }>;
  topStrengths: string[];
  areasForImprovement: string[];
  totalDurationSeconds: number;
}
