package com.smartcare.service;

import com.smartcare.model.ChatbotKnowledge;
import com.smartcare.model.ChatbotQueryStat;
import com.smartcare.repository.ChatbotKnowledgeRepository;
import com.smartcare.repository.ChatbotQueryStatRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

@Service
public class ChatbotService {

    @Autowired
    private ChatbotKnowledgeRepository chatbotKnowledgeRepository;

    @Autowired
    private ChatbotQueryStatRepository chatbotQueryStatRepository;

    private static final String DEFAULT_RESPONSE = "I'm here to help with medication and general health questions. Please consult a doctor for clinical decisions.";

    public String generateResponse(String rawMessage) {
        String normalizedQuery = rawMessage == null ? "" : rawMessage.trim().toLowerCase();

        if (!normalizedQuery.isBlank()) {
            ChatbotQueryStat stat = chatbotQueryStatRepository.findByQueryText(normalizedQuery)
                    .orElseGet(() -> {
                        ChatbotQueryStat newStat = new ChatbotQueryStat();
                        newStat.setQueryText(normalizedQuery);
                        newStat.setQueryCount(0);
                        return newStat;
                    });
            stat.setQueryCount((stat.getQueryCount() == null ? 0 : stat.getQueryCount()) + 1);
            stat.setLastAskedAt(LocalDateTime.now());
            chatbotQueryStatRepository.save(stat);
        }

        List<ChatbotKnowledge> knowledgeList = normalizedQuery.isBlank()
                ? chatbotKnowledgeRepository.findAll()
                : chatbotKnowledgeRepository.searchByQuestionOrKeywords(normalizedQuery);

        if (knowledgeList.isEmpty()) {
            knowledgeList = chatbotKnowledgeRepository.findAll();
        }

        for (ChatbotKnowledge knowledge : knowledgeList) {
            String question = knowledge.getQuestion() == null ? "" : knowledge.getQuestion().toLowerCase();
            String keywords = knowledge.getKeywords() == null ? "" : knowledge.getKeywords().toLowerCase();

            boolean questionMatch = !question.isBlank() && (normalizedQuery.contains(question) || question.contains(normalizedQuery));
            boolean keywordMatch = !keywords.isBlank() && Arrays.stream(keywords.split(","))
                    .map(String::trim)
                    .filter(part -> !part.isBlank())
                    .anyMatch(part -> normalizedQuery.contains(part));

            if (questionMatch || keywordMatch) {
                return knowledge.getAnswer();
            }
        }

        return DEFAULT_RESPONSE;
    }
}
