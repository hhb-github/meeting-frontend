import React, { useState } from 'react'
import { 
  Form, 
  Input, 
  Select, 
  Upload, 
  Button, 
  Card, 
  message, 
  Row, 
  Col, 
  Space,
  InputNumber,
  DatePicker 
} from 'antd'
import { 
  UploadOutlined, 
  PlusOutlined, 
  DeleteOutlined 
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import dayjs from 'dayjs'

const { Option } = Select
const { TextArea } = Input

interface Participant {
  name: string
  role: string
  department: string
  email: string
  phone: string
  attendanceStatus: string
}

const FileUpload: React.FC = () => {
  const [form] = Form.useForm()
  const [fileList, setFileList] = useState<any[]>([])
  const [participants, setParticipants] = useState<Participant[]>([{ 
    name: '', 
    role: '', 
    department: '', 
    email: '', 
    phone: '', 
    attendanceStatus: 'ATTENDED' 
  }])
  const [uploading, setUploading] = useState(false)
  const navigate = useNavigate()

  const beforeUpload = (file: any) => {
    const isAllowedType = [
      'audio/wav', 'audio/mp3', 'audio/mpeg',
      'application/pdf', 'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain'
    ].includes(file.type)
    
    if (!isAllowedType) {
      message.error('仅支持音频文件(wav,mp3)和文档文件(pdf,doc,docx,txt)!')
      return false
    }

    const isLt100M = file.size / 1024 / 1024 < 100
    if (!isLt100M) {
      message.error('文件大小不能超过100MB!')
      return false
    }

    setFileList([file])
    return false // 阻止自动上传
  }

  const handleUpload = async () => {
    try {
      const values = await form.validateFields()
      
      if (fileList.length === 0) {
        message.error('请选择要上传的文件')
        return
      }

      setUploading(true)

      const formData = new FormData()
      formData.append('file', fileList[0])
      formData.append('meetingName', values.meetingName)
      formData.append('meetingTopic', values.meetingTopic || '')
      formData.append('location', values.location || '')
      formData.append('language', values.language || 'zh-CN')
      
      if (values.meetingDate) {
        formData.append('meetingDate', values.meetingDate.format('YYYY-MM-DD HH:mm:ss'))
      }

      // 添加参会人员信息
      const validParticipants = participants.filter(p => p.name.trim())
      if (validParticipants.length > 0) {
        formData.append('participants', JSON.stringify(validParticipants))
      }

      const response = await api.post('/meeting-records/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })

      message.success('文件上传成功！开始处理...')
      
      // 跳转到文件详情页
      navigate(`/files/${response.data.id}`)
      
    } catch (error: any) {
      console.error('上传失败:', error)
      if (error.errorFields) {
        message.error('请填写必要的表单信息')
      } else {
        message.error(error.response?.data?.message || '上传失败')
      }
    } finally {
      setUploading(false)
    }
  }

  const addParticipant = () => {
    setParticipants([...participants, { 
      name: '', 
      role: '', 
      department: '', 
      email: '', 
      phone: '', 
      attendanceStatus: 'ATTENDED' 
    }])
  }

  const removeParticipant = (index: number) => {
    const newParticipants = participants.filter((_, i) => i !== index)
    setParticipants(newParticipants.length > 0 ? newParticipants : [{ 
      name: '', 
      role: '', 
      department: '', 
      email: '', 
      phone: '', 
      attendanceStatus: 'ATTENDED' 
    }])
  }

  const updateParticipant = (index: number, field: keyof Participant, value: string) => {
    const newParticipants = [...participants]
    newParticipants[index][field] = value
    setParticipants(newParticipants)
  }

  return (
    <div>
      <h1>文件上传</h1>
      
      <Card title="上传会议文件">
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="meetingName"
                label="会议名称"
                rules={[{ required: true, message: '请输入会议名称' }]}
              >
                <Input placeholder="请输入会议名称" />
              </Form.Item>
            </Col>
            
            <Col span={12}>
              <Form.Item
                name="meetingTopic"
                label="会议主题"
              >
                <Input placeholder="请输入会议主题" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="meetingDate"
                label="会议时间"
              >
                <DatePicker 
                  showTime 
                  placeholder="选择会议时间" 
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
            
            <Col span={8}>
              <Form.Item
                name="location"
                label="会议地点"
              >
                <Input placeholder="请输入会议地点" />
              </Form.Item>
            </Col>
            
            <Col span={8}>
              <Form.Item
                name="language"
                label="语言"
                initialValue="zh-CN"
              >
                <Select>
                  <Option value="zh-CN">中文</Option>
                  <Option value="en-US">English</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label="文件上传"
            required
          >
            <Upload
              beforeUpload={beforeUpload}
              fileList={fileList}
              onRemove={() => setFileList([])}
              accept=".wav,.mp3,.mp4,.pdf,.doc,.docx,.txt"
              maxCount={1}
            >
              <Button icon={<UploadOutlined />}>选择文件</Button>
            </Upload>
            <div style={{ marginTop: 8, color: '#666', fontSize: 12 }}>
              支持格式：音频(wav,mp3) 和 文档(pdf,doc,docx,txt)，最大100MB
            </div>
          </Form.Item>

          <Form.Item label="参会人员">
            <Space direction="vertical" style={{ width: '100%' }}>
              {participants.map((participant, index) => (
                <Card key={index} size="small" style={{ marginBottom: 8 }}>
                  <Row gutter={8} align="middle">
                    <Col span={4}>
                      <Input
                        placeholder="姓名"
                        value={participant.name}
                        onChange={(e) => updateParticipant(index, 'name', e.target.value)}
                      />
                    </Col>
                    <Col span={3}>
                      <Input
                        placeholder="职务"
                        value={participant.role}
                        onChange={(e) => updateParticipant(index, 'role', e.target.value)}
                      />
                    </Col>
                    <Col span={3}>
                      <Input
                        placeholder="部门"
                        value={participant.department}
                        onChange={(e) => updateParticipant(index, 'department', e.target.value)}
                      />
                    </Col>
                    <Col span={4}>
                      <Input
                        placeholder="邮箱"
                        value={participant.email}
                        onChange={(e) => updateParticipant(index, 'email', e.target.value)}
                      />
                    </Col>
                    <Col span={3}>
                      <Input
                        placeholder="电话"
                        value={participant.phone}
                        onChange={(e) => updateParticipant(index, 'phone', e.target.value)}
                      />
                    </Col>
                    <Col span={3}>
                      <Select
                        value={participant.attendanceStatus}
                        onChange={(value) => updateParticipant(index, 'attendanceStatus', value)}
                        style={{ width: '100%' }}
                      >
                        <Option value="ATTENDED">出席</Option>
                        <Option value="ABSENT">缺席</Option>
                        <Option value="REMOTE">远程</Option>
                      </Select>
                    </Col>
                    <Col span={4}>
                      <Button
                        type="text"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={() => removeParticipant(index)}
                        disabled={participants.length === 1}
                      >
                        删除
                      </Button>
                    </Col>
                  </Row>
                </Card>
              ))}
              
              <Button
                type="dashed"
                onClick={addParticipant}
                icon={<PlusOutlined />}
                style={{ width: '100%' }}
              >
                添加参会人员
              </Button>
            </Space>
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              size="large"
              icon={<UploadOutlined />}
              onClick={handleUpload}
              loading={uploading}
              block
            >
              {uploading ? '上传中...' : '开始处理'}
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  )
}

export default FileUpload