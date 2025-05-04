import { useState, useEffect } from "react";
import { Table, Input, Button, Space, Modal, Popconfirm, message } from "antd";
import { SearchOutlined, PlusOutlined, FilterOutlined, FileExcelOutlined, DeleteOutlined, EditOutlined } from "@ant-design/icons";
import TeamModalForm, { type ModalData } from "~/components/TeamModalForm";
import type { TableProps } from 'antd';
import { useLocation } from "react-router-dom";
import { fetchTeams, updateTeam } from "~/services/teamService";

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
    const [loading, setLoading] = useState(false);
    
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
            title: 'Thao tác',
            key: 'action',
            render: (_, record) => (
                <Space>
                    <Button 
                        icon={<EditOutlined />} 
                        type="link" 
                        onClick={() => showEditModal(record)}
                    >
                        Chỉnh sửa
                    </Button>
                    <Popconfirm
                        title="Xóa đội nhóm"
                        description="Bạn có chắc chắn muốn xóa đội nhóm này không?"
                        onConfirm={() => handleDeleteTeam(record.key)}
                        okText="Xóa"
                        cancelText="Hủy"
                    >
                        <Button 
                            danger 
                            type="link" 
                            icon={<DeleteOutlined />}
                        >
                            Xóa
                        </Button>
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    // Tải dữ liệu team từ API
    const loadTeams = async () => {
        try {
            setLoading(true);
            const response = await fetchTeams();
            
            // Chuyển đổi dữ liệu API thành định dạng bảng
            if (Array.isArray(response)) {
                const formattedData = response.map(team => ({
                    key: team.id.toString(),
                    name: team.name,
                    description: team.description || '',
                    status: team.isActive ? 'active' : 'inactive'
                }));
                setData(formattedData);
            } else {
                message.error('Định dạng dữ liệu API không hợp lệ');
                // Fallback dữ liệu mẫu
                setData([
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
                ]);
            }
        } catch (error) {
            console.error("Không thể tải dữ liệu teams:", error);
            message.error('Không thể tải dữ liệu đội nhóm');
            
            // Fallback dữ liệu mẫu nếu API có vấn đề
            setData([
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
            ]);
        } finally {
            setLoading(false);
        }
    };

    // Tải dữ liệu khi component mount
    useEffect(() => {
        loadTeams();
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

    // Xử lý khi xóa team
    const handleDeleteTeam = async (teamId: string) => {
        try {
            setLoading(true);
            
            // Chuẩn bị dữ liệu để cập nhật trạng thái
            const teamData = {
                isActive: false,
                isDelete: true
            };
            
            // Gọi API để đặt trạng thái team thành "đã xóa"
            await updateTeam(teamId, teamData);
            
            message.success('Xóa đội nhóm thành công');
            
            // Tải lại dữ liệu sau khi xóa
            loadTeams();
        } catch (error) {
            console.error('Không thể xóa team:', error);
            message.error('Không thể xóa đội nhóm');
        } finally {
            setLoading(false);
        }
    };

    // Xử lý submit form từ modal
    const handleSubmit = async (data: ModalData) => {
        setModalLoading(true);
        
        try {
            // Tải lại dữ liệu sau khi tạo/cập nhật thành công
            setTimeout(() => {
                loadTeams();
                setModalLoading(false);
                setOpenModal(false);
            }, 1000);
        } catch (error) {
            console.error('Không thể cập nhật dữ liệu:', error);
            message.error('Không thể cập nhật dữ liệu. Vui lòng thử lại sau.');
            setModalLoading(false);
        }
    };

    return (
        <>
            <div style={{ backgroundColor: 'white', borderRadius: '8px', padding: '20px' }}>
                <div style={{ marginBottom: '16px' }}>
                    <h1 style={{ fontSize: '18px', fontWeight: 'bold', margin: '0' }}>Quản lý đội nhóm</h1>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                    <Space>
                        <Button 
                            type="primary" 
                            onClick={showCreateModal} 
                            icon={<PlusOutlined />} 
                            style={{ marginRight: '8px' }}
                        >
                            Thêm đội nhóm
                        </Button>
                        <Button 
                            type="default" 
                            icon={<FileExcelOutlined />} 
                            style={{ marginRight: '8px' }}
                        >
                            Xuất Excel
                        </Button>
                        <Button 
                            type="default" 
                            icon={<FilterOutlined />} 
                            style={{ marginRight: '8px' }}
                        >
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
                            if (!value.trim()) {
                                setFilterdData([]);
                                return;
                            }
                            
                            const filtered = data.filter((item) =>
                                item.name.toLowerCase().includes(value.toLowerCase()) ||
                                item.description.toLowerCase().includes(value.toLowerCase())
                            );
                            setFilterdData(filtered);
                        }}
                    />
                </div>
                <Table 
                    columns={columns} 
                    dataSource={filteredData.length > 0 ? filteredData : data} 
                    loading={loading}
                    rowKey="key"
                    pagination={{
                        defaultPageSize: 10,
                        showSizeChanger: true,
                        pageSizeOptions: ['10', '20', '50'],
                        showTotal: (total) => `Tổng số: ${total} đội nhóm`,
                    }}
                />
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
    );
}