import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../Patient/PatientModules.css';

const AdminAILogs = () => {
  const [chatHistory, setChatHistory] = useState([]);
  const [knowledge, setKnowledge] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [chatRes, knowledgeRes] = await Promise.all([
        axios.get('http://localhost:8080/api/admin/chat-history'),
        axios.get('http://localhost:8080/api/admin/chatbot/knowledge')
      ]);
      setChatHistory(chatRes.data);
      setKnowledge(knowledgeRes.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="module-container">
      <h1 className="page-title">AI Logs & Knowledge</h1>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        <div className="table-container">
          <h2 style={{ marginBottom: '16px' }}>Chat History</h2>
          <div style={{ maxHeight: '600px', overflowY: 'auto' }}>
            {chatHistory.map(chat => (
              <div key={chat.chatId} style={{ 
                padding: '12px', 
                marginBottom: '12px', 
                background: chat.isFromUser ? 'var(--light-blue)' : 'var(--light-green)',
                borderRadius: '8px'
              }}>
                <p><strong>{chat.isFromUser ? 'User' : 'Bot'}:</strong> {chat.message}</p>
                {chat.response && <p><strong>Response:</strong> {chat.response}</p>}
                <p><small>{new Date(chat.createdAt).toLocaleString()}</small></p>
              </div>
            ))}
          </div>
        </div>

        <div className="table-container">
          <h2 style={{ marginBottom: '16px' }}>Knowledge Base</h2>
          <div style={{ maxHeight: '600px', overflowY: 'auto' }}>
            {knowledge.map(item => (
              <div key={item.knowledgeId} style={{ 
                padding: '12px', 
                marginBottom: '12px', 
                background: 'white',
                borderRadius: '8px',
                border: '1px solid var(--border-color)'
              }}>
                <p><strong>Q:</strong> {item.question}</p>
                <p><strong>A:</strong> {item.answer}</p>
                {item.category && <p><small>Category: {item.category}</small></p>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAILogs;

