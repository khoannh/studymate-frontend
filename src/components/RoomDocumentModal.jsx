import React, { useState, useEffect } from "react";
import {
  Modal,
  Button,
  Table,
  Spin,
  InputNumber,
  Space,
  Tooltip,
  Typography,
  message,
  Popconfirm,
  Tag,
  Card,
} from "antd";
import {
  UploadOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  LeftOutlined,
  RightOutlined,
  FileTextOutlined,
} from "@ant-design/icons";
import { getDocumentsByRoom, deleteDocument } from "../services/document";
import { useToast } from "../context/ToastContext";
import RoomDocumentUploadModal from "./RoomDocumentUploadModal";
import RoomDocumentEditModal from "./RoomDocumentEditModal";
import "../styles/roomdocumentmodal.css";

const { Title, Text } = Typography;

const RoomDocumentModal = ({ show, onHide, roomId }) => {
  const toast = useToast();
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [pageInput, setPageInput] = useState(1);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [editingDoc, setEditingDoc] = useState(null);

  const fetchDocs = async (pageNum = 0) => {
    if (!roomId) return;
    setLoading(true);
    try {
      const res = await getDocumentsByRoom(roomId, pageNum, 4);
      if (res.code === 200 && res.result) {
        const data = res.result;
        setDocs(data.documents || []);
        setTotalPages(data.totalPages || 1);
        setPage(data.pageNumber || 0);
        setPageInput((data.pageNumber || 0) + 1);
      } else {
        // toast.showToast({
        //   message: res.message || "Không tải được tài liệu",
        //   variant: "warning",
        // });
      }
    } catch (err) {
      toast.showToast({
        message: "Lỗi khi tải tài liệu",
        variant: "danger",
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 0 && newPage < totalPages) fetchDocs(newPage);
  };

  const handleDelete = async (docId) => {
    try {
      const res = await deleteDocument(docId);
      if (res.code === 200) {
        message.success("Xóa tài liệu thành công!");
        setDocs((prev) => prev.filter((d) => d.documentID !== docId));
      } else {
        message.warning(res.message || "Không thể xóa tài liệu");
      }
    } catch (err) {
      message.error("Lỗi khi xóa tài liệu");
    }
  };

  const handleEdit = (doc) => setEditingDoc(doc);

  useEffect(() => {
    if (show) fetchDocs(page);
  }, [show]);

  const columns = [
    {
      title: "#",
      dataIndex: "index",
      key: "index",
      render: (_, __, i) => (
        <Text strong className="index-cell">
          {i + 1 + page * 10}
        </Text>
      ),
      width: 60,
      align: "center",
    },
    {
      title: "Tên tài liệu",
      dataIndex: "documentName",
      key: "documentName",
      render: (text) => (
        <Space>
          <FileTextOutlined style={{ color: "#1677ff" }} />
          <Text strong>{text}</Text>
        </Space>
      ),
    },
    {
      title: "Mô tả",
      dataIndex: "description",
      key: "description",
      render: (text) => (
        <Text style={{ color: "#666" }}>{text || "—"}</Text>
      ),
    },
    {
      title: "Người upload",
      dataIndex: "uploader",
      key: "uploader",
      align: "center",
      render: (uploader) => <Tag color="geekblue">{uploader}</Tag>,
    },
    {
      title: "Ngày upload",
      dataIndex: "uploadedAt",
      key: "uploadedAt",
      align: "center",
      render: (t) => (
        <Text type="secondary">{new Date(t).toLocaleString()}</Text>
      ),
    },
    {
      title: "Thao tác",
      key: "action",
      align: "center",
      render: (_, doc) => (
        <Space>
          <Tooltip title="Xem">
            <Button
              type="default"
              shape="circle"
              icon={<EyeOutlined />}
              onClick={() => window.open(doc.documentURL, "_blank")}
            />
          </Tooltip>
          <Tooltip title="Chỉnh sửa">
            <Button
              type="primary"
              shape="circle"
              ghost
              icon={<EditOutlined />}
              onClick={() => handleEdit(doc)}
            />
          </Tooltip>
          <Tooltip title="Xóa">
            <Popconfirm
              title="Bạn có chắc muốn xóa tài liệu này?"
              onConfirm={() => handleDelete(doc.documentID)}
              okText="Xóa"
              cancelText="Hủy"
            >
              <Button danger shape="circle" icon={<DeleteOutlined />} />
            </Popconfirm>
          </Tooltip>
        </Space>
      ),
    },
  ];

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
              📚 Danh sách tài liệu
            </Title>
            <Button
              type="primary"
              icon={<UploadOutlined />}
              onClick={() => setShowUploadModal(true)}
              className="upload-btn-modern"
            >
              Tải tài liệu lên
            </Button>
          </div>
        }
      >
        <Card className="modern-card">
          {loading ? (
            <div className="center-content">
              <Spin size="large" />
            </div>
          ) : docs.length === 0 ? (
            <div className="center-content empty-text">
              Không có tài liệu nào trong phòng này.
            </div>
          ) : (
            <Table
              dataSource={docs}
              columns={columns}
              pagination={false}
              rowKey="documentID"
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

      {/* === MODALS PHỤ === */}
      <RoomDocumentUploadModal
        show={showUploadModal}
        onHide={() => setShowUploadModal(false)}
        roomId={roomId}
        onUploadSuccess={() => {
          setShowUploadModal(false);
          fetchDocs(page);
        }}
      />
      <RoomDocumentEditModal
        show={!!editingDoc}
        onHide={() => setEditingDoc(null)}
        document={editingDoc}
        onUpdateSuccess={() => fetchDocs(page)}
      />
    </>
  );
};

export default RoomDocumentModal;
