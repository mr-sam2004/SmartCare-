package com.smartcare.repository;

import com.smartcare.model.Medication;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface MedicationRepository extends JpaRepository<Medication, Integer> {
    List<Medication> findByPatientId(Integer patientId);
    List<Medication> findByPatientIdAndStatus(Integer patientId, String status);
    List<Medication> findByStatusAndScheduledTimeBefore(String status, java.time.LocalTime time);
}

