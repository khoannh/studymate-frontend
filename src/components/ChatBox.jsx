import React, { useEffect, useState, useRef } from 'react';
import { connectToChat, sendMessage, disconnectChat } from '../services/chatSocket';
import { getMessagesByRoom } from '../services/messages';
import { Button } from 'react-bootstrap';
import '../styles/chatbox.css';
import { useAuth } from '../context/AuthContext';
import EmojiPicker from 'emoji-picker-react'; 

const ChatBox = ({ room }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [currentPage, setCurrentPage] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [hasMoreMessages, setHasMoreMessages] = useState(true);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const accountID = JSON.parse(localStorage.getItem('accountID'));
  const { user } = useAuth() || {};

  // SỬA LỖI: Thống nhất cách lấy token
  const token = user?.token || localStorage.getItem('accessToken') || localStorage.getItem('token');

  // Auto scroll xuống cuối khi có tin nhắn mới (chỉ khi không đang load more)
  useEffect(() => {
    if (!isLoading) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading]);

  // Load more messages khi scroll lên đầu
  const loadMoreMessages = async () => {
    if (isLoading || !hasMoreMessages || !room) return;
    
    setIsLoading(true);
    try {
      const nextPage = currentPage + 1;
      const res = await getMessagesByRoom(room.roomID, nextPage, 10);
      
      if (res.code === 200) {
        const newMessages = res.result.messages;
        if (newMessages.length > 0) {
          // Thêm tin nhắn cũ vào đầu danh sách
          setMessages(prev => [...newMessages.reverse(), ...prev]);
          setCurrentPage(nextPage);
          setHasMoreMessages(!res.result.isLastPage);
        } else {
          setHasMoreMessages(false);
        }
      }
    } catch (err) {
      console.error('❌ Error loading more messages:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle scroll để load more
  const handleScroll = (e) => {
    const { scrollTop } = e.target;
    if (scrollTop === 0 && hasMoreMessages && !isLoading) {
      loadMoreMessages();
    }
  };
  
  // 👇 Khi chọn emoji
  const onEmojiClick = (emojiData) => {
    setInput((prev) => prev + emojiData.emoji);
  };

  // Khi user click vào room
  useEffect(() => {
    if (!room) return;

    // Reset state khi chuyển room
    setMessages([]);
    setCurrentPage(0);
    setHasMoreMessages(true);

    // Lấy tin nhắn đầu tiên (10 tin nhắn mới nhất)
    const fetchInitialMessages = async () => {
      try {
        const res = await getMessagesByRoom(room.roomID, 0, 10);
        if (res.code === 200) {
          setMessages(res.result.messages.reverse()); // Reverse để hiển thị từ cũ đến mới
          setHasMoreMessages(!res.result.isLastPage);
        }
      } catch (err) {
        console.error('❌ Error fetching initial messages:', err);
      }
    };

    fetchInitialMessages();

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
      setCurrentPage(0);
      setHasMoreMessages(true);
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
      <div 
        className="chat-messages flex-grow-1 overflow-auto mb-3"
        ref={messagesContainerRef}
        onScroll={handleScroll}
      >
        {/* Loading indicator khi đang load more */}
        {isLoading && (
          <div className="text-center py-2">
            <div className="spinner-border spinner-border-sm" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <span className="ms-2">Đang tải tin nhắn cũ...</span>
          </div>
        )}
        
        {/* Hiển thị tin nhắn */}
        {messages.map((m, i) => {
          const isMine = m.accountID === accountID;

          return (
            <div
              key={m.messageID || i}
              className={`chat-message d-flex mb-2 ${isMine ? 'justify-content-end' : 'justify-content-start'}`}
            >
              <div
                className={`chat-bubble ${isMine ? 'mine' : 'other'}`}
              >
                <div className="chat-sender fw-semibold mb-1">
                  {isMine ? 'Bạn' : m.sender}
                </div>
                <div className="chat-content">{m.content}</div>
              </div>
            </div>
          );
        })}
        
        {/* Scroll anchor */}
        <div ref={messagesEndRef} />
      </div>


      {/* Ô nhập tin nhắn */}
      <div className="chat-input d-flex align-items-center position-relative">
        <Button
          variant="light"
          className="me-2 rounded-circle emoji-btn"
          onClick={() => setShowEmojiPicker(!showEmojiPicker)}
        >
          😊
        </Button>

        <input
          type="text"
          className="form-control rounded-pill"
          placeholder="Nhập tin nhắn..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
        />

        <Button variant="success" className="ms-2 rounded-pill px-4" onClick={handleSend}>
          <i className="bi bi-send-fill"></i>
        </Button>

        {showEmojiPicker && (
          <div className="emoji-picker position-absolute bottom-100 start-0 mb-2">
            <EmojiPicker onEmojiClick={onEmojiClick} />
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatBox;