
import { useState, useEffect, use } from "react";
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
    status: string
}
export default function TeamsManage() {
    const [openModal, setOpenModal] = useState(false);
    const [isEdit, setIsEdit] = useState(false);
    const [modalLoading, setModalLoading] = useState(false);
    const [currentTeam, setCurrentTeam] = useState<ModalData | undefined>(undefined);
    const [data, setData] = useState<DataType[]>([]);
    const [filteredData, setFilterdData] = useState<DataType[]>([]);
    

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
                    </Space>
                </>
            ),
        },
    ];

    useEffect(() => {
        setData(
            [
                {
                    key: '1',
                    name: 'Tiktok',
                    description: 'Phòng ban phát triển ứng dụng Tiktok',
                    status: 'active'
                },
                {
                    key: '2',
                    name: 'Facebook',
                    description: 'Phòng ban phát triển ứng dụng Facebook',
                    status: 'inactive'
                },
                {
                    key: '3',
                    name: 'Google',
                    description: 'Phòng ban phát triển ứng dụng Google',
                    status: 'active'
                },
                {
                    key: '4',
                    name: 'Apple',
                    description: 'Phòng ban phát triển ứng dụng Apple',
                    status: 'inactive'
                },

            ])
    }, []);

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
                        onSearch={(value) => {
                            const filtered = data.filter((item) =>
                                item.name.toLowerCase().includes(value.toLowerCase())
                            );
                            setFilterdData(filtered);
                            if (value === '') {
                                setFilterdData([]); // Reset filter if search is empty
                            }
                        }}
                    />
                </div>
                <Table<DataType> columns={columns} dataSource={filteredData.length > 0 ? filteredData : data} />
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