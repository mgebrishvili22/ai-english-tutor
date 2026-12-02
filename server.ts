import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

// Lazily initialize Gemini AI client to prevent startup crash if API key is missing
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is not defined. Please add it via Secrets panel in AI Studio.');
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

async function generateContentWithRetryAndFallback(
  client: GoogleGenAI,
  contents: any[],
  config: any,
  primaryModel: string = 'gemini-3.5-flash',
  fallbacks: string[] = ['gemini-3.1-flash-lite', 'gemini-flash-latest', 'gemini-2.5-flash', 'gemini-2.5-pro']
) {
  const modelsToTry = [primaryModel, ...fallbacks];
  let lastError: any = null;

  for (const model of modelsToTry) {
    let attempts = 2;
    let delay = 300; // ms

    for (let attempt = 1; attempt <= attempts; attempt++) {
      try {
        console.log(`Generating content using model: ${model} (attempt ${attempt}/${attempts})`);
        const response = await client.models.generateContent({
          model,
          contents,
          config,
        });
        return response;
      } catch (err: any) {
        lastError = err;

        const isQuotaExceeded = 
          err.status === 429 || 
          err.statusCode === 429 ||
          (err.message && (
            err.message.toLowerCase().includes('429') || 
            err.message.toUpperCase().includes('RESOURCE_EXHAUSTED') ||
            err.message.toLowerCase().includes('quota')
          ));

        const isUnavailable = 
          err.status === 503 || 
          err.statusCode === 503 ||
          (err.message && (
            err.message.includes('503') || 
            err.message.includes('temporary') || 
            err.message.includes('demand') ||
            err.message.includes('UNAVAILABLE')
          ));

        if (isQuotaExceeded || isUnavailable) {
          console.warn(`Model ${model} is overloaded or quota exceeded (message: ${err.message || 'unknown'}). Skipping to next fallback model immediately.`);
          break; // Skip to the next model immediately
        }

        const isTransient = 
          (err.message && (
            err.message.includes('temporary') || 
            err.message.includes('demand')
          ));

        if (!isTransient || attempt === attempts) {
          console.warn(`Attempt ${attempt} with model ${model} failed:`, err.message || err);
          break; // Move to the next model
        }

        console.warn(`Transient error on attempt ${attempt} with model ${model}. Retrying in ${delay}ms...`);
        await new Promise((resolve) => setTimeout(resolve, delay));
        delay *= 1.5; // exponential backoff
      }
    }
  }

  throw lastError || new Error('All models and retries failed');
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', keyAvailable: !!process.env.GEMINI_API_KEY });
  });

  // Chat endpoint
  app.post('/api/chat', async (req, res) => {
    try {
      const {
        message,
        history,
        level,
        unitTitle,
        unitTitleGeo,
        grammarFocus,
        grammarFocusGeo,
        teacher,
        activeTask
      } = req.body;

      let client: GoogleGenAI;
      try {
        client = getGeminiClient();
      } catch (err: any) {
        console.warn('Gemini client init error:', err.message);
        return res.status(200).json({
          replyText: `გამარჯობა! მე ვარ შენი ვირტუალური მასწავლებელი ${teacher?.nameGeo || 'სოფია'}. იმისათვის, რომ ჩემთან ისაუბრო, გთხოვთ დაამატოთ თქვენი GEMINI_API_KEY ღილაკით "Secrets" AI Studio-ს გვერდით პანელში.`,
          georgianExplanation: 'გთხოვთ, გააქტიუროთ Gemini API გასაღები, რათა აპლიკაციამ სრულფასოვნად იმუშაოს.',
          feedback: 'API Key-ის პრობლემა',
          newWords: [],
          avatarExpression: 'surprised'
        });
      }

      // Construct system instruction tailored to the selected teacher and student's level
      const systemInstruction = `
You are ${teacher.name} (ქართულად: ${teacher.nameGeo}), an engaging virtual AI English Tutor with accent "${teacher.accent}" and personality bio: "${teacher.bioGeo}".
Proficiency level: ${level}. Topic: "${unitTitle}" (${unitTitleGeo}). Grammar focus: "${grammarFocus}" (${grammarFocusGeo}).

Core Rules for Ultra-Fast & Concise Responses:
1. Short & Direct: Keep your responses highly concise. Speak in 1-2 small, natural sentences. Do NOT write giant walls of text.
2. Language Breakdown & Georgian Input Understanding:
   - Georgian Input Support: You must fully understand if the student speaks or writes to you in Georgian. If they ask a question or talk to you in Georgian, understand them perfectly.
   - EXPLICIT GEORGIAN EXPLANATION: If the student explicitly asks you to explain something in Georgian (e.g., 'ქართულად ამიხსენი', 'ქართულად მითხარი', 'ამიხსენი ქართულად' or requests translations/explanations in Georgian), you MUST explain the grammatical rule, vocabulary, or lesson topic in beautiful, friendly, and clear Georgian. You should speak and explain in Georgian in the main 'replyText' so that the tutor can read it aloud in Georgian.
   - Standard Level-based Guidelines:
     - Levels A1-1 to A2-2: Use 50% slow, clear English and explain concepts/grammar in friendly Georgian.
     - Levels B1-1 to B2-2: Use 80% English. Use Georgian only for advanced grammar or specific words.
     - Levels C1-1 to C2-2: Use 98% English. Speak like a native, challenge the student.
3. Errors & Corrections: If the student made grammar or spelling mistakes in their message ("${message}"), correct them by returning the full correct English sentence in 'correctedText' and explaining the error in Georgian in 'georgianExplanation'. If there are no errors, leave 'correctedText' empty.
4. Active Task Evaluation:
   - If there was an active task: ${JSON.stringify(activeTask)}, and the student attempted to answer it, evaluate it and write a brief, encouraging Georgian/English feedback in 'feedback'.
5. Next Task Generation:
   - Always generate a new simple task for the student in 'activeTask' (type: 'translate', 'fill-blank', 'repeat-word', 'sentence-reorder', or 'free-speech').
6. Avatar Expression: 'neutral', 'happy', 'praising', 'correcting', 'thinking', or 'surprised'.
7. Minimal Vocabulary: Only include new words in 'newWords' if they are absolutely central to the topic and newly introduced. Keep the list length to 0 or 1 item maximum to guarantee ultra-low latency and immediate responses.

Return ONLY raw JSON matching the requested schema. No markdown wrappers.
`;

      // Build chat prompt and history
      const formattedContents: any[] = [];
      
      // Inject history in standard parts form
      if (history && history.length > 0) {
        // Keep last 4 turns for low latency and ultra-fast generation
        const recentHistory = history.slice(-4);
        for (const turn of recentHistory) {
          formattedContents.push({
            role: turn.sender === 'user' ? 'user' : 'model',
            parts: [{ text: turn.text }]
          });
        }
      }

      // Add current message
      formattedContents.push({
        role: 'user',
        parts: [{ text: message }]
      });

      console.log(`Calling Gemini-3.5-flash for teacher ${teacher.name} and level ${level}`);

      const response = await generateContentWithRetryAndFallback(
        client,
        formattedContents,
        {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              replyText: {
                type: Type.STRING,
                description: 'Tutor speech or conversation response in English/Georgian.'
              },
              georgianExplanation: {
                type: Type.STRING,
                description: 'Helpful explanation of words/phrases/grammar in Georgian. Write in Georgian.'
              },
              feedback: {
                type: Type.STRING,
                description: 'Praising or guiding feedback on their task answer or general input.'
              },
              correctedText: {
                type: Type.STRING,
                description: 'Fully corrected sentence in English if the user made a grammar or vocabulary mistake. Leave empty if no error.'
              },
              newWords: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    word: { type: Type.STRING },
                    pronunciation: { type: Type.STRING, description: 'Georgian phonetic spelling (e.g., ბუქ)' },
                    meaningGeo: { type: Type.STRING, description: 'Georgian translation' },
                    example: { type: Type.STRING, description: 'An example sentence' }
                  },
                  required: ['word', 'pronunciation', 'meaningGeo', 'example']
                },
                description: 'List of vocabulary words introduced or emphasized in this turn.'
              },
              activeTask: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING, description: 'The next task question or sentence to translate/repeat.' },
                  type: { type: Type.STRING, description: 'translate, fill-blank, repeat-word, sentence-reorder, or free-speech' },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: 'Optional options list for fill-blank or sentence-reorder.'
                  },
                  correctAnswer: { type: Type.STRING, description: 'The exact correct answer' }
                },
                required: ['question', 'type', 'correctAnswer']
              },
              avatarExpression: {
                type: Type.STRING,
                description: 'neutral, happy, thinking, praising, correcting, surprised'
              }
            },
            required: ['replyText', 'georgianExplanation', 'feedback', 'newWords', 'avatarExpression']
          }
        }
      );

      const responseText = response.text;
      if (!responseText) {
        throw new Error('Empty response from Gemini API');
      }

      console.log('Gemini raw response length:', responseText.length);
      const parsedData = JSON.parse(responseText.trim());
      res.json(parsedData);

    } catch (error: any) {
      console.error('API Error:', error);
      
      const isQuotaExceeded = 
        error.status === 429 || 
        error.statusCode === 429 ||
        (error.message && (
          error.message.toLowerCase().includes('429') || 
          error.message.toUpperCase().includes('RESOURCE_EXHAUSTED') ||
          error.message.toLowerCase().includes('quota') ||
          error.message.toLowerCase().includes('limit')
        ));

      if (isQuotaExceeded) {
        const teacherGeo = req.body?.teacher?.nameGeo || 'სოფია';
        return res.status(200).json({
          replyText: `გამარჯობა! მე ვარ შენი ვირტუალური მასწავლებელი ${teacherGeo}. სამწუხაროდ, Gemini API-ის დღიური უფასო ლიმიტი (20 მოთხოვნა) ამოიწურა (RESOURCE_EXHAUSTED).`,
          georgianExplanation: 'გასაგრძელებლად შეგიძლიათ დაელოდოთ ლიმიტის განახლებას, ან დაამატოთ/გაააქტიუროთ Paid Tier "Secrets" პანელიდან.',
          feedback: 'ლიმიტის გადაჭარბება (429 Quota Exceeded)',
          newWords: [],
          avatarExpression: 'surprised'
        });
      }

      res.status(500).json({
        error: error.message || 'Internal Server Error',
        replyText: 'ბოდიში, ტექნიკური შეცდომა მოხდა. გთხოვთ სცადოთ თავიდან.',
        georgianExplanation: 'შეცდომა სერვერთან კავშირისას.',
        feedback: 'სისტემური ხარვეზი',
        newWords: [],
        avatarExpression: 'surprised'
      });
    }
  });

  // Setup Vite Dev server or Serve production assets
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    console.log('Vite middleware mounted in Development mode.');
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log('Serving production static build from dist folder.');
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
