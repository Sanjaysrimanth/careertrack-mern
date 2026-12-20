# CareerTrack — MERN Job Application Tracker

CareerTrack is a full-stack job application tracker built with MongoDB, Express.js, React, and Node.js. It gives a job seeker one place to record applications, track progress, and keep notes about each opportunity.

> **Project status:** Starter implementation. The source code and setup instructions are provided, but you must run it locally, verify the workflows, record your real Code0 usage, and add genuine screenshots before submitting it as your assessment.

## Features

- Create, view, update, and delete job applications.
- Track four statuses: Applied, Interview, Offer, and Rejected.
- Search applications by company, job title, or location.
- Filter the application list by status.
- View dashboard totals and pipeline progress.
- Store company, role, location, work type, application date, job URL, and notes.
- Validate required fields and job URLs in the UI and API/database layer.
- Handle API errors, missing records, invalid IDs, malformed JSON, and database startup errors.
- Responsive dashboard for desktop and mobile screens.

## Technology

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Middleware | Helmet, CORS, Morgan, express-rate-limit |
| Icons | Lucide React |

## Architecture

```text
careertrack-mern/
├── client/                 # React + Vite frontend
│   └── src/
│       ├── lib/api.js      # Fetch wrapper and API methods
│       ├── App.jsx         # Dashboard, filters, form, and CRUD workflows
│       └── styles.css      # Responsive interface styles
├── server/                 # Express API
│   └── src/
│       ├── config/db.js    # MongoDB connection
│       ├── controllers/    # Request handlers
│       ├── middleware/    # 404 and centralized error handling
│       ├── models/         # Mongoose schemas
│       ├── routes/         # REST route definitions
│       └── server.js       # Database startup and HTTP listener
├── docs/
│   ├── CODE0_USAGE_LOG.md
│   └── MANUAL_TEST_PLAN.md
└── README.md
```

### Request flow

1. A user performs an action in the React interface.
2. `client/src/lib/api.js` sends an HTTP request to the Express API.
3. An Express route calls the relevant controller.
4. The controller reads or writes an `Application` document through Mongoose.
5. The API returns JSON; React updates the dashboard.

## Data model

Each application document contains:

| Field | Type | Rules |
|---|---|---|
| `company` | String | Required, 2–80 characters |
| `role` | String | Required, 2–100 characters |
| `location` | String | Optional, maximum 100 characters |
| `jobType` | String | Full-time, Internship, Part-time, or Contract |
| `status` | String | Applied, Interview, Offer, or Rejected |
| `appliedDate` | Date | Required; defaults to the current date |
| `jobUrl` | String | Optional HTTP/HTTPS URL |
| `notes` | String | Optional, maximum 2,000 characters |
| `createdAt`, `updatedAt` | Date | Added automatically by Mongoose |

## Prerequisites

- Node.js 20 or newer and npm.
- A MongoDB database: local MongoDB Community Server or a MongoDB Atlas cluster.
- VS Code with the Code0 extension installed for the assessment's AI-tool requirement.

## Installation and local setup

Open Terminal and move to the project folder:

```bash
cd careertrack-mern
```

Install the root, backend, and frontend dependencies:

```bash
npm run install:all
```

### 1. Configure MongoDB and the API

Create the backend environment file:

```bash
cp server/.env.example server/.env
```

Open `server/.env` and set `MONGODB_URI`.

For a local MongoDB server:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/careertrack
PORT=5000
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

For MongoDB Atlas, replace the local URI with your Atlas connection string. In Atlas, create a database user and allow your development IP address. Keep the connection string private; do not commit `.env` to GitHub.

### 2. Configure the frontend (optional for local development)

The frontend defaults to `http://localhost:5000/api`. For a different API URL, create `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Run the application

Make sure MongoDB is running, then from the project root:

```bash
npm run dev
```

Open the Vite URL printed in Terminal, normally:

- Frontend: http://localhost:5173
- API health check: http://localhost:5000/api/health

The API health route should return JSON similar to:

```json
{
  "status": "ok",
  "service": "CareerTrack API",
  "timestamp": "..."
}
```

To create a production frontend build:

```bash
npm run build
```

To start only the backend in production mode:

```bash
npm start
```

## API endpoints

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | API health check |
| GET | `/applications` | List applications; accepts `search` and `status` query parameters |
| POST | `/applications` | Create an application |
| PUT | `/applications/:id` | Update an application or its status |
| DELETE | `/applications/:id` | Delete an application |

Example create request:

```bash
curl -X POST http://localhost:5000/api/applications \
  -H 'Content-Type: application/json' \
  -d '{"company":"Example Labs","role":"Software Intern","location":"Remote","jobType":"Internship","status":"Applied","appliedDate":"2026-12-20"}'
```

## Testing and debugging

Use the manual checklist in [`docs/MANUAL_TEST_PLAN.md`](docs/MANUAL_TEST_PLAN.md). Run and record each scenario yourself. Include the actual result, date, and any defect you find. Do not mark a test as passed until you have executed it.

At minimum, verify:

- Create an application and confirm it appears in the list and MongoDB.
- Edit company details and verify the updated values persist after a refresh.
- Change status and confirm the dashboard totals update.
- Search and filter the application list.
- Delete an application and confirm it is removed.
- Submit invalid values and verify useful validation errors.
- Stop the API or database and verify the UI displays a useful connection error.

## Code0 development experience

The assessment asks for 3–5 examples of Code0 use. Record your real interactions in [`docs/CODE0_USAGE_LOG.md`](docs/CODE0_USAGE_LOG.md). For every example, include:

1. The task and relevant files.
2. What you asked Code0 to do and the suggestion it gave.
3. What you independently inspected, ran, or tested.
4. What you changed and the final outcome.

Do not copy generic examples into the submission as if they happened. Use Code0 during your own implementation and write down the actual prompts and checks.

## Screenshots / demonstration

Add your own screenshots after running the application. Suggested screenshots:

- Dashboard with several example applications.
- Add/Edit Application form.
- Search or status filter in use.
- API response or MongoDB document during verification.

Store images in a `screenshots/` folder and link them here. Use only test/demo data, not private personal information.

## Known limitations

- This assessment version has no user authentication or multi-user separation. Do not put sensitive personal information in it.
- It does not send job application emails or calendar reminders.
- It currently loads the full set of applications for the dashboard; pagination is not implemented.
- The job URL is stored and can be opened, but the application does not verify that the external posting still exists.
- Production deployment, production database configuration, and live demo hosting must be completed separately.

## Security and configuration notes

- Environment files are excluded by `.gitignore`.
- Do not commit MongoDB credentials, API keys, or real personal application notes.
- CORS is restricted to `CLIENT_URL`.
- Helmet, JSON body size limits, request rate limiting, and centralized error handling are configured.
- Before public production use, add authentication, authorization, pagination, stronger logging/monitoring, and deployment-specific security review.

## License

This project is provided for educational and assessment use. Add a license of your choice before reusing it beyond that scope.
