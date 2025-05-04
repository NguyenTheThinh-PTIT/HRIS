import { useState, useEffect } from "react";
import { Table, Input, Button, Space, Modal, Popconfirm, message, Tabs, Tag, Select, Form, DatePicker, Drawer } from "antd";
import { 
  SearchOutlined, 
  PlusOutlined, 
  FilterOutlined, 
  FileExcelOutlined, 
  DeleteOutlined, 
  EditOutlined,
  TeamOutlined,
  UserAddOutlined,
  UserSwitchOutlined,
  UserDeleteOutlined
} from "@ant-design/icons";
import TeamModalForm, { type ModalData } from "~/components/TeamModalForm";
import type { TableProps } from 'antd';
import { useLocation } from "react-router-dom";
import { 
  fetchTeams, 
  updateTeam, 
  createTeam, 
  fetchTeamById, 
  addMemberToTeam,
  updateMemberRole,
  removeMemberFromTeam,
  fetchTeamMembers
} from "~/services/teamService";
import { fetchUsers } from "~/services/userService";
import dayjs from "dayjs";

interface TeamData {
  key: string;
  name: string;
  description: string;
  status: string
}

interface TeamMember {
  id: number;
  userId: number;
  teamId: number;
  role: string;
  jobDetail: string;
  startDate: string;
  user: {
    id: number;
    fullName: string;
    email: string;
    numberPhone: string;
  }
}

interface UserData {
  id: number;
  fullName: string;
  email: string;
  avatar?: string;
}

type TabKey = 'teams' | 'members';

export default function TeamsManage() {
    const [openModal, setOpenModal] = useState(false);
    const [isEdit, setIsEdit] = useState(false);
    const [modalLoading, setModalLoading] = useState(false);
    const [currentTeam, setCurrentTeam] = useState<ModalData | undefined>(undefined);
    const [teams, setTeams] = useState<TeamData[]>([]);
    const [filteredTeams, setFilteredTeams] = useState<TeamData[]>([]);
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState<TabKey>('teams');
    const [selectedTeam, setSelectedTeam] = useState<string | null>(null);
    const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
    const [teamMembersLoading, setTeamMembersLoading] = useState(false);
    const [userOptions, setUserOptions] = useState<{label: string, value: number}[]>([]);
    const [usersLoading, setUsersLoading] = useState(false);
    const [memberDrawerVisible, setMemberDrawerVisible] = useState(false);
    const [memberForm] = Form.useForm();
    const [roleUpdateModalVisible, setRoleUpdateModalVisible] = useState(false);
    const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
    const [roleUpdateForm] = Form.useForm();
    
    const location = useLocation();

    useEffect(() => {
        if (!location.pathname.includes('/dashboard/teams')) {
            setOpenModal(false); // đảm bảo modal đóng khi rời khỏi tab này
            setMemberDrawerVisible(false);
        }
    }, [location]);

    // Team Columns
    const teamColumns: TableProps<TeamData>['columns'] = [
        {
            title: 'Mã phòng ban',
            dataIndex: 'key',
            key: 'key',
            render: (text) => <a onClick={() => handleTeamClick(text)}>{text}</a>,
        },
        {
            title: 'Phòng ban',
            dataIndex: 'name',
            key: 'name',
            render: (text) => <a onClick={() => handleTeamNameClick(text)}>{text}</a>,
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
                <Tag color={status === 'active' ? 'green' : 'red'}>
                    {status === 'active' ? 'Hoạt động' : 'Ngừng hoạt động'}
                </Tag>
            ),
        },
        {
            title: 'Thao tác',
            key: 'action',
            render: (_, record) => (
                <Space>
                    <Button 
                        icon={<TeamOutlined />} 
                        type="link" 
                        onClick={() => handleViewMembers(record.key)}
                    >
                        Thành viên
                    </Button>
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
                        onConfirm={() => handleDeleteTeam(record.key, record.name)}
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

    // Team Members Columns
    const memberColumns: TableProps<TeamMember>['columns'] = [
        {
            title: 'Mã NV',
            dataIndex: ['user', 'id'],
            key: 'userId',
            render: (id) => <span>{String(id).padStart(5, '0')}</span>,
        },
        {
            title: 'Họ tên',
            dataIndex: ['user', 'fullName'],
            key: 'fullName',
        },
        {
            title: 'Email',
            dataIndex: ['user', 'email'],
            key: 'email',
        },
        {
            title: 'SĐT',
            dataIndex: ['user', 'numberPhone'],
            key: 'phone',
        },
        {
            title: 'Vai trò',
            dataIndex: 'role',
            key: 'role',
            render: (role) => (
                <Tag color={role === 'Leader' ? 'blue' : role === 'Member' ? 'green' : 'orange'}>
                    {role}
                </Tag>
            ),
        },
        {
            title: 'Nhiệm vụ',
            dataIndex: 'jobDetail',
            key: 'jobDetail',
            ellipsis: true,
        },
        {
            title: 'Ngày tham gia',
            dataIndex: 'startDate',
            key: 'startDate',
            render: (date) => dayjs(date).format('DD/MM/YYYY'),
        },
        {
            title: 'Thao tác',
            key: 'action',
            render: (_, record) => (
                <Space>
                    <Button 
                        icon={<UserSwitchOutlined />} 
                        type="link" 
                        onClick={() => showRoleUpdateModal(record)}
                    >
                        Đổi vai trò
                    </Button>
                    <Popconfirm
                        title="Xóa thành viên"
                        description="Bạn có chắc chắn muốn xóa thành viên này khỏi đội nhóm không?"
                        onConfirm={() => handleRemoveMember(record)}
                        okText="Xóa"
                        cancelText="Hủy"
                    >
                        <Button 
                            danger 
                            type="link" 
                            icon={<UserDeleteOutlined />}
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
                    status: team.status?.toLowerCase() === 'active' ? 'active' : 'inactive'
                }));
                setTeams(formattedData);
            } else {
                message.error('Định dạng dữ liệu API không hợp lệ');
                setTeams([]);
            }
        } catch (error) {
            console.error("Không thể tải dữ liệu teams:", error);
            message.error('Không thể tải dữ liệu đội nhóm');
            setTeams([]);
        } finally {
            setLoading(false);
        }
    };

    // Tải dữ liệu users cho Select dropdown
    const loadUsers = async () => {
        try {
            setUsersLoading(true);
            const response = await fetchUsers();
            
            if (Array.isArray(response)) {
                const options = response.map((user: any) => ({
                    label: `${user.fullName} (${user.email})`,
                    value: user.id
                }));
                setUserOptions(options);
            }
        } catch (error) {
            console.error('Error loading users:', error);
            message.error('Không thể tải danh sách người dùng');
        } finally {
            setUsersLoading(false);
        }
    };

    // Tải dữ liệu thành viên của team
    const loadTeamMembers = async (teamId: string) => {
        try {
            setTeamMembersLoading(true);
            const response = await fetchTeamMembers(teamId);
            
            if (Array.isArray(response)) {
                setTeamMembers(response);
            } else {
                message.error('Định dạng dữ liệu API không hợp lệ');
                setTeamMembers([]);
            }
        } catch (error) {
            console.error("Không thể tải dữ liệu thành viên:", error);
            message.error('Không thể tải dữ liệu thành viên đội nhóm');
            setTeamMembers([]);
        } finally {
            setTeamMembersLoading(false);
        }
    };

    // Tải dữ liệu khi component mount
    useEffect(() => {
        loadTeams();
        loadUsers();
    }, []);

    // Xử lý khi click vào team
    const handleTeamClick = (teamId: string) => {
        setSelectedTeam(teamId);
        setActiveTab('members');
        loadTeamMembers(teamId);
    };

    // Xử lý khi click vào team name
    const handleTeamNameClick = (teamName: string) => {
        const team = teams.find(t => t.name === teamName);
        if (team) {
            handleTeamClick(team.key);
        }
    };

    // Xử lý khi xem thành viên team
    const handleViewMembers = (teamId: string) => {
        setSelectedTeam(teamId);
        setActiveTab('members');
        loadTeamMembers(teamId);
    };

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

    // Hiển thị modal cập nhật vai trò
    const showRoleUpdateModal = (member: TeamMember) => {
        setSelectedMember(member);
        roleUpdateForm.setFieldsValue({
            roleUpdate: member.role,
        });
        setRoleUpdateModalVisible(true);
    };

    // Đóng modal cập nhật vai trò
    const closeRoleUpdateModal = () => {
        setRoleUpdateModalVisible(false);
        setSelectedMember(null);
        roleUpdateForm.resetFields();
    };

    // Xử lý khi xóa team
    const handleDeleteTeam = async (teamId: string, teamName: string) => {
        try {
            setLoading(true);
            
            // Chuẩn bị dữ liệu để cập nhật trạng thái
            const teamData = {
                id: Number(teamId),
                name: teamName,
                description: '',
                status: 'Delete'
            };
            
            // Gọi API cập nhật trạng thái team thành "đã xóa"
            await updateTeam(teamData);
            
            message.success('Xóa đội nhóm thành công');
            
            // Tải lại dữ liệu sau khi xóa
            loadTeams();
            
            // Nếu đang ở tab thành viên của team bị xóa, quay lại tab teams
            if (selectedTeam === teamId) {
                setSelectedTeam(null);
                setActiveTab('teams');
            }
        } catch (error) {
            console.error('Không thể xóa team:', error);
            message.error('Không thể xóa đội nhóm');
        } finally {
            setLoading(false);
        }
    };

    // Xử lý khi xóa thành viên khỏi team
    const handleRemoveMember = async (member: TeamMember) => {
        if (!selectedTeam) return;
        
        try {
            setTeamMembersLoading(true);
            
            await removeMemberFromTeam({
                userId: member.userId,
                teamId: member.teamId
            });
            
            message.success('Đã xóa thành viên khỏi đội nhóm');
            
            // Tải lại danh sách thành viên
            loadTeamMembers(selectedTeam);
        } catch (error) {
            console.error('Không thể xóa thành viên:', error);
            message.error('Không thể xóa thành viên khỏi đội nhóm');
        } finally {
            setTeamMembersLoading(false);
        }
    };

    // Xử lý cập nhật vai trò thành viên
    const handleUpdateRole = async () => {
        if (!selectedMember || !selectedTeam) return;
        
        try {
            const values = await roleUpdateForm.validateFields();
            setTeamMembersLoading(true);
            
            await updateMemberRole({
                userId: selectedMember.userId,
                teamId: Number(selectedTeam),
                roleUpdate: values.roleUpdate
            });
            
            message.success('Cập nhật vai trò thành công');
            closeRoleUpdateModal();
            
            // Tải lại danh sách thành viên
            loadTeamMembers(selectedTeam);
        } catch (error) {
            console.error('Không thể cập nhật vai trò:', error);
            message.error('Không thể cập nhật vai trò thành viên');
        } finally {
            setTeamMembersLoading(false);
        }
    };

    // Xử lý submit form từ modal tạo/cập nhật team
    const handleTeamSubmit = async (data: ModalData) => {
        setModalLoading(true);
        
        try {
            if (isEdit && data.key) {
                // Cập nhật team hiện có
                await updateTeam({
                    id: Number(data.key),
                    name: data.name || '',
                    description: data.description || '',
                    status: data.status || 'Active'
                });
                message.success('Cập nhật đội nhóm thành công');
            } else {
                // Tạo team mới
                await createTeam({
                    name: data.name || '',
                    description: data.description || ''
                });
                message.success('Tạo đội nhóm thành công');
            }
            
            // Tải lại danh sách teams
            loadTeams();
            setModalLoading(false);
            setOpenModal(false);
        } catch (error) {
            console.error('Không thể cập nhật dữ liệu:', error);
            message.error('Không thể cập nhật dữ liệu. Vui lòng thử lại sau.');
            setModalLoading(false);
        }
    };

    // Mở drawer thêm thành viên
    const showAddMemberDrawer = () => {
        memberForm.resetFields();
        setMemberDrawerVisible(true);
    };

    // Xử lý submit thêm thành viên
    const handleAddMember = async () => {
        if (!selectedTeam) {
            message.error('Vui lòng chọn đội nhóm trước');
            return;
        }
        
        try {
            const values = await memberForm.validateFields();
            setTeamMembersLoading(true);
            
            await addMemberToTeam({
                userId: values.userId,
                teamId: Number(selectedTeam),
                jobDetail: values.jobDetail,
                startDate: values.startDate?.format('YYYY-MM-DD') || dayjs().format('YYYY-MM-DD'),
                role: values.role
            });
            
            message.success('Thêm thành viên vào đội nhóm thành công');
            setMemberDrawerVisible(false);
            
            // Tải lại danh sách thành viên
            loadTeamMembers(selectedTeam);
        } catch (error) {
            console.error('Không thể thêm thành viên:', error);
            message.error('Không thể thêm thành viên vào đội nhóm');
        } finally {
            setTeamMembersLoading(false);
        }
    };

    return (
        <>
            <div style={{ backgroundColor: 'white', borderRadius: '8px', padding: '20px' }}>
                <div style={{ marginBottom: '16px' }}>
                    <h1 style={{ fontSize: '18px', fontWeight: 'bold', margin: '0' }}>Quản lý đội nhóm</h1>
                </div>

                <Tabs 
                    activeKey={activeTab} 
                    onChange={(key) => setActiveTab(key as TabKey)}
                    items={[
                        {
                            key: 'teams',
                            label: 'Danh sách đội nhóm',
                            children: (
                                <>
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
                                            placeholder="Tìm kiếm đội nhóm"
                                            allowClear
                                            enterButton={<SearchOutlined />}
                                            size="large"
                                            style={{ width: 300 }}
                                            onSearch={(value) => {
                                                if (!value.trim()) {
                                                    setFilteredTeams([]);
                                                    return;
                                                }
                                                
                                                const filtered = teams.filter((item) =>
                                                    item.name.toLowerCase().includes(value.toLowerCase()) ||
                                                    item.description.toLowerCase().includes(value.toLowerCase())
                                                );
                                                setFilteredTeams(filtered);
                                            }}
                                        />
                                    </div>
                                    <Table 
                                        columns={teamColumns} 
                                        dataSource={filteredTeams.length > 0 ? filteredTeams : teams} 
                                        loading={loading}
                                        rowKey="key"
                                        pagination={{
                                            defaultPageSize: 10,
                                            showSizeChanger: true,
                                            pageSizeOptions: ['10', '20', '50'],
                                            showTotal: (total) => `Tổng số: ${total} đội nhóm`,
                                        }}
                                    />
                                </>
                            ),
                        },
                        {
                            key: 'members',
                            label: 'Thành viên đội nhóm',
                            disabled: !selectedTeam,
                            children: (
                                <>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                                        <div>
                                            {selectedTeam && (
                                                <h3>
                                                    Đội nhóm: {teams.find(t => t.key === selectedTeam)?.name}
                                                    <Button 
                                                        type="link" 
                                                        onClick={() => {
                                                            setSelectedTeam(null);
                                                            setActiveTab('teams');
                                                        }}
                                                    >
                                                        (Quay lại danh sách)
                                                    </Button>
                                                </h3>
                                            )}
                                        </div>
                                        <Space>
                                            <Button 
                                                type="primary" 
                                                icon={<UserAddOutlined />} 
                                                onClick={showAddMemberDrawer}
                                            >
                                                Thêm thành viên
                                            </Button>
                                        </Space>
                                    </div>
                                    <Table 
                                        columns={memberColumns} 
                                        dataSource={teamMembers} 
                                        loading={teamMembersLoading}
                                        rowKey="id"
                                        pagination={{
                                            defaultPageSize: 10,
                                            showSizeChanger: true,
                                            pageSizeOptions: ['10', '20', '50'],
                                            showTotal: (total) => `Tổng số: ${total} thành viên`,
                                        }}
                                    />
                                </>
                            ),
                        },
                    ]}
                />
            </div>

            {/* Modal create/edit team */}
            {openModal && (
                <TeamModalForm
                    open={openModal}
                    loading={modalLoading}
                    onCancel={() => setOpenModal(false)}
                    onOk={handleTeamSubmit}
                    initialData={currentTeam}
                    isEdit={isEdit}
                />
            )}

            {/* Drawer add member */}
            <Drawer
                title="Thêm thành viên vào đội nhóm"
                placement="right"
                onClose={() => setMemberDrawerVisible(false)}
                open={memberDrawerVisible}
                width={500}
                footer={
                    <div style={{ textAlign: 'right' }}>
                        <Button 
                            onClick={() => setMemberDrawerVisible(false)} 
                            style={{ marginRight: 8 }}
                        >
                            Hủy
                        </Button>
                        <Button 
                            type="primary" 
                            onClick={handleAddMember}
                            loading={teamMembersLoading}
                        >
                            Thêm
                        </Button>
                    </div>
                }
            >
                <Form
                    form={memberForm}
                    layout="vertical"
                    initialValues={{
                        role: 'Member',
                        startDate: dayjs(),
                    }}
                >
                    <Form.Item
                        name="userId"
                        label="Chọn người dùng"
                        rules={[{ required: true, message: 'Vui lòng chọn người dùng' }]}
                    >
                        <Select
                            placeholder="Chọn người dùng để thêm vào đội nhóm"
                            options={userOptions}
                            loading={usersLoading}
                            showSearch
                            filterOption={(input, option) =>
                                (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                            }
                        />
                    </Form.Item>
                    
                    <Form.Item
                        name="role"
                        label="Vai trò"
                        rules={[{ required: true, message: 'Vui lòng chọn vai trò' }]}
                    >
                        <Select
                            options={[
                                { label: 'Trưởng nhóm', value: 'Leader' },
                                { label: 'Thành viên', value: 'Member' },
                                { label: 'Thực tập sinh', value: 'Intern' },
                            ]}
                        />
                    </Form.Item>
                    
                    <Form.Item
                        name="jobDetail"
                        label="Chi tiết công việc"
                    >
                        <Input.TextArea
                            placeholder="Mô tả công việc của thành viên này"
                            rows={3}
                        />
                    </Form.Item>
                    
                    <Form.Item
                        name="startDate"
                        label="Ngày bắt đầu"
                    >
                        <DatePicker
                            format="DD/MM/YYYY"
                            style={{ width: '100%' }}
                        />
                    </Form.Item>
                </Form>
            </Drawer>

            {/* Modal update role */}
            <Modal
                title="Cập nhật vai trò thành viên"
                open={roleUpdateModalVisible}
                onCancel={closeRoleUpdateModal}
                onOk={handleUpdateRole}
                confirmLoading={teamMembersLoading}
            >
                {selectedMember && (
                    <Form
                        form={roleUpdateForm}
                        layout="vertical"
                    >
                        <p>
                            <strong>Thành viên:</strong> {selectedMember.user?.fullName}
                        </p>
                        <p>
                            <strong>Email:</strong> {selectedMember.user?.email}
                        </p>
                        
                        <Form.Item
                            name="roleUpdate"
                            label="Vai trò mới"
                            rules={[{ required: true, message: 'Vui lòng chọn vai trò' }]}
                        >
                            <Select
                                options={[
                                    { label: 'Trưởng nhóm', value: 'Leader' },
                                    { label: 'Thành viên', value: 'Member' },
                                    { label: 'Thực tập sinh', value: 'Intern' },
                                ]}
                            />
                        </Form.Item>
                    </Form>
                )}
            </Modal>
        </>
    );
}