# Apex Task Portal

## MySQL integration with automatic in-memory fallback

The backend tries to connect to MySQL using the values from the backend .env file.
If the connection fails, it automatically switches to an in-memory fallback mode so the app can still run for demo and development purposes.

### How it works
- If MySQL is reachable, the app uses MySQL for users and tasks.
- If MySQL is unavailable, the backend uses an in-memory store with demo data.
- The app will still work, but data will reset when the server restarts.

### MySQL setup
1. Create a MySQL database named apex_task_portal.
2. Import [backend/schema.sql](../backend/schema.sql).
3. Copy [backend/.env.example](../backend/.env.example) to [backend/.env](../backend/.env) and update the credentials.

## Run the project in VS Code

1. Open the project folder in VS Code.
2. Open the integrated terminal.
3. Start the backend:
   ```bash
   cd backend
   npm install
   npm start
   ```
4. In a second terminal, start the frontend:
   ```bash
   cd frontend
   npm install
   npm run dev -- --host 0.0.0.0
   ```
5. Open the frontend URL shown by Vite, usually:
   ```text
   http://localhost:5173/
   ```

## Notes
- The backend runs on port 5000.
- The frontend is configured to proxy API requests to the backend automatically.
- If the database is not available, the app falls back to an in-memory demo mode.
