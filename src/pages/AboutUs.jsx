// src/pages/AboutUs.jsx
import React from 'react';
import { Container, Row, Col, Image, Button } from 'react-bootstrap';
import '../styles/aboutus.css';
import logoImage from '../assets/logo.png';

const AboutUs = () => {
    return (
        <div className="aboutus-page">
            <Container className="py-5">
                {/* LOGO */}
                <div className="text-center mb-4">
                    <Image
                        src={logoImage}
                        alt="StudyMate Logo"
                        className="aboutus-logo"
                        fluid
                    />
                </div>

                {/* TITLE */}
                <h1 className="text-center aboutus-title mb-4">
                    Về <span className="highlight">StudyMate</span>
                </h1>

                {/* CONTENT */}
                <Row className="justify-content-center">
                    <Col md={10} lg={8}>
                        <div className="aboutus-card p-4">
                            <p>
                                Bạn có từng muốn học nhóm nhưng không biết tìm ai?
                                <br />
                                Hay từng thấy học một mình quá chán, dễ nản?
                            </p>

                            <p>
                                🤝 <strong>StudyMate</strong> – Nền tảng học nhóm, luyện thi, làm
                                đồ án dành riêng cho học sinh, sinh viên.
                            </p>

                            <h5 className="section-title">🎯 Sứ mệnh của StudyMate</h5>
                            <ul>
                                <li>Xây dựng cộng đồng sinh viên cùng nhau tiến bộ.</li>
                                <li>
                                    Giúp bạn tìm đồng đội cùng môn, cùng mục tiêu: qua môn, luyện
                                    A+, thi giữa kỳ, làm project,...
                                </li>
                                <li>
                                    StudyMate tin rằng: Học không chỉ là đạt điểm số mà là hành
                                    trình kết nối, phát triển và trở thành phiên bản trưởng thành
                                    nhất của chính mình.
                                </li>
                            </ul>

                            <h5 className="section-title">🚀 Vì sao StudyMate khác biệt?</h5>
                            <ul>
                                <li>
                                    Không phải lăn tăn khi học một mình nữa → luôn có đồng đội kề
                                    vai sát cánh.
                                </li>
                                <li>
                                    Có hệ thống uy tín → đảm bảo nhóm chất lượng, tránh spam, tài
                                    liệu ảo.
                                </li>
                                <li>
                                    Rất phù hợp với môn chuyên sâu, project-based ở các trường
                                    học.
                                </li>
                            </ul>

                            <h5 className="section-title">⚙️ Tính năng chính</h5>
                            <ul>
                                <li>Tìm nhóm học theo môn, mục tiêu, lịch trình.</li>
                                <li>
                                    Tạo nhóm học với yêu cầu rõ ràng (VD: cần bạn giỏi code
                                    Java).
                                </li>
                                <li>
                                    Chat nhóm riêng: chia sẻ tài liệu, vote lịch học, note
                                    deadline.
                                </li>
                                <li>
                                    Offline Meetup: học trực tiếp, check-in bằng QR & xác minh
                                    email.
                                </li>
                                <li>
                                    TrustScore: hệ thống uy tín minh bạch → tránh “join cho vui,
                                    không đóng góp”.
                                </li>
                                <li>
                                    Feedback sau buổi học: đánh giá tinh thần và đóng góp của từng
                                    thành viên.
                                </li>
                            </ul>

                            <div className="text-center mt-4">
                                <Button
                                    variant="primary"
                                    size="lg"
                                    className="btn-follow"
                                    href="https://facebook.com/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    👉 Theo dõi fanpage để cập nhật ngày launch chính thức!
                                </Button>
                            </div>
                        </div>
                    </Col>
                </Row>
            </Container>
        </div>
    );
};

export default AboutUs;
