// src/components/RoomList.jsx
import React, { useEffect, useState, useRef } from 'react';
import {
  Row,
  Col,
  Card,
  Button,
  Spin,
  Modal,
  Pagination,
  Typography,
  Space,
  Tag,
  Divider,
  Input,
  Form,
  Radio,
} from 'antd';
import {
  GlobalOutlined,
  LockFilled,
  TeamOutlined,
  CloseOutlined,
  RightOutlined,
  LeftOutlined,
  UserOutlined,
  CalendarOutlined,
} from '@ant-design/icons';
import { useToast } from '../context/ToastContext';
import { getRooms, getRoomById, joinRoom } from '../services/rooms';
import '../styles/roomdetailmodal.css';
import { useAuth } from '../context/AuthContext';

const { Title, Text } = Typography;

const RoomList = ({ refreshSignal = 0 }) => {
  const [rooms, setRooms] = useState([]); // raw rooms từ API
  const [loading, setLoading] = useState(true);

  const [filteredRooms, setFilteredRooms] = useState([]); // rooms sau khi filter/search
  // --- Thêm state cho search và filter ---
  const [searchValue, setSearchValue] = useState('');
  const [filterAccess, setFilterAccess] = useState('all'); // 'all' | 'public' | 'private'
  const [page, setPage] = useState(0); // NB: giữ page ở đây để phân trang filteredRooms
  const [size] = useState(9);
  const [totalPages, setTotalPages] = useState(0); // thực ra không cần dùng cho rooms gốc nữa
  const [totalElements, setTotalElements] = useState(0); // thực ra không cần dùng cho rooms gốc nữa

  const toast = useToast();
  const { requireLogin } = useAuth();

  const [showModal, setShowModal] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);

  const mountedRef = useRef(false);

  // --- NEW: control for password modal (private rooms) ---
  const [pwModalOpen, setPwModalOpen] = useState(false);
  const [pwRoomId, setPwRoomId] = useState(null);
  const [pwRoomInfo, setPwRoomInfo] = useState(null); // optional metadata (like roomName)
  const [pwSubmitting, setPwSubmitting] = useState(false);
  const [pwForm] = Form.useForm(); // <-- hook at top component level (OK)

  // Fetch rooms
  const fetchRooms = async () => {
    setLoading(true);
    try {
      const resp = await getRooms({ page: 0, size: 500 }); // lấy nhiều để front lọc (nếu backend trả về đủ)
      if (resp && (resp.code === 0 || resp.code === 200)) {
        const result = resp.result || {};
        setRooms(result.content || []);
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

  // Open room modal (detail)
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
      } catch (e) {
        toast.showToast({ message: 'Lỗi khi lấy chi tiết phòng', variant: 'danger' });
        setShowModal(false);
      } finally {
        setModalLoading(false);
      }
    });
  };

  // doJoin: call API
  const doJoin = async (roomId, roomPassword = null) => {
  if (showModal) setModalLoading(true);
  else setLoading(true);

  try {
    const resp = await joinRoom(roomId, roomPassword);
    if (resp?.code === 0 || resp?.code === 200) {
      toast.showToast({
        message: resp.message || 'Tham gia phòng thành công!',
        variant: 'success',
      });
      if (showModal) setShowModal(false);
      if (pwModalOpen) setPwModalOpen(false);
      await fetchRooms(); // Refresh the list after joining
      return resp;
    } else {
      // ❌ KHÔNG throw nữa
      toast.showToast({
        message: resp?.message || 'Không thể tham gia phòng',
        variant: 'danger',
      });
      return resp; // trả về cho có, không gây lỗi
    }
  } catch (e) {
    // ❌ KHÔNG rethrow
    toast.showToast({
      message: e.message || 'Đã xảy ra lỗi khi tham gia phòng',
      variant: 'danger',
    });
    return null;
  } finally {
    if (showModal) setModalLoading(false);
    else setLoading(false);
  }
};


  // handleJoinRoom: public joins immediately, private opens pw modal
  const handleJoinRoom = (roomId, isPublic, roomMeta = null, isActive = true) => {
    if (!isActive) {
      toast.showToast({
        message: 'Phòng này đã bị vô hiệu hóa. Không thể tham gia.',
        variant: 'warning',
      });
      return;
    }
    requireLogin(async () => {
      if (isPublic) {
        try {
          await doJoin(roomId, null);
        } catch {
        }
        return;
      }

      // Private room: open controlled password modal
      setPwRoomId(roomId);
      setPwRoomInfo(roomMeta || null);
      pwForm.resetFields();
      setPwModalOpen(true);
    });
  };

  // submit password modal
  const submitPasswordModal = async () => {
    try {
      const values = await pwForm.validateFields();
      const password = values.roomPassword;
      setPwSubmitting(true);
      try {
        await doJoin(pwRoomId, password);
        // success: doJoin will close modal and refresh
      } catch (e) {
        // keep modal open (doJoin already toasts)
        // rethrow to stop processing if needed
      } finally {
        setPwSubmitting(false);
      }
    } catch (validationErr) {
      // validation failed - do nothing (antd will show message)
    }
  };

  // Filter và search ở client:
  useEffect(() => {
    let filtered = [...rooms];
    if (searchValue) {
      // search không phân biệt hoa thường
      const keyword = searchValue.trim().toLowerCase();
      filtered = filtered.filter(r => (r.roomName || r.name || '').toLowerCase().includes(keyword));
    }
    if (filterAccess !== 'all') {
      const isPublic = filterAccess === 'public';
      filtered = filtered.filter(r => !!r.public === isPublic);
    }
    setTotalElements(filtered.length);
    setTotalPages(Math.ceil(filtered.length / size));
    setFilteredRooms(filtered);
    setPage(0); // reset về trang đầu mỗi khi search/filter
  }, [rooms, searchValue, filterAccess, size]);

  // Handler cho search và filter
  const handleSearch = (value) => {
    setSearchValue(value);
  };

  const handleFilterChange = (value) => {
    setFilterAccess(value);
  };

  useEffect(() => {
    mountedRef.current = true;
    fetchRooms();
    return () => {
      mountedRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!mountedRef.current) return;
    fetchRooms();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshSignal]);

  const handlePageChange = (newPageOneBased) => {
    const newPage = newPageOneBased - 1;
    if (newPage >= 0 && newPage < totalPages && newPage !== page && !loading) {
      setPage(newPage);
    }
  };

  return (
    <>
      {/* Thanh search và filter */}
      <div style={{ marginBottom: 32, display: 'flex', gap: 16, alignItems: 'center',justifyContent: 'center', flexWrap: 'wrap', }}>
        <Input.Search
          allowClear
          placeholder="Tìm phòng theo tên..."
          value={searchValue}
          onChange={e => setSearchValue(e.target.value)}
          onSearch={handleSearch}
          style={{ maxWidth: 300 }}
        />
        <Radio.Group
          value={filterAccess}
          onChange={e => handleFilterChange(e.target.value)}
        >
          <Radio.Button value="all">Tất cả</Radio.Button>
          <Radio.Button value="public">Công khai</Radio.Button>
          <Radio.Button value="private">Riêng tư</Radio.Button>
        </Radio.Group>
      </div>
      <Row gutter={[32, 32]}>
        {loading ? (
          <div style={{ width: '100%', textAlign: 'center', padding: 48 }}>
            <Spin size="large" />
          </div>
        ) : filteredRooms.length === 0 ? (
          <div style={{ width: '100%', textAlign: 'center', padding: 48 }}>Chưa có phòng nào.</div>
        ) : (
          filteredRooms.slice(page * size, page * size + size).map((r) => (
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
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <Title level={4} style={{ margin: 0 }}>{r.roomName || r.name}</Title>
                      {!(r.active !== undefined ? r.active : r.isActive) && (
                        <Tag color="warning" style={{ margin: 0 }}>Đã vô hiệu hóa</Tag>
                      )}
                    </div>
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
                  <Button size="large" onClick={() => openRoomModal(r.roomID || r.id || r.roomId)}>Xem chi tiết</Button>
                  <Button
                    type={r.joined ? 'default' : 'primary'}
                    size="large"
                    onClick={() => handleJoinRoom(r.roomID || r.id || r.roomId, r.public, { roomName: r.roomName }, r.active !== undefined ? r.active : r.isActive)}
                    disabled={r.joined || !(r.active !== undefined ? r.active : r.isActive)}
                    style={
                      r.joined
                        ? {
                          backgroundColor: '#e6f7e6',
                          borderColor: '#52c41a',
                          color: '#389e0d',
                          fontWeight: 600,
                        }
                        : !(r.active !== undefined ? r.active : r.isActive)
                        ? {
                          backgroundColor: '#f5f5f5',
                          borderColor: '#d9d9d9',
                          color: '#bfbfbf',
                        }
                        : {}
                    }
                  >
                    {r.joined ? 'Đã tham gia' : !(r.active !== undefined ? r.active : r.isActive) ? 'Đã vô hiệu hóa' : 'Tham gia'}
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

      {/* ===== Password Modal for private rooms (controlled) ===== */}
      <Modal
        title={<><LockFilled style={{ color: '#faad14', marginRight: 8 }} />Phòng riêng tư{pwRoomInfo?.roomName ? ` — ${pwRoomInfo.roomName}` : ''}</>}
        open={pwModalOpen}
        onCancel={() => { setPwModalOpen(false); pwForm.resetFields(); }}
        onOk={submitPasswordModal}
        okText="Tham gia"
        cancelText="Hủy"
        confirmLoading={pwSubmitting}
        centered
      >
        <Form form={pwForm} layout="vertical" name="pwForm">
          <Form.Item
            label="Mật khẩu phòng"
            name="roomPassword"
            rules={[{ required: true, message: 'Vui lòng nhập mật khẩu!' }]}
          >
            <Input.Password placeholder="Nhập mật khẩu phòng" />
          </Form.Item>
        </Form>
      </Modal>

      {/* ===== Detail Modal ===== */}
      <Modal
        open={showModal}
        onCancel={() => setShowModal(false)}
        footer={null}
        centered
        width={560}
        styles={{ body: { padding: 24 } }}
        closeIcon={<CloseOutlined style={{ fontSize: 16, color: '#8c8c8c' }} />}
      >
        {modalLoading ? (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <Spin size="large" />
            <Text type="secondary" style={{ display: 'block', marginTop: 16 }}>Đang tải chi tiết phòng...</Text>
          </div>
        ) : (
          selectedRoom && (
            <div style={{ lineHeight: 1.6 }}>
              <div style={{ marginBottom: 20 }}>
                <Space align="center" size={12} wrap>
                  <Title level={3} style={{ margin: 0, fontWeight: 600 }}>{selectedRoom.roomName || selectedRoom.name}</Title>
                  <Tag color={selectedRoom.public ? 'green' : 'volcano'} icon={selectedRoom.public ? <GlobalOutlined /> : <LockFilled />} style={{ fontWeight: 500 }}>
                    {selectedRoom.public ? 'Công khai' : 'Riêng tư'}
                  </Tag>
                  {!(selectedRoom.active !== undefined ? selectedRoom.active : selectedRoom.isActive) && (
                    <Tag color="warning" style={{ fontWeight: 500 }}>Đã vô hiệu hóa</Tag>
                  )}
                </Space>
              </div>

              <Divider style={{ margin: '16px 0' }} />

              <Row gutter={24}>
                <Col span={12}>
                  <Space direction="vertical" size={4}>
                    <Text type="secondary" strong>Chủ đề</Text>
                    <Text style={{ fontSize: 15, fontWeight: 500 }}>{selectedRoom.topic || 'Chưa có chủ đề'}</Text>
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
                      {selectedRoom.createdAt ? new Date(selectedRoom.createdAt).toLocaleString('vi-VN') : 'Không rõ'}
                    </Text>
                  </Space>
                </Col>
              </Row>

              <Divider style={{ margin: '20px 0' }} />

              <div style={{ marginBottom: 28 }}>
                <Text type="secondary" strong>Mô tả</Text>
                <div style={{ marginTop: 8, padding: 14, background: '#f8f9fa', borderRadius: 10, border: '1px solid #f0f0f0', minHeight: 60 }}>
                  <Text style={{ color: '#595959' }}>{selectedRoom.roomDescription || 'Không có mô tả.'}</Text>
                </div>
              </div>

              {!(selectedRoom.active !== undefined ? selectedRoom.active : selectedRoom.isActive) && (
                <div style={{ marginBottom: 20, padding: 12, background: '#fff7e6', border: '1px solid #ffd591', borderRadius: 8 }}>
                  <Text type="warning" strong>
                    ⚠️ Phòng này đã bị admin vô hiệu hóa. Không thể tham gia phòng.
                  </Text>
                </div>
              )}
              <div style={{ textAlign: 'right' }}>
                <Button
                  type={selectedRoom.joined ? 'default' : 'primary'}
                  size="large"
                  onClick={() => handleJoinRoom(selectedRoom.roomID || selectedRoom.id, selectedRoom.public, { roomName: selectedRoom.roomName }, selectedRoom.active !== undefined ? selectedRoom.active : selectedRoom.isActive)}
                  loading={modalLoading}
                  disabled={selectedRoom.joined || !(selectedRoom.active !== undefined ? selectedRoom.active : selectedRoom.isActive)}
                  style={{
                    borderRadius: 8,
                    fontWeight: 600,
                    minWidth: 140,
                    boxShadow: '0 2px 0 rgba(22, 119, 255, 0.1)',
                    ...(selectedRoom.joined ? { backgroundColor: '#e6f7e6', borderColor: '#52c41a', color: '#389e0d' } : {}),
                    ...(!(selectedRoom.active !== undefined ? selectedRoom.active : selectedRoom.isActive) ? { backgroundColor: '#f5f5f5', borderColor: '#d9d9d9', color: '#bfbfbf' } : {})
                  }}
                >
                  {selectedRoom.joined ? 'Đã tham gia' : !(selectedRoom.active !== undefined ? selectedRoom.active : selectedRoom.isActive) ? 'Đã vô hiệu hóa' : modalLoading ? 'Đang tham gia...' : 'Tham gia ngay'}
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
