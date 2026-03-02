package com.smartcare.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "EmergencyLogs")
@Data
public class EmergencyLog {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "EmergencyID")
    private Integer emergencyId;

    @Column(name = "PatientID")
    private Integer patientId;

    @Column(name = "EmergencyType")
    private String emergencyType;

    @Column(name = "Description")
    private String description;

    @Column(name = "AmbulanceRequested")
    private Boolean ambulanceRequested = false;

    @Column(name = "Status")
    private String status = "Active";

    @Column(name = "RespondedBy")
    private Integer respondedBy;

    @Column(name = "RespondedAt")
    private LocalDateTime respondedAt;

    @Column(name = "CreatedAt")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}

