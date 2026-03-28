import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../../utils/api';
import '../Patient/PatientModules.css';

const AdminAILogs = () => {
  const [chatHistory, setChatHistory] = useState([]);
  const [knowledge, setKnowledge] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [chatRes, knowledgeRes, statsRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/admin/chat-history`),
        axios.get(`${API_BASE_URL}/admin/chatbot/knowledge`),
        axios.get(`${API_BASE_URL}/admin/chatbot/stats`)
      ]);
      setChatHistory(chatRes.data);
      setKnowledge(knowledgeRes.data);
      setStats(statsRes.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  const handleEditKnowledge = async (item) => {
    const question = prompt('Update question', item.question);
    if (question === null) return;
    const answer = prompt('Update answer', item.answer);
    if (answer === null) return;
    const category = prompt('Update category', item.category || '');
    if (category === null) return;
    const keywords = prompt('Update keywords (comma separated)', item.keywords || '');
    if (keywords === null) return;

    try {
      await axios.put(`${API_BASE_URL}/admin/chatbot/knowledge/${item.knowledgeId}`, {
        ...item,
        question,
        answer,
        category,
        keywords
      });
      fetchData();
    } catch (error) {
      alert('Failed to update knowledge');
    }
  };

  const handleDeleteKnowledge = async (knowledgeId) => {
    if (!window.confirm('Delete this knowledge item?')) return;
    try {
      await axios.delete(`${API_BASE_URL}/admin/chatbot/knowledge/${knowledgeId}`);
      fetchData();
    } catch (error) {
      alert('Failed to delete knowledge');
    }
  };

  return (
    <div className="module-container">
      <h1 className="page-title">AI Logs & Knowledge</h1>

      {stats && (
        <div className="form-container" style={{ marginBottom: '24px' }}>
          <h2 style={{ marginBottom: '12px' }}>Usage Statistics</h2>
          <p><strong>Total Messages:</strong> {stats.totalMessages}</p>
          <p><strong>Knowledge Items:</strong> {stats.totalKnowledgeItems}</p>
          <p><strong>Unique Queries:</strong> {stats.uniqueQueries}</p>
          {stats.topQueries?.length > 0 && (
            <div style={{ marginTop: '10px' }}>
              <strong>Top Repeated Queries:</strong>
              {stats.topQueries.map((query, idx) => (
                <div key={idx} style={{ marginTop: '6px' }}>
                  {idx + 1}. {query.query} ({query.count})
                </div>
              ))}
            </div>
          )}
        </div>
      )}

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
                {item.keywords && <p><small>Keywords: {item.keywords}</small></p>}
                <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                  <button className="btn-secondary" onClick={() => handleEditKnowledge(item)}>Edit</button>
                  <button className="btn-danger" onClick={() => handleDeleteKnowledge(item.knowledgeId)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAILogs;

