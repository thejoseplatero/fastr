# fastr - Designer Planning Copilot

A low-weight planning console for designers that captures tasks from any source, scores them intelligently, and plans your week automatically.

## ✨ Features

### 🎯 Core Functionality
- **Universal Inbox**: Paste text from emails, Slack, Jira, or notes - auto-parse tasks with smart defaults
- **Intelligent Scoring**: Priority calculation based on urgency × impact × effort × energy fit
- **Auto-Planning**: Weekly schedule generation with deep work protection
- **Today View**: Top 3-5 tasks with clear "why now" explanations
- **Global Quick Capture**: Press `⌘K` anywhere to add tasks instantly

### 🧠 Smart Features
- **Energy-Aware Scheduling**: Matches tasks to your energy levels (deep, shallow, creative, administrative)
- **Due Date Intelligence**: Automatic urgency adjustments for approaching deadlines
- **Confidence Tracking**: Shows how reliable each task score is
- **Plain-English Reasoning**: Every prioritization decision is explained

## 🚀 Quick Start

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up the database**
   ```bash
   npm run db:push
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📱 Usage

### Adding Tasks
- **Via Inbox**: Go to `/inbox` and paste any text containing tasks
- **Quick Capture**: Press `⌘K` anywhere to instantly add a task
- **Smart Parsing**: Include due dates ("by Friday"), urgency ("urgent"), or context for better scoring

### Planning Your Week
1. Visit `/planner`
2. Set your daily capacity (default: 4h deep work + 4h shallow work)
3. Click "Auto-Plan Week" to optimize your schedule
4. Tasks are automatically matched to your energy levels and capacity

### Daily Focus
- Check `/today` each morning for your top priorities
- Switch energy modes (deep/shallow/creative/administrative) to re-prioritize in real-time
- Complete tasks with one click

## 🛠 Tech Stack

- **Frontend**: Next.js 14, Tailwind CSS, TypeScript
- **Backend**: Next.js API Routes, Prisma ORM
- **Database**: SQLite
- **Libraries**: date-fns, lucide-react

## 📁 Project Structure

```
src/
├── app/                 # Next.js app router pages
│   ├── api/            # API routes (tasks, planning, parsing)
│   ├── inbox/          # Universal inbox page
│   ├── tasks/          # Task list page
│   ├── today/          # Daily focus page
│   └── planner/        # Weekly planning page
├── components/         # Reusable components
├── lib/               # Core business logic
│   ├── scoring.ts     # Priority calculation engine
│   ├── parser.ts      # Text parsing for task extraction
│   └── prisma.ts      # Database client
└── types/             # TypeScript type definitions
```

## 🎯 Design Philosophy

### Low Friction > Forms
- Paste anything, parse everything
- Smart defaults prevent blank states
- Global hotkeys for instant access

### Always Explainable
- Every task shows "why now" reasoning
- Confidence scores for transparency
- Plain-English explanations

### Protect Deep Work
- Separate scheduling for deep vs. shallow work
- Energy type matching
- Weekend protection

### Learn by Doing
- Tracks actual vs. planned duration
- Improves estimates automatically
- Adapts to your patterns

## 🔮 Roadmap

### v0.2 Features
- [ ] Calendar integration for capacity adjustment
- [ ] Focus timers with actual duration tracking
- [ ] Interrupt capture ("caught fire" button)
- [ ] Task templates for design phases
- [ ] Insights dashboard (time by phase, plan reliability)

### Integrations
- [ ] Teams/Slack slash commands
- [ ] Email-to-task endpoint
- [ ] Jira/Notion sync
- [ ] Mobile app

## 📊 Success Metrics

- **< 1 min** average task entry time
- **80%+** plan reliability (planned vs. completed)
- **20%+** improvement in estimate accuracy within 4 weeks

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

---

*"I sit down, fastr tells me what to do and why."* - The goal for every designer using fastr.

