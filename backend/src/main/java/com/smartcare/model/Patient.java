package com.smartcare.model;

import com.smartcare.config.AesAttributeConverter;
import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "Patients")
@Data
public class Patient {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "PatientID")
    private Integer patientId;

    @Column(name = "UserID")
    private Integer userId;

    @Column(name = "BloodGroup")
    private String bloodGroup;

    @Column(name = "Address")
    @Convert(converter = AesAttributeConverter.class)
    private String address;

    @Column(name = "PastDiseases", length = 2000)
    @Convert(converter = AesAttributeConverter.class)
    private String pastDiseases;

    @Column(name = "PreviousTreatments", length = 2000)
    @Convert(converter = AesAttributeConverter.class)
    private String previousTreatments;

    @Column(name = "ChronicConditions", length = 2000)
    @Convert(converter = AesAttributeConverter.class)
    private String chronicConditions;

    @Column(name = "Allergies", length = 2000)
    @Convert(converter = AesAttributeConverter.class)
    private String allergies;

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

