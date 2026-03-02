package com.smartcare.repository;

import com.smartcare.model.EmergencyLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface EmergencyLogRepository extends JpaRepository<EmergencyLog, Integer> {
    List<EmergencyLog> findByStatus(String status);
    List<EmergencyLog> findByPatientId(Integer patientId);
}

