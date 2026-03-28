import React, { useState } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../utils/api';
import './LandingPage.css';

const LandingChatbot = () => {
  const [messages, setMessages] = useState([
    { sender: 'bot', text: 'Hi! I am the SmartCare+ assistant. Ask me about medications, appointments, or general care.' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    const userMessage = input.trim();
    setMessages((prev) => [...prev, { sender: 'user', text: userMessage }]);
    setInput('');
    setLoading(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/public/chatbot/chat`, {
        message: userMessage
      });
      setMessages((prev) => [...prev, { sender: 'bot', text: response.data.response }]);
    } catch (error) {
      setMessages((prev) => [...prev, { sender: 'bot', text: 'I could not fetch an answer right now. Please try again shortly.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="landing-chatbot">
      <div className="chatbot-header">
        <span>Ask SmartCare+</span>
        <p>Powered by doctor-curated knowledge</p>
      </div>
      <div className="chatbot-messages">
        {messages.map((msg, index) => (
          <div key={index} className={`chat-message ${msg.sender}`}>
            {msg.text}
          </div>
        ))}
      </div>
      <form className="chatbot-input" onSubmit={handleSend}>
        <input
          type="text"
          placeholder="Ask a health question..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button type="submit" disabled={loading}>
          {loading ? '...' : 'Send'}
        </button>
      </form>
    </div>
  );
};

export default LandingChatbot;
