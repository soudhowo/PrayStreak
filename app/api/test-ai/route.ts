import { openai } from "@ai-sdk/openai"
import { streamText } from "ai"

export async function POST(req: Request) {
  try {
    console.log("Test AI route called")
    
    if (!process.env.OPENAI_API_KEY) {
      return new Response(JSON.stringify({ error: "No API key" }), {
        status: 500,
        headers: { "Content-Type": "application/json" }
      })
    }

    console.log("API key found, testing OpenAI connection...")

    const result = streamText({
      model: openai("gpt-4o"),
      messages: [
        {
          role: "user",
          content: "Say hello"
        }
      ]
    })

    return result.toUIMessageStreamResponse()
  } catch (error) {
    console.error("Test AI error:", error)
    return new Response(JSON.stringify({ 
      error: "Test failed", 
      details: error instanceof Error ? error.message : 'Unknown error'
    }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    })
  }
} 