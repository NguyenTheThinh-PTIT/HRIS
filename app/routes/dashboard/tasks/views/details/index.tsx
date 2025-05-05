import { BackwardOutlined, SendOutlined, LoadingOutlined } from "@ant-design/icons";
import { Button, Col, Flex, Row, Space, Tag, message, Spin, Typography } from "antd";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import CommentSection from "./commentList";
import RejectButton from "~/components/buttons/reject";
import AcceptButton from "~/components/buttons/accept";
import NotCompleteButton from "~/components/buttons/notComplete";
import CompleteButton from "~/components/buttons/complete";
import { fetchTaskById, confirmTask, confirmTaskCompletion } from "~/services/taskService";
import type { TaskData } from "~/services/taskService";
import dayjs from "dayjs";
import { getCurrentUser } from "~/utils/auth";

const { Paragraph } = Typography;

export default function TaskDetails() {
    const [taskId, setTaskId] = useState<string | null>(null);
    const [task, setTask] = useState<TaskData | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [currentUser, setCurrentUser] = useState<any>(null);
    const [isAssignee, setIsAssignee] = useState<boolean>(false);
    const [isAssigner, setIsAssigner] = useState<boolean>(false);
    
    const params = useParams();
    const navigate = useNavigate();
    
    useEffect(() => {
        // Get the taskId from the URL parameters
        const id = params.taskId;
        if (id) {
            setTaskId(id);
            loadTaskData(id);
        }
        
        // Get current user
        const user = getCurrentUser();
        if (user) {
            setCurrentUser(user);
        }
    }, [params.taskId]);
    
    const loadTaskData = async (id: string) => {
        try {
            setLoading(true);
            const response = await fetchTaskById(id);
            
            if (response) {
                setTask(response);
                
                // Check if current user is assignee or assigner
                if (currentUser) {
                    if (response.assignedTo && response.assignedTo.id === currentUser.id) {
                        setIsAssignee(true);
                    }
                    if (response.assignedBy && response.assignedBy.id === currentUser.id) {
                        setIsAssigner(true);
                    }
                }
            } else {
                message.error('Không thể tải thông tin công việc');
            }
        } catch (error) {
            console.error('Error fetching task:', error);
            message.error('Không thể tải thông tin công việc');
        } finally {
            setLoading(false);
        }
    };
    
    const handleConfirmTask = async (status: 'accepted' | 'rejected') => {
        if (!taskId) return;
        
        try {
            await confirmTask({
                taskId: Number(taskId),
                status
            });
            
            message.success(`Đã ${status === 'accepted' ? 'chấp nhận' : 'từ chối'} công việc`);
            loadTaskData(taskId);
        } catch (error) {
            console.error('Error confirming task:', error);
            message.error(`Không thể ${status === 'accepted' ? 'chấp nhận' : 'từ chối'} công việc`);
        }
    };
    
    const handleCompleteTask = async (status: 'completed' | 'not_completed') => {
        if (!taskId) return;
        
        try {
            await confirmTaskCompletion({
                taskId: Number(taskId),
                status
            });
            
            message.success(`Đã đánh dấu công việc ${status === 'completed' ? 'hoàn thành' : 'chưa hoàn thành'}`);
            loadTaskData(taskId);
        } catch (error) {
            console.error('Error completing task:', error);
            message.error(`Không thể đánh dấu công việc ${status === 'completed' ? 'hoàn thành' : 'chưa hoàn thành'}`);
        }
    };
    
    const getStatusTag = () => {
        if (!task || !task.status) return <Tag color="default">Không xác định</Tag>;
        
        switch (task.status.toLowerCase()) {
            case 'pending':
                return <Tag color="orange">Chờ xác nhận</Tag>;
            case 'accepted':
                return <Tag color="blue">Đã nhận việc</Tag>;
            case 'rejected':
                return <Tag color="red">Đã từ chối</Tag>;
            case 'completed':
                return <Tag color="green">Hoàn thành</Tag>;
            case 'not_completed':
                return <Tag color="volcano">Chưa hoàn thành</Tag>;
            default:
                return <Tag color="default">{task.status}</Tag>;
        }
    };
    
    const renderActionButtons = () => {
        if (!task || !task.status) return null;
        
        if (isAssignee && task.status === 'pending') {
            return (
                <Space>
                    <Button 
                        danger 
                        onClick={() => handleConfirmTask('rejected')}
                    >
                        Từ chối
                    </Button>
                    <Button 
                        type="primary" 
                        onClick={() => handleConfirmTask('accepted')}
                    >
                        Chấp nhận
                    </Button>
                </Space>
            );
        }
        
        if (isAssigner && task.status === 'accepted') {
            return (
                <Space>
                    <Button 
                        danger 
                        onClick={() => handleCompleteTask('not_completed')}
                    >
                        Chưa hoàn thành
                    </Button>
                    <Button 
                        type="primary" 
                        onClick={() => handleCompleteTask('completed')}
                    >
                        Đánh dấu hoàn thành
                    </Button>
                </Space>
            );
        }
        
        return null;
    };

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
                    {renderActionButtons()}
                </div>
            </Flex>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '40px 0' }}>
                    <Spin indicator={<LoadingOutlined style={{ fontSize: 24 }} spin />} />
                    <p>Đang tải thông tin công việc...</p>
                </div>
            ) : !task ? (
                <div style={{ textAlign: 'center', padding: '40px 0' }}>
                    <p>Không tìm thấy thông tin công việc hoặc công việc không tồn tại.</p>
                </div>
            ) : (
                <Row gutter={[8, 8]} style={{ marginTop: '20px' }}>
                    <Col span={8}>
                        <div style={{ fontSize: '14px', backgroundColor: 'white', borderRadius: '8px', padding: '10px 15px', boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)' }}>
                            <Flex justify="space-between" align="center">
                                <h2 style={{fontSize: '16px', fontWeight: 'bold'}}>Thông tin công việc</h2>
                                {getStatusTag()}
                            </Flex>
                            <Row gutter={[8, 8]}>
                                <Col span={10}>
                                    <p style={{fontWeight: '600'}}>Mã công việc:</p>
                                </Col>
                                <Col span={14}>
                                    <p>{task.id || 'Chưa có mã'}</p>
                                </Col>
                            </Row>
                            <Row gutter={[8, 8]}>
                                <Col span={10}>
                                    <p style={{fontWeight: '600'}}>Công việc:</p>
                                </Col>
                                <Col span={14}>
                                    <p>{task.taskName}</p>
                                </Col>
                            </Row>
                            <Row gutter={[8, 8]}>
                                <Col span={10}>
                                    <p style={{fontWeight: '600'}}>Nội dung công việc:</p>
                                </Col>
                                <Col span={14}>
                                    <Paragraph ellipsis={{ rows: 3, expandable: true, symbol: 'Xem thêm' }}>
                                        {task.description}
                                    </Paragraph>
                                </Col>
                            </Row>
                            <Row gutter={[8, 8]}>
                                <Col span={10}>
                                    <p style={{fontWeight: '600'}}>Ngày bắt đầu dự kiến:</p>
                                </Col>
                                <Col span={14}>
                                    <p>{task.startDate ? dayjs(task.startDate).format('DD/MM/YYYY') : 'Chưa cập nhật'}</p>
                                </Col>
                            </Row>
                            <Row gutter={[8, 8]}>
                                <Col span={10}>
                                    <p style={{fontWeight: '600'}}>Ngày kết thúc dự kiến:</p>
                                </Col>
                                <Col span={14}>
                                    <p>{task.endDate ? dayjs(task.endDate).format('DD/MM/YYYY') : 'Chưa cập nhật'}</p>
                                </Col>
                            </Row>
                            <Row gutter={[8, 8]}>
                                <Col span={10}>
                                    <p style={{fontWeight: '600'}}>Người giao việc:</p>
                                </Col>
                                <Col span={14}>
                                    <p>{task.assignedBy?.fullName || 'Không xác định'}</p>
                                </Col>
                            </Row>
                            <Row gutter={[8, 8]}>
                                <Col span={10}>
                                    <p style={{fontWeight: '600'}}>Người thực hiện:</p>
                                </Col>
                                <Col span={14}>
                                    <p>{task.assignedTo?.fullName || 'Không xác định'}</p>
                                </Col>
                            </Row>
                            {task.documentLink && (
                                <Row gutter={[8, 8]}>
                                    <Col span={10}>
                                        <p style={{fontWeight: '600'}}>Tài liệu:</p>
                                    </Col>
                                    <Col span={14}>
                                        <a href={task.documentLink} target="_blank" rel="noopener noreferrer">
                                            Tải xuống tài liệu
                                        </a>
                                    </Col>
                                </Row>
                            )}
                        </div>
                    </Col>

                    <Col span={16}>
                        <CommentSection taskId={task.id?.toString()} />
                    </Col>
                </Row>
            )}
        </div>
    );
}