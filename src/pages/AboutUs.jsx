import React from 'react';
import Header from '../components/Header';
import logoImage from '../assets/logo.png';
import khoanAvatar from '../assets/11zon_cropped.jpeg';
import {
    FaFacebookF,
    FaInstagram,
    FaEnvelope,
    FaUsers,
    FaBullseye,
    FaHandsHelping,
    FaCheckCircle,
    FaShieldAlt,
    FaMobileAlt,
    FaUserCircle, // Icon avatar mặc định
} from 'react-icons/fa';
import '../styles/aboutus.css'; // File CSS chính của chúng ta

// <<< TÔI ĐÃ THÊM: Icon cho từng thành viên
const teamMembers = [
    { name: 'Nguyễn Thủy Ngọc', role: 'Founder', avatar: <FaUserCircle /> },
    { name: 'Nguyễn Hữu Khoan', role: 'Developer', avatar: <img src={khoanAvatar} className="team-avatar-img" /> },
    { name: 'Võ Anh Khang', role: 'Developer', avatar: <FaUserCircle /> },
    { name: 'Lê Tấn Khang', role: 'UX/UI Designer', avatar: <FaUserCircle /> },
    { name: 'Trương Mỹ Vy', role: 'Marketer', avatar: <FaUserCircle /> },
    { name: 'Phan Phương Hoàng', role: 'Marketer', avatar: <FaUserCircle /> },
    // Thay <FaUserCircle /> bằng <img src={...} alt={...} /> nếu bạn có ảnh thật
];

// <<< TÔI ĐÃ THÊM: Dữ liệu cho các thẻ tính năng
const missionItems = [
    {
        icon: <FaUsers />,
        text: 'Xây dựng cộng đồng học tập tích cực, văn minh, không ai bị bỏ lại phía sau.',
    },
    {
        icon: <FaBullseye />,
        text: 'Trao quyền chủ động tìm nhóm, tìm bạn đồng hành học qua các nhóm phù hợp năng lực.',
    },
    {
        icon: <FaHandsHelping />,
        text: 'Tạo ra môi trường nơi mọi người có thể chia sẻ, giúp đỡ nhau tiến bộ thật sự.',
    },
];

const whyItems = [
    {
        icon: <FaCheckCircle />,
        text: 'Kết bạn, lập nhóm học, lên lịch, trao đổi tài liệu dễ dàng.',
    },
    {
        icon: <FaShieldAlt />,
        text: 'Đánh giá uy tín minh bạch - TrustScore hạn chế spam, nhóm "ảo".',
    },
    {
        icon: <FaMobileAlt />,
        text: 'Giao diện đơn giản, hiện đại, tối ưu cho cả di động và desktop.',
    },
];


const AboutUs = () => {
    return (
        <div className="aboutus-outer">
            <Header />
            <main className="aboutus-container">

                {/* === HERO SECTION === */}
                <section className="aboutus-hero">
                    <img src={logoImage} alt="StudyMate Logo" className="aboutus-logo" />
                    {/* <h1 className="aboutus-title">
            Về <span className="aboutus-brand-gradient">StudyMate</span>
          </h1> */}

                    {/* === THAY ĐỔI BẮT ĐẦU TỪ ĐÂY === */}
                    {/* Thay thế <p className="aboutus-slogan">...</span> */}
                    <div className="aboutus-quote-block">
                        <blockquote className="aboutus-quote">
                            "Nếu muốn đi nhanh, hãy đi một mình.<br />Nếu muốn đi xa, hãy đi cùng nhau."
                        </blockquote>
                        <figcaption className="aboutus-quote-attribution">
                            — Albert Einstein
                        </figcaption>
                        <p className="aboutus-quote-meme">
                            (không nói thế)
                        </p>
                    </div>
                    {/* === THAY ĐỔI KẾT THÚC TẠI ĐÂY === */}

                </section>

                {/* === FEATURES GRID === */}
                <section className="aboutus-grid">
                    {/* Card Sứ mệnh */}
                    <div className="aboutus-feature-card">
                        <h2 className="feature-card-title">Sứ mệnh của chúng tôi</h2>
                        <ul className="feature-list">
                            {missionItems.map((item, index) => (
                                <li key={index} className="feature-item">
                                    <span className="feature-item-icon">{item.icon}</span>
                                    <span className="feature-item-text">{item.text}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Card Vì sao */}
                    <div className="aboutus-feature-card">
                        <h2 className="feature-card-title">Vì sao chọn StudyMate?</h2>
                        <ul className="feature-list">
                            {whyItems.map((item, index) => (
                                <li key={index} className="feature-item">
                                    <span className="feature-item-icon">{item.icon}</span>
                                    <span className="feature-item-text">{item.text}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>

                {/* === TEAM SECTION === */}
                <section className="aboutus-team-section">
                    <h2 className="section-title">Đội ngũ phát triển</h2>
                    <div className="team-grid">
                        {teamMembers.map((member, index) => (
                            <div key={index} className="team-card">
                                <div className="team-avatar">
                                    {/* Nếu bạn có ảnh thật, thay thế dòng dưới */}
                                    {member.avatar}
                                    {/* Ví dụ khi có ảnh thật: 
                  <img src={member.avatarUrl} alt={member.name} className="team-avatar-img" /> 
                  */}
                                </div>
                                <h3 className="team-member-name">{member.name}</h3>
                                <p className="team-member-role">{member.role}</p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* === FOOTER & SOCIALS === */}
                <footer className="aboutus-footer">
                    <h2 className="section-title">Kết nối với chúng tôi</h2>
                    <div className="aboutus-social-row">
                        <a href="https://facebook.com/profile.php?id=61576987426254" className="aboutus-social-icon" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                            <FaFacebookF />
                        </a>
                        <a href="https://instagram.com/" className="aboutus-social-icon" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                            <FaInstagram />
                        </a>
                        <a href="mailto:studymate.contact@gmail.com" className="aboutus-social-icon" aria-label="Gmail">
                            <FaEnvelope />
                        </a>
                    </div>
                    <p className="aboutus-feedback">
                        💬 Muốn góp ý, báo lỗi hay khen tụi mình xíu hông?  
                        <br />
                        <a
                            href="https://forms.gle/Dq9EQq7DZ8WS3yqi9"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="aboutus-feedback-link"
                        >
                               Điền nhanh tại Google Form này nha 💖
                        </a>
                    </p>
                    <p className="aboutus-copyright">
                        © 2025 StudyMate. All rights reserved.
                    </p>
                </footer>

            </main>
        </div>
    );
};

export default AboutUs;