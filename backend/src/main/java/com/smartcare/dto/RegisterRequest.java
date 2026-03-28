package com.smartcare.dto;

import lombok.Data;
import java.util.Date;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

@Data
public class RegisterRequest {
    @NotBlank(message = "Full name is required")
    @Size(max = 100, message = "Full name too long")
    private String fullName;

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    @Pattern(regexp = "^$|^[0-9+\\-() ]{7,20}$", message = "Invalid phone format")
    private String phone;

    @Min(value = 0, message = "Age cannot be negative")
    @Max(value = 120, message = "Age exceeds realistic range")
    private Integer age;

    private Date dateOfBirth;

    @Pattern(regexp = "^$|Male|Female|Other", message = "Gender must be Male, Female, Other, or blank")
    private String gender;

    @NotBlank(message = "Password is required")
    @Size(min = 8, max = 64, message = "Password must be between 8 and 64 characters")
    private String password;

    @NotBlank(message = "Confirm password is required")
    private String confirmPassword;

    @NotBlank(message = "Role is required")
    @Pattern(regexp = "Patient|Doctor|Admin", message = "Role must be Patient, Doctor, or Admin")
    private String role;
    
    // Doctor specific fields
    private String department;
    private String qualification;
    private Integer experience;
    private String hospitalName;
}

