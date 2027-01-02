# CareerPulse 🚀
### AI-Powered Job Tracking & Career Management Platform

CareerPulse is a career management platform that helps students, fresh graduates, and job seekers discover opportunities, manage job applications, and track their career progress in one place.

It aims to simplify the job-search journey through centralized job discovery, application tracking, and AI-powered career assistance.

## ✨ Features

- **User Authentication:** Secure registration and login with JWT authentication.
- **Career Profile:** Manage education, skills, experience, and career preferences.
- **Job Discovery:** Explore, search, and filter job opportunities.
- **Application Tracking:** Add, update, delete, and monitor job applications.
- **AI Skill Matching:** Identify skill gaps and receive personalized suggestions (planned).
- **AI Resume Analysis:** Get resume improvement recommendations (planned).
- **Analytics Dashboard:** Monitor application progress and recruitment statistics.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend |
| Tailwind CSS / CSS | Styling |
| Node.js | Backend Runtime |
| Express.js | REST API |
| MongoDB | Database |
| Mongoose | Database Management |
| JWT & bcrypt | Authentication & Security |
| Docker & Docker Compose | Containerization |
| Nginx | Reverse Proxy |
| GitHub Actions | CI/CD |

## 🏗️ Architecture

```mermaid
flowchart TD
    A[User] --> B[Nginx]
    B --> C[React Frontend]
    B --> D[Express Backend]
    D --> E[(MongoDB)]
    E --> F[Persistent Volume]
    D -.-> G[AI Services - Future]
```

## 📁 Project Structure

```text
CareerPulse/
├── app/
│   ├── backend/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── Dockerfile
│   │   ├── package.json
│   │   └── .env.example
│   ├── frontend/
│   │   ├── nginx/
│   │   │   └── default.conf
│   │   ├── src/
│   │   ├── Dockerfile
│   │   └── package.json
│   └── Dockerfile
├── nginx/
│   └── nginx.conf
├── .github/
│   └── workflows/
├── docs/
├── scripts/
├── tests/
├── docker-compose.yml
├── .env.example
└── README.md
```

## ⚙️ Getting Started

### Prerequisites

- Node.js and npm
- Git
- Docker Desktop
- Docker Compose

### 1. Clone the Repository

```bash
git clone <repository-url>
cd CareerPulse
```

### 2. Configure Environment Variables

Create `app/backend/.env` from `app/backend/.env.example` and set `JWT_SECRET` to a
long, random value. Docker Compose loads this file into the backend container
and configures the MongoDB container address automatically. Do not commit
`app/backend/.env`.

When running the backend outside Docker, set `MONGO_URI` in `app/backend/.env` to
the address of your local MongoDB instance.

### 3. Start with Docker

```bash
docker compose up --build -d
```

### 4. Access the Application

| Service | URL |
|---|---|
| Frontend | http://localhost/ |
| Backend Health | http://localhost/api/health |

### 5. Check Container Status

```bash
docker compose ps
```

View logs:

```bash
docker compose logs -f
```

## 🔍 Health Monitoring

CareerPulse includes service health checks to verify application availability and database connectivity.

**Health Endpoint:**

```http
GET /api/health
```

Successful response:

```json
{
  "status": "healthy",
  "database": "connected",
  "service": "careerpulse-backend"
}
```

## 💼 Job Listings API

The backend seeds a small set of sample listings into MongoDB on startup without
overwriting existing listings. Job discovery endpoints are public:

```http
GET /api/jobs?search=engineer&location=Bengaluru&jobType=Full-time
GET /api/jobs?company=Northstar&title=Frontend&page=1&limit=10
GET /api/jobs/:id
```

`search` matches title or company; `company`, `title`, `location`, and `jobType`
can be combined as filters. List responses include pagination metadata and a
`jobs` array. Each listing includes its title, company, location, description,
job type, and eligibility requirements.

## 🔄 CI/CD

GitHub Actions is used to automate:

- Dependency installation.
- Linting and available tests.
- Frontend and backend builds.
- Docker Compose validation.
- Complete application startup.
- Frontend and backend health verification.

## 🔐 Security

- Password hashing with bcrypt.
- JWT-based authentication.
- Protected API endpoints.
- Environment-based secret management.
- Database access through the internal Docker network.

## 🚀 Future Enhancements

- AI-powered resume analysis.
- Intelligent skill-gap detection.
- Personalized job recommendations.
- Interview preparation assistance.
- Real-time application notifications.
- External job platform integration.

## 👥 Team

**Team 07**

- Sonali
- Charitha
- Sravani

**Mentor:** Anubhav

---

<p align="center">
  <b>CareerPulse – Discover Opportunities. Track Progress. Build Your Career.</b>
</p>
