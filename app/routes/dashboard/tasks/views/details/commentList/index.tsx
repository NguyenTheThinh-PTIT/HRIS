import React, { useState } from "react";
import {
    Avatar,
    Button,
    Input,
    List,
    Pagination,
    Space,
    Typography,
    Upload,
} from "antd";
import {
    UserOutlined,
    FilePdfOutlined,
    CloseOutlined,
    UploadOutlined,
} from "@ant-design/icons";

const { Text, Paragraph } = Typography;

interface CommentItem {
    id: number;
    name: string;
    email: string;
    content: string;
    file?: string;
    date: string;
    color: string;
}

const sampleData: CommentItem[] = new Array(6).fill(null).map((_, idx) => ({
    id: idx,
    name: "Nguyễn Thế Thịnh",
    email: "ThinhNT@gmail.com",
    content:
        "By Deleting this account, you won't be able to access the system. Deleting this account, you won't be able to access the system. Deleting this account, you won't be able to access the system. Deleting this account, you won't be able to access the system. Deleting this account, you won't be able to access the system.",
    file: "DinhKemFileKetQua.pdf",
    date: "22/10/2022 12:00:00",
    color: idx % 2 === 0 ? "#1890ff" : "#fa8c16", // blue / orange
}));

const CommentSection: React.FC = () => {
    const [comments] = useState<CommentItem[]>(sampleData);
    const [currentPage, setCurrentPage] = useState<number>(1);
    const pageSize = 3;

    const renderItem = (item: CommentItem) => (
        <div
            key={item.id}
            style={{
                borderLeft: `4px solid ${item.color}`,
                backgroundColor: "#fff",
                padding: 16,
                marginBottom: 12,
                borderRadius: 4,
                boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
            }}
        >
            <Space
                align="start"
                style={{ justifyContent: "space-between", width: "100%" }}
            >
                <Space>
                    <Avatar
                        icon={<UserOutlined />}
                        style={{ backgroundColor: item.color }}
                    />
                    <div>
                        <Text strong>{item.name}</Text>{" "}
                        <Text type="secondary">({item.email})</Text>
                    </div>
                </Space>
                <Text type="secondary">{item.date}</Text>
            </Space>

            <Paragraph
                style={{ marginTop: 8 }}
                ellipsis={{ rows: 3, expandable: true, symbol: "xem thêm" }}
            >
                {item.content}
            </Paragraph>

            {item.file && (
                <div
                    style={{
                        backgroundColor: item.color === "#fa8c16" ? "#fff7e6" : "#e6f7ff",
                        border: `1px solid ${item.color === "#fa8c16" ? "#ffd591" : "#91d5ff"
                            }`,
                        borderRadius: 4,
                        padding: "6px 12px",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        maxWidth: 280,
                        marginTop: 8,
                    }}
                >
                    <Space>
                        <FilePdfOutlined />
                        <Text>{item.file}</Text>
                    </Space>
                    <Button icon={<CloseOutlined />} type="text" size="small" danger />
                </div>
            )}
        </div>
    );

    return (
        <div style={{ fontSize: '14px', backgroundColor: 'white', borderRadius: '8px', padding: '10px 15px', boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)' }}>
            <h3>Ý kiến</h3>

            <List
                dataSource={comments.slice(
                    (currentPage - 1) * pageSize,
                    currentPage * pageSize
                )}
                renderItem={renderItem}
                pagination={false}
            />

            <div style={{ textAlign: "center", margin: "16px 0" }}>
                <Pagination
                    current={currentPage}
                    onChange={(page) => setCurrentPage(page)}
                    total={comments.length}
                    pageSize={pageSize}
                />
            </div>

            <Input.TextArea placeholder="Nhập ý kiến" rows={3} />
            <div
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginTop: 8,
                }}
            >
                <Upload>
                    <Button icon={<UploadOutlined />}>Tải tệp</Button>
                </Upload>
                <Button type="primary">Gửi ý kiến</Button>
            </div>
        </div>
    );
};

export default CommentSection;
