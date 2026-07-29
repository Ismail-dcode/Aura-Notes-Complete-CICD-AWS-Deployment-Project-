# Aura Notes - Complete CI/CD & AWS Deployment Project

## 📌 Phase 1: Application Setup & Dockerization

Phase 1 focuses on building the core Node.js web application, establishing MySQL database connectivity, containerizing the app with Docker, and pushing the initial codebase to GitHub.

---

### 1. Application Architecture & Setup
- **Backend Framework**: Built an Express.js server (`src/app.js`) handling RESTful route handling and static file serving.
- **Frontend UI**: Responsive user interface located in `public/` (`index.html`, `styles.css`, `script.js`) for creating, viewing, and managing notes.
- **Database Integration**: Configured MySQL connection pooling (`src/database.js`) using `mysql2/promise` with automatic database (`my_app_db`) and table (`notes`) initialization on startup.
- **Environment Configuration**: Integrated `dotenv` to securely manage database credentials and server settings via `.env`.

---

### 2. Containerization (Docker)
- **Dockerfile**: Created a container build specification based on `node:14`:
  - Sets working directory to `/app`.
  - Installs npm packages and copies source code.
  - Exposes port `3000` and defines startup command `node src/app.js`.
- **Docker Context Optimization**: Added `.dockerignore` to exclude `node_modules`, `.env`, and `.git` from the build context, reducing image transfer size and preventing build errors.

---

### 3. Local Testing & Verification
- **Build Image**:
  ```powershell
  docker build -t notes-app:v1 .
  ```
- **Run Container**:
  ```powershell
  docker run -p 4000:4000 --env-file .env notes-app:v1
  ```
- **Verification**: Verified application startup at `http://localhost:4000` and verified automatic table creation in MySQL.

---

### 4. Version Control & GitHub Integration
- Created `.gitignore` to keep credentials and dependencies out of Git.
- Linked remote repository: `https://github.com/Ismail-dcode/Aura-Notes-Complete-CICD-AWS-Deployment-Project-.git`.
- Committed and pushed initial Phase 1 codebase to the `main` branch.