package com.smartcare.repository;

import com.smartcare.model.ChatbotKnowledge;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ChatbotKnowledgeRepository extends JpaRepository<ChatbotKnowledge, Integer> {
    List<ChatbotKnowledge> findByCategory(String category);

    @Query("SELECT k FROM ChatbotKnowledge k WHERE LOWER(k.question) LIKE LOWER(CONCAT('%', :query, '%')) OR LOWER(COALESCE(k.keywords, '')) LIKE LOWER(CONCAT('%', :query, '%'))")
    List<ChatbotKnowledge> searchByQuestionOrKeywords(@Param("query") String query);
}

