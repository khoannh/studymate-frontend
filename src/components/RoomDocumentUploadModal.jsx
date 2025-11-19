import React, { useState } from "react";
import { Modal, Form, Input, Button, Spin } from "antd";
import { uploadDocument } from "../services/document";
import { useToast } from "../context/ToastContext";
import {
  UploadOutlined,
  FileTextOutlined,
  LinkOutlined,
  InfoCircleOutlined,
} from "@ant-design/icons";

const RoomDocumentUploadModal = ({ show, onHide, roomId, onUploadSuccess }) => {
  const toast = useToast();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (values) => {
    if (!values.documentName?.trim() || !values.documentURL?.trim()) {
      toast.showToast({
        message: "Vui lòng nhập đầy đủ tên và URL tài liệu!",
        variant: "warning",
      });
      return;
    }

    setLoading(true);
    try {
      const res = await uploadDocument(roomId, values);
      if (res.code === 201) {
        toast.showToast({
          message: "Tải tài liệu thành công!",
          variant: "success",
        });
        onUploadSuccess?.();
        onHide();
        form.resetFields();
      } else {
        toast.showToast({
          message: res.message || "Không thể tải tài liệu",
          variant: "danger",
        });
      }
    } catch (err) {
      toast.showToast({ message: "Lỗi khi tải tài liệu", variant: "danger" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={show}
      onCancel={onHide}
      title={
        <span style={{ fontWeight: 700, fontSize: "1.2rem", color: "#333" }}>
          <UploadOutlined /> Tải tài liệu lên
        </span>
      }
      centered
      footer={null}
      maskClosable={false}
      styles={{
        body: {
          padding: "24px",
        },
      }}
    >
      <Form
        layout="vertical"
        form={form}
        onFinish={handleSubmit}
        style={{ marginTop: "8px" }}
      >
        <Form.Item
          label="Tên tài liệu"
          name="documentName"
          rules={[{ required: true, message: "Vui lòng nhập tên tài liệu" }]}
        >
          <Input
            prefix={<FileTextOutlined />}
            placeholder="Nhập tên tài liệu"
            size="large"
          />
        </Form.Item>

        <Form.Item
          label="URL tài liệu"
          name="documentURL"
          rules={[{ required: true, message: "Vui lòng nhập URL tài liệu" }]}
        >
          <Input
            prefix={<LinkOutlined />}
            placeholder="https://example.com/..."
            size="large"
          />
        </Form.Item>

        <Form.Item label="Mô tả" name="description">
          <Input.TextArea
            rows={3}
            placeholder="Nhập mô tả ngắn về tài liệu"
            prefix={<InfoCircleOutlined />}
          />
        </Form.Item>

        <div style={{ textAlign: "right", marginTop: 16 }}>
          <Button
            onClick={onHide}
            style={{ marginRight: 10, borderRadius: 8 }}
            disabled={loading}
          >
            Hủy
          </Button>
          <Button
            type="primary"
            htmlType="submit"
            loading={loading}
            style={{
              borderRadius: 8,
              background: "linear-gradient(90deg, #198754, #28a745)",
              border: "none",
              fontWeight: 600,
            }}
          >
            {loading ? "Đang tải..." : "Tải lên"}
          </Button>
        </div>
      </Form>
    </Modal>
  );
};

export default RoomDocumentUploadModal;
