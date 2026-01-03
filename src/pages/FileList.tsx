import React, { useState } from 'react'
import { 
  Table, 
  Card, 
  Input, 
  Select, 
  Button, 
  Tag, 
  Space, 
  Row, 
  Col,
  DatePicker,
  Modal,
  message 
} from 'antd'
import { 
  SearchOutlined, 
  ReloadOutlined, 
  EyeOutlined, 
  DownloadOutlined,
  DeleteOutlined,
  ClockCircleOutlined,
  UploadOutlined,
  CheckCircleOutlined,
  FileTextOutlined
} from '@ant-design/icons'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { useNavigate } from 'react-router-dom'
import dayjs from 'dayjs'
import api from '../services/api'

const { RangePicker } = DatePicker
const { Option } = Select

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
}

const FileList: React.FC = () => {
  const [searchParams, setSearchParams] = useState({
    meetingName: '',
    sourceType: '',
    processingStatus: '',
    dateRange: null as any
  })
  
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const { data, isLoading, refetch } = useQuery(
    ['meeting-records', searchParams, currentPage, pageSize],
    async () => {
      const params = new URLSearchParams()
      
      if (searchParams.meetingName) {
        params.append('meetingName', searchParams.meetingName)
      }
      if (searchParams.sourceType) {
        params.append('sourceType', searchParams.sourceType)
      }
      if (searchParams.processingStatus) {
        params.append('status', searchParams.processingStatus)
      }
      if (searchParams.dateRange) {
        params.append('startDate', searchParams.dateRange[0].format('YYYY-MM-DD HH:mm:ss'))
        params.append('endDate', searchParams.dateRange[1].format('YYYY-MM-DD HH:mm:ss'))
      }
      
      params.append('page', (currentPage - 1).toString())
      params.append('size', pageSize.toString())
      params.append('sort', 'createdAt,desc')
      
      const response = await api.get(`/meeting-records?${params.toString()}`)
      return response.data
    }
  )

  const deleteMutation = useMutation(
    async (id: number) => {
      await api.delete(`/meeting-records/${id}`)
    },
    {
      onSuccess: () => {
        message.success('删除成功')
        queryClient.invalidateQueries('meeting-records')
      },
      onError: (error: any) => {
        message.error(error.response?.data?.message || '删除失败')
      }
    }
  )

  const handleSearch = () => {
    setCurrentPage(1)
    refetch()
  }

  const handleReset = () => {
    setSearchParams({
      meetingName: '',
      sourceType: '',
      processingStatus: '',
      dateRange: null
    })
    setCurrentPage(1)
  }

  const handleDelete = (record: MeetingRecord) => {
    Modal.confirm({
      title: '确认删除',
      content: `确定要删除会议记录"${record.meetingName}"吗？此操作不可恢复。`,
      okText: '确认删除',
      okType: 'danger',
      cancelText: '取消',
      onOk: () => {
        deleteMutation.mutate(record.id)
      }
    })
  }

  const columns = [
    {
      title: '会议名称',
      dataIndex: 'meetingName',
      key: 'meetingName',
      render: (text: string, record: MeetingRecord) => (
        <a onClick={() => navigate(`/files/${record.id}`)}>{text}</a>
      )
    },
    {
      title: '会议主题',
      dataIndex: 'meetingTopic',
      key: 'meetingTopic',
      ellipsis: true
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
      title: '会议时间',
      dataIndex: 'meetingDate',
      key: 'meetingDate',
      render: (date: string) => date ? dayjs(date).format('YYYY-MM-DD HH:mm') : '-'
    },
    {
      title: '会议地点',
      dataIndex: 'location',
      key: 'location',
      ellipsis: true
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => dayjs(date).format('YYYY-MM-DD HH:mm')
    },
    {
      title: '操作',
      key: 'actions',
      render: (_: any, record: MeetingRecord) => (
        <Space size="small">
          <Button
            type="text"
            icon={<EyeOutlined />}
            onClick={() => navigate(`/files/${record.id}`)}
          >
            查看
          </Button>
          <Button
            type="text"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record)}
          >
            删除
          </Button>
        </Space>
      )
    }
  ]

  return (
    <div>
      <h1>文件管理</h1>
      
      <Card>
        <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
          <Col span={6}>
            <Input
              placeholder="搜索会议名称"
              value={searchParams.meetingName}
              onChange={(e) => setSearchParams({ ...searchParams, meetingName: e.target.value })}
              prefix={<SearchOutlined />}
            />
          </Col>
          
          <Col span={4}>
            <Select
              placeholder="文件类型"
              value={searchParams.sourceType}
              onChange={(value) => setSearchParams({ ...searchParams, sourceType: value })}
              allowClear
              style={{ width: '100%' }}
            >
              <Option value="AUDIO">语音文件</Option>
              <Option value="DOCUMENT">文档文件</Option>
            </Select>
          </Col>
          
          <Col span={4}>
            <Select
              placeholder="处理状态"
              value={searchParams.processingStatus}
              onChange={(value) => setSearchParams({ ...searchParams, processingStatus: value })}
              allowClear
              style={{ width: '100%' }}
            >
              <Option value="PENDING">待处理</Option>
              <Option value="PROCESSING">处理中</Option>
              <Option value="COMPLETED">已完成</Option>
              <Option value="FAILED">失败</Option>
            </Select>
          </Col>
          
          <Col span={6}>
            <RangePicker
              value={searchParams.dateRange}
              onChange={(dates) => setSearchParams({ ...searchParams, dateRange: dates })}
              style={{ width: '100%' }}
              showTime
            />
          </Col>
          
          <Col span={4}>
            <Space>
              <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>
                搜索
              </Button>
              <Button icon={<ReloadOutlined />} onClick={handleReset}>
                重置
              </Button>
            </Space>
          </Col>
        </Row>

        <Table
          columns={columns}
          dataSource={data?.content || []}
          rowKey="id"
          loading={isLoading}
          pagination={{
            current: currentPage,
            pageSize: pageSize,
            total: data?.totalElements || 0,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => `第 ${range[0]}-${range[1]} 条，共 ${total} 条`,
            onChange: (page, size) => {
              setCurrentPage(page)
              setPageSize(size || 10)
            }
          }}
        />
      </Card>
    </div>
  )
}

export default FileList