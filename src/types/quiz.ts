export type ScreenState = 'home' | 'topics' | 'question' | 'results';

export type TestMode = 'subject' | 'silver' | 'gold' | 'challenge20';

export type QuestionTier = 'regular' | 'silver' | 'gold';

export type DifficultyLevel = 'متوسط إلى صعب' | 'متوسط' | 'صعب جداً / نخبوي';

export type TopicId =
  | 'quran'
  | 'islamic'
  | 'literature'
  | 'arabic'
  | 'plants'
  | 'medicine'
  | 'proverbs'
  | 'books'
  | 'history'
  | 'geography'
  | 'science'
  | 'physics_chemistry'
  | 'math'
  | 'tech_ai'
  | 'sports'
  | 'arts_culture'
  | 'oman'
  | 'space'
  | 'silver_special'
  | 'gold_special';

export interface TopicDefinition {
  id: TopicId;
  order: number;
  title: string;
  subtitle?: string;
  tier: QuestionTier;
  basePoints: number;
  difficultyLabel: DifficultyLevel;
  iconName: string;
  accentColor: string;
}

export interface QuizQuestion {
  id: string;
  topicId: TopicId;
  tier: QuestionTier;
  difficulty: DifficultyLevel;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  hint?: string;
  explanation: string;
}

export type LifelineId = 'fiftyFifty' | 'audience' | 'friend' | 'changeQuestion';

export interface LifelinesState {
  fiftyFifty: boolean;
  audience: boolean;
  friend: boolean;
  changeQuestion: boolean;
}

export interface AnsweredRecord {
  questionIndex: number;
  topicId: TopicId;
  topicTitle: string;
  tier: QuestionTier;
  questionId: string;
  questionText: string;
  selectedIndex: number | null;
  correctIndex: number;
  isCorrect: boolean;
  basePointsEarned: number;
  speedPointsEarned: number;
  timeRemaining: number;
  timedOut: boolean;
}

export interface CompletedTestRecord {
  id: string;
  mode: TestMode;
  topicId?: TopicId;
  title: string;
  totalScore: number;
  basePoints: number;
  speedPoints: number;
  correctCount: number;
  totalQuestions: number;
  completedAt: number;
}

export interface ActiveQuizSession {
  sessionId: string;
  mode: TestMode;
  title: string;
  topicId?: TopicId;
  expectedTotal: number;
  questions: QuizQuestion[];
}

export interface TeamInfo {
  name: string;
  members: string[];
}
