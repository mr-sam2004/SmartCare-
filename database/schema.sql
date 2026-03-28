-- SmartCare+ Database Schema
-- SQL Server Database Script

-- Create Database
IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'SmartCareDB')
BEGIN
    CREATE DATABASE SmartCareDB;
END
GO

USE SmartCareDB;
GO

-- Users Table (Base authentication table)
CREATE TABLE Users (
    UserID INT PRIMARY KEY IDENTITY(1,1),
    FullName NVARCHAR(100) NOT NULL,
    Email NVARCHAR(100) UNIQUE NOT NULL,
    Password NVARCHAR(255) NOT NULL,
    Role NVARCHAR(20) NOT NULL CHECK (Role IN ('Patient', 'Doctor', 'Admin')),
    Phone NVARCHAR(255),
    Age INT,
    DateOfBirth DATE,
    Gender NVARCHAR(10),
    ProfilePhotoPath NVARCHAR(500),
    IsActive BIT DEFAULT 1,
    IsApproved BIT DEFAULT 0,
    CreatedAt DATETIME DEFAULT GETDATE(),
    UpdatedAt DATETIME DEFAULT GETDATE()
);
GO

-- Doctors Table
CREATE TABLE Doctors (
    DoctorID INT PRIMARY KEY IDENTITY(1,1),
    UserID INT FOREIGN KEY REFERENCES Users(UserID) ON DELETE CASCADE,
    Department NVARCHAR(100),
    Qualification NVARCHAR(200),
    Experience INT,
    HospitalName NVARCHAR(200),
    Availability NVARCHAR(50),
    CreatedAt DATETIME DEFAULT GETDATE(),
    UpdatedAt DATETIME DEFAULT GETDATE()
);
GO

-- Patients Table
CREATE TABLE Patients (
    PatientID INT PRIMARY KEY IDENTITY(1,1),
    UserID INT FOREIGN KEY REFERENCES Users(UserID) ON DELETE CASCADE,
    BloodGroup NVARCHAR(10),
    Address NVARCHAR(500),
    PastDiseases NVARCHAR(2000),
    PreviousTreatments NVARCHAR(2000),
    ChronicConditions NVARCHAR(2000),
    Allergies NVARCHAR(2000),
    CreatedAt DATETIME DEFAULT GETDATE(),
    UpdatedAt DATETIME DEFAULT GETDATE()
);
GO

-- Emergency Contacts Table
CREATE TABLE EmergencyContacts (
    ContactID INT PRIMARY KEY IDENTITY(1,1),
    PatientID INT FOREIGN KEY REFERENCES Patients(PatientID) ON DELETE CASCADE,
    ContactName NVARCHAR(100) NOT NULL,
    Relationship NVARCHAR(50),
    Phone NVARCHAR(255) NOT NULL,
    CreatedAt DATETIME DEFAULT GETDATE()
);
GO

-- Adjust column sizes for encrypted phone numbers (if tables already exist)
IF EXISTS (SELECT 1 FROM sys.columns WHERE Name = N'Phone' AND Object_ID = Object_ID(N'Users'))
BEGIN
    ALTER TABLE Users ALTER COLUMN Phone NVARCHAR(255);
END
GO

IF EXISTS (SELECT 1 FROM sys.columns WHERE Name = N'Phone' AND Object_ID = Object_ID(N'EmergencyContacts'))
BEGIN
    ALTER TABLE EmergencyContacts ALTER COLUMN Phone NVARCHAR(255) NOT NULL;
END
GO

-- Reports Table
CREATE TABLE Reports (
    ReportID INT PRIMARY KEY IDENTITY(1,1),
    PatientID INT FOREIGN KEY REFERENCES Patients(PatientID) ON DELETE CASCADE,
    ReportName NVARCHAR(200) NOT NULL,
    Category NVARCHAR(100),
    FilePath NVARCHAR(500) NOT NULL,
    FileType NVARCHAR(50),
    UploadedAt DATETIME DEFAULT GETDATE(),
    UploadedBy INT FOREIGN KEY REFERENCES Users(UserID)
);
GO

-- Medications Table
CREATE TABLE Medications (
    MedicationID INT PRIMARY KEY IDENTITY(1,1),
    PatientID INT FOREIGN KEY REFERENCES Patients(PatientID) ON DELETE CASCADE,
    DoctorID INT FOREIGN KEY REFERENCES Doctors(DoctorID),
    MedicineName NVARCHAR(200) NOT NULL,
    Dosage NVARCHAR(100),
    Type NVARCHAR(50) CHECK (Type IN ('Tablet', 'Injection', 'Syrup', 'Other')),
    Frequency NVARCHAR(50),
    ScheduledTime TIME,
    Status NVARCHAR(20) DEFAULT 'Pending' CHECK (Status IN ('Pending', 'Taken', 'Missed')),
    IsMissedAlertSent BIT DEFAULT 0,
    TakenAt DATETIME,
    CreatedAt DATETIME DEFAULT GETDATE(),
    UpdatedAt DATETIME DEFAULT GETDATE()
);
GO

-- Appointments Table
CREATE TABLE Appointments (
    AppointmentID INT PRIMARY KEY IDENTITY(1,1),
    PatientID INT FOREIGN KEY REFERENCES Patients(PatientID) ON DELETE CASCADE,
    DoctorID INT FOREIGN KEY REFERENCES Doctors(DoctorID),
    AppointmentDate DATETIME NOT NULL,
    Status NVARCHAR(20) DEFAULT 'Pending' CHECK (Status IN ('Pending', 'Approved', 'Rejected', 'Completed', 'Cancelled')),
    Reason NVARCHAR(500),
    RequiredDocuments NVARCHAR(500),
    Notes NVARCHAR(1000),
    CreatedAt DATETIME DEFAULT GETDATE(),
    UpdatedAt DATETIME DEFAULT GETDATE()
);
GO

-- Emergency Logs Table
CREATE TABLE EmergencyLogs (
    EmergencyID INT PRIMARY KEY IDENTITY(1,1),
    PatientID INT FOREIGN KEY REFERENCES Patients(PatientID) ON DELETE CASCADE,
    EmergencyType NVARCHAR(50),
    Description NVARCHAR(500),
    AmbulanceRequested BIT DEFAULT 0,
    Status NVARCHAR(20) DEFAULT 'Active' CHECK (Status IN ('Active', 'Responded', 'Resolved')),
    RespondedBy INT FOREIGN KEY REFERENCES Doctors(DoctorID),
    RespondedAt DATETIME,
    CreatedAt DATETIME DEFAULT GETDATE()
);
GO

-- Chatbot Knowledge Table
CREATE TABLE ChatbotKnowledge (
    KnowledgeID INT PRIMARY KEY IDENTITY(1,1),
    Question NVARCHAR(500) NOT NULL,
    Answer NVARCHAR(2000) NOT NULL,
    Category NVARCHAR(100),
    Keywords NVARCHAR(1000),
    CreatedBy INT FOREIGN KEY REFERENCES Users(UserID),
    CreatedAt DATETIME DEFAULT GETDATE(),
    UpdatedAt DATETIME DEFAULT GETDATE()
);
GO

-- Chatbot Query Stats (for learning and repeated query monitoring)
CREATE TABLE ChatbotQueryStats (
    QueryStatID INT PRIMARY KEY IDENTITY(1,1),
    QueryText NVARCHAR(1000) NOT NULL UNIQUE,
    QueryCount INT DEFAULT 1,
    LastAskedAt DATETIME DEFAULT GETDATE()
);
GO

-- Chat History Table
CREATE TABLE ChatHistory (
    ChatID INT PRIMARY KEY IDENTITY(1,1),
    UserID INT FOREIGN KEY REFERENCES Users(UserID),
    Message NVARCHAR(2000) NOT NULL,
    Response NVARCHAR(2000),
    IsFromUser BIT DEFAULT 1,
    CreatedAt DATETIME DEFAULT GETDATE()
);
GO

-- Email Logs Table
CREATE TABLE EmailLogs (
    EmailLogID INT PRIMARY KEY IDENTITY(1,1),
    PatientID INT FOREIGN KEY REFERENCES Patients(PatientID),
    MedicationID INT FOREIGN KEY REFERENCES Medications(MedicationID),
    RecipientEmail NVARCHAR(100) NOT NULL,
    Subject NVARCHAR(200),
    Body NVARCHAR(2000),
    Status NVARCHAR(20) DEFAULT 'Sent' CHECK (Status IN ('Sent', 'Failed', 'Pending')),
    SentAt DATETIME DEFAULT GETDATE()
);
GO

-- Password Reset Tokens
CREATE TABLE PasswordResetTokens (
    ResetTokenID INT PRIMARY KEY IDENTITY(1,1),
    UserID INT FOREIGN KEY REFERENCES Users(UserID) ON DELETE CASCADE,
    OtpHash NVARCHAR(255) NOT NULL,
    ExpiresAt DATETIME NOT NULL,
    IsVerified BIT DEFAULT 0,
    CreatedAt DATETIME DEFAULT GETDATE()
);
GO

-- Prescriptions Table
CREATE TABLE Prescriptions (
    PrescriptionID INT PRIMARY KEY IDENTITY(1,1),
    PatientID INT FOREIGN KEY REFERENCES Patients(PatientID) ON DELETE CASCADE,
    DoctorID INT FOREIGN KEY REFERENCES Doctors(DoctorID),
    Diagnosis NVARCHAR(500),
    Notes NVARCHAR(1000),
    PrescribedAt DATETIME DEFAULT GETDATE(),
    UpdatedAt DATETIME DEFAULT GETDATE()
);
GO

-- Prescription Medications (Many-to-Many relationship)
CREATE TABLE PrescriptionMedications (
    PrescriptionMedID INT PRIMARY KEY IDENTITY(1,1),
    PrescriptionID INT FOREIGN KEY REFERENCES Prescriptions(PrescriptionID) ON DELETE CASCADE,
    MedicationID INT FOREIGN KEY REFERENCES Medications(MedicationID) ON DELETE NO ACTION
);
GO

-- Create Indexes for better performance
CREATE INDEX IX_Users_Email ON Users(Email);
CREATE INDEX IX_Users_Role ON Users(Role);
CREATE INDEX IX_Patients_UserID ON Patients(UserID);
CREATE INDEX IX_Doctors_UserID ON Doctors(UserID);
CREATE INDEX IX_Reports_PatientID ON Reports(PatientID);
CREATE INDEX IX_Medications_PatientID ON Medications(PatientID);
CREATE INDEX IX_Appointments_PatientID ON Appointments(PatientID);
CREATE INDEX IX_Appointments_DoctorID ON Appointments(DoctorID);
CREATE INDEX IX_EmergencyLogs_PatientID ON EmergencyLogs(PatientID);
CREATE INDEX IX_EmergencyLogs_Status ON EmergencyLogs(Status);
GO

-- Insert default admin user (Password: Admin@123 - should be hashed in application)
-- Note: In production, this should be created through registration and password should be properly hashed
INSERT INTO Users (FullName, Email, Password, Role, IsActive, IsApproved)
VALUES ('System Admin', 'admin@smartcare.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Admin', 1, 1);
GO

-- Insert sample chatbot knowledge
INSERT INTO ChatbotKnowledge (Question, Answer, Category, CreatedBy)
VALUES 
('What time should I take my medicine?', 'Please follow the schedule provided by your doctor. Generally, medicines should be taken at the same time each day as prescribed.', 'Medication', 1),
('Can I skip a dose if I feel better?', 'No, you should never skip doses without consulting your doctor. Completing the full course is important for effective treatment.', 'Medication', 1),
('What should I do if I miss a dose?', 'If you miss a dose, take it as soon as you remember. However, if it is almost time for the next dose, skip the missed dose and continue with your regular schedule.', 'Medication', 1);
GO

PRINT 'Database schema created successfully!';
GO

