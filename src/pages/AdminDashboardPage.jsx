import React, { useEffect, useState, useMemo } from "react";
import { Card, Spinner, Row, Col, Badge, Form } from "react-bootstrap";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    CartesianGrid,
    LineChart,
    Line,
} from "recharts";
import Header from "../components/Header";
import { getAdminStatistics } from "../services/admin";

const AdminDashboardPage = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [filterType, setFilterType] = useState("month");
    const [selectedValue, setSelectedValue] = useState(new Date().getMonth() + 1);
    const [compareRate, setCompareRate] = useState({ user: 0, room: 0 });

    useEffect(() => {
        (async () => {
            try {
                const res = await getAdminStatistics();
                const data = res.result;
                setStats(data);
                calculateMonthCompare(data, selectedValue);
            } catch {
                alert("⚠️ Lỗi tải dữ liệu!");
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const calculateMonthCompare = (data, month) => {
        const prev = month - 1;
        const getVal = (map, key) => map?.[`Tháng ${key}`] ?? 0;
        const userNow = getVal(data.userRegistrationsByMonth, month);
        const userPrev = getVal(data.userRegistrationsByMonth, prev);
        const userRate = userPrev === 0 ? 100 : ((userNow - userPrev) / userPrev) * 100;

        const roomNow = getVal(data.roomCreationsByMonth, month);
        const roomPrev = getVal(data.roomCreationsByMonth, prev);
        const roomRate = roomPrev === 0 ? 100 : ((roomNow - roomPrev) / roomPrev) * 100;

        setCompareRate({ user: userRate.toFixed(1), room: roomRate.toFixed(1) });
    };

    const calculateWeekCompare = (data, week) => {
        const prev = week - 1;
        const getVal = (map, key) => map?.[`Tuần ${key}`] ?? 0;
        const userNow = getVal(data.userRegistrationsByWeek, week);
        const userPrev = getVal(data.userRegistrationsByWeek, prev);
        const userRate = userPrev === 0 ? 100 : ((userNow - userPrev) / userPrev) * 100;

        const roomNow = getVal(data.roomCreationsByWeek, week);
        const roomPrev = getVal(data.roomCreationsByWeek, prev);
        const roomRate = roomPrev === 0 ? 100 : ((roomNow - roomPrev) / roomPrev) * 100;

        setCompareRate({ user: userRate.toFixed(1), room: roomRate.toFixed(1) });
    };

    const handleFilterTypeChange = (value) => {
        setFilterType(value);
        setCompareRate({ user: 0, room: 0 });

        if (value === "month") {
            const current = new Date().getMonth() + 1;
            setSelectedValue(current);
            calculateMonthCompare(stats, current);
        } else {
            const currentWeek = 1; // Tuần mặc định
            setSelectedValue(currentWeek);
            calculateWeekCompare(stats, currentWeek);
        }
    };

    const handleFilterSelect = (value) => {
        setSelectedValue(value);
        if (filterType === "month") calculateMonthCompare(stats, value);
        else calculateWeekCompare(stats, value);
    };

    const dataUser = useMemo(() => {
        if (!stats) return [];

        if (filterType === "month") {
            const cur = selectedValue;
            const prev = selectedValue - 1;

            return [
                { time: `Tháng ${prev}`, count: stats.userRegistrationsByMonth[`Tháng ${prev}`] ?? 0 },
                { time: `Tháng ${cur}`, count: stats.userRegistrationsByMonth[`Tháng ${cur}`] ?? 0 },
            ];
        } else {
            const cur = selectedValue;
            const prev = selectedValue - 1;

            return [
                { time: `Tuần ${prev}`, count: stats.userRegistrationsByWeek[`Tuần ${prev}`] ?? 0 },
                { time: `Tuần ${cur}`, count: stats.userRegistrationsByWeek[`Tuần ${cur}`] ?? 0 },
            ];
        }
    }, [stats, filterType, selectedValue]);

    const dataRoom = useMemo(() => {
        if (!stats) return [];

        if (filterType === "month") {
            const cur = selectedValue;
            const prev = selectedValue - 1;

            return [
                { time: `Tháng ${prev}`, count: stats.roomCreationsByMonth[`Tháng ${prev}`] ?? 0 },
                { time: `Tháng ${cur}`, count: stats.roomCreationsByMonth[`Tháng ${cur}`] ?? 0 },
            ];
        } else {
            const cur = selectedValue;
            const prev = selectedValue - 1;

            return [
                { time: `Tuần ${prev}`, count: stats.roomCreationsByWeek[`Tuần ${prev}`] ?? 0 },
                { time: `Tuần ${cur}`, count: stats.roomCreationsByWeek[`Tuần ${cur}`] ?? 0 },
            ];
        }
    }, [stats, filterType, selectedValue]);

    if (loading || !stats) return <div className="text-center mt-5"><Spinner animation="border" /></div>;

    return (
        <>
            <Header />
            <div className="container mt-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                    <h3 className="fw-bold">📊 Admin Dashboard</h3>

                    <div className="d-flex gap-2">
                        <Form.Select style={{ width: 130 }} value={filterType} onChange={(e) => handleFilterTypeChange(e.target.value)}>
                            <option value="month">Theo tháng</option>
                            <option value="week">Theo tuần</option>
                        </Form.Select>

                        <Form.Select style={{ width: 140 }} value={selectedValue} onChange={(e) => handleFilterSelect(Number(e.target.value))}>
                            {filterType === "month"
                                ? [...Array(12)].map((_, i) => <option key={i + 1} value={i + 1}>Tháng {i + 1}</option>)
                                : [...Array(52)].map((_, i) => <option key={i + 1} value={i + 1}>Tuần {i + 1}</option>)
                            }
                        </Form.Select>
                    </div>
                </div>

                <Row className="g-3">
                    <Col md={3}>
                        <Card className="shadow-sm p-3 text-center">
                            <h6>👥 Tổng người dùng</h6>
                            <h2 className="fw-bold text-primary">{stats.totalUsers}</h2>
                            <Badge bg="light" text="dark">{compareRate.user}% so với trước</Badge>
                        </Card>
                    </Col>
                    <Col md={3}>
                        <Card className="shadow-sm p-3 text-center">
                            <h6>🏠 Tổng phòng</h6>
                            <h2 className="fw-bold text-success">{stats.totalRooms}</h2>
                            <Badge bg="light" text="dark">{compareRate.room}% so với trước</Badge>
                        </Card>
                    </Col>
                    <Col md={3}>
                        <Card className="shadow-sm p-3 text-center">
                            <h6>💰 Tổng doanh thu</h6>
                            <h2 className="fw-bold text-warning">
                                {stats.totalRevenue ? new Intl.NumberFormat('vi-VN').format(stats.totalRevenue) : 0} đ
                            </h2>
                            <Badge bg="light" text="dark">Từ giao dịch đã thanh toán</Badge>
                        </Card>
                    </Col>
                    <Col md={3}>
                        <Card className="shadow-sm p-3 text-center">
                            <h6>📝 Tổng lượt giao dịch đã thành công</h6>
                            <h2 className="fw-bold text-info">{stats.totalPaidTransactions}</h2>
                            <Badge bg="light" text="dark">Từ giao dịch đã thanh toán</Badge>
                        </Card>
                    </Col>
                </Row>

                <Row className="mt-4 g-3">
                    <Col md={6}>
                        <Card className="p-3 shadow-sm">
                            <h5>👥 Người dùng theo {filterType}</h5>
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={dataUser}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="time" />
                                    <YAxis />
                                    <Tooltip />
                                    <Bar dataKey="count" fill="#8884d8" />
                                </BarChart>
                            </ResponsiveContainer>
                        </Card>
                    </Col>

                    <Col md={6}>
                        <Card className="p-3 shadow-sm">
                            <h5>🏠 Phòng tạo theo {filterType}</h5>
                            <ResponsiveContainer width="100%" height={300}>
                                <LineChart data={dataRoom}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="time" />
                                    <YAxis />
                                    <Tooltip />
                                    <Line dataKey="count" stroke="#82ca9d" strokeWidth={2} />
                                </LineChart>
                            </ResponsiveContainer>
                        </Card>
                    </Col>
                </Row>
            </div>
        </>
    );
};

export default AdminDashboardPage;
