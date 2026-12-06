import { REGULAR_TOPICS } from './topics';
import { REGULAR_QUESTIONS_PART_1 } from './regularQuestionsPart1';
import { REGULAR_QUESTIONS_PART_2 } from './regularQuestionsPart2';
import { GOLD_QUESTIONS, SILVER_QUESTIONS } from './specialQuestions';
import { QuizQuestion, TopicId } from '../types/quiz';

const USED_IDS_STORAGE_KEY = 'alfayha_used_question_ids_v1';

export const ALL_QUESTIONS: QuizQuestion[] = [
  ...REGULAR_QUESTIONS_PART_1,
  ...REGULAR_QUESTIONS_PART_2,
  ...SILVER_QUESTIONS,
  ...GOLD_QUESTIONS,
];

function readUsedIds(): Set<string> {
  try {
    const raw = window.localStorage.getItem(USED_IDS_STORAGE_KEY);
    if (!raw) return new Set<string>();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set<string>(parsed.filter((item): item is string => typeof item === 'string'));
    }
  } catch {
    // Ignore storage access errors
  }
  return new Set<string>();
}

function writeUsedIds(used: Set<string>): void {
  try {
    window.localStorage.setItem(USED_IDS_STORAGE_KEY, JSON.stringify(Array.from(used)));
  } catch {
    // Ignore storage write errors
  }
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function shuffleQuestionOptions(question: QuizQuestion): QuizQuestion {
  const indexed = question.options.map((text, index) => ({
    text,
    isCorrect: index === question.correctIndex,
  }));
  const shuffled = shuffleArray(indexed);
  const newCorrectIndex = shuffled.findIndex((item) => item.isCorrect) as 0 | 1 | 2 | 3;

  return {
    ...question,
    options: [
      shuffled[0].text,
      shuffled[1].text,
      shuffled[2].text,
      shuffled[3].text,
    ],
    correctIndex: newCorrectIndex,
  };
}

function pickFromTopic(
  topicId: TopicId,
  usedIds: Set<string>,
  sessionExcludeIds: Set<string>
): QuizQuestion {
  const pool = ALL_QUESTIONS.filter((q) => q.topicId === topicId);
  // Prefer questions not yet used across rounds AND not in the current session
  let candidates = pool.filter((q) => !usedIds.has(q.id) && !sessionExcludeIds.has(q.id));

  if (candidates.length === 0) {
    // Reset history only for this topic so every question gets cycled fairly
    for (const q of pool) {
      usedIds.delete(q.id);
    }
    candidates = pool.filter((q) => !sessionExcludeIds.has(q.id));
  }

  if (candidates.length === 0) {
    candidates = pool;
  }

  const chosen = candidates[Math.floor(Math.random() * candidates.length)];
  usedIds.add(chosen.id);
  sessionExcludeIds.add(chosen.id);
  return shuffleQuestionOptions(chosen);
}

/**
 * ينشئ 20 سؤالاً فورياً بدون أي انتظار:
 * - الأسئلة 1 إلى 18: سؤال واحد من كل مجال من المجالات الـ 18
 * - السؤال 19: السؤال الفضي (متوسط - 10 درجات)
 * - السؤال 20: السؤال الذهبي (تحدٍ متقدم - 15 درجة)
 */
export function createInstantChallenge20(): QuizQuestion[] {
  const usedIds = readUsedIds();
  const sessionExcludeIds = new Set<string>();

  const regularQuestions = REGULAR_TOPICS.map((topic) =>
    pickFromTopic(topic.id, usedIds, sessionExcludeIds)
  );

  const silverQuestion = pickFromTopic('silver_special', usedIds, sessionExcludeIds);
  const goldQuestion = pickFromTopic('gold_special', usedIds, sessionExcludeIds);

  writeUsedIds(usedIds);

  return [...regularQuestions, silverQuestion, goldQuestion];
}

/**
 * يستبدل السؤال الحالي فوراً بسؤال آخر مختلف من نفس المجال بدون أي تأخير.
 */
export function pickInstantReplacementQuestion(
  topicId: TopicId,
  excludeQuestionIds: string[]
): QuizQuestion {
  const usedIds = readUsedIds();
  const sessionExcludeIds = new Set<string>(excludeQuestionIds);
  const replacement = pickFromTopic(topicId, usedIds, sessionExcludeIds);
  writeUsedIds(usedIds);
  return replacement;
}
