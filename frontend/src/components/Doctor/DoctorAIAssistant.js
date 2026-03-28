import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../../utils/api';
import '../Patient/PatientModules.css';

const DoctorAIAssistant = () => {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [knowledge, setKnowledge] = useState([]);
  const [showKnowledgeForm, setShowKnowledgeForm] = useState(false);
  const [knowledgeForm, setKnowledgeForm] = useState({
    question: '',
    answer: '',
    category: '',
    keywords: ''
  });

  useEffect(() => {
    fetchKnowledge();
  }, []);

  const fetchKnowledge = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/doctor/chatbot/knowledge`);
      setKnowledge(response.data);
    } catch (error) {
      console.error('Error fetching knowledge:', error);
    }
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage = { text: inputMessage, isUser: true };
    setMessages([...messages, userMessage]);
    setInputMessage('');

    try {
      const response = await axios.post(`${API_BASE_URL}/doctor/chatbot/chat`, {
        message: inputMessage
      });
      setMessages([...messages, userMessage, { text: response.data.response, isUser: false }]);
    } catch (error) {
      setMessages([...messages, userMessage, { text: 'Error getting response', isUser: false }]);
    }
  };

  const handleAddKnowledge = async () => {
    if (!knowledgeForm.question || !knowledgeForm.answer) {
      alert('Please fill all fields');
      return;
    }

    try {
      await axios.post(`${API_BASE_URL}/doctor/chatbot/knowledge`, knowledgeForm);
      setKnowledgeForm({ question: '', answer: '', category: '', keywords: '' });
      setShowKnowledgeForm(false);
      fetchKnowledge();
      alert('Knowledge added successfully');
    } catch (error) {
      alert('Error adding knowledge');
    }
  };

  const handleUpdateKnowledge = async (item) => {
    const question = prompt('Update question', item.question);
    if (question === null) return;
    const answer = prompt('Update answer', item.answer);
    if (answer === null) return;
    const category = prompt('Update category', item.category || '');
    if (category === null) return;
    const keywords = prompt('Update keywords (comma separated)', item.keywords || '');
    if (keywords === null) return;

    try {
      await axios.put(`${API_BASE_URL}/doctor/chatbot/knowledge/${item.knowledgeId}`, {
        ...item,
        question,
        answer,
        category,
        keywords
      });
      fetchKnowledge();
      alert('Knowledge updated successfully');
    } catch (error) {
      alert('Error updating knowledge');
    }
  };

  return (
    <div className="module-container">
      <div className="module-header">
        <h1 className="page-title">AI Assistant</h1>
        <button className="btn-primary" onClick={() => setShowKnowledgeForm(!showKnowledgeForm)}>
          {showKnowledgeForm ? 'Cancel' : 'Add Knowledge'}
        </button>
      </div>

      {showKnowledgeForm && (
        <div className="form-container" style={{ marginBottom: '24px' }}>
          <h2>Add Chatbot Knowledge</h2>
          <div className="form-group">
            <label>Question</label>
            <input
              type="text"
              value={knowledgeForm.question}
              onChange={(e) => setKnowledgeForm({ ...knowledgeForm, question: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Answer</label>
            <textarea
              value={knowledgeForm.answer}
              onChange={(e) => setKnowledgeForm({ ...knowledgeForm, answer: e.target.value })}
              rows="4"
            />
          </div>
          <div className="form-group">
            <label>Category</label>
            <input
              type="text"
              value={knowledgeForm.category}
              onChange={(e) => setKnowledgeForm({ ...knowledgeForm, category: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Keywords (comma separated)</label>
            <input
              type="text"
              value={knowledgeForm.keywords}
              onChange={(e) => setKnowledgeForm({ ...knowledgeForm, keywords: e.target.value })}
              placeholder="fever, tablet, night"
            />
          </div>
          <button className="btn-primary" onClick={handleAddKnowledge}>Add Knowledge</button>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
        <div className="form-container">
          <h2>Chat Interface</h2>
          <div style={{ 
            height: '400px', 
            overflowY: 'auto', 
            border: '1px solid var(--border-color)', 
            padding: '16px',
            marginBottom: '16px',
            borderRadius: '8px',
            background: '#f9f9f9'
          }}>
            {messages.length === 0 ? (
              <p style={{ color: 'var(--text-light)', textAlign: 'center' }}>
                Start a conversation with the AI assistant...
              </p>
            ) : (
              messages.map((msg, idx) => (
                <div
                  key={idx}
                  style={{
                    marginBottom: '12px',
                    padding: '12px',
                    borderRadius: '8px',
                    background: msg.isUser ? 'var(--primary-blue)' : 'white',
                    color: msg.isUser ? 'white' : 'var(--text-dark)',
                    textAlign: msg.isUser ? 'right' : 'left',
                    marginLeft: msg.isUser ? '20%' : '0',
                    marginRight: msg.isUser ? '0' : '20%'
                  }}
                >
                  {msg.text}
                </div>
              ))
            )}
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Type your message..."
              style={{ flex: 1, padding: '12px', borderRadius: '6px', border: '2px solid var(--border-color)' }}
            />
            <button className="btn-primary" onClick={handleSendMessage}>Send</button>
          </div>
        </div>

        <div className="form-container">
          <h2>Knowledge Base</h2>
          <div style={{ maxHeight: '500px', overflowY: 'auto' }}>
            {knowledge.map(item => (
              <div key={item.knowledgeId} style={{ 
                padding: '12px', 
                marginBottom: '12px', 
                background: 'var(--light-blue)',
                borderRadius: '8px'
              }}>
                <p><strong>Q:</strong> {item.question}</p>
                <p><strong>A:</strong> {item.answer}</p>
                {item.category && <p><small>Category: {item.category}</small></p>}
                {item.keywords && <p><small>Keywords: {item.keywords}</small></p>}
                <button className="btn-outline" onClick={() => handleUpdateKnowledge(item)} style={{ marginTop: '8px' }}>
                  Edit
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorAIAssistant;

