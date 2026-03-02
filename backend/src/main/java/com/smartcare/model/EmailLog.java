package com.smartcare.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "EmailLogs")
@Data
public class EmailLog {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "EmailLogID")
    private Integer emailLogId;

    @Column(name = "PatientID")
    private Integer patientId;

    @Column(name = "MedicationID")
    private Integer medicationId;

    @Column(name = "RecipientEmail", nullable = false)
    private String recipientEmail;

    @Column(name = "Subject")
    private String subject;

    @Column(name = "Body", length = 2000)
    private String body;

    @Column(name = "Status")
    private String status = "Sent";

    @Column(name = "SentAt")
    private LocalDateTime sentAt;

    @PrePersist
    protected void onCreate() {
        sentAt = LocalDateTime.now();
    }
}

