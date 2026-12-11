import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const GEMINI_MODEL = 'gemini-3.1-flash-lite';

function getConfiguredApiKey(): string | null {
  const raw = process.env.GEMINI_API_KEY?.trim();
  if (!raw || raw === 'MY_GEMINI_API_KEY' || raw.length < 10) {
    return null;
  }
  return raw;
}

function createGeminiClient(apiKey: string): GoogleGenAI {
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function generateWithRetry<T>(fn: () => Promise<T>, maxAttempts = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      lastError = err;
      const status =
        typeof err === 'object' && err !== null && 'status' in err
          ? Number((err as { status?: number }).status)
          : 0;
      // Do not retry auth, bad request, or not-found errors
      if (status === 400 || status === 401 || status === 403 || status === 404) {
        throw err;
      }
      if (attempt < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, 600 * attempt));
      }
    }
  }
  throw lastError;
}

interface CareerIntelligenceRequestBody {
  memberName?: string;
  college?: string;
  department?: string;
  academicYear?: string;
  careerGoalTitle?: string;
  careerPathId?: string;
  weeklyHours?: number;
  areasOfInterest?: string[];
  skills?: Array<{
    name: string;
    category: string;
    proficiency: string;
  }>;
  verifiedResourceIds?: Array<{ id: string; title: string; skills: string[] }>;
}

const CAREER_ANALYSIS_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    executiveSummary: {
      type: Type.STRING,
      description: 'Concise 2-sentence personalized career readiness summary referencing the student skills and weekly pace.',
    },
    readinessScore: {
      type: Type.INTEGER,
      description: 'Estimated readiness score from 15 to 95 based strictly on current skills vs target career.',
    },
    existingStrengths: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          skill: { type: Type.STRING },
          level: { type: Type.STRING },
          note: { type: Type.STRING },
        },
        required: ['skill', 'level', 'note'],
      },
    },
    missingSkills: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          skill: { type: Type.STRING },
          priority: { type: Type.STRING, description: 'High or Medium' },
          reason: { type: Type.STRING },
        },
        required: ['skill', 'priority', 'reason'],
      },
    },
    skillsToImprove: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          skill: { type: Type.STRING },
          currentLevel: { type: Type.STRING },
          targetLevel: { type: Type.STRING },
          action: { type: Type.STRING },
        },
        required: ['skill', 'currentLevel', 'targetLevel', 'action'],
      },
    },
    learningPriorities: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          skill: { type: Type.STRING },
          urgency: { type: Type.STRING, description: 'Immediate, Next Up, or Consolidate' },
          rationale: { type: Type.STRING },
        },
        required: ['skill', 'urgency', 'rationale'],
      },
    },
    roadmapStages: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          stage: { type: Type.STRING, description: 'Beginner, Intermediate, or Advanced' },
          title: { type: Type.STRING },
          estimatedWeeks: { type: Type.INTEGER },
          estimatedHours: { type: Type.INTEGER },
          focusSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
          practicalProject: { type: Type.STRING },
          milestones: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: [
          'stage',
          'title',
          'estimatedWeeks',
          'estimatedHours',
          'focusSkills',
          'practicalProject',
          'milestones',
        ],
      },
    },
    weeklyPlan: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          weekNumber: { type: Type.INTEGER },
          stage: { type: Type.STRING, description: 'Beginner, Intermediate, or Advanced' },
          skillToLearn: { type: Type.STRING },
          learningObjective: { type: Type.STRING },
          practiceActivity: { type: Type.STRING },
          recommendedResourceId: {
            type: Type.STRING,
            description: 'Must match one of the provided verifiedResourceIds exactly.',
          },
          estimatedHours: { type: Type.INTEGER },
        },
        required: [
          'weekNumber',
          'stage',
          'skillToLearn',
          'learningObjective',
          'practiceActivity',
          'recommendedResourceId',
          'estimatedHours',
        ],
      },
    },
    portfolioProjects: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          difficulty: { type: Type.STRING, description: 'Beginner, Intermediate, or Advanced' },
          objective: { type: Type.STRING },
          technologies: { type: Type.ARRAY, items: { type: Type.STRING } },
          expectedOutcome: { type: Type.STRING },
        },
        required: ['title', 'difficulty', 'objective', 'technologies', 'expectedOutcome'],
      },
    },
  },
  required: [
    'executiveSummary',
    'readinessScore',
    'existingStrengths',
    'missingSkills',
    'skillsToImprove',
    'learningPriorities',
    'roadmapStages',
    'weeklyPlan',
    'portfolioProjects',
  ],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Lightweight status endpoint — never leaks API key
  app.get('/api/ai/status', (_req, res) => {
    const configured = Boolean(getConfiguredApiKey());
    res.json({
      configured,
      model: configured ? GEMINI_MODEL : null,
    });
  });

  // Server-side Gemini AI Skill Intelligence & Career Roadmap endpoint
  app.post('/api/ai/career-intelligence', async (req, res) => {
    const body = (req.body ?? {}) as CareerIntelligenceRequestBody;

    const careerGoalTitle = String(body.careerGoalTitle ?? '').trim().slice(0, 100);
    const weeklyHours = Math.max(2, Math.min(40, Number(body.weeklyHours) || 8));
    const skills = Array.isArray(body.skills) ? body.skills.slice(0, 40) : [];
    const areasOfInterest = Array.isArray(body.areasOfInterest)
      ? body.areasOfInterest.slice(0, 12)
      : [];
    const verifiedResources = Array.isArray(body.verifiedResourceIds)
      ? body.verifiedResourceIds.slice(0, 30)
      : [];

    if (!careerGoalTitle || skills.length === 0) {
      res.status(400).json({
        error: 'INVALID_INPUT',
        message: 'Career goal and at least one skill entry are required.',
      });
      return;
    }

    const apiKey = getConfiguredApiKey();
    if (!apiKey) {
      res.status(503).json({
        error: 'GEMINI_UNAVAILABLE',
        message:
          'Live Gemini AI service is not configured in this environment. Use transparent rule-based recommendations instead.',
      });
      return;
    }

    try {
      const ai = createGeminiClient(apiKey);
      const skillsSummary = skills
        .map((s) => `${s.name} (${s.category}, ${s.proficiency})`)
        .join('; ');
      const resourceCatalogText = verifiedResources
        .map((r) => `${r.id}: ${r.title} [skills: ${r.skills.join(', ')}]`)
        .join('\n');

      const prompt = [
        `Student Profile:`,
        `- Name: ${String(body.memberName ?? 'Student').slice(0, 80)}`,
        `- College & Dept: ${String(body.college ?? 'College').slice(0, 80)} · ${String(body.department ?? 'Engineering').slice(0, 80)} (${String(body.academicYear ?? 'Undergraduate').slice(0, 40)})`,
        `- Target Career Goal: ${careerGoalTitle}`,
        `- Available Time: ${weeklyHours} hours/week`,
        `- Interests: ${areasOfInterest.slice(0, 5).join(', ') || 'Technology'}`,
        `- Skills: ${skillsSummary}`,
        ``,
        `Verified Resource IDs (choose recommendedResourceId ONLY from these exact IDs):`,
        resourceCatalogText,
        ``,
        `Requirements (keep every sentence crisp, <= 18 words):`,
        `- existingStrengths: 2-4 items`,
        `- missingSkills: 3-4 items (priority: "High" or "Medium")`,
        `- skillsToImprove: 2-3 items`,
        `- learningPriorities: 4 items (urgency: "Immediate", "Next Up", or "Consolidate")`,
        `- roadmapStages: exactly 3 items (Beginner, Intermediate, Advanced), estimatedWeeks scaled to ${weeklyHours} hrs/week, 3 concise milestones each`,
        `- weeklyPlan: exactly 6 items (weekNumber 1 to 6), each with a verified recommendedResourceId`,
        `- portfolioProjects: exactly 3 items (Beginner, Intermediate, Advanced)`,
      ].join('\n');

      const response = await Promise.race([
        generateWithRetry(
          () =>
            ai.models.generateContent({
              model: GEMINI_MODEL,
              contents: prompt,
              config: {
                systemInstruction:
                  'You are a concise technical career mentor for Indian college students on INTERACTUP. Return valid, concise JSON strictly matching the schema. Never invent URLs or certificates.',
                responseMimeType: 'application/json',
                responseSchema: CAREER_ANALYSIS_SCHEMA,
              },
            }),
          1
        ),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('GEMINI_TIMEOUT')), 15000)
        ),
      ]);

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({
          error: 'EMPTY_AI_RESPONSE',
          message: 'Gemini returned an empty response. Using transparent rule-based fallback.',
        });
        return;
      }

      const cleanedJson = rawText
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();
      const parsed = JSON.parse(cleanedJson);
      res.json({
        status: 'gemini',
        model: GEMINI_MODEL,
        generatedAt: new Date().toISOString(),
        analysis: parsed,
      });
    } catch (err: unknown) {
      const status =
        typeof err === 'object' && err !== null && 'status' in err
          ? Number((err as { status?: number }).status)
          : 502;
      const errMsg = err instanceof Error ? err.message : String(err);
      console.error('[AI Career Intelligence Error]', status, errMsg);

      if (status === 403 || status === 400 || errMsg.includes('API_KEY_INVALID')) {
        res.status(403).json({
          error: 'GEMINI_AUTH_ERROR',
          message:
            'Gemini API key was rejected or lacks permission. Check your key in Settings > Secrets. Transparent rule-based recommendations are available.',
        });
        return;
      }
      if (status === 429 || errMsg.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error: 'GEMINI_QUOTA_EXCEEDED',
          message:
            'Gemini API quota limit reached. Transparent rule-based recommendations are ready below.',
        });
        return;
      }

      res.status(502).json({
        error: 'GEMINI_REQUEST_FAILED',
        message:
          'Unable to reach Gemini AI service right now. Transparent rule-based recommendations are shown below.',
      });
    }
  });

  // Vite Dev Middleware vs Production Static Bundle
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, allowedHosts: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`INTERACTUP server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
