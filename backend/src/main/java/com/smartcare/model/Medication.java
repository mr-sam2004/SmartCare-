package com.smartcare.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Entity
@Table(name = "Medications")
@Data
public class Medication {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "MedicationID")
    private Integer medicationId;

    @Column(name = "PatientID")
    private Integer patientId;

    @Column(name = "DoctorID")
    private Integer doctorId;

    @Column(name = "MedicineName", nullable = false)
    private String medicineName;

    @Column(name = "Dosage")
    private String dosage;

    @Column(name = "Type")
    private String type;

    @Column(name = "Frequency")
    private String frequency;

    @Column(name = "ScheduledTime")
    private LocalTime scheduledTime;

    @Column(name = "Status")
    private String status = "Pending";

    @Column(name = "TakenAt")
    private LocalDateTime takenAt;

    @Column(name = "CreatedAt")
    private LocalDateTime createdAt;

    @Column(name = "UpdatedAt")
    private LocalDateTime updatedAt;

    @Column(name = "IsMissedAlertSent")
    private Boolean isMissedAlertSent = false;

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
