package com.smartcare.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "Reports")
@Data
public class Report {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ReportID")
    private Integer reportId;

    @Column(name = "PatientID")
    private Integer patientId;

    @Column(name = "ReportName", nullable = false)
    private String reportName;

    @Column(name = "Category")
    private String category;

    @Column(name = "FilePath", nullable = false)
    private String filePath;

    @Column(name = "FileType")
    private String fileType;

    @Column(name = "UploadedAt")
    private LocalDateTime uploadedAt;

    @Column(name = "UploadedBy")
    private Integer uploadedBy;

    @PrePersist
    protected void onCreate() {
        uploadedAt = LocalDateTime.now();
    }
}

