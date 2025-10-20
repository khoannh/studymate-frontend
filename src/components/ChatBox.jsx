import React, { useEffect, useState, useRef } from 'react';
import { connectToChat, sendMessage, disconnectChat } from '../services/chatSocket';
import { getMessagesByRoom } from '../services/messages';
import { Button } from 'react-bootstrap';
import '../styles/chatbox.css';
import { useAuth } from '../context/AuthContext';

const ChatBox = ({ room }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);
  const accountID = JSON.parse(localStorage.getItem('accountID'));
  const { user } = useAuth() || {};
  
  // SỬA LỖI: Thống nhất cách lấy token
  const token = user?.token || localStorage.getItem('accessToken') || localStorage.getItem('token');

  // Auto scroll xuống cuối khi có tin nhắn mới
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Khi user click vào room
  useEffect(() => {
    if (!room) return;

    // Lấy tin nhắn cũ
    const fetchMessages = async () => {
      try {
        const res = await getMessagesByRoom(room.roomID);
        if (res.code === 200) {
          setMessages(res.result.messages);
        }
      } catch (err) {
        console.error('❌ Error fetching messages:', err);
      }
    };

    fetchMessages();

    // ✅ Kết nối WebSocket với error handling tốt hơn
    if (token) {
      connectToChat(room.roomID, (newMessage) => {
        setMessages((prev) => [...prev, newMessage]);
      }, token);
    } else {
      console.error('❌ No token available for WebSocket connection');
    }

    // Rời room thì ngắt kết nối
    return () => {
      disconnectChat();
      setMessages([]);
    };
  }, [room, token]); // thêm token vào dependency

  // Gửi tin nhắn với validation
  const handleSend = () => {
    if (input.trim() === '') return;
    if (!token) {
      console.error('❌ No token available for sending message');
      return;
    }
    sendMessage(room.roomID, input, token);
    setInput('');
  };

  return (
    <div className="chat-box d-flex flex-column h-100 p-3">
      {/* Danh sách tin nhắn */}
      <div className="chat-messages flex-grow-1 overflow-auto mb-3">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`d-flex mb-2 ${
              m.accountID === accountID ? 'justify-content-end' : 'justify-content-start'
            }`}
          >
            <div
              className={`p-2 px-3 rounded-3 ${
                m.accountID === accountID ? 'bg-success text-white' : 'bg-light text-dark'
              }`}
              style={{ maxWidth: '70%' }}
            >
              <div className="fw-semibold small">{m.sender}</div>
              <div>{m.content}</div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Ô nhập tin nhắn */}
      <div className="chat-input d-flex">
        <input
          type="text"
          className="form-control rounded-pill"
          placeholder="Nhập tin nhắn..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
        />
        <Button
          variant="success"
          className="ms-2 rounded-pill px-4"
          onClick={handleSend}
        >
          <i className="bi bi-send-fill"></i>
        </Button>
      </div>
    </div>
  );
};

export default ChatBox;