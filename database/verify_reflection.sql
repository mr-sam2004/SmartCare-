USE SmartCareDB;

SELECT COUNT(*) AS users_count FROM Users;
SELECT COUNT(*) AS patients_count FROM Patients;
SELECT COUNT(*) AS doctors_count FROM Doctors;

SELECT TOP 20 * FROM Reports ORDER BY UploadedAt DESC;
SELECT TOP 20 * FROM Medications ORDER BY CreatedAt DESC;
SELECT TOP 20 * FROM Appointments ORDER BY CreatedAt DESC;
SELECT TOP 20 * FROM EmergencyLogs ORDER BY CreatedAt DESC;
SELECT TOP 20 * FROM ChatHistory ORDER BY CreatedAt DESC;
SELECT TOP 20 * FROM EmailLogs ORDER BY SentAt DESC;
