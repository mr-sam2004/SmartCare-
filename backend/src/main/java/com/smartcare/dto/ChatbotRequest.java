package com.smartcare.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class ChatbotRequest {
    @NotBlank(message = "Message is required")
    @Size(max = 1000, message = "Message too long")
    private String message;
}
