package com.smartcare.controller;

import com.smartcare.model.Doctor;
import com.smartcare.model.User;
import com.smartcare.repository.DoctorRepository;
import com.smartcare.repository.UserRepository;
import com.smartcare.service.ChatbotService;
import com.smartcare.dto.ChatbotRequest;
import com.smartcare.dto.ChatbotResponse;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/public")
@CrossOrigin(origins = "http://localhost:3000")
public class PublicController {

    @Autowired
    private DoctorRepository doctorRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ChatbotService chatbotService;

    @GetMapping("/doctors")
    public ResponseEntity<List<DoctorPublicResponse>> getAllDoctors() {
        List<DoctorPublicResponse> responses = new ArrayList<>();
        for (Doctor doctor : doctorRepository.findAll()) {
            User user = userRepository.findById(doctor.getUserId()).orElse(null);
            if (user != null && Boolean.TRUE.equals(user.getIsApproved()) && Boolean.TRUE.equals(user.getIsActive())) {
                responses.add(new DoctorPublicResponse(doctor, user));
            }
        }
        return ResponseEntity.ok(responses);
    }

    @GetMapping("/doctors/department/{department}")
    public ResponseEntity<List<DoctorPublicResponse>> getDoctorsByDepartment(@PathVariable String department) {
        List<DoctorPublicResponse> responses = new ArrayList<>();
        for (Doctor doctor : doctorRepository.findByDepartment(department)) {
            User user = userRepository.findById(doctor.getUserId()).orElse(null);
            if (user != null && Boolean.TRUE.equals(user.getIsApproved()) && Boolean.TRUE.equals(user.getIsActive())) {
                responses.add(new DoctorPublicResponse(doctor, user));
            }
        }
        return ResponseEntity.ok(responses);
    }

    @PostMapping("/chatbot/chat")
    public ResponseEntity<ChatbotResponse> publicChat(@Valid @RequestBody ChatbotRequest request) {
        return ResponseEntity.ok(new ChatbotResponse(chatbotService.generateResponse(request.getMessage())));
    }

    public static class DoctorPublicResponse {
        public Integer doctorId;
        public Integer userId;
        public String fullName;
        public String email;
        public String profilePhotoPath;
        public String department;
        public String qualification;
        public Integer experience;
        public String hospitalName;
        public String availability;

        public DoctorPublicResponse(Doctor doctor, User user) {
            this.doctorId = doctor.getDoctorId();
            this.userId = user.getUserId();
            this.fullName = user.getFullName();
            this.email = user.getEmail();
            this.profilePhotoPath = user.getProfilePhotoPath();
            this.department = doctor.getDepartment();
            this.qualification = doctor.getQualification();
            this.experience = doctor.getExperience();
            this.hospitalName = doctor.getHospitalName();
            this.availability = doctor.getAvailability();
        }
    }
}

