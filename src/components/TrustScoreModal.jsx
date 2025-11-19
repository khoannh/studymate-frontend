import React, { useState, useEffect } from "react";
import { Modal, Table, Spin, Typography, Tag, Button } from "antd";
import { StarOutlined, TrophyOutlined, LikeOutlined, DislikeOutlined } from "@ant-design/icons";
import { getMembersByRoom } from "../services/rooms";
import api from "../services/api";
import { incrementTrustScore, decrementTrustScore, getAccountInfo } from "../services/account";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

const { Text } = Typography;

const TrustScoreModal = ({ show, onHide, roomId }) => {
    const { user } = useAuth() || {};
    const { showToast } = useToast();
    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [scores, setScores] = useState({}); // { accountId: score }
    const [ratedMembers, setRatedMembers] = useState({}); // { accountId: 'like' | 'dislike' }
    const [ratingLoading, setRatingLoading] = useState({}); // { accountId: true/false }
    const [currentAccountId, setCurrentAccountId] = useState(null); // AccountID của user hiện tại (để disable buttons)
    const [currentUsername, setCurrentUsername] = useState(null); // Username để làm key cho localStorage
    const [currentPage, setCurrentPage] = useState(0);
    const pageSize = 5;

    // Lấy accountID và username của user hiện tại
    useEffect(() => {
        const fetchCurrentUser = async () => {
            // Lấy username từ AuthContext
            if (user && user.username) {
                setCurrentUsername(user.username);
            } else {
                // Fallback: lấy từ localStorage
                try {
                    const storedUser = JSON.parse(localStorage.getItem("studymate_user"));
                    if (storedUser && storedUser.username) {
                        setCurrentUsername(storedUser.username);
                    }
                } catch (err) {
                    console.error("Error getting username:", err);
                }
            }

            // Lấy accountID từ API
            try {
                const resp = await getAccountInfo();
                if (resp && (resp.code === 200 || resp.code === 0) && resp.result) {
                    const accountId = resp.result.accountID;
                    if (accountId) {
                        setCurrentAccountId(accountId);
                    }
                }
            } catch (err) {
                console.error("Error fetching account info:", err);
            }
        };

        if (show) {
            fetchCurrentUser();
        }
    }, [show, user]);

    // Load rated members from localStorage (dùng username làm key)
    useEffect(() => {
        if (currentUsername) {
            try {
                const ratedData = localStorage.getItem(`trust_score_ratings_${currentUsername}`);
                if (ratedData) {
                    setRatedMembers(JSON.parse(ratedData));
                }
            } catch (err) {
                console.error("Error loading rated members:", err);
            }
        }
    }, [currentUsername]);

    // Fetch members and their trust scores
    const fetchMembersWithScores = async () => {
        if (!roomId) return;
        setLoading(true);
        try {
            // Get all members
            const res = await getMembersByRoom(roomId, 0, 100);
            if (res.code === 200 && res.result) {
                const memberList = res.result || [];
                setMembers(memberList);

                // Fetch trust scores for each member
                const scorePromises = memberList.map(async (member) => {
                    try {
                        const scoreRes = await api.get(`/api/v1/accounts/${member.accountID}/trust-score`);
                        if (scoreRes.data && (scoreRes.data.code === 200 || scoreRes.data.code === 0)) {
                            return {
                                accountId: member.accountID,
                                score: scoreRes.data.result?.trustScore || 0,
                            };
                        }
                    } catch (err) {
                        console.error(`Error fetching trust score for ${member.accountID}:`, err);
                    }
                    return { accountId: member.accountID, score: 0 };
                });

                const scoreResults = await Promise.all(scorePromises);
                const scoreMap = {};
                scoreResults.forEach(({ accountId, score }) => {
                    scoreMap[accountId] = score;
                });
                setScores(scoreMap);
            }
        } catch (err) {
            console.error("Error fetching members:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (show) {
            setCurrentPage(0); // Reset to first page when modal opens
            fetchMembersWithScores();
        }
    }, [show, roomId]);

    // Sort members by trust score (descending)
    const sortedMembers = [...members].sort((a, b) => {
        const scoreA = scores[a.accountID] || 0;
        const scoreB = scores[b.accountID] || 0;
        return scoreB - scoreA;
    });

    // Pagination
    const paginatedMembers = sortedMembers.slice(
        currentPage * pageSize,
        (currentPage + 1) * pageSize
    );
    const totalPages = Math.ceil(sortedMembers.length / pageSize);

    // Get score badge color
    const getScoreColor = (score) => {
        if (score >= 80) return "success";
        if (score >= 60) return "processing";
        if (score >= 40) return "warning";
        return "error";
    };

    // Get score label
    const getScoreLabel = (score) => {
        if (score >= 80) return "Xuất sắc";
        if (score >= 60) return "Tốt";
        if (score >= 40) return "Trung bình";
        return "Cần cải thiện";
    };

    // Handle like (increment trust score)
    const handleLike = async (accountId) => {
        if (!currentUsername) {
            showToast({
                message: "Vui lòng đăng nhập để đánh giá",
                variant: "warning",
                duration: 3000,
            });
            return;
        }

        if (currentAccountId && accountId === currentAccountId) {
            showToast({
                message: "Bạn không thể đánh giá chính mình",
                variant: "warning",
                duration: 3000,
            });
            return;
        }

        if (hasRated(accountId)) {
            showToast({
                message: "Bạn đã đánh giá thành viên này rồi",
                variant: "warning",
                duration: 3000,
            });
            return;
        }

        setRatingLoading({ ...ratingLoading, [accountId]: true });
        try {
            const res = await incrementTrustScore(accountId, 5, "like_rating");

            if (res && res.code === 200) {
                showToast({
                    message: "Đã đánh giá tích cực! Trust score đã được tăng.",
                    variant: "success",
                    duration: 3000,
                });
                // Update rated members
                const newRatedMembers = { ...ratedMembers, [accountId]: 'like' };
                setRatedMembers(newRatedMembers);
                // Save to localStorage (dùng username làm key)
                localStorage.setItem(`trust_score_ratings_${currentUsername}`, JSON.stringify(newRatedMembers));
                // Refresh trust score
                const scoreRes = await api.get(`/api/v1/accounts/${accountId}/trust-score`);
                if (scoreRes.data && (scoreRes.data.code === 200 || scoreRes.data.code === 0)) {
                    setScores({ ...scores, [accountId]: scoreRes.data.result?.trustScore || 0 });
                }
            } else {
                showToast({
                    message: res?.message || "Không thể đánh giá",
                    variant: "danger",
                    duration: 3000,
                });
            }
        } catch (err) {
            showToast({
                message: err.response?.data?.message || "Lỗi khi đánh giá",
                variant: "danger",
                duration: 3000,
            });
        } finally {
            setRatingLoading({ ...ratingLoading, [accountId]: false });
        }
    };

    // Handle dislike (decrement trust score)
    const handleDislike = async (accountId) => {
        if (!currentUsername) {
            showToast({
                message: "Vui lòng đăng nhập để đánh giá",
                variant: "warning",
                duration: 3000,
            });
            return;
        }

        if (currentAccountId && accountId === currentAccountId) {
            showToast({
                message: "Bạn không thể đánh giá chính mình",
                variant: "warning",
                duration: 3000,
            });
            return;
        }

        if (hasRated(accountId)) {
            showToast({
                message: "Bạn đã đánh giá thành viên này rồi",
                variant: "warning",
                duration: 3000,
            });
            return;
        }

        setRatingLoading({ ...ratingLoading, [accountId]: true });
        try {
            const res = await decrementTrustScore(accountId, 5, "dislike_rating");

            if (res && res.code === 200) {
                showToast({
                    message: "Đã đánh giá tiêu cực! Trust score đã bị giảm.",
                    variant: "success",
                    duration: 3000,
                });
                // Update rated members
                const newRatedMembers = { ...ratedMembers, [accountId]: 'dislike' };
                setRatedMembers(newRatedMembers);
                // Save to localStorage (dùng username làm key)
                localStorage.setItem(`trust_score_ratings_${currentUsername}`, JSON.stringify(newRatedMembers));
                // Refresh trust score
                const scoreRes = await api.get(`/api/v1/accounts/${accountId}/trust-score`);
                if (scoreRes.data && (scoreRes.data.code === 200 || scoreRes.data.code === 0)) {
                    setScores({ ...scores, [accountId]: scoreRes.data.result?.trustScore || 0 });
                }
            } else {
                showToast({
                    message: res?.message || "Không thể đánh giá",
                    variant: "danger",
                    duration: 3000,
                });
            }
        } catch (err) {
            showToast({
                message: err.response?.data?.message || "Lỗi khi đánh giá",
                variant: "danger",
                duration: 3000,
            });
        } finally {
            setRatingLoading({ ...ratingLoading, [accountId]: false });
        }
    };

    // Check if user has rated this member
    const hasRated = (accountId) => {
        return ratedMembers[accountId] !== undefined;
    };

    // Check if this is current user
    const isCurrentUser = (accountId) => {
        return currentAccountId && accountId === currentAccountId;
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
                    <TrophyOutlined /> Trust Score - Bảng điểm tin cậy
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
            ) : sortedMembers.length === 0 ? (
                <div className="text-center text-gray-500 py-3">
                    Không có thành viên nào trong phòng.
                </div>
            ) : (
                <>
                    <div style={{ marginBottom: "16px", padding: "12px", background: "#f0f2f5", borderRadius: "8px" }}>
                        <Text type="secondary">
                            Đánh giá thành viên trong phòng bằng cách Like (tăng 5 điểm) hoặc Dislike (giảm 5 điểm) trust score.
                            Mỗi người chỉ có thể đánh giá một lần và không thể đánh giá chính mình.
                        </Text>
                    </div>
                    <Table
                        dataSource={paginatedMembers}
                        rowKey="accountID"
                        bordered
                        pagination={{
                            current: currentPage + 1,
                            pageSize: pageSize,
                            total: sortedMembers.length,
                            showSizeChanger: false,
                            showTotal: (total, range) => `${range[0]}-${range[1]} / ${total} thành viên`,
                            onChange: (page) => setCurrentPage(page - 1),
                        }}
                        size="middle"
                        columns={[
                            {
                                title: "Hạng",
                                dataIndex: "rank",
                                render: (_, record, index) => {
                                    // Calculate global rank based on sortedMembers
                                    const globalIndex = sortedMembers.findIndex(m => m.accountID === record.accountID);
                                    const rank = globalIndex + 1;
                                    if (rank === 1) return <TrophyOutlined style={{ color: "#FFD700", fontSize: "20px" }} />;
                                    if (rank === 2) return <TrophyOutlined style={{ color: "#C0C0C0", fontSize: "20px" }} />;
                                    if (rank === 3) return <TrophyOutlined style={{ color: "#CD7F32", fontSize: "20px" }} />;
                                    return <Text strong>#{rank}</Text>;
                                },
                                width: 80,
                                align: "center",
                            },
                            {
                                title: "Tên người dùng",
                                dataIndex: "username",
                                align: "center",
                                render: (text) => <Text strong>{text}</Text>,
                            },
                            {
                                title: "Trust Score",
                                dataIndex: "accountID",
                                align: "center",
                                render: (accountId) => {
                                    const score = scores[accountId] || 0;
                                    return (
                                        <div>
                                            <Tag color={getScoreColor(score)} style={{ fontSize: "14px", padding: "4px 12px" }}>
                                                <StarOutlined /> {score}
                                            </Tag>
                                            <div style={{ marginTop: "4px" }}>
                                                <Text type="secondary" style={{ fontSize: "12px" }}>
                                                    {getScoreLabel(score)}
                                                </Text>
                                            </div>
                                        </div>
                                    );
                                },
                            },
                            {
                                title: "Ngày tham gia",
                                dataIndex: "joinedAt",
                                align: "center",
                                render: (value) =>
                                    value
                                        ? new Date(value).toLocaleString("vi-VN", {
                                            hour12: false,
                                        })
                                        : "—",
                            },
                            {
                                title: "Đánh giá",
                                dataIndex: "accountID",
                                align: "center",
                                width: 150,
                                render: (accountId) => {
                                    const isSelf = isCurrentUser(accountId);
                                    const hasRatedThis = hasRated(accountId);
                                    const isLoading = ratingLoading[accountId];
                                    const ratingType = ratedMembers[accountId];

                                    if (isSelf) {
                                        return (
                                            <Text type="secondary" style={{ fontSize: "12px" }}>
                                                (Bạn)
                                            </Text>
                                        );
                                    }

                                    return (
                                        <div style={{ display: "flex", gap: "8px", justifyContent: "center" }}>
                                            <Button
                                                type={ratingType === 'like' ? 'primary' : 'default'}
                                                icon={<LikeOutlined />}
                                                size="small"
                                                disabled={isSelf || hasRatedThis || isLoading}
                                                loading={isLoading && ratingType !== 'like'}
                                                onClick={() => handleLike(accountId)}
                                                style={{
                                                    color: ratingType === 'like' ? '#fff' : undefined,
                                                    borderColor: ratingType === 'like' ? '#1890ff' : undefined
                                                }}
                                            >
                                                Like
                                            </Button>
                                            <Button
                                                danger={ratingType === 'dislike'}
                                                icon={<DislikeOutlined />}
                                                size="small"
                                                disabled={isSelf || hasRatedThis || isLoading}
                                                loading={isLoading && ratingType !== 'dislike'}
                                                onClick={() => handleDislike(accountId)}
                                                style={{
                                                    color: ratingType === 'dislike' ? '#fff' : undefined,
                                                    borderColor: ratingType === 'dislike' ? '#ff4d4f' : undefined
                                                }}
                                            >
                                                Dislike
                                            </Button>
                                        </div>
                                    );
                                },
                            },
                        ]}
                    />
                </>
            )}
        </Modal>
    );
};

export default TrustScoreModal;

