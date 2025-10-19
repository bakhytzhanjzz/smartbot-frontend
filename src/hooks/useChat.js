// src/hooks/useChat.js

import { useState, useEffect, useRef } from 'react';
import { chatAPI, ChatWebSocket } from '../utils/api';

export const useChat = (applicationId) => {
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [error, setError] = useState(null);
  const wsRef = useRef(null);

  useEffect(() => {
    if (!applicationId) return;

    // Load initial messages
    loadMessages();

    // Setup WebSocket
    wsRef.current = new ChatWebSocket(applicationId, handleWebSocketMessage);
    wsRef.current.connect();

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [applicationId]);

  const loadMessages = async () => {
    try {
      const response = await chatAPI.getMessages(applicationId);
      setMessages(response.data);
      
      // Check if chat is completed
      const lastMessage = response.data[response.data.length - 1];
      if (lastMessage?.is_final) {
        setIsCompleted(true);
      }
    } catch (err) {
      setError(err.message);
      console.error('Error loading messages:', err);
    }
  };

  const handleWebSocketMessage = (data) => {
    if (data.type === 'bot_message') {
      setIsTyping(true);
      
      setTimeout(() => {
        setMessages(prev => [...prev, {
          id: Date.now(),
          sender: 'bot',
          text: data.message,
          timestamp: new Date().toISOString(),
          is_final: data.is_final
        }]);
        setIsTyping(false);
        
        if (data.is_final) {
          setIsCompleted(true);
        }
      }, 1000);
    }
  };

  const sendMessage = async (text) => {
    if (!text.trim() || isCompleted) return;

    // Add user message
    const userMessage = {
      id: Date.now(),
      sender: 'user',
      text: text.trim(),
      timestamp: new Date().toISOString()
    };
    setMessages(prev => [...prev, userMessage]);
    setIsTyping(true);

    try {
      const response = await chatAPI.sendMessage(applicationId, text);
      
      // Add bot response
      setTimeout(() => {
        setMessages(prev => [...prev, {
          id: Date.now() + 1,
          sender: 'bot',
          text: response.data.bot_response,
          timestamp: new Date().toISOString(),
          is_final: response.data.is_final
        }]);
        setIsTyping(false);
        
        if (response.data.is_final) {
          setIsCompleted(true);
        }
      }, 1500);
    } catch (err) {
      setError(err.message);
      setIsTyping(false);
      console.error('Error sending message:', err);
    }
  };

  return {
    messages,
    isTyping,
    isCompleted,
    error,
    sendMessage
  };
};
