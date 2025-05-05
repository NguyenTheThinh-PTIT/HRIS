import { BackwardOutlined, SendOutlined } from "@ant-design/icons";
import { Button, Col, Flex, Row, Space, Tag } from "antd";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import CommentSection from "./commentList";
import RejectButton from "~/components/buttons/reject";
import AcceptButton from "~/components/buttons/accept";
import NotCompleteButton from "~/components/buttons/notComplete";
import CompleteButton from "~/components/buttons/complete";

export default function TaskDetails() {
    const [taskId, setTaskId] = useState<string | null>(null); // Initialize taskId state
    const params = useParams();
    const navigate = useNavigate();
    useEffect(() => {
        // Get the taskId from the URL parameters
        const id = params.taskId;
        if (id) {
            setTaskId(id); // Set the taskId state
        }
    }, [params.taskId]); // Dependency array to re-run effect when taskId changes

    return (
        <div>
            <Button
                type="default"
                size="large"
                icon={<BackwardOutlined />}
                onClick={() => navigate('/dashboard/tasks')}
            >
                Quay lại
            </Button>

            <Flex justify="space-between" align="center">
                <h1 style={{ fontSize: '18px', fontWeight: 'bold' }}>Chi tiết công việc</h1>
                <div>
                    <Space >
                        <RejectButton></RejectButton>
                        <AcceptButton></AcceptButton>
                    </Space>
                </div>
            </Flex>

            <Row gutter={[8, 8]} style={{ marginTop: '20px' }}>
                <Col span={8}>
                    <div style={{ fontSize: '14px', backgroundColor: 'white', borderRadius: '8px', padding: '10px 15px', boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)' }}>
                        <Flex justify="space-between" align="center">
                            <h2 style={{fontSize: '16px', fontWeight: 'bold'}}>Thông tin công việc</h2>
                            <Tag color="orange">Chờ xử lý</Tag>
                        </Flex>
                        <Row gutter={[8, 8]}>
                            <Col span={10}>
                                <p style={{fontWeight: '600'}}>Mã công việc:</p>
                            </Col>
                            <Col span={14}>
                                <p>001</p>
                            </Col>
                        </Row>
                        <Row gutter={[8, 8]}>
                            <Col span={10}>
                                <p style={{fontWeight: '600'}}>Công việc:</p>
                            </Col>
                            <Col span={14}>
                                <p>Đăng bài lên page TYP</p>
                            </Col>
                        </Row>
                        <Row gutter={[8, 8]}>
                            <Col span={10}>
                                <p style={{fontWeight: '600'}}>Nội dung công việc:</p>
                            </Col>
                            <Col span={14}>
                                <p>Đăng bài hướng dẫn tuyển sinh, yêu cầu có nội dung thu hút,...</p>
                            </Col>
                        </Row>
                        <Row gutter={[8, 8]}>
                            <Col span={10}>
                                <p style={{fontWeight: '600'}}>Ngày bắt đầu dự kiến:</p>
                            </Col>
                            <Col span={14}>
                                <p>05/05/2025</p>
                            </Col>
                        </Row>
                        <Row gutter={[8, 8]}>
                            <Col span={10}>
                                <p style={{fontWeight: '600'}}>Ngày kết thúc dự kiến:</p>
                            </Col>
                            <Col span={14}>
                                <p>10/05/2025</p>
                            </Col>
                        </Row>
                        <Row gutter={[8, 8]}>
                            <Col span={10}>
                                <p style={{fontWeight: '600'}}>Người giao việc:</p>
                            </Col>
                            <Col span={14}>
                                <p>Nguyễn Văn A</p>
                            </Col>
                        </Row>
                        <Row gutter={[8, 8]}>
                            <Col span={10}>
                                <p style={{fontWeight: '600'}}>Người thực hiện:</p>
                            </Col>
                            <Col span={14}>
                                <p>Nguyễn Thế Thịnh</p>
                            </Col>
                        </Row>
                        <Row gutter={[8, 8]}>
                            <Col span={10}>
                                <p style={{fontWeight: '600'}}>Tài liệu:</p>
                            </Col>
                            <Col span={14}>
                                <p>File.docx</p>
                            </Col>
                        </Row>
                        
                    </div>
                </Col>

                <Col span={16}>
                    <CommentSection/>
                </Col>
            </Row>
        </div>
    );
}