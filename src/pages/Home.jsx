import { Container, Card, Button } from 'react-bootstrap';
import Header from '../components/Header';
import '../styles/home.css';
import RoomList from '../components/RoomList';
import { useState } from 'react';
import CreateRoomModal from '../components/CreateRoomModal';


const Home = () => {
  const [showCreate, setShowCreate] = useState(false); // 🔹 quản lý trạng thái hiển thị modal
  const [refreshSignal, setRefreshSignal] = useState(0); // 🔁 tín hiệu để reload danh sách phòng
  // const [rooms, setRooms] = useState([]); // ✅ Quản lý danh sách phòng
  // const [loading, setLoading] = useState(true);

  // // 🔹 Gọi API lấy danh sách phòng khi load trang
  // const fetchRooms = async () => {
  //   setLoading(true);
  //   const res = await getAllRooms();
  //   if (res?.data) setRooms(res.data);
  //   setLoading(false);
  // };

  // useEffect(() => {
  //   fetchRooms();
  // }, []);

  const handleRoomCreated = () => {
    // Sau khi tạo room thành công, tăng tín hiệu để RoomList reload
    setRefreshSignal((v) => v + 1);
  };
  return (
    <div className="studystream-layout">
      <Header />

      <div className="content-area">
        <Container fluid>
          {/* ===== PAGE HEADER ===== */}
          <div className="page-header text-center mb-4">
            <h1 className="page-title fw-bold">StudyMate</h1>
            <p className="text-muted">
              Connect, collaborate, and grow together 🚀
            </p>
          </div>

          {/* ===== WELCOME CARD ===== */}
          <Card className="welcome-card shadow-lg border-0 rounded-4 overflow-hidden mb-5">
            <div className="welcome-banner"></div>
            <Card.Body className="p-4">
              <div className="welcome-content d-flex flex-column flex-md-row align-items-center justify-content-between gap-3">
                <div className="welcome-text">
                  <h3 className="welcome-title fw-bold mb-3 text-primary">
                    Welcome to StudyMate!
                  </h3>
                  <p className="welcome-description mb-2">
                    StudyMate is your go-to platform for <strong>group learning and collaboration</strong>.
                    Join or create your own study rooms, exchange ideas, and learn smarter together.
                  </p>
                  <p className="welcome-description mb-3">
                    Whether you're a student, a professional, or a lifelong learner,
                    our rooms help you stay motivated, focused, and connected with others on the same journey. 💪
                  </p>
                  <div className="d-flex gap-2 mt-3">
                    <Button
                      variant="custom-orange"
                      className="rounded-pill px-4 py-2"
                      onClick={() => setShowCreate(true)}
                    >
                      <i className="bi bi-plus-circle me-2"></i>
                      Create a Room
                    </Button>
                    <Button variant="outline-secondary" className="rounded-pill px-4 py-2">
                      <i className="bi bi-people me-2"></i>
                      Explore Rooms
                    </Button>
                  </div>
                </div>

                <div className="welcome-illustration text-center">
                  <img
                    src="https://cdn-icons-png.flaticon.com/512/1157/1157109.png"
                    alt="Study group illustration"
                    className="welcome-img img-fluid"
                    width="180"
                  />
                </div>
              </div>
            </Card.Body>
          </Card>

          {/* ===== ROOM LIST ===== */}
          <RoomList refreshSignal={refreshSignal} />
        </Container>
      </div>

      {/* 🔹 Modal tạo Room */}
      <CreateRoomModal
        show={showCreate}
        handleClose={() => setShowCreate(false)}
        onRoomCreated={handleRoomCreated}
      />
    </div>
  );
};

export default Home;
