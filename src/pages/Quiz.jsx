import React, { useEffect, useState, useRef } from "react";
import { useParams, useLocation } from "react-router-dom";
import {
  Card,
  Typography,
  Button,
  Spin,
  Space,
  Progress,
  Radio,
  Pagination,
} from "antd";
import {
  ClockCircleOutlined,
  UserOutlined,
  QuestionCircleOutlined,
} from "@ant-design/icons";
import { getQuestionsByQuizSet } from "../services/quiz";
import { useToast } from "../context/ToastContext";
import Header from "../components/Header";
import "../styles/quiz.css";

const { Title, Text } = Typography;

const Quiz = () => {
  const { quizSetId } = useParams();
  const location = useLocation();
  const { showToast } = useToast();

  const [quizInfo, setQuizInfo] = useState(location.state?.quiz || null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isStarted, setIsStarted] = useState(false);
  const [answers, setAnswers] = useState({});
  const [score, setScore] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [showReview, setShowReview] = useState(false);
  const timerRef = useRef(null);

  const pageSize = 10;

  // Fetch quiz questions
  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const res = await getQuestionsByQuizSet(quizSetId);
        if (res.code === 200) {
          const parsed = res.result.map((q) => ({
            ...q,
            options: JSON.parse(q.options),
          }));
          setQuestions(parsed);
        } else {
          showToast({
            message: res.message || "Không thể tải câu hỏi",
            variant: "danger",
          });
        }
      } catch (err) {
        console.error(err);
        showToast({ message: "Lỗi khi tải dữ liệu quiz!", variant: "danger" });
      } finally {
        setLoading(false);
      }
    };
    fetchQuiz();
  }, [quizSetId]);

  // Start quiz
  const handleStartQuiz = () => {
    setIsStarted(true);
    setScore(null);
    setShowReview(false);

    const durationInSeconds = (quizInfo?.duration || 1) * 60;
    setTimeLeft(durationInSeconds);

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          handleSubmit(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Select answer
  const handleSelect = (questionID, optionIndex) => {
    setAnswers({ ...answers, [questionID]: optionIndex });
  };

  // Submit quiz
  const handleSubmit = (auto = false) => {
    clearInterval(timerRef.current);
    let correct = 0;

    questions.forEach((q) => {
      const correctIndex = q.answer.charCodeAt(0) - 65;
      if (answers[q.questionID] === correctIndex) correct++;
    });

    setScore(correct);
    setIsStarted(false);
    setShowReview(true);

    if (!auto)
      showToast({
        message: `Bạn đã nộp bài. Kết quả: ${correct}/${questions.length}`,
        variant: "success",
      });
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  if (loading)
    return (
      <div style={{ textAlign: "center", padding: 100 }}>
        <Spin size="large" />
      </div>
    );

  if (!quizInfo)
    return (
      <div style={{ textAlign: "center", padding: 100 }}>
        <Text type="secondary">Không tìm thấy thông tin quiz.</Text>
      </div>
    );

  // Paginate questions
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedQuestions = questions.slice(startIndex, endIndex);

  return (
    <>
      <Header />
      <div
        style={{
          minHeight: "100vh",
          background: "linear-gradient(180deg, #f9fbff 0%, #ffffff 100%)",
          padding: "60px 20px",
        }}
      >
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          {/* ===== BEFORE QUIZ ===== */}
          {!isStarted && !showReview && score === null && (
            <Card
              style={{
                padding: "40px 30px",
                borderRadius: 20,
                background: "linear-gradient(135deg, #ffffff, #f0f5ff)",
                boxShadow: "0 12px 30px rgba(0, 0, 0, 0.12)",
                marginBottom: 40,
              }}
            >
              <Space direction="vertical" size={16} style={{ width: "100%" }}>
                <Title level={2} style={{ margin: 0, color: "#1f2d3d" }}>
                  {quizInfo.quizSetName}
                </Title>

                <Text type="secondary" style={{ fontSize: 16 }}>
                  📘 Chủ đề: {quizInfo.topic}
                </Text>

                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 20,
                    marginTop: 10,
                    justifyContent: "flex-start",
                  }}
                >
                  <Space>
                    <QuestionCircleOutlined style={{ color: "#1890ff", fontSize: 18 }} />
                    <Text strong>{quizInfo.numberOfQuestions} câu hỏi</Text>
                  </Space>
                  <Space>
                    <ClockCircleOutlined style={{ color: "#52c41a", fontSize: 18 }} />
                    <Text strong>{quizInfo.duration} phút</Text>
                  </Space>
                  <Space>
                    <UserOutlined style={{ color: "#fa8c16", fontSize: 18 }} />
                    <Text>Người tạo: {quizInfo.createdBy}</Text>
                  </Space>
                </div>

                <Button
                  type="primary"
                  size="large"
                  onClick={handleStartQuiz}
                  style={{
                    marginTop: 25,
                    borderRadius: 12,
                    height: 50,
                    fontSize: 18,
                    fontWeight: 600,
                    width: 220,
                    background: "linear-gradient(90deg, #1890ff, #40a9ff)",
                    boxShadow: "0 6px 20px rgba(24,144,255,0.35)",
                    transition: "all 0.3s ease",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.boxShadow = "0 8px 25px rgba(24,144,255,0.45)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.boxShadow = "0 6px 20px rgba(24,144,255,0.35)")
                  }
                >
                  Làm bài
                </Button>

                <div
                  style={{
                    fontSize: 14,
                    color: "#666",
                    lineHeight: 1.6,
                    marginTop: 10,
                  }}
                >
                  Bài quiz chỉ mang tính chất ôn tập và có thể làm không giới hạn số lần. Đừng đặt
                  nặng kết quả nhé. Chúc bạn làm bài tốt!
                </div>
              </Space>
            </Card>

          )}

          {/* ===== DURING QUIZ ===== */}
          {isStarted && (
            <Card
              style={{
                padding: "30px 40px",
                borderRadius: 20,
                background: "#fff",
                boxShadow: "0 8px 25px rgba(0,0,0,0.08)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 20,
                }}
              >
                <Title level={4} style={{ margin: 0 }}>
                  Bài thi đang diễn ra
                </Title>
                <div>
                  <ClockCircleOutlined style={{ color: "#52c41a" }} />{" "}
                  <Text strong>{formatTime(timeLeft)}</Text>
                  <Progress
                    percent={(timeLeft / (quizInfo.duration * 60)) * 100}
                    showInfo={false}
                    strokeColor="#52c41a"
                    size="small"
                    style={{ width: 120, marginLeft: 10 }}
                  />
                </div>
              </div>

              {paginatedQuestions.map((q, idx) => (
                <div key={q.questionID} style={{ marginBottom: 25 }}>
                  <Text strong>
                    Câu {startIndex + idx + 1}: {q.question}
                  </Text>
                  <Radio.Group
                    onChange={(e) => handleSelect(q.questionID, e.target.value)}
                    value={answers[q.questionID]}
                    style={{ display: "block", marginTop: 10 }}
                  >
                    {q.options.map((opt, i) => (
                      <Radio
                        key={i}
                        value={i}
                        style={{ display: "block", margin: "6px 0" }}
                      >
                        {opt}
                      </Radio>
                    ))}
                  </Radio.Group>
                </div>
              ))}

              {questions.length > pageSize && (
                <Pagination
                  current={currentPage}
                  pageSize={pageSize}
                  total={questions.length}
                  onChange={(page) => setCurrentPage(page)}
                  showSizeChanger={false}
                  style={{ textAlign: "center", marginTop: 20 }}
                />
              )}

              <div style={{ textAlign: "center", marginTop: 40 }}>
                <Button
                  type="primary"
                  size="large"
                  onClick={() => handleSubmit(false)}
                  style={{
                    borderRadius: 10,
                    height: 45,
                    width: 200,
                    fontSize: 16,
                    fontWeight: 600,
                  }}
                >
                  Nộp bài
                </Button>
              </div>
            </Card>
          )}

          {/* ===== REVIEW AFTER SUBMIT ===== */}
          {showReview && (
            <Card
              style={{
                padding: "30px 40px",
                borderRadius: 20,
                background: "#fff",
                boxShadow: "0 8px 25px rgba(0,0,0,0.08)",
              }}
            >
              <Title level={3}>Kết quả chi tiết</Title>
              <Text strong>
                Tổng số đúng: {score}/{questions.length}
              </Text>

              {paginatedQuestions.map((q, idx) => {
                const correctIndex = q.answer.charCodeAt(0) - 65;
                const userAnswer = answers[q.questionID];
                const isCorrect = userAnswer === correctIndex;

                return (
                  <Card
                    key={q.questionID}
                    style={{
                      marginBottom: 15,
                      borderRadius: 10,
                      border: "1px solid #eee",
                      backgroundColor: isCorrect ? "#f6ffed" : "#fff1f0",
                    }}
                  >
                    <Text strong>
                      Câu {startIndex + idx + 1}: {q.question}
                    </Text>
                    <div style={{ marginTop: 10 }}>
                      {q.options.map((opt, i) => {
                        // Loại bỏ tiền tố kiểu "A. " nếu có
                        const cleanOption = opt.replace(/^[A-D]\.\s*/, "");

                        const isUserChoice = i === userAnswer;
                        const isAnswer = i === correctIndex;
                        return (
                          <div
                            key={i}
                            style={{
                              padding: "4px 8px",
                              marginBottom: 4,
                              borderRadius: 5,
                              backgroundColor: isAnswer
                                ? "#d9f7be"
                                : isUserChoice && !isCorrect
                                  ? "#ffa39e"
                                  : "#f5f5f5",
                              fontWeight: isAnswer || isUserChoice ? 600 : "normal",
                            }}
                          >
                            {String.fromCharCode(65 + i)}. {cleanOption}
                            {isAnswer && " ✅"}
                            {isUserChoice && !isCorrect && " ❌"}
                          </div>
                        );
                      })}

                    </div>
                  </Card>
                );
              })}

              {questions.length > pageSize && (
                <Pagination
                  current={currentPage}
                  pageSize={pageSize}
                  total={questions.length}
                  onChange={(page) => setCurrentPage(page)}
                  showSizeChanger={false}
                  style={{ textAlign: "center", marginTop: 20 }}
                />
              )}

              <div style={{ textAlign: "center", marginTop: 20 }}>
                <Button
                  type="primary"
                  onClick={() => {
                    setScore(null);
                    setAnswers({});
                    setCurrentPage(1);
                    setShowReview(false);  // reset review
                    setIsStarted(false);   // reset trạng thái quiz
                  }}
                  style={{ marginBottom: 8 }}
                >
                  Làm lại
                </Button>

                <div style={{ fontSize: 12, color: "#888" }}>
                  Các đáp án chỉ mang tính tham khảo dựa trên truy vấn của Gemini.
                  Vui lòng kiểm tra kỹ.
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </>
  );
};

export default Quiz;
