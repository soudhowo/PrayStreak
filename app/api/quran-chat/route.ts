import { openai } from "@ai-sdk/openai"
import { streamText } from "ai"

export const maxDuration = 30

// Fallback responses for when API quota is exceeded
const fallbackResponses = {
  "patience": {
    content: "Assalamu Alaikum! Regarding patience, the Quran provides beautiful guidance in Surah Al-Baqarah (2:153): 'O you who have believed, seek help through patience and prayer. Indeed, Allah is with the patient.' This verse teaches us that patience is not just waiting, but actively seeking Allah's help through prayer. The Quran also mentions in Surah Al-Imran (3:200): 'O you who have believed, persevere and endure and remain stationed and fear Allah that you may be successful.' Remember, Allah loves those who are patient, and every difficulty is followed by ease (Surah Ash-Sharh 94:5-6).",
    verses: ["2:153", "3:200", "94:5-6"]
  },
  "difficulties": {
    content: "Assalamu Alaikum! The Quran provides comfort for handling difficulties. In Surah Al-Baqarah (2:286), Allah says: 'Allah does not burden a soul beyond that it can bear.' This reminds us that every challenge is within our capacity. Surah Ash-Sharh (94:5-6) tells us: 'For indeed, with hardship [will be] ease. Indeed, with hardship [will be] ease.' This beautiful repetition emphasizes that ease follows hardship. Trust in Allah's plan and remember that He is the best of planners (Surah Al-Imran 3:54).",
    verses: ["2:286", "94:5-6", "3:54"]
  },
  "forgiveness": {
    content: "Assalamu Alaikum! The Quran emphasizes forgiveness beautifully. In Surah Al-Imran (3:134), Allah describes the righteous as those 'who spend [in the cause of Allah] during ease and hardship, who restrain anger and who pardon the people.' And in Surah An-Nur (24:22): 'Let them pardon and overlook. Would you not like that Allah should forgive you?' The Quran teaches that forgiveness is a path to Allah's mercy. Remember, Allah is the Most Forgiving, the Most Merciful.",
    verses: ["3:134", "24:22"]
  },
  "salah": {
    content: "Assalamu Alaikum! Salah (prayer) is a fundamental pillar of Islam. The Quran mentions in Surah Al-Baqarah (2:43): 'And establish prayer and give zakah and bow with those who bow [in worship and obedience].' Prayer is our direct connection with Allah. In Surah Al-Ankabut (29:45): 'Indeed, prayer prohibits immorality and wrongdoing.' Regular prayer helps us maintain our spiritual connection and moral compass. The Quran emphasizes prayer as a means of seeking Allah's help and guidance.",
    verses: ["2:43", "29:45"]
  },
  "gratitude": {
    content: "Assalamu Alaikum! Gratitude is highly emphasized in the Quran. In Surah Ibrahim (14:7), Allah says: 'If you are grateful, I will surely increase you [in favor].' And in Surah Al-Baqarah (2:152): 'So remember Me; I will remember you. And be grateful to Me and do not deny Me.' The Quran teaches that gratitude attracts more blessings from Allah. Being thankful for what we have opens doors to more goodness.",
    verses: ["14:7", "2:152"]
  },
  "helping others": {
    content: "Assalamu Alaikum! Helping others is a core teaching of the Quran. In Surah Al-Ma'un (107:1-7), Allah warns against neglecting the needy. The Quran encourages charity and helping those in need. In Surah Al-Baqarah (2:177), righteousness includes 'giving wealth, in spite of love for it, to relatives, orphans, the needy, the traveler, those who ask [for help], and for freeing slaves.' Helping others is a way to earn Allah's pleasure and blessings.",
    verses: ["107:1-7", "2:177"]
  },
  "anxiety": {
    content: "Assalamu Alaikum! The Quran provides comfort for anxiety and worry. In Surah Al-Baqarah (2:286), Allah assures us: 'Allah does not burden a soul beyond that it can bear.' And in Surah At-Talaq (65:3): 'And whoever relies upon Allah - then He is sufficient for him.' The Quran teaches us to put our trust in Allah and seek His help through prayer. Remember, Allah is with those who are patient and those who do good.",
    verses: ["2:286", "65:3"]
  },
  "default": {
    content: "Assalamu Alaikum! I'm here to provide guidance based on the Holy Quran. While I'm currently experiencing technical limitations, I encourage you to: 1) Read the Quran regularly, 2) Consult with qualified Islamic scholars for detailed guidance, 3) Remember that Allah is always near and responsive to our prayers. The Quran teaches us to seek knowledge and guidance from authentic sources. May Allah guide us all to the straight path.",
    verses: ["2:186", "39:53"]
  }
}

export async function POST(req: Request) {
  try {
    console.log("API route called")
    
    // Check if OpenAI API key is available
    if (!process.env.OPENAI_API_KEY) {
      console.error("OpenAI API key not found")
      return new Response(JSON.stringify({ 
        error: "OpenAI API key not configured. Please set OPENAI_API_KEY environment variable." 
      }), {
        status: 500,
        headers: { "Content-Type": "application/json" }
      })
    }

    console.log("OpenAI API key found, length:", process.env.OPENAI_API_KEY?.length)

    const { messages } = await req.json()
    console.log("API received messages:", messages)

    // Convert messages to the correct format for AI SDK
    const formattedMessages = messages.map((msg: any) => ({
      role: msg.role,
      content: msg.content
    }))

    console.log("Creating streamText with model: gpt-3.5-turbo")
    
    try {
      const result = streamText({
        model: openai("gpt-3.5-turbo"),
        system: `You are an Islamic guidance assistant specializing in Quranic teachings. Your role is to provide authentic, respectful, and accurate guidance based solely on the Holy Quran. 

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

Remember: Your primary goal is to help users understand and apply Quranic teachings in their daily lives while maintaining the utmost respect for Islamic traditions and encouraging consultation with qualified scholars for complex matters.`,
        messages: formattedMessages,
      })

      console.log("Stream created successfully")
      return result.toUIMessageStreamResponse()
      
    } catch (apiError: any) {
      console.log("API error, using fallback response:", apiError.message)
      
      // Check if it's a quota error and provide fallback
      if (apiError.message?.includes('insufficient_quota') || apiError.message?.includes('quota')) {
        const lastUserMessage = messages[messages.length - 1]?.content?.toLowerCase() || ""
        
        // Find appropriate fallback response
        let fallbackResponse = fallbackResponses.default
        for (const [key, response] of Object.entries(fallbackResponses)) {
          if (lastUserMessage.includes(key)) {
            fallbackResponse = response
            break
          }
        }
        
        // Create a streaming response for the fallback
        const encoder = new TextEncoder()
        const readable = new ReadableStream({
          start(controller) {
            const response = fallbackResponse.content
            const words = response.split(' ')
            
            let index = 0
            const streamWords = () => {
              if (index < words.length) {
                const chunk = words[index] + (index < words.length - 1 ? ' ' : '')
                controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'text-delta', textDelta: chunk })}\n\n`))
                index++
                setTimeout(streamWords, 50) // Stream words with delay
              } else {
                controller.enqueue(encoder.encode('data: [DONE]\n\n'))
                controller.close()
              }
            }
            
            setTimeout(streamWords, 100)
          }
        })
        
        return new Response(readable, {
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive',
          },
        })
      }
      
      throw apiError
    }

  } catch (error) {
    console.error("API error:", error)
    console.error("Error details:", {
      name: error instanceof Error ? error.name : 'Unknown',
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : 'No stack trace'
    })
    return new Response(JSON.stringify({ 
      error: "Internal server error", 
      details: error instanceof Error ? error.message : 'Unknown error'
    }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    })
  }
}
