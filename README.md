# AI Quiz Generator & Smart Study Assistant

**Course:** CSE 4104 — Software Development III
**Section:** 7E
**Team:** CSE4104-7E-T03
**University:** Northern University of Business and Technology, Khulna
**GitHub:** https://github.com/naimrahmansedit-hue?tab=repositories

## Project Description

AI Quiz Generator & Smart Study Assistant is an AI-powered web application
that helps students revise their own study material.

A student uploads a PDF file or study notes. The system reads the
material and automatically generates a short summary and a set of
multiple-choice questions (MCQs) from it. The student answers the
questions, gets a score immediately, and can track learning progress
and weak areas over time.

The problem it solves: students study from many PDFs, slides, and
handouts, but they have no easy way to test themselves on that exact
material. Making summaries and practice questions by hand takes a
long time, so most students only re-read their notes. This system
turns passive re-reading into active, measurable practice.

## Team Information

| No. | Name | Student ID | Role |
|-----|------|------------|------|
| 01 | Naimur Rahman Chayon | 11230321368 | Team Leader |
| 02 | Ajijur Rahman Shamim | 11230321366 | Member |
| 03 | Farjana Sultana | 11230321362 | Member |
| 04 | GM Riyad Rahman | 11230321578 | Member |

## Proposed Features

- **Authentication system** — Student registration and login
- **PDF and note upload** — Upload PDF files or paste study notes
- **AI summary generation** — Short, readable summary of the uploaded material
- **AI MCQ generation** — Multiple-choice questions generated from the same material
- **Quiz answering and scoring** — Answer online and see the score immediately
- **Result review** — Review past quizzes and see which questions were wrong
- **Progress dashboard** — Total quizzes, average score, and progress over time
- **Weak-area report** — Topics with low scores are highlighted for revision
- **Quiz history** — All summaries and quizzes are saved for later

## Technology Stack

| Component | Technology |
|-----------|------------|
| Frontend | React.js |
| Backend | Node.js + Express.js |
| Database | MongoDB (MongoDB Atlas) |
| AI Integration | Google Gemini API |
| PDF Processing | PDF.js (frontend) / pdf-parse (backend) |
| Deployment | Vercel (frontend) / Render (backend) |
| Development Tools | VS Code, GitHub |

## Project Structure (Initial)

```
ai-quiz-generator/
├── frontend/          # React.js app
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── App.js
│   └── package.json
├── backend/           # Node.js + Express.js API
│   ├── src/
│   │   ├── routes/
│   │   ├── models/
│   │   └── server.js
│   └── package.json
├── docs/              # Proposal and planning documents
└── README.md
```

## How to Run (Development)

> Setup instructions will be added as the project is developed.

1. Clone the repository:
   ```bash
   git clone <repository-url>
   ```
2. Install frontend and backend dependencies:
   ```bash
   cd frontend && npm install
   cd ../backend && npm install
   ```
3. Add your Google Gemini API key in the backend `.env` file:
   ```
   GEMINI_API_KEY=your-api-key-here
   MONGODB_URI=your-mongodb-connection-string
   ```
4. Start the backend and frontend servers.

## Initial Project Planning

| Phase | Weeks | Work |
|-------|-------|------|
| Planning & Design | Week 1–2 | Proposal, requirements, UI and database design |
| Setup & Auth | Week 3–4 | GitHub repo, React + Node.js setup, login system |
| Upload & Summary | Week 5–6 | PDF upload, text extraction, Gemini summary |
| Quiz Generation | Week 7–8 | Gemini MCQ generation, quiz answering, scoring |
| Dashboard & Progress | Week 9–10 | Progress dashboard, weak-area report, history |
| Testing & Final | Week 11–12 | Testing, bug fixing, documentation, final demo |

## Expected Outcome

- A working web application that turns study notes and PDFs into
  summaries and MCQ quizzes.
- Faster, less manual revision for students, with immediate quiz scores.
- A clear record of learning progress that helps students find and
  improve their weak areas.
## Software Requirements & Design Documentation

The following documents describe the planned requirements and design of the AI Quiz Generator & Smart Study Assistant.

- [Software Requirements Specification (SRS)](docs/CSE4104-7E-T03_SRS.pdf)
- [Use Case Diagram](docs/CSE4104-7E-T03_UseCaseDiagram.pdf)
- [ER Diagram](docs/CSE4104-7E-T03_ERDiagram.pdf)
- [System Architecture Diagram](docs/CSE4104-7E-T03_ArchitectureDiagram.pdf)

**Project Status:** Planning and Requirements Specification

**Course:** CSE 4104 - Software Development III

**Team:** CSE4104-7E-T03



---

## Week 05: UI/UX Design and Development Planning

### Project Name
Studywise AI - AI Quiz Generator & Smart Study Assistant

### UI/UX Design

The application includes 13 major user interface screens:

1. Landing / Home Page
2. Login Page
3. Registration Page
4. Student Dashboard
5. User Profile
6. Study Materials and PDF Upload
7. AI Study Summary
8. AI Quiz Generator
9. Quiz Participation
10. Quiz Results and Answer Review
11. Quiz History
12. Performance Analytics
13. Revision Recommendations

### Figma Prototype

[View Interactive UI/UX Prototype](https://www.figma.com/make/ZXsjAnAZ5jG3XhxbrVzLJg/AI-Study-Assistant)

### Design Resources

- [UI/UX Screenshots and User Flow](./design/)
- [Development Planning Documents](./docs/)

### Final Technology Stack

| Category | Technology |
|---|---|
| Frontend | React.js |
| Styling | Tailwind CSS |
| Backend | Node.js and Express.js |
| Database | MongoDB |
| AI Service | Google Gemini API |
| PDF Processing | PDF.js |
| Authentication | JWT and bcrypt |
| API Testing | Postman |
| UI/UX Design | Figma Make |
| Diagram Design | Draw.io |
| Version Control | Git and GitHub |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |
| Database Hosting | MongoDB Atlas |

### Team Task Distribution

| Member | Student ID | Responsibility |
|---|---|---|
| Naimur Rahman Chayon | 11230321368 | Team Leader and Backend Development |
| Ajijur Rahman Shamim | 11230321366 | UI/UX and Frontend Development |
| Farjana Sultana | 11230321362 | Testing, Documentation and Deployment |
| GM Riyad Rahman | 11230321578 | AI Integration and Database Development |

### Development Roadmap

| Week | Development Phase | Responsible Members |
|---|---|---|
| Week 05 | UI/UX Design and Planning | All Members |
| Week 06 | Backend and Database Development | Chayon and Riyad |
| Week 07 | Frontend Development | Shamim |
| Week 08 | AI Integration and PDF Processing | Riyad and Chayon |
| Week 09 | Feature Completion and System Integration | Chayon, Shamim and Riyad |
| Week 10 | Testing and Debugging | Farjana and All Members |
| Week 11 | Deployment and Final Documentation | All Members |

### Repository Structure

    ai-quiz-generator/
    ├── frontend/
    ├── backend/
    ├── database/
    ├── docs/
    ├── design/
    ├── tests/
    ├── .gitignore
    └── README.md

### Development Environment Setup Plan

Prerequisites:

- Node.js LTS
- npm
- Git
- Visual Studio Code
- MongoDB Atlas account
- Google Gemini API key

Clone the repository:

    git clone https://github.com/naimrahmansedit-hue/ai-quiz-generator.git
    cd ai-quiz-generator

Planned frontend setup after initialization:

    cd frontend
    npm install
    npm run dev

Planned backend setup after initialization:

    cd backend
    npm install
    npm start

Planned backend environment variables:

    PORT=5000
    MONGODB_URI=your_mongodb_connection_string
    GEMINI_API_KEY=your_gemini_api_key
    JWT_SECRET=your_secure_secret

Never commit actual API keys, passwords or environment files.

The installation and startup commands will become
available after the respective modules are initialized
and their package scripts are configured.

### Current Project Status

- [x] Project Proposal
- [x] Software Requirements Specification
- [x] System Design and Architecture
- [x] Desktop UI/UX Prototype
- [x] User Flow Diagram
- [x] Development Roadmap
- [x] Team Task Distribution
- [x] Technology Setup Planning
- [ ] Mobile Responsiveness Verification
- [ ] Backend Development
- [ ] Frontend Development
- [ ] Database Implementation
- [ ] AI Integration
- [ ] Software Testing
- [ ] Final Deployment

The current Figma application is an interactive
UI/UX prototype. Authentication and AI features
are simulated for demonstration purposes.

Full software implementation will begin in Week 06.

---
