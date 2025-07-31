"use client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { MessageCircle, Send, Book, User, Lightbulb, Heart, Shield, Star } from "lucide-react"
import { useState, useEffect, useRef } from "react"

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
}

export default function QuranChatbot() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content:
        "Assalamu Alaikum! I am your Quranic guidance assistant. I provide answers based solely on the Holy Quran and its authentic interpretations. Ask me any question about Islamic teachings, and I will share relevant Quranic verses and their meanings. How may I assist you in your spiritual journey today?",
    },
  ])
  const [inputValue, setInputValue] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [showScrollButton, setShowScrollButton] = useState(false)
  const scrollAreaRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to bottom when new messages are added
  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollArea = scrollAreaRef.current
      setTimeout(() => {
        scrollArea.scrollTo({
          top: scrollArea.scrollHeight,
          behavior: 'smooth'
        })
      }, 100)
    }
  }, [messages])

  // Handle scroll events to show/hide scroll button
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.target as HTMLDivElement
    const isNearBottom = target.scrollHeight - target.scrollTop - target.clientHeight < 100
    setShowScrollButton(!isNearBottom)
  }

  // Scroll to bottom function
  const scrollToBottom = () => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: 'smooth'
      })
    }
  }

  const suggestedQuestions = [
    {
      question: "What does the Quran say about patience?",
      category: "Character",
      icon: <Heart className="h-4 w-4" />
    },
    {
      question: "How should I handle difficulties in life?",
      category: "Life Challenges",
      icon: <Shield className="h-4 w-4" />
    },
    {
      question: "What are the qualities of a good Muslim?",
      category: "Character",
      icon: <Star className="h-4 w-4" />
    },
    {
      question: "What does the Quran teach about forgiveness?",
      category: "Relationships",
      icon: <Heart className="h-4 w-4" />
    },
    {
      question: "How can I strengthen my relationship with Allah?",
      category: "Spirituality",
      icon: <Lightbulb className="h-4 w-4" />
    },
    {
      question: "What does the Quran say about helping others?",
      category: "Social Responsibility",
      icon: <Heart className="h-4 w-4" />
    },
    {
      question: "How should I deal with anxiety and worry?",
      category: "Mental Health",
      icon: <Shield className="h-4 w-4" />
    },
    {
      question: "What does the Quran teach about gratitude?",
      category: "Character",
      icon: <Star className="h-4 w-4" />
    }
  ]

  const sendMessage = async (message: string) => {
    console.log("sendMessage called with:", message)
    if (!message.trim()) return

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: message
    }
    setMessages(prev => [...prev, userMessage])
    setInputValue("")
    setIsLoading(true)

    try {
      console.log("Sending request to API with messages:", [...messages, userMessage])
      const response = await fetch("/api/quran-chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: [...messages, userMessage]
        }),
      })

      console.log("Response status:", response.status)
      if (!response.ok) {
        throw new Error(`Failed to get response: ${response.status}`)
      }

      const reader = response.body?.getReader()
      if (!reader) {
        throw new Error("No response body")
      }

      let assistantMessage = ""
      const assistantMessageId = (Date.now() + 1).toString()

      // Add initial assistant message
      setMessages(prev => [...prev, {
        id: assistantMessageId,
        role: "assistant",
        content: ""
      }])

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = new TextDecoder().decode(value)
        const lines = chunk.split('\n')
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6)
            if (data === '[DONE]') {
              setIsLoading(false)
              return
            }
            
            try {
              const parsed = JSON.parse(data)
              if (parsed.type === 'text-delta' && parsed.textDelta) {
                assistantMessage += parsed.textDelta
                setMessages(prev => prev.map(msg => 
                  msg.id === assistantMessageId 
                    ? { ...msg, content: assistantMessage }
                    : msg
                ))
              }
            } catch (e) {
              // Ignore parsing errors for incomplete chunks
            }
          }
        }
      }
    } catch (error) {
      console.error("Error sending message:", error)
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: "assistant",
        content: `I apologize, but I'm having trouble connecting right now. Error: ${error instanceof Error ? error.message : 'Unknown error'}. Please try again in a moment.`
      }])
    } finally {
      setIsLoading(false)
    }
  }

  const handleSuggestedQuestion = (question: string) => {
    sendMessage(question)
  }

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    console.log("Form submitted, inputValue:", inputValue)
    if (inputValue.trim()) {
      sendMessage(inputValue)
    }
  }

  const handleSendClick = () => {
    console.log("Send button clicked, inputValue:", inputValue)
    if (inputValue.trim() && !isLoading) {
      sendMessage(inputValue)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white dark:from-emerald-700 dark:to-teal-700">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Book className="h-6 w-6" />
            Quranic Guidance Assistant
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-emerald-100">
            Receive authentic guidance based exclusively on the Holy Quran. This AI assistant provides answers rooted in Quranic teachings, 
            citing relevant verses and their meanings to help you in your spiritual journey.
          </p>
        </CardContent>
      </Card>

      {/* Chat Interface */}
      <Card className="min-h-[500px] max-h-[800px] flex flex-col dark:bg-gray-800 dark:border-gray-700">
        <CardHeader className="pb-4 flex-shrink-0">
          <CardTitle className="flex items-center gap-2 text-lg dark:text-gray-100">
            <MessageCircle className="h-5 w-5" />
            Chat with Quranic Guidance
          </CardTitle>
        </CardHeader>

        <CardContent className="flex-1 flex flex-col min-h-0">
          {/* Messages */}
          <div className="relative flex-1">
            <ScrollArea 
              className="flex-1 pr-4 mb-4 h-full" 
              ref={scrollAreaRef}
              onScroll={handleScroll}
            >
              <div className="space-y-4 pb-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex gap-3 ${message.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`flex gap-3 max-w-[80%] ${message.role === "user" ? "flex-row-reverse" : "flex-row"}`}
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        message.role === "user" ? "bg-emerald-500 text-white" : "bg-teal-500 text-white"
                      }`}
                    >
                      {message.role === "user" ? <User className="h-4 w-4" /> : <Book className="h-4 w-4" />}
                    </div>
                    <div
                      className={`p-3 rounded-lg ${
                        message.role === "user" ? "bg-emerald-500 text-white" : "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200"
                      }`}
                    >
                      <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                    </div>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex gap-3 justify-start">
                  <div className="w-8 h-8 rounded-full bg-teal-500 text-white flex items-center justify-center">
                    <Book className="h-4 w-4" />
                  </div>
                  <div className="bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200 p-3 rounded-lg">
                    <div className="flex items-center gap-2">
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-teal-500 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-teal-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                        <div className="w-2 h-2 bg-teal-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      </div>
                      <span className="text-sm">Seeking Quranic guidance...</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
          
          {/* Scroll to bottom button */}
          {showScrollButton && (
            <Button
              size="sm"
              className="absolute bottom-4 right-4 z-10"
              onClick={scrollToBottom}
            >
              <MessageCircle className="h-4 w-4" />
            </Button>
          )}
        </div>

        {/* Input Form */}
          <form onSubmit={handleFormSubmit} className="flex gap-2">
            <Input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask about Islamic teachings, Quranic guidance, or spiritual matters..."
              className="flex-1"
              disabled={isLoading}
            />
            <Button 
              type="submit" 
              disabled={isLoading || !inputValue.trim()}
              onClick={handleSendClick}
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Suggested Questions */}
      <Card className="dark:bg-gray-800 dark:border-gray-700">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2 dark:text-gray-100">
            <Lightbulb className="h-5 w-5" />
            Suggested Questions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3">
            {suggestedQuestions.map((item, index) => (
              <Button
                key={index}
                variant="outline"
                className="justify-start text-left h-auto p-4 bg-gradient-to-r from-emerald-50 to-teal-50 hover:from-emerald-100 hover:to-teal-100 border-emerald-200 dark:from-gray-700 dark:to-gray-600 dark:hover:from-gray-600 dark:hover:to-gray-500 dark:border-gray-600"
                onClick={() => handleSuggestedQuestion(item.question)}
              >
                <div className="flex items-start gap-3 w-full">
                  <div className="text-emerald-600 dark:text-emerald-400 mt-0.5">
                    {item.icon}
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-gray-800 dark:text-gray-200">{item.question}</div>
                    <div className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">{item.category}</div>
                  </div>
                </div>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Features */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-200 dark:from-gray-700 dark:to-gray-600 dark:border-gray-600">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-2">
              <Book className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              <h3 className="font-semibold text-emerald-800 dark:text-emerald-200">Quranic Verses</h3>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              All responses include relevant Quranic verses with proper citations and translations.
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200 dark:from-gray-700 dark:to-gray-600 dark:border-gray-600">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
              <h3 className="font-semibold text-yellow-800 dark:text-yellow-200">Authentic Guidance</h3>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Based solely on Quranic teachings and authentic Islamic interpretations.
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200 dark:from-gray-700 dark:to-gray-600 dark:border-gray-600">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-2">
              <Heart className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              <h3 className="font-semibold text-purple-800 dark:text-purple-200">Spiritual Support</h3>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Encouraging and supportive guidance for your spiritual journey.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Disclaimer */}
      <Card className="bg-amber-50 border-amber-200 dark:bg-amber-900/20 dark:border-amber-700">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <div className="text-amber-600 dark:text-amber-400 mt-0.5">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-semibold text-amber-800 dark:text-amber-200 mb-1">Important Notice</h3>
              <p className="text-sm text-amber-700 dark:text-amber-300">
                This AI assistant provides guidance based on Quranic teachings. For complex religious matters, 
                personal circumstances, or detailed Islamic rulings, please consult with qualified Islamic scholars. 
                Always verify important religious guidance with authentic sources and your local religious authorities.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
