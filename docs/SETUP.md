# Run Studywise

Use Node.js 22.12 or newer and npm. Start from the repository root. Install from the committed lockfiles.

## Persistent development setup

1. Run `npm ci --prefix backend` and `npm ci --prefix frontend`.
2. Reuse your local backend/.env if it is already configured. Otherwise copy backend/.env.example to backend/.env and set MONGODB_URI for a development database, a separate random JWT_SECRET and PORT=5000. Keep credentials out of Git and client variables. The Week 07 features do not require a Gemini key.
3. Start the API with `npm start --prefix backend`. Confirm MongoDB connected and check http://127.0.0.1:5000/api/health.
4. In a second terminal run `npm run dev --prefix frontend` and open http://localhost:5173. Vite forwards /api to http://127.0.0.1:5000. Set API_TARGET before starting Vite if the server port changes.
5. Register a test account and log in. Upload a small text PDF, reopen the summary, create a quiz, submit it and review the result. Restart the backend and log back in to confirm persistence.
6. Build with `npm run build --prefix frontend`. Use `npm run preview --prefix frontend` to inspect the built assets against the API. For separate hosting, set VITE_API_URL to the HTTPS API URL including /api at build time and restrict the allowed origin on the server.

## Local demo without MongoDB

Run the Windows demo launcher or install both packages as above, build the frontend and run `node backend/test/local-api.cjs`. Visit http://127.0.0.1:5077. The app runs the Express routes with process-local storage and a random temporary signing key. No saved accounts are included. Press Ctrl+C to stop. Never use this adapter for hosting.

## Verification boundary

The local Chrome test passes browser requests directly to Express. Confirm the live Vite proxy, database persistence and hosted origin separately. Only submit the remote link once the Week 07 commits are visible on GitHub.
