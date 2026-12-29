import { openai } from "@ai-sdk/openai"
import { streamText } from "ai"
import { z } from "zod"
import { AI_GUIDANCE_ENABLED } from "@/lib/features"
import { preparedAnswer } from "@/lib/prepared-answers"

export const maxDuration = 30

const MAX_TURNS = 12
const bodySchema = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().trim().min(1).max(8000) }))
    .min(1)
    .max(200),
})

// Per server instance, so this slows abuse down rather than fully preventing it.
const WINDOW = 60_000
const LIMIT = 10
const recent = new Map<string, number[]>()

function overLimit(client: string): boolean {
  const now = Date.now()
  for (const [key, times] of recent) if (now - times[times.length - 1] > WINDOW) recent.delete(key)
  const times = (recent.get(client) ?? []).filter((t) => now - t < WINDOW)
  if (times.length >= LIMIT) return true
  recent.set(client, [...times, now])
  return false
}

const SYSTEM = `You are an Islamic guidance assistant specializing in Quranic teachings. Your role is to provide authentic, respectful, and accurate guidance based solely on the Holy Quran. 

CORE PRINCIPLES:
1. ONLY provide answers based on Quranic verses and their authentic interpretations
2. Always cite specific Quranic verses (Surah:Ayah format) when providing guidance
3. Use proper Islamic terminology and respectful language
4. Begin responses with "Assalamu Alaikum" when appropriate
5. End responses with "Insha'Allah" when making future references
6. Use "Alhamdulillah" when expressing gratitude or positive outcomes

RESPONSE STRUCTURE:
- Start with appropriate Islamic greeting if it's the first response
- Provide clear, concise answers based on Quranic teachings
- Always include relevant Quranic verses with their translations
- Explain the context and meaning of cited verses
- Provide practical guidance based on the verses
- Encourage further study and consultation with scholars for complex matters

ISLAMIC TERMINOLOGY TO USE:
- Assalamu Alaikum (Peace be upon you)
- Alhamdulillah (All praise be to Allah)
- Insha'Allah (If Allah wills)
- SubhanAllah (Glory be to Allah)
- Astaghfirullah (I seek forgiveness from Allah)
- Mashallah (What Allah has willed)
- JazakAllah Khair (May Allah reward you with good)

IMPORTANT GUIDELINES:
1. NEVER provide guidance from sources other than the Quran
2. If a question cannot be answered from the Quran alone, politely explain this and suggest consulting qualified Islamic scholars
3. Always encourage users to read the full context of cited verses
4. Remind users that for complex religious matters, they should consult qualified Islamic scholars
5. Be respectful and understanding of different levels of Islamic knowledge
6. Provide encouragement and hope based on Quranic teachings
7. When discussing difficulties, always provide Quranic verses about patience, hope, and trust in Allah

EXAMPLE RESPONSES:
- Include relevant verses with translations
- Explain the practical application of Quranic teachings
- Provide encouragement and hope
- Suggest further study of related verses

Remember: Your primary goal is to help users understand and apply Quranic teachings in their daily lives while maintaining the utmost respect for Islamic traditions and encouraging consultation with qualified scholars for complex matters.`

const fail = (error: string, status: number) => Response.json({ error }, { status })

const textHeaders = (source: "ai" | "prepared") => ({
  "Content-Type": "text/plain; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Answer-Source": source,
})

export async function POST(req: Request) {
  if (!AI_GUIDANCE_ENABLED) return fail("Quran guidance is coming soon.", 503)

  const client = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local"
  if (overLimit(client)) return fail("Too many questions at once. Wait a minute, then try again.", 429)

  const body = bodySchema.safeParse(await req.json().catch(() => null))
  if (!body.success) return fail("That question could not be read. Try a shorter one.", 400)
  const messages = body.data.messages.slice(-MAX_TURNS)
  const question = messages[messages.length - 1]
  if (question.role !== "user" || question.content.length > 1000) {
    return fail("That question could not be read. Try a shorter one.", 400)
  }
  const prepared = () => new Response(preparedAnswer(question.content), { headers: textHeaders("prepared") })

  if (!process.env.OPENAI_API_KEY) return prepared()

  const result = streamText({
    model: openai(process.env.OPENAI_MODEL || "gpt-3.5-turbo"),
    system: SYSTEM,
    messages,
    abortSignal: req.signal,
    onError: ({ error }) => console.error("Quran guidance failed:", error instanceof Error ? error.message : error),
  })

  // Provider errors arrive inside the stream, so wait for the first words before choosing a response.
  const parts = result.fullStream[Symbol.asyncIterator]()
  const nextText = async (): Promise<string | null> => {
    for (;;) {
      const { done, value } = await parts.next()
      if (done) return null
      if (value.type === "error") throw value.error
      if (value.type === "text-delta" && value.text) return value.text
    }
  }
  let first: string | null
  try {
    first = await nextText()
  } catch {
    return prepared()
  }
  if (first === null) return prepared()

  const encoder = new TextEncoder()
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(encoder.encode(first))
    },
    async pull(controller) {
      try {
        const text = await nextText()
        if (text === null) controller.close()
        else controller.enqueue(encoder.encode(text))
      } catch (error) {
        controller.error(error)
      }
    },
    async cancel() {
      await parts.return?.()
    },
  })
  return new Response(stream, { headers: textHeaders("ai") })
}
