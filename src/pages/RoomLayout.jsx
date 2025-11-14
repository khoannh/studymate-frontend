import React, { useState, useEffect } from 'react';
import '../styles/RoomLayout.css';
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
          setSelectedRoom(res.result);
        } else {
          console.warn('Không tìm thấy phòng hoặc lỗi API:', res);
        }
      } catch (err) {
        console.error('Lỗi khi lấy thông tin phòng:', err);
      } finally {
        setLoadingRoom(false);
      }
    };

    fetchRoom();
  }, [roomId]);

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
              <div className="chat-header text-center mb-3 fw-bold fs-5 text-primary">
                {selectedRoom.roomName}
              </div>

              <ChatBox room={selectedRoom} />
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
                  <div
                    className="utility-item"
                    onClick={() => setShowDocsModal(true)}
                    title="Tài liệu trực tuyến"
                  >
                    <i className="bi bi-folder2-open text-primary"></i>
                    <span>Tài liệu</span>
                  </div>

                  <div
                    className="utility-item"
                    title="Bảng trắng"
                    onClick={() => setShowWhiteboardModal(true)}
                  >
                    <i className="bi bi-brush text-success"></i>
                    <span>Bảng trắng</span>
                  </div>


                  <div
                    className="utility-item"
                    title="Lịch học"
                    onClick={() => setShowScheduleModal(true)}
                  >
                    <i className="bi bi-calendar-week text-info"></i>
                    <span>Lịch học</span>
                  </div>


                  <div
                    className="utility-item"
                    title="Quiz ôn tập"
                    onClick={() => setShowQuizModal(true)}
                  >
                    <i className="bi bi-question-circle text-warning"></i>
                    <span>Quiz ôn tập</span>
                  </div>


                  <div className="utility-item" title="Bảng điểm (sắp có)">
                    <i className="bi bi-bar-chart-line text-danger"></i>
                    <span>Bảng điểm</span>
                  </div>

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
