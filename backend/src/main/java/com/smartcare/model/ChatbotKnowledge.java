package com.smartcare.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "ChatbotKnowledge")
@Data
public class ChatbotKnowledge {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "KnowledgeID")
    private Integer knowledgeId;

    @Column(name = "Question", nullable = false, length = 500)
    private String question;

    @Column(name = "Answer", nullable = false, length = 2000)
    private String answer;

    @Column(name = "Category")
    private String category;

    @Column(name = "Keywords", length = 1000)
    private String keywords;

    @Column(name = "CreatedBy")
    private Integer createdBy;

    @Column(name = "CreatedAt")
    private LocalDateTime createdAt;

    @Column(name = "UpdatedAt")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}

