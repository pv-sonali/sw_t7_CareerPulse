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
├── frontend/
│   ├── src/
│   ├── Dockerfile
│   └── package.json
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── services/
│   ├── Dockerfile
│   └── package.json
├── nginx/
│   └── default.conf
├── .github/
│   └── workflows/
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

Create `backend/.env` from `backend/.env.example` and set `JWT_SECRET` to a
long, random value. Docker Compose loads this file into the backend container
and configures the MongoDB container address automatically. Do not commit
`backend/.env`.

When running the backend outside Docker, set `MONGO_URI` in `backend/.env` to
the address of your local MongoDB instance.

### 3. Start with Docker

```bash
docker compose up --build -d
```

MongoDB stores its data in the named `mongodb_data` volume, which survives
`docker compose down`. To intentionally remove the database and its stored
data, use `docker compose down -v`.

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
