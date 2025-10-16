import React, { useEffect, useState } from "react";
import { Table, Button, Modal, Form, Spinner, Card } from "react-bootstrap";
import {
    getAllTopics,
    createTopic,
    updateTopic,
    deleteTopic,
} from "../services/topic";
import "../styles/topicManagement.css";

const TopicManagementPage = () => {
    const [topics, setTopics] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingTopic, setEditingTopic] = useState(null);
    const [formData, setFormData] = useState({
        topicName: "",
        description: "",
        active: true,
    });

    const fetchTopics = async () => {
        try {
            const res = await getAllTopics();
            if (res.code === 200 || res.code === 0) {
                setTopics(res.result);
            }
        } catch (err) {
            console.error("Error fetching topics:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTopics();
    }, []);

    const handleOpenModal = (topic = null) => {
        if (topic) {
            setEditingTopic(topic);
            setFormData({
                topicName: topic.topicName,
                description: topic.description,
                active: topic.active ?? true,
            });
        } else {
            setEditingTopic(null);
            setFormData({ topicName: "", description: "", active: true });
        }
        setShowModal(true);
    };

    const handleCloseModal = () => setShowModal(false);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const handleSave = async () => {
        try {
            if (editingTopic) {
                const payload = {
                    description: formData.description,
                    active: formData.active,
                };
                await updateTopic(editingTopic.topicID, payload);
            } else {
                const payload = {
                    topicName: formData.topicName,
                    description: formData.description,
                    active: formData.active,
                };
                await createTopic(payload);
            }
            await fetchTopics();
            handleCloseModal();
        } catch (err) {
            console.error("Error saving topic:", err);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this topic?")) return;
        try {
            await deleteTopic(id);
            await fetchTopics();
        } catch (err) {
            console.error("Error deleting topic:", err);
        }
    };

    if (loading) {
        return (
            <div className="topic-page d-flex justify-content-center align-items-center">
                <Spinner animation="border" />
                <p className="ms-2">Loading topics...</p>
            </div>
        );
    }

    return (
        <div className="topic-page">
            <Card className="topic-card mx-auto shadow">
                <Card.Body>
                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <div>
                            <h3 className="topic-title mb-0">📚 Topic Management</h3>
                            <p className="topic-subtitle text-muted mb-0">
                                Create, update and manage all topics easily
                            </p>
                        </div>
                        <Button
                            className="btn-add-topic"
                            onClick={() => handleOpenModal()}
                        >
                            ➕ Add Topic
                        </Button>
                    </div>

                    <div className="table-wrapper">
                        <Table bordered hover responsive className="topic-table">
                            <thead>
                            <tr>
                                <th>ID</th>
                                <th>Topic Name</th>
                                <th>Description</th>
                                <th>Status</th>
                                <th style={{ width: "180px" }}>Actions</th>
                            </tr>
                            </thead>
                            <tbody>
                            {topics.length > 0 ? (
                                topics.map((t) => (
                                    <tr key={t.topicID}>
                                        <td>{t.topicID}</td>
                                        <td>{t.topicName}</td>
                                        <td>{t.description}</td>
                                        <td>
                                                <span
                                                    className={`badge ${
                                                        t.active
                                                            ? "status-active"
                                                            : "status-inactive"
                                                    }`}
                                                >
                                                    {t.active ? "Active" : "Inactive"}
                                                </span>
                                        </td>
                                        <td>
                                            <Button
                                                variant="outline-warning"
                                                size="sm"
                                                onClick={() => handleOpenModal(t)}
                                            >
                                                ✏️ Edit
                                            </Button>{" "}
                                            <Button
                                                variant="outline-danger"
                                                size="sm"
                                                onClick={() =>
                                                    handleDelete(t.topicID)
                                                }
                                            >
                                                🗑️ Delete
                                            </Button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={5} className="text-center text-muted">
                                        No topics found
                                    </td>
                                </tr>
                            )}
                            </tbody>
                        </Table>
                    </div>
                </Card.Body>
            </Card>

            {/* Modal */}
            <Modal show={showModal} onHide={handleCloseModal} centered>
                <Modal.Header closeButton>
                    <Modal.Title className="fw-bold">
                        {editingTopic ? "Edit Topic" : "Add Topic"}
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form>
                        {!editingTopic && (
                            <Form.Group className="mb-3">
                                <Form.Label className="form-label-custom">Topic Name</Form.Label>
                                <Form.Control
                                    name="topicName"
                                    value={formData.topicName}
                                    onChange={handleChange}
                                    placeholder="Enter topic name"
                                    className="form-input-custom"
                                />
                            </Form.Group>
                        )}
                        <Form.Group className="mb-3">
                            <Form.Label className="form-label-custom">Description</Form.Label>
                            <Form.Control
                                as="textarea"
                                rows={3}
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                placeholder="Enter topic description"
                                className="form-input-custom"
                            />
                        </Form.Group>
                        <Form.Group className="mb-3" controlId="activeCheckbox">
                            <Form.Check
                                type="checkbox"
                                label="Active"
                                name="active"
                                checked={formData.active}
                                onChange={handleChange}
                                className="form-check-custom"
                            />
                        </Form.Group>
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleCloseModal}>
                        Cancel
                    </Button>
                    <Button className="btn-save-topic" onClick={handleSave}>
                        {editingTopic ? "Save Changes" : "Create Topic"}
                    </Button>
                </Modal.Footer>
            </Modal>
        </div>
    );
};

export default TopicManagementPage;
