package com.smartcare.controller;

import com.smartcare.model.*;
import com.smartcare.repository.*;
import com.smartcare.security.JwtUtil;
import com.smartcare.service.FileStorageService;
import com.smartcare.service.RealtimeNotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.nio.file.Files;
import java.nio.file.Paths;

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
    private ChatbotQueryStatRepository chatbotQueryStatRepository;

    @Autowired
    private EmergencyLogRepository emergencyLogRepository;

    @Autowired
    private EmailLogRepository emailLogRepository;

    @Autowired
    private RealtimeNotificationService realtimeNotificationService;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private FileStorageService fileStorageService;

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

    @GetMapping("/reports/{reportId}/download")
    public ResponseEntity<?> downloadReport(@PathVariable Integer reportId) {
        Optional<Report> reportOpt = reportRepository.findById(reportId);
        if (reportOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        try {
            Report report = reportOpt.get();
            byte[] fileContent = fileStorageService.loadFile(report.getFilePath());
            MediaType mediaType = MediaType.APPLICATION_OCTET_STREAM;
            String detectedType = Files.probeContentType(Paths.get(report.getFilePath()));
            if (detectedType != null) {
                mediaType = MediaType.parseMediaType(detectedType);
            }
            return ResponseEntity.ok().contentType(mediaType).body(fileContent);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Unable to download report");
        }
    }

    @GetMapping("/medications")
    public ResponseEntity<List<Medication>> getAllMedications() {
        return ResponseEntity.ok(medicationRepository.findAll());
    }

    @GetMapping("/chatbot/knowledge")
    public ResponseEntity<List<ChatbotKnowledge>> getChatbotKnowledge() {
        return ResponseEntity.ok(chatbotKnowledgeRepository.findAll());
    }

    @PutMapping("/chatbot/knowledge/{knowledgeId}")
    public ResponseEntity<?> updateChatbotKnowledge(@PathVariable Integer knowledgeId, @RequestBody ChatbotKnowledge request) {
        Optional<ChatbotKnowledge> knowledgeOpt = chatbotKnowledgeRepository.findById(knowledgeId);
        if (knowledgeOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        ChatbotKnowledge knowledge = knowledgeOpt.get();
        knowledge.setQuestion(request.getQuestion());
        knowledge.setAnswer(request.getAnswer());
        knowledge.setCategory(request.getCategory());
        knowledge.setKeywords(request.getKeywords());
        return ResponseEntity.ok(chatbotKnowledgeRepository.save(knowledge));
    }

    @DeleteMapping("/chatbot/knowledge/{knowledgeId}")
    public ResponseEntity<?> deleteChatbotKnowledge(@PathVariable Integer knowledgeId) {
        if (!chatbotKnowledgeRepository.existsById(knowledgeId)) {
            return ResponseEntity.notFound().build();
        }
        chatbotKnowledgeRepository.deleteById(knowledgeId);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/chatbot/stats")
    public ResponseEntity<ChatbotStatsResponse> getChatbotStats() {
        List<ChatHistory> allChats = chatHistoryRepository.findAll();
        List<ChatbotQueryStat> queryStats = chatbotQueryStatRepository.findTop10ByOrderByQueryCountDescLastAskedAtDesc();

        List<QueryStat> topQueries = queryStats.stream()
                .map(entry -> new QueryStat(entry.getQueryText(), Long.valueOf(entry.getQueryCount() == null ? 0 : entry.getQueryCount())))
                .toList();

        ChatbotStatsResponse response = new ChatbotStatsResponse();
        response.totalMessages = allChats.size();
        response.totalKnowledgeItems = (int) chatbotKnowledgeRepository.count();
        response.uniqueQueries = (int) chatbotQueryStatRepository.count();
        response.topQueries = topQueries;
        return ResponseEntity.ok(response);
    }

    @GetMapping("/chat-history")
    public ResponseEntity<List<ChatHistory>> getChatHistory() {
        return ResponseEntity.ok(chatHistoryRepository.findAll());
    }

    @GetMapping("/emergency-logs")
    public ResponseEntity<List<EmergencyLog>> getEmergencyLogs() {
        return ResponseEntity.ok(emergencyLogRepository.findAll());
    }

    @GetMapping(value = "/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public ResponseEntity<?> subscribeRealtime(@RequestParam("token") String token) {
        try {
            String role = jwtUtil.extractRole(token);
            if (!"Admin".equals(role)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
            }
            SseEmitter emitter = realtimeNotificationService.subscribeAdmin();
            return ResponseEntity.ok(emitter);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
    }

    @PostMapping("/broadcast")
    public ResponseEntity<?> broadcastToDoctors(@RequestBody BroadcastRequest request) {
        if (request == null || request.message == null || request.message.isBlank()) {
            return ResponseEntity.badRequest().body("Broadcast message is required");
        }

        Map<String, Object> payload = new HashMap<>();
        payload.put("title", request.title == null || request.title.isBlank() ? "Hospital Broadcast" : request.title);
        payload.put("message", request.message);
        payload.put("createdAt", LocalDateTime.now());

        realtimeNotificationService.publishBroadcastToDoctors(payload);
        return ResponseEntity.ok(payload);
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

    public static class BroadcastRequest {
        public String title;
        public String message;
    }

    public static class QueryStat {
        public String query;
        public Long count;

        public QueryStat(String query, Long count) {
            this.query = query;
            this.count = count;
        }
    }

    public static class ChatbotStatsResponse {
        public int totalMessages;
        public int totalKnowledgeItems;
        public int uniqueQueries;
        public List<QueryStat> topQueries;
    }
}

