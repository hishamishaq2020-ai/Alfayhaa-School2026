import { TOPICS } from '../data/topics';
import { QuizQuestion, TestMode, TopicId } from '../types/quiz';

const ASKED_HISTORY_STORAGE_KEY = 'alfayha_asked_questions_history_v3';

export function getAskedQuestionsHistory(): string[] {
  try {
    const raw = localStorage.getItem(ASKED_HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function appendAskedQuestionsHistory(questionTexts: string[]): void {
  try {
    const existing = getAskedQuestionsHistory();
    const merged = Array.from(new Set([...existing, ...questionTexts])).slice(-120);
    localStorage.setItem(ASKED_HISTORY_STORAGE_KEY, JSON.stringify(merged));
  } catch {
    // ignore storage errors
  }
}

export async function generateQuestionsFromAI(params: {
  mode: TestMode | 'starters';
  topicId?: TopicId;
  topicIds?: TopicId[];
  count: number;
  extraExclude?: string[];
}): Promise<QuizQuestion[]> {
  const history = getAskedQuestionsHistory();
  const combinedExclude = Array.from(
    new Set([...history, ...(params.extraExclude ?? [])])
  ).slice(-60);

  const response = await fetch('/api/questions/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      mode: params.mode,
      topicId: params.topicId,
      topicIds: params.topicIds,
      count: params.count,
      excludeQuestions: combinedExclude,
      nonce: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    }),
  });

  const data = (await response.json().catch(() => ({}))) as {
    questions?: QuizQuestion[];
    error?: string;
  };

  if (!response.ok || !Array.isArray(data.questions) || data.questions.length === 0) {
    throw new Error(
      data.error || 'تعذر توليد الأسئلة من خدمة الذكاء الاصطناعي. يرجى المحاولة مرة أخرى.'
    );
  }

  appendAskedQuestionsHistory(data.questions.map((q) => q.question));
  return data.questions;
}

// ============================================================================
// ذاكرة التخزين المسبق في الخلفية لفتح التخصصات وتحدي العشرين فوراً (0ms)
// ============================================================================
const starterByTopic = new Map<TopicId, QuizQuestion>();
let challenge20Buffer: QuizQuestion[] | null = null;
let warmingStartersPromise: Promise<void> | null = null;
let warmingC20Promise: Promise<void> | null = null;

export function warmStarterQuestions(): void {
  if (warmingStartersPromise) return;
  const missingIds = TOPICS.map((t) => t.id).filter((id) => !starterByTopic.has(id));
  if (missingIds.length === 0) {
    warmChallenge20Buffer();
    return;
  }

  warmingStartersPromise = generateQuestionsFromAI({
    mode: 'starters',
    topicIds: missingIds,
    count: missingIds.length,
  })
    .then((questions) => {
      for (const q of questions) {
        if (!starterByTopic.has(q.topicId)) {
          starterByTopic.set(q.topicId, q);
        }
      }
      warmChallenge20Buffer();
    })
    .catch(() => {
      // Background warm errors are silent; explicit user clicks will surface any real API error
    })
    .finally(() => {
      warmingStartersPromise = null;
    });
}

export function warmChallenge20Buffer(): void {
  if (challenge20Buffer || warmingC20Promise) return;
  const cachedTexts = Array.from(starterByTopic.values()).map((q) => q.question);

  warmingC20Promise = generateQuestionsFromAI({
    mode: 'challenge20',
    count: 20,
    extraExclude: cachedTexts,
  })
    .then((questions) => {
      challenge20Buffer = questions;
    })
    .catch(() => {
      // Silent during background prefetch
    })
    .finally(() => {
      warmingC20Promise = null;
    });
}

export async function acquireInitialTopicQuestion(
  mode: TestMode,
  topicId: TopicId
): Promise<QuizQuestion> {
  const cached = starterByTopic.get(topicId);
  if (cached) {
    starterByTopic.delete(topicId);
    // Replenish starter for this topic in the background
    void replenishTopicStarter(topicId);
    return cached;
  }

  const [first] = await generateQuestionsFromAI({
    mode,
    topicId,
    count: 1,
  });
  void replenishTopicStarter(topicId);
  return first;
}

async function replenishTopicStarter(topicId: TopicId): Promise<void> {
  try {
    const [q] = await generateQuestionsFromAI({
      mode: topicId === 'silver_special' ? 'silver' : topicId === 'gold_special' ? 'gold' : 'subject',
      topicId,
      count: 1,
    });
    if (q && !starterByTopic.has(topicId)) {
      starterByTopic.set(topicId, q);
    }
  } catch {
    // ignore background replenish failures
  }
}

export async function acquireInitialChallenge20(): Promise<{
  initialQuestions: QuizQuestion[];
  remainingTopicIds: TopicId[];
}> {
  if (challenge20Buffer && challenge20Buffer.length === 20) {
    const ready = challenge20Buffer;
    challenge20Buffer = null;
    warmChallenge20Buffer();
    return { initialQuestions: ready, remainingTopicIds: [] };
  }

  // If starterByTopic already has all 20 (or first question), use them immediately!
  const allIds = TOPICS.map((t) => t.id);
  const firstId = allIds[0];
  const firstCached = starterByTopic.get(firstId);
  if (firstCached) {
    const available: QuizQuestion[] = [];
    const remaining: TopicId[] = [];
    for (const id of allIds) {
      const q = starterByTopic.get(id);
      if (q && available.length === allIds.indexOf(id)) {
        available.push(q);
        starterByTopic.delete(id);
      } else {
        remaining.push(id);
      }
    }
    if (available.length > 0) {
      warmStarterQuestions();
      return { initialQuestions: available, remainingTopicIds: remaining };
    }
  }

  // Fallback: fetch only the 1st question fast (~350ms) so user enters immediately!
  const [first] = await generateQuestionsFromAI({
    mode: 'subject',
    topicId: firstId,
    count: 1,
  });
  return {
    initialQuestions: [first],
    remainingTopicIds: allIds.slice(1),
  };
}
