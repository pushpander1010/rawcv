import { z } from "zod";

const DefaultSchema = z.any();

// ─── Provider ─────────────────────────────────────────────────────────────────
// OpenCode Zen "Go" plan (OpenAI-compatible). Every request must carry an
// x-opencode-session header or the gateway returns 400 MissingSessionID.
const API_BASE    = process.env.OPENCODE_BASE_URL ?? "https://opencode.ai/zen/go/v1";
const API_SESSION = process.env.OPENCODE_SESSION_ID ?? "rawcv-prod";

// ─── Models ───────────────────────────────────────────────────────────────────
const MODEL_PARSE    = "deepseek-v4.1-flash";   // resume parsing — reasoning 81.6, strict JSON on long resumes
const MODEL_CHAT     = "claude-haiku-5-5";      // chat / build / customize
const MODEL_ANALYSIS = "deepseek-v4.1-flash";   // ATS, JD, suggestions — reasoning 81.6 vs luna 56.8
const MODEL_FAST     = "deepseek-v4.1-flash";   // cover letters, field rewrites
const MODEL_COACH    = "glm-5.3-flash";         // suggestions / enhancements — no reasoning burn, 2x faster
const MODEL_FALLBACK = "gpt-6-luna";            // safety net — must differ from the primary (deepseek)

// ─── Helpers ──────────────────────────────────────────────────────────────────

function extractJson(text: string): string {
  if (!text?.trim()) throw new Error("Empty response");
  let cleaned = text.trim();
  const block = cleaned.match(/\x60\x60\x60(?:json)?\s*([\s\S]*?)\x60\x60\x60/);
  if (block) cleaned = block[1].trim();
  const firstBrace = cleaned.indexOf("{");
  const lastBrace  = cleaned.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace !== -1) cleaned = cleaned.slice(firstBrace, lastBrace + 1);
  return cleaned;
}

function parseAndValidate<T>(text: string, schema: z.ZodSchema<T>): T {
  try {
    return schema.parse(JSON.parse(extractJson(text)));
  } catch {
    console.error("❌ Invalid JSON Payload Received:\n", text);
    throw new Error("Invalid JSON from model");
  }
}

async function withRetry<T>(fn: () => Promise<T>, retries = 2): Promise<T> {
  let lastErr: unknown;
  for (let i = 0; i <= retries; i++) {
    try { return await fn(); } catch (e) {
      lastErr = e;
      console.warn(`⚠️ AI Request Retry ${i + 1} failed:`, e instanceof Error ? e.message : String(e));
      if (i < retries) await new Promise((r) => setTimeout(r, 1000));
    }
  }
  throw lastErr;
}

// ─── Core fetch ───────────────────────────────────────────────────────────────

interface CallOptions<T> {
  maxTokens?: number;
  schema?: z.ZodSchema<T>;
  jsonMode?: boolean;
  temperature?: number;
  timeoutMs?: number;
  /** Secondary model to try if the primary fails or times out. */
  fallbackModel?: string;
}

async function callAI<T>(
  model: string,
  prompt: string,
  systemPrompt: string,
  options?: CallOptions<T>
): Promise<T> {
  const apiKey = process.env.OPENCODE_GO_API_KEY ?? process.env.OPENCODE_API_KEY;
  if (!apiKey) throw new Error("OPENCODE_GO_API_KEY not set");

  const schema = options?.schema ?? DefaultSchema;
  const jsonMode = options?.jsonMode !== false; // default true

  const fullSystem = jsonMode
    ? `${systemPrompt}\n\nSTRICT RULES:\n- Return ONLY valid JSON\n- No markdown wrappers\n- No explanation or conversational text\n- Must match the requested schema strictly`
    : systemPrompt;

  const callOnce = async (m: string): Promise<T> => {
    const controller = new AbortController();
    const timeoutMs = options?.timeoutMs ?? 60000;
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    try {
      // deepseek is a reasoning model — cap its thinking budget so it doesn't
      // burn output tokens on plain JSON extraction, and add headroom because
      // reasoning tokens are charged against max_tokens (a tight cap returns
      // finish_reason=length with empty content).
      const isDeepseek = m.startsWith("deepseek-");
      const maxTokens = (options?.maxTokens ?? 4000) + (isDeepseek ? 2000 : 0);
      const body: Record<string, unknown> = {
        model: m,
        max_tokens: maxTokens,
        temperature: options?.temperature ?? 0.1,
        ...(isDeepseek ? { reasoning: { effort: "low" } } : {}),
        messages: [
          { role: "system", content: fullSystem },
          { role: "user",   content: prompt },
        ],
      };
      if (jsonMode) body.response_format = { type: "json_object" };

      const res = await fetch(`${API_BASE}/chat/completions`, {
        method: "POST",
        signal: controller.signal,
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "x-opencode-session": API_SESSION,
        },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const err = await res.text();
        throw new Error(`OpenCode error (${res.status}): ${err}`);
      }

      const data = await res.json();
      const content = data?.choices?.[0]?.message?.content;
      if (!content) throw new Error("Empty response from model");

      return parseAndValidate(content, schema);
    } finally {
      clearTimeout(timeout);
    }
  };

  try {
    return await withRetry(() => callOnce(model), 1);
  } catch (primaryErr) {
    if (options?.fallbackModel && options.fallbackModel !== model) {
      console.warn(
        `⚠️ ${model} failed — falling back to ${options.fallbackModel}:`,
        primaryErr instanceof Error ? primaryErr.message : String(primaryErr)
      );
      return await withRetry(() => callOnce(options.fallbackModel!), 0);
    }
    throw primaryErr;
  }
}

// ─── Public API ───────────────────────────────────────────────────────────────

/** Resume parsing — deepseek-v4.1-flash */
export async function complete<T = any>(
  prompt: string,
  systemPrompt: string,
  options?: { maxTokens?: number; schema?: z.ZodSchema<T> }
): Promise<T> {
  return callAI(MODEL_PARSE, prompt, systemPrompt, options);
}

/** Chat (build / customize) — claude-haiku-5-5 with luna fallback */
export async function completeChat<T = any>(
  prompt: string,
  systemPrompt: string,
  options?: { maxTokens?: number; schema?: z.ZodSchema<T> }
): Promise<T> {
  return callAI(MODEL_CHAT, prompt, systemPrompt, { ...options, fallbackModel: MODEL_FALLBACK });
}

/** ATS, JD relevance, suggestions, enhancements, tailor — deepseek-v4.1-flash with luna fallback */
export async function completeAnalysis<T = any>(
  prompt: string,
  systemPrompt: string,
  options?: { maxTokens?: number; schema?: z.ZodSchema<T> }
): Promise<T> {
  return callAI(MODEL_ANALYSIS, prompt, systemPrompt, { ...options, fallbackModel: MODEL_FALLBACK });
}

/** Coach-style review (suggestions, enhancements) — glm flash, luna fallback */
export async function completeCoach<T = any>(
  prompt: string,
  systemPrompt: string,
  options?: { maxTokens?: number; schema?: z.ZodSchema<T> }
): Promise<T> {
  return callAI(MODEL_COACH, prompt, systemPrompt, { ...options, fallbackModel: MODEL_FALLBACK });
}

/** Fast generation (cover letters, etc.) — deepseek-v4.1-flash with luna fallback */
export async function completeFast<T = any>(
  prompt: string,
  systemPrompt: string,
  options?: { maxTokens?: number; schema?: z.ZodSchema<T> }
): Promise<T> {
  return callAI(MODEL_FAST, prompt, systemPrompt, { ...options, timeoutMs: 30000, fallbackModel: MODEL_FALLBACK });
}
