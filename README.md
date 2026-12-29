# PrayStreak

Prayer times, a daily prayer log and a record you can keep, in the look of an old Sana'a tower house. Each prayer has a stained-glass window that lights when you log it.

## Features

- **Prayer times** worked out on the device from your location or a chosen city, with a choice of calculation method and Asr time
- **Prayer log**: on time, late or missed, with changes at any time
- **Streaks**: a day counts when all five are prayed, on time or late
- **Excused days** that pause the streak for a period, illness or travel
- **Qada list** of prayers to make up, filled from missed prayers
- **History** with a tappable calendar and a 30-day summary
- **Reminders** at or before each prayer, while the app is open
- **Qibla** direction, with a live compass on phones that have one
- **Tasbih** counter
- **Ramadan**: suhoor and iftar countdowns and a fasting log, plus the Hijri date all year
- **Install and offline use**
- **Backup and restore** as a JSON file
- **Quran guidance** from an AI assistant (coming soon, switched off in `lib/features.ts`)

All records stay in the browser. There are no accounts. Quran guidance is switched off. When it is on, questions typed there are sent to OpenAI.

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui components
- **Prayer times and qibla**: [adhan](https://github.com/batoulapps/adhan-js)
- **AI**: OpenAI GPT models via AI SDK
- **Deployment**: Vercel-ready

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm, yarn, or pnpm
- OpenAI API key (only if you switch Quran guidance on)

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

## API security

The guidance endpoint returns 503 while `AI_GUIDANCE_ENABLED` in `lib/features.ts` is `false`, even if a key is set. When switched on, it validates its input, accepts only user and assistant messages, caps their length and allows 10 questions a minute per client. The limit is held in memory by each server instance. For a busy public site, add a shared rate limit and a spending cap on the OpenAI key.

## Tests

```bash
npm test
```

## Project structure

```
app/                  Routes, the web manifest and the guidance API
components/app/       The app's screens
components/ui/        shadcn/ui components
lib/records.ts        Prayer log, streaks, qada, migration (pure functions)
lib/times.ts          Prayer times, Hijri date, qibla
lib/store.ts          Saving to the browser
public/sw.js          Offline support
PRODUCT.md, DESIGN.md Product facts and the design system
```

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add your environment variables in Vercel dashboard
4. Deploy!

### Environment Variables for Production

Make sure to set these in your deployment platform:

- `OPENAI_API_KEY`: Your OpenAI API key (not needed while Quran guidance is off)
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