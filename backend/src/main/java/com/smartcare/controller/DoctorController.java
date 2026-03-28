package com.smartcare.controller;

import com.smartcare.model.*;
import com.smartcare.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.nio.file.Files;
import java.nio.file.Paths;
import com.smartcare.service.FileStorageService;
import com.smartcare.service.RealtimeNotificationService;
import com.smartcare.security.JwtUtil;
import com.smartcare.service.ChatbotService;
import com.smartcare.dto.ChatbotRequest;
import com.smartcare.dto.ChatbotResponse;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/doctor")
@CrossOrigin(origins = "http://localhost:3000")
public class DoctorController {

    @Autowired
    private DoctorRepository doctorRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private MedicationRepository medicationRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private EmergencyLogRepository emergencyLogRepository;

    @Autowired
    private ChatbotKnowledgeRepository chatbotKnowledgeRepository;

    @Autowired
    private ChatHistoryRepository chatHistoryRepository;

    @Autowired
    private ChatbotQueryStatRepository chatbotQueryStatRepository;

    @Autowired
    private ReportRepository reportRepository;

    @Autowired
    private FileStorageService fileStorageService;

    @Autowired
    private RealtimeNotificationService realtimeNotificationService;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private ChatbotService chatbotService;

    private Integer getCurrentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return userRepository.findByEmail(auth.getName())
                .map(User::getUserId)
                .orElse(null);
    }

    @GetMapping("/profile")
    public ResponseEntity<?> getProfile() {
        Integer userId = getCurrentUserId();
        Optional<Doctor> doctorOpt = doctorRepository.findByUserId(userId);
        if (doctorOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        Doctor doctor = doctorOpt.get();
        Optional<User> userOpt = userRepository.findById(doctor.getUserId());
        return ResponseEntity.ok(new DoctorProfileResponse(doctor, userOpt.orElse(null)));
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(@RequestBody DoctorProfileUpdate request) {
        Integer userId = getCurrentUserId();
        Optional<Doctor> doctorOpt = doctorRepository.findByUserId(userId);
        if (doctorOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        Doctor doctor = doctorOpt.get();
        Optional<User> userOpt = userRepository.findById(doctor.getUserId());
        if (userOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        User user = userOpt.get();

        user.setFullName(request.getFullName());
        doctor.setDepartment(request.getDepartment());
        doctor.setQualification(request.getQualification());
        doctor.setExperience(request.getExperience());
        doctor.setHospitalName(request.getHospitalName());
        doctor.setAvailability(request.getAvailability());

        userRepository.save(user);
        doctorRepository.save(doctor);

        return ResponseEntity.ok(new DoctorProfileResponse(doctor, user));
    }

    @PostMapping("/profile/photo")
    public ResponseEntity<?> uploadProfilePhoto(@RequestParam("file") MultipartFile file) {
        try {
            Integer userId = getCurrentUserId();
            Optional<User> userOpt = userRepository.findById(userId);
            if (userOpt.isEmpty()) {
                return ResponseEntity.notFound().build();
            }

            String filePath = fileStorageService.storeFile(file);
            User user = userOpt.get();
            user.setProfilePhotoPath(filePath);
            userRepository.save(user);

            return ResponseEntity.ok().body("Profile photo updated");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Profile photo upload failed: " + e.getMessage());
        }
    }

    @GetMapping("/profile/photo")
    public ResponseEntity<?> getProfilePhoto() {
        Integer userId = getCurrentUserId();
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isEmpty() || userOpt.get().getProfilePhotoPath() == null) {
            return ResponseEntity.notFound().build();
        }

        try {
            String filePath = userOpt.get().getProfilePhotoPath();
            byte[] fileContent = fileStorageService.loadFile(filePath);
            MediaType mediaType = MediaType.APPLICATION_OCTET_STREAM;
            String detectedType = Files.probeContentType(Paths.get(filePath));
            if (detectedType != null) {
                mediaType = MediaType.parseMediaType(detectedType);
            }
            return ResponseEntity.ok().contentType(mediaType).body(fileContent);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/patients")
    public ResponseEntity<List<Patient>> getAllPatients() {
        return ResponseEntity.ok(patientRepository.findAll());
    }

    @GetMapping("/patients/{patientId}")
    public ResponseEntity<?> getPatientDetails(@PathVariable Integer patientId) {
        Optional<Patient> patientOpt = patientRepository.findById(patientId);
        if (patientOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        Patient patient = patientOpt.get();
        Optional<User> userOpt = userRepository.findById(patient.getUserId());
        List<Report> reports = reportRepository.findByPatientId(patientId);
        List<Medication> medications = medicationRepository.findByPatientId(patientId);
        return ResponseEntity.ok(new PatientDetailsResponse(patient, userOpt.orElse(null), reports, medications));
    }

    @GetMapping("/reports")
    public ResponseEntity<List<Report>> getAllReportsForDoctor() {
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

    @GetMapping("/appointments")
    public ResponseEntity<List<Appointment>> getAppointments() {
        Integer userId = getCurrentUserId();
        Optional<Doctor> doctorOpt = doctorRepository.findByUserId(userId);
        if (doctorOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(appointmentRepository.findByDoctorId(doctorOpt.get().getDoctorId()));
    }

    @PutMapping("/appointments/{appointmentId}")
    public ResponseEntity<?> updateAppointmentStatus(
            @PathVariable Integer appointmentId,
            @RequestParam String status) {
        Optional<Appointment> appointmentOpt = appointmentRepository.findById(appointmentId);
        if (appointmentOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        Appointment appointment = appointmentOpt.get();
        appointment.setStatus(status);
        appointmentRepository.save(appointment);
        return ResponseEntity.ok(appointment);
    }

    @PostMapping("/medications")
    public ResponseEntity<Medication> prescribeMedication(@RequestBody Medication medication) {
        Integer userId = getCurrentUserId();
        Optional<Doctor> doctorOpt = doctorRepository.findByUserId(userId);
        if (doctorOpt.isEmpty()) {
            return ResponseEntity.badRequest().build();
        }

        medication.setDoctorId(doctorOpt.get().getDoctorId());
        medication.setStatus("Pending");
        medication.setIsMissedAlertSent(false);
        medication.setCreatedAt(LocalDateTime.now());
        medication.setUpdatedAt(LocalDateTime.now());
        return ResponseEntity.ok(medicationRepository.save(medication));
    }

    @GetMapping("/emergency-alerts")
    public ResponseEntity<List<EmergencyLog>> getEmergencyAlerts() {
        return ResponseEntity.ok(emergencyLogRepository.findByStatus("Active"));
    }

    @GetMapping(value = "/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public ResponseEntity<?> subscribeRealtime(@RequestParam("token") String token) {
        try {
            String role = jwtUtil.extractRole(token);
            if (!"Doctor".equals(role)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
            }
            SseEmitter emitter = realtimeNotificationService.subscribeDoctor();
            return ResponseEntity.ok(emitter);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
    }

    @PutMapping("/emergency-alerts/{emergencyId}/respond")
    public ResponseEntity<?> respondToEmergency(
            @PathVariable Integer emergencyId,
            @RequestParam(required = false) String notes) {
        Optional<EmergencyLog> emergencyOpt = emergencyLogRepository.findById(emergencyId);
        if (emergencyOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        EmergencyLog emergency = emergencyOpt.get();
        Integer userId = getCurrentUserId();
        Optional<Doctor> doctorOpt = doctorRepository.findByUserId(userId);
        if (doctorOpt.isEmpty()) {
            return ResponseEntity.badRequest().build();
        }
        emergency.setRespondedBy(doctorOpt.get().getDoctorId());
        emergency.setRespondedAt(LocalDateTime.now());
        emergency.setStatus("Responded");
        if (notes != null) {
            emergency.setDescription(emergency.getDescription() + "\nDoctor Notes: " + notes);
        }
        emergencyLogRepository.save(emergency);
        return ResponseEntity.ok(emergency);
    }

    @GetMapping("/chatbot/knowledge")
    public ResponseEntity<List<ChatbotKnowledge>> getChatbotKnowledge() {
        return ResponseEntity.ok(chatbotKnowledgeRepository.findAll());
    }

    @PostMapping("/chatbot/knowledge")
    public ResponseEntity<ChatbotKnowledge> addChatbotKnowledge(@RequestBody ChatbotKnowledge knowledge) {
        Integer userId = getCurrentUserId();
        knowledge.setCreatedBy(userId);
        return ResponseEntity.ok(chatbotKnowledgeRepository.save(knowledge));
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

    @PostMapping("/chatbot/chat")
    public ResponseEntity<ChatbotResponse> chat(@Valid @RequestBody ChatbotRequest request) {
        Integer userId = getCurrentUserId();

        // Save user message
        ChatHistory userMessage = new ChatHistory();
        userMessage.setUserId(userId);
        userMessage.setMessage(request.getMessage());
        userMessage.setIsFromUser(true);
        chatHistoryRepository.save(userMessage);

        String response = chatbotService.generateResponse(request.getMessage());

        // Save bot response
        ChatHistory botResponse = new ChatHistory();
        botResponse.setUserId(userId);
        botResponse.setMessage(request.getMessage());
        botResponse.setResponse(response);
        botResponse.setIsFromUser(false);
        chatHistoryRepository.save(botResponse);

        return ResponseEntity.ok(new ChatbotResponse(response));
    }

    // Inner classes
    public static class DoctorProfileResponse {
        public Doctor doctor;
        public User user;
        public DoctorProfileResponse(Doctor doctor, User user) {
            this.doctor = doctor;
            this.user = user;
        }
    }

    public static class DoctorProfileUpdate {
        private String fullName;
        private String department;
        private String qualification;
        private Integer experience;
        private String hospitalName;
        private String availability;

        public String getFullName() { return fullName; }
        public void setFullName(String fullName) { this.fullName = fullName; }
        public String getDepartment() { return department; }
        public void setDepartment(String department) { this.department = department; }
        public String getQualification() { return qualification; }
        public void setQualification(String qualification) { this.qualification = qualification; }
        public Integer getExperience() { return experience; }
        public void setExperience(Integer experience) { this.experience = experience; }
        public String getHospitalName() { return hospitalName; }
        public void setHospitalName(String hospitalName) { this.hospitalName = hospitalName; }
        public String getAvailability() { return availability; }
        public void setAvailability(String availability) { this.availability = availability; }
    }

    public static class PatientDetailsResponse {
        public Patient patient;
        public User user;
        public List<Report> reports;
        public List<Medication> medications;

        public PatientDetailsResponse(Patient patient, User user, List<Report> reports, List<Medication> medications) {
            this.patient = patient;
            this.user = user;
            this.reports = reports;
            this.medications = medications;
        }
    }

}

