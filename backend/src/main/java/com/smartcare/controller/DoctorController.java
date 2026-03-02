package com.smartcare.controller;

import com.smartcare.model.*;
import com.smartcare.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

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
        return ResponseEntity.ok(new PatientDetailsResponse(patient, userOpt.orElse(null)));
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
        medication.setCreatedAt(LocalDateTime.now());
        medication.setUpdatedAt(LocalDateTime.now());
        return ResponseEntity.ok(medicationRepository.save(medication));
    }

    @GetMapping("/emergency-alerts")
    public ResponseEntity<List<EmergencyLog>> getEmergencyAlerts() {
        return ResponseEntity.ok(emergencyLogRepository.findByStatus("Active"));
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

    @PostMapping("/chatbot/chat")
    public ResponseEntity<ChatResponse> chat(@RequestBody ChatRequest request) {
        Integer userId = getCurrentUserId();
        
        // Save user message
        ChatHistory userMessage = new ChatHistory();
        userMessage.setUserId(userId);
        userMessage.setMessage(request.getMessage());
        userMessage.setIsFromUser(true);
        chatHistoryRepository.save(userMessage);

        // Find matching answer from knowledge base
        String response = "I'm here to help with medication-related questions. Please consult your doctor for specific medical advice.";
        List<ChatbotKnowledge> knowledgeList = chatbotKnowledgeRepository.findAll();
        for (ChatbotKnowledge knowledge : knowledgeList) {
            if (request.getMessage().toLowerCase().contains(knowledge.getQuestion().toLowerCase()) ||
                knowledge.getQuestion().toLowerCase().contains(request.getMessage().toLowerCase())) {
                response = knowledge.getAnswer();
                break;
            }
        }

        // Save bot response
        ChatHistory botResponse = new ChatHistory();
        botResponse.setUserId(userId);
        botResponse.setMessage(request.getMessage());
        botResponse.setResponse(response);
        botResponse.setIsFromUser(false);
        chatHistoryRepository.save(botResponse);

        return ResponseEntity.ok(new ChatResponse(response));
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
        public PatientDetailsResponse(Patient patient, User user) {
            this.patient = patient;
            this.user = user;
        }
    }

    public static class ChatRequest {
        private String message;

        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
    }

    public static class ChatResponse {
        public String response;
        public ChatResponse(String response) {
            this.response = response;
        }
    }
}

