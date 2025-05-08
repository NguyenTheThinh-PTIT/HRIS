import React, { useEffect, useState } from 'react';
import { Table, Button, Space, Tag, Modal, message, Card, Tooltip, Empty, Spin } from 'antd';
import { PlusOutlined, EditOutlined, TeamOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import teamService from '../../services/teamService';
import type { Team } from '../../services/teamService';
import TeamForm from './TeamForm';
import { useNavigate } from 'react-router-dom';

const TeamList: React.FC = () => {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);
  const navigate = useNavigate();

  const fetchTeams = async () => {
    try {
      setLoading(true);
      const data = await teamService.getAllTeams();
      setTeams(data);
    } catch (error) {
      message.error('Failed to fetch teams');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeams();
  }, []);

  const handleCreate = () => {
    setEditingTeam(null);
    setIsModalVisible(true);
  };

  const handleEdit = (team: Team) => {
    setEditingTeam(team);
    setIsModalVisible(true);
  };

  const handleViewMembers = (teamId: number) => {
    navigate(`/teams/${teamId}/members`);
  };

  const handleModalClose = () => {
    setIsModalVisible(false);
    setEditingTeam(null);
  };

  const handleFormSubmit = async (values: any) => {
    try {
      if (editingTeam) {
        await teamService.updateTeam({
          id: editingTeam.id,
          ...values,
          status: editingTeam.status,
        });
        message.success('Team updated successfully');
      } else {
        await teamService.createTeam(values);
        message.success('Team created successfully');
      }
      handleModalClose();
      fetchTeams();
    } catch (error) {
      message.error('Operation failed');
    }
  };

  const columns: ColumnsType<Team> = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      render: (text) => <span style={{ fontWeight: 500 }}>{text}</span>,
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'Active' ? 'green' : 'red'} style={{ borderRadius: 8, fontWeight: 500 }}>
          {status}
        </Tag>
      ),
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Space size="middle">
          <Tooltip title="Edit">
            <Button
              shape="round"
              type="primary"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
              style={{ background: '#001529', border: 'none' }}
            >
              Edit
            </Button>
          </Tooltip>
          <Tooltip title="Members">
            <Button
              shape="round"
              type="default"
              icon={<TeamOutlined />}
              onClick={() => handleViewMembers(record.id)}
              style={{ background: '#f0f5ff', border: 'none', color: '#1677ff' }}
            >
              Members
            </Button>
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <div className="p-6" style={{ background: '#f5f7fa', minHeight: '100vh' }}>
      <Card
        bordered={false}
        style={{ borderRadius: 18, boxShadow: '0 4px 24px #00000010', maxWidth: 1000, margin: '0 auto' }}
        bodyStyle={{ padding: 32 }}
      >
        <div className="flex justify-between items-center mb-8">
          <h1 style={{ fontSize: 28, fontWeight: 700, margin: 0 }}>Team Management</h1>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            shape="round"
            size="large"
            onClick={handleCreate}
            style={{ fontWeight: 600, background: 'linear-gradient(90deg, #1677ff 0%, #69c0ff 100%)', border: 'none' }}
          >
            + Create Team
          </Button>
        </div>
        <Spin spinning={loading} tip="Loading teams...">
          <Table
            columns={columns}
            dataSource={teams}
            rowKey="id"
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showTotal: (total) => `Total ${total} teams`,
            }}
            locale={{
              emptyText: <Empty description="No teams found" imageStyle={{ height: 60 }} />,
            }}
            style={{ borderRadius: 12, overflow: 'hidden' }}
            size="middle"
          />
        </Spin>
        <Modal
          title={editingTeam ? 'Edit Team' : 'Create Team'}
          open={isModalVisible}
          onCancel={handleModalClose}
          footer={null}
          width={600}
          style={{ borderRadius: 16 }}
          bodyStyle={{ padding: 32 }}
        >
          <TeamForm
            initialValues={editingTeam}
            onSubmit={handleFormSubmit}
            onCancel={handleModalClose}
          />
        </Modal>
      </Card>
    </div>
  );
};

export default TeamList; 