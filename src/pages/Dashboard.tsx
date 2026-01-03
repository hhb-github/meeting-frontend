import React from 'react'
import { useNavigate } from 'react-router-dom'
import { Row, Col, Card, Statistic, Table, Tag, Progress } from 'antd'
import { 
  FileTextOutlined, 
  UploadOutlined, 
  CheckCircleOutlined, 
  ClockCircleOutlined 
} from '@ant-design/icons'
import { useQuery } from 'react-query'
import dayjs from 'dayjs'
import api from '../services/api'

const Dashboard: React.FC = () => {
  const navigate = useNavigate()

  const { data: stats, isLoading } = useQuery('dashboard-stats', async () => {
    const response = await api.get('/dashboard/stats')
    return response.data
  })

  const { data: recentFiles } = useQuery('recent-files', async () => {
    const response = await api.get('/meeting-records?limit=5&sort=createdAt,desc')
    return response.data
  })

  const columns = [
    {
      title: '会议名称',
      dataIndex: 'meetingName',
      key: 'meetingName',
      render: (text: string, record: any) => (
        <a 
          onClick={() => navigate(`/files/${record.id}`)}
          style={{ cursor: 'pointer', color: '#1890ff' }}
        >
          {text}
        </a>
      )
    },
    {
      title: '文件类型',
      dataIndex: 'sourceType',
      key: 'sourceType',
      render: (type: string) => (
        <Tag color={type === 'AUDIO' ? 'blue' : 'green'}>
          {type === 'AUDIO' ? '语音' : '文档'}
        </Tag>
      )
    },
    {
      title: '处理状态',
      dataIndex: 'processingStatus',
      key: 'processingStatus',
      render: (status: string) => {
        const statusConfig: Record<string, { color: string; icon: React.ReactNode; text: string }> = {
          PENDING: { color: 'orange', icon: <ClockCircleOutlined />, text: '待处理' },
          PROCESSING: { color: 'blue', icon: <UploadOutlined />, text: '处理中' },
          COMPLETED: { color: 'green', icon: <CheckCircleOutlined />, text: '已完成' },
          FAILED: { color: 'red', icon: <FileTextOutlined />, text: '失败' }
        }
        const config = statusConfig[status] || statusConfig.PENDING
        return (
          <Tag color={config.color} icon={config.icon}>
            {config.text}
          </Tag>
        )
      }
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => dayjs(date).format('YYYY-MM-DD HH:mm')
    }
  ]

  const statistics = [
    {
      title: '总文件数',
      value: stats?.totalFiles || 0,
      prefix: <FileTextOutlined />,
      valueStyle: { color: '#1890ff' }
    },
    {
      title: '待处理',
      value: stats?.pendingFiles || 0,
      prefix: <ClockCircleOutlined />,
      valueStyle: { color: '#faad14' }
    },
    {
      title: '已完成',
      value: stats?.completedFiles || 0,
      prefix: <CheckCircleOutlined />,
      valueStyle: { color: '#52c41a' }
    },
    {
      title: '今日处理',
      value: stats?.todayProcessed || 0,
      prefix: <UploadOutlined />,
      valueStyle: { color: '#722ed1' }
    }
  ]

  return (
    <div>
      <h1>仪表板</h1>
      
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        {statistics.map((stat, index) => (
          <Col span={6} key={index}>
            <Card>
              <Statistic {...stat} loading={isLoading} />
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]}>
        <Col span={16}>
          <Card title="最近处理的文件" extra={<a href="/files">查看全部</a>}>
            <Table
              columns={columns}
              dataSource={recentFiles?.content || []}
              rowKey="id"
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
        
        <Col span={8}>
          <Card title="处理进度">
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span>待处理</span>
                <span>{stats?.pendingFiles || 0}</span>
              </div>
              <Progress 
                percent={((stats?.pendingFiles || 0) / (stats?.totalFiles || 1)) * 100} 
                status="active" 
                showInfo={false}
                strokeColor="#faad14"
              />
            </div>
            
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span>已完成</span>
                <span>{stats?.completedFiles || 0}</span>
              </div>
              <Progress 
                percent={((stats?.completedFiles || 0) / (stats?.totalFiles || 1)) * 100} 
                status="success" 
                showInfo={false}
                strokeColor="#52c41a"
              />
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default Dashboard