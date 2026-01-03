import React, { useState } from 'react'
import { 
  Card, 
  Row, 
  Col, 
  Tabs, 
  Tag, 
  Descriptions, 
  List, 
  Typography, 
  Spin, 
  Alert,
  Button,
  Space,
  Divider,
  Table,
  Badge
} from 'antd'
import { 
  FileTextOutlined, 
  UserOutlined, 
  CheckCircleOutlined, 
  ClockCircleOutlined,
  TeamOutlined,
  ArrowLeftOutlined,
  DownloadOutlined
} from '@ant-design/icons'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from 'react-query'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { tomorrow } from 'react-syntax-highlighter/dist/esm/styles/prism'
import api from '../services/api'
import dayjs from 'dayjs'

const { Title, Paragraph, Text } = Typography
const { TabPane } = Tabs

interface MeetingRecord {
  id: number
  meetingName: string
  meetingTopic: string
  sourceType: 'AUDIO' | 'DOCUMENT'
  processingStatus: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED'
  createdAt: string
  meetingDate: string
  location: string
  originalFileName: string
  transcriptionText: string
  analysisResult: string
}

interface Participant {
  id: number
  name: string
  role: string
  department: string
  email: string
  phone: string
  attendanceStatus: string
}

interface Topic {
  id: number
  topicTitle: string
  topicDescription: string
  discussionPoints: string
  speakerViews: string
  topicOrder: number
}

interface Decision {
  id: number
  decisionTitle: string
  decisionContent: string
  decisionType: string
  consensusLevel: string
  decisionMakers: string
  decisionDate: string
}

interface ActionItem {
  id: number
  taskDescription: string
  responsiblePerson: string
  department: string
  priority: string
  dueDate: string
  status: string
  progressNotes: string
}

interface FollowUp {
  id: number
  issueTitle: string
  issueDescription: string
  followUpPlan: string
  responsiblePerson: string
  department: string
  priority: string
  targetResolutionDate: string
}

const FileDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('comparison')

  const { data: meetingRecord, isLoading: recordLoading } = useQuery(
    ['meeting-record', id],
    async () => {
      const response = await api.get(`/meeting-records/${id}`)
      return response.data
    },
    {
      enabled: !!id
    }
  )

  const { data: participants } = useQuery(
    ['meeting-participants', id],
    async () => {
      const response = await api.get(`/meeting-records/${id}/participants`)
      return response.data
    },
    {
      enabled: !!id
    }
  )

  const { data: topics } = useQuery(
    ['meeting-topics', id],
    async () => {
      const response = await api.get(`/meeting-records/${id}/topics`)
      return response.data
    },
    {
      enabled: !!id
    }
  )

  const { data: decisions } = useQuery(
    ['meeting-decisions', id],
    async () => {
      const response = await api.get(`/meeting-records/${id}/decisions`)
      return response.data
    },
    {
      enabled: !!id
    }
  )

  const { data: actionItems } = useQuery(
    ['meeting-action-items', id],
    async () => {
      const response = await api.get(`/meeting-records/${id}/action-items`)
      return response.data
    },
    {
      enabled: !!id
    }
  )

  const { data: followUps } = useQuery(
    ['meeting-follow-ups', id],
    async () => {
      const response = await api.get(`/meeting-records/${id}/follow-ups`)
      return response.data
    },
    {
      enabled: !!id
    }
  )

  const getStatusConfig = (status: string) => {
    const statusConfig: Record<string, { color: string; icon: React.ReactNode; text: string }> = {
      PENDING: { color: 'orange', icon: <ClockCircleOutlined />, text: '待处理' },
      PROCESSING: { color: 'blue', icon: <ClockCircleOutlined />, text: '处理中' },
      COMPLETED: { color: 'green', icon: <CheckCircleOutlined />, text: '已完成' },
      FAILED: { color: 'red', icon: <FileTextOutlined />, text: '失败' }
    }
    return (statusConfig as any)[status] || statusConfig.PENDING
  }

  const actionItemColumns = [
    {
      title: '任务描述',
      dataIndex: 'taskDescription',
      key: 'taskDescription',
      width: '30%',
      render: (text: string) => <Text strong>{text}</Text>
    },
    {
      title: '责任人',
      dataIndex: 'responsiblePerson',
      key: 'responsiblePerson'
    },
    {
      title: '部门',
      dataIndex: 'department',
      key: 'department'
    },
    {
      title: '优先级',
      dataIndex: 'priority',
      key: 'priority',
      render: (priority: string) => {
        const colorMap: Record<string, string> = { 'HIGH': 'red', 'MEDIUM': 'orange', 'LOW': 'green' }
        return <Tag color={(colorMap as any)[priority] || 'default'}>{priority}</Tag>
      }
    },
    {
      title: '截止时间',
      dataIndex: 'dueDate',
      key: 'dueDate',
      render: (date: string) => date ? dayjs(date).format('YYYY-MM-DD') : '-'
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const statusMap: Record<string, string> = { 'PENDING': '未开始', 'IN_PROGRESS': '进行中', 'COMPLETED': '已完成' }
        const statusText = statusMap[status as keyof typeof statusMap] || status
        return <Badge status={status === 'COMPLETED' ? 'success' : 'processing'} text={statusText} />
      }
    }
  ]

  if (recordLoading) {
    return (
      <div style={{ textAlign: 'center', padding: 50 }}>
        <Spin size="large" tip="加载中..." />
      </div>
    )
  }

  if (!meetingRecord) {
    return (
      <Alert
        message="未找到会议记录"
        description="请检查链接是否正确或联系管理员"
        type="error"
        showIcon
        action={
          <Button size="small" onClick={() => navigate('/files')}>
            返回列表
          </Button>
        }
      />
    )
  }

  const statusConfig = getStatusConfig(meetingRecord.processingStatus)

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Space>
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/files')}>
            返回列表
          </Button>
          <Title level={2} style={{ margin: 0 }}>{meetingRecord.meetingName}</Title>
        </Space>
      </div>

      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Card>
            <Descriptions title="会议基本信息" bordered column={3}>
              <Descriptions.Item label="会议名称">{meetingRecord.meetingName}</Descriptions.Item>
              <Descriptions.Item label="会议主题">{meetingRecord.meetingTopic || '-'}</Descriptions.Item>
              <Descriptions.Item label="文件类型">
                <Tag color={meetingRecord.sourceType === 'AUDIO' ? 'blue' : 'green'}>
                  {meetingRecord.sourceType === 'AUDIO' ? '语音文件' : '文档文件'}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="处理状态">
                <Tag color={statusConfig.color} icon={statusConfig.icon}>
                  {statusConfig.text}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="会议时间">
                {meetingRecord.meetingDate ? dayjs(meetingRecord.meetingDate).format('YYYY-MM-DD HH:mm') : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="会议地点">{meetingRecord.location || '-'}</Descriptions.Item>
              <Descriptions.Item label="源文件名">{meetingRecord.originalFileName}</Descriptions.Item>
              <Descriptions.Item label="创建时间">
                {dayjs(meetingRecord.createdAt).format('YYYY-MM-DD HH:mm')}
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col span={24}>
          <Card>
            <Tabs activeKey={activeTab} onChange={setActiveTab}>
              <TabPane tab="左右对比" key="comparison">
                <Row gutter={16}>
                  <Col span={12}>
                    <Card 
                      title="原始文本" 
                      size="small"
                      extra={<Button size="small" icon={<DownloadOutlined />}>下载</Button>}
                    >
                      <div style={{ maxHeight: 500, overflow: 'auto' }}>
                        <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit', fontSize: 14 }}>
                          {meetingRecord.transcriptionText || '暂无转录文本'}
                        </pre>
                      </div>
                    </Card>
                  </Col>
                  
                  <Col span={12}>
                    <Card 
                      title="结构化纪要" 
                      size="small"
                      extra={<Button size="small" icon={<DownloadOutlined />}>导出</Button>}
                    >
                      <div style={{ maxHeight: 500, overflow: 'auto' }}>
                        {meetingRecord.processingStatus === 'COMPLETED' ? (
                          <div>
                            {topics && topics.length > 0 && (
                              <div style={{ marginBottom: 16 }}>
                                <Title level={4}><FileTextOutlined /> 讨论要点</Title>
                                <List
                                  dataSource={topics}
                                  renderItem={(topic: Topic) => (
                                    <List.Item>
                                      <List.Item.Meta
                                        title={<Text strong>{topic.topicTitle}</Text>}
                                        description={
                                          <div>
                                            {topic.topicDescription && <Paragraph>{topic.topicDescription}</Paragraph>}
                                            {topic.discussionPoints && (
                                              <div style={{ marginTop: 8 }}>
                                                <Text type="secondary">讨论要点：</Text>
                                                <Paragraph style={{ marginTop: 4 }}>{topic.discussionPoints}</Paragraph>
                                              </div>
                                            )}
                                            {topic.speakerViews && (
                                              <div style={{ marginTop: 8 }}>
                                                <Text type="secondary">观点：</Text>
                                                <Paragraph style={{ marginTop: 4, background: '#f5f5f5', padding: 8 }}>
                                                  {topic.speakerViews}
                                                </Paragraph>
                                              </div>
                                            )}
                                          </div>
                                        }
                                      />
                                    </List.Item>
                                  )}
                                />
                              </div>
                            )}
                            
                            {decisions && decisions.length > 0 && (
                              <div style={{ marginBottom: 16 }}>
                                <Title level={4}><CheckCircleOutlined /> 决策事项</Title>
                                <List
                                  dataSource={decisions}
                                  renderItem={(decision: Decision) => (
                                    <List.Item>
                                      <List.Item.Meta
                                        title={<Text strong>{decision.decisionTitle}</Text>}
                                        description={
                                          <div>
                                            {decision.decisionContent && <Paragraph>{decision.decisionContent}</Paragraph>}
                                            <div style={{ marginTop: 8 }}>
                                              <Space wrap>
                                                {decision.decisionType && <Tag color="blue">{decision.decisionType}</Tag>}
                                                {decision.consensusLevel && <Tag color="green">{decision.consensusLevel}</Tag>}
                                                {decision.decisionDate && (
                                                  <Text type="secondary">
                                                    决策时间：{dayjs(decision.decisionDate).format('YYYY-MM-DD')}
                                                  </Text>
                                                )}
                                              </Space>
                                            </div>
                                          </div>
                                        }
                                      />
                                    </List.Item>
                                  )}
                                />
                              </div>
                            )}
                            
                            {actionItems && actionItems.length > 0 && (
                              <div style={{ marginBottom: 16 }}>
                                <Title level={4}><ClockCircleOutlined /> 行动项</Title>
                                <Table
                                  columns={actionItemColumns}
                                  dataSource={actionItems}
                                  rowKey="id"
                                  size="small"
                                  pagination={false}
                                />
                              </div>
                            )}
                            
                            {followUps && followUps.length > 0 && (
                              <div>
                                <Title level={4}><TeamOutlined /> 待跟进问题</Title>
                                <List
                                  dataSource={followUps}
                                  renderItem={(followUp: FollowUp) => (
                                    <List.Item>
                                      <List.Item.Meta
                                        title={<Text strong>{followUp.issueTitle}</Text>}
                                        description={
                                          <div>
                                            {followUp.issueDescription && <Paragraph>{followUp.issueDescription}</Paragraph>}
                                            {followUp.followUpPlan && (
                                              <div style={{ marginTop: 8 }}>
                                                <Text type="secondary">跟进计划：</Text>
                                                <Paragraph style={{ marginTop: 4 }}>{followUp.followUpPlan}</Paragraph>
                                              </div>
                                            )}
                                            <div style={{ marginTop: 8 }}>
                                              <Space wrap>
                                                {followUp.responsiblePerson && (
                                                  <Tag icon={<UserOutlined />}>{followUp.responsiblePerson}</Tag>
                                                )}
                                                {followUp.priority && (
                                                  <Tag color={followUp.priority === 'HIGH' ? 'red' : 'orange'}>
                                                    {followUp.priority}
                                                  </Tag>
                                                )}
                                                {followUp.targetResolutionDate && (
                                                  <Text type="secondary">
                                                    目标时间：{dayjs(followUp.targetResolutionDate).format('YYYY-MM-DD')}
                                                  </Text>
                                                )}
                                              </Space>
                                            </div>
                                          </div>
                                        }
                                      />
                                    </List.Item>
                                  )}
                                />
                              </div>
                            )}
                          </div>
                        ) : (
                          <Alert
                            message="结构化纪要尚未生成"
                            description="请等待文件处理完成"
                            type="info"
                            showIcon
                          />
                        )}
                      </div>
                    </Card>
                  </Col>
                </Row>
              </TabPane>
              
              <TabPane tab="原始数据" key="raw">
                <Row gutter={16}>
                  <Col span={12}>
                    <Card title="转录文本" size="small">
                      <SyntaxHighlighter 
                        language="text" 
                        style={tomorrow}
                        customStyle={{ fontSize: 12, maxHeight: 400 }}
                      >
                        {meetingRecord.transcriptionText || '暂无转录文本'}
                      </SyntaxHighlighter>
                    </Card>
                  </Col>
                  
                  <Col span={12}>
                    <Card title="分析结果(JSON)" size="small">
                      <SyntaxHighlighter 
                        language="json" 
                        style={tomorrow}
                        customStyle={{ fontSize: 12, maxHeight: 400 }}
                      >
                        {meetingRecord.analysisResult || '暂无分析结果'}
                      </SyntaxHighlighter>
                    </Card>
                  </Col>
                </Row>
              </TabPane>
              
              <TabPane 
                tab={
                  <span onClick={() => navigate(`/meeting-records/${id}/participants`)}>
                    <TeamOutlined />参会人员
                  </span>
                } 
                key="participants"
              >
                <div style={{ textAlign: 'center', padding: 50 }}>
                  <Button 
                    type="primary" 
                    size="large"
                    icon={<TeamOutlined />}
                    onClick={() => navigate(`/meeting-records/${id}/participants`)}
                  >
                    查看参会人员详情
                  </Button>
                </div>
              </TabPane>
            </Tabs>
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default FileDetail