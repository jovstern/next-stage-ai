import { genkit, type GenerateOptions, type GenerateResponse, type z } from 'genkit'
import { googleAI } from '@genkit-ai/google-genai'

export const ai = genkit({
  plugins: [googleAI()],
})

// Primary models with fallbacks for capacity 503s / rate-limit 429s
const MODEL_CHAINS = {
  resume: ['gemini-3.5-flash', 'gemini-2.5-flash'],
  learning: ['gemini-3.5-flash', 'gemini-2.5-flash'],
  guide: ['gemini-3.1-flash-lite', 'gemini-2.5-flash-lite'],
} as const

export type AgentKind = keyof typeof MODEL_CHAINS

function isRetryable(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error)
  return /UNAVAILABLE|RESOURCE_EXHAUSTED|503|429|overloaded|high demand/i.test(message)
}

/** ai.generate with model fallback on capacity/rate-limit errors. */
export async function generateResilient<O extends z.ZodTypeAny>(
  kind: AgentKind,
  options: Omit<GenerateOptions, 'model' | 'output'> & { output: { schema: O } },
): Promise<GenerateResponse<z.infer<O>>> {
  const chain = MODEL_CHAINS[kind]
  let lastError: unknown
  for (const modelName of chain) {
    try {
      return await ai.generate({ ...options, model: googleAI.model(modelName) })
    } catch (error) {
      lastError = error
      if (!isRetryable(error)) throw error
      console.warn(`model ${modelName} unavailable, trying next in chain`)
    }
  }
  throw lastError
}
