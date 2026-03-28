# SmartCare+ – AI-Driven Digital Healthcare Management System

A comprehensive full-stack healthcare management system built with React, Java Spring Boot, and SQL Server.

## 🌟 Overview

SmartCare+ is a modern, secure, and intelligent digital healthcare management platform that connects patients, doctors, and administrators. The system provides comprehensive features for healthcare management including patient profiles, medical reports, medication reminders, appointment scheduling, AI-powered assistance, and emergency alert systems.

## 🛠 Tech Stack

- **Frontend**: React 18, React Router, Axios, CSS3
- **Backend**: Java 17, Spring Boot 3.1.5, Spring Security, Spring Data JPA
- **Database**: SQL Server 2019+
- **Authentication**: JWT (JSON Web Tokens)
- **Additional Services**: 
  - Email Service (Spring Mail)
  - File Upload & Storage
  - Scheduled Tasks (Medication Reminders)
  - Real-time Notifications

## 📁 Project Structure

```
vaisu_fp/
├── backend/                    # Java Spring Boot application
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/smartcare/
│   │   │   │   ├── model/      # Entity classes
│   │   │   │   ├── repository/ # Data access layer
│   │   │   │   ├── service/    # Business logic
│   │   │   │   ├── controller/ # REST APIs
│   │   │   │   ├── security/   # Security configuration
│   │   │   │   └── config/     # Configuration classes
│   │   │   └── resources/
│   │   │       └── application.properties
│   │   └── pom.xml
├── frontend/                   # React application
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Auth/           # Login & Register
│   │   │   ├── Patient/        # Patient modules
│   │   │   ├── Doctor/         # Doctor modules
│   │   │   ├── Admin/          # Admin modules
│   │   │   └── LandingPage.js
│   │   ├── context/
│   │   │   └── AuthContext.js  # Authentication context
│   │   └── App.js
│   └── package.json
├── database/
│   └── schema.sql              # Database schema
├── README.md
└── SETUP.md                    # Detailed setup guide
```

## 🚀 Quick Start

### Prerequisites
- Java 17+
- Maven 3.6+
- Node.js 16+
- SQL Server 2019+
- Git

### Step 1: Database Setup
1. Install SQL Server and SQL Server Management Studio
2. Open SSMS and connect to your SQL Server instance
3. Execute `database/schema.sql` to create the database and tables

### Step 2: Backend Setup
```bash
cd backend
mvn clean install
# Update application.properties with your database credentials
mvn spring-boot:run
```
Backend runs on `http://localhost:8080`

### Step 3: Frontend Setup
```bash
cd frontend
npm install
npm start   
```
Frontend runs on `http://localhost:3000`

## ✨ Key Features

### 👤 Patient Domain
- **Dashboard**: Overview of appointments, medications, reports
- **Profile Management**: Personal information and emergency contacts
- **Medical Reports**: Upload, view, and download reports (PDF, JPG, PNG)
- **Medication Management**: View medications, mark as taken/missed
- **Appointment Booking**: Search doctors and book appointments
- **Doctor Search**: Find doctors by specialization/department
- **Emergency Assistance**: Request emergency help with real-time alerts

### 👨‍⚕️ Doctor Domain
- **Dashboard**: Patient count, appointments, emergency alerts
- **Profile Management**: Update professional information
- **Patient Management**: View patient profiles, reports, medication history
- **Prescription Management**: Prescribe medications with dosage and schedule
- **AI Assistant**: Chatbot for patient queries with customizable knowledge base
- **Public AI Concierge**: Landing page chatbot that surfaces doctor-curated answers for visitors
- **Emergency Alerts**: Real-time notifications for patient emergencies

### 🛠 Admin Domain
- **Dashboard**: System-wide statistics and monitoring
- **User Management**: Approve doctors, activate/deactivate users, delete accounts
- **System Monitoring**: View all patients, doctors, reports, medications
- **AI Logs**: Monitor chatbot conversations and knowledge base
- **Emergency Logs**: Track all emergency requests and responses

## 🔐 Security Features

- JWT-based authentication
- Role-based access control (RBAC)
- Password encryption (BCrypt)
- AES encryption for sensitive fields (phone, address, medical history)
- Secure file uploads
- CORS configuration
- SQL injection prevention (JPA)
- Password reset workflow with email OTP verification

## 🧭 Deployment Architecture

```
Browser (React UI)
    |
    | HTTPS / REST + SSE
    v
Backend Server (Spring Boot API)
    |
    | JDBC
    v
Database Server (SQL Server)
```

## 📧 Email Reminders

The system automatically sends email reminders for medications:
- Scheduled reminders based on medication timing
- Email logs stored in database
- Configurable email service (Gmail, SMTP)

## 🎨 UI/UX Features

- **Medical Theme**: White base with blue and green accents
- **Responsive Design**: Works on desktop and mobile devices
- **Modern Interface**: Clean, professional hospital-style design
- **Sidebar Navigation**: Easy module switching
- **Real-time Updates**: Dynamic content loading

## 📝 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### Patient APIs
- `GET /api/patient/profile` - Get patient profile
- `PUT /api/patient/profile` - Update profile
- `GET /api/patient/reports` - Get reports
- `POST /api/patient/reports/upload` - Upload report
- `GET /api/patient/medications` - Get medications
- `POST /api/patient/medications/{id}/taken` - Mark as taken
- `GET /api/patient/appointments` - Get appointments
- `POST /api/patient/emergency` - Create emergency request

### Doctor APIs
- `GET /api/doctor/profile` - Get doctor profile
- `GET /api/doctor/patients` - Get all patients
- `POST /api/doctor/medications` - Prescribe medication
- `GET /api/doctor/emergency-alerts` - Get emergency alerts
- `POST /api/doctor/chatbot/chat` - Chat with AI assistant

### Admin APIs
- `GET /api/admin/users` - Get all users
- `PUT /api/admin/users/{id}/approve` - Approve user
- `GET /api/admin/dashboard/stats` - Get dashboard statistics

## 🔧 Configuration

### Backend Configuration (`application.properties`)
- Database connection settings
- JWT secret and expiration
- File upload directory
- Email service configuration
- CORS allowed origins
- AES secret key: set `AES_SECRET` in environment for field encryption
- Mail sending: defaults to `umavaishfyproject@gmail.com`. `backend/run-sqlserver.ps1` prompts for the Gmail App Password (use the owner-provided value) before starting the backend, or set `MAIL_PASSWORD` yourself.

### Runtime Profiles
- `sqlserver` (default): uses SQL Server via `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`
- `h2` (optional): local file-based H2 for quick development (`SPRING_PROFILES_ACTIVE=h2`)

### Frontend Configuration
- API base URL: `http://localhost:8080`
- Configured in `AuthContext.js` and component files

## 📚 Documentation

- **SETUP.md**: Detailed setup instructions
- **Database Schema**: See `database/schema.sql`
- **API Documentation**: See controller classes in `backend/src/main/java/com/smartcare/controller/`

## 🐛 Troubleshooting

See `SETUP.md` for common issues and solutions.

## 🔄 Future Enhancements

- Real-time chat between patients and doctors
- Video consultation integration
- Mobile app (React Native)
- Advanced analytics and reporting
- Integration with medical devices
- Multi-language support

## 📄 License

This project is created for educational and demonstration purposes.

## 👥 Support

For setup assistance or issues, refer to `SETUP.md` or contact the development team.

