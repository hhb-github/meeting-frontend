import React, { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { 
  Card, 
  Row, 
  Col, 
  List, 
  Typography, 
  Spin, 
  Alert,
  Button,
  Space,
  Tag,
  Input,
  Select,
  Avatar
} from 'antd'
import { 
  UserOutlined, 
  ArrowLeftOutlined,
  SearchOutlined,
  TeamOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  MailOutlined,
  PhoneOutlined
} from '@ant-design/icons'
import { useQuery } from 'react-query'
import api from '../services/api'

const { Title, Text } = Typography
const { Search } = Input
const { Option } = Select

interface Participant {
  id: number
  name: string
  role: string
  department: string
  email: string
  phone: string
  attendanceStatus: string
}

const Participants: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [searchText, setSearchText] = useState('')
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined)
  const [departmentFilter, setDepartmentFilter] = useState<string | undefined>(undefined)

  const { data: meetingRecord } = useQuery(
    ['meeting-record', id],
    async () => {
      const response = await api.get(`/meeting-records/${id}`)
      return response.data
    },
    {
      enabled: !!id
    }
  )

  const { data: participantsData, isLoading } = useQuery(
    ['meeting-participants', id],
    async () => {
      const response = await api.get(`/meeting-records/${id}/participants`)
      return response.data
    },
    {
      enabled: !!id
    }
  )

  if (isLoading) {
    return (
      <div style={{ textAlign: 'center', padding: 50 }}>
        <Spin size="large" tip="加载中..." />
      </div>
    )
  }

  if (!participantsData || participantsData.length === 0) {
    return (
      <Alert
        message="暂无参会人员信息"
        description="该会议没有记录参会人员信息"
        type="info"
        showIcon
        action={
          <Button size="small" onClick={() => navigate('/files')}>
            返回列表
          </Button>
        }
      />
    )
  }

  // 获取所有部门用于筛选
  const departments = Array.from(new Set(participantsData.map((p: Participant) => p.department).filter(Boolean))) as string[]

  // 过滤参会人员
  const filteredParticipants = participantsData.filter((participant: Participant) => {
    if (searchText && !participant.name.toLowerCase().includes(searchText.toLowerCase())) {
      return false
    }
    if (statusFilter && participant.attendanceStatus !== statusFilter) {
      return false
    }
    if (departmentFilter && participant.department !== departmentFilter) {
      return false
    }
    return true
  })

  // 按出席状态统计
  const attendanceStats = {
    ATTENDED: participantsData.filter((p: Participant) => p.attendanceStatus === 'ATTENDED').length,
    ABSENT: participantsData.filter((p: Participant) => p.attendanceStatus === 'ABSENT').length,
    REMOTE: participantsData.filter((p: Participant) => p.attendanceStatus === 'REMOTE').length
  }

  // 获取状态标签
  const getAttendanceStatusTag = (status: string) => {
    const statusMap: Record<string, { color: string; icon: React.ReactNode; text: string }> = {
      ATTENDED: { color: 'green', icon: <CheckCircleOutlined />, text: '出席' },
      ABSENT: { color: 'red', icon: <ExclamationCircleOutlined />, text: '缺席' },
      REMOTE: { color: 'blue', icon: <ClockCircleOutlined />, text: '远程' }
    }
    
    const config = statusMap[status] || { color: 'default', icon: <UserOutlined />, text: status }
    return <Tag color={config.color} icon={config.icon}>{config.text}</Tag>
  }

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Space>
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(`/files/${id}`)}>
            返回会议详情
          </Button>
          <Title level={2} style={{ margin: 0 }}>{meetingRecord ? meetingRecord.meetingName : '会议'} - 参会人员</Title>
        </Space>
      </div>

      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Card>
            <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
              <Space wrap>
                <Search
                  placeholder="搜索姓名"
                  allowClear
                  style={{ width: 200 }}
                  onSearch={setSearchText}
                  onChange={(e) => setSearchText(e.target.value)}
                />
                
                <Select
                  placeholder="筛选状态"
                  allowClear
                  style={{ width: 150 }}
                  onChange={setStatusFilter}
                  value={statusFilter}
                >
                  <Option value="ATTENDED">出席</Option>
                  <Option value="ABSENT">缺席</Option>
                  <Option value="REMOTE">远程</Option>
                </Select>
                
                <Select
                  placeholder="筛选部门"
                  allowClear
                  style={{ width: 150 }}
                  onChange={setDepartmentFilter}
                  value={departmentFilter}
                >
                  {departments.map(dept => (
                    <Option key={dept} value={dept}>{dept}</Option>
                  ))}
                </Select>
              </Space>
              
              <div>
                <Space>
                  <Tag color="green">出席: {attendanceStats.ATTENDED}</Tag>
                  <Tag color="red">缺席: {attendanceStats.ABSENT}</Tag>
                  <Tag color="blue">远程: {attendanceStats.REMOTE}</Tag>
                </Space>
              </div>
            </div>
            
            <List
              grid={{ gutter: 16, column: 4 }}
              dataSource={filteredParticipants}
              renderItem={(participant: Participant) => (
                <List.Item>
                  <Card size="small">
                    <div style={{ textAlign: 'center' }}>
                      <Avatar size={64} icon={<UserOutlined />} style={{ marginBottom: 8 }} />
                      <div><Text strong>{participant.name}</Text></div>
                      {participant.role && <div><Text type="secondary">{participant.role}</Text></div>}
                      {participant.department && <div><Text type="secondary">{participant.department}</Text></div>}
                      {participant.email && (
                        <div style={{ marginTop: 4 }}>
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            <MailOutlined /> {participant.email}
                          </Text>
                        </div>
                      )}
                      {participant.phone && (
                        <div>
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            <PhoneOutlined /> {participant.phone}
                          </Text>
                        </div>
                      )}
                      <div style={{ marginTop: 8 }}>
                        {getAttendanceStatusTag(participant.attendanceStatus)}
                      </div>
                    </div>
                  </Card>
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default Participants