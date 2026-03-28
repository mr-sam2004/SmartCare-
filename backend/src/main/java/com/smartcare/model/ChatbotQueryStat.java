package com.smartcare.model;

import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDateTime;

@Entity
@Table(name = "ChatbotQueryStats")
@Data
public class ChatbotQueryStat {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "QueryStatID")
    private Integer queryStatId;

    @Column(name = "QueryText", nullable = false, length = 1000, unique = true)
    private String queryText;

    @Column(name = "QueryCount")
    private Integer queryCount = 1;

    @Column(name = "LastAskedAt")
    private LocalDateTime lastAskedAt;

    @PrePersist
    protected void onCreate() {
        if (lastAskedAt == null) {
            lastAskedAt = LocalDateTime.now();
        }
    }
}
