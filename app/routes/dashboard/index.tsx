import React, { useEffect, useState } from 'react';
import { Card, Col, Row, Statistic, Typography, Table, Tabs, Tag, Spin, Empty, Avatar, Badge, DatePicker, Button } from 'antd';
import { TeamOutlined, ProjectOutlined, CheckSquareOutlined, ClockCircleOutlined, 
  TrophyOutlined, HistoryOutlined, RiseOutlined, FallOutlined, CalendarOutlined } from '@ant-design/icons';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '~/store/authSlice';
import { apiService } from '~/utils/api';
import dayjs, { Dayjs } from 'dayjs';
import type { ScoreOfMonth } from '~/services/scoreService';
import { getScoreOfMonth, getHistoryCalculateScore, getRankOfLastMonth } from '~/services/scoreService';
import './dashboard.css';
import type { AxiosResponse } from 'axios';
import type { RankRecord } from '../../services/scoreService';

interface HistoryRecord {
  createdAt: string;
  plusScore: number;
  minusScore: number;
  reason: string;
}

interface MonthlyScoreRecord {
  id: number;
  month: { year: number; month: number };
  score: number;
}

// Update RankRecord interface to match API response
// interface RankRecord {
//   id: number;
//   rank: number;
//   score: number;
//   scoreMonth: number;
//   user: string;
// }

const { Title, Text } = Typography;
const { TabPane } = Tabs;
const { RangePicker } = DatePicker;

/**
 * DashboardHome - Trang chủ dashboard hiển thị tổng quan của hệ thống
 * Hiển thị thống kê và các KPI chính
 */
export default function DashboardHome() {
  const currentUser = useSelector(selectCurrentUser);
  const [monthlyScores, setMonthlyScores] = useState<ScoreOfMonth[]>([]);
  const [scoreHistory, setScoreHistory] = useState<HistoryRecord[]>([]);
  const [rankingList, setRankingList] = useState<RankRecord[]>([]);
  const [loadingScores, setLoadingScores] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [loadingRanking, setLoadingRanking] = useState(false);
  const [historyDateRange, setHistoryDateRange] = useState<[Dayjs | null, Dayjs | null]>([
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
  const [scoreData, setScoreData] = useState<ScoreOfMonth[] | null>(null);
  const [historyData, setHistoryData] = useState<HistoryRecord[] | null>(null);
  const [rankData, setRankData] = useState<RankRecord[] | null>(null);
  const [error, setError] = useState<string | null>(null);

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
          projects: teamsResponse?.data?.length || 0,
          tasks: tasksResponse?.data?.totalTasks || 0,
          tasksCompleted: tasksResponse?.data?.completedTasks || 0,
          members: tasksResponse?.data?.totalMembers || 0,
          pendingTasks: tasksResponse?.data?.pendingTasks || 0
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
        const response = await getScoreOfMonth();
        setMonthlyScores(response.data);
      } catch (error) {
        console.error('Error fetching monthly scores:', error);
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
        const response = await getRankOfLastMonth();
        setRankingList(response.data);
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
        const response = await getHistoryCalculateScore(startDate, endDate);
        setScoreHistory(response.data);
      } catch (error) {
        console.error('Failed to fetch score history:', error);
        setScoreHistory([]);
      } finally {
        setLoadingHistory(false);
      }
    };

    fetchScoreHistory();
  }, [historyDateRange]);

  // Cập nhật khoảng thời gian cho lịch sử điểm  // Handle date range change with proper typing for RangePicker
  const handleDateRangeChange = (
    dates: any,
    dateStrings: [string, string]
  ): void => {
    if (dates) {
      setHistoryDateRange(dates);
    }
  };

  // Định nghĩa cột cho bảng điểm số theo tháng
  const scoreColumns = [
    {
      title: 'Tháng/Năm',
      dataIndex: 'month',
      key: 'month',
      render: (month: string, record: ScoreOfMonth) => {
        // Parse and format the month string from the API
        const date = dayjs(month);
        return date.isValid() ? date.format('MM/YYYY') : '-';
      }
    },
    {
      title: 'Điểm',
      dataIndex: 'scoreMonth',
      key: 'score',
      render: (score: number) => (
        <Text strong style={{ color: score >= 0 ? '#52c41a' : '#ff4d4f' }}>
          {score}
        </Text>
      ),
      sorter: (a: ScoreOfMonth, b: ScoreOfMonth) => a.scoreMonth - b.scoreMonth
    }
  ];

  // Định nghĩa cột cho bảng xếp hạng
  const rankingColumns = [
    {
      title: 'Xếp hạng',
      dataIndex: 'rank',
      key: 'rank',
      render: (rank: number) => {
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
    {
      title: 'Thành viên',
      dataIndex: 'user',
      key: 'user',
      render: (_: any, record: RankRecord) => (
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <Avatar size="small" style={{ marginRight: 8 }}>
            {record.user?.fullName?.charAt(0)?.toUpperCase() || '?'}
          </Avatar>
          <Text>{record.user?.fullName || 'Không xác định'}</Text>
        </div>
      ),
    },
    {
      title: 'Điểm số',
      dataIndex: 'scoreMonth',
      key: 'score',
      render: (score: number) => (
        <Text strong style={{ color: score >= 0 ? '#52c41a' : '#ff4d4f' }}>
          {score}
        </Text>
      ),      sorter: (a: RankRecord, b: RankRecord) => a.scoreMonth - b.scoreMonth,
      defaultSortOrder: 'descend' as const
    }
  ];

  // Định nghĩa cột cho bảng lịch sử cộng/trừ điểm
  const historyColumns = [
    {
      title: 'Thời gian',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (text: string) => text ? dayjs(text).format('DD/MM/YYYY HH:mm') : '-',
    },
    {
      title: 'Lí do',
      dataIndex: 'reason',
      key: 'reason',
      ellipsis: true,
    },
    {
      title: 'Điểm cộng',
      dataIndex: 'plusScore',
      key: 'plusScore',
      render: (score: number) => (
        <Text strong style={{ color: '#52c41a' }}>
          {score > 0 ? `+${score}` : 0}
        </Text>
      ),
    },
    {
      title: 'Điểm trừ',
      dataIndex: 'minusScore',
      key: 'minusScore',
      render: (score: number) => (
        <Text strong style={{ color: '#ff4d4f' }}>
          {score > 0 ? `-${score}` : 0}
        </Text>
      ),
    }
  ];
  // Lấy điểm số tháng
  useEffect(() => {
    const fetchScore = async () => {
      try {
        const response = await getScoreOfMonth();
        setScoreData(response.data);
      } catch (err) {
        setError('Failed to fetch score of the month.');
      }
    };

    fetchScore();
  }, []);

  // Lấy dữ liệu từ các API
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [scores, history, rank] = await Promise.all([
          getScoreOfMonth(),
          getHistoryCalculateScore('2025-05-01', '2025-05-08'),
          getRankOfLastMonth(),
        ]);
        setScoreData(scores.data);
        setHistoryData(history.data);
        setRankData(rank.data);
      } catch (err) {
        setError('Failed to fetch data.');
      }
    };

    fetchData();
  }, []);

  // Define explicit types for render parameters
  const renderRank = (rank: number): JSX.Element => {
    return <span>{rank}</span>;
  };

  const renderScore = (score: number): JSX.Element => {
    return <span>{score}</span>;
  };

  // Ensure correct data mapping for setRankingList
  useEffect(() => {
    const fetchRankingList = async () => {
      try {
        const response = await getRankOfLastMonth();
        const data: RankRecord[] = response.data.map((item: RankRecord) => ({
          id: item.id,
          scoreMonth: item.scoreMonth,
          user: item.user,
        }));
        setRankingList(data);
      } catch (error) {
        console.error('Error fetching ranking list:', error);
      }
    };

    fetchRankingList();
  }, []);

  // Fix rowKey to use correct type
  const rowKey = (record: MonthlyScoreRecord): string => {
    return record.id.toString();
  };

  // Define table rowKey functions with proper typing
  const scoreRowKey = (record: ScoreOfMonth): string => `${record.id}`;
  
  const historyRowKey = (record: HistoryRecord): string => {
    // Use createdAt as unique identifier since HistoryRecord doesn't have an id
    return record.createdAt || Math.random().toString();
  };
  
  const rankRowKey = (record: RankRecord): string => `${record.id}`;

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
            <Spin spinning={loadingScores}>              {monthlyScores?.length > 0 ? (
                <Table 
                  dataSource={monthlyScores} 
                  columns={scoreColumns}
                  rowKey={scoreRowKey}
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
            <Spin spinning={loadingHistory}>              {scoreHistory?.length > 0 ? (
                <Table 
                  dataSource={scoreHistory} 
                  columns={historyColumns}
                  rowKey={historyRowKey}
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
              {rankingList?.length > 0 ? (                <Table 
                  dataSource={rankingList}
                  columns={rankingColumns}
                  rowKey={rankRowKey}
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

      {/* Điểm số tháng */}
      <Card title="Điểm số tháng" style={{ marginTop: 24 }}>
        <Spin spinning={loadingScores}>
          {scoreData ? (
            <div>
              <p>Tháng: {scoreData[0]?.month}</p>
              <p>Điểm: {scoreData[0]?.scoreMonth}</p>
            </div>
          ) : (
            <Empty description="Chưa có dữ liệu điểm số tháng" />
          )}
        </Spin>
      </Card>
    </div>
  );
}