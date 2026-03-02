package com.smartcare.controller;

import com.smartcare.model.Appointment;
import com.smartcare.repository.AppointmentRepository;
import com.smartcare.repository.PatientRepository;
import com.smartcare.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/appointments")
@CrossOrigin(origins = "http://localhost:3000")
public class AppointmentController {

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private UserRepository userRepository;

    private Integer getCurrentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return userRepository.findByEmail(auth.getName())
                .map(com.smartcare.model.User::getUserId)
                .orElse(null);
    }

    @PostMapping("/book")
    public ResponseEntity<Appointment> bookAppointment(@RequestBody Appointment appointment) {
        Integer userId = getCurrentUserId();
        Optional<com.smartcare.model.Patient> patientOpt = patientRepository.findByUserId(userId);
        if (patientOpt.isEmpty()) {
            return ResponseEntity.badRequest().build();
        }
        appointment.setPatientId(patientOpt.get().getPatientId());
        appointment.setStatus("Pending");
        return ResponseEntity.ok(appointmentRepository.save(appointment));
    }

    @GetMapping("/patient")
    public ResponseEntity<List<Appointment>> getPatientAppointments() {
        Integer userId = getCurrentUserId();
        Optional<com.smartcare.model.Patient> patientOpt = patientRepository.findByUserId(userId);
        if (patientOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(appointmentRepository.findByPatientId(patientOpt.get().getPatientId()));
    }
}

