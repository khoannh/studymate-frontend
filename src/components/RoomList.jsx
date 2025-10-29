// src/components/RoomList.jsx
import React, { useEffect, useState, useRef } from 'react';
import { Row, Col, Card, Button, Spin, Modal, Avatar, Pagination, Typography, Badge, Space, Tag, Divider } from 'antd';
import { GlobalOutlined, LockFilled, TeamOutlined, CloseOutlined, RightOutlined, UserOutlined , CalendarOutlined} from '@ant-design/icons';
import { useToast } from '../context/ToastContext';
import { getRooms, getRoomById, joinRoom } from '../services/rooms';
import '../styles/roomdetailmodal.css';
import { useAuth } from '../context/AuthContext';

const { Title, Text } = Typography;

const RoomList = ({ refreshSignal = 0 }) => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  const [page, setPage] = useState(0);
  const [size] = useState(9);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const toast = useToast();
  const { requireLogin } = useAuth();

  const [showModal, setShowModal] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);

  const mountedRef = useRef(false);

  // Fetch rooms
  const fetchRooms = async (requestedPage = 0) => {
    setLoading(true);
    try {
      const resp = await getRooms({ page: requestedPage, size });
      if (resp && (resp.code === 0 || resp.code === 200)) {
        const result = resp.result || {};
        setRooms(result.content || []);
        setTotalPages(result.totalPages ?? 0);
        setTotalElements(result.totalElements ?? 0);
      } else {
        toast.showToast({
          message: resp?.message || 'Lỗi khi lấy danh sách phòng',
          variant: 'warning',
        });
      }
    } catch (e) {
      toast.showToast({ message: 'Không thể kết nối đến máy chủ', variant: 'danger' });
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  };

  // Open room modal
  const openRoomModal = async (roomId) => {
    requireLogin(async () => {
      setShowModal(true);
      setModalLoading(true);
      setSelectedRoom(null);
      try {
        const resp = await getRoomById(roomId);
        if (resp?.code === 0 || resp?.code === 200) {
          setSelectedRoom(resp.result);
        } else {
          toast.showToast({ message: resp?.message || 'Không thể lấy thông tin phòng', variant: 'danger' });
          setShowModal(false);
        }
      } catch {
        toast.showToast({ message: 'Lỗi khi lấy chi tiết phòng', variant: 'danger' });
        setShowModal(false);
      } finally {
        setModalLoading(false);
      }
    });
  };

  // Join room
  const handleJoinRoom = (roomId) => {
    requireLogin(async () => {
      if (showModal) setModalLoading(true);
      else setLoading(true);

      try {
        const resp = await joinRoom(roomId);
        if (resp?.code === 0 || resp?.code === 200) {
          toast.showToast({ message: resp.message || 'Tham gia phòng thành công!', variant: 'success' });
          if (showModal) setShowModal(false);
          fetchRooms(page);
        } else {
          toast.showToast({ message: resp?.message || 'Không thể tham gia phòng', variant: 'danger' });
        }
      } catch {
        toast.showToast({ message: 'Đã xảy ra lỗi khi tham gia phòng', variant: 'danger' });
      } finally {
        if (showModal) setModalLoading(false);
        else setLoading(false);
      }
    });
  };

  useEffect(() => {
    mountedRef.current = true;
    fetchRooms(0);
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!mountedRef.current) return;
    setPage(0);
    fetchRooms(0);
  }, [refreshSignal]);

  const handlePageChange = (newPageOneBased) => {
    const newPage = newPageOneBased - 1;
    if (newPage >= 0 && newPage < totalPages && newPage !== page && !loading) {
      setPage(newPage);
      fetchRooms(newPage);
    }
  };

  return (
    <>
      <Row gutter={[32, 32]}>
        {loading ? (
          <div style={{ width: '100%', textAlign: 'center', padding: 48 }}>
            <Spin size="large" />
          </div>
        ) : rooms.length === 0 ? (
          <div style={{ width: '100%', textAlign: 'center', padding: 48 }}>Chưa có phòng nào.</div>
        ) : (
          rooms.map((r) => (
            <Col xs={24} sm={12} md={8} key={r.roomID || r.id || r.roomId}>
              <Card
                hoverable
                styles={{ body: { padding: 28 } }}
                style={{
                  borderRadius: 16,
                  boxShadow: '0 8px 20px rgba(0,0,0,0.08)',
                  transition: 'transform 0.2s ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateY(-4px)')}
                onMouseLeave={(e) => (e.currentTarget.style.transform = 'translateY(0)')}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 }}>
                  <div>
                    <Title level={4} style={{ margin: 0 }}>{r.roomName || r.name}</Title>
                    <Text type="secondary" style={{ fontSize: 14 }}>{r.topic || 'Chưa có chủ đề'}</Text>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 13, color: '#888', marginBottom: 8 }}>
                      {r.public ? (
                        <><GlobalOutlined style={{ marginRight: 6, fontSize: 16 }} />Công khai</>
                      ) : (
                        <><LockFilled style={{ marginRight: 6, fontSize: 16 }} />Riêng tư</>
                      )}
                    </div>

                    <div style={{ fontWeight: 600, fontSize: 14 }}>
                      <TeamOutlined style={{ color: '#52c41a', marginRight: 6, fontSize: 15 }} />
                      {(r.numberOfMembers ?? 0)}/{(r.maxNumberOfMembers ?? '-')}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16 }}>
                  <Button size="large" onClick={() => openRoomModal(r.roomID || r.id || r.roomId)}>
                    Xem chi tiết
                  </Button>
                  <Button type="primary" size="large" onClick={() => handleJoinRoom(r.roomID || r.id || r.roomId)}>
                    Tham gia
                  </Button>
                </div>
              </Card>
            </Col>
          ))
        )}
      </Row>

      {!loading && totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 28 }}>
          <Pagination
            current={page + 1}
            pageSize={size}
            total={totalElements}
            showSizeChanger={false}
            onChange={handlePageChange}
            showQuickJumper
            itemRender={(page, type, originalElement) => {
              if (type === 'prev') return <Button icon={<LeftOutlined />}>Trước</Button>;
              if (type === 'next') return <Button icon={<RightOutlined />}>Tiếp</Button>;
              return originalElement;
            }}
          />
        </div>
      )}

      {/* ===== MODAL CHI TIẾT PHÒNG - ĐÃ FIX THEO YÊU CẦU ===== */}
<Modal
  open={showModal}
  onCancel={() => setShowModal(false)}
  footer={null}
  centered
  width={560}
  styles={{
    body: { padding: 24 },
  }}
  closeIcon={
    <CloseOutlined style={{ fontSize: 16, color: '#8c8c8c' }} />
  }
>
  {modalLoading ? (
    <div style={{ textAlign: 'center', padding: '40px 0' }}>
      <Spin size="large" />
      <Text type="secondary" style={{ display: 'block', marginTop: 16 }}>
        Đang tải chi tiết phòng...
      </Text>
    </div>
  ) : (
    selectedRoom && (
      <div style={{ lineHeight: 1.6 }}>
        {/* Header */}
        <div style={{ marginBottom: 20 }}>
          <Space align="center" size={12}>
            <Title level={3} style={{ margin: 0, fontWeight: 600 }}>
              {selectedRoom.roomName || selectedRoom.name}
            </Title>
            <Tag
              color={selectedRoom.public ? 'green' : 'volcano'}
              icon={selectedRoom.public ? <GlobalOutlined /> : <LockFilled />}
              style={{ fontWeight: 500 }}
            >
              {selectedRoom.public ? 'Công khai' : 'Riêng tư'}
            </Tag>
          </Space>
        </div>

        <Divider style={{ margin: '16px 0' }} />

        {/* Thông tin - 2 cột */}
        <Row gutter={24}>
          <Col span={12}>
            <Space direction="vertical" size={4}>
              <Text type="secondary" strong>Chủ đề</Text>
              <Text style={{ fontSize: 15, fontWeight: 500 }}>
                {selectedRoom.topic || 'Chưa có chủ đề'}
              </Text>
            </Space>
          </Col>

          <Col span={12}>
            <Space direction="vertical" size={4}>
              <Text type="secondary" strong>Thành viên</Text>
              <Text style={{ fontSize: 15, fontWeight: 600, color: '#52c41a' }}>
                <TeamOutlined /> {selectedRoom.numberOfMembers ?? 0}/{selectedRoom.maxNumberOfMembers ?? '-'}
              </Text>
            </Space>
          </Col>

          <Col span={12} style={{ marginTop: 16 }}>
            <Space direction="vertical" size={4}>
              <Text type="secondary" strong>Chủ phòng</Text>
              <Text style={{ fontSize: 15 }}>
                <UserOutlined /> {selectedRoom.ownerName || 'Không rõ'}
              </Text>
            </Space>
          </Col>

          <Col span={12} style={{ marginTop: 16 }}>
            <Space direction="vertical" size={4}>
              <Text type="secondary" strong>Ngày tạo</Text>
              <Text style={{ fontSize: 15 }}>
                <CalendarOutlined style={{ marginRight: 6, color: '#1890ff' }} />
                {selectedRoom.createdAt
                  ? new Date(selectedRoom.createdAt).toLocaleDateString('vi-VN', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                  : 'Không rõ'}
              </Text>
            </Space>
          </Col>
        </Row>

        <Divider style={{ margin: '20px 0' }} />

        {/* Mô tả */}
        <div style={{ marginBottom: 28 }}>
          <Text type="secondary" strong>Mô tả</Text>
          <div
            style={{
              marginTop: 8,
              padding: 14,
              background: '#f8f9fa',
              borderRadius: 10,
              border: '1px solid #f0f0f0',
              minHeight: 60,
            }}
          >
            <Text style={{ color: '#595959' }}>
              {selectedRoom.roomDescription || 'Không có mô tả.'}
            </Text>
          </div>
        </div>

        {/* Nút hành động - CHỈ CÒN "Tham gia" */}
        <div style={{ textAlign: 'right' }}>
          <Button
            type="primary"
            size="large"
            onClick={() => handleJoinRoom(selectedRoom.roomID || selectedRoom.id)}
            loading={modalLoading}
            style={{
              borderRadius: 8,
              fontWeight: 600,
              minWidth: 140,
              boxShadow: '0 2px 0 rgba(22, 119, 255, 0.1)',
            }}
          >
            {modalLoading ? 'Đang tham gia...' : 'Tham gia ngay'}
          </Button>
        </div>
      </div>
    )
  )}
</Modal>
    </>
  );
};

export default RoomList;
