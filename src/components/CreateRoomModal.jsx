import React, { useState } from 'react';
import { Modal, Button, Form, Input, Switch, Typography, InputNumber } from 'antd';
import { createRoom } from '../services/rooms';
import { useToast } from '../context/ToastContext';

const { Text } = Typography;

const CreateRoomModal = ({ open, onCancel, onRoomCreated }) => {
  const initialFormData = {
    roomName: '',
    roomDescription: '',
    topic: '',
    public: true,
    roomPassword: '',
    maxNumberOfMembers: 10,
  };

  const [formData, setFormData] = useState(initialFormData);
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const resetForm = () => {
    setFormData(initialFormData);
  };

  const handleChange = (name, value) => {
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = async () => {
    setLoading(true);

    const payload = {
      roomName: formData.roomName.trim(),
      roomDescription: formData.roomDescription.trim(),
      topic: formData.topic.trim(),
      public: formData.public,
      roomPassword: formData.isPublic ? null : formData.roomPassword.trim(),
      maxNumberOfMembers: parseInt(formData.maxNumberOfMembers, 10),
    };

    const res = await createRoom(payload);
    setLoading(false);

    if (res?.code === 200 || res?.code === 201) {
      toast.showToast({ message: 'Tạo phòng thành công!', variant: 'success' });
      resetForm();
      onCancel(); // đóng modal
      if (onRoomCreated) onRoomCreated(res.result || res.data);
    } else {
      toast.showToast({ message: res?.message || 'Tạo room thất bại!', variant: 'danger' });
    }
  };

  return (
    <Modal
      title="🎓 Tạo phòng mới"
      open={open}
      onCancel={() => {
        resetForm();
        onCancel();
      }}
      footer={null}
      centered
      style={{ borderRadius: '1rem', overflow: 'hidden' }}
    >
      <Form layout="vertical" onFinish={handleSubmit}>
        <Form.Item label={<Text strong>Tên phòng</Text>} required>
          <Input
            placeholder="Nhập tên phòng..."
            value={formData.roomName}
            onChange={(e) => handleChange('roomName', e.target.value)}
          />
        </Form.Item>

        <Form.Item label={<Text strong>Mô tả</Text>}>
          <Input.TextArea
            rows={2}
            placeholder="Mô tả ngắn về phòng"
            value={formData.roomDescription}
            onChange={(e) => handleChange('roomDescription', e.target.value)}
          />
        </Form.Item>

        <Form.Item label={<Text strong>Chủ đề (Topic)</Text>} required>
          <Input
            placeholder="Ví dụ: English, Math..."
            value={formData.topic}
            onChange={(e) => handleChange('topic', e.target.value)}
          />
        </Form.Item>

        <Form.Item label={<Text strong>Số lượng thành viên tối đa</Text>}>
          <InputNumber
            min={2}
            max={200}
            style={{ width: '100%' }}
            value={formData.maxNumberOfMembers}
            onChange={(value) => handleChange('maxNumberOfMembers', value)}
          />
        </Form.Item>

        <Form.Item label={<Text strong>{formData.public ? 'Phòng công khai' : 'Phòng riêng tư'}</Text>}>
          <Switch
            checked={formData.public}
            onChange={(checked) => handleChange('public', checked)}
          />
        </Form.Item>

        
        {!formData.public && (
          <Form.Item label={<Text strong>Mật khẩu phòng</Text>} required>
            <Input.Password
              placeholder="Nhập mật khẩu phòng riêng tư..."
              value={formData.roomPassword}
              onChange={(e) => handleChange('roomPassword', e.target.value)}
            />
          </Form.Item>
        )}


        <Button
          type="primary"
          htmlType="submit"
          loading={loading}
          block
          style={{
            background: 'linear-gradient(135deg, #6a11cb, #2575fc)',
            border: 'none',
          }}
        >
          {loading ? 'Đang tạo...' : 'Tạo phòng'}
        </Button>
      </Form>
    </Modal>
  );
};

export default CreateRoomModal;
