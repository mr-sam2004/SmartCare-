package com.smartcare.service;

import com.smartcare.dto.*;
import com.smartcare.model.*;
import com.smartcare.repository.*;
import com.smartcare.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Date;
import java.util.Random;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private DoctorRepository doctorRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private PasswordResetTokenRepository passwordResetTokenRepository;

    @Autowired
    private EmailService emailService;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        if (!request.getPassword().equals(request.getConfirmPassword())) {
            throw new RuntimeException("Passwords do not match");
        }

        User user = new User();
        user.setFullName(request.getFullName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(request.getRole());
        user.setPhone(request.getPhone());
        user.setAge(request.getAge());
        user.setDateOfBirth(request.getDateOfBirth());
        user.setGender(request.getGender());
        user.setIsActive(true);
        
        // Doctors need admin approval
        if ("Doctor".equals(request.getRole())) {
            user.setIsApproved(false);
        } else {
            user.setIsApproved(true);
        }

        user = userRepository.save(user);

        // Create role-specific records
        if ("Patient".equals(request.getRole())) {
            Patient patient = new Patient();
            patient.setUserId(user.getUserId());
            patientRepository.save(patient);
        } else if ("Doctor".equals(request.getRole())) {
            Doctor doctor = new Doctor();
            doctor.setUserId(user.getUserId());
            doctor.setDepartment(request.getDepartment());
            doctor.setQualification(request.getQualification());
            doctor.setExperience(request.getExperience());
            doctor.setHospitalName(request.getHospitalName());
            doctorRepository.save(doctor);
        }

        AuthResponse response = new AuthResponse();
        response.setMessage("Registration successful. " + 
            ("Doctor".equals(request.getRole()) ? "Waiting for admin approval." : ""));
        return response;
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Invalid credentials"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid credentials");
        }

        if (!user.getIsActive()) {
            throw new RuntimeException("Account is deactivated");
        }

        if (!user.getIsApproved()) {
            throw new RuntimeException("Account pending admin approval");
        }

        if (request.getRole() != null && !user.getRole().equals(request.getRole())) {
            throw new RuntimeException("Invalid role");
        }

        String token = jwtUtil.generateToken(user.getEmail(), user.getRole(), user.getUserId());

        AuthResponse response = new AuthResponse();
        response.setToken(token);
        response.setRole(user.getRole());
        response.setUserId(user.getUserId());
        response.setFullName(user.getFullName());
        response.setMessage("Login successful");
        return response;
    }

    public AuthResponse requestPasswordReset(ForgotPasswordRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Account not found"));

        String otp = generateOtp();
        PasswordResetToken token = passwordResetTokenRepository.findByUserId(user.getUserId())
                .orElse(new PasswordResetToken());
        token.setUserId(user.getUserId());
        token.setOtpHash(passwordEncoder.encode(otp));
        token.setExpiresAt(LocalDateTime.now().plusMinutes(10));
        token.setIsVerified(false);
        passwordResetTokenRepository.save(token);

        emailService.sendPasswordResetOtp(user.getEmail(), user.getFullName(), otp);

        AuthResponse response = new AuthResponse();
        response.setMessage("OTP sent to registered email");
        return response;
    }

    public AuthResponse verifyOtp(VerifyOtpRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Account not found"));
        PasswordResetToken token = passwordResetTokenRepository.findByUserId(user.getUserId())
                .orElseThrow(() -> new RuntimeException("No OTP request found"));
        validateOtp(token, request.getOtp());
        token.setIsVerified(true);
        passwordResetTokenRepository.save(token);

        AuthResponse response = new AuthResponse();
        response.setMessage("OTP verified. You may reset your password");
        return response;
    }

    @Transactional
    public AuthResponse resetPassword(ResetPasswordRequest request) {
        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            throw new RuntimeException("Passwords do not match");
        }

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Account not found"));
        PasswordResetToken token = passwordResetTokenRepository.findByUserId(user.getUserId())
                .orElseThrow(() -> new RuntimeException("No OTP request found"));

        validateOtp(token, request.getOtp());

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
        passwordResetTokenRepository.deleteByUserId(user.getUserId());

        AuthResponse response = new AuthResponse();
        response.setMessage("Password updated successfully");
        return response;
    }

    private void validateOtp(PasswordResetToken token, String otp) {
        if (token.getExpiresAt() == null || token.getExpiresAt().isBefore(LocalDateTime.now())) {
            passwordResetTokenRepository.delete(token);
            throw new RuntimeException("OTP has expired. Please request a new one");
        }
        if (!passwordEncoder.matches(otp, token.getOtpHash())) {
            throw new RuntimeException("Invalid OTP");
        }
    }

    private String generateOtp() {
        int code = new Random().nextInt(900000) + 100000;
        return String.valueOf(code);
    }
}

