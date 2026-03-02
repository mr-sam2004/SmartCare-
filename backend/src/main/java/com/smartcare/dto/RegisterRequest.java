package com.smartcare.dto;

import lombok.Data;
import java.util.Date;

@Data
public class RegisterRequest {
    private String fullName;
    private String email;
    private String phone;
    private Integer age;
    private Date dateOfBirth;
    private String gender;
    private String password;
    private String confirmPassword;
    private String role;
    
    // Doctor specific fields
    private String department;
    private String qualification;
    private Integer experience;
    private String hospitalName;
}

