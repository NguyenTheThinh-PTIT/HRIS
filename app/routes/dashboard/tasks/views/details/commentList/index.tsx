import React, { useEffect, useRef, useState } from "react";
import { Avatar, Button, Input, List, message, Pagination, Space, Typography, Upload } from "antd";
import { UserOutlined, FilePdfOutlined, CloseOutlined, UploadOutlined } from "@ant-design/icons";
import { sendMessage, subscribeToMessages } from "~/services/socketService";
import { getAuthToken } from "~/utils/auth";
import { useSelector } from "react-redux";
import { selectChat } from "~/store/chatSlice";
import { selectCurrentUser } from "~/store/authSlice";
import dayjs from "dayjs";

const { Text, Paragraph } = Typography;

interface CommentItem {
    id?: number;
    receiver?: string;
    sender?: string;
    taskId: number;
    type: string;
    content: string;
    file?: string;
    date: string;
    color: string;
}

interface CommentSectionProps {
    task: any;
}


const CommentSection: React.FC<CommentSectionProps> = ({ task }) => {
    const newComments = useSelector(selectChat);
    const [comments, setComments] = useState<CommentItem[]>([]);
    const [messageText, setMessageText] = useState<string>("");
    const [file, setFile] = useState<File | null>(null);
    const currentUser = useSelector(selectCurrentUser);
    const listRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        if (listRef.current) {
            listRef.current.scrollTop = listRef.current.scrollHeight;
        }
    };


    const sendTextMessage = () => {
        if (!messageText.trim()) return;
        const message = {
            sender: currentUser?.username,
            receiver: task.assignee.username === currentUser?.username ? task.assignor.username : task.assignee.username,
            taskId: task.id,
            content: messageText,
            type: "text",
        };

        setComments((prevComments) => [
            ...prevComments,
            {
                id: prevComments.length,
                ...message,
                date: new Date().toLocaleString(),
                color: message.sender === currentUser?.username ? "#1890ff" : "#fa8c16",
            },
        ]);

        // Gửi qua WebSocket
        sendMessage(message);
        setMessageText("");
        setTimeout(scrollToBottom, 100);
    };

    const sendFileMessage = async () => {
        if (!file) return;

        const formData = new FormData();
        formData.append("file", file);

        const metadata = { sender: currentUser?.username, receiver: task.assignee.username === currentUser?.username ? task.assignor.username : task.assignee.username, taskId: task.id };
        formData.append("metadata", new Blob([JSON.stringify(metadata)], { type: "application/json" }));

        const response = await fetch("http://localhost:8080/file/upload", {
            method: "POST",
            headers: { "Authorization": `Bearer ${getAuthToken()}` },
            body: formData,
        });

        if (response.ok) {
            const data = await response.json();
            const message = {
                ...metadata,
                content: data.url,
                type: file.type.startsWith("image/") ? "image" : "file",
            };

            setComments((prevComments) => [
                ...prevComments,
                { ...message, date: new Date().toLocaleString(), color: message.sender === currentUser?.username ? "#1890ff" : "#fa8c16" },
            ]);

            sendMessage(message);
            setFile(null);
            setTimeout(scrollToBottom, 100);
        } else {
            message.error("Gửi file thất bại.");
        }
    };

    useEffect(() => {
        const loadChatHistory = async () => {
            try {
                const response = await fetch(`http://localhost:8080/chat/history?sender=${task.assignor.username}&receiver=${task.assignee.username}&taskId=${task.id}`, {
                    headers: { "Authorization": `Bearer ` + getAuthToken() }
                });

                if (response.ok) {
                    const data = await response.json();
                    setComments(data.reverse().map((data: any, idx: any) => ({
                        ...data,
                        id: idx,
                        color: data.sender === currentUser?.username ? "#1890ff" : "#fa8c16",
                        date: dayjs(data.createdAt).format('DD/MM/YYYY HH:mm:ss'),
                    })));
                    setTimeout(scrollToBottom, 100); // Đợi comments render rồi mới kéo
                } else {
                    message.error("Không thể tải lịch sử tin nhắn.");
                }
            } catch (error) {
                console.error("Lỗi khi tải lịch sử tin nhắn:", error);
                message.error("Lỗi khi tải lịch sử tin nhắn.");
            }
        };

        loadChatHistory();
    }, [task]);

    useEffect(() => {
        if (newComments.length > 0) {
            setComments((prevComments) => [
                ...prevComments,
                {
                    id: prevComments.length,
                    ...newComments[0],
                    date: dayjs(newComments[0].createdAt).format('DD/MM/YYYY HH:mm:ss'),
                    // color: prevComments.length % 2 === 0 ? "#1890ff" : "#fa8c16",
                    color: newComments[0].sender === currentUser?.username ? "#1890ff" : "#fa8c16",
                },
            ]);
            setTimeout(scrollToBottom, 100); // Kéo xuống khi có tin mới
        }
    }, [newComments]);


    const renderItem = (item: CommentItem) => {
        const isImage = item.type === "image";
        const isFile = item.type === "file";

        return (
            <div key={item.id} style={{ padding: 12, marginBottom: 8, backgroundColor: "#fff", borderLeft: `4px solid ${item.color}`, borderRadius: 4 }}>
                <Space align="start">
                    <Avatar icon={<UserOutlined />} style={{ backgroundColor: item.color }} />
                    <div>
                        <Text strong>{item.sender}</Text>
                        <Text type="secondary"> (to: {item.receiver})</Text>
                    </div>
                </Space>
                <Text type="secondary" style={{ float: "right" }}>{item.date}</Text>
                <Paragraph style={{ marginTop: 8 }}>
                    {isImage ? (
                        <a href={item.content} target="_blank" rel="noopener noreferrer">
                            <img src={item.content} alt="file" style={{ maxWidth: "200px", cursor: "pointer", borderRadius: "8px" }} />
                        </a>
                    ) : isFile ? (
                        <a href={item.content} target="_blank" rel="noopener noreferrer" download>
                            <Button type="link" icon={<FilePdfOutlined />}>Tải xuống</Button>
                        </a>
                    ) : (
                        item.content
                    )}
                </Paragraph>
            </div>
        );
    };


    return (
        <div style={
            { 
                fontSize: '14px', 
                backgroundColor: 'white', 
                borderRadius: '8px', 
                padding: '10px 15px', 
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)' 
            }}>
            <h3>Ý kiến</h3>

            <List
                ref={listRef} 
                dataSource={comments}
                renderItem={renderItem}
                pagination={false}
                style={{ maxHeight: 400, overflowY: 'auto' }}
            />

            <div style={{ textAlign: "center", margin: "16px 0" }}>
            </div>

            <Input.TextArea value={messageText} onChange={(e) => setMessageText(e.target.value)} placeholder="Nhập ý kiến" rows={3} />
            <div
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginTop: 8,
                }}
            >
                <Upload
                    beforeUpload={(file) => {
                        setFile(file);
                        return false;
                    }}
                    onRemove={() => setFile(null)}
                    maxCount={1}
                    disabled={task.status === 'pending'}
                    className="upload-button"
                >
                    <Button icon={<UploadOutlined />}>Tải tệp</Button>
                </Upload>
                <Button type="primary" onClick={sendFileMessage} disabled={!file || task.status === 'pending'}>Gửi file</Button>
                <Button disabled={!messageText.trim() || task.status === 'pending'}  onClick={sendTextMessage} type="primary">Gửi ý kiến</Button>
            </div>
        </div>
    );
};

export default CommentSection;