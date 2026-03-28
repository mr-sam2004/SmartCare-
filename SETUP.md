# SmartCare+ Setup Guide

## Prerequisites

1. **Java 17** or higher
2. **Maven 3.6+**
3. **Node.js 16+** and npm
4. **SQL Server** (2019 or later)
5. **Git**

## Database Setup

1. Install SQL Server and SQL Server Management Studio (SSMS)

2. Open SSMS and connect to your SQL Server instance

3. Run the database schema script:
   ```sql
   -- Execute database/schema.sql in SSMS
   ```

4. Use the SQL Server profile (`backend/src/main/resources/application-sqlserver.properties`) or the helper script to configure the datasource:
   ```powershell
   cd backend
   .\run-sqlserver.ps1   # prompts for DB password + Gmail app password
   ```
   > The script sets `SPRING_PROFILES_ACTIVE=sqlserver` automatically and uses the `smartcare_app` login created by `database/schema.sql`.

## Backend Setup

1. Navigate to backend directory:
   ```bash
   cd backend
   ```

2. Build the project:
   ```bash
   mvn clean install
   ```

3. Email configuration:
   - Username defaults to `umavaishfyproject@gmail.com`.
   - Set the Gmail App Password via the helper script (`run-sqlserver.ps1`) or by exporting `MAIL_PASSWORD` before running the backend.
   - The project owner shared the App Password separately; enter it when prompted.

4. Create uploads directory:
   ```bash
   mkdir uploads
   ```

5. Run the backend:
   ```bash
   mvn spring-boot:run
   ```

   Backend will run on `http://localhost:8080`

6. Verify SQL reflection in SSMS (data should appear here when you use the app):
   ```sql
   USE SmartCareDB;
   SELECT COUNT(*) AS users_count FROM Users;
   SELECT COUNT(*) AS patients_count FROM Patients;
   SELECT COUNT(*) AS doctors_count FROM Doctors;
   SELECT TOP 20 * FROM Reports ORDER BY UploadedAt DESC;
   SELECT TOP 20 * FROM Medications ORDER BY CreatedAt DESC;
   SELECT TOP 20 * FROM Appointments ORDER BY CreatedAt DESC;
   SELECT TOP 20 * FROM EmergencyLogs ORDER BY CreatedAt DESC;
   ```

## Frontend Setup

1. Navigate to frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

   Frontend will run on `http://localhost:3000`

## Default Admin Credentials

After running the database schema, a default admin user is created:
- **Email:** admin@smartcare.com
- **Password:** Admin@123 (Note: This is a placeholder - update the password hash in schema.sql for production)

## Testing the Application

1. **Landing Page:** Visit `http://localhost:3000`
2. **Register:** Create a new patient or doctor account
3. **Login:** Use your credentials to access the respective dashboard
4. **Admin:** Use default admin credentials to access admin portal

## Features to Test

### Patient Features:
- Profile management
- Upload medical reports
- View medications and mark as taken/missed
- Book appointments
- Search doctors
- Emergency assistance

### Doctor Features:
- Profile management
- View patients
- Prescribe medications
- AI chatbot assistant
- Emergency alerts

### Admin Features:
- User management
- Approve doctor accounts
- System monitoring
- View all logs

## Troubleshooting

### Backend Issues:
- Ensure SQL Server is running
- Check database connection credentials
- Verify Java version (should be 17+)
- Check if port 8080 is available

### Frontend Issues:
- Clear browser cache
- Check if backend is running
- Verify API endpoints in browser console
- Ensure CORS is properly configured

### Database Issues:
- Verify SQL Server is running
- Check database name matches (SmartCareDB)
- Ensure SQL Server authentication is enabled
- Check firewall settings

## Production Deployment

Before deploying to production:

1. Change JWT secret key in `application.properties`
2. Update database credentials
3. Configure proper email service
4. Set up HTTPS
5. Configure proper file storage (cloud storage recommended)
6. Update CORS origins
7. Set up proper logging
8. Configure environment variables for sensitive data

## Support

For issues or questions, please refer to the README.md file or contact the development team.

