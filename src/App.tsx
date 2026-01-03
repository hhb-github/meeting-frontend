import React from 'react'
import { Routes, Route } from 'react-router-dom'
import { Layout } from 'antd'
import AppHeader from './components/Header'
import AppSidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import FileUpload from './pages/FileUpload'
import FileList from './pages/FileList'
import FileDetail from './pages/FileDetail'
import Participants from './pages/Participants'
import './styles/global.css'

const { Content } = Layout

const App: React.FC = () => {
  return (
    <Layout style={{ minHeight: '100vh' }}>
      <AppHeader />
      <Layout>
        <AppSidebar />
        <Content style={{ margin: '24px', padding: '24px', background: '#fff' }}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/upload" element={<FileUpload />} />
            <Route path="/files" element={<FileList />} />
            <Route path="/meeting-records" element={<FileList />} />
            <Route path="/files/:id" element={<FileDetail />} />
            <Route path="/meeting-records/:id" element={<FileDetail />} />
            <Route path="/meeting-records/:id/participants" element={<Participants />} />
          </Routes>
        </Content>
      </Layout>
    </Layout>
  )
}

export default App