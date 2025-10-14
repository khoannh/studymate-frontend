import React, { useState } from 'react';
import '../styles/RoomLayout.css';
import Header from '../components/Header';
import MyRoomSidebar from '../components/MyRoomSidebar';
import { Button } from 'react-bootstrap';
import logoImage from '../assets/logo.png';
import { getRoomById } from '../services/rooms';
import { Spinner } from 'react-bootstrap';
import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const RoomLayout = () => {
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [loadingRoom, setLoadingRoom] = useState(false);
  const { roomId } = useParams(); // lấy roomId từ URL
  const navigate = useNavigate();

   const handleSelectRoom = async (id) => {
    navigate(`/room/${id}`); // ✅ đổi URL khi click
  };

  // tự động load room khi có roomId trong URL
  useEffect(() => {
    const fetchRoom = async () => {
      if (!roomId) return;
      setLoadingRoom(true);
      setSelectedRoom(null);
      try {
        const res = await getRoomById(roomId);
        if (res && res.code === 200 && res.result) {
          setSelectedRoom(res.result);
        } else {
          console.warn('Room not found or API returned error:', res);
        }
      } catch (err) {
        console.error('Error fetching room details:', err);
      } finally {
        setLoadingRoom(false);
      }
    };

    fetchRoom();
  }, [roomId]);

  return (
    <div className="room-container">
      <Header />

      <div className="room-body p-3">
        {/* SIDEBAR */}
        <div className="room-column card p-0">
          <MyRoomSidebar onSelectRoom={handleSelectRoom} />
        </div>

        {/* MAIN CHAT */}
         <main className="chat-column card p-3 d-flex flex-column">
          {loadingRoom ? (
            <div className="d-flex justify-content-center align-items-center flex-grow-1">
              <Spinner animation="border" variant="primary" />
            </div>
          ) : selectedRoom ? (
            <>
              <div className="chat-header text-center mb-3 fw-bold fs-5 text-primary">
                {selectedRoom.roomName}
              </div>

              <div className="chat-messages flex-grow-1 mb-3">
                <div className="chat-bubble other">
                  Welcome to {selectedRoom.roomName}!
                </div>
              </div>

              <div className="chat-input d-flex">
                <input
                  type="text"
                  className="form-control rounded-pill"
                  placeholder="Type your message..."
                />
                <Button
                  variant="custom-orange"
                  className="ms-2 rounded-pill px-4"
                >
                  <i className="bi bi-send-fill"></i>
                </Button>
              </div>
            </>
          ) : (
            <div className="welcome d-flex flex-column align-items-center justify-content-center flex-grow-1 text-muted">
              <img
                src={logoImage}
                alt="Welcome"
                className="welcome-img mb-3"
              />
              <h6 className="fw-bold text-secondary">Welcome to StudyMate!</h6>
              <p className="small">Select a room from the left to start chatting.</p>
            </div>
          )}
        </main>

        {/* RIGHT PANEL */}
        <aside className="right-column card p-3">
          {selectedRoom ? (
            <div className="room-info">
              <h6 className="fw-bold text-secondary mb-3">Room Info</h6>
              <ul className="list-unstyled small mb-3">
                <li>
                  <strong>Name:</strong> {selectedRoom.roomName}
                </li>
                <li>
                  <strong>Topic:</strong> {selectedRoom.topic}
                </li>
                <li>
                  <strong>Description:</strong> {selectedRoom.roomDescription}
                </li>
                <li>
                  <strong>Max Members:</strong> {selectedRoom.maxNumberOfMembers}
                </li>
                <li>
                  <strong>Created:</strong>{" "}
                  {new Date(selectedRoom.createdAt).toLocaleString()}
                </li>
              </ul>
              <Button variant="custom-orange" className="w-100 rounded-pill">
                Leave Room
              </Button>
            </div>
          ) : (
            <div className="text-center text-muted mt-5 small">
              No room selected.
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

export default RoomLayout;
