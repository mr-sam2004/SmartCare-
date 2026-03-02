package com.smartcare.controller;

import com.smartcare.model.*;
import com.smartcare.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "http://localhost:3000")
public class AdminController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DoctorRepository doctorRepository;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private ReportRepository reportRepository;

    @Autowired
    private MedicationRepository medicationRepository;

    @Autowired
    private ChatbotKnowledgeRepository chatbotKnowledgeRepository;

    @Autowired
    private ChatHistoryRepository chatHistoryRepository;

    @Autowired
    private EmergencyLogRepository emergencyLogRepository;

    @Autowired
    private EmailLogRepository emailLogRepository;

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userRepository.findAll());
    }

    @GetMapping("/doctors")
    public ResponseEntity<List<Doctor>> getAllDoctors() {
        return ResponseEntity.ok(doctorRepository.findAll());
    }

    @GetMapping("/patients")
    public ResponseEntity<List<Patient>> getAllPatients() {
        return ResponseEntity.ok(patientRepository.findAll());
    }

    @PutMapping("/users/{userId}/approve")
    public ResponseEntity<?> approveUser(@PathVariable Integer userId) {
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        User user = userOpt.get();
        user.setIsApproved(true);
        userRepository.save(user);
        return ResponseEntity.ok(user);
    }

    @PutMapping("/users/{userId}/deactivate")
    public ResponseEntity<?> deactivateUser(@PathVariable Integer userId) {
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        User user = userOpt.get();
        user.setIsActive(false);
        userRepository.save(user);
        return ResponseEntity.ok(user);
    }

    @DeleteMapping("/users/{userId}")
    public ResponseEntity<?> deleteUser(@PathVariable Integer userId) {
        if (userRepository.existsById(userId)) {
            userRepository.deleteById(userId);
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }

    @GetMapping("/reports")
    public ResponseEntity<List<Report>> getAllReports() {
        return ResponseEntity.ok(reportRepository.findAll());
    }

    @GetMapping("/medications")
    public ResponseEntity<List<Medication>> getAllMedications() {
        return ResponseEntity.ok(medicationRepository.findAll());
    }

    @GetMapping("/chatbot/knowledge")
    public ResponseEntity<List<ChatbotKnowledge>> getChatbotKnowledge() {
        return ResponseEntity.ok(chatbotKnowledgeRepository.findAll());
    }

    @GetMapping("/chat-history")
    public ResponseEntity<List<ChatHistory>> getChatHistory() {
        return ResponseEntity.ok(chatHistoryRepository.findAll());
    }

    @GetMapping("/emergency-logs")
    public ResponseEntity<List<EmergencyLog>> getEmergencyLogs() {
        return ResponseEntity.ok(emergencyLogRepository.findAll());
    }

    @GetMapping("/email-logs")
    public ResponseEntity<List<EmailLog>> getEmailLogs() {
        return ResponseEntity.ok(emailLogRepository.findAll());
    }

    @GetMapping("/dashboard/stats")
    public ResponseEntity<DashboardStats> getDashboardStats() {
        DashboardStats stats = new DashboardStats();
        stats.totalUsers = (int) userRepository.count();
        stats.totalPatients = (int) patientRepository.count();
        stats.totalDoctors = (int) doctorRepository.count();
        stats.pendingApprovals = userRepository.findAll().stream()
                .filter(u -> !u.getIsApproved() && "Doctor".equals(u.getRole()))
                .toList().size();
        stats.activeEmergencies = emergencyLogRepository.findByStatus("Active").size();
        return ResponseEntity.ok(stats);
    }

    public static class DashboardStats {
        public int totalUsers;
        public int totalPatients;
        public int totalDoctors;
        public int pendingApprovals;
        public int activeEmergencies;
    }
}

