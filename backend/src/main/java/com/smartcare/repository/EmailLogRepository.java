package com.smartcare.repository;

import com.smartcare.model.EmailLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface EmailLogRepository extends JpaRepository<EmailLog, Integer> {
    List<EmailLog> findByPatientId(Integer patientId);

    List<EmailLog> findByPatientIdOrderBySentAtDesc(Integer patientId);
}

