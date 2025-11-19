// src/components/ChatBox.jsx
import React, { useEffect, useState, useRef } from 'react';
import { connectToChat, sendMessage, disconnectChat } from '../services/chatSocket';
import { getMessagesByRoom } from '../services/messages';
import { Input, Button, Space, Spin, Tooltip, Tag } from 'antd';
import { SendOutlined, SmileOutlined } from '@ant-design/icons';
import EmojiPicker from 'emoji-picker-react';
import { useAuth } from '../context/AuthContext';
import '../styles/chatbox.css';

const { TextArea } = Input;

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

  const token = user?.token || localStorage.getItem('accessToken') || localStorage.getItem('token');

  useEffect(() => {
    if (!isLoading) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading]);

  const loadMoreMessages = async () => {
    if (isLoading || !hasMoreMessages || !room) return;
    setIsLoading(true);
    try {
      const nextPage = currentPage + 1;
      const res = await getMessagesByRoom(room.roomID, nextPage, 10);
      if (res.code === 200) {
        const newMessages = res.result.messages;
        if (newMessages.length > 0) {
          setMessages(prev => [...newMessages.reverse(), ...prev]);
          setCurrentPage(nextPage);
          setHasMoreMessages(!res.result.isLastPage);
        } else {
          setHasMoreMessages(false);
        }
      }
    } catch (err) {
      console.error('Error loading more messages:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleScroll = (e) => {
    const { scrollTop } = e.target;
    if (scrollTop === 0 && hasMoreMessages && !isLoading) {
      loadMoreMessages();
    }
  };

  const onEmojiClick = (emojiData) => {
    setInput(prev => prev + emojiData.emoji);
    setShowEmojiPicker(false);
  };

  useEffect(() => {
    if (!room) return;

    setMessages([]);
    setCurrentPage(0);
    setHasMoreMessages(true);

    const fetchInitialMessages = async () => {
      try {
        const res = await getMessagesByRoom(room.roomID, 0, 10);
        if (res.code === 200) {
          setMessages(res.result.messages.reverse());
          setHasMoreMessages(!res.result.isLastPage);
        }
      } catch (err) {
        console.error('Error fetching initial messages:', err);
      }
    };

    fetchInitialMessages();

    if (token) {
      connectToChat(room.roomID, (newMessage) => {
        setMessages(prev => [...prev, newMessage]);
      }, token);
    }

    return () => {
      disconnectChat();
      setMessages([]);
      setCurrentPage(0);
      setHasMoreMessages(true);
    };
  }, [room, token]);

  const handleSend = () => {
    if (input.trim() === '' || !token) return;
    sendMessage(room.roomID, input, token);
    setInput('');
  };

  return (
    <div className="chat-box">
      <div
        className="chat-messages"
        ref={messagesContainerRef}
        onScroll={handleScroll}
      >
        {isLoading && (
          <div className="load-more-messages">
            <Spin size="small" /> Đang tải tin nhắn cũ...
          </div>
        )}

        {messages.map((m, i) => {
          const isMine = m.accountID === accountID;
          const showSender = i === 0 || messages[i - 1]?.accountID !== m.accountID;

          return (
            <div
              key={m.messageID || i}
              className={`message-wrapper ${isMine ? 'mine' : 'other'}`}
            >
              <div className="message-content">
                {showSender && (
                  <div className="sender-tag">
                    <Tag
                      color={isMine ? '#1677ff' : '#52c41a'}
                      style={{
                        fontWeight: 600,
                        fontSize: 14,
                        padding: '2px 8px',
                        borderRadius: 12,
                      }}
                    >
                      {isMine ? 'Bạn' : m.sender}
                    </Tag>
                  </div>
                )}

                <div className={`message-bubble ${isMine ? 'mine' : 'other'}`}>
                  <div className="message-text">{m.content}</div>
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Ô nhập - TO, ĐẸP */}
      <div className="chat-input-area">
        <Space.Compact style={{ width: '100%' }}>
          <TextArea
            autoSize={{ minRows: 1, maxRows: 5 }}
            placeholder="Nhập tin nhắn..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend())}
            style={{
              borderRadius: 32,
              fontSize: 18,
              padding: '16px 20px',
              minHeight: 56,
            }}
          />
          <Tooltip title="Emoji">
            <Button
              type="text"
              size="large"
              icon={<SmileOutlined style={{ fontSize: 24 }} />}
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              style={{
                borderRadius: 32,
                width: 56,
                height: 56,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            />
          </Tooltip>
          <Button
            type="primary"
            size="large"
            icon={<SendOutlined style={{ fontSize: 22 }} />}
            onClick={handleSend}
            disabled={!input.trim()}
            style={{
              borderRadius: 32,
              width: 56,
              height: 56,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 600,
            }}
          />
        </Space.Compact>

        {showEmojiPicker && (
          <div className="emoji-picker-wrapper">
            <EmojiPicker onEmojiClick={onEmojiClick} />
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatBox;