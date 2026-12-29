# Product Requirements Document (PRD)

# CareerPulse – AI-Powered Job Tracking and Hiring Intelligence Platform

## 1. Document Information

| Field | Details |
|---|---|
| Project Name | CareerPulse |
| Project Type | AI-Powered Career Management Platform |
| Team Name | Team 07 |
| Sprint | Sprint 1 – MVP Development |
| Development Duration | 21 December 2026 – 3 January 2027 |
| Technology Stack | MERN Stack, LLM-based AI, Docker, Docker Compose, Nginx, CI/CD |
| Authors | Sonali, Charitha, Sravani |
| Mentor | Anubhav |
| Version | 1.1 |
| Status | In Review |
| Date | 21 December 2026 |

## 2. Overview and Background

Job seekers, especially students and recent graduates, struggle to find suitable job opportunities, track applications, and understand recruitment requirements because information is scattered across multiple platforms.

Managing multiple applications, identifying skill gaps, and preparing for interviews manually makes the job-search process time-consuming and challenging.

Currently, users depend on job portals, company websites, spreadsheets, and separate resume-building tools to manage their job search.

CareerPulse addresses these challenges by providing a centralized platform that combines job discovery, application tracking, AI resume analysis, skill matching, and interview preparation.

Its key innovation is using AI to provide personalized career insights and simplify the entire job-search and application management process in one place.

## 3. Target Users

### 3.1 Students

**Who they are:** College students looking for internships, placements, and entry-level opportunities.

**Current approach:** Search job portals, college placement groups, and company websites.

**Challenges:** Difficulty finding eligible opportunities, understanding skill requirements, and tracking applications.

### 3.2 Recent Graduates

**Who they are:** Graduates actively searching for their first full-time employment.

**Current approach:** Apply to multiple companies and maintain application details manually.

**Challenges:** Managing multiple applications, improving resumes, and preparing for interviews.

### 3.3 Early-Career Professionals

**Who they are:** Professionals with limited work experience looking for better career opportunities.

**Current approach:** Search for relevant job openings and compare their skills with job descriptions.

**Challenges:** Identifying suitable opportunities, understanding hiring requirements, and recognizing skill gaps.

## 4. Goals and Success Measures

| ID | Goal | Success Measure | Target |
|---|---|---|---|
| G1 | Simplify job application management. | Users can create and update applications. | 90% of test users successfully track an application without assistance. |
| G2 | Improve job discovery. | Users can search and filter job opportunities. | At least 90% of predefined job-search test cases return correct results. |
| G3 | Provide a reliable application. | Core workflows complete successfully. | At least 95% successful completion across functional test cases. |
| G4 | Validate user requirements. | Collect feedback from target users. | At least 10 placement aspirants contacted and 5 feedback responses collected by 3 January. |

## 5. Features and Requirements

To ensure realistic delivery within the 14-day sprint, the team will prioritize essential functionality and defer advanced AI features.

| ID | Feature | Description | Priority |
|---|---|---|---|
| F1 | User Authentication | Allow users to register, log in, and securely access their accounts. | Must |
| F2 | User Profile Management | Allow users to maintain personal details, education, skills, and career preferences. | Must |
| F3 | Job Tracking | Allow users to add, view, update, and delete job applications and monitor their statuses. | Must |
| F4 | Job Discovery | Display job opportunities with search and basic filtering options. | Must |
| F5 | AI Skill Matching | Compare candidate skills with job requirements and identify skill gaps. | Should |
| F6 | AI Resume Analysis | Analyze uploaded resumes and provide AI-powered improvement suggestions. | Could |
| F7 | Analytics Dashboard | Display application statistics and recruitment progress. | Should |
| F8 | Interview Preparation | Generate job-specific interview questions and preparation guidance. | Could |
| F9 | Hiring Insights | Display company information and job eligibility requirements. | Could |
| F10 | Real-Time Notifications | Notify users about application updates and relevant opportunities. | Could |
| F11 | External Job Platform Integration | Fetch opportunities from external job platforms. | Could |

**Priority definitions:**

- **Must:** Essential features committed for the two-week MVP.
- **Should:** Important features to implement after completing Must features, subject to available time.
- **Could:** Optional enhancements planned for future development.

**MVP commitment:** The team commits to completing F1–F4 within this sprint. F5 will be attempted as a limited prototype after core functionality and integration testing are complete. F6 and other advanced features are not mandatory sprint deliverables.

## 6. User Stories and Acceptance Criteria

This section defines the user stories and testable acceptance criteria for all Must-have features.

### F1 – User Authentication

**User Story:**

As a job seeker, I want to register and log in securely so that I can access my personal career dashboard.

**Acceptance Criteria:**

- Users can register using valid name, email, and password details.
- The system rejects registration with an already registered email address.
- Registered users can log in using valid credentials.
- Invalid credentials display an appropriate error message, and protected pages remain inaccessible.

### F2 – User Profile Management

**User Story:**

As a job seeker, I want to manage my career profile so that I can maintain my qualifications and career preferences.

**Acceptance Criteria:**

- Users can enter and update education, skills, and experience.
- Users can save preferred job roles and locations.
- Updated profile information is stored in MongoDB.
- Users can retrieve their saved profile after logging in again.

### F3 – Job Tracking

**User Story:**

As a job seeker, I want to track my job applications so that I can monitor my recruitment progress in one place.

**Acceptance Criteria:**

- Users can add applications with company name, job role, application date, and status.
- Users can view their saved applications.
- Users can update application details and recruitment status.
- Users can delete applications and see the updated application list.

**Supported application statuses:**

- Applied
- Under Review
- Shortlisted
- Interview Scheduled
- Selected
- Rejected

### F4 – Job Discovery

**User Story:**

As a job seeker, I want to discover relevant job opportunities so that I can find suitable positions without manually searching multiple websites.

**Acceptance Criteria:**

- Users can view available job listings.
- Users can search jobs using job title or company name.
- Users can filter opportunities based on location and job type.
- Each listing displays its title, company, location, description, and eligibility requirements.

### F5 – AI Skill Matching (Should)

**User Story:**

As a job seeker, I want to compare my skills with job requirements so that I can identify missing skills and improve my employability.

**Acceptance Criteria:**

- Users can select a job and initiate skill matching.
- The AI service compares profile skills against job requirements.
- The system displays matched and missing skills.
- The system provides improvement suggestions.

### F6 – AI Resume Analysis (Could)

**User Story:**

As a job seeker, I want AI to analyze my resume so that I can identify weaknesses and improve its quality.

**Acceptance Criteria:**

- Users can upload a supported PDF resume.
- The system extracts readable resume content.
- The AI service generates improvement suggestions.
- Users can view the generated feedback.

**Note:** F5 and F6 are not mandatory acceptance requirements for this sprint.

## 7. Non-Functional Requirements

**Performance:** The frontend should load within 3 seconds under normal testing conditions, and 95% of standard backend API requests should respond within 2 seconds in the agreed test environment.

**Reliability:** The backend health endpoint must return HTTP 200 within 5 seconds of successful service startup. MongoDB must pass its health check before the backend is considered ready. The application should complete at least 95% of functional test cases successfully.

**Security:** Passwords must be hashed using bcrypt, protected API endpoints must require valid authentication, and unauthorized requests must return HTTP 401 or 403 as appropriate. All authentication and protected-route tests must pass.

**Accessibility:** Users must be able to complete registration, login, job discovery, and application tracking using only a keyboard. Inputs must have labels, visible focus indicators, and readable error messages.

**Data and Cost Limits:** Resume uploads, if enabled, must be limited to PDF files of maximum 5 MB. MongoDB data must persist through a named Docker volume. AI usage must remain within the selected provider's development or free-tier limits.

## 8. Scope

### 8.1 In Scope

The following functionalities will be developed during the MVP sprint:

- User registration and authentication.
- User profile creation and management.
- Job application creation, editing, viewing, and deletion.
- Job discovery with basic search and filtering.
- MongoDB database integration.
- Responsive React frontend.
- REST API development using Node.js and Express.js.
- Docker-based application containerization.
- Nginx reverse proxy and frontend routing.
- Docker Compose service orchestration.
- Basic health checks and application logging.
- GitHub Actions CI/CD validation.

### 8.2 Out of Scope (Non-Goals)

| Feature | Reason for Exclusion |
|---|---|
| Automatic job applications | Requires complex third-party integrations and user authorization. |
| Advanced AI resume analysis | Deferred to avoid compromising core MVP delivery. |
| Advanced AI skill matching | Limited prototype only; full implementation is deferred. |
| Direct LinkedIn integration | External API availability and access restrictions. |
| Real-time notifications | Not essential for the initial MVP. |
| Advanced hiring trend prediction | Requires a larger and reliable historical dataset. |
| Payment and subscription system | The MVP focuses on core career management functionality. |
| Automated interview scheduling | Requires external calendar integrations. |

## 9. User Flow and Design

### 9.1 Main User Journey

1. **Registration:** The user creates a CareerPulse account.
2. **Login:** The user logs in using valid credentials.
3. **Profile Setup:** The user adds education, experience, skills, and career preferences.
4. **Dashboard:** The user accesses the main dashboard.
5. **Job Discovery:** The user searches and explores available opportunities.
6. **Job Selection:** The user views job details and eligibility requirements.
7. **Application Tracking:** The user adds the job application and updates its recruitment status.
8. **Progress Monitoring:** The user views their application progress.

### 9.2 User Flow Diagram

```mermaid
flowchart TD
    A([Start]) --> B[Register / Login]
    B --> C[Create Career Profile]
    C --> D[CareerPulse Dashboard]

    D --> E[Discover Jobs]
    D --> F[Manage Applications]

    E --> G[Search and Filter Jobs]
    G --> H[View Job Details]
    H --> I[Apply Through External Link]
    I --> F

    F --> J[Add or Update Application]
    J --> K[Track Recruitment Status]
    K --> L[View Application Progress]
    L --> M([End])
```

### 9.3 Main Screens

**1. Login and Registration Screen**

- User registration form.
- Login form.
- Password validation and error messages.

**2. Dashboard Screen**

- Total applications.
- Applications by status.
- Recently added applications.
- Career progress overview.

**3. Job Discovery Screen**

- Job search bar.
- Job listing cards.
- Location and job-type filters.
- Job details and eligibility information.

**4. Application Tracking Screen**

- Application list.
- Company and job details.
- Recruitment status.
- Add, edit, and delete options.

**5. User Profile Screen**

- Personal details.
- Education and experience.
- Skills and career preferences.

## 10. Tech Stack and Architecture

### 10.1 Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React.js | Build interactive user interfaces. |
| Styling | CSS / Tailwind CSS | Responsive UI and styling. |
| Web Server | Nginx | Serve frontend files and route API requests. |
| Backend | Node.js | Server-side JavaScript runtime. |
| API Framework | Express.js | Develop RESTful APIs. |
| Database | MongoDB | Store user profiles, jobs, and applications. |
| Authentication | JWT and bcrypt | Secure user authentication. |
| AI Integration | LLM-based AI services | Future skill matching and resume analysis. |
| Containerization | Docker | Package application services. |
| Orchestration | Docker Compose | Manage application containers. |
| CI/CD | GitHub Actions | Automate builds and testing. |
| Version Control | Git and GitHub | Source code management and collaboration. |

### 10.2 System Architecture

CareerPulse follows a containerized MERN architecture with three primary Docker Compose services: frontend, backend, and MongoDB.

```mermaid
flowchart TD
    U[User Browser] --> N[Nginx Frontend Container]

    N -->|Static React Files| U
    N -->|/api requests| B[Express Backend Container]

    B -->|MongoDB Driver| M[(MongoDB Container)]

    M --> V[(Persistent Docker Volume)]

    B -->|Future AI Integration| AI[External LLM Service]

    subgraph Docker Compose Network
        N
        B
        M
    end

    GH[GitHub Repository] --> CI[GitHub Actions]
    CI --> BUILD[Build and Test]
    BUILD --> VALIDATE[Docker Validation]
```

### 10.3 Application Communication

**Frontend to Backend:**

- React builds the user interface.
- Nginx serves the compiled React application.
- API requests beginning with `/api/` are forwarded to the backend service.
- The frontend uses relative API paths so that browser requests remain on the same origin.

**Backend to MongoDB:**

- Express handles API requests.
- The backend connects to MongoDB using the internal Docker service name `mongodb`.
- MongoDB stores user profiles, job listings, and application records.
- The database is not exposed publicly in production configuration.

**AI Integration:**

- AI functionality is planned through a separate backend integration module.
- AI credentials will be stored in environment variables.
- AI requests will be processed by the backend rather than exposing credentials in the frontend.

### 10.4 CI/CD Workflow

CareerPulse will use GitHub Actions to automate application building, testing, containerization, and complete-stack validation. The CI pipeline will verify that the frontend, backend, and MongoDB services work together before marking a build successful.

**CI workflow sequence:**

1. Checkout Repository
2. Set Up Node.js and Docker Buildx
3. Install Frontend Dependencies
4. Install Backend Dependencies
5. Run Linting and Available Unit Tests
6. Build React Frontend
7. Build Backend Docker Image
8. Validate Docker Compose Configuration
9. Start Complete Application Stack
10. Wait for All Services to Become Healthy
11. Test Frontend Through Nginx
12. Test Backend API Through Nginx
13. Verify MongoDB-Dependent Backend Health
14. Report CI Success or Failure
15. Stop and Clean Up CI Containers

**Complete-stack validation:**

The CI pipeline will execute the following command to build and start all application services:

```bash
docker compose up -d --build --wait --wait-timeout 120
```

After startup, GitHub Actions will perform the following checks:

| Test ID | Validation | Expected Result |
|---|---|---|
| CI-01 | Docker Compose configuration validation. | Configuration is valid. |
| CI-02 | Frontend container readiness. | Frontend service is healthy. |
| CI-03 | Backend readiness. | Backend service is healthy and connected to MongoDB. |
| CI-04 | MongoDB readiness. | Database health check succeeds. |
| CI-05 | Frontend request through Nginx. | `http://localhost/` returns HTTP 200. |
| CI-06 | Backend health request through Nginx. | `http://localhost/api/health` returns HTTP 200. |
| CI-07 | Application logs inspection. | No critical startup or connection errors. |

**Example GitHub Actions validation commands:**

Validate Compose configuration:

```bash
docker compose config --quiet
```

Build and start all services:

```bash
docker compose up -d --build --wait --wait-timeout 120
```

Verify frontend through Nginx:

```bash
curl --fail --retry 10 \
  --retry-connrefused \
  --retry-delay 3 \
  http://localhost/
```

Verify backend and MongoDB readiness through Nginx:

```bash
curl --fail --retry 10 \
  --retry-connrefused \
  --retry-delay 3 \
  http://localhost/api/health
```

Display service status:

```bash
docker compose ps
```

Display application logs if required:

```bash
docker compose logs --no-color
```

Clean up CI containers and volumes:

```bash
docker compose down -v
```

**CI success criteria:**

- All three Docker Compose services start successfully.
- All configured health checks pass.
- The frontend is accessible through Nginx.
- The backend health endpoint confirms MongoDB connectivity.
- All configured automated tests pass.
- Any failed service or HTTP validation causes the CI workflow to fail.

The CI environment uses temporary containers and volumes, so cleanup with `docker compose down -v` will not affect production or developer database data.

The pipeline will report a successful build only after the complete application stack passes validation.

## 11. Real-World Exposure Plan

CareerPulse will be introduced to actual placement aspirants through college placement groups and direct student outreach.

### 11.1 Outreach Schedule

| Date | Activity | Outreach Method | Target Audience | Expected Outcome |
|---|---|---|---|---|
| 21–22 December | Identify potential testers and prepare an introduction message. | College placement groups and personal contacts. | Placement aspirants. | Prepare a list of 10 potential users. |
| 23–25 December | Share the CareerPulse concept and collect initial requirements. | WhatsApp messages and college student groups. | 10 students searching for internships or placements. | Understand current job-search difficulties. |
| 26–27 December | Share the MVP testing invitation and demonstration details. | Direct messages and group communication. | Interested placement aspirants. | Confirm demonstration participants. |
| 28 December | Conduct an MVP demonstration. | Live demonstration or online screen-sharing session. | Placement aspirants and interested students. | Demonstrate authentication, job discovery, and application tracking. |
| 29–31 December | Collect usability feedback and identify issues. | Google Forms and direct discussions. | Demonstration participants. | Collect at least 5 feedback responses. |
| 1–3 January | Review feedback and prepare the final demonstration. | Follow-up communication and mentor review. | Students and project mentor. | Document feedback and improvement suggestions. |

### 11.2 Demonstration Activities

During the demonstration, participants will be asked to:

- Register and log in to CareerPulse.
- Complete their career profiles.
- Search and filter job opportunities.
- Add a job application.
- Update an application status.
- Review the application tracking interface.

### 11.3 Success Measures

- Contact at least 10 placement aspirants.
- Conduct the MVP demonstration by 28 December 2026.
- Collect at least 5 user feedback responses by 3 January 2027.
- Document at least 3 usability improvements or suggestions.

## 12. Milestones and Weekly Plan

The sprint covers exactly 14 calendar days, from 21 December 2026 to 3 January 2027.

### Week 3 – 21 December to 27 December 2026

| Date | Task | Feature ID | Deliverable |
|---|---|---|---|
| 21 Dec | Finalize requirements, architecture, repository, and development environment. | All | Approved development plan and repository structure. |
| 22 Dec | Implement registration, login, and authentication APIs. | F1 | Authentication backend. |
| 23 Dec | Build registration and login interfaces and integrate authentication APIs. | F1 | Working authentication flow. |
| 24 Dec | Implement profile models, APIs, and frontend forms. | F2 | User profile management. |
| 25 Dec | Implement job application models and CRUD APIs. | F3 | Application management backend. |
| 26 Dec | Develop application tracking interface and status updates. | F3 | Working application tracking. |
| 27 Dec | Implement job listings, search, filters, and initial integration testing. | F4 | Basic job discovery functionality. |

**Week 3 milestone:** Functional authentication, profile management, application tracking, and basic job discovery.

### Week 4 – 28 December 2026 to 3 January 2027

| Date | Task | Feature ID | Deliverable |
|---|---|---|---|
| 28 Dec | Conduct MVP demonstration and collect initial user feedback. | F1–F4 | Demonstrated MVP and initial feedback. |
| 29 Dec | Integrate frontend, backend, and MongoDB; fix integration issues. | F1–F4 | Integrated application. |
| 30 Dec | Configure Dockerfiles, Docker Compose, Nginx routing, and database persistence. | DevOps | Containerized application. |
| 31 Dec | Configure health checks, logging, and CI validation. | DevOps | Validated application infrastructure. |
| 1 Jan | Test API security, application workflows, and keyboard accessibility. | F1–F4 | Functional and non-functional test results. |
| 2 Jan | Attempt limited AI skill-matching prototype if all Must features pass; perform final Docker and rollback validation. | F5 (Should) | Optional AI prototype and deployment validation. |
| 3 Jan | Final user feedback review, bug fixes, documentation, and project demonstration. | F1–F4 | Final MVP, README, and demonstration. |

**Week 4 milestone:** Integrated and containerized CareerPulse MVP with validated application workflows, CI checks, user feedback, and final demonstration.

**Sprint delivery commitment:** F1–F4 must be completed and tested by 3 January 2027. F5 is optional and must not delay core delivery.

## 13. Risks, Assumptions and Open Questions

### 13.1 Risks and Mitigation

| ID | Risk | Impact | Mitigation |
|---|---|---|---|
| R1 | LLM API downtime or rate limits. | Optional AI features may become unavailable. | Implement error handling and defer AI functionality if necessary. |
| R2 | Incorrect AI-generated results. | Users may receive misleading suggestions. | Validate AI responses and require users to review recommendations. |
| R3 | Resume upload and parsing failures. | Future resume analysis may not work correctly. | Validate supported files and handle errors gracefully. |
| R4 | Database connection or persistence issues. | User information may become unavailable. | Use Docker named volumes and test database recovery. |
| R5 | Limited sprint duration. | Core features may remain incomplete. | Prioritize F1–F4 and defer optional AI features. |

### 13.2 Assumptions

- MongoDB will be available through a local or cloud development environment.
- Initial job listings will be manually entered or provided through sample data.
- Users will provide accurate profile and application information.
- Docker and Docker Compose will be available in the development environment.
- Team members will have access to the required development tools and GitHub repository.

### 13.3 Open Questions

- Which LLM provider will be selected for future AI integration?
- Will job listings eventually be obtained through external APIs?
- Which cloud platform will be selected for production deployment?
- Will multiple resume versions and analysis history be supported?
- What additional privacy and data-retention requirements will be required before public release?

## 14. Change Log

| Version | Date | Changes | Reason |
|---|---|---|---|
| v1.0 | 21 December 2026 | Initial PRD covering project overview, target users, goals, features, requirements, architecture, exposure plan, milestones, and risks. | Establish initial MVP requirements. |
| v1.1 | 21 December 2026 | Reduced MVP commitment to F1–F4, revised feature priorities, added measurable non-functional requirements, actual exposure dates, detailed daily milestones, and DevOps implementation details. | Address mentor review feedback and improve implementation feasibility. |

## 15. DevOps Implementation and Deployment Strategy

### 15.1 DevOps Architecture

CareerPulse will use Docker Compose to manage three primary application services:

- **Frontend Service:** React production build served using Nginx.
- **Backend Service:** Node.js and Express.js REST API.
- **MongoDB Service:** Database for storing user, job, and application information.

All services will communicate through a dedicated Docker Compose network.

### 15.2 Docker Compose Services

| Service | Container Responsibility | Internal Port | Purpose |
|---|---|---|---|
| frontend | Nginx + React production build | 80 | Serve frontend and forward API requests. |
| backend | Node.js + Express.js | 5000 | Process application API requests. |
| mongodb | MongoDB | 27017 | Store application data persistently. |

### 15.3 Service Communication

**Frontend → Backend**

- Users access CareerPulse through the frontend.
- Nginx serves the React application.
- Requests beginning with `/api/` are forwarded to `http://backend:5000`.
- Nginx uses the internal Docker service name rather than localhost.

**Backend → MongoDB**

- The backend connects using `mongodb://mongodb:27017/careerpulse`.
- MongoDB is accessible internally through the Docker network.
- Application data is stored in a persistent named volume.

**Important:** Inside a Docker container, localhost refers to that container itself. Therefore, the backend must use the MongoDB service name `mongodb`, not `localhost`, to connect to the database.

### 15.4 Nginx Routing Configuration

Nginx will serve the React production build and route API requests to the backend.

**Example Nginx configuration:**

```nginx
server {
    listen 80;

    root /usr/share/nginx/html;
    index index.html;

    location /api/ {
        proxy_pass http://backend:5000/api/;

        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

**Routing behaviour:**

| Request | Destination |
|---|---|
| `/` | React frontend |
| `/login` | React frontend |
| `/dashboard` | React frontend |
| `/api/auth/login` | Express backend |
| `/api/jobs` | Express backend |
| `/api/applications` | Express backend |
| `/api/health` | Express backend health endpoint |

### 15.5 Health Checks and Database Readiness

Health checks ensure that all CareerPulse services are running correctly and that the backend is capable of communicating with MongoDB.

Unlike a basic HTTP health endpoint, the backend readiness endpoint will verify the actual MongoDB connection before returning a successful response.

#### 15.5.1 Service Health Checks

| Service | Health Check | Expected Result |
|---|---|---|
| Frontend | HTTP request to Nginx root endpoint. | HTTP 200 |
| Backend | HTTP request to `/api/health`. | HTTP 200 only when MongoDB is connected and responsive. |
| MongoDB | Execute MongoDB ping command using mongosh. | Successful database response. |

#### 15.5.2 Backend Health Endpoint Implementation

The Express backend will use Mongoose connection status and a MongoDB ping operation to verify database readiness.

**Implementation:**

```javascript
const mongoose = require("mongoose");

app.get("/api/health", async (req, res) => {
    try {
        // Check whether Mongoose is connected
        if (
            mongoose.connection.readyState !== 1 ||
            !mongoose.connection.db
        ) {
            return res.status(503).json({
                status: "unhealthy",
                database: "disconnected",
                message: "MongoDB is not ready"
            });
        }

        // Verify actual MongoDB connectivity
        await mongoose.connection.db.admin().ping({
            maxTimeMS: 2000
        });

        // Return success only when MongoDB responds
        return res.status(200).json({
            status: "healthy",
            database: "connected",
            service: "careerpulse-backend"
        });

    } catch (error) {
        // Database connection or ping failure
        return res.status(503).json({
            status: "unhealthy",
            database: "unavailable",
            message: "Database readiness check failed"
        });
    }
});
```

**Expected responses:**

When MongoDB is connected and responding:

HTTP Status: 200 OK

```json
{
    "status": "healthy",
    "database": "connected",
    "service": "careerpulse-backend"
}
```

When MongoDB is disconnected or unavailable:

HTTP Status: 503 Service Unavailable

```json
{
    "status": "unhealthy",
    "database": "unavailable",
    "message": "Database readiness check failed"
}
```

#### 15.5.3 Docker Compose Readiness Configuration

Docker Compose will use health checks to ensure that the database is ready before the backend starts accepting application traffic.

**Example MongoDB health check:**

```yaml
mongodb:
  image: mongo:8
  healthcheck:
    test:
      - CMD
      - mongosh
      - --quiet
      - --eval
      - "db.adminCommand('ping').ok"
    interval: 10s
    timeout: 5s
    retries: 5
    start_period: 20s
```

The backend service will depend on MongoDB readiness:

```yaml
backend:
  depends_on:
    mongodb:
      condition: service_healthy
```

The backend will also have its own health check:

```yaml
healthcheck:
  test:
    - CMD
    - node
    - -e
    - "require('http').get('http://127.0.0.1:5000/api/health', r => process.exit(r.statusCode === 200 ? 0 : 1)).on('error', () => process.exit(1))"
  interval: 15s
  timeout: 5s
  retries: 3
  start_period: 20s
```

The frontend Nginx container will have an HTTP health check against its root endpoint.

#### 15.5.4 Health Check Verification and Failure Testing

The team will test both successful and unsuccessful database connectivity scenarios.

| Test ID | Test Scenario | Expected Result |
|---|---|---|
| HC-01 | Start MongoDB and backend normally. | Backend returns HTTP 200. |
| HC-02 | Stop MongoDB while backend is running. | Backend health endpoint returns HTTP 503. |
| HC-03 | Restart MongoDB and restore connectivity. | Backend health endpoint returns HTTP 200 after reconnection. |
| HC-04 | Access the frontend through Nginx. | HTTP 200 response. |
| HC-05 | Access the API through Nginx while MongoDB is unavailable. | HTTP 503 response. |
| HC-06 | Restart all Docker Compose services. | All health checks eventually pass. |

**MongoDB failure testing commands:**

Stop MongoDB:

```bash
docker compose stop mongodb
```

Check backend health through Nginx:

```bash
curl -i http://localhost/api/health
```

**Expected result:**

```text
HTTP/1.1 503 Service Unavailable
```

**Recovery testing:**

Restart MongoDB:

```bash
docker compose start mongodb
```

Wait for database readiness:

```bash
docker compose ps
```

Verify backend health again:

```bash
curl -i http://localhost/api/health
```

**Expected result after successful database reconnection:**

```text
HTTP/1.1 200 OK
```

**Health check success criteria:**

- The backend must never report healthy when MongoDB is unavailable.
- MongoDB must respond successfully to a ping operation.
- Database failures must return HTTP 503.
- Successful database reconnection must restore HTTP 200 readiness.
- Docker Compose and CI/CD must use the backend readiness endpoint to validate application availability.

### 15.6 Database Persistence

MongoDB data must remain available even when containers are stopped or recreated.

A named Docker volume will be configured:

```yaml
volumes:
  mongodb_data:
```

The MongoDB service will mount this volume at:

```yaml
volumes:
  - mongodb_data:/data/db
```

**Expected behaviour:**

- Stopping the containers must not delete database records.
- Recreating the MongoDB container must preserve existing records.
- Database records must remain accessible after restarting Docker Compose.

`docker compose down -v` must not be used during normal deployment because it removes named volumes.

### 15.7 Logging and Monitoring

The application will use structured logging to support debugging and troubleshooting.

**Frontend and Nginx:**

- Capture access and error logs.
- Identify failed frontend and API requests.

**Backend:**

- Record API requests, errors, and application startup events.
- Log database connection status.
- Avoid recording passwords, JWT tokens, or other sensitive information.

**MongoDB:**

- Capture database startup and connection errors.
- Use Docker container logs for basic monitoring.

**Docker logging configuration:**

Use the `json-file` logging driver with log rotation:

- Maximum log file size: 10 MB.
- Maximum retained files: 3.
- Avoid unlimited log growth.

### 15.8 Exact Application Startup Command

The application must support a one-command startup from the project root directory.

**Startup command:**

```bash
docker compose up --build -d
```

This command:

- Builds the frontend and backend Docker images.
- Creates the required Docker network.
- Creates the MongoDB named volume if it does not exist.
- Starts the MongoDB service.
- Starts the backend after the database health check succeeds.
- Starts the frontend Nginx service.

**Verify application startup:**

```bash
docker compose ps
```

All three services should show a running state, with health checks passing where configured.

**Check backend health:**

```bash
curl http://localhost/api/health
```

**Expected response:**

```json
{
    "status": "healthy",
    "service": "careerpulse-backend"
}
```

**Check frontend:**

Open the following address in a browser:

```text
http://localhost
```

The CareerPulse landing page should load successfully.

**Check logs:**

```bash
docker compose logs -f
```

**Check individual services:**

```bash
docker compose logs frontend
docker compose logs backend
docker compose logs mongodb
```

### 15.9 Rollback Procedure

If a new deployment introduces errors, the team will restore the previous working version.

**Rollback steps:**

1. Identify the last successful Git commit or previously working Docker image tag.
2. Stop the current application services if necessary.
3. Restore the previous frontend and backend image versions or rebuild from the previous Git commit.
4. Restart the services using Docker Compose.
5. Verify application health and core functionality.
6. Confirm that existing MongoDB data is still available.

**Example rollback commands when using a previous Git commit:**

```bash
git checkout <previous-working-commit>

docker compose up --build -d
```

**Verify rollback:**

```bash
docker compose ps

curl http://localhost/api/health
```

The application should return HTTP 200 and the previous working functionality should be available.

**Database recovery:**

- Keep the MongoDB named volume during rollback.
- Take a database backup before any database migration that could affect existing records.
- Restore a backup only if database corruption or an incompatible migration requires it.
- Do not delete the database volume as part of normal application rollback.

### 15.10 DevOps Validation Checklist

| ID | Validation Activity | Expected Result |
|---|---|---|
| D1 | Build frontend and backend Docker images. | Both images build successfully. |
| D2 | Start all services using Docker Compose. | All three services start successfully. |
| D3 | Verify Nginx routing. | Frontend and API requests reach their correct destinations. |
| D4 | Verify backend health endpoint. | HTTP 200 response. |
| D5 | Verify MongoDB health. | Database ping succeeds. |
| D6 | Restart containers and check database records. | Existing records remain available. |
| D7 | Inspect application logs. | Service errors and startup events are visible. |
| D8 | Execute GitHub Actions workflow. | Build and configured tests pass. |
| D9 | Test previous-version rollback. | Previous application version starts successfully without losing database data. |

**Final DevOps Success Criteria:**

CareerPulse must be buildable and startable using one Docker Compose command, with the frontend accessible through Nginx, the backend communicating with MongoDB through the internal Docker network, database records persisting across container restarts, and health checks confirming successful startup.

---

**End of Document**

**Project:** CareerPulse – AI-Powered Job Tracking and Hiring Intelligence Platform

**Version:** v1.1

**Status:** In Review

**Sprint Duration:** 21 December 2026 – 3 January 2027