# SmartCare+ – New Machine Setup Guide

This guide walks through everything required to clone, configure, and run SmartCare+ on a fresh PC.

---

## 1. Prerequisites

| Requirement | Notes |
|-------------|-------|
| **Java 17+** | Confirm with `java -version` |
| **Maven 3.6+** | Confirm with `mvn -version` |
| **Node.js 16+ & npm** | Confirm with `node -v` and `npm -v` |
| **SQL Server 2019+** | Enable mixed (SQL + Windows) auth |
| **Git** | For cloning |
| **Gmail App Password** | Provided value: `qrsy nzpe wnpw phze` |

> Install SQL Server Management Studio (SSMS) so you can run scripts and verify data.

---

## 2. Clone the Repository

```bash
git clone https://github.com/mr-sam2004/SmartCare-.git
cd SmartCare-
```

The repo already contains both backend and frontend projects.

---

## 3. Prepare the Database

1. Launch SSMS and connect to `localhost\SQLEXPRESS` (or your instance).
2. Run the schema script: `database/schema.sql`.
   - This creates database `SmartCareDB`, tables, sample admin user, and the SQL login `smartcare_app`/`SmartCare#2026`.
3. (Optional) Run `database/verify_reflection.sql` to confirm tables were created.

---

## 4. Start the Backend (PowerShell)

The helper script configures SQL Server + email credentials and runs Spring Boot.

```powershell
cd backend
.un-sqlserver.ps1
```

You will be prompted for two secrets:

1. **SQL password** – press Enter to accept the default `SmartCare#2026` or type your own.
2. **Gmail App Password** – paste the provided value `qrsy nzpe wnpw phze` (spaces are OK).

The script sets environment variables and launches `mvn spring-boot:run`. Keep this terminal open; backend runs on `http://localhost:8080`.

> Manual option: export `SPRING_PROFILES_ACTIVE=sqlserver` and set `DB_URL/DB_USERNAME/DB_PASSWORD/MAIL_PASSWORD`, then run `mvn spring-boot:run`.

---

## 5. Start the Frontend

Open a new terminal:

```bash
cd SmartCare-/frontend
npm install
npm start
```

React dev server runs on `http://localhost:3000`. API requests proxy to the backend at `8080`.

---

## 6. First Login & Test

- **Admin login:** `admin@smartcare.com / Admin@123`
- **Landing page chatbot:** immediately available at the bottom-left floating button.
- Register a Patient + Doctor, approve the doctor via Admin portal, test uploads, reminders, and emergency alerts.

Use SSMS to verify data appears in tables (Users, Patients, Doctors, Reports, Medications, EmergencyLogs, etc.).

---

## 7. Troubleshooting Tips

| Issue | Fix |
|-------|-----|
| Backend can’t connect to DB | Make sure SQL Server is running, firewall allows connections, and `SmartCareDB` exists. |
| OTP emails fail | Confirm you entered the Gmail App Password when running `run-sqlserver.ps1`. |
| Frontend CORS/API errors | Ensure backend is running on `8080` or adjust `frontend/src/utils/api.js`. |
| Port conflicts | Change ports in `application.properties` or via env vars. |

---

## 8. Production Notes

- Change all default passwords (SQL + Gmail) before deploying.
- Set `JWT_SECRET`, `AES_SECRET`, and `MAIL_PASSWORD` via environment variables.
- Configure HTTPS, logging, and cloud file storage for uploads in production.

You’re ready! Reach out if you need deployment automation or CI/CD scripts.
