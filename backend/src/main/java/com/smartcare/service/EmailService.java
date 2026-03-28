package com.smartcare.service;

import com.smartcare.model.EmailLog;
import com.smartcare.model.Medication;
import com.smartcare.model.Patient;
import com.smartcare.model.User;
import com.smartcare.repository.EmailLogRepository;
import com.smartcare.repository.MedicationRepository;
import com.smartcare.repository.PatientRepository;
import com.smartcare.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    @Autowired
    private MedicationRepository medicationRepository;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EmailLogRepository emailLogRepository;

    @Scheduled(fixedRate = 60000) // Run every minute
    public void checkAndSendMedicationReminders() {
        LocalTime now = LocalTime.now();
        List<Medication> pendingMedications = medicationRepository.findAll()
                .stream()
                .filter(m -> "Pending".equals(m.getStatus()))
                .filter(m -> m.getScheduledTime() != null)
                .filter(m -> {
                    LocalTime scheduled = m.getScheduledTime();
                    // Upcoming reminder (5 min before)
                    return scheduled.isBefore(now.plusMinutes(5)) && scheduled.isAfter(now);
                })
                .toList();

        for (Medication medication : pendingMedications) {
            Patient patient = patientRepository.findById(medication.getPatientId()).orElse(null);
            if (patient != null) {
                User user = userRepository.findById(patient.getUserId()).orElse(null);
                if (user != null && user.getEmail() != null) {
                    sendMedicationReminder(user.getEmail(), user.getFullName(), medication);
                }
            }
        }

        // Also check for missed medications
        checkAndSendMissedMedicationAlerts();
    }

    private void checkAndSendMissedMedicationAlerts() {
        LocalTime now = LocalTime.now();
        List<Medication> missedMedications = medicationRepository.findAll()
                .stream()
                .filter(m -> "Pending".equals(m.getStatus()))
                .filter(m -> m.getScheduledTime() != null)
                .filter(m -> m.getIsMissedAlertSent() == null || !m.getIsMissedAlertSent())
                .filter(m -> {
                    LocalTime scheduled = m.getScheduledTime();
                    // If more than 30 minutes late, it's missed
                    return scheduled.isBefore(now.minusMinutes(30));
                })
                .toList();

        for (Medication medication : missedMedications) {
            Patient patient = patientRepository.findById(medication.getPatientId()).orElse(null);
            if (patient != null) {
                User user = userRepository.findById(patient.getUserId()).orElse(null);
                if (user != null) {
                    // Send Email
                    if (user.getEmail() != null) {
                        sendMissedMedicationAlert(user.getEmail(), user.getFullName(), medication);
                    }
                    // Send SMS (Placeholder)
                    if (user.getPhone() != null) {
                        sendSmsNotification(user.getPhone(),
                                String.format("ALERT: Missed Medication %s scheduled for %s. - SmartCare+",
                                        medication.getMedicineName(), medication.getScheduledTime()));
                    }

                    // Mark as alert sent
                    medication.setIsMissedAlertSent(true);
                    medicationRepository.save(medication);
                }
            }
        }
    }

    private void sendSmsNotification(String phoneNumber, String messageContent) {
        // Placeholder for real SMS Gateway (e.g. Twilio)
        System.out.println("---------- SIMULATED SMS NOTIFICATION ----------");
        System.out.println("To: " + phoneNumber);
        System.out.println("Message: " + messageContent);
        System.out.println("-------------------------------------------------");
    }

    private void sendMissedMedicationAlert(String email, String patientName, Medication medication) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(email);
            message.setSubject("URGENT: Missed Medication Alert - " + medication.getMedicineName());
            message.setText(String.format(
                    "Dear %s,\n\n" +
                            "ALERT: You have MISSED your scheduled medication.\n\n" +
                            "Medicine: %s\n" +
                            "Dosage: %s\n" +
                            "Scheduled Time: %s\n\n" +
                            "Please take your medication immediately if possible, or contact your doctor if you have missed it by a significant margin.\n\n"
                            +
                            "SmartCare+ Healthcare System",
                    patientName,
                    medication.getMedicineName(),
                    medication.getDosage(),
                    medication.getScheduledTime()));

            mailSender.send(message);

            // Log email
            logEmail(medication, email, message, "MissedAlert-Sent");
        } catch (Exception e) {
            logEmail(medication, email, null, "MissedAlert-Failed");
        }
    }

    private void logEmail(Medication medication, String email, SimpleMailMessage message, String status) {
        EmailLog emailLog = new EmailLog();
        emailLog.setPatientId(medication.getPatientId());
        emailLog.setMedicationId(medication.getMedicationId());
        emailLog.setRecipientEmail(email);
        if (message != null) {
            emailLog.setSubject(message.getSubject());
            emailLog.setBody(message.getText());
        }
        emailLog.setSentAt(LocalDateTime.now());
        emailLog.setStatus(status);
        emailLogRepository.save(emailLog);
    }

    public void sendMedicationReminder(String email, String patientName, Medication medication) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(email);
            message.setSubject("Medication Reminder - " + medication.getMedicineName());
            message.setText(String.format(
                    "Dear %s,\n\n" +
                            "This is a reminder to take your medication:\n\n" +
                            "Medicine: %s\n" +
                            "Dosage: %s\n" +
                            "Type: %s\n" +
                            "Scheduled Time: %s\n\n" +
                            "Please take your medication as prescribed.\n\n" +
                            "SmartCare+ Healthcare System",
                    patientName,
                    medication.getMedicineName(),
                    medication.getDosage(),
                    medication.getType(),
                    medication.getScheduledTime()));

            mailSender.send(message);

            // Log email
            EmailLog emailLog = new EmailLog();
            emailLog.setPatientId(medication.getPatientId());
            emailLog.setMedicationId(medication.getMedicationId());
            emailLog.setRecipientEmail(email);
            emailLog.setSubject(message.getSubject());
            emailLog.setBody(message.getText());
            emailLog.setStatus("Sent");
            emailLogRepository.save(emailLog);
        } catch (Exception e) {
            EmailLog emailLog = new EmailLog();
            emailLog.setPatientId(medication.getPatientId());
            emailLog.setMedicationId(medication.getMedicationId());
            emailLog.setRecipientEmail(email);
            emailLog.setStatus("Failed");
            emailLogRepository.save(emailLog);
        }
    }

    public void sendPasswordResetOtp(String email, String fullName, String otp) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(email);
            message.setSubject("SmartCare+ Password Reset OTP");
            message.setText(String.format(
                    "Hello %s,\n\n" +
                            "Use the following One-Time Password (OTP) to reset your SmartCare+ account password:\n" +
                            "%s\n\n" +
                            "This OTP is valid for 10 minutes. If you did not request this reset, please contact support immediately.\n\n" +
                            "SmartCare+ Team",
                    fullName == null ? "User" : fullName,
                    otp));

            mailSender.send(message);
        } catch (Exception e) {
            System.out.println("Failed to send OTP email: " + e.getMessage());
        }
    }
}
