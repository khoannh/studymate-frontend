import React, { useState, useEffect } from 'react';
import '../styles/roomlayout.css';
import Header from '../components/Header';
import MyRoomSidebar from '../components/MyRoomSidebar';
import { Button, Spinner } from 'react-bootstrap';
import logoImage from '../assets/logo.png';
import { getRoomById, leaveRoom } from '../services/rooms';
import { useParams, useNavigate } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import ChatBox from '../components/ChatBox';
import RoomDocumentModal from '../components/RoomDocumentModal';
import RoomMembersModal from '../components/RoomMembersModal';
import RoomScheduleModal from '../components/RoomScheduleModal';
import QuizModal from '../components/QuizModal';
import WhiteboardModal from '../components/WhiteboardModal';
import TrustScoreModal from '../components/TrustScoreModal';

const RoomLayout = () => {
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [loadingRoom, setLoadingRoom] = useState(false);
  const { roomId } = useParams(); // lấy roomId từ URL
  const navigate = useNavigate();
  const toast = useToast();
  const [showDocsModal, setShowDocsModal] = useState(false); // modal tài liệu
  const [showMembersModal, setShowMembersModal] = useState(false); //modal thành viên
  const [showScheduleModal, setShowScheduleModal] = useState(false); //modal schedule
  const [showQuizModal, setShowQuizModal] = useState(false); // modal quiz
  const [showWhiteboardModal, setShowWhiteboardModal] = useState(false); // modal whiteboard
  const [showTrustScoreModal, setShowTrustScoreModal] = useState(false); // modal trust score

  // check có phải chủ phòng hay không
  const storedUser = JSON.parse(localStorage.getItem("studymate_user"));
  const currentUser = storedUser ? storedUser : null;



  const handleSelectRoom = async (id) => {
    navigate(`/room/${id}`);
  };

  // Tự động load thông tin phòng khi có roomId trong URL
  useEffect(() => {
    const fetchRoom = async () => {
      if (!roomId) return;
      setLoadingRoom(true);
      setSelectedRoom(null);
      try {
        const res = await getRoomById(roomId);
        if (res && res.code === 200 && res.result) {
          const room = res.result;
          // Check if room is inactive
          const isActive = room.active !== undefined ? room.active : room.isActive;
          if (!isActive) {
            toast.showToast({
              message: 'Phòng này đã bị vô hiệu hóa. Vui lòng quay lại sau.',
              variant: 'warning',
              duration: 5000,
            });
            // Still set room to show info, but user can only leave
            setSelectedRoom(room);
          } else {
            setSelectedRoom(room);
          }
        } else {
          console.warn('Không tìm thấy phòng hoặc lỗi API:', res);
        }
      } catch (err) {
        console.error('Lỗi khi lấy thông tin phòng:', err);
        toast.showToast({
          message: 'Không thể tải thông tin phòng',
          variant: 'danger',
        });
      } finally {
        setLoadingRoom(false);
      }
    };

    fetchRoom();
  }, [roomId, toast]);

  // Rời phòng
  const handleLeaveRoom = async () => {
    if (!selectedRoom) return;
    if (!window.confirm(`Bạn có chắc muốn rời phòng "${selectedRoom.roomName}" không?`)) return;

    try {
      const res = await leaveRoom(selectedRoom.roomID);
      if (res.code === 200) {
        toast.showToast({ message: res.message || 'Rời phòng thành công!', variant: 'success' });
        setSelectedRoom(null);
        navigate('/room');
      } else {
        toast.showToast({ message: res.message || 'Không thể rời phòng', variant: 'danger' });
      }
    } catch (err) {
      toast.error('Đã xảy ra lỗi khi rời phòng');
      console.error(err);
    }
  };

  return (
    <div className="room-container">
      <Header />

      <div className="room-body p-3">
        {/* THANH BÊN TRÁI (Danh sách phòng của tôi) */}
        <div className="room-column card p-0">
          <MyRoomSidebar onSelectRoom={handleSelectRoom} />
        </div>

        {/* CỘT GIỮA (Chat chính) */}
        <main className="chat-column card p-3 d-flex flex-column">
          {loadingRoom ? (
            <div className="d-flex justify-content-center align-items-center flex-grow-1">
              <Spinner animation="border" variant="primary" />
            </div>
          ) : selectedRoom ? (
            <>
              {(() => {
                const isActive = selectedRoom.active !== undefined ? selectedRoom.active : selectedRoom.isActive;
                return (
                  <>
                    {!isActive && (
                      <div className="alert alert-warning mb-3" role="alert" style={{ borderRadius: '12px', border: '2px solid #ffc107' }}>
                        <div className="d-flex align-items-center">
                          <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24" className="me-2">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                          </svg>
                          <div>
                            <strong>Phòng đã bị vô hiệu hóa</strong>
                            <p className="mb-0" style={{ fontSize: '0.9rem' }}>Phòng này đã bị admin vô hiệu hóa. Bạn vẫn có thể rời phòng nhưng không thể sử dụng các tính năng khác.</p>
                          </div>
                        </div>
                      </div>
                    )}
                    <div className="chat-header text-center mb-3 fw-bold fs-5 text-primary">
                      {selectedRoom.roomName}
                      {!isActive && (
                        <span className="badge bg-warning text-dark ms-2">Đã vô hiệu hóa</span>
                      )}
                    </div>

                    {isActive ? (
                      <ChatBox room={selectedRoom} />
                    ) : (
                      <div className="d-flex flex-column align-items-center justify-content-center flex-grow-1 text-muted" style={{ minHeight: '400px' }}>
                        <svg width="64" height="64" fill="none" stroke="currentColor" viewBox="0 0 24 24" className="mb-3" style={{ opacity: 0.5 }}>
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                        </svg>
                        <h6 className="fw-bold">Phòng đã bị vô hiệu hóa</h6>
                        <p className="text-center">Phòng này đã bị admin vô hiệu hóa. Vui lòng quay lại sau.</p>
                      </div>
                    )}
                  </>
                );
              })()}
            </>
          ) : (
            <div className="welcome d-flex flex-column align-items-center justify-content-center flex-grow-1 text-muted">
              <img
                src={logoImage}
                alt="Welcome"
                className="welcome-img mb-3"
              />
              <h6 className="fw-bold text-secondary">Chào mừng đến với StudyMate!</h6>
              <p className="small">Hãy chọn một phòng ở bên trái để bắt đầu trò chuyện.</p>
            </div>
          )}
        </main>
        {/* CỘT BÊN PHẢI (Thông tin phòng + Tiện ích) */}
        <aside className="right-column card p-3">
          {selectedRoom ? (
            <>
              <div className="room-info">
                <h6 className="fw-bold text-secondary mb-3">Thông tin phòng</h6>

                <div className="room-info-box">
                  <div className="room-info-item">
                    <span className="label">Tên phòng</span>
                    <span className="value">{selectedRoom.roomName}</span>
                  </div>
                  <div className="room-info-item">
                    <span className="label">Chủ đề</span>
                    <span className="value">{selectedRoom.topic}</span>
                  </div>
                  <div className="room-info-item">
                    <span className="label">Mô tả</span>
                    <span className="value text-muted">{selectedRoom.roomDescription}</span>
                  </div>
                  <div className="room-info-item">
                    <span className="label">Số thành viên</span>
                    <span className="value">{selectedRoom.numberOfMembers}</span>
                  </div>
                </div>


              </div>



              {/* 🔧 TIỆN ÍCH */}
              <div className="room-utilities">
                <h6 className="fw-bold text-secondary mb-3">Tiện ích</h6>
                <div className="utilities-grid">
                  {/* 📄 Tài liệu trực tuyến */}
                  {(() => {
                    const isActive = selectedRoom.active !== undefined ? selectedRoom.active : selectedRoom.isActive;
                    return (
                      <>
                        <div
                          className={`utility-item ${!isActive ? 'disabled' : ''}`}
                          onClick={() => isActive && setShowDocsModal(true)}
                          title={!isActive ? "Phòng đã bị vô hiệu hóa" : "Tài liệu trực tuyến"}
                          style={!isActive ? { opacity: 0.5, cursor: 'not-allowed' } : {}}
                        >
                          <i className="bi bi-folder2-open text-primary"></i>
                          <span>Tài liệu</span>
                        </div>

                        <div
                          className={`utility-item ${!isActive ? 'disabled' : ''}`}
                          title={!isActive ? "Phòng đã bị vô hiệu hóa" : "Bảng trắng"}
                          onClick={() => isActive && setShowWhiteboardModal(true)}
                          style={!isActive ? { opacity: 0.5, cursor: 'not-allowed' } : {}}
                        >
                          <i className="bi bi-brush text-success"></i>
                          <span>Bảng trắng</span>
                        </div>


                        <div
                          className={`utility-item ${!isActive ? 'disabled' : ''}`}
                          title={!isActive ? "Phòng đã bị vô hiệu hóa" : "Lịch học"}
                          onClick={() => isActive && setShowScheduleModal(true)}
                          style={!isActive ? { opacity: 0.5, cursor: 'not-allowed' } : {}}
                        >
                          <i className="bi bi-calendar-week text-info"></i>
                          <span>Lịch học</span>
                        </div>


                        <div
                          className={`utility-item ${!isActive ? 'disabled' : ''}`}
                          title={!isActive ? "Phòng đã bị vô hiệu hóa" : "Quiz ôn tập"}
                          onClick={() => isActive && setShowQuizModal(true)}
                          style={!isActive ? { opacity: 0.5, cursor: 'not-allowed' } : {}}
                        >
                          <i className="bi bi-question-circle text-warning"></i>
                          <span>Quiz ôn tập</span>
                        </div>


                        <div
                          className={`utility-item ${!isActive ? 'disabled' : ''}`}
                          title={!isActive ? "Phòng đã bị vô hiệu hóa" : "Trust Score - Bảng điểm tin cậy"}
                          onClick={() => isActive && setShowTrustScoreModal(true)}
                          style={!isActive ? { opacity: 0.5, cursor: 'not-allowed' } : {}}
                        >
                          <i className="bi bi-trophy text-warning"></i>
                          <span>Trust Score</span>
                        </div>
                      </>
                    );
                  })()}

                  <div
                    className="utility-item"
                    title="Thành viên trong phòng"
                    onClick={() => setShowMembersModal(true)}
                  >
                    <i className="bi bi-people text-purple"></i>
                    <span>Thành viên</span>
                  </div>
                </div>

                <Button
                  variant="custom-orange"
                  className="w-100 rounded-pill mt-3 fw-semibold"
                  onClick={handleLeaveRoom}
                >
                  Rời phòng
                </Button>
              </div>

              {/* Modal tài liệu */}
              <RoomDocumentModal
                show={showDocsModal}
                onHide={() => setShowDocsModal(false)}
                roomId={selectedRoom.roomID || selectedRoom.id}
              />
              {/* Modal thành viên */}
              <RoomMembersModal
                show={showMembersModal}
                onHide={() => setShowMembersModal(false)}
                roomId={selectedRoom.roomID || selectedRoom.id}
                isOwner={currentUser && selectedRoom && currentUser.username === selectedRoom.ownerName}
                currentUser={currentUser}
              />

              {/* Modal schedule */}
              <RoomScheduleModal
                show={showScheduleModal}
                onHide={() => setShowScheduleModal(false)}
                roomId={selectedRoom.roomID || selectedRoom.id}
              />
              {/* Modal quiz */}
              <QuizModal
                show={showQuizModal}
                onHide={() => setShowQuizModal(false)}
                roomId={selectedRoom?.roomID || selectedRoom?.id}
              />
              {/* modal whiteboard */}
              <WhiteboardModal
                show={showWhiteboardModal}
                onHide={() => setShowWhiteboardModal(false)}
              />
              {/* modal trust score */}
              <TrustScoreModal
                show={showTrustScoreModal}
                onHide={() => setShowTrustScoreModal(false)}
                roomId={selectedRoom?.roomID || selectedRoom?.id}
              />




            </>
          ) : (
            <div className="text-center text-muted mt-5 small">
              Chưa chọn phòng nào.
            </div>
          )}
        </aside>

      </div>
    </div>
  );
};

export default RoomLayout;
