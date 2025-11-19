import React, { useState, useEffect } from "react";
import {
  Modal,
  Button,
  Form,
  Input,
  DatePicker,
  Tag,
  List,
  Space,
  Typography,
  Alert,
  Pagination,
  Spin,
  message,
  Card,
} from "antd";
import {
  CalendarOutlined,
  ClockCircleOutlined,
  LinkOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import { getSchedulesByRoom, createSchedule } from "../services/schedule";
import { useToast } from "../context/ToastContext";

const { TextArea } = Input;
const { Title, Text } = Typography;

const statusColors = {
  "CHƯA_BẮT_ĐẦU": "default",
  "ĐANG_DIỄN_RA": "success",
  "ĐÃ_KẾT_THÚC": "error",
  "Chưa bắt đầu": "default",
  "Đang diễn ra": "success",
  "Đã kết thúc": "error",
};

const RoomScheduleModal = ({ show, onHide, roomId }) => {
  const toast = useToast();

  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(false);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [form] = Form.useForm();

  const [emailNotice, setEmailNotice] = useState(false);

  // 🔹 Fetch schedules
  const fetchSchedules = async (pageNum = 0) => {
    if (!roomId) return;
    setLoading(true);
    try {
      const res = await getSchedulesByRoom(roomId, {
        pageNumber: pageNum,
        pageSize: 4,
      });
      if (res.code === 200 && res.result) {
        setSchedules(res.result.schedules || []);
        setPage((res.result.pageNumber || 0) + 1);
        setTotalPages(res.result.totalPages || 1);
      } else {
        setSchedules([]);
      }
    } catch (err) {
      console.error(err);
      message.error("Không thể tải danh sách lịch học");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (show) fetchSchedules(0);
  }, [show]);

  useEffect(() => {
    if (!showCreateForm && show) fetchSchedules(page - 1);
  }, [showCreateForm]);

  // 🔹 Submit create schedule
  const handleCreateSchedule = async (values) => {
    try {
      const payload = {
        title: values.title,
        description: values.description,
        meetingLink: values.meetingLink,
        // ------------------- SỬA Ở ĐÂY -------------------
        // ❌ CŨ: .toISOString() -> Gửi giờ UTC (sai giờ) và có chữ Z (Backend không hiểu)
        // startTime: values.time[0].toISOString(),
        // endTime: values.time[1].toISOString(),

        // ✅ MỚI: .format("YYYY-MM-DDTHH:mm:ss")
        // -> Gửi: "2025-11-19T22:55:00" (Đúng chuẩn ISO Local mà Spring Boot mặc định hỗ trợ)
        startTime: values.timeStart.format("YYYY-MM-DDTHH:mm:ss"),
        endTime: values.timeEnd.format("YYYY-MM-DDTHH:mm:ss"),
      };
      const res = await createSchedule(roomId, payload);

      if (res.code === 200 || res.code === 201) {
        toast.showToast({
          message: "Tạo lịch học thành công!",
          variant: "success",
        });
        setShowCreateForm(false);
        form.resetFields();

        setEmailNotice(true);
        setTimeout(() => setEmailNotice(false), 4000);

        setTimeout(() => fetchSchedules(page - 1), 300);
      } else {
        toast.showToast({
          message: res.message || "Không thể tạo lịch học",
          variant: "danger",
        });
      }
    } catch (err) {
      console.error(err);
      message.error("Lỗi khi tạo lịch học");
    }
  };

  return (
    <Modal
      open={show}
      onCancel={onHide}
      width={800}
      centered
      footer={null}
      closable={!showCreateForm} // ❌ Ẩn nút close khi đang tạo lịch học
      className="room-schedule-modal"
    >
      <div className="flex justify-between items-center mb-3">
        <Title level={4} className="!mb-0">
          📅 Lịch học của phòng
        </Title>
        {!showCreateForm && (
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setShowCreateForm(true)}
            style={{
              background: "linear-gradient(90deg, #ff7a45, #fa541c)",
              border: "none",
              borderRadius: "8px",
            }}
          >
            Tạo lịch học
          </Button>
        )}
      </div>

      {emailNotice && (
        <Alert
          message="📩 Email thông báo đã được gửi đến các thành viên trong phòng."
          type="info"
          showIcon
          className="mb-3"
        />
      )}

      {/* --- FORM TẠO LỊCH HỌC --- */}
      {showCreateForm ? (
        <Card variant="outlined" className="mb-4">
          <Form
            form={form}
            layout="vertical"
            onFinish={handleCreateSchedule}
            autoComplete="off"
          >
            <Form.Item
              label="Tên buổi học"
              name="title"
              rules={[{ required: true, message: "Vui lòng nhập tên buổi học!" }]}
            >
              <Input placeholder="Nhập tên buổi học" />
            </Form.Item>

            <Form.Item label="Mô tả" name="description">
              <TextArea rows={2} placeholder="Nhập mô tả ngắn" />
            </Form.Item>

            <Form.Item label="Link học" name="meetingLink"
              rules={[{ required: true, message: "Vui lòng nhập link buổi học!" }]}
            >
              <Input
                prefix={<LinkOutlined />}
                placeholder="https://meet.google.com/..."
              />
            </Form.Item>

            <Form.Item label="Thời gian học" required style={{ marginBottom: 0 }}>
              <Space size="large" align="baseline">

                {/* Ô Bắt đầu: Đặt tên là timeStart */}
                <Form.Item
                  name="timeStart"
                  rules={[{ required: true, message: "Chọn giờ bắt đầu" }]}
                >
                  <DatePicker
                    placeholder="Start date"
                    showTime
                    format="DD/MM/YYYY HH:mm"
                    style={{ width: 220 }}
                  />
                </Form.Item>

                {/* Ô Kết thúc: Đặt tên là timeEnd */}
                <Form.Item
                  name="timeEnd"
                  rules={[{ required: true, message: "Chọn giờ kết thúc" }]}
                >
                  <DatePicker
                    placeholder="End date"
                    showTime
                    format="DD/MM/YYYY HH:mm"
                    style={{ width: 220 }}
                  />
                </Form.Item>

              </Space>
            </Form.Item>


            <div style={{ display: "flex", justifyContent: "flex-end", gap: 12, marginTop: 16 }}>
              <Button onClick={() => setShowCreateForm(false)}>Hủy</Button>
              <Button type="primary" htmlType="submit">
                Tạo lịch học
              </Button>
            </div>

          </Form>
        </Card>
      ) : loading ? (
        <div className="flex justify-center py-5">
          <Spin size="large" />
        </div>
      ) : schedules.length === 0 ? (
        <p className="text-center text-gray-500 py-3">
          Chưa có lịch học nào được tạo.
        </p>
      ) : (
        <>
          <List
            itemLayout="vertical"
            dataSource={schedules}
            renderItem={(s) => (
              <List.Item key={s.scheduleID}>
                <Card
                  size="small"
                  className="shadow-sm"
                  style={{ borderLeft: "4px solid #1677ff" }}
                >
                  <Space direction="vertical" style={{ width: "100%" }}>
                    <div className="flex items-center">
                      <Text strong>{s.title}</Text>
                      <Tag
                        color={statusColors[s.status] || "default"}
                        style={{ marginLeft: 12 }}
                      >
                        {s.status}
                      </Tag>
                    </div>

                    <Text type="secondary">
                      <ClockCircleOutlined />{" "}
                      {dayjs(s.startTime).format("HH:mm DD/MM/YYYY")} →{" "}
                      {dayjs(s.endTime).format("HH:mm DD/MM/YYYY")}
                    </Text>

                    <a
                      href={s.meetingLink}
                      target="_blank"
                      rel="noreferrer"
                      style={{ color: "#1677ff" }}
                    >
                      <LinkOutlined /> {s.meetingLink}
                    </a>
                  </Space>
                </Card>
              </List.Item>
            )}
          />

          {totalPages > 1 && (
            <div className="flex justify-center mt-4">
              <Pagination
                current={page}
                total={totalPages * 10}
                pageSize={10}
                onChange={(p) => fetchSchedules(p - 1)}
                showSizeChanger={false}
              />
            </div>
          )}
        </>
      )}
    </Modal>
  );
};

export default RoomScheduleModal;
