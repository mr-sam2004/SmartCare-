package com.smartcare.repository;

import com.smartcare.model.ChatbotKnowledge;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ChatbotKnowledgeRepository extends JpaRepository<ChatbotKnowledge, Integer> {
    List<ChatbotKnowledge> findByCategory(String category);
}

