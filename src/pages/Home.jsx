import { Container, Card, Button } from 'react-bootstrap';
import Header from '../components/Header';
import '../styles/home.css';
import RoomList from '../components/RoomList';
import { useState } from 'react';
import CreateRoomModal from '../components/CreateRoomModal';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const [showCreate, setShowCreate] = useState(false); // quản lý modal tạo phòng
  const [refreshSignal, setRefreshSignal] = useState(0); // tín hiệu reload danh sách phòng
  const { requireLogin } = useAuth(); 

  const handleRoomCreated = () => {
    // Sau khi tạo phòng thành công, yêu cầu RoomList load lại
    setRefreshSignal((v) => v + 1);
  };

    // 🧩 Xử lý khi nhấn "Tạo phòng"
  const handleCreateClick = () => {
    requireLogin(() => {
      setShowCreate(true);
    });
  };

  return (
    <div className="studystream-layout">
      <Header />

      <div className="content-area">
        <Container fluid>
          {/* ===== TIÊU ĐỀ TRANG ===== */}
          <div className="page-header text-center mb-4">
            <h1 className="page-title fw-bold">StudyMate</h1>
            <p className="text-muted">
              Nền tảng kết nối – học tập – phát triển cùng nhau 🚀
            </p>
          </div>

          {/* ===== THẺ CHÀO MỪNG ===== */}
          <Card className="welcome-card shadow-lg border-0 rounded-4 overflow-hidden mb-5">
            <div className="welcome-banner"></div>
            <Card.Body className="p-4">
              <div className="welcome-content d-flex flex-column flex-md-row align-items-center justify-content-between gap-3">
                <div className="welcome-text">
                  <h3 className="welcome-title fw-bold mb-3 text-primary">
                    Chào mừng bạn đến với StudyMate!
                  </h3>
                  <p className="welcome-description mb-2">
                    StudyMate là nền tảng giúp bạn <strong>học nhóm, trao đổi kiến thức và cộng tác hiệu quả</strong>.
                    Tham gia hoặc tạo phòng học riêng, chia sẻ ý tưởng, và cùng nhau tiến bộ mỗi ngày.
                  </p>
                  <p className="welcome-description mb-3">
                    Dù bạn là học sinh, sinh viên hay người đi làm muốn học thêm,
                    StudyMate giúp bạn <strong>duy trì động lực, tập trung</strong> và <strong>kết nối</strong> với những người có cùng mục tiêu. 💪
                  </p>
                  <div className="d-flex gap-2 mt-3">
                    <Button
                      variant="custom-orange"
                      className="rounded-pill px-4 py-2"
                      onClick={handleCreateClick}
                    >
                      <i className="bi bi-plus-circle me-2"></i>
                      Tạo phòng học
                    </Button>
                    <Button variant="outline-secondary" className="rounded-pill px-4 py-2">
                      <i className="bi bi-people me-2"></i>
                      Khám phá phòng học
                    </Button>
                  </div>
                </div>

                <div className="welcome-illustration text-center">
                  <img
                    src="https://cdn-icons-png.flaticon.com/512/1157/1157109.png"
                    alt="Minh họa nhóm học tập"
                    className="welcome-img img-fluid"
                    width="180"
                  />
                </div>
              </div>
            </Card.Body>
          </Card>

          {/* ===== DANH SÁCH PHÒNG ===== */}
          <RoomList refreshSignal={refreshSignal} />
        </Container>
      </div>

      {/* 🔹 Modal tạo phòng */}
      <CreateRoomModal
        show={showCreate}
        handleClose={() => setShowCreate(false)}
        onRoomCreated={handleRoomCreated}
      />
    </div>
  );
};

export default Home;
