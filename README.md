# CodeQuest AI

AI-powered learning platform that helps developers learn programming by building real-world projects step-by-step.

**Philosophy:** AI should teach developers how to build software, not build it for them.

## Features

- **Guided Learning** — Projects broken into 12–20 sequential tasks
- **AI Mentor** — Scope validation, roadmap generation, hints, code review, and solutions via Google Gemini
- **Monaco Editor** — Professional code editor with run, auto-save, and syntax highlighting
- **Progressive Hints** — Three-tier hint system that unlocks sequentially
- **XP & Achievements** — Gamified learning with levels, streaks, and milestones
- **Premium Dark UI** — Duolingo × Linear inspired design with Framer Motion animations

## Tech Stack

- **Frontend:** Next.js 16, TypeScript, Tailwind CSS, Framer Motion, Monaco Editor
- **AI:** Google Gemini (`gemini-2.0-flash`)
- **Database:** PostgreSQL + Prisma (schema ready; V1 uses localStorage)
- **Auth:** Clerk-ready (V1 uses demo mode)

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Installation

```bash
npm install
```

### Environment Variables

Copy `.env.example` to `.env` and configure:

```env
GEMINI_API_KEY=your_gemini_api_key
DATABASE_URL=postgresql://user:password@localhost:5432/codequest
```

> Without `GEMINI_API_KEY`, the app runs in demo mode with mock AI responses.

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Database Setup (Optional)

```bash
npx prisma migrate dev
npx prisma generate
```

## User Flow

1. Enter project idea, tech stack, and experience level
2. AI validates project scope (rejects overly large projects)
3. AI generates a learning roadmap with sequential tasks
4. Complete tasks one at a time with hints and code review
5. Earn XP, unlock achievements, and level up

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── api/ai/            # Gemini AI endpoints
│   ├── dashboard/         # Main dashboard
│   ├── projects/          # Project management & tasks
│   ├── achievements/      # Achievement gallery
│   └── profile/           # User profile & stats
├── components/
│   ├── layout/            # Sidebar, dashboard layout
│   ├── task/              # Editor, hints, review panels
│   └── ui/                # Reusable UI components
├── lib/
│   ├── gemini.ts          # AI service layer
│   ├── store.ts           # Zustand state + persistence
│   └── utils.ts           # Helpers
└── types/                 # TypeScript definitions
```

## License

MIT
