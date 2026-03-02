package com.smartcare.controller;

import com.smartcare.model.*;
import com.smartcare.repository.*;
import com.smartcare.service.FileStorageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/patient")
@CrossOrigin(origins = "http://localhost:3000")
public class PatientController {

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EmergencyContactRepository emergencyContactRepository;

    @Autowired
    private ReportRepository reportRepository;

    @Autowired
    private MedicationRepository medicationRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private FileStorageService fileStorageService;

    @Autowired
    private EmergencyLogRepository emergencyLogRepository;

    private Integer getCurrentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return userRepository.findByEmail(auth.getName())
                .map(User::getUserId)
                .orElse(null);
    }

    @GetMapping("/profile")
    public ResponseEntity<?> getProfile() {
        Integer userId = getCurrentUserId();
        Optional<Patient> patientOpt = patientRepository.findByUserId(userId);
        if (patientOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        Patient patient = patientOpt.get();
        Optional<User> userOpt = userRepository.findById(patient.getUserId());
        return ResponseEntity.ok(new PatientProfileResponse(patient, userOpt.orElse(null)));
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(@RequestBody PatientProfileUpdate request) {
        Integer userId = getCurrentUserId();
        Optional<Patient> patientOpt = patientRepository.findByUserId(userId);
        if (patientOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        Patient patient = patientOpt.get();
        Optional<User> userOpt = userRepository.findById(patient.getUserId());
        if (userOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        User user = userOpt.get();

        user.setFullName(request.getFullName());
        user.setPhone(request.getPhone());
        user.setAge(request.getAge());
        user.setDateOfBirth(request.getDateOfBirth());
        user.setGender(request.getGender());
        patient.setBloodGroup(request.getBloodGroup());
        patient.setAddress(request.getAddress());

        userRepository.save(user);
        patientRepository.save(patient);

        return ResponseEntity.ok(new PatientProfileResponse(patient, user));
    }

    @PostMapping("/emergency-contact")
    public ResponseEntity<EmergencyContact> addEmergencyContact(@RequestBody EmergencyContact contact) {
        Integer userId = getCurrentUserId();
        Optional<Patient> patientOpt = patientRepository.findByUserId(userId);
        if (patientOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        contact.setPatientId(patientOpt.get().getPatientId());
        return ResponseEntity.ok(emergencyContactRepository.save(contact));
    }

    @GetMapping("/emergency-contacts")
    public ResponseEntity<List<EmergencyContact>> getEmergencyContacts() {
        Integer userId = getCurrentUserId();
        Optional<Patient> patientOpt = patientRepository.findByUserId(userId);
        if (patientOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(emergencyContactRepository.findByPatientId(patientOpt.get().getPatientId()));
    }

    @PostMapping("/reports/upload")
    public ResponseEntity<?> uploadReport(
            @RequestParam("file") MultipartFile file,
            @RequestParam("reportName") String reportName,
            @RequestParam("category") String category) {
        try {
            Integer userId = getCurrentUserId();
            Optional<Patient> patientOpt = patientRepository.findByUserId(userId);
            if (patientOpt.isEmpty()) {
                return ResponseEntity.notFound().build();
            }

            String filePath = fileStorageService.storeFile(file);
            String fileType = file.getContentType();

            Report report = new Report();
            report.setPatientId(patientOpt.get().getPatientId());
            report.setReportName(reportName);
            report.setCategory(category);
            report.setFilePath(filePath);
            report.setFileType(fileType);
            report.setUploadedBy(userId);

            report = reportRepository.save(report);
            return ResponseEntity.ok(report);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("File upload failed: " + e.getMessage());
        }
    }

    @GetMapping("/reports")
    public ResponseEntity<List<Report>> getReports() {
        Integer userId = getCurrentUserId();
        Optional<Patient> patientOpt = patientRepository.findByUserId(userId);
        if (patientOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(reportRepository.findByPatientId(patientOpt.get().getPatientId()));
    }

    @GetMapping("/reports/{reportId}/download")
    public ResponseEntity<byte[]> downloadReport(@PathVariable Integer reportId) {
        Optional<Report> reportOpt = reportRepository.findById(reportId);
        if (reportOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        Report report = reportOpt.get();
        try {
            byte[] fileContent = fileStorageService.loadFile(report.getFilePath());
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.setContentDispositionFormData("attachment", report.getReportName());
            return ResponseEntity.ok().headers(headers).body(fileContent);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/medications")
    public ResponseEntity<List<Medication>> getMedications() {
        Integer userId = getCurrentUserId();
        Optional<Patient> patientOpt = patientRepository.findByUserId(userId);
        if (patientOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(medicationRepository.findByPatientId(patientOpt.get().getPatientId()));
    }

    @PostMapping("/medications/{medicationId}/taken")
    public ResponseEntity<?> markMedicationTaken(@PathVariable Integer medicationId) {
        Optional<Medication> medicationOpt = medicationRepository.findById(medicationId);
        if (medicationOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        Medication medication = medicationOpt.get();
        medication.setStatus("Taken");
        medication.setTakenAt(java.time.LocalDateTime.now());
        medicationRepository.save(medication);
        return ResponseEntity.ok(medication);
    }

    @PostMapping("/medications/{medicationId}/missed")
    public ResponseEntity<?> markMedicationMissed(@PathVariable Integer medicationId) {
        Optional<Medication> medicationOpt = medicationRepository.findById(medicationId);
        if (medicationOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        Medication medication = medicationOpt.get();
        medication.setStatus("Missed");
        medicationRepository.save(medication);
        return ResponseEntity.ok(medication);
    }

    @GetMapping("/appointments")
    public ResponseEntity<List<Appointment>> getAppointments() {
        Integer userId = getCurrentUserId();
        Optional<Patient> patientOpt = patientRepository.findByUserId(userId);
        if (patientOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(appointmentRepository.findByPatientId(patientOpt.get().getPatientId()));
    }

    @PostMapping("/emergency")
    public ResponseEntity<EmergencyLog> createEmergency(@RequestBody EmergencyLog emergency) {
        Integer userId = getCurrentUserId();
        Optional<Patient> patientOpt = patientRepository.findByUserId(userId);
        if (patientOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        emergency.setPatientId(patientOpt.get().getPatientId());
        emergency.setStatus("Active");
        return ResponseEntity.ok(emergencyLogRepository.save(emergency));
    }

    // Inner classes for request/response
    public static class PatientProfileResponse {
        public Patient patient;
        public User user;
        public PatientProfileResponse(Patient patient, User user) {
            this.patient = patient;
            this.user = user;
        }
    }

    public static class PatientProfileUpdate {
        private String fullName;
        private String phone;
        private Integer age;
        private java.util.Date dateOfBirth;
        private String gender;
        private String bloodGroup;
        private String address;

        public String getFullName() { return fullName; }
        public void setFullName(String fullName) { this.fullName = fullName; }
        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }
        public Integer getAge() { return age; }
        public void setAge(Integer age) { this.age = age; }
        public java.util.Date getDateOfBirth() { return dateOfBirth; }
        public void setDateOfBirth(java.util.Date dateOfBirth) { this.dateOfBirth = dateOfBirth; }
        public String getGender() { return gender; }
        public void setGender(String gender) { this.gender = gender; }
        public String getBloodGroup() { return bloodGroup; }
        public void setBloodGroup(String bloodGroup) { this.bloodGroup = bloodGroup; }
        public String getAddress() { return address; }
        public void setAddress(String address) { this.address = address; }
    }
}

