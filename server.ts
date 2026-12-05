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
  islamic: {
    title: 'إسلاميات',
    focus: 'أركان الإسلام والإيمان، الفقه الميسر، الآداب الإسلامية، والعبادات',
  },
  quran: {
    title: 'القرآن الكريم',
    focus: 'أسماء السور، عدد الآيات، قصص القرآن، وأشهر الآيات والمعاني القرآنية الواضحة',
  },
  seerah: {
    title: 'السيرة النبوية',
    focus: 'حياة النبي ﷺ، الهجرة، الغزوات الكبرى، وأبرز مواقف الصحابة رضي الله عنهم',
  },
  arabic: {
    title: 'اللغة العربية',
    focus: 'القواعد النحوية الأساسية، الجموع، المعاني والأضداد، وأسماء الأصوات والصفات',
  },
  literature: {
    title: 'الأدب العربي',
    focus: 'أشهر الشعراء العرب والعُمانيين، المعلقات، القصائد المعروفة، وفنون البلاغة',
  },
  science: {
    title: 'العلوم',
    focus: 'الظواهر الطبيعية، الفيزياء والكيمياء المبسطة، الماء والهواء والطاقة والفضاء',
  },
  medicine: {
    title: 'الطب',
    focus: 'أعضاء جسم الإنسان ووظائفها، الفيتامينات، الصحة العامة، وأشهر الأطباء المسلمين',
  },
  animals: {
    title: 'الحيوانات',
    focus: 'عالم الحيوان، الطيور والبحريات، صفات الكائنات الحية وموائلها الطبيعية',
  },
  plants: {
    title: 'النباتات',
    focus: 'البناء الضوئي، أجزاء النبات، الأشجار المثمرة كالنخيل، والبيئة النباتية',
  },
  history: {
    title: 'التاريخ',
    focus: 'التاريخ الإسلامي، الحضارات القديمة، الفتوحات، وأبرز الأحداث التاريخية',
  },
  geography: {
    title: 'الجغرافيا',
    focus: 'القارات، المحيطات، الأنهار، الجبال، والمضائق والظواهر الجغرافية',
  },
  cities_landmarks: {
    title: 'مدن ومواقع',
    focus: 'أشهر المدن العربية والعالمية، العواصم، المعالم الحضارية والمواقع الأثرية',
  },
  oman: {
    title: 'عمانيات',
    focus: 'تاريخ وجغرافيا سلطنة عُمان، ولاياتها ولا سيما سمائل الفيحاء، القلاع والحصون والأفلاج',
  },
  proverbs: {
    title: 'أمثال العرب',
    focus: 'الأمثال العربية المشهورة، إكمالها الصحيح، ومعانيها التربوية والأدبية',
  },
  figures: {
    title: 'شخصيات',
    focus: 'أعلام العلماء والمخترعين والقادة والصحابة والشخصيات العُمانية البارزة',
  },
  riddles: {
    title: 'الألغاز',
    focus: 'ألغاز ذكية وممتعة باللغة العربية الفصحى تعتمد على التفكير والملاحظة والمنطق البسيط',
  },
  who_said: {
    title: 'من القائل',
    focus: 'أشهر الأقوال المأثورة، الأبيات الشعرية الذائعة، والحكم العربية المعروفة وقائلوها',
  },
  books: {
    title: 'كتب ومؤلفون',
    focus: 'أشهر الكتب الإسلامية والأدبية والعلمية والتاريخية ومؤلفوها',
  },
  silver_special: {
    title: 'السؤال الفضي',
    focus: 'سؤال ثقافي متوازن بمستوى متوسط في المعارف الإسلامية أو العلمية أو العُمانية',
  },
  gold_special: {
    title: 'السؤال الذهبي',
    focus: 'سؤال مميز يتطلب تركيزاً ومعرفة دقيقة دون تعقيد مبالغ فيه أو ألغاز مستحيلة',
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

    const fallbackId = fallbackTopicIds[idx] || fallbackTopicIds[0] || 'islamic';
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
        ? 'تحدٍ متقدم'
        : tier === 'silver'
          ? 'متوسط'
          : 'مناسب للطلبة';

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
        'أنت المساعد الذكي «ملهم» لمسابقة «مدرسة الفيحاء لتدريس القرآن الكريم وعلومه بسمائل» في سلطنة عُمان.',
        'اكتب أسئلة متنوعة وجذابة ومناسبة لمستوى طلبة المدارس (من السهل إلى المتوسط المتدرج) دون تعقيد مبالغ فيه.',
        'التزم بالدقة العلمية والشرعية والتاريخية واللغوية 100% باللغة العربية الفصحى الواضحة.',
        'لكل سؤال 4 خيارات منطقية وإجابة صحيحة واحدة فقط وشرح مختصر في جملة واحدة.',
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
                    ? 'تحدٍ متقدم مناسب للطلبة دون تعقيد مبالغ فيه'
                    : id === 'silver_special'
                      ? 'متوسط'
                      : 'متنوع ومناسب لمستوى الطلبة';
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
      let difficultyInstruction = 'متنوع ومناسب لمستوى الطلبة دون تعقيد مبالغ فيه';
      if (mode === 'silver' || topicId === 'silver_special') {
        difficultyInstruction = 'متوسط ومناسب للطلبة';
      } else if (mode === 'gold' || topicId === 'gold_special') {
        difficultyInstruction = 'تحدٍ متقدم مناسب للطلبة المتميزين دون تعقيد مبالغ فيه';
      }

      const prompt = `أنشئ ${requestedCount} ${requestedCount === 1 ? 'سؤالاً واحداً جديداً' : 'أسئلة جديدة ومختلفة'} في موضوع «${meta.title}» (topicId="${topicId}"). المجال: ${meta.focus}. المستوى: ${difficultyInstruction}.${excludeBlock}${nonceNote}`;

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
