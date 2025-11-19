import React, { useState, useEffect } from 'react';
import {
    Modal,
    Button,
    Form,
    Input,
    Switch,
    Typography,
    InputNumber,
    Select,
} from 'antd';
import { createRoom } from '../services/rooms';
import { useToast } from '../context/ToastContext';
import { getAllTopics } from '../services/topic'; // ✅ import service lấy topic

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

    // ⭐ state cho topic
    const [topics, setTopics] = useState([]);
    const [topicsLoading, setTopicsLoading] = useState(false);

    const toast = useToast();

    const resetForm = () => {
        setFormData(initialFormData);
    };

    const handleChange = (name, value) => {
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // 🔁 mỗi lần mở modal thì load topics
    useEffect(() => {
        if (!open) return;

        const fetchTopics = async () => {
            try {
                setTopicsLoading(true);
                const resp = await getAllTopics();
                // backend trả ApiResponse<List<Topic>>
                if (resp && (resp.code === 200 || resp.code === 0) && Array.isArray(resp.result)) {
                    // lọc chỉ lấy topic đang active (nếu có field active)
                    const activeTopics = resp.result.filter((t) =>
                        typeof t.active === 'boolean' ? t.active : true
                    );
                    setTopics(activeTopics);
                } else {
                    setTopics([]);
                }
            } catch (err) {
                console.error('Lỗi lấy danh sách topic:', err);
                setTopics([]);
            } finally {
                setTopicsLoading(false);
            }
        };

        fetchTopics();
    }, [open]);

    const handleSubmit = async () => {
        setLoading(true);

        const payload = {
            roomName: formData.roomName.trim(),
            roomDescription: formData.roomDescription.trim(),
            topic: formData.topic.trim(), // gửi tên topic
            public: formData.public,
            // ✅ sửa isPublic -> public
            roomPassword: formData.public ? null : formData.roomPassword.trim(),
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
            toast.showToast({
                message: res?.message || 'Tạo phòng thất bại!',
                variant: 'danger',
            });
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

                {/* 🔍 Chọn topic: có dropdown + search */}
                <Form.Item label={<Text strong>Chủ đề (Topic)</Text>} required>
                    <Select
                        showSearch
                        placeholder="Chọn hoặc gõ tên chủ đề..."
                        value={formData.topic || undefined}
                        onChange={(value) => handleChange('topic', value)}
                        loading={topicsLoading}
                        style={{ width: '100%' }}
                        // data options
                        options={topics.map((t) => ({
                            value: t.topicName, // gửi lên backend theo tên
                            label: t.topicName,
                        }))}
                        // filter text nhập vào
                        filterOption={(input, option) =>
                            (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                        }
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

                <Form.Item
                    label={
                        <Text strong>
                            {formData.public ? 'Phòng công khai' : 'Phòng riêng tư'}
                        </Text>
                    }
                >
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
