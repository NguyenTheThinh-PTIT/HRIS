import React, { useEffect, useState } from 'react';
import { Card, Typography, Table, Tabs, Tag, Spin, Empty, Avatar, DatePicker, Button } from 'antd';
import { TrophyOutlined, HistoryOutlined, CalendarOutlined, UserOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';
import { getScoreOfMonth, getHistoryCalculateScore, getRankOfLastMonth } from '~/services/scoreService';
import type { ScoreOfMonth, HistoryRecord, RankRecord } from '~/services/scoreService';

const { Title, Text } = Typography;
const { TabPane } = Tabs;
const { RangePicker } = DatePicker;

export default function ProjectsPage() {
  const [monthlyScores, setMonthlyScores] = useState<ScoreOfMonth[]>([]);
  const [scoreHistory, setScoreHistory] = useState<HistoryRecord[]>([]);
  const [rankingList, setRankingList] = useState<RankRecord[]>([]);
  const [loadingScores, setLoadingScores] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [loadingRanking, setLoadingRanking] = useState(false);
  const [historyDateRange, setHistoryDateRange] = useState<[Dayjs, Dayjs]>([
    dayjs().subtract(30, 'days'),
    dayjs()
  ]);

  // Lấy điểm số theo tháng
  useEffect(() => {
    setLoadingScores(true);
    getScoreOfMonth()
      .then((data) => setMonthlyScores(data))
      .finally(() => setLoadingScores(false));
  }, []);

  // Lấy bảng xếp hạng tháng trước
  useEffect(() => {
    setLoadingRanking(true);
    getRankOfLastMonth()
      .then((res) => setRankingList(res.data))
      .finally(() => setLoadingRanking(false));
  }, []);

  // Lấy lịch sử cộng/trừ điểm
  useEffect(() => {
    if (!historyDateRange[0] || !historyDateRange[1]) return;
    setLoadingHistory(true);
    getHistoryCalculateScore(
      historyDateRange[0].format('YYYY-MM-DD'),
      historyDateRange[1].format('YYYY-MM-DD')
    )
      .then((res) => setScoreHistory(res.data))
      .finally(() => setLoadingHistory(false));
  }, [historyDateRange]);

  // Cột cho bảng điểm số theo tháng
  const scoreColumns = [
    {
      title: 'Tháng',
      dataIndex: 'month',
      key: 'month',
      render: (month: string) => dayjs(month).isValid() ? dayjs(month).format('MM/YYYY') : month,
    },
    {
      title: 'Điểm tháng',
      dataIndex: 'scoreMonth',
      key: 'scoreMonth',
      render: (score: number) => (
        <span style={{ color: score >= 90 ? '#52c41a' : score >= 70 ? '#faad14' : '#ff4d4f', fontWeight: 600 }}>{score}</span>
      ),
    },
    {
      title: 'Ngày tạo',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => dayjs(date).format('DD/MM/YYYY HH:mm'),
    },
    {
      title: 'Ngày cập nhật',
      dataIndex: 'updatedAt',
      key: 'updatedAt',
      render: (date: string) => dayjs(date).format('DD/MM/YYYY HH:mm'),
    },
  ];

  // Cột cho bảng lịch sử cộng/trừ điểm
  const historyColumns = [
    {
      title: 'Thời gian',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => dayjs(date).format('DD/MM/YYYY HH:mm'),
    },
    {
      title: 'Điểm cộng',
      dataIndex: 'plusScore',
      key: 'plusScore',
      render: (score: number) => <Text style={{ color: '#52c41a' }}>{score > 0 ? `+${score}` : 0}</Text>,
    },
    {
      title: 'Điểm trừ',
      dataIndex: 'minusScore',
      key: 'minusScore',
      render: (score: number) => <Text style={{ color: '#ff4d4f' }}>{score > 0 ? `-${score}` : 0}</Text>,
    },
    {
      title: 'Lý do',
      dataIndex: 'reason',
      key: 'reason',
      ellipsis: true,
    },
  ];

  // Cột cho bảng xếp hạng tháng trước
  const rankingColumns = [
    {
      title: 'Thứ hạng',
      dataIndex: 'rank',
      key: 'rank',
      render: (_: any, __: any, idx: number) => (
        <Tag color={idx === 0 ? '#52c41a' : idx === 1 ? '#faad14' : idx === 2 ? '#ff4d4f' : '#1890ff'}>#{idx + 1}</Tag>
      ),
    },
    {
      title: 'Tháng',
      dataIndex: 'month',
      key: 'month',
      render: (month: string) => dayjs(month).isValid() ? dayjs(month).format('MM/YYYY') : month,
    },
    {
      title: 'Điểm',
      dataIndex: 'scoreMonth',
      key: 'scoreMonth',
      render: (score: number) => (
        <span style={{ color: score >= 90 ? '#52c41a' : score >= 70 ? '#faad14' : '#ff4d4f', fontWeight: 600 }}>{score}</span>
      ),
    },
    {
      title: 'Thành viên',
      dataIndex: 'user',
      key: 'user',
      render: (user: any) => (
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <Avatar src={user.avatarUrl} icon={<UserOutlined />} style={{ marginRight: 8 }} />
          <span>{user.fullName}</span>
        </div>
      ),
    },
    {
      title: 'Email',
      dataIndex: ['user', 'email'],
      key: 'email',
      render: (_: any, record: RankRecord) => (typeof record.user === 'object' && 'email' in record.user && record.user.email ? record.user.email : '-'),
    },
  ];

  return (
    <div className="dashboard-container">
      <Title level={3} style={{ marginBottom: 24 }}>Thành tích - Hệ thống điểm số & xếp hạng</Title>
      <Card style={{ borderRadius: 12 }}>
        <Tabs defaultActiveKey="scores">
          <TabPane tab={<span><CalendarOutlined /> Điểm số theo tháng</span>} key="scores">
            <Spin spinning={loadingScores}>
              {monthlyScores?.length > 0 ? (
                <Table
                  dataSource={monthlyScores}
                  columns={scoreColumns}
                  rowKey="id"
                  pagination={false}
                />
              ) : (
                <Empty description="Chưa có dữ liệu điểm số tháng" />
              )}
            </Spin>
          </TabPane>
          <TabPane tab={<span><HistoryOutlined /> Lịch sử cộng/trừ điểm</span>} key="history">
            <div style={{ marginBottom: 16 }}>
              <RangePicker
                value={historyDateRange}
                onChange={(dates) => dates && setHistoryDateRange(dates as [Dayjs, Dayjs])}
                style={{ marginRight: 16 }}
                allowClear={false}
              />
              <Button
                type="primary"
                onClick={() => setHistoryDateRange([dayjs().subtract(30, 'days'), dayjs()])}
              >
                30 ngày gần đây
              </Button>
            </div>
            <Spin spinning={loadingHistory}>
              {scoreHistory?.length > 0 ? (
                <Table
                  dataSource={scoreHistory}
                  columns={historyColumns}
                  rowKey={(record, idx) => record && record.createdAt ? record.createdAt : String(idx)}
                  pagination={{ pageSize: 8 }}
                />
              ) : (
                <Empty description="Không tìm thấy lịch sử trong khoảng thời gian này" />
              )}
            </Spin>
          </TabPane>
          <TabPane tab={<span><TrophyOutlined /> Bảng xếp hạng tháng trước</span>} key="ranking">
            <Spin spinning={loadingRanking}>
              {rankingList?.length > 0 ? (
                <Table
                  dataSource={rankingList}
                  columns={rankingColumns}
                  rowKey="id"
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