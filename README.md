# AI News Dashboard 🗞️

A personal AI news aggregation dashboard that scrapes top AI/ML sources and presents them in a beautiful, filterable interface.

## Features

- 📰 Aggregates news from 10+ AI sources (Hacker News, Reddit, ArXiv, etc.)
- 🎨 Clean, dark-mode dashboard UI
- 🔍 Filter by source, search by keyword
- 📱 Mobile-friendly WhatsApp digest format
- ⏰ Automated scraping via cron
- 🔒 Optional authentication for production

## Quick Start (Local Development)

### Prerequisites
- Node.js 18+ 
- npm or pnpm

### 1. Clone and Install

```bash
cd ai-news
npm install
```

### 2. Environment Setup

```bash
cp .env.example .env.local
```

Edit `.env.local`:
```env
# Leave empty for unrestricted local dev
AI_NEWS_API_KEY=

# Or set a key for testing auth
AI_NEWS_API_KEY=your-secret-key

# Optional: Basic auth for frontend (user:password)
BASIC_AUTH=
```

### 3. Initialize Database

```bash
# Database auto-creates on first run
# Or manually seed with sample data:
npm run seed
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## API Endpoints

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/api/health` | GET | ❌ | Health check (always public) |
| `/api/articles` | GET | ✅* | List articles with filters |
| `/api/digest` | GET | ✅* | WhatsApp-formatted digest |
| `/api/scrape` | POST | ✅* | Trigger manual scrape |

*Auth required only if `AI_NEWS_API_KEY` is set

### Health Check

```bash
curl http://localhost:3000/api/health
```

Response:
```json
{
  "status": "healthy",
  "timestamp": "2025-01-29T12:00:00.000Z",
  "uptime": 3600,
  "version": "1.0.0"
}
```

### Get Articles

```bash
# Local (no auth)
curl http://localhost:3000/api/articles

# With auth
curl -H "X-API-Key: your-key" http://localhost:3000/api/articles

# Or via query param
curl "http://localhost:3000/api/articles?api_key=your-key"
```

### Get WhatsApp Digest

```bash
curl "http://localhost:3000/api/digest?format=whatsapp"
```

### Trigger Scrape

```bash
curl -X POST http://localhost:3000/api/scrape
```

## Production Deployment

### Security Configuration

Set these environment variables:

```env
# Required: API key for backend protection
AI_NEWS_API_KEY=generate-a-strong-random-key

# Optional: Basic auth for frontend (format: user:password)
BASIC_AUTH=alex:your-password

# Optional: IP allowlist (comma-separated)
ALLOWED_IPS=1.2.3.4,5.6.7.8
```

### Running in Production

```bash
# Build
npm run build

# Start production server
npm start

# Or with PM2
pm2 start npm --name "ai-news" -- start
```

### With ngrok (temporary public access)

```bash
# Terminal 1: Run the app
npm start

# Terminal 2: Expose via ngrok
ngrok http 3000
```

## Project Structure

```
ai-news/
├── app/
│   ├── api/
│   │   ├── health/route.ts    # Health endpoint
│   │   ├── articles/route.ts  # Articles CRUD
│   │   ├── digest/route.ts    # WhatsApp digest
│   │   └── scrape/route.ts    # Manual scrape trigger
│   ├── components/            # React components
│   ├── lib/
│   │   ├── db.ts              # SQLite database
│   │   └── scrapers/          # Source scrapers
│   ├── layout.tsx
│   └── page.tsx               # Dashboard UI
├── middleware.ts              # Auth middleware
├── data/
│   └── news.db                # SQLite database file
└── .env.local                 # Local config (git-ignored)
```

## Scraper Sources

| Source | Type | Frequency |
|--------|------|-----------|
| Hacker News | API | Every 2h |
| Reddit r/MachineLearning | API | Every 2h |
| ArXiv cs.AI | RSS | Every 6h |
| OpenAI Blog | RSS | Every 6h |
| Anthropic Blog | RSS | Every 6h |
| DeepMind Blog | Scrape | Every 6h |
| Import AI Newsletter | RSS | Daily |
| The Batch (Andrew Ng) | RSS | Weekly |
| AI News aggregators | RSS | Every 2h |

## Development Tips

### Adding a New Source

1. Create scraper in `app/lib/scrapers/`
2. Add to scraper registry
3. Test: `npm run scrape -- --source=new-source`

### Database Reset

```bash
rm data/news.db
npm run dev  # Auto-recreates
```

### Testing Auth Locally

```bash
# Set a test key
export AI_NEWS_API_KEY=test123

# Test unauthorized
curl http://localhost:3000/api/articles
# -> 401 Unauthorized

# Test authorized
curl -H "X-API-Key: test123" http://localhost:3000/api/articles
# -> 200 OK
```

## Troubleshooting

**Port already in use:**
```bash
lsof -i :3000
kill -9 <PID>
```

**Database locked:**
```bash
# Restart the dev server
npm run dev
```

**Scraper failing:**
Check `data/scraper.log` for errors.

---

Built with Next.js 14, SQLite, and ❤️
