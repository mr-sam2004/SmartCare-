# Quick Start Guide - SmartCare+

## 🚀 Quick Setup (5 Minutes)

### Step 1: Database Setup (2 minutes)

1. **Open SQL Server Management Studio (SSMS)**
2. **Connect to your SQL Server instance**
3. **Run the schema script:**
   - Open `database/schema.sql`
   - Execute the entire script
   - Verify database `SmartCareDB` is created

### Step 2: Backend Configuration (1 minute)

1. **Set SQL Server environment variables (recommended) or use the helper script:**
   ```powershell
   # Option A: use the helper script (prompts for DB+mail passwords)
   cd backend
   .\run-sqlserver.ps1   # enter the SQL password + Gmail app password when asked

   # Option B: export environment variables manually
   $env:SPRING_PROFILES_ACTIVE="sqlserver"
   $env:DB_URL="jdbc:sqlserver://localhost;instanceName=SQLEXPRESS;databaseName=SmartCareDB;encrypt=true;trustServerCertificate=true"
   $env:DB_USERNAME="smartcare_app"
   $env:DB_PASSWORD="SmartCare#2026"
   $env:MAIL_PASSWORD="<Gmail app password>"
   ```

2. **Create uploads folder:**
   ```bash
   cd backend
   mkdir uploads
   ```

### Step 3: Start Backend (1 minute)

```bash
cd backend
mvn clean install
mvn spring-boot:run
```

Optional local dev profile (H2):
```bash
set SPRING_PROFILES_ACTIVE=h2
```

✅ Backend running on: `http://localhost:8080`

### Step 4: Start Frontend (1 minute)

```bash
cd frontend
npm install
npm start
```

✅ Frontend running on: `http://localhost:3000`

## 🎯 Test the Application

### Default Admin Login:
- **Email:** admin@smartcare.com
- **Password:** Admin@123

**Note:** The default admin password hash in schema.sql needs to be updated. For testing, register a new admin account or update the password hash.

### Test Flow:
1. **Visit:** http://localhost:3000
2. **Register** a new Patient account
3. **Login** with your credentials
4. **Explore** the Patient Dashboard
5. **Register** a Doctor account (needs admin approval)
6. **Login as Admin** to approve the doctor

## 🔧 Troubleshooting

### Backend won't start?
- Check SQL Server is running
- Verify database credentials in `application.properties`
- Ensure port 8080 is not in use

### Frontend won't start?
- Run `npm install` again
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
- Check if port 3000 is available

### Database connection error?
- Verify SQL Server is running
- Check authentication mode (SQL Server Authentication)
- Ensure `encrypt=true;trustServerCertificate=true` in connection string
- If you see `Login failed for user 'sa'`, update `DB_PASSWORD` to the actual SQL Server password before starting backend

### CORS errors?
- Ensure backend is running on port 8080
- Check `application.properties` has correct CORS origin

## 📝 Important Notes

1. **Email Service:** Configure Gmail App Password for medication reminders
2. **File Uploads:** Files are stored in `backend/uploads/` directory
3. **JWT Token:** Stored in browser localStorage
4. **Database:** All data persists in SQL Server

## 🎨 Features to Test

- ✅ User Registration & Login
- ✅ Patient Profile Management
- ✅ Medical Report Upload/Download
- ✅ Medication Management
- ✅ Appointment Booking
- ✅ Doctor Search
- ✅ Emergency Requests
- ✅ Admin User Management

## 🆘 Need Help?

Check `SETUP.md` for detailed instructions or review the `README.md` for full documentation.

