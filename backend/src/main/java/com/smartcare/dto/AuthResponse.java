package com.smartcare.dto;

import lombok.Data;

@Data
public class AuthResponse {
    private String token;
    private String role;
    private Integer userId;
    private String fullName;
    private String message;
}

