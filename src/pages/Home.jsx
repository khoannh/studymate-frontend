// src/pages/Home.jsx
import React, { useState } from 'react';
import { Layout, Typography, Card, Button, Row, Col, Image, Space } from 'antd';
import { PlusOutlined, TeamOutlined } from '@ant-design/icons';
import Header from '../components/Header';
import RoomList from '../components/RoomList';
import CreateRoomModal from '../components/CreateRoomModal';
import { useAuth } from '../context/AuthContext';
import '../styles/home.css';

const { Content } = Layout;
const { Title, Paragraph } = Typography; // Thay Text bằng Paragraph để có ngữ nghĩa tốt hơn

const Home = () => {
  const [showCreate, setShowCreate] = useState(false);
  const [refreshSignal, setRefreshSignal] = useState(0);
  const { requireLogin } = useAuth();

  const handleRoomCreated = () => {
    setRefreshSignal((v) => v + 1);
  };

  const handleCreateClick = () => {
    requireLogin(() => {
      setShowCreate(true);
    });
  };

  return (
    <Layout className="studymate-layout" style={{ background: '#fff', minHeight: '100vh' }}>
      {/* 🔹 Header */}
      <Header />

      {/* 🔹 Main Content */}
      <Content style={{ padding: '40px 60px' }}>
        {/* ======= Phần tiêu đề trang nổi bật (ĐÃ CẬP NHẬT) ======= */}
        <div className="home-title-section">
          <Title level={1} className="home-title-text">
            StudyMate
          </Title>
          <Paragraph className="home-slogan-text">
            Nền tảng kết nối – học tập – phát triển cùng nhau 🚀
          </Paragraph>
        </div>

        {/* ======= Thẻ chào mừng (GIỮ NGUYÊN) ======= */}
        <Card
          variant="borderless"
          style={{
            borderRadius: 16,
            boxShadow: '0 6px 24px rgba(0,0,0,0.05)',
            marginBottom: 48,
            overflow: 'hidden',
          }}
          styles={{ body:{ padding: 32 } }}
          className="welcome-card" // Thêm class để hover
        >
          <Row align="middle" gutter={[32, 32]}>
            <Col xs={24} md={14}>
              <Title level={3} style={{ color: '#1677ff', marginBottom: 16 }}>
                Chào mừng bạn đến với StudyMate!
              </Title>
              <Paragraph style={{ fontSize: 16 }}>
                StudyMate là nền tảng giúp bạn <strong>học nhóm, trao đổi kiến thức và cộng tác hiệu quả</strong>.
                Tham gia hoặc tạo phòng học riêng, chia sẻ ý tưởng, và cùng nhau tiến bộ mỗi ngày.
              </Paragraph>
              <Paragraph style={{ fontSize: 16 }}>
                Dù bạn là học sinh, sinh viên hay người đi làm muốn học thêm, StudyMate giúp bạn
                <strong> duy trì động lực, tập trung</strong> và <strong>kết nối</strong> với những người có cùng mục tiêu. 💪
              </Paragraph>
              <Space size="middle" style={{ marginTop: 24 }}>
                <Button
                  type="primary"
                  shape="round"
                  size="large"
                  icon={<PlusOutlined />}
                  onClick={handleCreateClick}
                  className="btn-custom-orange"
                >
                  Tạo phòng học
                </Button>
                {/* <Button
                  type="default"
                  shape="round"
                  size="large"
                  icon={<TeamOutlined />}
                  className="btn-outline-secondary"
                >
                  Khám phá phòng học
                </Button> */}
              </Space>
            </Col>

            <Col xs={24} md={10} style={{ textAlign: 'center' }}>
              <Image
                preview={false}
                width={200}
                src="src\assets\logo.png"
                alt="Minh họa nhóm học tập"
                className="welcome-img"
              />
            </Col>
          </Row>
        </Card>

        {/* ======= Danh sách phòng (GIỮ NGUYÊN) ======= */}
        <RoomList refreshSignal={refreshSignal} />
      </Content>

      {/* 🔹 Modal Tạo Phòng (GIỮ NGUYÊN) */}
      <CreateRoomModal
        open={showCreate}
        onCancel={() => setShowCreate(false)}
        onRoomCreated={handleRoomCreated}
      />
    </Layout>
  );
};

export default Home;