
import { useState, useEffect } from "react";
import { Table, Input, Button, Space, Modal, Flex, Typography, Popconfirm, message } from "antd";
import { SearchOutlined, PlusOutlined, FilterOutlined, FileExcelOutlined } from "@ant-design/icons";
import React from 'react';
import TeamModalForm, { type ModalData } from "~/components/TeamModalForm";
// Removed duplicate import
import type { TableProps, PopconfirmProps } from 'antd';
import { useLocation } from "react-router-dom";


interface DataType {
    key: string;
    name: string;
    description: string;
    status: string;
    tags: string[];
}
export default function TeamsManage() {
    const [openModal, setOpenModal] = useState(false);
    const [isEdit, setIsEdit] = useState(false);
    const [modalLoading, setModalLoading] = useState(false);
    const [currentTeam, setCurrentTeam] = useState<ModalData | undefined>(undefined);

    const location = useLocation();

    useEffect(() => {
        if (!location.pathname.includes('/dashboard/teams')) {
            setOpenModal(false); // đảm bảo modal đóng khi rời khỏi tab này
        }
    }, [location]);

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
                <>
                    <Space>
                        <Button color="default" variant="solid" type="link" onClick={() => showEditModal(record)}>
                            Chỉnh sửa
                        </Button>
                        <Popconfirm
                            title="Xóa đội nhóm này?"
                            description="Bạn có chắc chắn muốn xóa đội nhóm này không?"
                            onConfirm={() => confirmDelete(record.key)}
                            onCancel={cancel}
                            okText="Yes"
                            cancelText="No"
                        >
                            <Button danger>Delete</Button>
                        </Popconfirm>
                    </Space>
                </>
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

    // Mở modal tạo
    const showCreateModal = () => {
        setCurrentTeam(undefined);
        setIsEdit(false);
        setOpenModal(true);
    };

    // Mở modal cập nhật
    const showEditModal = (team: ModalData) => {
        setCurrentTeam(team);
        setIsEdit(true);
        setOpenModal(true);
    };

    const handleSubmit = (data: ModalData) => {
        console.log(isEdit ? 'Cập nhật' : 'Tạo mới', data);
        setModalLoading(true);
        setTimeout(() => {
            setModalLoading(false);
            setOpenModal(false);
        }, 1500);
    };

    const confirmDelete = (key: string) => {
        console.log('Deleted key:', key);
        message.success(`Deleted team with key: ${key}`);
    };

    const cancel: PopconfirmProps['onCancel'] = (e) => {
        console.log(e);
        message.error('Click on No');
    };

    return (
        <>
            <div style={{ backgroundColor: 'white', borderRadius: '8px', padding: '20px' }}>
                <div style={{ marginBottom: '16px' }}>
                    <h1 style={{ fontSize: '18px', fontWeight: 'bold', margin: '0' }}>Quản lý đội nhóm</h1>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                    <Space>
                        <Button type="primary" onClick={showCreateModal} icon={<PlusOutlined />} style={{ marginRight: '8px' }}>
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


            {openModal && (
                <TeamModalForm
                    open={openModal}
                    loading={modalLoading}
                    onCancel={() => setOpenModal(false)}
                    onOk={handleSubmit}
                    initialData={currentTeam}
                    isEdit={isEdit}
                />
            )}
        </>

    )
}