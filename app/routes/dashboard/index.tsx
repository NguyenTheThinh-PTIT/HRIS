import React, { useState, useEffect } from 'react';
import { Card, Col, Row, Statistic, Typography, Table, Tabs, Tag, Spin, Empty, Avatar, Badge, DatePicker, Button } from 'antd';
import { TeamOutlined, ProjectOutlined, CheckSquareOutlined, ClockCircleOutlined, 
  TrophyOutlined, HistoryOutlined, RiseOutlined, FallOutlined, CalendarOutlined } from '@ant-design/icons';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '~/store/authSlice';
import { apiService } from '~/utils/api';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { TabPane } = Tabs;
const { RangePicker } = DatePicker;

/**
 * DashboardHome - Trang chủ dashboard hiển thị tổng quan của hệ thống
 * Hiển thị thống kê và các KPI chính
 */
export default function DashboardHome() {
  const currentUser = useSelector(selectCurrentUser);
  const [monthlyScores, setMonthlyScores] = useState([]);
  const [scoreHistory, setScoreHistory] = useState([]);
  const [rankingList, setRankingList] = useState([]);
  const [loadingScores, setLoadingScores] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [loadingRanking, setLoadingRanking] = useState(false);
  const [historyDateRange, setHistoryDateRange] = useState([
    dayjs().subtract(30, 'days'),
    dayjs()
  ]);
  
  // State cho thống kê tổng quan
  const [stats, setStats] = useState({
    projects: 0,
    tasks: 0,
    tasksCompleted: 0,
    members: 0,
    pendingTasks: 0
  });
  
  const [loadingStats, setLoadingStats] = useState(false);

  // Lấy dữ liệu thống kê
  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoadingStats(true);
        // Lấy dữ liệu thống kê từ API (cần thay bằng API thực tế)
        // Đây chỉ là ví dụ, cần thay bằng API thực của hệ thống
        const tasksResponse = await apiService.get('/task/statistics');
        const teamsResponse = await apiService.get('/team/display/all');
        
        // Nếu API không tồn tại, sử dụng dữ liệu mẫu
        setStats({
          projects: teamsResponse?.length || 0,
          tasks: tasksResponse?.totalTasks || 0,
          tasksCompleted: tasksResponse?.completedTasks || 0,
          members: tasksResponse?.totalMembers || 0,
          pendingTasks: tasksResponse?.pendingTasks || 0
        });
      } catch (error) {
        console.error('Failed to fetch statistics:', error);
        // Nếu có lỗi, hiển thị dữ liệu trống
        setStats({
          projects: 0,
          tasks: 0,
          tasksCompleted: 0,
          members: 0,
          pendingTasks: 0
        });
      } finally {
        setLoadingStats(false);
      }
    };

    fetchStats();
  }, []);

  // Lấy điểm số theo tháng
  useEffect(() => {
    const fetchMonthlyScores = async () => {
      try {
        setLoadingScores(true);
        const response = await apiService.get('/score/display/score_of_month');
        setMonthlyScores(response || []);
      } catch (error) {
        console.error('Failed to fetch monthly scores:', error);
        setMonthlyScores([]);
      } finally {
        setLoadingScores(false);
      }
    };

    fetchMonthlyScores();
  }, []);

  // Lấy bảng xếp hạng tháng trước
  useEffect(() => {
    const fetchRanking = async () => {
      try {
        setLoadingRanking(true);
        const response = await apiService.get('/score/display/rank_of_last_month');
        setRankingList(response || []);
      } catch (error) {
        console.error('Failed to fetch ranking list:', error);
        setRankingList([]);
      } finally {
        setLoadingRanking(false);
      }
    };

    fetchRanking();
  }, []);

  // Lấy lịch sử cộng/trừ điểm
  useEffect(() => {
    const fetchScoreHistory = async () => {
      if (!historyDateRange[0] || !historyDateRange[1]) return;

      const startDate = historyDateRange[0].format('YYYY-MM-DD');
      const endDate = historyDateRange[1].format('YYYY-MM-DD');

      try {
        setLoadingHistory(true);
        const response = await apiService.get(`/score/display/history_calculate_score/${startDate}/${endDate}`);
        setScoreHistory(response || []);
      } catch (error) {
        console.error('Failed to fetch score history:', error);
        setScoreHistory([]);
      } finally {
        setLoadingHistory(false);
      }
    };

    fetchScoreHistory();
  }, [historyDateRange]);

  // Cập nhật khoảng thời gian cho lịch sử điểm
  const handleDateRangeChange = (dates) => {
    if (dates && dates.length === 2) {
      setHistoryDateRange(dates);
    }
  };

  // Định nghĩa cột cho bảng điểm theo tháng
  const scoreColumns = [
    {
      title: 'Tháng',
      dataIndex: 'month',
      key: 'month',
      render: (text) => {
        if (!text) return '-';
        const date = dayjs(`${text.year}-${text.month}-01`);
        return <span>{date.format('MM/YYYY')}</span>;
      },
    },
    {
      title: 'Điểm',
      dataIndex: 'score',
      key: 'score',
      render: (score) => (
        <Text strong style={{ color: score > 0 ? '#52c41a' : score < 0 ? '#ff4d4f' : '#1890ff' }}>
          {score > 0 ? `+${score}` : score}
        </Text>
      ),
    },
    {
      title: 'Xếp hạng',
      dataIndex: 'rank',
      key: 'rank',
      render: (rank) => {
        let color = '#1890ff';
        if (rank <= 3) color = '#f5a623';
        if (rank === 1) color = '#52c41a';
        
        return (
          <Tag color={color} style={{ fontWeight: 'bold' }}>
            #{rank}
          </Tag>
        );
      },
    },
  ];

  // Định nghĩa cột cho bảng lịch sử cộng/trừ điểm
  const historyColumns = [
    {
      title: 'Thời gian',
      dataIndex: 'calculateTime',
      key: 'calculateTime',
      render: (text) => text ? dayjs(text).format('DD/MM/YYYY HH:mm') : '-',
    },
    {
      title: 'Mô tả',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
    },
    {
      title: 'Điểm',
      dataIndex: 'score',
      key: 'score',
      render: (score) => (
        <Text strong style={{ color: score > 0 ? '#52c41a' : '#ff4d4f' }}>
          {score > 0 ? `+${score}` : score}
        </Text>
      ),
    },
    {
      title: 'Loại',
      dataIndex: 'type',
      key: 'type',
      render: (type) => {
        let color = 'default';
        let text = type || '';
        
        if (type === 'CREATE_TASK') {
          color = 'blue';
          text = 'Tạo công việc';
        } else if (type === 'ACCEPT_TASK') {
          color = 'green';
          text = 'Chấp nhận công việc';
        } else if (type === 'REJECT_TASK') {
          color = 'red';
          text = 'Từ chối công việc';
        } else if (type === 'COMPLETE_TASK') {
          color = 'success';
          text = 'Hoàn thành công việc';
        } else if (type === 'NOT_COMPLETE_TASK') {
          color = 'error';
          text = 'Không hoàn thành';
        }
        
        return <Tag color={color}>{text}</Tag>;
      },
    },
  ];

  // Định nghĩa cột cho bảng xếp hạng
  const rankingColumns = [
    {
      title: 'Xếp hạng',
      dataIndex: 'rank',
      key: 'rank',
      width: 100,
      render: (_, record, index) => {
        const rankColors = ['#f5a623', '#8e8e93', '#cd7f32'];
        const rankIcons = ['🥇', '🥈', '🥉'];
        
        if (index < 3) {
          return (
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <div style={{ 
                backgroundColor: rankColors[index], 
                color: 'white', 
                borderRadius: '50%',
                width: 30,
                height: 30,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: 8,
                fontSize: 18
              }}>
                {index + 1}
              </div>
              <span style={{ fontSize: 18 }}>{rankIcons[index]}</span>
            </div>
          );
        }
        
        return (
          <div style={{ 
            backgroundColor: '#f0f0f0', 
            color: '#666',
            borderRadius: '50%',
            width: 30,
            height: 30,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            {index + 1}
          </div>
        );
      }
    },
    {
      title: 'Nhân viên',
      dataIndex: 'fullName',
      key: 'fullName',
      render: (text, record) => (
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <Avatar 
            src={record.avatarUrl} 
            style={{ marginRight: 10, backgroundColor: record.avatarUrl ? 'transparent' : '#1890ff' }}
          >
            {!record.avatarUrl && record.fullName?.charAt(0)}
          </Avatar>
          <span>{text || '-'}</span>
        </div>
      ),
    },
    {
      title: 'Điểm số',
      dataIndex: 'finalScore',
      key: 'finalScore',
      render: (score) => (
        <Text strong style={{ color: score > 0 ? '#52c41a' : score < 0 ? '#ff4d4f' : '#1890ff' }}>
          {score}
        </Text>
      ),
    },
    {
      title: 'Tháng',
      dataIndex: 'month',
      key: 'month',
      render: (month, record) => (month && record.year) ? `${month}/${record.year}` : '-',
    },
  ];

  return (
    <div className="dashboard-home" style={{ padding: '20px' }}>
      <div style={{ marginBottom: 24 }}>
        <Title level={3}>Xin chào, {currentUser?.fullName || 'người dùng'}!</Title>
        <p style={{ color: 'rgba(0, 0, 0, 0.45)' }}>
          Đây là tổng quan về công việc và điểm số hiện tại của bạn
        </p>
      </div>
      
      {/* Thống kê chính */}
      <Spin spinning={loadingStats}>
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic 
                title="Dự án" 
                value={stats.projects}
                prefix={<ProjectOutlined style={{ color: '#1890ff' }}/>}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic 
                title="Tổng số công việc" 
                value={stats.tasks}
                prefix={<CheckSquareOutlined style={{ color: '#52c41a' }}/>}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic 
                title="Thành viên" 
                value={stats.members}
                prefix={<TeamOutlined style={{ color: '#722ed1' }}/>}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic 
                title="Công việc chờ xử lý" 
                value={stats.pendingTasks}
                prefix={<ClockCircleOutlined style={{ color: '#fa8c16' }}/>}
              />
            </Card>
          </Col>
        </Row>
      </Spin>
      
      {/* Tiến độ công việc */}
      <div style={{ marginTop: 24 }}>
        <Card title="Tiến độ công việc" style={{ marginBottom: 16 }}>
          <Spin spinning={loadingStats}>
            <div style={{ padding: '20px 0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span>Tổng số công việc</span>
                <span>{stats.tasksCompleted}/{stats.tasks}</span>
              </div>
              <div style={{ height: 8, background: '#f5f5f5', borderRadius: 4 }}>
                <div
                  style={{
                    height: '100%',
                    background: '#1890ff',
                    borderRadius: 4,
                    width: `${stats.tasks > 0 ? (stats.tasksCompleted / stats.tasks) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>
          </Spin>
        </Card>
      </div>
      
      {/* Hệ thống điểm số */}
      <Card 
        title={
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <TrophyOutlined style={{ color: '#f5a623', marginRight: 8, fontSize: 20 }} />
            <span>Hệ thống điểm số & xếp hạng</span>
          </div>
        } 
        style={{ marginTop: 24, marginBottom: 24 }}
      >
        <Tabs defaultActiveKey="scores">
          <TabPane 
            tab={<span><CalendarOutlined /> Điểm số theo tháng</span>} 
            key="scores"
          >
            <div style={{ marginBottom: 16 }}>
              <p>
                Điểm số của bạn được tính dựa trên việc giao và nhận công việc. Việc tính điểm tổng kết sẽ được thực hiện vào 01:00 mùng 1 hàng tháng.
              </p>
            </div>
            <Spin spinning={loadingScores}>
              {monthlyScores?.length > 0 ? (
                <Table 
                  dataSource={monthlyScores} 
                  columns={scoreColumns} 
                  rowKey={(record) => `${record?.month?.year || 'unknown'}-${record?.month?.month || 'unknown'}`}
                  pagination={{ pageSize: 6 }}
                />
              ) : (
                <Empty description="Chưa có dữ liệu điểm số" />
              )}
            </Spin>
          </TabPane>
          
          <TabPane 
            tab={<span><HistoryOutlined /> Lịch sử cộng/trừ điểm</span>} 
            key="history"
          >
            <div style={{ marginBottom: 16 }}>
              <p>
                <b>Quy tắc tính điểm:</b><br />
                • Giao việc: +3 điểm, hủy công việc: -3 điểm<br />
                • Chấp nhận việc: +2 điểm, từ chối việc: -5 điểm<br />
                • Hoàn thành trước deadline: +10 điểm, sau deadline: +7 điểm<br />
                • Không hoàn thành: -10 điểm
              </p>
              <div style={{ marginTop: 16, marginBottom: 16 }}>
                <RangePicker 
                  value={historyDateRange}
                  onChange={handleDateRangeChange}
                  style={{ marginRight: 16 }}
                  allowClear={false}
                />
                <Button 
                  type="primary" 
                  onClick={() => {
                    setHistoryDateRange([
                      dayjs().subtract(30, 'days'),
                      dayjs()
                    ]);
                  }}
                >
                  30 ngày gần đây
                </Button>
              </div>
            </div>
            <Spin spinning={loadingHistory}>
              {scoreHistory?.length > 0 ? (
                <Table 
                  dataSource={scoreHistory} 
                  columns={historyColumns}
                  rowKey={(record) => record?.id || Math.random().toString()}
                  pagination={{ pageSize: 8 }}
                />
              ) : (
                <Empty description="Không tìm thấy lịch sử trong khoảng thời gian này" />
              )}
            </Spin>
          </TabPane>
          
          <TabPane 
            tab={<span><TrophyOutlined /> Bảng xếp hạng tháng trước</span>} 
            key="ranking"
          >
            <Spin spinning={loadingRanking}>
              {rankingList?.length > 0 ? (
                <Table 
                  dataSource={rankingList}
                  columns={rankingColumns}
                  rowKey={(record) => record?.id || Math.random().toString()}
                  rowClassName={(record, index) => {
                    if (index < 3) return `ranking-top-${index + 1}`;
                    return '';
                  }}
                  pagination={false}
                />
              ) : (
                <Empty description="Chưa có dữ liệu xếp hạng" />
              )}
            </Spin>
          </TabPane>
        </Tabs>
      </Card>
    </div>
  );
}