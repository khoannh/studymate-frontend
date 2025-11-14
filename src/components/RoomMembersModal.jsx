import React, { useState, useEffect } from "react";
import {
  Modal,
  Table,
  Button,
  Spin,
  Input,
  Typography,
  Space,
  message,
  Popconfirm,
} from "antd";
import {
  UsergroupAddOutlined,
  LeftOutlined,
  RightOutlined,
  ExclamationCircleOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import { getMembersByRoom, kickMember } from "../services/rooms";
import { useToast } from "../context/ToastContext";

const { Text } = Typography;

const RoomMembersModal = ({ show, onHide, roomId, isOwner, currentUser }) => {
  const toast = useToast();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [pageInput, setPageInput] = useState(1);

  // === FETCH DANH SÁCH THÀNH VIÊN ===
  const fetchMembers = async (pageNum = 0) => {
    if (!roomId) return;
    setLoading(true);
    try {
      const res = await getMembersByRoom(roomId, pageNum, 5);
      if (res.code === 200 && res.result) {
        const data = res.result;
        setMembers(data || []);
        setTotalPages(1); // ⚠️ Nếu API chưa có phân trang thực, set cứng
        setPage(pageNum);
        setPageInput(pageNum + 1);
      } else {
        toast.showToast({
          message: res.message || "Không tải được danh sách thành viên",
          variant: "warning",
        });
      }
    } catch (err) {
      toast.showToast({
        message: "Lỗi khi tải danh sách thành viên",
        variant: "danger",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (show) fetchMembers(page);
  }, [show]);

  const handlePageChange = (newPage) => {
    if (newPage >= 0 && newPage < totalPages) fetchMembers(newPage);
  };

  const handleKick = async (memberId, username) => {
    try {
      const res = await kickMember(roomId, memberId);

      if (res.code === 200) {
        toast.showToast({
          message: res.message || "Đã kick thành viên",
          variant: "success",
        });
        // Reload danh sách sau khi kick thành công
        setTimeout(() => {
          fetchMembers(page);
        }, 500);
      } else {
        toast.showToast({
          message: res.message || "Kick thất bại",
          variant: "warning",
        });
      }
    } catch (err) {
      toast.showToast({
        message: "Lỗi khi kick thành viên",
        variant: "danger",
      });
    }
  };

  return (
    <Modal
      open={show}
      onCancel={onHide}
      width={700}
      centered
      footer={null}
      title={
        <span style={{ fontWeight: 600, fontSize: "1.2rem" }}>
          <UsergroupAddOutlined /> Danh sách thành viên
        </span>
      }
      styles={{
        body: { padding: "20px" },
      }}
    >
      {loading ? (
        <div className="flex justify-center items-center py-5">
          <Spin size="large" />
          <Text type="secondary" className="ml-2">
            Đang tải...
          </Text>
        </div>
      ) : members.length === 0 ? (
        <div className="text-center text-gray-500 py-3">
          Không có thành viên nào trong phòng.
        </div>
      ) : (
        <>
          <Table
            dataSource={members}
            rowKey="accountID"
            bordered
            pagination={false}
            size="middle"
            columns={[
              {
                title: "#",
                dataIndex: "index",
                render: (_, __, i) => i + 1 + page * 5,
                width: 60,
                align: "center",
              },
              {
                title: "Tên người dùng",
                dataIndex: "username",
                align: "center",
              },
              {
                title: "Ngày tham gia",
                dataIndex: "joinedAt",
                align: "center",
                render: (value) =>
                  new Date(value).toLocaleString("vi-VN", {
                    hour12: false,
                  }),
              },
              ...(isOwner
                ? [
                  {
                    title: "Hành động",
                    align: "center",
                    render: (_, m) =>
                      currentUser &&
                      m.username !== currentUser.username && (
                        <Popconfirm
                          title="Xác nhận kick thành viên"
                          description={`Bạn có chắc muốn kick "${m.username}" khỏi phòng không?`}
                          onConfirm={() => handleKick(m.accountID)}
                          okText="Xác nhận"
                          cancelText="Hủy"
                          okButtonProps={{ danger: true }}
                          icon={<ExclamationCircleOutlined style={{ color: "red" }} />}
                        >
                          <Button
                            type="text"
                            danger
                            icon={<DeleteOutlined style={{ fontSize: 18 }} />}
                          />
                        </Popconfirm>
                      ),
                  },
                ]
                : []),
            ]}
          />

          {/* === PHÂN TRANG === */}
          {totalPages > 1 && (
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                gap: "12px",
                marginTop: "16px",
              }}
            >
              <Button
                icon={<LeftOutlined />}
                disabled={page === 0}
                onClick={() => handlePageChange(page - 1)}
              >
                Prev
              </Button>

              <Space>
                <Input
                  type="number"
                  value={pageInput}
                  onChange={(e) => setPageInput(e.target.value)}
                  onPressEnter={() => {
                    const p = parseInt(pageInput, 10) - 1;
                    if (!isNaN(p)) handlePageChange(p);
                  }}
                  style={{ width: 70, textAlign: "center" }}
                />
                <Text type="secondary">/ {totalPages}</Text>
              </Space>

              <Button
                icon={<RightOutlined />}
                disabled={page + 1 >= totalPages}
                onClick={() => handlePageChange(page + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </Modal>
  );
};

export default RoomMembersModal;
