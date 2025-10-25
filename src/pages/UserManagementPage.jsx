import React, { useEffect, useState } from "react";
import { Table, Button, Spinner, Card, Form } from "react-bootstrap";
import Header from "../components/Header";
import { getAllAccounts, banAccount, unbanAccount } from "../services/account";
import "../styles/reportManagement.css";

const UserManagementPage = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState({
        pageNumber: 0,
        totalPages: 0,
        totalElements: 0,
    });
    const [currentPage, setCurrentPage] = useState(0);

    // 📦 Fetch accounts by page
    const fetchUsers = async (page = 0) => {
        setLoading(true);
        try {
            const res = await getAllAccounts(page, 10); // ✅ mỗi trang 10 user
            if (res.code === 200 || res.code === 0) {
                setUsers(res.result.content || []);
                setPagination({
                    pageNumber: res.result.pageNumber,
                    totalPages: res.result.totalPages,
                    totalElements: res.result.totalElements,
                });
            } else {
                alert(`❌ Failed to load users: ${res.message}`);
            }
        } catch (err) {
            console.error("Error fetching users:", err);
            alert("⚠️ Error fetching users!");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers(currentPage);
    }, [currentPage]);

    // 🚫 Ban user
    const handleBan = async (username) => {
        if (!username) return alert("Username not found!");
        const confirmBan = window.confirm(`Ban user "${username}"?`);
        if (!confirmBan) return;

        try {
            const res = await banAccount(username);
            if (res.code === 200 || res.code === 0) {
                alert(`✅ User "${username}" banned successfully!`);
                await fetchUsers(currentPage);
            } else {
                alert(`❌ Failed to ban user: ${res.message}`);
            }
        } catch (err) {
            console.error("Error banning user:", err);
            alert("⚠️ Error banning user!");
        }
    };

    // ✅ Unban user
    const handleUnban = async (username) => {
        if (!username) return alert("Username not found!");
        const confirmUnban = window.confirm(`Unban user "${username}"?`);
        if (!confirmUnban) return;

        try {
            const res = await unbanAccount(username);
            if (res.code === 200 || res.code === 0) {
                alert(`✅ User "${username}" unbanned successfully!`);
                await fetchUsers(currentPage);
            } else {
                alert(`❌ Failed to unban user: ${res.message}`);
            }
        } catch (err) {
            console.error("Error unbanning user:", err);
            alert("⚠️ Error unbanning user!");
        }
    };

    // 🔁 Chuyển trang
    const handlePageChange = (direction) => {
        if (direction === "prev" && currentPage > 0) setCurrentPage(currentPage - 1);
        else if (direction === "next" && currentPage < pagination.totalPages - 1)
            setCurrentPage(currentPage + 1);
    };

    if (loading) {
        return (
            <>
                <Header />
                <div className="report-page d-flex justify-content-center align-items-center">
                    <Spinner animation="border" />
                    <p className="ms-2">Loading users...</p>
                </div>
            </>
        );
    }

    return (
        <>
            <Header />
            <div className="report-page">
                <Card className="report-card mx-auto shadow">
                    <Card.Body>
                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <div>
                                <h3 className="report-title mb-0">👥 User Management</h3>
                                <p className="report-subtitle text-muted mb-0">
                                    View and manage all platform users
                                </p>
                            </div>
                            <div className="text-muted small">
                                Page {pagination.pageNumber + 1} / {pagination.totalPages} (
                                {pagination.totalElements} users)
                            </div>
                        </div>

                        <div className="table-wrapper">
                            <Table bordered hover responsive className="report-table">
                                <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Username</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    <th>Coin</th>
                                    <th>Status</th>
                                    <th>Created At</th>
                                    <th>Updated At</th>
                                    <th>Action</th>
                                </tr>
                                </thead>
                                <tbody>
                                {users.length > 0 ? (
                                    users.map((u) => (
                                        <tr key={u.accountID}>
                                            <td>{u.accountID}</td>
                                            <td>{u.username}</td>
                                            <td>{u.email}</td>
                                            <td>{u.role}</td>
                                            <td>{u.coin}</td>
                                            <td>
                                                <Form.Check
                                                    type="switch"
                                                    id={`active-${u.accountID}`}
                                                    checked={u.isActive}
                                                    label={u.isActive ? "Active" : "Banned"}
                                                    disabled
                                                />
                                            </td>
                                            <td>{new Date(u.createdAt).toLocaleString()}</td>
                                            <td>{new Date(u.updatedAt).toLocaleString()}</td>
                                            <td>
                                                {u.isActive ? (
                                                    <Button
                                                        variant="danger"
                                                        size="sm"
                                                        onClick={() => handleBan(u.username)}
                                                    >
                                                        🚫 Ban
                                                    </Button>
                                                ) : (
                                                    <Button
                                                        variant="success"
                                                        size="sm"
                                                        onClick={() => handleUnban(u.username)}
                                                    >
                                                        ✅ Unban
                                                    </Button>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={9} className="text-center text-muted">
                                            No users found
                                        </td>
                                    </tr>
                                )}
                                </tbody>
                            </Table>
                        </div>

                        {/* 🔁 Pagination controls */}
                        <div className="d-flex justify-content-between align-items-center mt-3">
                            <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => handlePageChange("prev")}
                                disabled={currentPage === 0}
                            >
                                ⬅️ Previous
                            </Button>

                            <span className="text-muted small">
                                Page {pagination.pageNumber + 1} of {pagination.totalPages}
                            </span>

                            <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => handlePageChange("next")}
                                disabled={currentPage >= pagination.totalPages - 1}
                            >
                                Next ➡️
                            </Button>
                        </div>
                    </Card.Body>
                </Card>
            </div>
        </>
    );
};

export default UserManagementPage;
