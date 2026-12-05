import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProd = process.env.NODE_ENV === 'production';

const TOPIC_CATALOG: Record<string, { title: string; focus: string }> = {
  quran: {
    title: 'القرآن الكريم',
    focus: 'علوم القرآن، السور والآيات، أسباب النزول، المعاني، والأحكام القرآنية الدقيقة',
  },
  islamic: {
    title: 'الإسلاميات (التربية الإسلامية)',
    focus: 'السيرة النبوية، الفقه الإسلامي، العقيدة، الصحابة، والغزوات الإسلامية',
  },
  literature: {
    title: 'الأدب',
    focus: 'الشعر العربي الفصيح، الشعراء عبر العصور، المعلقات، البلاغة، والأدب العُماني والعربي',
  },
  arabic: {
    title: 'اللغة العربية',
    focus: 'النحو والإعراب، الصرف، المعاجم، المفردات والجموع، وقواعد الإملاء',
  },
  plants: {
    title: 'النباتات',
    focus: 'علم النبات، وظائف الأعضاء النباتية، التمثيل الضوئي، التكيف النباتي، وأنواع النباتات',
  },
  medicine: {
    title: 'الطب',
    focus: 'تشريح جسم الإنسان، وظائف الأعضاء، الفيتامينات والهرمونات، المناعة، وتاريخ الطب',
  },
  proverbs: {
    title: 'أمثال العرب',
    focus: 'الأمثال العربية التراثية، قصصها، دلالاتها البلاغية، وإكمالها الصحيح',
  },
  books: {
    title: 'كتب ومؤلفون',
    focus: 'أمهات الكتب العربية والإسلامية والعلمية ومؤلفوها ومجالاتها',
  },
  history: {
    title: 'التاريخ',
    focus: 'التاريخ الإسلامي، الحضارات القديمة، الفتوحات، والأحداث التاريخية الفاصلة',
  },
  geography: {
    title: 'الجغرافيا',
    focus: 'التضاريس، المضائق والبحار، القارات، العواصم، والمناخ والظواهر الجغرافية',
  },
  science: {
    title: 'العلوم والطبيعة',
    focus: 'الظواهر الطبيعية، الكائنات الحية، البيئة، الغلاف الجوي، والمفاهيم العلمية',
  },
  physics_chemistry: {
    title: 'الفيزياء والكيمياء',
    focus: 'القوانين الفيزيائية، العناصر الكيميائية والجدول الدوري، التفاعلات، ووحدات القياس',
  },
  math: {
    title: 'الرياضيات والمنطق',
    focus: 'الهندسة، الجبر، الأعداد الأولية، المتتابعات، والمسائل المنطقية الذهنية',
  },
  tech_ai: {
    title: 'التقنية والذكاء الاصطناعي',
    focus: 'علوم الحاسوب، الشبكات، البرمجة، الأمن الرقمي، ومفاهيم الذكاء الاصطناعي وتعلم الآلة',
  },
  sports: {
    title: 'الرياضة',
    focus: 'قوانين الألعاب الرياضية، البطولات الخليجية والعالمية، الأولمبياد، والرياضة العُمانية',
  },
  arts_culture: {
    title: 'الفنون والثقافة العامة',
    focus: 'الخط العربي، العمارة الإسلامية، الفنون التراثية، والمعارف الثقافية المتنوعة',
  },
  oman: {
    title: 'عُمانيات (تاريخ وجغرافيا عُمان)',
    focus: 'تاريخ سلطنة عُمان، المحافظات والولايات خصوصاً سمائل، القلاع والحصون، والأفلاج والتراث العُماني',
  },
  space: {
    title: 'الفضاء والفلك',
    focus: 'الكواكب والنجوم، المجرات، الظواهر الفلكية، واستكشاف الفضاء',
  },
  silver_special: {
    title: 'السؤال الفضي',
    focus: 'معارف إسلامية وتاريخية وعلمية وعُمانية بمستوى متوسط التحدي',
  },
  gold_special: {
    title: 'السؤال الذهبي',
    focus: 'أسئلة نخبوية عميقة ودقيقة في القرآن والتاريخ العُماني والعلوم واللغة العربية',
  },
};

interface GeneratedQuestionRaw {
  topicId?: string;
  question?: string;
  options?: string[];
  correctIndex?: number;
  explanation?: string;
}

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('MISSING_API_KEY');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function generateBatchFast(
  ai: GoogleGenAI,
  prompt: string,
  systemInstruction: string,
  expectedCount: number
): Promise<GeneratedQuestionRaw[]> {
  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite',
        contents: prompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                topicId: { type: Type.STRING },
                question: { type: Type.STRING },
                options: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                correctIndex: { type: Type.INTEGER },
                explanation: { type: Type.STRING },
              },
              required: ['topicId', 'question', 'options', 'correctIndex', 'explanation'],
            },
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      const parsed = JSON.parse(rawText);
      if (!Array.isArray(parsed) || parsed.length < expectedCount) {
        throw new Error('INVALID_RESPONSE_COUNT');
      }
      return parsed as GeneratedQuestionRaw[];
    } catch (err) {
      lastError = err;
      if (attempt === 0) {
        await new Promise((r) => setTimeout(r, 250));
      }
    }
  }
  throw lastError;
}

function sanitizeQuestions(
  rawQuestions: GeneratedQuestionRaw[],
  fallbackTopicIds: string[]
) {
  return rawQuestions.map((item, idx) => {
    const options = Array.isArray(item.options)
      ? item.options.map((o) => String(o).trim()).slice(0, 4)
      : [];
    while (options.length < 4) {
      options.push(`خيار ${options.length + 1}`);
    }
    const rawIdx = Number(item.correctIndex);
    const correctIndex = (rawIdx >= 0 && rawIdx <= 3 ? rawIdx : 0) as 0 | 1 | 2 | 3;

    const fallbackId = fallbackTopicIds[idx] || fallbackTopicIds[0] || 'quran';
    const topicId =
      item.topicId && TOPIC_CATALOG[item.topicId] ? item.topicId : fallbackId;

    const tier =
      topicId === 'gold_special'
        ? 'gold'
        : topicId === 'silver_special'
          ? 'silver'
          : 'regular';

    const difficulty =
      tier === 'gold'
        ? 'صعب جداً / نخبوي'
        : tier === 'silver'
          ? 'متوسط'
          : 'متوسط إلى صعب';

    return {
      id: `ai_${topicId}_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 7)}`,
      topicId,
      tier,
      difficulty,
      question: String(item.question ?? '').trim(),
      options: options as [string, string, string, string],
      correctIndex,
      explanation: String(item.explanation ?? '').trim(),
    };
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/questions/generate', async (req, res) => {
    try {
      const body = req.body as {
        mode?: string;
        topicId?: string;
        topicIds?: string[];
        count?: number;
        excludeQuestions?: string[];
        nonce?: string;
      };

      const mode = body.mode;
      if (
        !mode ||
        !['subject', 'silver', 'gold', 'challenge20', 'starters'].includes(mode)
      ) {
        return res.status(400).json({ error: 'نوع الاختبار غير صالح.' });
      }

      const excludeList = Array.isArray(body.excludeQuestions)
        ? body.excludeQuestions
            .filter((q): q is string => typeof q === 'string' && q.trim().length > 0)
            .slice(-60)
        : [];

      const ai = getAiClient();

      const systemInstruction = [
        'خبير مسابقات ثقافية لطلاب مدرسة الفيحاء بسمائل (عُمان).',
        'الدقة العلمية والشرعية والتاريخية واللغوية 100% باللغة العربية الفصحى الواضحة.',
        'كل سؤال له 4 خيارات منطقية وإجابة صحيحة واحدة فقط وشرح مختصر في جملة واحدة.',
        'ممنوع تكرار أي سؤال من القائمة المستبعدة.',
      ].join(' ');

      const excludeBlock =
        excludeList.length > 0
          ? `\nأسئلة ممنوع تكرارها:\n- ${excludeList.join('\n- ')}`
          : '';

      const nonceNote = `\nمعرف: ${body.nonce || Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

      if (mode === 'challenge20' || mode === 'starters') {
        const requestedTopicIds =
          Array.isArray(body.topicIds) && body.topicIds.length > 0
            ? body.topicIds.filter((id) => Boolean(TOPIC_CATALOG[id]))
            : Object.keys(TOPIC_CATALOG);

        // Split into parallel batches of up to 10 topics for ultra-fast latency
        const mid = Math.ceil(requestedTopicIds.length / 2);
        const chunks =
          requestedTopicIds.length > 6
            ? [requestedTopicIds.slice(0, mid), requestedTopicIds.slice(mid)]
            : [requestedTopicIds];

        const results = await Promise.all(
          chunks.map(async (chunkIds, chunkIdx) => {
            const specs = chunkIds
              .map((id, idx) => {
                const meta = TOPIC_CATALOG[id];
                const diff =
                  id === 'gold_special'
                    ? 'صعب جداً/نخبوي'
                    : id === 'silver_special'
                      ? 'متوسط'
                      : 'متوسط إلى صعب';
                return `${idx + 1}. topicId="${id}" (${meta.title}) | صعوبة: ${diff} | ${meta.focus}`;
              })
              .join('\n');

            const prompt = `أنشئ بالضبط ${chunkIds.length} أسئلة ثقافية جديدة ومتنوعة، سؤالاً واحداً لكل topicId بالترتيب:\n${specs}${excludeBlock}${nonceNote}-${chunkIdx}`;
            const raw = await generateBatchFast(ai, prompt, systemInstruction, chunkIds.length);
            return sanitizeQuestions(raw.slice(0, chunkIds.length), chunkIds);
          })
        );

        const combined = results.flat();
        if (combined.some((q) => !q.question)) {
          return res.status(502).json({
            error: 'تعذر إكمال توليد الأسئلة بصيغة سليمة، يرجى المحاولة مرة أخرى.',
          });
        }
        return res.json({ questions: combined });
      }

      const topicId = body.topicId ?? '';
      const meta = TOPIC_CATALOG[topicId];
      if (!meta) {
        return res.status(400).json({ error: 'الموضوع المطلوب غير معروف.' });
      }

      const requestedCount = Math.min(Math.max(Number(body.count) || 5, 1), 10);
      let difficultyInstruction = 'متوسط إلى صعب';
      if (mode === 'silver' || topicId === 'silver_special') {
        difficultyInstruction = 'متوسط';
      } else if (mode === 'gold' || topicId === 'gold_special') {
        difficultyInstruction = 'صعب جداً / نخبوي';
      }

      const prompt = `أنشئ ${requestedCount} ${requestedCount === 1 ? 'سؤالاً واحداً جديداً' : 'أسئلة جديدة ومختلفة'} في موضوع «${meta.title}» (topicId="${topicId}"). المجال: ${meta.focus}. الصعوبة: ${difficultyInstruction}.${excludeBlock}${nonceNote}`;

      const rawQuestions = await generateBatchFast(
        ai,
        prompt,
        systemInstruction,
        requestedCount
      );

      const sanitized = sanitizeQuestions(
        rawQuestions.slice(0, requestedCount),
        Array.from({ length: requestedCount }, () => topicId)
      );

      if (sanitized.some((q) => !q.question)) {
        return res.status(502).json({
          error: 'تعذر إكمال توليد الأسئلة بصيغة سليمة، يرجى المحاولة مرة أخرى.',
        });
      }

      return res.json({ questions: sanitized });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg === 'MISSING_API_KEY') {
        return res.status(500).json({
          error:
            'مفتاح Gemini API غير مضبوط في الخادم. يرجى إضافة GEMINI_API_KEY في لوحة Secrets.',
        });
      }
      console.error('Gemini question generation error:', err);
      return res.status(502).json({
        error:
          'حدث خطأ أثناء الاتصال بخدمة الذكاء الاصطناعي لتوليد الأسئلة. يرجى المحاولة مرة أخرى.',
      });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Alfayha Challenge 20 server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
