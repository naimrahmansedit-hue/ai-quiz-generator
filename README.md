# Studywise AI · AI Quiz Generator & Smart Study Assistant

CSE4104 Software Development III · Section 7E · Team T03  
Northern University of Business and Technology, Khulna

[GitHub repository](https://github.com/naimrahmansedit-hue/ai-quiz-generator) · [Week 05 prototype](https://www.figma.com/make/ZXsjAnAZ5jG3XhxbrVzLJg/AI-Study-Assistant) · [Setup](docs/SETUP.md) · [Browser test](tests/README.md)

## Week 07

Students can register, log in, edit their display name, save notes or text PDFs, view extracts, create and take multiple-choice quizzes and review graded answers. The dashboard, history, analytics and revision screens use the logged-in student's API records. The public home chart is an explicitly labelled illustration.

![Student workspace](screenshots/CSE4104-7E-T03_04_Dashboard.png)

## Quick start

Use a recent Node.js LTS release with npm. In the extracted Week 07 ZIP on Windows, run **CSE4104-7E-T03_Demo.cmd** from the project root. The launcher installs missing dependencies, builds the frontend if needed and starts a local demo with temporary storage. Open http://127.0.0.1:5077 and register a disposable account. Use only test data. Stopping the server clears all demo records.

For persistent records, use [the MongoDB setup](docs/SETUP.md). The standard server uses MongoDB and requires its own private environment file. The test adapter never runs on the standard server.

## Architecture

- React, Vite, Tailwind CSS and React Icons render the thirteen student views. Hash routes allow refresh without server rewrites.
- The Fetch client sends JSON or multipart requests under /api. It attaches a tab-scoped bearer token to signed-in requests. A 401 or one-hour expiry clears the token and returns the student to login.
- Node.js, Express, Mongoose, bcryptjs and jsonwebtoken handle validation, authentication, ownership and grading. Multer and pdf-parse process text PDFs up to 5 MB.
- Week 07 adds POST /api/upload/notes, GET /api/upload/:id and GET /api/progress/:id. New attempts retain answer review. Older attempts still show scores.
- Gemini generation is pending. The summary is an extract of up to five opening sentences, capped at 1,500 characters. Recommendations come from missed topics. Scanned PDF OCR and password changes are outside this build.

## Project folders

| Folder | Contents |
| --- | --- |
| frontend | React entry point, shared UI, pages, styles, API client and build config |
| backend | Express server, models, routes, authentication middleware and test adapter |
| database | Database planning notes |
| design | Original Week 05 design images and user flow |
| docs | Requirements, design documents, setup and report |
| screenshots | Browser captures and the GitHub starting point |
| tests | Browser integration checks |

## Team and assigned areas

| Student | ID | Planned responsibility |
| --- | --- | --- |
| Naimur Rahman Chayon | 11230321368 | Team lead and backend |
| Ajijur Rahman Shamim | 11230321366 | UI/UX and frontend |
| Farjana Sultana | 11230321362 | Testing, documentation and deployment |
| GM Riyad Rahman | 11230321578 | AI integration and database |

See [the project specification](docs/CSE4104-7E-T03_SRS.pdf), [architecture](docs/CSE4104-7E-T03_ArchitectureDiagram.pdf), [data model](docs/CSE4104-7E-T03_ERDiagram.pdf), [use cases](docs/CSE4104-7E-T03_UseCaseDiagram.pdf) and [UI design](docs/CSE4104-7E-T03_UIDesign.pdf).
