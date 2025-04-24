
import { useState } from "react";
import { Table, Input, Button, Space, Modal, Flex, Typography } from "antd";
import { SearchOutlined, PlusOutlined, FilterOutlined, FileExcelOutlined } from "@ant-design/icons";
import React from 'react';
// Removed duplicate import
import type { TableProps } from 'antd';


interface DataType {
    key: string;
    name: string;
    description: string;
    status: string;
    tags: string[];
}

const columns: TableProps<DataType>['columns'] = [
    {
        title: 'Mã phòng ban',
        dataIndex: 'key',
        key: 'key',
        render: (text) => <a>{text}</a>,
    },
    {
        title: 'Phòng ban',
        dataIndex: 'name',
        key: 'name',
        render: (text) => <a>{text}</a>,
    },
    {
        title: 'Mô tả',
        dataIndex: 'description',
        key: 'description',
    },
    {
        title: 'Trạng thái',
        dataIndex: 'status',
        key: 'status',
        render: (_, { status }) => (
            <span style={{ color: status === 'active' ? 'green' : 'red' }}>
                {status === 'active' ? 'Hoạt động' : 'Ngừng hoạt động'}
            </span>
        ),
    },
    {
        title: 'Action',
        key: 'action',
        render: (_, record) => (
            <Button type="link" onClick={() => console.log('Edit', record.key)}>
                Chỉnh sửa
            </Button>
        ),
    },
];

const data: DataType[] = [
    {
        key: '1',
        name: 'Tiktok',
        description: 'Phòng ban phát triển ứng dụng Tiktok',
        status: 'active',
        tags: []
    },
    {
        key: '2',
        name: 'Facebook',
        description: 'Phòng ban phát triển ứng dụng Facebook',
        status: 'inactive',
        tags: []
    },
    {
        key: '3',
        name: 'Google',
        description: 'Phòng ban phát triển ứng dụng Google',
        status: 'active',
        tags: []
    },
    {
        key: '4',
        name: 'Apple',
        description: 'Phòng ban phát triển ứng dụng Apple',
        status: 'inactive',
        tags: []
    },

];

export default function TeamsManage() {

    const [open, setOpen] = useState(false);
    const [confirmLoading, setConfirmLoading] = useState(false);
    const [modalText, setModalText] = useState('Hãy nhập thông tin đội nhóm mới');

    const showModal = () => {
        setOpen(true);
    };

    const handleOk = () => {
        setModalText('Đang thêm đội nhóm mới');
        // Simulate a server request
        setConfirmLoading(true);
        setTimeout(() => {
            setOpen(false);
            setConfirmLoading(false);
        }, 2000);
    };

    const handleCancel = () => {
        console.log('Clicked cancel button');
        setOpen(false);
    };

    return (
        <>
            <div style={{ backgroundColor: 'white', borderRadius: '8px', padding: '20px' }}>
                <div style={{ marginBottom: '16px' }}>
                    <h1 style={{ fontSize: '18px', fontWeight: 'bold', margin: '0' }}>Quản lý đội nhóm</h1>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                    <Space>
                        <Button type="primary" onClick={showModal} icon={<PlusOutlined />} style={{ marginRight: '8px' }}>
                            Thêm đội nhóm
                        </Button>
                        <Button type="default" icon={<FileExcelOutlined />} style={{ marginRight: '8px' }}>
                            Xuất Excel
                        </Button>
                        <Button type="default" icon={<FilterOutlined />} style={{ marginRight: '8px' }}>
                            Lọc
                        </Button>
                    </Space>

                    <Input.Search
                        placeholder="Tìm kiếm"
                        allowClear
                        enterButton={<SearchOutlined />}
                        size="large"
                        style={{ width: 300 }}
                    />


                </div>
                <Table<DataType> columns={columns} dataSource={data} />
            </div>

            <Modal
                title="Thêm mới đội nhóm"
                open={open}
                onOk={handleOk}
                confirmLoading={confirmLoading}
                onCancel={handleCancel}
            >
                <p>{modalText}</p>
                <Flex vertical gap={16}>
                    <div>
                        <Typography.Title level={5}>Mã đội nhóm</Typography.Title>
                        <Input
                            count={{
                                show: true,
                                max: 10,
                            }}
                            placeholder="Nhập mã đội nhóm"
                        />
                    </div>

                    <div>
                        <Typography.Title level={5}>Tên đội nhóm</Typography.Title>
                        <Input
                            count={{
                                show: true,
                                max: 15,
                            }}
                            placeholder="Nhập tên đội nhóm"
                        />
                    </div>

                    <div>
                        <Typography.Title level={5}>Mô tả</Typography.Title>
                        <Input
                            count={{
                                show: true,
                                max: 30,
                            }}
                            placeholder="Nhập mô tả"
                        />
                    </div>
                </Flex>
            </Modal>
        </>

    )
}