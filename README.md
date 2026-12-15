# Web Platform for Renovation Planning and Control

## About the Project
This is a diploma project. The goal is to create a web platform that helps people plan renovation works and control time and money.

The platform has two sides:
- **For the builder** — calculate costs, plan the schedule, track expenses.
- **For the client** — see the shopping list, check spending, follow the progress.

The platform uses AI to:
- build a work schedule automatically,
- group expenses by category,
- show plan vs fact analytics.

## Problem
Renovation is not automated well today:
- costs are calculated in Excel or on paper,
- the schedule is only in the builder's head,
- receipts are lost,
- extra spending is found too late.

This causes delays, budget problems, and conflicts between client and builder.

## Target Users
1. **Private builders and masters** — need fast cost calculation, planning, and money control.
2. **Clients** — want to know what to buy, when to buy, and how much is already spent.

## Aim
Develop a web platform for planning and control of renovation works with automatic cost calculation, schedule building, and real expense tracking.

## Expected Outcomes
- Web platform with accounts for builder and client.
- Cost calculation module.
- AI planner.
- Shopping list by stages.
- Receipt upload with categorization.
- Analytics dashboard: plan vs fact.

## Project Scope
**In scope:** cost calculation, material list, schedule, receipt tracking, analytics, AI modules.

**Out of scope:** the renovation work itself, buying materials, legal support, bank integration, mobile app.

## Technologies
- **Backend:** Python (FastAPI)
- **Frontend:** React (Next.js) + Tailwind CSS
- **Database:** PostgreSQL + pgvector
- **AI:** OpenAI API / Gemini, LangChain
- **Planning:** OR-Tools
- **Project management:** GitHub + YouTrack

## Team
- Orman Amir — developer 

## Project Status
MVP development has started. P0 (repository setup and authentication prototype) is complete.

Done:
- Project proposal
- Requirements specification
- System comparison
- Technology comparison
- Architecture diagrams
- Verification plan
- P0: repository setup, CORS, auth API, login/registration pages, dashboard stubs

Next steps:
- P1: protected endpoints, projects and invite code, migrations, automated tests
- Literature review
- UX prototype
- Remaining MVP modules: estimate, AI planner, receipts, analytics

## Repository Structure
```
docs/                       # project documentation
  proposal/                 # project proposal
  literature/               # literature review
  comparisons/              # system and technology comparison
  requirements/             # requirements specification
  diagrams/                 # architecture diagrams
  verification/             # verification plan
  management/               # supervisor feedback, progress and decisions
src/
  backend/                  # FastAPI backend (auth, projects)
  frontend/                 # Next.js frontend
  ai/                       # AI modules (planned)
tests/                      # automated tests
config/                     # configuration files (.env.example)
```


## Links
- YouTrack: [https://amir-diploma.youtrack.cloud/projects/DIP]
- Figma Prototype:[https://www.figma.com/make/E5jlK9rZ7msbuE8X0X93h8/Renovation-Planning-Platform-UI?t=srXz95ibq5fpk7Ja-20&fullscreen=1]

## How to Run

### Prerequisites
- Python 3.12+
- Node.js 20+
- PostgreSQL 14+

On macOS with Homebrew:
```bash
brew install postgresql@16
brew services start postgresql@16
```

### 1. Database
Create an empty database:
```bash
createdb repair_db
```
If `createdb` is not available, use `psql`:
```bash
psql -U postgres -c "CREATE DATABASE repair_db;"
```
Tables are managed by Alembic migrations; the backend no longer creates them automatically on startup.

### 2. Backend
```bash
cd src/backend
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp ../../config/.env.example .env
```
Open `.env` and set `DATABASE_URL` for your PostgreSQL user/password and a random `SECRET_KEY`. To generate a key:
```bash
python -c "import secrets; print(secrets.token_hex(32))"
```
Apply the database migrations:
```bash
alembic upgrade head
```
If the database already contains tables from before Alembic and its schema matches the initial migration, mark it as current instead of applying the initial migration:
```bash
alembic stamp head
```
Use `stamp head` only for a legacy database that is already aligned with the migration; new databases should be created with `alembic upgrade head`.

Start the API:
```bash
uvicorn main:app --reload --port 8000
```
Interactive API docs: http://127.0.0.1:8000/docs

### 3. Frontend
```bash
cd src/frontend
npm install
npm run dev
```
Open http://localhost:3000. The frontend uses the API at http://localhost:8000 by default; set `NEXT_PUBLIC_API_URL` to override it.
