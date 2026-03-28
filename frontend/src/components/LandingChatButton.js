import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../utils/api';
import { FaRobot, FaTimes } from 'react-icons/fa';
import './LandingChatButton.css';

const LandingChatButton = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { sender: 'bot', text: 'Hi! I am the SmartCare+ assistant. Ask anything about healthcare, medications, or appointments.' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const toggleChat = () => setIsOpen((prev) => !prev);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    const userMessage = input.trim();
    setMessages((prev) => [...prev, { sender: 'user', text: userMessage }]);
    setInput('');
    setLoading(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/public/chatbot/chat`, { message: userMessage });
      setMessages((prev) => [...prev, { sender: 'bot', text: response.data.response }]);
    } catch (error) {
      setMessages((prev) => [...prev, { sender: 'bot', text: 'Unable to fetch an answer right now. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="landing-chat-button">
      {isOpen ? (
        <div className="chat-floating-panel">
          <div className="chat-floating-header">
            <div>
              <strong>SmartCare+ Live Assistant</strong>
              <p>Doctor-curated answers</p>
            </div>
            <button onClick={toggleChat}>
              <FaTimes />
            </button>
          </div>
          <div className="chat-floating-body">
            {messages.map((msg, index) => (
              <div key={index} className={`chatbubble ${msg.sender}`}>
                {msg.text}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
          <form className="chat-floating-input" onSubmit={handleSend}>
            <input
              type="text"
              placeholder="Ask a question…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" disabled={loading}>
              {loading ? '...' : 'Send'}
            </button>
          </form>
        </div>
      ) : (
        <button className="chat-floating-toggle" onClick={toggleChat}>
          <FaRobot />
          <span>Need help? Chat with us</span>
        </button>
      )}
    </div>
  );
};

export default LandingChatButton;
