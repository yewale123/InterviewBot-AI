# InterviewBot AI 🤖

An AI-powered HR Tech automation platform that schedules interviews automatically, sends invitation emails, generates Google Meet links, and handles bulk candidate processing.

## 🚀 Features

- 📊 **Bulk Candidate Import** — Upload Excel file with candidate details
- 🗓️ **Auto Scheduling** — AI assigns different time slots to each candidate automatically
- 📧 **Automated Emails** — Invitation, confirmation, and reminder emails sent automatically
- 🎥 **Google Meet Integration** — Auto-generates Google Meet links for every interview
- ✅ **Candidate Confirmation** — Candidates confirm attendance via email link
- ⏰ **Reminder Emails** — Automatic reminders 24 hours before interview
- 📅 **Google Calendar Sync** — Events created automatically in recruiter's calendar

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js, TypeScript, Tailwind CSS, React Query |
| Backend | Python, FastAPI, SQLAlchemy |
| Database | MySQL |
| Email | Gmail SMTP (aiosmtplib) |
| Google APIs | Google Calendar API, Google Meet |
| Scheduler | APScheduler |
| Build Tool | Vite |

## 📋 Main Workflow

```
Recruiter uploads Excel file
        ↓
Recruiter enters available time slots
        ↓
AI Scheduler assigns slots to candidates
        ↓
System sends interview invitation email automatically
        ↓
Candidate clicks Confirm button in email
        ↓
Google Meet link generated
        ↓
Confirmation email sent automatically
        ↓
Reminder email sent 24 hours before interview
```

## ⚙️ Setup & Installation

### Prerequisites
- Python 3.11+
- Node.js 18+
- MySQL 8.0+

### Backend Setup

```bash
cd backend
pip install -r requirements.txt
```

Create `.env` file:
```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=interviewbot
DB_USER=root
DB_PASSWORD=your-password

GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_REDIRECT_URI=http://localhost:8000/api/v1/auth/callback

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-gmail-app-password
EMAIL_FROM=InterviewBot AI <your-email@gmail.com>

FRONTEND_URL=http://localhost:5173
```

Create MySQL database:
```sql
CREATE DATABASE interviewbot CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Run backend:
```bash
uvicorn app.main:app --reload
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### Running the App

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:8000 |
| API Docs | http://localhost:8000/docs |

## 📁 Project Structure

```
InterviewBot AI/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── routers/
│   │   └── services/
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── pages/
    │   ├── components/
    │   ├── services/
    │   └── types/
    └── package.json
```

## 📧 Excel Upload Format

| Column | Required |
|--------|----------|
| name | ✅ Yes |
| email | ✅ Yes |
| phone | ❌ Optional |
| position | ❌ Optional |

## 👤 Author

**Pallavi Yewale**  
GitHub: [@yewale123](https://github.com/yewale123)
