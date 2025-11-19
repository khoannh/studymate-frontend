import React, { useEffect, useState } from "react";
import {
    Modal,
    Button,
    Table,
    Spin,
    InputNumber,
    Space,
    Tooltip,
    Typography,
    Form,
    Input,
    Card,
    Tag
} from "antd";
import {
    FileTextOutlined,
    LeftOutlined,
    RightOutlined,
    PlusOutlined,
    EyeOutlined,
} from "@ant-design/icons";
import { getQuizSetsByRoom, createQuizSet } from "../services/quiz";
import "../styles/roomquizmodal.css";
import { useToast } from "../context/ToastContext";
import { useNavigate } from "react-router-dom";

const { Title, Text } = Typography;

const QuizModal = ({ show, onHide, roomId }) => {
    const { showToast } = useToast();
    const [loading, setLoading] = useState(false);
    const [quizSets, setQuizSets] = useState([]); // Full list
    const [currentQuizSets, setCurrentQuizSets] = useState([]); // Sliced for current page
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [pageInput, setPageInput] = useState(1);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [isGlobalLoading, setIsGlobalLoading] = useState(false); // State cho loading toàn màn hình
    const [form] = Form.useForm();
    const pageSize = 5; // Tối đa 5 item/trang
    const navigate = useNavigate();

    useEffect(() => {
        if (show && roomId) fetchQuizSets();
    }, [show, roomId]);

    const fetchQuizSets = async () => {
        setLoading(true);
        try {
            const res = await getQuizSetsByRoom(roomId);
            if (res.code === 200) {
                const data = res.result || [];
                setQuizSets(data);
                setTotalPages(Math.ceil(data.length / pageSize));
                updateCurrentPage(0, data);
            } else {
                showToast({ message: res.message || "Không thể tải danh sách bài quiz", variant: "danger" });
            }
        } catch (err) {
            console.error(err);
            showToast({ message: "Lỗi khi tải danh sách bài quiz!", variant: "danger" });
        } finally {
            setLoading(false);
        }
    };

    const updateCurrentPage = (newPage, data = quizSets) => {
        const start = newPage * pageSize;
        setCurrentQuizSets(data.slice(start, start + pageSize));
        setPage(newPage);
        setPageInput(newPage + 1);
    };

    const handlePageChange = (newPage) => {
        if (newPage >= 0 && newPage < totalPages) {
            updateCurrentPage(newPage);
        }
    };

    const handleCreateQuiz = async () => {
        try {
            await form.validateFields();
            const values = form.getFieldsValue();
            setIsGlobalLoading(true); // Bắt đầu loading toàn màn hình
            const res = await createQuizSet(roomId, values);
            if (res.code === 200) {
                showToast({ message: "Tạo quiz thành công!", variant: "success" });
                setShowCreateModal(false);
                form.resetFields();
                fetchQuizSets(); // Reload full list và update pagination
            } else {
                showToast({ message: res.message || "Không thể tạo quiz", variant: "danger" });
            }
        } catch (err) {
            console.error(err);
            showToast({ message: "Lỗi khi tạo quiz!", variant: "danger" });
        } finally {
            setIsGlobalLoading(false); // Kết thúc loading
        }
    };

    const columns = [
        {
            title: "#",
            dataIndex: "index",
            key: "index",
            render: (_, __, i) => (
                <Text strong className="index-cell">
                    {i + 1 + page * pageSize}
                </Text>
            ),
            width: 60,
            align: "center",
        },
        {
            title: "Tên Quiz",
            dataIndex: "quizSetName",
            key: "quizSetName",
            render: (text) => (
                <Space>
                    <FileTextOutlined style={{ color: "#1677ff" }} />
                    <Text strong>{text}</Text>
                </Space>
            ),
        },
        {
            title: "Chủ đề",
            dataIndex: "topic",
            key: "topic",
            render: (text) => <Text style={{ color: "#666" }}>{text || "—"}</Text>,
        },
        {
            title: "Số câu hỏi",
            dataIndex: "numberOfQuestions",
            key: "numberOfQuestions",
            align: "center",
        },
        {
            title: "Thời gian",
            dataIndex: "duration",
            key: "duration",
            align: "center",
            render: (duration) => `${duration} phút`,
        },
        {
            title: "Người tạo",
            dataIndex: "createdBy",
            key: "createdBy",
            align: "center",
            render: (createdBy) => <Tag color="geekblue">{createdBy || "—"}</Tag>,
        },
        {
            title: "Ngày tạo",
            dataIndex: "createdAt",
            key: "createdAt",
            align: "center",
            render: (t) => <Text type="secondary">{new Date(t).toLocaleString()}</Text>,
        },
        {
            title: "Thao tác",
            key: "action",
            align: "center",
            render: (_, record) => (
                <Space>
                    <Tooltip title="Làm bài">
                        <Button
                            type="primary"
                            shape="circle"
                            icon={<EyeOutlined />}
                            onClick={() => handleReview(record.quizSetID)}
                        />
                    </Tooltip>
                </Space>
            ),
        },
    ];

    const handleReview = (quizSetId) => {
        const selectedQuiz = quizSets.find(q => q.quizSetID === quizSetId);
        navigate(`/quiz/${quizSetId}`, { state: { quiz: selectedQuiz } });
    };

    return (
        <>
            <Modal
                open={show}
                onCancel={onHide}
                footer={null}
                width={900}
                centered
                className="modern-modal"
                title={
                    <div className="modal-header-modern">
                        <Title level={4} style={{ margin: 0 }}>
                            📝 Danh sách Quiz ôn tập
                        </Title>
                        <Button
                            type="primary"
                            icon={<PlusOutlined />}
                            onClick={() => setShowCreateModal(true)}
                            className="create-btn-modern"
                        >
                            Tạo quiz
                        </Button>
                    </div>
                }
            >
                <Card className="modern-card">
                    {loading ? (
                        <div className="center-content">
                            <Spin size="large" />
                        </div>
                    ) : currentQuizSets.length === 0 ? (
                        <div className="center-content empty-text">
                            Chưa có bài quiz nào trong phòng này.
                        </div>
                    ) : (
                        <Table
                            dataSource={currentQuizSets}
                            columns={columns}
                            pagination={false}
                            rowKey="quizSetID"
                            bordered={false}
                            size="middle"
                            className="modern-table"
                        />
                    )}
                </Card>

                {/* === PHÂN TRANG === */}
                {!loading && totalPages > 1 && (
                    <div className="pagination-modern">
                        <Button
                            icon={<LeftOutlined />}
                            disabled={page === 0}
                            onClick={() => handlePageChange(page - 1)}
                        >
                            Trước
                        </Button>

                        <Space>
                            <InputNumber
                                min={1}
                                max={totalPages}
                                value={pageInput}
                                onChange={(val) => setPageInput(val)}
                                onPressEnter={() => {
                                    const p = parseInt(pageInput, 10) - 1;
                                    if (!isNaN(p)) handlePageChange(p);
                                }}
                                style={{ width: 80 }}
                            />
                            <Text type="secondary">/ {totalPages}</Text>
                        </Space>

                        <Button
                            icon={<RightOutlined />}
                            disabled={page + 1 >= totalPages}
                            onClick={() => handlePageChange(page + 1)}
                        >
                            Sau
                        </Button>
                    </div>
                )}
            </Modal>

            {/* Modal tạo quiz */}
            <Modal
                title="Tạo Quiz Mới"
                open={showCreateModal}
                onCancel={() => setShowCreateModal(false)}
                footer={[
                    <Button key="cancel" onClick={() => setShowCreateModal(false)}>
                        Hủy
                    </Button>,
                    <Button key="submit" type="primary" onClick={handleCreateQuiz}>
                        Tạo
                    </Button>,
                ]}
                width={600}
            >
                <Form form={form} layout="vertical">
                    <Form.Item
                        name="quizSetName"
                        label="Tên Quiz"
                        rules={[{ required: true, message: "Vui lòng nhập tên quiz!" }]}
                    >
                        <Input placeholder="Nhập tên quiz" />
                    </Form.Item>
                    <Form.Item
                        name="topic"
                        label="Chủ đề"
                        rules={[{ required: true, message: "Vui lòng nhập chủ đề!" }]}
                    >
                        <Input placeholder="Nhập chủ đề (sẽ dùng để generate quiz tự động)" />
                    </Form.Item>
                    <Form.Item
                        name="numberOfQuestions"
                        label="Số câu hỏi"
                        rules={[{ required: true, message: "Vui lòng nhập số câu hỏi!" }]}
                    >
                        <InputNumber min={1} placeholder="Nhập số câu hỏi" style={{ width: "100%" }} />
                    </Form.Item>
                    <Form.Item
                        name="duration"
                        label="Thời gian làm bài (phút)"
                        rules={[{ required: true, message: "Vui lòng nhập thời gian!" }]}
                    >
                        <InputNumber min={1} placeholder="Nhập số phút" style={{ width: "100%" }} />
                    </Form.Item>
                </Form>
            </Modal>

            <Modal
                open={isGlobalLoading}
                footer={null}
                closable={false}
                centered
                maskClosable={false}
                keyboard={false}
                width={400}
                styles={{
                    body: { 
                        textAlign: "center",
                        padding: "40px 20px"
                    }
                }}
            >
                <Spin size="large" />
                <Text style={{ display: "block", marginTop: 16, fontSize: 15 }}>
                    Đang tạo bài quiz, đợi chúng mình 1 tí nhá 🤗
                </Text>
            </Modal>
        </>
    );
};

export default QuizModal;