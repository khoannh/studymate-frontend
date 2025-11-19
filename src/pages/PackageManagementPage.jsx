import React, { useEffect, useState } from "react";
import { Table, Button, Modal, Form, Spinner, Card } from "react-bootstrap";
import {
    getAllPackages,
    createPackage,
    updatePackage,
    deletePackage,
} from "../services/package";
import Header from "../components/Header"; // 🟢 Thêm header
import "../styles/topicManagement.css";

const PackageManagementPage = () => {
    const [packages, setPackages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingPackage, setEditingPackage] = useState(null);
    const [formData, setFormData] = useState({
        name: "",
        description: "",
        tokenAmount: "",
        price: "",
    });

    // 🧩 Lấy danh sách gói token từ backend
    const fetchPackages = async () => {
        try {
            const res = await getAllPackages();
            if (res.code === 200 || res.code === 0) {
                setPackages(res.result || []);
            } else {
                console.error("Unexpected response:", res);
                alert("❌ Failed to load packages!");
            }
        } catch (err) {
            console.error("Error fetching packages:", err);
            alert("⚠️ Error fetching packages!");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPackages();
    }, []);

    const handleOpenModal = (pkg = null) => {
        if (pkg) {
            setEditingPackage(pkg);
            setFormData({
                name: pkg.name,
                description: pkg.description,
                tokenAmount: pkg.tokenAmount,
                price: pkg.price,
            });
        } else {
            setEditingPackage(null);
            setFormData({
                name: "",
                description: "",
                tokenAmount: "",
                price: "",
            });
        }
        setShowModal(true);
    };

    const handleCloseModal = () => setShowModal(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSave = async () => {
        try {
            const payload = {
                name: formData.name.trim(),
                description: formData.description.trim(),
                tokenAmount: parseInt(formData.tokenAmount, 10),
                price: parseFloat(formData.price),
            };

            if (editingPackage) {
                await updatePackage(editingPackage.id, payload);
                alert("✅ Package updated successfully!");
            } else {
                await createPackage(payload);
                alert("✅ Package created successfully!");
            }

            await fetchPackages();
            handleCloseModal();
        } catch (err) {
            console.error("Error saving package:", err);
            alert("⚠️ Error saving package!");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this package?")) return;
        try {
            await deletePackage(id);
            alert("🗑️ Package deleted successfully!");
            await fetchPackages();
        } catch (err) {
            console.error("Error deleting package:", err);
            alert("⚠️ Error deleting package!");
        }
    };

    if (loading) {
        return (
            <>
                <Header />
                <div className="topic-page d-flex justify-content-center align-items-center">
                    <Spinner animation="border" />
                    <p className="ms-2">Loading packages...</p>
                </div>
            </>
        );
    }

    return (
        <>
            <Header /> {/* ✅ Header hiển thị cố định trên mọi trang */}
            <div className="topic-page">
                <Card className="topic-card mx-auto shadow">
                    <Card.Body>
                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <div>
                                <h3 className="topic-title mb-0">📦 Package Management</h3>
                                <p className="topic-subtitle text-muted mb-0">
                                    Create, update and manage all token packages
                                </p>
                            </div>
                            <Button className="btn-add-topic" onClick={() => handleOpenModal()}>
                                ➕ Add Package
                            </Button>
                        </div>

                        <div className="table-wrapper">
                            <Table bordered hover responsive className="topic-table">
                                <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Name</th>
                                    <th>Description</th>
                                    <th>Token Amount</th>
                                    <th>Price</th>
                                    <th style={{ width: "180px" }}>Actions</th>
                                </tr>
                                </thead>
                                <tbody>
                                {packages.length > 0 ? (
                                    packages.map((p) => (
                                        <tr key={p.id}>
                                            <td>{p.id}</td>
                                            <td>{p.name}</td>
                                            <td>{p.description}</td>
                                            <td>{p.tokenAmount}</td>
                                            <td>
                                                {p.price?.toLocaleString("vi-VN", {
                                                    style: "currency",
                                                    currency: "VND",
                                                    maximumFractionDigits: 0,
                                                })}
                                            </td>
                                            <td>
                                                <Button
                                                    variant="outline-warning"
                                                    size="sm"
                                                    onClick={() => handleOpenModal(p)}
                                                >
                                                    ✏️ Edit
                                                </Button>{" "}
                                                <Button
                                                    variant="outline-danger"
                                                    size="sm"
                                                    onClick={() => handleDelete(p.id)}
                                                >
                                                    🗑️ Delete
                                                </Button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={6} className="text-center text-muted">
                                            No packages found
                                        </td>
                                    </tr>
                                )}
                                </tbody>
                            </Table>
                        </div>
                    </Card.Body>
                </Card>

                {/* 🧩 Modal thêm/sửa package */}
                <Modal show={showModal} onHide={handleCloseModal} centered>
                    <Modal.Header closeButton>
                        <Modal.Title className="fw-bold">
                            {editingPackage ? "Edit Package" : "Add Package"}
                        </Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <Form>
                            <Form.Group className="mb-3">
                                <Form.Label className="form-label-custom">Name</Form.Label>
                                <Form.Control
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="Enter package name"
                                    className="form-input-custom"
                                />
                            </Form.Group>

                            <Form.Group className="mb-3">
                                <Form.Label className="form-label-custom">Description</Form.Label>
                                <Form.Control
                                    as="textarea"
                                    rows={3}
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    placeholder="Enter description"
                                    className="form-input-custom"
                                />
                            </Form.Group>

                            <Form.Group className="mb-3">
                                <Form.Label className="form-label-custom">Token Amount</Form.Label>
                                <Form.Control
                                    type="number"
                                    name="tokenAmount"
                                    value={formData.tokenAmount}
                                    onChange={handleChange}
                                    placeholder="Enter token amount"
                                    className="form-input-custom"
                                />
                            </Form.Group>

                            <Form.Group className="mb-3">
                                <Form.Label className="form-label-custom">Price</Form.Label>
                                <Form.Control
                                    type="number"
                                    step="0.01"
                                    name="price"
                                    value={formData.price}
                                    onChange={handleChange}
                                    placeholder="Enter price"
                                    className="form-input-custom"
                                />
                            </Form.Group>
                        </Form>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={handleCloseModal}>
                            Cancel
                        </Button>
                        <Button className="btn-save-topic" onClick={handleSave}>
                            {editingPackage ? "Save Changes" : "Create Package"}
                        </Button>
                    </Modal.Footer>
                </Modal>
            </div>
        </>
    );
};

export default PackageManagementPage;
