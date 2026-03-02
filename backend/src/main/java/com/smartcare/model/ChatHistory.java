package com.smartcare.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "ChatHistory")
@Data
public class ChatHistory {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ChatID")
    private Integer chatId;

    @Column(name = "UserID")
    private Integer userId;

    @Column(name = "Message", nullable = false, length = 2000)
    private String message;

    @Column(name = "Response", length = 2000)
    private String response;

    @Column(name = "IsFromUser")
    private Boolean isFromUser = true;

    @Column(name = "CreatedAt")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}

