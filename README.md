# PrayStreak - Islamic Prayer Tracking App

A modern web application for tracking daily prayers and providing Islamic guidance through AI-powered Quranic chatbot.

## Features

- 📿 **Prayer Tracking**: Track your daily prayers with a beautiful streak counter
- 🕌 **Prayer Times**: Get accurate prayer times for your location
- 🤖 **AI Quranic Guidance**: Chat with an AI assistant trained on Quranic teachings
- 🌙 **Islamic Design**: Beautiful, respectful UI with Islamic themes
- 📱 **Responsive**: Works perfectly on desktop and mobile devices

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui components
- **AI**: OpenAI GPT models via AI SDK
- **Deployment**: Vercel-ready

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm, yarn, or pnpm
- OpenAI API key

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/soudhowo/PrayStreak.git
   cd PrayStreak
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. **Set up environment variables**
   
   Create a `.env.local` file in the root directory:
   ```bash
   # OpenAI API Configuration
   OPENAI_API_KEY=your_openai_api_key_here
   
   # Optional: Set a specific model (defaults to gpt-3.5-turbo)
   # OPENAI_MODEL=gpt-4o
   ```

   **⚠️ Security Note**: Never commit your `.env.local` file to version control. The `.gitignore` file is already configured to exclude environment files.

4. **Get your OpenAI API key**
   - Visit [OpenAI Platform](https://platform.openai.com/api-keys)
   - Create a new API key
   - Add it to your `.env.local` file

5. **Run the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   # or
   pnpm dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## API Security Considerations

### Current Implementation
The app currently uses OpenAI API keys with basic validation. The implementation includes:

- ✅ Environment variable usage (no hardcoded keys)
- ✅ Basic API key validation
- ✅ Fallback responses when API quota is exceeded
- ✅ Error handling for missing API keys

### Security Improvements Needed
The following security enhancements should be implemented for production:

1. **API Key Validation**: Add proper validation for API key format
2. **Rate Limiting**: Implement rate limiting to prevent abuse
3. **User Authentication**: Add user authentication before allowing AI chat
4. **Input Sanitization**: Validate and sanitize user inputs
5. **API Key Rotation**: Implement secure API key rotation
6. **Monitoring**: Add logging and monitoring for API usage

### Example Security Improvements

```typescript
// Enhanced API key validation
const validateApiKey = (apiKey: string) => {
  if (!apiKey || apiKey.length < 20) {
    throw new Error('Invalid API key format');
  }
  if (!apiKey.startsWith('sk-')) {
    throw new Error('Invalid OpenAI API key format');
  }
  return true;
};

// Rate limiting implementation
const rateLimiter = new Map();
const checkRateLimit = (userId: string) => {
  const now = Date.now();
  const userRequests = rateLimiter.get(userId) || [];
  const recentRequests = userRequests.filter(time => now - time < 60000); // 1 minute
  
  if (recentRequests.length >= 10) { // 10 requests per minute
    throw new Error('Rate limit exceeded');
  }
  
  recentRequests.push(now);
  rateLimiter.set(userId, recentRequests);
};
```

## Project Structure

```
PrayStreak/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   │   ├── quran-chat/    # AI chatbot endpoint
│   │   └── test-ai/       # AI testing endpoint
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   ├── prayer-times.tsx  # Prayer times component
│   ├── quran-chatbot.tsx # AI chat interface
│   └── streak-tracker.tsx # Prayer streak tracker
├── hooks/                # Custom React hooks
├── lib/                  # Utility functions
└── public/              # Static assets
```

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add your environment variables in Vercel dashboard
4. Deploy!

### Environment Variables for Production

Make sure to set these in your deployment platform:

- `OPENAI_API_KEY`: Your OpenAI API key
- `NODE_ENV`: Set to `production`

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- Quranic guidance and teachings
- OpenAI for AI capabilities
- shadcn/ui for beautiful components
- Next.js team for the amazing framework

## Support

If you encounter any issues or have questions:

1. Check the [Issues](https://github.com/soudhowo/PrayStreak/issues) page
2. Create a new issue with detailed information
3. For security issues, please email directly

---

**Note**: This application is designed to provide Islamic guidance based on Quranic teachings. For complex religious matters, always consult with qualified Islamic scholars. 