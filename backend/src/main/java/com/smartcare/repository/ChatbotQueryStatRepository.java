package com.smartcare.repository;

import com.smartcare.model.ChatbotQueryStat;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ChatbotQueryStatRepository extends JpaRepository<ChatbotQueryStat, Integer> {
    Optional<ChatbotQueryStat> findByQueryText(String queryText);

    List<ChatbotQueryStat> findTop10ByOrderByQueryCountDescLastAskedAtDesc();
}
