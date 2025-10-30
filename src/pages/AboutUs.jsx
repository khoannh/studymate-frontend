import React from 'react';
import { Container, Row, Col, Image, Button } from 'react-bootstrap';
import { motion } from 'framer-motion';
import { FaUsers, FaRocket, FaStar, FaCheckCircle } from 'react-icons/fa';
import '../styles/aboutus.css';
import logoImage from '../assets/logo.png';

const AboutUs = () => {
    return (
        <div className="aboutus-page gradient-bg py-5">
            <Container>
                {/* LOGO */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.6 }}
                    className="text-center mb-4"
                >
                    <Image src={logoImage} alt="StudyMate Logo" className="aboutus-logo" fluid />
                </motion.div>

                {/* TITLE */}
                <motion.h1
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="text-center aboutus-title mb-4"
                >
                    Về <span className="highlight">StudyMate</span>
                </motion.h1>

                {/* CONTENT */}
                <Row className="justify-content-center">
                    <Col md={10} lg={8}>
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.7 }}
                            className="aboutus-card p-4 shadow-lg"
                        >
                            <p className="intro-text text-center">
                                Học không phải là hành trình đơn độc.
                                <br /> Cùng đồng đội, mọi thử thách trở nên nhẹ nhàng hơn 💙
                            </p>

                            <h5 className="section-title"><FaRocket /> Sứ mệnh của StudyMate</h5>
                            <ul>
                                <li>Xây dựng cộng đồng học tập tử tế và tiến bộ.</li>
                                <li>Kết nối sinh viên có cùng mục tiêu học tập và phát triển.</li>
                                <li>Biến việc học thành một hành trình có động lực và niềm vui.</li>
                            </ul>

                            <h5 className="section-title"><FaStar /> Vì sao StudyMate khác biệt?</h5>
                            <ul>
                                <li>Không học một mình nữa — luôn có đồng đội sát cánh.</li>
                                <li>Hệ thống uy tín minh bạch, tránh spam và nhóm ảo.</li>
                                <li>Phù hợp cho cả học lý thuyết & làm project thực chiến.</li>
                            </ul>

                            <h5 className="section-title"><FaUsers /> Tính năng chính</h5>
                            <ul>
                                <li>Tìm nhóm học theo môn, lịch, và mục tiêu.</li>
                                <li>Tạo nhóm học với yêu cầu rõ ràng (ví dụ: cần người code mạnh).</li>
                                <li>Chat nhóm riêng, chia sẻ tài liệu và vote lịch học.</li>
                                <li>Meetup Offline thông qua QR check-in.</li>
                                <li><FaCheckCircle /> TrustScore đảm bảo sự đóng góp công bằng.</li>
                            </ul>

                            <div className="text-center mt-4">
                                <Button
                                    variant="primary"
                                    size="lg"
                                    className="btn-follow gradient-btn"
                                    href="https://www.facebook.com/profile.php?id=61576987426254"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    👉 Theo dõi fanpage để cập nhật ngày launch!
                                </Button>
                            </div>
                        </motion.div>
                    </Col>
                </Row>
            </Container>
        </div>
    );
};

export default AboutUs;
