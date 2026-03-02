package com.smartcare.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "EmergencyContacts")
@Data
public class EmergencyContact {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ContactID")
    private Integer contactId;

    @Column(name = "PatientID")
    private Integer patientId;

    @Column(name = "ContactName", nullable = false)
    private String contactName;

    @Column(name = "Relationship")
    private String relationship;

    @Column(name = "Phone", nullable = false)
    private String phone;

    @Column(name = "CreatedAt")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}

