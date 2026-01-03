import React from 'react'
import { Layout, Menu } from 'antd'
import { 
  DashboardOutlined, 
  UploadOutlined, 
  FileTextOutlined 
} from '@ant-design/icons'
import { Link, useLocation } from 'react-router-dom'

const { Sider } = Layout

const AppSidebar: React.FC = () => {
  const location = useLocation()

  const menuItems = [
    {
      key: '/',
      icon: <DashboardOutlined />,
      label: <Link to="/">仪表板</Link>
    },
    {
      key: '/upload',
      icon: <UploadOutlined />,
      label: <Link to="/upload">文件上传</Link>
    },
    {
      key: '/meeting-records',
      icon: <FileTextOutlined />,
      label: <Link to="/meeting-records">文件管理</Link>
    }
  ]

  return (
    <Sider width={200} style={{ background: '#fff' }}>
      <Menu
        mode="inline"
        selectedKeys={[location.pathname]}
        style={{ height: '100%', borderRight: 0 }}
        items={menuItems}
      />
    </Sider>
  )
}

export default AppSidebar